import GEAR_CATALOGUE from './gear.json';
import ART_BOUNDS from './gearArtBounds.json';

/**
 * The gear catalogue's art (Design Turn 41, 42a–42c, decided 2026-12-08):
 * the picture for a gear row's (or catalogue entry's) "art" key, the key a
 * pick copies onto the gear row (schema.ts gear.art). The same picture is
 * 3a's 60 × 80 thumbnail and the shelf tile's subject, placed by the tile's
 * box: free-standing, transparent, on a 4 : 5 canvas (160 x 200), fit whole
 * in the tile's box (visual-assets.md B5 (a), Uryu 2026-12-10; it was the
 * bag footprint's 5 : 7 until then).
 *
 * BY SHAPE FIRST, BY ENTRY LATER (Uryu, 2026-12-09): the drawings come one
 * per shape (B5: brewer-cone, grinder-hand, kettle-gooseneck, scale
 * required; brewer-flat, brewer-chemex, brewer-aeropress, grinder-electric,
 * kettle-narrow if time), each entry naming its shape in gear.json
 * ("shape"). A drawing of one entry, when there is time for it, wins over
 * its shape's: add it to BY_ENTRY under the entry's art key and nothing else
 * changes (the row already holds that key).
 *
 * Gear written in by hand has no art key, so it takes its KIND'S DEFAULT
 * drawing, the four required ones (gearThumbArtOf, gearSmallArtOf),
 * everywhere: the shelf tile, 42's picker, 43b's Method row, the gear page
 * (Uryu, 2026-12-10, on device: the ink block read as the old picture next
 * to the drawn ones; this changes 42c, which kept it the ink block outside
 * 43b's Method sheet). A photo still wins. The ink block stays only as the
 * fallback when no drawing is bundled at all.
 *
 * Files: assets/gear/<shape>.png or assets/gear/<art key>.png, with
 * @2x / @3x, required below. After replacing or adding a large drawing, run
 * npm run gen:gearbounds (gearArtBounds.json: where its object sits).
 *
 * THE ART (2026-12-10): the visual agent's phase-2 delivery, copied in from
 * design/visual/delivery/phase-2/ as <name> / <name>-small (@2x / @3x):
 *   - gear-models/: all twenty catalogue models, one each (BY_ENTRY);
 *   - gear-illustrated/: the nine shapes (BY_SHAPE), now drawn only for gear
 *     written in by hand (its kind's: KIND_DEFAULT) and as a fallback;
 *   - gear-custom-defaults/: the four kinds' defaults drawn again in a
 *     lighter ink, #386D9B against the models' #0A4884, so gear written in
 *     by hand reads as a stand-in, not a model (replacing those four).
 * Large: a 160 x 200 transparent canvas, each object at its relative size
 * (D8) and centred (D9). Small: a 62 square on paper.
 */
// Large (B5 (a)): the shelf tile, 42's picker thumbnail, 43b's Method row.
const BY_SHAPE = {
  'brewer-cone': require('../../assets/gear/brewer-cone.png'),
  'grinder-hand': require('../../assets/gear/grinder-hand.png'),
  'kettle-gooseneck': require('../../assets/gear/kettle-gooseneck.png'),
  'scale': require('../../assets/gear/scale.png'),
  'brewer-flat': require('../../assets/gear/brewer-flat.png'),
  'brewer-chemex': require('../../assets/gear/brewer-chemex.png'),
  'brewer-aeropress': require('../../assets/gear/brewer-aeropress.png'),
  'grinder-electric': require('../../assets/gear/grinder-electric.png'),
  'kettle-narrow': require('../../assets/gear/kettle-narrow.png'),
};

// Small (B5 (b)): the gear page's placeholder square, the fill drawn in.
const BY_SHAPE_SMALL = {
  'brewer-cone': require('../../assets/gear/brewer-cone-small.png'),
  'grinder-hand': require('../../assets/gear/grinder-hand-small.png'),
  'kettle-gooseneck': require('../../assets/gear/kettle-gooseneck-small.png'),
  'scale': require('../../assets/gear/scale-small.png'),
  'brewer-flat': require('../../assets/gear/brewer-flat-small.png'),
  'brewer-chemex': require('../../assets/gear/brewer-chemex-small.png'),
  'brewer-aeropress': require('../../assets/gear/brewer-aeropress-small.png'),
  'grinder-electric': require('../../assets/gear/grinder-electric-small.png'),
  'kettle-narrow': require('../../assets/gear/kettle-narrow-small.png'),
};

