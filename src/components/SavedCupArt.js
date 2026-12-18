import { memo, useEffect, useRef } from 'react';
import Reanimated, { Easing, useAnimatedProps, useAnimatedStyle, useSharedValue, withDelay, withTiming } from 'react-native-reanimated';
import Svg, { ClipPath, Defs, Ellipse, G, Path, Rect } from 'react-native-svg';
import { AXIS_SCALE } from '../constants/tasteAxes';
import { axisColor } from '../theme/axisColor';
import { color, component, motion } from '../theme/tokens';

/**
 * The first cup's picture (phase-2 saved-ab, 2026-12-18): the cup on its
 * saucer and the record card with its tick, drawn from the source
 * (design/visual/delivery/source/saved-ab/saved-cup.svg and
 * saved-cup-sweetness.svg) as layers, on its 240 × 153 canvas (viewBox
 * 320 × 204), scaled to `width`, contain.
 *
 * The card's foot says what the cup holds (notes.md):
 *   reading null   the signature (saved-cup, the general picture)
 *   reading        a small ruler with its pin at the reading's place, in the
 *                  axis's colour: { axis, value }. The source draws
 *                  Sweetness 3.0 (the pin at the middle); any other reading
 *                  takes its own place on the same 25 → 119 track (the pin
 *                  kept inside it) and its own colour. One reading only:
 *                  the caller passes the first in the axes' order.
 *
 * Played once, when `play` first turns true (component.savedFirst.motion,
 * on motion.expand's curve; the page's fade-in is the caller's):
 *   hero    the whole picture rises 5 and grows 0.97 → 1 (a transform on
 *           the view: nothing turns, the coffee stays level)
 *   check   the tick written left to right: a thick stroke along the tick's
 *           line, drawn by its dash, clipped to the tick's own shape; the
 *           drawn tick (with its edge) takes over once the stroke is done
 *   glow    the rays over the cup and the sparkles round it fade in
 *   pin     the card's small pin turns from grey to the axis colour
 * No spring, no bounce, no loop. `still`: the last frame, nothing plays
 * (Reduce Motion). A re-render never replays it.
 */
const P = component.savedCupArt;
const M = component.savedFirst.motion;
const CANVAS = component.savedFirst.hero.canvas;
const easing = Easing.bezier(...motion.expand.controlPoints);

const AnimatedG = Reanimated.createAnimatedComponent(G);
const AnimatedPath = Reanimated.createAnimatedComponent(Path);

const SPARKLE = 'M0 -1Q.055 -.08 1 0Q.055 .08 0 1Q-.055 .08 -1 0Q-.055 -.08 0 -1Z';
const Sparkle = ({ x, y, sx, sy, fill }) => (
  <G transform={`translate(${x} ${y}) scale(${sx} ${sy})`}>
    <Path d={SPARKLE} fill={fill} />
  </G>
);

// The rays over the cup, about (0, 0) of their group: angle, path, ink.
const RAY_SHORT = 'M0 -75L-1.25 -90L0 -92L1.25 -90Z';
const RAY_LONG = 'M0 -71.11L-1.25 -98.78L0 -100.78L1.25 -98.78Z';
const RAY_MID = 'M0 -68.78L-1.25 -86.44L0 -88.44L1.25 -86.44Z';
const RAY_TOP = 'M0 -68L-1.25 -97L0 -99L1.25 -97Z';
const RAYS = [
  [-27, RAY_SHORT, 'rayLight'],
  [-18, RAY_LONG, 'rayDark'],
  [-9, RAY_MID, 'rayLight'],
  [0, RAY_TOP, 'rayDark'],
  [9, RAY_MID, 'rayLight'],
  [18, RAY_LONG, 'rayDark'],
  [27, RAY_SHORT, 'rayLight'],
];

/** The tick, in its own coordinates (the source's path), and the line a hand would draw it along. */
const CHECK = 'M-27 -1Q-23 -6 -17 -2L-6 8C1 -2 18 -19 33 -24C17 -12 5 3 -4 20Q-6 24 -10 21Q-17 9 -27 -1Z';
const CHECK_STROKE = 'M-25 -2L-7 16L32 -23';
const CHECK_LENGTH = 82; // the stroke's length, rounded up
const CHECK_WIDTH = 16; // covers the tick's widest part

