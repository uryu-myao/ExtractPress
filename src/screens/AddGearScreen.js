import * as Haptics from 'expo-haptics';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Alert, Keyboard, Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import Reanimated from 'react-native-reanimated';
import { Field } from '../components/BagForm';
import DiscardSheet from '../components/DiscardSheet';
import GearPickList from '../components/GearPickList';
import { useRecordDraftIfAny } from '../components/RecordDraft';
import SetupFrame, { useSetupSize } from '../components/SetupFrame';
import BottomSheet from '../components/base/BottomSheet';
import Button from '../components/base/Button';
import Glyph from '../components/base/Glyph';
import IconButton from '../components/base/IconButton';
import StatusNote from '../components/base/StatusNote';
import SearchField from '../components/base/SearchField';
import SegmentedControl from '../components/base/SegmentedControl';
import Text from '../components/base/Text';
import usePressScale from '../components/base/usePressScale';
import { GEAR_CATALOGUE, GEAR_CATEGORIES, GEAR_CATEGORY, GEAR_LIMIT } from '../constants/gear';
import { foldText, matchWordStart } from '../constants/match';
import { useDatabase } from '../data/DatabaseProvider';
import { insertGear, listGearWithUse, recordGearCapPush } from '../data/repository';
import { color, component, icon, layout, size, spacing } from '../theme/tokens';
import ScreenFrame from './ScreenFrame';

/**
 * 3a — "Add gear" (2026-11-17; was 3a minimal, 8c's generic list), pushed
 * from Beans & gear's "Add gear", Home's shelf and 5a's Method.
 *
 * Header: compact, ‹ and the title as every pushed page (D-71; the header
 * stays as built, Uryu 2026-11-17), with 3a's stat "N / 8 Selected": the
 * shelf after saving (gear already owned + checked), since the cap is the
 * shelf's.
 * Body, top to bottom:
 *   tabs     Brewer · Grinder · Kettle · Scale (SegmentedControl, compact so
 *            four hold one line at 375). One category's list at a time.
 *   search   "Search brewers": the Origin sheet's word-start matcher
 *            (matchWordStart) over the active tab's names, the typed part in
 *            ink. The text stays when the tab changes ("Hario" across tabs).
 *   list     the tab's five catalogue rows (constants/gear.json) with their
 *            meta line, then any the user wrote in, multi-select, each with
 *            its picture (GearPickList; Design Turn 41, 42a / 42b, decided
 *            2026-12-08: a 60 × 80 thumbnail, the checkbox at the right end;
 *            written-in gear shows the ink block and type icon it will have
 *            on the shelf). Checks persist across tabs. A row naming gear
 *            already on the shelf (same kind, same name ignoring case and
 *            accents) has an "On your shelf" badge after its name (Uryu,
 *            2026-11-20); it can still be checked.
 *   add      "Not listed — add your own", the list's last row: a dashed
 *            thumb with a plus (42a) → the name sheet. With a search that
 *            matches nothing: "No brewers match “x”." and the row reads
 *            "Add “x” as a brewer" — the same row, no extra emphasis
 *            (confirmed 2026-11-17).
 * Footer: "Save N items" and "N slots left" (as built; 3a's 8-segment meter
 * is not built). Full, a line at the top of the body says what frees a
 * slot (not drawn; design-system.md §9 "Add gear at the cap").
 *
 * The name sheet (not drawn; confirmed 2026-11-17): "Add a brewer", one
 * Name field (the search text carried in), category from the tab. The new
 * gear appears CHECKED in the tab's list and is saved with Save, not on its
 * own: one save point, so Back still cancels everything. A name matching a
 * row already in the tab (ignoring case and accents) checks that row
 * instead of adding a second.
 *
 * At the cap (0 slots left): unchecked rows and the add button lock;
 * checked rows can still be unchecked; the line above the tabs says what to do. A tap
 * on a locked row or the locked button gives the warning haptic and is
 * counted (recordGearCapPush): a tap PAST the cap is wanting more than
 * allowed, which reaching 8 is not (schema.ts gear_cap_pushes). Counted at
 * most once per category per visit, so a few frustrated taps are one wish.
 * The light impact the moment the cap is reached stays (§1 Selection limit).
 *
 * Save writes the checked gear in the order it was checked; a catalogue pick
 * copies name, maker, meta and its art's key (insertGear; migration 19). The first of a category becomes
 * its default. From the Record sheet, the first of each kind added goes on
 * this cup (not only the defaults).
 *
 * First setup's first step, "Setup · 1 of 2" (phase-2 first-run-shelf,
 * 2026-12-18; replaces 36c): this screen with `setup` = { step, onNext },
 * on its own frame (SetupFrame: the head and the foot pinned, the list
 * scrolling between them, so the tabs stay in view). The same catalogue,
 * cap (8, across the tabs), name sheet, cap pushes and discard guard as 3a.
 * What changes:
 *   head    ‹ (back to Welcome) and the step; the magnifier at the right
 *           opens the search under the tabs (collapsed until then; again
 *           closes it and clears it). No Skip setup. "What do you brew
 *           with?" / "Pick your usual brewer. You can add more gear later."
 *   tabs    the four, sharing the row (SegmentedControl fill), Brewer
 *           first; a tab with a pick carries a small mark. Changing tab
 *           clears the search (the board's way; 3a keeps it)
 *   rows    GearPickList setup: a picked row turns green; DEFAULT on the
 *           first pick of a kind with no default on the shelf (moving to
 *           the next pick of that kind if it is unchecked); gear already on
 *           the shelf (same kind, same name ignoring case and accents)
 *           shows "On your shelf" and "Add another" in place of the box:
 *           the press picks a second one
 *   add     "Add your own brewer" (the name sheet), or "Add “x” as a
 *           brewer" with a search that matches nothing
 *   footer  a line over the button: nothing picked, "You can set up your
 *           gear later in Profile." and CONTINUE WITHOUT GEAR (or, with
 *           gear on the shelf, "Your gear is saved on your shelf." and
 *           CONTINUE); picked, "N selected · First pick per category is the
 *           default." and SAVE & CONTINUE; from 6 on the shelf the line
 *           counts the slots left instead
 * Save writes the picks and goes on to the bag; this step stays under it
 * with nothing picked and the shelf read again, so Back from the bag shows
 * what was saved as "On your shelf" and a second Save writes nothing twice.
 */