// Each catalogue model's own drawing (gear.json "art"), large and small: wins over its shape's.
const BY_ENTRY = {
  'hario-v60-02': require('../../assets/gear/hario-v60-02.png'),
  'aeropress': require('../../assets/gear/aeropress.png'),
  'kalita-wave-185': require('../../assets/gear/kalita-wave-185.png'),
  'chemex-6-cup': require('../../assets/gear/chemex-6-cup.png'),
  'origami-dripper-s': require('../../assets/gear/origami-dripper-s.png'),
  'comandante-c40': require('../../assets/gear/comandante-c40.png'),
  '1zpresso-jx-pro': require('../../assets/gear/1zpresso-jx-pro.png'),
  'timemore-c3': require('../../assets/gear/timemore-c3.png'),
  'kalita-nice-cut-g': require('../../assets/gear/kalita-nice-cut-g.png'),
  'hario-mini-mill-slim': require('../../assets/gear/hario-mini-mill-slim.png'),
  'fellow-stagg-ekg': require('../../assets/gear/fellow-stagg-ekg.png'),
  'hario-v60-buono': require('../../assets/gear/hario-v60-buono.png'),
  'brewista-artisan': require('../../assets/gear/brewista-artisan.png'),
  'takahiro-shizuku-0-9-l': require('../../assets/gear/takahiro-shizuku-0-9-l.png'),
  'balmuda-the-pot': require('../../assets/gear/balmuda-the-pot.png'),
  'timemore-black-mirror': require('../../assets/gear/timemore-black-mirror.png'),
  'acaia-pearl': require('../../assets/gear/acaia-pearl.png'),
  'hario-v60-drip-scale': require('../../assets/gear/hario-v60-drip-scale.png'),
  'brewista-smart-scale-ii': require('../../assets/gear/brewista-smart-scale-ii.png'),
  'felicita-arc': require('../../assets/gear/felicita-arc.png'),
};

const BY_ENTRY_SMALL = {
  'hario-v60-02': require('../../assets/gear/hario-v60-02-small.png'),
  'aeropress': require('../../assets/gear/aeropress-small.png'),
  'kalita-wave-185': require('../../assets/gear/kalita-wave-185-small.png'),
  'chemex-6-cup': require('../../assets/gear/chemex-6-cup-small.png'),
  'origami-dripper-s': require('../../assets/gear/origami-dripper-s-small.png'),
  'comandante-c40': require('../../assets/gear/comandante-c40-small.png'),
  '1zpresso-jx-pro': require('../../assets/gear/1zpresso-jx-pro-small.png'),
  'timemore-c3': require('../../assets/gear/timemore-c3-small.png'),
  'kalita-nice-cut-g': require('../../assets/gear/kalita-nice-cut-g-small.png'),
  'hario-mini-mill-slim': require('../../assets/gear/hario-mini-mill-slim-small.png'),
  'fellow-stagg-ekg': require('../../assets/gear/fellow-stagg-ekg-small.png'),
  'hario-v60-buono': require('../../assets/gear/hario-v60-buono-small.png'),
  'brewista-artisan': require('../../assets/gear/brewista-artisan-small.png'),
  'takahiro-shizuku-0-9-l': require('../../assets/gear/takahiro-shizuku-0-9-l-small.png'),
  'balmuda-the-pot': require('../../assets/gear/balmuda-the-pot-small.png'),
  'timemore-black-mirror': require('../../assets/gear/timemore-black-mirror-small.png'),
  'acaia-pearl': require('../../assets/gear/acaia-pearl-small.png'),
  'hario-v60-drip-scale': require('../../assets/gear/hario-v60-drip-scale-small.png'),
  'brewista-smart-scale-ii': require('../../assets/gear/brewista-smart-scale-ii-small.png'),
  'felicita-arc': require('../../assets/gear/felicita-arc-small.png'),
};

/** art key → its B5 shape, from the catalogue. */
const SHAPE_OF = Object.fromEntries(GEAR_CATALOGUE.map((g) => [g.art, g.shape]));

/** Each kind's default drawing (B5's required four): 43b's stand-in for gear with no picture of its own. */
const KIND_DEFAULT = { brewer: 'brewer-cone', grinder: 'grinder-hand', kettle: 'kettle-gooseneck', scale: 'scale' };

/** A gear row's (or catalogue entry's) picture, or null when none is bundled. */
export const gearArtOf = (key) => (key ? BY_ENTRY[key] ?? BY_SHAPE[SHAPE_OF[key]] ?? null : null);

/**
 * The gear page's placeholder (B5 (b), 19c / 3e): a catalogue model's
 * own drawing, else its shape's, else its kind's (written in by hand), on
 * its filled square;
 * null (the cup placeholder) only when none is bundled. A photo still wins
 * (the caller's).
 */
export const gearSmallArtOf = (gear) =>
  (gear.art ? BY_ENTRY_SMALL[gear.art] ?? BY_SHAPE_SMALL[SHAPE_OF[gear.art]] : null) ?? BY_SHAPE_SMALL[KIND_DEFAULT[gear.category]] ?? null;

/** The large drawing's file name for a gear row: its model's, else its shape's, else its kind's; null when none is bundled. */
const thumbKeyOf = (gear) => {
  if (gear.art && BY_ENTRY[gear.art]) return gear.art;
  if (gear.art && BY_SHAPE[SHAPE_OF[gear.art]]) return SHAPE_OF[gear.art];
  return BY_SHAPE[KIND_DEFAULT[gear.category]] ? KIND_DEFAULT[gear.category] : null;
};

/** A gear row's ({ category, art }) picture: its own, else its kind's (written in by hand); null when none is bundled. Shelf tile, picker, Method row. */
export const gearThumbArtOf = (gear) => {
  const key = thumbKeyOf(gear);
  return key ? BY_ENTRY[key] ?? BY_SHAPE[key] : null;
};

/**
 * Where gearThumbArtOf's object sits on its canvas, [x, y, w, h] as shares of
 * it, the white outline included (gearArtBounds.json, from
 * npm run gen:gearbounds); null when unknown. From my shelf's Method row
 * crops to it (GearThumb `fill`).
 */
export const gearThumbBoundsOf = (gear) => {
  const key = thumbKeyOf(gear);
  return (key && ART_BOUNDS[key]) ?? null;
};
