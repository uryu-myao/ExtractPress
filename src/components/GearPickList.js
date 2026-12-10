import { Pressable, StyleSheet, View } from 'react-native';
import { color, component, dashed, icon, layout, shape, size, spacing, state } from '../theme/tokens';
import { MatchedName } from './ChoiceSheet';
import { GearPicture } from './GearTile';
import Badge from './base/Badge';
import DotGround from './base/DotGround';
import Glyph from './base/Glyph';
import Text from './base/Text';

const pick = component.gearPick;

/**
 * The gear picker's rows, with pictures (Design Turn 41: 42a for 3a, 42b
 * for 36c, 42c the thumbnail; decided by Uryu 2026-12-08). Multi-select,
 * on the page's ground: no frame, no rules between rows.
 *
 *   thumb     gearPick.thumb (60 × 80, 3 : 4: the shelf tile scaled down) on
 *             the half-pitch dots (DotGround half), no frame. What stands in
 *             it is the tile's own rule (GearTile's GearPicture: the
 *             catalogue art's 4 : 5 canvas fit whole in the thumb, 60 × 75,
 *             centred (B5 (a)); a photo or, with no
 *             art, the ink block and the type's icon), so the V60 ticked is
 *             the V60 that then stands on the shelf
 *   text      the name (title, 16 / 700, ink) over its line (bodySm, 12 /
 *             500, text.muted), gearPick.textGap apart; a searched name draws
 *             the typed part in ink and the rest muted (MatchedName). "On
 *             your shelf" is a neutral Badge after the name (2026-11-20)
 *   checkbox  size.checkbox (24) at the right end: 2px ink frame on raised;
 *             checked, ink fill with a paper check
 *   row       the thumb plus gearPick.padV above and below, the whole row
 *             the pressable (pressed: state.pressed.row, out to the screen's
 *             edges through layout.gutter; Uryu, 2026-12-09), rows
 *             gearPick.apart apart
 *
 * Selected changes only the checkbox: the thumbnail never dims or tints (a
 * picked V60 still looks like a V60), and the name stays ink. At the cap,
 * unchecked rows lock (§1 Disabled options): name text.muted, checkbox
 * border.muted; the thumbnail stays as it is.
 *
 * Add row (`add`), gearPick.addTop under the list: a dashed thumb
 * (dashed.addTile: not started) with an ink plus, then the label
 * (addEntryCaps, ink) over "Its type icon stands in until you add a photo"
 * (bodySm, text.muted). Locked at the cap with the rest: plus and label
 * muted.
 *
 * Props
 *   items     [{ name, label, meta?, hit?, badge?, gear }]: name is the key;
 *             gear, what the thumb draws ({ category, maker, art })
 *   selected  names checked
 *   locked    true at the cap: unchecked rows can't be checked
 *   lockedHint what a screen reader adds on a locked row (§1 Selection limit)
 *   onToggle  (name) => void
 *   onLockedPress  (name | null) => void: a locked row, or the locked add
 *             row, stays pressable with no pressed look and calls this (3a
 *             counts a tap past the cap)
 *   add       optional { label, onPress }
 */
const LIMIT_HINT = 'Limit reached — deselect one to choose another.';
const ADD_LINE = 'Its type icon stands in until you add a photo';

export default function GearPickList({ items, selected, locked = false, lockedHint = LIMIT_HINT, onToggle, onLockedPress, add }) {
  return (
    <View>
      <View style={styles.list}>
        {items.map((item) => {
          const on = selected.includes(item.name);
          const off = locked && !on;
          return (
            <Pressable
              key={item.name}
              onPress={() => (off ? onLockedPress?.(item.name) : onToggle(item.name))}
              disabled={off && !onLockedPress}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: on, disabled: off }}
              accessibilityLabel={[item.label, item.badge, item.meta].filter(Boolean).join(', ')}
              accessibilityHint={off ? lockedHint : undefined}
              style={({ pressed }) => [styles.row, pressed && !off && styles.pressed]}>
              <View style={styles.thumb}>
                <DotGround half />
                <GearPicture gear={item.gear} width={pick.thumb.w} height={pick.thumb.h} eyebrow={false} />
              </View>
              <View style={styles.text}>
                <View style={styles.nameRow}>
                  <MatchedName variant="title" label={item.label} hit={off ? null : item.hit} color={off ? 'muted' : 'primary'} style={styles.name} />
                  {item.badge ? <Badge label={item.badge} /> : null}
                </View>
                {item.meta ? (
                  <Text variant="bodySm" color="muted" truncate="meta">
                    {item.meta}
                  </Text>
                ) : null}
              </View>
              <View style={[styles.box, on && styles.boxOn, off && styles.boxOff]}>
                {on ? <Glyph name="check" token={icon.xs} color={color.text.onInverse} /> : null}
              </View>
            </Pressable>
          );
        })}
      </View>
      {add ? (
        <Pressable
          onPress={locked ? () => onLockedPress?.(null) : add.onPress}
          disabled={locked && !onLockedPress}
          accessibilityRole="button"
          accessibilityState={{ disabled: locked }}
          accessibilityLabel={`${add.label}. ${ADD_LINE}`}
          accessibilityHint={locked ? lockedHint : undefined}
          style={({ pressed }) => [styles.row, items.length > 0 && styles.addRow, pressed && !locked && styles.pressed]}>
          <View style={[styles.thumb, styles.addThumb]}>
            <Glyph name="plus" token={icon.sm} color={locked ? color.text.muted : color.text.primary} />
          </View>
          <View style={styles.text}>
            <Text variant="addEntryCaps" color={locked ? 'muted' : 'primary'} truncate="name">
              {add.label}
            </Text>
            <Text variant="bodySm" color="muted">
              {ADD_LINE}
            </Text>
          </View>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  list: {
    gap: pick.apart,
  },
  // Out through the screen's gutter, so the pressed fill spans the width.
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: pick.gap,
    paddingVertical: pick.padV,
    marginHorizontal: -layout.gutter,
    paddingHorizontal: layout.gutter,
  },
  addRow: {
    marginTop: pick.addTop,
  },
  pressed: {
    backgroundColor: state.pressed.row,
  },
  thumb: {
    width: pick.thumb.w,
    height: pick.thumb.h,
    overflow: 'hidden',
  },
  addThumb: {
    borderWidth: dashed.addTile.width,
    borderStyle: dashed.addTile.style,
    borderColor: dashed.addTile.color,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    flex: 1,
    minWidth: 0,
    gap: pick.textGap,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.gap.row,
  },
  name: {
    flexShrink: 1,
  },
  box: {
    width: size.checkbox,
    height: size.checkbox,
    borderWidth: shape.borderWidth.box,
    borderColor: color.border.strong,
    backgroundColor: color.surface.raised,
    alignItems: 'center',
    justifyContent: 'center',
  },
  boxOn: {
    backgroundColor: color.surface.inverse,
  },
  boxOff: {
    borderColor: color.border.muted,
  },
});
