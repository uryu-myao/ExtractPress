/**
 * MoreCoffee design tokens — React Native.
 *
 * Reverse-extracted from 30 shipped screens (see design-system.md).
 * Source of truth: process/evidence.md · Date: 2026-09-20
 *
 * Conventions:
 *  - Every px value is a plain `number` (RN takes unitless numbers).
 *  - lineHeight is absolute px, already converted from the authored multiplier.
 *  - letterSpacing is absolute px, already converted from the authored em value.
 *  - Values marked UNDECLARED had no line-height in the source; nothing is invented.
 *    Omit the property and let the platform default apply.
 *  - No CSS variables, no Tailwind config, no em, no unitless line heights.
 */

export const color = {
  text: {
    primary: '#273D22',
    secondary: '#5C5049',
    muted: '#6B5D55',
    /**
     * An empty field's invitation (placeholder, "Add a bag", an add slot's
     * label) — one colour for all of them (decided 2026-10-12, settles D-38:
     * text.secondary read like an entered value on device). The tab bar's
     * inactive grey: 3.08:1 on raised, the 3:1 floor; 8o drew #A39389.
     */
    placeholder: '#9B8F87',
    accent: '#9E5202',
    accentStrong: '#8A4602',
    success: '#4A6640',
    /**
     * A command that deletes something saved, or throws away input lost by
     * leaving (Design Round 24, 26a / 26b): its label only, never a fill,
     * frame or shadow (§1 Tap affordance). 5.82:1 on ground, 6.59:1 on
     * raised, 4.74:1 on state.pressed.surface. Used for nothing else; apart
     * from axis.bitterness by form (words, never a bar or key) and hue (ΔE00 9.2).
     */
    destructive: '#B4153F',
    onInverse: '#F4EDEA',
  },
  surface: {
    ground: '#F4EDEA',
    raised: '#FFFCFA',
    sunken: '#EFE4DC',
    inverse: '#273D22',
    muted: '#E4D6CC',
    mutedStrong: '#D9C7BB',
  },
  border: {
    strong: '#273D22',
    muted: '#C8BCB4',
    soft: '#D8C9BF',
    subtle: '#E4D6CC',
    medium: '#B3A69E',
    accent: '#8A4602',
    /**
     * Alias of border.muted (Design Round 22, 24b): the 2px frame of a box
     * that holds things or leads elsewhere — cards, form sections, list
     * blocks, a sheet's top edge — and chrome edges (the bottom bar's and a
     * foot panel's top rule). A control's frame stays border.strong. Its own
     * name because border.muted also means "unselected" and "disabled".
     */
    container: '#C8BCB4',
  },
  badge: {
    bg: {
      neutral: '#EDE4DF',
      accent: '#F1E3D6',
      success: '#E2EADC',
      info: '#E6EFF5',
      raised: '#FFFCFA',
      selected: '#273D22',
    },
    fg: {
      neutral: '#5C5049',
      accent: '#8A4602',
      success: '#2F4A28',
      info: '#0A5E92',
      selected: '#F4EDEA',
    },
  },
  icon: {
    default: '#273D22',
    muted: '#6B5D55',
    accent: '#9E5202',
    onAction: '#FFFFFF',
    rating: '#C9821A',
    /** A delete row's bin (Design Round 24): alias of text.destructive. */
    destructive: '#B4153F',
  },
  action: {
    bg: '#067BC2',
    fg: '#FFFFFF',
  },
  /**
   * A row picked in a set you add to the shelf from (first setup's gear,
   * phase-2 first-run-shelf, 2026-12-18): the row takes `surface` (alias
   * of badge.bg.success) in a weak frame of `border`, its check stays ink;
   * the DEFAULT tag on it takes `badge`, a step darker so it shows on the
   * picked fill.
   */
  picked: {
    surface: '#E2EADC',
    border: '#8C9D85',
    badge: '#CBDAC3',
  },
  /** Text cursor. The only focus expression in the product. */
  caret: '#067BC2',
  /** Square bullet on a section heading. */
  marker: {
    required: '#9E5202',
    optional: '#C8BCB4',
  },
  /**
   * THE DIVIDER (Uryu, 2026-11-15): every line that divides — list rows'
   * hairlines, the form fields' underlines, Profile's stat rules, the dashed
   * card split (dashed.dividerSoft), 8g's rules — is divider.hairline at
   * shape.borderWidth.divider (1). Two tiers lighter than the frames'
   * border.container (#C8BCB4 → #D8C9BF → #E4D6CC) and thinner (1, against 2), so a
   * divider never reads as a frame. hairlineStrong is not for dividers.
   * divider.hairline is an alias of border.subtle.
   */
  divider: {
    hairline: '#E4D6CC',
    hairlineStrong: '#D8C9BF',
  },
  /** Modal sheet scrim. The page behind it also drops to opacity 0.45. */
  scrim: 'rgba(39, 61, 34, 0.42)',
  /**
   * The taste axes' identity colours (Design Round 21, 23a; Turn 30, 31a).
   * One per axis in the registry (src/constants/tasteAxes.js), keyed by its
   * colorToken, and used for those axes only (AxisReadout's pin since 41b,
   * 2026-12-08, its fill before; the change tags' key), never as text, never
   * for anything else. They say which axis and nothing more: not good or
   * bad, not entered or computed, not in force. Outside §1's three roles, like icon.rating.
   * Contrast on track / card / ground: 3.08–5.21 / 4.28–7.24 / 3.78–6.40.
   * A new axis is one registry entry plus one colour here, picked into the
   * set's ΔE00 band (31a: 20.1–57.7); check:dna fails if the two disagree.
   */
  axis: {
    acidity: '#7C7D0F',
    /**
     * Ember (2026-11-13, Turn 30, 31a): was axis.roast, same hex. Ember was
     * picked as heat rather than bean, and char is what bitterness tastes of.
     * BITTERNESS IS A NEW DIMENSION THAT MERELY INHERITS THE HUE — it is not
     * roast renamed. Bitterness comes from over-extraction as much as from
     * roast level, which is why the two had to separate; roast level is now
     * a fact of the bag (bags.roast_level) with no axis and no colour.
     */
    bitterness: '#9D3D36',
    body: '#614A87',
    sweetness: '#AE5A84',
    /** Tide (2026-11-13, Turn 30, 31a): OKLCH L 0.46 · C 0.08 · h 187; 4.82:1 on the track. */
    aftertaste: '#03665F',
  },
} as const;

/** Mechanism-bound state colors (class A: promoted regardless of frequency). */
export const state = {
  error: {
    border: '#9E5202',
    surface: '#EFD9C2',
    text: '#8A4602',
    shadow: { offsetX: 4, offsetY: 4, blur: 0, color: '#9E5202' },
    dashedBorder: { width: 1.5, style: 'dashed', color: '#9E5202' },
  },
  /** Archived bag thumbnails. RN has no style filter — see OQ-5. */
  archived: { filter: 'saturate(0.7)' },
  /**
   * Pressed (Hard Rule, design-system.md §1) depends on whether the element has
   * a surface. With one (a fill, frame or box), the fill steps one tier darker:
   * surface / action below. Without one (a bare glyph), it scales: scale below,
   * over motion.press. Never opacity in either case — it would wash out
   * HardShadow and the borders on the warm ground.
   */
  pressed: {
    /** raised / ground / transparent-over-raised fills. Alias of surface.muted. */
    surface: color.surface.muted,
    /**
     * A frameless whole row (list rows, "Manage my beans", My beans' card
     * info) — 2026-10-18, on device: surface.muted's beige read loud on a
     * row. The ink at 6%, laid over whatever is under it: #E8E2DE on ground,
     * #F2F0ED on raised — the smallest step that still shows, low in chroma,
     * from the app's own ink, and the ground's grain shows through. The row's
     * fill also bleeds past its content to its container's edges (the screen,
     * or the card's frame). Framed controls keep `surface`: their frame
     * carries the shape.
     */
    row: 'rgba(39, 61, 34, 0.06)',
    /**
     * action.bg fill. Same value as the former color.text.link (removed
     * 2026-10-20), kept as its own role.
     */
    action: '#05639C',
    /**
     * Surface-less elements (bare glyphs, e.g. the bottom-bar tab icons). 0.88
     * because ~0.95 is not perceptible on a 20–24px glyph. Visual only: the
     * touch area does not scale.
     */
    scale: 0.88,
  },
} as const;

/**
 * The page texture (GrainTexture). texture.grain, paper grain (handoff-ground
 * v1, 2026-11-17, Turn 34 / 35b): a transparent PNG tile,
 * assets/textures/grain.png / @2x / @3x, rgb(89, 64, 46) at alpha 0–9% (mean
 * about 4.5%), softly blurred, seamless, tiled at 160 × 160 pt over
 * surface.ground (unchanged). The paper colour stays a token; the grain is
 * the PNG, not an SVG feTurbulence (react-native-svg has none).
 * Retired: texture.dot (2026-11-17; the 7 × 7 tile, 1px #E4D6CC dot) and
 * texture.rule (2026-10-11, with the old display axis).
 */
export const texture = {
  grain: {
    tile: 160,
  },
  /**
   * The dot grid under a section of bags (Design Round 31 v2, 37e; 35d's
   * grid): #DCCEC5 (35d's warm-200, edge-faint) dots 2 pt across, every 22
   * both ways from an 11, 11 origin, so a column lands on every gutter line,
   * on flat paper. Home's shelf, the Beans grid, the bag page's visual;
   * never inside a tile, never a page ground (the page keeps the grain).
   */
  dots: {
    color: '#DCCEC5',
    pitch: 22,
    origin: 11,
    radius: 1,
    /**
     * Half pitch, under 3a's 60 × 80 thumbnails (Design Turn 41, 42a / 42c),
     * so a thumbnail still shows the pattern. Same dot and colour.
     */
    half: { pitch: 11, origin: 5.5 },
  },
} as const;

/**
 * 15 composite text styles. Do not patch a single property —
 * that is the signal to define a new style.
 */
