import { Image, Pressable, StyleSheet, View, useWindowDimensions } from 'react-native';
import { MODE_ICON } from '../constants/modeIcons';
import { MODE_LABEL } from '../constants/cups';
import { color, component, shape, space, spacing, state, textStyle } from '../theme/tokens';
import Chevron from './base/Chevron';
import Text from './base/Text';

const stats = component.homeStats;
const MODES = ['made_it', 'barista', 'packaged'];

/**
 * Home's top block, plan A "the recent mix" (design/visual/delivery/phase-2/
 * home-stats-abc: home-a@3x, home-a-empty@3x, home-a-empty-375; Uryu,
 * 2026-12-15). Replaces Round 21 / 22's Cups total, This month, Bags, Cafés
 * and the month strip. One panel as before: surface.raised, a 2px
 * border.container frame, square, component.homeStats.height (136) tall
 * with or without cups, so Record a coffee never moves.
 *
 * Three layers:
 *   1  the numerals' row: on the left the cups of the last 30 days
 *      (numeralStat 50, ink) beside two caps lines (labelEyebrowStacked):
 *      "Cups" (ink; "Cup" at 1, as the board) over "Last 30 days" (muted);
 *      on the right All time's
 *      count (numeralCount 24) and "All time" (muted caps), then the board's
 *      › (Chevron): the panel is the way into Coffee stats (phase-2
 *      coffee-stats-periods, Uryu 2026-12-16; drift D-97 closed).
 *   2  the mix bar: the 30 days' cups by category, each piece as wide as its
 *      share, in a fixed order — I made it, Barista, Packaged — 3 apart,
 *      13 tall, square, in Records' tints (component.archive.mode). A
 *      category with no cups has no piece (one category alone fills the
 *      bar); a piece is never under bar.minPiece wide. No cups in 30 days:
 *      the whole track in homeStats.bar.empty.
 *   3  the three categories in one row: the A1 icon (MODE_ICON records, the
 *      mode's ink in the PNG), the name (categoryLabel), the count
 *      (numeralCount). All three always shown, 0 included.
 * Under homeStats.narrowBelow (the board's 394 container query; 375 phones)
 * the panel's side inset is 13, the icon 15, the name 11, the count 20 and
 * the gaps tighter, so the three hold one row with three-digit counts.
 *
 * Last 30 days: today and the 29 calendar days before it, local time
 * (last30Start). The screen reader hears the panel as one element, a
 * button that opens Coffee stats.
 *
 * Pressed: the whole panel, state.pressed.row laid over its raised fill (a
 * framed block, as the shelf's rows; §1). With no cups at all there is
 * nothing to show there: no › and no press.
 * TODO(Design): the boards don't draw the empty panel's way in; ours leaves
 * it out until the first cup.
 *
 * Props: total (every cup), recent ({ made_it, barista, packaged }: the
 * last 30 days' cups by category, cupModeCountsSince), onPress (opens
 * Coffee stats)
 */
/*
 * The serif numerals' authored boxes (§3: Instrument Serif ascent 990,
 * descent 310 per 1000). On iOS they render on the natural box, 1.3 em
 * (§3.2); CSS centres the glyphs in the shorter line box, taking half the
 * difference off each side. This takes the same off, so each numeral stands
 * in the board's box. From the measured metrics, not tokens.
 */
export const trimToLineHeight = ({ fontSize, lineHeight }) => -(((990 + 310) / 1000) * fontSize - lineHeight) / 2;

/** Local midnight 29 calendar days before today: the start of "Last 30 days" (safe across DST). */
export function last30Start(now) {
  const d = new Date(now);
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() - 29).getTime();
}

const countFormat = new Intl.NumberFormat('en-US');

