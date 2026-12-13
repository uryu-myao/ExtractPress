# Design and product documents — index

Read this first for anything about **what the app should look like, say or do**. Written 2026-12-03. For how the code is built, `ARCHITECTURE.md`; for the agent entry, `CLAUDE.md`.

Part 0 is the world view: what the product believes, which every rule below serves. Part 0.5 is the method: how rules are found, decided, recorded and checked. Part 1 says which file wins. Part 2 is the design language in the order of `design-system.md` (§1–§12), each section distilled to its rules, with where the detail lives. Part 3 maps every other file.

When a case is not covered anywhere, decide it from Part 0 and Part 0.5, then record the decision (Part 0.5, "Recording").

---

## Part 0 · World view: what the product believes

Each belief is stated with where it is written down and what it decides. They are drawn from decisions already made, not added here.

**1. The app records the drinker's perception; it never invents a reading.**
A cup's axes are what *you* noticed, not what the bag or the roaster claims (`taste-dna.md` 9: the bag's roast level never feeds the profile). An axis not touched is "don't know", never a middle value (`taste-dna.md` 3; no midpoint anywhere, five unipolar axes). A word maps to an axis only when it leans one way unambiguously; a correlation is not something the drinker said (`taste-dna.md` 6). Low ratings still count: an axis records what was perceived, not what was liked (`taste-dna.md` 1).

**2. What you put in must never look like what came out.**
The most important distinction in the product is "did I enter this value?" (`design-system.md` §1 Colour roles). Entered = brown, computed = neutral, and colour carries it because colour is seen before shape. The profile is computed on read; what one cup changed is stored at save time and never rewritten, so history does not move (`taste-dna.md` 5).

**3. Logging never blocks, and never loses input silently.**
Required fields are always pre-filled; a mark means "this is always filled", not "you must type this" (`design-system.md` §1 Required marks). Only the rating gates Save, and even it doesn't disable the button: a press shows what is missing (5d). Input is dropped only by an explicit act that says so ("Discard and save"). Mistakes that are easy to make and easy to undo get no guardrail; advice, never a block (`gaps.md` 38).

**4. The shelf is what you own; words come out of use.**
Gear and bags are registered, then used; words accumulate from logging. The two directions are opposite, so one word never covers both (`design-system.md` §1 Words). Names are copied onto cups, so deleting a bag or gear never breaks a cup's history (`data-model.md`). Having two of a kind is normal, and which one you used is a real variable (`gaps.md` 38).

