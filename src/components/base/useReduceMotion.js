import { useEffect, useState } from 'react';
import { AccessibilityInfo } from 'react-native';

/**
 * The system's Reduce Motion, read once and followed (design/todo.md T-21:
 * the one hook; was BagLift's own until 2026-11-29). Reduce Motion is about
 * movement, not opacity: what slides or flies falls back, what fades stays.
 */
export default function useReduceMotion() {
  return useReduceMotionKnown() ?? false;
}

/**
 * As useReduceMotion, but null until the system has answered: for a play
 * that must not start before it knows (the first cup's Saved, which plays
 * once and would otherwise start moving for a Reduce Motion user).
 */
export function useReduceMotionKnown() {
  const [reduce, setReduce] = useState(null);
  useEffect(() => {
    let alive = true;
    AccessibilityInfo.isReduceMotionEnabled().then((on) => alive && setReduce(on), () => {});
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduce);
    return () => {
      alive = false;
      sub.remove();
    };
  }, []);
  return reduce;
}
