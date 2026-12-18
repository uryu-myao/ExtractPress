import { useEffect, useRef, useState } from 'react';
import { Alert, Keyboard, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import Reanimated, { Easing, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useBagFacts } from '../components/BagFacts';
import BagLift from '../components/BagLift';
import DateSheet from '../components/DateSheet';
import DiscardSheet from '../components/DiscardSheet';
import PhotoSheet, { usePhotoPick } from '../components/PhotoSheet';
import Badge from '../components/base/Badge';
import Button from '../components/base/Button';
import DetailRow from '../components/base/DetailRow';
import IconButton from '../components/base/IconButton';
import Text from '../components/base/Text';
import TextLink from '../components/base/TextLink';
import { useRecordDraftIfAny } from '../components/RecordDraft';
import LabelBar from '../components/LabelBar';
import { BagPhotoRow, BagStatus, MoreDetails, SetupField } from '../components/SetupBagParts';
import SetupFrame, { useSetupSize } from '../components/SetupFrame';
import useLabelCandidates from '../components/useLabelCandidates';
import { useDatabase } from '../data/DatabaseProvider';
import { deletePhoto, dropPhoto, keepPhoto, liftPhoto, makeCutouts } from '../data/photos';
import { PROCESS_OPTIONS, ROAST_LEVELS } from '../constants/cups';
import { formatDay, startOfDay } from '../constants/dates';
import { OPEN_BAG_LIMIT, countCups, countOpenBags, getBagDateKind, insertBag, setBagDateKind } from '../data/repository';
import { resolveTextStyle } from '../theme/fonts';
import { color, component, icon, layout, shape, space, spacing, state, textStyle } from '../theme/tokens';
import ScreenFrame from './ScreenFrame';

/**
 * 3c — "Add a bag": the bag page (37f) before it's filled (Design Turn 37,
 * 38a–38c; decided 2026-11-25). Pushed from 5a's "Add a bag" row inside the
 * Record sheet, from Home's shelf and from 3d.
 *
 *   top     ScreenFrame's hero, as the bag page: the visual on the dots
 *           (BagLift). Before a photo, the footprint is dashed and holds
 *           Take a photo and Choose from Photos (38a; no sheet). After the
 *           shot or the pick the page plays the lift (38b): it is the
 *           confirmation, there is no confirm step. Lift failed: the print,
 *           "Couldn't lift it out · kept the photo" (38c). Once it settles,
 *           the camera button (37m) fades in top right: the Bag photo sheet
 *           (Retake photo / Choose from Photos / Remove photo); removing
 *           brings the footprint back
 *   header  ‹ and "Add a bag" in titleCaps (as every pushed page's title;
 *           38a draws an eyebrow; Uryu, 2026-11-26), floating at the safe
 *           top like 37f's buttons. No "N / 5 on the shelf": the footer says it
 *   name    the title: a serif-40 field, "Bean name", a blue caret and a
 *           1.5 line under it; then Roaster, its own field (label, Optional
 *           tag, value line; revised 2026-11-26)
 *   body    "About the coffee" with one Optional tag: Roast level, Origin,
 *           Region, Process and Date on the bag, rows of 52 in one quiet
 *           frame
 *   footer  as built: Open this bag (off until there's a name), Add without
 *           opening, "N of 5 slots free. Finish a bag to free one up."
 *
 * The lift runs on the pending photo (photos.ts liftPhoto) as soon as it is
 * in; Add keeps the photo with its cutouts and stores the code it gave, so
 * the shelf shows the cutout at once. Leaving without adding drops both.
 *
 * "Open this bag" stores the bag, opened now, makes it the cup's bag and goes
 * back to 5a. "Add without opening" stores it unopened (it takes a slot; 3d
 * opens it later). onAdded, when given, replaces Back after a save (Home →
 * 3d). The name is the only required field: Open this bag is off without
 * it; Add without opening, pressed without it, marks the name required
 * (5d's way). At 5 open bags both are off and the line under them says why
 * (3c's copy).
 *
 * First cup (Uryu, 2026-11-09): reached from the Record sheet before any
 * cup is logged, a line over the form says only the name is needed and the
 * rest can be changed later, so logging the first cup doesn't feel like a
 * long form. Body, text.secondary, over About the coffee. Copy and
 * placement are ours (not drawn; 38a has no place for it); TODO: Design to
 * confirm.
 */
/**
 * First setup's bag step, "Setup · 2 of 2" (phase-2 first-run-shelf,
 * 2026-12-18; save option A, bag-actions.png; replaces 36d / 40a–40c):
 * this screen with `setup` = { step, onLater } and onAdded, on its own
 * frame (SetupFrame), not the bag page's hero. The same photo pipeline
 * (camera with its framing guide, Photos, Vision's lift and label text),
 * the same pickers, cap, discard guard and photo clean-up as 3c. Top to
 * bottom:
 *   head    ‹ (back to gear) and the step; "Add a bag of beans" and a
 *           fixed line pointing to the remaining required field
 *   photo   BagPhotoRow: the drawn bag or the photo (the cutout once lifted)
 *           beside Take a photo / Choose from Photos; after one, the label's
 *           candidates as chips (a tap fills the first empty field, never
 *           typed text) or "Photo added" with Change photo (the Bag photo
 *           sheet) and Remove photo. The keyboard's candidate bar (LabelBar)
 *           stays as in 3c. Nothing is locked while Vision works: no lift
 *           animation plays here
 *   fields  Bean name (required, the serif) and Roaster (Optional)
 *   more    More details, closed: Roast level, Origin, Region, Process and
 *           Date on the bag (roasted on / best before, as 3c), its line
 *           saying what is filled
 *   status  Bag status (required): Open now / Keep sealed, no default
 *   footer  SAVE BAG, on once there is a name and a status (a press while
 *           incomplete reveals the first missing field), then "Add later". Save adds the bag
 *           (opened today with Open now: the next brew's bag), setup done,
 *           Home. Add later finishes setup too, asking first when anything
 *           is entered. At 5 bags not finished, Save stays off and the line
 *           under it says why
 *   keyboard  not up on arrival; the form scrolls so the field in use
 *           stays above it
 * The board also collapses the photo row while a name is typed
 * (keyboard.png, "示意"); not built: the form scrolls instead.
 */
/**
 * Leaving with something entered asks first (Uryu, 2026-11-26; Round 4's
 * discard sheet, as 3g): a name or roaster other than the prefill, a
 * photo, a fact or the date. ‹ asks here; the edge swipe asks through
 * guardLeave (PushedScreen's, or the Record sheet's second page). After an
 * add the screen leaves with { force: true }.
 */
/**
 * prefill: { name, roaster } from Try next's "Add it to my beans" (Design
 * Round 23, 25d: buying a bean again); the fields start filled, still editable.
 */
/**
 * Development only: from the shot to the candidates, and to the lift
 * settling (Planner, 2026-11-27: measure "shot → candidates usable" against
 * the ~1.5 s lift). As Profile's "Dev: run first setup again": __DEV__, or a
 * Release built with EXPO_PUBLIC_SETUP_DEV=1; never for the store.
 */
// RN Animated.timing's default curve, kept for the camera button's fade.
const ANIMATED_DEFAULT_EASING = Easing.inOut(Easing.ease);
const DEV_TIMING = __DEV__ || process.env.EXPO_PUBLIC_SETUP_DEV === '1';

/**
 * The label candidates' accessory views (LabelBar): one per field, the same
 * content. RN's new architecture attaches an InputAccessoryView to only the
 * first TextInput carrying its nativeID (RCTInputAccessoryComponentView), so
 * a shared one never reached Roaster (found on the phone, 2026-11-27).
 */
const LABEL_BAR = { name: 'add-bag-labels-name', roaster: 'add-bag-labels-roaster' };

/** 3c's date sheet's two kinds (29a). */
const DATE_KINDS = [
  { value: 'roasted', label: 'Roasted on' },
  { value: 'bestBefore', label: 'Best before' },
];

export default function AddBagScreen({ onBack, onAdded, prefill, setup, guardLeave }) {
  const db = useDatabase();
  // In the Record sheet the new bag becomes the cup's bag; from 3d it just joins the shelf.
  const chooseBag = useRecordDraftIfAny()?.chooseBag;
  const [form, setForm] = useState({ name: prefill?.name ?? '', roaster: prefill?.roaster ?? '', process: null, roastLevel: null, origin: null, region: null });
  // The date printed on the bag and its kind (Design Round 27 B1, 29a): one
  // date here; the bag's other one is added on its page (19a). The kind
  // starts where it was last left (device.bag_date_kind).
  const [bagDate, setBagDate] = useState({ kind: 'roasted', value: null });
  const [picking, setPicking] = useState(false);
  // 5d's way (decided 2026-10-11): the button stays pressable; pressed with no
  // name, the field says it is required. Typing a name ends it.
  const [nameMissing, setNameMissing] = useState(false);
  const [open, setOpen] = useState(null);
  const [firstCup, setFirstCup] = useState(false);
  // Setup: the bag's status (null, 'open', 'sealed'; no default) and More details open.
  const [status, setStatus] = useState(null);
  const [moreOpen, setMoreOpen] = useState(false);
  const [setupAttempted, setSetupAttempted] = useState(false);
  const setupScroll = useRef(null);
  const saving = useRef(false);
  const insets = useSafeAreaInsets();
  const { compact } = useSetupSize();
  // Roast level, Origin, Region, Process: rows in the form under Roaster, written on add.
  const about = useBagFacts({
    value: { roastLevel: form.roastLevel, origin: form.origin, region: form.region, process: form.process },
    onChange: (patch) => setForm((f) => ({ ...f, ...patch })),
    framed: true,
  });
  // A prepared photo (data/photos.ts), not kept until the bag is added.
  const [photo, setPhoto] = useState(null);
  const [photoSheet, setPhotoSheet] = useState(false);
  const pending = useRef(null);
  pending.current = photo;
  useEffect(() => () => pending.current && dropPhoto(pending.current.id), []);
  // Its lift (photos.ts Lift): undefined while Vision works. lifting: the
  // run, awaited before the photo is kept (its files are being written).
  const [lift, setLift] = useState(undefined);
  const lifting = useRef(null);
  // The lift has settled: the camera button shows (38b, step 4).
  const [settled, setSettled] = useState(false);
  const [settledAt, setSettledAt] = useState(null);
  // The fields can't take focus while the lift plays (Planner, 2026-11-27):
  // the candidates are in by the time it settles (text reading runs beside
  // it), so the keyboard never comes up before its bar does.
  const locked = !setup && photo != null && !settled;
  const cameraIn = useSharedValue(0);
  const cameraInStyle = useAnimatedStyle(() => ({ opacity: cameraIn.value }));

  // A new photo, from the footprint or the sheet: the old one goes, the lift starts.
  const takePhoto = (next) => {
    if (pending.current) dropPhoto(pending.current.id);
    pending.current = next;
    setPhoto(next);
    setPhotoSheet(false);
    setLift(undefined);
    setSettled(false);
    setSettledAt(null);
    cameraIn.value = 0;
    const run = liftPhoto(next).then(
      (result) => result,
      (error) => {
        console.warn('[bag] lift failed', error);
        return { code: null, uri: null };
      }
    );
    lifting.current = run;
    run.then((result) => {
      if (pending.current?.id !== next.id) return;
      setLift(result);
      // Setup plays no lift: it has settled once Vision is back (the dev timing line).
      if (setup) {
        setSettled(true);
        setSettledAt(Date.now());
      }
    });
  };
  const removePhoto = () => {
    if (pending.current) dropPhoto(pending.current.id);
    pending.current = null;
    lifting.current = null;
    setPhoto(null);
    setLift(undefined);
    setSettled(false);
    setSettledAt(null);
    cameraIn.value = 0;
  };
  // The text on the bag, as candidates for Bean name and Roaster (2026-11-26;
  // the bar, Design Turn 38, 39a–39d). A tap replaces the focused field's text.
  const { candidates: labels, readAt: labelsAt } = useLabelCandidates(photo);
  const hasLabels = labels.length > 0;
  const { step: photoStep, pick, camera } = usePhotoPick({ guide: 'bag', onChosen: takePhoto });

  useEffect(() => {
    let alive = true;
    countOpenBags(db).then((n) => alive && setOpen(n), () => alive && setOpen(0));
    getBagDateKind(db).then((kind) => alive && setBagDate((d) => ({ ...d, kind })), () => {});
    if (chooseBag) countCups(db).then((n) => alive && setFirstCup(n === 0), () => {});
    return () => {
      alive = false;
    };
  }, [db, chooseBag]);

  // Anything entered (see the top): leaving asks first.
  const dirty =
    form.name !== (prefill?.name ?? '') ||
    form.roaster !== (prefill?.roaster ?? '') ||
    photo != null ||
    form.process != null ||
    form.roastLevel != null ||
    form.origin != null ||
    form.region != null ||
    bagDate.value != null ||
    (setup && status != null);
  // The discard sheet: 'back' (‹ or the swipe) or, in setup, 'later' (Add later).
  const [discarding, setDiscarding] = useState(null);
  const askDiscard = (why = 'back') => {
    Keyboard.dismiss();
    setDiscarding(why);
  };
  useEffect(() => {
    guardLeave?.(dirty, askDiscard);
  }, [guardLeave, dirty]); // eslint-disable-line react-hooks/exhaustive-deps
  const back = () => (dirty ? askDiscard() : onBack());
  const later = () => (dirty ? askDiscard('later') : setup.onLater());

  const full = open != null && open >= OPEN_BAG_LIMIT;
  const free = open == null ? null : OPEN_BAG_LIMIT - open;
  const name = form.name.trim();

  const addBag = async (opened) => {
    if (!name) {
      setNameMissing(true);
      return;
    }
    // One add per press: a second tap while it writes would add the bag twice.
    if (saving.current) return;
    saving.current = true;
    let kept = null;
    let cutout = null;
    try {
      if (photo) {
        // Vision may still be writing the cutouts next to the photo.
        if (lifting.current) cutout = (await lifting.current).code;
        await keepPhoto(photo.id);
        kept = photo.id;
        pending.current = null;
      }
      const bag = await insertBag(db, {
        name,
        roaster: form.roaster.trim() || null,
        roastedAt: bagDate.kind === 'roasted' ? bagDate.value : null,
        bestBefore: bagDate.kind === 'bestBefore' ? bagDate.value : null,
        process: form.process,
        roastLevel: form.roastLevel,
        origin: form.origin,
        region: form.region,
        open: opened,
        photo: kept,
        photoCutout: cutout,
      });
      // Not lifted (Vision failed): made in the background (photos.ts); not awaited.
      if (kept && cutout == null) makeCutouts(db);
      // Only an opened bag can be the cup's bag.
      if (opened) chooseBag?.(bag);
      // Setup finishes here (onAdded); an empty form in case it stays a moment.
      if (setup) {
        setForm({ name: '', roaster: '', process: null, roastLevel: null, origin: null, region: null });
        setBagDate((d) => ({ ...d, value: null }));
        setPhoto(null);
        setLift(undefined);
        setSettled(false);
        setSettledAt(null);
        setStatus(null);
        setSetupAttempted(false);
        cameraIn.value = 0;
        lifting.current = null;
      }
      guardLeave?.(false);
      if (onAdded) onAdded();
      else onBack({ force: true });
    } catch (error) {
      // A photo kept for a bag that wasn't added would be an orphan.
      if (kept) {
        deletePhoto(kept);
        setPhoto(null);
      }
      console.error('[bag] could not add', error);
      Alert.alert("This bag wasn't added", `What you typed is still here. ${String(error?.message ?? error)}`);
    } finally {
      saving.current = false;
    }
  };

  // Off until there's a name (38a), and at 5 open bags. A press while off
  // warns (§1) and shows why: the line under the buttons (full), or the
  // name's required state.
  const off = full || open == null || !name;
  const warns = full || (open != null && !name);
  const showMissing = !name ? () => setNameMissing(true) : undefined;
  const footer = (
    <View style={styles.footer}>
      {/* The pair is gap.section apart, as Log a cup's Save / Add
          tasting note are; the line under them stays gap.row. */}
      <View style={styles.buttons}>
        <Button label="Open this bag" onPress={() => addBag(true)} disabled={off} warnWhenDisabled={warns} onDisabledPress={showMissing} />
        {/* Added, not opened (2026-10-12): it takes a slot and is opened
            later from 3d. Copy confirmed (Design's reply to brief 18).
            38a draws it on while Open this bag is off; pressed with no
            name, the name says it's required (5d's way). */}
        <Button variant="secondary" label="Add without opening" onPress={() => addBag(false)} disabled={full || open == null} warnWhenDisabled={full} />
      </View>
      {free != null ? (
        <Text variant="bodySm" color="secondary" style={styles.slots}>
          {full ? 'No slots free. Finish a bag to free one up.' : `${free} of ${OPEN_BAG_LIMIT} slots free. Finish a bag to free one up.`}
        </Text>
      ) : null}
    </View>
  );

  const pickDate = () => {
    Keyboard.dismiss();
    setPicking(true);
  };
  const changeName = (text) => {
    // One line of text, wrapped by the field: a return ends the typing.
    const next = text.replace(/\n/g, '');
    if (next.trim()) setNameMissing(false);
    setForm((f) => ({ ...f, name: next }));
  };

  const sheets = (
    <>
      {about.sheets}
      {camera}
      <PhotoSheet
        guide="bag"
        visible={photoSheet}
        onClose={() => setPhotoSheet(false)}
        onChosen={takePhoto}
        onRemove={photo ? removePhoto : undefined}
        removeNote={setup ? undefined : null}
      />
      {/* Planner's copy, 2026-11-27. Add later's (setup): the board's question, "Discard this bag and finish setup?". */}
      <DiscardSheet
        visible={discarding != null}
        onClose={() => setDiscarding(null)}
        title={discarding === 'later' ? 'Discard this bag and finish setup?' : 'Leave without adding this bag?'}
        body="Nothing you've entered will be kept."
        discardLabel={discarding === 'later' ? 'Discard' : 'Leave'}
        onDiscard={() => {
          const why = discarding;
          setDiscarding(null);
          guardLeave?.(false);
          if (why === 'later') setup.onLater();
          else onBack({ force: true });
        }}
      />
      {/* Roasted on can't be in the future; Best before can be either side of today (29a). */}
      <DateSheet
        visible={picking}
        onClose={() => setPicking(false)}
        label="Date on the bag"
        value={bagDate.value}
        maximum={bagDate.kind === 'roasted' ? new Date() : undefined}
        onChange={(value) => setBagDate((d) => ({ ...d, value }))}
        kinds={{
          options: DATE_KINDS,
          value: bagDate.kind,
          onChange: (kind) => {
            setBagDateKind(db, kind).catch(() => {});
            // A future best-before date can't stay a roast date: it stops at today.
            setBagDate((d) => ({ kind, value: kind === 'roasted' && d.value != null ? Math.min(d.value, startOfDay(new Date())) : d.value }));
          },
        }}
        note="Supermarket bags print a best-before date. Both on one bag? Add the other in the bag's page later."
      />
    </>
  );

  const dateShown = bagDate.value != null ? `${bagDate.kind === 'bestBefore' ? 'Best before' : 'Roasted'} ${formatDay(bagDate.value)}` : null;
  const labelBars = hasLabels
    ? Object.entries(LABEL_BAR).map(([field, id]) => (
        <LabelBar
          key={id}
          nativeID={id}
          candidates={labels}
          source={lift?.uri ?? photo?.uri ?? null}
          isUsed={(text) => form.name.trim() === text || form.roaster.trim() === text}
          onPick={(text) => (field === 'roaster' ? setForm((f) => ({ ...f, roaster: text })) : changeName(text))}
        />
      ))
    : null;

  if (setup) {
    const SB = component.setupBag;
    // A chip fills the first empty field (Bean name, then Roaster), never typed text.
    const fill = (text) => {
      if (!form.name.trim()) changeName(text);
      else if (!form.roaster.trim()) setForm((f) => ({ ...f, roaster: text }));
    };
    const unused = form.name.trim() && form.roaster.trim() ? [] : labels.filter((text) => text !== form.name.trim() && text !== form.roaster.trim());
    const facts = [
      form.roastLevel ? `${ROAST_LEVELS.find((r) => r.value === form.roastLevel)?.label ?? form.roastLevel} roast` : null,
      form.origin,
      form.region,
      form.process ? PROCESS_OPTIONS.find((p) => p.value === form.process)?.label ?? form.process : null,
      dateShown,
    ].filter(Boolean);
    const ready = name && status && !full && open != null;
    let line = 'Bean name and bag status are required.';
    if (!full && open != null) {
      if (ready) line = 'Save this bag to add it to My beans.';
      else if (name) line = 'Choose Open now or Keep sealed to save.';
      else if (status) line = 'Enter a bean name to save.';
    }
    const showSetupMissing = () => {
      if (full || open == null) return;
      Keyboard.dismiss();
      setSetupAttempted(true);
      if (!name) setupScroll.current?.scrollTo({ y: 0 });
      else setupScroll.current?.scrollToEnd();
    };
    return (
      <View style={styles.screen}>
        <SetupFrame
          step={setup.step}
          onBack={back}
          title="Add a bag of beans"
          line={line}
          footerBottom={Math.max(compact ? component.setupFrame.footer.bottomCompact : component.setupFrame.footer.bottom, insets.bottom - spacing.gap.row)}
          footer={
            <View style={[styles.setupFooter, { gap: compact ? SB.footerGapCompact : SB.footerGap }]}>
              <Button
                label="Save bag"
                onPress={() => addBag(status === 'open')}
                disabled={!ready}
                warnWhenDisabled={open != null}
                onDisabledPress={showSetupMissing}
              />
              {full ? (
                <Text variant="bodySm" color="secondary" style={styles.slots}>
                  No slots free. Finish a bag to free one up.
                </Text>
              ) : null}
              <TextLink centered label="Add later" onPress={later} />
            </View>
          }>
          <ScrollView
            ref={setupScroll}
            style={styles.setupBody}
            contentContainerStyle={[styles.setupContent, { gap: compact ? SB.gapCompact : SB.gap }]}
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode="interactive"
            automaticallyAdjustKeyboardInsets>
            <BagPhotoRow
              photo={photo}
              lift={lift}
              busy={photoStep === 'working'}
              candidates={unused}
              onTake={() => {
                Keyboard.dismiss();
                pick('camera');
              }}
              onChoose={() => {
                Keyboard.dismiss();
                pick('library');
              }}
              onChange={() => {
                Keyboard.dismiss();
                setPhotoSheet(true);
              }}
              onRemove={removePhoto}
              onFill={fill}
            />
            <SetupField
              name
              label="Bean name"
              value={form.name}
              onChangeText={changeName}
              placeholder="e.g. House Blend"
              missing={setupAttempted && !name}
              accessoryID={hasLabels ? LABEL_BAR.name : undefined}
              accessibilityLabel="Bean name"
            />
            <SetupField
              optional
              label="Roaster"
              value={form.roaster}
              onChangeText={(roaster) => setForm((f) => ({ ...f, roaster }))}
              placeholder="e.g. Blue Bottle"
              accessoryID={hasLabels ? LABEL_BAR.roaster : undefined}
              accessibilityLabel="Roaster, optional"
            />
            <MoreDetails
              open={moreOpen}
              onToggle={() => {
                Keyboard.dismiss();
                setMoreOpen((v) => !v);
              }}
              summary={facts.length ? facts.join(' · ') : null}>
              {about.rows}
              <DetailRow label="Date on the bag" value={dateShown} framed onPress={pickDate} />
            </MoreDetails>
            <BagStatus value={status} onChange={setStatus} missing={setupAttempted && !status} />
            {DEV_TIMING && photo?.takenAt ? (
              <Text variant="meta" color="muted">
                {`Dev · after the shot: candidates ${labelsAt ? `${((labelsAt - photo.takenAt) / 1000).toFixed(2)} s (${labels.length})` : '…'} · lifted ${settledAt ? `${((settledAt - photo.takenAt) / 1000).toFixed(2)} s` : '…'}`}
              </Text>
            ) : null}
          </ScrollView>
        </SetupFrame>
        {sheets}
        {labelBars}
      </View>
    );
  }

  const visualHeight = component.bagPage.visualHeight;
  return (
    <View style={styles.screen}>
      <ScreenFrame
        hero={({ width, barLine }) => (
          <View>
          <BagLift
            width={width}
            barLine={barLine}
            height={visualHeight}
            photo={photo}
            lift={lift}
            busy={photoStep === 'working'}
            onTake={() => {
              Keyboard.dismiss();
              pick('camera');
            }}
            onChoose={() => {
              Keyboard.dismiss();
              pick('library');
            }}
            onSettled={() => {
              setSettled(true);
              setSettledAt(Date.now());
              cameraIn.value = withTiming(1, { duration: component.bagLift.time.ui, easing: ANIMATED_DEFAULT_EASING });
            }}
          />
          </View>
        )}
        heroHeight={visualHeight}
        // The bar's title, once scrolled past the visual.
        title={name || 'Add a bag'}
        titleSlot={
          <View>
            <NameField value={form.name} onChangeText={changeName} missing={nameMissing} editable={!locked} accessoryID={hasLabels ? LABEL_BAR.name : undefined} />
            <RoasterField value={form.roaster} onChangeText={(roaster) => setForm((f) => ({ ...f, roaster }))} editable={!locked} accessoryID={hasLabels ? LABEL_BAR.roaster : undefined} />
          </View>
        }
        leading={
          <View style={styles.leading}>
            <IconButton icon="chevronLeft" accessibilityLabel="Back" onPress={back} />
            {/* titleCaps, as every pushed page's title beside ‹ (Uryu, 2026-11-26; 38a draws the eyebrow). */}
            <Text variant="titleCaps" color="primary" accessibilityRole="header">
              Add a bag
            </Text>
          </View>
        }
        trailing={
          photo && settled ? (
            <Reanimated.View style={cameraInStyle}>
              <IconButton
                icon="photo"
                iconToken={icon.action}
                accessibilityLabel="Bag photo: retake, choose or remove"
                onPress={() => {
                  Keyboard.dismiss();
                  setPhotoSheet(true);
                }}
              />
            </Reanimated.View>
          ) : null
        }
        footer={footer}>
        {firstCup ? (
          <Text variant="body" color="secondary" style={styles.firstCup}>
            Just the name is needed for now. The rest can be added or changed any time in My beans.
          </Text>
        ) : null}
        <View style={styles.about}>
          {/* One Optional tag for the section (38a): it stays when rows are filled. */}
          <View style={styles.labelRow}>
            <Text variant="labelEyebrow" color="muted">
              About the coffee
            </Text>
            <Badge label="Optional" tone="optional" placement="tag" />
          </View>
          <View style={styles.aboutFrame}>
            {about.rows}
            <DetailRow label="Date on the bag" value={dateShown} framed onPress={pickDate} />
          </View>
        </View>
        {DEV_TIMING && photo?.takenAt ? (
          <Text variant="meta" color="muted" style={styles.devTiming}>
            {`Dev · after the shot: candidates ${labelsAt ? `${((labelsAt - photo.takenAt) / 1000).toFixed(2)} s (${labels.length})` : '…'} · settled ${settledAt ? `${((settledAt - photo.takenAt) / 1000).toFixed(2)} s` : '…'}`}
          </Text>
        ) : null}
      </ScreenFrame>
      {sheets}
      {labelBars}
    </View>
  );
}

/**
 * Roaster, its own field (38a, revised 2026-11-26 on Uryu's comment: "Roaster ·
 * optional" in one line was easy to miss): "ROASTER" (eyebrow, muted) with
 * an Optional tag at the right, gone once there's a value; then a 40 line,
 * 16 / 600, "e.g. Kurasu, Blue Bottle", a 1.5 border.muted line under it
 * (ink while focused).
 */
function RoasterField({ value, onChangeText, accessoryID, onFocus, editable = true }) {
  const [focused, setFocused] = useState(false);
  return (
    <View style={styles.roasterField}>
      <View style={styles.labelRow}>
        <Text variant="labelEyebrow" color="muted">
          Roaster
        </Text>
        {value ? null : <Badge label="Optional" tone="optional" placement="tag" />}
      </View>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder="e.g. Kurasu, Blue Bottle"
        placeholderTextColor={color.text.placeholder}
        selectionColor={color.caret}
        autoCorrect={false}
        onFocus={() => {
          setFocused(true);
          onFocus?.();
        }}
        inputAccessoryViewID={accessoryID}
        editable={editable}
        onBlur={() => setFocused(false)}
        accessibilityLabel="Roaster, optional"
        style={[styles.roaster, focused && styles.lineFocused]}
      />
    </View>
  );
}

/**
 * The name as the page's title (38a): serif 40 (displayLg), "Bean name" in
 * text.placeholder, the blue caret, and a 1.5 border.muted line under it so
 * it reads as a field (ink while focused, the error colour when required,
 * as the bag form's fields). It wraps, as the bag page's title does; a return ends it.
 * Not focused on arrival (Uryu, 2026-11-26): the page opens without the
 * keyboard, on the photo and the fields.
 */
function NameField({ value, onChangeText, missing, accessoryID, onFocus, editable = true }) {
  const [focused, setFocused] = useState(false);
  return (
    <View>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={missing ? 'Bean name · required' : 'Bean name'}
        placeholderTextColor={missing ? state.error.text : color.text.placeholder}
        selectionColor={color.caret}
        autoCorrect={false}
        multiline
        submitBehavior="blurAndSubmit"
        returnKeyType="done"
        onFocus={() => {
          setFocused(true);
          onFocus?.();
        }}
        inputAccessoryViewID={accessoryID}
        editable={editable}
        onBlur={() => setFocused(false)}
        accessibilityLabel={missing ? 'Bean name, required' : 'Bean name'}
        style={styles.name}
      />
      <View style={[styles.nameRule, focused && styles.lineFocused, missing && styles.nameRuleError]} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  leading: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[12],
  },
  name: {
    ...resolveTextStyle(textStyle.displayLg),
    color: color.text.primary,
    padding: 0,
  },
  nameRule: {
    marginTop: component.addBag.nameLine,
    borderTopWidth: shape.borderWidth.divider,
    borderTopColor: color.border.muted,
  },
  lineFocused: {
    borderTopColor: color.border.strong,
    borderBottomColor: color.border.strong,
  },
  nameRuleError: {
    borderTopColor: state.error.border,
  },
  roasterField: {
    marginTop: component.addBag.roasterTop,
    gap: component.addBag.labelGap,
  },
  roaster: {
    ...resolveTextStyle(textStyle.fieldValue),
    color: color.text.primary,
    height: component.addBag.roasterHeight,
    paddingVertical: 0,
    borderBottomWidth: shape.borderWidth.divider,
    borderBottomColor: color.border.muted,
  },
  devTiming: {
    marginTop: space[8],
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space[8],
  },
  about: {
    gap: space[8],
  },
  // One quiet frame (38a): border.container, raised. The rows pad themselves (DetailRow framed), so a press fills the frame's width.
  aboutFrame: {
    borderWidth: shape.borderWidth.box,
    borderColor: color.border.container,
    backgroundColor: color.surface.raised,
  },
  footer: {
    gap: spacing.gap.row,
  },
  buttons: {
    gap: spacing.gap.section,
  },
  slots: {
    textAlign: 'center',
  },
  firstCup: {
    marginBottom: spacing.gap.section,
  },
  setupBody: {
    flex: 1,
  },
  setupContent: {
    paddingHorizontal: layout.gutter,
    paddingBottom: spacing.gap.section,
  },
  setupFooter: {
    paddingTop: component.setupFrame.footer.top,
  },
});
