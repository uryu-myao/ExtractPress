# Design brief — Add a bag: label candidates

*(Round number to be assigned.)*

---

## What this is

When a bag photo comes in, the app now reads the printed text on the
label, on device. It does **not** try to work out which line is the bean
name and which is the roaster — it can't, reliably. A competitor's
attempt fills "Process" with the product name and "Variety" with a
misread of the bag's artwork.

So the recognised lines are offered as **candidates**. The person taps
one into Bean name and one into Roaster. Two taps instead of two rounds
of Japanese input, and nothing is ever filled in wrongly.

## Not in scope — these stand as they are

- **The camera screen (37j).** Its one-line hint is the right place for
  shooting guidance. No instruction screen before the camera.
- **The entry button.** Stays `+ Add a bag`.
- **37k "After the shot".** Stays on hold. There is no confirmation
  screen; the lift animation is still the confirmation.
- **38a's structure.** The photo footprint, the two ways in, the field
  order — unchanged.

---

## 1. The candidate bar

A keyboard accessory bar: it sits above the keyboard, not in the page.
The page is already dense and this must cost it no room.

- Appears when **either** Bean name or Roaster has focus, and carries
  the **same set of candidates** for both. The person decides what each
  line is; the app does not guess.
- Up to six candidates, ordered largest-printed first. Horizontally
  scrollable.
- Tapping one puts it into the focused field.
- No photo, or nothing legible recognised → **no bar at all.** Not an
  empty bar, not a "nothing found" message.

**The length problem.** These strings come off real packaging and their
lengths are wild. Here is what the real output looks like — three bags,
run through Vision and the filter, in order:

| Bag | Candidates, largest printed first |
|---|---|
| 小川珈琲 | 小川珈琲店 / フェアトレードモカブレンド / OGAWA / FAIRTRADE |
| Kaldi | BRAZIL / MONTE ALTO / KALDI / ブラジルモンテ・アルト回 / COFFEE FARM / ライトロ |
| OK | オーケー特選 / モカブレンド / マイルドプレ / AMOCHA BLEND / ーオリジナル |

Design the bar against this, not against tidy sample data. Note three
things in it:

- Lengths run from 2 characters to 13, CJK and Latin mixed in one row.
  Specify the truncation rule and the maximum chip width.
- **The order is not consistent between bags.** On one the roaster comes
  first, on another the bean name does. The bar must not imply that the
  first chip belongs to the focused field.
- **Later chips are visibly worse** — 「マイルドプレ」, 「ライトロ」 are
  cut-off misreads. The first two are nearly always the useful ones, so
  they must be readable without scrolling; the rest can sit off the
  edge. Don't give all six equal prominence.

**Everything on this bar comes from the photo.** Code has confirmed
there is no history-based candidate mechanism behind Bean name or
Roaster, and no keyboard accessory bar anywhere else in the app — so
there is one kind of candidate and no precedent to match. The bar is a
new component; give it the system's rules rather than iOS defaults.

## 2. One line in 38a's photo footprint

The photo now does two jobs — it stands on the shelf, and it fills in
the fields. Right now the dashed footprint says only "Take a photo",
which makes it look optional and decorative.

Add a line stating what the photo does:

> Reads the label, so you can tap instead of type.

Place and size it. It belongs at the moment of the decision, inside or
directly under the footprint, not on a screen of its own. It goes once a
photo is in.

---

## Please return

1. The candidate bar over the keyboard, with Bean name focused — and
   the same bar with Roaster focused, to show the set does not change.
2. The bar carrying each of the three real sets above, so truncation
   and the short/long mix are visible rather than assumed.
3. The spec: height, chip measures, truncation rule, maximum width,
   spacing, pressed state.
4. 38a with the new line placed.
