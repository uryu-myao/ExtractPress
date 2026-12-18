import Constants from 'expo-constants';
import * as Device from 'expo-device';
import { useEffect, useRef, useState } from 'react';
import { Alert, Image, Linking, Platform, Pressable, Share, StyleSheet, View, useWindowDimensions } from 'react-native';
import Badge from '../components/base/Badge';
import Chevron from '../components/base/Chevron';
import DashedRule from '../components/base/DashedRule';
import Glyph from '../components/base/Glyph';
import MenuRow from '../components/base/MenuRow';
import Text from '../components/base/Text';
import { trimToLineHeight } from '../components/HomeStats';
import StaleSwitchRow from '../components/StaleSwitchRow';
import { dnaNoneLine } from '../components/TasteDnaCard';
import { BAG_ART } from '../constants/bagArt';
import { GEAR_LIMIT } from '../constants/gear';
import { gearArtOf } from '../constants/gearArt';
import { APP_STORE_ID, PRIVACY_POLICY_URL, SUPPORT_EMAIL, appStoreReviewUrl, appStoreUrl } from '../constants/links';
import { useDatabase } from '../data/DatabaseProvider';
import { shareBackup, shareCupsCsv } from '../data/export';
import {
  OPEN_BAG_LIMIT,
  countGear,
  countOpenBags,
  countOwnRecords,
  countStaleBags,
  loadDnaPage,
  loadProfile,
  onCupsChanged,
  onShelfChanged,
  resetSetupForDev,
} from '../data/repository';
import { onTabTop, requestFirstSetup, requestPush, requestRestore } from '../navigation';
import { color, component, dashed, shape, space, spacing, state, textStyle } from '../theme/tokens';
import ScreenFrame from './ScreenFrame';
import { cupsLabel, dnaSummary, shiftedLabel } from './TasteDnaScreen';

/**
 * 6a — Profile, plan A "flavour first" (design/visual/delivery/phase-2/
 * profile-overview: notes.md, profile-a@3x, profile-full's middle page,
 * profile-375, profile-a-empty / -light / -reset, profile.html's .a; brief
 * of 2026-12-16, Uryu). Plan B is not built. From the top:
 *
 *   header       "Extract Press" over "My profile" (6a's "Edit" leads to 6d,
 *                not built: not shown). At the right, the header's meta:
 *                "Logging since" (labelEyebrow, muted) over the first cup's
 *                local month, "Nov 2026" (displayXs, 22 narrow), its
 *                baseline on the title's. Fades with the eyebrow on
 *                collapse. Hidden with no cups. The weeks count and the old
 *                card's Cups / Bags / Cafés are gone.
 *   My taste DNA one frame, two pressable parts, side by side, never nested
 *                (so a press is one or the other):
 *     upper part → 8f. Head: "My taste DNA", the stamp (a plain Badge, no
 *                ⓘ, no press of its own: no button in a button, Design Round
 *                8), the chevron. Then the summary (dnaSummary's rule, with
 *                `merge`: "Bold bitterness, medium body and sweetness";
 *                tasteSummary, wrapping where it falls, no axis invented),
 *                "Built from N cups · last shifted today" (the shift part
 *                only with a shift). With nothing noted (state 'none': no
 *                cups, cups with no taste yet, or after a reset) the summary
 *                and meta give way to dnaNoneLine, "Rate a cup and note one
 *                taste to start." / "Starting again from Dec 16. …"
 *                The band badges of the old card are gone.
 *                Flavours I pick most: loadDnaPage's flavours (8f's order
 *                and counting window, the reset's included), the first
 *                three, "Peach 4": how many times it was picked. Under a
 *                dashed rule; rule and all hidden with no flavour. Shown
 *                with state 'none' too, when there are words (never from
 *                My words).
 *     Coffee stats row → Coffee stats on All time ({ name: 'stats', scope:
 *                'all' }; Home's panel still opens Month). "13 cups all
 *                time", every cup. Under a divider; hidden with no cups.
 *   My shelf     My beans (B6's drawn bag, BAG_ART.large) "N of 5" (every
 *                bag not finished, sealed included: countOpenBags), with
 *                "2 bags open for 3+ weeks" when bags are stale (freshness
 *                staleOf, 21 days, opened and not finished) → Beans & gear on
 *                beans. My gear (the drawn V60, hario-v60-02) "N of 8" → on
 *                gear. Fixed pictures for the kind, not the user's own.
 *                Then, under a dashed divider, Bag reminders
 *                (StaleSwitchRow, its switch, permission and denied state
 *                as they were; moved here from App). The old caption ("The
 *                shelf is what keeps a log down to 15 seconds.") is gone.
 *   My data      Export my cups (CSV), Export everything (INTERIM, todo.md
 *                T-8), Restore from a backup only on an empty app
 *                (countOwnRecords: cups, bags, gear and places all 0;
 *                Design Round 23, 25e), else the sentence under the block.
 *   Support & feedback  Send feedback (Mail, prefilled with the version,
 *                build, iOS and model; once SUPPORT_EMAIL is set), Buy me a
 *                coffee, Review on App Store and Share the app (once
 *                APP_STORE_ID is known). Out-arrow on a row that leaves the
 *                app (Design Round 26 B5, 28a).
 *   App          Privacy policy (once its URL is set, T-18), Licences; in
 *                development builds (or EXPO_PUBLIC_SETUP_DEV=1) the row
 *                that runs first setup again.
 *   version      "Extract Press 1.0.0 (1)", centred, outside any block (28a).
 *
 * The old Taste DNA block is gone: How my DNA is built is 8f's "How it is
 * built", and Reset my taste DNA is 8f's last row (same row, same sheet).
 *
 * Each section: labelEyebrow heading (muted) over a 2px frame on raised
 * (border.container); its rows press to the frame's edge (state.pressed.row).
 * Values: component.profile (the board's CSS); dividers are
 * divider.hairline, the dashed ones dashed.dividerSoft (the board draws
 * #D8C9BF, hairlineStrong: §1, every divider is hairline).
 */
