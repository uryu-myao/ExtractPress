import { useCallback, useEffect, useRef, useState } from 'react';
import { Keyboard, StyleSheet, View, useWindowDimensions } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Reanimated, { Easing, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import RecordCoffeeScreen from '../screens/RecordCoffeeScreen';
import AddBagScreen from '../screens/AddBagScreen';
import { SwipeBackHoldContext, useSwipeBackHold } from './swipeBackHold';
import SavedScreen from '../screens/SavedScreen';
import AddGearScreen from '../screens/AddGearScreen';
import TastingNoteScreen from '../screens/TastingNoteScreen';
import { ACTIVE_OFFSET_X, BACK_DISTANCE, BACK_VELOCITY, EDGE, FAIL_OFFSET_Y } from '../constants/edgeSwipe';
import { color, motion } from '../theme/tokens';
import { GESTURE_LOG, logGesture } from './base/gestureLog';
import { RecordDraftProvider } from './RecordDraft';

const easing = Easing.bezier(...motion.expand.controlPoints);
/** A plain function, so the edge swipe's worklet can schedule it (it cannot capture Keyboard itself). */
const dismissKeyboard = () => Keyboard.dismiss();

/**
 * Swipe back starts only from a strip at the left screen edge — iOS's own
 * edge-swipe convention. Device logs (2026-10-08) showed a full-width
 * swipe-back pager taking touches meant for the taste axes; confined to the
 * strip, no touch on the card can move the sheet. Tuning: constants/edgeSwipe.js.
 */

/**
 * The Record sheet, presented over the tabs as a full-screen sheet that slides
 * up (motion.expand). The slide is Reanimated's (120Hz on ProMotion, where RN
 * Animated ran at 60) and starts on the sheet's first layout, so 5a's mount
 * doesn't eat its first frames (2026-12-02). Two steps: Log a cup (5a), then Tasting note (5b) via
 * "Add tasting note".
 *
 * The steps are two pages moved by one UI-thread value (Reanimated): the
 * button pushes step 2 in from the right and the back arrow pushes it out,
 * over motion.expand (2026-10-08; restored now that no native scroll view
 * owns the position). On step 2, a swipe from the LEFT EDGE follows the finger
 * and goes back past 25% or on a flick. Step 1 stays mounted, so its rating
 * and fields survive; it is never swiped to step 2.
 *
 * Leave guard (as PushedScreen's): the second page can hold its leave with
 * guardLeave(active, onBlocked). 3c and 3a do, with something entered (Uryu,
 * 2026-11-26; 3a, Planner 2026-11-27): a swipe past the threshold springs back and onBlocked runs
 * (its discard sheet). 3c's own ‹ asks before calling onBack.
 */
/** preset: the bag or gear to log this cup with (RecordDraftProvider), or null. */
export default function AddCoffeeOverlay({ visible, preset, onClose, onNavigate }) {
  const { width, height } = useWindowDimensions();
  const [mounted, setMounted] = useState(false);
  // The second page: 5b ('note'), 3c minimal ('bag') or 3a minimal ('gear'), all pushed from 5a.
  const [second, setSecond] = useState(null);
  // Each push of 3c / 3a starts a fresh screen. The page stays mounted under
  // 5a after Back (for the slide), so without a new key the next "Add gear"
  // reopened the last one: its picks still checked and its shelf count read
  // at its first open — a second Save added the same gear again, or was
  // refused at "6 / 8" on a shelf already near full (device, 2026-10-22).
  // 5b keeps its key: its note is the cup's draft.
  const [pushes, setPushes] = useState(0);
  // 5c: the id of the cup just saved; 5c shows over the steps until the sheet closes.
  const [savedId, setSavedId] = useState(null);
  // Whether it was the first cup ever logged: the save's own count, before its insert (RecordDraft).
  const [savedFirst, setSavedFirst] = useState(false);
  // Saved with the keyboard up (My words focused: the save buttons take the tap,
  // keyboardShouldPersistTaps "handled") — it came along onto 5c, which has no
  // field (on device, 2026-10-18). Put it away as 5c comes in.
  const onSaved = useCallback((id, { first = false } = {}) => {
    Keyboard.dismiss();
    setSavedFirst(first);
    setSavedId(id);
  }, []);
  const [onNote, setOnNote] = useState(false); // step 2 showing: edge swipe enabled
  // The sheet's slide: height (below the screen) → 0.
  const y = useSharedValue(height);
  // An opening that waits for the sheet's first layout.
  const openOnLayout = useRef(false);
  const mountedNow = useRef(false);
  mountedNow.current = mounted;
  const pos = useSharedValue(0); // 0 → Log a cup, 1 → Tasting note
  const w = useSharedValue(width);

  useEffect(() => {
    w.value = width;
  }, [w, width]);

  const slideIn = () => {
    y.value = withTiming(0, { duration: motion.expand.duration, easing });
  };

  useEffect(() => {
    if (!visible) return;
    setSecond(null);
    setOnNote(false);
    pos.value = 0;
    y.value = height;
    // Already on screen: no new layout to wait for.
    if (mountedNow.current) slideIn();
    else {
      openOnLayout.current = true;
      setMounted(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [height, visible]);

  const closed = () => {
    setMounted(false);
    setSecond(null);
    setSavedId(null);
    setSavedFirst(false);
    setOnNote(false);
    onClose();
  };
  const dismiss = () => {
    y.value = withTiming(height, { duration: motion.expand.duration, easing }, (finished) => {
      if (finished) scheduleOnRN(closed);
    });
  };
  const leaveTo = (target) => {
    dismiss();
    onNavigate?.(target);
  };

  const toStep = (to) => {
    'worklet';
    pos.value = withTiming(to, { duration: motion.expand.duration, easing });
  };
  const guarded = useSharedValue(false);
  const onBlocked = useRef(null);
  const guardLeave = useCallback(
    (active, blocked) => {
      guarded.value = active;
      onBlocked.current = blocked;
    },
    [guarded]
  );
  const notifyBlocked = () => onBlocked.current?.();
  const push = (page) => {
    setSecond(page);
    guarded.value = false;
    setPushes((n) => n + 1);
    setOnNote(true);
    toStep(1);
  };
  const openNote = () => push('note');
  const openBag = () => push('bag');
  const openGear = () => push('gear');
  // Going back to Log a cup takes the keyboard with it: 3c focuses Bean name
  // on open and stays mounted under 5a after Back (found on device,
  // 2026-10-12: the keyboard stayed up over 5a). The edge swipe does the same.
  const backToRecord = () => {
    Keyboard.dismiss();
    guarded.value = false;
    setOnNote(false);
    toStep(0);
  };
  const log = (st, extra) => logGesture('sheet.edge', st, extra);
  const [swipeHeld, swipeHold] = useSwipeBackHold();

  const edgeSwipe = Gesture.Pan()
    // Held while a sheet is open on the step (3c's date spinner, 2026-10-14).
    .enabled(onNote && !swipeHeld)
    .hitSlop({ left: 0, width: EDGE })
    .activeOffsetX(ACTIVE_OFFSET_X)
    .failOffsetY([-FAIL_OFFSET_Y, FAIL_OFFSET_Y])
    .onBegin((e) => {
      if (GESTURE_LOG) scheduleOnRN(log, 'BEGAN', `x=${e.absoluteX.toFixed(1)}`);
    })
    .onStart(() => {
      scheduleOnRN(dismissKeyboard);
      if (GESTURE_LOG) scheduleOnRN(log, 'ACTIVE');
    })
    .onUpdate((e) => {
      pos.value = 1 - Math.min(1, Math.max(0, e.translationX / w.value));
    })
    .onEnd((e) => {
      const wantsBack = e.translationX > w.value * BACK_DISTANCE || e.velocityX > BACK_VELOCITY;
      const back = wantsBack && !guarded.value;
      if (wantsBack && !back) scheduleOnRN(notifyBlocked);
      toStep(back ? 0 : 1);
      if (back) scheduleOnRN(setOnNote, false);
      if (GESTURE_LOG) scheduleOnRN(log, back ? 'END → back' : 'END → stay');
    })
    .onFinalize((e, success) => {
      if (GESTURE_LOG && !success) scheduleOnRN(log, 'FAILED');
    });

  const recordStyle = useAnimatedStyle(() => ({ transform: [{ translateX: -pos.value * w.value }] }));
  const noteStyle = useAnimatedStyle(() => ({ transform: [{ translateX: (1 - pos.value) * w.value }] }));
  const sheetStyle = useAnimatedStyle(() => ({ transform: [{ translateY: y.value }] }));

  if (!mounted) return null;

  return (
    // StyleSheet.absoluteFill, not absoluteFillObject: RN 0.86 removed the
    // latter, and spreading it silently drops the positioning (the sheet then
    // lays out at 0 height). react-native-web still ships it, so web hides this.
    <Reanimated.View
      style={[StyleSheet.absoluteFill, styles.overlay, sheetStyle]}
      onLayout={() => {
        if (openOnLayout.current) {
          openOnLayout.current = false;
          slideIn();
        }
      }}
      // Debug: log where each touch starts, to place the touches the axis misses.
      onStartShouldSetResponderCapture={
        GESTURE_LOG
          ? (e) => {
              logGesture('touch', 'START', `window (${e.nativeEvent.pageX.toFixed(1)}, ${e.nativeEvent.pageY.toFixed(1)})`);
              return false;
            }
          : undefined
      }>
      {/* The cup being recorded, shared by both steps; discarded when the sheet
          closes (it unmounts with it). Saving shows 5c over the steps. */}
      <RecordDraftProvider onSaved={onSaved} preset={preset}>
        <Reanimated.View style={[StyleSheet.absoluteFill, recordStyle]}>
          <RecordCoffeeScreen onClose={dismiss} onAddNote={openNote} onAddBag={openBag} onAddGear={openGear} />
        </Reanimated.View>
        {second ? (
          <GestureDetector gesture={edgeSwipe}>
            <Reanimated.View style={[StyleSheet.absoluteFill, styles.overlay, noteStyle]}>
              <SwipeBackHoldContext.Provider value={swipeHold}>
                {second === 'note' ? (
                  <TastingNoteScreen onBack={backToRecord} />
                ) : second === 'bag' ? (
                  <AddBagScreen key={pushes} onBack={backToRecord} guardLeave={guardLeave} />
                ) : (
                  <AddGearScreen key={pushes} onBack={backToRecord} guardLeave={guardLeave} />
                )}
              </SwipeBackHoldContext.Provider>
            </Reanimated.View>
          </GestureDetector>
        ) : null}
        {savedId != null ? (
          <View style={[StyleSheet.absoluteFill, styles.overlay]}>
            <SavedScreen
              id={savedId}
              first={savedFirst}
              onHome={() => leaveTo({ tab: 'home' })}
              onSeeRecord={() => leaveTo({ tab: 'records', cupId: savedId })}
            />
          </View>
        ) : null}
      </RecordDraftProvider>
    </Reanimated.View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    backgroundColor: color.surface.ground,
  },
});
