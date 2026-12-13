# Visual assets brief: icons and illustrations (round 1)

For the agent drawing Extract Press's icons and illustrations. Written 2026-12-03 (Code, from Uryu's brief of the same day). **Everything you need is in this file and the files it names**; if something is missing, ask, don't assume.

**What you deliver**: files only (§9). You do not edit the app's code; Code integrates the files and checks them in the app.

**How to work**: Phase 1 first (§10): a small test set in two or three directions, for Uryu to choose from. Only then the full set.

---

## 1. The app, for the artist

Extract Press is an iPhone app for people who brew and drink coffee seriously at home (and sometimes at cafés, or from a can). After a cup, you log it in about 15 seconds: a star rating, how strong five tastes were, a few flavour words, a line of your own. Your bags of beans and your gear (brewer, grinder, kettle, scale) stand on a shelf in the app. Over time the app works out your **Taste DNA**: what you actually like, from what you actually noticed.

It is quiet, personal, and yours: no account, no server, nothing sent anywhere. It is a notebook more than a social app.

Three ways a cup is made, each with its own category (§8, A1):
- **I made it**: brewed at home (pour-over, AeroPress, French press, espresso …).
- **Barista**: made for you at a café.
- **Packaged**: bought ready to drink (a can, a bottle, a carton).

## 2. The visual world: what every asset must respect

From the product's world view (`design/INDEX.md` Part 0) and its hard rules (`design/design-system.md` §1). These hold in **every** direction you propose.

1. **Restraint is the style.** The UI has one easing, three border widths, two typefaces, square corners, hard shadows. An asset adds character, never noise. Fewer colours and fewer details beat more.
2. **Colour carries meaning in the UI.** Blue = the action in force; ink = what you chose; brown = a value you entered; neutral = computed. So **UI icons take the colour of the text they sit beside** (Code tints them); they carry no colour of their own (D1, decided). Colour belongs to the illustrations.
3. **Square corners and hard shadows.** Containers are never rounded; shadows have no blur and fall down-right at x = y. If an illustration casts a shadow, it is a flat offset shape, never a soft one.
4. **Print is the metaphor already in the app.** The publisher is Small Press (smallpress.app); the app is Extract Press. Photos are shown as **prints in a white mat**; adding a bag's photo "runs down like a print coming off the press" (`design-response-next.md`, "Add a bag, built on the bag page"); the provisional Welcome art is "printed in two inks, a few points out of register". Printed matter (ink on paper, limited inks, halftone, slight misregister) is a natural home for the illustrations. Phase 1 tests it (D3, decided).
5. **The ground is warm paper.** Every page is `#F4EDEA` with a faint paper grain; cards and sheets are `#FFFCFA`. Assets sit on these (§8 says which).
6. **No text inside any asset.** The app will be localised (Japanese, Chinese); words are set by the app, never drawn.
7. **The drinker's perception, not the product's claim.** The app never shows what a coffee "should" taste like. Illustrations show the ritual and the objects (cups, brewers, beans, the shelf, the table), not tasting notes as pictures, scores or medals.

## 3. The style anchor: the app icon

`assets/icon.png` (1024 × 1024) is **the only finished visual in the app**. Everything else in the UI today is generic or provisional (§11). Read it closely:

| Property | In the icon |
|---|---|
| Subject | a takeaway cup, front view with slight taper (a hint of perspective, no 3D) |
| Outline | one heavy, even outline around every shape, about 3.5 % of the canvas (36 px at 1024), in a warm near-black **`#250D0D`**; the outline's outer corners are softly rounded |
| Fills | flat, no gradients; each surface in **two or three tonal facets** (light / mid / shade bands, hard-edged, as cut paper) |
| Palette | ground brown **`#9E5202`** (= the app's `text.accent`); whites **`#FFFFFF` `#EAEAEA` `#E0D8D0`**; blues **`#1D95DD` `#067BC2` `#04639D`** (the mid is the app's action blue) |
| Detail | very little: lid, sleeve, body. Reads at 60 px |
| Mood | bold, friendly, graphic; a sticker or a screen-print, not a painting |

New assets should feel like **the same hand** made them: the same outline character (heavy, even, warm near-black), flat faceted fills, minimal detail. The icon's brown and blue are the brand's two colours.

