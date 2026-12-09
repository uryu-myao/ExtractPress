/**
 * The gear catalogue's art (Design Turn 41, 42a–42c, decided 2026-12-08):
 * one picture per catalogue entry, keyed by its gear.json "art", the key a
 * pick copies onto the gear row (schema.ts gear.art). The same picture is
 * 3a's 60 × 80 thumbnail and the shelf tile's subject, placed by the tile's
 * footprint (BagTile footprintOf): free-standing, transparent, on a 5 : 7
 * canvas the footprint's shape (visual-assets.md B5 (a)).
 *
 * Files: assets/gear/<key>.png with @2x / @3x, required here by key.
 *
 * EMPTY UNTIL THE ART IS CHOSEN (2026-12-09): the visual agent's phase 1
 * has three drawings in three directions, none chosen. Until a key has a
 * picture, its row and tile draw the ink block with the type's icon
 * (GearTile's GearPicture), exactly as gear written in by hand.
 */
const GEAR_ART = {
  // 'hario-v60-02': require('../../assets/gear/hario-v60-02.png'),
};

/** A gear row's (or catalogue entry's) picture, or null when none is bundled. */
export const gearArtOf = (key) => (key ? GEAR_ART[key] ?? null : null);
