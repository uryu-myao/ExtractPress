# Extract Press — architecture

How the app is built, for an agent or a person about to change it. Written 2026-12-03 from the code; where this file and a source file's header comment disagree, **the header comment wins** (it is edited with the code) and this file is fixed.

Entry for agents: `CLAUDE.md`. Design and product documents: `design/INDEX.md`.

---

## 1. What it is

A local-first iOS app for logging the coffee you drink and learning your own taste from it. No account, no backend, no network except MapKit (cafés), StoreKit (tips) and the share sheet. Everything lives in one SQLite database on the phone.

- **Names**: users see **Extract Press**; the internal name is **MoreCoffee** (`expo.slug`, `package.json` `name`, code identifiers, older docs). Bundle ID `app.smallpress.extract`. Repository `uryu-myao/ExtractPress`. `design/rename-plan.md`.
- **Platform**: iOS only (deployment target 17.0). Android and web are not shipped; web runs as a dev harness only.
- **Scope**: V1, a store release by the end of December 2026. What is in and out: `design/v1-status.md`.

## 2. Stack

| Layer | What |
|---|---|
| Runtime | Expo SDK 58, React Native 0.88 (New Architecture / Fabric only), Hermes, React 19 |
| Language | JavaScript for UI (`.js`), TypeScript for the data layer, tokens and scripts (`.ts`) |
| Animation | `react-native-reanimated` 4 + `react-native-worklets` (timed and gesture-driven motion), RN `Animated` only where a value follows a scroll position (§7) |
| Gestures | `react-native-gesture-handler` 3 |
| Storage | `expo-sqlite` (one database), `expo-file-system` (photos, backups) |
| Native | `expo-camera` / `expo-image-picker` (bag photos), `expo-location` (nearby cafés, never stored), `expo-notifications` (local only), `expo-iap` (StoreKit 2 tips), `expo-haptics`, `expo-sharing`, `expo-document-picker` |
| Local modules | `modules/photo-style` (Swift: full-colour original, Vision subject cutout, Vision text lines), `modules/place-search` (Swift: MapKit café search) |
| Fonts | Archivo 500 / 600 / 700, Instrument Serif 400 (`@expo-google-fonts/*`) |
| Native project | `ios/` is generated (Continuous Native Generation) and gitignored. After adding a native dependency or config plugin: `CI=1 npx expo prebuild --platform ios --no-install && (cd ios && pod install)` |

## 3. Repository layout

```
App.js                 fonts, gesture root, safe area, DatabaseProvider → AppShell (or the dev harness)
src/
  AppShell.js          the tab shell: pager, footer, Record sheet, every app-level sheet and host
  navigation.js        cross-screen requests (a tiny event bus; §4)
  screens/             one file per screen; index.js maps tab keys → tab screens
  components/          app components (sheets, tiles, shelf, overlay, ShellStack …)
  components/base/     design-system primitives (Button, Text, BottomSheet, AxisSlider …)
  components/icons/    tab bar and profile glyph sets
  constants/           pure rules and bundled data (axes, gear catalogue, origins, flavours, search …)
  data/                SQLite schema, migrations, repository, Taste DNA, backup, export, photos …
  data/dev/seed.ts     development seed, never bundled
  theme/               tokens.ts (all visual values), fonts.js (face mapping), axisColor.js
  dev/                 base-component harness (EXPO_PUBLIC_DEV_HARNESS=1), TokenSheet
modules/               local Expo modules (Swift)
scripts/               check-*.ts (run on every commit), gen-licences.ts, fixtures
site/public/           smallpress.app: privacy and support pages (Cloudflare, wrangler.toml)
assets/                icons, splash, textures (paper grain), gear icons, welcome plate
design/                product and design documents (design/INDEX.md)
.githooks/pre-commit   runs every check:* (installed by npm install via "prepare")
```

Retired files kept on disk, unreferenced and out of the bundle: `screens/HomeScreen.js`, `CoffeeListScreen.js`, `SearchScreen.js`, `ProfileScreen.js`, `NoticeListScreen.js`, `NoticeDetailScreen.js`, `AddCoffeeScreen.js`, `PlaceholderScreen.js`, `constants/photoStyle.js` (`todo.md` T-22). Do not extend them; do not take them as examples.

