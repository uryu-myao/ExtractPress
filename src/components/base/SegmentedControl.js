import { Image, Pressable, StyleSheet, View, useWindowDimensions } from 'react-native';
import Reanimated from 'react-native-reanimated';
import { color, component, motion, shape, size, spacing, state } from '../../theme/tokens';
import Text from './Text';
import usePressScale from './usePressScale';

/**
 * Single-choice chip group — the 5a "Who made it?" maker picker
 * (I made it / Barista / Packaged). Chips wrap rather than squeeze,
 * matching the source's flex-wrap.
 *
 * Padding is `inset.control`: process/roles.md files the maker chip's padding
 * under control-inset, not badge-inset. It also brings the chip to 44px
 * (size.tapTarget), which closes gaps.md 3 for these chips without a hit-slop.
 *
 * Pressed: an unselected chip darkens to state.pressed.surface. The selected
 * chip is already ink — no darker tier, and pressing it is a no-op — so it
 * does not respond (Hard Rule, design-system.md §1).
 *
 * Props
 *   options   [{ value, label, icon? }]
 *             icon: an optional one-colour PNG before the label (5a's
 *             category icons, MODE_ICON tab; visual-assets.md A1 (a),
 *             2026-12-13), component.modeChip.icon square, modeChip.gap
 *             from the label, tinted the label's colour (tintColor), so a
 *             chip's icon and label turn over together
 *   value     selected option value
 *   onChange  (value) => void
 *   toggle    optional { label, on, onToggle }: one more chip after the
 *             options, on or off by itself (8l's "4★ and up" beside the
 *             scopes, 2026-10-21). Same look; pressing it when on turns it
 *             off, so it responds in both states.
 *   clearable optional (components.md, "clearable"): an empty answer is valid,
 *             so pressing the selected chip clears it (onChange(null)). That
 *             chip is ink, with no darker tier, so it presses by scale
 *             (state.pressed.scale over motion.press; design-system.md §1,
 *             "no darker tier left"). First use: 3c / 3g's Process, 2026-11-08.
 *   compact   optional: inset.controlCompact and gap.controlCompact, so a row of
 *             four holds one line on narrow phones (2b's Group by; Uryu,
 *             2026-10-26; search's Kind chips, Design Round 15, which took
 *             over from 2a's category chips and 8l's scopes). 32 tall, with a hit-slop above and
 *             below back to 44 (size.tapTarget); never narrower than 44.
 *             Wraps as before past that.
 *   tight     optional: the chips' side padding from modeChip.padH instead
 *             of inset.control's 16, so 5a's three with icons hold one line
 *             at 375 (6 there, about 381 at 16), growing with the screen to
 *             10 at 430 and wider (Uryu, 2026-12-13); each chip its own
 *             width, left aligned, as the delivery's contact sheet sets them.
 *   fill      optional: the chips share the row's width equally, one line,
 *             component.coffeeStats.scope.gap apart (Coffee stats' Month /
 *             Year / All time, phase-2 coffee-stats-periods, 2026-12-16)
 *   marks     optional: values whose chip carries a small square at its top
 *             right (component.setupGear.tabs.mark), text.accent, paper on
 *             the chosen chip: first setup's gear tabs, a tab with a pick
 *             in it (phase-2 first-run-shelf, 2026-12-18)
 *   disabled  optional: the whole set is locked (§1 Disabled options): the
 *             chosen chip stays ink (it is still the answer), the others take
 *             the disabled look (label text.muted, frame border.muted), and
 *             none responds. The screen shows why on a line of its own (3e's
 *             Category with cups logged: "Logged on 2 cups as a grinder.",
 *             2026-11-18).
 *   testOnly_pressedValue   force the pressed look on one option (dev harness)
 */
/** `tight`'s side padding: modeChip.padH.min at fitWidth, plus a sixth of each pt beyond (three chips, two sides), up to max. */
function tightPadding(screenWidth) {
  const { padH, fitWidth } = component.modeChip;
  return Math.min(padH.max, Math.max(padH.min, padH.min + (screenWidth - fitWidth) / 6));
}

// The compact chip is shorter than the regular one (44) by twice this, so a
// hit-slop of it above and below gives back the 44 target.
const COMPACT_SLOP = spacing.inset.control.v - spacing.inset.controlCompact.v;
const COMPACT_HIT_SLOP = { top: COMPACT_SLOP, bottom: COMPACT_SLOP };

