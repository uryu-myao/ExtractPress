import { useEffect, useRef, useState } from 'react';
import { Alert, Keyboard, Pressable, StyleSheet, View } from 'react-native';
import { useBagFacts } from '../components/BagFacts';
import BagLift from '../components/BagLift';
import { BagVisual } from '../components/BagTile';
import BagForm from '../components/BagForm';
import BeanFreshness from '../components/BeanFreshness';
import { bagDatesLine } from '../constants/bagDates';
import DateSheet from '../components/DateSheet';
import DiscardSheet from '../components/DiscardSheet';
import PhotoSheet from '../components/PhotoSheet';
import ItemCups, { useFilteredCups } from '../components/ItemCups';
import SaveBar from '../components/SaveBar';
import BottomSheet from '../components/base/BottomSheet';
import Button from '../components/base/Button';
import Glyph from '../components/base/Glyph';
import IconButton from '../components/base/IconButton';
import SectionLabel from '../components/base/SectionLabel';
import Text from '../components/base/Text';
import { formatDay, startOfDay } from '../constants/dates';
import { bagFilter } from '../constants/search';
import { useDatabase } from '../data/DatabaseProvider';
import { deletePhoto, dropPhoto, keepPhoto, liftPhoto, makeCutouts } from '../data/photos';
import { deleteBag, finishBag, getBag, onShelfChanged, setBagPhoto, updateBag } from '../data/repository';
import { requestPush, requestShell, requestNotice } from '../navigation';
import { color, component, icon, layout, shape, space, spacing, state } from '../theme/tokens';
import ScreenFrame from './ScreenFrame';

/**
 * 3g — the bag page (Design Round 15, 19a / 19b; was "Edit bag", minimal,
 * 2026-10-14). A page arrived at to look, from a 3d card, a search result
 * (finished bags too) or a cup's bag; its details can be corrected in place.
 *
 * Top (Design Round 31 v2, 37f–37h; ScreenFrame's hero): the bag itself
 * on the dots (BagVisual: the cutout, the print or the drawn bag, B6), the
 * name under it (displayLg, user data, 2 lines) and "Roaster · 250 g"
 * (37f). No bar at rest: ‹ and the photo button float over the visual,
 * and stay over the bar once scrolled past it, when the bar fades in with
 * the name. The photo button (37m: a camera, not More; everything else the
 * page does is already on it) opens the Bag photo sheet (PhotoSheet
 * guide="bag": retake, choose, remove). 19a's 76 photo square is gone; a
 * bad cutout is fixed by retaking it here (Round 31 v2, note 5).
 * Body, top to bottom (19a: status, cups, details, end actions):
 *   facts      Roast level, Origin, Region, Process: rows in Details under
 *              Roaster with their sheets (useBagFacts; Uryu, 2026-11-15:
 *              one Details, no "About the coffee" block). A change or a
 *              clear is an edit for the Save bar; a region that sets its
 *              origin is two.
 *   status     beanFreshness
 *              stacked (19a: the day and state over the bar) from the roast
 *              date being edited, and "Roasted Mar 30 ·
 *              opened Apr 6". Sealed: 3d's sealed line. Finished: "Finished
 *              Mar 2".
 *   cups       ItemCups: "Cups from this bag · N", 5 rows, "All N cups ›"
 *              (search with the bag as a block); none: "No cups from this
 *              bag yet." and, for an open bag, "Log a cup from it ›" (Log a
 *              cup with the bag preselected)
 *   details    "Details", then BagForm (minimal: Bean name, Roaster, Process
 *              (2026-11-08), Roasted on, Opened on for an opened bag). Origin,
 *              region and size have no inputs yet; the photo sits in the
 *              status block (above).
 *   end        "Finish bag" (secondary, a normal step of a bag's life) for an
 *              open bag, then "Delete this bag" (the weak 1.5 frame) with
 *              "Not finish — erases it" (19a); where there is no Finish
 *              beside it (sealed, finished) its line stays Round 6's "For a
 *              bag added by mistake".
 * Save (19b): SaveBar, absent until the first edit; reverting the edits
 * takes it away. "Save changes", then "Applies to the N cups already logged
 * from this bag." when there are any (counts grouped, tabular). Saving
 * stays on the page: the bar goes, the title takes the new name.
 * Finish stays on the page too: the bag shows as finished.
 * Date limits (design-missing.md 33 / 34, Design Round 6):
 *   Roasted on  up to the first cup from the bag (or its opening, or today,
 *               whichever is first); the line under it names the limit when
 *               there is a cup — "Up to Apr 6, your first cup from it."
 *   Opened on   from the roast date to the first cup (no cups: today).
 * Leaving with edits asks first (Round 4's sheet; the bag's own body).
 * Delete: 11b's sheet with "bag" (Round 6, 36); back with 13b's notice.
 * Photo: the camera button (37m, above) opens the Bag photo sheet. A change
 * applies at once, not through the Save bar, as Finish does. There is no
 * confirm step (Design Turn 37, 2026-11-25: the "Use this photo / Choose
 * another" sheet is gone); a wrong photo is retaken from the same button.
 * The replaced photo's files go with it.
 * A new photo plays the lift here too, short (Planner, 2026-11-27: BagLift
 * `short`, no shot and no halo): a retake is usually because the last lift
 * failed or was poor, and this shows whether this one took. The photo is
 * kept and set on the bag once it settles, with the cutout the lift made
 * (the page shows its own visual again once the note has faded); leaving
 * the page before that still keeps it (the choice was made).
 */