## 4. Runtime structure and navigation

No router library. `AppShell` owns everything that sits over the tabs; screens ask for things through `src/navigation.js`.

**Layers, bottom to top** (all in `AppShell`):
1. **Ground**: `GrainTexture` (paper grain over `surface.ground`), drawn once behind the pager.
2. **Tab pager**: a horizontal `ScrollView`, scrolling disabled, holding the three tab screens side by side so each stays mounted (scroll position, collapse state). Tabs: **Home** (`HomeTabScreen`), **Records** (`RecordsScreen`), **Profile** (`ProfileTabScreen`); registered in `screens/index.js`. A footer tap cross-dissolves the pages (`components/tabFade.js`, `motion.tabSwitch` 170ms); a double tap within 300ms scrolls that page to the top. The pager's remaining role: `todo.md` T-20.
3. **FooterNav**: the floating bar (three tabs + the blue +). It does not hide on scroll.
4. **ShellStack** (`components/ShellStack.js`): screens pushed over the tabs **and** the bar, sliding in from the right, swiped back from the left edge: `shelf` (Beans & gear), `editBag` (the bag page), `finished`, `addBag`, `addGear`, `editGear` (the gear page), `cup`, `editCup`, `search`, `dna` (8f), `dnaBuilt` (8g), `licences`, `tips`, `notifications` (7a), `notification` (7b). Each entry is wrapped in `PushedScreen` (the slide, the edge swipe, the leave guard). A cup's page (2c) is the `cup` entry, opened from Records' rows through `requestOpenCup`.
5. **Record sheet** (`AddCoffeeOverlay`): full-screen, slides up. Step 1 Log a cup (`RecordCoffeeScreen`, 5a), step 2 pushed in from the right: Tasting note (5b), or Add a bag / Add gear (`AddBagScreen` / `AddGearScreen`, whatever is added goes on this cup); then Saved (5c) over both. The cup being recorded lives in `RecordDraft` (context) and is discarded on close: no drafts in V1.
6. **App-level sheets and notices** (hosts in `AppShell`): Sort (2b), Taste DNA info (15b), Reset Taste DNA, Restore, the one-line Notice (13b).
7. **FirstSetup** over everything while `settings.setup_done` is 0: Welcome (8a), then gear (3a in setup mode), then the bag (3c in setup mode).

**`navigation.js`** (read its header for the full list): `requestPush(entry)` → ShellStack; `requestShell({ tab } | { record })` → AppShell; `requestOpenCup(id)`, `requestSortSheet`, `requestNotice`, `requestDnaInfo`, `requestRestore`, `requestResetDna`, `requestCloseStack`, `requestTabReset / Top / Leave`. Each `requestX` has an `onXRequest(listener)` returning its unsubscribe.

**A sheet over a screen that swipes back** holds the swipe while open (`components/swipeBackHold.js`).

## 5. Screens (code ↔ board IDs)

Board IDs (1b, 5a, 37f …) are the design file's (`design/screens/ExtractPress-design.dc.html`); every screen's header comment names its boards.

| Area | Screen file | Boards |
|---|---|---|
| Home | `HomeTabScreen` (+ `HomeStats`, `TasteDnaCard`, `TryNextCard`, `ShelfBlock`, `BellButton`) | 1b, 4a / 4b, 23b, 25c, 37a / 37b |
| Records | `RecordsScreen` (+ `RecordGroup`, `RecordsSearch`, `SortSheet`) · `CupRecordScreen` (2c) · `EditCupScreen` (11a) | 2a, 2b, 34a–34g, 18a–18f, 2c, 11a–11c |
| Record a cup | `AddCoffeeOverlay` → `RecordCoffeeScreen` · `TastingNoteScreen` · `SavedScreen` (the first cup ever: `FirstCupSaved`, `SavedCupArt`; every other cup: `DailySaved`; shared: `SavedParts`, `FirstReading`) | 5a, 5b, 5c, 5d, 5e, saved-ab, saved-daily |
| Shelf | `GearBeansScreen` (+ `BeansList`, `GearList`, tiles) · `EditBagScreen` (bag page) · `EditGearScreen` (gear page) · `FinishedBagsScreen` | 17c / 17d, 37c, 37n, 19a / 19c, 37f–37m, 3f |
| Adding | `AddBagScreen` (+ `BagLift`, `BagCamera`, `LabelBar`, `BagForm`) · `AddGearScreen` | 38a–38c, 39a–39d, 40a–40c, 3a |
| Taste DNA | `TasteDnaScreen` (8f) · `DnaBuiltScreen` (8g) · `DnaInfoSheet` (15b) | 8f, 21a–21e, 15b |
| Profile | `ProfileTabScreen` · `TipScreen` · `LicencesScreen` · `NotificationsScreen` / `NotificationScreen` | 6a–6c, 28a–28g, 7a / 7b |
| First run | `WelcomeScreen` (8a) inside `FirstSetup`; the steps `AddGearScreen` / `AddBagScreen` with `setup`, on `SetupFrame` | phase-2 first-run-shelf (2026-12-18; replaces 36a–36e, 40a–40c) |