const PLURAL = { brewer: 'brewers', grinder: 'grinders', kettle: 'kettles', scale: 'scales' };
const TABS = GEAR_CATEGORIES.map((value) => ({ value, label: GEAR_CATEGORY[value] }));
const keyOf = (category, name) => `${category}/${name}`;
// The shelf's gear matched by kind and name, ignoring case and accents.
const ownedKey = (category, name) => `${category}/${foldText(tidy(name))}`;
const ON_SHELF = 'On your shelf';
const tidy = (s) => s.trim().replace(/\s+/g, ' ');

const CATALOGUE_ROWS = GEAR_CATALOGUE.map((g) => ({ ...g, key: keyOf(g.category, g.name) }));

const warn = () => {
  if (Platform.OS !== 'web') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
};

export default function AddGearScreen({ onBack, setup, guardLeave }) {
  const db = useDatabase();
  // In the Record sheet the gear added goes on this cup; from Home it just joins the shelf.
  const chooseGear = useRecordDraftIfAny()?.chooseGear;
  const [owned, setOwned] = useState(null);
  const [tab, setTab] = useState(GEAR_CATEGORIES[0]);
  const [query, setQuery] = useState('');
  // Keys, in the order checked (the first of a category becomes its default).
  const [selected, setSelected] = useState([]);
  // Gear written in on the name sheet this visit: { key, category, name }.
  const [written, setWritten] = useState([]);
  const [naming, setNaming] = useState(null);
  const pushed = useRef(new Set());
  const saving = useRef(false);
  // Setup: the search, collapsed until the magnifier is tapped.
  const [searching, setSearching] = useState(false);

  // The shelf as it is: its size for the cap, and what's on it, by kind and
  // folded name, for "On your shelf" (Uryu, 2026-11-20); the kinds that
  // already have a default (setup's DEFAULT tag).
  const [ownedKeys, setOwnedKeys] = useState(() => new Set());
  const [defaulted, setDefaulted] = useState(() => new Set());
  const alive = useRef(true);
  useEffect(() => () => (alive.current = false), []);
  const loadShelf = useCallback(
    () =>
      listGearWithUse(db).then(
        (gear) => {
          if (!alive.current) return;
          setOwned(gear.length);
          setOwnedKeys(new Set(gear.map((g) => ownedKey(g.category, g.name))));
          setDefaulted(new Set(gear.filter((g) => g.is_default === 1).map((g) => g.category)));
        },
        () => alive.current && setOwned((n) => n ?? 0)
      ),
    [db]
  );
  useEffect(() => {
    loadShelf();
  }, [loadShelf]);

  const total = (owned ?? 0) + selected.length;
  const left = GEAR_LIMIT - total;
  const full = owned == null || left <= 0;
  const q = tidy(query);

  const rows = useMemo(() => [...CATALOGUE_ROWS, ...written].filter((g) => g.category === tab), [tab, written]);
  // Setup's DEFAULT: the first pick of each kind with no default on the shelf.
  const firstPicks = useMemo(() => {
    const all = [...CATALOGUE_ROWS, ...written];
    const first = new Set();
    const seen = new Set();
    for (const key of selected) {
      const g = all.find((r) => r.key === key);
      if (!g || seen.has(g.category)) continue;
      seen.add(g.category);
      if (!defaulted.has(g.category)) first.add(key);
    }
    return first;
  }, [selected, written, defaulted]);
  const shown = useMemo(() => {
    const list = rows.map((g) => {
      const onShelf = ownedKeys.has(ownedKey(g.category, g.name));
      return {
        name: g.key,
        label: g.name,
        meta: g.meta,
        // Already on the shelf: a badge after the name, set apart from the
        // meta line's facts (Uryu, 2026-11-20); still checkable (two of the
        // same is a fair shelf). Setup: its own row (owned), and the badge is DEFAULT.
        badge: setup ? (firstPicks.has(g.key) ? 'Default' : undefined) : onShelf ? ON_SHELF : undefined,
        owned: setup ? onShelf : undefined,
        hit: q ? matchWordStart(g.name, q) : null,
        gear: { category: g.category, maker: g.maker, art: g.art },
      };
    });
    return q ? list.filter((r) => r.hit) : list;
  }, [rows, q, ownedKeys, setup, firstPicks]);

  const toggle = (key) => {
    const adding = !selected.includes(key);
    // §1 Selection limit: a light impact the moment the cap is reached, once.
    if (adding && total + 1 === GEAR_LIMIT && Platform.OS !== 'web') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setSelected((prev) => (prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]));
  };

  // A tap past the cap, on this tab: once per category per visit.
  const pushCap = () => {
    warn();
    if (owned == null || pushed.current.has(tab)) return;
    pushed.current.add(tab);
    recordGearCapPush(db, tab).catch((error) => console.warn('[gear] cap push not recorded', error));
  };

  const addWritten = (raw) => {
    const name = tidy(raw);
    if (!name) return;
    const same = rows.find((g) => foldText(g.name) === foldText(name));
    const key = same ? same.key : keyOf(tab, name);
    if (!same) setWritten((prev) => [...prev, { key, category: tab, name }]);
    setSelected((prev) => (prev.includes(key) ? prev : [...prev, key]));
    if (total + 1 === GEAR_LIMIT && !selected.includes(key) && Platform.OS !== 'web') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setQuery('');
    setNaming(null);
  };

  const save = async () => {
    // One save per press (a second tap while it writes would write twice).
    if (saving.current) return;
    saving.current = true;
    try {
      const all = [...CATALOGUE_ROWS, ...written];
      const items = selected.map((key) => {
        const g = all.find((r) => r.key === key);
        return { name: g.name, category: g.category, maker: g.maker ?? null, meta: g.meta ?? null, art: g.art ?? null };
      });
      const { added } = await insertGear(db, items, GEAR_LIMIT);
      // In the Record sheet the gear just added is what this cup is made
      // with: the first of each kind checked goes on it, whatever the
      // shelf's defaults (Uryu, 2026-11-18: a new dripper didn't follow the
      // cup, which only took the defaults). A kind with nothing added keeps
      // this cup's pick.
      if (chooseGear) {
        const pick = {};
        for (const kind of GEAR_CATEGORIES) {
          const fresh = added.find((g) => g.category === kind);
          if (fresh) pick[kind] = fresh;
        }
        chooseGear(pick);
      }
      guardLeave?.(false);
      if (setup) {
        // This step stays under the bag: nothing picked, the shelf read
        // again, so Back shows the saved gear as on the shelf and nothing
        // is written twice.
        setSelected([]);
        setQuery('');
        setSearching(false);
        await loadShelf();
        setup.onNext();
      } else onBack({ force: true });
    } catch (error) {
      console.error('[gear] could not add', error);
      Alert.alert("This gear wasn't added", `Your picks are still here. ${String(error?.message ?? error)}`);
    } finally {
      saving.current = false;
    }
  };

  const n = selected.length;
  // Leaving with gear checked asks first (Planner, 2026-11-27: as Add a bag
  // and Log a cup). ‹ asks here; the edge swipe through guardLeave. After a
  // save the screen leaves with { force: true }.
  const [discarding, setDiscarding] = useState(false);
  const askDiscard = () => {
    Keyboard.dismiss();
    setDiscarding(true);
  };
  useEffect(() => {
    guardLeave?.(n > 0, askDiscard);
  }, [guardLeave, n]); // eslint-disable-line react-hooks/exhaustive-deps
  const back = () => (n > 0 ? askDiscard() : onBack());
  const noMatch = Boolean(q) && shown.length === 0;
  const slotsLine = owned == null ? null : left === 1 ? '1 slot left' : `${Math.max(left, 0)} slots left`;
  // Full only: what frees a slot, at the top with the header's counter
  // (design-system.md §9 "Add gear at the cap"). Unchecking here, or, with
  // nothing checked, removing gear in My gear (Design 2026-10-20).
  const fullLine = owned != null && left <= 0 ? (n > 0 ? 'No slots left. Uncheck one to choose another.' : 'No slots left. Remove gear from My gear to free one.') : null;

  const sheets = (
    <>
      <NameSheet naming={naming} onClose={() => setNaming(null)} onAdd={addWritten} />
      {/* The Planner's words for Add a bag (2026-11-27), said of gear. TODO: Planner to confirm. */}
      <DiscardSheet
        visible={discarding}
        onClose={() => setDiscarding(false)}
        title="Leave without adding this gear?"
        body="Nothing you've entered will be kept."
        discardLabel="Leave"
        onDiscard={() => {
          setDiscarding(false);
          guardLeave?.(false);
          onBack({ force: true });
        }}
      />
    </>
  );

  if (setup) {
    return (
      <View style={styles.screen}>
        <SetupGear
          step={setup.step}
          onBack={back}
          tab={tab}
          onTab={(next) => {
            setTab(next);
            setQuery('');
          }}
          marks={GEAR_CATEGORIES.filter((kind) => selected.some((key) => key.startsWith(`${kind}/`)))}
          searching={searching}
          onSearch={() => {
            setSearching((on) => !on);
            setQuery('');
          }}
          query={query}
          onQuery={setQuery}
          fullLine={fullLine}
          noMatch={noMatch}
          list={
            <GearPickList
              setup
              items={noMatch ? [] : shown}
              selected={selected}
              locked={full}
              lockedHint={n === 0 ? 'No slots left. Remove gear from My gear to free one.' : undefined}
              onToggle={toggle}
              onLockedPress={pushCap}
              add={{
                label: noMatch ? `Add “${q}” as a ${GEAR_CATEGORY[tab].toLowerCase()}` : `Add your own ${GEAR_CATEGORY[tab].toLowerCase()}`,
                onPress: () => setNaming({ category: tab, name: q }),
              }}
            />
          }
          picked={n}
          left={owned == null ? null : Math.max(left, 0)}
          total={total}
          shelved={(owned ?? 0) > 0}
          ready={owned != null}
          onContinue={n > 0 ? save : setup.onNext}
        />
        {sheets}
      </View>
    );
  }

  return (
    // The name sheet sits beside the frame, not in its scrolling content (as 3e's).
    <View style={styles.screen}>
      <ScreenFrame
        scroll
        compact
        title="Add gear"
        leading={<IconButton icon="chevronLeft" accessibilityLabel="Back" onPress={back} />}
        stat={owned != null ? { value: `${total} / ${GEAR_LIMIT}`, label: 'Selected' } : undefined}
        footer={
          <View style={styles.footer}>
            {/* "Save 0 items" says why it is off, so a press warns (§1). */}
            <Button label={n === 1 ? 'Save 1 item' : `Save ${n} items`} onPress={save} disabled={n === 0 || owned == null} warnWhenDisabled={n === 0} />
            {slotsLine ? (
              <Text variant="bodySm" color="secondary" style={styles.slots}>
                {slotsLine}
              </Text>
            ) : null}
          </View>
        }>
        <View style={styles.body}>
          {fullLine ? <StatusNote text={fullLine} /> : null}
          <SegmentedControl compact options={TABS} value={tab} onChange={setTab} />
          {/* SearchField grows to fill a row (beside Back elsewhere); in this column it needs a row of its own to keep its height. */}
          <View style={styles.searchRow}>
            <SearchField value={query} onChangeText={setQuery} placeholder={`Search ${PLURAL[tab]}`} accessibilityLabel={`Search ${PLURAL[tab]}`} />
          </View>
          {noMatch ? (
            <Text variant="body" color="secondary">
              {`No ${PLURAL[tab]} match “${q}”.`}
            </Text>
          ) : null}
          <GearPickList
            items={noMatch ? [] : shown}
            selected={selected}
            locked={full}
            lockedHint={n === 0 ? 'No slots left. Remove gear from My gear to free one.' : undefined}
            onToggle={toggle}
            onLockedPress={pushCap}
            add={{
              label: noMatch ? `Add “${q}” as a ${GEAR_CATEGORY[tab].toLowerCase()}` : 'Not listed — add your own',
              onPress: () => setNaming({ category: tab, name: q }),
            }}
          />
        </View>
      </ScreenFrame>
      {sheets}
    </View>
  );
}

