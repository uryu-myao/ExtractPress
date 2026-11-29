import { useEffect, useMemo, useRef, useState } from 'react';
import { StyleSheet, View, useWindowDimensions } from 'react-native';
import Reanimated, { Easing, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { scheduleOnUI } from 'react-native-worklets';
import AddCoffeeOverlay from './components/AddCoffeeOverlay';
import { DnaInfoHost } from './components/DnaInfoSheet';
import { FirstSetupHost } from './components/FirstSetup';
import { SortSheetHost } from './components/SortSheet';
import { onShellRequest, requestOpenCup, requestTabLeave, requestTabReset, requestTabTop } from './navigation';
import GrainTexture from './components/base/GrainTexture';
import FooterNav, { useFooterHeight } from './components/FooterNav';
import Notice from './components/Notice';
import { ResetDnaHost } from './components/ResetDnaSheet';
import { RestoreHost } from './components/RestoreSheet';
import ShellStack from './components/ShellStack';
import { TAB_SWITCH, shownOf } from './components/tabFade';
import { NotificationsHost } from './data/notifications';
import { TABS } from './constants/navigation';
import { SCREEN_COMPONENTS } from './screens';
import { FooterBandContext, ScreenBackdropContext } from './screens/ScreenFrame';
import { color } from './theme/tokens';

const PAGES = TABS.map((t) => t.key);

/**
 * Tab shell. Safe-area insets are handled where the design measures them:
 * ScreenFrame at the top, FooterNav at the bottom — so no SafeAreaView here.
 * The overlay is the last child, so it covers the bar; it sits outside the
 * pager, so swiping inside it never pages.
 *
 * The three tab screens sit side by side in a horizontal ScrollView (Home →
 * Records → Profile; Try next left the bar 2026-11-08), **switched by the tab bar only**: swiping
 * between tabs was removed (2026-10-07) so the horizontal gesture stays free
 * for tabs inside a screen, and for horizontal controls such as the taste
 * axis. The ScrollView is kept, with scrolling disabled, because it keeps
 * every screen mounted (scroll position, collapse state) and its offset still
 * drove FooterNav's active state (until 2026-11-28).
 *
 * A footer tap dissolves the page shown into the next one (motion.tabSwitch,
 * 170ms; Planner, 2026-11-28; tabFade.js): the ScrollView still jumps to the
 * new page at once (animated scrolling would pass through the page between),
 * and for the dissolve the page left is moved back over the screen with a
 * transform while it fades out, the new one fading in where it is. Layout,
 * scroll offsets and collapse states are untouched. The same state drives
 * the bar's active mark. Leaving a tab is announced (requestTabLeave) once
 * the dissolve is over, so Records' search closing or Home's reload never
 * shows on a page fading out; coming back before then cancels it.
 * TODO: the pager ScrollView now only keeps the pages mounted and placed;
 * its role is to be tidied (design/todo.md T-20).
 *
 * One ground + dot texture sits behind the pager (ScreenBackdropContext), so
 * the texture stays put while pages slide over it.
 *
 * The bottom bar stays put (decided on device, 2026-10-12: it no longer hides
 * on scroll; design-system.md §9 Bottom bar).
 */
export default function AppShell() {
  const { width } = useWindowDimensions();
  const [activeTab, setActiveTab] = useState('home');
  const [showAddCoffee, setShowAddCoffee] = useState(false);
  // The bag or gear a page's "Log a cup with it" logs with (null: the shelf's defaults).
  const [recordPreset, setRecordPreset] = useState(null);
  const openRecord = (preset = null) => {
    setRecordPreset(preset);
    setShowAddCoffee(true);
  };
  const pager = useRef(null);
  // The dissolve's state (tabFade.js): Home shown, nothing in flight.
  const fade = useSharedValue({ from: 0, to: 0, start: 0 });
  const progress = useSharedValue(1);
  const pageWidth = useSharedValue(width);
  useEffect(() => {
    pageWidth.value = width;
  }, [pageWidth, width]);
  // Leaving a tab is announced after the dissolve: one timer per tab left.
  const leaving = useRef({});
  // The last footer tap, for the double tap.
  const lastTap = useRef({ key: null, at: 0 });

  // A footer tap dissolves into the page (see the top of this file).
  const selectTab = (key) => {
    const prev = activeRef.current;
    // Two quick taps on one icon: its page back to the top (iOS's convention).
    const now = Date.now();
    const twice = lastTap.current.key === key && now - lastTap.current.at < DOUBLE_TAP_MS;
    lastTap.current = twice ? { key: null, at: 0 } : { key, at: now };
    if (twice) requestTabTop(key);
    // Pressing the tab that is already showing returns it to its root.
    if (key === prev) {
      requestTabReset(key);
      return;
    }
    // Back before the last leave was announced: it never left.
    if (leaving.current[key]) {
      clearTimeout(leaving.current[key]);
      delete leaving.current[key];
    }
    const from = PAGES.indexOf(prev);
    const to = PAGES.indexOf(key);
    scheduleOnUI(() => {
      'worklet';
      // The page left starts from how visible it is now (mid-dissolve, less than 1).
      const start = fade.value.to === from ? progress.value : 1;
      fade.value = { from, to, start };
      progress.value = 0;
      progress.value = withTiming(1, { duration: TAB_SWITCH.duration, easing: switchEasing });
    });
    activeRef.current = key;
    setActiveTab(key);
    pager.current?.scrollTo({ x: to * width, animated: false });
    clearTimeout(leaving.current[prev]);
    leaving.current[prev] = setTimeout(() => {
      delete leaving.current[prev];
      requestTabLeave(prev);
    }, TAB_SWITCH.duration);
  };

  // Screens ask for a tab or the Record sheet (navigation.js).
  useEffect(
    () =>
      onShellRequest(({ tab, record }) => {
        if (tab) selectTab(tab);
        // { record: true }, or { record: { bag } | { brewer } | { grinder } }.
        if (record) openRecord(record === true ? null : record);
      }),
    // selectTab reads the latest width through its closure; re-subscribe with it.
    [width]
  );

  // Keep the current page if the width changes.
  const activeRef = useRef(activeTab);
  activeRef.current = activeTab;
  useEffect(() => {
    pager.current?.scrollTo({ x: PAGES.indexOf(activeRef.current) * width, animated: false });
  }, [width]);

  // Memoised so a tab switch (setActiveTab) re-renders the bar and the
  // pages' wrappers, not the screens themselves.
  const screens = useMemo(
    () =>
      PAGES.map((key) => {
        const Screen = SCREEN_COMPONENTS[key];
        return <Screen key={key} />;
      }),
    []
  );

  const bandHeight = useFooterHeight();
  return (
    <View style={styles.container}>
      <GrainTexture />
      <ScreenBackdropContext.Provider value={false}>
        <>
          {/* The pager runs to the screen's edge (Uryu, 2026-11-17; it ended at
              the bar's band, Design Round 23): pages show through the gaps
              around the bar's pieces, and each scroll page ends with the
              band's height of room (FooterBandContext), so its last row
              scrolls clear of the bar. */}
          <FooterBandContext.Provider value={bandHeight}>
          <Reanimated.ScrollView ref={pager} horizontal scrollEnabled={false} showsHorizontalScrollIndicator={false} keyboardShouldPersistTaps="handled">
            {PAGES.map((key, i) => (
              <TabPage key={key} index={i} width={width} active={key === activeTab} fade={fade} progress={progress} pageWidth={pageWidth}>
                {screens[i]}
              </TabPage>
            ))}
          </Reanimated.ScrollView>
          </FooterBandContext.Provider>
        </>
      </ScreenBackdropContext.Provider>
      <FooterNav activeTab={activeTab} fade={fade} progress={progress} onTabPress={selectTab} onAddPress={() => openRecord()} />
      {/* 3d / 3c / 3a / 11a, pushed over the tabs and the bar (their mocks have none). */}
      <ShellStack />
      {/* Bag reminders: kept in step with the shelf; a tapped one opens its bag. After ShellStack, so a launch tap finds it listening. */}
      <NotificationsHost />
      {/* 13b: "‹cup› deleted." above the bar, over Records. */}
      <Notice />
      {/* 15b: Home's Taste DNA stamp opens its sheet over the tabs and the bar. */}
      <DnaInfoHost />
      {/* 2b: Records' filter button opens Sort & group over the tabs and the bar. */}
      <SortSheetHost />
      {/* 8a / 8c / 8o first setup, over everything while setup_done is 0;
          before RestoreHost, so Welcome's "Restore a backup" opens over it. */}
      <FirstSetupHost />
      {/* 6b's Restore from a backup: its sheets over the tabs and the bar. */}
      <RestoreHost />
      {/* 6b's Reset my taste DNA: its confirmation over the tabs and the bar. */}
      <ResetDnaHost />
      <AddCoffeeOverlay
        visible={showAddCoffee}
        preset={recordPreset}
        onClose={() => setShowAddCoffee(false)}
        // 5c's buttons: Home, or the saved cup's record (2c) in Records.
        onNavigate={({ tab, cupId }) => {
          selectTab(tab);
          if (cupId != null) requestOpenCup(cupId);
        }}
      />
    </View>
  );
}

const switchEasing = Easing.bezier(...TAB_SWITCH.controlPoints);

/** Two taps on one footer icon within this count as a double tap (iOS's own window is about this). */
const DOUBLE_TAP_MS = 300;

/**
 * One tab's page in the pager: its opacity is how shown it is (tabFade.js);
 * while it fades out, it is moved back over the screen (the ScrollView has
 * already jumped to the next page). Only the tab shown takes touches, so a
 * page fading out can't catch a tap.
 */
function TabPage({ index, width, active, fade, progress, pageWidth, children }) {
  const style = useAnimatedStyle(() => {
    const { from, to } = fade.value;
    const leavingPage = index === from && index !== to && progress.value < 1;
    return {
      opacity: shownOf(index, fade, progress),
      transform: [{ translateX: leavingPage ? (to - from) * pageWidth.value : 0 }],
    };
  });
  return (
    <Reanimated.View pointerEvents={active ? 'auto' : 'none'} style={[{ width }, style]}>
      {children}
    </Reanimated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: color.surface.ground,
  },
});
