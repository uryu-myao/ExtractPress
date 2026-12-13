import { useCallback, useEffect, useRef, useState } from 'react';
import { Keyboard, StyleSheet, View } from 'react-native';
import Reanimated, { cancelAnimation, Easing, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import Button from '../components/base/Button';
import FieldRow from '../components/base/FieldRow';
import Glyph from '../components/base/Glyph';
import HardShadow from '../components/base/HardShadow';
import IconButton from '../components/base/IconButton';
import InlineAction from '../components/base/InlineAction';
import SectionLabel from '../components/base/SectionLabel';
import SegmentedControl from '../components/base/SegmentedControl';
import StarRating from '../components/base/StarRating';
import Text from '../components/base/Text';
import CafeSheet from '../components/CafeSheet';
import DiscardSheet from '../components/DiscardSheet';
import GearStack from '../components/GearStack';
import PickerSheet, { gearItem, methodSections } from '../components/PickerSheet';
import RequiredBar from '../components/RequiredBar';
import SearchSheet, { withChosen } from '../components/SearchSheet';
import { useRecordDraft } from '../components/RecordDraft';
import WhenMeta from '../components/WhenMeta';
import { useDatabase } from '../data/DatabaseProvider';
import { listDrinkHistory, listGear, listOpenBags, listProductHistory } from '../data/repository';
import { drinkItems, normalizeDrink, normalizeProduct } from '../constants/drinks';
import { CUP_GEAR, GEAR_CATEGORY } from '../constants/gear';
import { distanceLine, visitLine } from '../constants/places';
import { color, icon, motion, shape, size, space, spacing, state } from '../theme/tokens';
import ScreenFrame from './ScreenFrame';
import { bestBeforeShort } from '../constants/bagDates';
import { FRESHNESS_WORDS, freshnessOf } from '../data/freshness';

/**
 * Record coffee — 5a "Log a cup". All three maker modes. The cup being
 * recorded is the Record sheet's draft (components/RecordDraft.js), shared
 * with 5b. Field sets show the latest open bag and the default gear (I made
 * it); Barista's café and drink and Packaged's product start empty. Every
 * row opens its picker or search sheet.
 * SAVE THIS CUP saves everything entered so far — including anything entered
 * in 5b before coming back (design-system.md §1 Saving a cup) — and dismisses.
 * A genuine failure is shown plainly and the sheet stays open.
 *
 * Switching modes keeps the rating (it is about the cup, not who made it),
 * resets the conditional field set (keyed by mode), and keeps the photo slot.
 *
 * Section spacing is gap.section (12); the source's 16 / 18 / 20 is drift.md D-13.
 */
/** Values are cups.mode (design/data-model.md). */
const MAKERS = [
  { value: 'made_it', label: 'I made it' },
  { value: 'barista', label: 'Barista' },
  { value: 'packaged', label: 'Packaged' },
];

const expandEasing = Easing.bezier(...motion.expand.controlPoints);

/**
 * The Required bar's sub-line per mode (Design Round 9, 2026-10-18), each
 * naming who made the cup. Packaged is 5e's with "Bottled" → "Packaged"
 * (drift.md D-14: the rename wins over the mock). The other three: Design's
 * Round 9 copy check (2026-10-18), "&" as 5e, under the ~40 characters the
 * line has at 402pt.
 */
const BAR_NOTE = {
  made_it: 'Pre-filled from your shelf',
  /** I made it with an empty shelf (no bag or no gear). */
  made_it_empty: 'Add a bag & gear once to pre-fill',
  // Not Design's "Café cups…" (copy check, 2026-10-18): every line names the
  // cup by who made it, not where it came from (decided 2026-10-05, upheld
  // by Uryu 2026-10-18).
  barista: 'Cups made for you skip beans & brewing',
  packaged: 'Packaged cups skip brewing & café',
};

/**
 * One line per rating, shown the moment a star is set (design-system.md §9
 * Star rating). Mode-neutral ("have", not "order": the cup may be one I made),
 * subject dropped, sentence case, never "Your"; rises monotonically. 4 is 5a's
 * "Would order again" with the verb made mode-neutral.
 */
export const RATING_COPY = {
  1: 'Not for me',
  2: 'Not again',
  3: 'Does the job',
  4: 'Would have again',
  5: 'One to remember',
};

function Section({ label, status, plain, children }) {
  return (
    <View style={styles.section}>
      <SectionLabel label={label} status={status} variant={plain ? 'plain' : 'marked'} />
      {children}
    </View>
  );
}

/*
 * Meta lines: only what the stored rows can back. Barista's "250 m away · your
 * 4th visit" and "What you ordered here last time" are built (2026-10-30); the
 * mock's "Bought twice in the last month" and 5e's "Chilled, unsweetened" (not
 * in the schema) wait for the features behind them.
 */
/** "Blue Bottle · day 7, drink now" (5a's mock): the day and state from the roast date (data/freshness.ts); roaster alone without one. */
function bagMeta(bag) {
  if (!bag) return undefined;
  const f = freshnessOf(bag.roasted_at);
  // A best-before bag: "Key Coffee · best before Oct 1" (Design Round 27, 29c).
  return [bag.roaster, f ? `day ${f.day}, ${FRESHNESS_WORDS[f.state]}` : bestBeforeShort(bag)].filter(Boolean).join(' · ') || undefined;
}

/**
 * I made it: the bag and the method, off the shelf. With no bag or no gear the
 * row says "Add a bag" / "Add gear" (placeholder look, text.secondary) and the
 * section drops its required mark: a mark promises "always filled", and an
 * empty shelf cannot keep that promise (design-system.md §1 Required marks).
 * Neither blocks Save. "Add a bag" opens 3c (minimal), "Add gear" 3a (minimal).
 *
 * The Method row is the Bag row (Design Turn 43, 44a / 44b, decided
 * 2026-12-10): the same FieldRow, its thumbnail the cup's gear as pictures
 * (GearStack: one piece a 46 square, two to four overlapping), the title
 * the brewer, the line under it the grinder or "No grinder". "Your default
 * brewer" is gone: the Pre-filled mark above the box says it.
 * TODO(Design): 44a / 44b name only the brewer and the grinder. A kettle or
 * a scale shows only in the pictures; with no brewer the title is the other
 * pieces' names and there is no line under it (ours).
 */
function methodText(defaults) {
  const { brewer, grinder } = defaults;
  if (brewer) return { value: brewer.name, meta: grinder?.name ?? 'No grinder' };
  return { value: CUP_GEAR.map((r) => defaults[r.category]?.name).filter(Boolean).join(' · '), meta: undefined };
}

function MadeItFields({ defaults, onAddBag, onAddGear, onPick }) {
  const { bag } = defaults;
  // The cup's gear in the sheet's order (CUP_GEAR): brewer, grinder, kettle, scale.
  const pieces = CUP_GEAR.map((r) => defaults[r.category]).filter(Boolean);
  const method = pieces.length > 0 ? methodText(defaults) : null;
  const filled = Boolean(bag && method);
  return (
    <Section label="From my shelf" status={filled ? 'prefilled' : undefined} plain={!filled}>
      <View style={styles.card}>
        {bag ? (
          <FieldRow swatch photo={bag.photo_uri} label="Bag" value={bag.name} meta={bagMeta(bag)} onPress={() => onPick('bag')} />
        ) : (
          <FieldRow swatch label="Bag" value="Add a bag" placeholder onPress={onAddBag} />
        )}
        {method ? (
          <FieldRow thumb={<GearStack pieces={pieces} />} label="Method" value={method.value} meta={method.meta} onPress={() => onPick('gear')} />
        ) : (
          <FieldRow label="Method" value="Add gear" placeholder onPress={onAddGear} />
        )}
      </View>
    </Section>
  );
}

/**
 * Barista (built 2026-10-30; 5a / 5d as drawn, the sheets ours — brief
 * "Barista: café and drink can be entered"). Café: required, so the heading
 * is always marked (a name can always be typed: §1 Required marks), SET once
 * chosen, REQUIRED in 5d's state, where the empty row takes 5d's error look
 * and "Which café?" over 5d's line "Pick it from the map or type its name."
 * (Design Round 16, A: the mock's "Fuglen Tomigaya is 250 m away" was the
 * nearby guess the rules exclude). Never pre-filled from where the phone is,
 * so never "Pre-filled"; SET once chosen (Round 16, A: 5a's heading too). Its meta is 5a's "250 m away · your 4th visit", each part
 * only when known. Drink: optional; pre-filled with the café's last drink,
 * meta "What you ordered here last time" (5a). Both rows open search sheets
 * (components/CafeSheet.js; the drink sheet below). "Add a drink" is ours
 * (5a's "Add a bag" pattern); Round 16 left it as built.
 */
function BaristaFields({ cafe, drink, onPickCafe, onPickDrink, missing }) {
  const error = missing && !cafe;
  const cafeMeta = cafe ? [distanceLine(cafe.distance), visitLine(cafe.visits)].filter(Boolean).join(' · ') || undefined : undefined;
  return (
    <Section label="Café details" status={cafe ? 'set' : error ? 'required' : undefined}>
      <View style={styles.card}>
        {cafe ? (
          <FieldRow icon="pin" label="Café" value={cafe.name} meta={cafeMeta} onPress={onPickCafe} />
        ) : (
          <FieldRow
            icon="pin"
            label="Café"
            value="Which café?"
            meta={error ? 'Pick it from the map or type its name.' : undefined}
            placeholder
            error={error}
            onPress={onPickCafe}
          />
        )}
        {drink.name ? (
          <FieldRow label="Drink" value={drink.name} meta={drink.prefilled ? 'What you ordered here last time' : undefined} onPress={onPickDrink} />
        ) : (
          <FieldRow label="Drink" value="Add a drink" placeholder onPress={onPickDrink} />
        )}
      </View>
    </Section>
  );
}

/**
 * Packaged (design-missing.md 6, Design Round 7; built 2026-10-15): one
 * FieldRow, the product name as typed — brand included, no brand field.
 * It opens a search sheet over the user's own past products (most used
 * first), with Add "‹typed›" for a new one. Not pre-filled. Required since
 * Design Round 9 (2026-10-18, 5e's Required bar), so the heading is marked:
 * SET once named, REQUIRED in 5d's state, where the empty row takes 5d's
 * error look (FieldRow error). Package and Bought at stay out (not at this
 * stage).
 * TODO(copy, PROVISIONAL): "Add a product" (5a's "Add a bag" pattern) and
 * the sheet's placeholder are ours (Design Round 18, B10).
 */
function PackagedFields({ productName, onPickProduct, missing }) {
  const error = missing && !productName;
  return (
    <Section label="Product" status={productName ? 'set' : error ? 'required' : undefined}>
      <View style={styles.card}>
        {productName ? (
          <FieldRow swatch icon="can" label="Product" value={productName} onPress={onPickProduct} />
        ) : (
          <FieldRow swatch icon="can" label="Product" value="Add a product" placeholder error={error} onPress={onPickProduct} />
        )}
      </View>
    </Section>
  );
}

const FIELD_SETS = { made_it: MadeItFields, barista: BaristaFields, packaged: PackagedFields };

/**
 * The block's height follows its content with the product's one motion
 * (motion.expand) — 5a's own mechanism: the new field set lays out at full
 * height inside a clipped wrapper, and the wrapper animates to it, so
 * everything below slides rather than jumps.
 */
function ExpandingBlock({ children }) {
  const height = useSharedValue(0);
  const heightStyle = useAnimatedStyle(() => ({ height: height.value }));
  const [measured, setMeasured] = useState(false);
  const target = useRef(null);

  const onContentLayout = (e) => {
    const next = e.nativeEvent.layout.height;
    if (target.current === next) return;
    const first = target.current == null;
    target.current = next;
    if (first) {
      height.value = next;
      setMeasured(true);
      return;
    }
    // On the UI thread (Reanimated), where RN Animated ran it on the JS thread.
    height.value = withTiming(next, { duration: motion.expand.duration, easing: expandEasing });
  };

  useEffect(() => () => cancelAnimation(height), [height]);

  // Once measured, the content is laid out absolutely (top / left / right),
  // so it is measured free of the clip's animated height. In the flow it was
  // measured against that height, and a longer line (Barista's intro) was cut
  // to the previous line's single line instead of wrapping (found 2026-10-11).
  return (
    <Reanimated.View style={[styles.clip, measured && heightStyle]}>
      <View onLayout={onContentLayout} style={measured && styles.clipContent}>
        {children}
      </View>
    </Reanimated.View>
  );
}


/*
 * Header date / time: the live clock, since it is what Save stores (created_at,
 * and logged_at with it). Formatted by Intl in the device locale — ja / zh
 * order these differently — in 5a's shape: "Wed, Apr 8" / "08:20 · Morning".
 */


/** Re-renders on each minute boundary, so the header never shows a stale minute. */
function useMinuteClock() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    let timer;
    const tick = () => {
      const current = new Date();
      setNow(current);
      timer = setTimeout(tick, 60000 - (current.getSeconds() * 1000 + current.getMilliseconds()));
    };
    timer = setTimeout(tick, 60000 - (now.getSeconds() * 1000 + now.getMilliseconds()));
    return () => clearTimeout(timer);
    // Started once; tick reschedules itself.
  }, []);
  return now;
}

