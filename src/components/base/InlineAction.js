import { Pressable } from 'react-native';
import Reanimated from 'react-native-reanimated';
import { motion, space, state } from '../../theme/tokens';
import Text from './Text';
import usePressScale from './usePressScale';

/**
 * Inline action (2026-10-20): a text-only action set in text.inlineAction
 * (11 caps, underlined) and color.text.primary, beside other text — 5d's
 * "Go to first", 3f's "Reopen bag" (§3 text.inlineAction). Ink, never blue
 * (blue = in force) or brown (an entered value): §1 Tap affordance, Design
 * 2026-10-20.
 *
 *   pressed   surface-less, so the text scales to state.pressed.scale over
 *             motion.press (§1 Pressed); the touch area does not shrink
 *   touch     the ~13pt line padded out to size.tapTarget (44) by hitSlop
 *   disabled  inlineActionOff (no underline) in text.muted; no feedback.
 *             Only where the screen shows why (3f: the 5 / 5 line)
 *
 * Props: label, onPress, disabled, accessibilityLabel, style (the press
 * area's placement in its row)
 */
const HIT_SLOP = { top: space[16], bottom: space[16], left: space[8], right: space[8] };

export default function InlineAction({ label, onPress, disabled = false, accessibilityLabel, style }) {
  const press = usePressScale();
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      onPressIn={disabled ? undefined : press.in}
      onPressOut={disabled ? undefined : press.out}
      hitSlop={HIT_SLOP}
      style={style}
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      accessibilityLabel={accessibilityLabel}>
      <Reanimated.View style={press.style}>
        <Text variant={disabled ? 'inlineActionOff' : 'inlineAction'} color={disabled ? 'muted' : 'primary'}>
          {label}
        </Text>
      </Reanimated.View>
    </Pressable>
  );
}
