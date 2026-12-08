import { Pressable, StyleSheet, View } from 'react-native';
import Reanimated from 'react-native-reanimated';
import { formatDay } from '../constants/dates';
import { stepWordOf, TASTE_AXES } from '../constants/tasteAxes';
import { color, shape, size, space, spacing, state as pressState } from '../theme/tokens';
import AxisReadout, { AxisReadouts } from './base/AxisReadout';
import Badge from './base/Badge';
import Chevron from './base/Chevron';
import Text from './base/Text';
import usePressScale from './base/usePressScale';

/**
 * Taste DNA card (1b / 4a / 4b: Home, the same card on all three; the card
 * itself is not pressable: Design Round 11, C's framed block that is not
 * pressable, since its stamp is a button). From the mock: "My taste DNA" (display.sm,
 * accent) with the state's stamp beside it, the header row centred, then the
 * registry's axes, one AxisReadout line each (title left, bar right, no key;
 * Turn 30, 31b / 31c), in the fixed axis order, here and on 8f.
 *
 * State, one for the whole profile (taste-dna.md item 4, option B):
 *   early   "Early signs" — Badge accent (the mock's #F1E3D6 / #8A4602; its
 *           1.5px border is left out: a Badge has none, §9)
 *   locked  "Locked in" — Badge selected (6a / 8f)
 *   none    no stamp: nothing noted yet, and one line right under the title
 *           (8 under it, 20 over the axes; Design 27a), 8f's (dnaNoneLine): "Rate a cup and note one taste to start." (Design
 *           Round 12), or after a reset "Starting again from Nov 10. Rate a
 *           cup and note one taste." (Design Round 25, A1)
 * The stamp is a button (DnaStamp, 15a): it opens 15b's info sheet.
 * No line under the title (Design Round 8, 2026-10-17): what it said moved
 * into the sheet's progress box (DnaInfoSheet).
 * The mock's footer "3 of 5 cups" is Try next's progress (V2; its count is
 * undecided, D-47): not shown.
 * With onOpen, the card's foot is a row, "Open my taste DNA ›" → 8f (Design
 * Round 11, B): label.caps and the shared chevron, its pressed fill out to
 * the card's frame (sides and bottom), as the shelf's Manage rows. A row,
 * not the card, so the stamp stays the card's only other button.
 *
 * All four axes always show (Design 10b, option A, decided 2026-10-12): an
 * axis with nothing noted is AxisReadout's empty track with "Not noted yet"
 * on it, never a value of 50. The card's height never depends on what has
 * been noted (design-system.md §9 Taste axis readout).
 */

/**
 * The profile's state as a stamp that explains itself (15a, Design Round 8):
 * the Badge with an ⓘ, upright (no rotation.sticker: a tilt reads as
 * decoration, a straight shape as a control). Shared with 5c; none: nothing.
 *
 * Hit area: a transparent wrapper size.tapTarget (44) tall, 6 either side,
 * pulled back by -6 on the top, right and bottom so the stamp stays where it
 * was. Pressed: the stamp scales (§1: its visible box is under 44).
 * Not for a status chip inside a card that is itself a link (Profile, 6):
 * that one stays a plain Badge, so there is no button in a button.
 */
export function DnaStamp({ state, onPress }) {
  const press = usePressScale();
  if (state === 'none') return null;
  const label = state === 'locked' ? 'Locked in' : 'Early signs';
  return (
    <Pressable
      onPress={onPress}
      onPressIn={press.in}
      onPressOut={press.out}
      style={styles.stampHit}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint="Explains your taste DNA">
      <Reanimated.View style={press.style}>
        <Badge label={label} tone={state === 'locked' ? 'selected' : 'accent'} placement="standalone" icon="info" />
      </Reanimated.View>
    </Pressable>
  );
}

/**
 * The registry's axes as the card draws them: one AxisReadout line each
 * (41b: a ruler and a pin), under the scale named once (AxisReadouts).
 * Shared with 8f, which adds the step-word column at the right (`bands`,
 * 31d): STEP_WORDS (tasteAxes.js), from the same value, so a word can't
 * disagree with its pin. An axis with nothing noted has an empty word
 * column: its readout already says "Not noted yet".
 */
export function DnaAxes({ dna, bands = false, style }) {
  return (
    <AxisReadouts step={bands} style={style}>
      {TASTE_AXES.map((axis) => {
        const value = dna.axes[axis.id].value;
        const band = stepWordOf(value);
        return <AxisReadout key={axis.id} axis={axis.id} value={value} step={bands} accessibilityLabel={`${axis.label}, ${band ?? 'not noted'}`} />;
      })}
    </AxisReadouts>
  );
}

/**
 * Props
 *   dna            the profile (loadTasteDna)
 *   onStampPress   the stamp: open 15b's sheet
 *   onOpen         the foot row: open 8f
 */
/**
 * The 'none' line, Home's card and 8f. After Reset my taste DNA the profile is
 * empty by choice, not new: it says when it started again (reset_at, the
 * app's short date), then the same instruction (Design Round 25, A1).
 */
export function dnaNoneLine(dna) {
  return dna.resetAt != null ? `Starting again from ${formatDay(dna.resetAt)}. Rate a cup and note one taste.` : 'Rate a cup and note one taste to start.';
}

export default function TasteDnaCard({ dna, onStampPress, onOpen }) {
  return (
    <View style={styles.card}>
      <View style={styles.head}>
        <Text variant="displaySm" color="accent" style={styles.title}>
          My taste DNA
        </Text>
        <DnaStamp state={dna.state} onPress={onStampPress} />
      </View>
      {dna.state === 'none' ? (
        <Text variant="bodySm" color="secondary">
          {dnaNoneLine(dna)}
        </Text>
      ) : null}
      <DnaAxes dna={dna} style={styles.axes} />
      {onOpen ? (
        <Pressable onPress={onOpen} accessibilityRole="button" style={({ pressed }) => [styles.open, pressed && styles.openPressed]}>
          <Text variant="labelCaps" color="primary">
            Open my taste DNA
          </Text>
          <Chevron />
        </Pressable>
      ) : null}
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
    gap: spacing.gap.row,
  },
  head: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.gap.section,
  },
  title: {
    flex: 1,
  },
  stampHit: {
    height: size.tapTarget,
    justifyContent: 'center',
    paddingHorizontal: space[6],
    marginTop: -space[6],
    marginRight: -space[6],
    marginBottom: -space[6],
  },
  axes: {
    marginTop: spacing.gap.section,
  },
  // Down to the frame, the card's gap.row above it and no margin of its own:
  // the label sits in the middle of a size.tapTarget (44) row, about 14 over
  // the frame (the card's top padding) and 22 under the last axis. Uryu,
  // 2026-11-15: was gap.section over a 58 row, about 41 / 21, which left
  // the card's foot empty.
  open: {
    minHeight: size.tapTarget,
    marginHorizontal: -spacing.inset.container.h,
    paddingHorizontal: spacing.inset.container.h,
    marginBottom: -spacing.inset.container.v,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  openPressed: {
    backgroundColor: pressState.pressed.row,
  },
});
