import Svg, { Circle, Path, Rect } from 'react-native-svg';

/**
 * Glyph geometry copied verbatim from the design source (24×24 viewBox).
 * Every glyph is stroke-based except `star`, which is the one fill glyph.
 */
const SHAPES = {
  check: [<Path key="p" d="M5 12.5l4.5 4.5L19 7" />],
  search: [<Circle key="c" cx="11" cy="11" r="6.5" />, <Path key="p" d="M16 16l4.5 4.5" />],
  chevronRight: [<Path key="p" d="M9 6l6 6-6 6" />],
  chevronLeft: [<Path key="p" d="M15 6l-6 6 6 6" />],
  close: [<Path key="p" d="M6 6l12 12M18 6L6 18" />],
  // The bag photo (Design Round 31 v2, 37m): the bag page's photo button and
  // the Bag photo sheet's Take / Retake row; square-cornered, as 37m draws
  // it (the rounded `camera` above is the mode glyph's).
  photo: [<Path key="p" d="M3 8h4l2-2.5h6L17 8h4v12H3z" />, <Circle key="c" cx="12" cy="13.5" r="3.5" />],
  // The Bag photo sheet's Choose from Photos row (37m).
  photos: [<Rect key="r" x="3" y="4" width="18" height="16" />, <Circle key="c" cx="8.5" cy="9.5" r="1.6" />, <Path key="p" d="M21 16l-5-5-9 9" />],
  // 2a's filter button (opens 2b), verbatim; drawn at icon.md (18 / 2.2) as in 2a.
  filter: [<Path key="p" d="M4 6h16M7 12h10M10 18h4" />],
  plus: [<Path key="a" d="M12 6v12" />, <Path key="b" d="M6 12h12" />],
  alert: [<Path key="a" d="M12 7v6" />, <Path key="b" d="M12 16.5h.01" />],
  // 15a's ⓘ on a status stamp (Design Round 8), verbatim.
  info: [<Circle key="c" cx="12" cy="12" r="9.5" />, <Path key="a" d="M12 11v6" />, <Path key="b" d="M12 7.2v.1" />],
  pin: [
    <Path key="p" d="M12 21s7-6.2 7-11a7 7 0 1 0-14 0c0 4.8 7 11 7 11z" />,
    <Circle key="c" cx="12" cy="10" r="2.4" />,
  ],
  can: [<Rect key="r" x="7" y="4" width="10" height="17" rx="2" />, <Path key="p" d="M7 9h10" />],
  camera: [
    <Path key="p" d="M3 8.5A1.5 1.5 0 0 1 4.5 7h3L9 4.5h6L16.5 7h3A1.5 1.5 0 0 1 21 8.5v9A1.5 1.5 0 0 1 19.5 19h-15A1.5 1.5 0 0 1 3 17.5z" />,
    <Circle key="c" cx="12" cy="12.5" r="3.2" />,
  ],
  arrowRight: [<Path key="a" d="M5 12h14" />, <Path key="b" d="M13 6l6 6-6 6" />],
  // 3d's unopened bag (2026-10-17): the bag, its seal across the top.
  sealed: [<Rect key="r" x="5" y="4" width="14" height="17" rx="1" />, <Path key="p" d="M5 8h14" />],
  bag: [<Path key="a" d="M4 9h16l-1 11H5z" />, <Path key="b" d="M9 9V6a3 3 0 0 1 6 0v3" />],
  // 10a's placeholder cup (Design 2026-10-12), verbatim.
  cup: [
    <Path key="a" d="M4 8h12.5v4a6.25 6.25 0 0 1-12.5 0z" />,
    <Path key="b" d="M16.5 9.5h1.25a2.5 2.5 0 0 1 0 5H16" />,
    <Path key="c" d="M3 20.5h15" />,
  ],
  star: [<Path key="p" d="M12 2l3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1z" />],
  // 6a's My shelf rows and 6b's Export my cups (2026-10-21), verbatim.
  dripper: [<Path key="a" d="M5 4h11l-1 6a5 5 0 0 1-9 0z" />, <Path key="b" d="M16 5h2.5a2.5 2.5 0 0 1 0 5H16" />, <Path key="c" d="M4 20h13" />],
  beanBag: [<Path key="a" d="M6 3h12v5a6 6 0 0 1-2 4.5V21H8v-8.5A6 6 0 0 1 6 8z" />, <Path key="b" d="M9 7h6" />],
  download: [<Path key="a" d="M12 4v11" />, <Path key="b" d="M7 11l5 5 5-5" />, <Path key="c" d="M4 20h16" />],
  // 6b's Restore from a backup (Design Round 23, 25e), verbatim: Export's arrow turned up, out of the tray.
  restore: [<Path key="a" d="M12 20V9" />, <Path key="b" d="M7 14l5-5 5 5" />, <Path key="c" d="M5 4h14" />],
  // Try next's eyebrow on Home (Design Round 23, 25c), verbatim.
  spark: [<Path key="p" d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5L18 18M18 6l-2.5 2.5M8.5 15.5L6 18" />],
  // beanFreshness's clock (3d / 4b), verbatim.
  clock: [<Circle key="c" cx="12" cy="12" r="9" />, <Path key="p" d="M12 7v5l3.5 2" />],
  // 3g's Delete this bag (the bin), verbatim.
  trash: [<Path key="a" d="M5 7h14" />, <Path key="b" d="M9 7V4h6v3" />, <Path key="c" d="M7 7l1 13h8l1-13" />],
  // 2c's edit button (the pencil), verbatim.
  pencil: [<Path key="a" d="M4 20h4l10-10-4-4L4 16z" />, <Path key="b" d="M14 6l4 4" />],
  // 6b's "How my DNA is built" (the six-point asterisk), verbatim.
  asterisk: [<Path key="a" d="M12 3v18" />, <Path key="b" d="M5 8l14 8" />, <Path key="c" d="M19 8L5 16" />],
  // 6b's Reset my taste DNA (Design Round 23, 25e: the arrow turning back), verbatim.
  reset: [<Path key="a" d="M3 12a9 9 0 1 0 3-6.7L3 8" />, <Path key="b" d="M3 3v5h5" />],
  // 6c's Licences (an i in a circle; not 15a's info, whose dot and stem differ), verbatim.
  licences: [<Circle key="c" cx="12" cy="12" r="9" />, <Path key="a" d="M12 8h.01" />, <Path key="b" d="M11.4 11.5h1.2V16" />],
  // 6c's Privacy policy (the shield with a tick), verbatim.
  shield: [<Path key="a" d="M12 3l7 3v6c0 4.4-2.9 7.6-7 9-4.1-1.4-7-4.6-7-9V6z" />, <Path key="b" d="M9 12l2.2 2.2L15.5 10" />],
  // Home's This month (Design Round 21, 23b), verbatim, at icon.sm. Bags there is beanBag above (Round 21 build questions, 1).
  calendar: [<Rect key="r" x="4" y="5" width="16" height="16" />, <Path key="p" d="M4 10h16M9 3v4M15 3v4" />],
  // Cafés, Home's and 6a's (Design Round 21, 23b; the door is final, build questions 2), verbatim.
  store: [
    <Path key="a" d="M3 9l1.5-5h15L21 9" />,
    <Path key="b" d="M3 9h18v1.5a3 3 0 0 1-6 0 3 3 0 0 1-6 0 3 3 0 0 1-6 0z" />,
    <Path key="c" d="M5 12.5V20h14v-7.5" />,
    <Path key="d" d="M10 20v-5h4v5" />,
  ],
  // 6c's rows after Design Round 26 (28a), verbatim: Send feedback, the
  // out-arrow (a row that leaves the app), Buy me a coffee, Review on App
  // Store, Share the app.
  mail: [<Path key="a" d="M3 6h18v12H3z" />, <Path key="b" d="M3 7l9 6 9-6" />],
  external: [<Path key="a" d="M14 4h6v6" />, <Path key="b" d="M20 4l-9 9" />, <Path key="c" d="M18 14v6H4V6h6" />],
  mug: [<Path key="a" d="M4 9h13v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5z" />, <Path key="b" d="M17 11h1.5a2.5 2.5 0 0 1 0 5H17" />, <Path key="c" d="M9 3v3M13 3v3" />],
  review: [<Path key="p" d="M12 3l2.8 5.7 6.2.9-4.5 4.4 1 6.2-5.5-2.9-5.5 2.9 1-6.2L3 9.6l6.2-.9z" />],
  share: [<Path key="a" d="M12 3v12" />, <Path key="b" d="M7 8l5-5 5 5" />, <Path key="c" d="M5 13v8h14v-8" />],
  // Home's bell, the way into 7a (4a, 23b; Design Round 26 C1, 28c), verbatim. 7a's empty state in text.muted.
  bell: [<Path key="a" d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />, <Path key="b" d="M13.7 21a2 2 0 0 1-3.4 0" />],
  // Records' row (handoff-records §0, 34a–34g), verbatim (assets/icons/archive/):
  // the mode on a thumb, I made it / Barista / Packaged, and My words' pen.
  // Named apart from `dripper` (6a's My gear), `can` (5a's Product) and
  // `pencil` (2c's edit), which stay as they are.
  dripperCone: [<Path key="a" d="M5 4h14l-5 7v2h-4v-2z" />, <Path key="b" d="M7 16h10v2a3 3 0 0 1-3 3h-4a3 3 0 0 1-3-3z" />],
  cupSaucer: [<Path key="a" d="M5 8h11v5a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5z" />, <Path key="b" d="M16 10h1.5a2 2 0 0 1 0 4H16" />, <Path key="c" d="M3 21h15" />],
  canTall: [<Path key="a" d="M8 3h8l1 3v13l-1 2H8l-1-2V6z" />, <Path key="b" d="M7 9h10" />],
  pen: [<Path key="a" d="M4 20l1-4L16 5l3 3L8 19z" />, <Path key="b" d="M14 7l3 3" />],
  // Buy me a coffee's tips (28e / 28g), verbatim: A drip coffee (the small
  // cup), A pour-over (the dripper on its server); A bag of beans is beanBag.
  // The paid row's check (its own path, not `check`), and Support more /
  // Show less's chevrons.
  tipCup: [<Path key="a" d="M6 8h11v6a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5z" />, <Path key="b" d="M17 10h1.5a2 2 0 0 1 0 4H17" />],
  pourOver: [<Path key="a" d="M5 5h14l-5 6v3h-4v-3z" />, <Path key="b" d="M8 17h8v3H8z" />],
  tick: [<Path key="p" d="M5 12l5 5 9-10" />],
  chevronDown: [<Path key="p" d="M6 9l6 6 6-6" />],
  chevronUp: [<Path key="p" d="M6 15l6-6 6 6" />],
  // Welcome's privacy line and its Set up my shelf row (phase-2 first-run-shelf, 2026-12-18), verbatim.
  lock: [<Path key="p" d="M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3M12 14v3" />],
  shelf: [<Path key="p" d="M2 11h20M2 21h20M4 11V4h5v7M13 11V6h6v5M5 21v-6h8v6M17 21v-5h3v5" />],
  /** The first cup's Saved (phase-2 saved-ab): "Sliders capture what you tasted", the next-cup pen, and how the profile grows. */
  sliders: [<Path key="p" d="M2 6H9M13 6H22M2 17H14M18 17H22M9 3h4v6H9ZM14 14h4v6h-4Z" />],
  penLine: [<Path key="p" d="M4 20l1-5L17 3l4 4-12 12Z M14 6l4 4M5 15l4 4M13 21h8" />],
  growth: [<Path key="p" d="M3 19H21M5 15V10M12 15V4M19 15V7M3 10H7M10 4H14M17 7H21" />],
};

export const GLYPH_NAMES = Object.keys(SHAPES);

/**
 * Props
 *   name     key of SHAPES
 *   token    an icon token: { size, strokeWidth } for stroke glyphs,
 *            or { size, color } for fill glyphs (icon.fill.*)
 *   color    stroke colour for stroke glyphs (ignored when filled)
 *   filled   render as a fill glyph using token.color
 */
/** Glyphs drawn with square caps and mitred joins (10a: the placeholder cup matches the zero-radius shapes). */
const SQUARE = new Set(['cup']);

export default function Glyph({ name, token, color, filled = false }) {
  const square = SQUARE.has(name);
  const paint = filled
    ? { fill: token.color, stroke: 'none' }
    : {
        fill: 'none',
        stroke: color,
        strokeWidth: token.strokeWidth,
        strokeLinecap: square ? 'square' : 'round',
        strokeLinejoin: square ? 'miter' : 'round',
      };

  return (
    <Svg width={token.size} height={token.size} viewBox="0 0 24 24" {...paint}>
      {SHAPES[name]}
    </Svg>
  );
}
