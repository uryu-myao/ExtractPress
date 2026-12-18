import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Reanimated, { Easing, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import AxisReadout, { AxisReadouts } from '../components/base/AxisReadout';
import Button from '../components/base/Button';
import Text from '../components/base/Text';
import { DnaChangeTags, changeSentence, changeTags } from '../components/DnaChange';
import DnaInfoSheet from '../components/DnaInfoSheet';
import FirstReading, { isFirstReading, SavedLesson } from '../components/FirstReading';
import { useReduceMotionKnown } from '../components/base/useReduceMotion';
import { DnaStamp } from '../components/TasteDnaCard';
import { stepWordOf, TASTE_AXES } from '../constants/tasteAxes';
import { useDatabase } from '../data/DatabaseProvider';
import { cupOrdinal, getCup, loadTasteDna } from '../data/repository';
import { color, component, motion, shape, size, spacing } from '../theme/tokens';
import FirstCupSaved from './FirstCupSaved';
import ScreenFrame from './ScreenFrame';

/**
 * 5c — Saved: what the cup changed. Shown in the Record sheet right after a
 * save (over the steps, fading in over motion.expand), until one of its two
 * buttons closes the sheet.
 *
 * From the mock (5c; Design Round 21, 23e / 23f): eyebrow "Cup N · logged
 * HH:MM", title "Noted.", then the Taste DNA card — "My taste DNA" with the
 * profile's state stamp (15a: it opens 15b's sheet, here inside the Record
 * sheet, over 5c), then, read from the cup's stored dna_change, never
 * recomputed (DnaChange):
 *   - the sentence: "This cup pushed you ‹phrases›." (the two largest
 *     moves), "My taste DNA has its first ‹Axis› reading." (first values
 *     only), or Design's "stays where it was" line (nothing moved)
 *   - the change tags, one per axis that moved (≥ 1 point) or got its first
 *     value, in the axes' order; none when nothing moved
 *   - "Where it sat before": the legend for the ghost, when an axis moved
 *   - all four axes in the fixed order (23e draws four; the moved-axes-only
 *     list, largest first, is gone with the per-axis lines), each an
 *     AxisReadout (computed: §9's ghost pin at the profile's value before,
 *     the pin after in the axis's colour, 41b). As Home's card: an axis never
 *     noted is the empty track with "Not noted yet". A cup with no
 *     dna_change shows the profile as it stands.
 *   - the change, played once 5c has faded in (Uryu, 2026-12-17; not
 *     drawn): on each axis whose tag says it moved, the pin slides from
 *     the ghost to its new place; on a first reading, the pin turns from
 *     the ghost's grey to the axis's colour (AxisReadout `animate`). All at
 *     once, over motion.expand. Reduce Motion keeps the colour, not the
 *     slide.
 *   - Try next's progress ("4 of 5 cups", "One more cup and Try next opens
 *     up") is dropped (2026-11-07): Try next has no cup count to reach, each
 *     suggestion has its own condition (try-next-v1.md). Not shown.
 * Buttons: "Back to home" (primary) and "See this record" (secondary → 2c).
 *
 * The first cup (phase-2 saved-ab, 2026-12-18): `first`, the Record sheet's
 * own answer at the save (RecordDraft: no cup was logged before it), shows
 * FirstCupSaved instead, once; every later cup shows this page. Nothing
 * else decides it (not the shelf, not Welcome, not Taste DNA). It waits
 * for the system's Reduce Motion answer before it shows, since it plays.
 *
 * A later cup that gives Taste DNA its first reading (isFirstReading: the
 * profile had none before this cup; brief §8) keeps this page's "Cup N ·
 * logged" and "Noted.", and its card is the first cup's reading block
 * (FirstReading: the reading's words, its pins turning to their colour,
 * the stamp's sheet) with "How your profile grows" under it, in place of
 * the change sentence, tags and four axes.
 *
 * preview (development only, Profile's dev row): { cup, n, dna, first }
 * shown as if just saved, read from nothing and written nowhere.
 */
const expandEasing = Easing.bezier(...motion.expand.controlPoints);
const timeFormat = new Intl.DateTimeFormat(undefined, { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });

export default function SavedScreen({ id, first = false, preview = null, onHome, onSeeRecord }) {
  const db = useDatabase();
  const [data, setData] = useState(preview);
  const reduce = useReduceMotionKnown();
  const [info, setInfo] = useState(false);
  const fade = useSharedValue(0);
  const fadeStyle = useAnimatedStyle(() => ({ opacity: fade.value }));

  useEffect(() => {
    let alive = true;
    if (!preview) {
      Promise.all([getCup(db, id), cupOrdinal(db, id), loadTasteDna(db)]).then(
        ([cup, n, dna]) => alive && setData({ cup, n, dna }),
        (error) => console.error('[5c] could not read the saved cup', error)
      );
    }
    fade.value = withTiming(1, { duration: motion.expand.duration, easing: expandEasing });
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [db, id, fade]);

  const change = data?.cup?.dna_change ? JSON.parse(data.cup.dna_change) : null;
  const tags = changeTags(change);
  const anyBefore = tags.some((t) => t.size);
  const showFirst = preview ? preview.first : first;
  const firstReading = !showFirst && isFirstReading(change);

  return (
    <Reanimated.View style={[styles.fill, fadeStyle]}>
      {data && showFirst ? (
        reduce == null ? null : (
          <FirstCupSaved
            cup={data.cup}
            n={data.n}
            dna={data.dna}
            change={change}
            still={reduce}
            onHome={onHome}
            onSeeRecord={onSeeRecord}
            onStamp={() => setInfo(true)}
          />
        )
      ) : data && firstReading ? (
        <ScreenFrame
          scroll
          eyebrow={`Cup ${data.n} · logged ${timeFormat.format(new Date(data.cup.logged_at))}`}
          title="Noted."
          footer={
            <>
              <Button label="Back to home" onPress={onHome} />
              <Button variant="secondary" label="See this record" onPress={onSeeRecord} />
            </>
          }>
          <View style={styles.card}>
            <FirstReading change={change} dnaState={data.dna.state} onStamp={() => setInfo(true)} pinDelay={motion.expand.duration} />
          </View>
          <View style={styles.lessonTop}>
            <SavedLesson glyph="growth" title="How your profile grows">
              Cups with higher ratings carry more weight in your Taste DNA.
            </SavedLesson>
          </View>
        </ScreenFrame>
      ) : data ? (
        <ScreenFrame
          scroll
          eyebrow={`Cup ${data.n} · logged ${timeFormat.format(new Date(data.cup.logged_at))}`}
          title="Noted."
          footer={
            <>
              <Button label="Back to home" onPress={onHome} />
              <Button variant="secondary" label="See this record" onPress={onSeeRecord} />
            </>
          }>
          <View style={styles.card}>
            <View style={styles.head}>
              <Text variant="displaySm" color="accent" style={styles.title}>
                My taste DNA
              </Text>
              <DnaStamp state={data.dna.state} onPress={() => setInfo(true)} />
            </View>
            <Text variant="body" color="muted">
              {changeSentence(tags)}
            </Text>
            {tags.length ? <DnaChangeTags tags={tags} /> : null}
            {anyBefore ? (
              <View style={styles.legend}>
                <View style={styles.legendMark} />
                <Text variant="meta" color="muted">
                  Where it sat before
                </Text>
              </View>
            ) : null}
            <AxisReadouts>
              {TASTE_AXES.map((axis) => {
                // The stored profile after this cup; data.dna if the cup has none.
                const value = (change ? change.after[axis.id]?.value : data.dna.axes[axis.id].value) ?? null;
                const band = stepWordOf(value);
                // The ghost only where a tag says the axis moved: under 0.1 it would only thicken the pin.
                const moved = tags.some((t) => t.key === axis.id && t.size);
                const first = tags.some((t) => t.key === axis.id && t.first);
                return (
                  <AxisReadout
                    key={axis.id}
                    axis={axis.id}
                    value={value}
                    previous={moved ? change.before[axis.id].value : null}
                    animate={moved || first}
                    animateDelay={motion.expand.duration}
                    accessibilityLabel={`${axis.label}, ${band ?? 'not noted'}`}
                  />
                );
              })}
            </AxisReadouts>
          </View>
        </ScreenFrame>
      ) : null}
      <DnaInfoSheet visible={info} dna={data?.dna} onClose={() => setInfo(false)} />
    </Reanimated.View>
  );
}

const styles = StyleSheet.create({
  fill: {
    flex: 1,
  },
  lessonTop: {
    marginTop: component.savedFirst.lesson.top,
  },
  card: {
    borderWidth: shape.borderWidth.box,
    borderColor: color.border.container,
    backgroundColor: color.surface.raised,
    paddingVertical: spacing.inset.container.v,
    paddingHorizontal: spacing.inset.container.h,
    gap: spacing.gap.section,
  },
  head: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.gap.section,
  },
  title: {
    flex: 1,
  },
  legend: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.gap.row,
  },
  // The ghost pin itself (§9, 41b: 4 × 16, border.muted), as the legend's key.
  legendMark: {
    width: size.axisRuler.pin.w,
    height: size.axisRuler.pin.h,
    backgroundColor: color.border.muted,
  },
});
