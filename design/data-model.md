# MoreCoffee — Data model

Local-first, on-device SQLite (`expo-sqlite`). This document holds the *why*; column comments in `src/data/schema.ts` point back here.

- **Shape (single source)**: `src/data/schema.ts` declares every column once. The TypeScript row types (`Cup`, `Bean`, `Place`, `Product`) are derived from it, so they cannot drift from it.
- **DDL**: `src/data/migrations.ts`, as versioned, immutable migrations.
- **Drift guard**: `npm run check:schema`, run on every commit by the pre-commit hook (`.githooks/pre-commit`), applies every migration to a scratch database (node:sqlite) and fails if the result differs from `schema.ts`. It checks tables, columns, types, NOT NULL, keys, references, CHECK value lists and the `logged_at` trigger. It then runs the dev seed and probes the constraints.
- **Dev seed**: `src/data/dev/seed.ts`. It is never imported by the app, so it is never bundled or shipped.

Status (2026-10-05, Step 6b): writes are wired; nothing reads cups yet.
- `DatabaseProvider` (above `AppShell`, in `App.js`) opens the database and runs pending migrations before the app renders. A failure shows a plain error screen instead of being swallowed. It sits at the root because storage is app-wide infrastructure, not shell layout: every screen needs it and nothing works without it.
- Dev builds seed the reference rows (beans / places / products) on first run. The seed is required inside an `if (__DEV__)` branch, which Metro drops from production builds.
- Record coffee reads the most recent bean / café / product / store as its field-set defaults and writes a `cups` row on Save, then dismisses. Only the active mode's columns are written.
- **Save cannot fail for a remote reason**: the write is a local insert (0.6–1.8 ms measured on device), so there is no spinner, no disabled state and no optimistic UI. A genuine failure (disk full, corrupt database) is shown in an alert, and the overlay stays open with the cup still filled in.

---

## Migrations

A versioned `schema_migrations (version, name, applied_at)` table, not a single setup script. The schema will change, and users will have data by then.

- On open: enable foreign keys, create `schema_migrations` if absent, then apply every migration with a version above the highest recorded one, in order.
- Each migration runs in its own transaction **together with** its `schema_migrations` row, so a failed migration leaves neither a partial schema nor a false record. On native that transaction is exclusive (its own connection). On web, where expo-sqlite does not support exclusive transactions, it is a regular one, still atomic (`inTransaction` in `migrate.ts`).
- **Web** (dev harness / browser checks only): expo-sqlite runs as WebAssembly (wa-sqlite). `metro.config.js` registers `.wasm` as an asset and sends COOP / COEP headers. Without the first, the web bundle fails to resolve `wa-sqlite.wasm`.
- Migration 1 was amended on 2026-10-05 (`mode` NOT NULL, `roast_level` CHECK) **before it had ever run anywhere**: `openDatabase()` was not yet wired into any build. That was the last moment such a change is a one-line edit rather than a table rebuild.
- **Never edit or reorder a shipped migration.** Append a new version, update `schema.ts` to the new shape, and run `check:schema`.
  - **One exception, approved 2026-11-14 (Uryu): migration 3's *backfill*, its `dna_change` replay, was removed; its statements are untouched.** Editing a migration that has already run somewhere needs this paper trail:
    - **Why it had to go**: the replay called the live engine (`tasteDna.ts`), and the engine now reads `cup_axes` on the 1–5 scale and no longer understands the `axis_*` fields. Left in, it would crash a fresh install, which runs every migration from 1.
    - **Why removing it is safe**: nothing has shipped beyond Uryu's phone, which ran 3 long ago and is unaffected. Migration 11 recomputes every cup's `dna_change` on the new scale, overwriting whatever 3 produced. So a fresh install running 3 → 11 lands in the same state as his device, and so does an old backup restored through them. Between 3 and 11, `dna_change` is NULL and nothing reads it.
    - **The lesson for the next replay**: a backfill that calls live app code is not frozen history. It changes when the code does.
- The DDL is not generated from `schema.ts` because migrations are history: migration 1 must stay what it was even after the shape moves on. `check:schema` is what keeps the two honest.

## Conventions

- ids: `INTEGER PRIMARY KEY` (the SQLite rowid alias).
- Timestamps: `INTEGER` milliseconds since the Unix epoch, UTC. Sortable, compact, and timezone-free at rest.
- Enumerations: `TEXT` with a `CHECK (col IN (...))`. `schema.ts` holds the same list, and the TS types are unions of it.
- References: `ON DELETE SET NULL`. Deleting a bean or a place never deletes the cups that mention it.

## Photos (2026-11-01)

