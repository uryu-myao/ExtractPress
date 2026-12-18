import { useEffect, useRef } from 'react';
import { Image, StyleSheet, View } from 'react-native';
import Reanimated, { Easing, useAnimatedProps, useAnimatedStyle, useSharedValue, withDelay, withTiming } from 'react-native-reanimated';
import Svg, { Defs, G, Image as SvgImage, Mask } from 'react-native-svg';
import { TIP_ART, TOAST_ART } from '../constants/tipArt';
import { component } from '../theme/tokens';
import useReduceMotion from './base/useReduceMotion';

/**
 * The thank-you card's picture: two cups meeting (phase-2 coffee-tips-classic,
 * 2026-12-17; notes §插画与动效, tips.html). Played once, when the card first
 * shows; never looped, no bounce, no scale, nothing else moves.
 *
 * Every layer shares one square canvas (component.tipToast.canvas, 300; the
 * card passes 260 on the compact board) with its clear margin, bottom to top:
 *   sun     the fixed gold ring, whole from the first frame
 *   cups    each side a group: the cup, and its coffee clipped by the mask's
 *           alpha (an SVG <Mask maskType="alpha">). The group comes in from
 *           (∓1.8%, 0.55%) of the canvas and ∓2° to rest about (32%, 53%) /
 *           (68%, 53%), mask and cup together; inside it the coffee turns the
 *           other way, ±2° to 0 about (95.45, 145) / (204.55, 145), on the
 *           same progress, so its surface stays level and inside the rim the
 *           whole way. Both are one `matrix` each on an SVG group, driven on
 *           the UI thread (Reanimated useAnimatedProps).
 *   rays    the gold burst between the cups: 0.18 to 1 from 270 to 690
 * Timings and curves: component.tipToast.
 *
 * Starts when every layer has loaded (they are files; a cup still loading
 * would miss its move). Reduce Motion: the still last frame (TIP_ART.cheers),
 * nothing plays.
 *
 * Props: size (the canvas, pt)
 */
const toast = component.tipToast;
const C = toast.canvas;
const LAYERS = 8; // sun, rays, and each side's cup, mask and coffee
const cupsEasing = Easing.bezier(...toast.cups.controlPoints);
const raysEasing = Easing.bezier(...toast.rays.controlPoints);

const SIDES = {
  left: { dir: -1, pivot: toast.cups.pivot.left, level: toast.level.left },
  right: { dir: 1, pivot: toast.cups.pivot.right, level: toast.level.right },
};

/** A rotation by deg about (ox, oy), then a shift by (tx, ty): SVG's [a b c d e f]. */
function matrixOf(deg, ox, oy, tx, ty) {
  'worklet';
  const r = (deg * Math.PI) / 180;
  const cos = Math.cos(r);
  const sin = Math.sin(r);
  return [cos, sin, -sin, cos, ox + tx - (cos * ox - sin * oy), oy + ty - (sin * ox + cos * oy)];
}

const AnimatedG = Reanimated.createAnimatedComponent(G);

function Cup({ side, progress, onLoad }) {
  const { dir, pivot, level } = SIDES[side];
  const art = TOAST_ART[side];
  const ox = pivot[0] * C;
  const oy = pivot[1] * C;
  const group = useAnimatedProps(() => {
    const rest = 1 - progress.value;
    return { matrix: matrixOf(dir * toast.cups.tilt * rest, ox, oy, dir * toast.cups.shift.x * C * rest, toast.cups.shift.y * C * rest) };
  });
  const coffee = useAnimatedProps(() => ({
    matrix: matrixOf(-dir * toast.cups.tilt * (1 - progress.value), level[0], level[1], 0, 0),
  }));
  const maskId = `tip-toast-${side}`;
  return (
    <AnimatedG animatedProps={group}>
      <Defs>
        <Mask id={maskId} maskUnits="userSpaceOnUse" x={0} y={0} width={C} height={C} maskType="alpha">
          <SvgImage href={art.mask} x={0} y={0} width={C} height={C} onLoad={onLoad} />
        </Mask>
      </Defs>
      <SvgImage href={art.cup} x={0} y={0} width={C} height={C} onLoad={onLoad} />
      <G mask={`url(#${maskId})`}>
        <AnimatedG animatedProps={coffee}>
          <SvgImage href={art.coffee} x={0} y={0} width={C} height={C} onLoad={onLoad} />
        </AnimatedG>
      </G>
    </AnimatedG>
  );
}

export default function TipToast({ size }) {
  const reduce = useReduceMotion();
  const progress = useSharedValue(0);
  const rays = useSharedValue(0);
  const loaded = useRef(0);
  const played = useRef(false);

  const onLoad = () => {
    loaded.current += 1;
    if (loaded.current < LAYERS || played.current) return;
    played.current = true;
    progress.value = withTiming(1, { duration: toast.cups.duration, easing: cupsEasing });
    rays.value = withDelay(toast.rays.delay, withTiming(1, { duration: toast.rays.duration, easing: raysEasing }));
  };

  // Turned on while the card shows: land on the last frame, don't replay.
  useEffect(() => {
    if (reduce) played.current = true;
  }, [reduce]);

  const raysStyle = useAnimatedStyle(() => ({ opacity: toast.rays.from + (1 - toast.rays.from) * rays.value }));

  const box = { width: size, height: size };
  if (reduce) {
    return <Image source={TIP_ART.cheers} style={box} accessible={false} />;
  }
  return (
    <View style={box} accessible={false} importantForAccessibility="no-hide-descendants">
      <Image source={TOAST_ART.sun} style={[styles.layer, box]} onLoad={onLoad} />
      <Svg width={size} height={size} viewBox={`0 0 ${C} ${C}`} style={styles.layer}>
        <Cup side="left" progress={progress} onLoad={onLoad} />
        <Cup side="right" progress={progress} onLoad={onLoad} />
      </Svg>
      <Reanimated.Image source={TOAST_ART.rays} style={[styles.layer, box, raysStyle]} onLoad={onLoad} />
    </View>
  );
}

const styles = StyleSheet.create({
  // Each layer sized to the canvas in full: an Image left to absoluteFill
  // keeps its file's own 300 on the 260 canvas.
  layer: {
    position: 'absolute',
    top: 0,
    left: 0,
  },
});
