import { useMemo } from 'react';
import { Image } from 'react-native';
import { gearThumbArtOf } from '../constants/gearArt';
import { photoUri } from '../data/photos';
import PhotoPlaceholder from './base/PhotoPlaceholder';

/**
 * A gear row's square thumbnail in Log a cup's Method sheet (Design Turn 42,
 * 43b, decided 2026-12-09), in the Bag sheet row's slot (RadioList `thumb`,
 * the bag's PhotoPlaceholder size):
 *   1. your own photo, cropped square (cover), as a bag's;
 *   2. else the default image: the catalogue item's own picture, or for gear
 *      written in by hand its kind's (gearThumbArtOf). The same asset as
 *      42a's thumbnail and the shelf tile, shown whole (contain) on the
 *      sheet's surface: how it sits in the square comes with the asset. No
 *      dot ground, no ink block.
 * With no drawing bundled at all, a gear row with no photo shows the bag's
 * no-photo look (PhotoPlaceholder).
 *
 * Props: gear ({ category, art, photo_uri }), size (a size token)
 */
export default function GearThumb({ gear, size }) {
  const own = useMemo(() => photoUri(gear.photo_uri), [gear.photo_uri]);
  const art = gearThumbArtOf(gear);
  if (own || !art) return <PhotoPlaceholder size={size} photo={gear.photo_uri} />;
  return <Image source={art} style={{ width: size, height: size }} resizeMode="contain" accessible={false} />;
}
