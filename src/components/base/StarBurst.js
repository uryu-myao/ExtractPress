import { useEffect, useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import Reanimated, { Easing, useAnimatedStyle, useSharedValue, withDelay, withTiming } from 'react-native-reanimated';
import { color, component } from '../../theme/tokens';

const burst = component.starRating.burst;
const easeOut = Easing.out(Easing.cubic);

/**
 * Dots thrown out from a star (5a's rating, going up to 3, 4 or 5; Uryu,
 * 2026-11-29): `burst[level]` sets how many, how big and how far; 3 the
 * least, 5 the most. They leave the star's centre spread round it, ease
 * out, shrink and fade, each a little different at random (burst.jitter:
 * its angle, distance, size and start), so the burst reads natural. Each
 * dot its own shared value on the UI thread. Mounted again for each burst (the caller keys it), and nothing at
 * all under Reduce Motion (the caller doesn't render it).
 *
 * Props: level (3 | 4 | 5), x, y (the star's centre in the parent)
 */
const between = (lo, hi) => lo + Math.random() * (hi - lo);

export default function StarBurst({ level, x, y }) {
  const spec = burst[level];
  // Each dot's own place, reach, size and start, drawn once per burst.
  const dots = useMemo(() => {
    if (!spec) return [];
    const { jitter } = burst;
    const step = (2 * Math.PI) / spec.count;
    return Array.from({ length: spec.count }, (_, i) => ({
      angle: i * step - Math.PI / 2 + between(-jitter.angle, jitter.angle) * step,
      distance: spec.distance * between(...jitter.distance),
      size: spec.size * between(...jitter.size),
      delay: between(0, jitter.delay),
    }));
  }, [spec]);
  if (!spec) return null;
  return (
    <View pointerEvents="none" style={[styles.origin, { left: x, top: y }]}>
      {dots.map((d, i) => (
        <Dot key={i} {...d} duration={spec.duration} />
      ))}
    </View>
  );
}

function Dot({ angle, distance, size, delay, duration }) {
  const progress = useSharedValue(0);
  useEffect(() => {
    progress.value = withDelay(delay, withTiming(1, { duration, easing: easeOut }));
  }, [progress, delay, duration]);
  const dx = Math.cos(angle) * distance;
  const dy = Math.sin(angle) * distance;
  const style = useAnimatedStyle(() => {
    const p = progress.value;
    return {
      // Not shown before its start (a delayed dot would sit on the star's centre).
      opacity: p > 0 ? 1 - p : 0,
      transform: [{ translateX: dx * p }, { translateY: dy * p }, { scale: 1 - (1 - burst.endScale) * p }],
    };
  });
  return <Reanimated.View style={[styles.dot, { width: size, height: size, borderRadius: size / 2, left: -size / 2, top: -size / 2 }, style]} />;
}

const styles = StyleSheet.create({
  origin: {
    position: 'absolute',
    width: 0,
    height: 0,
  },
  dot: {
    position: 'absolute',
    backgroundColor: color.icon.rating,
  },
});
