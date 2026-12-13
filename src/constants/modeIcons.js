/**
 * The three categories' icons (visual-assets.md §8 A1; the visual agent's
 * phase-2 delivery, design/visual/delivery/phase-2/category-icons-png/,
 * accepted for on-device review 2026-12-13). PNG, each with @2x / @3x;
 * Metro picks the density. Three uses, each drawn for its size:
 *   records  22 pt, in the mode's own ink: Records' 48 thumb with no photo (ModeThumb)
 *   corner   12 pt, in the mode's own ink: a photo thumb's 20 corner mark (ModeThumb)
 *   tab      14 pt, one colour, tinted by the caller: Log a cup's "Who made
 *            it?" chips (SegmentedControl `icon`), the label's colour
 * Keyed by cups.mode.
 */
export const MODE_ICON = {
  made_it: {
    records: require('../../assets/icons/mode/a1-mode-made-it-records.png'),
    corner: require('../../assets/icons/mode/a1-mode-made-it-corner.png'),
    tab: require('../../assets/icons/mode/a1-mode-made-it-tab.png'),
  },
  barista: {
    records: require('../../assets/icons/mode/a1-mode-barista-records.png'),
    corner: require('../../assets/icons/mode/a1-mode-barista-corner.png'),
    tab: require('../../assets/icons/mode/a1-mode-barista-tab.png'),
  },
  packaged: {
    records: require('../../assets/icons/mode/a1-mode-packaged-records.png'),
    corner: require('../../assets/icons/mode/a1-mode-packaged-corner.png'),
    tab: require('../../assets/icons/mode/a1-mode-packaged-tab.png'),
  },
};
