import { useMemo } from 'react';
import { Image, View } from 'react-native';
import { useAspect } from './BagTile';
import { BAG_ART } from '../constants/bagArt';
import { cutoutEdges, cutoutUri, photoUri } from '../data/photos';
import PhotoPlaceholder from './base/PhotoPlaceholder';

/**
 * A bag's square thumbnail in a row (Uryu, 2026-12-13: the cutout, as the
 * shelf shows the bag): Log a cup's From my shelf Bag row and its Bag sheet,
 * Edit cup's, and the cup's What I logged (2c).
 *   1. lifted: the shelf's cutout (cutoutUri 'small'), whole in the square
 *      on the row's surface, no frame. A side the cutout runs into (a held
 *      bag's wrist) is snapped to that edge, as on the shelf (bottom, right;
 *      a cut on the top or left moves nothing), else it is centred;
 *   2. not lifted: the photo cropped square (PhotoPlaceholder, as before);
 *   3. no photo: the drawn bag (BAG_ART small, visual-assets.md B6, 2026-12-13),
 *      whole and centred in the square (about 33 x 46), on the row's own
 *      surface: no grey square, no cup glyph.
 * Also Finished bags' rows and search's BEANS rows (ItemRow `thumb`).
 * TODO(Design): the cutout here isn't drawn; the shelf tile's rule at 46.
 *
 * Props: bag ({ photo_uri, photo_cutout }), size (a size token: the square)
 */
export default function BagThumb({ bag, size }) {
  const edges = cutoutEdges(bag.photo_cutout);
  const cut = useMemo(() => (edges ? cutoutUri(bag.photo_uri, 'small') : null), [bag.photo_uri, bag.photo_cutout]); // eslint-disable-line react-hooks/exhaustive-deps
  const aspect = useAspect(cut);
  const photo = useMemo(() => (cut ? null : photoUri(bag.photo_uri)), [cut, bag.photo_uri]);
  if (!cut && photo) return <PhotoPlaceholder size={size} photo={bag.photo_uri} />;
  if (!cut) {
    const w = size * BAG_ART.aspect;
    return (
      <View style={{ width: size, height: size, alignItems: 'center' }} accessible={false}>
        <Image source={BAG_ART.small} style={{ width: w, height: size }} accessible={false} />
      </View>
    );
  }
  if (!aspect) return <View style={{ width: size, height: size }} />;
  const h = Math.min(size, size / aspect);
  const w = h * aspect;
  const left = edges.right ? size - w : (size - w) / 2;
  const top = edges.bottom ? size - h : (size - h) / 2;
  return (
    <View style={{ width: size, height: size }} accessible={false}>
      <Image source={{ uri: cut }} style={{ position: 'absolute', left, top, width: w, height: h }} accessible={false} />
    </View>
  );
}
