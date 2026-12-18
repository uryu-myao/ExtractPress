import { StyleSheet, View } from 'react-native';
import { color, icon, space, spacing } from '../../theme/tokens';
import { AxisKey } from './AxisReadout';
import Glyph from './Glyph';
import Text from './Text';

/**
 * A chip that labels, never acts (design-system.md §9 Badge). Square, filled,
 * no border; uppercase label.eyebrow (the source's 11/700/.06em folds to it).
 *
 *   tone       neutral | accent | success | info | raised | selected —
 *              color.badge.bg.* with its paired color.badge.fg.*
 *   placement  inline (badge.inline, inside a list row) |
 *              standalone (badge.standalone, alone on a surface) |
 *              tag (badge.tag, tagCaps: the small Optional tag at the
 *              right of a field's or a section's label, Design Turn 37, 38a)
 *   tone optional  badge.bg.neutral with text.muted, the label's grey (38a)
 *   tone picked    color.picked.badge with ink: DEFAULT on a picked gear
 *              row in first setup (first-run-shelf, 2026-12-18)
 *   icon       optional leading Glyph (icon.stamp, the label's colour, gap 6):
 *              the ⓘ of a status stamp that opens an explanation (15a,
 *              Design Round 8; the stamp's button is DnaStamp, the Badge
 *              itself still never acts). The left padding is 2 less, to
 *              balance the glyph. Status words only, never plain labels.
 *   axis       optional taste axis id (TASTE_AXES): its 12 × 4 colour key
 *              before the label, gap 6, padding unchanged — 5c / 2c's change
 *              tags (Design Round 21, 23e). The key is decorative.
 *   accessibilityLabel  what a screen reader says instead of the label
 *
 * Fixed copy only, on one line: it keeps its own width (flexShrink 0) rather
 * than wrapping, as the source's nowrap does. Long translated labels are
 * gaps.md 7.
 */
const FG = {
  neutral: color.badge.fg.neutral,
  accent: color.badge.fg.accent,
  success: color.badge.fg.success,
  info: color.badge.fg.info,
  raised: color.badge.fg.neutral,
  selected: color.badge.fg.selected,
  optional: color.text.muted,
  picked: color.text.primary,
};
const BG = { ...color.badge.bg, optional: color.badge.bg.neutral, picked: color.picked.badge };

export default function Badge({ label, tone = 'neutral', placement = 'inline', icon: glyph, axis, accessibilityLabel }) {
  return (
    <View
      accessible={accessibilityLabel ? true : undefined}
      accessibilityLabel={accessibilityLabel}
      style={[
        styles.badge,
        styles[placement],
        glyph && [styles.withIcon, { paddingLeft: styles[placement].paddingHorizontal - space[2] }],
        axis && styles.withIcon,
        { backgroundColor: BG[tone] },
      ]}>
      {glyph ? <Glyph name={glyph} token={icon.stamp} color={FG[tone]} /> : null}
      {axis ? <AxisKey axis={axis} /> : null}
      <Text variant={placement === 'tag' ? 'tagCaps' : 'labelEyebrow'} color={FG[tone]}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexShrink: 0,
    alignSelf: 'flex-start',
  },
  inline: {
    paddingVertical: spacing.badge.inline.v,
    paddingHorizontal: spacing.badge.inline.h,
  },
  standalone: {
    paddingVertical: spacing.badge.standalone.v,
    paddingHorizontal: spacing.badge.standalone.h,
  },
  tag: {
    paddingVertical: spacing.badge.tag.v,
    paddingHorizontal: spacing.badge.tag.h,
  },
  withIcon: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[6],
  },
});
