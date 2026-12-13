/**
 * A bag with no photo (visual-assets.md §8 B6; the visual agent's phase-2
 * delivery, design/visual/delivery/phase-2/bag-no-photo/, accepted for
 * on-device review 2026-12-13): one drawn bag for every bag the user added
 * without a photo, in its own inks (no tint). Both on a 5 : 7 canvas,
 * 160 x 224, the bag filling its height, centred, on the foot.
 *   large  the shelf tile, the Beans grid, the bag page (BagTile Drawn)
 *   small  the 46 pt row thumbnail, at 33 x 46 (BagThumb): drawn for that size
 * A photo, cut out or not, still wins.
 */
export const BAG_ART = {
  large: require('../../assets/bag/b6-bag-large.png'),
  small: require('../../assets/bag/b6-bag-small.png'),
  /** The canvas's width ÷ height. */
  aspect: 160 / 224,
};
