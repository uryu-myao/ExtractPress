# Design brief — next round (collecting; not sent yet)

Items for Design's next brief, gathered as they come. Only what Design has not answered stays here: an item leaves this file in the commit that builds its answer (`ways-of-working.md`, "Before sending a brief"). Cleaned 2026-10-23: everything answered in Rounds 1–12 was removed (the items Design answered twice in Round 12 came from here). Cleaned 2026-10-28: Design's Round 15 addendum answered every item collected after Round 15.

Cleaned 2026-10-30: Round 16 (`design-brief-round-16.md`) answered every item collected since Round 15; they were built the same day.

Sent 2026-10-30: the café report went out in Round 17 (`design-brief-round-17.md`) with 8g.

Sent 2026-11-01: the photo questions, search sheets' Back / ✓, and 2b's same-name groups went out in Round 19 (`design-brief-round-19.md`).

2026-11-08: the two items below are in the Round 23 draft (`design-brief-round-23.md`, C), which waits for the planner's review before it is sent. They stay here until answered.

## 3c's photo slot is built solid, not dashed (2026-11-01; drift D-63)

3c draws the photo slot (76 square, camera and "Photo") in a 2px dashed `#6B5D55` frame. §8 keeps dashed for "empty or not started" and never for "press this", and the slot is a button (it opens the camera / library sheet, Round 19 A4), so it is built with a solid 2px ink frame on the ground colour. Once a photo is chosen, the square shows the styled copy and the title reads "Bag photo" (ours). Confirm, or redraw.



## Bags counts every bag added, not only bags across my cups (2026-11-06, Uryu)

Overturns Round 21's 23c rule for Bags ("distinct bags across my cups"). **Why the old rule no longer holds**: someone who has just added a sealed bag thinks "I have two bags", and Home said 1. "Bags" without a qualifier reads as the bags you have had, and 6a already counted it that way (Round 11, D5: "counting every bag ever added"). When build question 7 said "6a and Home count the same things", the two still counted Bags differently; now both use one rule (`countBags`):
- every bag in the app: sealed, open or finished;
- plus each deleted bag my cups still name, by its copied bean name + roaster + roast date (your build-question 3 key).

A bag deleted before any cup used it is gone from the count. Home and 6a re-read on any shelf change, so a new bag shows at once. Confirm, or say what the stat should mean.

## 3c on the first cup: a line saying the rest can wait (2026-11-09, Uryu)

Uryu: a first cup that also needs a bag shouldn't feel like a long form, so 3c tells the user the bag can be finished later. Built (ours, not drawn):
- **When**: 3c is pushed from the Record sheet and no cup has been logged yet. From Home / My beans, or from the second cup on, it doesn't show.
- **Where**: over the form card, `gap.section` (12) above it, at the gutter.
- **Copy**: "Just the name is needed for now. The rest can be added or changed any time in My beans." `body`, `text.secondary`.

Confirm or redraw: the copy, the place (over the card, or under the name field, or by the buttons), and the condition (first cup only, or every time 3c is opened from the Record sheet).

## Coffee stats: questions from the build (2026-12-16, Code)

Built to phase-2 coffee-stats-periods (stats.html, the @3x boards). Where the boards say nothing, or the build differs, this is what was done; confirm or redraw.

1. **Back through a drill-down.** The prototype's Back steps back through every change of period, the chips included. Built: Back returns from a year opened in By year, or a month opened in Cups by month, to where it was opened; choosing a chip starts over (a choice, not a step to undo); the edge swipe always leaves the page. Keep, or step back through chip changes too?
2. **Most logged's "Bean bag" is a coffee, not a bag.** The boards count Sarutahiko French at 97 cups, more than one bag holds, so the build groups by the coffee (the cup's copied name + roaster, any case), as Try next does; the picture is the bag of its latest cup. Should it be one physical bag instead (then the same coffee bought twice is two entries), and should the eyebrow say "Bean" or "Coffee"?
3. **The Home panel with no cups** has no › and doesn't press (nothing to show there). And **All time with no cups** (reachable only by deleting every cup while the page is open) shows "No cups yet / Log a cup to see your coffee stats." (our words).
4. **An empty Year** shows the prototype's empty line with "year": "No cups in 2025 / Choose another year to see your coffee stats." (the prototype says "month" for every period).
5. **The rows in the sheets** are Records' row (ArchiveRow, as the brief asks: reuse), not the prototype's 44 tile row: a Barista cup is titled by its drink, the café under it (the First cup row too; the board's First cup puts the café first).
6. **Small departures, from the system's rules**: the back control is the app's ‹ IconButton (the board draws ←); the chips' label is `labelCaps` 12 (the board 11); "Avg" is `labelEyebrow` (Archivo caps; the prototype's renders in the serif); the category name is `categoryLabel` 600 (Home's; the board 700); the sheet's rule under its head is `divider.hairline` (the board `#C8BCB4`).

## Profile A: questions from the build (2026-12-16, Code)

Built to phase-2 profile-overview, plan A. Where the board is silent or the build differs:

1. **The summary's line break.** The board breaks after the comma ("Bold bitterness, / medium body and sweetness"); built, the line wraps where the words fall ("Bold bitterness, medium body / and sweetness" at 430), as the brief asks, and on iOS each serif line is 39 tall, not 35 (drift D-98). Should a break prefer the comma between steps when the summary takes two lines?
2. **Reset my taste DNA on 8f** (drift D-100): Profile's row in a frame of its own under How it is built. Draw its place on 8f, or confirm.
3. **The Bag reminders sub line** now uses the board's words ("At 9:00, 3 weeks after opening and 1 week before the best-before date."), replacing 29d's; the rules are unchanged. Confirm.
4. **Dividers** stay divider.hairline where the board draws #D8C9BF (drift D-99).
5. **The header** is Profile's ScreenFrame as before: the title and the card sit about 10 lower than profile-a@3x, the same as every tab.

## 5c: the axes' change is played (2026-12-17, Uryu; to tell Design)

Built, not drawn: once 5c ("Noted.") has faded in, each axis whose tag says it moved slides its pin from where it sat before (the ghost, which stays) to its new place; an axis with its first reading shows its pin in the ghost's grey, turning to the axis's colour. All axes at once, over motion.expand (340) on the app's easing. Reduce Motion: no slide, the colour change stays. Redraw or confirm the timing.

