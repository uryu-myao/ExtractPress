# MoreCoffee — Structural TODOs

Moves and follow-ups that are neither drift (a design value to correct) nor a design gap. Each item says what is temporary and what has to be re-checked when it is resolved.

## ~~T-1~~ · Move Tasting note (5b) into the Record overlay — logged 2026-10-06, **done 2026-10-07**

**Done**: Try next is its placeholder again. 5b is step 2 of the Record sheet, opened by "Add tasting note" (push from the right, `motion.expand`) with Back returning to step 1. The bar padding is gone (its foot is `max(safe area, layout.screen.bottom)`). Re-checked inside the sheet: the collapse behaves the same (`design-system.md` §9 Header collapse). The history below is kept.

**Now**: `TastingNoteScreen` stands in for the Try next tab (`src/screens/index.js`), **for verification only**. In the tab pager its header collapse and the bottom bar's hide / reveal can both be checked.

**Target**: Record coffee → 5b inside the Record overlay, as step 2 of 2 (back returns to step 1).

**To revert the stand-in**: set `tryNext` back to `TryNextPlaceholder` in `src/screens/index.js` and drop the `TastingNoteScreen` import. Also drop `TastingNoteScreen`'s bottom padding for the bar (`layout.empty.block`): the overlay covers the bar, and 5b's own foot is `layout.screen.bottom`.

**Re-check after the move**: the header collapse inside the overlay. Everything verified so far was outside a modal: the overlay has no ScrollChromeContext, and its own slide-up transform sits above the collapse.

## T-2 · Flavour tags: Search opens nothing yet — logged 2026-10-08

**Now**: when the flavour tags are built, their **Search** opener is pressable (button role, press feedback) but **does nothing**.

**Target** (decided 2026-10-08): Search opens a bottom sheet with a search field and a candidate list. A query with no match offers **Add "xxx"**, which adds a new flavour (the same way out as typing a café by hand when MapKit has no match).

**Why it waits**: the sheet (component #25) and the search field (#24) are not built. The order was changed for this:
1. flavour tags (the tags themselves; Search inert);
2. search field / bottom sheet;
3. wire Search to the sheet.

**Re-check when wired**: at the selection limit Search is locked with the options (§1 Selection limit).

## T-4 · 5a's "Add a bag" / "Add gear" lead nowhere yet — logged 2026-10-10

**Now (5a stage 1)**: with no bag or no gear, 5a's rows show "Add a bag" / "Add gear" without a required mark (§1 Required marks), and pressing them does nothing. 3c (add a bag) and 3a (add gear) are not built.

**Consequence**: someone with no bag (8o skipped) has no way to register one, so every cup they log has no bean details. Taste DNA's axes still work, but Try next and the bean side do not.

**Target**: the rows open 3c / 3a. Priority: see the 5a stage plan.

**Closed 2026-10-11 (stage 3)**: the picker opens from 5a's Bag / Method rows, with "Add a bag" / "Add gear" in it, so 3c / 3a are reachable at any time.

**Update 2026-10-10 (stage 2)**: "Add a bag" now opens 3c (minimal). **But 3c is reachable only while no bag is open.** With one open bag, 5a pre-fills it, and the Bag row (a picker, stage 3) does nothing, so **a second bag cannot be added** until 3d's "Add a bag" or the picker exists. The 5-slot limit state is therefore not reachable in the app yet. 3a (minimal) is built the same way (2026-10-10); its limit was checked by seeding 7 gear, and 3c's by adding 5 open bags while 5a showed "Add a bag".

## V1 candidates

- **The bag's printed flavours as the first flavour suggestions** (2026-10-09).
  - When a cup is logged from a bag, offer that bag's `notes` (the flavours printed on it: Jasmine, White peach, Black tea) first among 5b's flavour suggestions, ahead of history and the bundled list.
  - They are the words on the bag being brewed right now, so the best guess; local, no backend.
  - Needs a notes field in 3c / 3g, not built until this is adopted (`data-model.md` `beans.notes`).
  - Decide once the flavour tags work.

## T-3 · 8j Send feedback: no sending path — logged 2026-10-10

8j's form (topic, message, screenshot, app version, reply email) has nowhere to send to. Mail composer, a form endpoint and a backend are all undecided. Outside the capture loop. **Do not build the screen until the path is defined.**

## V2 candidates

Out of V1's scope (the capture → Taste DNA loop only). Kept so the idea is not lost; treated like Try next and Atlas.

- **Filter Records by a taste attribute** (2026-10-07): tapping 6a's "Acidity high" or 8d's "Blackcurrant" would lead to the records with that attribute. No mock draws the destination, and 8l's search covers words / beans / gear / rating, not attributes. It would be a new screen, so it is not built in V1. The attribute tags stay display-only (`design-system.md` §1 Tap affordance).

## T-5. Roast date ≤ opened date, once 3g edits both (recorded 2026-10-10)
**Now**: 3c sets the opened date to today, and Roasted on's picker stops at today (`maximumDate`), so roasted ≤ opened holds by itself.
**When 3g can edit the roast and opened dates separately**: the roast date's maximum becomes the opened date (and the opened date's minimum the roast date).