/** Where the slots-left count takes over setup's footer line: from this many on the shelf (the board's 6). */
const SLOTS_FROM = GEAR_LIMIT - 2;

/** First setup's Gear step (see the top): SetupFrame, the tabs, the search, the list, the footer. */
function SetupGear({ step, onBack, tab, onTab, marks, searching, onSearch, query, onQuery, fullLine, noMatch, list, picked, left, total, shelved, ready, onContinue }) {
  const { compact } = useSetupSize();
  const sg = component.setupGear;
  const lineVariant = compact ? 'finePrint' : 'smallLine';
  const strongVariant = compact ? 'finePrintStrong' : 'smallLineStrong';
  const summary =
    picked > 0 ? (
      <Text variant={lineVariant} color="secondary" style={styles.centred}>
        <Text variant={strongVariant} color="primary">{`${picked} selected`}</Text>
        {` · ${total >= SLOTS_FROM && left != null ? (left === 0 ? 'No slots left' : left === 1 ? '1 slot left' : `${left} slots left`) : 'First pick per category is the default.'}`}
      </Text>
    ) : (
      <Text variant={lineVariant} color="secondary" style={styles.centred}>
        {shelved ? 'Your gear is saved on your shelf.' : 'You can set up your gear later in Profile.'}
      </Text>
    );
  return (
    <SetupFrame
      step={step}
      onBack={onBack}
      trailing={<SearchToggle on={searching} kind={PLURAL[tab]} onPress={onSearch} />}
      title="What do you brew with?"
      line="Pick your usual brewer. You can add more gear later."
      footer={
        <>
          <View style={[styles.summary, { minHeight: compact ? sg.summary.minHeightCompact : sg.summary.minHeight }]}>{summary}</View>
          <Button label={picked > 0 ? 'Save & continue' : shelved ? 'Continue' : 'Continue without gear'} onPress={onContinue} disabled={!ready} />
        </>
      }>
      <View style={[styles.setupTabs, { paddingBottom: compact ? sg.tabs.bottomCompact : sg.tabs.bottom }]}>
        <SegmentedControl fill options={TABS} value={tab} onChange={onTab} marks={marks} />
      </View>
      {searching ? (
        <View style={styles.setupSearch}>
          <SearchField value={query} onChangeText={onQuery} placeholder={`Search ${PLURAL[tab]}`} accessibilityLabel={`Search ${PLURAL[tab]}`} autoFocus />
        </View>
      ) : null}
      {fullLine ? (
        <View style={styles.setupSearch}>
          <StatusNote text={fullLine} />
        </View>
      ) : null}
      <ScrollView
        style={styles.setupList}
        contentContainerStyle={[styles.setupListContent, { paddingBottom: compact ? sg.listBottomCompact : sg.listBottom }]}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        automaticallyAdjustKeyboardInsets>
        {noMatch ? (
          <Text variant="body" color="secondary" style={styles.noMatch}>
            {`No matching ${PLURAL[tab]}.`}
          </Text>
        ) : null}
        {list}
      </ScrollView>
    </SetupFrame>
  );
}

