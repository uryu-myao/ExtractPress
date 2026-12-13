import { useEffect, useState } from 'react';
import { Alert, Pressable, StyleSheet, View } from 'react-native';
import AxisReadout, { AxisReadouts } from '../components/base/AxisReadout';
import Badge from '../components/base/Badge';
import BagThumb from '../components/BagThumb';
import FieldRow from '../components/base/FieldRow';
import Chevron from '../components/base/Chevron';
import DashedRule from '../components/base/DashedRule';
import Glyph from '../components/base/Glyph';
import IconButton from '../components/base/IconButton';
import SectionLabel from '../components/base/SectionLabel';
import Text from '../components/base/Text';
import DnaChange from '../components/DnaChange';
import GearStack from '../components/GearStack';
import { whenLine } from '../components/WhenMeta';
import { MODE_LABEL, NONE, cupTitle, tidyNote } from '../constants/cups';
import { daysBetween, formatDay } from '../constants/dates';
import { FLAVOUR_LIMIT } from '../constants/flavours';
import { CUP_GEAR, cupGearNames, methodText } from '../constants/gear';
import { AXIS_SCALE, stepWordOf, TASTE_AXES } from '../constants/tasteAxes';
import { useDatabase } from '../data/DatabaseProvider';
import { getCup, getCupPictures, onCupsChanged, onShelfChanged } from '../data/repository';
import { requestPush } from '../navigation';
import { color, dashed, icon, layout, shape, size, space, spacing, state } from '../theme/tokens';
import { RATING_COPY } from './RecordCoffeeScreen';
import ScreenFrame from './ScreenFrame';

/**
 * 2c — one cup, read only (in V1, decided 2026-10-11). Opened from a 2a row;
 * 5c's "See this record" will open it too.
 *
 * Header: ScreenFrame's compact header, as 5a (2026-10-11, on device: the
 * stacked Back + title made the header too tall): Back and the cup's name on
 * one row, 2 lines at most (user data). No meta column: with 5a's date / time
 * column beside it, even "Ethiopia Guji" wrapped to two lines. The body opens
 * with the date line (2c's "Wed, Apr 8 · 08:20 · Morning", accent) and the
 * mode Badge on one row, then the roaster line and the stars.
 *
 * The pencil at the header's right opens 11a (Edit cup), pushed over this.
 *
 * Not shown in V1 (decided 2026-10-11):
 *   - share (no mock says what it shares; gaps.md 32)
 *   - the photo area (no camera in V1; a placeholder is Design's: design-missing.md 6)
 *   - "22 clicks" and "My default brewer" (gaps.md 33)
 * "Feeds my taste DNA" opens 8f (D-48, restored 2026-10-21 with 8f). A whole
 * block, so a chevron by its heading (§1 Tap affordance), and the pressed
 * fill bleeds to the screen's edges (state.pressed.row). Not the mock's
 * dashed frame: §8 keeps dashed for empty states.
 *
 * "Where it sat" draws this cup's own values: AxisReadout's entered tone
 * (a pin in the axis colour on the ruler, 41b; "Not noted" with no "yet"), as 11a.
 * "Feeds my taste DNA" holds the sentence and the change tags (23g), from
 * the stored dna_change, so they match what 5c showed at save time.
 *
 * A cup logged before Reset my taste DNA (Design Round 25, A2) keeps its
 * stored change, true of that day, under "Fed my taste DNA"; below a dashed
 * dividerSoft (the block's second part), "Logged before the reset on Nov 10,
 * so it isn't in my taste DNA now." (bodySm, muted; the date answers "which
 * reset?"). The chevron still opens 8f: the profile as it stands now.
 */
/** "Blue Bottle · day 7 when brewed": day only with a roast date, never negative. */
function subtitle(cup) {
  if (cup.mode !== 'made_it') return cupTitle(cup).source;
  // No bag: the absence is said once, here (Design 12a).
  if (!cup.bean_name) return cupTitle(cup).noBag;
  const day = cup.bean_roasted_at != null ? daysBetween(cup.bean_roasted_at, cup.logged_at) : null;
  return [cup.bean_roaster, day != null && day >= 0 ? `day ${day} when brewed` : null].filter(Boolean).join(' · ') || undefined;
}

/**
 * A rating as five stars, display only. size 'md' (20, 2c's mock; enlarged
 * on device 2026-10-13 from 14) or 'sm' (14, 11a's As logged). The empty
 * star is the stroke glyph at the same size, in border.muted.
 */
const STAR = {
  md: { fill: icon.fill.md, empty: { size: icon.fill.md.size, strokeWidth: icon.md.strokeWidth } },
  sm: { fill: icon.fill.sm, empty: icon.xs },
};

