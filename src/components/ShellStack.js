import { useEffect, useRef, useState } from 'react';
import AddBagScreen from '../screens/AddBagScreen';
import AddGearScreen from '../screens/AddGearScreen';
import CoffeeStatsScreen from '../screens/CoffeeStatsScreen';
import CupRecordScreen from '../screens/CupRecordScreen';
import DnaBuiltScreen from '../screens/DnaBuiltScreen';
import LicencesScreen from '../screens/LicencesScreen';
import NotificationScreen from '../screens/NotificationScreen';
import NotificationsScreen from '../screens/NotificationsScreen';
import EditBagScreen from '../screens/EditBagScreen';
import EditCupScreen from '../screens/EditCupScreen';
import EditGearScreen from '../screens/EditGearScreen';
import FinishedBagsScreen from '../screens/FinishedBagsScreen';
import GearBeansScreen from '../screens/GearBeansScreen';
import SavedPreviewScreen from '../screens/SavedPreviewScreen';
import TasteDnaScreen from '../screens/TasteDnaScreen';
import TipScreen from '../screens/TipScreen';
import { ScreenBackdropContext } from '../screens/ScreenFrame';
import { cupTitle } from '../constants/cups';
import { onCloseStackRequest, onPushRequest, requestCloseCup, requestNotice } from '../navigation';
import PushedScreen from './PushedScreen';
import RecordsSearch from './RecordsSearch';

/**
 * Screens pushed over the tabs AND the bottom bar (AppShell mounts this after
 * FooterNav): the mocks of 3d (My beans; 17c / 17d since Round 14), 3c (Add a bag), 3a (Add gear) and
 * 11a (Edit cup) draw no bar, and their footer buttons sat under it
 * (device, 2026-10-13). Since 2026-11-12 every 2c is here too, over the bar (Uryu). Screens
 * ask with requestPush({ name, ... }) (navigation.js).
 *
 * A screen is pushed at most once (a quick double tap pushed 'addBag' twice,
 * 2026-10-13) — the same screen of the same thing: two bag pages can stack
 * (a bag page, its cups' search, another bag; Design Round 15) — unless
 * that one is already leaving: a screen is marked
 * leaving the moment Back or a swipe commits, so a tap on "Manage my beans"
 * while 3d is still sliding out opens a new 3d (on device 2026-10-14 that
 * tap was swallowed). Each entry has its own key and pops itself by it.
 *   shelf     Beans & gear, 17c / 17d ({ side: 'beans' | 'gear' }; Round
 *             14 merged 3b and 3d), from Home's "See all beans & gear" and
 *             Profile's My beans / My gear
 *   addBag    3c — after adding, lands on the beans side (2026-10-12): Gear &
 *             beans goes under it if not there yet, then it slides out
 *   finished  3f, from the beans side's foot
 *   editBag   3g, the bag page ({ bag }), from a bean card or a search
 *             result; a delete returns with 13b's notice
 *   addGear   3a
 *   editGear  3e, the gear page ({ gear }), from a gear row or a search
 *             result; a removal returns with 13b's notice ("‹name› removed.")
 *   cup       2c ({ id }), from Records' rows and its search, 5c's "See
 *             this record", Home's recently sipped (Uryu, 2026-11-12: no
 *             global bar on the record page), and a bag or gear page's cup
 *             rows or the search opened from them (Design Round 15, 19a)
 *   search    search with a block ({ filter }): a bag or gear page's "All N
 *             cups ›" (19a), in the archive's shape (18e)
 *   editCup   11a ({ cup }); a delete also closes the cup (in Records, or
 *             the pushed one) and shows 13b's notice ("‹title› deleted.")
 *   dna       8f, from Profile and 2c's "Feeds my taste DNA"
 *   dnaBuilt  8g, from 8f's footer, 6b's row on Profile and 15b's way on
 *             (Home's and 8f's; not 5c's)
 *   licences  6c's Licences, from Profile's Legal block
 *   tips      6c's Buy me a coffee (phase-2 coffee-tips-classic,
 *             2026-12-17), from Profile's Support & feedback block
 *   notifications  7a, from Home's bell (BellButton; 23b, Round 26 C1)
 *   notification   7b ({ id, order }: the notice and 7a's order), from 7a
 *   stats     Coffee stats, from Home's stats panel (phase-2 coffee-stats-
 *             periods, 2026-12-16); its cups open 2c over it
 */
/** What a pushed screen shows: one bag's page and another's are two screens. */
const subject = (e) => e.bag?.id ?? e.gear?.id ?? e.cup?.id ?? e.id ?? (e.filter ? `${e.filter.type}:${e.filter.value}` : null);
const sameScreen = (a, b) => a.name === b.name && subject(a) === subject(b);

