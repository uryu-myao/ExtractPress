import { useEffect, useState } from 'react';
import { Alert, Keyboard, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import AxisReadout, { AxisReadouts } from '../components/base/AxisReadout';
import Badge from '../components/base/Badge';
import BagThumb from '../components/BagThumb';
import BottomSheet from '../components/base/BottomSheet';
import Button from '../components/base/Button';
import DashedRule from '../components/base/DashedRule';
import FieldRow from '../components/base/FieldRow';
import IconButton from '../components/base/IconButton';
import SectionLabel from '../components/base/SectionLabel';
import Text from '../components/base/Text';
import CafeSheet from '../components/CafeSheet';
import DateSheet from '../components/DateSheet';
import DiscardSheet from '../components/DiscardSheet';
import NoteField from '../components/NoteField';
import PickerSheet, { gearItem } from '../components/PickerSheet';
import SaveBar from '../components/SaveBar';
import SearchSheet, { useKept, withChosen } from '../components/SearchSheet';
import { dayLine, dayTimeLine } from '../components/WhenMeta';
import { cupTitle } from '../constants/cups';
import { formatDay, startOfDay } from '../constants/dates';
import { drinkItems, normalizeDrink, normalizeProduct } from '../constants/drinks';
import { CUP_GEAR, GEAR_CATEGORY } from '../constants/gear';
import { MODE_ICON } from '../constants/modeIcons';
import { AXIS_SCALE, stepWordOf, TASTE_AXES } from '../constants/tasteAxes';
import { useDatabase } from '../data/DatabaseProvider';
import { deleteCup, deleteDropsLockIn, getBag, listDrinkHistory, listGear, listOpenBags, listProductHistory, updateCup } from '../data/repository';
import { color, dashed, layout, shape, size, space, spacing } from '../theme/tokens';
import { Stars } from './CupRecordScreen';
import { RATING_COPY } from './RecordCoffeeScreen';
import ScreenFrame from './ScreenFrame';

/**
 * 11a — Edit cup (Design 2026-10-12, approved 2026-10-13). Pushed over 2c by
 * its pencil.
 *
 * Editable, as FieldRows with a chevron: the bag and the method (From my
 * shelf), the date and time (When), My words (the optional bullet). The date
 * row states its own limit, so the date sheet never refuses silently.
 * "As logged": the rating, axes and flavours in 2c's read-only display (§1:
 * values shown, not disabled), under a plain heading and the line that gives
 * the way out. Taste DNA counted them at save; they never change here.
 * Save and Delete as on the bag and gear pages (Uryu, 2026-11-12):
 *   "Save changes" (primary) in SaveBar, absent until the first edit, then
 *   pinned at the foot outside the scroll; reverting the edits takes it
 *   away. Saving goes back to 2c.
 *   "Delete this cup" (text action, destructive) closes the page's content,
 *   always there, and opens 11b.
 * (Was ScreenFrame's footer, which follows the content when it is long, so
 * Save scrolled out of reach.)
 *
 * The bag picker (11c): the date wins. A bag roasted after this cup's day is
 * shown, not hidden, in §1's disabled look, its meta saying why ("roasted
 * Apr 12, after this cup"). No "Add a bag": a new bag can't predate a past cup.
 *
 * Design Round 4 (2026-10-13, design-missing 19–26):
 *   - leaving with changes (Back or the edge swipe; PushedScreen's leave
 *     guard) opens "Discard your changes?" — the 11b shape; with none it
 *     leaves at once
 *   - the pickers' first rows: "No bag" ("This cup wasn't from a bag."),
 *     "No brewer", "No grinder" — so each can be cleared; no "Add gear"
 *     (editing corrects a record, it doesn't stock the shelf)
 *   - the date row's second line only with a roast date
 *   - this cup's own bag, if finished: listed first, selectable, its meta
 *     starting "Finished ‹day› ·"
 *   - Packaged: one Product row (11a's caption), the same search sheet as
 *     5a's (built with design-missing 6, 2026-10-15)
 *   - Barista (2026-10-30, overturning 24 — brief "Barista: café and drink
 *     can be entered"): 5a's Café and Drink rows and sheets, so a café picked
 *     wrongly from the map can be corrected. Changing the café changes which
 *     café the cup points at, never a café's name, and leaves the drink as
 *     it is (no pre-fill here: editing corrects a record)
 *   - Save is always pressable (§1); with nothing changed it writes nothing
 */
const bagMeta = (bag) => [bag.roaster, bag.roasted_at != null ? `roasted ${formatDay(bag.roasted_at)}` : null].filter(Boolean).join(' · ') || undefined;

/** The pickers' "No bag" / "No brewer" / "No grinder" (… "No kettle", "No scale") row (Round 4, 20–21). */
const NONE_KEY = 'none';

/** The picker row for the cup's gear: by id, or by name for a cup that kept only the name (the dev seed's). */
const pickedGear = (gear, list) => gear.id ?? list.find((g) => g.name === gear.name)?.id ?? null;

/** 11c: a bag roasted after the cup's day cannot be chosen (the date wins). */
const roastedAfter = (bag, at) => bag.roasted_at != null && bag.roasted_at > startOfDay(new Date(at));

function Section({ label, variant, children }) {
  return (
    <View style={styles.section}>
      <SectionLabel label={label} variant={variant} />
      {children}
    </View>
  );
}

/** "As logged": 2c's read-only display of what Taste DNA counted. */
function AsLogged({ cup }) {
  return (
    <View style={[styles.section, styles.asLogged]}>
      <SectionLabel variant="plain" label="As logged" />
      <View style={[styles.card, styles.loggedCard]}>
        <Text variant="bodySm" color="muted">
          Your Taste DNA counted these when you saved. To change them, delete this cup and log it again.
        </Text>
        <DashedRule token={dashed.dividerSoft} />
        <View style={styles.ratingRow}>
          <Stars rating={cup.rating} size="sm" />
          <Text variant="meta" color="muted">
            {RATING_COPY[cup.rating]}
          </Text>
        </View>
        <DashedRule token={dashed.dividerSoft} />
        <AxisReadouts>
          {TASTE_AXES.map((axis) => {
            const value = cup.axes[axis.id] ?? null;
            return (
              <AxisReadout
                key={axis.id}
                axis={axis.id}
                tone="entered"
                value={value}
                accessibilityLabel={`${axis.label}, ${value == null ? 'not noted' : `${value} of ${AXIS_SCALE.max}, ${stepWordOf(value)}`}`}
              />
            );
          })}
        </AxisReadouts>
        {cup.flavours.length ? (
          <>
            <DashedRule token={dashed.dividerSoft} />
            <View style={styles.flavours}>
              {cup.flavours.map((w) => (
                <Badge key={w} label={w} tone="accent" placement="standalone" />
              ))}
            </View>
          </>
        ) : null}
      </View>
    </View>
  );
}

/**
 * 11b — the delete confirmation (§9 Bottom sheet, wrapping). Names the cup,
 * says what goes, that it can't be undone and that Taste DNA is recalculated;
 * a third line when the delete takes the profile out of Locked in.
 */
function DeleteSheet({ visible, onClose, cup, dropsLockIn, onDelete }) {
  return (
    <BottomSheet visible={visible} onClose={onClose} swipeToClose>
      <Text variant="displaySm" color="primary">
        Delete this cup?
      </Text>
      <Text variant="body" color="secondary">
        {`${cupTitle(cup).title} on ${dayLine(new Date(cup.logged_at))} goes, along with its rating, axes, flavours and My words. This can't be undone.`}
      </Text>
      <Text variant="body" color="secondary">
        Your Taste DNA is recalculated without it, so its values will change.
      </Text>
      {dropsLockIn ? (
        <Text variant="body" color="secondary">
          Your profile goes back to Early signs.
        </Text>
      ) : null}
      <View style={styles.sheetActions}>
        <Button variant="secondary" destructive label="Delete this cup" onPress={onDelete} />
        <Button variant="secondary" label="Keep it" onPress={onClose} />
      </View>
    </BottomSheet>
  );
}

export default function EditCupScreen({ cup, onBack, onDeleted, guardLeave }) {
  // Room under Delete this cup: what the footer panel it sat in gave it, the
  // home indicator's inset (layout.screen.bottom at least).
  const bottom = Math.max(useSafeAreaInsets().bottom, layout.screen.bottom);
  const db = useDatabase();
  const [bag, setBag] = useState(() =>
    cup.bag_id != null || cup.bean_name ? { id: cup.bag_id, name: cup.bean_name, roaster: cup.bean_roaster, roasted_at: cup.bean_roasted_at } : null
  );
  // The cup's gear by kind (CUP_GEAR): { id, name } or null, from its own columns.
  const [gear, setGear] = useState(() => Object.fromEntries(CUP_GEAR.map((r) => [r.category, cup[r.name] ? { id: cup[r.id], name: cup[r.name] } : null])));
  const [loggedAt, setLoggedAt] = useState(cup.logged_at);
  const [note, setNote] = useState(cup.note ?? '');
  const [productName, setProductName] = useState(cup.product_name);
  const [products, setProducts] = useState([]);
  // Barista: the cup's café (a CafeChoice; id null for one just picked) and drink.
  const [cafe, setCafe] = useState(() => (cup.place_id != null ? { id: cup.place_id, name: cup.place_name, externalId: null, lat: null, lng: null } : null));
  const [drinkType, setDrinkType] = useState(cup.drink_type);
  const [drinks, setDrinks] = useState([]);
  // Added or picked from the map while editing: kept in their sheets (withChosen).
  const [kept, keep] = useKept();
  // 'bag' | 'gear' | 'date' | 'delete' | 'discard' | null
  const [sheet, setSheetState] = useState(null);
  // A sheet opens with the keyboard down: typing in My words left it up,
  // over the sheet (as 3c's rows, Uryu on device, 2026-11-17).
  const setSheet = (next) => {
    if (next) Keyboard.dismiss();
    setSheetState(next);
  };
  // gear: the shelf's gear by kind.
  const [shelf, setShelf] = useState({ bags: [], gear: {} });
  const [dropsLockIn, setDropsLockIn] = useState(false);
  const [busy, setBusy] = useState(false);

  // The pickers' rows: the open bags (as 5a), with this cup's own bag first
  // when it has left the shelf; the gear by category.
  useEffect(() => {
    let alive = true;
    Promise.all([listOpenBags(db), cup.bag_id != null ? getBag(db, cup.bag_id) : null, ...CUP_GEAR.map((r) => listGear(db, r.category))]).then(
      ([bags, own, ...lists]) => {
        if (!alive) return;
        const all = own && !bags.some((b) => b.id === own.id) ? [own, ...bags] : bags;
        setShelf({ bags: all, gear: Object.fromEntries(CUP_GEAR.map((r, i) => [r.category, lists[i]])) });
      },
      (error) => console.error('[edit] could not read the shelf', error)
    );
    return () => {
      alive = false;
    };
  }, [db, cup.bag_id]);

  const madeIt = cup.mode === 'made_it';
  const barista = cup.mode === 'barista';
  const cafeChanged = (cafe?.id ?? null) !== cup.place_id || (cafe != null && cafe.id == null);
  const method = CUP_GEAR.map((r) => gear[r.category]?.name).filter(Boolean).join(' · ');
  const roastDay = madeIt && bag?.roasted_at != null ? bag.roasted_at : null;
  const noteValue = note.trim() ? note : null;
  // One per field that differs from the cup as stored: the Save bar counts
  // them (32a). The bag and each piece of gear are one field each (their id
  // and the name copied with it change together).
  const changes = [
    (bag?.id ?? null) !== cup.bag_id || (bag?.name ?? null) !== cup.bean_name,
    ...CUP_GEAR.map((r) => (gear[r.category]?.id ?? null) !== cup[r.id] || (gear[r.category]?.name ?? null) !== cup[r.name]),
    loggedAt !== cup.logged_at,
    productName !== cup.product_name,
    cafeChanged,
    drinkType !== cup.drink_type,
    noteValue !== (cup.note ?? null),
  ].filter(Boolean).length;
  const dirty = changes > 0;

  // Back and the edge swipe ask first while there are changes (19).
  useEffect(() => {
    guardLeave?.(dirty && !busy, () => setSheet('discard'));
  }, [guardLeave, dirty, busy]);
  const leave = () => onBack({ force: true });

  const save = async () => {
    if (busy) return;
    // 25: nothing changed — back to 2c without writing.
    if (!dirty) {
      leave();
      return;
    }
    setBusy(true);
    try {
      await updateCup(db, cup.id, {
        bagId: madeIt ? (bag?.id ?? null) : cup.bag_id,
        brewerId: madeIt ? (gear.brewer?.id ?? null) : cup.brewer_id,
        brewMethod: madeIt ? (gear.brewer?.name ?? null) : cup.brew_method,
        grinderId: madeIt ? (gear.grinder?.id ?? null) : cup.grinder_id,
        grinder: madeIt ? (gear.grinder?.name ?? null) : cup.grinder,
        kettleId: madeIt ? (gear.kettle?.id ?? null) : cup.kettle_id,
        kettle: madeIt ? (gear.kettle?.name ?? null) : cup.kettle,
        scaleId: madeIt ? (gear.scale?.id ?? null) : cup.scale_id,
        scale: madeIt ? (gear.scale?.name ?? null) : cup.scale,
        loggedAt,
        note: noteValue,
        productName: cup.mode === 'packaged' ? productName : cup.product_name,
        cafe: barista && cafeChanged ? cafe : undefined,
        drinkType: barista ? drinkType : cup.drink_type,
      });
      leave();
    } catch (error) {
      console.error('[edit] could not save', error);
      Alert.alert("Couldn't save your changes", String(error?.message ?? error));
      setBusy(false);
    }
  };

  const askDelete = async () => {
    try {
      setDropsLockIn(await deleteDropsLockIn(db, cup.id));
    } catch (error) {
      console.error('[edit] could not check lock-in', error);
    }
    setSheet('delete');
  };

  const remove = async () => {
    if (busy) return;
    setBusy(true);
    try {
      await deleteCup(db, cup.id);
      setSheet(null);
      onDeleted();
    } catch (error) {
      console.error('[edit] could not delete', error);
      Alert.alert("Couldn't delete this cup", String(error?.message ?? error));
      setBusy(false);
    }
  };

  return (
    <View style={styles.screen}>
      <View style={styles.page}>
        <ScreenFrame scroll compact title="Edit cup" leading={<IconButton icon="chevronLeft" accessibilityLabel="Back" onPress={onBack} />}>
          <View style={styles.sections}>
            {madeIt ? (
              <Section label="From my shelf">
                <View style={styles.card}>
                  {bag ? (
                    <FieldRow thumb={<BagThumb bag={bag} size={size.field.height} />} label="Bag" value={bag.name} meta={bagMeta(bag)} onPress={() => setSheet('bag')} />
                  ) : (
                    <FieldRow swatch label="Bag" value="No bag noted" placeholder onPress={() => setSheet('bag')} />
                  )}
                  {method ? (
                    <FieldRow label="Method" value={method} onPress={() => setSheet('gear')} />
                  ) : (
                    <FieldRow label="Method" value="No gear noted" placeholder onPress={() => setSheet('gear')} />
                  )}
                </View>
              </Section>
            ) : null}

            {cup.mode === 'packaged' ? (
              <Section label="Product" variant="plain">
                <View style={styles.card}>
                  <FieldRow
                    image={MODE_ICON.packaged.records}
                    label="Product"
                    value={productName ?? 'No product noted'}
                    placeholder={!productName}
                    onPress={async () => {
                      try {
                        setProducts(await listProductHistory(db));
                      } catch (error) {
                        console.error('[edit] could not read past products', error);
                      }
                      setSheet('product');
                    }}
                  />
                </View>
              </Section>
            ) : null}

            {barista ? (
              <Section label="Café details" variant="plain">
                <View style={styles.card}>
                  {/* TODO(Design Round 16, B5): the short address as meta. None
                      is stored yet (todo.md T-15); no distance or visit count. */}
                  <FieldRow image={MODE_ICON.barista.records} label="Café" value={cafe?.name ?? 'No café noted'} placeholder={!cafe} onPress={() => setSheet('cafe')} />
                  <FieldRow
                    label="Drink"
                    value={drinkType ?? 'No drink noted'}
                    placeholder={!drinkType}
                    onPress={async () => {
                      try {
                        setDrinks(drinkItems(await listDrinkHistory(db, cafe?.id ?? null)));
                      } catch (error) {
                        console.error('[edit] could not read past drinks', error);
                        setDrinks(drinkItems({ here: [], all: [] }));
                      }
                      setSheet('drink');
                    }}
                  />
                </View>
              </Section>
            ) : null}

            <Section label="When">
              <View style={styles.card}>
                <FieldRow
                  label="Date & time"
                  value={dayTimeLine(new Date(loggedAt))}
                  meta={roastDay != null ? `From ${formatDay(roastDay)}, the bag's roast date, to today` : undefined}
                  onPress={() => setSheet('date')}
                />
              </View>
            </Section>

            <Section label="My words" variant="optional">
              <NoteField value={note} onChangeText={setNote} />
            </Section>

            <AsLogged cup={cup} />

            <View style={{ paddingBottom: bottom }}>
              <Button variant="text" stacked destructive label="Delete this cup" onPress={askDelete} />
            </View>
          </View>
        </ScreenFrame>
      </View>

      <SaveBar changes={changes} onSave={save} />

      <PickerSheet
        visible={sheet === 'bag'}
        onClose={() => setSheet(null)}
        label="Bag"
        closeOnPick
        sections={[
          {
            items: [
              { key: NONE_KEY, label: 'No bag', meta: "This cup wasn't from a bag." },
              ...shelf.bags.map((b) => {
                const after = roastedAfter(b, loggedAt);
                const meta = after ? [b.roaster, `roasted ${formatDay(b.roasted_at)}, after this cup`].filter(Boolean).join(' · ') : bagMeta(b);
                return {
                  key: b.id,
                  label: b.name,
                  // 23: only this cup's own bag can be a finished one here.
                  meta: b.finished_at != null ? [`Finished ${formatDay(b.finished_at)}`, meta].filter(Boolean).join(' · ') : meta,
                  thumb: <BagThumb bag={b} size={size.field.height} />,
                  disabled: after,
                  disabledHint: after ? 'Roasted after this cup' : undefined,
                };
              }),
            ],
            selected: bag ? bag.id : NONE_KEY,
            onPick: (id) => setBag(id === NONE_KEY ? null : shelf.bags.find((b) => b.id === id)),
          },
        ]}
      />
      <PickerSheet
        visible={sheet === 'gear'}
        onClose={() => setSheet(null)}
        label="Method"
        // A kind shows when the shelf has one or the cup holds one (a
        // removed kettle's name stays on the cup until cleared here).
        sections={CUP_GEAR.filter((r) => shelf.gear[r.category]?.length || gear[r.category]).map((r) => {
          const list = shelf.gear[r.category] ?? [];
          const kind = GEAR_CATEGORY[r.category];
          return {
            label: kind,
            items: [{ key: NONE_KEY, label: `No ${kind.toLowerCase()}` }, ...list.map(gearItem)],
            selected: gear[r.category] ? pickedGear(gear[r.category], list) : NONE_KEY,
            onPick: (id) => setGear((prev) => ({ ...prev, [r.category]: id === NONE_KEY ? null : list.find((g) => g.id === id) })),
          };
        })}
      />
      <SearchSheet
        visible={sheet === 'product'}
        onClose={() => setSheet(null)}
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
        onAdd={(name) => {
          keep('products', name);
          setProductName(name);
        }}
      />
      <CafeSheet
        visible={sheet === 'cafe'}
        onClose={() => setSheet(null)}
        selected={cafe}
        kept={kept.cafes}
        onPick={(next) => {
          if (next.id == null) keep('cafes', next);
          setCafe(next);
        }}
      />
      <SearchSheet
        visible={sheet === 'drink'}
        onClose={() => setSheet(null)}
        mode="single"
        placeholder="Drink name"
        items={withChosen(drinks, drinkType, kept.drinks)}
        selected={drinkType}
        onPick={setDrinkType}
        onAdd={(name) => {
          keep('drinks', name);
          setDrinkType(name);
        }}
        normalize={normalizeDrink}
      />
      <DateSheet
        visible={sheet === 'date'}
        onClose={() => setSheet(null)}
        label="Date & time"
        mode="datetime"
        value={loggedAt}
        minimum={roastDay != null ? new Date(roastDay) : undefined}
        maximum={new Date()}
        onChange={setLoggedAt}
      />
      <DiscardSheet
        visible={sheet === 'discard'}
        onClose={() => setSheet(null)}
        body="Your edits to this cup won't be saved. The cup stays as it was."
        onDiscard={() => {
          setSheet(null);
          leave();
        }}
      />
      <DeleteSheet visible={sheet === 'delete'} onClose={() => setSheet(null)} cup={cup} dropsLockIn={dropsLockIn} onDelete={remove} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  page: {
    flex: 1,
  },
  sections: {
    gap: spacing.gap.section,
  },
  section: {
    gap: spacing.gap.row,
  },
  // 11a: "As logged" sits a step further from the fields above (margin-top 8).
  asLogged: {
    marginTop: space[8],
  },
  card: {
    borderWidth: shape.borderWidth.box,
    borderColor: color.border.container,
    backgroundColor: color.surface.raised,
  },
  loggedCard: {
    paddingVertical: spacing.inset.container.v,
    paddingHorizontal: spacing.inset.container.h,
    gap: spacing.gap.section,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[12],
  },
  flavours: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.gap.row,
  },
  // 11b: the buttons sit a step under the copy (margin-top 8 over the sheet's gap).
  sheetActions: {
    marginTop: space[8],
    gap: spacing.gap.section,
  },
});
