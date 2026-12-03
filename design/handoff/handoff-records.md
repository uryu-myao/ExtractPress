# Handoff: Records (2a), redrawn

**Version 1, 2026-11-16.** Reference frames are in `ExtractPress-design.dc.html`, Turn 33:

| Frame | What it shows |
|---|---|
| **34a** | the list, grouped by Month |
| **34b** | the empty archive |
| **34c** | the row's variants and measures |
| **34d** | grouped by Brew method |
| **34e** | grouped by Roaster |
| **34f** | Group by None, and My words |
| **34g** | My words: A, applied; B and C for comparison only |

The reasoning is in `design-response-next.md`, sections "Records (2a) redrawn" and "My words on the row".

**Not in this handoff: Turn 32 (33a / 33b, "Home, a second take") is on hold (Uryu, 2026-11-16).** Keep the current Home (23b / 25c). Don't build 33a.

All type is Archivo unless noted.

---

## 0. Token check

Code: verify against `tokens.ts`. Stop and report anything that doesn't map.

**No new colour, spacing or type values.** Everything below is an existing token or an existing badge pair.

| Use | Token / value |
|---|---|
| Row title | 16 / 700, `text.primary` |
| Row line 2 | 13 / 500, `text.secondary` |
| Row line 3, flavours | 12 / 500, `text.muted` |
| Row line 3, My words | Instrument Serif 15 / line 17, `text.secondary`, upright |
| My words' pen | 12, stroke 2.4, `border.accent` (#8A4602) |
| Rating | `icon.rating` star 14 + Instrument Serif 22 / 22, `text.primary` |
| Time / date under the rating | 11 / 600, `text.muted`, tabular figures |
| Day number | Instrument Serif 26 / 24, `text.primary` |
| Weekday | `labelEyebrow`, `text.muted`; TODAY in `text.accent` |
| Month / group header | name `labelEyebrow` `text.accent` · count `labelEyebrow` `text.muted` · rule 1.5 `border.soft` under it |
| Day separator | 1.5 `border.subtle` |
| Thumb frame | 1.5 `border.muted` |
| Mode tint / glyph ink | the existing mode badge pairs (§3) |

**New glyphs.** Four stroke glyphs for `Glyph`, in `assets/icons/`. Each is a 24 viewBox with `stroke="currentColor"` and round caps and joins:

| Glyph | Used for | Paths |
|---|---|---|
| `dripper` | I made it | `M5 4h14l-5 7v2h-4v-2z` · `M7 16h10v2a3 3 0 0 1-3 3h-4a3 3 0 0 1-3-3z` |
| `cupSaucer` | Barista | `M5 8h11v5a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5z` · `M16 10h1.5a2 2 0 0 1 0 4H16` · `M3 21h15` |
| `can` | Packaged | `M8 3h8l1 3v13l-1 2H8l-1-2V6z` · `M7 9h10` |
| `pen` | My words | `M4 20l1-4L16 5l3 3L8 19z` · `M14 7l3 3` |

---

## 1. Structure

### Header
- Header and search are unchanged: THE ARCHIVE, Records, the cup count, search and the sort / group button.
- **"Newest first" leaves the group headers.**
- **New: a state strip** under the search field. It shows only when grouping or sort differs from the default (Month · newest first).
  - Text: "By ‹group› · ‹sort›", 12 / 600 `text.secondary`, e.g. "By brew method · newest first".
  - **Reset** (text action) at the right.
  - It sits `layout.gutter` from the sides, 4 above.

### Grouping: four modes, one row

| Group by | Header | Left gutter | Under the rating |
|---|---|---|---|
| **Month** (default, 34a) | "NOVEMBER 2026 · 9 CUPS" | **day gutter** (§2) | time ("08:10") |
| **Brew method** (34d) | "POUR-OVER DRIPPER · 4 CUPS" | none | date ("Nov 16") |
| **Roaster** (34e) | "BLUE BOTTLE · 2 CUPS" | none | date |
| **None** (34f) | no headers | none | date |

- **Header**: the group's name and its count, nothing else.
- **Line 2 drops what the header already says:**
  - By Roaster, the roaster leaves line 2 ("V60 · Washed").
  - By Brew method, the method stays: V60 and Kalita are both "Pour-over dripper".
- **Cups that fit no group go at the end:**
  - By Brew method: "Made by a barista", then "Packaged".
  - By Roaster: **one "Cafés" group** (not one group per café, as built now), then "Packaged". Each café row names its café.
