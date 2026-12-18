import * as Haptics from 'expo-haptics';
import { Platform, Pressable, StyleSheet, View } from 'react-native';
import Reanimated from 'react-native-reanimated';
import { color, component, icon, motion, shadow, shape, size, space, spacing, state } from '../../theme/tokens';
import Glyph from './Glyph';
import HardShadow from './HardShadow';
import Text from './Text';
import usePressScale from './usePressScale';

/**
 * Button (design-system.md §9 Buttons).
 *
 *   primary    full width: action.bg fill, 2px ink outline, shadow.primary
 *   secondary  full width: same geometry on surface.ground, ink label, no shadow
 *   text       label only (label.caps, ink, underlined — §1: a text-only
 *              action is underlined): no fill, no frame, sized to its
 *              label; the touch area is padded out to size.tapTarget. Added
 *              2026-10-07 for the taste axis "Clear". Having no surface, it
 *              presses by scale (state.pressed.scale over motion.press), §1.
 *              small: `meta` as written, not caps, UNDERLINED — the taste axis
 *              Clear, set like the "Not noted" it replaces (2026-10-09; was
 *              label.eyebrow). The underline is §1's "a text-only action is
 *              underlined" (the means text.inlineAction defines); colour
 *              alone never marks pressable.
 *              stacked: a text action under full-width buttons (11a's
 *              Delete this cup): a full-width size.tapTarget (44) row with
 *              the label centred, as the mock's 44 button — so the label
 *              keeps clear of the button above and its hard shadow
 *              (decided on device 2026-10-13, for every such stack).
 *              trailingIcon: a text action that leads somewhere, beside a
 *              section title (1b's See all, redrawn 2026-10-18; Home's "See
 *              all beans & gear"): the label then the glyph (icon.sm,
 *              gap.tight), the label text.secondary, NO underline — §1 lets
 *              it go where the position already says "action", and the glyph
 *              says it too. The glyph is the › chevron (Design Round 15, B4)
 *              in component.chevron's colour, as on every row (2026-11-22).
 *   disabled   either variant: ground fill, border.muted outline, text.muted
 *              label, no shadow (5d)
 *   pressed    the fill darkens (state.pressed.action / .surface); outline,
 *              label and shadow stay — Hard Rule, design-system.md §1
 *   destructive  a command that deletes (Design Round 24, §1 Tap
 *              affordance): secondary or text, the label (and a trailing
 *              glyph) in color.text.destructive. Never a fill, frame or
 *              shadow; frame, underline and pressed stay the variant's. No
 *              primary form: a delete sheet's delete is secondary, on top.
 *              Disabled wins.
 *
 * Optional trailing glyph (5a "Add tasting note →"): icon.sm, gap.row after the
 * label, coloured like the label — onAction on primary, ink on secondary,
 * muted when disabled. On text, see trailingIcon above.
 * Optional leading glyph (leadingIcon; first setup's bag step, phase-2
 * first-run-shelf, 2026-12-18: the camera before Take a photo): icon.md,
 * gap.row before the label, coloured as the trailing one.
 *
 * No loading state, deliberately: saves write to local SQLite and complete
 * instantly. Revisit when real async arrives (Step 5: MapKit, barcode lookup).
 *
 * Props
 *   label     fixed copy
 *   variant   'primary' | 'secondary' | 'text' (default 'primary')
 *   trailingIcon   optional Glyph name drawn after the label
 *   disabled
 *   size      'full' (default, 56) | 'row' (44, size.button.row: an action
 *             inside a card's strip, 3d "Finish bag"; label.caps) | 'bar'
 *             (44, sized to its label, buttonCapsBar, shadow.floating when
 *             primary: the Save bar's "Save changes", 32a). §9 Buttons.
 *             'tile' (36, size.button.small, meterLabel: the action under a
 *             bag tile in the Beans grid, Design Round 31 v2, 37c; the
 *             tile's width). 'compact' (40, size.button.compact,
 *             buttonSmall, as written; secondary on surface.raised: Add a
 *             bag's Take a photo / Choose from Photos, Design Turn 39).
 *             'way' (44, size.button.row, buttonWay, as written; secondary
 *             on surface.raised, no shadow: first setup's bag step, its
 *             Take a photo / Choose from Photos / Change photo,
 *             first-run-shelf 2026-12-18)
 *   raised    row size, primary: the control hard shadow (shadow.control, 3)
 *             — 3d's "Open this bag" (2026-10-17). Row size has none by
 *             default. Tile size: shadow.floating (4 / 4, 37c). Compact
 *             size: shadow.floating on either variant (38a draws the
 *             secondary "Take a photo" with it: the footprint's one button).
 *   warnWhenDisabled  a press while disabled gives the warning haptic (§1
 *             Haptics). Only where the screen already shows why the button
 *             is off (decided 2026-10-11); otherwise leave it false and show
 *             the reason first. Still no visual press feedback.
 *   onDisabledPress  with warnWhenDisabled: also called on that press, so
 *             the screen can show why (first setup's bag step: Bean name's
 *             required error, 36d)
 *   onPress
 *   testOnly_pressed   force the pressed look (dev harness)
 */
export default function Button(props) {
  if (props.variant === 'text') return <TextButton {...props} />;
  return <FilledButton {...props} />;
}

// Pads the label's line (label.caps, ~13) out to at least size.tapTarget (44).
const TEXT_HIT_SLOP = { top: space[16], bottom: space[16], left: space[8], right: space[8] };
// small (the taste axis Clear): meta's 17pt line + 8 + 20 = 45. Most of the
// reach goes down: the track sits gap.tight (4) above, so a top of 8 reaches
// only 4pt into it; 20 below ends where the next axis begins (gap.axis).
const SMALL_HIT_SLOP = { top: space[8], bottom: space[20], left: space[8], right: space[8] };