export const textStyle = {
  displayLg:     { fontFamily: 'Instrument Serif', fontSize: 40, fontWeight: '400', lineHeight: 41 },
  displaySm:     { fontFamily: 'Instrument Serif', fontSize: 30, fontWeight: '400', lineHeight: 31 },
  /** First setup's question on the bag step (Design Turn 39, 40a): serif 34 / 36, one line ("What's in your bag right now?" measures 343) */
  displayQuestion: { fontFamily: 'Instrument Serif', fontSize: 34, fontWeight: '400', lineHeight: 36 },
  /** Welcome's title (first-run-shelf, 2026-12-18): two serif lines, 54 / 0.99, each its own Text (iOS drops a serif line height under 1.3 em). Compact 48. */
  welcomeTitle:  { fontFamily: 'Instrument Serif', fontSize: 54, fontWeight: '400', lineHeight: 53, letterSpacing: -0.8 },
  welcomeTitleCompact: { fontFamily: 'Instrument Serif', fontSize: 48, fontWeight: '400', lineHeight: 48, letterSpacing: -0.8 },
  /** First setup's step titles ("What do you brew with?", "Add a bag of beans"): 40 / 1.12, compact 36. */
  setupTitle:    { fontFamily: 'Instrument Serif', fontSize: 40, fontWeight: '400', lineHeight: 45, letterSpacing: -0.5 },
  setupTitleCompact: { fontFamily: 'Instrument Serif', fontSize: 36, fontWeight: '400', lineHeight: 40, letterSpacing: -0.5 },
  /** The bag step's Bean name field: serif 34 / 40, compact 30 / 34. */
  setupName:     { fontFamily: 'Instrument Serif', fontSize: 34, fontWeight: '400', lineHeight: 40, letterSpacing: -0.35 },
  setupNameCompact: { fontFamily: 'Instrument Serif', fontSize: 30, fontWeight: '400', lineHeight: 34, letterSpacing: -0.35 },
  /** 3d's "Finished bags" entry (2026-10-14, from the mock). */
  displayXs:     { fontFamily: 'Instrument Serif', fontSize: 24, fontWeight: '400', lineHeight: 24 },
  numeralHero:   { fontFamily: 'Instrument Serif', fontSize: 96, fontWeight: '400', lineHeight: 79 },
  /** Home's cups total in its panel (Design Round 22 §5, 2026-11-07): 64 at the hero's 0.82. */
  numeralLg:     { fontFamily: 'Instrument Serif', fontSize: 64, fontWeight: '400', lineHeight: 52 },
  numeralInline: { fontFamily: 'Instrument Serif', fontSize: 22, fontWeight: '400', lineHeight: 22 },
  /** Home's cups in the last 30 days (phase-2 home-stats A, 2026-12-15): serif 50 on 49 (the board's line-height .98). */
  numeralStat:   { fontFamily: 'Instrument Serif', fontSize: 50, fontWeight: '400', lineHeight: 49 },
  /** A count beside its label in Home's stats (home-stats A): All time, each category's cups. Serif 24 on 24. */
  numeralCount:  { fontFamily: 'Instrument Serif', fontSize: 24, fontWeight: '400', lineHeight: 24 },
  /** numeralCount under 394 wide (home-stats A's narrow board): 20 on 20, so the three categories hold one row at 375. */
  numeralCountCompact: { fontFamily: 'Instrument Serif', fontSize: 20, fontWeight: '400', lineHeight: 20 },
  /**
   * Profile A (phase-2 profile-overview, 2026-12-16). tasteSummary: the DNA
   * summary on Profile's card, serif 30 on 35 (the board's 1.16), 28 on 32
   * under component.profile.narrowBelow. displayXsCompact: "Nov 2026" beside
   * the title under "Logging since" is displayXs (24); 22 narrow.
   */
  tasteSummary:  { fontFamily: 'Instrument Serif', fontSize: 30, fontWeight: '400', lineHeight: 35 },
  tasteSummaryCompact: { fontFamily: 'Instrument Serif', fontSize: 28, fontWeight: '400', lineHeight: 32 },
  displayXsCompact: { fontFamily: 'Instrument Serif', fontSize: 22, fontWeight: '400', lineHeight: 22 },
  /**
   * Coffee stats (phase-2 coffee-stats-periods, 2026-12-16). periodTitle:
   * the period over the panel ("October 2026", "Since March 2023"), serif 36
   * on 40 (the board's 1.1). panelTitle: a block's title inside the panel
   * (Cups by month, By year, First cup), serif 26 on 29. numeralRow: a
   * count at a row's end (Coffee mix, Most logged, By year), serif 27 on 30.
   */
  periodTitle:   { fontFamily: 'Instrument Serif', fontSize: 36, fontWeight: '400', lineHeight: 40 },
  panelTitle:    { fontFamily: 'Instrument Serif', fontSize: 26, fontWeight: '400', lineHeight: 29 },
  /** panelTitle under coffeeStats.narrowBelow (the board's 397 container query): 23. */
  panelTitleCompact: { fontFamily: 'Instrument Serif', fontSize: 23, fontWeight: '400', lineHeight: 26 },
  numeralRow:    { fontFamily: 'Instrument Serif', fontSize: 27, fontWeight: '400', lineHeight: 30 },
  /**
   * My words (5b's and 11a's input, 2c's display) and 3e's My settings note
   * (the same NoteField). ITALIC again since 2026-12-08 (Uryu, on device),
   * as the mock drew it; upright 2026-10-12 → 12-08. Promoted from
   * exceptions.md E-3 (2026-10-06).
   */
  note:          { fontFamily: 'Instrument Serif', fontSize: 20, fontWeight: '400', fontStyle: 'italic', lineHeight: 28 },

  /**
   * 2a's row, line 3 when it holds My words (handoff-records §3, 34g option
   * A): Instrument Serif 15 / 17, text.secondary, one line. 2026-11-16.
   * Italic since 2026-12-08, as text.note (Uryu, on device).
   */
  noteRow:       { fontFamily: 'Instrument Serif', fontSize: 15, fontWeight: '400', fontStyle: 'italic', lineHeight: 17 },
  /**
   * 2a's day gutter (handoff-records §2): the day of the month over its
   * weekday, Instrument Serif 26 / 24, ink. 2026-11-16.
   */
  dayNumeral:    { fontFamily: 'Instrument Serif', fontSize: 26, fontWeight: '400', lineHeight: 24 },

  /** lineHeight UNDECLARED in source */
  title:         { fontFamily: 'Archivo', fontSize: 16, fontWeight: '700' },
  /** 3a's / 36c's "Not listed — add your own" beside its dashed thumb (42a): 13 / 700 caps · 0.08em x 13. lineHeight UNDECLARED. 2026-12-09. */
  addEntryCaps:  { fontFamily: 'Archivo', fontSize: 13, fontWeight: '700', letterSpacing: 1.04, textTransform: 'uppercase' },
  /**
   * lineHeight UNDECLARED · the label candidates' chips (Design Turn 38, 39d):
   * lead 15 / 600, quiet 14 / 500. No line height: on iOS a taller line box
   * puts the glyphs at its top, so centred in the 36 chip, capitals rode high
   * (found on the phone, 2026-11-27; the CJK chips, on Hiragino's own box,
   * sat right).
   */
  chipLead:      { fontFamily: 'Archivo', fontSize: 15, fontWeight: '600' },
  chipQuiet:     { fontFamily: 'Archivo', fontSize: 14, fontWeight: '500' },
  /** Add a bag's Roaster value (Design Turn 37, 38a: 16 / 600 ink; the placeholder takes the same face, a TextInput has one) */
  fieldValue:    { fontFamily: 'Archivo', fontSize: 16, fontWeight: '600' },
  /** lineHeight UNDECLARED in source */
  label:         { fontFamily: 'Archivo', fontSize: 15, fontWeight: '700' },
  body:          { fontFamily: 'Archivo', fontSize: 14, fontWeight: '500', lineHeight: 21 },
  /** 13b's notice: "‹cup title›" (noticeName) "deleted." (notice), one line. 2026-10-13. */
  noticeName:    { fontFamily: 'Archivo', fontSize: 14, fontWeight: '700', lineHeight: 21 },
  notice:        { fontFamily: 'Archivo', fontSize: 14, fontWeight: '600', lineHeight: 21 },
  bodySm:        { fontFamily: 'Archivo', fontSize: 12, fontWeight: '500', lineHeight: 18 },
  /** bodySm with tabular numerals: 8l's result heading, whose count changes as you type (Design Round 10, 19). */
  bodySmTabular: { fontFamily: 'Archivo', fontSize: 12, fontWeight: '500', lineHeight: 18, fontVariant: ['tabular-nums'] },
  meta:          { fontFamily: 'Archivo', fontSize: 12, fontWeight: '600', lineHeight: 17 },
  /** A category's name beside its icon and count (Home's stats, home-stats A, 2026-12-15): 12 / 600, sentence case. */
  categoryLabel: { fontFamily: 'Archivo', fontSize: 12, fontWeight: '600', lineHeight: 16 },
  /** categoryLabel under 394 wide (home-stats A's narrow board): 11 / 600. */
  categoryLabelCompact: { fontFamily: 'Archivo', fontSize: 11, fontWeight: '600', lineHeight: 15 },
  /** A count read against others in a column: 8g's My numbers, "14 notes" (Design Round 17, 21a; 14 / 600, tabular). */
  countTabular:  { fontFamily: 'Archivo', fontSize: 14, fontWeight: '600', lineHeight: 21, fontVariant: ['tabular-nums'] },
  /** lineHeight UNDECLARED · 0.08em x 12 */
  labelCaps:     { fontFamily: 'Archivo', fontSize: 12, fontWeight: '700', letterSpacing: 0.96, textTransform: 'uppercase' },
  /** lineHeight UNDECLARED · the compact button's label, as written (Design Turn 39, 38a / 40a: Take a photo, Choose from Photos) */
  buttonSmall:   { fontFamily: 'Archivo', fontSize: 12, fontWeight: '700' },
  /** A pushed page's title in caps beside Back: 8f, 8g (21a, 21d) and Licences. 13 / 700 · 0.12em x 13. 2026-11-10. */
  titleCaps:     { fontFamily: 'Archivo', fontSize: 13, fontWeight: '700', letterSpacing: 1.56, textTransform: 'uppercase' },
  /**
   * A taste axis's name in its title column (31b, 31d: "5b's axisLabel").
   * 10 / 700 caps · 0.06em x 10, ink. lineHeight 17: meta's. 2026-11-14.
   * (8f's step word was this style in text.secondary until 41b: axisStep.)
   */
  axisLabel:     { fontFamily: 'Archivo', fontSize: 10, fontWeight: '700', lineHeight: 17, letterSpacing: 0.6, textTransform: 'uppercase' },
  /**
   * "Not noted yet" over an empty readout track (31b): 11 / 500 on a raised
   * patch, in text.placeholder. 3.08:1, under the text floor ON PURPOSE: it
   * marks an absence, not information. Do not "fix" the contrast. 2026-11-14.
   */
  axisEmpty:     { fontFamily: 'Archivo', fontSize: 11, fontWeight: '500', lineHeight: 17 },
  /**
   * The readout's scale, named once per card over the ruler (41b, decided
   * 2026-12-08): FAINT over 1, MEDIUM over 3, STRONG over 5. 9 / 700 caps ·
   * 0.12em x 9, text.placeholder. lineHeight UNDECLARED.
   */
  axisScale:     { fontFamily: 'Archivo', fontSize: 9, fontWeight: '700', letterSpacing: 1.08, textTransform: 'uppercase' },
  /**
   * A readout's step word at the end of the ruler (41b; Uryu, 2026-12-03:
   * set apart from the axis name, so the left reads as a label and the right
   * as a reading): Instrument Serif ITALIC 14 / 20, sentence case
   * ("Bold"), text.muted. Italic by §1 Type's exception, decided with 41b
   * (Uryu, 2026-12-08), with textStyle.note and noteRow.
   */
  axisStep:      { fontFamily: 'Instrument Serif', fontSize: 14, fontWeight: '400', fontStyle: 'italic', lineHeight: 20 },
  /**
   * A detail row's label (31g / 32a "About the coffee": Origin, Region,
   * Process; 29b draws 19a's date rows in this family): 14 / 600,
   * text.secondary. The value beside it is `label` (15 / 700, ink). 2026-11-14.
   */
  detailLabel:   { fontFamily: 'Archivo', fontSize: 14, fontWeight: '600', lineHeight: 21 },
  /** A detail row with nothing recorded: "Add", 15 / 500 in text.muted (31g). 2026-11-14. */
  detailEmpty:   { fontFamily: 'Archivo', fontSize: 15, fontWeight: '500' },
  /**
   * Buy me a coffee (phase-2 coffee-tips-classic, 2026-12-17). lead: the line
   * under the title, on the offer and on the thank-you card, 15 / 500 on 21,
   * text.secondary, centred (was 15 / 600 on 22, ink, 28e); 14 on 20 under
   * component.tip.narrowBelow. tipTitle: "Coffee keeps me going.", serif 44
   * on 48 (the board's 1.1), -0.55; 39 narrow. thanksTitle: "Thank you!",
   * serif 64 on 64, -1.2; 56 narrow. tipName: a tip's name in its row, 16 /
   * 700 on 20; 15 on 19 narrow (and the receipt's name, always). tipPrice:
   * StoreKit's price in the row, serif 28 on 31, -0.35; 25 narrow.
   * receiptPrice: the price on the receipt, serif 26 on 29. tipCaps: "One-time
   * tip · No subscription" and "Tip received", 10 / 700 caps · 1.15 on 13.
   * tipStatus: Waiting / Failed / Unavailable under the tips, 14 / 500 on 19.
   * finePrint: the small print under them, 12 / 500 on 17.
   */
  lead:          { fontFamily: 'Archivo', fontSize: 15, fontWeight: '500', lineHeight: 21 },
  /** Welcome's two lines under the title (first-run-shelf): 16 / 23; compact takes body (14 / 21). */
  welcomeLead:   { fontFamily: 'Archivo', fontSize: 16, fontWeight: '500', lineHeight: 23 },
  /** Welcome's privacy line and a gear row's meta in setup: 13 / 18; narrow 12 / 17 (finePrint). */
  smallLine:     { fontFamily: 'Archivo', fontSize: 13, fontWeight: '500', lineHeight: 18 },
  /** Its bold part, ink: Gear's "2 selected" in setup's footer line; compact finePrintStrong. */
  smallLineStrong: { fontFamily: 'Archivo', fontSize: 13, fontWeight: '700', lineHeight: 18 },
  /** A label candidate as a chip on the bag step's photo row: 13 / 600 / 17. */
  labelChip:     { fontFamily: 'Archivo', fontSize: 13, fontWeight: '600', lineHeight: 17 },
  /** Welcome's Set up my shelf, and a gear row's name in setup: 16 / 700 / 20. */
  entryTitle:    { fontFamily: 'Archivo', fontSize: 16, fontWeight: '700', lineHeight: 20 },
  /** A gear row's name in setup on a narrow screen: 15 / 700 / 20. */
  entryTitleNarrow: { fontFamily: 'Archivo', fontSize: 15, fontWeight: '700', lineHeight: 20 },
  /** More details' heading on the bag step: 15 / 700 / 20. */
  boxTitle:      { fontFamily: 'Archivo', fontSize: 15, fontWeight: '700', lineHeight: 20 },
  /** Add your own brewer (setup's add row): 15 / 600 / 20. */
  addEntry:      { fontFamily: 'Archivo', fontSize: 15, fontWeight: '600', lineHeight: 20 },
  /** A secondary action as written, 14 / 700 / 18: the bag step's photo buttons and its Bag status options (Button size "way"). */
  buttonWay:     { fontFamily: 'Archivo', fontSize: 14, fontWeight: '700', lineHeight: 18 },
  /** The bag step's Roaster field: 17 / 500 / 26, compact 16 / 22. */
  setupField:    { fontFamily: 'Archivo', fontSize: 17, fontWeight: '500', lineHeight: 26 },
  setupFieldCompact: { fontFamily: 'Archivo', fontSize: 16, fontWeight: '500', lineHeight: 22 },
  /** The setup steps' "Setup · 1 of 2" and Welcome's EXTRACT PRESS: 11 / 700 caps (the brand tracks wider, brandCaps). */
  stepCaps:      { fontFamily: 'Archivo', fontSize: 11, fontWeight: '700', lineHeight: 14, letterSpacing: 1.12, textTransform: 'uppercase' },
  brandCaps:     { fontFamily: 'Archivo', fontSize: 11, fontWeight: '700', lineHeight: 14, letterSpacing: 1.47, textTransform: 'uppercase' },
  leadCompact:   { fontFamily: 'Archivo', fontSize: 14, fontWeight: '500', lineHeight: 20 },
  tipTitle:      { fontFamily: 'Instrument Serif', fontSize: 44, fontWeight: '400', lineHeight: 48, letterSpacing: -0.55 },
  tipTitleCompact: { fontFamily: 'Instrument Serif', fontSize: 39, fontWeight: '400', lineHeight: 43, letterSpacing: -0.55 },
  thanksTitle:   { fontFamily: 'Instrument Serif', fontSize: 64, fontWeight: '400', lineHeight: 64, letterSpacing: -1.2 },
  thanksTitleCompact: { fontFamily: 'Instrument Serif', fontSize: 56, fontWeight: '400', lineHeight: 56, letterSpacing: -1.2 },
  tipName:       { fontFamily: 'Archivo', fontSize: 16, fontWeight: '700', lineHeight: 20 },
  tipNameCompact: { fontFamily: 'Archivo', fontSize: 15, fontWeight: '700', lineHeight: 19 },
  tipPrice:      { fontFamily: 'Instrument Serif', fontSize: 28, fontWeight: '400', lineHeight: 31, letterSpacing: -0.35 },
  tipPriceCompact: { fontFamily: 'Instrument Serif', fontSize: 25, fontWeight: '400', lineHeight: 28, letterSpacing: -0.35 },
  receiptPrice:  { fontFamily: 'Instrument Serif', fontSize: 26, fontWeight: '400', lineHeight: 29, letterSpacing: -0.35 },
  tipCaps:       { fontFamily: 'Archivo', fontSize: 10, fontWeight: '700', lineHeight: 13, letterSpacing: 1.15, textTransform: 'uppercase' },
  tipStatus:     { fontFamily: 'Archivo', fontSize: 14, fontWeight: '500', lineHeight: 19 },
  /**
   * The first cup's Saved (phase-2 saved-ab, 2026-12-18): savedTitle "Your
   * first cup is in." (serif 48 / 1.04, 42 compact), savedHeadline the card's
   * "What earned those stars?" / "Medium sweetness." (serif 38 / 1.04, 33
   * compact), savedName the cup's name (19 / 700).
   */
  savedTitle:    { fontFamily: 'Instrument Serif', fontSize: 48, fontWeight: '400', lineHeight: 50, letterSpacing: -0.85 },
  savedTitleCompact: { fontFamily: 'Instrument Serif', fontSize: 42, fontWeight: '400', lineHeight: 44, letterSpacing: -0.75 },
  savedHeadline: { fontFamily: 'Instrument Serif', fontSize: 38, fontWeight: '400', lineHeight: 40, letterSpacing: -0.5 },
  savedHeadlineCompact: { fontFamily: 'Instrument Serif', fontSize: 33, fontWeight: '400', lineHeight: 35, letterSpacing: -0.5 },
  savedName:     { fontFamily: 'Archivo', fontSize: 19, fontWeight: '700', lineHeight: 24 },
  /**
   * The everyday Saved (phase-2 saved-daily, 2026-12-18): savedNameCompact
   * the cup's name on a short phone (17 / 700), savedDailyHeadline the
   * DNA block's serif line ("What earned those stars?", "Medium
   * sweetness.", 35 / 31 compact), savedDelta the change line ("Sweetness
   * +0.3", 15 / 600, tabular), axisStepLarge the step word at a row's end
   * (Instrument Serif italic 17, 16 compact: the readout's axisStep, larger).
   */
  savedNameCompact: { fontFamily: 'Archivo', fontSize: 17, fontWeight: '700', lineHeight: 21 },
  savedDailyHeadline: { fontFamily: 'Instrument Serif', fontSize: 35, fontWeight: '400', lineHeight: 37, letterSpacing: -0.5 },
  savedDailyHeadlineCompact: { fontFamily: 'Instrument Serif', fontSize: 31, fontWeight: '400', lineHeight: 33, letterSpacing: -0.5 },
  savedDelta:    { fontFamily: 'Archivo', fontSize: 15, fontWeight: '600', lineHeight: 20, fontVariant: ['tabular-nums'] },
  axisStepLarge: { fontFamily: 'Instrument Serif', fontSize: 17, fontWeight: '400', fontStyle: 'italic', lineHeight: 20 },
  axisStepLargeCompact: { fontFamily: 'Instrument Serif', fontSize: 16, fontWeight: '400', fontStyle: 'italic', lineHeight: 20 },
  finePrint:     { fontFamily: 'Archivo', fontSize: 12, fontWeight: '500', lineHeight: 17 },
  finePrintStrong: { fontFamily: 'Archivo', fontSize: 12, fontWeight: '700', lineHeight: 17 },
  /**
   * A sheet's explaining line (32e "No country called …", 32f "Not here?" and
   * "Regions are listed by origin …"): 13 / 500, text.secondary. 2026-11-14.
   */
  sheetNote:     { fontFamily: 'Archivo', fontSize: 13, fontWeight: '500', lineHeight: 19 },
  /**
   * A text action in a sheet, sentence case (32e / 32f: Clear, "Use “…” as
   * written", Choose origin first): 13 / 600, ink, underlined by TextLink
   * (§1: a text-only action is underlined). lineHeight UNDECLARED. 2026-11-14.
   */
  textLink:      { fontFamily: 'Archivo', fontSize: 13, fontWeight: '600' },
  /**
   * A country's flag emoji in the Origin sheet's rows (2026-11-15): 20 on a
   * 24 line. Archivo has no emoji; the system's emoji font draws it.
   */
  flag:          { fontFamily: 'Archivo', fontSize: 20, fontWeight: '500', lineHeight: 24 },
  /** 5b's reading column (30b / 30c): the value entered, "3.5". 15 / 700, tabular so 3.5 and 4 line up. 2026-11-14. */
  axisReading:   { fontFamily: 'Archivo', fontSize: 15, fontWeight: '700', lineHeight: 15, fontVariant: ['tabular-nums'] },
  /** 5b's reading column when the axis is not assessed: "Not noted", 11 / 600 in text.muted (30a). lineHeight UNDECLARED. 2026-11-14. */
  axisUnset:     { fontFamily: 'Archivo', fontSize: 11, fontWeight: '600' },
  /**
   * 2a's row, line 2 (handoff-records §0): how and from where, 13 / 500,
   * text.secondary. sheetNote's values, its own name for the row. 2026-11-16.
   * Letter spacing 0.04em x 13 (Uryu, 2026-11-17, on device: "Pour-over
   * dripper" read cramped).
   */
  rowSource:     { fontFamily: 'Archivo', fontSize: 13, fontWeight: '500', lineHeight: 19, letterSpacing: 0.52 },
  /**
   * 2a's row, under the rating: the time ("08:10", grouped by Month) or the
   * date ("Nov 16"): 11 / 600, text.muted, tabular so the column holds still.
   * Letter spacing 0.04em x 11 (Uryu, 2026-11-17, on device, with rowSource).
   * lineHeight UNDECLARED. 2026-11-16.
   */
  rowWhen:       { fontFamily: 'Archivo', fontSize: 11, fontWeight: '600', letterSpacing: 0.44, fontVariant: ['tabular-nums'] },
  /** lineHeight UNDECLARED · 0.12em x 10 (was 0.16em; tightened on Uryu's ask, 2026-11-09) */
  labelEyebrow:  { fontFamily: 'Archivo', fontSize: 10, fontWeight: '700', letterSpacing: 1.2, textTransform: 'uppercase' },
  /** labelEyebrow under coffeeStats.narrowBelow (Coffee stats' 375 board): 9 / 700 caps, 0.09em, so "Rated 4★ & up" holds a third of the panel. */
  labelEyebrowCompact: { fontFamily: 'Archivo', fontSize: 9, fontWeight: '700', letterSpacing: 0.8, textTransform: 'uppercase' },
  /**
   * Coffee stats' month calendar (coffee-stats-periods, B): a day's number,
   * 16 / 600 (calendarDay) and 16 / 700 on a day with cups (calendarDayOn).
   * The Year view's month name over its mini calendar, 11 / 700 caps · 1
   * (calendarMonth; 10 / 0.7 under narrowBelow). A year's label in By year,
   * 14 / 700 · 0.45 (periodLabel). A thing's name in Most logged and First
   * cup, 14 / 700 (listName).
   */
  calendarDay:   { fontFamily: 'Archivo', fontSize: 16, fontWeight: '600', lineHeight: 20 },
  calendarDayOn: { fontFamily: 'Archivo', fontSize: 16, fontWeight: '700', lineHeight: 20 },
  calendarMonth: { fontFamily: 'Archivo', fontSize: 11, fontWeight: '700', letterSpacing: 1, textTransform: 'uppercase' },
  calendarMonthCompact: { fontFamily: 'Archivo', fontSize: 10, fontWeight: '700', letterSpacing: 0.7, textTransform: 'uppercase' },
  periodLabel:   { fontFamily: 'Archivo', fontSize: 14, fontWeight: '700', lineHeight: 18, letterSpacing: 0.45 },
  listName:      { fontFamily: 'Archivo', fontSize: 14, fontWeight: '700', lineHeight: 18 },
  /** "To date" under this year in By year: 9 / 700 caps · 1 on 11 (the board's small). */
  yearNote:      { fontFamily: 'Archivo', fontSize: 9, fontWeight: '700', lineHeight: 11, letterSpacing: 1, textTransform: 'uppercase' },
  /** labelEyebrow as two stacked lines on 15 (Home's "Cups / Last 30 days", home-stats A, 2026-12-15). */
  labelEyebrowStacked: { fontFamily: 'Archivo', fontSize: 10, fontWeight: '700', lineHeight: 15, letterSpacing: 1.2, textTransform: 'uppercase' },
  /** lineHeight UNDECLARED · 9 / 700 caps, .14em: the Optional tag (Design Turn 37, 38a; Badge placement 'tag') */
  tagCaps:       { fontFamily: 'Archivo', fontSize: 9, fontWeight: '700', letterSpacing: 1.26, textTransform: 'uppercase' },
  /** A bag tile's caption (Design Round 31, 37a): the name, the status under it ("Day 7 · drink now"), and the roaster over a letter block. */
  tileName:      { fontFamily: 'Archivo', fontSize: 14, fontWeight: '700', lineHeight: 18 },
  tileMeta:      { fontFamily: 'Archivo', fontSize: 12, fontWeight: '500', lineHeight: 16 },
  /** The tile's status caps: 0.06em x 10 (was 0.16em; Uryu, 2026-12-13, on device: too far apart under the name). */
  tileStatus:    { fontFamily: 'Archivo', fontSize: 10, fontWeight: '700', lineHeight: 14, letterSpacing: 0.6, textTransform: 'uppercase' },
  tileEyebrow:   { fontFamily: 'Archivo', fontSize: 9, fontWeight: '700', lineHeight: 11, letterSpacing: 1.26, textTransform: 'uppercase' },
  /** The bag camera's title over the feed (Design Round 31 v2, 37j): serif 26, white. */
  cameraTitle:   { fontFamily: 'Instrument Serif', fontSize: 26, fontWeight: '400', lineHeight: 28 },
  /**
   * The Save bar's button (32a, 2026-11-14): 14 / 700 caps .06em, between
   * labelCaps (12) and buttonCaps (16). lineHeight UNDECLARED.
   */
  buttonCapsBar: { fontFamily: 'Archivo', fontSize: 14, fontWeight: '700', letterSpacing: 0.84, textTransform: 'uppercase' },
  /** The Save bar's count, "1 change" (32a): 13 / 600, tabular so the bar holds still as it counts. 2026-11-14. */
  saveCount:     { fontFamily: 'Archivo', fontSize: 13, fontWeight: '600', lineHeight: 18, fontVariant: ['tabular-nums'] },
  /** A flavour word with its count on Profile's card ("Peach 4", profile A, 2026-12-16): 13 / 600 on 17. 8f's tags stay meta. */
  flavourWord:   { fontFamily: 'Archivo', fontSize: 13, fontWeight: '600', lineHeight: 17 },
  /** My shelf's "5 of 5" on Profile (profile A): 13 / 600 on 17; meta (12) under component.profile.narrowBelow. */
  shelfCount:    { fontFamily: 'Archivo', fontSize: 13, fontWeight: '600', lineHeight: 17 },
  /** lineHeight UNDECLARED · 0.06em x 16 */
  buttonCaps:    { fontFamily: 'Archivo', fontSize: 16, fontWeight: '700', letterSpacing: 0.96, textTransform: 'uppercase' },
  /**
   * Shares family/size/weight with labelEyebrow but is a separate style:
   * content is already a single capital letter (no textTransform) and the
   * letter spacing is 8x smaller to keep one glyph optically centred.
   * lineHeight UNDECLARED · 0.02em x 10
   */
  weekday:       { fontFamily: 'Archivo', fontSize: 10, fontWeight: '700', letterSpacing: 0.2 },
  /**
   * The bottom bar's tab names under the glyphs (2026-10-18, ours). 10: the
   * smallest size on the scale, as iOS's own tab labels. Sentence case, a
   * weight under labelEyebrow's so the four names stay quiet beside the
   * glyphs. lineHeight 12 is set so the block's height is fixed.
   */
  tabLabel:      { fontFamily: 'Archivo', fontSize: 10, fontWeight: '600', lineHeight: 12, letterSpacing: 0.2 },
  /**
   * The only "this word is tappable" expression. Pair with color.text.primary
   * (ink; Design 2026-10-20 — blue means "in force", not "pressable").
   * textDecorationColor is a separate RN prop — verify it inherits the text color.
   * lineHeight UNDECLARED · 0.08em x 11
   */
  inlineAction:  { fontFamily: 'Archivo', fontSize: 11, fontWeight: '700', letterSpacing: 0.88, textTransform: 'uppercase', textDecorationLine: 'underline' },
  /** beanFreshness's "Day 7 · drink now" (3d / 4b). Same metrics as inlineAction, no underline: a status, not an action. */
  meterLabel:    { fontFamily: 'Archivo', fontSize: 11, fontWeight: '700', letterSpacing: 0.88, textTransform: 'uppercase' },
  /** inlineAction that can't be pressed now: no underline (3f's Reopen at 5 / 5, Design Round 6). Pair with text.muted. */
  inlineActionOff: { fontFamily: 'Archivo', fontSize: 11, fontWeight: '700', letterSpacing: 0.88, textTransform: 'uppercase' },
} as const;

