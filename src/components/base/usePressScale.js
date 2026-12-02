import { Easing, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { motion, state } from '../../theme/tokens';

const pressEasing = Easing.bezier(...motion.press.controlPoints);

/**
 * Press by scale (state.pressed.scale over motion.press, design-system.md §1),
 * for a control with no surface to darken. On Reanimated, so it runs at the
 * display's rate (120Hz on ProMotion) where RN Animated ran at 60.
 *
 *   const press = usePressScale();
 *   <Pressable onPressIn={press.in} onPressOut={press.out}>
 *     <Reanimated.View style={press.style}>…</Reanimated.View>
 *   </Pressable>
 */
export default function usePressScale() {
  const scale = useSharedValue(1);
  const to = (toValue) => {
    scale.value = withTiming(toValue, { duration: motion.press.duration, easing: pressEasing });
  };
  const style = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  return { in: () => to(state.pressed.scale), out: () => to(1), style };
}
