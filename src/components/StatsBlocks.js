import { Image, Pressable, StyleSheet, View } from 'react-native';
import Reanimated from 'react-native-reanimated';
import { MODE_LABEL, archiveLines } from '../constants/cups';
import { MODE_ICON } from '../constants/modeIcons';
import { formatDayWithYear } from '../constants/dates';
import { STATS_MODES, cupsByDay, daysInMonth, formatAverage, heatStep, mondayOffset, sharePercent } from '../data/coffeeStats';
import { color, component, icon, shape, size, spacing, state, textStyle } from '../theme/tokens';
import Chevron from './base/Chevron';
import Glyph from './base/Glyph';
import ModeThumb from './base/ModeThumb';
import Text from './base/Text';
import usePressScale from './base/usePressScale';
import BagThumb from './BagThumb';
import GearThumb from './GearThumb';
import { trimToLineHeight } from './HomeStats';

const cs = component.coffeeStats;

/**
 * Coffee stats' blocks (design/visual/delivery/phase-2/coffee-stats-periods:
 * stats.html and the month / year / all-time boards; Uryu, 2026-12-16). The
 * screen (CoffeeStatsScreen) puts them together; each is drawn as the
 * prototype's final `.b` styles draw it. Values: component.coffeeStats.
 *
 *   StatsPanel     the top panel: surface.raised in a 2 border.container frame
 *   PeriodRow      the period's name between ‹ and › (Month, Year), or alone
 *                  and centred (All time, "Since March 2023"). An arrow that
 *                  can't go further is drawn in border.muted and does nothing
 *   Metrics        Cups (accent), Days logged, Rated 4★ & up, between two rules
 *   MonthCalendar  Monday first; a day's fill by its cups (1, 2, 3+); today
 *                  underlined, days after it lighter; a day with cups opens
 *                  its sheet (the chosen day outlined in ink while it shows);
 *                  the key under it when the month has cups
 *   YearGrid       "Cups by month" and its key, then 12 mini months, 4 × 3;
 *                  each its count and its days in the month's heat (1 a little
 *                  deeper); days to come are an empty frame; the month now
 *                  underlined. A month opens it in Month
 *   ByYear         All time: a row a year, newest first; the bar as long as
 *                  the year's share of the busiest year, in the categories'
 *                  tints; "To date" under this year. A year opens it in Year
 *   FirstCup       the first cup logged, its date; opens its record (2c).
 *                  `inset`: inside the panel (one year of records), else a
 *                  panel of its own at the page's end
 *   CoffeeMix      the bar, then the three categories: icon, name, count,
 *                  share; a category with cups opens its cups
 *   MyRatings      5★ to 1★, each row's track as long as its share of the
 *                  largest; the average of the rated cups. A row with cups
 *                  opens them
 *   MostLogged     bean, brewer, café, packaged: the most logged of each, its
 *                  picture (the bag's, the brewer's own or its kind's; the
 *                  category's tile for a café and a packaged coffee), its
 *                  count; "· N tried" on All time. Opens its cups
 *   StatsEmpty     a period with no cups: its line under the panel
 * Pressed: a framed or filled thing darkens (state.pressed.row over it, the
 * rows out to their edges); the bare arrows scale (§1).
 */

/** A serif numeral drawn in its token's line box on iOS (HomeStats' trim). */
function Numeral({ variant, color: tone = 'primary', children, style }) {
  return (
    <Text variant={variant} color={tone} style={[{ marginVertical: trimToLineHeight(textStyle[variant]) }, style]}>
      {children}
    </Text>
  );
}

const countFormat = new Intl.NumberFormat('en-US');
const fmt = (n) => countFormat.format(n);
const monthLong = new Intl.DateTimeFormat('en-US', { month: 'long' });
const monthShort = new Intl.DateTimeFormat('en-US', { month: 'short' });
const dayLong = new Intl.DateTimeFormat('en-US', { month: 'long', day: 'numeric' });
export const monthName = (y, m) => monthLong.format(new Date(y, m, 1));
const WEEKDAYS = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];

