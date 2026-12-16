import { Pressable, StyleSheet, View } from 'react-native';
import { color, icon, space, spacing, state } from '../../theme/tokens';
import Chevron from './Chevron';
import Glyph from './Glyph';
import Text from './Text';

/**
 * A settings-list row (6a's My shelf, 6b's My data; 2026-10-21):
 * [glyph] label (over an optional sub line) [value] [chevron].
 * Rows stack in one 2px frame on raised (border.container, Design Round 22),
 * with no item dividers (Design Round 9); the frame is the caller's.
 *
 *   label  label (15 / 700), ink
 *   sub    body.sm, muted ("147 cups as CSV, notes included")
 *   value  meta, accent ("4 of 5"); 6a sets it 13 / 600, and meta is the
 *          12 / 600 style beside it
 *   With onPress the whole row is pressable: a chevron at its end (§1 Tap
 *   affordance) and state.pressed.row out to the frame. Without it, the
 *   row is information only: no chevron, no press (6a's My gear until 3b).
 *   destructive  label and glyph in color.text.destructive (Design Round
 *          24: 6b's Reset my taste DNA); the sub line stays muted, as 3g's
 *          delete hint.
 *   chevron false: pressable, but no chevron, for a row that opens a
 *          confirm sheet, not a screen (6b's Reset, Design Round 25, B1).
 *   external  the out-arrow instead of the chevron: the row leaves the app
 *          (Mail, the App Store, the privacy page; Design Round 26 B5, 28a)
 *   valueNote  after the value, in text.muted: 6a's "· 1 stale" (Round 26 C3)
 *   trailing  a control in the chevron's place (6c's switch); the row itself
 *          then doesn't press
 *   subWraps  the sub line wraps instead of truncating to one line: a sub
 *          that states a rule and must be read whole (6c's Bag reminders,
 *          29d draws it on three lines)
 *   leading  a node in the glyph's place: Profile A's Bag reminders, its
 *          bell in My shelf's picture column (2026-12-16)
 *
 * Props: icon (Glyph name), leading, label, sub, subWraps, value, valueNote,
 * onPress, disabled, destructive, chevron, external, trailing
 */
export default function MenuRow({
  icon: glyph,
  leading,
  label,
  sub,
  subWraps = false,
  value,
  valueNote,
  onPress,
  disabled = false,
  destructive = false,
  chevron = true,
  external = false,
  trailing,
}) {
  const pressable = Boolean(onPress);
  return (
    <Pressable
      onPress={onPress}
      disabled={!pressable || disabled}
      accessibilityRole={pressable ? 'button' : 'text'}
      accessibilityState={pressable ? { disabled } : undefined}
      accessibilityLabel={[label, sub, value, valueNote].filter(Boolean).join(', ')}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}>
      {leading ?? (glyph ? <Glyph name={glyph} token={icon.md} color={destructive ? color.icon.destructive : color.text.primary} /> : null)}
      <View style={styles.text}>
        <Text variant="label" color={destructive ? 'destructive' : 'primary'} truncate="name">
          {label}
        </Text>
        {sub ? (
          <Text variant="bodySm" color="muted" truncate={subWraps ? 'none' : 'meta'}>
            {sub}
          </Text>
        ) : null}
      </View>
      {value ? (
        <Text variant="meta" color="accent">
          {value}
          {valueNote ? <Text variant="meta" color="muted">{` · ${valueNote}`}</Text> : null}
        </Text>
      ) : null}
      {trailing ?? (pressable && external ? <Glyph name="external" token={icon.sm} color={color.text.secondary} /> : pressable && chevron ? <Chevron /> : null)}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[12],
    paddingVertical: spacing.inset.listRow.v,
    paddingHorizontal: spacing.inset.listRow.h,
  },
  pressed: {
    backgroundColor: state.pressed.row,
  },
  text: {
    flex: 1,
    minWidth: 0,
    gap: spacing.gap.tight,
  },
});
