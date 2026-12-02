import { useContext, useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, View, useWindowDimensions } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Reanimated, { Easing, interpolate, interpolateColor, useAnimatedKeyboard, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { scheduleOnRN } from 'react-native-worklets';
import { ACTIVE_OFFSET_X, BACK_DISTANCE, BACK_VELOCITY, FAIL_OFFSET_Y } from '../../constants/edgeSwipe';
import { SwipeBackHoldContext } from '../swipeBackHold';
import { color, layout, motion, opticalMargin, shape, size, space, spacing } from '../../theme/tokens';

/**
 * Bottom sheet (design-system.md §9 Bottom sheet; catalogue #25), shared by
 * the date picker (3c Roasted on), the search sheet (5b flavours, later the
 * bag's Origin) and stage 3's pickers.
 *
 * 2b's sheet: pinned bottom, surface.raised, 2px border.container top edge (Design Round 22), padding
 * 22 22 34 (layout.gutter / layout.screen.bottom), gap.section inside, a
 * size.sheet.handle bar (border.soft) centred at the top with the -6 optical
 * margin. Behind it the page drops to opacity 0.45 under color.scrim: drawn
 * here as ground at 0.55 (page × 0.45 + ground × 0.55 is the same pixel) and
 * the scrim over it, the two composited into one colour (DIM) so the fade is
 * one layer's colour, not a group's opacity (no offscreen pass per frame).
 *
 * Slides up over motion.expand by its own height (2026-12-02; it ran the
 * window's height before), on Reanimated: its display link asks for 120Hz,
 * where RN Animated's native driver ran at 60 on a ProMotion iPhone. The
 * slide starts on the sheet's first layout, so its first frame is on screen.
 *
 * full: the search sheet (decided 2026-10-10). A pinned half-height sheet
 * leaves 0 rows above the keyboard on an SE, so it runs from just under the
 * status bar to the keyboard's top, following the keyboard frame by frame
 * (Reanimated useAnimatedKeyboard). When the keyboard goes, only the bottom
 * edge moves with it: the top stays put, so nothing jumps. The bottom padding
 * eases from 34 (home indicator) to gap.section while the keyboard is up.
 * The sheet itself runs on to the screen's bottom, the keyboard's height
 * added to its padding, so the translucent keyboard shows the sheet behind
 * it, not the dimmed page (2026-10-18, on device).
 *
 * Otherwise the sheet wraps its content, up to the same top line (content that
 * is taller scrolls inside it). With `keyboard` (3a's "Add your own" name
 * sheet, 2026-11-17: one field, too little for a full sheet) the wrapping
 * sheet rises with the keyboard the same way, its padding growing by the
 * keyboard's height, so the field and its button stay above it.
 *
 * The handle is drawn as in 2b. Tapping the dimmed page closes the sheet.
 * With swipeToClose (15b's info sheet, Design Round 8; every sheet in the app
 * since 2026-10-22, as each draws the handle), a swipe down closes it
 * too: the sheet follows the finger and closes past 25% of its height or on a
 * 300pt/s flick, else settles back — the edge swipe's tuning on the other
 * axis (constants/edgeSwipe.js). A scroll view inside should be gesture
 * handler's, so the two take turns; where it scrolls, it keeps the touch.
 *
 * Props
 *   visible   controlled; the sheet animates out before it unmounts
 *   onClose   scrim tap
 *   full      the full-height, keyboard-following form
 *   keyboard  a wrapping sheet that rises with the keyboard (ignored when full)
 *   maxHeight optional share of the window height the wrapping sheet stops
 *             at (15b: size.sheet.info.maxHeight); never above the top line
 *   swipeToClose  a swipe down calls onClose
 *   children
 */
const expandEasing = Easing.bezier(...motion.expand.controlPoints);
const PAGE_DIM = 1 - 0.45; // §9: the page behind drops to opacity 0.45

// '#RRGGBB' or 'rgba(r, g, b, a)' → [r, g, b, a]
function channels(c) {
  if (c.startsWith('#')) return [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)).concat(1);
  const [r, g, b, a = 1] = c.match(/[\d.]+/g).map(Number);
  return [r, g, b, a];
}
// color.scrim over ground at PAGE_DIM, as one colour ("over" compositing).
const DIM = (() => {
  const [br, bg, bb] = channels(color.surface.ground);
  const [tr, tg, tb, ta] = channels(color.scrim);
  const under = PAGE_DIM * (1 - ta);
  const a = ta + under;
  const mix = (t, b) => Math.round((t * ta + b * under) / a);
  return { rgb: `${mix(tr, br)}, ${mix(tg, bg)}, ${mix(tb, bb)}`, a };
})();
const DIM_FROM = `rgba(${DIM.rgb}, 0)`;
const DIM_TO = `rgba(${DIM.rgb}, ${DIM.a})`;