export function Stars({ rating, size = 'md' }) {
  const star = STAR[size];
  return (
    <View style={styles.stars} accessible accessibilityLabel={`${rating} of 5`}>
      {[1, 2, 3, 4, 5].map((n) =>
        n <= rating ? (
          <Glyph key={n} name="star" token={star.fill} filled />
        ) : (
          <Glyph key={n} name="star" token={star.empty} color={color.border.muted} />
        )
      )}
    </View>
  );
}

/**
 * "What I logged": the shelf part, I made it only (Packaged: Round 7;
 * Barista: Round 16, B4). The rows are From my shelf's, read only (Uryu,
 * 2026-12-13, on device: they still had the old look, no pictures): the Bag
 * row with the bag's cutout (BagThumb, else its photo), the Method row with the cup's gear as pictures
 * (GearStack, Design Turn 43, 44a / 44b) and its words (methodText: the
 * brewer, the grinder or "No grinder" under it). The names are the cup's own
 * copies; the pictures are read through its ids (getCupPictures), so gear
 * deleted since shows its kind's drawing and a bag deleted since the
 * placeholder.
 * TODO(Design): 2c isn't drawn with pictures; this copies 5a's rows.
 */
function Logged({ cup, pictures }) {
  // The cup's gear in the sheet's order (CUP_GEAR), each its name copy and its row's picture.
  const byCategory = Object.fromEntries(
    CUP_GEAR.filter((r) => cup[r.name]).map((r) => [
      r.category,
      { id: r.category, category: r.category, name: cup[r.name], art: null, photo_uri: null, ...pictures?.gear[r.category] },
    ])
  );
  const pieces = CUP_GEAR.map((r) => byCategory[r.category]).filter(Boolean);
  const method = pieces.length ? methodText(byCategory) : null;
  return (
    <View style={styles.card}>
      {/* No bag: the Bag row is hidden, since a row reading "—" looks like
          missing data (12a). Method stays even when it repeats the title:
          it is the record, with the grinder. */}
      {cup.bean_name ? (
        <FieldRow
          readOnly
          thumb={<BagThumb bag={pictures?.bag ?? {}} size={size.field.height} />}
          label="Bag"
          value={cup.bean_name}
          // "from my shelf": the cup still points at a bag on the shelf.
          meta={[cup.bean_roaster, cup.bag_id != null ? 'from my shelf' : null].filter(Boolean).join(' · ') || undefined}
        />
      ) : null}
      {method ? (
        <FieldRow readOnly divided={Boolean(cup.bean_name)} thumb={<GearStack pieces={pieces} />} label="Method" value={method.value} meta={method.meta} />
      ) : (
        <FieldRow readOnly divided={Boolean(cup.bean_name)} label="Method" value={NONE} />
      )}
    </View>
  );
}