export default function HomeStats({ total, recent, onPress }) {
  const narrow = useWindowDimensions().width < stats.narrowBelow;
  const counts = MODES.map((mode) => recent[mode] ?? 0);
  const last30 = counts.reduce((a, b) => a + b, 0);
  const cupWord = last30 === 1 ? 'Cup' : 'Cups';
  const countVariant = narrow ? 'numeralCountCompact' : 'numeralCount';
  const iconSide = narrow ? stats.mix.iconNarrow : stats.mix.icon;
  const label = [
    `${countFormat.format(last30)} ${cupWord.toLowerCase()} in the last 30 days, ${countFormat.format(total)} all time.`,
    ...MODES.map((mode, i) => `${MODE_LABEL[mode]}, ${countFormat.format(counts[i])}.`),
  ].join(' ');
  const opens = Boolean(onPress) && total > 0;
  return (
    <Pressable
      onPress={opens ? onPress : undefined}
      disabled={!opens}
      accessible
      accessibilityRole={opens ? 'button' : undefined}
      accessibilityLabel={label}
      accessibilityHint={opens ? 'Opens Coffee stats' : undefined}
      style={[styles.block, narrow && styles.blockNarrow]}>
      {({ pressed }) => (
        <>
          {pressed ? <View style={styles.pressed} /> : null}
          <View style={styles.top}>
            <View style={styles.hero}>
              <Text variant="numeralStat" color="primary" style={styles.heroNumeral}>
                {countFormat.format(last30)}
              </Text>
              <View>
                <Text variant="labelEyebrowStacked" color="primary">
                  {cupWord}
                </Text>
                <Text variant="labelEyebrowStacked" color="muted">
                  Last 30 days
                </Text>
              </View>
            </View>
            <View style={styles.allTime}>
              <Text variant="numeralCount" color="primary" style={styles.count}>
                {countFormat.format(total)}
              </Text>
              <Text variant="labelEyebrow" color="muted">
                All time
              </Text>
              {opens ? <Chevron /> : null}
            </View>
          </View>
          <View style={[styles.bar, last30 === 0 && styles.barEmpty]}>
            {MODES.map((mode, i) =>
              counts[i] ? <View key={mode} style={[styles.piece, { flex: counts[i], backgroundColor: component.archive.mode[mode].tint }]} /> : null
            )}
          </View>
          <View style={styles.mix}>
            {MODES.map((mode, i) => (
              <View key={mode} style={[styles.mixItem, narrow && styles.mixItemNarrow]}>
                <Image source={MODE_ICON[mode].records} style={{ width: iconSide, height: iconSide }} resizeMode="contain" accessible={false} />
                <Text variant={narrow ? 'categoryLabelCompact' : 'categoryLabel'} color="primary">
                  {MODE_LABEL[mode]}
                </Text>
                <Text
                  variant={countVariant}
                  color="primary"
                  style={[narrow ? styles.mixCountNarrow : styles.mixCount, { marginVertical: trimToLineHeight(textStyle[countVariant]) }]}>
                  {countFormat.format(counts[i])}
                </Text>
              </View>
            ))}
          </View>
        </>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  // Round 22 §5: space.4 under the header's foot. ScreenFrame's body already
  // starts inset.container.v below it.
  block: {
    marginTop: space[4] - spacing.inset.container.v,
    height: stats.height,
    paddingTop: stats.inset.top,
    paddingBottom: stats.inset.bottom,
    paddingHorizontal: stats.inset.h,
    borderWidth: shape.borderWidth.box,
    borderColor: color.border.container,
    backgroundColor: color.surface.raised,
    overflow: 'hidden',
  },
  pressed: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: state.pressed.row,
  },
  blockNarrow: {
    paddingHorizontal: stats.inset.hNarrow,
  },
  top: {
    height: stats.top.height,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.gap.section,
  },
  hero: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: stats.top.heroGap,
  },
  heroNumeral: {
    marginVertical: trimToLineHeight(textStyle.numeralStat),
  },
  allTime: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: stats.top.allTimeGap,
  },
  count: {
    marginVertical: trimToLineHeight(textStyle.numeralCount),
  },
  bar: {
    flexDirection: 'row',
    gap: stats.bar.gap,
    height: stats.bar.height,
    marginTop: stats.bar.top,
    marginBottom: stats.bar.bottom,
  },
  piece: {
    minWidth: stats.bar.minPiece,
  },
  barEmpty: {
    backgroundColor: stats.bar.empty,
  },
  mix: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  mixItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: stats.mix.gap,
  },
  mixItemNarrow: {
    gap: stats.mix.gapNarrow,
  },
  mixCount: {
    marginLeft: stats.mix.countGap,
  },
  mixCountNarrow: {
    marginLeft: stats.mix.countGapNarrow,
  },
});
