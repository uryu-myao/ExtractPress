import * as Haptics from 'expo-haptics';
import { useEffect, useRef, useState } from 'react';
import { Platform, Pressable, StyleSheet, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import { useSharedValue } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { ACTIVE_OFFSET_X, FAIL_OFFSET_Y } from '../../constants/edgeSwipe';
import { color, component, dashed, icon, shape, size, spacing, state } from '../../theme/tokens';
import DashedRule from './DashedRule';
import StarBurst from './StarBurst';
import useReduceMotion from './useReduceMotion';
import Glyph from './Glyph';
import HardShadow from './HardShadow';
import Text from './Text';

const STARS = [1, 2, 3, 4, 5];
const SLOT = size.control.row;
const GAP = component.starRating.gap;
/** The five slots' width, centred in the row. */
const ROW = STARS.length * SLOT + (STARS.length - 1) * GAP;

/**
 * Pressed disc. A circle because the star is a radial control — press feedback
 * follows the shape of the element (design-system.md §1 Shape). Single use, so
 * these are local values, not tokens. The disc sits inside the 52px tap
 * target and is centred on the star's optical centre: the glyph is centred on
 * its viewBox, which puts the star's mass ~0.8px below the box centre, so the
 * disc moves 1px DOWN (tuned by eye at 3x; design-system.md §9 Star rating).
 */
const PRESSED_DISC = { diameter: 48, opticalOffsetY: 1 };

/**
 * The "How was it?" rating card (5a), with its required/error state (5d).
 * Five 52px (size.control.row) tap targets spread across the card; filled stars
 * are the icon.fill.xl glyph, empty stars icon.starEmpty (icon.xl's size, a
 * finer line; Uryu, 2026-11-29) in border.muted.
 *
 * Props
 *   value     0–5 (0 = unrated)
 *   onChange  (n) => void — fires with a selection haptic
 *   caption   optional line under a dashed rule. Pass a string (even '') to
 *             reserve the line: it is always exactly one line tall, so the
 *             card never changes height as the caption changes or empties.
 *   error     optional message; switches the card to the 5d error state and
 *             replaces the caption
 *   testOnly_pressedStar   force the pressed look on star n (dev harness)
 *
 * Pressed: a 48px disc in state.pressed.surface appears behind the star (Hard
 * Rule, design-system.md §1). The 52px touch target is unchanged.
 *
 * Slide (Uryu, 2026-11-29): besides a tap, a finger slid along the stars
 * picks the star under it, live (the caption follows). The slots sit
 * component.starRating.gap apart, centred, so the slide is short. The slide
 * starts after ACTIVE_OFFSET_X sideways and gives way to the page's scroll
 * past FAIL_OFFSET_Y up or down (as the taste axis and the edge swipes);
 * left of the first star stays 1 (a rating isn't cleared by sliding, as by
 * tapping). The pressed disc follows the finger's star.
 *   haptics  a selection tick for each star reached; going up to 3, 4 or 5
 *            a light, medium or heavy impact instead, with the burst
 *   burst    going up to 3, 4 or 5 (by slide or tap), dots thrown out from
 *            that star (StarBurst; 3 the least, 5 the most). Not going down,
 *            and not under Reduce Motion (movement)
 */
export default function StarRating({ value = 0, onChange, caption, error, testOnly_pressedStar }) {
  const reduceMotion = useReduceMotion();
  // The rating as last picked here (the prop catches up a render later).
  const current = useRef(value);
  useEffect(() => {
    current.current = value;
  }, [value]);
  // A burst: { level, key } (keyed, so each one mounts afresh).
  const [burst, setBurst] = useState(null);
  // The star under the finger while sliding (its pressed disc), else null.
  const [sliding, setSliding] = useState(null);

  const pick = (n) => {
    const before = current.current;
    current.current = n;
    const up = n > before && n >= 3;
    if (Platform.OS !== 'web') {
      if (up) Haptics.impactAsync(IMPACT[n]);
      else Haptics.selectionAsync();
    }
    if (up && !reduceMotion) setBurst({ level: n, key: Date.now() });
    onChange?.(n);
  };

  // The slide: x across the row → the star under it, 1–5.
  const rowWidth = useSharedValue(0);
  const last = useSharedValue(0);
  const starAt = (x) => {
    'worklet';
    const start = (rowWidth.value - ROW) / 2;
    const n = Math.floor((x - start + GAP / 2) / (SLOT + GAP)) + 1;
    return Math.min(STARS.length, Math.max(1, n));
  };
  const onSlide = (n) => {
    setSliding(n);
    if (n !== current.current) pick(n);
  };
  const slide = Gesture.Pan()
    .activeOffsetX([-ACTIVE_OFFSET_X, ACTIVE_OFFSET_X])
    .failOffsetY([-FAIL_OFFSET_Y, FAIL_OFFSET_Y])
    .onStart((e) => {
      const n = starAt(e.x);
      last.value = n;
      scheduleOnRN(onSlide, n);
    })
    .onUpdate((e) => {
      const n = starAt(e.x);
      if (n === last.value) return;
      last.value = n;
      scheduleOnRN(onSlide, n);
    })
    .onFinalize(() => {
      last.value = 0;
      scheduleOnRN(setSliding, null);
    });

  const press = (n) => pick(n);

  const footer = error ? (
    <View style={styles.errorRow}>
      <Glyph name="alert" token={icon.sm} color={state.error.text} />
      <Text variant="meta" color={state.error.text} style={styles.errorText}>
        {error}
      </Text>
    </View>
  ) : caption !== undefined ? (
    // One line, fixed: truncate="meta" holds it to a single line, and the
    // no-break space keeps that line's height when the caption is empty.
    // Sized for the English copy, which fits one line at 390pt. If a
    // translation overflows (it would ellipsize), revisit — a two-line
    // reserve was rejected because ja / zh likely fit one line and would
    // carry a permanent empty line.
    <Text variant="label" truncate="meta">
      {caption || '\u00A0'}
    </Text>
  ) : null;

  return (
    <HardShadow shadow={error ? state.error.shadow : null}>
      <View style={[styles.card, error && styles.cardError]}>
        <GestureDetector gesture={slide}>
          <View style={styles.stars} accessibilityRole="radiogroup" onLayout={(e) => (rowWidth.value = e.nativeEvent.layout.width)}>
            {STARS.map((n) => {
              const filled = n <= value;
              return (
                <Pressable
                  key={n}
                  onPress={() => press(n)}
                  accessibilityRole="radio"
                  accessibilityLabel={n === 1 ? '1 star' : `${n} stars`}
                  accessibilityState={{ checked: n === value }}
                  testOnly_pressed={n === testOnly_pressedStar}
                  style={styles.star}>
                  {({ pressed }) => (
                    <>
                      {(sliding == null && pressed) || sliding === n ? <View style={styles.pressedDisc} /> : null}
                      {/* The View keeps the glyph above the absolute disc on web too,
                          where positioned elements otherwise paint over plain siblings. */}
                      <View>
                        {filled ? (
                          <Glyph name="star" token={icon.fill.xl} filled />
                        ) : (
                          <Glyph name="star" token={icon.starEmpty} color={color.border.muted} />
                        )}
                      </View>
                    </>
                  )}
                </Pressable>
              );
            })}
            {burst ? <BurstAt key={burst.key} level={burst.level} /> : null}
          </View>
        </GestureDetector>

        {footer ? (
          <View style={styles.footer}>
            <DashedRule token={dashed.dividerSoft} />
            {footer}
          </View>
        ) : null}
      </View>
    </HardShadow>
  );
}

/** Going up to 3, 4 or 5: a heavier tap each step, with the burst. */
const IMPACT = {
  3: Haptics.ImpactFeedbackStyle.Light,
  4: Haptics.ImpactFeedbackStyle.Medium,
  5: Haptics.ImpactFeedbackStyle.Heavy,
};

/** The burst at its star's centre: the row centres the slots, so it measures the row. */
function BurstAt({ level }) {
  const [width, setWidth] = useState(null);
  const x = width == null ? null : (width - ROW) / 2 + (level - 1) * (SLOT + GAP) + SLOT / 2;
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill} onLayout={(e) => setWidth(e.nativeEvent.layout.width)}>
      {x == null ? null : <StarBurst level={level} x={x} y={SLOT / 2 + PRESSED_DISC.opticalOffsetY} />}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: shape.borderWidth.box,
    borderColor: color.border.container,
    backgroundColor: color.surface.raised,
    paddingVertical: spacing.inset.container.v,
    paddingHorizontal: spacing.inset.container.h,
    gap: spacing.gap.section,
  },
  cardError: {
    borderColor: state.error.border,
  },
  // The slots component.starRating.gap apart, centred (Uryu, 2026-11-29: a shorter slide; was spread across the card).
  stars: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: GAP,
  },
  star: {
    width: size.control.row,
    height: size.control.row,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressedDisc: {
    position: 'absolute',
    top: (size.control.row - PRESSED_DISC.diameter) / 2 + PRESSED_DISC.opticalOffsetY,
    left: (size.control.row - PRESSED_DISC.diameter) / 2,
    width: PRESSED_DISC.diameter,
    height: PRESSED_DISC.diameter,
    borderRadius: PRESSED_DISC.diameter / 2,
    backgroundColor: state.pressed.surface,
  },
  footer: {
    gap: spacing.gap.section,
  },
  errorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.gap.row,
  },
  errorText: {
    flex: 1,
  },
});