/**
 * Send feedback's mail (Design Round 26 A6: no 8j, Mail instead). The body
 * starts empty for the user's words; under it, what makes a report usable
 * (Uryu): version and build, iOS, the model. Nothing else: no cups, no notes.
 */
function feedbackMailto(address) {
  const info = [versionLine(Constants.expoConfig), `iOS ${Platform.Version}`, Device.modelName].filter(Boolean).join(' · ');
  const body = `\n\n\n—\n${info}`;
  return `mailto:${address}?subject=${encodeURIComponent('Extract Press feedback')}&body=${encodeURIComponent(body)}`;
}

/** "Extract Press 1.0.0 (1)"; a missing part is left out. */
function versionLine(config) {
  const build = config?.ios?.buildNumber;
  return ['Extract Press', config?.version, build ? `(${build})` : null].filter(Boolean).join(' ');
}

/** "Nov 2026": the month of the first cup, local time. */
const sinceFormat = new Intl.DateTimeFormat('en-US', { month: 'short', year: 'numeric' });

/** "1 bag open for 3+ weeks" (STALE_AFTER_DAYS is 21). */
const staleLine = (n) => `${n === 1 ? '1 bag' : `${n} bags`} open for 3+ weeks`;

/*
 * Instrument Serif's descent below the baseline (310 per 1000, §3), on iOS's
 * natural box: the month's box foot comes up by this, so its baseline sits on
 * the header meta's foot, which is the title's baseline (ScreenFrame: both
 * 20 above the header's foot).
 */
const serifDescent = (fontSize) => (310 / 1000) * fontSize;

function Since({ first, narrow }) {
  const variant = narrow ? 'displayXsCompact' : 'displayXs';
  const month = textStyle[variant];
  const label = sinceFormat.format(new Date(first));
  return (
    <View style={styles.since} accessible accessibilityLabel={`Logging since ${label}`}>
      <Text variant="labelEyebrow" color="muted">
        Logging since
      </Text>
      <Text variant={variant} color="primary" style={{ marginTop: profile.since.gap + trimToLineHeight(month), marginBottom: -serifDescent(month.fontSize) }}>
        {label}
      </Text>
    </View>
  );
}

