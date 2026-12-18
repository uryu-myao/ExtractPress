import * as Haptics from 'expo-haptics';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { Alert, Platform } from 'react-native';
import { FLAVOUR_LIMIT } from '../constants/flavours';
import { CUP_GEAR } from '../constants/gear';
import { useDatabase } from '../data/DatabaseProvider';
import { countCups, insertCup, lastDrinkAt, loadRecordDefaults } from '../data/repository';
import { useKept } from './SearchSheet';

/**
 * The one cup being recorded, shared by both steps of the Record sheet: 5a
 * (Log a cup) and 5b (Tasting note). It lives in AddCoffeeOverlay, so it lasts
 * while the sheet is open and is discarded when it closes — no drafts in V1.
 *
 * Going back from 5b to 5a keeps everything: the two steps are one record.
 * Saving is ONE insert, at whichever Save is pressed (design-system.md §1
 * "Saving a cup"):
 *   5a Save this cup            everything entered so far (incl. 5b's input)
 *   5b Save this cup            everything
 *   5b Save without the note    5a's part only — the one, explicit way to
 *                               drop the axes, flavour tags and My words
 * Required fields, per mode (`required`, Design Round 9, 2026-10-18 — 5a's
 * Required bar shows them):
 *   made_it    the rating; the bag and the method too when the shelf fills
 *              them (a required mark promises "always filled", §1 Required
 *              marks, so with an empty shelf they are not required)
 *   barista    the rating and the café (Uryu, 2026-10-30, as 5d draws it).
 *              Always marked: a café can always be filled, since a name can
 *              be typed by hand (§1 Required marks). The drink is optional
 *   packaged   the rating and the product name (required since Round 9)
 * They are required on both steps. Save stays pressable (5d, decided
 * 2026-10-11): with any missing, save() saves nothing, sets `missing` and
 * returns 'missing'; 5a then shows 5d's state, and 5b goes back to 5a.
 * Filling the last one ends it. A failed save is shown plainly and the sheet stays open
 * with everything still entered (nothing is lost).
 *
 * My words is typed often, so its text lives in a ref (noteRef): the field
 * keeps its own state and typing never re-renders either step. Only the
 * empty ↔ non-empty transition is lifted (noteFilled), for hasTastingInput.
 *
 * hasInput: anything the user entered on either step: a rating, the
 * tasting input, a café, a drink they chose (not one pre-filled), a
 * product, or a bag or gear picked for this cup (not the shelf's defaults
 * or the preset). Closing the sheet with it asks first (Uryu, 2026-11-26).
 * Switching the mode alone is not input.
 *
 * The first cup (phase-2 saved-ab, 2026-12-18): save() counts the cups
 * logged just before its insert (countCups, the count Welcome's "Log my
 * first cup" reads) and hands onSaved(id, { first }) — first when there
 * were none. A cancelled sheet or a failed save inserts nothing, so the
 * first cup's Saved is still to come.
 *
 * hasTastingInput: any axis entered, any flavour, or any words. 5b's second
 * button reads "Discard and save" then, "Save without the note" otherwise
 * (decided 2026-10-10, design-system.md §1 Saving a cup).
 */
const RecordDraftContext = createContext(null);

const EMPTY_DEFAULTS = { bag: null, brewer: null, grinder: null, kettle: null, scale: null, cafe: null, store: null };
/** Any of this cup's gear, of the four kinds (CUP_GEAR). */
const hasGear = (defaults) => CUP_GEAR.some((r) => defaults?.[r.category]);
/** No axis noted: no key (cup_axes: not noted is no row). Clearing sets null, which writes nothing. */
const EMPTY_AXES = {};

/** [{ key, label, filled }] — what this cup needs before it can be saved (see above). */
function requiredFields(mode, defaults, rating, productName, cafe) {
  const fields = [{ key: 'rating', label: 'Rating', filled: rating > 0 }];
  if (mode === 'made_it' && defaults?.bag && hasGear(defaults)) {
    fields.push({ key: 'bag', label: 'Bag', filled: true }, { key: 'method', label: 'Method', filled: true });
  }
  if (mode === 'barista') fields.push({ key: 'cafe', label: 'Café', filled: Boolean(cafe) });
  if (mode === 'packaged') fields.push({ key: 'product', label: 'Product', filled: Boolean(productName) });
  return fields;
}

