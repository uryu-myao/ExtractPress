import { useMemo } from 'react';
import { Image, StyleSheet, View } from 'react-native';
import { gearThumbArtOf, gearThumbBoundsOf } from '../constants/gearArt';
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
 * Also one piece of From my shelf's Method row (GearStack, 44a / 44b): a
 * `width` × `height` box, not always square, the photo cropped to it (cover).
 * There the drawing is cropped to its object (`fill`, gearThumbBoundsOf) and
 * that fit whole in the box, so each object fills its piece as the boards
 * draw it, not at its relative size on the canvas (Uryu, 2026-12-12, on
 * device: "each one larger"): 'base' stands it on the box's bottom (the
 * overlapping pieces share one baseline, 44b), 'centre' centres it.
 *
 * Props: gear ({ category, art, photo_uri }), size (a size token: a square),
 * or width and height; fill ('base' | 'centre', optional)
 */
export default function GearThumb({ gear, size, width = size, height = size, fill }) {
  const own = useMemo(() => photoUri(gear.photo_uri), [gear.photo_uri]);
  const art = gearThumbArtOf(gear);
  if (own && width !== height) return <Image source={{ uri: own }} style={{ width, height }} resizeMode="cover" accessible={false} />;
  if (own || !art) return <PhotoPlaceholder size={size ?? height} photo={gear.photo_uri} />;
  const bounds = fill ? gearThumbBoundsOf(gear) : null;
  if (bounds) return <Cropped art={art} bounds={bounds} width={width} height={height} base={fill === 'base'} />;
  return <Image source={art} style={{ width, height }} resizeMode="contain" accessible={false} />;
}

/** The drawing scaled so its object ([x, y, w, h] of the canvas) fits the box, the rest of the canvas clipped. */
function Cropped({ art, bounds, width, height, base }) {
  const [bx, by, bw, bh] = bounds;
  const src = Image.resolveAssetSource(art);
  const aspect = src.height / src.width;
  const cw = Math.min(width / bw, height / (bh * aspect));
  const ch = cw * aspect;
  const ow = bw * cw;
  const oh = bh * ch;
  const left = (width - ow) / 2 - bx * cw;
  const top = (base ? height - oh : (height - oh) / 2) - by * ch;
  return (
    <View style={[styles.box, { width, height }]} accessible={false}>
      <Image source={art} style={[styles.canvas, { left, top, width: cw, height: ch }]} accessible={false} />
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    overflow: 'hidden',
  },
  canvas: {
    position: 'absolute',
  },
});