function DnaCard({ page, total, narrow }) {
  const { dna, shift } = page;
  const flavours = page.flavours.slice(0, 3);
  const none = dna.state === 'none';
  const stamp = none ? null : dna.state === 'locked' ? 'Locked in' : 'Early signs';
  const summary = none ? null : dnaSummary(dna, { merge: true });
  const meta = none ? null : [`Built from ${cupsLabel(dna.cups)}`, shift ? `last ${shiftedLabel(shift.at)}` : null].filter(Boolean).join(' · ');
  const summaryVariant = narrow ? 'tasteSummaryCompact' : 'tasteSummary';
  const trim = trimToLineHeight(textStyle[summaryVariant]);
  const words = flavours.map(({ name, count }) => `${name} ${count}`).join(', ');
  return (
    <View style={styles.frame}>
      <Pressable
        onPress={() => requestPush({ name: 'dna' })}
        accessibilityRole="button"
        accessibilityLabel={['My taste DNA', stamp, summary, meta, none ? dnaNoneLine(dna) : null, words ? `Flavours I pick most: ${words}` : null]
          .filter(Boolean)
          .join(', ')}
        style={({ pressed }) => [styles.dna, pressed && styles.pressed]}>
        <View style={[styles.dnaHead, { gap: narrow ? profile.dna.headGapNarrow : profile.dna.headGap }]}>
          <Text variant="labelEyebrow" color="muted">
            My taste DNA
          </Text>
          {stamp ? <Badge label={stamp} tone={dna.state === 'locked' ? 'selected' : 'accent'} placement="standalone" /> : null}
          <View style={styles.end}>
            <Chevron />
          </View>
        </View>
        {none ? (
          <Text variant="bodySm" color="secondary" style={styles.noneLine}>
            {dnaNoneLine(dna)}
          </Text>
        ) : null}
        {summary ? (
          <Text variant={summaryVariant} color="primary" style={{ marginTop: profile.dna.summaryTop + trim, marginBottom: profile.dna.summaryBottom + trim }}>
            {summary}
          </Text>
        ) : null}
        {meta ? (
          <Text variant="bodySm" color="secondary">
            {meta}
          </Text>
        ) : null}
        {flavours.length ? (
          <View style={styles.flavours}>
            <DashedRule token={dashed.dividerSoft} />
            <Text variant="labelEyebrow" color="muted" style={styles.flavoursHead}>
              Flavours I pick most
            </Text>
            <View style={[styles.words, { gap: narrow ? profile.flavours.gapNarrow : profile.flavours.gap }]}>
              {flavours.map(({ name, count }) => (
                <View key={name} style={[styles.word, { paddingHorizontal: narrow ? profile.word.hNarrow : profile.word.h }]}>
                  <Text variant="flavourWord" color="secondary" style={styles.wordName}>
                    {name}
                  </Text>
                  <Text variant="flavourWord" color="accent">
                    {String(count)}
                  </Text>
                </View>
              ))}
            </View>
          </View>
        ) : null}
      </Pressable>
      {total > 0 ? (
        <Pressable
          onPress={() => requestPush({ name: 'stats', scope: 'all' })}
          accessibilityRole="button"
          accessibilityLabel={`Coffee stats, ${cupsLabel(total)} all time`}
          style={({ pressed }) => [styles.statsRow, pressed && styles.pressed]}>
          <Text variant="labelCaps" color="primary">
            Coffee stats
          </Text>
          <Text variant="meta" color="secondary" style={styles.end}>
            {`${cupsLabel(total)} all time`}
          </Text>
          <Chevron />
        </Pressable>
      ) : null}
    </View>
  );
}

/**
 * My beans / My gear on Profile A: the kind's drawing in the picture column,
 * the name (over the stale line), the count, the chevron.
 */
function ShelfRow({ picture, label, sub, value, onPress, narrow, style }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={[label, sub, value].filter(Boolean).join(', ')}
      style={({ pressed }) => [styles.shelfRow, style, pressed && styles.pressed]}>
      <View style={[styles.picture, { width: narrow ? profile.shelf.pictureNarrow : profile.shelf.picture }]}>{picture}</View>
      <View style={styles.shelfText}>
        <Text variant="label" color="primary" truncate="name">
          {label}
        </Text>
        {sub ? (
          <Text variant="bodySm" color="muted" style={styles.shelfSub}>
            {sub}
          </Text>
        ) : null}
      </View>
      <Text variant={narrow ? 'meta' : 'shelfCount'} color="accent">
        {value}
      </Text>
      <Chevron />
    </Pressable>
  );
}

function Section({ title, caption, children }) {
  return (
    <View style={styles.section}>
      <Text variant="labelEyebrow" color="muted" accessibilityRole="header">
        {title}
      </Text>
      <View style={styles.frame}>{children}</View>
      {caption ? (
        <Text variant="bodySm" color="secondary">
          {caption}
        </Text>
      ) : null}
    </View>
  );
}