## 6. Data layer (`src/data/`)

**Principle**: on-device SQLite, local-first; the document of record is `design/data-model.md` (the *why*), the code of record is `schema.ts` (the *shape*).

| File | Role |
|---|---|
| `schema.ts` | every column declared once; row types derived from it |
| `migrations.ts` | versioned, immutable migrations (never edit or reorder one; add a new one) |
| `migrate.ts` · `DatabaseProvider.js` | open the database, run pending migrations, provide it (`useDatabase()`) |
| `repository.ts` | every read and write the screens use; change events (`onCupsChanged`, `onShelfChanged` …) |
| `tasteDna.ts` | Taste DNA arithmetic, pure (rules: `design/taste-dna.md`) |
| `cupAxes.ts` | one row per assessed axis; not noted = no row |
| `tryNext.ts` | Try next suggestions, pure (`design/try-next-v1.md`) |
| `freshness.ts` | roast-date freshness windows, a guide not a prediction |
| `photos.ts` | photo files: original + cutout, named by id |
| `labelText.ts` | Add a bag's label-text candidates from Vision lines |
| `backupFormat.ts` · `backup.ts` | backup zip format (pure) and its file side; restore replays migrations in a scratch database (`design/import-v1.md`) |
| `csv.ts` · `export.ts` | "Export my cups" CSV and the backup file, to the share sheet |
| `notices.ts` · `notifications.js` · `bagReminders.ts` | in-app notices (text ships in `constants/notices.js`), local notifications, bag reminders |
| `location.ts` · `tips.js` | when-in-use location for the café sheet; StoreKit tips |

**Tables**: `cups`, `bags`, `cup_axes`, `gear`, `gear_cap_pushes`, `places`, `settings`, `search_history`, `try_next_dismissed`, `notices`, `device`.

**Rules that matter when changing data**
- Names are **copied onto cups** (bean, roaster, gear names), so deleting a bag or gear never breaks history.
- Shelf caps: 5 open bags, 8 gear (`GEAR_LIMIT`).
- The axis registry (`constants/tasteAxes.js`) is the one definition of the Taste DNA axes; the engine iterates it.
- Bundled data is JSON reviewed as data: `constants/gear.json`, `origins.json`, `regions.json`, `licences.json`.

## 7. UI implementation

**Tokens** (`src/theme/tokens.ts`): every colour, space, size, radius, type style, shadow, icon size and motion. Groups: `color`, `state`, `texture`, `textStyle`, `space` / `spacing`, `layout`, `opticalMargin`, `size`, `icon`, `shadow`, `shape`, `dashed`, `motion`, `rotation`, `component` (per-component anatomies: `bagTile`, `bagLift`, `labelBar`, `starRating` …). Never hardcode a value; add a semantic token if one is missing. The design meaning of each token is in `design/design-system.md` (§2–§8).

**Type**: always through the base `Text` (`variant` = a `textStyle` key, `color` = a text role, `truncate` = a preset: `name` 2 lines, `shelf` 1, `meta` 1, `note` 3, `none`). `theme/fonts.js` maps (family, weight) → the registered face.

