import { useEffect, useState } from 'react';
import { StyleSheet } from 'react-native';
import Reanimated, { Easing, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import DnaInfoSheet from '../components/DnaInfoSheet';
import { useReduceMotionKnown } from '../components/base/useReduceMotion';
import { useDatabase } from '../data/DatabaseProvider';
import { cupOrdinal, getCup, loadTasteDna } from '../data/repository';
import { motion } from '../theme/tokens';
import DailySaved from './DailySaved';
import FirstCupSaved from './FirstCupSaved';

/**
 * 5c — Saved. Shown in the Record sheet right after a save (over the
 * steps, fading in over motion.expand), until one of its two buttons
 * closes the sheet: Back to home, or See this record (2c).
 *
 * It reads the saved cup, its number and Taste DNA, and shows one of two
 * pages, both drawn from the cup's stored dna_change (never recomputed):
 *   first     `first`, the Record sheet's own answer at the save
 *             (RecordDraft: no cup was logged before it): FirstCupSaved
 *             (phase-2 saved-ab). Nothing else decides it (not the shelf,
 *             not Welcome, not Taste DNA).
 *   every other cup  DailySaved (phase-2 saved-daily, 2026-12-18): "Cup
 *             saved.", the cup's summary and the profile, in its eight
 *             cases (no reading yet, a first reading, changes or none).
 *             It replaces the "Noted." page (Round 21, 23e / 23f), its
 *             change sentence and its "stays where it was" line.
 * Both wait for the system's Reduce Motion answer before they show, since
 * they play once. The stamp's sheet (15b) opens over either, here.
 *
 * preview (development only, Profile's dev row): { cup, n, dna, first }
 * shown as if just saved, read from nothing and written nowhere.
 */
const expandEasing = Easing.bezier(...motion.expand.controlPoints);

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
  const showFirst = preview ? preview.first : first;
  const Page = showFirst ? FirstCupSaved : DailySaved;

  return (
    <Reanimated.View style={[styles.fill, fadeStyle]}>
      {data && reduce != null ? (
        <Page
          cup={data.cup}
          n={data.n}
          dna={data.dna}
          change={change}
          still={reduce}
          onHome={onHome}
          onSeeRecord={onSeeRecord}
          onStamp={() => setInfo(true)}
        />
      ) : null}
      <DnaInfoSheet visible={info} dna={data?.dna} onClose={() => setInfo(false)} />
    </Reanimated.View>
  );
}

const styles = StyleSheet.create({
  fill: {
    flex: 1,
  },
});
