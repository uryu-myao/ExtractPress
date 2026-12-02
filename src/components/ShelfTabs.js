import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Reanimated, {
  Easing,
  Extrapolation,
  interpolate,
  useAnimatedRef,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useDerivedValue,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { color, motion, shape, size, space, spacing } from '../theme/tokens';
import Text from './base/Text';
import usePressScale from './base/usePressScale';

/**
 * The My beans / My gear tabs (Round 14; beans first since 2026-11-17): the
 * heading of Home's shelf (17a / 17b) and of Beans & gear (17c / 17d). No box, no folder tabs: two
 * labels, each with its count, set as a section heading.
 *
 * A tab: label.caps label, then its count in label.caps (Round 14 §0,
 * 2026-10-27: the mock's 13 / .06em and 12 / .04em fold to it), gap.tight
 * apart. Open: ink label, accent count, a box-wide (2) ink underline.
 * Closed: muted label and count, no underline. size.tapTarget tall, the text
 * at its foot, space.8 over the underline (LABEL_FOOT; Uryu, 2026-11-25: a
 * little more air over the divider than 11-17's space.6; 11-17 brought it
 * down from space.12). One underline slides between the tabs (TabIndicator,
 * Uryu 2026-11-27: was one fading out as the other faded in), its position
 * and width following the pages' scroll (`progress`) under the finger; the
 * labels switch at the midpoint.
 *
 * The row sits on the first row's divider (shape.borderWidth.divider) below
 * it: it overlaps the content under it by the divider plus half of what the
 * underline is wider, so the underline lands centred on the divider and the
 * two read as one line (the mock's −1.75).
 *
 * Tabs space.20 apart (the mock's 22 is layout.gutter, the screen's edge, not
 * a gap; 20 is the nearest step). Having no surface, a tab presses by scale
 * (state.pressed.scale over motion.press), as a text button.
 *
 * Props
 *   active    'beans' | 'gear'
 *   progress  a Reanimated shared value, 0 (beans) … 1 (gear), from
 *             useShelfPager (or a withTiming of its own, as Home's)
 *   counts    { gear, beans }
 *   onSelect  (side) => void
 *   trailing  optional node at the row's right end, its text on the
 *             tabs' baseline (Home's "See all", 17c's slot count). The row
 *             aligns by baseline, not by a matching padding (Uryu,
 *             2026-11-25: the padding kept 11-17's old space.12 and sat 6
 *             higher; and "See all" centres its label on a 16 chevron, a
 *             line taller than the label, so even a matching padding left
 *             it ~1.5 high)
 */
export const TAB_OVERLAP = shape.borderWidth.divider + (shape.borderWidth.box - shape.borderWidth.divider) / 2;

/**
 * The shelf's two sides, in order: beans first, then gear (Uryu,
 * 2026-11-17: everywhere the two stand side by side; was gear first). The
 * first is the pager's left page (progress 0) and where it opens.
 */
export const SIDES = ['beans', 'gear'];
const [FIRST, SECOND] = SIDES;

/** From a tab label's foot to the tab's foot: the gap, then the underline. */
const LABEL_FOOT = space[8] + shape.borderWidth.box;

const TABS = [
  { side: 'beans', label: 'My beans' },
  { side: 'gear', label: 'My gear' },
];

export default function ShelfTabs({ active, progress, counts, onSelect, trailing }) {
  const [layouts, onTabLayout] = useTabLayouts(TABS.length);
  return (
    <View style={styles.row} accessibilityRole="tablist">
      <View style={styles.tabs}>
        {TABS.map((t, i) => (
          <Tab key={t.side} label={t.label} count={counts[t.side]} on={active === t.side} onLayout={onTabLayout(i)} onPress={() => onSelect(t.side)} />
        ))}
        <TabIndicator layouts={layouts} position={progress} />
      </View>
      {trailing}
    </View>
  );
}

/**
 * Each tab's place in its row ({ x, width }, from onLayout), for
 * TabIndicator. Returns [layouts, onTabLayout(i)]; layouts is null until
 * every tab has been laid out.
 */
export function useTabLayouts(count) {
  const [layouts, setLayouts] = useState(() => Array(count).fill(null));
  const onTabLayout = (i) => (e) => {
    const { x, width } = e.nativeEvent.layout;
    setLayouts((prev) => {
      if (prev[i] && prev[i].x === x && prev[i].width === width) return prev;
      const next = prev.length === count ? [...prev] : Array(count).fill(null);
      next[i] = { x, width };
      return next;
    });
  };
  return [layouts.every(Boolean) && layouts.length === count ? layouts : null, onTabLayout];
}

/** The indicator's own width: scaled to each tab's (a transform, not a width: no layout per frame). */
const BAR = 100;

/**
 * The open tab's underline as one bar that slides between the tabs (Uryu,
 * 2026-11-27: every tab row, instead of one underline fading into the
 * next): a box-wide (2) ink line at the row's foot, moved and stretched to
 * the tab at `position` (a Reanimated shared value, in tab indexes:
 * 0 … n − 1; between two, between their places; 120Hz on ProMotion, where
 * RN Animated's timing ran at 60, 2026-12-02). Drawn in the tabs' row, after them, absolute.
 * Nothing until every tab is laid out.
 */
export function TabIndicator({ layouts, position }) {
  const xs = layouts ? layouts.map((l) => l.x) : null;
  const scales = layouts ? layouts.map((l) => l.width / BAR) : null;
  const slide = useAnimatedStyle(() => {
    if (!xs) return {};
    if (xs.length === 1) return { transform: [{ translateX: xs[0] }, { scaleX: scales[0] }] };
    const input = xs.map((_, i) => i);
    return {
      transform: [
        { translateX: interpolate(position.value, input, xs, Extrapolation.CLAMP) },
        { scaleX: interpolate(position.value, input, scales, Extrapolation.CLAMP) },
      ],
    };
  });
  if (!layouts) return null;
  return <Reanimated.View pointerEvents="none" style={[styles.indicator, slide]} />;
}

/**
 * One tab, also search's (Design Round 15, 18d: "Home's tab component").
 * Its underline is the row's TabIndicator. count is optional (search's ALL
 * has none).
 */
export function Tab({ label, count, on, onPress, onLayout }) {
  const press = usePressScale();
  return (
    <Pressable
      onPress={onPress}
      onPressIn={press.in}
      onPressOut={press.out}
      accessibilityRole="tab"
      accessibilityLabel={count == null ? label : `${label}, ${count}`}
      accessibilityState={{ selected: on }}
      onLayout={onLayout}
      style={styles.tab}>
      <Reanimated.View style={[styles.text, press.style]}>
        <Text variant="labelCaps" color={on ? 'primary' : 'muted'}>
          {label}
        </Text>
        {count == null ? null : (
          <Text variant="labelCaps" color={on ? 'accent' : 'muted'}>
            {count}
          </Text>
        )}
      </Reanimated.View>
    </Pressable>
  );
}

/**
 * The two sides as pages in a horizontal Reanimated.ScrollView (Home's shelf,
 * Beans & gear), in SIDES' order. `span` is how far the pages scroll from
 * the first to the second. Returns the open side, the scroll's progress (0
 * beans … 1 gear) for
 * ShelfTabs, select(side) for a tab, and the props for the ScrollView.
 *
 * The open side follows the scroll past the midpoint, except while a tab's
 * own scroll runs: it passes through the old side's half, and following it
 * there flipped the tab and the slot count back and forth (Uryu, on device,
 * 2026-10-27). A drag, or the scroll's end, hands it back to the scroll.
 */
export function useShelfPager(span, openOn = FIRST) {
  const [side, setSide] = useState(openOn);
  const ref = useAnimatedRef();
  // The open side as the scroll handler last saw it, so it tells JS only on a change.
  const seen = useSharedValue(openOn);
  const tapped = useSharedValue(false);
  const scrollX = useSharedValue(openOn === SECOND ? span : 0);
  const onScroll = useAnimatedScrollHandler({
    onScroll: (e) => {
      scrollX.value = e.contentOffset.x;
      if (tapped.value) return;
      const next = e.contentOffset.x > span / 2 ? SECOND : FIRST;
      if (next === seen.value) return;
      seen.value = next;
      scheduleOnRN(setSide, next);
    },
    onBeginDrag: () => {
      tapped.value = false;
    },
    onMomentumEnd: () => {
      tapped.value = false;
    },
  });
  const select = (next) => {
    tapped.value = true;
    seen.value = next;
    setSide(next);
    ref.current?.scrollTo({ x: next === SECOND ? span : 0, animated: true });
  };
  const progress = useDerivedValue(() => (span > 0 ? Math.min(1, Math.max(0, scrollX.value / span)) : 0));
  return { side, progress, select, scrollProps: { ref, onScroll, scrollEventThrottle: 16 } };
}

const fadeEasing = Easing.bezier(...motion.expand.controlPoints);
const fadeTo = (toValue, done) => withTiming(toValue, { duration: FADE, easing: fadeEasing }, done);
const FADE = motion.expand.duration / 2;

/**
 * 17c's slot count at the tab row's right end: "7 / 8" (label.caps, accent)
 * then "In my kit" (meterLabel, muted), space.6 apart, on one baseline.
 * When the side changes it crossfades, out then in, over one motion.expand,
 * rather than swapping in a frame.
 */
export function SlotCount({ value, label }) {
  const [shown, setShown] = useState({ value, label });
  const opacity = useSharedValue(1);
  const fade = useAnimatedStyle(() => ({ opacity: opacity.value }));
  const swap = (next) => {
    setShown(next);
    opacity.value = fadeTo(1);
  };
  useEffect(() => {
    if (shown.value === value && shown.label === label) {
      // Back to what is shown before the fade finished: bring it back up.
      opacity.value = fadeTo(1);
      return;
    }
    if (shown.label === label) {
      // Same side, a new count (a bag added): no fade.
      setShown({ value, label });
      return;
    }
    const next = { value, label };
    opacity.value = fadeTo(0, (finished) => {
      'worklet';
      if (finished) scheduleOnRN(swap, next);
    });
  }, [value, label]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <Reanimated.View style={[styles.slot, fade]} accessible accessibilityLabel={`${value} ${label}`}>
      <Text variant="labelCaps" color="accent">
        {shown.value}
      </Text>
      <Text variant="meterLabel" color="muted">
        {shown.label}
      </Text>
    </Reanimated.View>
  );
}

const styles = StyleSheet.create({
  // Baseline: a tab's is its label's, the trailing's its first text's.
  row: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    gap: spacing.gap.section,
    marginBottom: -TAB_OVERLAP,
    zIndex: 1,
  },
  tabs: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: space[20],
  },
  tab: {
    minHeight: size.tapTarget,
    justifyContent: 'flex-end',
    paddingBottom: LABEL_FOOT,
  },
  indicator: {
    position: 'absolute',
    left: 0,
    bottom: 0,
    width: BAR,
    height: shape.borderWidth.box,
    backgroundColor: color.border.strong,
    transformOrigin: 'left',
  },
  text: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: spacing.gap.tight,
  },
  slot: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: space[6],
  },
});