export default function CupRecordScreen({ id, onBack, onEdit }) {
  const db = useDatabase();
  const [cup, setCup] = useState(null);
  const [pictures, setPictures] = useState(null);

  useEffect(() => {
    const load = () =>
      getCup(db, id)
        // Both at once, so the rows don't first draw the kinds' drawings.
        .then(async (row) => {
          const pics = row ? await getCupPictures(db, row) : null;
          setPictures(pics);
          setCup(row);
        })
        .catch((error) => {
          console.error('[cup] could not read', error);
          Alert.alert("Couldn't read this cup", String(error?.message ?? error));
        });
    load();
    // A bag's or gear's photo changed on the shelf changes the pictures here.
    const offCups = onCupsChanged(load);
    const offShelf = onShelfChanged(load);
    return () => {
      offCups();
      offShelf();
    };
  }, [db, id]);

  if (!cup) return null;
  const noted = TASTE_AXES.filter((a) => cup.axes[a.id] != null).length;
  const change = cup.dna_change ? JSON.parse(cup.dna_change) : null;
  const sub = subtitle(cup);
  const note = tidyNote(cup.note);

  return (
    <ScreenFrame
      scroll
      compact
      userTitle
      title={cupTitle(cup).title}
      leading={<IconButton icon="chevronLeft" accessibilityLabel="Back" onPress={onBack} />}
      trailing={<IconButton icon="pencil" accessibilityLabel="Edit cup" onPress={() => onEdit(cup)} />}>
      <View style={styles.body}>
        <View style={styles.lead}>
          <View style={styles.whenRow}>
            <Text variant="labelEyebrow" color="accent" style={styles.when}>
              {whenLine(new Date(cup.logged_at))}
            </Text>
            <Badge label={MODE_LABEL[cup.mode]} tone="selected" placement="standalone" />
          </View>
          {sub ? (
            <Text variant="body" color="muted" truncate="meta">
              {sub}
            </Text>
          ) : null}
          {cup.rating ? (
            <View style={styles.ratingRow}>
              <Stars rating={cup.rating} />
              <Text variant="labelCaps" color="muted">
                {RATING_COPY[cup.rating]}
              </Text>
            </View>
          ) : null}
        </View>

        {/* Neither bag nor gear: the whole section goes (Design Round 4); the
            title and "No bag or gear noted" under it say what's missing. */}
        {/* Packaged and Barista: hidden too — it would only repeat the
            title and the line under it (Design Round 7, 14b; Round 16, B4).
            2c for a Barista cup is answered in words, not drawn. */}
        {cup.mode === 'made_it' && (cup.bean_name || cupGearNames(cup).length) ? (
          <View style={styles.section}>
            <SectionLabel variant="plain" label="What I logged" />
            <Logged cup={cup} pictures={pictures} />
          </View>
        ) : null}

        <View style={styles.card}>
          <View style={styles.cardInner}>
            <Text variant="displaySm" color="accent">
              Where it sat
            </Text>
            <Text variant="body" color="muted">
              {`${noted} of ${TASTE_AXES.length} axes noted. Untouched ones stay out of my taste DNA.`}
            </Text>
            <AxisReadouts style={styles.axes}>
              {TASTE_AXES.map((axis) => {
                const value = cup.axes[axis.id] ?? null;
                return (
                  <AxisReadout
                    key={axis.id}
                    axis={axis.id}
                    tone="entered"
                    value={value}
                    accessibilityLabel={`${axis.label}, ${value == null ? 'not noted' : `${value} of ${AXIS_SCALE.max}, ${stepWordOf(value)}`}`}
                  />
                );
              })}
            </AxisReadouts>
          </View>
        </View>

        {cup.flavours.length ? (
          <View style={styles.section}>
            <SectionLabel variant="plain" label="Flavors" status="count" statusLabel={`${cup.flavours.length} of ${FLAVOUR_LIMIT}`} />
            {/* Display only: Badges (fill, no frame), so they never look like
                5b's pressable chips (§1 Tap affordance; drift D-50). */}
            <View style={styles.flavours}>
              {cup.flavours.map((w) => (
                <Badge key={w} label={w} tone="accent" placement="standalone" />
              ))}
            </View>
          </View>
        ) : null}

        {note ? (
          <View style={styles.section}>
            <SectionLabel variant="plain" label="My words" />
            <Text variant="note" color="primary">
              {note}
            </Text>
          </View>
        ) : null}

        <Pressable
          onPress={() => requestPush({ name: 'dna' })}
          accessibilityRole="button"
          accessibilityHint="Opens My taste DNA"
          style={({ pressed }) => [styles.section, styles.feeds, pressed && styles.feedsPressed]}>
          <View style={styles.feedsHead}>
            <Text variant="labelCaps" color="accent">
              {cup.before_reset ? 'Fed my taste DNA' : 'Feeds my taste DNA'}
            </Text>
            <Chevron />
          </View>
          <DnaChange change={change} />
          {cup.before_reset ? (
            <>
              <DashedRule token={dashed.dividerSoft} />
              <Text variant="bodySm" color="muted">
                {`Logged before the reset on ${formatDay(cup.reset_at)}, so it isn't in my taste DNA now.`}
              </Text>
            </>
          ) : null}
        </Pressable>
      </View>
    </ScreenFrame>
  );
}

const styles = StyleSheet.create({
  body: {
    gap: space[20],
    // Room under the last block so the bottom bar never covers it (as 2a).
    paddingBottom: layout.empty.block,
  },
  whenRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.gap.section,
  },
  when: {
    flex: 1,
  },
  lead: {
    gap: spacing.gap.row,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[14],
  },
  stars: {
    flexDirection: 'row',
    gap: spacing.gap.tight,
  },
  section: {
    gap: spacing.gap.row,
  },
  // Out to the screen's edges, padded back in: the content stays put.
  feeds: {
    marginHorizontal: -layout.gutter,
    paddingHorizontal: layout.gutter,
    paddingVertical: spacing.gap.row,
    marginVertical: -spacing.gap.row,
  },
  feedsPressed: {
    backgroundColor: state.pressed.row,
  },
  feedsHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  card: {
    borderWidth: shape.borderWidth.box,
    borderColor: color.border.container,
    backgroundColor: color.surface.raised,
  },
  cardInner: {
    paddingVertical: spacing.inset.container.v,
    paddingHorizontal: spacing.inset.container.h,
    gap: spacing.gap.row,
  },
  axes: {
    marginTop: spacing.gap.section,
  },
  flavours: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.gap.row,
  },
});