export default function BottomSheet({ visible, onClose, full = false, keyboard: withKeyboard = false, maxHeight, swipeToClose = false, children }) {
  const { height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const [mounted, setMounted] = useState(visible);
  // While shown, the screen under it doesn't swipe back (swipeBackHold.js).
  const swipeHold = useContext(SwipeBackHoldContext);
  useEffect(() => {
    if (!mounted || !swipeHold) return undefined;
    swipeHold.hold();
    return swipeHold.release;
  }, [mounted, swipeHold]);
  // 0 closed, 1 open: the slide and the dim.
  const progress = useSharedValue(0);
  // The swipe's offset, on top of the slide. Back to 0 each time it opens.
  const drag = useSharedValue(0);
  // 0 until the sheet's first layout after mounting.
  const sheetHeight = useSharedValue(0);
  // An opening that waits for that layout.
  const openOnLayout = useRef(false);

  const unmount = () => {
    sheetHeight.value = 0;
    setMounted(false);
  };
  const open = () => {
    progress.value = withTiming(1, { duration: motion.expand.duration, easing: expandEasing });
  };
  useEffect(() => {
    if (visible) {
      drag.value = 0;
      // Already laid out (reopened while closing): on from where it is.
      if (sheetHeight.value > 0) open();
      else {
        openOnLayout.current = true;
        setMounted(true);
      }
    } else {
      openOnLayout.current = false;
      progress.value = withTiming(0, { duration: motion.expand.duration, easing: expandEasing }, (finished) => {
        if (finished) scheduleOnRN(unmount);
      });
    }
  }, [visible]);

  const topLine = height - insets.top - space[12];
  const wrapMax = maxHeight == null ? topLine : Math.min(topLine, height * maxHeight);
  const keyboard = useAnimatedKeyboard();
  const followKeyboard = useAnimatedStyle(() => {
    if (!full && !withKeyboard) return {};
    const paddingBottom =
      keyboard.height.value + interpolate(keyboard.height.value, [0, layout.screen.bottom], [layout.screen.bottom, spacing.gap.section], 'clamp');
    // A rising wrapping sheet's padding behind the keyboard is not room on
    // screen: its cap grows by the keyboard's height, so the content is never
    // squeezed out at the top.
    return full ? { bottom: 0, paddingBottom } : { paddingBottom, maxHeight: wrapMax + keyboard.height.value };
  });

  const dragStyle = useAnimatedStyle(() => ({ transform: [{ translateY: drag.value }] }));
  const swipe = Gesture.Pan()
    .enabled(swipeToClose)
    .activeOffsetY(ACTIVE_OFFSET_X)
    .failOffsetX([-FAIL_OFFSET_Y, FAIL_OFFSET_Y])
    .onUpdate((e) => {
      drag.value = Math.max(0, e.translationY);
    })
    .onEnd((e) => {
      // The visible sheet: a full sheet's height includes the part behind the keyboard.
      const shown = sheetHeight.value - (full || withKeyboard ? keyboard.height.value : 0);
      if (e.translationY > shown * BACK_DISTANCE || e.velocityY > BACK_VELOCITY) {
        // The slide takes it out from where the finger left it.
        scheduleOnRN(onClose);
      } else {
        drag.value = withTiming(0, { duration: motion.expand.duration, easing: expandEasing });
      }
    });

  // Its own height (live, as a keyboard sheet grows), or the window's before
  // the first layout, which keeps it out of sight until then.
  const slide = useAnimatedStyle(() => ({
    transform: [{ translateY: (1 - progress.value) * (sheetHeight.value > 0 ? sheetHeight.value : height) }],
  }));
  const dim = useAnimatedStyle(() => ({ backgroundColor: interpolateColor(progress.value, [0, 1], [DIM_FROM, DIM_TO]) }));

  if (!mounted) return null;

  return (
    <View style={StyleSheet.absoluteFill}>
      <Reanimated.View style={[StyleSheet.absoluteFill, dim]} pointerEvents="none" />
      <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessibilityRole="button" accessibilityLabel="Dismiss" />
      <Reanimated.View style={[styles.slide, full && { top: insets.top + space[12] }, slide]} pointerEvents="box-none">
        <GestureDetector gesture={swipe}>
          <Reanimated.View
            style={[styles.sheet, full ? styles.sheetFull : { maxHeight: wrapMax }, followKeyboard, swipeToClose && dragStyle]}
            onLayout={(e) => {
              sheetHeight.value = e.nativeEvent.layout.height;
              if (openOnLayout.current) {
                openOnLayout.current = false;
                open();
              }
            }}
            accessibilityViewIsModal>
            <View style={styles.handle} />
            {children}
          </Reanimated.View>
        </GestureDetector>
      </Reanimated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  slide: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
  },
  sheet: {
    backgroundColor: color.surface.raised,
    borderTopWidth: shape.borderWidth.box,
    borderTopColor: color.border.container,
    paddingTop: layout.gutter,
    paddingHorizontal: layout.gutter,
    paddingBottom: layout.screen.bottom,
    gap: spacing.gap.section,
  },
  sheetFull: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
  },
  handle: {
    width: size.sheet.handle.w,
    height: size.sheet.handle.h,
    backgroundColor: color.border.soft,
    alignSelf: 'center',
    marginTop: opticalMargin.handle,
  },
});
