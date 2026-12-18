import { useContext } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { trimToLineHeight } from '../components/HomeStats';
import RestoreRow from '../components/RestoreRow';
import { useSetupSize } from '../components/SetupFrame';
import Button from '../components/base/Button';
import Glyph from '../components/base/Glyph';
import GrainTexture from '../components/base/GrainTexture';
import Text from '../components/base/Text';
import TextLink from '../components/base/TextLink';
import { color, component, layout, state, textStyle } from '../theme/tokens';
import { ScreenBackdropContext } from './ScreenFrame';

const W = component.welcome;
const ART = require('../../assets/welcome/b1-welcome-a.png');

/**
 * 8a — Welcome, the first launch's first screen (phase-2 first-run-shelf,
 * Welcome A, 2026-12-18; replaces 36a / 36e and welcome-abc). "First cup
 * first": the primary logs a cup, the shelf is an offer under it. It says
 * what the app does and that nothing leaves the phone, and asks nothing.
 *
 * Top to bottom (the board):
 *   EXTRACT PRESS    brandCaps, accent; on its row at the right "Explore the
 *                    app" (TextLink): Home, setup done
 *   the art          b1-welcome-a (assets/welcome), contain, centred, no
 *                    frame, tint or motion; at most 386 × 228 (335 wide
 *                    compact), never wider than the column
 *   the title        "Discover your / taste in coffee." in two serif lines
 *                    (welcomeTitle), each its own Text: iOS drops a serif
 *                    line height under 1.3 em, so each line's box is
 *                    trimmed to the board's (trimToLineHeight). One header
 *                    for VoiceOver
 *   the lead         "Rate a cup and note what you taste. / Over time, your
 *                    Taste DNA shows what you enjoy." (welcomeLead; body
 *                    compact)
 *   the privacy line the lock and "No account needed. Your records stay on
 *                    your phone." (smallLine, muted; finePrint narrow)
 *   LOG MY FIRST CUP the primary: Home and the Record sheet (5a), setup
 *                    done. "Log a cup" when cups are already logged (the
 *                    development re-run)
 *   Set up my shelf  a row with the shelf glyph, "Add beans and gear to fill
 *                    in future cups faster." and the chevron: the gear
 *                    step, then the bag
 *   New phone? Restore a backup
 *                    RestoreRow, only while the app is empty (Round 23 C3,
 *                    Round 30 A2: restore works only then)
 * The art, the title, the lead and the privacy line are centred in the room
 * between the top row and the actions. A short screen (the SE's 667)
 * scrolls instead of squeezing.
 */
export default function WelcomeScreen({ onLogCup, onSetUp, onExplore, restore, cupsLogged = false }) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const { compact, narrow } = useSetupSize();
  const ownBackdrop = useContext(ScreenBackdropContext);
  const artWidth = Math.min(compact ? W.art.maxWidthCompact : W.art.maxWidth, width - 2 * layout.gutter);
  const titleVariant = compact ? 'welcomeTitleCompact' : 'welcomeTitle';
  const trim = trimToLineHeight(textStyle[titleVariant]);
  const title = ['Discover your', 'taste in coffee.'];

  return (
    <View style={[styles.screen, ownBackdrop && styles.ground]}>
      {ownBackdrop ? <GrainTexture /> : null}
      <ScrollView
        contentContainerStyle={[styles.page, { paddingTop: insets.top, paddingBottom: Math.max(insets.bottom, compact ? W.bottomCompact : W.bottom) }]}
        showsVerticalScrollIndicator={false}
        alwaysBounceVertical={false}>
        <View style={[styles.top, { height: compact ? W.top.heightCompact : W.top.height }]}>
          <Text variant="brandCaps" color="accent">
            Extract Press
          </Text>
          <TextLink label="Explore the app" onPress={onExplore} />
        </View>

        <View style={[styles.pitch, compact ? styles.pitchCompact : null]}>
          <Image source={ART} style={{ width: artWidth, height: artWidth / W.art.aspect }} resizeMode="contain" accessible={false} />
          <View accessible accessibilityRole="header" accessibilityLabel={title.join(' ')} style={{ marginTop: compact ? W.titleTopCompact : W.titleTop }}>
            {title.map((line) => (
              <Text key={line} variant={titleVariant} color="primary" style={[styles.centred, { marginVertical: trim }]}>
                {line}
              </Text>
            ))}
          </View>
          <Text variant={compact ? 'body' : 'welcomeLead'} color="secondary" style={[styles.centred, styles.lead, { marginTop: compact ? W.leadTopCompact : W.leadTop }]}>
            {'Rate a cup and note what you taste.\nOver time, your Taste DNA shows what you enjoy.'}
          </Text>
          <View style={[styles.privacy, { marginTop: compact ? W.privacyTopCompact : W.privacyTop, gap: narrow ? W.privacyGapNarrow : W.privacyGap }]}>
            <Glyph name="lock" token={W.privacyIcon} color={color.icon.muted} />
            <Text variant={narrow || compact ? 'finePrint' : 'smallLine'} color="muted" style={styles.privacyText}>
              No account needed. Your records stay on your phone.
            </Text>
          </View>
        </View>

        <Button label={cupsLogged ? 'Log a cup' : 'Log my first cup'} onPress={onLogCup} />
        <Pressable
          onPress={onSetUp}
          accessibilityRole="button"
          accessibilityLabel="Set up my shelf"
          accessibilityHint="Add beans and gear to fill in future cups faster."
          style={({ pressed }) => [
            styles.shelf,
            {
              marginTop: compact ? W.shelf.topCompact : W.shelf.top,
              marginBottom: restore ? (compact ? W.shelf.bottomCompact : W.shelf.bottom) : 0,
              gap: narrow ? W.shelf.gapNarrow : W.shelf.gap,
            },
            pressed && styles.shelfPressed,
          ]}>
          <Glyph name="shelf" token={W.shelf.icon} color={color.icon.default} />
          <View style={styles.shelfText}>
            <Text variant="entryTitle" color="primary">
              Set up my shelf
            </Text>
            <Text variant={narrow ? 'finePrint' : 'sheetNote'} color="secondary" style={styles.shelfLine}>
              Add beans and gear to fill in future cups faster.
            </Text>
          </View>
          <Glyph name="chevronRight" token={component.chevron.icon} color={component.chevron.color} />
        </Pressable>
        {restore ? <RestoreRow style={styles.restore} /> : null}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  ground: {
    backgroundColor: color.surface.ground,
  },
  page: {
    flexGrow: 1,
    paddingHorizontal: layout.gutter,
  },
  top: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  pitch: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: W.pitch.top,
    paddingBottom: W.pitch.bottom,
  },
  pitchCompact: {
    paddingTop: W.pitch.topCompact,
    paddingBottom: W.pitch.bottomCompact,
  },
  centred: {
    textAlign: 'center',
  },
  lead: {
    maxWidth: W.leadMax,
  },
  privacy: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  privacyText: {
    flexShrink: 1,
  },
  // The row's fill bleeds to the gutter's edge only by its own inset (the board's 2).
  shelf: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: W.shelf.minHeight,
    paddingHorizontal: W.shelf.inset,
  },
  shelfPressed: {
    backgroundColor: state.pressed.row,
  },
  shelfText: {
    flex: 1,
  },
  shelfLine: {
    marginTop: W.shelf.textGap,
  },
  restore: {
    paddingTop: W.restoreTop,
  },
});