/**
 * 5d in V1 (design/components.md "5d in V1"): Save pressed with a required
 * field empty — the rating, since Round 9 Packaged's product and since
 * 2026-10-30 Barista's café (the bag and the method are never empty when
 * required). Rating and café can be missing together: 5d's two-item state,
 * the shape the mock drew ("Rating and café are still empty."). No "Keep as
 * draft" (no drafts in V1, gaps.md 30).
 *
 * Copy: Design, 2026-10-11 (design-missing.md 11) for the rating — promises
 * no draft, does not count, does not repeat the star card's line. The
 * product's and the two-field wording follow it ("one" → "them"), confirmed
 * in Design's Round 9 copy check (2026-10-18).
 */
const NOUN = { rating: 'rating', product: 'product', cafe: 'café' };
function missingCopy(fields) {
  const nouns = fields.map((f) => NOUN[f.key] ?? f.label.toLowerCase());
  return {
    title: `Still needs ${nouns.map((n) => `a ${n}`).join(' and ')}`,
    body: `A cup can't be saved without ${nouns.length > 1 ? 'them' : 'one'}. What you've entered stays while you're here; closing loses it.`,
    footer: `No ${nouns.join(' or ')} yet.`,
  };
}
/**
 * 5d's line under the stars, only while the rating is missing. Design's Round
 * 9 copy check (2026-10-18): 5d's "this is the one thing the app can't guess"
 * stopped being true once the product is required too.
 */
