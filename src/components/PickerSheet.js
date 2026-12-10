import { StyleSheet, View } from 'react-native';
// RNGH 3: the old ScrollView, which takes turns with the sheet's swipe (a
// legacy Gesture.Pan) as before. Moves to the new one with the gestures.
import { LegacyScrollView as ScrollView } from 'react-native-gesture-handler';
import { spacing } from '../theme/tokens';
import BottomSheet from './base/BottomSheet';
import Button from './base/Button';
import Text from './base/Text';
import { gearUseLine } from './GearTile';
import GearThumb from './GearThumb';
import RadioList, { THUMB } from './RadioList';

/**
 * Picker sheet (stage 3, decided 2026-10-11): choose this cup's bag or gear
 * from the shelf. A separate component from SearchSheet: 5 bags and 8 gear
 * need no search, and the rows carry more (thumbnail, roaster, day N).
 * No mock draws it; built from BottomSheet + RadioList.
 *
 * Header: the field's label as the sheet's title (display.sm; decided
 * 2026-10-11 — as an eyebrow it stacked over Method's "Brewer" / "Grinder"
 * eyebrows, two eyebrows in a row) and "Done" on the right.
 * Each section is one RadioList with an optional eyebrow (Method: Brewer /
 * Grinder). A pick applies at once; with `closeOnPick` (one
 * section) it also closes. The list scrolls when taller than the sheet.
 * Height (Design Turn 42, 43a, 2026-12-09): the sheet opens as tall as all
 * of its content, with no half-height stop; past the largest sheet (its top
 * just under the status bar, BottomSheet's top line) it stops there and the
 * list scrolls inside, the title and Done pinned above it. That is
 * BottomSheet's wrapping form as built.
 *
 * Method (43a / 43b): the Bag sheet's row (RadioList) with a gear thumbnail
 * (gearItem: GearThumb, its use under the name, the Default tag), Add gear
 * the last row inside the last kind's box (methodSections), as "Add a bag".
 *
 * Closing: "Done", a tap on the dimmed page, or a swipe down (BottomSheet
 * swipeToClose, 2026-10-22, as 2b / 5b's search / 15b). The list is gesture
 * handler's ScrollView, so the list's scroll and the swipe take turns.
 *
 * Props
 *   visible, onClose
 *   label        "Bag" / "Method"
 *   sections     [{ label?, items, selected, onPick, add? }] — see RadioList
 *   closeOnPick
 */
/** A Method row (43b): a shelf gear row (listGear) as a RadioList item. */
export const gearItem = (g) => ({
  key: g.id,
  label: g.name,
  badge: g.is_default ? 'Default' : undefined,
  meta: gearUseLine(g),
  thumb: <GearThumb gear={g} size={THUMB} />,
});

/**
 * Method's sections (43a): one per kind, `add` the last row inside the last
 * kind's box (the separate Add gear box went, 2026-12-09); with no gear at
 * all, a box holding only that row.
 */
export function methodSections({ kinds, add }) {
  if (kinds.length === 0) return [{ items: [], selected: null, onPick: () => {}, add }];
  return kinds.map((kind, i) => (i === kinds.length - 1 ? { ...kind, add } : kind));
}

export default function PickerSheet({ visible, onClose, label, sections, closeOnPick = false }) {
  return (
    <BottomSheet visible={visible} onClose={onClose} swipeToClose>
      <View style={styles.header}>
        <Text variant="displaySm" color="primary">
          {label}
        </Text>
        <Button variant="text" label="Done" onPress={onClose} />
      </View>
      <ScrollView style={styles.list} contentContainerStyle={styles.sections} bounces={false}>
        {sections.map((section, i) => (
          <View key={section.label ?? i} style={styles.section}>
            {section.label ? (
              <Text variant="labelEyebrow" color="muted">
                {section.label}
              </Text>
            ) : null}
            <RadioList
              items={section.items}
              selected={section.selected}
              add={section.add}
              onPick={(key) => {
                section.onPick(key);
                if (closeOnPick) onClose();
              }}
            />
          </View>
        ))}
      </ScrollView>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  list: {
    flexShrink: 1,
  },
  sections: {
    gap: spacing.gap.section,
  },
  section: {
    gap: spacing.gap.row,
  },
});
