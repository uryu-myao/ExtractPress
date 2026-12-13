import { useMemo } from 'react';
import { Image, StyleSheet, View } from 'react-native';
import { ShelfTile, footprintOf } from './BagTile';
import GearIcon from './GearIcon';
import Text from './base/Text';
import { formatLastUsed } from '../constants/dates';
import { GEAR_CATEGORY } from '../constants/gear';
import { gearThumbArtOf } from '../constants/gearArt';
import { photoUri } from '../data/photos';
import { color, component } from '../theme/tokens';

const tile = component.bagTile;
const icon = component.gearTile.icon;

/**
 * A piece of gear as a tile (Design Round 31 addendum, 2026-11-24: 37b on
 * Home, 37n in the grid, 37o "one system", 37p the icon). The bag tile's
 * box and caption (ShelfTile), filled with the first of three objects
 * (GearPicture; the order is Design Turn 41, 42c, 2026-12-08):
 *   a · photo     the print: the photo centre-cropped to the 5 : 7
 *                 footprint, in a white mat (tile.mat of its width), on the
 *                 baseline. Gear is never lifted: the print is the same
 *                 object the beans tab shows when a lift fails
 *   b · art       a catalogue pick's picture (gear.art, constants/gearArt.js),
 *                 free on the dots. Not in the footprint: the drawing's
 *                 4 : 5 canvas fits the tile's box whole (contain), each
 *                 object at its relative size and centred in it (B5 (a),
 *                 Uryu 2026-12-10: the 5 : 7 footprint, made for tall bags,
 *                 left wide gear small and the top of the tile empty). My
 *                 gear's grid box is 4 : 5 itself (gearTile.grid); Home's
 *                 144 x 160 shelf and the picker's 60 x 80 centre it. This
 *                 changes 37n, which drew the ink block
 *                 Gear written in by hand takes its kind's drawing
 *                 (gearThumbArtOf; Uryu 2026-12-10, changing 42c)
 *   c · neither   the ink block (only when no drawing is bundled): the footprint in
 *                 ink, the maker as its eyebrow (paper at 72 %), the type's
 *                 icon (GearIcon) in paper, gearTile.icon.share of the
 *                 block's width, centred across, its centre at centreY of
 *                 the block's height
 * Caption: the name; the type (Brewer / Grinder / Kettle / Scale); the
 * status (gearStatus).
 *
 * Props: gear (a listGearWithUse row), width, height, onPress
 */
export default function GearTile({ gear, width, height, onPress }) {
  const status = gearStatus(gear);
  const kind = GEAR_CATEGORY[gear.category];
  return (
    <ShelfTile
      width={width}
      height={height}
      onPress={onPress}
      accessibilityLabel={[gear.name, kind, status?.text].filter(Boolean).join(', ')}
      name={gear.name}
      meta={kind}
      status={status?.text}
      statusColor={status?.color}>
      <GearPicture gear={gear} width={width} height={height} />
    </ShelfTile>
  );
}

/**
 * What stands in a gear tile's footprint, photo → art → ink block (above),
 * for a box `width` × `height`. Also 3a's 60 × 80 thumbnail (GearPickList:
 * "the shelf tile scaled down", 42c), which passes eyebrow={false}: the
 * maker at the tile's size doesn't fit a 43-wide block.
 * gear: { category, maker?, art?, photo_uri? }.
 */
export function GearPicture({ gear, width, height, eyebrow = true }) {
  const f = footprintOf(width, height);
  const photo = useMemo(() => photoUri(gear.photo_uri), [gear.photo_uri]);
  const art = gearThumbArtOf(gear);
  if (photo) {
    return (
      <View style={[styles.print, { left: f.x, top: f.top, width: f.w, height: f.h, padding: f.w * tile.mat }]}>
        <Image source={{ uri: photo }} style={styles.fill} resizeMode="cover" accessible={false} />
      </View>
    );
  }
  if (art) {
    // Sized by number: a bare absolute fill leaves an Image at its file's own size (160 x 200), from the corner.
    return <Image source={art} style={[styles.art, { width, height }]} resizeMode="contain" accessible={false} />;
  }
  const size = f.w * icon.share;
  const inset = tile.letter.eyebrowInset;
  return (
    <View style={[styles.block, { left: f.x, top: f.top, width: f.w, height: f.h }]}>
      {gear.maker && eyebrow ? (
        <Text variant="tileEyebrow" color="onInverse" truncate="meta" style={{ position: 'absolute', top: inset, left: inset, right: inset, opacity: tile.letter.eyebrowOpacity }}>
          {gear.maker}
        </Text>
      ) : null}
      <View style={{ position: 'absolute', left: (f.w - size) / 2, top: f.h * icon.centreY - size / 2 }}>
        <GearIcon category={gear.category} size={size} color={color.text.onInverse} />
      </View>
    </View>
  );
}

/**
 * The gear tile's status line (Design Round 31 addendum): "Default · 14
 * cups" in text.accent for the default of its kind (17a's DEFAULT badge, as
 * words; "Default" alone before its first cup); "3 cups · 6 days ago" for
 * other gear that has been used (formatLastUsed: today, yesterday, N days
 * ago, then the date); none before its first cup.
 * Every kind counts, kettles and scales too: a cup records them since
 * migration 14 (Design's note that it doesn't predates that).
 */
export function gearStatus(g) {
  const cups = g.cups ? (g.cups === 1 ? '1 cup' : `${g.cups} cups`) : null;
  if (g.is_default) return { text: cups ? `Default · ${cups}` : 'Default', color: 'accent' };
  if (cups) return { text: g.last_used_at != null ? `${cups} · ${formatLastUsed(g.last_used_at)}` : cups, color: 'muted' };
  return null;
}

/**
 * A gear row's line in Log a cup's Method sheet (Design Turn 42, 43b,
 * 2026-12-09): how much it's used, never its kind (the sheet's Brewer /
 * Grinder eyebrow says it).
 *   "14 cups · last used today" (today, yesterday, N days ago: "last used"
 *   before formatLastUsed's words), "3 cups · Apr 2" (a date stands alone),
 *   "Not used yet"; gear written in by hand (no catalogue line, meta NULL):
 *   "Added by you · 2 cups", "Added by you · Not used yet".
 * TODO(Design): 43b words today and a date only; "last used yesterday",
 * "last used 6 days ago" and the written-in, unused line are ours.
 * g: listGear's row (cups, last_used_at, meta).
 */
export function gearUseLine(g) {
  const cups = g.cups ? (g.cups === 1 ? '1 cup' : `${g.cups} cups`) : null;
  if (g.meta == null) return `Added by you · ${cups ?? 'Not used yet'}`;
  if (!cups) return 'Not used yet';
  if (g.last_used_at == null) return cups;
  const when = formatLastUsed(g.last_used_at);
  return /\d$/.test(when) ? `${cups} · ${when}` : `${cups} · last used ${when}`;
}

const styles = StyleSheet.create({
  // The art: its canvas fit whole in the tile's box.
  art: {
    position: 'absolute',
    left: 0,
    top: 0,
  },
  print: {
    position: 'absolute',
    backgroundColor: color.surface.raised,
  },
  fill: {
    flex: 1,
  },
  block: {
    position: 'absolute',
    backgroundColor: color.surface.inverse,
    overflow: 'hidden',
  },
});