/**
 * Primitive spacing scale — 9 steps. Implementation vocabulary only;
 * designers pick from `spacing` below.
 * NOT a 4pt grid: 14 is a deliberate exception (exact midpoint of 12 and 16,
 * so its nearest step is not uniquely determined). Do not normalise. Do not add steps.
 */
export const space = {
  2: 2, 4: 4, 6: 6, 8: 8, 12: 12, 14: 14, 16: 16, 20: 20, 28: 28,
} as const;

/** Semantic spacing. Two axes, because padding is authored as `v h`. */
export const spacing = {
  inset: {
    container: { v: space[14], h: space[16] },
    control:   { v: space[14], h: space[16] },
    /**
     * Use for: chip rows that must hold one line (Design Round 15, F3).
     * Everything else keeps inset.control at 44 (5a's maker chips, 8l's
     * scopes). Pair with gap.controlCompact.
     * Added 2026-10-26 (Uryu) for 2a's category chips (gone with Design
     * Round 15; search's Kind and flavour chips use it now) and 2b's Group by,
     * which took two lines on narrow phones. 32 tall; a hit-slop
     * of control.v − controlCompact.v above and below keeps the 44 target
     * (size.tapTarget). h 6 was too tight on device.
     */
    controlCompact: { v: space[8], h: space[8] },
    /**
     * A row in an app list (Design Round 9, 2026-10-18): lists have no item
     * dividers, so the padding alone sets the rhythm (the list's gap is 0).
     * Round 9 draws 12 (was 16) and 11 (was 14 / 13 / 12); 11 is off the
     * scale and folds to 12, so every list row is 12. h: rows in a framed
     * list (the pickers); a row on the screen gutter takes v only.
     */
    listRow:   { v: space[12], h: space[16] },
  },
  badge: {
    /** chips that sit inside a list row */
    inline:     { v: space[4], h: space[8] },
    /** chips that sit alone on a surface */
    standalone: { v: space[8], h: space[12] },
    /** the Optional tag beside a label (Design Turn 37, 38a: 3 / 6) */
    tag:        { v: 3, h: space[6] },
  },
  gap: {
    /** within one meaning unit (label + value, heading + caption) */
    tight:   space[4],
    /** between items */
    row:     space[8],
    /**
     * between sections, between cards, and inside an enclosed surface
     */
    section: space[12],
    /**
     * between taste axis readout rows (41b, 2026-12-08: 14; they were
     * gap.section's 12 from 31b, 2026-11-14). Always inside a framed card.
     */
    readout: space[14],
    /** taste-axis groups only — an internal rhythm of the axis component */
    axis:    space[20],
    /**
     * Use for: between the chips of a row that must hold one line, with
     * inset.controlCompact (Design Round 15, F3). Uryu, 2026-10-26:
     * tight (4) read cramped; row (8) would push 2b's Group by off one line
     * at 402pt.
     */
    controlCompact: space[6],
  },
  /**
   * margin.container has NO default: 66 uses across 13 values, mode = 20%.
   * Pick a primitive explicitly at the point of use. See OQ-9.
   */
} as const;