## 4. External references: what to take, what to leave

In `design/visual/references/`. **Reference only: never copy a composition, a character or a lettering.**

| File | Take | Leave |
|---|---|---|
| `ref-1-rooster-poster.png` (vintage coffee poster) | heavy black outline; halftone dot shading; a limited warm palette (orange, mustard, cream) with one cool accent; coffee cherries and leaves as ornament; the object (a moka pot) as hero | lettering, brick pattern, the poster's density |
| `ref-2-flat-collage.png` (mid-century flat collage) | white objects drawn in black line, set on blocks of flat colour; stipple texture used sparingly; bold, simple shapes | its saturated pink / teal palette (too loud beside the UI) |
| `ref-3-v60-poster.png` (Hario V60 poster) | objects tumbling with energy; **hard, flat black shadows** (matches the app's hard shadows); small sparkle accents | acid neon colours, gradients, lettering |
| `ref-4-barista-tools.png` (15 barista tools, line art) | **one ink on cream**; liquid as a solid ink fill; a white offset outline around each object (sticker cut); the whole family of brewing tools drawn consistently | its ultramarine as-is (the app's blue is `#067BC2` family) |

**The common thread**: coffee-making objects as the heroes; a confident dark line; flat fills; a small palette; print textures (halftone, stipple) instead of gradients; a little hand-made imperfection.

## 5. Two classes of asset, two sets of rules

| | UI icons (§8 A) | Illustrations (§8 B) |
|---|---|---|
| Job | label a thing beside text, at 12–22 pt | set a mood on a screen |
| Colour | **one colour**, tinted by the app (D1) | full colour, from the palette (§6) |
| Detail | silhouette + at most 1–2 inner lines; must read at **12 pt** on a phone | free within restraint (§2.1) |
| Line | the icon's character, scaled down: even weight, rounded ends and joins (D2) | the app icon's outline character |
| Texture | none | halftone / stipple / grain allowed (D3) |
| Shadow | none | flat offset only |
| Format | SVG (§9) | SVG, or PNG @2x / @3x when textured (§9) |

## 6. Palette for illustrations

- **Core** (from the app icon and the app's tokens): brown `#9E5202`, deep brown `#8A4602`; outline `#250D0D`; paper `#F4EDEA`, raised paper `#FFFCFA`, whites `#FFFFFF` `#EAEAEA` `#E0D8D0`; blues `#1D95DD` `#067BC2` `#04639D`; the app's ink green `#273D22`.
- **Extensions**: you may propose up to **two** more colours (e.g. a leaf green, a mustard) in Phase 1, shown as swatches; Uryu approves them (D4).
- **Never**: the five taste-axis colours (`#7C7D0F` `#9D3D36` `#614A87` `#AE5A84` `#03665F`; they mean "this axis" and nothing else); the destructive red `#B4153F`; the rating gold `#C9821A` (it means "stars"); neon or fluorescent colours; smooth gradients.
- In an illustration the blues are a material colour (a sleeve, a can), never a shape that looks like a button or a badge.

## 7. Sizes and the screen

- Phones from 375 to 440 pt wide; Uryu's is 430 pt (iPhone 15 Pro Max), 3× pixels.
- The page's side margin is 22 pt; content width is screen − 44 pt (331–396 pt).
- A floating bar (56 pt tall) sits about 8 pt above the screen's bottom edge, over the content.
- Light mode only.

## 8. The assets (round 1)

**A · UI icons.** One colour each. Draw on a 24 × 24 grid; the app shows them at the sizes below (pt). Where a size is 14 or under, check the drawing at 1× and 3×.

| ID | Asset | Where it appears (board / file) | Size (pt) | Sits beside / on | Stand-in today |
|---|---|---|---|---|---|
| A1 | **Categories ×3**: I made it · Barista · Packaged | (a) before the label in Log a cup's category selector (5a, `RecordCoffeeScreen`): a 44 pt chip, label 12 pt caps bold; (b) the placeholder thumbnail of a cup with no photo in Records (34c, `ModeThumb`): a 48 pt tinted square; (c) the same as a 20 pt corner mark on a photo thumbnail | (a) 14 · (b) 22 · (c) 12 | (a) ink on cream, or cream on ink when selected; (b) on the category's tint: I made it `#E2EADC` / ink `#2F4A28`, Barista `#E6EFF5` / `#0A5E92`, Packaged `#EDE4DF` / `#5C5049` | `dripperCone`, `cupSaucer`, `canTall` (generic). **Delivered 2026-12-13** as PNG (`phase-2/category-icons-png/`: `-records` 22, `-tab` 14 tinted, `-corner` 12), in the app for review (`constants/modeIcons.js`; `ModeThumb`; 5a's chips, `SegmentedControl` `icon` / `tight`) |
| A2 | **Home stats ×3**: This month · Bags · Cafés | before each label in Home's top panel (1b, `HomeStats`) | 16 | label 10 pt caps, muted `#6B5D55`, on `#FFFCFA` | `calendar`, `beanBag`, `store` |
| A3 | **Shelf tabs ×2**: My beans · My gear | before the tab labels on Home's shelf and on Beans & gear (`ShelfTabs`) | 14 | label 12 pt caps; ink when open, muted when not; on paper | none |
| A4 | **My words**: a **quill** (replaces today's pencil) | before "My words" on a cup's page (2c) and the tasting note (5b); before the words in a Records row (34g) | 12–14 | 10 pt caps muted; in a Records row, brown `#8A4602` before serif text | `pen` |
| A5 | **Roast level** | before the "Roast level" label on the bag page (19a, `BagFacts`) | 16 | label 14 pt semibold, `#5C5049`, on paper | none |
| A6 | **Process** (how the beans were processed: washed, natural, honey …) | before the "Process" label on the bag page | 16 | as A5 | none |
| A7 | **Finish bag** | before the label of the "Finish bag" button (bag page): a 56 pt button, ink frame, hard shadow, label 16 pt caps | 18 | ink on `#FFFCFA` | none |

**B · Illustrations.**

| ID | Asset | Slot | Background it sits on | Notes |
|---|---|---|---|---|
| B1 | **Welcome**: the first screen's main visual (36a, `WelcomePlate`) | a plate the content width (331–396 pt) × **196 pt**, inside a 2 pt ink frame; the art fills it, cropped to fit (cover) | the plate's own ground (today brown `#9E5202`; yours to propose) | the first thing a new user sees, beside the line "You log a cup. Extract Press works out what you like." Keep everything that matters inside the central **331 × 196** so the narrowest phone keeps it |
| B2 | **Tips**: the main visual of "Buy me a coffee" (28e, `TipScreen`) | today a 96 pt square tile; **its new size is D5**. Draw a square master that reads at 96 pt and holds up at 200 pt | `#F4EDEA` paper; tile frame quiet | a thank-you, warm, a cup offered; not a coin, not money |
| B3 | **Records, empty**: before the first cup is logged (34b, `RecordsScreen`) | above "Nothing in the archive yet", content width × about 160 pt (**D5**) | paper `#F4EDEA` (transparent background) | an invitation, not a sad empty state: the table set for the first cup |
| B4 | **Page foot**: at the very end of Home and Records, full width, anchored to the bottom | screen width (375–440 pt) × about 140 pt (**D5**); deliver **440 pt wide**, keep the subject inside the central **375 pt**, sides may crop | paper (transparent top edge, so it rises out of the ground) | the "you reached the end" moment: a counter, a shelf edge, a horizon of cups. The floating bar covers the **lowest ~90 pt**: keep only ground (a tabletop, a floor) there, nothing that needs to be seen |
| B5 | **Gear** (one drawing per shape of gear, two forms: §8 B5 below) | (a) **large**: My gear's grid tile (37n, `GearTile`), Home's gear shelf (37b) and, scaled down, the gear picker's thumbnail (42a / 42b, `GearPickList`); (b) **small**: the gear page's placeholder (19c / 3e, `EditGearScreen`) | (a) the shelf's dot ground on paper (transparent background); (b) a filled square | replaces the ink block with Design's stand-in type icons (37p) and the generic cup placeholder. A gear photo, when there is one, still wins |
| B6 | **A bag with no photo** (one stand-in drawing, §8 B6 below; added 2026-12-13, Uryu) | wherever a bag shows its picture: the shelf tiles, the bag page's visual, and the 46 pt thumbnail in rows | the shelf's dot ground on paper; the rows' raised surface (transparent background) | replaces the cup glyph on a grey square in rows (10a) and the letter block on the shelf and the bag page (37a state c). A bag's photo, cut out or not, still wins. **Delivered 2026-12-13** (`phase-2/bag-no-photo/`: large, small), in the app for review (`constants/bagArt.js`; `BagTile` `Drawn`, `BagThumb`) |

**B5 · Gear, in detail** (added 2026-12-05, Uryu; `todo.md` T-23)

*Subjects.* The app's gear catalogue (`src/constants/gear.json`) has four kinds, five models each. **By shape first, by model later** (Uryu, 2026-12-09):
- **This round: one drawing per shape**, the nine below, with no logos and no model names. Each catalogue entry names its shape in `gear.json` (`"shape"`), and Code shows that shape's drawing for it. Draw the four required ones first, then the five "if time" ones; a model whose shape isn't drawn yet keeps the app's ink block with its type icon (it is never shown as another shape: a Chemex isn't drawn as a cone).
- **Later, if there is time: one drawing per model**, all twenty, named by the entry's `"art"` key in `gear.json` (`b5-hario-v60-02-large` …), same sizes, rules and style. A model's own drawing then replaces its shape's for that model only. Not in this round.
- Gear the user typed in (not from the catalogue) shows **its kind's drawing everywhere**: `brewer-cone`, `grinder-hand`, `kettle-gooseneck`, `scale` are the kinds' defaults, on the shelf, in the gear picker, in Log a cup's Method sheet, and (small) on its page. (Uryu, 2026-12-10, on device: the ink block and type icon of Design Turn 41, 42c, read as the old picture beside the drawn ones. Before, only the Method sheet did this, 43b.) A photo still wins.

| Drawing | Required | Covers (catalogue) |
|---|---|---|
| `brewer-cone` | **yes** | Hario V60 02, Origami Dripper S (cone drippers) |
| `grinder-hand` | **yes** | Comandante C40, 1Zpresso JX-Pro, Timemore C3, Hario Mini Mill Slim |
| `kettle-gooseneck` | **yes** | Fellow Stagg EKG, Hario V60 Buono, Brewista Artisan, Takahiro Shizuku |
| `scale` | **yes** | all five scales |
| `brewer-flat` | if time | Kalita Wave 185 (flat-bottom dripper) |
| `brewer-chemex` | if time | Chemex 6-cup |
| `brewer-aeropress` | if time | AeroPress |
| `grinder-electric` | if time | Kalita Nice Cut G |
| `kettle-narrow` | if time | Balmuda The Pot |

*(a) Large: the object on the shelf.* **A free-standing object on a transparent background**, centred in the tile's picture box, no frame and no tile behind it. The tile's caption (name, kind, status) is set by the app under it.
- **Canvas: 4 : 5** (w : h), **160 × 200 pt** (Uryu, 2026-12-10, D9; this replaces the bag's 5 : 7 footprint). My gear's grid is its own layout now, not the beans': **three columns of 4 : 5 tiles**, so the canvas is the tile's picture box, about **100 × 125 pt** at 375, **118 × 148** at 430, **121 × 152** at 440. Elsewhere the whole canvas is fit into the box and centred: Home's shelf (a 144 × 192 box: **144 × 180**), the gear picker (60 × 80: **60 × 75**), Log a cup's Method sheet (a 46 square: **37 × 46**). Drawn for the largest (Home); it must still read at the smallest. Why: the 5 : 7 footprint was made for tall bags; most gear is about as wide as it is tall, or wider, so in it a gooseneck kettle came out small and the top of every tile stood empty. These are simple, icon-like drawings: they don't need a bag's room.
- **Size: relative, not fit to the box** (Uryu, 2026-12-09, D8; this replaces "fills the footprint's height or width, whichever it meets first"). Filling the box made every object the same size whatever it is: a flat scale and a short dripper came out as large as a grinder, and wide ones (a gooseneck kettle) looked smallest. Now all nine share one scale: a bigger object is drawn bigger, but the gap is narrowed (drawn size ∝ the square root of the real size), so the smallest drippers still read in the picker's 60 × 75. Draw each **at the size below on the 160 × 200 pt canvas**, **centred** both ways (D9: standing every object on the foot left the short ones low in the tile, a tall empty space over them). The widest (the gooseneck) takes 90 % of the width; keep 10 pt clear at the top and the foot; the rest stays clear. A flat, hard ground shadow is allowed (§2.3); nothing soft.

  | Drawing | On the 160 × 200 canvas, w × h pt (outline not included: add it round these) | Real size it stands for (approx., a catalogue model) |
  |---|---|---|
  | `grinder-electric` | 81 × 164 | 35 cm tall (Kalita Nice Cut G) |
  | `brewer-aeropress` | 66 × 137 | 24 cm tall |
  | `kettle-gooseneck` | 135 × 89 | 18 cm tall, about 27 wide (Fellow Stagg EKG) |
  | `brewer-chemex` | 76 × 127 | 23 cm tall |
  | `grinder-hand` | 73 × 113 | 19 cm tall with the crank (Comandante C40) |
  | `scale` | 106 × 71 | 17 cm across (Acaia Pearl), seen from above at an angle |
  | `kettle-narrow` | 93 × 101 | 18 cm tall (Balmuda The Pot) |
  | `brewer-cone` | 71 × 75 | 10 cm tall with its base (Hario V60 02) |
  | `brewer-flat` | 82 × 64 | 8.5 cm tall (Kalita Wave 185) |

  These are the concept drawings' own proportions; a redrawn object may differ, so keep its **height** (its width for the scale) and let the other side follow. **Draw each at its size, don't draw them all large and shrink the small ones**: the line, the outline and the detail must be the same weight on every drawing at this canvas, or a small dripper ends up with thinner lines than a grinder.
- **Background under it**: a grid of small dots on paper `#F4EDEA` (the shelf's ground). Keep the object's own edge clear against it (the app icon's outline does this).
- **Files**: SVG, or PNG @2x / @3x at **160 × 200 pt** (320 × 400 / 480 × 600 px), transparent. Name `b5-<drawing>-large`.
- **The same file, small, in the gear picker** (added 2026-12-09; Design Turn 41, 42a / 42b / 42c). When the user adds gear (Add gear, and the first setup's gear step), each catalogue row leads with a **60 × 80 pt thumbnail**: the shelf tile scaled down, so the brewer ticked is the one that then stands on the shelf. The large drawing goes in it unchanged, the canvas fit whole and centred, so at this size it is **60 × 75 pt** and the cone dripper about 27 × 28. Under it, the same dots at **half pitch** (11 pt apart, the first at 5.5; `#DCCEC5` on paper `#F4EDEA`), no frame. A name and a one-line description stand beside it; the user picks by the picture as much as by the name. So the drawing must **read at 60 × 75**: the silhouette alone must tell a cone from a flat-bottom dripper, a Chemex from an AeroPress, a hand grinder from an electric one, a gooseneck kettle from a narrow-spout one. Inner lines may fill in at this size; the outline and the edge against the dots may not. No separate file: it is the large one scaled. Show it at this size on the contact sheet too.
- **And in Log a cup's Method sheet** (added 2026-12-09; Design Turn 42, 43a / 43b): each row of gear has a **46 pt square** thumbnail, and the large drawing goes in it whole (the canvas fit whole, 37 × 46), on the sheet's raised surface `#FFFCFA`, with no dots and no frame. The same file again, so it must read at that size as well.

*(b) Small: the placeholder icon.* When a piece of gear has no photo, its page shows a square thumbnail at the top. The drawing goes there.
- **Size**: **62 pt square** inside a 2 pt ink frame (today's `PhotoPlaceholder`, 66 with the frame); it must also hold at **46 pt** (the size of a thumbnail in lists). The gear picker uses the large form, not this one (above).
- **Form**: the same object as (a), **simplified** for the size (fewer inner lines; the silhouette carries it), centred, filling about 70 % of the square, on a filled square. The square's colour is yours to propose from §6 (today's placeholder grey is `#D9C7BB`).
- **Files**: SVG preferred (square `viewBox`, the fill included), or PNG @2x / @3x at 62 pt (124 / 186 px). Name `b5-<drawing>-small`.

**B6 · A bag with no photo, in detail** (added 2026-12-13, Uryu)

*What it is.* A bag the user added without a photo. Today rows show a cup glyph on a grey square (`PhotoPlaceholder`, 10a: the wrong object, a cup) and the shelf and the bag page show the letter block (the footprint in ink, the name's first letter, the roaster as an eyebrow; 37a state c). One drawing of **a generic coffee bag** replaces both. Its name is always set by the app beside or under it (the tile's caption, the page's title, the row's text), so the drawing carries no text, no logo, no letter. The bag's kind isn't recorded (pouch, box, tin), so there is one drawing for every bag. **Style: Uryu's, given with the brief.**

*How the app places it.* As a bag photo that was cut out cleanly: **a free-standing object on a transparent background**, fit whole into the bag's **5 : 7 footprint**, centred across, standing on its baseline; no frame, no tile behind it. So it must sit well next to real cut-out bag photos and next to B5's gear drawings.

*Canvas.* **5 : 7, 160 × 224 pt** (@2x 320 × 448, @3x 480 × 672 px), transparent. The bag **fills the canvas height** (top to bottom, its white outline included) and is centred across, its width the bag's own (not wider than the canvas). Draw it for the largest place and check it at the smallest.

| Where | File / component | The drawing's size on screen (pt) | On |
|---|---|---|---|
| The bag page's top (19a / 37f) and first setup's bag step (40a) | `BagVisual` | **152 × 213** (the largest) | the dot ground on paper |
| Beans & gear → My beans, two columns (37c) | `BeansList`, `BagTile` | **113 × 159** at 375 · **133 × 187** at 430 · **137 × 192** at 440 | the dot ground on paper |
| Home's My beans shelf (37a; tiles 144 × 160 since 2026-12-13) | `ShelfBlock`, `BagTile` | **87 × 122** | the dot ground on paper |
| A row's 46 pt thumbnail: Log a cup's From my shelf Bag row and Bag sheet, Edit cup, a cup's What I logged (2c), Finished bags, Search's beans | `BagThumb`, `FieldRow`, `RadioList` | **33 × 46** (the canvas fit in the 46 square; the smallest) | the raised surface `#FFFCFA` |

Grounds: paper `#F4EDEA` with dots `#DCCEC5` (1 pt, 22 pt apart) on the shelf and the page; `#FFFCFA` in rows, no dots.

*Must read at 33 × 46*, beside the Method row's gear drawings (each about 33 × 46 there too) and beside real bags' cutouts. If one drawing can't hold both 213 and 46 tall, deliver a simplified small one as well (same canvas, fewer inner lines).

*Files.* `b6-bag-large@2x.png` / `@3x.png` (and `b6-bag-small@2x.png` / `@3x.png` if needed), or SVG; to `design/visual/delivery/phase-2/bag-no-photo/`, with a contact sheet showing it at the four sizes above on their grounds, next to a cut-out bag photo, and a `notes.md`.

**Not in this round**, but the style must extend to them: the bag tiles and the rest of the shelf (37a–37p, provisional today), the tab bar icons, the rest of the glyph set.

## 9. Files and delivery

**Where**: put every file in `design/visual/delivery/phase-<n>/`. Code moves accepted files into `assets/` and wires them in.

**Names**: kebab-case, by ID and subject: `a1-mode-made-it.svg`, `a1-mode-barista.svg`, `a1-mode-packaged.svg`, `a4-quill.svg`, `b1-welcome@3x.png` …

**UI icons (A)**
- SVG, `viewBox="0 0 24 24"`, paths only: no text, no masks, no filters, no embedded images, no transforms left unapplied.
- One colour: `stroke="currentColor"` and / or `fill="currentColor"`; no other colour in the file.
- If one drawing can't serve 12 and 22 pt, deliver a small optical variant: `-sm` (for 12–14 pt).
- Under 3 KB each.

**Illustrations (B)**
- Flat art without texture: SVG (paths, no text, no filters), under 150 KB.
- With halftone, stipple or grain: PNG at **@2x and @3x** of the slot (e.g. B1: 792 × 392 and 1188 × 588 for a 396 × 196 pt plate), sRGB, transparent where §8 says so, under 400 KB at @3x.
- Also the source file (`.ai`, `.fig`, `.af` or layered `.psd`) in `design/visual/delivery/source/`.

**With each phase**: a contact sheet (PNG) showing every asset **at its real size on its real background** (§8), at 1× and 3×, and a `notes.md` with the palette used and anything left open.

## 10. Process

1. **Phase 1, directions.** Two or three directions, each applied to the same test set: **A1 (all three), A4 (quill), B1 (Welcome), and B5's `brewer-cone` in both forms**. One contact sheet per direction, with its palette as swatches. Uryu chooses, or mixes. D2, D4 and D6 are decided (§12); D3's textures are what the directions may differ on.
2. **Phase 2, the set.** Every asset in §8 in the chosen direction. Code puts them in the app; Uryu reviews **on his phone** (sizes and colours on a real screen decide, not the canvas).
3. **Phase 3, fixes.** From the device review. Then the style is written into `design/design-system.md` (§6 icons, and a new illustration section) so every later asset follows it.

## 11. Not references

These exist in the repository but are **generic, provisional or retired**. Don't take style from them:
- `src/components/base/Glyph.js`: today's small icons, copied from early mocks.
- `src/components/icons/` and `assets/icons/tabbar/`: generic tab bar and profile icons.
- `src/components/GearIcon.js`: Design's stand-ins for the gear type icons.
- `src/components/WelcomePlate.js`: the provisional rings.
- `src/assets/icons/`: early icons, almost all unused.
- `design/handoff/2026-10-11/icons.md`: an inventory from October, out of date.

## 12. Decisions (Uryu, 2026-12-05: all as recommended)

| ID | Question | Decided |
|---|---|---|
| D1 | UI icons: one colour, tinted by the app? | **Yes.** They sit beside small labels whose colour already means something; colour lives in the illustrations |
| D2 | Ends and joins: rounded (the app icon's outline) or square (the UI's square corners)? | **Rounded**, as the icon. The square rule is for containers; icons follow the brand mark |
| D3 | Print textures (halftone, stipple, misregister) in illustrations? | **Tested in Phase 1**; it fits the print metaphor already in the app |
| D4 | Up to two colours beyond the icon's palette? | **Allowed**, approved per colour from Phase 1's swatches |
| D5 | Slot sizes for B2, B3, B4 (today's numbers are starting points) | **Set after Phase 1**, with the art in hand |
| D6 | The outline colour: the icon's `#250D0D` or the UI's ink `#273D22`? | **`#250D0D` in illustrations** (the brand's hand); UI icons take the UI's colours anyway (D1) |
| D7 | B5: one drawing per shape or per catalogue model? (2026-12-09) | **By shape first** (the nine in §8 B5, the four required first), **by model later if there is time** (all twenty, each replacing its shape's drawing for that model). **Delivered 2026-12-10**: all twenty models (`phase-2/gear-models/`), in the app; the nine shapes stay for gear written in by hand (its kind's) and as a fallback. The four kinds' defaults (`phase-2/gear-custom-defaults/`) are drawn in a lighter ink, **`#386D9B`** against the models' **`#0A4884`**, so written-in gear reads as a stand-in. The picker's 60 × 80 thumbnail (42a–42c) uses the large drawing scaled to 43 × 60, so it must read there |
| D8 | B5's size on the canvas: fit to the box, true scale, or relative? (2026-12-09) | **Relative**: one scale for all nine, real size compressed by its square root (true scale left the drippers unreadable at 43 × 60; fitting each to the box made a scale as large as a grinder). Each drawing's size on the canvas is in §8 B5 (a) |
| D9 | B5's canvas: the bag's 5 : 7 footprint, standing on its foot? (2026-12-10) | **No: a 4 : 5 canvas (160 × 200), each object centred in it; My gear's grid three columns of 4 : 5 tiles** (the beans keep two of 3 : 4). On the footprint most gear (as wide as tall, or wider) was small and low, with the top of the tile empty, and the drawings are too simple to need a bag's room. Of 3 : 4, 4 : 5, 5 : 6, 1 : 1 and 6 : 5, 4 : 5 and 5 : 6 leave the least empty canvas round the nine at their relative sizes (1 : 1 and wider are worse: the tall grinder and AeroPress set the scale); 4 : 5 is the plainer number. Objects in a row no longer share a baseline |