export default function ProfileTabScreen() {
  // A double tap on the footer icon: back to the top (iOS's convention).
  const scrollRef = useRef(null);
  useEffect(() => onTabTop((tab) => tab === 'profile' && scrollRef.current?.scrollTo({ y: 0, animated: true })), []);
  const db = useDatabase();
  const narrow = useWindowDimensions().width < profile.narrowBelow;
  const [data, setData] = useState(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const load = () =>
      Promise.all([loadProfile(db), loadDnaPage(db), countGear(db), countOpenBags(db), countOwnRecords(db), countStaleBags(db)]).then(
        ([profileData, page, gear, bags, own, stale]) =>
          setData({ cupTimes: profileData.cupTimes, page, gear, bags, stale, empty: own.cups + own.bags + own.gear + own.places === 0 }),
        (error) => console.error('[profile] could not read', error)
      );
    load();
    const offCups = onCupsChanged(load);
    const offShelf = onShelfChanged(load);
    return () => {
      offCups();
      offShelf();
    };
  }, [db]);

  // Failure copy is ours.
  const onExport = (share) => async () => {
    setBusy(true);
    try {
      await share(db);
    } catch (error) {
      console.error('[export] failed', error);
      Alert.alert("Couldn't export", String(error?.message ?? error));
    } finally {
      setBusy(false);
    }
  };

  const total = data?.cupTimes.length ?? 0;
  const pictureFor = { width: narrow ? profile.shelf.pictureNarrow : profile.shelf.picture };

  return (
    <ScreenFrame
      scroll
      scrollRef={scrollRef}
      eyebrow="Extract Press"
      title="My profile"
      meta={total > 0 ? <Since first={data.cupTimes[0]} narrow={narrow} /> : undefined}>
      {data ? (
        <View style={styles.body}>
          <DnaCard page={data.page} total={total} narrow={narrow} />
          <Section title="My shelf">
            {/* Beans first, then gear (Uryu, 2026-11-17), as everywhere the two stand together. */}
            <ShelfRow
              narrow={narrow}
              style={styles.shelfFirst}
              picture={<Image source={BAG_ART.large} style={styles.bagArt} resizeMode="contain" accessible={false} />}
              label="My beans"
              sub={data.stale ? staleLine(data.stale) : undefined}
              value={`${data.bags} of ${OPEN_BAG_LIMIT}`}
              onPress={() => requestPush({ name: 'shelf', side: 'beans' })}
            />
            <ShelfRow
              narrow={narrow}
              style={styles.shelfSecond}
              // The V60's canvas has room round the drawing: it overhangs its column, centred on the row.
              picture={
                <View style={styles.gearArtSlot}>
                  <Image source={gearArtOf('hario-v60-02')} style={styles.gearArt} resizeMode="contain" accessible={false} />
                </View>
              }
              label="My gear"
              value={`${data.gear} of ${GEAR_LIMIT}`}
              onPress={() => requestPush({ name: 'shelf', side: 'gear' })}
            />
            <DashedRule token={dashed.dividerSoft} />
            <StaleSwitchRow
              leading={
                <View style={[styles.picture, pictureFor]}>
                  <Glyph name="bell" token={profile.shelf.bell} color={color.text.primary} />
                </View>
              }
            />
          </Section>
          {/* Restore only on an empty app (Design Round 23, 25e): the row while it
              can work, then a sentence under the block instead, not a dead row. */}
          <Section title="My data" caption={data.empty ? undefined : 'Restoring a backup works on an empty app only.'}>
            <MenuRow
              icon="download"
              label="Export my cups"
              sub={`${cupsLabel(total)} as CSV, notes included`}
              onPress={onExport(shareCupsCsv)}
              disabled={busy}
            />
            {/* INTERIM (todo.md T-8): a manual export of everything in 6b's
                Backup row, until the real backup (Round 16, B8). Since
                2026-11-08 a zip with the photos, which Restore reads back.
                The sub line is Design's (Round 23, 25e). */}
            <MenuRow icon="download" label="Export everything" sub="Cups, bags, gear and photos" onPress={onExport(shareBackup)} disabled={busy} />
            {data.empty ? (
              <MenuRow icon="restore" label="Restore from a backup" sub="From an Export everything file" onPress={requestRestore} disabled={busy} />
            ) : null}
          </Section>
          <Section title="Support & feedback">
            {SUPPORT_EMAIL ? (
              <MenuRow
                icon="mail"
                label="Send feedback"
                sub="Ideas, requests and problems, by email"
                external
                onPress={() => Linking.openURL(feedbackMailto(SUPPORT_EMAIL))}
              />
            ) : null}
            <MenuRow icon="mug" label="Buy me a coffee" onPress={() => requestPush({ name: 'tips' })} />
            {APP_STORE_ID ? (
              <MenuRow icon="review" label="Review on App Store" external onPress={() => Linking.openURL(appStoreReviewUrl(APP_STORE_ID))} />
            ) : null}
            {APP_STORE_ID ? <MenuRow icon="share" label="Share the app" onPress={() => Share.share({ url: appStoreUrl(APP_STORE_ID) })} /> : null}
          </Section>
          <Section title="App">
            {PRIVACY_POLICY_URL ? <MenuRow icon="shield" label="Privacy policy" external onPress={() => Linking.openURL(PRIVACY_POLICY_URL)} /> : null}
            <MenuRow icon="licences" label="Licences" onPress={() => requestPush({ name: 'licences' })} />
            {/* Development only: show first setup again (8a), so its three
                ways out can be tried on a phone already past it. Records
                stay. Not in a release unless built with
                EXPO_PUBLIC_SETUP_DEV=1 (a Release build on the phone, which
                has no Metro); never set for the store. */}
            {__DEV__ || process.env.EXPO_PUBLIC_SETUP_DEV === '1' ? (
              <MenuRow
                icon="reset"
                chevron={false}
                label="Dev: run first setup again"
                sub="Sets setup_done to 0 and shows Welcome. Records stay."
                onPress={() => resetSetupForDev(db).then(requestFirstSetup, (error) => console.error('[setup] dev reset failed', error))}
              />
            ) : null}
            {/* Development only, as the row above: the first cup's Saved
                (and 5c's other states) for made-up cups, replayable.
                Nothing is read or written. */}
            {__DEV__ || process.env.EXPO_PUBLIC_SETUP_DEV === '1' ? (
              <MenuRow
                icon="reset"
                chevron={false}
                label="Dev: preview first-cup Saved"
                sub="Made-up cups in memory. Records stay."
                onPress={() => requestPush({ name: 'savedPreview' })}
              />
            ) : null}
          </Section>
          <Text variant="bodySm" color="muted" style={styles.version}>
            {versionLine(Constants.expoConfig)}
          </Text>
        </View>
      ) : null}
    </ScreenFrame>
  );
}

