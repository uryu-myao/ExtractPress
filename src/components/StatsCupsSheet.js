import { StyleSheet, View } from 'react-native';
// RNGH 3: the old ScrollView, which takes turns with the sheet's swipe (as PickerSheet).
import { LegacyScrollView as ScrollView } from 'react-native-gesture-handler';
import { archiveLines } from '../constants/cups';
import { color, shape, spacing } from '../theme/tokens';
import ArchiveRow from './base/ArchiveRow';
import BottomSheet from './base/BottomSheet';
import IconButton from './base/IconButton';
import Text from './base/Text';

/**
 * Coffee stats' list of cups (stats.html's sheet; Uryu, 2026-12-16): a day
 * of the month calendar, a category, a star rating or a Most logged entry,
 * within the period showing. BottomSheet (wrapping, swipe to close), its
 * head an eyebrow over the heading (display.sm) and the ✕ at the end, a
 * divider under them; then the cups, newest first, in Records' row
 * (ArchiveRow: one cup list across the app), each opening its record (2c).
 *   eyebrow  a day: "3 cups"; else the period and the count
 *            ("October 2026 · 5 cups", "All time · 12 cups")
 *   when     a day: the time; else the date ("Oct 5"; with the year on All
 *            time)
 * The prototype's rows (a 44 tile, name, how, the star and time) are this
 * app's ArchiveRow, not a new row.
 *
 * Props: visible, onClose, eyebrow, heading, cups (listCups rows), when
 * (cup) => string, onOpen (id)
 */
export default function StatsCupsSheet({ visible, onClose, eyebrow, heading, cups, when, onOpen }) {
  return (
    <BottomSheet visible={visible} onClose={onClose} swipeToClose>
      <View style={styles.head}>
        <View style={styles.titles}>
          <Text variant="labelEyebrow" color="muted">
            {eyebrow}
          </Text>
          <Text variant="displaySm" numberOfLines={2} accessibilityRole="header">
            {heading}
          </Text>
        </View>
        <IconButton icon="close" accessibilityLabel="Close" onPress={onClose} />
      </View>
      <ScrollView style={styles.list} bounces={false}>
        {cups.map((cup) => (
          <ArchiveRow key={cup.id} cup={cup} lines={archiveLines(cup, 'none')} when={when(cup)} onPress={() => onOpen(cup.id)} />
        ))}
      </ScrollView>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  head: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.gap.section,
    paddingBottom: spacing.gap.section,
    borderBottomWidth: shape.borderWidth.divider,
    borderBottomColor: color.divider.hairline,
  },
  titles: {
    flex: 1,
    gap: spacing.gap.tight,
  },
  list: {
    flexShrink: 1,
  },
});