/**
 * preset: the bag or gear this cup is logged with, from a bag or gear page's
 * "Log a cup with it ›" (Design Round 15, 19c): { bag } or { <gear kind>:
 * gear } (brewer, grinder, kettle, scale), laid over the shelf's defaults once they are read. This cup
 * only; the shelf's defaults stay.
 */
export function RecordDraftProvider({ onSaved, preset, children }) {
  const db = useDatabase();
  const [defaults, setDefaults] = useState(null);
  const [rating, setRating] = useState(0);
  const [mode, setMode] = useState('made_it');
  const [axes, setAxes] = useState(EMPTY_AXES);
  const [flavours, setFlavours] = useState([]);
  // Packaged: the product name as typed or picked from past ones (never pre-filled).
  const [productName, setProductName] = useState(null);
  // Barista: the café as chosen (a CafeChoice with its visits / distance for
  // 5a's meta), never pre-filled from where the phone is (2026-10-30: no
  // rule for "close enough to be the same café"; a wrong guess would record
  // a café nobody chose). The drink, and whether it is the café's last one
  // pre-filled (5a's "What you ordered here last time").
  const [cafe, setCafe] = useState(null);
  const [drink, setDrink] = useState({ name: null, prefilled: false });
  const noteRef = useRef('');
  const [noteFilled, setNoteFilled] = useState(false);
  const [missing, setMissing] = useState(false);
  const required = useMemo(() => requiredFields(mode, defaults, rating, productName, cafe), [mode, defaults, rating, productName, cafe]);
  const missingFields = useMemo(() => required.filter((f) => !f.filled), [required]);
  useEffect(() => {
    if (missingFields.length === 0) setMissing(false);
  }, [missingFields]);
  const saving = useRef(false);

  useEffect(() => {
    let alive = true;
    loadRecordDefaults(db).then(
      (d) => alive && setDefaults(preset ? { ...d, ...preset } : d),
      (error) => {
        console.error('[record] could not read defaults', error);
        if (!alive) return;
        setDefaults(EMPTY_DEFAULTS);
        Alert.alert("Couldn't read your bags and gear", String(error?.message ?? error));
      }
    );
    return () => {
      alive = false;
    };
  }, [db]);

  const setAxis = useCallback((key, value) => setAxes((prev) => ({ ...prev, [key]: value })), []);

  // A bag or gear chosen for this cup (hasInput).
  const [picked, setPicked] = useState(false);

  /** This cup's bag: one just added (3c), or picked (the bag picker). */
  const chooseBag = useCallback((bag) => {
    setPicked(true);
    setDefaults((prev) => ({ ...(prev ?? EMPTY_DEFAULTS), bag }));
  }, []);

  /**
   * This cup's gear: { brewer?, grinder?, kettle?, scale? }. From 3a (the gear just added)
   * or the Method picker (this cup only; the shelf's defaults stay).
   */
  const chooseGear = useCallback((gear) => {
    setPicked(true);
    setDefaults((prev) => ({ ...(prev ?? EMPTY_DEFAULTS), ...gear }));
  }, []);

  /**
   * Barista's café, from the café sheet. Picking one pre-fills the drink
   * with the last one logged there (5a, "What you ordered here last time";
   * Uryu, 2026-10-30), like any default: saved untouched, it is the record.
   * A drink the user chose stays; one pre-filled from another café goes.
   */
  // Names added and places picked while logging this cup stay in their
  // sheets until it is saved or discarded (withChosen, Uryu 2026-11-01).
  const [kept, keep] = useKept();
  const pickedCafe = useRef(null);
  const chooseCafe = useCallback(
    async (next) => {
      pickedCafe.current = next;
      setCafe(next);
      // A map place or a typed name is in no list until saved.
      if (next.id == null) keep('cafes', next);
      let last = null;
      if (next.id != null) {
        try {
          last = await lastDrinkAt(db, next.id);
        } catch (error) {
          console.error('[record] could not read the last drink', error);
        }
      }
      if (pickedCafe.current !== next) return;
      setDrink((prev) => (prev.name && !prev.prefilled ? prev : { name: last, prefilled: last != null }));
    },
    [db, keep]
  );
  const chooseDrink = useCallback((name) => setDrink({ name, prefilled: false }), []);
  const addDrink = useCallback(
    (name) => {
      keep('drinks', name);
      chooseDrink(name);
    },
    [chooseDrink, keep]
  );
  const addProduct = useCallback(
    (name) => {
      keep('products', name);
      setProductName(name);
    },
    [keep]
  );

  /** Select / deselect a flavour. Reaching the limit gives one light impact (§1 Selection limit). */
  const toggleFlavour = useCallback((word) => {
    setFlavours((prev) => {
      if (prev.includes(word)) return prev.filter((w) => w !== word);
      if (prev.length >= FLAVOUR_LIMIT) return prev;
      const next = [...prev, word];
      if (next.length === FLAVOUR_LIMIT && Platform.OS !== 'web') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      return next;
    });
  }, []);

  const addFlavour = useCallback(
    (word) => {
      keep('flavours', word);
      toggleFlavour(word);
    },
    [keep, toggleFlavour]
  );

  const save = useCallback(
    async ({ withNote }) => {
      if (missingFields.length > 0) {
        setMissing(true);
        return 'missing';
      }
      if (saving.current || !defaults) return undefined;
      saving.current = true;
      const note = noteRef.current.trim();
      try {
        const first = (await countCups(db)) === 0;
        const id = await insertCup(db, {
          rating,
          mode,
          bagId: defaults.bag?.id ?? null,
          brewerId: defaults.brewer?.id ?? null,
          brewMethod: defaults.brewer?.name ?? null,
          grinderId: defaults.grinder?.id ?? null,
          grinder: defaults.grinder?.name ?? null,
          kettleId: defaults.kettle?.id ?? null,
          kettle: defaults.kettle?.name ?? null,
          scaleId: defaults.scale?.id ?? null,
          scale: defaults.scale?.name ?? null,
          cafe,
          // Only what was entered or pre-filled from this café's last cup
          // (2026-10-11: a fixed "Flat white" was once written for every cup).
          drinkType: drink.name,
          productName,
          boughtAtPlaceId: defaults.store?.id ?? null,
          ...(withNote ? { axes, flavours, note: note || null } : {}),
        });
        onSaved(id, { first });
        return 'saved';
      } catch (error) {
        // Never drop a cup silently: say so, and keep the sheet open with
        // everything still entered so the user can try again.
        // Copy: Design, 2026-10-11 (design-missing.md 14). The technical error
        // goes to the log only. "Cancel" is iOS's own dismiss, not Design's
        // copy: without it a lasting failure would trap the user in retries.
        // Retrying any number of times, and closing (which loses the input,
        // no drafts): gaps.md 30.
        console.error('[record] save failed', error);
        Alert.alert("Couldn't save this cup", "Your phone couldn't store it. Everything you entered is still here — try again.", [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Try again', isPreferred: true, onPress: () => saveRef.current?.({ withNote }) },
        ]);
        return 'failed';
      } finally {
        saving.current = false;
      }
    },
    [axes, cafe, db, defaults, drink, flavours, missingFields, mode, onSaved, productName, rating]
  );

  const saveRef = useRef(null);
  saveRef.current = save;

  const hasTastingInput = noteFilled || flavours.length > 0 || Object.values(axes).some((v) => v != null);
  const hasInput = rating > 0 || hasTastingInput || cafe != null || Boolean(drink.name && !drink.prefilled) || productName != null || picked;

  const value = useMemo(
    () => ({
      defaults,
      chooseBag,
      chooseGear,
      productName,
      setProductName,
      addProduct,
      cafe,
      chooseCafe,
      drink,
      chooseDrink,
      addDrink,
      kept,
      rating,
      setRating,
      mode,
      setMode,
      axes,
      setAxis,
      flavours,
      toggleFlavour,
      addFlavour,
      noteRef,
      setNoteFilled,
      hasTastingInput,
      hasInput,
      required,
      missing,
      missingFields,
      save,
    }),
    [axes, cafe, chooseCafe, drink, chooseDrink, addDrink, addProduct, addFlavour, kept, defaults, flavours, hasTastingInput, hasInput, missing, missingFields, mode, productName, rating, required, save, setAxis, toggleFlavour, chooseBag, chooseGear]
  );
  return <RecordDraftContext.Provider value={value}>{children}</RecordDraftContext.Provider>;
}

/** The draft when inside the Record sheet, else null (3c / 3a also open from Home). */
export function useRecordDraftIfAny() {
  return useContext(RecordDraftContext);
}

export function useRecordDraft() {
  const draft = useContext(RecordDraftContext);
  if (!draft) throw new Error('useRecordDraft must be used inside RecordDraftProvider (AddCoffeeOverlay)');
  return draft;
}