export default function SegmentedControl({ options, value, onChange, toggle, clearable, compact, tight, fill, marks, disabled = false, testOnly_pressedValue }) {
  const { width: screenWidth } = useWindowDimensions();
  const chip = [styles.chip, compact && styles.chipCompact, tight && { paddingHorizontal: tightPadding(screenWidth) }, fill && styles.chipFill];
  const hitSlop = compact ? COMPACT_HIT_SLOP : undefined;
  return (
    <View style={[styles.group, compact && styles.groupCompact, fill && styles.groupFill]} accessibilityRole="radiogroup">
      {options.map((opt) => {
        const on = opt.value === value;
        if (on && clearable) {
          return <ClearableChip key={opt.value} label={opt.label} style={[chip, styles.chipOn]} hitSlop={hitSlop} onPress={() => onChange(null)} />;
        }
        return (
          <Pressable
            key={opt.value}
            onPress={() => onChange(opt.value)}
            disabled={disabled}
            accessibilityRole="radio"
            accessibilityState={{ checked: on, disabled }}
            accessibilityHint={marks?.includes(opt.value) ? 'Has a pick' : undefined}
            hitSlop={hitSlop}
            testOnly_pressed={opt.value === testOnly_pressedValue}
            style={({ pressed }) => [chip, on ? styles.chipOn : disabled ? styles.chipDisabled : pressed && styles.chipPressed]}>
            {opt.icon ? (
              <View style={styles.withIcon}>
                <Image source={opt.icon} style={[styles.icon, { tintColor: on ? color.badge.fg.selected : disabled ? color.text.muted : color.badge.fg.neutral }]} resizeMode="contain" accessible={false} />
                <Text variant="labelCaps" color={on ? color.badge.fg.selected : disabled ? 'muted' : color.badge.fg.neutral}>
                  {opt.label}
                </Text>
              </View>
            ) : (
              <Text variant="labelCaps" color={on ? color.badge.fg.selected : disabled ? 'muted' : color.badge.fg.neutral}>
                {opt.label}
              </Text>
            )}
            {marks?.includes(opt.value) ? <View style={[styles.mark, on && styles.markOn]} /> : null}
          </Pressable>
        );
      })}
      {toggle ? (
        <Pressable
          onPress={toggle.onToggle}
          hitSlop={hitSlop}
          accessibilityRole="switch"
          accessibilityState={{ checked: toggle.on }}
          accessibilityLabel={toggle.label}
          style={({ pressed }) => [chip, toggle.on ? styles.chipOn : pressed && styles.chipPressed]}>
          <Text variant="labelCaps" color={toggle.on ? color.badge.fg.selected : color.badge.fg.neutral}>
            {toggle.label}
          </Text>
        </Pressable>
      ) : null}
    </View>
  );
}


/** The selected chip of a clearable set: pressing it clears the answer. */
function ClearableChip({ label, style, hitSlop, onPress }) {
  const press = usePressScale();
  return (
    <Pressable
      onPress={onPress}
      onPressIn={press.in}
      onPressOut={press.out}
      hitSlop={hitSlop}
      accessibilityRole="radio"
      accessibilityState={{ checked: true }}
      accessibilityHint="Clears it">
      {/* The ink chip is what scales; the touch area stays put. */}
      <Reanimated.View style={[style, press.style]}>
        <Text variant="labelCaps" color={color.badge.fg.selected}>
          {label}
        </Text>
      </Reanimated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  group: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.gap.row,
  },
  groupCompact: {
    gap: spacing.gap.controlCompact,
  },
  groupFill: {
    flexWrap: 'nowrap',
    gap: component.coffeeStats.scope.gap,
  },
  chipFill: {
    flex: 1,
    paddingHorizontal: 0,
  },
  chip: {
    // The chip owns its height (padding + content) and centres the label in it.
    // Chips in one row stretch to the tallest (row default alignItems: stretch);
    // without centring, a chip whose label has a shorter line box — e.g. a
    // Hiragino label next to one that falls back to PingFang — keeps its text
    // pinned to the top and the extra space lands below it.
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: spacing.inset.control.v,
    paddingHorizontal: spacing.inset.control.h,
    borderWidth: shape.borderWidth.weak,
    borderColor: color.border.muted,
    backgroundColor: color.badge.bg.raised,
  },
  chipCompact: {
    minWidth: size.tapTarget,
    paddingVertical: spacing.inset.controlCompact.v,
    paddingHorizontal: spacing.inset.controlCompact.h,
  },
  withIcon: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: component.modeChip.gap,
  },
  mark: {
    position: 'absolute',
    top: component.setupGear.tabs.markInset,
    right: component.setupGear.tabs.markInset,
    width: component.setupGear.tabs.mark,
    height: component.setupGear.tabs.mark,
    backgroundColor: color.text.accent,
  },
  markOn: {
    backgroundColor: color.surface.raised,
  },
  icon: {
    width: component.modeChip.icon,
    height: component.modeChip.icon,
  },
  chipPressed: {
    backgroundColor: state.pressed.surface,
  },
  // §1 Disabled options: the frame is already border.muted, so the label carries it.
  chipDisabled: {
    borderColor: color.border.muted,
  },
  chipOn: {
    borderColor: color.badge.bg.selected,
    backgroundColor: color.badge.bg.selected,
  },
});
