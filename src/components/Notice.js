import { useEffect, useState } from 'react';
import { AccessibilityInfo, StyleSheet, View } from 'react-native';
import Reanimated, { cancelAnimation, Easing, useAnimatedStyle, useSharedValue, withDelay, withSequence, withTiming } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { onNoticeRequest } from '../navigation';
import { color, layout, motion, size, space, spacing } from '../theme/tokens';
import Text from './base/Text';
import { useFooterHeight } from './FooterNav';

/**
 * 13a / 13b — the one-line notice after a delete ("Ethiopia Guji deleted."),
 * Design Round 5 (2026-10-13). AppShell mounts it over the tabs. Also after
 * 3f's Reopen ("Kenya Kirinyaga reopened.", 2026-10-14; the verb is ours),
 * 6b's Reset my taste DNA ("Taste DNA reset.", 2026-11-10, ours too), and
 * a saved bag or gear page ("Ethiopia Guji saved.", 2026-11-12, Uryu; ours).
 *
 *   look     surface.inverse + text.onInverse, square, no border, no shadow;
 *            min size.notice.minHeight (48), padding 16 a side; gap.section
 *            (12) above the bottom bar
 *   width    the screen gutter on both sides. The mock's 90% is the old
 *            floating bar's width; the built bar runs the full width with its
 *            icons inside layout.gutter, so the notice aligns with them
 *   copy     the name (noticeName, 1 line, truncates) + "deleted." (notice,
 *            never truncates). The name is the cup's 2a title (cupTitle)
 *   timing   motion.expand in (fade + rise 8), motion.notice.hold, the same
 *            out. Reduce Motion: fade only. Not pressable: touches pass
 *            through. No Undo (11b: it can't be undone)
 *   a11y     the sentence is announced
 * A new notice replaces the one showing.
 */
const easing = Easing.bezier(...motion.expand.controlPoints);
const RISE = space[8];

export default function Notice() {
  // space.12 above the bar's band (Design Round 23).
  const bottom = useFooterHeight() + space[12];
  const [notice, setNotice] = useState(null); // { name, key }
  const opacity = useSharedValue(0);
  const lift = useSharedValue(0);
  const shown = useAnimatedStyle(() => ({ opacity: opacity.value, transform: [{ translateY: lift.value }] }));

  useEffect(
    () =>
      onNoticeRequest(({ name, verb = 'deleted' }) => {
        setNotice({ name, verb, key: Date.now() });
        AccessibilityInfo.announceForAccessibility(`${name} ${verb}.`);
      }),
    []
  );

  useEffect(() => {
    if (!notice) return undefined;
    let alive = true;
    const done = () => alive && setNotice(null);
    AccessibilityInfo.isReduceMotionEnabled().then((reduce) => {
      if (!alive) return;
      const timing = { duration: motion.expand.duration, easing };
      lift.value = reduce ? 0 : RISE;
      lift.value = withTiming(0, timing);
      opacity.value = 0;
      opacity.value = withSequence(
        withTiming(1, timing),
        withDelay(
          motion.notice.hold,
          withTiming(0, timing, (finished) => {
            if (finished) scheduleOnRN(done);
          })
        )
      );
    });
    return () => {
      alive = false;
      cancelAnimation(opacity);
      cancelAnimation(lift);
    };
  }, [notice]);

  if (!notice) return null;
  return (
    <Reanimated.View
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[styles.notice, { bottom }, shown]}>
      <View style={styles.name}>
        <Text variant="noticeName" color="onInverse" truncate="meta">
          {notice.name}
        </Text>
      </View>
      <Text variant="notice" color="onInverse">
        {`${notice.verb}.`}
      </Text>
    </Reanimated.View>
  );
}

const styles = StyleSheet.create({
  notice: {
    position: 'absolute',
    left: layout.gutter,
    right: layout.gutter,
    minHeight: size.notice.minHeight,
    paddingHorizontal: space[16],
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[4],
    backgroundColor: color.surface.inverse,
  },
  name: {
    flexShrink: 1,
  },
});
