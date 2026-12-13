import { Image, Pressable, StyleSheet, View } from 'react-native';
import { color, icon, shape, size, space, spacing, state } from '../../theme/tokens';
import Chevron from './Chevron';
import Glyph from './Glyph';
import PhotoPlaceholder from './PhotoPlaceholder';
import Text from './Text';

/**
 * A tappable field inside a bordered group: [swatch] label / value / meta [chevron].
 * Source: 5a (Beans, Method, Café, Drink, Brand, Package rows), 5d (error row).
 *
 * Rows stack inside a 2px-outlined card. Pressable rows go WITHOUT dividers
 * (Uryu, 2026-11-15: selection rows as Profile's, padding alone sets them
 * apart); `divided` draws the divider only for read-only rows (2c).
 *
 * Props
 *   label     eyebrow (fixed copy)
 *   value     the user's choice — truncated with the `name` preset
 *   meta      secondary line — truncated with the `meta` preset (wraps in full when `error`)
 *   swatch    show the 46px thumbnail frame
 *   photo     a photo's id for the swatch (data/photos.ts); the placeholder without one
 *   icon      Glyph name drawn inside the swatch (implies `swatch`)
 *   image     an icon PNG drawn inside the swatch instead, at icon.mode's 22,
 *             in its own colours (implies `swatch`): 5a / 11a's Café and
 *             Product rows take the category icons (MODE_ICON records,
 *             visual-assets.md A1; Uryu, 2026-12-13)
 *   thumb     an element in the swatch's place, its own width (From my
 *             shelf's Method row: GearStack, Design Turn 43, 44a / 44b)
 *   divided   the divider above the row (read-only rows only)
 *   error     5d missing-field state: dashed swatch with a plus, error-toned text
 *   placeholder  the value is an invitation, not a value ("Add a bag" when the
 *             shelf is empty): `text.placeholder`, as every placeholder
 *   readOnly  a record, not a field (2c "What I logged"): no press, no chevron
 *   onPress
 *   testOnly_pressed   force the pressed look (dev harness)
 *
 * Pressed: the row fill darkens to state.pressed.row (Hard Rule, design-system.md §1).
 */
export default function FieldRow({
  label,
  value,
  meta,
  swatch = false,
  photo,
  icon: iconName,
  image,
  thumb,
  divided = false,
  error = false,
  placeholder = false,
  onPress,
  readOnly = false,
  testOnly_pressed,
}) {
  const hasSwatch = swatch || Boolean(iconName) || Boolean(image);

  return (
    <Pressable
      onPress={onPress}
      disabled={readOnly}
      accessibilityRole={readOnly ? 'text' : 'button'}
      accessibilityLabel={[label, value, meta].filter(Boolean).join(', ')}
      testOnly_pressed={testOnly_pressed}
      style={({ pressed }) => [styles.row, divided && styles.divided, pressed && styles.pressed]}>
      {thumb ?? null}
      {/* A plain swatch is a photo slot with no photo: the placeholder (10a). */}
      {hasSwatch && !error && !iconName && !image ? <PhotoPlaceholder size={size.field.height} photo={photo} /> : null}
      {hasSwatch && (error || iconName || image) ? (
        <View style={[styles.swatch, error && styles.swatchError]}>
          {error ? (
            <Glyph name="plus" token={icon.md} color={color.icon.accent} />
          ) : image ? (
            <Image source={image} style={styles.image} resizeMode="contain" accessible={false} />
          ) : iconName ? (
            <Glyph name={iconName} token={icon.lg} color={color.icon.accent} />
          ) : null}
        </View>
      ) : null}

      <View style={styles.content}>
        <Text variant="labelEyebrow" color={error ? state.error.text : 'muted'}>
          {label}
        </Text>
        <Text variant="title" color={error ? state.error.text : placeholder ? 'placeholder' : 'primary'} truncate="name">
          {value}
        </Text>
        {meta ? (
          // In the error state meta is guidance copy ("…or type a new one"), not
          // a user string, so it wraps in full rather than taking the meta clamp.
          <Text variant="bodySm" color={error ? 'secondary' : 'muted'} truncate={error ? 'none' : 'meta'}>
            {meta}
          </Text>
        ) : null}
      </View>

      {/* The shared chevron (Round 11, C); the error state recolours the whole row. */}
      {readOnly ? null : <Chevron color={error ? state.error.text : undefined} />}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[12],
    paddingVertical: spacing.inset.control.v,
    paddingHorizontal: spacing.inset.control.h,
  },
  // A frameless whole row (state.pressed.row, 2026-10-18): it already spans
  // its frame, edge to edge.
  pressed: {
    backgroundColor: state.pressed.row,
  },
  divided: {
    borderTopWidth: shape.borderWidth.divider,
    borderTopColor: color.divider.hairline,
  },
  swatch: {
    width: size.field.height,
    height: size.field.height,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: color.surface.muted,
    borderWidth: shape.borderWidth.weak,
    borderColor: color.border.muted,
  },
  image: {
    width: icon.mode.size,
    height: icon.mode.size,
  },
  swatchError: {
    backgroundColor: color.surface.ground,
    borderStyle: state.error.dashedBorder.style,
    borderColor: state.error.dashedBorder.color,
  },
  content: {
    flex: 1,
    minWidth: 0,
    gap: spacing.gap.tight,
  },
});
