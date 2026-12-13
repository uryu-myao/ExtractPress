import { StyleSheet, View } from 'react-native';
import { component, size } from '../theme/tokens';
import GearThumb from './GearThumb';

const stack = component.gearStack;

/**
 * From my shelf's Method row thumbnail (Design Turn 43, 44a / 44b, decided
 * 2026-12-10): the cup's gear as pictures, in the Bag row's slot (FieldRow
 * `thumb`). Each piece's picture is the Method sheet's (GearThumb: your
 * photo, else the default image).
 *   1 piece     the field row's 46 square
 *   2–4 pieces  overlapping in a row: each in a gearStack.piece box (33 × 46,
 *               5 : 7, the row's full height), the next gearStack.step (20)
 *               further right, so the slot is 53 / 73 / 93 wide. The first is
 *               on top, the order falling left to right; pieces come in the
 *               sheet's order (brewer, grinder, kettle, scale: CUP_GEAR).
 * Each drawing is cropped to its object and fit whole in its box (GearThumb
 * `fill`): centred in the single square, standing on the bottom of the
 * overlapping boxes, so the pieces share a baseline as on 44b (Uryu,
 * 2026-12-12: each one larger, as the boards draw it). A photo is cropped
 * to the box (cover).
 * No outline in code: the drawings carry their own white one, which keeps
 * overlapping pieces apart (the boards' 1.5 white line stands in for it).
 *
 * Props: pieces (gear rows, in order; at most four)
 */
export default function GearStack({ pieces }) {
  if (pieces.length === 1) return <GearThumb gear={pieces[0]} size={size.field.height} fill="centre" />;
  const n = pieces.length;
  return (
    <View style={{ width: stack.piece.w + (n - 1) * stack.step, height: stack.piece.h }} accessible={false}>
      {pieces.map((g, i) => (
        <View key={g.id} style={[styles.piece, { left: i * stack.step, zIndex: n - i }]}>
          <GearThumb gear={g} width={stack.piece.w} height={stack.piece.h} fill="base" />
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  piece: {
    position: 'absolute',
    top: 0,
  },
});