## T-6. Check §1 against the code at the final polish (recorded 2026-10-10)
5b's "5 of 5" did not turn accent at the limit although §1 says so (fixed 2026-10-10). Before release, go through §1 rule by rule and confirm each is implemented.

**Pass 1, 2026-10-20** (live code only; the retired screens left out). Grepped where a rule is mechanical, read where it is behaviour.

Holds: Shape (no radius on containers; the two radii are the axis dot and the star's press disc, both radial), border widths and styles, hard shadows only, two families, no 400, no italics, motion only through `motion.*`, press never by opacity (the opacity uses are fades), header collapse (controls stay, information fades), warning haptic on 5b's locked Search, 3c's Open / Add without opening when full, 3a's Save 0 items; selection haptic on StarRating and the axis; 5b's limit (accent count, light impact once, locked hint); disabled markers `border.muted` (CheckboxList, RadioList); `state.pressed.row` on every whole row (sheets go through RadioList); a screen-reader role on every Pressable; row chevrons (RecordRow).

Written but not built:
1. ~~**3a's selection limit (8)**~~ **fixed 2026-10-20**: no light impact when the cap is reached, and the locked rows carry no hint ("Limit reached — deselect one to choose another"). 5b has both (RecordDraft, TastingNoteScreen); CheckboxList has neither. Fix: AddGearScreen's light impact at the cap; CheckboxList's `lockedHint` (§1's line by default, so 5b's search sheet rows get it too; "No slots left." when a full shelf leaves nothing to deselect).
2. ~~**Bare text actions don't scale on press**~~ **fixed 2026-10-20**: 5d's "Go to first" (RecordCoffeeScreen) and 3f's "Reopen bag" (FinishedBagsScreen) are Pressables around `inlineAction` text with no feedback. §1 Pressed: surface-less → scale. `Button variant="text"` already does it. Fix: both now use the new base `InlineAction` (scales over `motion.press`).

Spec questions (not code), **answered by Design 2026-10-20** (`design-response-next.md`, T-6 pass 1 — reply):
3. ~~**3a's count "turns accent at the limit"**~~ **(a): the rule is for inline counts, not header stats.** the compact header's stat numeral is always `displaySm` accent, so the rule cannot show there. Design: drop it for header stats, or give the stat an off-limit colour.
4. ~~**Text action colour contradicts itself**~~ **Ink wins; InlineAction is ink, `color.text.link` removed.** §1 Tap affordance says text actions are ink; §3 (`text.inlineAction`) pairs them with `color.text.link` (blue), and the code follows §3. Which wins?
5. ~~**5b's locked hint words**~~ **Meaning, not copy; 5b's line stays.** ("Limit reached, 5 of 5. Deselect a flavour to choose another.") differ from §1's ("Limit reached — deselect one to choose another"). Fine as long as §1's is read as the meaning, not the copy.

Not yet due (§1 says so itself): light impact on Button, FieldRow and the other pressables waits for their Step 4 spec; no spec in `components.md` turns it on yet. Focus applies nowhere on iOS.

Not covered by pass 1, to do by eye at the final polish: Colour roles value by value, and Required marks per mode.

## T-7. A failed WAL checkpoint goes unnoticed (recorded 2026-10-21)
`DatabaseProvider`'s background checkpoint (`data-model.md`, WAL and backups) fails two ways, and neither can be seen on a release build:
- **It throws** (I/O error, closed database): caught and sent to `console.error`, which a release build shows to no one.
- **It is busy** (another statement holds the database): `PRAGMA wal_checkpoint` does not throw. It returns a row (`busy`, `log`, `checkpointed`) with `busy = 1`, and `execAsync` throws that row away. Nothing is logged at all.

The app must not stop either way: the next background tries again.

**Done 2026-10-21, narrowed**: the row is read (`getFirstAsync`), and `busy = 1` goes to `console.error` like a thrown error. Nothing is written to a file or carried in the export. One failed checkpoint does no harm: the next background retries, and the backup holds `.db` and `-wal` together. Checked:
- **Can busy repeat every time? No.** One connection serves the app. No statement stays open (no `prepareAsync`, no `getEachAsync`). Saves use `withExclusiveTransactionAsync`, which opens its own connection and closes it in `finally` after a few milliseconds. Busy needs a save still running at the instant the app goes to the background.
- **What busy returns** (node:sqlite, a read left open on another connection): `{ busy: 1, log: 7, checkpointed: 7 }`, no throw. Once the read ends: `{ busy: 0, log: 0, checkpointed: 0 }`.
- **The export sees the WAL.** It reads through SQLite (`SELECT *` on the app's connection), not by copying the file, and SQLite reads include `-wal`. Same test: with 5 rows only in `-wal`, a second connection reads 5; a copy of the `.db` alone has no table at all.

## T-8. Profile's placeholder carries two interim entries (recorded 2026-10-21)
Until 6a is built, Profile's placeholder (`screens/index.js`) holds:
- **"My taste DNA"** → 8f (2026-10-21). 6a's Taste DNA card is its real entry.
- **"Export my log (JSON)"** (2026-10-20). 6b's export / backup is its real home.

**When 6a is built, move both**: 8f's entry into 6a's card, the export to wherever 6a / 6b put it. Neither may be dropped with the placeholder.

**Updated 2026-10-21 (6a's upper part)**: 8f's entry becomes 6a's Taste DNA card. The export is the only way to get the data out, so it must never be dropped. 6a's upper part has no place for it, so it moves to an interim row under 6a: 6b's own "My data / Export my cups" row, built alone (built 2026-10-21; the placeholder is gone). **When 6b is built, the export joins the rest of 6b's My data (Backup, …) in its final form.**

**Updated 2026-10-28 (CSV)**: My data now has 6b's two rows. "Export my cups" is the CSV 6b draws (`data/csv.ts`; one cup a row, 27 columns). The JSON of every table moved to 6b's **Backup** row as **"Export everything" — INTERIM**: 6b's Backup saves by itself ("Last saved today, 08:24"), and this is a manual export of everything, a different thing. It stays until the real backup is built, because it is the only way the bags' and gear's own records (size, default, finished on) get out. Label and sub line ("Export everything" / "Cups, bags and gear, as JSON") are Design's, Round 16 B8: "Back up" would promise a restore that doesn't exist.

## T-9. 8f's "What you keep saying" waits for 8h (recorded 2026-10-21) — **closed 2026-10-31: not built**
The block counts **My words** (what the user wrote; `components.md`, Words), not flavour tags (picked from a fixed set). It is not shown until 8h and My words' counts exist. Flavour tags are not a stand-in: under that heading they would pass picked category words off as the user's own words.
- **Keep for then**: tapping a word opens 8l on the Words scope with that word typed (8l is built, 2026-10-21).
- "Flavours I pick most" is its own block (Design Round 11, B; built 2026-10-23), above where this one will go. **When 8h comes**: "What you keep saying" goes under it, and each block gets its sub-heading, "From the flavour list" / "In my own words" (body.sm, `text.secondary`).
- **Closed 2026-10-31 (Uryu)**: 8h is not built (Uryu's My words are free memos, close to a diary (brewing reminders, things beyond taste), with no words used over and over), so neither is this block. "Flavours I pick most" carries what repeats. Whether it still needs Round 11's sub-heading: Design Round 18.

## T-10. Pressable blocks: one design pass (recorded 2026-10-21, Uryu) — DONE 2026-10-23
Pressable blocks and rows were each settled on their own, so the app and the boards differ: 2a's cup rows, Home's Recently sipped rows, 2c's "Feeds my taste DNA", 8l's results, 3d's cards, the shelf's Manage row; and 8f's "Last shift", a framed block that is not pressable. Uryu wants one treatment designed for all of them together.
- **Sent as**: `design-brief-next.md`, "Pressable blocks: one treatment across the app" (the inventory, board vs built, and the rules in force).
- **Answered**: Design Round 11, C (`design-response-next.md`). The chevron is the only sign a block opens something (16, `text.secondary`); 2c's › moves to the heading line's end; 8l's results drop the 2px frame and become `RecordRow`; → arrows become the chevron; Profile's Taste DNA card is the one framed pressable block.
- **Built 2026-10-23**: `component.chevron` / base `Chevron` on every row of the inventory, plus 3b's rows and 6a's My gear row; §1 Tap affordance, D-48 and D-49 updated. 8l's matched text was tried as RecordRow's `match` and dropped on device (Uryu, 2026-10-23: it read as a second badge); reported in the next brief.
- **Closed.**


## T-11. The grind setting is held back in three places (recorded 2026-10-22, planner)
Grind is not in V1, and three parts wait on it. **They move together**: whoever builds grind starts here, not by finding each one alone.
- **`cups.grind_setting`**: the column exists (a V1.5 column, `schema.ts`), with no input on 5a or 11a.
- **2c's "22 clicks"**: not shown (`data-model.md`, the addendum; open).
- **3e's "My settings note"**: not built. Its line, "Prefills the grind field when you pick this grinder", promises a field V1 doesn't have. `gear.settings_note` exists, unused.

When grind is built: the input (5a / 11a), 2c's line, and 3e's note with its prefill, in one change.

**Scope shrinks, not blocked (Uryu, 2026-11-18)**: grind stays out of V1 — the existing decision (`grind_setting`, `water_temp_c`, `ratio` have columns and no UI so V1.5's tuning has history). But **3e's My settings note is built in V1** (the 3b / 3e round): "22 clicks for V60, 18 for AeroPress" is worth having on its own, and notes written in V1 are waiting when the grind field arrives. Only its sub-line changes, to say what the note is rather than promise a prefill (drift D-81). What stays V1.5 here: the grind input, 2c's "22 clicks", and the prefill.

## T-12. Gestures still use Gesture Handler's legacy API (recorded 2026-10-24, SDK 58)

Expo SDK 58 brought react-native-gesture-handler 3, which deprecates the `Gesture.Pan()` / `Gesture.Tap()` builder API in favour of hooks (`usePanGesture`, `useTapGesture`). The builder still works in 3.x (`GestureDetector` hands legacy gestures to its legacy detector), so the upgrade kept it.

- **Where**: PushedScreen (edge swipe back), AddCoffeeOverlay (edge swipe), BottomSheet (swipe to close), AxisSlider (pan + tap, `Gesture.Exclusive`).
- **Coupled**: the sheets' lists (PickerSheet, SearchSheet, DnaInfoSheet) import `LegacyScrollView`, which takes turns with the legacy sheet swipe as before. Move them to the new `ScrollView` in the same change as BottomSheet's gesture.
- **When**: before Gesture Handler removes the builder, or with the next gesture work. One change, checked on device (each swipe, the slider, and a sheet's list scrolling against its swipe).

## T-13. A café's name is read through place_id, not copied onto the cup (recorded 2026-10-30) — **done 2026-10-31**
Bags and gear are copied onto the cup at logging (`bean_*`, `brew_method`, `grinder`): a cup is a fact, and the bag can be edited or deleted. A Barista cup's café is not: 2a / 2c / search / the CSV read `places.name` through `cups.place_id`. Inconsistent, but harmless while a places row never changes — and today none does: no screen edits or deletes a place, `placeIdFor` never renames one (a later visit under a new MapKit name keeps the stored one), and 11a's café edit points the cup at another row rather than changing a row.
- **It stops being harmless the day** a places row can be renamed (a place edit screen, or refreshing names from MapKit) or deleted (`ON DELETE SET NULL` would strip the café from every cup). Before either, copy the name onto cups (`cups.place_name`, an ALTER TABLE ADD COLUMN with a backfill from places).
- **Decision**: pending (Uryu, after the 2026-10-30 report).
- **Done 2026-10-31 (Uryu: the one exception to "a record is the fact it was")**: migration 6 adds `cups.place_name`, copied at logging and when 11a picks another café; existing cups took their place's current name once. `place_id` stays. `cups.bought_at_name` comes with it, always empty in V1 (no way to enter it), so "bought at" needs no migration later; `schema.ts` says why it is empty.

## T-14. Try next (8d / 8e): what the mocks need that V1 doesn't have (recorded 2026-10-30, read only)
Read for planning after Barista; nothing built. Full transcript of both boards: the 2026-10-30 report.
- **What is suggested**: a direction, never a product — origin + process + a brew change ("A washed Kenyan, ground coarser"; "Same bag, 2°C cooler"; "A natural process, once"). The one proper name, "Revisit Hoja Verde", is a bag from the user's own history (8l / 16c). "Add bag to my beans" means the user buys and adds it. **No bean database is needed.**
- **What it does need and V1 lacks**: a static table from origin / process to the axes ("Kenya pushes acidity further than Ethiopia"; none exists, only `BUNDLED_FLAVOURS`); My words counts ("you wrote "juicy" nine times"; T-9, 8h); water temperature and grind history (`water_temp_c`, `grind_setting`: V1.5 columns with no UI; T-11); half-star ratings ("Rated 4.5"; V1 is whole stars); 6b's "How adventurous" (Safe / Stretch / Surprise) and 6d's "How I brew" (which set its tone; 6b / 6d are not built). 8e's "Log a cup with this plan" pre-fills 28 clicks / 92° / 1:16, which 5a can't enter.
- **The 5-cup threshold has no reason left** (`taste-dna.md`, Thresholds): decide it with Try next.
- **Next**: what can be cut so a first Try next stands on V1's data.
- **Proposal 2026-11-07**: `try-next-v1.md` (what V1's data can make, thresholds per kind, no 8e). Waiting on Uryu.

## T-15. 11a's café line wants an address that isn't stored (recorded 2026-10-30, Design Round 16 B5) — **decided 2026-10-31: live**
Design: "the café line shows the short address only, with no distance or visit count". `places` has no address column (decided 2026-10-30, because no screen showed one); this answer is such a screen. Not built; 11a shows no café meta meanwhile.
- **Option 1, recommended**: migration 6, `places.address TEXT` (ALTER TABLE ADD COLUMN, nullable), written by `placeIdFor` from the map's short address when the row is created. Places typed by hand, and those stored before, have none (no line). Never updated afterwards, as the name.
- **Option 2**: look the address up live by MapKit id (`MKMapItemRequest`, iOS 18+). No schema change, but it needs the network on every 11a open and a new native call.
- **Decision (Uryu, 2026-10-31): option 2, live.** No `places.address`. Waiting on Design Round 18, B8 (11a when the address can't be fetched: not an error, the name shows, only the address is missing) before building.

## T-16. Export before the account or the bundle ID changes (recorded 2026-11-07, planner) — **closed 2026-11-08**

**Closed 2026-11-08 (planner)**: Uryu deleted the old MoreCoffee app on his iPhone and installed Extract Press (`app.smallpress.extract`). His records start from zero, which he accepted. What stays true for any later switch is the warning below: an export is not a way back into the app until the import (`import-v1.md`, in V1 since 2026-11-08) is built.

**Before** the first build signed by the paid team goes onto Uryu's iPhone, and again before the bundle ID changes with the new name: on the phone, Profile → **Export my cups** (CSV) and **Export everything** (JSON). Keep both files off the phone (Files / iCloud Drive / Mac).

> **Exporting does not make the switch safe. The files cannot be put back into the app.** They keep the records as files for Uryu to read; the app on the other side of the switch still starts empty. Don't read "we exported" as "nothing is lost" (planner, 2026-11-08).
- **Why**: whether the records survive is unknown. iOS keeps an app's data per bundle ID. A new bundle ID is a new app with an empty database. The same bundle ID signed by a different team may refuse to install over the old build until it is deleted, and deleting it deletes the records.
- **The files keep the records, not the app's state**: V1 has **no import**, so neither file can be read back into the app. Also, the JSON holds photo ids, not the photos. If the records must come back into the store build, an import has to be built first (proposed for V1, not decided: `import-v1.md`), or the switch has to keep the data container (same bundle ID, same team).
- **2026-11-08, the bundle ID changed** (`app.smallpress.extract`, `rename-plan.md`). The two simulators were exported to `~/Desktop/morecoffee-export-2026-11-08/`. Uryu's iPhone: Uryu deleted the old app and starts from zero (2026-11-08).

## T-17. Try a whole-phone iCloud restore once (recorded 2026-11-08, planner)
**When**: after Extract Press has a few cups on Uryu's iPhone, not before (the old app's records would muddy the result).
- **What**: back the phone up to iCloud, restore it (to the same phone after erasing, or to another iPhone), and check that Extract Press comes back with its cups, bags and bag photos.
- **Why**: `data-model.md` ("WAL and backups") says the database and `Documents/photos` are in the backup, and the checkpoint on going to the background leaves `extract.db` complete. **Nobody has seen it work.** The import (`import-v1.md`) will be a second way, but "it's in the backup" should not be believed without trying it.
- **Then**: if it works, the store text and the support page can say so. If not, find out why before the import becomes the only route.


## T-18. Privacy policy and support pages: they must exist before submission (recorded 2026-11-09, planner)
**Deadline: required before the December 2026 submission** (`v1-status.md`: on the store by the end of December). Not "later": without both pages the app can't be submitted. Make one page on GitHub Pages; the content below is settled, so this is only writing it down.

- **Status (2026-11-22)**: both pages are live, https://smallpress.app/extract-press/privacy and /support (`site/`, Cloudflare Workers static assets, `cd site && npx wrangler deploy`; both 200). `PRIVACY_POLICY_URL` and `SUPPORT_EMAIL` (hello@smallpress.app) are filled; `SUPPORT_URL` stays null on purpose (no row in the app; App Store Connect only). Left: the Privacy policy row checked on device, and both URLs entered on the App Store Connect record.
- **Before (in the app only)**: `src/constants/links.js` holds `PRIVACY_POLICY_URL` and `SUPPORT_URL`, both `null`, each with this TODO. While a URL is null its row is not shown (Profile's Legal block, 6c). Filling the constant is the only change needed; the row appears by itself.
- **Why it can't wait for after release**:
  - App Store Connect requires both URLs on the app record, and App Review opens them. A 404 or an "under construction" page is a rejection.
  - Guideline 5.1.1(i) also wants the privacy policy inside the app, easy to find. So the submitted build must have `PRIVACY_POLICY_URL` filled: an empty constant means no Privacy policy row, which is itself a rejection.
- **The privacy policy says** (facts about the app; they won't change for V1):
  - The records are stored only on the phone, and are never sent anywhere.
  - Photos are stored only on the phone.
  - Café search uses Apple's MapKit: the search words, and the location when it is used (to show nearby cafés first), are sent to Apple to answer the search. Location is not stored.
  - No analytics, no advertising, no tracking.
  - **Local counters are not "collection" (2026-11-17)**: Apple's definition covers data transmitted off the device. A SQLite row on the user's own phone that never leaves it triggers no disclosure, so `gear_cap_pushes` (3a's count of taps past the 8-slot gear cap, `data-model.md` "The 8-slot gear cap") changes neither the label nor the policy. Nobody needs to revisit the label for it before submission. It would change only if the count were ever sent somewhere. The policy's "never sent anywhere" stays true.
- **The support page**: a contact address on one line is enough. It can be the same site.
- **Done when**: both pages open from a phone, both constants are filled, the Privacy policy row opens its page on device, and both URLs are on the App Store Connect record.

## T-19. `InputAccessoryView` is deprecated in RN 0.88 (recorded 2026-11-27, planner)

- **Now**: Add a bag's label candidates (`src/components/LabelBar.js`, Design Turn 38) use React Native's `InputAccessoryView`. RN 0.88 marks it deprecated: it still works, with a development warning. One bar per field, looking the same, because the new architecture attaches an accessory view to the first `TextInput` with its `nativeID` only (accepted, planner 2026-11-27).
- **Trigger**: re-check at the next React Native upgrade. If it is removed, move the bar to its replacement (or a keyboard-tracking view) before upgrading.
- **Re-check after**: the bar shows on both Bean name and Roaster, nothing when there are no candidates, and a tap fills the focused field.

## T-20. The tab pager's ScrollView: its role (recorded 2026-11-28, planner)

- **Now**: `AppShell.js` keeps the three tab pages in a horizontal ScrollView with scrolling off. Since the Footer cross-dissolve (2026-11-28, `motion.tabSwitch`, `tabFade.js`) it only keeps the pages mounted and placed side by side; the active mark and the dissolve no longer read its offset.
- **Target**: decide whether the pages become a plain stack (absolutely placed, opacity only) and the ScrollView goes. A refactor, not a transition change: the dissolve's look stays as it is.
- **Re-check after**: scroll positions and collapse states kept across tabs; the dissolve, rapid taps, the active mark; Records' search closing and Home's reload after the dissolve.

## T-21. Reduce Motion: one hook, and the five things that slide (recorded 2026-11-28, planner) — before 12/10

- **Now**: only the lift (`BagLift.js`'s own `useReduceMotion`) and the notice (`Notice.js`, asked each time) follow Reduce Motion.
- **Target**: one shared hook (move BagLift's), then the five that **move**: the push transition, the Record sheet, its steps, every BottomSheet, and the in-page tabs' sliding active bar (Home's shelf, Records' search). Each falls back to a **fade**. Reduce Motion is about movement, not opacity: what already fades (the Required bar, 5c, Try next, the shelf count, the camera button) and the three height changes stay as they are. The Footer dissolve needs nothing.
- Independent of the Footer transition.

## T-22. `src/screens/ProfileScreen.js` is dead code (recorded 2026-11-28, planner)

- **Now**: unreferenced and out of the bundle; `src/screens/index.js` keeps the retired screens on disk "as the record of what the old screens did". It still holds a JS-thread scroll animation.
- **Decide**: delete it (and the other retired screens that note lists), or keep the record. No effect on the app either way.


## T-23. Gear illustrations: My gear's tiles and the gear page's placeholder (recorded 2026-12-05, Uryu)

- **Now**: a piece of gear without a photo shows the **ink block** with Design's stand-in type icon (`GearTile`, `GearIcon`: four TEMPORARY outlines, one per category, 37p) on My gear's grid and Home's shelf; the gear page (`EditGearScreen`) shows the generic `PhotoPlaceholder` cup.
- **Target**: illustrations of the gear itself: **a large picture** for the My gear list and Home's gear shelf (a free-standing object in place of the ink block) and **a small placeholder icon** for the gear page. Briefed in **round 1** (Uryu, 2026-12-05): `design/visual-assets.md` §8 **B5**, with its sizes, subjects (four required drawings by shape, five more if time) and files.
- **Then (Code)**: map each piece of gear to a drawing by its catalogue line (gear typed in has none: 42c); the large one in `GearTile` (a photo still wins), the small one in the gear page's placeholder. `GearIcon` and its tokens go if nothing else uses them.
- **Built 2026-12-09, waiting for the art** (Design Turn 41, 42a–42c): each catalogue entry has an `art` key, copied onto the gear row (`gear.art`, migration 19); 3a / 36c's rows and the shelf tile draw `gearArtOf(key)` placed by the footprint (`GearTile` `GearPicture`: photo → art → ink block). **Decided (Uryu, 2026-12-09): by shape first, by model later if there is time** (visual-assets.md D7). Each entry names its B5 shape in `gear.json` (`"shape"`, checked by `check:gear`); `gearArtOf` takes the model's own drawing if bundled, else its shape's, else none (an undrawn "if time" shape keeps the ink block, never another shape's drawing). **To drop the art in**: `assets/gear/<shape>.png` (+ @2x / @3x, transparent, 4 : 5, 160 × 200), one `require` per shape in `BY_SHAPE` (`src/constants/gearArt.js`); a model's own drawing later goes in `BY_ENTRY` under its art key. B5 now also briefs the picker's 60 × 80 thumbnail (the large drawing at 43 × 60) and Log a cup's Method sheet (43b, 2026-12-09: the large drawing whole in a 46 square, `GearThumb`; there gear with no picture of its own takes its kind's required drawing, `gearThumbArtOf`). Written-in gear still has no art: the ink block, as 42c says. **Preview on device (2026-12-09)**: the nine shapes cut out of the phase-2 concept sheets (`design/visual/delivery/phase-2/gear-shapes/`: body kept, speckle dropped, the white outline redrawn at one width), each centred on a 4 : 5 canvas (160 × 200; D9, 2026-12-10, no longer the 5 : 7 footprint), and My gear's grid is three columns of 4 : 5 tiles (`gearTile.grid`) are in `assets/gear/` as `<shape>` and `<shape>-small` @2x / @3x and wired in `gearArt.js`, each at its relative size (B5 (a)'s table, D8); the gear page shows the small one (`gearSmallArtOf`). **Done 2026-12-10**: the visual agent's files are in: the nine shapes (`gear-illustrated/`) and all twenty models (`gear-models/`, `BY_ENTRY`, each winning over its shape's).
- **Open (Uryu, 2026-12-13, on device): redraw `aeropress`** (gear-models). In My gear it reads larger and heavier than the rest. Not scaled in code (every drawing is fit to its tile at one scale; the file is the delivery's, byte for byte). Its size is B5 (a)'s (68 × 137 for 24 cm), but its line is the heaviest of the twenty: the ink line's median width is 9 px at @3x (3.0 pt) against 7–8 (2.3–2.7 pt) for the other models and 6–7 for the nine shapes. Asked: draw it a little smaller inside the canvas and bring its line to the others' weight; same file names, same canvas. Code changes nothing; re-run `npm run gen:gearbounds` when it comes in. **Done 2026-12-13**: redrawn and in: 61 × 123 (4 under the Chemex), centred, a 2.4 pt line (7 px at @3x, measured), the 4.5 white outline; the small one drawn on its own (0.9 line, 1.6 outline).
- **Re-check after**: the tile's footprint and baseline (37i, `component.gearTile`), the type icon slot's share and centre (37p) if the icon stays, the gear page's placeholder at its size, and that a gear photo still wins over the drawing.


## T-24. Coffee stats, the page behind Home's stats panel (recorded 2026-12-15, Uryu)

- **Now**: Home's stats panel is plan A (home-stats-abc: the last 30 days, All time, the mix by category; `HomeStats.js`), built without the board's › after All time (drift D-97).
- **Then**: build Coffee stats when Design delivers it, put the › back, make the panel the way in. The old panel's Bags and Cafés counts (`countBags`, `countCupCafes`) still feed 6a and may belong there.
- **Built 2026-12-16** (phase-2 coffee-stats-periods; the brief of 2026-12-16): `CoffeeStatsScreen` (ShellStack `stats`), its blocks in `StatsBlocks.js`, the cups sheet `StatsCupsSheet.js`, the rules in `src/data/coffeeStats.ts` (checked by `npm run check:stats`). Home's › is back and the panel opens it (D-97 closed). Waiting on device review; open questions in `design-brief-next.md` ("Coffee stats: questions from the build"). Bags and Cafés counts were not moved there: the brief's Most logged replaces them.