const STAR_HINT = 'Tap a star — only you know how it tasted.';

/** 5d's reminder card, in place of the intro block: the error set (§2 state.error). */
function MissingCard({ fields }) {
  const copy = missingCopy(fields);
  return (
    <HardShadow shadow={state.error.shadow}>
      <View style={styles.missingCard} accessibilityRole="alert">
        <Glyph name="alert" token={icon.md} color={state.error.text} />
        <View style={styles.missingText}>
          <Text variant="label" color={state.error.text}>
            {copy.title}
          </Text>
          <Text variant="bodySm" color="secondary">
            {copy.body}
          </Text>
        </View>
      </View>
    </HardShadow>
  );
}

/** 5d's footer line: the count square, what is missing, "Go to first". */
function MissingLine({ fields, onGoToFirst }) {
  return (
    <View style={styles.missingLine}>
      <View style={styles.missingCount}>
        <Text variant="labelCaps" color={color.surface.raised}>
          {String(fields.length)}
        </Text>
      </View>
      <Text variant="meta" color={state.error.text} style={styles.missingLineText}>
        {missingCopy(fields).footer}
      </Text>
      <InlineAction label="Go to first" onPress={onGoToFirst} />
    </View>
  );
}

export default function RecordCoffeeScreen({ onClose, onAddNote, onAddBag, onAddGear }) {
  const {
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
    mode: maker,
    setMode: setMaker,
    required,
    missing,
    missingFields,
    hasInput,
    save,
  } = useRecordDraft();
  const db = useDatabase();
  // Stage 3's picker (decided 2026-10-11): the Bag / Method rows open the
  // shelf's open bags / gear for this cup. 'bag' | 'gear' | null.
  const [picking, setPicking] = useState(null);
  // gear: { brewer: Gear[], grinder: [...], kettle: [...], scale: [...] }
  const [shelf, setShelf] = useState({ bags: [], gear: {} });
  const openPicker = useCallback(
    async (kind) => {
      try {
        const [bags, ...lists] = await Promise.all([listOpenBags(db), ...CUP_GEAR.map((r) => listGear(db, r.category))]);
        setShelf({ bags, gear: Object.fromEntries(CUP_GEAR.map((r, i) => [r.category, lists[i]])) });
        setPicking(kind);
      } catch (error) {
        console.error('[record] could not read the shelf', error);
      }
    },
    [db]
  );
  // Packaged's product sheet: the names logged before.
  const [products, setProducts] = useState([]);
  const openProducts = useCallback(async () => {
    try {
      setProducts(await listProductHistory(db));
    } catch (error) {
      console.error('[record] could not read past products', error);
    }
    setPicking('product');
  }, [db]);
  // Barista's drink sheet: this café's drinks, every drink logged, the bundled list.
  const [drinks, setDrinks] = useState([]);
  const openDrinks = useCallback(async () => {
    try {
      setDrinks(drinkItems(await listDrinkHistory(db, cafe?.id ?? null)));
    } catch (error) {
      console.error('[record] could not read past drinks', error);
      setDrinks(drinkItems({ here: [], all: [] }));
    }
    setPicking('drink');
  }, [db, cafe]);
  const now = useMinuteClock();
  const Fields = FIELD_SETS[maker];
  const scrollRef = useRef(null);
  // 5d: whenever the state starts (Save here, or a bounce back from 5b), bring
  // the first missing field into view — the automatic "Go to first". The
  // rating is at the top; the product and the café, the others that can be
  // missing, are in the last section, so the end.
  const firstMissing = missingFields[0]?.key;
  const goToFirst = useCallback(() => {
    if (firstMissing === 'product' || firstMissing === 'cafe') scrollRef.current?.scrollToEnd({ animated: true });
    else scrollRef.current?.scrollTo({ y: 0, animated: true });
  }, [firstMissing]);
  useEffect(() => {
    if (missing) goToFirst();
  }, [missing, goToFirst]);

  // Close with something entered asks first (Uryu, 2026-11-26; Round 4's
  // discard sheet): the cup isn't kept anywhere once the sheet closes.
  const close = () => {
    if (!hasInput) {
      onClose();
      return;
    }
    Keyboard.dismiss();
    setPicking('discard');
  };

  // The defaults are a local read (milliseconds); render once they are in, so
  // the field sets never flash empty values while the sheet slides up.
  if (!defaults) return null;

  return (
    <View style={styles.screen}>
      <ScreenFrame
        scroll
        compact
        scrollRef={scrollRef}
        footerTone={missing ? 'error' : undefined}
        title="Log a cup"
        leading={<IconButton icon="close" accessibilityLabel="Close" onPress={close} />}
        meta={<WhenMeta at={now} />}
        footer={
          <>
            {missing ? <MissingLine fields={missingFields} onGoToFirst={goToFirst} /> : null}
            {/* Always pressable: with a required field empty it shows 5d instead (§1, 2026-10-11). */}
            <Button label="Save this cup" onPress={() => save({ withNote: true })} />
            {/* Opens the tasting note (5b), step 2 of 2 in this sheet. */}
            <Button variant="secondary" label="Add tasting note" trailingIcon="arrowRight" onPress={onAddNote} />
          </>
        }>
        <View style={styles.sections}>
          {/* 5d's card sits outside the expanding block, whose clip would cut
              its 4pt hard shadow. */}
          {missing ? (
            <MissingCard fields={missingFields} />
          ) : (
            <ExpandingBlock>
              {/* The Required bar (Design Round 9, 5e), in place of the intro
                  line, in every mode. */}
              <RequiredBar
                note={maker === 'made_it' && !(defaults.bag && CUP_GEAR.some((r) => defaults[r.category])) ? BAR_NOTE.made_it_empty : BAR_NOTE[maker]}
                slots={required}
              />
            </ExpandingBlock>
          )}

          {/* SET only once a star is tapped. The caption line is reserved while
              unrated, so the first tap does not grow the card. */}
          <Section label="How was it?" status={rating > 0 ? 'set' : missing ? 'required' : undefined}>
            <StarRating value={rating} onChange={setRating} caption={RATING_COPY[rating] ?? ''} error={missing && rating === 0 ? STAR_HINT : undefined} />
          </Section>

          <Section label="Who made it?" status="set">
            <SegmentedControl options={MAKERS} value={maker} onChange={setMaker} />
          </Section>

          <ExpandingBlock>
            {/* Keyed by mode: a switch remounts the field set, so nothing carries over. */}
            <Fields
              key={maker}
              defaults={defaults}
              onAddBag={onAddBag}
              onAddGear={onAddGear}
              onPick={openPicker}
              productName={productName}
              onPickProduct={openProducts}
              cafe={cafe}
              drink={drink}
              onPickCafe={() => setPicking('cafe')}
              onPickDrink={openDrinks}
              missing={missing}
            />
          </ExpandingBlock>

          {/* "Add a photo" is not shown at this stage (decided 2026-10-11):
              there is no camera, and an add button that does nothing breaks
              §1 Tap affordance. It returns with photos (5a's mock). */}
        </View>
      </ScreenFrame>
      <PickerSheet
        visible={picking === 'bag'}
        onClose={() => setPicking(null)}
        label="Bag"
        closeOnPick
        sections={[
          {
            items: shelf.bags.map((b) => ({ key: b.id, label: b.name, meta: bagMeta(b), swatch: true, photo: b.photo_uri })),
            selected: defaults.bag?.id ?? null,
            onPick: (id) => chooseBag(shelf.bags.find((b) => b.id === id)),
            add: {
              label: 'Add a bag',
              onPress: () => {
                setPicking(null);
                onAddBag();
              },
            },
          },
        ]}
      />
      <PickerSheet
        visible={picking === 'gear'}
        onClose={() => setPicking(null)}
        label="Method"
        sections={methodSections({
          // One section per kind on the shelf (Uryu, 2026-11-18: kettles and
          // scales too); a kind with no gear has none.
          kinds: CUP_GEAR.filter((r) => shelf.gear[r.category]?.length).map((r) => ({
            label: GEAR_CATEGORY[r.category],
            items: shelf.gear[r.category].map(gearItem),
            selected: defaults[r.category]?.id ?? null,
            onPick: (id) => chooseGear({ [r.category]: shelf.gear[r.category].find((g) => g.id === id) }),
          })),
          // 3a adds any gear, not a grinder only.
          add: {
            label: 'Add gear',
            onPress: () => {
              setPicking(null);
              onAddGear();
            },
          },
        })}
      />
      <SearchSheet
        visible={picking === 'product'}
        onClose={() => setPicking(null)}
        mode="single"
        placeholder="Product name"
        items={withChosen(
          products.map((p) => ({ key: p.name, label: p.name })),
          productName,
          kept.products
        )}
        selected={productName}
        normalize={normalizeProduct}
        onPick={setProductName}
        onAdd={addProduct}
      />
      <CafeSheet visible={picking === 'cafe'} onClose={() => setPicking(null)} selected={cafe} kept={kept.cafes} onPick={chooseCafe} />
      {/* Planner's copy, 2026-11-27. */}
      <DiscardSheet
        visible={picking === 'discard'}
        onClose={() => setPicking(null)}
        title="Leave without logging this cup?"
        body="Nothing you've entered will be kept."
        discardLabel="Leave"
        onDiscard={() => {
          setPicking(null);
          onClose();
        }}
      />
      {/* "Drink name", to pair with "Café name" (Design Round 16, B3). */}
      <SearchSheet
        visible={picking === 'drink'}
        onClose={() => setPicking(null)}
        mode="single"
        placeholder="Drink name"
        items={withChosen(drinks, drink.name, kept.drinks)}
        selected={drink.name}
        onPick={chooseDrink}
        onAdd={addDrink}
        normalize={normalizeDrink}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  // 5a: date over time, right-aligned at the header's right.
  sections: {
    gap: spacing.gap.section,
  },
  fieldSets: {
    gap: spacing.gap.section,
  },
  missingCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: space[12],
    borderWidth: shape.borderWidth.box,
    borderColor: state.error.border,
    backgroundColor: state.error.surface,
    paddingVertical: spacing.inset.control.v,
    paddingHorizontal: spacing.inset.control.h,
  },
  missingText: {
    flex: 1,
    gap: spacing.gap.tight,
  },
  missingLine: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.gap.row,
  },
  missingCount: {
    width: size.badge.numeral,
    height: size.badge.numeral,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: state.error.border,
  },
  missingLineText: {
    flex: 1,
  },
  section: {
    gap: spacing.gap.row,
  },
  card: {
    borderWidth: shape.borderWidth.box,
    borderColor: color.border.container,
    backgroundColor: color.surface.raised,
  },
  clip: {
    overflow: 'hidden',
  },
  clipContent: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
  },
});