/** Screen chrome — roughly one use per screen. Not part of the component scale. */
export const layout = {
  gutter: 22,
  screen: { top: 60, bottom: 34 },
  section: { gap: 56 },
  empty: { block: 100 },
} as const;

/** Optical compensations, kept verbatim. Never snap these to the scale. */
export const opticalMargin = {
  nudge: -2,
  handle: -6,
} as const;

/** Fixed element dimensions. NEVER subject to the spacing scale. */
export const size = {
  /** minimum hit area — 26 screens / 79 uses */
  tapTarget: 44,
  /** row (44): a button inside a row or card, e.g. 3d's Finish bag strip (2026-10-10). */
  button: { primary: 56, row: 44, compact: 40, small: 36 },
  control: { row: 52 },
  /**
   * textLift (2026-12-09, Uryu on device: "Search brewers" sat low): a
   * framed search field lifts its line this much, an optical offset kept
   * verbatim. Archivo's lowercase sits about 1 under the centre of its line
   * box, and iOS's single-line input centres the box.
   */
  field: { height: 46, textLift: 2 },
  /**
   * An underlined form field's line box (BagForm's Field / DayField; Uryu,
   * 2026-11-15: the underline closer to the text): the text centred in 36
   * sits about 8 over the line (was 46, about 13). Framed fields keep
   * field.height.
   */
  underlineField: { height: 36 },
  /**
   * list: the list row (2a). summary: the one-cup summary row (5b).
   * compact: Home's shelf rows (Round 14, 17a / 17b; settles D-51 for Home).
   * photoField: a form's photo slot, 3c's (and 3e / 3g's) 76 square, 2026-11-01.
   */
  thumbnail: { list: 66, summary: 40, compact: 44, photoField: 76 },
  /**
   * A choice sheet's row (32e / 32f), at least this tall: a name alone sits
   * centred in it; with a meta line it grows. Padding is spacing.inset.listRow
   * (32e draws 10, off the scale; every list row is 12).
   */
  choiceRow: 48,
  /** A row of the Bag photo sheet (Design Round 31 v2, 37m), at least this tall. */
  sheetRow: 56,
  /**
   * The flag's slot at the front of an Origin sheet row: kept on every row,
   * empty for a written origin with no code, so names never shift.
   */
  flagSlot: 24,
  /**
   * Home's shelf rows, the status column on the right (Round 14, 17a / 17b):
   * the mini freshness bar's width, and the column's least width. The column
   * hugs its text past this (2026-10-27): "Last · 6 days ago" and "Last · Apr
   * 12, 2025" measure 90 and 101 in bodySm, so a fixed 84 would not hold them.
   */
  statusColumn: 84,
  /**
   * Home's top block (Design Round 21, 23b): the stat column (This month,
   * Bags, Cafés) beside the hero numeral. Fixed until the total reaches four
   * digits, then it hugs its content (build questions, 5). Not the shelf's
   * statusColumn above.
   */
  statColumn: 150,
  avatar: 88,
  /**
   * tabBar.height: the bar's row above the home-indicator inset. 56 since
   * 2026-10-18, to carry the tab names under the glyphs: the 40 slot box with
   * 8 above and below (glyph 20 + gap.tight + tabLabel 12 = 36, centred in
   * it). Was 48 (2026-10-12; 60 before, too much room under bare icons).
   */
  tabBar: { height: 56 },
  badge: { numeral: 22 },
  checkbox: 24,
  /**
   * The toggle switch (8g 8i 8j 8m; 3e is drift D-20), 2026-10-10. knob = h −
   * 2·border(2) − 2·inset. The taste axis handle is derived from this geometry.
   */
  switch: { w: 52, h: 30, knob: 22, inset: 2 },
  weekday: { column: 68 },
  /**
   * Taste axis input (Turn 29, 30d; was 260 × 34 with a 26 handle, 2026-10-08):
   * a 28-tall track that FILLS the row between the title and reading
   * columns (166 at 402), and a SQUARE 20 handle, the Switch knob's geometry
   * (border 2 + inset 2 on each side, so handle = rail − 8). Nine stops on
   * the 1–5 scale in halves: (166 − 2·2 − 2·2 − 20) / 8 = 17.25pt apart at
   * 402, 13.9 at 375. dot: the marks at the whole numbers. clear: 30b's ✕,
   * a 24 square (its touch area is 44: size.tapTarget). key: the change
   * tags' colour key only (31e); h is meter.track.
   */
  axis: { rail: 28, inset: 2, handle: { w: 20, h: 20 }, dot: 6, clear: 24, key: { w: 12, h: 4 } },
  meter: { track: 4 },
  marker: { line: { w: 2, h: 14 } },
  /**
   * The taste axis readout's ruler (41b, decided 2026-12-08): a `line`-thick
   * rule across the track with a tick at each whole number (1–5), and the
   * value as a pin standing across it, centred in a `row`-tall line. The
   * pin is 16 (Uryu, 2026-12-08, on device: 41b's 20 read too tall); the
   * row keeps 41b's 20, the step word's line height. `outline`: a ring in
   * the card's colour round the pin, so it stands off the rule and ticks
   * (Uryu, 2026-12-08, on device); outside the pin's 4 × 16.
   */
  axisRuler: { row: 20, line: 1.5, tick: { w: 1.5, h: 7 }, pin: { w: 4, h: 16 }, outline: 1 },
  /**
   * The column grid every taste axis row shares, input (5b, 30c / 30d) and
   * readout (31b / 31d): the axis name in a fixed title column on the left
   * (88, set by ja's アフターテイスト at 85; a longer title wraps, the column
   * never widens), the track filling the rest, and a right column: 5b's
   * reading (the number and ✕, or "Not noted") or a readout's step word
   * (48 since 41b, 6 after the track; was 56, 8 after). Fixed, so every
   * track starts and ends on the same x in every state and language.
   */
  axisColumn: { title: 88, reading: 56, step: 48 },
  dot: { bullet: 6 },
  sheet: {
    handle: { w: 56, h: 5 },
    /** 15b's info sheet: at most this share of the window's height; its body scrolls (Design Round 8). */
    info: { maxHeight: 0.78 },
  },
  /** 13b's one-line notice above the bottom bar (2026-10-13). */
  notice: { minHeight: 48 },
} as const;

/**
 * Icons are stroke-based and take currentColor.
 * Stroke width is inversely correlated with size — always use the pair.
 */
export const icon = {
  xs: { size: 14, strokeWidth: 3.4 },
  sm: { size: 16, strokeWidth: 2.6 },
  /** default */
  md: { size: 18, strokeWidth: 2.2 },
  lg: { size: 22, strokeWidth: 1.8 },
  /** The bag photo's glyphs (Design Round 31 v2, 37m): the bag page's photo button and the Bag photo sheet's rows, 20 at 2.2. */
  action: { size: 20, strokeWidth: 2.2 },
  /** Add a bag's empty footprint (Design Turn 37, 38a): the camera over Take a photo, 22 at 2.2. */
  ghost: { size: 22, strokeWidth: 2.2 },
  /** decorative large glyph — stroke widens back */
  xl: { size: 38, strokeWidth: 2.0 },
  /** 5a's empty rating star: icon.xl's size, a finer line (Uryu, 2026-11-29) */
  starEmpty: { size: 38, strokeWidth: 1.4 },
  /** 5b's ✕ on a 24 square (30b): 12 at 3, so the cross holds its weight that small */
  clear: { size: 12, strokeWidth: 3 },
  /** the ⓘ inside a status stamp (15a, Design Round 8): 14 at 2.4, lighter than xs */
  stamp: { size: 14, strokeWidth: 2.4 },
  /** A glyph before a chip's caps label: 5b's Search magnifier (Uryu, 2026-12-13), as the mode chips' 14 icons. */
  chipLead: { size: 14, strokeWidth: 2.4 },
  /** 2a's mode glyph filling a 48 thumb with no photo (handoff-records §3): 22 at 2 */
  mode: { size: 22, strokeWidth: 2 },
  /**
   * 2a's small marks (handoff-records §3): My words' pen, and the mode glyph
   * in a photo thumb's 20 corner mark. 12 at 2.4.
   */
  mark: { size: 12, strokeWidth: 2.4 },
  /** Buy me a coffee's picture (28e): the mug at 48, 1.6, in a 96 tile. */
  hero: { size: 48, strokeWidth: 1.6 },
  /** fill icons are a separate system: no stroke, fixed color, rating stars only */
  fill: {
    sm: { size: 14, color: color.icon.rating },
    /** 2c's rating line (its mock draws 20; added 2026-10-13) */
    md: { size: 20, color: color.icon.rating },
    xl: { size: 38, color: color.icon.rating },
  },
} as const;

/**
 * Hard shadows: blur 0, isotropic offset, single ink. Offset scales with the element.
 * RN cannot reproduce blur-0 shadows with standard props (Android elevation has no
 * zero-blur form). Layer an absolutely-positioned View, or draw with react-native-svg.
 * See OQ-6.
 */
export const shadow = {
  /** inline controls, 40-48px tall */
  control:  { offsetX: 3, offsetY: 3, blur: 0, color: color.text.primary },
  /** width-flexible or floating elements */
  floating: { offsetX: 4, offsetY: 4, blur: 0, color: color.text.primary },
  /** full-width primary buttons (h56, w100%) */
  primary:  { offsetX: 5, offsetY: 5, blur: 0, color: color.text.primary },
} as const;

/** Shape rules are absolute. */
export const shape = {
  /** 0 occurrences of border-radius across all 30 screens. */
  radius: 0,
  borderWidth: {
    /** the outline of a box */
    box: 2,
    /**
     * every line that divides (color.divider.hairline): 1 (Uryu,
     * 2026-11-15: 1.5 read too close to the frames' 2; was 1.5, shared
     * with the weak frames)
     */
    divider: 1,
    /** a weak frame, all round (chips, the delete row, a swatch): 1.5 */
    weak: 1.5,
  },
} as const;

/**
 * dashed has two uses, and only two (decided 2026-10-18, Uryu;
 * design-system.md §8). It never says "you can press this": a pressable add
 * entry is a button (AddButton, the lists' add rows, 5b's Search opener).
 *   a frame: an empty or not-started state
 *     emptyFrame     an empty list's frame (2a), not pressable
 *     sealed         a bag not opened yet (3d)
 *     requiredSlot   a required field not filled yet (the Required bar)
 *   a line: two parts of one block
 *     dividerSoft    splits one card into two parts that belong together
 *                    (never between blocks or list items)
 * Removed 2026-10-18: addSlot (the pressable add slot), and addSlotInert's
 * "add that can't be pressed now" (now a disabled button).
 */
export const dashed = {
  /**
   * an empty state's frame, not a thing to press (2a's empty list frame; not
   * built). Was addSlotInert, which also covered a blocked add button.
   */
  emptyFrame:    { width: 2, style: 'dashed', color: color.border.muted },
  /**
   * 2a's empty archive (34b): the ghost row and its thumb, an example of a
   * row not started yet; not pressable (handoff-records §4).
   */
  ghost:         { width: 1.5, style: 'dashed', color: color.border.muted },
  /** the line that splits one card or block into two parts that belong together */
  dividerSoft:   { width: 1, style: 'dashed', color: color.divider.hairline },
  /**
   * a bag card whose bag is not opened yet (3d, 2026-10-17): the card's own
   * 2px ink frame, dashed — not started.
   */
  sealed:        { width: 2, style: 'dashed', color: color.border.strong },
  /**
   * Home's empty beans shelf (Design Round 31 v2, 37l): the Add a bag tile,
   * a bag tile's size on the dots, dashed: not started (§8). Pressable.
   */
  addTile:       { width: 1.5, style: 'dashed', color: color.text.muted },
  /**
   * a required field not filled yet, in Log a cup's Required bar (Design
   * Round 9, 2026-10-18): 1.5 dashed, no fill. The "not entered" use (as the
   * old track), not an add entry: the slot is not pressable. Colour:
   * text.muted (Design's copy check, 2026-10-18), the slot's label colour;
   * the bar's frame keeps border.muted.
   */
  requiredSlot:  { width: 1.5, style: 'dashed', color: color.text.muted },
} as const;

