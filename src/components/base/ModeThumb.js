import { useMemo } from 'react';
import { Image, StyleSheet, View } from 'react-native';
import { MODE_ICON } from '../../constants/modeIcons';
import { photoUri } from '../../data/photos';
import { color, component, dashed, icon } from '../../theme/tokens';
import Glyph from './Glyph';

const archive = component.archive;

/** The empty archive's example glyph (34b), in text.placeholder: not one of the category icons. */
const GHOST_GLYPH = 'dripperCone';

/**
 * Records' thumb (handoff-records §3, 34c): the mode is shown, not read.
 * A 48 square in a 1.5 border.muted frame.
 *   No photo:   the mode's tint, its category icon (MODE_ICON records,
 *               icon.mode's 22, centred) in the mode's ink, which the PNG
 *               carries.
 *   With photo: the photo fills it; the mode becomes a 20 corner mark at the
 *               bottom-left (tint, the same frame, MODE_ICON corner at
 *               icon.mark's 12, centred), laid over the thumb's own frame.
 * The icons: visual-assets.md A1 (b) / (c), the visual agent's PNGs
 * (2026-12-13), in place of the generic glyphs (dripperCone, cupSaucer,
 * canTall).
 *   ghost:      the empty archive's example (34b): dashed frame, no fill,
 *               the dripper in text.placeholder. Not a thing to press.
 * Replaces 10a's generic cup on a beige tile in Records (PhotoPlaceholder
 * keeps it everywhere else).
 *
 * Props: mode ('made_it' | 'barista' | 'packaged'), photo (a photo's id,
 * cups.photo_uri; optional), ghost, size (the square's side; archive.thumb's
 * 48 by default; 5b's summary row passes its 40)
 */
export default function ModeThumb({ mode, photo, ghost = false, size }) {
  const side = size ? { width: size, height: size } : null;
  const uri = useMemo(() => (ghost ? null : photoUri(photo)), [photo, ghost]);
  if (ghost) {
    return (
      <View style={[styles.box, side, styles.ghost]} accessible={false}>
        <Glyph name={GHOST_GLYPH} token={icon.mode} color={color.text.placeholder} />
      </View>
    );
  }
  const pair = archive.mode[mode] ?? archive.mode.made_it;
  const art = MODE_ICON[mode] ?? MODE_ICON.made_it;
  if (uri) {
    return (
      <View style={[styles.box, side]} accessible={false}>
        <Image source={{ uri }} style={StyleSheet.absoluteFill} resizeMode="cover" />
        <View style={[styles.corner, { backgroundColor: pair.tint }]}>
          <Image source={art.corner} style={styles.mark} resizeMode="contain" accessible={false} />
        </View>
      </View>
    );
  }
  return (
    <View style={[styles.box, side, { backgroundColor: pair.tint }]} accessible={false}>
      <Image source={art.records} style={styles.mode} resizeMode="contain" accessible={false} />
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    width: archive.thumb,
    height: archive.thumb,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: archive.frame.width,
    borderColor: archive.frame.color,
    overflow: 'hidden',
  },
  mode: {
    width: icon.mode.size,
    height: icon.mode.size,
  },
  mark: {
    width: icon.mark.size,
    height: icon.mark.size,
  },
  ghost: {
    borderStyle: dashed.ghost.style,
    borderWidth: dashed.ghost.width,
    borderColor: dashed.ghost.color,
  },
  // Absolute children sit inside the border: pulled out by its width, the
  // mark's frame lies on the thumb's at the corner.
  corner: {
    position: 'absolute',
    left: -archive.frame.width,
    bottom: -archive.frame.width,
    width: archive.corner,
    height: archive.corner,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: archive.frame.width,
    borderColor: archive.frame.color,
  },
});
