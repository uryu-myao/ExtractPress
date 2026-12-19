import { StyleSheet, View } from 'react-native';
import { stepWordOf, TASTE_AXES } from '../constants/tasteAxes';
import { color, component, textStyle } from '../theme/tokens';
import AxisReadout, { AxisReadouts } from './base/AxisReadout';
import Glyph from './base/Glyph';
import Text from './base/Text';
import { trimToLineHeight } from './HomeStats';
import { DnaStamp } from './TasteDnaCard';

/**
 * Taste DNA's first reading (phase-2 saved-ab, B's lower card, 2026-12-18;
 * sweetness@3x.png), shared by the first cup's Saved (state ②) and the
 * everyday Saved of a later cup that gives the profile its first reading
 * (brief §8: that cup keeps its own "Cup N · logged" and "Noted.").
 *
 * Read from the cup's stored dna_change, never recomputed:
 *   readingsOf(change)   the axes with a value after this cup, in the
 *                        registry's order: [{ axis, label, value }]
 *   isFirstReading(change)  the profile had no reading at all before this
 *                        cup and has one after it. A profile that already
 *                        had one and gains another axis is not a first
 *                        reading (it is the everyday change). After Reset
 *                        Taste DNA the profile starts empty again, so the
 *                        next cup with a reading is a first reading again,
 *                        as the reset's own copy says.
 *
 * The block: MY TASTE DNA (brandCaps, accent) with the profile's stamp
 * (DnaStamp: Early signs, its sheet on press), the headline
 * (savedHeadline): one reading "‹Step› ‹axis›." ("Medium sweetness."), more
 * "Your first taste readings."; then the readings, each an AxisReadout
 * under the scale (AxisReadouts), with the step-word column when there is
 * more than one; then the line under them, singular or plural. Nothing
 * about the drinker's lasting taste: one cup is a first reading, no more.
 *
 * The pin of each reading turns from grey to its axis colour once
 * (AxisReadout `animate`, its first-reading play), `pinDelay` after the
 * row lays out; `animate` false shows it in colour at once.
 *
 * `daily` (the everyday Saved, phase-2 saved-daily 05, 2026-12-18): the
 * same block at that page's size (savedDailyHeadline, its spacing) with
 * the board's shorter line, "Your first reading. Over time, you’ll see
 * which tastes you come back to."
 */
const C = component.savedFirst.card;
const D = component.savedDaily;

export function readingsOf(change) {
  if (!change?.after) return [];
  return TASTE_AXES.filter((a) => change.after[a.id]?.value != null).map((a) => ({ axis: a.id, label: a.label, value: change.after[a.id].value }));
}

export function isFirstReading(change) {
  if (!change?.before) return false;
  const hadOne = TASTE_AXES.some((a) => change.before[a.id]?.value != null);
  return !hadOne && readingsOf(change).length > 0;
}

/** "Medium sweetness." for one reading; "Your first taste readings." for more. */
export function readingHeadline(readings) {
  if (readings.length === 1) return `${stepWordOf(readings[0].value)} ${readings[0].label.toLowerCase()}.`;
  return 'Your first taste readings.';
}

export default function FirstReading({ change, dnaState, onStamp, compact = false, daily = false, animate = true, pinDelay = 0 }) {
  const readings = readingsOf(change);
  const many = readings.length > 1;
  const head = daily ? (compact ? 'savedDailyHeadlineCompact' : 'savedDailyHeadline') : compact ? 'savedHeadlineCompact' : 'savedHeadline';
  const trim = trimToLineHeight(textStyle[head]);
  const headTop = daily ? (compact ? D.dna.bannerBottomCompact : D.dna.bannerBottom) : compact ? C.headTopCompact : C.headTop;
  const axisTop = daily ? D.dna.headBottom : compact ? C.axisTopCompact : C.axisTop;
  const axisBottom = daily ? D.dna.headBottom : compact ? C.axisBottomCompact : C.axisBottom;
  return (
    <View>
      <View style={[styles.banner, daily && { minHeight: D.dna.bannerHeight }]}>
        <Text variant="brandCaps" color="accent">
          My taste DNA
        </Text>
        <DnaStamp state={dnaState} onPress={onStamp} />
      </View>
      <Text
        variant={head}
        color="primary"
        accessibilityRole="header"
        style={{ marginTop: headTop + trim, marginBottom: trim }}>
        {readingHeadline(readings)}
      </Text>
      <AxisReadouts step={many} style={{ marginTop: axisTop, marginBottom: axisBottom }}>
        {readings.map((r) => (
          <AxisReadout key={r.axis} axis={r.axis} value={r.value} step={many} animate={animate} animateDelay={pinDelay} />
        ))}
      </AxisReadouts>
      <Text variant={compact ? 'leadCompact' : 'lead'} color="secondary">
        {daily
          ? `Your first reading${many ? 's' : ''}. Over time, you’ll see which tastes you come back to.`
          : many
          ? 'These are your first readings. As you log more cups, you’ll see which tastes you come back to.'
          : 'This is your first reading. As you log more cups, you’ll see which tastes you come back to.'}
      </Text>
    </View>
  );
}

/** The line under the card: a glyph, a bold title and a sentence (the board's "lesson"). */
export function SavedLesson({ glyph, title, children, compact = false }) {
  const L = component.savedFirst.lesson;
  return (
    <View style={[styles.lesson, { minHeight: compact ? L.minHeightCompact : L.minHeight }]}>
      <Glyph name={glyph} token={compact ? L.glyphCompact : L.glyph} color={color.icon.accent} />
      <View style={styles.lessonText}>
        <Text variant={compact ? 'listName' : 'boxTitle'} color="primary" style={styles.lessonTitle}>
          {title}
        </Text>
        <Text variant={compact ? 'smallLine' : 'leadCompact'} color="secondary">
          {children}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    minHeight: C.bannerHeight,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  lesson: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: component.savedFirst.lesson.gap,
    paddingHorizontal: component.savedFirst.lesson.h,
  },
  lessonText: {
    flex: 1,
  },
  lessonTitle: {
    marginBottom: component.savedFirst.lesson.titleBottom,
  },
});