const countFormat = new Intl.NumberFormat('en-US');

export default function EditBagScreen({ bag, onBack, onDeleted, guardLeave }) {
  const db = useDatabase();
  // The bag as stored: the title, the sub line and what counts as an edit.
  const [stored, setStored] = useState(bag);
  const [form, setForm] = useState({ name: bag.name, roaster: bag.roaster ?? '', roastedAt: bag.roasted_at, bestBefore: bag.best_before ?? null, process: bag.process ?? null, roastLevel: bag.roast_level ?? null, origin: bag.origin ?? null, region: bag.region ?? null });
  const [openedAt, setOpenedAt] = useState(bag.opened_at);
  const cups = useFilteredCups(bagFilter(bag));
  const [nameMissing, setNameMissing] = useState(false);
  // 'roasted' | 'bestBefore' | 'opened' | 'discard' | 'delete' | null
  const [sheet, setSheet] = useState(null);
  const [busy, setBusy] = useState(false);
  const [photoSheet, setPhotoSheet] = useState(false);

  // The cutout is made in the background after a photo is set (photos.ts
  // makeCutouts), which says so through the shelf: take its result.
  useEffect(
    () =>
      onShelfChanged(() => {
        getBag(db, bag.id).then(
          (row) => row && setStored((s) => (s.photo_cutout === row.photo_cutout && s.photo_uri === row.photo_uri ? s : { ...s, photo_uri: row.photo_uri, photo_cutout: row.photo_cutout })),
          () => {}
        );
      }),
    [db, bag.id]
  );

  const cupCount = cups?.length ?? 0;
  const firstCupAt = cups?.length ? cups[cups.length - 1].logged_at : null;
  const finished = stored.finished_at != null;
  const opened = stored.opened_at != null;
  const open = opened && !finished;

  const name = form.name.trim();
  const roaster = form.roaster.trim() || null;
  // One per field that differs from what is stored: the Save bar counts them (32a).
  const changes = [
    name !== stored.name,
    roaster !== (stored.roaster ?? null),
    form.roastedAt !== stored.roasted_at,
    form.bestBefore !== (stored.best_before ?? null),
    form.process !== (stored.process ?? null),
    form.roastLevel !== (stored.roast_level ?? null),
    form.origin !== (stored.origin ?? null),
    form.region !== (stored.region ?? null),
    openedAt !== stored.opened_at,
  ].filter(Boolean).length;
  const dirty = changes > 0;
  useEffect(() => {
    guardLeave?.(dirty && !busy, () => {
      Keyboard.dismiss();
      setSheet('discard');
    });
  }, [guardLeave, dirty, busy]);
  const leave = () => onBack({ force: true });

  // A retake in progress: { photo (pending), lift (undefined while Vision works) }.
  const [retake, setRetake] = useState(null);
  // The pending photo and its lift's promise, until committed (once).
  const pendingRetake = useRef(null);

  // Keep the retaken photo with its cutouts and set it on the bag; the old
  // one's files go. Once per photo, from the settle or from leaving the page.
  const commitRetake = async () => {
    const pending = pendingRetake.current;
    if (!pending) return;
    pendingRetake.current = null;
    try {
      const { code } = await pending.lifting;
      await keepPhoto(pending.photo.id);
      const before = await setBagPhoto(db, bag.id, pending.photo.id, code);
      deletePhoto(before);
      setStored((s) => ({ ...s, photo_uri: pending.photo.id, photo_cutout: code }));
      // Vision failed (not "no subject"): made again in the background.
      if (code == null) makeCutouts(db);
    } catch (error) {
      dropPhoto(pending.photo.id);
      deletePhoto(pending.photo.id);
      console.error('[3g] could not change the photo', error);
      Alert.alert("The photo wasn't changed", String(error?.message ?? error));
      setRetake(null);
    }
  };
  // Leaving mid-lift still keeps the photo.
  const commitRef = useRef(commitRetake);
  commitRef.current = commitRetake;
  useEffect(() => () => commitRef.current(), []);

  // A new photo plays the short lift, then is kept (commitRetake); null
  // removes the photo at once.
  const changePhoto = async (next) => {
    setPhotoSheet(false);
    if (next) {
      // A second retake before the first settled: the first is kept as it is.
      if (pendingRetake.current) await commitRetake();
      const lifting = liftPhoto(next).then(
        (result) => result,
        (error) => {
          console.warn('[3g] lift failed', error);
          return { code: null, uri: null };
        }
      );
      pendingRetake.current = { photo: next, lifting };
      setRetake({ photo: next, lift: undefined });
      lifting.then((lift) => setRetake((r) => (r?.photo.id === next.id ? { ...r, lift } : r)));
      return;
    }
    try {
      const before = await setBagPhoto(db, stored.id, null);
      deletePhoto(before);
      setStored((s) => ({ ...s, photo_uri: null, photo_cutout: null }));
    } catch (error) {
      console.error('[3g] could not remove the photo', error);
      Alert.alert("The photo wasn't removed", String(error?.message ?? error));
    }
  };

  // Limits. The first cup's day and today are whole days (the sheets pick days).
  const today = startOfDay(new Date());
  const firstCupDay = firstCupAt != null ? startOfDay(new Date(firstCupAt)) : null;
  const cupLimit = firstCupDay ?? today;
  const openedDay = openedAt != null ? startOfDay(new Date(openedAt)) : null;
  // Never after the best-before date either (updateBag refuses it).
  const roastMax = Math.min(cupLimit, openedDay ?? cupLimit, form.bestBefore ?? cupLimit);
  const firstCupLine = firstCupDay != null ? `${formatDay(firstCupDay)}, your first cup from it` : null;
  let roastedHint;
  if (openedDay != null && openedDay < cupLimit) roastedHint = `Up to ${formatDay(openedDay)}, the day it was opened.`;
  else if (firstCupLine) roastedHint = `Up to ${firstCupLine}.`;
  let openedHint;
  if (form.roastedAt != null) openedHint = `From ${formatDay(form.roastedAt)}, the roast date, to ${firstCupLine ?? 'today'}.`;
  else if (firstCupLine) openedHint = `Up to ${firstCupLine}.`;

  const save = async () => {
    if (busy || !dirty) return;
    if (!name) {
      setNameMissing(true);
      return;
    }
    setBusy(true);
    try {
      await updateBag(db, bag.id, { name, roaster, roastedAt: form.roastedAt, bestBefore: form.bestBefore, process: form.process, roastLevel: form.roastLevel, origin: form.origin, region: form.region, openedAt });
      Keyboard.dismiss();
      setStored((s) => ({ ...s, name, roaster, roasted_at: form.roastedAt, best_before: form.bestBefore, process: form.process, roast_level: form.roastLevel, origin: form.origin, region: form.region, opened_at: openedAt }));
      setForm((f) => ({ ...f, name, roaster: roaster ?? '' }));
      // The Save bar slides away; this says it worked (Uryu, 2026-11-12: Save gave no feedback). 13b's notice, verb ours.
      requestNotice({ name, verb: 'saved' });
    } catch (error) {
      console.error('[3g] could not save', error);
      Alert.alert("Couldn't save your changes", String(error?.message ?? error));
    }
    setBusy(false);
  };

  const finish = async () => {
    if (busy) return;
    setBusy(true);
    try {
      await finishBag(db, bag.id);
      setStored((s) => ({ ...s, finished_at: Date.now() }));
    } catch (error) {
      console.error('[3g] could not finish', error);
      Alert.alert("Couldn't finish this bag", String(error?.message ?? error));
    }
    setBusy(false);
  };

  const remove = async () => {
    if (busy) return;
    setBusy(true);
    try {
      await deleteBag(db, bag.id);
      setSheet(null);
      onDeleted(stored.name);
    } catch (error) {
      console.error('[3g] could not delete', error);
      Alert.alert("Couldn't delete this bag", String(error?.message ?? error));
      setBusy(false);
    }
  };

  // Under the title, each fact after its own label (Uryu, 2026-10-28: a bare
  // "Blue Bottle · 250 g" hung there unexplained). Not the roaster (Uryu,
  // 2026-11-14): it repeats the editable Roaster in Details below. Size stays:
  // it has no input on this page.
  // Under the name (37f): "Roaster · 250 g", what there is of it.
  const subLine = [stored.roaster, stored.size_g ? `${stored.size_g} g` : null].filter(Boolean).join(' · ');
  // The line under the status (Design Round 27, 29b): "Roasted Mar 30 · opened
  // Apr 6 · best before Sep 30"; best-before only: "Best before Oct 1, 2027 ·
  // opened Apr 6" (· "12 days ago" once passed).
  // Roast level, Origin, Region, Process (31g, 32e / 32f): rows in Details under Roaster. Every change joins the Save bar.
  const about = useBagFacts({
    value: { roastLevel: form.roastLevel, origin: form.origin, region: form.region, process: form.process },
    onChange: (patch) => setForm((f) => ({ ...f, ...patch })),
  });
  const dates = bagDatesLine({ roasted_at: form.roastedAt, best_before: form.bestBefore, opened_at: openedAt });
  return (
    <View style={styles.screen}>
      <View style={styles.page}>
        <ScreenFrame
          hero={({ scrollY, barLine, width }) =>
            retake ? (
              <BagLift short width={width} barLine={barLine} photo={retake.photo} lift={retake.lift} onSettled={commitRetake} onDone={() => setRetake(null)} />
            ) : (
              <BagVisual bag={stored} width={width} barLine={barLine} scrollY={scrollY} />
            )
          }
          heroHeight={component.bagPage.visualHeight}
          userTitle
          title={stored.name}
          meta={subLine || null}
          leading={<IconButton icon="chevronLeft" accessibilityLabel="Back" onPress={onBack} />}
          trailing={
            // Back once the retake's lift and its note are done.
            retake ? null : (
              <IconButton
                icon="photo"
                iconToken={icon.action}
                accessibilityLabel={stored.photo_uri ? 'Bag photo: retake, choose or remove' : 'Bag photo: take or choose one'}
                onPress={() => {
                  Keyboard.dismiss();
                  setPhotoSheet(true);
                }}
              />
            )
          }>
          <View style={styles.body}>
            <View style={styles.status}>
              <View style={styles.statusText}>
                {finished ? (
                  <Text variant="meterLabel" color="muted">
                    {`Finished ${formatDay(stored.finished_at)}`}
                  </Text>
                ) : !opened ? (
                  <BeanFreshness roastedAt={form.roastedAt} bestBefore={form.bestBefore} sealed />
                ) : (
                  <BeanFreshness roastedAt={form.roastedAt} bestBefore={form.bestBefore} stacked />
                )}
                {dates ? (
                  <Text variant="bodySm" color="muted">
                    {dates}
                  </Text>
                ) : null}
              </View>
            </View>

            {cups ? (
              <ItemCups
                cups={cups}
                page="bag"
                heading="Cups from this bag"
                emptyLine="No cups from this bag yet."
                logLabel="Log a cup from it"
                // A cup is logged from an opened bag; Log a cup takes this one.
                onLog={open ? () => requestShell({ record: { bag: stored } }) : undefined}
                onOpen={(id) => requestPush({ name: 'cup', id })}
                onAll={() => requestPush({ name: 'search', filter: bagFilter(stored) })}
              />
            ) : null}

            <View style={styles.details}>
              <SectionLabel variant="plain" label="Details" />
              <BagForm
                value={form}
                onChange={(next) => {
                  if (next.name.trim()) setNameMissing(false);
                  setForm(next);
                }}
                nameMissing={nameMissing}
                autoFocusName={false}
                facts={about.rows}
                // Design Round 27 (29b): an empty date reads "Add".
                roastedPlaceholder="Add"
                roastedHint={roastedHint}
                onPickDate={() => {
                  Keyboard.dismiss();
                  setSheet('roasted');
                }}
                datePicking={sheet === 'roasted'}
                bestBefore={{
                  value: form.bestBefore,
                  picking: sheet === 'bestBefore',
                  onPick: () => {
                    Keyboard.dismiss();
                    setSheet('bestBefore');
                  },
                }}
                opened={
                  opened
                    ? {
                        value: openedAt,
                        hint: openedHint,
                        picking: sheet === 'opened',
                        onPick: () => {
                          Keyboard.dismiss();
                          setSheet('opened');
                        },
                      }
                    : undefined
                }
              />
            </View>

            <View style={styles.end}>
              {open ? <Button variant="secondary" label="Finish bag" onPress={finish} /> : null}
              <Pressable
                onPress={() => {
                  Keyboard.dismiss();
                  setSheet('delete');
                }}
                accessibilityRole="button"
                accessibilityHint={open ? 'Not finish — erases it' : 'For a bag added by mistake'}
                style={({ pressed }) => [styles.delete, pressed && styles.pressed]}>
                {/* 3g: the bin (3g draws 17, icon.md is 18) before the label; both
                    in color.text.destructive (Design Round 24). */}
                <View style={styles.deleteLabel}>
                  <Glyph name="trash" token={icon.md} color={color.icon.destructive} />
                  <Text variant="labelCaps" color="destructive">
                    Delete this bag
                  </Text>
                </View>
                <Text variant="bodySm" color="muted" style={styles.deleteHint}>
                  {open ? 'Not finish — erases it' : 'For a bag added by mistake'}
                </Text>
              </Pressable>
            </View>
          </View>
        </ScreenFrame>
      </View>

      <SaveBar
        changes={changes}
        onSave={save}
        note={cupCount > 0 ? `Applies to the ${cupCount === 1 ? 'cup' : `${countFormat.format(cupCount)} cups`} already logged from this bag.` : null}
      />

      {about.sheets}
      <PhotoSheet
        guide="bag"
        visible={photoSheet}
        onClose={() => setPhotoSheet(false)}
        onChosen={changePhoto}
        onRemove={stored.photo_uri ? () => changePhoto(null) : undefined}
      />
      <DateSheet
        visible={sheet === 'roasted'}
        onClose={() => setSheet(null)}
        label="Roasted on"
        value={form.roastedAt}
        maximum={new Date(roastMax)}
        onChange={(roastedAt) => setForm((f) => ({ ...f, roastedAt }))}
      />
      {/* Best before (29b): either side of today, never before the roast. The kind is fixed here: no switch. */}
      <DateSheet
        visible={sheet === 'bestBefore'}
        onClose={() => setSheet(null)}
        label="Best before"
        value={form.bestBefore}
        minimum={form.roastedAt != null ? new Date(form.roastedAt) : undefined}
        onChange={(bestBefore) => setForm((f) => ({ ...f, bestBefore }))}
      />
      <DateSheet
        visible={sheet === 'opened'}
        onClose={() => setSheet(null)}
        label="Opened on"
        value={openedDay}
        minimum={form.roastedAt != null ? new Date(form.roastedAt) : undefined}
        maximum={new Date(cupLimit)}
        // The same day keeps the stored moment (3c stores when it was opened).
        onChange={(day) => setOpenedAt(stored.opened_at != null && day === startOfDay(new Date(stored.opened_at)) ? stored.opened_at : day)}
      />
      <DiscardSheet
        visible={sheet === 'discard'}
        onClose={() => setSheet(null)}
        body="Your edits to this bag won't be saved. The bag stays as it was."
        onDiscard={() => {
          setSheet(null);
          leave();
        }}
      />
      {/* 36: 11b's sheet with "bag". */}
      <BottomSheet visible={sheet === 'delete'} onClose={() => setSheet(null)} swipeToClose>
        <Text variant="displaySm" color="primary">
          Delete this bag?
        </Text>
        <Text variant="body" color="secondary">
          {cupCount > 0
            ? `It's removed from My beans for good. Your ${cupCount === 1 ? 'logged cup keeps' : `${countFormat.format(cupCount)} logged cups keep`} its details.`
            : "It's removed from My beans for good."}
        </Text>
        {open ? (
          <Text variant="body" color="secondary">
            Drank it? Finish it instead. A finished bag can be reopened.
          </Text>
        ) : null}
        <View style={styles.sheetActions}>
          <Button variant="secondary" destructive label="Delete this bag" onPress={remove} />
          <Button variant="secondary" label="Keep it" onPress={() => setSheet(null)} />
        </View>
      </BottomSheet>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  page: {
    flex: 1,
  },
  body: {
    gap: space[20],
    // Room under the end actions, off the home indicator (as 2c, 3f).
    paddingBottom: layout.empty.block,
  },
  status: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[14],
  },
  statusText: {
    flex: 1,
    minWidth: 0,
    gap: spacing.gap.row,
  },
  details: {
    gap: spacing.gap.row,
  },
  end: {
    gap: spacing.gap.section,
  },
  // 3g: the delete row, the weak 1.5 frame (it's not the screen's main act).
  delete: {
    borderWidth: shape.borderWidth.weak,
    borderColor: color.border.muted,
    paddingVertical: spacing.inset.container.v,
    paddingHorizontal: spacing.inset.container.h,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.gap.row,
  },
  deleteLabel: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[8],
  },
  deleteHint: {
    flexShrink: 1,
    textAlign: 'right',
  },
  pressed: {
    backgroundColor: state.pressed.surface,
  },
  sheetActions: {
    marginTop: space[8],
    gap: spacing.gap.section,
  },
});