/** The magnifier at the head's right (setup): a bare glyph, scaling when pressed (§1). */
function SearchToggle({ on, kind, onPress }) {
  const press = usePressScale();
  return (
    <Pressable
      onPress={onPress}
      onPressIn={press.in}
      onPressOut={press.out}
      hitSlop={(size.tapTarget - icon.lg.size) / 2}
      accessibilityRole="button"
      accessibilityLabel={on ? 'Close search' : `Search ${kind}`}
      accessibilityState={{ expanded: on }}>
      <Reanimated.View style={press.style}>
        <Glyph name="search" token={icon.lg} color={color.text.primary} />
      </Reanimated.View>
    </Pressable>
  );
}

/**
 * "Not listed — add your own" (not drawn; confirmed 2026-11-17): a name, the
 * category from the tab. Maker, photo and the rest are 3e's, later. The
 * copy ("Add a grinder", "Add") is ours, confirmed 2026-11-18.
 */
function NameSheet({ naming, onClose, onAdd }) {
  const [name, setName] = useState('');
  // The last opening's, so the sheet keeps its title while it slides out.
  const [shown, setShown] = useState(null);
  useEffect(() => {
    if (!naming) return;
    setName(naming.name);
    setShown(naming);
  }, [naming]);
  const kind = shown ? GEAR_CATEGORY[shown.category].toLowerCase() : '';
  return (
    <BottomSheet visible={Boolean(naming)} onClose={onClose} keyboard swipeToClose>
      <Text variant="displaySm" color="primary">
        {`Add a ${kind}`}
      </Text>
      <Field key={naming ? 'open' : 'closing'} label="Name" value={name} onChangeText={setName} autoFocus={Boolean(naming)} />
      <Button label="Add" onPress={() => onAdd(name)} disabled={!tidy(name)} />
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  body: {
    gap: spacing.gap.section,
  },
  searchRow: {
    flexDirection: 'row',
  },
  footer: {
    gap: spacing.gap.row,
  },
  slots: {
    textAlign: 'center',
  },
  centred: {
    textAlign: 'center',
  },
  summary: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  setupTabs: {
    paddingHorizontal: layout.gutter,
  },
  setupSearch: {
    flexDirection: 'row',
    paddingHorizontal: layout.gutter,
    paddingBottom: component.setupGear.search.bottom,
  },
  setupList: {
    flex: 1,
  },
  setupListContent: {
    paddingHorizontal: layout.gutter,
  },
  noMatch: {
    paddingVertical: spacing.gap.row,
  },
});