const profile = component.profile;

const styles = StyleSheet.create({
  body: {
    gap: space[20],
    // Room under the last block; the pager already ends at the bar's band
    // (Design Round 23: the band plus space.20).
    paddingBottom: space[20],
  },
  frame: {
    borderWidth: shape.borderWidth.box,
    borderColor: color.border.container,
    backgroundColor: color.surface.raised,
  },
  pressed: {
    backgroundColor: state.pressed.row,
  },
  since: {
    alignItems: 'flex-end',
  },
  end: {
    marginLeft: 'auto',
  },
  dna: {
    padding: profile.dna.inset,
  },
  dnaHead: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  noneLine: {
    marginTop: space[12],
  },
  flavours: {
    marginTop: profile.flavours.top,
  },
  flavoursHead: {
    marginTop: profile.flavours.headTop,
  },
  words: {
    marginTop: profile.flavours.wordsTop,
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  word: {
    flexDirection: 'row',
    alignItems: 'baseline',
    flexShrink: 1,
    gap: profile.word.gap,
    paddingVertical: profile.word.v,
    borderWidth: profile.word.border,
    borderColor: profile.word.color,
  },
  // A long word wraps inside its tag rather than running off the card.
  wordName: {
    flexShrink: 1,
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: profile.stats.gap,
    minHeight: profile.stats.minHeight,
    paddingHorizontal: profile.stats.h,
    borderTopWidth: shape.borderWidth.divider,
    borderTopColor: color.divider.hairline,
  },
  shelfRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: profile.shelf.gap,
    minHeight: profile.shelf.row,
    paddingVertical: profile.shelf.v,
    paddingHorizontal: profile.shelf.h,
  },
  shelfFirst: {
    paddingTop: profile.shelf.firstTop,
  },
  shelfSecond: {
    paddingBottom: profile.shelf.secondBottom,
  },
  picture: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  bagArt: {
    width: profile.shelf.bag.width,
    height: profile.shelf.bag.height,
  },
  // No height of its own: the V60 overhangs it, centred on the row.
  gearArtSlot: {
    height: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  gearArt: {
    width: profile.shelf.gear.width,
    height: profile.shelf.gear.height,
  },
  shelfText: {
    flex: 1,
    minWidth: 0,
  },
  shelfSub: {
    marginTop: profile.shelf.subTop,
  },
  section: {
    gap: spacing.gap.row,
  },
  version: {
    textAlign: 'center',
  },
});