/**
 * Two motions, one easing. CSS transitions do not exist in RN — reproduce with
 * Easing.bezier(...controlPoints). See OQ-7.
 *   expand  height expand / collapse, crossfades between states (the source's
 *           one motion, 5a)
 *   press   press feedback only (state.pressed.scale in and out). 340ms reads
 *           as lag under a finger. Same easing as expand.
 *   tabSwitch  a Footer tab's page dissolving into the next (Planner,
 *           2026-11-28): half of expand, on its curve, as the shelf count's
 *           fade. A crossfade, as expand's definition already covers: no
 *           slide (a push's, one level down; tabs are level), no scale (the
 *           app's "pressed"). The dots stay put under it. Tap only
 * Do not use press for expansion or expand for press feedback.
 */
const expand = { duration: 340, controlPoints: [0.22, 0.61, 0.36, 1] as const };
export const motion = {
  expand,
  press: { duration: 100, controlPoints: expand.controlPoints },
  tabSwitch: { duration: expand.duration / 2, controlPoints: expand.controlPoints },
  /** 13b's notice: how long it stays between fading in and out (2026-10-13). */
  notice: { hold: 2000 },
} as const;

/**
 * Tilted sticker badge. Format as `${rotation.sticker}deg` at use. Not on the
 * Taste DNA stamp since Design Round 8 (2026-10-17): a button doesn't tilt.
 */
export const rotation = {
  sticker: -3,
} as const;

/**
 * Taste axis parts (design-system.md §9 Taste axis slider). Defined apart so
 * component.axis.state can pair them; read them through the state map, not
 * one by one.
 */
const axisRail = {
  /**
   * The slider's one track, in every state (2026-10-08): a 2px frame on the
   * card colour, with a dot at each stop. The track states nothing; the handle
   * does. Colours read off Uryu's screenshot, matched to the nearest tokens:
   *   frame  #5C5049 — color.text.secondary (ΔE 0.8; no border token is that dark
   *          short of ink)
   *   dots   #E4D6CC — border.subtle, the value of the reference lines they
   *          replace; visibility on the card 1.33:1 against the screenshot's 1.40
   * Superseded: the 1.5 border.muted frame on ground with 3 reference lines.
   */
  track: { width: shape.borderWidth.box, style: 'solid', color: color.text.secondary, background: color.surface.raised, dot: color.border.subtle },
} as const;

const axisNeedle = {
  /**
   * Not assessed (30a / 30d): the same square in grey, waiting at 1. Its
   * position is a PLACEHOLDER, NOT A VALUE: never save it. Grey on purpose,
   * not "disabled": it is pressable (a tap confirms 1, a drag sets). An
   * axis not assessed has no value and no cup_axes row.
   */
  empty: { ...size.axis.handle, background: color.border.subtle, borderColor: color.border.muted, borderWidth: shape.borderWidth.box, grip: color.icon.onAction },
  /** The user's own value: accent fill, 2px ink, white grip. */
  entered: { ...size.axis.handle, background: color.icon.accent, borderColor: color.border.strong, borderWidth: shape.borderWidth.box, grip: color.icon.onAction },
  // lit (#C9821A while dragging) was removed 2026-10-08; see design-system.md §9.
} as const;

/**
 * The short vertical grip at the handle's centre: the handle's stroke wide,
 * 6 tall on the 20 handle (30d; was 8 on the 26). White in both states, so
 * the grey and brown handles read as one handle.
 */
const axisGrip = { w: shape.borderWidth.box, h: space[6] } as const;

/**
 * Log a cup's Required bar (5e, Design Round 9, 2026-10-18): one slot per
 * required field, counted live. On surface.muted (#E4D6CC; Round 9's
 * "surface.mutedStrong" was Design's slip, confirmed 2026-10-18).
 * A filled slot takes beanFreshness's "drink now" pair (the mint band, the
 * green ink), status colours rather than the active ink, so the bar never
 * reads as pressable. An empty slot is dashed.requiredSlot.
 */
const requiredBar = {
  background: color.surface.muted,
  border: { width: shape.borderWidth.weak, color: color.border.muted },
  slot: {
    height: 24,
    filled: { background: '#CFDCC8', ink: color.text.success },
    empty: { border: dashed.requiredSlot, ink: color.text.muted },
  },
} as const;

