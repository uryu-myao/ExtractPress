import * as Haptics from 'expo-haptics';
import { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Image, Platform, StyleSheet, View } from 'react-native';
import Reanimated, {
  cancelAnimation,
  Easing,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { color, component, dashed, icon } from '../theme/tokens';
import { pageGeometry } from './BagTile';
import Button from './base/Button';
import DotGround from './base/DotGround';
import Glyph from './base/Glyph';
import Text from './base/Text';
import useReduceMotion from './base/useReduceMotion';

const page = component.bagPage;
const cfg = component.bagLift;
const T = cfg.time;
const ease = Easing.bezier(...cfg.ease);

const LIFTED = 'Lifted out · tap the camera to retake';
const NOT_LIFTED = "Couldn't lift it out · kept the photo";

/**
 * Add a bag's visual (Design Turn 37, 38a–38c; decided 2026-11-25): the bag
 * page's (BagVisual) before it's filled, measured the same way
 * (pageGeometry), so a bag lifted here stands where its page will show it.
 *
 *   no photo  the footprint, dashed (§8: not started), paper at 72 %, holding
 *             the two ways in: everyday (38a) the camera, Take a photo (a
 *             button) and Choose from Photos (a text action); with
 *             `equalWays` (first setup, 40a) two equal buttons, no glyph
 *             (Uryu, 2026-11-28: equal in setup only). Nothing asks for a
 *             permission until Take a photo is tapped. Under it "Reads the label, so you can
 *             tap instead of type." (Turn 38), gone with it. No sheet
 *   the lift  (38b) the confirmation, played once a photo is in:
 *     1 shot    0–200: the photo lands, 3 : 4, fading in and scaling from 0.96
 *     2 pull    200–900: a paper line with an ink top edge runs down the
 *               photo; above it the photo is gone and the cutout under it,
 *               where it sat in the photo, shows on the dots
 *     3 lifted  900–1100: a paper halo round the cutout, in and out; a light
 *               haptic
 *     4 settled 1100–1500: the cutout eases into its place on the page
 *               (37i's rule, the bag page's: only the bottom snaps). Then
 *               onSettled (the camera button fades in) and "Lifted out · tap
 *               the camera to retake" for 2 s under the bag (as the failed
 *               line; Uryu, 2026-11-26)
 *   failed    (38c) the motion stops after step 1: the photo crossfades into
 *             the print (state b) and "Couldn't lift it out · kept the
 *             photo" shows once, over the visual's foot. No error colour
 *   Reduce Motion: a crossfade (200) from the photo to the settled cutout or
 *             the print. No line, no halo
 *
 * Waiting for Vision: the pull starts only once the lift is back, so a
 * failed one can still stop after step 1 (38c). Until then the line waits
 * on the photo's top edge, breathing (opacity 0.4 ↔ 1, 600). 38b holds it
 * at the bottom edge instead, after a pull that has nothing under it yet:
 * the visual would be empty dots, and a failure would have to bring the
 * photo back. TODO(Design): confirm the wait on the top edge.
 *
 * Props
 *   width, barLine  the hero's (ScreenFrame ctx)
 *   height    the visual's (first setup's is taller, 40a; default 384)
 *   photo     the pending photo (photos.ts PendingPhoto) or null
 *   lift      undefined while Vision works; then photos.ts Lift (uri null:
 *             not lifted)
 *   busy      a photo is being prepared: the footprint's buttons are off
 *   onTake, onChoose  the footprint's two ways in
 *   onSettled the motion is over (the camera button may show)
 *   onDone    the note under the bag has faded too (the bag page swaps back
 *             to its own visual then)
 *   short     the bag page's retake (37m; Planner, 2026-11-27): no shot and
 *             no halo, the photo is simply there, then the pull and the
 *             settle (the haptic stays). A retake is usually because the
 *             last lift failed or was poor: this shows whether this one took
 */
export default function BagLift({ width, barLine, height = page.visualHeight, photo, lift, busy, onTake, onChoose, onSettled, onDone, short = false, equalWays = false }) {
  const reduceMotion = useReduceMotion();
  const { f, place } = pageGeometry(width, barLine, height);
  // A taller visual (first setup's) only adds room above: everything keeps its distance from the foot.
  const extra = height - page.visualHeight;
  // The shot: 3 : 4 in the area under the bar's line, its top on the line.
  const PH = (page.visualHeight - barLine) * cfg.photo.height;
  const PW = PH * cfg.photo.aspect;
  const shot = { x: (width - PW) / 2, y: barLine + extra, w: PW, h: PH };

  // 'ghost' | 'shot' | 'wait' | 'pull' | 'done' | 'print'
  const [phase, setPhase] = useState(photo ? 'shot' : 'ghost');
  const [note, setNote] = useState(null);
  const run = useRef(0);
  const settledRef = useRef(onSettled);
  settledRef.current = onSettled;
  const doneRef = useRef(onDone);
  doneRef.current = onDone;

  // On Reanimated (2026-12-02): 120Hz on ProMotion, where RN Animated ran at 60.
  const v = {
    photo: useSharedValue(0), // the shot's opacity and scale (0 → 1)
    shown: useSharedValue(1), // the shot fading out (Reduce Motion, failed)
    wipe: useSharedValue(0), // the pull, 0 → 1 down the photo
    line: useSharedValue(0), // the line's opacity
    result: useSharedValue(0), // the cutout or the print
    halo: useSharedValue(0),
    settle: useSharedValue(0), // the cutout from where it sat to its place
    note: useSharedValue(0),
  };
  const buzz = useRef(null);

  const stopAll = () => {
    clearTimeout(buzz.current);
    Object.values(v).forEach((value) => cancelAnimation(value));
  };

  const timing = (toValue, duration, easing = Easing.linear, done) => withTiming(toValue, { duration, easing }, done);

  const noteGone = (id) => {
    if (run.current !== id) return;
    setNote(null);
    doneRef.current?.();
  };
  const finish = (text, id) => {
    if (run.current !== id) return;
    setPhase(text === LIFTED ? 'done' : 'print');
    settledRef.current?.();
    setNote(text);
    AccessibilityInfo.announceForAccessibility(text);
    v.note.value = withSequence(
      timing(1, cfg.note.fade),
      withDelay(
        cfg.note.hold,
        timing(0, cfg.note.fade, Easing.linear, (finished) => {
          'worklet';
          if (finished) scheduleOnRN(noteGone, id);
        })
      )
    );
  };
  const shotIn = (id) => run.current === id && setPhase('wait');
  const crossfaded = (id, lifted) => {
    if (lifted) haptic();
    finish(lifted ? LIFTED : NOT_LIFTED, id);
  };

  // A new photo (or none): start again.
  useEffect(() => {
    run.current += 1;
    const id = run.current;
    stopAll();
    Object.values(v).forEach((value) => {
      value.value = 0;
    });
    v.shown.value = 1;
    setNote(null);
    if (!photo) {
      setPhase('ghost');
      return undefined;
    }
    setPhase('shot');
    if (reduceMotion || short) {
      v.photo.value = 1;
      setPhase('wait');
      return undefined;
    }
    v.photo.value = timing(1, T.shot, ease, (finished) => {
      'worklet';
      if (finished) scheduleOnRN(shotIn, id);
    });
    return undefined;
    // Only a different photo restarts it.
  }, [photo?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  // The shot is in: wait for the lift, then play the rest.
  useEffect(() => {
    if (phase !== 'wait') return undefined;
    const id = run.current;
    if (lift === undefined) {
      if (reduceMotion) return undefined;
      v.line.value = 1;
      v.line.value = withRepeat(withSequence(timing(T.breatheMin, T.breathe), timing(1, T.breathe)), -1);
      return () => cancelAnimation(v.line);
    }
    const lifted = Boolean(lift?.uri);
    if (reduceMotion || !lifted) {
      // The crossfade: Reduce Motion's, and a failed lift's (the motion stops after step 1).
      v.line.value = 0;
      v.settle.value = 1;
      setPhase('pull');
      // Together, over the same time: the second's end is the pair's.
      v.shown.value = timing(0, T.crossfade);
      v.result.value = timing(1, T.crossfade, Easing.linear, (finished) => {
        'worklet';
        if (finished) scheduleOnRN(crossfaded, id, lifted);
      });
      return undefined;
    }
    setPhase('pull');
    v.line.value = 1;
    v.result.value = 1;
    // One after another, as delays on one clock: the pull, the line off, the
    // halo in and out (not when short), then the settle.
    v.wipe.value = timing(1, T.pull);
    v.line.value = withDelay(T.pull, timing(0, 0));
    if (!short) v.halo.value = withDelay(T.pull, withSequence(timing(1, T.haloIn), timing(0, T.haloOut)));
    v.settle.value = withDelay(
      T.pull + (short ? 0 : T.haloIn + T.haloOut),
      timing(1, T.settle, ease, (finished) => {
        'worklet';
        if (finished) scheduleOnRN(finish, LIFTED, id);
      })
    );
    // The halo's haptic, at 900 (the pull's end). Cleared by a new photo (stopAll), not by the phase moving on.
    buzz.current = setTimeout(() => run.current === id && haptic(), T.pull);
    return undefined;
  }, [phase, lift]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => () => stopAll(), []); // eslint-disable-line react-hooks/exhaustive-deps

  // The cutout: its place on the page, and where it sat in the shot (cover-cropped to 3 : 4).
  const cut = lift?.uri && lift.aspect ? place(lift.aspect, lift.edges ?? {}) : null;
  let from = cut;
  if (cut && lift.box && photo?.width && photo?.height) {
    const s = Math.max(shot.w / photo.width, shot.h / photo.height);
    const x0 = shot.x + (shot.w - photo.width * s) / 2;
    const y0 = shot.y + (shot.h - photo.height * s) / 2;
    from = { x: x0 + lift.box.x * photo.width * s, y: y0 + lift.box.y * photo.height * s, w: lift.box.width * photo.width * s, h: lift.box.height * photo.height * s };
  }
  // From where it sat (settle 0) to its place (1), as offsets and scales.
  const offset = cut ? { x: from.x - cut.x, y: from.y - cut.y, sx: from.w / cut.w, sy: from.h / cut.h } : null;
  const cutStyle = useAnimatedStyle(() => {
    if (!offset) return { opacity: v.result.value };
    const t = v.settle.value;
    return {
      opacity: v.result.value,
      transform: [
        { translateX: interpolate(t, [0, 1], [offset.x, 0]) },
        { translateY: interpolate(t, [0, 1], [offset.y, 0]) },
        { scaleX: interpolate(t, [0, 1], [offset.sx, 1]) },
        { scaleY: interpolate(t, [0, 1], [offset.sy, 1]) },
      ],
    };
  });
  const haloStyle = useAnimatedStyle(() => ({ opacity: v.halo.value }));
  const resultStyle = useAnimatedStyle(() => ({ opacity: v.result.value }));

  const showShot = photo && (phase === 'shot' || phase === 'wait' || phase === 'pull');
  const scaleFrom = reduceMotion ? 1 : cfg.photo.scaleFrom;
  const shotH = shot.h;
  const shotStyle = useAnimatedStyle(() => ({
    opacity: v.photo.value * v.shown.value,
    transform: [{ scale: interpolate(v.photo.value, [0, 1], [scaleFrom, 1]) }],
  }));
  const wipeStyle = useAnimatedStyle(() => ({ transform: [{ translateY: v.wipe.value * shotH }] }));
  const unwipeStyle = useAnimatedStyle(() => ({ transform: [{ translateY: -v.wipe.value * shotH }] }));
  const lineStyle = useAnimatedStyle(() => ({ opacity: v.line.value, transform: [{ translateY: v.wipe.value * shotH }] }));
  const noteStyle = useAnimatedStyle(() => ({ opacity: v.note.value }));
  const lineW = shot.w + 2 * cfg.line.overhang;

  return (
    <View style={{ width, height }}>
      <View style={[styles.reach, { top: -page.pull.dots }]}>
        <DotGround />
      </View>
      <View style={[StyleSheet.absoluteFill, styles.clip]}>
        {phase === 'ghost' || !photo ? (
          <View style={[styles.ghost, equalWays ? styles.equal : styles.ranked, { left: f.x, top: f.top, width: f.w, height: f.h }]}>
            {equalWays ? null : <Glyph name="photo" token={icon.ghost} color={color.text.placeholder} />}
            <View style={styles.wide}>
              <Button variant="secondary" size="compact" raised label="Take a photo" onPress={onTake} disabled={busy} />
            </View>
            {equalWays ? (
              <Button variant="secondary" size="compact" raised label="Choose from Photos" onPress={onChoose} disabled={busy} />
            ) : (
              <View style={styles.link}>
                <Button variant="text" small label="Choose from Photos" onPress={onChoose} disabled={busy} />
              </View>
            )}
          </View>
        ) : null}
        {phase === 'ghost' || !photo ? (
          // Turn 38 (38a): what the photo is for, at the moment of choosing; it goes with the footprint.
          <View pointerEvents="none" style={[styles.hint, { top: f.top + f.h + cfg.ghost.hintGap }]}>
            <Text variant="bodySm" color="secondary">
              Reads the label, so you can tap instead of type.
            </Text>
          </View>
        ) : null}

        {photo && cut ? (
          <Reanimated.View pointerEvents="none" style={[{ position: 'absolute', left: cut.x, top: cut.y, width: cut.w, height: cut.h, transformOrigin: [0, 0, 0] }, cutStyle]}>
            <Reanimated.View style={[StyleSheet.absoluteFill, styles.halo, haloStyle]}>
              <Image source={{ uri: lift.uri }} style={styles.fill} accessible={false} />
            </Reanimated.View>
            <Image source={{ uri: lift.uri }} style={styles.fill} accessible={false} />
          </Reanimated.View>
        ) : null}
        {photo && lift && !lift.uri ? (
          // The print (state b), as the bag page draws it.
          <Reanimated.View pointerEvents="none" style={[styles.print, { left: f.x, top: f.top, width: f.w, height: f.h, padding: page.mat }, resultStyle]}>
            <Image source={{ uri: photo.uri }} style={styles.fill} resizeMode="cover" accessible={false} />
          </Reanimated.View>
        ) : null}

        {showShot ? (
          <Reanimated.View pointerEvents="none" style={[{ position: 'absolute', left: shot.x, top: shot.y, width: shot.w, height: shot.h }, shotStyle]}>
            {/* The pull: the frame moves down by the wipe and the photo back up, so only what's under the line stays. */}
            <Reanimated.View style={[styles.clip, { width: shot.w, height: shot.h }, wipeStyle]}>
              <Reanimated.View style={[{ width: shot.w, height: shot.h }, unwipeStyle]}>
                <Image source={{ uri: photo.uri }} style={styles.fill} resizeMode="cover" accessible={false} />
              </Reanimated.View>
            </Reanimated.View>
          </Reanimated.View>
        ) : null}
        {showShot && !reduceMotion ? (
          <Reanimated.View pointerEvents="none" style={[styles.line, { left: shot.x - cfg.line.overhang, top: shot.y - cfg.line.edge, width: lineW }, lineStyle]} />
        ) : null}

        {note ? (
          <Reanimated.View pointerEvents="none" style={[styles.note, { bottom: cfg.note.bottom }, noteStyle]}>
            <Text variant="labelEyebrow" color="secondary">
              {note}
            </Text>
          </Reanimated.View>
        ) : null}
      </View>
    </View>
  );
}

function haptic() {
  if (Platform.OS !== 'web') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
}

const styles = StyleSheet.create({
  reach: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
  },
  clip: {
    overflow: 'hidden',
  },
  fill: {
    width: '100%',
    height: '100%',
  },
  // The footprint holding the two ways in (tokens' bagLift.ghost).
  ghost: {
    position: 'absolute',
    borderWidth: dashed.addTile.width,
    borderStyle: dashed.addTile.style,
    borderColor: dashed.addTile.color,
    backgroundColor: cfg.ghost.fill,
  },
  // Everyday (38a): glyph, button, link, centred.
  ranked: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: cfg.ghost.ranked.gap,
    paddingHorizontal: cfg.ghost.ranked.padX,
  },
  wide: {
    alignSelf: 'stretch',
  },
  link: {
    marginTop: cfg.ghost.ranked.linkGap - cfg.ghost.ranked.gap,
  },
  // First setup (40a): two equal buttons, placed by their shadow's edge.
  equal: {
    alignItems: 'stretch',
    justifyContent: 'flex-start',
    gap: cfg.ghost.equal.gap,
    paddingTop: cfg.ghost.equal.pad.top,
    paddingRight: cfg.ghost.equal.pad.right,
    paddingLeft: cfg.ghost.equal.pad.left,
  },
  hint: {
    position: 'absolute',
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  // The halo: the cutout's own alpha casts it (no background, so iOS shadows the image's shape).
  halo: {
    shadowColor: cfg.halo.color,
    shadowOpacity: 1,
    shadowRadius: cfg.halo.radius,
    shadowOffset: { width: 0, height: 0 },
  },
  print: {
    position: 'absolute',
    backgroundColor: color.surface.raised,
  },
  line: {
    position: 'absolute',
    height: cfg.line.edge + cfg.line.height,
    borderTopWidth: cfg.line.edge,
    borderTopColor: cfg.line.edgeColor,
    backgroundColor: cfg.line.color,
  },
  note: {
    position: 'absolute',
    left: 0,
    right: 0,
    alignItems: 'center',
  },
});