/** The small ruler's track on the card, and its pin (the source: 7 × 20, centred on the reading). */
const TRACK = { from: 25, to: 119 };
const PIN = { w: 7, top: 115, h: 20 };
const pinCentre = (value) => {
  const share = (value - AXIS_SCALE.min) / (AXIS_SCALE.max - AXIS_SCALE.min);
  const x = TRACK.from + share * (TRACK.to - TRACK.from);
  return Math.min(Math.max(x, TRACK.from + PIN.w / 2), TRACK.to - PIN.w / 2);
};

const Cup = memo(function Cup() {
  return (
      <G transform="translate(106 171) rotate(0) scale(0.988)">
        <G transform="scale(-1 1)">
          <Path d="M-103 0C-97 39 96 39 103 0Z" fill={P.teal} stroke={P.line} strokeWidth={1.9}/>
          <Ellipse cx={0} cy={0} rx={103} ry={22.5} fill={P.cream} stroke={P.line} strokeWidth={1.8}/>
          <Ellipse cx={0} cy={0} rx={99.5} ry={20} fill="none" stroke={P.gold} strokeWidth={2.7}/>
          <Ellipse cx={0} cy={0} rx={93} ry={17.3} fill="none" stroke={P.bronze} strokeWidth={1}/>
          <Ellipse cx={0} cy={0} rx={73} ry={12.4} fill={P.well}/>
          <G opacity={0.23}>
            <Ellipse cx={6} cy={0} rx={64} ry={10} fill={P.teal}/>
            <Ellipse cx={3} cy={0} rx={46} ry={8.6} fill={P.tealDeep}/>
          </G>
          <Path d="M-81 15Q-43 29 40 23Q-40 32 -81 15" fill={P.gold}/>
          <G transform="translate(-9 -73) rotate(0) scale(1)">
            <Path d="M58 12C76 -4 98 -3 97 13C96 30 69 33 51 46Q47 49 44 45L50 37C68 25 85 25 86 14C87 6 77 7 64 20Z" fill={P.gold} stroke={P.line} strokeWidth={1.5}/>
            <Path d="M64 11C83 -2 96 3 94 15C91 28 68 30 54 41L51 39C71 25 87 28 90 14C92 5 80 3 64 11" fill={P.teal}/>
            <Path d="M73 6C80 1 94 1 94 10C91 3 82 4 73 6M59 35Q84 26 87 19Q86 26 59 35" fill={P.cream}/>
            <Path d="M-23 53Q-20 62 -30 65Q-34 69 -26 71C-13 76 14 76 27 71Q34 68 30 65Q20 61 23 53Z" fill={P.teal} stroke={P.line} strokeWidth={1.6}/>
            <Path d="M-27 63Q-1 71 27 63L21 57L-22 57Z" fill={P.tealDeep}/>
            <Path d="M-30 66C-21 72 21 72 30 66" fill="none" stroke={P.gold} strokeWidth={2.2}/>
            <Path d="M-28 65Q-15 70 -1 69" fill="none" stroke={P.cream} strokeWidth={1}/>
            <Path d="M-67 0C-64 16 -61 29 -50 40C-41 50 -31 54 -22 59Q0 65 22 59C32 54 44 47 52 38C62 26 64 15 67 0Z" fill={P.teal} stroke={P.line} strokeWidth={1.8}/>
            <Path d="M60 5Q52 45 18 60C34 54 59 40 64 12L66 2Z" fill={P.tealDeep}/>
            <Path d="M-63 5C-60 24 -50 40 -29 51Q-48 37 -49 9Z" fill={P.tealLight}/>
            <Path d="M-47 11C-44 28 -40 39 -27 48Q-34 39 -34 13Z" fill={P.tealMid}/>
            <Path d="M37 9Q36 43 17 59Q44 48 52 8Z" fill={P.tealDeep}/>
            <Path d="M-61 12C-51 25 43 33 62 11L61 16C41 36 -44 31 -61 16Z" fill={P.gold}/>
            <Path d="M-59 20C-37 36 39 36 59 20" fill="none" stroke={P.goldPale} strokeWidth={0.95}/>
            <Path d="M-57 16Q-44 22 -24 23.2Q-45 24.4 -57 16" fill={P.cream}/>
            <Path d="M-52 27Q-42 45 -23 54Q-42 43 -52 27M-40 31Q-31 48 -18 55Q-34 48 -40 31M-26 34Q-22 48 -11 56Q-23 49 -26 34M-12.5 35Q-12 48 -6 56Q-12.8 49 -12.5 35" fill={P.goldPale} stroke={P.goldPale} strokeWidth={0.45}/>
            <G transform="scale(-1 1)">
              <Path d="M-52 27Q-42 45 -23 54Q-42 43 -52 27M-40 31Q-31 48 -18 55Q-34 48 -40 31M-26 34Q-22 48 -11 56Q-23 49 -26 34M-12.5 35Q-12 48 -6 56Q-12.8 49 -12.5 35" fill={P.goldPale} stroke={P.goldPale} strokeWidth={0.45}/>
            </G>
            <Path d="M0 34L1.25 42L0 55L-1.25 42Z" fill={P.goldPale}/>
            <Path d="M-26 56Q-1 63 26 56" fill="none" stroke={P.gold} strokeWidth={1.5}/>
            <Path d="M-55 23Q-52 30 -46 34Q-51 27 -51 25Z" fill={P.glint}/>
            <Ellipse cx={0} cy={0} rx={67} ry={16.5} fill={P.gold} stroke={P.line} strokeWidth={1.65}/>
            <Ellipse cx={0} cy={-0.7} rx={64.9} ry={14.9} fill={P.cream} stroke={P.bronze} strokeWidth={0.9}/>
            <Path d="M-63 0C-60 -14 38 -20 58 -4C33 -15 -49 -11 -63 0" fill={P.well}/>
            <Path d="M-60 3C-54 -10 52 -11 60 3C53 16 -49 19 -60 3Z" fill={P.coffee}/>
            <Path d="M-56 4C-45 -7 33 -10 53 2C28 -5 -31 -3 -56 4" fill={P.bronze}/>
            <Path d="M-46 2Q-32 -2 -13 -.9Q-31 .5 -46 2M49 6Q43 10 21 10.5Q37 9 49 6" fill={P.goldPale}/>
            <Path d="M-55 -9Q-36 -16 -10 -15.9Q-38 -14.2 -55 -9" fill={P.cream}/>
            <G transform="translate(-50 20) scale(4 6)">
              <Path d="M0 -1Q.055 -.08 1 0Q.055 .08 0 1Q-.055 .08 -1 0Q-.055 -.08 0 -1Z" fill={P.cream}/>
            </G>
          </G>
        </G>
      </G>
  );
});