function TextButton({ label, small = false, stacked = false, trailingIcon, disabled = false, destructive = false, onPress, accessibilityLabel }) {
  const press = usePressScale();
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      onPressIn={disabled ? undefined : press.in}
      onPressOut={disabled ? undefined : press.out}
      hitSlop={stacked ? undefined : small ? SMALL_HIT_SLOP : TEXT_HIT_SLOP}
      style={stacked && styles.stacked}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled }}>
      {trailingIcon ? (
        <Reanimated.View style={[styles.lead, press.style]}>
          <Text variant="labelCaps" color={disabled ? 'muted' : 'secondary'}>
            {label}
          </Text>
          <Glyph name={trailingIcon} token={component.chevron.icon} color={component.chevron.color} />
        </Reanimated.View>
      ) : (
        <Reanimated.View style={press.style}>
          <Text variant={small ? 'meta' : 'labelCaps'} color={disabled ? 'muted' : destructive ? 'destructive' : 'primary'} style={styles.underline}>
            {label}
          </Text>
        </Reanimated.View>
      )}
    </Pressable>
  );
}

const warnDisabled = () => {
  if (Platform.OS !== 'web') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
};

function FilledButton({
  label,
  variant = 'primary',
  trailingIcon,
  leadingIcon,
  disabled = false,
  warnWhenDisabled = false,
  onDisabledPress,
  size: buttonSize = 'full',
  raised = false,
  destructive = false,
  onPress,
  testOnly_pressed,
}) {
  const bar = buttonSize === 'bar';
  const tile = buttonSize === 'tile';
  const compact = buttonSize === 'compact';
  const way = buttonSize === 'way';
  const row = buttonSize === 'row' || bar || tile || compact || way;
  const warns = disabled && warnWhenDisabled;
  const primary = variant === 'primary' && !disabled;
  if (__DEV__ && destructive && variant === 'primary') {
    console.warn('[Button] destructive has no primary form (§1, Design Round 24): use variant="secondary".');
  }
  const warning = destructive && !disabled && !primary;
  const labelColor = disabled ? 'muted' : primary ? color.action.fg : warning ? 'destructive' : 'primary';
  const iconColor = disabled ? color.icon.muted : primary ? color.icon.onAction : warning ? color.icon.destructive : color.icon.default;

  // Row size has no hard shadow unless raised (1b's See all, 2026-10-12).
  // The Save bar's button keeps a shadow (32a: 4, shadow.floating).
  const hardShadow =
    compact && raised && !disabled ? shadow.floating : primary ? (bar ? shadow.floating : row ? (raised ? (tile ? shadow.floating : shadow.control) : null) : shadow.primary) : null;
  return (
    <HardShadow shadow={hardShadow}>
      <Pressable
        onPress={
          warns
            ? () => {
                warnDisabled();
                onDisabledPress?.();
              }
            : onPress
        }
        disabled={disabled && !warns}
        accessibilityRole="button"
        accessibilityState={{ disabled }}
        testOnly_pressed={testOnly_pressed}
        style={({ pressed }) => [
          styles.base,
          row && styles.row,
          tile && styles.tile,
          compact && styles.compact,
          primary && styles.primary,
          way && styles.way,
          variant === 'secondary' && (compact || way ? styles.secondaryRaised : styles.secondary),
          disabled && styles.disabled,
          pressed && !disabled && (primary ? styles.primaryPressed : styles.secondaryPressed),
        ]}>
        <View style={styles.content}>
          {leadingIcon ? <Glyph name={leadingIcon} token={icon.md} color={iconColor} /> : null}
          <Text variant={bar ? 'buttonCapsBar' : compact ? 'buttonSmall' : tile ? 'meterLabel' : way ? 'buttonWay' : row ? 'labelCaps' : 'buttonCaps'} color={labelColor} style={styles.label}>
            {label}
          </Text>
          {trailingIcon ? <Glyph name={trailingIcon} token={icon.sm} color={iconColor} /> : null}
        </View>
      </Pressable>
    </HardShadow>
  );
}

const styles = StyleSheet.create({
  stacked: {
    alignSelf: 'stretch',
    minHeight: size.tapTarget,
    alignItems: 'center',
    justifyContent: 'center',
  },
  /** §1: a text-only action is underlined; colour alone never marks pressable. */
  underline: {
    textDecorationLine: 'underline',
  },
  lead: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.gap.tight,
  },
  base: {
    height: size.button.primary,
    borderWidth: shape.borderWidth.box,
    borderColor: color.border.strong,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.inset.control.h,
  },
  row: {
    height: size.button.row,
  },
  tile: {
    height: size.button.small,
  },
  // Inside the 152 footprint (38a / 40a): no side padding, so "Choose from
  // Photos" (12 / 700, ~115) keeps one line in the button's ~123 inside.
  compact: {
    height: size.button.compact,
    paddingHorizontal: 0,
  },
  // 'way': the label's own side room; two of them share a narrow column (first setup's bag step).
  way: {
    paddingHorizontal: space[8],
  },
  primary: {
    backgroundColor: color.action.bg,
  },
  secondary: {
    backgroundColor: color.surface.ground,
  },
  secondaryRaised: {
    backgroundColor: color.surface.raised,
  },
  primaryPressed: {
    backgroundColor: state.pressed.action,
  },
  secondaryPressed: {
    backgroundColor: state.pressed.surface,
  },
  disabled: {
    backgroundColor: color.surface.ground,
    borderColor: color.border.muted,
  },
  content: {
    alignSelf: 'stretch',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.gap.row,
  },
  label: {
    flexShrink: 1,
    textAlign: 'center',
  },
});
