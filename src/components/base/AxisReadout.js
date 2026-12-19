import { useEffect, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Reanimated, { Easing, interpolateColor, useAnimatedStyle, useSharedValue, withDelay, withTiming } from 'react-native-reanimated';
import { AXIS_SCALE, axisById, STEP_WORDS, stepWordOf } from '../../constants/tasteAxes';
import { axisColor } from '../../theme/axisColor';
import { color, motion, size, space, spacing } from '../../theme/tokens';
import Text from './Text';
import useReduceMotion from './useReduceMotion';

/**
 * AxisReadout (design-system.md §9 Taste axis readout; a ruler and a pin,
 * Turn 40, 41b, decided by Uryu 2026-12-08; one line per axis since Turn 30,
 * 31b / 31d): one read-only line per axis, size.axisRuler.row (20) tall.
 *
 *   title   size.axisColumn.title (88): the axis's name, textStyle
 *           axisLabel (10 / 700 caps .06em), ink. No colour key. (Tried in
 *           the axis's colour on device, 2026-12-08, and taken back by Uryu:
 *           color.axis.* stays off text.)
 *   ruler   space[8] after the title, filling the rest of the line: a
 *           size.axisRuler.line (1.5) rule in border.muted, with a tick
 *           (1.5 × 7, border.muted) at each whole number, 1–5 at 0 / 25 / 50
 *           / 75 / 100 %. The end ticks sit inside the track, flush with
 *           its ends, as the pin does.
 *   pin     4 × 16 in the axis's colour (41b drew 20; Uryu, 2026-12-08, on
 *           device: lower), centred on the line and on (value − 1) / 4 of
 *           the track, kept inside it (flush left at 1, flush right at 5).
 *           A size.axisRuler.outline (1) ring in surface.raised (the card)
 *           round it, outside its 4 × 16, so the pin stands off the rule
 *           and the ticks (Uryu, 2026-12-08, on device).
 *           NO FILL (41a's problem): a fill reads as "the amount" and the
 *           pale side as "nothing", while on a 1–5 scale both sides mean
 *           something. Left and right of the pin look the same.
 *   step    optional (`step`): the step word (Faint … Strong, the nearest
 *           whole number), textStyle axisStep (Instrument Serif italic
 *           14 / 20, sentence case) in text.muted, left-aligned 6 after the
 *           track in a size.axisColumn.step (48) column. So the left reads as
 *           a label and the right as a reading. No numbers: a profile is an
 *           estimate, not a reading.
 *
 * tone ('computed' | 'entered') now sets the empty words only. Until 41b it
 * also set the marker's colour (computed text.muted, entered border.accent,
 * §1 Colour roles); 41b draws every pin in the axis colour.
 * TODO(Design): 2c / 11a (entered) and Home / 5c / 8f (computed) now look
 * the same; the screen's heading is all that tells them apart.
 *
 * Not noted (value null): the ruler, no pin, no step word; "Not noted yet"
 * (computed: a later cup can still note it) or "Not noted" (entered: that
 * cup's axes can't change) centred over the ruler on a surface.raised patch
 * padded space.8 each side, textStyle axisEmpty in text.placeholder. That
 * is 3.08:1, under the text floor ON PURPOSE: it marks an absence, not
 * information. Do not "fix" the contrast. Value 1 and Not noted can't be
 * read as each other: one is a pin at the left end, the other is words and
 * no pin, in colour and in greyscale alike.
 *
 * previous (5c): the earlier value as a border.muted pin of the same size
 * and ring, drawn behind the current one.
 *
 * animate (5c; Uryu, 2026-12-17; not drawn): the cup's change played once,
 * `animateDelay` after the row is laid out (5c passes its fade-in), over
 * motion.expand on its easing.
 *   with previous   the pin slides from the earlier value to this one; the
 *                   ghost waits where it came from. Reduce Motion: no
 *                   slide, the pin is simply there
 *   without         a first reading: the pin stands at its value in the
 *                   ghost's border.muted and turns to the axis's colour (a
 *                   change of colour, not movement: Reduce Motion keeps it)
 * Not noted has no pin, so nothing plays.
 *
 * Shown on raised cards (Home's card, 2c, 5c, 11a, 8f), which the patch
 * matches, always inside AxisReadouts, which names the scale once above the
 * rows and sets them spacing.gap.readout (14) apart.
 *
 * The step column, wider (the everyday Saved, phase-2 saved-daily,
 * 2026-12-18): `column` { w, gap } sets its width and the room before it,
 * `stepVariant` its text style (axisStepLarge there), and `end`, when
 * given, stands in the column in place of the step word (the change,
 * "+0.2" or "New", when several axes changed; '' leaves it empty).
 * AxisReadouts takes the same `column` so the scale lines up, and `gap`
 * for the room between rows.
 *
 * Props: axis (a TASTE_AXES id), value 1–5 or null, tone, previous, step,
 * column, stepVariant, end, animate, animateDelay (ms), accessibilityLabel
 * (default: "‹Axis›, ‹step word›" or "not noted").
 */
const expandEasing = Easing.bezier(...motion.expand.controlPoints);
const GHOST = color.border.muted;
const RULE = color.border.muted;
const OUTLINE = size.axisRuler.outline;
/** The pin with its ring: the box that is placed and clamped. */
const PIN_W = size.axisRuler.pin.w + OUTLINE * 2;
const PIN_H = size.axisRuler.pin.h + OUTLINE * 2;
const TICK_W = size.axisRuler.tick.w;

/** A 1–5 reading as a share of the track, 1 at the left edge. */
const share = (v) => (v - AXIS_SCALE.min) / (AXIS_SCALE.max - AXIS_SCALE.min);

/** A mark's left edge, `markW` wide, for a share of a track `w` wide: centred on it, never past either end. */
const markLeft = (w, s, markW) => Math.min(Math.max(w * s - markW / 2, 0), Math.max(w - markW, 0));

/** The whole numbers' shares: where the ticks go. */
const TICKS = STEP_WORDS.map((_, i) => share(AXIS_SCALE.min + i));

/** The axis's 12 × 4 colour key (Round 21): the change tags only since 31b. Decorative, so never read out. */
export function AxisKey({ axis, style }) {
  return <View style={[styles.key, { backgroundColor: axisColor(axis) }, style]} importantForAccessibility="no" accessibilityElementsHidden />;
}

/**
 * The scale, named once per card above the first row (41b): FAINT over 1,
 * MEDIUM over 3, STRONG over 5, textStyle axisScale in text.placeholder,
 * on the track's columns (the title's 88 + 8 before it, the step column
 * after it when the rows have one), space[6] above the rows. Decorative: each
 * row reads its own step word out.
 */
export function AxisScale({ step = false, column }) {
  return (
    <View style={styles.scaleRow} importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
      <View style={styles.titleGap} />
      <View style={styles.scaleWords}>
        <Text variant="axisScale" color="placeholder" style={styles.scaleLeft}>
          {STEP_WORDS[0]}
        </Text>
        <Text variant="axisScale" color="placeholder" style={styles.scaleMiddle}>
          {STEP_WORDS[2]}
        </Text>
        <Text variant="axisScale" color="placeholder" style={styles.scaleRight}>
          {STEP_WORDS[STEP_WORDS.length - 1]}
        </Text>
      </View>
      {step ? <View style={column ? { width: column.gap + column.w } : styles.stepGap} /> : null}
    </View>
  );
}

/** A card's axis rows (41b): the scale once, then the rows spacing.gap.readout (14) apart. */
export function AxisReadouts({ step = false, column, gap, style, children }) {
  return (
    <View style={style}>
      <AxisScale step={step} column={column} />
      <View style={[styles.rows, gap != null && { gap }]}>{children}</View>
    </View>
  );
}

export default function AxisReadout({
  axis,
  value,
  tone = 'computed',
  previous = null,
  step = false,
  column,
  stepVariant = 'axisStep',
  end,
  animate = false,
  animateDelay = 0,
  accessibilityLabel,
}) {
  const [width, setWidth] = useState(0);
  const entry = axisById(axis);
  const has = value != null;
  const pinColor = axisColor(axis);
  const reduceMotion = useReduceMotion();
  const slides = animate && has && previous != null && !reduceMotion;
  const turns = animate && has && previous == null;

  // The change's progress, 0 → 1, played once the track has a width.
  const progress = useSharedValue(animate ? 0 : 1);
  const played = useRef(false);
  useEffect(() => {
    if (!animate || !width || played.current) return;
    played.current = true;
    progress.value = withDelay(animateDelay, withTiming(1, { duration: motion.expand.duration, easing: expandEasing }));
  }, [animate, animateDelay, progress, width]);

  const pinLeft = has && width ? markLeft(width, share(value), PIN_W) : 0;
  const fromLeft = previous != null && width ? markLeft(width, share(previous), PIN_W) : pinLeft;
  const pinStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: slides ? (fromLeft - pinLeft) * (1 - progress.value) : 0 }],
    backgroundColor: turns ? interpolateColor(progress.value, [0, 1], [GHOST, pinColor]) : pinColor,
  }));
  const word = stepWordOf(value);
  const emptyWords = tone === 'entered' ? 'Not noted' : 'Not noted yet';
  const label = accessibilityLabel ?? `${entry?.label}, ${word ? word.toLowerCase() : 'not noted'}`;

  return (
    <View style={styles.row} accessible accessibilityLabel={label}>
      <Text variant="axisLabel" color="primary" numberOfLines={1} style={styles.title}>
        {entry?.label}
      </Text>
      <View style={styles.bar} onLayout={(e) => setWidth(e.nativeEvent.layout.width)}>
        <View style={styles.rule} />
        {width ? TICKS.map((s) => <View key={s} style={[styles.tick, { left: markLeft(width, s, TICK_W) }]} />) : null}
        {previous != null && width ? <View style={[styles.pin, { left: markLeft(width, share(previous), PIN_W), backgroundColor: GHOST }]} /> : null}
        {has && width ? <Reanimated.View style={[styles.pin, { left: pinLeft }, pinStyle]} /> : null}
        {has ? null : (
          <View style={styles.emptyLabel} pointerEvents="none">
            <Text variant="axisEmpty" color="placeholder" style={styles.patch}>
              {emptyWords}
            </Text>
          </View>
        )}
      </View>
      {step && end != null && typeof end !== 'string' ? (
        <View style={column ? { width: column.w, marginLeft: column.gap } : styles.step}>{end}</View>
      ) : step ? (
        <Text variant={stepVariant} color="muted" numberOfLines={1} style={column ? { width: column.w, marginLeft: column.gap } : styles.step}>
          {end ?? word ?? ''}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  title: {
    width: size.axisColumn.title,
    marginRight: space[8],
  },
  step: {
    width: size.axisColumn.step,
    marginLeft: space[6],
  },
  key: {
    width: size.axis.key.w,
    height: size.axis.key.h,
  },
  rows: {
    gap: spacing.gap.readout,
  },
  scaleRow: {
    flexDirection: 'row',
    marginBottom: space[6],
  },
  titleGap: {
    width: size.axisColumn.title + space[8],
  },
  stepGap: {
    width: space[6] + size.axisColumn.step,
  },
  scaleWords: {
    flex: 1,
    flexDirection: 'row',
  },
  // Three equal thirds: the middle word's centre is the track's 50 %, the
  // outer words sit flush with its ends.
  scaleLeft: {
    flex: 1,
    textAlign: 'left',
  },
  scaleMiddle: {
    flex: 1,
    textAlign: 'center',
  },
  scaleRight: {
    flex: 1,
    textAlign: 'right',
  },
  bar: {
    flex: 1,
    // the row's slot, so an empty row is as tall as a filled one
    height: size.axisRuler.row,
    justifyContent: 'center',
  },
  rule: {
    height: size.axisRuler.line,
    backgroundColor: RULE,
  },
  tick: {
    position: 'absolute',
    top: (size.axisRuler.row - size.axisRuler.tick.h) / 2,
    width: size.axisRuler.tick.w,
    height: size.axisRuler.tick.h,
    backgroundColor: RULE,
  },
  pin: {
    position: 'absolute',
    top: (size.axisRuler.row - PIN_H) / 2,
    width: PIN_W,
    height: PIN_H,
    borderWidth: OUTLINE,
    borderColor: color.surface.raised,
  },
  emptyLabel: {
    // RN 0.86 has no absoluteFillObject (see AddCoffeeOverlay).
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  patch: {
    backgroundColor: color.surface.raised,
    paddingHorizontal: space[8],
  },
});
