import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AppState, ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import IconButton from '../components/base/IconButton';
import SegmentedControl from '../components/base/SegmentedControl';
import {
  ByYear,
  CoffeeMix,
  FirstCup,
  Metrics,
  MonthCalendar,
  MostLogged,
  MyRatings,
  PeriodRow,
  StatsEmpty,
  StatsPanel,
  YearGrid,
  dayHeading,
  monthName,
} from '../components/StatsBlocks';
import StatsCupsSheet from '../components/StatsCupsSheet';
import { MODE_LABEL } from '../constants/cups';
import { formatDayWithYear } from '../constants/dates';
import { byYear, cupsIn, cupsOfEntry, dayParts, firstCup, mixOf, mostLogged, ratingsOf, summarise } from '../data/coffeeStats';
import { useDatabase } from '../data/DatabaseProvider';
import { listAllBags, listCups, listGearWithUse, onCupsChanged, onShelfChanged } from '../data/repository';
import { component, layout, spacing } from '../theme/tokens';
import ScreenFrame from './ScreenFrame';

const cs = component.coffeeStats;

/**
 * Coffee stats (design/visual/delivery/phase-2/coffee-stats-periods; Uryu,
 * 2026-12-16; todo.md T-24): the page behind Home's stats panel (HomeStats,
 * its ›) and behind Profile's Coffee stats row (profile A, 2026-12-16),
 * pushed over the tabs and the bar (ShellStack 'stats').
 *
 * Header: compact, "Coffee stats" beside Back. Under it, pinned (the
 * prototype's .top: only the page under it scrolls), Month · Year · All
 * time, three equal chips (SegmentedControl `fill`). The page opens on
 * `scope`: Month from Home, All time from Profile. Month and Year open on
 * the present; the three share one date, so Year shows the year Month was
 * on, and back.
 *
 * The panel (StatsBlocks.StatsPanel), each period's:
 *   Month     ‹ October 2026 ›, a calendar month at a time back to the first
 *             cup's month and on to this one. The numbers, then the month's
 *             calendar (B); a day with cups opens its cups
 *   Year      ‹ 2026 ›, the same bounds by year. The numbers, then Cups by
 *             month (12 mini months); a month opens it in Month
 *   All time  "Since ‹the first cup's month›". The numbers, then By year (a
 *             year opens it in Year); with one year of records only, First
 *             cup in its place (first-year.png) and not again at the foot
 * Then, on the page: Coffee mix (C); My ratings (only with a rated cup);
 * Most logged (not with one cup in the period); on All time with two years
 * or more, First cup. A period with no cups keeps the panel (its calendar
 * and zeros) and shows its line instead of the blocks.
 * A category, a rating, a Most logged entry and a day open StatsCupsSheet:
 * those cups of the period, each to its record (2c, pushed over this page).
 *
 * Back: a year opened from By year, or a month from Cups by month, goes back
 * to where it was opened from (the prototype's path) before leaving the
 * page; choosing a chip starts that over. The edge swipe always leaves.
 * TODO(Design): the prototype also steps back through chip changes; here a
 * chip is a choice, not a step to undo.
 *
 * The rules (logged_at, local days, unrated cups, the reset) are
 * data/coffeeStats.ts's. Read on open, again when a cup or the shelf
 * changes (a new, edited or deleted cup), and when the app comes back to
 * the front (a new day moves today).
 *
 * Props: onBack, onOpenCup (id) → 2c, scope ('month' | 'year' | 'all',
 * the period it opens on; default 'month')
 */
const SCOPES = [
  { value: 'month', label: 'Month' },
  { value: 'year', label: 'Year' },
  { value: 'all', label: 'All time' },
];