- **Group order** follows the sort: by each group's newest cup when the sort is Newest first, and so on.
- **Items** are set apart by spacing. There are no lines between cups (Round 9).

---

## 2. Day gutter (Month only)

- **Width 40**, `space[12]` before the rows.
- The **day number** (serif 26) sits over the **weekday** (eyebrow). Today reads **TODAY**, in `text.accent`.
- The gutter is written **once per day**, however many cups the day has. It's top-aligned with the day's first row, with 8 above the number.
- **Days** are `space[6]` apart. Each day has a 1.5 `border.subtle` line above it, except the first day under a month header.
- **Rows inside a day** show their time, not the date.
- **Pressed**: the gutter isn't pressable. A row's `state.pressed.row` runs from the gutter's right edge to the screen edge.

---

## 3. The row

**Layout**: thumb 48 · `space[12]` · text (flex) · rating column 44 · chevron 16.
- Minimum height 56, with 6 above and below.
- At 402 wide (Month) the text column is about 162.

### Thumb: the mode is shown, not read
- **The badge row (I MADE IT / BARISTA / PACKAGED) is removed.**
- **No photo**: the thumb fills with the mode's tint and shows its glyph, 22, stroke 2, in the mode's ink:

  | Mode | Tint | Glyph ink | Glyph |
  |---|---|---|---|
  | I made it | #E2EADC | #2F4A28 | `dripper` |
  | Barista | #E6EFF5 | #0A5E92 | `cupSaucer` |
  | Packaged | #EDE4DF | `text.secondary` | `can` |

- **With a photo**: the photo fills the thumb. The mode becomes a **20 corner mark** at the bottom-left: the tint, a 1.5 `border.muted` frame, and the glyph at 12, stroke 2.4.
- The current generic cup glyph on a beige tile goes.

### Text: three lines at most, one job each
1. **What it was**: the title.
   - A Barista cup with no drink name takes **the café as its title**. A title is never "—".
2. **How and from where**:
   - I made it: method · roaster · process.
   - Barista: the café (or the drink, when the café is the title).
   - Packaged: shop · package.
3. **What I noted**: **My words** if there are any, else the flavours. **The line is absent** when there's neither. It never shows a placeholder, and never the literal "My words" or test strings.

All three lines are one line each, with an ellipsis.

### My words (34g, option A)
- A **12 `pen` glyph** in `border.accent`, `space[4]` before the words.
- The words in **Instrument Serif 15** / line 17, `text.secondary`, upright. **No quotation marks.**
- **No vertical rule.** It was tried, and it read as a letter.
- The flavours stay Archivo 12 muted. Font and glyph tell the two kinds of line apart.
- B and C on 34g are for comparison only. **Build A.**

### Rating column (44, right-aligned)
- Star and numeral on one baseline.
- Under them, the time (Month) or the date (other groupings).
- Chevron 16 after the column.

---

## 4. Empty archive (34b)

Shown at **0 cups**.

1. **Search and the sort / group button are hidden.**
2. **Title**: "Nothing in the archive yet", `display.sm` (serif 30 / 31), `text.primary`.
3. **Line**: "Every cup I log lands here, by day. A rating is enough to save one; it takes about 15 seconds." 14 / 21, `text.secondary`.
4. **A ghost row**: a 1.5 dashed `border.muted` frame, padding 10 / 12.
   - Inside: a dashed 48 thumb with the `dripper` glyph in #9B8F87 (`tabBar.icon.inactive`), "My first cup" (16 / 700) and "What it was · how it was made" (13 / 500), both #9B8F87, and an empty star with "–".
   - It isn't pressable: dashed means "not started" (§8).
5. **Primary button: Record a coffee** (full width, 56, `shadow.primary`). It opens the Record sheet, the same as the bar's +. It **disappears with the first cup**.
6. **"New phone? Restore a backup"**: a hairline above, the text in 13 `text.secondary`, and the text action at the right. Shown only while the app is empty (25g's rule).

---

## 5. Check on device
- **Month list with 10+ cups over several days**: can you find a day by the gutter, and a cup by its thumb, without reading?
- **A mixed list** (I made it / Barista / Packaged): do the three tints read as three kinds at a glance?
- **My words vs flavours** on line 3: is the pen visible at 12 in daylight?
- **The empty state on first launch.**