**5. Your data is yours and stays on the phone.**
No account, no server; nothing is sent to us. Backups and exports leave the phone only to where you send them (Round 30, 36a's privacy line). Location is used only to sort cafés and is never stored. Notices ship inside the app. A backup can be restored in V1 (`import-v1.md`), built now because the later it is built, the more file versions and migrations it must handle.

**6. Collect only what can be complete.**
A field people fill sometimes produces data that is wrong in an unknown direction, and still costs attention on every log. So there is no price column (`data-model.md` "No price"). In the same spirit, no placeholder screen goes into the store build: Try next's placeholder tab would fail App Review, so Try next became a card on Home (`screens/index.js`, `try-next-v1.md`).

**7. Restraint is the style.**
One easing, three motion tokens, three border widths, one divider, three haptic kinds, two families, three weights, square corners. "Consult before adding a fourth" recurs throughout §1: a new kind of thing has to earn its place. **Colour carries meaning, never emphasis**; emphasis comes from size, position and space. Every value is traced to evidence or to a dated decision.

---

## Part 0.5 · Method: how rules are found, decided, recorded and checked

**Deriving the design system (Steps 2–4, sealed 2026-09-20).** The system was reverse-extracted from the shipped mocks, not invented: every raw value's frequency (`process/evidence.md`) → tagged by **role**, the property it is declared on and the element it lands on (`process/roles.md`) → judged **inside each role** against a ≥3-screen threshold (`process/step3-role-thresholds.md`) → merged only through two gates: **Gate A** (two values both qualifying in one role and ΔE00 ≥ 2.0 are parallel intent, never merged) and **Gate B** (ΔE00 ≤ 8 non-text / ≤ 5 text, and contrast must not drop). **Mechanism-bound values** (scrim, error, caret, meters; "class A") are promoted regardless of frequency, because a rare state is not an unimportant one. A sub-role with no value of its own is an **alias**, never a new hex. Spacing steps were found by dynamic programming over use counts; 14 stays because it is a true midpoint.

**Four kinds of discrepancy, four files.** A mock value that contradicts a token is **drift** (`drift.md`): the design is fixed, the token is not. A state no mock designs is a **gap** (`gaps.md`). A genuinely one-off value is an **exception** (`exceptions.md`), recorded so it is never silently folded. A structural follow-up is a **todo** (`todo.md`). Telling them apart is the first step of any discrepancy.

**How a rule is decided.**
- **Measure, then decide.** Rules cite counts, contrast ratios, ΔE00, points measured on device ("measured at 390", "on device, 2026-10-12"). A preference without a measurement is marked as one.
- **The perceptibility test**: the means is chosen by whether it can be perceived, not by category (pressed: under 44pt, scale; a fill already darkest, scale).
- **A rule written by analogy is checked against the mocks before it is relied on** (`design-system.md` §9 List row, the "Packaged line 2 = brand" correction).
- **A drift's correct value points to the spec, never to another screen's part** (that part may itself be off-spec).
- **Name a state for what it means**, after checking every screen that uses the value; if the name and the reality disagree, fix the name.
- **No invented behaviour.** Where the design is silent, the code leaves `TODO(Design)` and the question goes to Design.
- **Device beats simulator, Release beats dev.** Uryu's iPhone, Release builds, decide motion, contrast and feel.

**Who decides.** Uryu (owner) and the planner decide product questions; Design answers briefs; Code builds and measures. A decision is valid when it is written with its date and its author.

**Recording.**
- Every decision is dated and attributed in the file it belongs to (`CLAUDE.md`, Working conventions, says which file).
- **Superseded rules are struck or marked, never deleted**, with what replaced them and why: the reasoning stays readable.
- The token value changes in `tokens.ts` and its meaning in `design-system.md` (+ §12) in the same commit.
- Code header comments carry the decision at the point of use, with board IDs and dates.

**The loop with Design** (`ways-of-working.md`). Files only: a brief that needs a spoken note is incomplete. Briefs are numbered by round; Design answers in `design-response-next.md` under the same round. Before sending: every item must be unanswered, every rule stated checked against the code, and when Design's answer disagrees with an earlier decision, suspect the brief first.

**Invariants are checked, not trusted.** Rules that can be stated as code are: the schema, Taste DNA's arithmetic, the CSV and backup round trips, Try next, notices, bundled data, label candidates; every commit runs them (`ARCHITECTURE.md` §8).

---

## Part 1 · Which file wins

1. **A dated decision by Uryu** (in a commit, a doc or a code header) wins over everything older.
2. **`design-system.md`** is the one source for the design language: tokens, hard rules, component patterns. Its values are the ones in force.
3. **For decisions after 2026-11-17** (where its changelog stops being complete), the newer source is, in order: `design-response-next.md` ("For Code" in each section, newest first) → `handoff/handoff-README.md` (which handoff file is current, which supersedes which) → the component's header comment in `src/`. Part 2 lists them under "Since the changelog".
4. **`src/theme/tokens.ts`** holds the values as built. A token's meaning is in `design-system.md`; if the two disagree on a value, the newer dated decision wins and the other file is fixed.
5. **The mocks** (`screens/ExtractPress-design.dc.html`) are evidence, not law: where a mock disagrees with a token, the mock is drift (`drift.md`), unless a dated decision says otherwise.
6. **Never** take values from `process/` (raw pre-merge evidence) or from a superseded section (marked "superseded", "history", struck through).

Board IDs (`1b`, `5a`, `37f` …) are the design file's boards; every doc and every screen header uses them.

---

## Part 2 · The design language (`design-system.md`, by section)

### §1 Hard rules — what is never negotiable

**Shape**
- **Square corners on every container.** `border-radius` is 0 across the shipped screens. A press fill follows its element's shape (round only behind the round star).
- **Border width has three roles**: `2` the outline of a box, `1.5` a weak frame (chips, tags, the delete row, a swatch, the Required bar), `1` a divider (every dividing line, field underlines included). No other width.
- **Border style**: solid or dashed, nothing else.
- **Shadows are hard**: blur 0, x = y, one ink colour.

**Border colour: who gets ink** (Round 22). Width says what an edge is; colour says whether the box acts. **A control → ink** (`border.strong`): a box whose whole body is the thing you press and holds only its own label, glyph or value. **A container → quiet** (`border.container`, 2px): anything that encloses information or other things, including a card that leads elsewhere (leading somewhere is the chevron's job). Chrome edges (bar, foot panel, sheet top) are quiet.

**Type**: two families, Archivo (sans) and Instrument Serif. Three weights, 500 / 600 / 700; **400 does not exist** for Archivo. The serif is used for screen titles, numerals and statistics, the tasting-note text, and (since 41b, 2026-12-08) a taste axis readout's step word. **Italic in two places only** (Uryu, 2026-12-08): the user's free text (`text.note` / `noteRow`: My words, also in Records' rows, and My settings note) and that step word (`textStyle.axisStep`).

**Spacing**: nine steps, `2 · 4 · 6 · 8 · 12 · 14 · 16 · 20 · 28`. 14 is deliberate; do not normalise it; do not add steps.

**Motion**: one easing, `cubic-bezier(0.22, 0.61, 0.36, 1)`. `motion.expand` 340ms (expand / collapse, crossfades, slides), `motion.press` 100ms (press feedback only), `motion.tabSwitch` 170ms (a footer tab's cross-dissolve). Never swap them. Timed motion runs on Reanimated (§1 Animation systems, 2026-12-02).

**Pressed**: with a surface, the fill darkens, instantly (`state.pressed.surface`, `.action`, a whole frameless row `.row`); without one, the element scales to 0.88 over `motion.press`, the touch area never shrinks. **Opacity never changes.** Under 44pt, or with no darker tier left, scale instead: the feedback must be perceptible.

**Haptics follow the gesture**: light impact = a discrete press; selection = sweeping a continuous set; warning = touching something that cannot act (only when the screen shows why). Star rating (2026-11-29): a selection tick per star, light / medium / heavy impact on reaching 3 / 4 / 5.

**Colour roles** (decide in this order): a value the user **entered → brown** (accent); a computed, historical or estimated value → **neutral**; a state **in force now → blue** (primary action, active tab, a switch that is on); a display of **which one was chosen → ink**. Outside the roles: rating stars (gold), the five taste axes' identity colours (never as text), destructive red (label and bin only), badges, errors, the caret. **Never pick a colour to make something stand out.**

**Tap affordance**: a pressable row or block shows **the chevron** (no frame of its own); text alone shows **an underline** (ink, never brown; destructive red); a part with a surface shows its frame or fill. An option is 44pt tall and always in a set. **An outline with no fill never means selected.** A label that can't be pressed looks like a Badge.

**Required marks keep a promise**: a mark means "this is always filled", never "type this first". A field that cannot be filled shows no mark. Only the rating (and Packaged's product) gate Save, and even they don't disable it: a press shows what's missing (5d).

**Saving a cup**: three Save paths, none drops input silently; "Discard and save" is the only way to drop the tasting note, and it says so. No drafts.

**Other rules in §1**: header collapse never fades or disables a control; values that can't be edited are displayed, not disabled; every sheet with a handle closes on a swipe down (on a confirm sheet a swipe is always Cancel); selection limits lock the rest with a count that explains it; one disabled look for every option, and a disabled option always shows why; focus is delegated to iOS; words: **bag** = one bag bought, **beans** = the coffee, **shelf** = gear + beans owned; state tokens are named for what the state means.

### §2 Colour tokens

Ink `#273D22` is the product's ink (text, 2px outlines, selected fills). Ground `#F4EDEA`, raised `#FFFCFA`. Text tiers: primary · secondary `#5C5049` · muted `#6B5D55` · placeholder `#9B8F87` (an empty field's invitation) · accent `#9E5202` / accentStrong · success · destructive `#B4153F` · onInverse. Borders: strong (ink) · container (= muted `#C8BCB4`) · soft · subtle · medium · accent. **One divider**: `divider.hairline` (`#E4D6CC`) at 1. Action blue `#067BC2`, pressed `#05639C`. Rating gold `#C9821A`. Axes: Acidity `#7C7D0F`, Bitterness `#9D3D36`, Body `#614A87`, Sweetness `#AE5A84`, Aftertaste `#03665F`. Texture: **paper grain** (PNG tile, 0–9% alpha) behind every page. Mechanism-bound: scrim, the error set, caret, required / optional markers. Pairs that look close are deliberate tiers (Gate A): never merge them.

### §3 Text styles

Composite styles only, no overrides (patching one property = define a new style). Serif: `display.lg` 40/41, `display.sm` 30/31, `numeral.lg` 64, `numeral.inline` 22, `text.note` 20 upright. Sans: `title` 16/700, `label` 15/700, `body` 14/500, `body.sm` 12/500, `meta` 12/600, `label.caps`, `title.caps` (a pushed page's title beside Back), `label.eyebrow` 10/700 caps, `button.caps`, `text.inlineAction`, `tabLabel`, tabular variants. **Truncation is a closed vocabulary** on `Text`: `name` 2 lines, `shelf` 1, `meta` 1, `note` 3, `none`; tail ellipsis, never shrink-to-fit. §3.2: the (family, weight) → face mapping (`fonts.js`); iOS renders serif styles on their natural line box, so space around serif text comes from the container; never use `alignItems: 'baseline'`.

### §4 Spacing and layout

Designers pick semantic tokens, not primitives: `inset.container` / `inset.control` (14 / 16), `inset.controlCompact` (8 / 8), `badge.inline` / `badge.standalone`, `gap.tight` 4 (one meaning unit), `gap.row` 8 (between items), `gap.section` 12 (between sections, and inside an enclosed surface), `gap.readout` 14 (axis readout rows, 41b), `gap.axis` 20 (axis rows only). `margin.container` has no default: choose at the point of use. Layout: `layout.gutter` 22 is the only horizontal screen padding; screen top 60 / bottom 34 against the safe area, whichever is larger. Optical negative margins are kept verbatim.

### §5 Size tokens

Fixed dimensions, never snapped to the spacing scale: tap target 44; buttons primary 56 / row 44 / compact 40; control row 52; field 46; checkbox 24; switch 52 × 30; the axis row's columns (title 88 · track · reading 56, a readout's step word 48); the readout's ruler (line 1.5, tick 1.5 × 7, pin 4 × 16 in a 20 row, 41b); sheet handle 56 × 5; bar 56. A dimension computed from others is written in §9 as its formula.

### §6 Icon tokens

Size and stroke are one composite (stroke thins as size grows): `icon.xs` 14/3.4 · `sm` 16/2.6 · `md` 18/2.2 (default) · `lg` 22/1.8 · `xl` 38/2.0. Fill icons are a separate system (rating stars; the tab bar's glyphs). Gear type icons are their own asset class (`GearIcon`, 64 masters, Round 31 addendum).

### §7 Shadows

Hard, scaling with the element: `shadow.control` 3 (inline controls), `shadow.floating` 4 (floating or auto-width: the bar, the +), `shadow.primary` 5 (full-width primary buttons), `state.error.shadow` 4 in accent. Built as an offset ink view (`HardShadow`).

### §8 Border and dashed semantics

**Dashed has two uses only**: a frame = empty / not started (an empty list, a sealed bag, an unfilled required slot); a line = two parts of one block (`divider.soft` inside a card). **Dashed never says "press this"**: an add entry is a button.

### §9 Patterns (components and screen regularities)

In the file, in order: screen shell · compact header · section rhythm · list row (no item dividers; line 1 = what was drunk, line 2 = where it came from) · card · notice · bottom sheet (wrapping / full, keyboard-following, swipe to close) · header eyebrow and stat · header collapse · Record sheet steps · tab pager · bottom bar (floating, two pieces, Round 23) · add button · add gear at the cap · badge · record row · a bag's facts (`DetailRow`) · choice sheet · **taste axis slider** (the one place it is specified) · **taste axis readout** · text input error · section heading · radio marker · star rating · buttons.

**PENDING: decided after 2026-11-17 and built, not yet written into `design-system.md` §9** (Uryu, 2026-12-03: held until the detailed design pass; the world view and method above come first). Until each is folded in, **the spec column is the source**, and its §9 entry is missing on purpose, not by oversight. Folding one in: write it as a §9 pattern, add a §12 line, and delete its row here.

| Pattern (PENDING) | Spec until then | Built in |
|---|---|---|
| Records redrawn (header, four group modes in one row, day gutter) | `handoff/handoff-records.md` | `RecordsScreen`, `RecordGroup` |
| Paper-grain ground | `handoff/handoff-ground.md` | `GrainTexture` |
| Welcome and first setup (gear first, the bag last) | `design-response-next.md` Round 30; "First setup's bag step" (40a–40c) | `WelcomeScreen`, `FirstSetup`, setup modes of `AddGearScreen` / `AddBagScreen` |
| Visual shelf: bag and gear tiles on a dot ground, full-colour photos, cutouts | Round 31 v2 (37a–37m) + gear addendum (37b, 37n–37p) | `BagTile` / `ShelfTile`, `GearTile`, `GearIcon`, `BeansList`, `GearList`, `ShelfBlock` |
| The bag page's top (the bag standing on the dots) and its photo button | Round 31 v2 (37f–37h, 37m) | `EditBagScreen`, `PhotoSheet`, `BagCamera` |
| Add a bag built on the bag page; the lift as its confirmation | "Add a bag, built on the bag page" (38a–38c) | `AddBagScreen`, `BagLift` |
| Label candidates over the keyboard | "Add a bag: label candidates" (39a–39d) | `LabelBar`, `useLabelCandidates`, `data/labelText.ts` |
| 3a Add gear: catalogue tabs, search, "On your shelf", the cap | `design-system.md` §9 Add gear at the cap; drift D-82 / D-83 | `AddGearScreen` |
| One underline sliding between tabs (2026-11-27) | Uryu; commit "Tabs: the open tab's underline slides" | `TabIndicator` (`ShelfTabs.js`) |
| Footer tab cross-dissolve, double tap to top (2026-11-28/29) | `motion.tabSwitch` (`tokens.ts`), `todo.md` T-20 / T-21 | `tabFade.js`, `AppShell`, `FooterNav` |
| A shelf tile presses its object, not its caption (2026-11-29) | Uryu | `ShelfTile` |
| Star rating: slide to pick, step haptics, dot burst from 3 up (2026-11-29/30) | Uryu; `component.starRating` | `StarRating`, `StarBurst` |
| Notifications, notices, tips, bag reminders | Rounds 26 / 27 / 28 | `NotificationsScreen`, `Notice`, `TipScreen`, `StaleSwitchRow` |
| Reanimated for timed motion (2026-12-02) | §1 Animation systems | `usePressScale`, `BottomSheet`, every timed animation |
| Gear picker with pictures; gear tile photo → art → ink block (2026-12-08, Turn 41) | `design-response-next.md` "The gear picker, with pictures" (42a–42c) | `GearPickList`, `GearTile` `GearPicture`, `gearArt.js`, `component.gearPick` |
| Method sheet with pictures: the Bag sheet's row, gear use under the name, Add gear in the box (2026-12-09, Turn 42) | `design-response-next.md` "Log a cup's Method sheet, with pictures" (43a–43b) | `PickerSheet` (`gearItem`, `methodSections`), `RadioList` `thumb`, `GearThumb`, `gearUseLine`, `gearArt.js` `gearThumbArtOf` |
| From my shelf: Method with pictures, the Bag row; one to four pieces overlapping (2026-12-10, Turn 43) | `design-response-next.md` "From my shelf: Method with pictures" (44a–44b; 44c not chosen) | `RecordCoffeeScreen` `MadeItFields`; 2c's What I logged the same rows, read only (`CupRecordScreen` `Logged`, `getCupPictures`; Uryu 2026-12-13); `GearStack`, `GearThumb` `fill` (each drawing cropped to its object: `gearArtBounds.json`, `npm run gen:gearbounds`; Uryu 2026-12-12), `FieldRow` `thumb`, `component.gearStack` |

### §10 Exceptions

Five one-off values, recorded so they are not silently folded (`exceptions.md`). **Do not reference them on a new screen.** Also `rotation.sticker` −3.

### §11 Open questions

Numbered OQ-1 … OQ-14; the live ones: OQ-4 (no "resting" freshness state in the mocks), OQ-5 (`state.archived` has no RN `filter`), OQ-8 (6a's shallow header), OQ-9 / OQ-10 (margins and 3 / 7px that belong to no role), OQ-12 / OQ-13, **OQ-14 (CJK: the (family, weight, lang) mapping, decided for V1.1, do not re-decide)**.

### §12 Changelog

One dated line per change to the file or a token value, with its reason. Complete to 2026-11-17, plus the motion entries of 2026-11-27 … 2026-12-03; everything else after 2026-11-17 is PENDING, in the table under §9.

---

## Part 3 · Every other file

### Product: what the app is and does (current, living)

| File | What it holds |
|---|---|
| `v1-status.md` | **V1 scope**: in / out / "not now" per screen, the store target (end of December 2026), the release-build stage. Its screen table was last checked 2026-11-01; for newer status read the commits |
| `data-model.md` | the database's *why*: tables, conventions, photos, WAL and backups, freshness, editing a cup. Shapes are in `src/data/schema.ts` |
| `taste-dna.md` | Taste DNA's rules: five unipolar axes, the registry, lock-in, what counts |
| `try-next-v1.md` | Try next on V1's data: four kinds, a card on Home, no tab |
| `import-v1.md` | restore from a backup: the zip, the scratch database, what is refused |
| `i18n-notes.md` | decided strings in en / ja / zh-Hans and translation constraints (localisation is 1.1) |
| `release-checklist.md` | what the App Store needs besides features |
| `rename-plan.md` | MoreCoffee → Extract Press (done 2026-11-08): what changed, what kept the old name |

### Tracking: what is open (living)

| File | What it holds | Status words |
|---|---|---|
| `gaps.md` | states and behaviours no mock designs; decisions not to build something, with their triggers | CLOSED / RESOLVED / accepted / open |
| `drift.md` | mock values that contradict a token (D-1 …); design-side fixes, recorded deviations | Active / Applied / withdrawn |
| `todo.md` | structural follow-ups that are neither drift nor gaps (T-1 …) | done / closed / open, some with a due date |
| `exceptions.md` | the five true one-off values (E-1 …) | — |
| `design-missing.md` | V1 screens and states with no mock, as asked of Design (numbered items) | drawn / built / not at this stage |

### The exchange with Design

| File | What it holds |
|---|---|
| `ways-of-working.md` | **how briefs are written and numbered**: files only, round numbers, what to check before sending |
| `design-brief-next.md` | items collected for the next brief (an item leaves in the commit that builds its answer) |
| `design-brief-*.md` | each brief as sent (Round 10 … 31, plus the early A / closing / dated briefs and the latest addenda). **History**: what was asked; the answer is in `design-response-next.md` |
| `design-response-next.md` | **Design's replies, newest first**, each with a "For Code" part. The current source for any decision newer than `design-system.md`'s changelog |
| `handoff/handoff-README.md` | which handoff file and design-file version is current, and which file wins where they overlap |
| `handoff/handoff-*.md` | Design's specs to build from (Round 14, 21, 22, 23, Records, ground). Read through the README's table |
| `handoff/2026-10-11/` | a dated handoff bundle (SE screenshots). Its `icons.md` is an October inventory, **out of date**: the current one is `visual-assets.md` |
| `visual-assets.md` · `visual/` | **the brief for icons and illustrations** (round 1, 2026-12-03): the style anchor (the app icon), the references, every asset's slot, delivery format, open decisions D1–D6. References in `visual/references/`, deliveries in `visual/delivery/` |
| `screens/ExtractPress-design.dc.html` | the design file with every board; `support.js` its runtime; `iap-review/` the App Store review screenshots |

### History (do not take values from these)

| File | What it was |
|---|---|
| `process/evidence.md`, `process/roles.md`, `process/step3-role-thresholds.md` | the token extraction (Steps 2–3, sealed 2026-09-20): raw values before merges, many discarded |
| `components.md` | the component catalog of 2026-10-07 (Step 4): inventory and early notes. Specs moved to `design-system.md` §9 and to code headers; still useful for why a component is shaped as it is |