const shortDay = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric' });
const timeFormat = new Intl.DateTimeFormat(undefined, { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
const cupsWord = (n) => `${n} ${n === 1 ? 'cup' : 'cups'}`;

export default function CoffeeStatsScreen({ onBack, onOpenCup, scope: initialScope = 'month' }) {
  const db = useDatabase();
  const insets = useSafeAreaInsets();
  const narrow = useWindowDimensions().width < cs.narrowBelow;
  const scrollRef = useRef(null);
  const [data, setData] = useState(null); // { cups, bags, gear, now }
  const [view, setView] = useState(() => {
    const t = dayParts(Date.now());
    return { scope: initialScope, y: t.y, m: t.m };
  });
  const [path, setPath] = useState([]);
  // The sheet's subject, kept while it slides out: { type: 'day', d } |
  // { type: 'mode', mode } | { type: 'rating', stars } | { type: 'most', kind, key, name }
  const [sheet, setSheet] = useState(null);
  const [sheetShown, setSheetShown] = useState(false);

  const load = useCallback(() => {
    Promise.all([listCups(db), listAllBags(db), listGearWithUse(db)]).then(
      ([cups, bags, gear]) => setData({ cups, bags: new Map(bags.map((b) => [b.id, b])), gear: new Map(gear.map((g) => [g.id, g])), now: Date.now() }),
      (error) => console.error('[stats] could not read', error)
    );
  }, [db]);

  useEffect(() => {
    load();
    const offCups = onCupsChanged(load);
    const offShelf = onShelfChanged(load);
    const app = AppState.addEventListener('change', (next) => next === 'active' && load());
    return () => {
      offCups();
      offShelf();
      app.remove();
    };
  }, [load]);

  const today = dayParts(data?.now ?? Date.now());
  const all = data?.cups ?? [];
  const first = useMemo(() => firstCup(all), [all]);
  const start = first ? dayParts(first.logged_at) : null;
  const period = useMemo(() => cupsIn(all, view.scope, view.y, view.m), [all, view]);
  const summary = summarise(period);
  const years = useMemo(() => byYear(all, today.y), [all, today.y]);
  const most = useMemo(() => mostLogged(period), [period]);
  const ratings = ratingsOf(period);

  const { scope, y, m } = view;
  const periodName = scope === 'month' ? `${monthName(y, m)} ${y}` : scope === 'year' ? String(y) : 'All time';
  const title = scope === 'all' ? (start ? `Since ${monthName(start.y, start.m)} ${start.y}` : 'All time') : periodName;

  const show = (next) => {
    setSheetShown(false);
    setView(next);
    scrollRef.current?.scrollTo({ y: 0, animated: false });
  };
  const choose = (next) => {
    if (next === scope) return;
    setPath([]);
    show({ ...view, scope: next });
  };
  const drill = (next) => {
    setPath((p) => [...p, view]);
    show(next);
  };
  const back = () => {
    if (!path.length) return onBack();
    setPath((p) => p.slice(0, -1));
    show(path[path.length - 1]);
  };
  const step = (delta) => {
    setSheetShown(false);
    if (scope === 'month') {
      const d = new Date(y, m + delta, 1);
      setView({ scope, y: d.getFullYear(), m: d.getMonth() });
    } else setView({ scope, y: y + delta, m });
  };

  const index = (yy, mm) => yy * 12 + mm;
  const arrows =
    scope === 'all'
      ? {}
      : {
          prev: {
            label: scope === 'month' ? 'Previous month' : 'Previous year',
            off: !start || (scope === 'month' ? index(y, m) <= index(start.y, start.m) : y <= start.y),
            onPress: () => step(-1),
          },
          next: {
            label: scope === 'month' ? 'Next month' : 'Next year',
            off: scope === 'month' ? index(y, m) >= index(today.y, today.m) : y >= today.y,
            onPress: () => step(1),
          },
        };

  const open = (subject) => {
    setSheet(subject);
    setSheetShown(true);
  };
  const sheetCups = useMemo(() => {
    if (!sheet) return [];
    switch (sheet.type) {
      case 'day':
        return period.filter((c) => dayParts(c.logged_at).d === sheet.d);
      case 'mode':
        return period.filter((c) => c.mode === sheet.mode);
      case 'rating':
        return period.filter((c) => c.rating === sheet.stars);
      default:
        return cupsOfEntry(period, sheet.kind, sheet.key);
    }
  }, [sheet, period]);
  // Its last cup deleted (from 2c over this page): nothing left to list.
  useEffect(() => {
    if (sheetShown && data && sheetCups.length === 0) setSheetShown(false);
  }, [sheetShown, sheetCups.length, data]);

  const sheetHeading = !sheet
    ? ''
    : sheet.type === 'day'
      ? dayHeading(y, m, sheet.d)
      : sheet.type === 'mode'
        ? MODE_LABEL[sheet.mode]
        : sheet.type === 'rating'
          ? `${sheet.stars} ${sheet.stars === 1 ? 'star' : 'stars'}`
          : sheet.name;
  const sheetEyebrow = sheet?.type === 'day' ? cupsWord(sheetCups.length) : `${periodName} · ${cupsWord(sheetCups.length)}`;
  const when = (cup) =>
    sheet?.type === 'day'
      ? timeFormat.format(new Date(cup.logged_at))
      : scope === 'all'
        ? formatDayWithYear(cup.logged_at)
        : shortDay.format(new Date(cup.logged_at));

  const severalYears = years.length > 1;
  const empty = period.length === 0;

  return (
    <View style={styles.screen}>
      <ScreenFrame compact title="Coffee stats" leading={<IconButton icon="chevronLeft" accessibilityLabel="Back" onPress={back} />}>
        <View style={styles.scopes}>
          <SegmentedControl fill options={SCOPES} value={scope} onChange={choose} />
        </View>
        <ScrollView
          ref={scrollRef}
          style={styles.scroller}
          contentContainerStyle={[styles.page, { paddingBottom: Math.max(insets.bottom, layout.screen.bottom) }]}>
          {data ? (
            <>
              <StatsPanel narrow={narrow}>
                <PeriodRow title={title} prev={arrows.prev} next={arrows.next} />
                <Metrics summary={summary} narrow={narrow} />
                {scope === 'month' ? (
                  <MonthCalendar
                    y={y}
                    m={m}
                    cups={period}
                    today={today}
                    chosen={sheetShown && sheet?.type === 'day' ? sheet.d : null}
                    onDay={(d) => open({ type: 'day', d })}
                  />
                ) : scope === 'year' ? (
                  <YearGrid y={y} cups={period} today={today} narrow={narrow} onMonth={(mm) => drill({ scope: 'month', y, m: mm })} />
                ) : severalYears ? (
                  <ByYear rows={years} nowYear={today.y} onYear={(yy) => drill({ scope: 'year', y: yy, m })} />
                ) : first ? (
                  <FirstCup inset cup={first} onPress={() => onOpenCup(first.id)} />
                ) : null}
              </StatsPanel>
              {empty ? (
                scope === 'all' ? (
                  // TODO(Design): no board for All time with no cups (Home only opens this page with one).
                  <StatsEmpty title="No cups yet" line="Log a cup to see your coffee stats." />
                ) : (
                  <StatsEmpty title={`No cups in ${periodName}`} line={`Choose another ${scope} to see your coffee stats.`} />
                )
              ) : (
                <>
                  <CoffeeMix cups={period} mix={mixOf(period)} narrow={narrow} onMode={(mode) => open({ type: 'mode', mode })} />
                  {ratings.rated ? <MyRatings ratings={ratings} onRating={(stars) => open({ type: 'rating', stars })} /> : null}
                  {period.length > 1 && most.length ? (
                    <MostLogged
                      entries={most}
                      tried={scope === 'all'}
                      bags={data.bags}
                      gear={data.gear}
                      onEntry={(entry) => open({ type: 'most', kind: entry.kind, key: entry.key, name: entry.name })}
                    />
                  ) : null}
                  {scope === 'all' && severalYears && first ? <FirstCup cup={first} onPress={() => onOpenCup(first.id)} /> : null}
                </>
              )}
            </>
          ) : null}
        </ScrollView>
      </ScreenFrame>
      <StatsCupsSheet
        visible={sheetShown}
        onClose={() => setSheetShown(false)}
        eyebrow={sheetEyebrow}
        heading={sheetHeading}
        cups={sheetCups}
        when={when}
        onOpen={onOpenCup}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  // The chips cs.scope.top under the header's row: ScreenFrame's body already
  // starts inset.container.v below it.
  scopes: {
    marginTop: cs.scope.top - spacing.inset.container.v,
  },
  // Out to the screen's edges, so the page scrolls under nothing but the chips.
  scroller: {
    flex: 1,
    marginTop: cs.scope.bottom,
    marginHorizontal: -layout.gutter,
  },
  page: {
    paddingHorizontal: layout.gutter,
  },
});