/** Component anatomies whose parts are mechanism-bound. */
export const component = {
  /**
   * The first cup's Saved (phase-2 saved-ab, A's picture with B's Taste DNA
   * card, 2026-12-18; saved-430.png, rating / sweetness @3x). Compact up to
   * compactHeight tall (the board's 870 container query: 375 × 812).
   *   dateline  "CUP 01 · LOGGED 08:19" (brandCaps, accent) between two gold
   *             rules, rule.w × 1, gap from the words
   *   hero      the picture (SavedCupArt) on its 240 × 153 canvas, width
   *             wide (compact: widthCompact), contain, centred
   *   card      raised, the 2 container frame; padding v / h (compact
   *             vCompact / hCompact), at least minHeight tall so both states'
   *             cards start and end alike. stars: size, gap, the empty one in
   *             starEmpty. split: the dashed divider splitTop under the
   *             cup, splitGap over MY TASTE DNA. banner: its row at least
   *             bannerHeight. headline: headTop / headBottom around it.
   *             pair: the two "Stars / Sliders" lines, pairTop, pairGap,
   *             their glyph and gap. axis: axisTop / axisBottom
   *   lesson    the line under the card: its glyph, gap, at least minHeight;
   *             `top` over it where it follows the everyday 5c's card
   *   footer    the pinned panel: top padding, the buttons' gap
   *   motion    played once as the page first shows (notes §动效; on
   *             motion.expand's curve, starting at the page's fade-in):
   *               hero   rises `rise` and grows from `from` to 1
   *               check  the card's tick written left to right
   *               glow   the rays and the sparkles fade in
   *               pin    a first reading's pin turns from grey to its axis
   *                      colour (AxisReadout `animate`, its own duration)
   */
  savedFirst: {
    compactHeight: 870,
    /** The least room between the page's blocks when the even spread runs out (a short phone scrolls instead), and under the last. */
    minGap: 12,
    minGapCompact: 8,
    dateline: { rule: { w: 32, h: 1, color: '#B58A4E' }, gap: 12 },
    hero: { canvas: { w: 240, h: 153 }, width: 224, widthCompact: 190 },
    card: {
      v: 17,
      vBottom: 18,
      h: 19,
      vCompact: 14,
      hCompact: 16,
      minHeight: 314,
      minHeightCompact: 283,
      subTop: 5,
      stars: { size: 21, gap: 3, starEmpty: { size: 21, strokeWidth: 1.7 }, emptyColor: '#B5A495' },
      splitTop: 14,
      splitTopCompact: 12,
      splitGap: 13,
      splitGapCompact: 10,
      bannerHeight: 26,
      headTop: 10,
      headBottom: 9,
      headTopCompact: 7,
      headBottomCompact: 8,
      pairTop: 15,
      pairTopCompact: 11,
      pairGap: 10,
      pairGapCompact: 8,
      pairGlyph: { size: 23, strokeWidth: 1.75 },
      pairGlyphGap: 13,
      axisTop: 22,
      axisBottom: 20,
      axisTopCompact: 18,
      axisBottomCompact: 17,
    },
    lesson: { top: 12, glyph: { size: 28, strokeWidth: 1.75 }, glyphCompact: { size: 26, strokeWidth: 1.75 }, gap: 14, minHeight: 70, minHeightCompact: 63, h: 3, titleBottom: 2 },
    footer: { top: 18, topCompact: 13, gap: 15, gapCompact: 13, bottom: 34 },
    motion: {
      hero: { delay: 80, duration: 340, rise: 5, from: 0.97 },
      check: { delay: 180, duration: 320 },
      glow: { delay: 250, duration: 340 },
      pin: { delay: 340 },
    },
  },
  /**
   * The everyday Saved, cup 2 onward (phase-2 saved-daily, 2026-12-18;
   * daily-430 / 375 / 440.png, notes.md, saved-daily.html). Compact is
   * savedFirst.compactHeight (a window ≤ 870 tall), as the board's
   * container query. `tight`: a page with more on it (two or more changes,
   * or a note), whose picture and gaps give way first; `plain`: a card with
   * nothing under the cup's name, whose DNA block opens out. `brief`: the
   * two states with a line under the card (no reading yet, first reading),
   * centred with a fixed gap instead of spread.
   */
  savedDaily: {
    content: { top: 12, bottom: 17, gap: 15, gapTight: 13, topCompact: 8, bottomCompact: 12, gapCompact: 10 },
    brief: { gap: 24, gapCompact: 17 },
    head: { gap: 14, gapTight: 10, gapCompact: 11, gapTightCompact: 8 },
    /** The coffee-journal picture: its canvas (238 × 204) and its width per case. */
    hero: { canvas: { w: 238, h: 204 }, width: 144, widthTight: 121, widthCompact: 115, widthTightCompact: 100, widthFirstCompact: 106, rise: 3 },
    card: { top: 19, h: 19, bottom: 20, topCompact: 15, hCompact: 16, bottomCompact: 17 },
    cup: { gap: 12, gapCompact: 9, thumb: 46, thumbCompact: 41, subTop: 4, starsCompact: { size: 19, gap: 2, starEmpty: { size: 19, strokeWidth: 1.7 } } },
    /** The cup's taste and flavour tags: sentence case, a 4 × 13 key in the axis's colour. */
    tags: {
      top: 15,
      topCompact: 12,
      gap: { row: 6, col: 8 },
      gapTight: { row: 5, col: 6 },
      pad: { v: 5, h: 9 },
      padTight: { v: 4, h: 7 },
      keyGap: 7,
      keyGapTight: 5,
      key: { w: 4, h: 13 },
      bg: '#F2EBE6',
    },
    note: { top: 13, gap: 9, glyph: { size: 16, strokeWidth: 1.75 } },
    /** The DNA block under the dashed split: room above the split and under it, by case. */
    dna: {
      top: 18,
      pad: 17,
      topTight: 15,
      padTight: 14,
      topPlain: 22,
      padPlain: 21,
      topCompact: 15,
      padCompact: 12,
      topTightCompact: 12,
      padTightCompact: 11,
      topPlainCompact: 18,
      padPlainCompact: 16,
      bannerHeight: 26,
      bannerBottom: 18,
      bannerBottomTight: 12,
      bannerBottomCompact: 14,
      headBottom: 15,
    },
    changes: { bottom: 17, bottomTight: 12, bottomCompact: 14, gap: { row: 8, col: 10 }, keyGap: 7, previous: { w: 4, h: 14 } },
    rows: { gap: 14, gapTight: 11, gapPlain: 17, gapCompact: 11, gapTightCompact: 9, gapPlainCompact: 14 },
    /** The column at a row's end (step word, or the change): its width and the room before it. */
    end: { w: 52, wCompact: 48, gap: 10 },
  },
  /**
   * SavedCupArt's drawing (design/visual/delivery/source/saved-ab): the
   * picture's own inks, as an illustration file carries them, kept here so
   * the drawing has no colour of its own in code. Not for anything else.
   */
  savedCupArt: {
    shadow: '#DFD0C2',
    cardEdge: '#C6A46A',
    line: '#162929',
    paper: '#FFFCF5',
    gold: '#C1944B',
    bronze: '#92642D',
    teal: '#103E43',
    tealDeep: '#09292E',
    tealLight: '#246062',
    tealMid: '#1A5054',
    rayLight: '#CDA466',
    rayDark: '#B58239',
    cream: '#FFF9ED',
    well: '#EFE3CB',
    goldPale: '#F1D496',
    glint: '#A2C1B2',
    coffee: '#250D0D',
    ruler: '#B59E7E',
  },
  /**
   * Welcome (phase-2 first-run-shelf, Welcome A, 2026-12-18; replaces 36a's
   * plate). Two boards: compact up to compactHeight tall (the board's 855
   * container query: 375 × 812 and shorter), narrow below narrowBelow wide
   * (its 395: the privacy line and the shelf row's text step down).
   *   top     the row of EXTRACT PRESS and Explore the app, height tall
   *   pitch   the art, the title, the lead and the privacy line, centred in
   *           the room left between the top row and the actions; `top` /
   *           `bottom` its padding
   *   art     b1-welcome-a, contain, at most maxWidth wide at the board's
   *           386 : 228 (335 compact), never wider than the column
   *   title   two serif lines (welcomeTitle), titleTop under the art
   *   lead    leadTop under the title, at most leadMax wide
   *   privacy privacyTop under the lead: the lock (privacyIcon), privacyGap, the line
   *   shelf   Set up my shelf's row: shelf.top under the primary, shelf.bottom
   *           over the restore row, at least minHeight; the glyph, gap, the
   *           two lines, the chevron
   *   restore the restore row's padding over its hairline
   *   bottom  the page's foot over the home indicator's area (the screen edge)
   */
  welcome: {
    compactHeight: 855,
    narrowBelow: 395,
    top: { height: 51, heightCompact: 46 },
    pitch: { top: 19, bottom: 26, topCompact: 12, bottomCompact: 22 },
    art: { maxWidth: 386, maxWidthCompact: 335, aspect: 386 / 228 },
    titleTop: 23,
    titleTopCompact: 16,
    leadTop: 17,
    leadTopCompact: 14,
    leadMax: 370,
    privacyTop: 25,
    privacyTopCompact: 18,
    privacyGap: 7,
    privacyGapNarrow: 6,
    privacyIcon: { size: 15, strokeWidth: 2.2 },
    shelf: { top: 23, bottom: 16, topCompact: 20, bottomCompact: 11, minHeight: 57, gap: 13, gapNarrow: 10, inset: 2, textGap: 3, icon: { size: 18, strokeWidth: 2 } },
    restoreTop: 7,
    bottom: 34,
    bottomCompact: 26,
  },
  /**
   * First setup's two steps (phase-2 first-run-shelf, 2026-12-18; Gear,
   * "Setup · 1 of 2", and Bag, "Setup · 2 of 2"; SetupFrame). Compact up
   * to welcome.compactHeight tall, as Welcome.
   *   nav     ‹, the step and its mark, the right control: nav tall, gap apart
   *   mark    the step's two segments: w × h, overlapping by `overlap`,
   *           `gap` after the step's caps; filled in the accent, the rest in
   *           border.soft
   *   copy    the title (setupTitle) and its line (lead), copy.top under the
   *           nav and copy.bottom over the content; lineTop between them
   *   footer  the raised panel at the foot: its top rule
   *           shape.borderWidth.weak, border.container
   */
  setupFrame: {
    nav: { height: 56, heightCompact: 49, gap: space[14] },
    mark: { w: 18, h: 3, overlap: 7, gap: 10 },
    copy: { top: space[14], bottom: space[20], topCompact: 9, bottomCompact: 15, lineTop: 7, lineTopCompact: space[4] },
    footer: { top: space[16], bottom: 22, bottomCompact: space[14] },
  },
  /**
   * Gear, setup step 1 (first-run-shelf): the tabs (SegmentedControl fill,
   * marks), the search (collapsed until the magnifier is tapped), the rows
   * (GearPickList setup) and the footer's summary line.
   *   tabs    tabs.bottom under them (search and list alike)
   *   row     at least minHeight, at most maxHeight; padding top / right /
   *           bottom / left; thumb w × h on the half dots; gap to the text.
   *           Picked: color.picked's fill and frame (frame width
   *           shape.borderWidth.weak). Between rows a hairline
   *           (divider.hairlineStrong); none next to a picked row
   *   add     the last row: minHeight, the dashed box (addBox), a chevron
   *   summary the footer's line, minHeight tall, over the button
   *   rowsGap the list's gap
   */
  setupGear: {
    tabs: { bottom: space[12], bottomCompact: space[8], mark: 5, markInset: space[4] },
    search: { bottom: space[12] },
    row: { minHeight: 84, minHeightCompact: 74, maxHeight: 99, pad: { top: space[2], right: 11, rightNarrow: 7, bottom: space[2], left: 3 }, gap: space[14], gapCompact: 10, thumb: { w: 60, h: 76, wCompact: 54, hCompact: 68 } },
    add: { minHeight: 65, minHeightCompact: 53, gap: space[14], gapCompact: 10, box: { w: 60, h: 42, wCompact: 54, hCompact: 38 }, pad: { right: space[12], left: space[4] } },
    rowsGap: 3,
    rowsGapCompact: space[2],
    listBottom: space[12],
    listBottomCompact: 7,
    summary: { minHeight: 38, minHeightCompact: 33 },
  },
  /**
   * Bag, setup step 2 (first-run-shelf; save option A, bag-actions.png):
   *   photo   the box (w × h, on the dots) and the column beside it, gap
   *           apart; the drawn bag (b6) art tall, the cutout cutout tall
   *           (it stands out of the box); the column's buttons
   *           (Button size "way") wayGap apart; the label's chips
   *   name    Bean name in setupName (serif), Roaster in setupField; their
   *           underline border.medium, ink while focused
   *   more    More details: a raised box (weak frame) at least minHeight,
   *           padding v / h; open, the facts' rows under it in the same frame
   *   status  Bag status's two options, optionGap apart, size.tapTarget
   *           tall, top / bottom around them
   *   gap     the body's blocks
   */
  setupBag: {
    gap: space[20],
    gapCompact: 13,
    photo: { w: 128, h: 148, wCompact: 105, hCompact: 123, gap: 24, gapCompact: 17, art: 134, artCompact: 114, cutout: 168, cutoutCompact: 139, wayGap: 9, wayGapCompact: space[6], hintMax: 206, chipGap: space[6], chip: { minHeight: 30, minHeightCompact: 28, v: space[6], h: space[8] }, toolsGap: 18, toolMinHeight: 32, added: { gap: space[6], icon: { size: 15, strokeWidth: 2.6 } } },
    name: { labelGap: space[4], pad: { top: space[4], bottom: space[8] }, padCompact: { top: space[2], bottom: space[6] } },
    field: { pad: { top: 7, bottom: 10 }, padCompact: { top: 5, bottom: space[8] } },
    more: { minHeight: 74, minHeightCompact: 66, v: space[12], h: space[14], vCompact: 9, hCompact: space[12], gap: space[12], lineTop: space[4] },
    status: { height: size.tapTarget, top: 10, bottom: space[8], topCompact: 7, bottomCompact: 7, optionGap: space[8], tickGap: 7 },
    footerGap: 9,
    footerGapCompact: space[6],
  },
  /**
   * Days since a bag was ROASTED (decided 2026-10-14, data/freshness.ts):
   * track + peak band + elapsed fill + today marker, 4px tall, with a clock
   * glyph before it and "Day 7 · drink now" after it. Single-directional, has
   * a notion of completion. todayMarker is intentionally one step darker than
   * the fill it stands on. label: the "Day N · state" text.
   * Design Round 7 (14a, 2026-10-14): the peak band is the bag's window and
   * stays mint in every state (OQ-3 settled: pastPeak's beige band was
   * drift). Green means only "drink now"; resting and past peak share the
   * neutral pair with a text.secondary label, told apart by where the marker
   * sits (before or after the band) and by the label.
   */
  beanFreshness: {
    track: color.surface.muted,
    drinkNow: { peakBand: '#CFDCC8', elapsed: '#7E9675', todayMarker: '#4A6640', label: '#4A6640' },
    pastPeak: { peakBand: '#CFDCC8', elapsed: '#C2B4AB', todayMarker: '#8C7E76', label: color.text.secondary },
    resting: { peakBand: '#CFDCC8', elapsed: '#C2B4AB', todayMarker: '#8C7E76', label: color.text.secondary },
    /** 3d's unopened bag (2026-10-17): a sealed-bag glyph and a line, no track. */
    sealed: { glyph: '#8C7E76', label: color.text.muted },
    height: size.meter.track,
    marker: { w: shape.borderWidth.box, h: size.marker.line.h },
  },
  /**
   * Taste axis slider (5b, the input): one solid rail and a square handle.
   * state: ONE axis state decides rail and handle together, so a wrong pairing
   * cannot be built. The rail is the same in every state; the handle carries
   * it: empty (muted) or entered (accent).
   *
   * A computed value is never drawn with the slider: that is AxisReadout
   * (2026-10-11; the old dashed display axis is removed). Taste DNA is
   * arithmetic on your own records, so what you put in must never look like
   * what came out of it.
   */
  axis: {
    state: {
      empty:   { rail: axisRail.track, needle: axisNeedle.empty },
      entered: { rail: axisRail.track, needle: axisNeedle.entered },
    },
    rail: { height: size.axis.rail, inset: size.axis.inset, dot: size.axis.dot },
    grip: axisGrip,
  },

  /**
   * Bottom bar (design-system.md §9; Design Round 23, 2026-11-08): the tab
   * body's slots and the +'s glyph. The pieces' height is size.tabBar.height.
   * Removed 2026-11-08: addSlot (68 × 40), addLift and add, the ink + among
   * the tabs (handoff-round23 §0); the blue +'s plus takes icon tokens.
   * The two raw icon colours were missed by the original extraction (lowercase
   * hex in the source) and added 2026-10-04: 6 and 5 screens, see changelog.
   */
  tabBar: {
    slot: { w: 60, h: 40 },
    /**
     * The body hugs its three slots (Uryu, 2026-11-17, on device: the full
     * width left too much room between the glyphs): space.12 inside the
     * frame at each end and between the slots (side by side at 8 read
     * cramped, same day); the body and the + centred as a pair, space.16
     * apart.
     */
    bodyInset: space[12],
    slotGap: space[12],
    pieceGap: space[16],
    /**
     * The glyph and name sit space.4 lower than centred in the body (Uryu,
     * 2026-11-17, on device: centred, they read high; the names have no
     * descenders and the hard shadow weights the bottom). Applied as top
     * padding in the slot, so the block moves down by half of it.
     */
    slotDrop: space[4],
    /**
     * The glyphs' box (2026-10-18): the glyphs are 19–20 tall, so each sits
     * centred in 20 and the names under them share one baseline.
     */
    glyph: 20,
    icon: {
      active: color.action.bg,
      inactive: '#9B8F87',
    },
  },
  requiredBar,
  /**
   * A bag as a tile (Design Round 31 v2, 37a–37c, 37i): no frame, the bag
   * alone on the section's dots, a caption under it. Placement is a rule,
   * not fixed numbers (components/BagTile.js):
   *   footprint  the largest 5 : 7 box inside maxW × maxH of the tile,
   *              its foot `lift` of the tile's height above the tile's foot
   *              (the baseline); its top is the top line every bag starts at
   *   snapWidth  the widest a cutout snapped to an edge may be
   *   mat        the print's white mat (state b), a share of its width
   *   letter     the gear tile's ink block (GearTile, only when no drawing
   *              is bundled): its eyebrow's inset and opacity. The bag's
   *              letter block went with B6's drawn bag (2026-12-13)
   *   fade       not here: the cut's fade is made with the cutout
   *              (data/photos.ts CUTOUT)
   *   home       Home's row: tiles, their gap, the section's padding
   *              above (under the tabs' divider) and below
   *   caption    space over the caption, between its lines, over the status
   */
  bagTile: {
    footprint: { aspect: 5 / 7, maxW: 0.72, maxH: 0.76, lift: 0.08 },
    snapWidth: 0.86,
    mat: 0.035,
    letter: { eyebrowInset: 9, eyebrowOpacity: 0.72 },
    // Home's row: 144 x 160 (37a's 192; Uryu, 2026-12-13, on device: the
    // pictures smaller, less paper over them), space[8] under the divider (16).
    home: { w: 144, h: 160, gap: space[12], top: space[8], bottom: space[28] },
    /**
     * The caption, fixed at 66 whatever it holds (37c): space[8] above, the
     * name (18), nameGap, the roaster (16), statusGap, the status (14), each
     * one line, each keeping its height when empty, so every tile in a row
     * is as tall and the grid's buttons line up `action` under it.
     */
    caption: { top: space[8], nameGap: space[4], statusGap: space[6], action: 10 },
    /** The Beans grid (37c): two columns, `gap` apart, rows `rowGap` apart, 3 : 4 tiles; the section's padding above. */
    grid: { gap: space[16], rowGap: space[20], top: space[20] },
    /** Home's empty shelf (37l): the words beside the Add a bag tile, their width and drop. */
    empty: { gap: space[16], textWidth: 190, textTop: space[28], textGap: space[6], markGap: space[8] },
  },
  /**
   * A piece of gear as a tile (Design Round 31 addendum, 2026-11-24: 37b,
   * 37n, 37o, 37p). The bag tile's box, footprint, mat and caption; gear is
   * never lifted, so a photo is always the print, and no photo is the ink
   * block with the maker as its eyebrow and the type's icon (GearIcon):
   * `share` of the block's width (64 on the shelf, 76 in the grid), centred
   * across, its centre at `centreY` of the block's height. The icons are
   * drawn on a `master` square at `stroke`, which scales with them.
   *
   * `grid`: My gear's grid apart from the beans' (Uryu, 2026-12-10): three
   * columns, the picture box `aspect` (w / h) 4 : 5, so the drawings (simple,
   * icon-like) sit smaller and closer, with less empty paper round them.
   * The beans grid keeps two 3 : 4 columns.
   */
  gearTile: {
    icon: { share: 0.62, centreY: 0.56, master: 64, stroke: 2.5 },
    grid: { columns: 3, aspect: 4 / 5 },
  },
  /**
   * 3a's and 36c's rows with pictures (Design Turn 41, 42a / 42b, decided
   * 2026-12-08; components/GearPickList.js). A `thumb` (3 : 4, the shelf
   * tile's shape, the tile scaled down) on the half-pitch dots, no frame;
   * the name and its line `textGap` apart, `gap` after the thumb; the 24
   * checkbox at the right end. Rows are the thumb plus `padV` above and
   * below (88; 42a's 92 and 2 apart tightened by Uryu on device,
   * 2026-12-09), `apart` from each other, no rules. A row's pressed fill
   * runs the screen's full width (out through layout.gutter). The add row (dashed
   * thumb, dashed.addTile) sits `addTop` under the list.
   */
  /**
   * Log a cup's Method row in From my shelf with pictures (Design Turn 43,
   * 44a / 44b, decided 2026-12-10; components/GearStack.js). One piece: the
   * field row's 46 square. Two to four: each piece a `piece` box (5 : 7, the
   * row's full 46 high), the next `step` further right, the first on top;
   * the slot 53 / 73 / 93 wide for 2 / 3 / 4. A kettle's or a scale's
   * drawing (`wideKinds`, drawn lying wide) widens its box to its own width
   * at the full height, up to `wideW` (the single piece's 46), so it isn't
   * shrunk to the 33 (Uryu, 2026-12-13, on device: they read a size
   * smaller); the slot widens with it, by up to 13. A brewer or grinder
   * keeps 33, or a wide dripper (a V60) would cover the grinder behind it.
   */
  gearStack: { piece: { w: 33, h: 46 }, step: 20, wideW: 46, wideKinds: ['kettle', 'scale'] },
  /**
   * Log a cup's "Who made it?" chips with the category icons (visual-assets.md
   * A1 (a), the visual agent's tab PNGs, 2026-12-13): the icon `icon` square
   * before the label, `gap` apart. `padH`: the chips' side padding
   * (SegmentedControl `tight`): `min` at the narrowest phone (`fitWidth`,
   * 375), where the three just hold one line (318 of the row's 331 measured;
   * about 381 at inset.control's 16), and each pt of screen beyond it shared
   * among the six sides, up to `max` (10 at 430 and wider; Uryu,
   * 2026-12-13, on device: 6 read cramped).
   */
  modeChip: { icon: 14, gap: 5, padH: { min: space[6], max: 10 }, fitWidth: 375 },
  gearPick: { thumb: { w: 60, h: 80 }, padV: space[4], gap: space[14], textGap: space[2], apart: 0, addTop: 10 },
  /**
   * The bag page's top (Design Round 31 v2, 37f–37h; components/BagTile.js
   * BagVisual, ScreenFrame's hero mode). The visual is visualHeight tall,
   * the dots full bleed. Its footprint is measured in the area under the
   * bar's line (the floating buttons' foot: the safe top plus a tap
   * target, 104 at 402 × 874): the tile's maxH and 5 : 7 of that area,
   * standing the tile's lift of the visual's height above its foot (152 ×
   * 213, top line 140, at 402 × 874). Only the bottom snaps: the subject
   * stays centred. The print's mat is `mat`.
   *   bar      no bar at rest; past the threshold (the visual's foot at
   *            the bar's line) the bar's paper, its hairline and the
   *            title fade in over `fade`. The bar runs `below` past the
   *            buttons' foot
   *   pull     pulling down grows the visual (the dots stay anchored to
   *            its foot) and scales the subject from its baseline by
   *            (area + pull) ÷ area, up to `max`; `dots` is how far the dots
   *            reach above the visual for it (a whole number of pitches, so
   *            they stay on the grid)
   *   title    the name under the visual: its space above, and to its meta
   *   bodyTop  the page's body under the name block
   */
  bagPage: {
    visualHeight: 384,
    mat: 7,
    bar: { fade: 24, below: space[8] },
    pull: { max: 120, dots: 132 },
    title: { top: 18, gap: space[4] },
    bodyTop: space[16],
  },
  /**
   * Add a bag, the bag page before it's filled (Design Turn 37, 38a–38c;
   * components/BagLift.js). Its visual is the bag page's (bagPage); these
   * are what only Add a bag draws there.
   *   ghost   the empty footprint (152 × 213 at 402, the page's): dashed
   *           (dashed.addTile), paper at 72 %. Everyday (38a, `ranked`):
   *           the camera (icon.ghost, text.placeholder), Take a photo (a
   *           compact button) and Choose from Photos (a text action),
   *           centred `gap` apart, the link `linkGap` under the button
   *           (Uryu, 2026-11-26). First setup (40a, `equal`): the two as
   *           equal compact buttons, no glyph, `gap` apart, placed by the
   *           shadow's edge: `pad` (56 / 13 / 0 / 9) leaves 56 above and
   *           below and 9 each side once the 4 / 4 shadow counts (Uryu,
   *           2026-11-28: equal in setup only). Under it, `hintGap` below, the
   *           label line (Turn 38: "Reads the label, so you can tap instead
   *           of type.", bodySm, text.secondary, centred), gone with it
   *   photo   the shot as it lands: 3 : 4, its top on the floating
   *           buttons' foot (the bar's line), `height` of the area under
   *           that line (as the footprint is measured; 204 × 272 at 402),
   *           centred
   *   line    the pull's line: paper, `height` tall with an `edge` ink top,
   *           reaching `overhang` past the photo on each side
   *   halo    the paper glow round the cutout once lifted (38b's
   *           drop-shadow 0 / 3 / 6, as one iOS shadow)
   *   note    "Lifted out · …" and "Couldn't lift it out · …", both
   *           `bottom` above the visual's foot, under the bag (Uryu,
   *           2026-11-26; 38b draws the first under the bar's line);
   *           eyebrow, text.secondary; shown `hold`, faded in and out over
   *           `fade`
   *   time    38b's storyboard (ms): the shot, the pull, the halo (in, then
   *           out), the settle; `breathe` one half of the wait's pulse
   *           (opacity breatheMin ↔ 1); `crossfade` Reduce Motion's and the
   *           failed lift's; `ui` the camera button's fade in
   *   ease    38b's cubic-bezier(.2, .7, .2, 1), the shot and the settle
   */
  /**
   * 5a's star rating (components/base/StarRating.js; Uryu, 2026-11-29).
   *   gap    the five 52 slots sit `gap` apart, centred, so a slide across
   *          them is short (was spread across the card)
   *   burst  dots thrown out from the star reached, going up to 3, 4 or 5:
   *          `count` dots of `size` (round: small parts may be, Uryu) in the
   *          star's colour, out to `distance` over `duration`, ease-out,
   *          fading and shrinking to `endScale`. 3 the least, 5 the most;
   *          each dot jittered (`jitter`). First values, to tune on the phone
   */
  starRating: {
    gap: space[4],
    burst: {
      3: { count: 6, distance: 22, size: 4, duration: 450 },
      4: { count: 9, distance: 30, size: 5, duration: 520 },
      5: { count: 12, distance: 40, size: 6, duration: 600 },
      endScale: 0.5,
      /**
       * Each dot a little different, at random, so the burst reads natural
       * (Uryu, 2026-11-29): its angle off its even place by up to `angle`
       * of the space between two dots, its distance and size scaled within
       * `distance` / `size`, and it leaves up to `delay` ms after the first
       */
      jitter: { angle: 0.45, distance: [0.7, 1.15], size: [0.7, 1.2], delay: 90 },
    },
  },
  /**
   * Add a bag's fields under the visual (Design Turn 37, 38a, revised
   * 2026-11-26): the name's line (1.5 border.muted) `nameLine` under the
   * name; the Roaster field `roasterTop` under that line, its label row and
   * its `roasterHeight` value line `labelGap` apart. 38a draws 6 and 40;
   * closer on Uryu's ask (2026-11-26): the label read far from its value.
   */
  addBag: {
    nameLine: space[8],
    roasterTop: space[16],
    labelGap: space[2],
    roasterHeight: 34,
  },
  /**
   * Add a bag's label candidates (Design Turn 38, 39a–39d; components/
   * LabelBar.js): the keyboard's accessory bar, shared by Bean name and
   * Roaster. `height` tall on surface.raised with a weak border.muted line
   * on top. At the left the source mark: the bag's cutout `source.image`
   * tall in a `source.width` slot, a divider after it. Then the chips,
   * scrolling: `chip.height` tall, square, `chip.padX` inside, `chip.gap`
   * apart, `chip.inset` from the divider. Chips 1–2 lead (a 2 ink frame,
   * text style lead, up to lead.max wide); 3–6 step back (a weak
   * border.muted frame, body in text.secondary, up to quiet.max). CJK text
   * in Hiragino Sans (W6 lead, W3 the rest: 39d's font stack at 600 / 500).
   * Used (in either field): the quiet frame, text.muted, the check before
   * the text `checkGap` apart. Pressed: ink fill, paper text.
   */
  labelBar: {
    height: 52,
    source: { width: 46, image: 36 },
    chip: { height: 36, padX: space[12], gap: space[8], inset: space[12], checkGap: space[6] },
    lead: { max: 156 },
    quiet: { max: 112 },
    cjk: { lead: 'HiraginoSans-W6', quiet: 'HiraginoSans-W3' },
  },
  bagLift: {
    ghost: {
      fill: 'rgba(244, 237, 234, 0.72)',
      hintGap: 9,
      ranked: { gap: 10, linkGap: space[20], padX: space[12] },
    },
    photo: { height: 272 / 280, aspect: 3 / 4, scaleFrom: 0.96 },
    line: { height: 3, edge: 1, overhang: space[8], color: color.surface.raised, edgeColor: color.text.primary },
    halo: { color: color.surface.raised, radius: 4 },
    note: { bottom: space[8], hold: 2000, fade: 200 },
    time: { shot: 200, pull: 700, haloIn: 100, haloOut: 100, settle: 400, breathe: 600, breatheMin: 0.4, crossfade: 200, ui: 200 },
    ease: [0.2, 0.7, 0.2, 1] as const,
  },
  /**
   * The bag camera (Design Round 31 v2, 37j; components/BagCamera.js). Over
   * the feed: the frame (frameWidth of the screen's width, 3 : 4, centred in
   * the feed) as a thin line with four white corner marks, everything
   * outside it dimmed (#171717 at 48 %), the title and its line above it,
   * an eyebrow under it. White on the feed in three strengths. Under the
   * feed a panel (surface.raised, a 2 px ink top line): Take photo, then
   * Cancel centred under it.
   */
  bagCamera: {
    frameWidth: 288 / 402,
    dim: 'rgba(23, 23, 23, 0.48)',
    line: { width: 1, color: 'rgba(255, 255, 255, 0.55)' },
    mark: { length: 22, width: 3, overhang: 2, color: '#FFFFFF' },
    text: { title: '#FFFFFF', line: 'rgba(255, 255, 255, 0.88)', eyebrow: 'rgba(255, 255, 255, 0.8)' },
    textGap: space[6],
    textAbove: space[16],
    eyebrowBelow: space[16],
    panel: { top: space[20], gap: space[8], border: shape.borderWidth.box },
  },
  /**
   * Home's shelf: which of the two sides is open (Round 14, 17a / 17b). Two
   * square-ended bars at the left of the action row, not dots: the open side
   * longer and in ink, so width says it as well as colour. The mock moves
   * them over 0.2s; there is no 200 motion, so they take motion.expand (a
   * change between states), not press.
   */
  pageIndicator: {
    height: size.meter.track,
    gap: space[4],
    active: { w: 24, color: color.text.primary },
    inactive: { w: 10, color: color.border.muted },
  },
  /**
   * Search's field block, FilterToken (Design Round 15, 18x): a filter held
   * in the field (Kind, Rating, a bag, a piece of gear), removable only.
   * 30 tall (the mock's; no size step fits), ink fill, label.caps on inverse,
   * then the × (icon.xs), whose touch area is size.tapTarget.
   */
  filterToken: {
    height: 30,
    inset: { h: space[8] },
    gap: space[6],
    background: color.surface.inverse,
    label: color.text.onInverse,
    close: icon.xs,
  },
  /**
   * The chevron that says a whole row or block opens something
   * (design-system.md §1 Tap affordance; Design Round 11, C, 2026-10-23).
   * It is the only sign: a block's frame or fill never says "pressable".
   * One size and colour on every row and block. text.placeholder, the tab
   * bar's inactive grey, since 2026-11-22 (Uryu): in text.secondary the ›
   * stood out over the row it belongs to; it should only hint.
   */
  chevron: { icon: icon.sm, color: color.text.placeholder },
  /**
   * Buy me a coffee (phase-2 coffee-tips-classic, 2026-12-17; replaces 28e's
   * glyph rows and mug tile). Two boards: narrow under narrowBelow wide (the
   * board's 395 container query: type and the row's insets), compact under
   * compactBelow tall (its 850: the picture, the gaps, the toast).
   *   hero     b2-offer, 224 (184 compact). The board puts it 18 (8) under a
   *            56 topbar, 24 (14) under Back; ScreenFrame's compact header
   *            and body already leave 22 (8 + inset.container.v), so 2 (-8)
   *   row      one control: raised, the 1.5 ink frame, a 2 / 2 hard shadow,
   *            at least 76 tall (68), 9 / 16 / 9 / 12 inside (6 above and
   *            below compact; 9 / 12 at the sides narrow), 15 between (10)
   *   art      the tip's drawing, 48, its own inks (no tint), row and receipt
   *   price    StoreKit's string right-aligned after a gold rule (#D3BB92),
   *            12 after it, at least 87 wide (74 narrow) and as wide as the
   *            widest price on the page, so the rules line up
   *   off      a row the store can't sell (no price): no fill, no shadow, the
   *            quiet frame (border.muted), the name in text.muted
   *   reveal   A bag of beans fades in where it stands, 0.48 to 1 over 200 (the
   *            board's; no height change, no motion before a tip)
   *   legal    the small print's caps between two border.soft rules, 11 to
   *            each, 9 above the sentences; 25 above it all (12 compact)
   */
  tip: {
    narrowBelow: 396,
    compactBelow: 851,
    hero: { size: 224, sizeCompact: 184, top: 2, topCompact: -8 },
    title: { top: 10 },
    lead: { top: 9 },
    list: { top: 28, topCompact: 17, gap: 14, gapCompact: 12 },
    row: {
      minHeight: 76,
      minHeightCompact: 68,
      v: 9,
      vCompact: 6,
      left: 12,
      right: 16,
      leftNarrow: 9,
      rightNarrow: 12,
      gap: 15,
      gapNarrow: 10,
      border: shape.borderWidth.weak,
      shadow: { offsetX: 2, offsetY: 2, blur: 0, color: color.text.primary },
    },
    art: 48,
    price: { minWidth: 87, minWidthNarrow: 74, minHeight: 36, left: 12, rule: '#D3BB92' },
    off: { border: color.border.muted },
    more: { top: 14, topCompact: 10, gap: 7, glyph: { size: 16, strokeWidth: 2 } },
    reveal: { duration: 200, from: 0.48 },
    status: { top: 12 },
    legal: { top: 25, topCompact: 12, headGap: 11, headBottom: 9, rule: color.border.soft },
    bottom: 40,
    bottomCompact: 30,
  },
  /**
   * The thank-you card (coffee-tips-classic): the tips give way to it once a
   * tip is paid and Apple's sheet has gone.
   *   block    22 above, 26 below (15 / 15 compact), centred in the page
   *   card     raised, two gold rules: outer #A27F48, inner #DFC79E 6 inside
   *            it, both 1; 24 / 20 inside (15 top compact, 12 sides narrow)
   *   toast    the picture, 300 square (260 compact), layers on one canvas
   *   receipt  86 tall, a #D0B58A rule over it, 12 between the drawing, the
   *            words and the price; the tick 15 at 3, 4 before "Tip received"
   *   done     Back to profile, 24 under the card
   */
  tipThanks: {
    block: { top: 22, bottom: 26, compact: 15 },
    card: { top: 24, topCompact: 15, h: 20, hNarrow: 12, outer: '#A27F48', inner: '#DFC79E', inset: 6, width: 1 },
    toast: { size: 300, sizeCompact: 260 },
    title: { top: 6 },
    lead: { top: 13, bottom: 27 },
    receipt: { height: 86, bottom: 4, gap: 12, rule: '#D0B58A', tick: { size: 15, strokeWidth: 3 }, tickGap: 4, capsBottom: 4 },
    done: { top: 24 },
  },
  /**
   * The toast's one play (coffee-tips-classic notes §插画与动效, tips.html),
   * once per tip, on Reanimated. All on the 300 canvas, scaled with it.
   *   cups   0–620: each cup group (cup + mask) from (∓1.8%, 0.55%) of the
   *          canvas and ∓2° back to rest, about (32%, 53%) / (68%, 53%), on
   *          the board's own curve (.32, 0, .19, 1), no overshoot
   *   level  the coffee, clipped by its mask, turns the other way on the same
   *          progress about (95.45, 145) / (204.55, 145): it stays level
   *   rays   270–690: 0.18 to 1, ease-in-out
   * The board's curves, not motion.expand's: Design drew this one motion on
   * its own (a deliberate exception to §1's one easing).
   */
  tipToast: {
    canvas: 300,
    cups: { duration: 620, controlPoints: [0.32, 0, 0.19, 1] as const, shift: { x: 0.018, y: 0.0055 }, tilt: 2, pivot: { left: [0.32, 0.53], right: [0.68, 0.53] } },
    level: { left: [95.45, 145], right: [204.55, 145] },
    rays: { delay: 270, duration: 420, from: 0.18, controlPoints: [0.42, 0, 0.58, 1] as const },
  },
  /**
   * Records' list, redrawn (handoff-records.md v1, 2026-11-16; 34a–34g).
   * row:     thumb · space.12 · text (flex) · rating column · space.12 ·
   *          chevron, 6 above and below, at least 56 tall.
   * gutter:  the day gutter under a Month heading, written once per day.
   * frame:   the thumb's and the corner mark's frame.
   * mode:    the mode shown on the thumb, not read (the I MADE IT / BARISTA /
   *          PACKAGED badge is gone from the row): the existing badge pairs,
   *          tint behind, ink for the glyph. Packaged's ink is text.secondary
   *          (the same value as badge.fg.neutral). The tints are Records'
   *          own since 2026-12-13 (Uryu, plan A, with the A1 icons): sage
   *          #DAE7CF, sky #CDE4F2, apricot #F1CBB1, behind the 48 thumb with
   *          no photo and the photo's 20 corner mark alike (ModeThumb); the
   *          badges and Who made it? keep theirs.
   */
  archive: {
    row: { minHeight: 56, inset: space[6], gap: space[12] },
    /** The cup's name to the lines under it (Uryu, 2026-11-27: the lines read as one group, apart from the name). */
    titleGap: space[4],
    thumb: 48,
    ratingColumn: 44,
    corner: 20,
    gutter: { width: 40, gap: space[12], top: space[8], dayGap: space[6] },
    frame: { width: shape.borderWidth.weak, color: color.border.muted },
    mode: {
      made_it: { tint: '#DAE7CF', ink: color.badge.fg.success },
      barista: { tint: '#CDE4F2', ink: color.badge.fg.info },
      packaged: { tint: '#F1CBB1', ink: color.text.secondary },
    },
    /** My words' pen (34g, A): border.accent, space.4 before the words. */
    pen: { color: color.border.accent, gap: space[4] },
  },
  /**
   * Home's stats panel, plan A "the recent mix" (design/visual/delivery/
   * phase-2/home-stats-abc, home-a@3x / home-a-empty@3x; Uryu, 2026-12-15).
   * Values from the board's CSS, which draws them off the space scale.
   *   height   the panel, frame included, with or without cups (136)
   *   inset    13 above, 12 below, 16 a side (13 under `narrowBelow`)
   *   top      the numerals' row: 48 tall; the 30-day numeral space.12 from
   *            its two caps lines; All time's count `allTimeGap` from its caps
   *   bar      13 tall, its pieces 3 apart and never under `minPiece` wide
   *            (one cup among 99 still shows), 9 under the row, 10 over the
   *            categories; `empty` the whole track with no cups in 30 days
   *            (the value of badge.bg.neutral; named for what it means here)
   *   mix      icon, name and count, `gap` apart (4 narrow), the count
   *            `countGap` further on (0 narrow); the icon 17 (15 narrow)
   *   narrowBelow  the screen width under which the narrow values apply:
   *            the board's 394 container query (375 is drawn narrow, 430 not)
   */
  homeStats: {
    height: 136,
    inset: { top: 13, bottom: 12, h: space[16], hNarrow: 13 },
    top: { height: 48, heroGap: space[12], allTimeGap: 7 },
    bar: { height: 13, gap: 3, minPiece: 3, top: 9, bottom: 10, empty: '#EDE4DF' },
    mix: { gap: space[6], gapNarrow: space[4], countGap: space[2], countGapNarrow: 0, icon: 17, iconNarrow: 15 },
    narrowBelow: 394,
  },
  /**
   * Coffee stats (design/visual/delivery/phase-2/coffee-stats-periods:
   * stats.html's `.b` styles, the boards month / year / all-time @3x; Uryu,
   * 2026-12-16). Values from the prototype's CSS, which draws most of them
   * off the space scale.
   *   scope     the Month / Year / All time row: 6 apart, 12 under the
   *             header, 14 above the panel (the prototype's .top foot)
   *   hero      the panel: 4 under the scopes; inset 6 top, 14 a side (8
   *             narrow), 16 bottom; the period's row 56 tall, its arrows
   *             pulled out 6; `arrowOff` a bound's arrow (no earlier cups,
   *             or the present)
   *   metrics   the three numbers between two divider.hairlineStrong rules:
   *             6 above, 12 below, padded 14 / 16; the rules between them
   *             9 from the top, 4 from the bottom; the label 5 under the
   *             numeral; `star` the ★ in "Rated 4★ & up"
   *   day       the month calendar: weekday row 28, a day 49 tall, its fill
   *             inset 3; today's rule 16 × 2, 3 under the number; `future`
   *             a day after today; `chosen` the 2 ink outline while its
   *             sheet is open
   *   heat      cups a day: 1 (light), 2, 3 and more, each a fill and the
   *             number's colour on it; `yearLight` the Year view's 1 (a
   *             little deeper, its cells are small)
   *   legend    the key under the calendar: 12 swatches 6 from their words,
   *             21 apart, 14 above; the Year title's: 10 swatches, 4 / 10
   *   year      the 12 mini months: 4 columns, 10 / 14 apart (8 / 12
   *             narrow); each 87 tall at least (75 narrow), its head 23 (21)
   *             tall, the count 8 (6) after the name, 5 (4) above the cells;
   *             the cells 2 apart, `empty` a day with none, `later` a day
   *             still to come (a 1 frame, no fill); the month now underlined
   *             2, 3 under the name
   *   section   a block under the panel: 15 below the one above; Most logged
   *             22; the title's row 9 above the content (6 Most logged, 5
   *             ratings)
   *   mix       the bar 13 tall, pieces 3 apart, 4 above, 10 below; between
   *             two categories a divider, the next 11 after it (7 narrow);
   *             the icon 16, 5 from the name (4 narrow); the chevron 9 (2)
   *             from the edge
   *   ratings   the panel inset 14 / 16 / 8; a row 44 tall, 11 between its
   *             parts; the label column 32, its star 16; the track 10 tall
   *             in `track`; the count column 32
   *   most      a row 68 tall, 12 between its parts; the picture 44, a
   *             drawing in it 39 on surface.ground in a 1 border.soft frame;
   *             the eyebrow 4 above the name
   *   years     By year: a row 58 tall, 10 between its parts; the year
   *             column 47; the bar 16 tall, pieces 2 apart, never under 2
   *             wide; the count column 36
   *   first     First cup: the panel inset 12 / 15 / 9, 12 under Most
   *             logged; its row 10 / 5. No divider over the row, and
   *             inside the panel (one year) no space of its own under it:
   *             the panel's inset is enough (Uryu, 2026-12-17, on device;
   *             the board draws both)
   *   (also)    section.*TitleGap: each block's title to its content
   *             (Cups by month 10 / 8, By year 3, First cup 8);
   *             section.eyebrowEnd: By year's "Cups" over the count column;
   *             legend.perDayGap: "/ day" 5 after the last key; empty: a
   *             period with no cups, its line's inset;
   *             ratings.avgGap / labelGap: "Avg ★ 3.2" 6 apart, "5 ★" 5;
   *             mix.bar.minPiece: Home's 3, so one cup still shows
   *   chevron   the › column's width (14)
   *   narrowBelow  the screen width under which the narrow values apply:
   *             the board's 397 container query (375 narrow, 430 not)
   */
  coffeeStats: {
    scope: { gap: space[6], top: space[12], bottom: space[14] },
    hero: { top: space[4], inset: { top: space[6], h: space[14], hNarrow: space[8], bottom: space[16] }, row: 56, arrowPull: space[6], arrowOff: color.border.muted },
    metrics: { top: space[6], bottom: space[12], padTop: space[14], padBottom: space[16], ruleTop: 9, ruleBottom: space[4], labelTop: 5, rule: color.divider.hairlineStrong, star: { size: 11, color: color.icon.rating } },
    day: { head: 28, height: 49, inset: 3, today: { width: space[16], height: space[2], gap: 3 }, future: '#C6B9B0', chosen: { width: shape.borderWidth.box, color: color.border.strong } },
    heat: {
      1: { fill: '#ECD4B7', fg: '#73410D' },
      2: { fill: '#A85E16', fg: '#FFFFFF' },
      3: { fill: '#693008', fg: '#FFFFFF' },
      yearLight: '#E6BF91',
    },
    legend: { swatch: space[12], gap: space[6], between: 21, top: space[14], swatchSm: 10, gapSm: space[4], betweenSm: 10, perDayGap: 5 },
    empty: { v: 26, h: space[12], lineTop: space[8] },
    year: {
      gap: { row: 10, column: space[14] },
      gapNarrow: { row: space[8], column: space[12] },
      minHeight: 87, minHeightNarrow: 75,
      head: 23, headNarrow: 21, countGap: space[8], countGapNarrow: space[6], cellsGap: 5, cellsGapNarrow: space[4],
      cellGap: space[2], empty: '#EFE8E2', later: '#ECE3DD', nowRule: { height: space[2], gap: 3 },
    },
    section: { top: 15, mostTop: 22, titleGap: 9, mostTitleGap: space[6], ratingsTitleGap: space[6], yearTitleGap: 10, yearTitleGapNarrow: space[8], byYearTitleGap: 3, firstTitleGap: space[8], eyebrowEnd: 24 },
    mix: { bar: { height: 13, gap: 3, top: space[4], bottom: 10, minPiece: 3 }, split: 11, splitNarrow: 7, icon: space[16], labelGap: 5, labelGapNarrow: space[4], chevronEnd: 9, chevronEndNarrow: space[2], countGap: space[8], countGapNarrow: space[4] },
    ratings: { inset: { top: space[14], h: space[16], bottom: space[8] }, row: 44, gap: 11, label: 32, star: { size: space[16], color: color.icon.rating }, track: { height: 10, color: '#F0E9E4', fill: color.icon.rating }, count: 32, avgStar: { size: space[16], color: color.icon.rating }, avgGap: space[6], labelGap: 5 },
    most: { row: 68, gap: space[12], thumb: 44, art: 39, artFrame: { width: shape.borderWidth.divider, color: color.border.soft }, eyebrowGap: space[4] },
    years: { row: 58, gap: 10, label: 47, bar: { height: space[16], gap: space[2], minPiece: space[2] }, count: 36 },
    first: { inset: { top: space[12], h: 15, bottom: 9 }, top: space[12], rowTop: 10, rowBottom: 5 },
    chevron: space[14],
    narrowBelow: 398,
  },

  /**
   * Profile, plan A "flavour first" (design/visual/delivery/phase-2/
   * profile-overview, profile-a@3x, profile.html's .a; brief of 2026-12-16).
   * The board's CSS, some of it off the space scale.
   *   since   "Logging since" over the month, `gap` apart (the header's meta)
   *   dna     the card's upper part: 16 all round; its head (title, stamp,
   *           chevron) `headGap` apart (8 narrow); the summary 11 under the
   *           head and 9 over "Built from…"
   *   flavours  the dashed rule 16 under "Built from…", the heading 14 under
   *           it, the words 9 under the heading, `gap` apart (6 narrow)
   *   word    a flavour and its count: 1.5 border.muted, 6 × 10 (8 narrow),
   *           the count 8 after the word
   *   stats   the Coffee stats row: 49 tall at least, 16 a side, a 1 divider
   *           over it
   *   shelf   My beans / My gear: rows 56 at least, 10 × 16, 12 between the
   *           picture, the text and the count (the first row 14 at its top,
   *           the second 13 at its foot); the picture column 38 (32 narrow),
   *           the bag drawn 38 × 40 (contain), the V60 60 × 75 over its
   *           column (its canvas has room round the drawing); the sub line
   *           3 under the name. Bag reminders under a dashed divider, its
   *           bell 21 in the same column
   *   narrowBelow  the board's 396 container query
   */
  profile: {
    since: { gap: space[4] },
    dna: { inset: space[16], headGap: space[12], headGapNarrow: space[8], summaryTop: 11, summaryBottom: 9 },
    flavours: { top: space[16], headTop: space[14], wordsTop: 9, gap: space[8], gapNarrow: space[6] },
    word: { v: space[6], h: 10, hNarrow: space[8], gap: space[8], border: shape.borderWidth.weak, color: color.border.muted },
    stats: { minHeight: 49, h: space[16], gap: space[8] },
    shelf: {
      row: 56,
      v: 10,
      h: space[16],
      gap: space[12],
      firstTop: space[14],
      secondBottom: 13,
      subTop: 3,
      picture: 38,
      pictureNarrow: 32,
      bag: { width: 38, height: 40 },
      gear: { width: 60, height: 75 },
      bell: { size: 21, strokeWidth: 2 },
    },
    narrowBelow: 396,
  },
} as const;

export const tokens = {
  color, state, texture, textStyle, space, spacing, layout, opticalMargin,
  size, icon, shadow, shape, dashed, motion, rotation, component,
} as const;

export default tokens;
