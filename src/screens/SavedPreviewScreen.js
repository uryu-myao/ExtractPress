import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Text from '../components/base/Text';
import { changeOf, computeDna } from '../data/tasteDna';
import { color, layout, shape, space } from '../theme/tokens';
import SavedScreen from './SavedScreen';

/**
 * DEVELOPMENT ONLY (Profile's "Dev: preview Saved", shown in __DEV__ or a
 * Release built with EXPO_PUBLIC_SETUP_DEV=1; never for the store): 5c as
 * it shows right after a save, for made-up cups, so the first cup's two
 * states, the everyday page's eight (saved-daily 01–08) and their play can
 * be seen again and again on a phone that already has cups. Nothing is
 * read from or written to the database: each case's cups go through the
 * real Taste DNA arithmetic (computeDna, changeOf) in memory, so the
 * changes shown are whatever that gives. Tapping a case, or Replay, mounts
 * the page afresh, as a save would; its two buttons come back here.
 */
const HOUR = 60 * 60 * 1000;
const cup = (rating, axes = {}, flavours = []) => ({ rating, axes, flavours });

/** Fifteen earlier cups with every axis noted: a profile with Early signs, sweetness at Medium. */
const ALL = { acidity: 3.5, bitterness: 4, body: 3.5, sweetness: 3, aftertaste: 3 };
const PROFILE = Array.from({ length: 15 }, (_, i) => cup([4, 5, 3][i % 3], ALL));
/** The same without body: for a new axis. */
const NO_BODY = PROFILE.map((c) => cup(c.rating, { ...ALL, body: undefined }));
/** Two cups with stars only: no reading yet. */
const STARS = [cup(4), cup(3)];
const KYOTO = { bean: 'Kyoto Ogawa', brew: 'Hario V60 02' };

/** label, whether it is the first cup, the cups before it, this cup, and what names it. */
const CASES = [
  { key: 'rating', label: '1st · stars only', first: true, before: [], cup: cup(4) },
  { key: 'sweet', label: '1st · 4★ sweetness 3', first: true, before: [], cup: cup(4, { sweetness: 3 }) },
  { key: 'one', label: '1st · bitterness 4', first: true, before: [], cup: cup(3, { bitterness: 4 }) },
  { key: 'three', label: '1st · three axes', first: true, before: [], cup: cup(5, { acidity: 2, body: 3.5, aftertaste: 4.5 }) },
  { key: 'five', label: '1st · all five', first: true, before: [], cup: cup(4, { acidity: 1.5, bitterness: 2, body: 3, sweetness: 4, aftertaste: 5 }) },
  { key: 'words', label: '1st · flavour tags', first: true, before: [], cup: cup(4, {}, ['Chocolate', 'Caramel']), note: 'Smooth and round.' },
  { key: 'long', label: '1st · long name', first: true, before: [], cup: cup(5, { sweetness: 3.5, body: 4 }), bean: 'Finca La Esperanza Gesha Natural Anaerobic Lot 7' },
  { key: 'd1', label: '01 · stars only', before: PROFILE, cup: cup(4), ...KYOTO },
  { key: 'd2', label: '02 · steady, with a note', before: PROFILE, cup: cup(4, { sweetness: 3 }), note: 'Peach on the finish.', ...KYOTO },
  { key: 'd3', label: '03 · one shift', before: PROFILE, cup: cup(4, { sweetness: 5 }), ...KYOTO },
  { key: 'd4', label: '04 · no reading yet', before: STARS, cup: cup(4), ...KYOTO },
  { key: 'd5', label: '05 · first reading', before: STARS, cup: cup(4, { sweetness: 3 }), ...KYOTO },
  { key: 'd6', label: '06 · new axis', before: NO_BODY, cup: cup(4, { body: 4.5 }), ...KYOTO },
  { key: 'd7', label: '07 · several changes', before: PROFILE, cup: cup(4, { acidity: 2, bitterness: 3, sweetness: 5 }), ...KYOTO },
  { key: 'd8', label: '08 · flavour words only', before: PROFILE.slice(0, 3), cup: cup(4, {}, ['Peach']), ...KYOTO },
  { key: 'd9', label: 'No bag or gear, long note', before: PROFILE, cup: cup(3, { body: 2 }), note: 'Too long on the hot plate and it went flat by the end, but the first sips were sweet and round like caramel.' },
  { key: 'd10', label: 'Barista', before: PROFILE, cup: cup(5, { body: 4 }, ['Chocolate']), mode: 'barista', drink: 'Flat white', place: 'Glitch Coffee' },
  { key: 'd11', label: 'Packaged', before: PROFILE, cup: cup(2), mode: 'packaged', product: 'Boss Black Can' },
  {
    key: 'd12',
    label: 'Long name, many tags',
    before: PROFILE,
    cup: cup(5, { acidity: 1.5, bitterness: 2, body: 5, sweetness: 4.5, aftertaste: 5 }, ['Jasmine', 'Bergamot', 'Honey']),
    bean: 'Finca La Esperanza Gesha Natural Anaerobic Lot 7',
    brew: 'Hario V60 02',
    note: 'Floral and long, the honey stays to the end.',
  },
];

function previewOf(c) {
  const now = Date.now();
  const earlier = (c.before ?? []).map((b, i) => ({ ...b, logged_at: now - (c.before.length - i) * 24 * HOUR }));
  const self = { ...c.cup, logged_at: now };
  const change = changeOf(earlier, self, null);
  const dna = computeDna([...earlier, self], now, null);
  return {
    first: Boolean(c.first),
    n: earlier.length + 1,
    dna,
    cup: {
      id: -1,
      mode: c.mode ?? 'made_it',
      rating: self.rating,
      logged_at: now,
      bean_name: c.bean ?? null,
      bean_roaster: null,
      bean_process: null,
      brew_method: c.brew ?? null,
      drink_type: c.drink ?? null,
      place_name: c.place ?? null,
      product_name: c.product ?? null,
      bought_at_name: null,
      axes: self.axes,
      grinder: null,
      note: c.note ?? null,
      flavours: self.flavours,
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
        Dev: preview Saved
      </Text>
      <Text variant="body" color="muted">
        Made-up cups, nothing saved. Tap a case to show it as just saved; Replay plays it again.
      </Text>
      {CASES.map((c, i) => (
        <View key={c.key} style={styles.item}>
          {i === 0 || (CASES[i - 1].first && !c.first) ? (
            <Text variant="labelEyebrow" color="muted">
              {c.first ? 'First cup' : 'Every other cup (saved-daily)'}
            </Text>
          ) : null}
        <Pressable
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
        </View>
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
  item: {
    gap: space[8],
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
