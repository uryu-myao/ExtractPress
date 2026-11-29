import * as Haptics from 'expo-haptics';
import { useRef } from 'react';
import { Animated, Easing, Platform, Pressable, StyleSheet, View } from 'react-native';
import Reanimated, { useAnimatedStyle } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { TABS } from '../constants/navigation';
import { color, component, layout, motion, shadow, shape, size, space, spacing, state } from '../theme/tokens';
import HardShadow from './base/HardShadow';
import Text from './base/Text';
import { shownOf } from './tabFade';
import { AddCoffeeIcon, HomeIcon, ProfileIcon, RecordsIcon } from './icons/TabBarIcons';

const ICONS = { home: HomeIcon, records: RecordsIcon, profile: ProfileIcon };
const { slot, glyph, icon: iconColor, bodyInset, slotGap, slotDrop, pieceGap } = component.tabBar;

/** The body hugs its three slots: the slots and the gaps between, its inset at each end, its frame. */
const BODY_WIDTH = 3 * slot.w + 2 * slotGap + 2 * bodyInset + 2 * shape.borderWidth.box;

/**
 * Bottom bar (design-system.md §9; Design Round 23, 25a / 25b, 2026-11-08):
 * two pieces, floating.
 *   body  the three tabs, Home · Records · Profile, on surface.raised. It
 *         hugs its slots (tabBar.slot, tabBar.slotGap apart, tabBar.bodyInset
 *         at each end; Uryu, 2026-11-17: the full width left too much room
 *         between the glyphs); each slot is its whole touch area. The glyph
 *         and name sit a little under centre (tabBar.slotDrop).
 *   +     the screen's primary action, to the body's right, tabBar.pieceGap
 *         (16) apart: a size.tabBar.height square in color.action.bg. No name
 *         ("Log a cup" to VoiceOver).
 * The two are centred as a pair.
 * Both are controls, so both take the 2px border.strong frame and
 * shadow.floating (handoff-round23 v2, Uryu on 25a). The 2026-10-05 objection
 * to elevation over a full list is met by the band: the shadows fall on plain
 * ground, never on rows. (v1, built 2026-11-08 and replaced the next day: a
 * quiet border.container body with no shadow.)
 * Both are size.tabBar.height (56) tall, square-cornered, the home-indicator
 * inset less space.8 above the bottom edge.
 *
 * No band behind them (Uryu, 2026-11-17): the page runs to the screen's edge
 * and shows around and between the pieces; each tab page ends with the
 * band's height of room (useFooterHeight, FooterBandContext) so its last row
 * scrolls clear. Was (Design Round 23): the pager ended space.12 above the
 * bar, the band plain ground.
 *
 * Each tab names itself under its glyph (2026-10-18): tabLabel, gap.tight
 * below the glyph, in the glyph's colour, so the active blue covers both.
 *
 * Pressed (§1): the tab icons are bare glyphs, so they scale to
 * state.pressed.scale over motion.press (the name with them). The + is a blue
 * fill, which has a darker tier, so it darkens to state.pressed.action and
 * doesn't scale (it scaled as an ink square, 2026-10-18 to 2026-11-08). Its
 * frame and shadow don't change. Both give a light impact haptic.
 *
 * Was (2026-10-05 to 2026-11-08): one full-width bar on the bottom edge with
 * a 2px top rule; five, then four equal slots with the ink + among them.
 */

/**
 * Under the bar: the home-indicator inset less space.8 (26 on notched
 * iPhones, 2026-10-15). TODO: an iPhone without a home indicator (SE) has no
 * inset, and the floating bar would sit on the edge; space.12 there is ours,
 * not drawn (Design to confirm).
 */
const bottomGap = (insets) => Math.max(insets.bottom - space[8], space[12]);

/**
 * The band's height, from space.12 above the bar to the screen's bottom edge
 * (94 on notched iPhones). The tab pager ends here; 13b's notice sits
 * space.12 above it.
 */
export function useFooterHeight() {
  const insets = useSafeAreaInsets();
  return space[12] + size.tabBar.height + bottomGap(insets);
}