- **Files, not rows.** A photo is two JPEGs in `Documents/photos/`: `<id>.jpg`, the original (upright, long side 1200, only its capture date kept in the metadata), and `<id>-styled.jpg`, the copy the app shows (the house style, `src/constants/photoStyle.js`). A row keeps only `<id>` in its `photo_uri` (bags now; gear and cups later), **a basename, not a URI**: the app's container path changes on every reinstall and update. `data/photos.ts` derives both paths.
- **Both or neither**: the native render writes the original, then the styled copy, and removes the original if the styled copy fails. A photo is prepared in the cache and moved into `Documents/photos/` only when its row is saved.
- **Cleanup**: on launch, kept files no row points at (a deleted bag's) and leftovers in the cache are removed (`sweepPhotos`).
- **The style can change**: originals are kept, so `restyleAll()` re-makes every styled copy. Not automatic: changing `PHOTO_STYLE` leaves the kept photos in the old style until it is run.
- **In the backup** with the database (below). "Export everything" writes a zip with the originals since 2026-11-08 (`backupFormat.ts`), and Restore puts them back and remakes the styled copies (`import-v1.md`). Before that it exported the ids only.

## WAL and backups (found 2026-10-20)

The database runs in WAL mode (`migrate.ts`). It lives at `Documents/SQLite/extract.db` (expo-sqlite's default directory; `morecoffee.db` until the rename, 2026-11-08, so the notes below say that name), which iCloud and Finder backups include. Nothing sets `NSURLIsExcludedFromBackupKey`.

- **The app is never closed cleanly, so the WAL never reaches SQLite's automatic checkpoint (1000 pages).** In dogfood the rows lived only in `morecoffee.db-wal`, and `morecoffee.db` stayed a 4 KB header for weeks.
- **So `DatabaseProvider` runs `PRAGMA wal_checkpoint(TRUNCATE)` every time the app goes to the background.** That folds the WAL into `morecoffee.db` before iOS suspends the app (and before a backup can run), and leaves the WAL empty. Checked on a copy of the dogfood database: `.db` went from 4 KB to 80 KB, `-wal` to 0, and every cup was still there.
- **Do not remove it.** Without it, `morecoffee.db` alone is close to empty and the cups exist only in `-wal`. A restore gets them back only if `-wal` comes back with the `.db` and from the same moment. Anything that takes the `.db` alone (a copy, a tool, a backup taken mid-write) gets almost nothing.
- **A failed checkpoint never stops the app**: the next background tries again. How a failure gets noticed is open (`todo.md`).

---

## Tables

### cups

| column | type | null | notes |
|---|---|---|---|
| id | INTEGER | pk | |
| created_at | INTEGER | not null | default now |
| logged_at | INTEGER | filled | when the cup was drunk; defaults to `created_at` |
| rating | INTEGER | **not null** | 1–5 |
| mode | TEXT | **not null** | `made_it` \| `barista` \| `packaged` · structural |
| photo_uri | TEXT | null | |
| note | TEXT | null | the tasting note |
| bean_id | INTEGER | null | → beans · made_it |
| brew_method | TEXT | null | made_it (e.g. "V60") |
| grinder | TEXT | null | made_it (e.g. "Comandante C40") |
| grind_setting | REAL | null | made_it · **V1.5, no UI in V1** |
| water_temp_c | REAL | null | made_it · **V1.5, no UI in V1** |
| ratio | REAL | null | made_it · water : coffee by weight (16 = 1:16) · **V1.5, no UI in V1** |
| place_id | INTEGER | null | → places · barista; required on Save since 2026-10-30 (earlier Barista cups have none) |
| place_name | TEXT | null | barista · the café's name **copied at logging** (migration 6, 2026-10-31); 11a copies a newly chosen café's |
| drink_type | TEXT | null | barista (e.g. "Flat white"); added by hand in the flavour tags' form (spaces collapsed, first letter upper-cased; 2026-10-31) |
| product_name | TEXT | null | packaged · the name as typed, brand included (migration 4; was `product_id` → products, dropped); added by hand in the flavour tags' form since 2026-11-01 (upper case never lowered) |
| bought_at_place_id | INTEGER | null | → places · packaged |
| bought_at_name | TEXT | null | packaged · **always empty in V1** (no way to enter it): the same reference + copy shape for when "bought at" is built (migration 6) |

- **`logged_at` vs `created_at`**: they are separate so a cup can be back-dated (logged in the evening, drunk in the morning). `logged_at` defaults to `created_at`. SQLite cannot default one column from another, and a BEFORE trigger cannot rewrite `NEW`. So the column is nullable in DDL, and an AFTER INSERT trigger fills it whenever it is inserted as NULL. The app never reads a NULL, and the TS type is `number`.
- **Required fields**: `rating` is the only required *user-supplied content* field. **`mode` is structural**, so it is required too: it decides which mode-specific columns mean anything. A cup without a mode is invalid data, and allowing NULL would force null-handling into every query that branches on it. Everything else the user enters is optional.
- **Naming**: the UI uses the database values directly (`made_it`, `barista`, `packaged`); the earlier `mine` is gone.
- **Mode-specific columns live on `cups`**, all nullable, rather than in per-mode tables. Three short column groups are cheaper than three joins on every list read, and a cup belongs to exactly one mode. The columns of the other two modes are simply NULL.
- **V1.5 columns, not dead**: `grind_setting`, `water_temp_c` and `ratio` have no UI in V1. They exist so V1.5's parameter-tuning suggestions have history to learn from the day they ship. Removing them as unused would throw that history away. `grind_setting` is REAL because tuning needs a number; its scale is the grinder's own (clicks or dial).
- **Indexes**: `logged_at` (the list sorts on it), plus each reference column.
- **No axis columns** (since migration 11): the tasting axes are rows in `cup_axes`, below. The four `axis_*` columns (0–100, bipolar) are gone.

### cup_axes (migration 11, 2026-11-13)

| column | type | null | notes |
|---|---|---|---|
| cup_id | INTEGER | pk, not null | → cups, **ON DELETE CASCADE** |
| axis | TEXT | pk, not null | a registry id (`src/constants/tasteAxes.js`); **no CHECK list** |
| value | REAL | not null | 1.0–5.0 in 0.5 steps; CHECK `value BETWEEN 1 AND 5 AND value * 2 = CAST(value * 2 AS INTEGER)` |

- **NOT NOTED IS THE ABSENCE OF A ROW.** This is the single most important property of the table, and the reason it is a join table. An axis the drinker did not assess has no row: there is no NULL value, no sentinel, no default, and nothing is ever written at a midpoint. In memory a cup's axes are the same thing in sparse form, `{ [axis id]: value }` with no key for an axis not noted (`src/data/cupAxes.ts`). 1 is a real, low reading (a common one for acidity and bitterness), never "nothing". Clearing an axis (✕) **deletes its row**; it never writes a value.
  - With columns, "not noted" had to be a NULL in every cup's every axis column, and each new axis was a migration plus every query that named the columns. Here a cup holds rows only for what was tasted.
- **The registry decides which axes exist, not the schema.** `axis` has no CHECK list on purpose: a sixth axis is one registry entry and one `color.axis.*` token, with no migration and no screen edit. Every screen and every calculation iterates `TASTE_AXES`; nothing may hardcode the number of axes or their ids. An id is validated when written (`axisRows()`), and rows for an id no longer in the registry are ignored on read. Ids are never renamed once shipped.
- **REAL is exact here**: halves are representable in binary floating point, so 3.5 stores and compares as 3.5. The CHECK refuses anything off the nine stops (3.7, 2.25, 0, 5.5, text).
- **Dense form for Try Next**: `axisVector(axes)` gives one slot per registered axis in registry order, `null` where not noted. Try Next's similarity work will read that shape (masking the nulls); none is built yet.
- **Read in one query**: `axesJsonSql('c')` is a correlated `json_group_object` over `cup_axes`, so a cups SELECT carries its axes as one JSON column instead of a second round trip per cup.
- **Migration 11 carried over Body and Sweetness only** (Uryu, 2026-11-13). They were already one-directional (Light → Full body, Low → High sweetness), so 0 / 25 / 50 / 75 / 100 became 1 / 2 / 3 / 4 / 5. Acidity (Acid ↔ Bitter) mixed two of the new axes, and Roast (perceived) is not Bitterness, so neither was carried: those cups read Not noted there. Then every `dna_change` was replayed once on the new scale (its old snapshots were 0–100 with a roast key, which no tag can read).
- **In backups and the CSV**: the backup copies `cup_axes` like any table; an older backup is migrated through 11 on restore. The CSV has two columns per registered axis ("Acidity (1–5)", "Acidity"), so its width follows the registry.

### Process: categorical, five values (migration 12, decided 2026-11-14)

- **`washed` · `natural` · `honey` · `anaerobic` · `other`**, NULL = not recorded. Both `bags.process` and its copy `cups.bean_process` (the copy rule: a cup copies its bag's process at logging, and editing the bag rewrites the copies).
- **`other` stays**: Process is the one bag field with **no free-text escape** (32e's sheet has no search and no "use as written"), so carbonic maceration, giling basah and co-ferments need somewhere to go. Anaerobic is common enough for its own value. Board 32e drew four values without `other`; that was wrong one way, as the 2026-10-09 schema (no `other`) was wrong the other.
- **Why `other` is right here and wrong for roast — do not "make them consistent"**: process is **categorical**; values are compared for equality, and `other` compares as itself. `roast_level` is an **ordered scale** (light → dark) that Try Next measures distance along, and `other` has no position on it, so it would need special-casing in every calculation. Different kinds of data, different rules.
- **Migration 12 rebuilt `bags` and `cups`** (SQLite can't change a CHECK) with foreign keys off for the rebuild (`foreignKeysOff`, below). Uryu's phone held one bag (`process` = natural) and one cup from it (`bean_process` = natural, 5 `cup_axes` rows) when it was written (read from a copy of the phone's database, 2026-11-14); `check:schema` replays that shape and checks every row, `cups.bag_id` and every `cup_axes` row survive.
- **Table rebuilds and foreign keys** (`Migration.foreignKeysOff`, migrations.ts): with foreign keys on, `DROP TABLE` does an implicit `DELETE` that fires the children's `ON DELETE` actions — rebuilding `bags` would null every `cups.bag_id`, rebuilding `cups` would delete every `cup_axes` row. SQLite's 12-step procedure turns them off, which is a no-op inside a transaction, so migrate.ts sets the PRAGMA before BEGIN (on its own connection: the exclusive transaction would run on another), runs `PRAGMA foreign_key_check` before COMMIT, and turns them back on. Any future rebuild of a referenced table needs the flag; `check:schema` fails without it.

### Origins and regions: bundled tables (2026-11-14)

`src/constants/origins.json` and `regions.json`, read through `src/constants/origins.js`. Static, no backend, no network; reviewable flat data, checked by `npm run check:origins` on every commit.
- **origins**: the coffee-growing countries (65). Each: the English **name (the key)**, ISO 3166-1 alpha-2, aliases.
  - **`bags.origin` stores the name, not the code.** A pick from the list is a byte-identical canonical string every time, which is what makes Try Next's origin matching work. **Do not add `bags.origin_code`.**
  - The code is carried for later: the join key for localised country names (V1.1 / V1.3) and Try Next's taxonomy. Unused in V1.
  - Aliases cover renames and other spellings (Swaziland → Eswatini, Cape Verde → Cabo Verde, Ivory Coast → Côte d'Ivoire, Burma → Myanmar), so a row stored under an old name still resolves (`originOf`). Data, not logic. Türkiye is not in the list: not a coffee origin.
- **regions**: flat `{ name, country }`, `country` an origins name. **Trade names as a bag prints them** (Yirgacheffe, Guji, Sidamo, Harrar, Huila), not administrative divisions. **At most 15 per country**, and not every country has any: a country without regions still works (the sheet shows "From my bags" and free text). Flat, not nested, because Region's search runs across every country at once (32f). Entries marked `"verify": true` were written from memory without confidence: for Uryu to scan.
- **Try Next's taxonomy** (origin × process × flavour): these two files are its first two dimensions. Extend them; never a second copy.
- **Origin and region CAN DISAGREE after an edit** (decided 2026-11-14, brief 4c). Picking a listed region with no origin set also sets origin (both rows change, both count in 19a's Save bar). But changing Origin later **keeps** the region, with no warning and no clearing: a hand-written region can be right under any country, and Clear on the Region sheet empties it. So a bag can say Kenya / Guji. **Try Next trusts `origin` and treats `region` as a free label**; never infer one from the other.
- **Written values**: Origin takes free text when nothing matches; Region always does (farms and washing stations are in no table). Stored as written (trimmed); "From my bags" groups on trimmed, case-folded text and shows the spelling most bags use.
- **Copies on cups**: `bean_origin` / `bean_region` are copied at logging and rewritten when the bag is saved, as the other details.

### Gear category: changeable until used (decided 2026-11-18, Uryu)

- **A cup holds its gear in columns, one per kind, not a join table — on purpose.** Since migration 14 (Uryu, 2026-11-18: Method lists kettles and scales too) that is four: `brewer_id` / `brew_method`, `grinder_id` / `grinder`, `kettle_id` / `kettle`, `scale_id` / `scale` — each a reference with `ON DELETE SET NULL` plus the name copied at logging, the bag's shape. The taste axes are an open set (3 → 4 → 5), which is why `cup_axes` is a join table. A cup's gear roles are a **closed set, one of each of the four kinds** — the same four the gear table's CHECK allows — so columns are right here, and the lock below is what protects them. Do not "normalise" this into a cup_gear table. In code every role goes through `CUP_GEAR` (`src/constants/gear.js`).
  - *Until migration 14 (2026-11-18 morning) this note said "a closed set of exactly two, kettles and scales never attach to a cup".* Reversed the same day, when Method was asked to list all four; the reasoning (closed set → columns) held, only the size changed. Cups logged before migration 14 have no kettle or scale: they couldn't hold one.
  - What a kettle or scale on a cup changes: 5a's Method lists a section per kind on the shelf, and the default of each kind is preselected; 11a can set or clear each; 2c's Method line names them; the gear pages, 3b and Home count their cups; search and the gear filter read all four; the CSV has Kettle and Scale columns.
- **3e's Category changes only while no cup is logged with the gear.** A used grinder turned brewer would leave its cups pointing at a brewer through their grinder slot. Enforced in `updateGear` inside the transaction, whatever the screen showed.
- **The rule is "has cups", not "ever had cups"**: delete the cups logged with it and the chips unlock again. A permanent lock would be a different, harsher rule than the one the screen states ("Logged on 2 cups as a grinder.").
- **No escape hatch for used gear.** Removing and re-adding nulls the cups' links too; recategorising used gear should be rare, and the alternative is cups pointing at the wrong kind of gear.
- **A change clears the default, and says so.** The default is per category and 5a preselects it on every new cup, so moving a default grinder to another category leaves the grinder slot empty on the next Record screen. 3e says it under the chips the moment the category changes ("It stops being your default grinder: new cups start without one until you pick another."), not silently. Nothing passes the default on to other gear (as a removal).
- **`settings_note` is used from V1** (3e's My settings note, T-11's shrunk scope); the grind prefill from it waits for the grind field (V1.5, drift D-81).

### Gear catalogue: a bundled table (2026-11-17)

`src/constants/gear.json`, read through `src/constants/gear.js` (`GEAR_CATALOGUE`, `GEAR_CATEGORIES`). The same family as origins and regions: static, no backend, no network; reviewable flat data, checked by `npm run check:gear` on every commit.
- **Four categories in 3a's tab order — brewer · grinder · kettle · scale — five entries each.** Each: `category`, `name`, `maker`, `meta`, and `verify: true` where it was proposed rather than copied.
- **`meta` is two facts, `A · B`**, chosen so the line helps someone recognise their own gear: brewer *material · type* ("Ceramic · Cone dripper"), grinder *burr · size* ("Conical steel · 39 mm"), kettle *control · spout* ("Variable temp · Gooseneck"), scale *resolution · feature* ("0.1 g · Built-in timer").
- **The brewer five are 3a's, verbatim** (Hario V60 02, AeroPress, Kalita Wave 185, Chemex 6-cup, Origami Dripper S). The other fifteen are not drawn: proposed, marked `verify`, and **confirmed by Uryu on 2026-11-18** (the flags removed). A new undrawn entry goes in with `verify: true` until he has scanned it. The list leans to what this app's users plausibly own — Japan and the Chinese-speaking market — as 3a's brewers already do, not to English-language rankings.
- **No generic entries** ("any kettle", "basic scale"). For Try Next, "no kettle recorded" and "a basic kettle recorded" lead to the same conclusion — don't offer temperature advice — so the absence already says it.
- **A pick is COPIED onto the gear row, never referenced by id**: `name`, `maker` and `meta` are written into the user's `gear` row. 3e renames gear, so the name can't be a foreign key, and copying is how a cup already holds its bag's name, roaster and roast date. **So a later correction to the catalogue does not rewrite gear a user already saved** — which is what we want: the user's row is theirs.
- **"Not listed — add your own"** writes the same row shape with no catalogue origin (no `meta`, and `maker` only if they give one).
- **`gear.meta`** (migration 13, nullable TEXT) holds the copied line. NULL for written-in gear and for every row added before migration 13 (8c's generic picks). Nothing shows it yet outside 3a.
- **`art`, the picture's key** (2026-12-09; Design Turn 41, 42a–42c, decided by Uryu 2026-12-08: every catalogue entry has art, shown in 3a's row and on the shelf tile). Each entry has a kebab-case `art` ("hario-v60-02"), unique, checked by `check:gear`. **`gear.art`** (migration 19, nullable TEXT) is it, **copied at the pick** with name, maker and meta. It names a picture, not a catalogue row, so it doesn't break the copy rule: a later catalogue fix still rewrites nothing, and a key whose picture isn't bundled draws as if NULL (the ink block). Migration 19 gave it back to gear picked earlier, matched by kind, meta (never edited) and maker or name (either may have been edited): two kettles and two scales share a meta. Written-in gear keeps NULL. The pictures: `src/constants/gearArt.js` (key → file in `assets/gear/`). Each entry also names its drawing's shape (`"shape"`, visual-assets.md B5; Uryu, 2026-12-09: drawn by shape first, by model later), looked up from the key at draw time, so it isn't stored: a model's own drawing can replace its shape's later with no migration.

### The 8-slot gear cap is the future Pro line (decided 2026-11-17)

`GEAR_LIMIT = 8` (`src/constants/gear.js`), enforced by `insertGear` (`repository.ts`) and shown on 3a, 3b and Profile.
- **It exists to become the free / Pro boundary at V1.5.** It is not a layout artifact and must not be quietly raised or removed. (Turn 3's board gave the original reason — "durable kit you re-select on every log, so the list must fit one thumb-reach screen" — which still holds; the pricing role is the one that makes the number load-bearing.)
- **V1 shows no upsell and no Pro mention**: the full state looks exactly as it does today.
- **But the moment a user hits the cap is a premium-moment event, from day one.** Someone who wants a ninth piece of gear is showing willingness to pay; V1.5's pricing needs that count from the first release, not from whenever collection starts.
- **Kept on the phone only (decided 2026-11-17): `gear_cap_pushes (id, at, category)`, migration 13.** One row per push: when, and on which tab. The count is the rows, the first time is the oldest `at`, the category says which cap binds — a cap that binds on brewers says something different from one that binds on scales.
- **THE TRIGGER IS A TAP PAST THE CAP, NOT REACHING IT.** At 8 / 8, a tap on a locked row or on the locked "Not listed — add your own" in 3a. Reaching 8 only means the user selected enough; tapping a ninth means they want more than they are allowed, and only that is willingness to pay. **Do not "simplify" this to "hit 8".** At most one row per category per visit to 3a, so a few frustrated taps count as one wish (`AddGearScreen`).
- **What it is for**: not reporting to the developer. At V1.5 the Pro screen can tell *this* user "you've wanted a ninth piece of gear 4 times" — a concrete, personal reason, computed on the phone. Aggregate judgement comes from App Store Connect (active devices, 30-day active, day 1 / 7 / 28 retention; the tip's own conversion), which needs no SDK. Neither needs an upload channel.
- **Why from V1, not V1.5**: the count can't be backfilled, and the users who hit the cap most are the long-tenured ones V1.5 most needs to convince. Starting at V1.5 would measure only new users.
- **No analytics SDK** (decided 2026-11-17): it would trade "No account, no server" (the welcome screen's line) for numbers Apple already reports, and add a privacy label and policy change to the December submission. A local row is not "collection" in Apple's sense (`release-checklist.md`, `todo.md` T-18), so the label stays "Data Not Collected".
- **In backups** (not a `LOCAL_TABLES` table): it is this user's history, and the long-tenured users are the ones who move phones.

### Roast is not a taste axis (decided 2026-11-13, Turn 30)

- **V1's Taste DNA profile is the five tasting axes and nothing else**: acidity, bitterness, body, sweetness, aftertaste — things the drinker tasted, not facts printed on a bag. **`bags.roast_level` never enters the profile**, directly or as a default, and never appears in the DNA card (31f: "Roast isn't an axis").
- `roast_level` exists for **Try Next matching** later, alongside origin, region and process.
- **Bitterness is not roast renamed.** It inherits the old Roast axis's colour (Ember) and nothing else. Bitterness comes from over-extraction as much as from roast level, which is why the two had to separate.
- **Do not quietly reverse this** by feeding roast level into an axis ("dark roast → bitter"): taste-dna.md item 6 already rejects that kind of link, and the gap between a bag's claim and what was tasted is information.

### beans (renamed `bags` in migration 2; `schema.ts` is the current shape)

| column | type | null | notes |
|---|---|---|---|
| id | INTEGER | pk | |
| name | TEXT | not null | |
| roaster | TEXT | null | |
| origin | TEXT | null | Try Next input |
| region | TEXT | null | Try Next input |
| process | TEXT | null | `washed` \| `natural` \| `honey` \| `anaerobic` \| `other` · Try Next input · **categorical** (migration 12; `other` dropped 2026-10-09, back 2026-11-14: below) |
| roast_level | TEXT | null | `light` \| `medium` \| `medium-dark` \| `dark` · **four, deliberately** (2026-10-09, below) · Try Next input |
| notes | TEXT | not null | flavour tags, JSON array of strings, default `[]` |
| opened_at | INTEGER | null | drives the freshness meter |

- **Try Next inputs**: `origin`, `region` and `process` are what Try Next reasons from. They are nullable because a bag's label does not always say, but **the UI should encourage filling them**, since a bean without them contributes little to Try Next.
- **`roast_level` as an ordered enum, not free text**: it is a Try Next matching dimension alongside origin and process. Free text guarantees that "Medium", "medium", "中深", "City+" and "中煎り" all coexist, and none of them compare or yield a distance. An ordered scale (light → dark) makes "one step darker" computable. **Four values, no `other`** (decided 2026-10-09, below; this row said six plus `other` until 2026-11-13, and that stale text is what led board 31g to draw six).
- **`notes` as a JSON array, not a join table**: deliberate. Per-user volume is in the hundreds of beans, so Try Next can scan them all and parse the arrays in memory. A tags table and a join table would add two tables and a join to every bean read, for a query pattern that never needs an index. The column is checked to be a valid JSON array. If tags ever need cross-user aggregation or indexing, that is the point to migrate to a join table.

### places

| column | type | null | notes |
|---|---|---|---|
| id | INTEGER | pk | |
| name | TEXT | not null | |
| kind | TEXT | not null | `cafe` \| `store` |
| lat | REAL | null | |
| lng | REAL | null | |
| external_id | TEXT | null, unique | MapKit identifier |

- **One table for cafés and stores**: a convenience store and a café differ only by `kind`. Barista cups point at a café (`place_id`); packaged cups point at where they were bought (`bought_at_place_id`).
- **One row per MapKit place, whatever its kind** (corrected 2026-10-30; this said "the same 7-Eleven can be both", which the table cannot hold: `kind` is not null and `external_id` unique, so a place has one row and one kind). A café picked from the map whose identifier is already stored uses that row as it is, even if it was stored as a `store`. `kind` is the kind of the first cup that stored it; nothing reads it yet. No migration (decided 2026-10-30).
- **`external_id`** holds the MapKit identifier (`MKMapItem.identifier`, iOS 18+), so a later visit matches the existing place instead of creating a duplicate. It is unique when present. Places typed by hand have none; a typed name matches an earlier typed place with the same name (ignoring case), so a café typed twice has one history.
- **A places row is created on Save, never on a pick** (`repository.ts` `placeIdFor`): a café picked and not saved leaves nothing behind. And it is never renamed. A later visit under a new MapKit name keeps the stored one. 11a's café edit changes which row a cup points at, never a row.
- **The name is copied onto the cup** (`cups.place_name`, migration 6, decided 2026-10-31, `todo.md` T-13), as the bag's and the gear's are: a cup is the fact it was. `place_id` stays (reference + copy). Everything a cup shows reads the copy (2a, 2c, 2b's café groups, search, the CSV); the café sheet lists places by their own name. Existing cups took their place's name once. Packaged's `bought_at_name` has the same shape and stays empty in V1.
- **No address column** (decided 2026-10-30, kept 2026-10-31): no screen shows a stored place's address; the café sheet shows the map's address from the live result. Design Round 16, B5's 11a café line looks the address up live by the place's MapKit id (Uryu, 2026-10-31, `todo.md` T-15); how 11a looks without it is Design Round 18, B8.

### products

| column | type | null | notes |
|---|---|---|---|
| id | INTEGER | pk | |
| brand | TEXT | not null | "Boss Craft" |
| name | TEXT | null | "Black" |
| container | TEXT | null | `can` \| `bottle` \| `carton` \| `pouch` |
| volume_ml | INTEGER | null | > 0 |

---

## Migration 2 landed (2026-10-10)

The "V1 migration scope" below (a–d, nullable rating, the two settings) is **built as migration 2**. The planned items it covers are no longer plans. The tables above still describe migration 1; `src/data/schema.ts` is the current shape.

Names as built:
- **`beans` is renamed `bags`** (§1 Words: the unit a cup is logged from), and `cups.bean_id` is renamed `cups.bag_id`.
- The copies on cups keep the `bean_` prefix: `bean_name`, `bean_roaster`, `bean_origin`, `bean_region`, `bean_process`, `bean_roast_level`, `bean_roasted_at`. They describe the coffee ("Bean name").
- Bags: `size_g`, `finished_at` (NULL = open, counts against the 5 slots).
- Gear: `gear (name, category, maker, settings_note, is_default, photo_uri, added_at)`. A partial unique index allows one default per category.
- Settings: one row, `drinks_out` (0 / 1) and `coffee_style` (`black` / `with_milk` / `depends`); NULL when first setup was skipped.

Not in it (unchanged decisions): drafts' screen and flow, profile, the other settings, remembered filters. (8h's merge table: never, 8h is not built; 2026-10-31.)

## Planned changes (decided 2026-10-09, not built)

Not in `schema.ts` yet. They change the structure, so they land as a migration once the design is settled. They come **before** the bag-delete feature (`gaps.md` 18).

**One migration, not several (decided 2026-10-09).** All of the following land together:
- the cup copies of bag details;
- the tasting-note columns;
- `roasted_at`, size and photo on bags;
- the 4-step roast level;
- `anaerobic`.

Do not stack small migrations.
- **What "one migration" means**: everything already visible lands together. It does not mean nothing may be added later.
- **Migration 3 is already known**: a "first setup done" flag, added when the first-setup flow (8a / 8n / 8c / 8o) is built (stage 3 or later). Without it, a skipped setup (both settings NULL) cannot be told from one never shown.
- **Migration 3, decided 2026-10-11**: three items together: `cups.dna_change` (JSON: Taste DNA before / after this cup, per axis value and slider-record count, for 5c and 8f's shifts), `settings.reset_at` (column only; Reset is V1.5) and the first-setup flag.
  - Existing cups get their `dna_change` by **replaying them once, in logged order, during the migration**. Each snapshot uses that cup's own logged time as "now", never the clock, so the replay is deterministic.
  - **Why this is not "recomputing history"**: creating history once where none exists is different from overwriting history that exists. The replay runs only in the migration, once; after that a stored `dna_change` is never rewritten.
  - **Landed 2026-10-11** (`src/data/migrations.ts` version 3). `npm run check:schema` replays a version-2 database twice and requires identical `dna_change` bytes and equality with `changeOf()` per cup.

### Storage audit: every input in the 31 screens (2026-10-10)

**Why this audit exists**: the taste axes and the flavour tags were built as screen parts (`AxisSlider`, 5b's chips) while nothing checked where their values would be stored. Parts went from design to code; storage did not follow. So before the one migration, every input is mapped to its column, and gaps are written as **none**.

The columns are today's (`schema.ts`); "planned" means already decided above.

**Cups (Record flow)**

| screen | input | stored in |
|---|---|---|
| 5a 5d 5e | rating (stars) | `cups.rating` |
| 5a 5d 5e | Who made it (mode) | `cups.mode` |
| 5a | date / time in the header (back-dating) | `cups.logged_at` (no edit UI drawn) |
| 5a | Bag | `cups.bean_id`; copies planned |
| 5a | Method ("V60 · Comandante C40") | `cups.brew_method`, `cups.grinder` (text) |
| 5a 5d | Café | `cups.place_id` → `places` |
| 5a 5d | Drink | `cups.drink_type` |
| 5a 5e | Product (brand · name) | `cups.product_id` → `products` |
| 5a 5e | Package ("Can · 185 ml") | `products.container`, `products.volume_ml` |
| 5a 5e | Package detail "Chilled, unsweetened" | **none** (display copy, or product attributes; unclear) |
| 5e | Bought at | `cups.bought_at_place_id` |
| 5e | price "¥180" | none, **by design** (No price, D-15) |
| 5a 5d 5e | photo | `cups.photo_uri` |
| 5b | four axes | **none** → `axis_*` planned |
| 5b | flavour tags | **none** → `cups.flavours` planned |
| 5b | My words | `cups.note` |
| 5d | "Keep as draft" ("held as a draft until you finish") | **none**: a draft has no rating, but `rating` is NOT NULL, and there is no draft table or flag |
| 8e | "Log a cup with this plan" (28 clicks, 92°, 1:16) | `grind_setting`, `water_temp_c`, `ratio` (V1.5 columns, no UI in V1) |

**Bags (`beans`)**

| screen | input | stored in |
|---|---|---|
| 3c 3g | Bean name / Roaster | `name` / `roaster` |
| 3c 3g | Roast level | `roast_level` (4 steps planned) |
| 3c 3g | Origin / Region / Process (forms planned) | `origin` / `region` / `process` |
| 3c 3g | Photo | **none** (planned) |
| 3c 3g | Roasted on | **none** → `roasted_at` planned |
| 3c 3g | Size | **none** (planned) |
| 3c / 3g | "Open this bag" / Opened on | `opened_at` |
| 3c | "Use" (reuse a past bag) | a new row from an old one |
| 3d | Finish bag | **none**: no finished state. 3f's "Mar 2 → Mar 21" needs a finish date, and the 5-slot cap counts unfinished bags |
| 3f | Reopen bag | **none** (clears the finish state) |
| 3g | Delete this bag | row delete (after the copies, `gaps.md` 18) |

**Gear: no table at all**

| screen | input | stored in |
|---|---|---|
| 3a | category tabs, catalogue search, multi-select (cap 8), "Not listed — add your own" | **none** |
| 3b | the list itself, "Default" badge | **none** ("used in N cups" can be derived from `cups.brew_method` / `grinder` text) |
| 3e | photo, Name, Category, Maker, Added on, My settings note, My default grinder, Remove | **none** |
| 5a | "Your default brewer" pre-fill | **none** (needs the default) |
| 8c | "Pick what you own now" (generic: Pour-over dripper, Hand grinder, …; up to 3) | **none** (becomes the gear shelf) |

**Profile, settings, words, notifications, search**

| screen | input | stored in |
|---|---|---|
| 6d | photo, Display name (24), How I brew | **none** |
| 8g | Reset my taste DNA ("cups and notes are never deleted") | **none** (needs a reset point) |
| 8h | Add word, rename, merge, Clean up | **not built** (2026-10-31: its premise doesn't hold; see "My words and 8h") |
| 8i | Morning reminder, time, days; Updates & notices; Brewing tips; Bag going stale | **none** |
| 8m | App language / Follow my phone | **none** |
| 7a 7b | read state, Mark all read (and the items themselves, kept 60 days) | **none** |
| 8l | recent searches | **none** |
| 8e | "Not for me" (dismiss a suggestion) | **none** |
| 8e | "Add bag to my beans" | a new `beans` row |
| 8j | topic, message, screenshot, include version, reply email | sent, not stored; **the sending path is undefined** |
| 2a 2b 3f 8l | filters, sort, group, search scope | screen state; whether to remember them is undecided |

**Derived, no storage needed**:
- counts, streak, "Logging since", "used in N cups", slots left, "stale", freshness day, Taste DNA;
- its shifts ("shifted 4 days ago", 5c's "where it sat before") can be recomputed as of a date from cups, as long as the arithmetic is fixed. If it changes (e.g. a new rating weight), past shifts move. That is a call for later.

**The migration as now known** (in addition to the planned items above):
- a finish state on bags;
- a gear table;
- profile and settings storage;
- notification read state;
- recent searches;
- Try next dismissals;
- a draft form of a cup.

Which of these are V1 is open (report 2026-10-10).

**Audit addendum (2026-10-10)**: the mock file holds 40 boards. The 31 above are the shipped screens; these were outside them:

| screen | input | stored in |
|---|---|---|
| **2c Record (one cup)** | none; read-only. Its buttons: back, **edit** (pencil; destination not drawn), share | — |
| 2c | shows "day 7 when brewed" | derived from the cup's copied `roasted_at` + `logged_at` (supports copying the date) |
| 2c | shows "My default brewer, **22 clicks**" | `grind_setting`, which has **no input** in 5a; 3e's settings note is free text ("22 clicks for V60, 18 for AeroPress"), so parsing it is fragile. Open |
| 6b | How adventurous (Safe / Stretch / Surprise), Export CSV, Backup | none; outside the loop |
| 6c 8b 8k | reminders summary, language, sign-in, account, delete account | none; outside the loop |
| 1a 8a 9a 9b | welcome / alternative home, no inputs | — |

### V1 migration scope (decided 2026-10-10)

**Test**: is it needed for the capture → Taste DNA loop to run? Not "is the screen in V1".

**In**:
- a. Cups: the four axes and the flavour tags.
- b. The cup copies of bag details, `roasted_at`, the 4-step roast level, `anaerobic`, and `other` dropped.
- c. Bags: photo, roast date, size, and **the finished state with its date**. The 5-slot cap counts open bags; full slots would stop capture.
- d. **The gear table, whole.** 5a pre-fills the default brewer and 8c's first setup picks gear; without stored gear every cup is typed by hand, and "15 seconds a cup" fails. 3a / 3b / 3e can be built later; the table and 5a's read of it are V1.

**Out**:
- e. Drafts (5d "Keep as draft"): an exception path, designed once the main path runs. **But `cups.rating` becomes nullable in this migration**, because a draft has no rating; dropping NOT NULL later costs more. Taste DNA already ignores unrated cups (8g).
- f. Profile (6d), settings (8g 8i 8m), notification read state, recent searches: outside the loop, V1.5+.
- g. Remembered filters / sort (2a 2b 3f 8l): **not stored**, decided. Each launch starts from the defaults. No columns.
- h. 8j's sending path: outside the loop, but the screen is not built until it is defined (`todo.md`).

### capture → Taste DNA, end to end (checked 2026-10-10, scope a–d)

| step | data | stored in (a–d) |
|---|---|---|
| 8n first setup 1/3 | how you take your coffee | **nowhere**, see finding 3 |
| 8c first setup 2/3 | gear picks (generic: "Pour-over dripper", "Hand grinder") | gear table (d) |
| 8o first setup 3/3 | first bag: name (roaster, roast date optional) | `beans` (b, c) |
| 8c | "I mostly drink out" | **nowhere**, see finding 2 |
| 3c add a bag | name, roaster, roast level, roast date, size, photo, opened | `beans` (b, c) |
| 5a | date / time, rating, mode | `logged_at`, `rating`, `mode` |
| 5a | Bag pre-filled, with "day 7, drink now" | `bean_id` + copies (b); the day from `roasted_at` |
| 5a | Method pre-filled "Your default brewer" | the gear table's default (d) → `brew_method` / `grinder` text |
| 5a | Café / Drink / Product / Bought at / photo | `places` / `drink_type` / `products` / `bought_at_place_id` / `photo_uri` |
| 5b | four axes, flavour tags, My words | `axis_*` (a), `flavours` (a), `note` |
| 5b | flavour suggestions (bundled, history, the bag's notes) | code; history from `cups.flavours`; `beans.notes` |
| Save → 5c | "pushed you brighter", the ghost / delta, "4 of 5 cups" | derived: Taste DNA as of before / after this cup |
| Taste DNA (1b 4a 4b 6a 8f) | ratings (unrated ignored), recency, axes, matched words, lock-in at 10 | `rating`, `logged_at`, `axis_*`, `note` + the bundled word map |
| 2c the cup again | everything above, "day 7 when brewed" | as above |
| 3d → 3f finish | slots | the finished state (c) |

**V1 settings: exactly two, in one place (decided 2026-10-10)**. They live together, e.g. a single-row `settings` table:

| setting | from | read | effect |
|---|---|---|---|
| "I mostly drink out" | 8c | **once**: the first cup's default mode (Barista) | from the 2nd cup on, the last cup's mode is the default, so the setting stops mattering |
| "How do you take your coffee?" (Black / With milk / Depends on the day) | 8n | **every cup** | orders 5b's tasting-note suggestions |

- The second is read for good, so it should be changeable. V1 has no settings screen (`gaps.md` 22).
- It needs the bundled flavour words to carry a group ("acidity / origin" vs "body / sweetness"); proposal in `components.md`, to be decided. Whether it also orders the axes (C-1) is open; the scope is fixed after that.

**Result**: with a–d, every value on the path has a column, except these findings:
1. **Cups should reference their gear as well as copy it.**
   - 3e says "Edits apply to the 2 cups already logged with it" (option B), and 3b shows "used in N cups". Matching by name text breaks on a rename or two items with one name.
   - So add `brewer_id` / `grinder_id` references to cups, with the text kept as the copy: the same shape as bags.
   - This is part of d.
2. **8c's "I mostly drink out"** has nowhere to go under a–d.
   - Its likely job is the first cup's default mode (Barista); later cups take the last cup's mode.
   - Either store one setting for it, or treat the choice as "no gear" and default the first cup to I made it.
3. ~~8c's other two steps are not drawn.~~ **Drawn 2026-10-10 as 8n and 8o:**
   - **8o** (3/3, first bag: Bean name; Roaster and Roasted on optional) → `beans` (b, c). Covered.
   - **8n** (1/3, "How do you take your coffee?": Black / With milk / Depends on the day) **"sets which tasting notes show first when you log a cup"**. It is **a new input with nowhere to go** under a–d: one setting. It changes 5b's ordering, not whether the loop runs.
   - **Decided 2026-10-10: stored in V1.** History has no first cups, and the first cups are exactly where this setting should work. Asking it in first setup and then ignoring it would be the worst form.
4. 2c's "22 clicks": see the addendum (open).

### The tasting note has no columns yet (found 2026-10-09; priority)
5b's input has nowhere to go except "My words", so building 5b first would let a user enter a note that is not kept. Proposal:

| data | today | proposal |
|---|---|---|
| **My words** (free text) | `cups.note` exists ("the tasting note") | keep `note`. It is stored as written and never rewritten (see words below) |
| **flavour tags** (up to 5) | **no column** | `cups.flavours TEXT NOT NULL DEFAULT '[]'`: a JSON array of the **words themselves**, in the order chosen, `CHECK (json_valid(flavours) AND json_type(flavours) = 'array' AND json_array_length(flavours) <= 5)` |
| **the four axes** | **no columns** | `axis_acidity`, `axis_body`, `axis_roast`, `axis_sweetness`: `INTEGER NULL`, `CHECK (… BETWEEN 0 AND 100)`. Points on the 5 steps; `NULL` = not noted (§9). Keys as `src/constants/tasteAxes.js` |

- **Why an array, not a join table**: at most 5 per cup, read with the cup. The bundled list lives in code, and history (frequency order) is a `json_each` over cups: hundreds to thousands of rows. Same reasoning as `beans.notes`.
- **Why the words, not word ids**:
  - Flavours have **no master table and no rename UI**. (8h's rename / merge was for *My words*, a different list; 8h is not built, 2026-10-31.)
  - Storing the text keeps a cup the fact it was, as with the bag copies.
  - If renaming a flavour is ever wanted, it is an explicit rewrite at that moment (as bag edits are), never a reference.
  - **Localisation (recorded 2026-11-06, Uryu):** translating the bundled flavour tags needs a move to storing them by id, or the bundled tags are not translated. Stored as text, a translated tag misses the word → axis map (matched by string) and the picker lists both the English and the translated tag. The bundled drink names (`BUNDLED_DRINKS`, stored as text in `cups.drink_type`) are the same. Moving later means a data migration; decided when the release build's localisation starts (`v1-status.md`).
- **My words and 8h (decided 2026-10-31, Uryu): 8h is not built, and My words never shape Taste DNA.**
  - 8h counts, renames and merges words a user writes again and again. Uryu's My words are free memos, close to a diary (brewing reminders, things beyond taste), with no words used over and over. Its premise doesn't hold: this is not "later", it is "not this app's".
  - Describing taste is the flavour tags' job: picked from a finite set, so they repeat and can be counted (8f's "Flavours I pick most"). My words is the free space beside them. The split was there from the start.
  - So no merge table, no word extraction, no "Read my words" setting. `cups.note` stays as typed: written on 5b, read in full on 2c, found by search's Words.

### Cups copy their bag's details at logging
- When a cup is logged, the bag's details are **copied onto the cup** and stored there. `bean_id` stays as a reference, but **display and Taste DNA read the cup's copies**.
- **Why**:
  - It matches gear, which a cup already stores as text (`grinder`).
  - A cup is a fact that happened: that day, that coffee. A reference would let a later edit of the bag rewrite past cups, and a delete strip them (`ON DELETE SET NULL`).
  - In a local-first app the records are the only asset, so they must not depend on a foreign-key chain.
- **Copied** (decided 2026-10-09):
  - `name`, `roaster`, `origin`, `region`, `process`, `roast_level`;
  - **`roasted_at`**: the date itself, never the day count. "Day N" is computed for display. The date cannot be recovered once lost, and how a cup's rating relates to the bean's age is a future input for Taste DNA (it has recency decay).
- **Not copied**:
  - `opened_at`, size and photo: they describe the bag, not the cup;
  - **`notes`**: the bag's printed flavour text, not something that happened in the cup. What the user tasted lives in the cup's flavour tags and My words. Copying the label's text in would put "what I entered" and "what the bag said" in one place, the same mixing of sources §1's brown / neutral rule forbids.
- **Editing a bag (decided 2026-10-09, option B)**: on Save, 3e / 3g also rewrite **the copied fields** on the cups already logged from it, as their footers say ("Edits apply to the N cups already logged").
  - Conditions: the footer note stays on screen, with the real count, **and says which fields sync** (wording decided later) (seeing how many cups change is what makes B acceptable); only copied fields sync (opening date, size and photo were never copied).
  - **B is an explicit rewrite at edit time, not a live reference.** Do not "simplify" it back to reading the bag through `bean_id`: a reference would also let a delete strip cups, and would make every edit silent.
  - Deleting a bag rewrites nothing (decided).
- **`beans.notes`: kept, with one recorded use (2026-10-09)**:
  - It is the bag's printed flavours (Jasmine, White peach, Black tea), the same vocabulary as 5b's flavour tags. So when a cup is logged from that bag, its notes can be **the first flavour suggestions**: more precise than the bundled list or history, and with no backend (`todo.md` V1 candidate).
  - Whether Try Next also uses it is a V2 call.
  - **No form fills it yet** (3c / 3g need a field, built only if that use is adopted). Until then it is a kept column with a stated purpose, not a dead one.
  - It is never copied to cups (decided).
- **Not the same thing**: 5b's flavour tags are per cup and have **no column yet** (the tasting note is not saved).

### Bag fields: the forms and the table disagree
| field | 3c (new bag) | 3g (edit bag) | `beans` |
|---|---|---|---|
| Bean name | yes | yes | `name` |
| Roaster | yes | yes | `roaster` |
| Roast level | Light / Medium / Dark | same | `roast_level`, 4 values (2026-10-09); **UI since 2026-11-15**: a Roast level row in Details under Roaster (3c and 19a), opening 31g's sheet of four; blank = not recorded, Clear empties it (drift D-73) |
| Roasted on | yes | yes | **missing** |
| Opened on | set by "Open this bag" | yes | `opened_at` |
| Size | yes | yes | **missing** |
| Photo | yes | yes | **missing** |
| Origin / region / process | — | — | present, but no form asks for them (Try Next inputs) |
| notes (flavour tags) | — | — | present, no form |

- **Roast level vs the Roast axis (2026-10-09): two different data.** *(The Roast axis was removed on 2026-11-13: "Roast is not a taste axis", above. The point stands: the bag's claim and what was tasted are different data.)*
  - The bag's `roast_level` is **transcribed from the bag**: what the roaster calls it. 3c's form copies the label ("Shoot the bag", Roasted on, Size).
  - The cup's Roast axis (5b, five steps) is **what the user perceived**.
  - 5b starts every axis empty ("Drag only what you noticed"), so the bag never pre-fills the axis, and no scale mapping is needed.
  - A gap between them is information (a "Medium" that always reads dark to this person), not a conflict to remove. The axis stays at five steps like the other three.
  - The table's 6 values + other (`light` · `medium-light` · `medium` · `medium-dark` · `dark` · `other`) were set when this model was written, on the belief that "the mocks define no scale". 3c / 3g do: Light / Medium / Dark.
- **The bag's roast level becomes 4 steps + unset (decided 2026-10-09)**: `light` · `medium` · `medium-dark` · `dark`, `NULL` = unset. 3c / 3g's forms gain "Medium-dark".
  - **The asymmetry is deliberate. Do not "complete" it with medium-light.**
  - Medium-dark (中深煎り) is a standard class on Japanese labels: 浅 / 中 / 中深 / 深. With 3 steps those bags cannot be transcribed.
  - 6 steps would be false precision: roasters' granularity differs, so finer steps do not make bags more comparable.
  - A symmetric 5 would match the Roast axis's 5 and invite "set both the same", erasing the difference that is the information. An uneven 4 shows by its shape that these are two scales.
  - `other` is dropped (proposal 2026-10-09). A label that does not map is left unset; `other` gives Try Next nothing to compare.
  - **Four is deliberate — reaffirmed 2026-11-13 (Uryu), do not "fix" it to six.** Round 29's brief and board 31g's picker said six; that came from this file's stale table, not from the schema. The reason is not only "no migration": `roast_level` exists to be matched on by Try Next, and light → dark is an ordered scale with a distance along it. `other` has no position on that scale and would need special-casing in every calculation. A bag printing something that fits none of the four is left blank: blank means "not recorded", which is honest; `other` would mean "recorded, but unusable".
- **Process: `anaerobic` is added (decided 2026-10-09)**, giving `washed` · `natural` · `honey` · `anaerobic`, `NULL` = unset or unknown. `other` is dropped too (proposal), for the same reason.
- **Roast date**: freshness is counted from it in 3g ("Recounted from the roast date"), and the meter's peak band fits degassing. 8i's "Bag going stale — around day 21 after opening" counts from opening. So **both dates are needed** (`gaps.md` 8).

---

## Migration 4 (decided 2026-10-14, built 2026-10-15)

Comes with Packaged's product-name input (design-missing.md 6). **One cups rebuild** (SQLite can't drop a column with a foreign key), doing all of:
- **add `cups.product_name`** (TEXT, nullable): the packaged cup's name as typed, brand included ("BOSS Black"). No separate brand field (Design Round 7);
- **drop `cups.product_id` and the `products` table.** Today `products` is written by nothing but the dev seed (brand NOT NULL, no screen enters one). If a brand is ever needed, add a column to cups — do not revive the table;
- **move the dev seed's one packaged cup** to `product_name` ("Boss Craft Black").

Readers to switch to `cups.product_name` (all of them; check none is left):
- 2c's Product row (`CupRecordScreen`);
- titles in Records, 2c and Home's recent rows — all through `cupTitle()` in `constants/cups.js`, so one place;
- 5a's Packaged fields (`RecordCoffeeScreen`; hidden since 2026-10-14 until the input exists);
- 5b's summary (`TastingNoteScreen`);
- `getCup` / `listCups` (the products join) and `NewCup.productId` / `RecordDraft`.

## Migration 5 · search history (built 2026-10-28)

Design Round 15 (Search, 18a) brings back "Recent searches", which Round 10, 22 had left out of V1. It is the one thing about a search that is kept; the sort and 2a's view still are not (scope g).
- **`search_history`** (`id`, `term` TEXT, `searched_at` INTEGER): the terms typed, one row per term ignoring case. A term searched again moves to the top with its new spelling. Only the last 5 are kept (`addSearchTerm`); "Clear" deletes every row at once, with no confirm.
- A term is kept when it is searched: the keyboard's Search, a term row, a recent search or a flavour chip. A Kind or Rating block is a filter, not a term, and is not kept.
- No new lookups needed a migration: cups by bag and by gear read `bag_id` / `brewer_id` / `grinder_id`, now in `listCups`; the flavour chips count `flavours` in memory.

---

## Freshness (decided 2026-10-14)

**These windows are a reference, not a prediction.** The real drinking window depends on the roast level, the packaging (a valve or not), storage temperature, the brew method, and whole bean vs ground — none of which the app knows. The app takes the industry's most-used ranges and shows them **as a guide**, to the user too.

**A best-before date is a quality guarantee, not a flavour peak (recorded 2026-11-11, Uryu's dogfood).** Supermarket beans print only a best-before date (賞味期限), no roast date. A best-before date can't be turned back into a roast date: makers set it anywhere from 3 months to 2 years after roasting. So a bag can carry two different clocks, and they say different things:
- **From the roast date** (the windows above): a guide to the flavour peak — "Day N", resting / drink now / past peak, the bar and its peak band.
- **From a best-before date**: only what the maker guarantees — how many days are left until that date, and whether it has passed. Nothing about the peak.
- **What the app must not say of a bag without a roast date**: "drink now", "resting", "past peak", "Day N", or a peak band. Best-before is not a peak, and the app doesn't know the roast.
- Both dates may be on one bag (some specialty roasters print both). Stored, shown and notified as below (Design Round 27, answered 2026-11-11).

The numbers live in one constant, `FRESHNESS_TUNING` (`src/data/freshness.ts`), tunable later like `DNA_TUNING`.

- **Counted from the roast date**, not opening: degassing starts at the roast; 3g says "Recounted from the roast date"; and two bags side by side share one "today".
- **Three states**:
  | state | days since roast | why |
  |---|---|---|
  | resting | 0–6 | |
  | drink now | 7–21 | "from a week after roasting" and "up to three weeks" are the most widely used guides (roasters' bags, SCA-style consumer material) |
  | past peak | 22+ | |
- **The bar is 42 days** (twice the window), so the peak band is 7/42–21/42 = 17%–50% (the mock draws 17%–52%; the look doesn't change). Past 42 the bar stays full and the state stays past peak. 42 is a display choice (how much of past peak to show), not science.
- **One window for every roast level.** Light roasts rest longer, dark ones open and fade sooner, and bags have a 4-step roast level, but the level is the roaster's own claim with uneven granularity: moving the window on it would look more precise without being better founded. One rule is better. **A per-level window is V1.5.**
- **No roast date** (it's optional): no "Day N", no state, no bar — only the name and roaster.
- **Past peak ≠ stale.**
  - **past peak** = 22+ days since **roasting** (advances even unopened);
  - **stale** = 21+ days since **opening** (oxidation once open; 8i "Bag going stale — around day 21 after opening", 6a "1 stale").
  - A bag can be both.
- **Stale looks at the opening date only (2026-11-11, Uryu).** It does not depend on whether the bag has a roast date, a best-before date, both or neither: every opened, unfinished bag goes stale on day 21 after opening. A sealed bag is never stale. `STALE_AFTER_DAYS` and `staleOf()` (`src/data/freshness.ts`). Built for V1: 6c's notification switch and 6a's "· 1 stale" (counted whether the switch is on or not, Round 26 C3).

### Best-before (decided 2026-11-11, Uryu)

- **`bags.best_before`** (migration 9): a local midnight, like `roasted_at`. Nullable; every bag from before migration 9 has none, and nothing changes for it.
- **Both dates may be stored.** Neither replaces the other.
- **Shown**: with a roast date, the roast clock above (Day N, state, bar) — it says more. Best-before alone: days left until it, or that it has passed, as text. **No bar**: the bags have no purchase date to measure from, and a bar months long would be an empty track. `bestBeforeOf()` (`src/data/freshness.ts`).
- **Sealed**: best-before is the maker's guarantee for the sealed bag, so its clock runs before opening. "Clock starts when opened" is true of the roast clock only: a sealed best-before bag reads "Sealed · best before Oct 1" (Design Round 27 C1).
- **Not copied onto cups.** `bean_roasted_at` is copied for 2c's "day 7 when brewed" and the CSV's Roast day; a best-before date says nothing about how a cup tasted. The CSV did not grow for it (27 columns then; 29 since migration 11's five axes). One side effect: `gaps.md` 37.
- **Input** (Design Round 27 B1 / B2): 3c asks for "Date on the bag", one date and its kind (Roasted on | Best before, switched in the date sheet, which remembers the last kind: `device.bag_date_kind`, migration 10). 19a always shows Roasted on and Best before; the second date is added there. A best-before date may be either side of today, never before the roast.
- **Words** (Round 27 B2 / B3, 29b / 29c): one rule, a best-before bag says its date, never a state. The calendar glyph and text.muted; "passed" in text.secondary, never a warning. All in `src/constants/bagDates.js`. Home orders: date passed and past peak, drink now, best-before by nearest date, resting, neither, sealed.
- **Notifications** (6c's "Bag reminders" switch covers both; 8i folded into 6c, Design Round 26 B1, renamed in Round 27 C3):
  - **stale**: 21 days after opening, at 9:00;
  - **best-before**: 7 days before the date (`BEST_BEFORE_WARN_DAYS`), at 9:00, **sealed or open**; "‹Bag›, best before ‹Oct 1›" (Round 27 C2);
  - none for a finished bag, none whose moment has passed;
  - if both fall within 3 days of each other, only the earlier one is sent;
  - bags due the same morning share one notification of each kind ("2 bags open 3 weeks", Design Round 26 C2); a tap opens the bag's page, or My beans for several;
  - planned by `planBagReminders()`, worded by `reminderText()` (`src/data/bagReminders.ts`).

---

## No price

**There is no price column anywhere, deliberately.** A hand-entered price is always partial: people skip it, round it, or forget it for some cups. Partial price data cannot support spend reporting, because any total built on it is wrong in an unknown direction. Meanwhile, collecting it still costs UI space and user attention on every log.

So the model leaves price out rather than half-collect it. Do not reintroduce it as an obvious-looking addition. A spend feature needs a complete source (receipts, payment integration), not a free-text field.

UI consequence: 5e's "Bought at" row shows the store name only. The mock's right-aligned "¥180" is dropped (`drift.md` D-15).

---

## Dev seed

`src/data/dev/seed.ts` holds three cups, one per mode, every value taken from the mocks: 2a's three April records, enriched with 5a and 5e. Driver-agnostic SQL, so `check:schema` runs it under node:sqlite and a development database can run it under expo-sqlite.

**Corrected 2026-10-15**: "never imported by the app" was wrong. `DatabaseProvider` wrote the reference rows (bags, gear, places) in every dev build **whenever `bags` was empty** — not only on a first run, so a wiped database got them back on the next launch. It is now **opt-in**: only with `EXPO_PUBLIC_DEV_SEED=1 npx expo start`. A normal `npx expo start` (dogfood on the dev client) never seeds. The seed's cups are only run by `check:schema`. Production builds drop the module (it is required inside the `__DEV__` branch). The seed itself stays, for development.

## Editing a cup (decided 2026-10-11)

- **Editable**: the bag, the gear, the date and time, My words; Barista / Packaged fields (café, drink, product, where bought).
- **Not editable**: the rating, the four axes, the flavours (Taste DNA's input).
- **Why**: if the rating, axes or flavours could change while each cup's stored `dna_change` stayed as it was, **the history would become false**: "Moved 6 points brighter" would describe inputs the cup no longer has. Replaying every later `dna_change` would be technically possible (migration 3 does it), but then a change the user has already seen would turn into another number. Either way the record stops being true, so the inputs are not editable. **Deleting is different**: the cup's `dna_change` goes with it, so nothing false remains.
- **A known mismatch, not a bug**: the sum of every cup's stored change does not equal today's profile. The profile is computed on read (with today's decay); each `dna_change` is a snapshot at its save. No screen shows both side by side. **Do not "fix" the sums.**
- **Date limits (decided 2026-10-11)**: never in the future (a future cup is silently left out of the profile until that time, which looks like a lost record), and never before the bag's roast date when the bag has one. With no roast date there is no lower bound; "day N" is shown only when a roast date exists, and never when N would be negative (a guard, since the bag or its roast date can change later).
- **Delete this cup (decided 2026-10-11)**: on the edit screen, confirmed in a bottom sheet; the cup's `dna_change` is deleted with it, other cups' history is untouched.
