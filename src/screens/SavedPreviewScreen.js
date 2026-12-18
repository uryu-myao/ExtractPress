import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Text from '../components/base/Text';
import { changeOf, computeDna } from '../data/tasteDna';
import { color, layout, shape, space } from '../theme/tokens';
import SavedScreen from './SavedScreen';

/**
 * DEVELOPMENT ONLY (Profile's "Dev: preview first-cup Saved", shown in
 * __DEV__ or a Release built with EXPO_PUBLIC_SETUP_DEV=1; never for the
 * store): 5c as it shows right after a save, for made-up cups, so the
 * first cup's two states and its play can be seen again and again on a
 * phone that already has cups. Nothing is read from or written to the
 * database: each case's cups go through the real Taste DNA arithmetic
 * (computeDna, changeOf) in memory. Tapping a case, or Replay, mounts the
 * page afresh, as a save would; its two buttons come back here.
 */
const HOUR = 60 * 60 * 1000;
const cup = (rating, axes = {}, flavours = []) => ({ rating, axes, flavours });

/** label, whether it is the first cup, the cups before it, this cup, and its name. */
const CASES = [
  { key: 'rating', label: '1st · stars only', first: true, before: [], cup: cup(4) },
  { key: 'sweet', label: '1st · 4★ sweetness 3', first: true, before: [], cup: cup(4, { sweetness: 3 }) },
  { key: 'one', label: '1st · bitterness 4', first: true, before: [], cup: cup(3, { bitterness: 4 }) },
  { key: 'three', label: '1st · three axes', first: true, before: [], cup: cup(5, { acidity: 2, body: 3.5, aftertaste: 4.5 }) },
  { key: 'five', label: '1st · all five', first: true, before: [], cup: cup(4, { acidity: 1.5, bitterness: 2, body: 3, sweetness: 4, aftertaste: 5 }) },
  { key: 'words', label: '1st · flavour tags', first: true, before: [], cup: cup(4, {}, ['Chocolate', 'Caramel']), note: 'Smooth and round.' },
  { key: 'long', label: '1st · long name', first: true, before: [], cup: cup(5, { sweetness: 3.5, body: 4 }), bean: 'Finca La Esperanza Gesha Natural Anaerobic Lot 7' },
  { key: 'later', label: '3rd · first reading', first: false, before: [cup(4), cup(3)], cup: cup(4, { sweetness: 3 }) },
  { key: 'daily', label: '4th · everyday', first: false, before: [cup(4, { sweetness: 3 }), cup(3, { body: 2 }), cup(4)], cup: cup(5, { sweetness: 4, acidity: 3 }) },
];

function previewOf(c) {
  const now = Date.now();
  const earlier = c.before.map((b, i) => ({ ...b, logged_at: now - (c.before.length - i) * 24 * HOUR }));
  const self = { ...c.cup, logged_at: now };
  const change = changeOf(earlier, self, null);
  const dna = computeDna([...earlier, self], now, null);
  return {
    first: c.first,
    n: earlier.length + 1,
    dna,
    cup: {
      id: -1,
      mode: 'made_it',
      rating: self.rating,
      logged_at: now,
      bean_name: c.bean ?? null,
      bean_roaster: null,
      bean_process: null,
      brew_method: null,
      grinder: null,
      note: c.note ?? null,
      flavours: JSON.stringify(self.flavours),
      dna_change: JSON.stringify(change),
    },
  };
}

export default function SavedPreviewScreen({ onBack }) {
  const insets = useSafeAreaInsets();
  const [which, setWhich] = useState(CASES[0].key);
  const [run, setRun] = useState(0);
  const [showing, setShowing] = useState(false);
  const preview = useMemo(() => previewOf(CASES.find((c) => c.key === which)), [which, run]); // eslint-disable-line react-hooks/exhaustive-deps

  if (showing) {
    return (
      <View style={styles.fill}>
        <SavedScreen key={run} preview={preview} onHome={() => setShowing(false)} onSeeRecord={() => setShowing(false)} />
        <Pressable style={[styles.replay, { top: insets.top }]} onPress={() => setRun((n) => n + 1)} accessibilityRole="button">
          <Text variant="labelEyebrow" color="onInverse">
            Replay
          </Text>
        </Pressable>
      </View>
    );
  }
  return (
    <ScrollView style={styles.fill} contentContainerStyle={[styles.list, { paddingTop: insets.top + space[12] }]}>
      <Pressable onPress={onBack} accessibilityRole="button">
        <Text variant="textLink" color="primary">
          ‹ Back
        </Text>
      </Pressable>
      <Text variant="displaySm" color="primary">
        Dev: Saved preview
      </Text>
      <Text variant="body" color="muted">
        Made-up cups, nothing saved. Tap a case to show it as just saved; Replay plays it again.
      </Text>
      {CASES.map((c) => (
        <Pressable
          key={c.key}
          style={styles.case}
          onPress={() => {
            setWhich(c.key);
            setRun((n) => n + 1);
            setShowing(true);
          }}
          accessibilityRole="button">
          <Text variant="label" color="primary">
            {c.label}
          </Text>
        </Pressable>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  fill: {
    flex: 1,
    backgroundColor: color.surface.ground,
  },
  list: {
    paddingHorizontal: layout.gutter,
    paddingBottom: space[28],
    gap: space[12],
  },
  case: {
    paddingVertical: space[12],
    paddingHorizontal: space[12],
    borderWidth: shape.borderWidth.box,
    borderColor: color.border.strong,
    backgroundColor: color.surface.raised,
  },
  replay: {
    position: 'absolute',
    right: layout.gutter,
    paddingVertical: space[6],
    paddingHorizontal: space[12],
    backgroundColor: color.surface.inverse,
  },
});