export default function ShellStack() {
  const [stack, setStack] = useState([]);
  const nextKey = useRef(0);
  const push = (entry) =>
    setStack((s) => (s.some((e) => sameScreen(e, entry) && !e.leaving) ? s : [...s, { ...entry, key: (nextKey.current += 1) }]));
  const leaving = (key) => setStack((s) => s.map((e) => (e.key === key ? { ...e, leaving: true } : e)));
  const popKey = (key) => setStack((s) => s.filter((e) => e.key !== key));
  useEffect(() => onPushRequest(push), []);
  // 7b's action to a tab (Round 26 B4): every pushed screen goes at once.
  // TODO: no slide-out; the tab simply shows. Polish if it reads abrupt on device.
  useEffect(() => onCloseStackRequest(() => setStack([])), []);

  const render = (entry, goBack, guardLeave) => {
    switch (entry.name) {
      case 'shelf':
        return (
          <GearBeansScreen
            side={entry.side}
            onBack={goBack}
            onAddGear={() => push({ name: 'addGear' })}
            onEditGear={(gear) => push({ name: 'editGear', gear })}
            onAddBag={() => push({ name: 'addBag' })}
            onFinished={() => push({ name: 'finished' })}
            onEditBag={(bag) => push({ name: 'editBag', bag })}
          />
        );
      case 'editBag':
        return (
          <EditBagScreen
            bag={entry.bag}
            onBack={goBack}
            guardLeave={guardLeave}
            onDeleted={(name) => {
              popKey(entry.key);
              requestNotice({ name });
            }}
          />
        );
      case 'finished':
        return <FinishedBagsScreen onBack={goBack} />;
      case 'addGear':
        return <AddGearScreen onBack={goBack} guardLeave={guardLeave} />;
      case 'editGear':
        return (
          <EditGearScreen
            gear={entry.gear}
            onBack={goBack}
            guardLeave={guardLeave}
            onRemoved={(name) => {
              popKey(entry.key);
              requestNotice({ name, verb: 'removed' });
            }}
          />
        );
      case 'cup':
        return <CupRecordScreen id={entry.id} onBack={goBack} onEdit={(cup) => push({ name: 'editCup', cup })} />;
      case 'search':
        return <RecordsSearch filter={entry.filter} autoFocus={false} onCancel={goBack} onOpenCup={(id) => push({ name: 'cup', id })} />;
      case 'dna':
        return <TasteDnaScreen onBack={goBack} />;
      case 'dnaBuilt':
        return <DnaBuiltScreen onBack={goBack} />;
      case 'licences':
        return <LicencesScreen onBack={goBack} />;
      // Development only (Profile's dev row): 5c for made-up cups.
      case 'savedPreview':
        return <SavedPreviewScreen onBack={goBack} />;
      case 'tips':
        return <TipScreen onBack={goBack} />;
      case 'notifications':
        return <NotificationsScreen onBack={goBack} onOpen={(id, order) => push({ name: 'notification', id, order })} />;
      case 'stats':
        return <CoffeeStatsScreen scope={entry.scope} onBack={goBack} onOpenCup={(id) => push({ name: 'cup', id })} />;
      case 'notification':
        return <NotificationScreen id={entry.id} order={entry.order} onBack={goBack} />;
      case 'addBag':
        return (
          <AddBagScreen
            prefill={entry.prefill}
            onBack={goBack}
            guardLeave={guardLeave}
            onAdded={() => {
              setStack((s) => (s.some((e) => e.name === 'shelf' && !e.leaving) ? s : [{ name: 'shelf', side: 'beans', key: (nextKey.current += 1) }, ...s]));
              // Added: nothing left to discard (the leave guard, Uryu 2026-11-26).
              goBack({ force: true });
            }}
          />
        );
      case 'editCup':
        return (
          <EditCupScreen
            cup={entry.cup}
            onBack={goBack}
            guardLeave={guardLeave}
            onDeleted={() => {
              requestCloseCup();
              // This 11a, and the pushed 2c it was opened from, if any.
              setStack((s) => s.filter((e) => e.key !== entry.key && !(e.name === 'cup' && e.id === entry.cup.id)));
              requestNotice({ name: cupTitle(entry.cup).title });
            }}
          />
        );
      default:
        return null;
    }
  };

  return (
    <ScreenBackdropContext.Provider value={false}>
      {stack.map((entry) => (
        <PushedScreen key={entry.key} onLeave={() => leaving(entry.key)} onBack={() => popKey(entry.key)}>
          {(goBack, guardLeave) => render(entry, goBack, guardLeave)}
        </PushedScreen>
      ))}
    </ScreenBackdropContext.Provider>
  );
}
