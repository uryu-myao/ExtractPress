import { StyleSheet, View } from 'react-native';
import { color, component, icon, space, spacing, textStyle } from '../../theme/tokens';
import Glyph from './Glyph';
import Text from './Text';

/**
 * Status note (2026-12-09, Uryu: a limit's message must read apart from the
 * page's copy; the app had no module for it, so it takes the Required bar's
 * look, 5e's status box): a line that says why something can't be done
 * right now, in place, until it can. Not pressable, no close: it goes when
 * the state does.
 *
 *   box    surface.muted, a 1.5 border.muted frame (component.requiredBar's
 *          background and border: a status, not a control, so no ink),
 *          spacing.inset.controlCompact.v over space[12] a side
 *   glyph  info (icon.sm, ink), top-aligned with the first line
 *   text   body, ink, free length
 *
 * Used by 3a / 36c at the gear cap (design-system.md §9 "Add gear at the
 * cap"). TODO(Design): not drawn; built from the Required bar's surface.
 *
 * Props: text
 */
const box = component.requiredBar;

export default function StatusNote({ text }) {
  return (
    <View style={styles.box} accessible accessibilityRole="text" accessibilityLabel={text}>
      <View style={styles.glyph}>
        <Glyph name="info" token={icon.sm} color={color.text.primary} />
      </View>
      <Text variant="body" color="primary" style={styles.text}>
        {text}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.gap.row,
    backgroundColor: box.background,
    borderWidth: box.border.width,
    borderColor: box.border.color,
    paddingVertical: spacing.inset.controlCompact.v,
    paddingHorizontal: space[12],
  },
  // The glyph's box is the body line's height, so it centres on the first line.
  glyph: {
    height: textStyle.body.lineHeight,
    justifyContent: 'center',
  },
  text: {
    flex: 1,
  },
});
