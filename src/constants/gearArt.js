import GEAR_CATALOGUE from './gear.json';

/**
 * The gear catalogue's art (Design Turn 41, 42a–42c, decided 2026-12-08):
 * the picture for a gear row's (or catalogue entry's) "art" key, the key a
 * pick copies onto the gear row (schema.ts gear.art). The same picture is
 * 3a's 60 × 80 thumbnail and the shelf tile's subject, placed by the tile's
 * footprint (BagTile footprintOf): free-standing, transparent, on a 5 : 7
 * canvas the footprint's shape (visual-assets.md B5 (a)).
 *
 * BY SHAPE FIRST, BY ENTRY LATER (Uryu, 2026-12-09): the drawings come one
 * per shape (B5: brewer-cone, grinder-hand, kettle-gooseneck, scale
 * required; brewer-flat, brewer-chemex, brewer-aeropress, grinder-electric,
 * kettle-narrow if time), each entry naming its shape in gear.json
 * ("shape"). A drawing of one entry, when there is time for it, wins over
 * its shape's: add it to BY_ENTRY under the entry's art key and nothing else
 * changes (the row already holds that key).
 *
 * A key whose shape isn't drawn yet (one of the "if time" five) has no
 * picture: the ink block and the type's icon, as gear written in by hand
 * (42c). Never another shape's drawing: a Chemex isn't drawn as a cone.
 *
 * Files: assets/gear/<shape>.png or assets/gear/<art key>.png, with
 * @2x / @3x, required below.
 *
 * EMPTY UNTIL THE ART IS CHOSEN (2026-12-09): the visual agent's phase 1
 * has three drawings in several styles, none chosen.
 */
const BY_SHAPE = {
  // 'brewer-cone': require('../../assets/gear/brewer-cone.png'),
};

const BY_ENTRY = {
  // 'hario-v60-02': require('../../assets/gear/hario-v60-02.png'),
};

/** art key → its B5 shape, from the catalogue. */
const SHAPE_OF = Object.fromEntries(GEAR_CATALOGUE.map((g) => [g.art, g.shape]));

/** A gear row's (or catalogue entry's) picture, or null when none is bundled. */
export const gearArtOf = (key) => (key ? BY_ENTRY[key] ?? BY_SHAPE[SHAPE_OF[key]] ?? null : null);

/** Each kind's default drawing (B5's required four): 43b's stand-in for gear with no picture of its own. */
const KIND_DEFAULT = { brewer: 'brewer-cone', grinder: 'grinder-hand', kettle: 'kettle-gooseneck', scale: 'scale' };

/** 43b's default image for a gear row ({ category, art }): its own picture, else its kind's; null until any is bundled. */
export const gearThumbArtOf = (gear) => gearArtOf(gear.art) ?? BY_SHAPE[KIND_DEFAULT[gear.category]] ?? null;