function SavedCupArt({ width, reading = null, play = true, still = false }) {
  const height = (width * CANVAS.h) / CANVAS.w;
  const start = still ? 1 : 0;
  const hero = useSharedValue(start);
  const check = useSharedValue(start);
  const glow = useSharedValue(start);
  const pin = useSharedValue(start);
  const played = useRef(false);

  useEffect(() => {
    if (played.current || !play) return;
    played.current = true;
    if (still) {
      hero.value = 1;
      check.value = 1;
      glow.value = 1;
      pin.value = 1;
      return;
    }
    const run = (v, { delay, duration }) => {
      v.value = withDelay(delay, withTiming(1, { duration, easing }));
    };
    run(hero, M.hero);
    run(check, M.check);
    run(glow, M.glow);
    run(pin, { delay: M.pin.delay, duration: motion.expand.duration });
  }, [check, glow, hero, pin, play, still]);

  const heroStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: M.hero.rise * (1 - hero.value) }, { scale: M.hero.from + (1 - M.hero.from) * hero.value }],
  }));
  const strokeProps = useAnimatedProps(() => ({
    strokeDashoffset: CHECK_LENGTH * (1 - check.value),
    strokeOpacity: check.value > 0 ? 1 : 0,
  }));
  const tickProps = useAnimatedProps(() => ({ opacity: check.value >= 1 ? 1 : 0 }));
  const glowProps = useAnimatedProps(() => ({ opacity: glow.value }));
  const pinProps = useAnimatedProps(() => ({ opacity: pin.value }));

  const pinX = reading ? pinCentre(reading.value) - PIN.w / 2 : 0;

  return (
    <Reanimated.View style={[{ width, height }, heroStyle]} importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
      <Svg width={width} height={height} viewBox="0 0 320 204" strokeLinecap="round" strokeLinejoin="round">
        <Defs>
          <ClipPath id="savedCheck">
            <Path d={CHECK} />
          </ClipPath>
        </Defs>
        <Ellipse cx={157} cy={178} rx={146} ry={5} fill={P.shadow} />
        {/* The record card. */}
        <G transform="translate(172 5) rotate(10) scale(0.997)">
          <Path d="M0 4H144V160H0Z" fill={P.cardEdge} stroke={P.line} strokeWidth={1.9} />
          <Path d="M0 0H144V155H0Z" fill={P.paper} stroke={P.line} strokeWidth={2.2} />
          <Path d="M8 19Q19 19 19 8H125Q125 19 136 19V136Q125 136 125 147H19Q19 136 8 136Z" fill="none" stroke={P.gold} strokeWidth={1.7} />
          <Path d="M30 23H59M85 23H114" fill="none" stroke={P.gold} strokeWidth={1.7} />
          <Sparkle x={72} y={23} sx={6.5} sy={8} fill={P.bronze} />
          <G transform="translate(72 71)">
            <Ellipse cx={0} cy={0} rx={34} ry={34} fill="none" stroke={P.gold} strokeWidth={1.7} />
            <G transform="translate(-1 0) rotate(-4) scale(1.37)">
              <G clipPath="url(#savedCheck)">
                <AnimatedPath
                  d={CHECK_STROKE}
                  fill="none"
                  stroke={P.teal}
                  strokeWidth={CHECK_WIDTH}
                  strokeDasharray={[CHECK_LENGTH, CHECK_LENGTH * 2]}
                  animatedProps={strokeProps}
                />
              </G>
              <AnimatedG animatedProps={tickProps}>
                <Path d={CHECK} fill={P.teal} stroke={P.teal} strokeWidth={1.2} />
              </AnimatedG>
            </G>
          </G>
          <Sparkle x={24} y={71} sx={4.6} sy={6.5} fill={P.gold} />
          <Sparkle x={120} y={71} sx={4.6} sy={6.5} fill={P.gold} />
          {reading ? (
            <>
              <Path d="M25 125H119M25 121V129M48 122V128M72 122V128M96 122V128M119 121V129" fill="none" stroke={P.ruler} strokeWidth={1.9} />
              <Rect x={pinX} y={PIN.top} width={PIN.w} height={PIN.h} fill={color.border.muted} />
              <AnimatedG animatedProps={pinProps}>
                <Rect x={pinX} y={PIN.top} width={PIN.w} height={PIN.h} fill={axisColor(reading.axis)} />
              </AnimatedG>
            </>
          ) : (
            <Path d="M26 122H55M26 129H44M65 129C84 123 95 107 85 117S71 137 90 126S92 133 101 127L116 125" fill="none" stroke={P.teal} strokeWidth={2.25} />
          )}
        </G>
        {/* The rays, behind the cup. */}
        <AnimatedG animatedProps={glowProps}>
          <G transform="translate(115 144) scale(0.98)">
            {RAYS.map(([deg, d, ink]) => (
              <G key={deg} transform={`rotate(${deg})`}>
                <Path d={d} fill={P[ink]} />
              </G>
            ))}
          </G>
        </AnimatedG>
        <Cup />
        {/* The sparkles round the cup. */}
        <AnimatedG animatedProps={glowProps}>
          <Sparkle x={32} y={80} sx={8} sy={12} fill={P.bronze} />
          <Sparkle x={48} y={64} sx={3.4} sy={5.6} fill={P.gold} />
          <Sparkle x={143} y={27} sx={5} sy={8} fill={P.gold} />
          <Sparkle x={311} y={116} sx={5.9} sy={9.5} fill={P.bronze} />
        </AnimatedG>
      </Svg>
    </Reanimated.View>
  );
}

export default memo(SavedCupArt);