**Base components** (`src/components/base/`, check here before writing a new one): `Text`, `Button` (primary / secondary / text, sizes, `destructive`), `IconButton`, `TextLink`, `InlineAction`, `AddButton`, `ClearButton`, `FilterToken`, `Badge`, `Chevron`, `Glyph`, `SegmentedControl`, `Switch`, `SearchField`, `FieldRow`, `DetailRow`, `ItemRow`, `MenuRow`, `ArchiveRow`, `SectionLabel`, `StarRating`, `StarBurst`, `AxisSlider`, `AxisReadout`, `BottomSheet`, `HardShadow`, `DashedRule`, `DotGround`, `GrainTexture`, `ModeThumb`, `PhotoPlaceholder`; hooks `usePressScale`, `useReduceMotion`, `useStopSlider`.

**Screen frame**: `screens/ScreenFrame.js` (header: standard / compact, eyebrow, stat, collapse on scroll; scroll body; footer panel). `components/PushedScreen.js` for a page pushed over a tab.

**Motion** (current since 2026-12-02)
- **Timed animations run on Reanimated** (`useSharedValue` + `withTiming`, `Easing.bezier(...motion.x.controlPoints)`). Reanimated's display link asks for 120Hz on ProMotion; RN `Animated`'s native driver ran at 60. Press scale: `usePressScale()`. A sheet or overlay starts its slide on its first `onLayout`, so its first frame is on screen.
- **Scroll-linked values stay on RN `Animated`** (`Animated.event` on a scroll position): the header collapse (`ScreenFrame`), `AlignedGrainTexture`, Records' pinned group headings (`RecordGroup`), the tile pull-down (`BagTile`). They follow scroll events, not a display link.
- **Gestures** that follow a finger: gesture-handler + Reanimated worklets (`AxisSlider`, the edge swipe, the sheet's swipe to close, the star slide).
- A callback passed through a helper into `withTiming` needs an explicit `'worklet'` directive; inline callbacks are workletised by the Babel plugin.
- Reduce Motion: `useReduceMotion()` (`todo.md` T-21 lists what still slides).

**Haptics**: `expo-haptics`; which kind for which gesture is a design rule (`design-system.md` §1 Pressed / Haptics).

## 8. Checks and verification

No unit-test runner. Each `npm run check:*` (in `scripts/`) proves one set of rules and runs on **every commit** through `.githooks/pre-commit`:

| Script | Guards |
|---|---|
| `check:schema` | migrations applied to a scratch database equal `schema.ts`; seed and constraints |
| `check:dna` | Taste DNA's arithmetic properties; registry ↔ tokens ↔ words |
| `check:csv` | the CSV export round-trips through a strict RFC 4180 reader |
| `check:backup` | a backup restores to the rows it was made from; migrations from older files |
| `check:trynext` | Try next's kinds, thresholds, priority, dismissals |
| `check:notices` | notices and bag reminders follow their rules |
| `check:origins` · `check:gear` | the bundled origin / region and gear data stay clean and keyed |
| `check:labeltext` | label-text candidates follow their rules |

UI is verified on the simulator (state screenshots) and on Uryu's iPhone 15 Pro Max in **Release** builds; dev builds are too slow to judge motion.

## 9. Build and release

```bash
npx expo start                              # Metro (dev)
EXPO_PUBLIC_SETUP_DEV=1 npm run ios:device  # Release build onto Uryu's iPhone (see CLAUDE.md for the fallback)
EXPO_PUBLIC_DEV_HARNESS=1 npx expo start    # base-component dev harness
```

- `EXPO_PUBLIC_SETUP_DEV=1` keeps Profile's "Dev: run first setup again" in a Release bundle: set it for the phone, never for an App Store build.
- Signed by the paid team (Y57C6973DT); profiles no longer expire after 7 days.
- Store submission: `design/release-checklist.md`. Public pages: `site/` (smallpress.app).

## 10. Conventions

- **Header comments are the spec at the point of use**: each screen and component opens with what it draws, which boards, which decisions (dated, by whom). Keep them true when changing the code.
- **Dates and sources**: decisions are written with their date and who made them ("Uryu, 2026-11-29", "Design Round 23").
- **Ambiguity**: leave `// TODO(Design):` or `// TODO:` and say so in the summary; never invent product behaviour.
- **Git**: stage files by explicit path (the working tree often holds Uryu's own uncommitted design files); one change per commit with a message that says why.