/** Rows of 7: null before the 1st and after the last day. */
function weeksOf(y, m) {
  const offset = mondayOffset(y, m);
  const n = daysInMonth(y, m);
  const cells = Array.from({ length: Math.ceil((offset + n) / 7) * 7 }, (_, i) => {
    const d = i - offset + 1;
    return d >= 1 && d <= n ? d : null;
  });
  return Array.from({ length: cells.length / 7 }, (_, w) => cells.slice(w * 7, w * 7 + 7));
}

/** Is (y, m, d) after today? */
const afterToday = (today, y, m, d) => y > today.y || (y === today.y && (m > today.m || (m === today.m && d > today.d)));

/** A block's title row: the serif title, and at its end an eyebrow or a node. */
function TitleRow({ title, variant = 'displaySm', aside, gap, endPad = 0 }) {
  return (
    <View style={[styles.titleRow, { marginBottom: gap }]}>
      <Text variant={variant} accessibilityRole="header">
        {title}
      </Text>
      {typeof aside === 'string' ? (
        <Text variant="labelEyebrow" color="muted" style={{ paddingRight: endPad }}>
          {aside}
        </Text>
      ) : (
        aside
      )}
    </View>
  );
}

/** The › column: the chevron, or its room on a row that opens nothing. */
const ChevronSlot = ({ on }) => <View style={styles.chevron}>{on ? <Chevron /> : null}</View>;

export function StatsPanel({ narrow, children }) {
  return <View style={[styles.panel, narrow && styles.panelNarrow]}>{children}</View>;
}

function Arrow({ glyph, label, off, onPress }) {
  const press = usePressScale();
  return (
    <Pressable
      onPress={off ? undefined : onPress}
      onPressIn={off ? undefined : press.in}
      onPressOut={off ? undefined : press.out}
      disabled={off}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: off }}
      style={styles.arrow}>
      <Reanimated.View style={press.style}>
        <Glyph name={glyph} token={icon.md} color={off ? cs.hero.arrowOff : color.icon.default} />
      </Reanimated.View>
    </Pressable>
  );
}

export function PeriodRow({ title, prev, next }) {
  if (!prev) {
    return (
      <View style={[styles.period, styles.periodCentred]}>
        <Text variant="periodTitle" numberOfLines={1} accessibilityRole="header">
          {title}
        </Text>
      </View>
    );
  }
  return (
    <View style={[styles.period, styles.periodArrows]}>
      <Arrow glyph="chevronLeft" label={prev.label} off={prev.off} onPress={prev.onPress} />
      <Text variant="periodTitle" numberOfLines={1} accessibilityRole="header" style={styles.periodTitle}>
        {title}
      </Text>
      <Arrow glyph="chevronRight" label={next.label} off={next.off} onPress={next.onPress} />
    </View>
  );
}

export function Metrics({ summary, narrow }) {
  const eyebrow = narrow ? 'labelEyebrowCompact' : 'labelEyebrow';
  const items = [
    { value: summary.cups, label: summary.cups === 1 ? 'Cup' : 'Cups', tone: 'accent', said: summary.cups === 1 ? 'cup' : 'cups' },
    { value: summary.days, label: summary.days === 1 ? 'Day logged' : 'Days logged', said: summary.days === 1 ? 'day logged' : 'days logged' },
    { value: summary.rated4, star: true, said: 'rated 4 stars and up' },
  ];
  return (
    <View style={styles.metrics}>
      {items.map((item, i) => (
        <View key={i} style={styles.metric} accessible accessibilityLabel={`${fmt(item.value)} ${item.said}`}>
          {i > 0 ? <View style={styles.metricRule} /> : null}
          <Numeral variant="displayLg" color={item.tone ?? 'primary'}>
            {fmt(item.value)}
          </Numeral>
          {item.star ? (
            <View style={styles.metricLabelRow}>
              <Text variant={eyebrow} color="muted">
                Rated 4
              </Text>
              <Glyph name="star" token={cs.metrics.star} filled />
              <Text variant={eyebrow} color="muted">
                {' & up'}
              </Text>
            </View>
          ) : (
            <Text variant={eyebrow} color="muted" style={styles.metricLabel}>
              {item.label}
            </Text>
          )}
        </View>
      ))}
    </View>
  );
}

