import { useEffect, useRef, useState } from 'react';
import { Keyboard, StyleSheet, View } from 'react-native';
import { useDatabase } from '../data/DatabaseProvider';
import { countOwnRecords, getSetupStep, isSetupDone, markSetupDone, onShelfChanged, setSetupStep } from '../data/repository';
import { onFirstSetupRequest, requestShell } from '../navigation';
import AddBagScreen from '../screens/AddBagScreen';
import AddGearScreen from '../screens/AddGearScreen';
import { ScreenBackdropContext } from '../screens/ScreenFrame';
import WelcomeScreen from '../screens/WelcomeScreen';
import { color } from '../theme/tokens';
import GrainTexture from './base/GrainTexture';
import PushedScreen from './PushedScreen';

/**
 * First setup, over the whole app while settings.setup_done is 0. Welcome
 * is the base; the two shelf steps are pushed over it, so Back and the edge
 * swipe go back a step as everywhere. "First cup first" (phase-2
 * first-run-shelf, 2026-12-18; replaces Design Round 30's 36a–36e and
 * 40a–40c): Welcome's primary logs a cup, the shelf is an offer.
 *
 *   Welcome  Log my first cup → Home, the Record sheet open (5a; no gear or
 *            bag needed; cancelling leaves Home) ·
 *            Set up my shelf → gear ·
 *            Explore the app → Home ·
 *            New phone? Restore a backup (only while the app is empty)
 *   gear     Save & continue / Continue (without gear) → bag ·
 *            Back → Welcome. No Skip setup (first-run-shelf)
 *   bag      Save bag / Add later → Home, no sheet · Back → gear
 *
 * setup_done becomes 1 on every way out: Log my first cup, Explore the app,
 * the bag step's Save bag or Add later, or a restore (backupFormat.ts
 * copyInto writes it; the shelf's change signal tells this host to leave,
 * and Restore's "All back." sheet stays over Home). Never shown again
 * (outside development): the steps are ordinary screens in the app.
 *
 * Quitting mid-setup is not a way out (Round 30 A3): reaching the bag step
 * stores it (device.setup_step), and a relaunch opens there, the gear step
 * under it for Back. Gear saved before Back from the bag shows "On your
 * shelf" there and is not written again (AddGearScreen).
 *
 * Left out on purpose (Uryu, 2026-11-21; first-run-shelf): no questionnaire,
 * sign-up, tutorial, permission prompt or celebration. Nothing reads
 * coffee_style or drinks_out in V1, so both stay NULL (schema.ts). The
 * camera asks when a photo is taken.
 *
 * Mounted after ShellStack and before RestoreHost (AppShell), so Restore's
 * sheets open over Welcome; the Record sheet (AddCoffeeOverlay) is mounted
 * after it, over Home once Welcome has gone.
 */
export function FirstSetupHost() {
  const db = useDatabase();
  // undefined: not read yet (the ground covers the app, so Home doesn't
  // flash first); null: setup done; true: showing.
  const [open, setOpen] = useState(undefined);
  // The pushed steps over Welcome: { name: 'gear' | 'bag', key }.
  const [stack, setStack] = useState([]);
  // Welcome's restore row: only while the app is empty (Round 30 A2).
  const [empty, setEmpty] = useState(false);
  // Cups already logged (the development re-run): the primary reads "Log a cup".
  const [cups, setCups] = useState(0);
  const nextKey = useRef(0);
  const entry = (name) => ({ name, key: (nextKey.current += 1) });

  useEffect(() => {
    let alive = true;
    Promise.all([isSetupDone(db), getSetupStep(db)]).then(
      ([done, step]) => {
        if (!alive) return;
        if (!done && step === 'bag') setStack([entry('gear'), entry('bag')]);
        setOpen(done ? null : true);
      },
      (error) => {
        // Setup can't be read: let the app open rather than block it.
        console.error('[setup] could not read setup_done', error);
        if (alive) setOpen(null);
      }
    );
    return () => {
      alive = false;
    };
  }, [db]);

  // Development: Profile's dev row shows it again, from Welcome.
  useEffect(
    () =>
      onFirstSetupRequest(() => {
        setStack([]);
        setOpen(true);
      }),
    []
  );

  // While showing: whether the app is empty (the restore row), and whether a
  // restore from Welcome marked setup done (copyInto), then leave. A bag or
  // gear saved by the steps signals too, with setup_done still 0.
  useEffect(() => {
    if (!open) return undefined;
    const check = () =>
      Promise.all([isSetupDone(db), countOwnRecords(db)]).then(
        ([done, own]) => {
          setEmpty(own.cups + own.bags + own.gear + own.places === 0);
          setCups(own.cups);
          if (!done) return;
          setStack([]);
          setOpen(null);
        },
        (error) => console.error('[setup] could not read', error)
      );
    check();
    return onShelfChanged(check);
  }, [db, open]);

  const push = (name) => setStack((s) => (s.some((e) => e.name === name && !e.leaving) ? s : [...s, entry(name)]));
  const leaving = (key) => setStack((s) => s.map((e) => (e.key === key ? { ...e, leaving: true } : e)));
  const popKey = (key) => setStack((s) => s.filter((e) => e.key !== key));

  const toBag = () => {
    // Gear's search may have had the keyboard; the bag step opens without it.
    Keyboard.dismiss();
    setSetupStep(db, 'bag').catch((error) => console.error('[setup] could not keep the step', error));
    push('bag');
  };

  // Every way out: setup done, Home; `record` opens the Record sheet over it.
  const finish = async (record = false) => {
    try {
      await markSetupDone(db);
    } catch (error) {
      // Only costs Welcome showing again next launch; the shelf is saved.
      console.error('[setup] could not mark setup done', error);
    }
    setStack([]);
    setOpen(null);
    requestShell(record ? { tab: 'home', record: true } : { tab: 'home' });
  };

  if (open === null) return null;
  if (open === undefined) {
    return (
      <View style={[StyleSheet.absoluteFill, styles.cover]}>
        <GrainTexture />
      </View>
    );
  }

  return (
    <View style={[StyleSheet.absoluteFill, styles.cover]}>
      <WelcomeScreen onLogCup={() => finish(true)} onSetUp={() => push('gear')} onExplore={() => finish()} restore={empty} cupsLogged={cups > 0} />
      <ScreenBackdropContext.Provider value={false}>
        {stack.map((e) => (
          <PushedScreen key={e.key} onLeave={() => leaving(e.key)} onBack={() => popKey(e.key)}>
            {(goBack, guardLeave) =>
              e.name === 'gear' ? (
                <AddGearScreen guardLeave={guardLeave} onBack={goBack} setup={{ step: 1, onNext: toBag }} />
              ) : (
                <AddBagScreen
                  guardLeave={guardLeave}
                  onBack={(options) => {
                    // Back to the gear step: a relaunch starts there too.
                    setSetupStep(db, null).catch(() => {});
                    goBack(options);
                  }}
                  onAdded={() => finish()}
                  setup={{ step: 2, onLater: () => finish() }}
                />
              )
            }
          </PushedScreen>
        ))}
      </ScreenBackdropContext.Provider>
    </View>
  );
}

const styles = StyleSheet.create({
  cover: {
    backgroundColor: color.surface.ground,
  },
});
