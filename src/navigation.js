/**
 * Cross-screen requests that do not fit the tab state. AppShell owns the tabs
 * and the Record sheet; screens ask through here.
 *   requestOpenCup(id)   Records opens one cup (2c) — 5c's "See this record",
 *                        Home's recently sipped rows
 *   requestShell(req)    AppShell: { tab } switches tab, { record: true }
 *                        opens the Record sheet (1b "Record a coffee");
 *                        { record: { bag } | { brewer } | { grinder } }
 *                        opens it with that preselected (a bag or gear
 *                        page's "Log a cup with it", Design Round 15)
 *   requestPush(entry)   ShellStack pushes a screen over everything, the
 *                        bottom bar included: { name: 'shelf', side } |
 *                        { name: 'addBag' | 'addGear' } from Home, { name: 'editCup', cup } from 2c,
 *                        { name: 'editBag', bag } | { name: 'editGear', gear } from search,
 *                        { name: 'cup', id } | { name: 'search', filter } from a bag / gear page,
 *                        { name: 'dna' } (8f) from Profile and 2c,
 *                        { name: 'dnaBuilt' } (8g) from 8f, Profile and 15b,
 *                        { name: 'licences' } (6c) from Profile,
 *                        { name: 'notifications' } (7a) from Home's bell
 *                        { name: 'stats', scope? } (Coffee stats) from Home's stats panel (Month), Profile's Coffee stats row (scope 'all')
 *   requestCloseCup()    Records closes its open cup (after a delete in 11a)
 *   requestNotice(text)  AppShell shows 13b's one-line notice above the bar
 *   requestDnaInfo(dna)  AppShell shows 15b's Taste DNA info sheet over the
 *                        tabs and the bar (Home's stamp)
 *   requestSortSheet(r)  AppShell shows 2b over the tabs and the bar (2a's
 *                        filter button): { sort, group, onApply }
 *   requestRestore()     AppShell runs Restore from a backup: the file
 *                        picker, then its sheets (6b's row, Design Round 23)
 *   requestFirstSetup()  AppShell shows first setup again (development only)
 *   requestResetDna()    AppShell asks Reset my taste DNA's confirmation
 *                        over the tabs and the bar (6b's row)
 *   requestCloseStack()  ShellStack drops every pushed screen, so a tab shows
 *                        (7b's action to Records or Profile, Round 26 B4)
 */
const cupListeners = new Set();
const shellListeners = new Set();

export function requestOpenCup(id) {
  cupListeners.forEach((l) => l(id));
}

export function onOpenCupRequest(listener) {
  cupListeners.add(listener);
  return () => cupListeners.delete(listener);
}

const pushListeners = new Set();
const closeListeners = new Set();

export function requestPush(entry) {
  pushListeners.forEach((l) => l(entry));
}

export function onPushRequest(listener) {
  pushListeners.add(listener);
  return () => pushListeners.delete(listener);
}

export function requestCloseCup() {
  closeListeners.forEach((l) => l());
}

export function onCloseCupRequest(listener) {
  closeListeners.add(listener);
  return () => closeListeners.delete(listener);
}

const noticeListeners = new Set();

/** { name, verb? } — "‹name› ‹verb›." (verb: 'deleted' by default; 'reopened' after 3f's Reopen, 'reset' after 6b's Reset). */
export function requestNotice(notice) {
  noticeListeners.forEach((l) => l(notice));
}

export function onNoticeRequest(listener) {
  noticeListeners.add(listener);
  return () => noticeListeners.delete(listener);
}

const dnaInfoListeners = new Set();

export function requestDnaInfo(dna) {
  dnaInfoListeners.forEach((l) => l(dna));
}

export function onDnaInfoRequest(listener) {
  dnaInfoListeners.add(listener);
  return () => dnaInfoListeners.delete(listener);
}

const sortSheetListeners = new Set();

export function requestSortSheet(request) {
  sortSheetListeners.forEach((l) => l(request));
}

export function onSortSheetRequest(listener) {
  sortSheetListeners.add(listener);
  return () => sortSheetListeners.delete(listener);
}

const setupListeners = new Set();

/** Development only (Profile's dev row): AppShell shows first setup (8a) again. */
export function requestFirstSetup() {
  setupListeners.forEach((l) => l());
}

export function onFirstSetupRequest(listener) {
  setupListeners.add(listener);
  return () => setupListeners.delete(listener);
}

const restoreListeners = new Set();

export function requestRestore() {
  restoreListeners.forEach((l) => l());
}

export function onRestoreRequest(listener) {
  restoreListeners.add(listener);
  return () => restoreListeners.delete(listener);
}

export function requestShell(request) {
  shellListeners.forEach((l) => l(request));
}

export function onShellRequest(listener) {
  shellListeners.add(listener);
  return () => shellListeners.delete(listener);
}

/**
 * A tab's icon pressed while that tab is already showing: the tab returns to
 * its root (iOS's convention) — Records closes an open cup.
 */
const tabResetListeners = new Set();

export function requestTabReset(tab) {
  tabResetListeners.forEach((l) => l(tab));
}

export function onTabReset(listener) {
  tabResetListeners.add(listener);
  return () => tabResetListeners.delete(listener);
}

/**
 * A tab's icon tapped twice quickly (iOS's convention; Uryu, 2026-11-29):
 * the tab's page scrolls back to its top, animated. Home, Records (its list,
 * or its search while open) and Profile listen.
 */
const tabTopListeners = new Set();

export function requestTabTop(tab) {
  tabTopListeners.forEach((l) => l(tab));
}

export function onTabTop(listener) {
  tabTopListeners.add(listener);
  return () => tabTopListeners.delete(listener);
}

/**
 * Another tab was chosen: `tab` is the one being left. Records closes its
 * search then, so coming back shows the list (Uryu, 2026-10-28). Sent as
 * the switch happens, so the page is back to its list before it shows again.
 */
const tabLeaveListeners = new Set();

export function requestTabLeave(tab) {
  tabLeaveListeners.forEach((l) => l(tab));
}

export function onTabLeave(listener) {
  tabLeaveListeners.add(listener);
  return () => tabLeaveListeners.delete(listener);
}

const resetDnaListeners = new Set();

export function requestResetDna() {
  resetDnaListeners.forEach((l) => l());
}

export function onResetDnaRequest(listener) {
  resetDnaListeners.add(listener);
  return () => resetDnaListeners.delete(listener);
}

const stackCloseListeners = new Set();

export function requestCloseStack() {
  stackCloseListeners.forEach((l) => l());
}

export function onCloseStackRequest(listener) {
  stackCloseListeners.add(listener);
  return () => stackCloseListeners.delete(listener);
}