export function MonthCalendar({ y, m, cups, today, chosen, onDay }) {
  const counts = cupsByDay(cups, y, m);
  const any = counts.some((n) => n > 0);
  return (
    <View>
      <View style={styles.week}>
        {WEEKDAYS.map((w) => (
          <View key={w} style={styles.weekday}>
            <Text variant="labelEyebrow" color="muted">
              {w}
            </Text>
          </View>
        ))}
      </View>
      {weeksOf(y, m).map((week, w) => (
        <View key={w} style={styles.week}>
          {week.map((d, i) =>
            d == null ? (
              <View key={i} style={styles.day} />
            ) : (
              <Day
                key={i}
                d={d}
                n={counts[d]}
                label={`${monthName(y, m)} ${d}`}
                today={today.y === y && today.m === m && today.d === d}
                future={afterToday(today, y, m, d)}
                chosen={chosen === d}
                onPress={() => onDay(d)}
              />
            )
          )}
        </View>
      ))}
      {any ? (
        <View style={styles.legend}>
          {['1 cup', '2 cups', '3+ cups'].map((t, i) => (
            <View key={t} style={styles.key}>
              <View style={[styles.swatch, { backgroundColor: cs.heat[i + 1].fill }]} />
              <Text variant="meta" color="secondary">
                {t}
              </Text>
            </View>
          ))}
        </View>
      ) : null}
    </View>
  );
}

function Day({ d, n, label, today, future, chosen, onPress }) {
  const step = heatStep(n);
  const tone = step ? cs.heat[step].fg : future ? cs.day.future : color.text.placeholder;
  return (
    <Pressable
      onPress={onPress}
      disabled={!n}
      accessibilityRole={n ? 'button' : undefined}
      accessibilityLabel={`${label}${today ? ', today' : ''}, ${n} ${n === 1 ? 'cup' : 'cups'}`}
      style={styles.day}>
      {({ pressed }) => (
        <>
          {step ? <View style={[styles.dayFill, { backgroundColor: cs.heat[step].fill }]} /> : null}
          {pressed ? <View style={[styles.dayFill, styles.pressedLayer]} /> : null}
          {chosen ? <View style={styles.dayChosen} /> : null}
          {/* The rule's room above the number too, so every number stays centred in its day. */}
          <View style={styles.ruled}>
            <View style={styles.todayRoom} />
            <Text variant={step ? 'calendarDayOn' : 'calendarDay'} color={tone}>
              {String(d)}
            </Text>
            <View style={[styles.todayRule, today && { backgroundColor: tone }]} />
          </View>
        </>
      )}
    </Pressable>
  );
}

const yearCell = (n, later) => {
  if (later) return styles.cellLater;
  const step = heatStep(n);
  return { backgroundColor: step === 0 ? cs.year.empty : step === 1 ? cs.heat.yearLight : cs.heat[step].fill };
};

export function YearGrid({ y, cups, today, narrow, onMonth }) {
  const months = Array.from({ length: 12 }, (_, m) => m);
  const gap = narrow ? cs.year.gapNarrow : cs.year.gap;
  return (
    <View>
      <TitleRow
        title="Cups by month"
        variant={narrow ? 'panelTitleCompact' : 'panelTitle'}
        gap={narrow ? cs.section.yearTitleGapNarrow : cs.section.yearTitleGap}
        aside={
          <View style={styles.keysSm} accessible accessibilityLabel="Light: 1 cup a day; medium: 2; dark: 3 or more">
            {['1', '2', '3+'].map((t, i) => (
              <View key={t} style={styles.keySm}>
                <View style={[styles.swatchSm, { backgroundColor: i === 0 ? cs.heat.yearLight : cs.heat[i + 1].fill }]} />
                <Text variant="meta" color="secondary">
                  {t}
                </Text>
              </View>
            ))}
            <Text variant="meta" color="muted" style={styles.perDay}>
              / day
            </Text>
          </View>
        }
      />
      <View style={{ gap: gap.row }}>
        {[0, 1, 2].map((r) => (
          <View key={r} style={[styles.yearRow, { gap: gap.column }]}>
            {months.slice(r * 4, r * 4 + 4).map((m) => (
              <MiniMonth key={m} y={y} m={m} cups={cups} today={today} narrow={narrow} onPress={() => onMonth(m)} />
            ))}
          </View>
        ))}
      </View>
    </View>
  );
}