export default function FooterNav({ activeTab, fade, progress, hidden, onTabPress, onAddPress }) {
  const insets = useSafeAreaInsets();
  // hidden: 0 → in place, 1 → its whole height below the screen edge.
  const bandHeight = useFooterHeight();
  const slide = hidden ? { transform: [{ translateY: hidden.interpolate({ inputRange: [0, 1], outputRange: [0, bandHeight] }) }] } : null;

  return (
    <Animated.View style={[styles.wrapper, { paddingBottom: bottomGap(insets) }, slide]} pointerEvents="box-none">
      <HardShadow shadow={shadow.floating} style={styles.body}>
        <View style={styles.bodyFace}>
          {TABS.map(({ key, label }) => {
            const Icon = ICONS[key];
            const page = TABS.findIndex((t) => t.key === key);
            return (
              <Tab key={key} label={label} selected={key === activeTab} onPress={() => onTabPress(key)}>
                {fade ? (
                  <PagerTab Icon={Icon} label={label} page={page} fade={fade} progress={progress} />
                ) : (
                  <TabContent Icon={Icon} label={label} isActive={key === activeTab} />
                )}
              </Tab>
            );
          })}
        </View>
      </HardShadow>
      <AddButton onPress={onAddPress} />
    </Animated.View>
  );
}

const pressEasing = Easing.bezier(...motion.press.controlPoints);

const lightImpact = () => {
  if (Platform.OS !== 'web') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
};

/** A tab's glyph, centred in its 20 box, and its name under it, in one colour. */
function TabContent({ Icon, label, isActive = false }) {
  return (
    <View style={styles.tab}>
      <View style={styles.glyph}>
        <Icon isActive={isActive} />
      </View>
      <Text variant="tabLabel" color={isActive ? iconColor.active : iconColor.inactive}>
        {label}
      </Text>
    </View>
  );
}

/**
 * The active state dissolves with the pages, from the same state (tabFade.js,
 * AppShell; was the pager's scroll position until 2026-11-28): the active
 * glyph and name are laid over the inactive ones at the opacity their page
 * is shown at, on the UI thread. Opacity here is a crossfade between two
 * states, not press feedback, so the §1 no-opacity rule for pressed does
 * not apply.
 */
function PagerTab({ Icon, label, page, fade, progress }) {
  const shown = useAnimatedStyle(() => ({ opacity: shownOf(page, fade, progress) }));
  return (
    <View>
      <TabContent Icon={Icon} label={label} />
      <Reanimated.View style={[StyleSheet.absoluteFill, shown]}>
        <TabContent Icon={Icon} label={label} isActive />
      </Reanimated.View>
    </View>
  );
}

/** A tab slot: the whole slot is the touch area; only the glyph and name scale. */
function Tab({ label, selected, onPress, children }) {
  const scale = useRef(new Animated.Value(1)).current;
  const scaleTo = (toValue) =>
    Animated.timing(scale, { toValue, duration: motion.press.duration, easing: pressEasing, useNativeDriver: true }).start();
  return (
    <Pressable
      onPress={() => {
        lightImpact();
        onPress();
      }}
      onPressIn={() => scaleTo(state.pressed.scale)}
      onPressOut={() => scaleTo(1)}
      accessibilityRole="tab"
      accessibilityLabel={label}
      accessibilityState={{ selected }}
      style={styles.slotTouch}>
      <Animated.View style={[styles.slotBox, { transform: [{ scale }] }]}>{children}</Animated.View>
    </Pressable>
  );
}

/** The +: blue, framed, with the floating hard shadow; it darkens when pressed. */
function AddButton({ onPress }) {
  return (
    <HardShadow shadow={shadow.floating} style={styles.add}>
      <Pressable
        onPress={() => {
          lightImpact();
          onPress();
        }}
        accessibilityRole="button"
        accessibilityLabel="Log a cup"
        style={({ pressed }) => [styles.addFace, pressed && styles.addPressed]}>
        <AddCoffeeIcon />
      </Pressable>
    </HardShadow>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: 'row',
    justifyContent: 'center',
    gap: pieceGap,
    paddingHorizontal: layout.gutter,
  },
  body: {
    width: BODY_WIDTH,
    height: size.tabBar.height,
  },
  bodyFace: {
    flex: 1,
    flexDirection: 'row',
    gap: slotGap,
    paddingHorizontal: bodyInset,
    borderWidth: shape.borderWidth.box,
    borderColor: color.border.strong,
    backgroundColor: color.surface.raised,
  },
  slotTouch: {
    flexBasis: 0,
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: slotDrop,
  },
  slotBox: {
    width: slot.w,
    height: slot.h,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tab: {
    alignItems: 'center',
    gap: spacing.gap.tight,
  },
  glyph: {
    height: glyph,
    justifyContent: 'center',
  },
  add: {
    width: size.tabBar.height,
    height: size.tabBar.height,
  },
  addFace: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: shape.borderWidth.box,
    borderColor: color.border.strong,
    backgroundColor: color.action.bg,
  },
  addPressed: {
    backgroundColor: state.pressed.action,
  },
});