function MiniMonth({ y, m, cups, today, narrow, onPress }) {
  const counts = cupsByDay(cups, y, m);
  const total = counts.reduce((a, b) => a + b, 0);
  const now = today.y === y && today.m === m;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${monthName(y, m)}, ${fmt(total)} ${total === 1 ? 'cup' : 'cups'}`}
      style={({ pressed }) => [
        styles.mini,
        { minHeight: narrow ? cs.year.minHeightNarrow : cs.year.minHeight, gap: narrow ? cs.year.cellsGapNarrow : cs.year.cellsGap },
        pressed && styles.pressedLayer,
      ]}>
      <View style={[styles.miniHead, { height: narrow ? cs.year.headNarrow : cs.year.head, gap: narrow ? cs.year.countGapNarrow : cs.year.countGap }]}>
        <View>
          <View style={styles.nowRoom} />
          <Text variant={narrow ? 'calendarMonthCompact' : 'calendarMonth'} color={now ? 'primary' : 'secondary'}>
            {monthShort.format(new Date(y, m, 1))}
          </Text>
          <View style={[styles.nowRule, now && styles.nowRuleOn]} />
        </View>
        <Numeral variant="numeralInline">{fmt(total)}</Numeral>
      </View>
      <View style={styles.cells}>
        {weeksOf(y, m).map((week, w) => (
          <View key={w} style={styles.cellRow}>
            {week.map((d, i) => (
              <View key={i} style={[styles.cell, d == null ? null : yearCell(counts[d], afterToday(today, y, m, d))]} />
            ))}
          </View>
        ))}
      </View>
    </Pressable>
  );
}

export function ByYear({ rows, nowYear, onYear }) {
  const max = Math.max(1, ...rows.map((r) => r.total));
  return (
    <View>
      <TitleRow title="By year" variant="panelTitle" aside="Cups" gap={cs.section.byYearTitleGap} endPad={cs.section.eyebrowEnd} />
      {rows.map((row, i) => (
        <Pressable
          key={row.year}
          onPress={() => onYear(row.year)}
          accessibilityRole="button"
          accessibilityLabel={`${row.year}${row.year === nowYear ? ' to date' : ''}, ${fmt(row.total)} ${row.total === 1 ? 'cup' : 'cups'}`}
          style={({ pressed }) => [styles.yearLine, i < rows.length - 1 && styles.yearLineRule, pressed && styles.pressedLayer]}>
          <View style={styles.yearLabel}>
            <Text variant="periodLabel">{String(row.year)}</Text>
            {row.year === nowYear ? (
              <Text variant="yearNote" color="muted" numberOfLines={1}>
                To date
              </Text>
            ) : null}
          </View>
          <View style={styles.ratio}>
            <View style={[styles.yearBar, { width: `${(row.total / max) * 100}%` }]}>
              {STATS_MODES.map((mode) =>
                row.mix[mode] ? (
                  <View key={mode} style={[styles.yearPiece, { flex: row.mix[mode], backgroundColor: component.archive.mode[mode].tint }]} />
                ) : null
              )}
            </View>
          </View>
          <Numeral variant="numeralRow" style={styles.yearCount}>
            {fmt(row.total)}
          </Numeral>
          <ChevronSlot on />
        </Pressable>
      ))}
    </View>
  );
}

export function FirstCup({ cup, inset, onPress }) {
  const { title, source } = archiveLines(cup, 'none');
  const rated = cup.rating != null;
  return (
    <View style={inset ? styles.firstInset : styles.firstPanel}>
      <TitleRow title="First cup" variant="panelTitle" aside={formatDayWithYear(cup.logged_at)} gap={cs.section.firstTitleGap} />
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={[`First cup, ${formatDayWithYear(cup.logged_at)}`, title, MODE_LABEL[cup.mode], source, rated ? `${cup.rating} of 5` : null]
          .filter(Boolean)
          .join(', ')}
        style={({ pressed }) => [styles.firstRow, pressed && styles.pressedLayer]}>
        <ModeThumb mode={cup.mode} photo={cup.photo_uri} size={cs.most.thumb} />
        <View style={styles.text}>
          <Text variant="listName" numberOfLines={1}>
            {title}
          </Text>
          {source ? (
            <Text variant="rowSource" color="secondary" numberOfLines={1}>
              {source}
            </Text>
          ) : null}
        </View>
        {rated ? (
          <View style={styles.avg}>
            <Glyph name="star" token={cs.ratings.avgStar} filled />
            <Numeral variant="numeralCount">{String(cup.rating)}</Numeral>
          </View>
        ) : null}
        <ChevronSlot on />
      </Pressable>
    </View>
  );
}

export function CoffeeMix({ cups, mix, narrow, onMode }) {
  const total = cups.length;
  return (
    <View style={styles.section}>
      <TitleRow title="Coffee mix" aside={`${fmt(total)} ${total === 1 ? 'cup' : 'cups'}`} gap={cs.section.titleGap} />
      <View style={styles.mixBar}>
        {STATS_MODES.map((mode) =>
          mix[mode] ? <View key={mode} style={[styles.mixPiece, { flex: mix[mode], backgroundColor: component.archive.mode[mode].tint }]} /> : null
        )}
      </View>
      <View style={styles.mixRow}>
        {STATS_MODES.map((mode, i) => {
          const n = mix[mode];
          const share = sharePercent(n, total);
          return (
            <Pressable
              key={mode}
              onPress={() => onMode(mode)}
              disabled={!n}
              accessibilityRole={n ? 'button' : undefined}
              accessibilityLabel={`${MODE_LABEL[mode]}, ${fmt(n)} ${n === 1 ? 'cup' : 'cups'}, ${share}`}
              style={({ pressed }) => [styles.mixItem, i > 0 && (narrow ? styles.mixSplitNarrow : styles.mixSplit), pressed && styles.pressedLayer]}>
              <View style={[styles.mixLabel, { gap: narrow ? cs.mix.labelGapNarrow : cs.mix.labelGap }]}>
                <Image source={MODE_ICON[mode].records} style={styles.mixIcon} resizeMode="contain" accessible={false} />
                <Text variant={narrow ? 'categoryLabelCompact' : 'categoryLabel'} numberOfLines={1}>
                  {MODE_LABEL[mode]}
                </Text>
              </View>
              <View style={[styles.mixCounts, { gap: narrow ? cs.mix.countGapNarrow : cs.mix.countGap }]}>
                <Text variant={narrow ? 'numeralCount' : 'numeralRow'}>{fmt(n)}</Text>
                <Text variant="bodySmTabular" color="muted">
                  {share}
                </Text>
                <View style={[styles.mixChevron, { marginRight: narrow ? cs.mix.chevronEndNarrow : cs.mix.chevronEnd }]}>{n ? <Chevron /> : null}</View>
              </View>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

export function MyRatings({ ratings, onRating }) {
  const max = Math.max(1, ...ratings.counts);
  return (
    <View style={styles.ratings}>
      <TitleRow
        title="My ratings"
        gap={cs.section.ratingsTitleGap}
        aside={
          ratings.average != null ? (
            <View style={styles.avg} accessible accessibilityLabel={`Average ${formatAverage(ratings.average)} of 5`}>
              <Text variant="labelEyebrow" color="muted">
                Avg
              </Text>
              <Glyph name="star" token={cs.ratings.avgStar} filled />
              <Numeral variant="numeralCount">{formatAverage(ratings.average)}</Numeral>
            </View>
          ) : null
        }
      />
      {ratings.counts.map((n, i) => {
        const stars = 5 - i;
        return (
          <Pressable
            key={stars}
            onPress={() => onRating(stars)}
            disabled={!n}
            accessibilityRole={n ? 'button' : undefined}
            accessibilityLabel={`${stars} ${stars === 1 ? 'star' : 'stars'}, ${fmt(n)} ${n === 1 ? 'cup' : 'cups'}`}
            style={({ pressed }) => [styles.rateRow, pressed && styles.pressedLayer]}>
            <View style={styles.rateLabel}>
              <Text variant="label">{String(stars)}</Text>
              <Glyph name="star" token={cs.ratings.star} filled />
            </View>
            <View style={styles.track}>
              <View style={[styles.trackFill, { width: `${(n / max) * 100}%` }]} />
            </View>
            <Numeral variant="numeralCount" style={styles.rateCount}>
              {fmt(n)}
            </Numeral>
            <ChevronSlot on={n > 0} />
          </Pressable>
        );
      })}
    </View>
  );
}

const MOST_LABEL = { bean: 'Bean bag', brewer: 'Brewer', cafe: 'Café', packaged: 'Packaged' };

function MostPicture({ entry, bags, gear }) {
  if (entry.kind === 'cafe') return <ModeThumb mode="barista" size={cs.most.thumb} />;
  if (entry.kind === 'packaged') return <ModeThumb mode="packaged" size={cs.most.thumb} />;
  const art =
    entry.kind === 'bean' ? (
      <BagThumb bag={bags.get(entry.ref) ?? NO_PHOTO} size={cs.most.art} />
    ) : (
      <GearThumb gear={gear.get(entry.ref) ?? NO_GEAR} size={cs.most.art} fill="centre" />
    );
  return <View style={styles.artTile}>{art}</View>;
}
const NO_PHOTO = { photo_uri: null, photo_cutout: null };
const NO_GEAR = { category: 'brewer', art: null, photo_uri: null };

export function MostLogged({ entries, tried, bags, gear, onEntry }) {
  return (
    <View style={styles.most}>
      <TitleRow title="Most logged" aside="Cups" gap={cs.section.mostTitleGap} />
      {entries.map((entry, i) => {
        const eyebrow = tried ? `${MOST_LABEL[entry.kind]} · ${fmt(entry.tried)} tried` : MOST_LABEL[entry.kind];
        const n = entry.cups.length;
        return (
          <Pressable
            key={entry.kind}
            onPress={() => onEntry(entry)}
            accessibilityRole="button"
            accessibilityLabel={`${eyebrow}, ${entry.name}, ${fmt(n)} ${n === 1 ? 'cup' : 'cups'}`}
            style={({ pressed }) => [styles.mostRow, i < entries.length - 1 && styles.mostRule, pressed && styles.pressedLayer]}>
            <MostPicture entry={entry} bags={bags} gear={gear} />
            <View style={styles.text}>
              <Text variant="labelEyebrow" color="muted" numberOfLines={1} style={styles.mostEyebrow}>
                {eyebrow}
              </Text>
              <Text variant="listName" numberOfLines={1}>
                {entry.name}
              </Text>
            </View>
            <Numeral variant="numeralRow">{fmt(n)}</Numeral>
            <ChevronSlot on />
          </Pressable>
        );
      })}
    </View>
  );
}

export function StatsEmpty({ title, line }) {
  return (
    <View style={styles.empty}>
      <Text variant="displaySm" style={styles.centred}>
        {title}
      </Text>
      <Text variant="body" color="muted" style={[styles.centred, styles.emptyLine]}>
        {line}
      </Text>
    </View>
  );
}

/** The day sheet's heading: "Thursday, October 1". */
export const dayHeading = (y, m, d) => {
  const date = new Date(y, m, d);
  return `${new Intl.DateTimeFormat('en-US', { weekday: 'long' }).format(date)}, ${dayLong.format(date)}`;
};

const styles = StyleSheet.create({
  pressedLayer: {
    backgroundColor: state.pressed.row,
  },
  centred: {
    textAlign: 'center',
  },
  text: {
    flex: 1,
    minWidth: 0,
  },
  chevron: {
    width: cs.chevron,
    alignItems: 'center',
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.gap.row,
  },
  panel: {
    marginTop: cs.hero.top,
    paddingTop: cs.hero.inset.top,
    paddingHorizontal: cs.hero.inset.h,
    paddingBottom: cs.hero.inset.bottom,
    borderWidth: shape.borderWidth.box,
    borderColor: color.border.container,
    backgroundColor: color.surface.raised,
  },
  panelNarrow: {
    paddingHorizontal: cs.hero.inset.hNarrow,
  },
  period: {
    height: cs.hero.row,
    flexDirection: 'row',
    alignItems: 'center',
  },
  periodArrows: {
    justifyContent: 'space-between',
    marginHorizontal: -cs.hero.arrowPull,
  },
  periodCentred: {
    justifyContent: 'center',
  },
  periodTitle: {
    flexShrink: 1,
  },
  arrow: {
    width: size.tapTarget,
    height: size.tapTarget,
    alignItems: 'center',
    justifyContent: 'center',
  },
  metrics: {
    flexDirection: 'row',
    marginTop: cs.metrics.top,
    marginBottom: cs.metrics.bottom,
    paddingTop: cs.metrics.padTop,
    paddingBottom: cs.metrics.padBottom,
    borderTopWidth: shape.borderWidth.divider,
    borderBottomWidth: shape.borderWidth.divider,
    borderColor: cs.metrics.rule,
  },
  metric: {
    flex: 1,
    alignItems: 'center',
  },
  metricRule: {
    position: 'absolute',
    left: 0,
    top: cs.metrics.ruleTop,
    bottom: cs.metrics.ruleBottom,
    width: shape.borderWidth.divider,
    backgroundColor: cs.metrics.rule,
  },
  metricLabel: {
    marginTop: cs.metrics.labelTop,
  },
  metricLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: cs.metrics.labelTop,
  },
  week: {
    flexDirection: 'row',
  },
  weekday: {
    flex: 1,
    height: cs.day.head,
    alignItems: 'center',
    justifyContent: 'center',
  },
  day: {
    flex: 1,
    height: cs.day.height,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayFill: {
    position: 'absolute',
    top: cs.day.inset,
    bottom: cs.day.inset,
    left: cs.day.inset,
    right: cs.day.inset,
  },
  dayChosen: {
    position: 'absolute',
    top: cs.day.inset - cs.day.chosen.width,
    bottom: cs.day.inset - cs.day.chosen.width,
    left: cs.day.inset - cs.day.chosen.width,
    right: cs.day.inset - cs.day.chosen.width,
    borderWidth: cs.day.chosen.width,
    borderColor: cs.day.chosen.color,
  },
  ruled: {
    alignItems: 'center',
  },
  // Today's rule (the board's 16 × 2, its foot 3 under the number's box).
  todayRoom: {
    height: cs.day.today.gap,
  },
  todayRule: {
    marginTop: cs.day.today.gap - cs.day.today.height,
    width: cs.day.today.width,
    height: cs.day.today.height,
  },
  legend: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: cs.legend.between,
    paddingTop: cs.legend.top,
  },
  key: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: cs.legend.gap,
  },
  swatch: {
    width: cs.legend.swatch,
    height: cs.legend.swatch,
  },
  keysSm: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: cs.legend.betweenSm,
  },
  keySm: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: cs.legend.gapSm,
  },
  swatchSm: {
    width: cs.legend.swatchSm,
    height: cs.legend.swatchSm,
  },
  perDay: {
    marginLeft: cs.legend.perDayGap - cs.legend.betweenSm,
  },
  yearRow: {
    flexDirection: 'row',
  },
  mini: {
    flex: 1,
    minWidth: 0,
  },
  miniHead: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  // The month now underlined (the board's 2 at 3): the rule's foot `gap` under the name's box.
  nowRoom: {
    height: cs.year.nowRule.gap,
  },
  nowRule: {
    marginTop: cs.year.nowRule.gap - cs.year.nowRule.height,
    height: cs.year.nowRule.height,
  },
  nowRuleOn: {
    backgroundColor: color.text.primary,
  },
  cells: {
    gap: cs.year.cellGap,
  },
  cellRow: {
    flexDirection: 'row',
    gap: cs.year.cellGap,
  },
  cell: {
    flex: 1,
    aspectRatio: 1,
  },
  cellLater: {
    borderWidth: shape.borderWidth.divider,
    borderColor: cs.year.later,
  },
  yearLine: {
    height: cs.years.row,
    flexDirection: 'row',
    alignItems: 'center',
    gap: cs.years.gap,
  },
  yearLineRule: {
    borderBottomWidth: shape.borderWidth.divider,
    borderBottomColor: color.divider.hairline,
  },
  yearLabel: {
    minWidth: cs.years.label,
  },
  ratio: {
    flex: 1,
    minWidth: 0,
  },
  yearBar: {
    flexDirection: 'row',
    height: cs.years.bar.height,
    gap: cs.years.bar.gap,
  },
  yearPiece: {
    minWidth: cs.years.bar.minPiece,
  },
  yearCount: {
    minWidth: cs.years.count,
    textAlign: 'right',
  },
  firstPanel: {
    marginTop: cs.first.top,
    paddingTop: cs.first.inset.top,
    paddingHorizontal: cs.first.inset.h,
    paddingBottom: cs.first.inset.bottom,
    borderWidth: shape.borderWidth.box,
    borderColor: color.border.container,
    backgroundColor: color.surface.raised,
  },
  firstInset: {
    marginBottom: cs.first.insetBottom,
  },
  firstRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: cs.most.gap,
    paddingTop: cs.first.rowTop,
    paddingBottom: cs.first.rowBottom,
    borderTopWidth: shape.borderWidth.divider,
    borderTopColor: cs.metrics.rule,
  },
  avg: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: cs.ratings.avgGap,
  },
  section: {
    marginTop: cs.section.top,
  },
  mixBar: {
    flexDirection: 'row',
    height: cs.mix.bar.height,
    gap: cs.mix.bar.gap,
    marginTop: cs.mix.bar.top,
    marginBottom: cs.mix.bar.bottom,
  },
  mixPiece: {
    minWidth: cs.mix.bar.minPiece,
  },
  mixRow: {
    flexDirection: 'row',
    alignItems: 'stretch',
  },
  mixItem: {
    flex: 1,
    minWidth: 0,
  },
  mixSplit: {
    borderLeftWidth: shape.borderWidth.divider,
    borderLeftColor: cs.metrics.rule,
    paddingLeft: cs.mix.split,
  },
  mixSplitNarrow: {
    borderLeftWidth: shape.borderWidth.divider,
    borderLeftColor: cs.metrics.rule,
    paddingLeft: cs.mix.splitNarrow,
  },
  mixLabel: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  mixIcon: {
    width: cs.mix.icon,
    height: cs.mix.icon,
  },
  mixCounts: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  mixChevron: {
    marginLeft: 'auto',
  },
  ratings: {
    marginTop: cs.section.top,
    paddingTop: cs.ratings.inset.top,
    paddingHorizontal: cs.ratings.inset.h,
    paddingBottom: cs.ratings.inset.bottom,
    borderWidth: shape.borderWidth.box,
    borderColor: color.border.container,
    backgroundColor: color.surface.raised,
  },
  rateRow: {
    height: cs.ratings.row,
    flexDirection: 'row',
    alignItems: 'center',
    gap: cs.ratings.gap,
  },
  rateLabel: {
    width: cs.ratings.label,
    flexDirection: 'row',
    alignItems: 'center',
    gap: cs.ratings.labelGap,
  },
  track: {
    flex: 1,
    height: cs.ratings.track.height,
    backgroundColor: cs.ratings.track.color,
  },
  trackFill: {
    height: '100%',
    backgroundColor: cs.ratings.track.fill,
  },
  rateCount: {
    minWidth: cs.ratings.count,
    textAlign: 'right',
  },
  most: {
    marginTop: cs.section.mostTop,
  },
  mostRow: {
    height: cs.most.row,
    flexDirection: 'row',
    alignItems: 'center',
    gap: cs.most.gap,
  },
  mostRule: {
    borderBottomWidth: shape.borderWidth.divider,
    borderBottomColor: cs.metrics.rule,
  },
  mostEyebrow: {
    marginBottom: cs.most.eyebrowGap,
  },
  artTile: {
    width: cs.most.thumb,
    height: cs.most.thumb,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: color.surface.ground,
    borderWidth: cs.most.artFrame.width,
    borderColor: cs.most.artFrame.color,
  },
  empty: {
    paddingVertical: cs.empty.v,
    paddingHorizontal: cs.empty.h,
  },
  emptyLine: {
    marginTop: cs.empty.lineTop,
  },
});
