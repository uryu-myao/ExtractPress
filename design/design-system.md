# MoreCoffee — Design System

Reverse-extracted from the shipped screen designs, then revised by decisions recorded in this file (each dated, see §12 Changelog).

- **Source**: `ExtractPress-design.dc.html`, inline styles. 42 boards in the file as of 2026-10-10.
- **Token extraction (Step 3, sealed 2026-09-20)** was run on **30 screens**, from `process/evidence.md` (raw frequency), `process/roles.md` (role annotation) and `process/step3-role-thresholds.md` (role-scoped threshold pass). The token values trace there.
- **Screens covered now (33)**: the 30, plus three added to the mocks later and read directly, not through the evidence pass: **3g** Edit bag (2026-10-09), **8n** First setup 1/3 and **8o** First setup 3/3 (2026-10-10).
  - The 30: 1b · 2a · 2b · 3a · 3b · 3c · 3d · 3e · 3f · 4a · 4b · 5a · 5b · 5c · 5d · 5e · 6a · 6d · 7a · 7b · 8c · 8d · 8e · 8f · 8g · 8h · 8i · 8j · 8l · 8m.
- **Read but outside the token set**:
  - `2c`, the cup's own page (read for storage, 2026-10-10);
  - `6b` `6c`, the same screen as `6a` scrolled;
  - `8b` `8k`, sign-in / account, held with Welcome.
- **Out of scope**: `9a` `9b` `8a` (Welcome, designed separately), `1a` (rejected direction).
- **Updated**: see §12. **PENDING (2026-12-03): decisions after 2026-11-17 not yet written into §9** (the visual shelf, Add a bag on the bag page, label candidates, first setup, Records redrawn …). They are listed, with the source that specifies each until then, in `design/INDEX.md` Part 2 §9. A pattern missing here for that reason is pending, not undecided.
- **This file is the one source.** It lives at `design/design-system.md` in the app repo; Design receives it from there, never from an earlier upload. "Sealed 2026-09-20" above dates the token *extraction*, not this file.
- **Do not take values from the `process/` files.** They hold the raw values from before the merges, many of them discarded. The values in this file are the ones in force.

**Method**: values were tagged by role (the property they are declared on + the element type they land on), then judged **inside each role** against a ≥3-screen threshold. Merges required two gates — Gate A (two values both qualifying in one role AND ΔE00 ≥ 2.0 are parallel intent, never merged) and Gate B (ΔE00 ≤ 8 non-text / ≤ 5 text, plus a WCAG contrast check that must not drop). Mechanism-bound values (scrim, error state, caret, meters) are promoted regardless of frequency.

Companion documents: `drift.md` (values to correct), `gaps.md` (states never designed), `components.md` (the component catalog). Implementation-side files (the React Native token object, the data model, the build to-do list, the exceptions record) are not part of this set; what Design needs from them is summarised where it matters.

---

## 1. Hard Rules

Non-negotiable, and each one is a measured fact rather than a preference.

### Shape
- **Containers are square-cornered.** `border-radius` appears **0 times across all 30 screens**: every card, sheet, field, chip, button and thumbnail has square corners. Do not round a container.
- **Press feedback follows the shape of the element it sits behind.** Rectangular controls get a square fill; radial controls get a circle (the StarRating star, §9 Star rating). A press fill is feedback, not a container, so the container rule above does not govern its shape.
- **Border width has three roles: `2`, `1.5`, `1`** (was "binary: 1.5 or 2" until 2026-11-15). `2` is the outline of a box; `1.5` is a weak frame (chips, tags, the delete row, a swatch, the Required bar); `1` is a divider: every line that divides, **field underlines included** (One divider, everywhere, below). No other width exists; do not introduce one. **Boards that draw a field's underline or a row's divider at 1.5 are drawn on the old rule: build it at 1** (Planner, 2026-11-27; e.g. 38a's name and Roaster lines).
- **Border style is binary: `solid` or `dashed`.** No dotted, no double.
- Shadows are **hard**: blur 0, isotropic offset (x = y), single ink colour. No soft or directional shadows exist.

### Border colour: who gets ink (added 2026-11-07, Design Round 22, 24b)
- **Width says what an edge is (Shape above: 2 = a box's outline, 1.5 = a weak frame, 1 = a divider). Colour says whether the box acts.** The two are independent: every frame keeps its width.
- **Control → ink** (`border.strong`). A box whose whole body is the thing you press and which holds nothing but its own label, glyph or value; it acts where it is (commits, types, toggles, sets, adds).
- **Container → quiet** (`border.container`, an alias of `border.muted`, 2px). A box that encloses information or other things — including a whole card or row block that leads to another screen. Leading somewhere is the chevron's job (§1 Tap affordance), not the frame's.
- **Chrome edges → quiet** (`border.container`): the bottom bar's top rule, a fixed foot panel's top rule, a sheet's top edge.
- **Unchanged**: options, error frames and `state.error.shadow`, badges and stamps, thumbnails' 1.5 edge, hairlines, every dashed line (§8).
- **The test**: does it act where it is, holding only its own label? Ink. Does it hold things, or go somewhere? Quiet.
- **Shadows follow controls only.** A container never carries one.
- **Pressed**: unchanged (§1 Pressed). No frame changes colour on press, pale or ink.
- Ink: Button (primary, secondary, with their `HardShadow`), IconButton, text and search fields, Switch, unchecked checkbox and radio markers, AddButton, steppers, 5b's Search opener; the slider keeps §9's `text.secondary` track. Quiet: every card (Taste DNA on Home / 5c / 8f / 6a, bag cards, the star card, Where it sat, 8g's My numbers and rule list), form sections and picker / search frames, Profile's groups, Edit cup / Edit gear sections, the bottom bar, the foot panel (ScreenFrame's footer, SaveBar), BottomSheet's top edge.
- Contrast: `border.container` is 1.60:1 on ground, 1.82:1 on raised. That is the reference's level (1.55:1); don't go lighter.

### Type
- **Two families only**: `Archivo` (sans) and `Instrument Serif` (serif).
- **Three weights only: 500 / 600 / 700. Regular (400) does not exist in this design — 0 occurrences across 30 screens. The lightest weight is 500. Do not use 400 on new screens.** Body copy is set at 500 deliberately.
- **Instrument Serif is used for exactly three things**: screen titles (`display.lg`, `display.sm`), statistics and numerals (`numeral.lg` for the cup count, `numeral.inline` for ratings, times like "08:00", temperatures like "92°"), and the tasting-note input field; since 2026-12-08 also a taste axis readout's step word (`textStyle.axisStep`, 41b, set italic: see the next rule). **It is never used for** body copy, labels, buttons, chips/badges, list-row titles, form labels or navigation — all of those are Archivo.
- **Italics in exactly two places** (Uryu, 2026-12-08; from 2026-10-12 to then the app had none): **the user's own free text**, `text.note` (My words on 5b / 11a / 2c, and 3e's My settings note: the same field), Instrument Serif italic 20 / 28 as the mock drew it, and its one-line preview in Records (2a, `noteRow`, 15 / 17); and **a taste axis readout's step word**, `textStyle.axisStep` (Instrument Serif italic 14 / 20, Turn 40, 41b), so the reading on the right is set apart from the axis name on the left. Nothing else is italic: not labels, not copy.

### Spacing
- The scale is **9 steps: 2 · 4 · 6 · 8 · 12 · 14 · 16 · 20 · 28**.
- **This is not a pure 4pt grid. `14` is a deliberate exception. Do not normalise it.** Reason: 14px is the exact midpoint of 12 and 16, so — unlike every other raw value — its nearest step is not uniquely determined. Snapping it to 16 would be an arbitrary tiebreak applied to 177 uses. Permitting 14 as a step reduced total shift cost from 1,232 to 914 px·uses (−26%).
- **About 60% of the scale's residual error comes from values that sit equidistant between two steps and were pushed to one side arbitrarily. Individual shifts of that kind have no design rationale.** Most of that error is absorbed by the two-axis semantic defaults below, because equidistant values cluster by axis (e.g. 15px is 76% vertical). **Only `3px` and `7px` (157 uses) remain genuinely arbitrary — they spread thinly across 5 and 7 axes respectively and belong to no role.** If a 2px discrepancy looks wrong in implementation, judge it locally rather than blaming the scale.
- **Do not add steps.** If a new spacing value seems necessary, first check whether an existing step works.

### Motion
- **The design defines exactly one motion**: `340ms cubic-bezier(0.22, 0.61, 0.36, 1)` (5a, height expand). `animation` is 0 occurrences. **Use this easing first for any new animation; discuss before introducing a second.**
- **Two motion tokens, one easing (2026-10-06).** `motion.expand` (340ms) is for expanding and collapsing, and crossfades between states. `motion.press` (100ms, same bezier) is **only** for press feedback (`state.pressed.scale` in and out): 340ms reads as lag under a finger. Never swap them.
- **A third, `motion.tabSwitch` (170ms, same bezier; Planner, 2026-11-28)**: a footer tab's page dissolving into the next. Half of expand, as the shelf count's fade. A crossfade only: no slide (a push's, one level down; tabs are level), no scale (the app's "pressed").

### Pressed (added 2026-10-04, revised 2026-10-06 — not in the shipped screens, which have 0 `:active`)
- **Press feedback depends on whether the element has a surface. With a surface (a fill, frame or box), the fill darkens. Without one (a bare glyph), the element scales. In neither case does opacity change.** Opacity would wash out the hard shadow and the 2px ink borders, and reads muddy against the warm ground.
- **Surface-less → scale** to `state.pressed.scale` (0.88) over `motion.press` (100ms), back to 1 on release. 0.88 because ~0.95 is not perceptible on a 20–24px glyph. **Only the visual scales: the touch area does not**, so it stays at least `size.tapTarget` (44) while the glyph shrinks. First use: the bottom-bar tab icons (§9).
- Light fills — `color.surface.raised`, `color.surface.ground`, or transparent over a raised card — go to **`state.pressed.surface`** (alias of `color.surface.muted`). The action fill `color.action.bg` goes to **`state.pressed.action`**.
- **A frameless whole row goes to `state.pressed.row` (2026-10-18, on device)**: list rows (Records, Recently sipped, the pickers' and search sheet's rows, FieldRows), "Manage my beans", My beans' card info and "Finished bags". The ink at 6%, laid over what is under it: #E8E2DE on ground, #F2F0ED on raised — the smallest step that still shows, low in chroma, from the app's own ink, and the ground's dots show through. `surface.muted`'s beige read loud on a row. **The fill bleeds past the content to its container's edges**: a row on the screen gutter fills the screen's width; a row in a card fills out to the card's frame (and to its top or bottom edge where it is the first or last part). The content, and a list's header hairline, keep their width. Framed controls (Button, IconButton, AddButton, SegmentedControl, chips, ShelfBlock's tabs, the star disc) keep `state.pressed.surface`: their frame carries the shape.
- **Surface → darken.** **Nothing else changes**: border, label/ink, glyph and `HardShadow` stay as they are. The change is instant (no motion).
- A fill that is already ink (the selected chip) has no darker tier and does not respond. Pressing it is a no-op anyway. Disabled controls do not respond.
- Darken applies to: Button, SegmentedControl options, FieldRow, StarRating stars, IconButton. Scale applies to: the bottom-bar tab icons. The bottom bar's + darkens to `state.pressed.action` since 2026-11-08 (Round 23: a blue fill has a darker tier). As an ink square it scaled, 2026-10-18 to 2026-11-08. Every tappable component added later takes one of the two by this test; its Step 4 component spec says which.
- **The condition above both tests (2026-10-10): the feedback must be perceptible.** Surface and size choose the means, *provided that means can be seen*. Where it cannot, scale is used:
  - **too small to see a darker fill under the finger**: under 44pt (the axis handle, checkboxes);
  - **no darker tier left**: a fill that is already the darkest, i.e. the ink-filled selected chip of a clearable set (Roast level, Process). Pressing it clears it, so it must respond.
  - Not a third exception: one rule, "use the means that can be perceived".
- **Size decides too (2026-10-07): under 44pt, scale; 44pt and up, darken.**
  - Some parts have a surface but are too small for its change to be seen, because the finger covers it: the taste axis handle (26 square since 2026-10-08; 12 × 32 when this was written), checkboxes (24), the avatar edit button (34).
  - So the press feedback depends not only on whether the element has a surface, but on whether that change can be perceived.
  - Size is the objective test. The five existing components are all 44pt or more and keep darkening.
  - The axis handle (26) is under 44: it presses by scale (0.88 over `motion.press`). Its touch band and travel do not shrink.
- **Haptics follow the gesture, not the component.** A discrete press gives a **light impact**: today only the bottom bar does; Button, FieldRow and the other pressables have no haptic yet and take light impact when their Step 4 spec applies this rule. Sweeping across a continuous set of options gives **selection** (StarRating). Selection is the API built for stepping through values, and a light impact would make changing stars feel duller. Do not unify them.
- **Haptics come in three kinds (2026-10-10). Consult before adding a fourth.**
  - **light impact**: a discrete press;
  - **selection**: sweeping across a continuous set of options;
  - **warning** (iOS `UINotificationFeedbackGenerator` `.warning`): touching something that cannot act. First use: 5b's locked Search opener. Light impact already means "pressed" everywhere, so giving it to something that does nothing would read as "it pressed, and nothing happened".
  - **Star rating, the one graded case (Uryu, 2026-11-29)**: a selection tick for each star passed, and reaching 3, 4 or 5 gives a light, medium or heavy impact instead, with a dot burst (`StarBurst`; not going down, not under Reduce Motion). Medium and heavy are used nowhere else.
- **A disabled action gives the warning haptic (decided 2026-10-11)**: buttons and sheet openers. **Only when the screen shows why it cannot be pressed.** If it cannot be shown, design the reason first, then the haptic (`gaps.md` 12).
  - **Options in a set stay silent** when locked or disabled (a locked tag, 3a's rows): the count beside them explains it, and a warning on every tap would scold.
  - Applied: 5b's locked Search (the count), 3c "Open this bag" when no slot is free (the line under it), 3a "Save 0 items" (its label).
  - Not disabled any more (2026-10-11): 5a / 5b Save with no rating and 3c "Open this bag" with no name follow 5d instead: pressable, and the press shows what is missing (`design/components.md` "5d in V1").

### Header collapse (added 2026-10-06)
- **Controls never fade and are never disabled by the collapse.** Back, close, save and other functional controls stay fully visible and pressable throughout. **Only information fades**: the eyebrow, the date / time, and meta labels.
- Why: a control that is invisible but pressable, or one that should be pressable but has gone, both break operability. The collapse is a side effect of scrolling, not a sign that the user has given up on an action: being unable to go back after scrolling is plainly wrong.
- Precedent: Record coffee's close button does not scale. The same principle covers 5b's back button above the title, which stays where it is while the title shrinks beneath it (§9 Header collapse).

### Saving a cup: three ways, none of them drops input silently (added 2026-10-10)
- **5a "Save this cup"** saves everything entered so far, including anything entered in 5b before going back.
- **5b "Save this cup"** saves everything.
- **5b "Save without the note"** saves only 5a's part. It is **the one way to drop** the axes, flavour tags and My words, and it is an explicit act.
- One insert, at whichever Save is pressed. Closing the sheet discards the record; there are no drafts in V1.
- **5b's second button changes its label (decided 2026-10-10; a new decision, not drift).**
  - Nothing entered in 5b: "Save without the note", as in the mock.
  - Any axis, flavour or word entered: **"Discard and save"**.
  - The verb says input is dropped; "without the note" left open what "the note" covers.
  - It is a full-width button, so the swap never changes its size, and the label is what VoiceOver reads. It overrides the mock's copy, so Design needs to know.
- **Correction**: an earlier rule said "5a's Save = no tasting note". It overlooked that 5b can go back to 5a. Under it, axes entered in 5b would have been dropped without a word, the worst kind of behaviour for this product.

### Required marks keep a promise (added 2026-10-10)
- **A required mark means "this is always filled", not "you must type this before saving".** 5a: "Marked fields are required — all of them start pre-filled."
- **So a field that cannot be filled shows no required mark.**
  - With no bag, Bag is not marked and shows "Add a bag". With no gear, Method is not marked and shows "Add gear".
  - Neither blocks saving. Only the rating gates Save.
- The mark is not fixed per field: it follows whether the field can be filled. With one bag or more, Bag is marked again and pre-filled with the latest open bag.
- **The same for every mode (2026-10-11)**: Barista's café and drink and Packaged's product cannot be filled at this stage, so "Café details" and "Product" show no mark and no "Pre-filled" while empty. Nothing is pre-filled from rows the user never chose.
- Saving: no field blocks it except the rating, and even the rating does not disable Save — a press shows 5d's state (2026-10-11).
- **Design Round 9 (2026-10-18): Packaged's product is required too.** 5e's Required bar lists it beside the rating, so it now blocks Save as the rating does (5d's state, "Still needs a product"). Like the rating, it is a field the user must enter, not a pre-filled one: its heading is marked and shows SET once named, REQUIRED in 5d's state. The Required bar (§9) lists, per mode, exactly the fields that gate Save or are marked: I made it = rating + bag + method when the shelf fills them (else rating alone), Barista = rating, Packaged = rating + product.
- Why: a mark on an empty field breaks the promise. It would do so on the very first screen a new user sees (someone who skipped 8o).
- **Two rules, both in force** (with §9 Section heading):
  - **§9 `SectionLabel` `marked`**: the square bullet marks a section of an input form (5a / 5d / 5e only); `plain` everywhere else.
  - **This rule**: inside the form, a section whose field cannot be filled is drawn `plain` — no bullet, no status — until it can be. So the bullet on 5a means both "a form section" and "always filled"; where the second cannot hold, the bullet goes.

### Correct values in drift point to the spec (added 2026-10-10)
- **A drift's correct value refers to this document directly** (§9 for a component, §2–§8 for a token).
- **Never to another screen's part as the example**: that part may itself be off-spec. D-25 ("as Edit") and D-40 ("as Replace") broke exactly this way.
- When a decision voids an existing drift, it is withdrawn then and there (`drift.md` status).

### Naming state tokens (added 2026-10-06)
- **Name a state token for what the state means, not for how it was used on the screen where it was first found.**
- **Before naming, check every screen that uses the same value.**
- **If the name and the reality disagree, fix the name, not the comment.**
- Why: the same mistake was made three times. `axis.rail.readonly / editable` and the interim `unset / set` were both read off one screen. `border.empty.disabled` was named for 5d and is also used on 2a, where nothing can be pressed. A comment that contradicts its name loses to the name.

### Words: bag, beans and shelf (added 2026-10-09; shelf 2026-10-10)
- **bag = one bag you bought**: the unit you add, open, finish, reopen, edit and delete, that takes a slot, and that a cup is logged from. **beans = the coffee itself** (its name, roaster, origin), and the shelf as a whole ("My beans", like "My gear").
- **shelf = everything registered that you own: gear + beans** (decided 2026-10-10). In 5a you *pick* from it: the bag and the method come off the shelf.
  - **Words are not on the shelf.** They are not picked; they *come out of* logging (8h: "Words appear as chips when you log a cup").
  - Owned things are registered, then used; words accumulate from use. The directions are opposite, so one word must not cover both.
  - "From my shelf" (5a), "Blue Bottle · from my shelf" (2c) and "your gear shelf" (8c, a part of the shelf) all fit as they are.
- So "Bean name" (the coffee's name) and "My beans" (the bags on the shelf) are right; anything done to one bag says "bag". The mocks' mismatches are drift D-31.

### Colour roles: blue, ink, brown (added 2026-10-07, three roles 2026-10-08)
- **Blue = this is in force now**: the primary action, the active tab, a switch that is on.
- **Ink = the user chose this**: single-select options, checkboxes, weekdays, sort order.
- **Brown = a value the user entered**: the taste axis once entered, a selected flavour tag.
- **Ink vs brown**: ink says "I picked which one"; brown says "I entered what I tasted in this cup". Brown values are the input of Taste DNA.
- **Do not mix them.**
- **Neutral = a computed, historical or estimated value** (Taste DNA, AxisReadout, 8f's bars): `border.medium` and the neutral tiers, never brown (2026-10-08).
  - Brown marks a value the user entered. Use it for computed values too, and it stops marking anything.
  - So computed values are neutral, and **colour carries the distinction**. The shapes differ too (what can be operated and what cannot), but a shape is noticed only once attention goes to it; colour is seen before.
  - In this product "did I put this value in?" is the most important distinction, so it gets the stronger means.
- **Which colour for a value: decide in this order (2026-10-08).**
  1. A value the user entered → **brown**.
  2. A computed, historical or estimated value → **neutral**.
  3. A state in force now → **blue**.
  4. A display of which one was chosen → **ink**.
  5. None of these (badges, errors, markers, the caret, rating stars) → its own role, outside these rules.
     - 8f's 2px ink frame on its first word tag ("juicy 9") is such a marker (2026-10-09). It means "used most", not chosen and not entered.
     - It could read as "selected", so the frame is removed: drift D-23. Order (it comes first) carries "used most"; nothing else is added. Check on device whether order alone is enough.
- **Never pick a colour "to make it stand out".** Colour carries meaning; emphasis comes from size, position and space.
- **Scope (2026-10-08)**: the three roles apply **only to the state of options and values**. Badges, error states, markers and the caret have roles of their own and are out of scope.
- **Rating stars are `icon.rating` (gold), outside the three roles (2026-10-08).**
  - Stars are a sign that already means something across cultures, and the gold is part of that sign.
  - Turning them brown for uniformity would cost recognisability.
  - This is not an exception: the star brings its own vocabulary.
- **The taste axes have identity colours, `color.axis.*`, outside the three roles (Design Round 21, 23a; 2026-11-06; five since Turn 30, 31a, 2026-11-13).**
  - Acidity `#7C7D0F` (Citron), Bitterness `#9D3D36` (Ember), Body `#614A87` (Plum), Sweetness `#AE5A84` (Rose), Aftertaste `#03665F` (Tide). One per entry in the axis registry (`src/constants/tasteAxes.js`), keyed by its `colorToken`; `check:dna` fails if the two disagree. They join the star: they say *which axis* and nothing else, not entered or computed, not in force, not good or bad.
  - **Roast is not an axis and has no colour.** Bitterness inherits Ember's hue and nothing else (§12, 2026-11-13).
  - **Used for the registered axes only**: AxisReadout's fill and its 12 × 4 key, AxisSlider's key, the change tags' key. No chart, chip, category or emphasis elsewhere. **Never as text**: labels stay `text.muted`.
  - Not taken from the palette, because every free hue there already has a job.
  - On a readout the fill says which axis; **the marker says what kind of value** (computed `text.muted`, entered `border.accent`).
- **Why three (2026-10-08)**: "selected = ink" was imprecise.
  - 5b's selected flavour tags are brown in the mock (`badge.bg.accent` fill, `border.accent` frame and label), and stay brown.
  - They are not an exception to the selection rule. They belong to another role, the user's own input, like the axis's entered handle (accent fill).
- Grounding: the mocks' own note (above 2a) says "blue only for the primary action and the active tab". A switch that is on is in force in the same sense as the active tab; it is not "chosen".
- **Boundary**: a checkbox in a settings list is *chosen*, so ink. A tick alone puts nothing in force; it takes effect only on save or apply.
- Consequences:
  - all 8 switches are on = blue by rule, not drift (3e's ink is D-20);
  - 8c's blue checkbox is drift (D-19);
  - 5b's flavour tags are brown by rule.
- 8f's four Taste DNA bars are blue in the mock: drift (D-22). They are AxisReadout drawn before it existed, so they are replaced by it and become neutral. Blue stays with what the user operates.

### Focus (added 2026-10-07)
- **One treatment for every focusable element, no branching**: a **2px** (`shape.borderWidth.box`) square frame in **`color.caret`** (`#067BC2`), drawn **outside** the element with a **`space.2`** gap.
  - It never changes the element's own border or fill: those already carry meaning (chosen = ink, entered = brown, dashed = provenance / add entry, error = a brown frame).
  - It is drawn above `HardShadow`.
  - A bare glyph (a tab icon) is framed by its visual box (`component.tabBar.slot`), or by its 44pt target if smaller.
- Why no branch, unlike Pressed: pressed branches because surface vs no surface physically changes what can be drawn. A frame drawn outside works the same either way.
- `color.caret` is already "the only focus expression in the product", so this extends that role with no new value.
- Contrast (non-text, needs 3:1): 3.93 on ground, 4.45 on raised, **3.20 on `state.pressed.surface`**. The last case is focus + press at once (keyboard focus, then Enter). Check it on device.
- **Shown only for non-touch focus**: keyboard, D-pad, switch control. Never after a finger press. Never for VoiceOver / TalkBack, which draw their own cursor.
- **Implementability (RN 0.86, checked in source)**:
  - Android: `Pressable` `focusable` + `onFocus` / `onBlur` fire for keyboard / D-pad focus and not in touch mode, so the rule can be implemented as written.
  - iOS (not tvOS): a focusable view can take hardware-keyboard focus (Full Keyboard Access, iPadOS), but RN fires `onFocus` only on tvOS, so the app cannot draw this frame.
- **Where it applies (2026-10-07)**:
  - **On iOS the OS draws its own focus indicator; the app does not draw one.** That covers hardware-keyboard focus, VoiceOver and Switch Control.
  - The rule takes effect on Android and on a future web build.
  - If iOS ever needs this frame, it takes a native module. Not built in V1.
- MoreCoffee ships on iOS only, so today the rule applies nowhere. It is kept because the conclusion is **"focus is delegated to the OS"**, not "focus is missing": the indicator exists, the OS owns it.
- To check once on a device with an external keyboard: how iOS's own indicator looks against this design. If it clashes, report it; that is when a native module gets weighed.

### Tap affordance (added 2026-10-07)
- **A pressable option looks like an option**:
  - an outline (1.5 `border.muted`) when unselected — **for chips and tags, the parts that are options themselves**; a checkbox or radio **marker** is a 2px ink frame when unselected (Disabled options below); when selected, the fill of its colour role (Colour roles above): ink for a choice, brown (accent tint + accent border) for an entered value such as 5b's flavour tags;
  - **44pt tall** (`inset.control`);
  - **always in a set**: two or more options, with a selected member or a count.
- **Three means say "pressable", none of them colour (2026-10-09):**
  - **a whole row** → the **chevron** at its end, the same glyph on 14+ rows (5a / 5d / 5e field rows, 6a, 8d, 8g);
  - **text alone** → an **underline** (below);
  - **a part with a surface** → its **frame or fill**.
- **Pressable blocks: the chevron is the only sign (Design Round 11, C; built 2026-10-23).** Frame and fill say "pressable" only on controls (Button, chips, slots), never on a block of content.
  - **Pressable row or block**: no frame of its own. Sign: `component.chevron` (`chevronRight` at `icon.sm`, 16, in `color.text.secondary`), the base `Chevron`, the same on every row and block. On a one-line row it is centred vertically; on a multi-line block it sits at the end of the heading line. Pressed: `state.pressed.row` out to the container's edges (§1 Pressed).
  - **Framed block that is not pressable**: a 2px ink frame on `surface.raised`, no chevron, no pressed state (2c "Where it sat", Home's Taste DNA card). Buttons inside it keep their own control look.
  - **Framed block that is pressable**: only Profile's Taste DNA card (6a). The same frame plus the chevron on its heading line, and the pressed fill inside the frame. The chevron is the only difference from a card that is not pressable.
  - Where: 2a / Home's Recently sipped / 8l (`RecordRow`), 2c "Feeds my taste DNA", 3b's rows, 3d's cards and "Finished bags", 5a / 5d / 5e field rows (`FieldRow`; its error state recolours the chevron with the row), 6a's `MenuRow`s and its Taste DNA card. The boards' → arrows (2c, 3d) are this chevron.
  - A control's own trailing icon (Button `trailingIcon`) is the control's, not a block's sign, and says where it goes (Design Round 15, B4 and addendum): › (`chevronRight`) on a text action that goes to another place (1b's "See all", Home shelf's "See all gear & beans"); → on a button that moves the same sheet on to its next step (5a's "Add tasting note →").
  - Home's shelf rows (17a / 17b) open nothing: they are information, with no chevron and no pressed state (Round 15 addendum). The full list is one tap away through "See all gear & beans ›".
- **Text actions are ink + underline (2026-10-09).**
  - The underline may be left off where the position already says "action", e.g. the slot right of a sheet title, or beside a search field.
  - **Never brown.** Brown marks a value the user entered; on an action, that mark fades. Brown carries only entered values, and `state.error`, which is about them.
  - **Destructive actions are red (2026-11-09, Round 24).** A command that deletes something saved, or throws away input the user would lose by leaving, sets its label in `color.text.destructive`, and its bin glyph in `color.icon.destructive`. Only the label and the glyph: never a fill, a frame or a shadow. It keeps its form (secondary button, text action with underline, row with bin), so colour still never says "pressable" on its own.
    - A confirm sheet for a delete has **no primary**: the delete is a secondary button with the red label, on top, at 56; "Keep it" sits under it at 52.
    - Undoing input in place is not destructive and stays ink: a field's clear ×, the axis's Clear, a filter's ×, Reset in Sort.
    - Confirmation and undo stay (`gaps.md` 18); the colour adds to them.
    - `color.text.destructive` is used for nothing else. It sits beside `color.axis.bitterness` but never takes its forms (bar, key), and Bitterness never takes its form (words).
- **Detail — a text-only action is underlined. Colour alone never tells pressable from not pressable (2026-10-09).** The means is the one `text.inlineAction` already defines (an inline text action = underline); size, weight and case follow the context. First use: the taste axis Clear. Twelve text-only actions in the mocks rely on colour alone (2b, 5d, 6d, 7b, 8c, 8e, 8f, 8h, 8l). They are not changed yet (report 2026-10-09).
- **Scope of the next rule (2026-10-11)**: it is the rule for parts that are options themselves (chips, tags, segmented options). In a **single-select row that carries a marker** (the radio list), the **marker** shows selection (§9 Radio marker); the row itself needs no fill.
- **An outline with no fill never means "selected" (checked 2026-10-09).**
  - In all 30 screens every selected option is **filled with ink**.
  - 12 are fill + a 2px ink frame: 3a and 8m checked boxes, 3e's switch (D-20), 6d "Home brewer", 8i's five weekdays, 8j "An idea", 8l "Words".
  - The segmented options are an ink fill with no frame: 2a "All", 2b "Month", 3a "Brewer", 3c "Light", 3e "Grinder", 3f "Newest", 3g "Light" (added 2026-10-09), 5d "Barista", 5e "Ready-to-drink".
  - Not options: 3b / 4a "Default" and 8d "This week" are 9px badges.
  - A 2px ink outline on the card colour is a pressable control: icon buttons, switch knobs, **unchecked checkboxes and unselected radio markers**; a frame that holds things is 2px `border.container` since Design Round 22 (§1 Border colour) (decided 2026-10-12, as 3a draws them; 8c's `border.muted` box is the disabled look, not the unchecked one).
  - Keep it that way. The one exception, 8f's "juicy 9", is drift D-23.
- **A label that cannot be pressed looks like a Badge**: tinted fill, no `border.muted` outline, badge sizes.
- **Except one display form, the attribute tag** (8d "Blackcurrant"; 6a's "Acidity high" until 2026-10-21): a 1.5 `border.muted` outline on no fill, padding 7/9, 11px label. It is never pressable on its own; on 8d it describes a suggestion and leads nowhere. 6a now shows its band names as Badges (Design Round 11, D6): outline tags would read as options inside a card that is a button.
- **So the outline alone does not mean pressable; height does.** A pressable option is 44pt. The attribute tag is about 29.
  - In the mocks the two differ by fill (raised vs none) and size (13 vs 11px); in the build the 44pt height is the decisive cue.
  - The pressable word tags (8f, 8h, about 34 in the mock) are built at 44.
- **Word tags are pressable**:
  - 8h says so on screen: "Tap a word to rename it everywhere, or merge it into another."
  - 8f's "juicy 9" leads to 8l, whose heading is "9 cups say "juicy"" (the counts match).
  - Settled 2026-10-07 together with 6a / 8d, as one decision.
- **Every pressable carries its screen-reader role and state.** Role: button, radio, checkbox, switch or tab. State: selected, checked or disabled. This is the affordance that does not depend on sight (`gaps.md` item 11).
- A switch's shape (track + knob) explains itself; it only needs its role.
- The weekday selector (8i) takes the option form, so 39 → 44.
- `cursor:pointer` is a web hover cue; native apps have no cursor. On web, `Pressable` sets it itself.

### Values that cannot be edited are displayed, not disabled (added 2026-10-11)
- When an entered value must not be edited (the cup edit screen's rating, axes and flavours), **show it read-only, do not disable it**: 2c's display — the entered (brown) AxisReadout, flavour Badges with no frame, stars that do not press.
- **Disabled is only for options in a set** (§1 Disabled options, Selection limit): something that could be chosen but cannot now.

### A sheet with a handle closes on a swipe down (added 2026-10-23)
- **If a bottom sheet draws the handle (`size.sheet.handle`), it follows a swipe down and closes** (Design Round 12, 13). Every sheet in the app draws it, so every sheet does: past 25% of its height, or a 300pt/s flick (15b's tuning, Round 8). Built: §9 Bottom sheet `swipeToClose`.
- **On a confirmation sheet a swipe always means Cancel**, the same as tapping the dimmed page. A swipe never deletes, removes or discards.

### OS-drawn controls (added 2026-10-11)
- Controls the OS draws (the date spinner, the keyboard) are **outside the rules for typeface, weight and corner radius**: the spinner is SF Pro with a rounded selection band. We set only what the API allows (text colour `text.primary`).
- **Consult before using any other OS control.**

### Selection limit (added 2026-10-07)
- **Applies to every capped multi-select**: 3a (8), 5b (5), 8c (3). The selection logic is shared. An uncapped set (8i's weekdays) runs through the same logic with no limit: it never locks and **shows no count** (never "∞ of ∞").
- **At the limit, the unselected options lock.**
  - They take the disabled look: label `color.text.muted`, checkbox border `color.border.muted`. 5b's Search opener locks too.
  - Locked options do not respond: no press feedback, no haptic (§1 Pressed: disabled does not respond).
  - To a screen reader they are disabled, with the hint "Limit reached — deselect one to choose another". **The line sets the meaning, not the copy (2026-10-20)**: each screen's hint says the limit is reached and how to free a choice, in its own words (5b: "Limit reached, 5 of 5. Deselect a flavour to choose another."; 3a with a full shelf: "No slots left. Remove gear from My gear to free one.").
- **Selected options stay live.** Deselecting one unlocks the rest at once.
- **The count explains it**: at the limit an inline count turns `color.text.accent` ("5 of 5", "3 of 3 picked"). **Not a header stat (2026-10-20)**: 3a's "8 / 8 Selected" is the compact header's running total, always accent; there the light impact and the locked-row hint mark the limit.
- **A light impact at the moment the limit is reached, once.** "Now locked" reaches the user wherever they are looking. A press on a locked option stays silent.
  - **Exception, 3a's gear cap (2026-11-17)**: a press on a locked gear row, or on the locked "Not listed — add your own", gives the **warning** haptic and is counted (`gear_cap_pushes`, `data-model.md`): wanting a ninth piece is the event, so it can't be silent. §9 "Add gear at the cap".
  - **Exception, 5b's locked Search opener (2026-10-10)**: a press gives the **warning** haptic. Search opens a sheet rather than choosing an option, and a press that opens nothing gave no sign at all. Settled 2026-10-11: actions warn, options stay silent (§1 Haptics).
- Why lock rather than allow the tap and then refuse: an option that looks pressable but will not select is a small failure each time.

### Disabled options (added 2026-10-07)
- **One disabled look for every option in a set**:
  - label `color.text.muted`;
  - frame / box `color.border.muted`;
  - no press feedback, no haptic.
- **Applies to**: single-select chips, flavour chips, checkbox lists, checkboxes, the weekday selector. The selection limit uses this same look; it was defined there first and is reused, not duplicated.
- **The look is the same, but there are two reasons**:
  1. **The limit is reached** (deselecting another brings it back). The count explains it.
  2. **This option itself cannot be chosen now.** Its own meta line says why (11c: "roasted Apr 12, after this cup"), and the screen reader states the same.
- **Markers differ too (decided 2026-10-12)**: an unselected checkbox or radio marker is a **2px ink frame, unfilled**; a disabled one is a **2px `border.muted` frame**, with the label in `text.muted`. So a disabled row differs in its marker and its label, not the label alone. An unfilled ink frame is not read as selected (the rule below: an outline with no fill never means selected).
- **A disabled option always shows on screen why it can't be chosen (decided 2026-10-12)**:
  - **a row** → its own meta line states the reason (11c);
  - **chips and tags** → the set's count explains it (Selection limit);
  - **never build a disabled option whose reason cannot be shown.**
  This closes `gaps.md` 12 as a rule; no screen has to solve it on its own.

### Animation systems (added 2026-10-07; revised 2026-12-02)
- **Timed animations run on Reanimated** (Uryu, 2026-12-02, after a device check): press scale (`usePressScale`), sheet and overlay slides, fades, height expands, the tab underline, BagLift. RN `Animated`'s native driver asks its display link for no frame rate, so on a ProMotion iPhone it ran at 60 while Reanimated runs at 120. Height animations also leave the JS thread.
- **A sheet or overlay starts its slide on its first layout**, so the first frame is on screen, and a sheet slides by its own height, not the window's.
- **Scroll-linked values stay on Animated** (`Animated.event` on a scroll position): the header collapse, the aligned grain, Records' pinned group headings, the tile pull-down. They follow scroll events, not a display link.
- **Gestures that follow the finger use Reanimated + gesture-handler** on the UI thread (the taste axis drag, the edge swipe, the sheet's swipe to close, the star slide).
- Superseded: "do not rewrite the existing ones" (2026-10-07).

### Declarations that appear zero times in 30 screens
These absences are design facts, not oversights — but several of them are also why `gaps.md` exists.

`font-variant` · `font-stretch` · `text-underline-offset` · `rotate` · `overflow-x` · `overflow-y` · **`text-overflow`** · **`-webkit-line-clamp`** · `-webkit-box-orient` · `animation` · `backdrop-filter` · `aspect-ratio` · **`outline`** · `pointer-events` · `user-select` · `object-fit` · `mix-blend-mode` · `position: sticky` · `position: fixed`

Consequences worth stating out loud:
- **`outline` 0 → there is no focus ring in this design.** The only focus expression is the text caret.
- **`text-overflow` / `-webkit-line-clamp` / `overflow-x` / `overflow-y` all 0 → long-text behaviour is undefined everywhere.** See `gaps.md` item 1.
- `position: sticky`/`fixed` 0 → every pinned panel is `position: absolute` inside the screen frame.

---

## 2. Color Tokens

Grouped by role. Every hex is a value that qualified **inside that role** (≥3 screens), was merged into one under the two gates, or was promoted as mechanism-bound (marked **A**). Sub-roles with no qualifying value of their own are **aliases** — they point at a sibling token and introduce no new hex.

**Cross-role consistency: all 45 raw colors were checked for role-dependent merge targets. Two inconsistencies were found and both resolved** (`#DDD0C8` → `#E4D6CC` in both border and fill; `#C2B4AB` unified as one mechanism token). No further audit needed.

### Text
| token | value | evidence |
|---|---|---|
| `color.text.primary` | `#273D22` | 30 screens; the product's ink |
| `color.text.secondary` | `#5C5049` | body-text 18 screens / secondary-text 21 screens |
| `color.text.muted` | `#6B5D55` | secondary-text 29 screens / 237 uses — the most-used text colour |
| `color.text.placeholder` | `#9B8F87` | **an empty field's invitation** (added 2026-10-12, decided on device: `text.secondary` read like an entered value): every placeholder (3c's fields incl. Bean name's "e.g. Ethiopia Guji", the search field, 5b's My words), 5a's "Add a bag" / "Add gear" rows. ~~and the label and glyph of an add slot~~ — **an add slot (`EmptySlot`) is ink again (2026-10-14, Uryu: as 3d draws it); it is an action, not an empty field.** The tab bar's inactive grey; 3.08:1 on raised, the 3:1 floor. Settles D-38 |
| `color.text.accent` | `#9E5202` | 19 screens; section eyebrows, brand emphasis |
| `color.text.accentStrong` | `#8A4602` | 4 screens; paired with `accent`, used on tinted grounds |
| ~~`color.text.link`~~ | ~~`#05639C`~~ | **Removed 2026-10-20**: its use was text actions, which are ink (§1 Tap affordance; Design's T-6 reply). Blue stays as `color.action.bg` / `state.pressed.action` (in force) |
| `color.text.success` | `#4A6640` | 5 screens; "set", "done" confirmations |
| `color.text.destructive` | `#B4153F` | **a command that deletes** (Design Round 24, 26a): its label, and the bin as `color.icon.destructive`. Never a fill, frame or shadow; nothing else (§1 Tap affordance). 5.82 on ground, 6.59 on raised, 4.74 on `state.pressed.surface`; ΔE00 9.2 from `axis.bitterness` |
| `color.text.onInverse` | `#F4EDEA` | text on `#273D22` grounds |

`#5C5049` / `#6B5D55` are **two deliberate tiers** (ΔE00 4.84, both qualifying in the same roles) — Gate A. Never merge them. Same for `#9E5202` / `#8A4602` (ΔE00 5.35).

### Surfaces
| token | value | evidence |
|---|---|---|
| `color.surface.ground` | `#F4EDEA` | 16 screens; the screen behind everything |
| `color.surface.raised` | `#FFFCFA` | 28 screens; cards, sheets, fields. Absorbed `#F9F5F2`, `#FFF8F1` |
| `color.surface.sunken` | `#EFE4DC` | 5 screens; recessed areas. Absorbed `#F0E7E1`, `#EFD9C2`→ see error |
| `color.surface.inverse` | `#273D22` | selected chips, inverted rows |
| `color.surface.muted` | `#E4D6CC` | 14 screens; thumbnails, tracks. Absorbed `#DCD0C8`, `#E8DCD3`, `#E0D2C8`, `#DDD0C8` |
| `color.surface.mutedStrong` | `#D9C7BB` | placeholder thumbs. Absorbed `#D8C9BF`(fill), `#CFC1B6` |

### Borders
| token | value | evidence |
|---|---|---|
| `color.border.strong` | `#273D22` | 30 screens / 234 uses; every `2px` box outline |
| `color.border.muted` | `#C8BCB4` | unselected frames, tracks |
| `color.border.soft` | `#D8C9BF` | 20 screens; hairlines inside cards |
| `color.border.subtle` | `#E4D6CC` | 18 screens; the weakest divider |
| `color.border.medium` | `#B3A69E` | 5 screens; the AxisReadout fill, the 5c ghost / delta (and the retiring display axis) |
| `color.border.accent` | `#8A4602` | tinted badges and brown-bordered chips |
| `color.border.container` | `#C8BCB4` | alias of `border.muted` (Design Round 22): a container's 2px frame and chrome edges (§1 Border colour) |

`color.border.muted` / `soft` / `subtle` all qualify independently (Gate A, ΔE00 3.07–3.63). They are three real tiers.

### Dividers
**One divider, everywhere (Uryu, 2026-11-15): `color.divider.hairline` (`#E4D6CC`) at `shape.borderWidth.divider` (1).**
- **What is a divider**: every line that divides — list and sheet rows' hairlines, every typed field's underline (the bag / gear forms', Add a bag's name and Roaster), Profile's stat rules, Search's rule and tab line, the shelf's first-row rule, 3f's, 8g's and 21a's rules, and the dashed card split (`dashed.dividerSoft`, 1, dashed).
- **Lighter and thinner than a frame**: two tiers lighter than the frames' `border.container` (`#C8BCB4` → `#D8C9BF` → `#E4D6CC`) and half its width (1 against 2), so a divider never reads as a frame. 1.5 was tried first and read too close to 2.
- **Selection rows have no dividers** (Uryu, 2026-11-15): rows with a chevron that open a picker — 5a / 11a's FieldRows (Bag, Method, Drink…), the bag's facts in Details (Roast level, Origin, Region, Process) — sit apart by their padding alone, as Profile's rows (Design Round 9). Typed fields keep their underline; read-only rows (2c) keep their divider.
- **Not dividers** (unchanged): panel edges (sheet, Save bar, footer: `border.container`, 2), ink indicators (the open tab's and Home's today underline, a focused field's underline), and weak frames (`shape.borderWidth.weak`, 1.5: chips, the delete row, a swatch, the Required bar).
- `divider.hairline` is an alias of `color.border.subtle`. `#D8C9BF` (`border.soft`, `divider.hairlineStrong`) is **not** a divider colour any more.
- There is **no second, stronger hairline tier**. This is consistent with border width being binary and border style being binary — a deliberate restraint. If a stronger separation is ever needed, use the `border` role (a `2px` box outline), do not add a hairline tier.

### Badges / chips
| token | value | used on |
|---|---|---|
| `color.badge.bg.neutral` | `#EDE4DF` | 6 screens |
| `color.badge.bg.accent` | `#F1E3D6` | 7 screens. Absorbed `#F2E4D2`, `#EFD9C2`(badge use) |
| `color.badge.bg.success` | `#E2EADC` | 4 screens ("I made it") |
| `color.badge.bg.info` | `#E6EFF5` | 4 screens ("Barista") |
| `color.badge.bg.raised` | `#FFFCFA` | 8 screens |
| `color.badge.bg.selected` | `#273D22` | 18 screens |
| `color.badge.fg.neutral` | `#5C5049` | absorbed `#6B5D55` (contrast improved 6.19 → 7.62 on `#FFFCFA`) |
| `color.badge.fg.accent` | `#8A4602` | |
| `color.badge.fg.success` | `#2F4A28` | |
| `color.badge.fg.info` | `#0A5E92` | |
| `color.badge.fg.selected` | `#F4EDEA` | on `#273D22` |

`#067BC2` / `#05639C` / `#0A5E92` are **three roles, not three shades**: action fill, link text, badge text. Never merge.

### Icons
| token | value | notes |
|---|---|---|
| `color.icon.default` | `#273D22` | stroke icons, 28 screens |
| `color.icon.muted` | `#6B5D55` | absorbed `#5C5049`(icon-stroke) |
| `color.icon.accent` | `#9E5202` | absorbed `#8A4602`(icon-stroke) |
| `color.icon.onAction` | `#FFFFFF` | absorbed `#F4EDEA`(icon-stroke) |
| `color.icon.rating` | `#C9821A` | 8 screens — **fill, not stroke**; rating stars only |

### Taste axes (identity; Design Round 21, 23a, 2026-11-06)
The five axes only, never as text (§1 Colour roles). Contrast on track / card / ground.

| token | value | contrast |
|---|---|---|
| `color.axis.acidity` | `#7C7D0F` | 3.08 / 4.28 / 3.78 |
| `color.axis.bitterness` | `#9D3D36` | 4.69 / 6.52 / 5.75 (was `axis.roast`, same hex) |
| `color.axis.body` | `#614A87` | 5.21 / 7.24 / 6.40 |
| `color.axis.sweetness` | `#AE5A84` | 3.22 / 4.47 / 3.95 |
| `color.axis.aftertaste` | `#03665F` | 4.82 / 6.70 / 5.91 |

### Action
| token | value | notes |
|---|---|---|
| `color.action.bg` | `#067BC2` | primary buttons, 3 screens+ |
| `color.action.fg` | `#FFFFFF` | |

### Pressed (added 2026-10-04 — see Hard Rules)
Not in the shipped screens. Promoted because the pressed state appears in every tappable component. That is six uses in the base set (Button primary and secondary, SegmentedControl, FieldRow, StarRating, IconButton), with more on every screen, so it clears the rule of two.

| token | value | applies to | why this value |
|---|---|---|---|
| `state.pressed.surface` | alias of `color.surface.muted` (`#E4D6CC`) | raised, ground and transparent-over-raised fills | `surface.sunken` was the semantic first choice but sits only ΔE00 3.16 below ground, too faint for the secondary button. `surface.muted` reads clearly from both raised (ΔE00 9.40) and ground (6.18). Ink stays at 8.32:1 and `badge.fg.neutral` at 5.48:1. `text.muted` (FieldRow meta) drops to 4.45:1, just under AA for 12px, but only while a finger is down. No new hex |
| `state.pressed.action` | `#05639C` | the `color.action.bg` fill | No existing fill token is a darker action blue. Reuses the value of the former `color.text.link` (removed 2026-10-20) as its own role, the same precedent as `border.subtle` / `texture` sharing `#E4D6CC`. ΔE00 9.19 below `#067BC2`; white label contrast rises from 4.55 to 6.42:1 |
| `state.pressed.scale` | `0.88` | surface-less elements (bare glyphs) | Added 2026-10-06. ~0.95 is imperceptible on a 20–24px line or fill glyph; 0.88 reads clearly (a 20px glyph becomes 17.6). Visual only: the touch area never scales |

### Texture
One texture: **paper grain** since 2026-11-17 (handoff-ground v1, Uryu's pick, Turn 34 / 35b). It replaced `texture.dot` (the 7 × 7 tile with a 1px `#E4D6CC` dot, 2026-10-05 to 2026-11-17); `texture.rule` went 2026-10-11 with the old display axis.

| token | value | geometry | coverage |
|---|---|---|---|
| `texture.grain` | rgb(89, 64, 46) at alpha 0–9% (mean about 4.5%) | a transparent PNG tile, `assets/textures/grain.png` / `@2x` / `@3x` (160 / 320 / 480 px), all 160 × 160 pt, softly blurred noise that tiles seamlessly, over `surface.ground` (unchanged) | every page ground |

**Implemented (2026-11-17)**: the base `GrainTexture`, a `surface.ground` view under the tile laid by hand, one `Image` per 160pt cell over the window (about 3 × 6 at 430 × 932), clipped to its parent; RN picks @2x / @3x, so the grain is drawn at the phone's own density and stays fine. `resizeMode="repeat"` (the handoff's suggestion) drew one tile at the top-left on iOS (RN 0.88, on device), so it isn't used. Mounted where the dots were: fixed behind everything, outside any ScrollView, memoised, no props, so every screen inherits it, it never scrolls and never re-renders on scroll (`AppShell` behind the tab pager, `ScreenFrame` outside it, `PushedScreen`). A pinned block draws `AlignedGrainTexture`, shifted by its y mod one tile so its grain lands on the page's. Not an SVG `feTurbulence` (the mock's), which react-native-svg doesn't support. Opaque surfaces (cards, chips, field groups, sheets, the bar's pieces, thumbnails) cover it.

Text on the ground:

| Text | Plain paper | Grain, mean | Grain, darkest pixel | Old dots, on a dot |
|---|---|---|---|---|
| `text.muted` | 5.46 | 5.09 | 4.73 | 4.45 |
| `text.secondary` | 6.72 | 6.26 | 5.82 | — |
| `text.accent` | 4.96 | 4.62 | 4.29 | 4.04 |

The grain costs less contrast than the dots did; only isolated darkest pixels dip under 4.5 for `text.accent`, and the mean holds. The placeholder grey (`#9B8F87`) is a deliberate exception already.

### Mechanism-bound (class A)
Promoted regardless of frequency: a low count here means "only a few screens show this state", not "this state is unimportant.

| token | value | mechanism |
|---|---|---|
| `color.scrim` | `rgba(39, 61, 34, 0.42)` | modal sheet scrim (2b, 3b). The sheet also dims the page behind it with `opacity: 0.45` |
| `state.error.border` | `#9E5202` | 5d |
| `state.error.shadow` | `#9E5202` | 5d, `4px 4px 0` |
| `state.error.surface` | `#EFD9C2` | 5d, the warning summary's ground. The other two error blocks use `#FFFCFA`, which is what makes this a distinct surface rather than drift |
| `state.error.text` | `#8A4602` | 5d (alias of `color.text.accentStrong`) |
| `state.archived` | `saturate(0.7)` | 3f archived bag thumbnails |
| `color.caret` | `#067BC2` | text cursor — 3e, 6d, 8j, 8l. `2px` wide, 18–22px tall, always directly after the last character of an editable field. **The only focus expression in the product** |
| `marker.required` | `#9E5202` | the square bullet on a required section heading |
| `marker.optional` | `#C8BCB4` | the same bullet for optional sections (5e) — completes the pair |

### Component-specific anatomies
Two meters exist. They look similar and are **not** one component: different anatomy, different semantics.

**A. `beanFreshness`** — days since a bag was **roasted** (corrected 2026-10-14; rules in data-model.md "Freshness"): resting / drink now / past peak, a 42-day bar. A clock glyph before it, "Day 7 · drink now" after it (`text.meterLabel`, the marker's green / `text.muted` past peak). **Colours (Design Round 7, 14a)**: the peak band is mint in every state; green fill / marker / label only for drink now; resting and past peak share the neutral pair (`#C2B4AB` / `#8C7E76`) with a `text.secondary` label, told apart by the marker's place and the label. On 3d, once under the last card: "The windows are a rough guide. Your own taste is the better judge." (`body.sm`, `text.secondary`), when any bag has a roast date. Track + peak band + elapsed fill + today marker, `4px` tall. Single-directional, has a notion of completion.

| part | drinkNow | pastPeak |
|---|---|---|
| `beanFreshness.track` | `#E4D6CC` (alias `color.surface.muted`) | same |
| `beanFreshness.peakBand` | `#CFDCC8` **A** | `#CFDCC8` (was `#E4D6CC`: drift, OQ-3 settled 2026-10-14) |
| `beanFreshness.elapsed` | `#7E9675` **A** | `#C2B4AB` **A** |
| `beanFreshness.todayMarker` | `#4A6640` **A** | `#8C7E76` **A** |

The marker is intentionally one step darker than the fill it sits on — it is a `2px` line standing at the right edge of the bar, and matching the fill colour makes "today" unreadable. (4b currently matches them; see `drift.md`.)

**B. `axis`** — the taste axis. **Not specified here**:
- the input is §9 **Taste axis slider** (5b);
- the display is §9 **Taste axis readout** (1b 4a 4b 5c 8f);
- sizes are §5 `size.axis.*`.

The old display axis's parts `axis.rail.derived`, `axis.needle` (12 × 30) and `dashed.track` were **removed 2026-10-11**, once AxisReadout was built. `axis.ghost` and `axis.delta` followed the same day (5c draws its ghost and delta from AxisReadout's spec). The principle they carried (what you put in must never look like what came out of it) is now held by two different components and by colour (§1: entered = brown, computed = neutral).

**C. `tabBar`** — the bottom tab bar's slots and icon colours. Its layout (full width on the bottom edge, 60 row, no shadow) is specified once, in §9 Bottom bar. Four tab slots and one wider add slot, centred in the bar. Appears on 1b, 2a, 4a, 4b, 6a and 8d. *Added 2026-10-04.* The original extraction missed its two raw icon colours, which are written as lowercase hex in the source; they are the only lowercase hex values on the in-scope screens.

| part | value | notes |
|---|---|---|
| `tabBar.slot` | `60 × 40` | Visual box of each tab. The touch area stretches to the bar's inner height (56) to clear `size.tapTarget` |
| ~~`tabBar.addSlot`~~ | ~~`68 × 40`~~ | Removed 2026-11-08 (Round 23): the + is its own piece now |
| `tabBar.icon.active` | alias `color.action.bg` (`#067BC2`) | the current tab's fill glyph |
| `tabBar.icon.inactive` | `#9B8F87` | 6 screens / 23 uses. No in-role sibling to merge into: the fill-icon role otherwise holds only the rating gold |
| ~~`tabBar.add`~~ | ~~`color.surface.inverse` square, `color.text.onInverse` plus~~ | Removed 2026-11-08 (Round 23). The blue +'s plus is `icon.lg.size` at `icon.sm.strokeWidth` (22 / 2.6) |

**Removed 2026-10-20 — `tabBar.icon.accentInactive` (`#C6BBD3`) and `accentActive`**: they coloured the calendar glyph's binding marks, a placeholder for the Try next icon. The Try next icon that replaced it (icon-footer-trynext.svg, 2026-10-10) is one fill, so nothing used them (drift D-45). This was the review trigger written here; it fired.

---

## 3. Text Styles

Composite only — family, size, weight, line height and letter spacing are one unit. **No overrides.** If you want to patch one property of a style, that is the signal to define a new style instead.

React Native has no `em` and no unitless line height, so both are converted: `letterSpacing = em × fontSize` (2 dp), `lineHeight = multiplier × fontSize` (rounded). Authoring notation is normalised to `0.16em` form before conversion.

`lineHeight: 未找到` means no `line-height` was declared on any use of that style. No value is invented; RN falls back to the platform default.

**15 styles.** The original 14 all have ≥3 uses, and 13 of them have ≥3 screens. `text.inlineAction` is promoted as mechanism-bound (class A). `text.note` (2026-10-06) is promoted from the exceptions list (formerly E-3) because it now has a clear role: the tasting-note input.

### Serif (Instrument Serif)
| style | size | weight | lineHeight | replaces | reach |
|---|---|---|---|---|---|
| `display.lg` | 40 | 400 | 41 | 40/1, 40/1.02, 44/1.02, 44/0.8, 42/1.04, 38/1.06, 36/1.08, 34/1.08, 33/1.1 | 12 screens / 29 uses |
| `display.sm` | 30 | 400 | 31 | 30/1, 30/0.9, 30/1.1, 32/1, 31/1, 28/1, 27/1.1 | 14 screens / 25 uses |
| `numeral.hero` | 96 | 400 | 79 | 96/0.82 | 3 screens / 3 uses. Unused since 2026-11-09 (Home's total took `numeral.lg`); kept, Design's call |
| `numeral.lg` | 64 | 400 | 52 | the hero's 0.82 (Design Round 22 §5, 2026-11-07) | Home's cups total, in its panel |
| `numeral.inline` | 22 | 400 | 22 | 22/1, 26/1, 24/1, 21/1, 19 | 10 screens / 33 uses |
| `text.note` | 20, **italic** (upright 2026-10-12 → 12-08) | 400 | 28 | 20/1.4 italic in the mock (formerly E-3) | My words: 5b's and 11a's input, 2c's display; 3e's My settings note. One of §1 Type's two italics. Its `min-height: 84` stays local to the field |

The seven stray display sizes (27/31/33/34/36/38/42) collapse into two steps. The display styles fold to ~1.02. **The numerals keep their authored line heights**: `numeral.hero` 0.82 (79 at 96), `numeral.inline` 1.0.

**Line height is not glyph height (corrected 2026-10-10).** An earlier sentence here said "numerals authored at 0.8–1.0 are folded to 1.02 — at one line there is no visual difference".
- That was wrong twice: the numerals were never folded (the table and tokens kept 0.82 / 1.0), and line height does change what touches what.
- **The nature of the error**: the line-box values were right; the sentence reasoned about the box and left out where the ink actually sits.

Measured from the font file (Instrument Serif, per 1000):
- **Content area** 1.300 em: ascent 990 + descent 310.
- **Digit ink** −10 … 745: 0.755 em. Cap height 720; "g" reaches −215; "Á" reaches 950.

| style | box | ink of digits / caps in the box (CSS) | spills? |
|---|---|---|---|
| `numeral.hero` 96 / 79 | 79 | digits 0.6 → 73.1 from the box top | no. The ink fills the box, so **the box edges are the ink edges** |
| `numeral.inline` 22 / 22 | 22 | 2.1 → 18.7 | no |
| `display.lg` 40 / 41 | 41 | caps 4.3 → 34.5 | descenders ~1.7 below, accents ~3.9 above |
| `display.sm` 30 / 31 | 31 | caps 3.3 → 26.0 | descenders and accents, slightly |

- **Rule**: space around serif text is set by the ink, not left to line-box leftover. A box at or under the ink (the hero numeral) needs real space from its neighbours.
- 1b gives none: "CUPS TOTAL" sits 2px above the digits, where 4a / 4b put 10 + 2 (`drift.md` D-34).
- On iOS the short boxes are replaced by the natural box (§3.2), so the same spacing must come from the container.

### Sans (Archivo)
| style | size | weight | lineHeight | letterSpacing | transform | replaces | reach |
|---|---|---|---|---|---|---|---|
| `title` | 16 | 700 | 未找到 | — | — | 16/700, 17/700, 19/700, 16/700/1.3 | 17 screens / 58 uses |
| `label` | 15 | 700 | 未找到 | — | — | 15/700, 13/700, 14/700, 12/700 | 17 screens / 106 uses |
| `body` | 14 | 500 | 21 | — | — | 14/500 (1.5/1.55/1.6), 13/500, 13.5/500, 15/500/1.6 | 12 screens / 26 uses |
| `body.sm` | 12 | 500 | 18 | — | — | 12/500 (1.4/1.5), 12.5/500/1.45 | 26 screens / 85 uses |
| `body.sm.tabular` | 12 | 500 | 18 | — | — | none (Design Round 10, 19, 2026-10-21) | `body.sm` with tabular numerals: 8l's result heading, whose count changes as you type |
| `count.tabular` | 14 | 600 | 21 | — | — | none (Design Round 17, 21a, 2026-10-31) | a count read against others in a column: 8g's My numbers ("14 notes") |
| `meta` | 12 | 600 | 17 | — | — | 12/600, 13/600, 11/600, 14/600, 16/600, 12.5/600 | 11 screens / 49 uses |
| `label.caps` | 12 | 700 | 未找到 | 0.96 | uppercase | 12/.06–.12em, 13/.06–.12em | 22 screens / 93 uses |
| `title.caps` | 13 | 700 | 未找到 | 1.56 | uppercase | 13/.12em (8f 21d, 8g 21a/21b, and 8b 8c 8e 8h–8o 6d) | a pushed page's title beside Back (added 2026-11-10) |
| `label.eyebrow` | 10 | 700 | 未找到 | 1.20 (was 1.60, 2026-11-09) | uppercase | 10/.08–.16em, 11/.04–.22em, 9/.1–.12em | 28 screens / 235 uses |
| `button.caps` | 16 | 700 | 未找到 | 0.96 | uppercase | 16/.06em, 15/.06em, 14/.08em | 17 screens / 22 uses |
| `text.weekday` | 10 | 700 | 未找到 | 0.20 | — | 10/700/.02em | 3 screens / 21 uses |
| `text.inlineAction` | 11 | 700 | 未找到 | 0.88 | uppercase + underline | 11/700/.08em + underline | 2 screens / 5 uses **A** |
| `tabLabel` | 10 | 600 | 12 | 0.20 | — | none (ours, 2026-10-18) | the bottom bar's tab names (§9 Bottom bar) |

**`body` (14) and `label` (15) are kept separate on purpose.** 14 is the explanatory paragraph (1–2 per screen); 15 is the button label and inline emphasis (~4 per screen). They are different jobs at adjacent sizes.

**`text.weekday` shares family, size and weight with `label.eyebrow` but is a separate style**: its content is already a single uppercase letter so it carries no `text-transform`, and its letter spacing is 0.20 against 1.20 (1.60 until 2026-11-09) — a 6× difference — to keep a single glyph optically centred. Deliberately distinct, not a variant.

**`text.inlineAction`** (3f "Reopen bag", 5d "Go to first") defines the underline that §1 Tap affordance now applies to **every** text-only action (2026-10-09). This style is its 11px caps instance; other text actions keep their own size and take only the underline. It pairs with `color.text.primary` (ink, §1 Tap affordance; Design 2026-10-20: blue means "in force", not "pressable". It paired with `color.text.link` until then). Two screens is a reflection of how many screens have inline actions so far. In RN, `textDecorationLine: 'underline'` is supported; `textDecorationColor` is a separate property — confirm it inherits the text colour, and add it to the token if it does not.

### 3.1 Truncation policy (resolves `gaps.md` item 1 — confirmed by design 2026-10-04)

The shipped screens define no long-text behaviour (`text-overflow` / `line-clamp` 0 uses). This policy is set by the base `Text` component as a closed vocabulary — callers pick a preset, never a raw line count — so every surface showing the same kind of user string clips it the same way.

| preset | lines | applies to |
|---|---|---|
| `name` | 2 | user-supplied names: café, bean, roaster, gear, drink, profile name — list-row titles, field-row values, card titles |
| `shelf` | 1 | **the one exception to `name`**: names in Home's shelf rows (Design Round 15, B3). Both sides keep equal heights so the swipe doesn't jump; a second line would break that. The full names are on Gear & beans (17c / 17d), which keeps `name` |
| `meta` | 1 | the provenance / secondary line under a name (`body.sm`, `meta`) |
| `note` | 3 | tasting-note and memo previews |
| `none` | — | fixed copy (labels, buttons, chips), and detail screens where the full text belongs |

- **Form**: tail ellipsis. Never shrink-to-fit (that patches a composite style — §3 forbids it), never a silent clip by a fixed-height parent.
- **Full text**: reached through the detail screen the row already leads to. No tap-to-expand — it would be an invented interaction.
- **Why `name` is 2, not 1**: roaster/origin names put the distinguishing part last ("…Natural Anaerobic, Lot 17"). One line would hide it. Rows have no fixed height (padding-based), and the right meta column is fixed-width, so a second line keeps the column aligned.
- **CJK**: iOS uses `lineBreakStrategyIOS: 'standard'` (system kinsoku — no line-leading `。、」`, no line-ending `「`); Android keeps `highQuality` breaking with hyphenation off. Tail ellipsis works for CJK as-is.
- **Fixed copy is out of scope**: nowrap chips under translation remain `gaps.md` item 7.

### 3.2 Font face resolution — the (family, weight) → face mapping

Text styles name a family and a weight the way the design does (`Archivo` + `700`). React Native cannot select a weight inside a custom family: every weight is its own registered face. A single mapping layer, `src/theme/fonts.js`, is the system component that bridges the two. It is not a TokenSheet detail; every `Text` goes through it, and OQ-14 extends it.

| family | weight | face (registered name) |
|---|---|---|
| Archivo | 500 | `Archivo_500Medium` |
| Archivo | 600 | `Archivo_600SemiBold` |
| Archivo | 700 | `Archivo_700Bold` |
| Instrument Serif | 400 | `InstrumentSerif_400Regular` |

- `fontAssets` is the face list passed to `useFonts()` at the app entry. Only these four faces load, matching the three-weight rule and the serif's single weight.
- `resolveTextStyle(token)` replaces `fontFamily` with the face for that weight and **drops `fontWeight`**, so the platform cannot synthesize bold on top of an already-bold face. A (family, weight) pair with no face warns in development.
- Token values are unchanged: the mapping is how the platform reaches them, not a correction to them.
- **Planned extension (OQ-14, V1.1)**: the key becomes (family, weight, lang) so ja / zh text resolves to a CJK face of the same weight.

**Platform note — line boxes shorter than the font's natural box (2026-10-04, measured on device)**

Each face's natural line box (ascent + descent + lineGap) comes from its font file. hhea, typo and win agree, and CoreText reports the same values, so every engine sees identical metrics:

| face | ascent / descent / gap (per 1000) | natural box | e.g. |
|---|---|---|---|
| Instrument Serif | 990 / 310 / 0 | 1.300 em | 52 at 40 |
| Archivo (500/600/700) | 878 / 210 / 0 | 1.088 em | 15.2 at 14 |

All five serif styles carry a `lineHeight` below their natural box (`display.lg` 41 < 52, `display.sm` 31 < 39, `numeral.hero` 79 < 124.8, `numeral.lg` 52 < 83.2, `numeral.inline` 22 < 28.6). No Archivo style does.
- **CSS / web** spreads the deficit evenly as negative half-leading, and ink overflows the box without clipping. The token values describe the design correctly in these terms.
- **iOS** takes the whole deficit from *above* the baseline, keeps the full descent *below* it, and clips the text to its frame. Measured on `display.lg`: frame 41, baseline 28.6 from the top, tallest ink ("f", 29.9 above the baseline) cut flat at the frame top, and 12.4 of empty descent above the rule.

This is a platform difference, not a token error.

**iOS adjustment**: `resolveTextStyle` drops a `lineHeight` that is shorter than the face's natural box, so those styles render on the natural box. That box contains every glyph by construction (ascent 39.6 ≥ "f" 29.9; descent 12.4 ≥ "g" 8.6 at 40). Spacing around such text is then set by its container, never by line-box leftover (see §9 Screen shell for the header).
- Home's top panel takes CSS's half of the deficit off each side of `numeral.lg` and its `numeral.inline` values (negative margins from the metrics), so it measures as 23b does: the panel 136 tall, the Taste DNA card's top at 369 on 402 × 874 (measured 369.7, 2026-11-09).
- The rule applies to all five serif styles. Only `display.lg` is in use today; `display.sm`, `numeral.hero` and `numeral.inline` get taller boxes on iOS (e.g. 124.8 for the hero numeral). Their containers must be set when each is first used.
- Web keeps the CSS behaviour; it is a harness target, not a ship target.
- Android is unverified. Check it on the first Android build.

**Platform note — no glyph baseline for Yoga on iOS (2026-10-05, measured on device)**: RN on iOS does not report a Text's glyph baseline to Yoga, so `alignItems: 'baseline'` aligns to the bottom of the text frame instead. Measured on `display.lg`: the true baseline was at 99.6 and the aligned box's bottom landed at 112.7. Do not rely on `baseline` alignment; it silently behaves like `flex-end`.

---

## 4. Spacing & Layout

### Primitive layer — implementation vocabulary, not design vocabulary
`space.2 · space.4 · space.6 · space.8 · space.12 · space.14 · space.16 · space.20 · space.28`

Derived from 24 raw values / 1,536 uses by exact dynamic programming, weighted by use count. Total shift cost **914 px·uses = 0.60px mean**; 9 steps is where the marginal gain dies out (8→9 saves 98, 9→10 saves 24, 10→11 saves 4, saturating at 11).

**Designers do not pick from this layer.** They pick a semantic token below.

### Semantic layer — two axes, because padding is authored as `v h`
Each default is the step the most-used value in that axis folds into.

| token | value | axis evidence |
|---|---|---|
| `inset.container` | `{ v: space.14, h: space.16 }` | v: 380 uses, 14px leads · h: 110 uses, 16px leads (40%) |
| `inset.control` | `{ v: space.14, h: space.16 }` | v: 82 uses, 15/14px (72%) · h: 76 uses, 16px (86%) |
| `inset.controlCompact` | `{ v: space.8, h: space.8 }` | added 2026-10-26 (Uryu), not from the source: a `SegmentedControl` row that should hold one line on narrow phones (2a's category chips, 2b's Group by), with `gap.controlCompact` (6) between chips and a 44 minimum width. 32 tall, hit-slop `inset.control.v − inset.controlCompact.v` (6) above and below back to 44 |
| `badge.inline` | `{ v: space.4, h: space.8 }` | 30 uses — chips that sit **inside a list row** |
| `badge.standalone` | `{ v: space.8, h: space.12 }` | 18 uses — chips that sit **alone on a surface** |
| `gap.tight` | `space.4` | within one meaning unit (label + value, heading + caption) — the 2–6px band |
| `gap.row` | `space.8` | between items — the 9px band |
| `gap.section` | `space.12` | between sections, between cards, **and inside an enclosed surface** (measured mode of bordered cards and sheets) |
| `gap.controlCompact` | `space.6` | added 2026-10-26 (Uryu): **between compact chips only** (`inset.controlCompact`). Horizontal; `tight` read cramped, `row` pushes 2b's Group by off one line at 402pt |
| `gap.axis` | `space.20` | **taste-axis groups only** — an internal rhythm of the `axis` component, not a general-purpose gap |
| `margin.container` | **no default** | see below |

**Chips do not split by whether they are tappable.** What they actually split by is placement context: `inline` fits within a row's height so its vertical padding is minimal; `standalone` sits alone on a surface. Across all 30 screens only **3 chips are tappable at all** (5a's maker picker) — "control" would have been a name for an assumption, not for the data. Both are separate base components in §9.

**Vertical gap has four modes.** The 6–7px band is empty and should stay empty: `tight` and `row` are "stuck together" vs "separate", with nothing in between. `row` → `section` is continuous, and all three are real. `gap.axis` is larger than `gap.section` because it belongs to one component, not because enclosure implies more room — **inside an enclosed surface, use `gap.section`** (that is the measured mode: 5 of 15 bordered cards/sheets).

**Serif ink sets its own space (2026-10-10).** Where serif ink fills its box (the 96px count, §3), the space around it follows where the ink sits, not a unit of meaning. So it uses a **primitive directly**, bypassing the semantic layer (e.g. `space.12` between "CUPS TOTAL" and the count, D-34). This is the §3 ink rule applied, not an exception to this section.

**`margin.container` has no default. Choose a primitive explicitly at the point of use.** Its 66 uses spread across 13 values with the mode representing only 20% — a fabricated default would be more dangerous than none.

### Layout tokens — screen chrome, roughly one use per screen
| token | value | evidence |
|---|---|---|
| `layout.gutter` | 22 | 30 screens / 163 uses — the only horizontal screen padding in the product |
| `layout.screen.top` | 60 | 18 screens |
| `layout.screen.bottom` | 34 | 19 screens |
| `layout.section.gap` | 56 | 12 screens |
| `layout.empty.block` | 100 | 2 screens; bottom room under a floating bar |

### Optical negative margins — kept verbatim, not on the scale
`-2` (13 screens / 14 uses) · `-6` (2 / 2) · `-12` (1 / 1) · `-14` (1 / 1); `-12` / `-14` have no token (`opticalMargin.reset`, no consumer, removed 2026-10-18). These are optical compensations; they are not spacing decisions and must not be snapped to steps.

---

## 5. Size Tokens

Fixed element dimensions. **Never subject to the spacing scale** — snapping these breaks interaction. Named by the component that owns them.

**What goes here (2026-10-10)**:
- **A dimension drawn at the same size in two or more places** (screens or components) is a §5 token.
- **A value computed from other dimensions** is written in §9 as its formula, e.g. the axis handle = track − 8, or the radio's inner mark = 24 − 2 × 2 − 2 × 4.

| token | value | evidence |
|---|---|---|
| `size.tapTarget` | 44 | 26 screens / 79 uses — icon buttons, row controls. The minimum hit area |
| `size.button.primary` | 56 | 17 screens — full-width primary button height |
| `size.button.row` | 44 | a button inside a row or card (3c "Use", 3d's Finish bag strip). Added 2026-10-10: §9 Buttons used `row` with no token |
| `size.button.compact` | 40 | 10 screens — inline buttons ("Add", "Save") |
| `size.button.small` | 36 | 2 screens ("Mark all read", "Replace") — below threshold, recorded for reference |
| `size.control.row` | 52 | 12 screens / 58 uses — rating stars, row-level controls |
| `size.field.height` | 46 | 5 screens — form field height / product thumbnail |
| `size.thumbnail.list` | 66 | 2 screens (2a, 2b) — below threshold |
| `size.thumbnail.summary` | 40 | 5b — the one-cup summary row (added 2026-10-06). A different job from the list row's 66, so a separate size rather than a variant |
| `size.avatar` | 88 | 1 screen (6d) — below threshold |
| `size.tabBar.height` | 56 (Round 23, 2026-11-08; was 60) | both pieces of the floating bar (§9 Bottom bar) |
| `size.badge.numeral` | 22 | 7 screens / 20 uses — numbered step badges, checkboxes |
| `size.checkbox` | 24 | 3 screens / 22 uses; also the radio marker's outer square (§9) |
| `size.switch` | `{ w: 52, h: 30, knob: 22, inset: 2 }` | 8 uses / 4 screens (8g 8i 8j 8m; 3e is drift D-20). Square knob = h − 2 × border − 2 × inset. **The taste axis handle is derived from this geometry** (§9). Added 2026-10-10 |
| `size.weekday.column` | 68 | 6 screens |
| `size.axis.rail` | **28** (30d, 2026-11-14; was 34 from 2026-10-08, size B) | the 5b track height |
| ~~`size.axis.railWidth`~~ | — | **removed 2026-11-14**: the track fills the row between the title and reading columns (166 at 402) |
| `size.axis.inset` | **2** | handle ↔ frame, the Switch's padding (2026-10-08) |
| `size.axis.handle` | `{ w: 20, h: 20 }` | the square handle = track − 2 × border − 2 × inset (30d; was 26); nine stops, 17.25pt apart at 402 |
| `size.axis.dot` | **6** | the dots at the whole numbers (2026-10-08) |
| `size.axis.clear` | **24** | 5b's ✕ square (30b); touch area 44 by hitSlop |
| `size.axisColumn` | `{ title: 88, reading: 56, step: 56 }` | the column grid every axis row shares: 5b's input (30c / 30d) and the readout (31b / 31d). Title 88 is set by ja's アフターテイスト (85); a longer title wraps, the column never widens |
| ~~`size.axis.needle`~~ | — | **removed 2026-10-11** with the old display axis |
| `size.meter.track` | 4 | 2 screens — `beanFreshness` height |
| `size.marker.line` | `{ w: 2, h: 14 }` | marker / caret line width |
| `size.dot.bullet` | 6 | 4 screens / 31 uses — square section bullets |
| `size.sheet.handle` | `{ w: 56, h: 5 }` | 2 screens — bottom-sheet drag handle |

**`size.tapTarget` (44) and the `44px` root padding on 6a are different things that happen to share a number.** The latter is a one-off exception (§10). Never unify them.

---

## 6. Icon Tokens

Stroke width is **inversely correlated with size** in the data (14→3.4, 16→2.6, 18→2.2, 22→1.8), so size and stroke are one composite token, never two scales. 29 observed pairs collapse to 5.

| token | size | strokeWidth | absorbed pairs | reach |
|---|---|---|---|---|
| `icon.xs` | 14 | 3.4 | 13/3.4, 14/3.2, 14/3, 14/2.6, 14/2.4 | 24 uses |
| `icon.sm` | 16 | 2.6 | 17/2.6, 17/2.2, 16/2.4, 16/2.2, 16/2, 16/3, 15/2.6, 15/2.2, 15/2 | 21 uses |
| `icon.md` | 18 | 2.2 | 18/2.4, 18/2.6, 20/2.2, 20/2.4, 20/2.8, 20/2, 19/2.2 | 97 uses — the default |
| `icon.lg` | 22 | 1.8 | 24/1.8, 22/2, 22/2.4 | 9 uses |
| `icon.xl` | 38 | 2.0 | 38/2 | 8 uses |

Icons are stroke-based and take `currentColor`. `icon.xl` widens the stroke back to 2.0 because it is a decorative large glyph, not a UI control.

**Fill icons are a separate system** — no stroke width, fixed colour, and in practice one job:
| token | size | colour | reach |
|---|---|---|---|
| `icon.fill.sm` | 14 | `color.icon.rating` | 17 uses — rating stars |
| `icon.fill.md` | 20 | `color.icon.rating` | 2c's rating line (its mock; added 2026-10-13, was drawn at 14) |
| `icon.fill.xl` | 38 | `color.icon.rating` | 7 uses — hero rating star |

*Correction (2026-10-04)*: fill glyphs have a second job. The tab bar's icons are also fills; their colours live in the component anatomy (`component.tabBar.icon`, §2 C), not in `icon.fill`. The extraction missed them, which is why this section originally said "one job".

Three 16px fill icons in 3b use other colours and are true exceptions (§10).

---

## 7. Shadows

All hard: blur 0, isotropic offset, single ink. Offset **scales with the element**, so this is a rule rather than three loose values.

| token | value | rule | reach |
|---|---|---|---|
| `shadow.control` | `3px 3px 0` `color.text.primary` | inline controls, 40–48px tall | 3 uses |
| `shadow.floating` | `4px 4px 0` `color.text.primary` | width-flexible or floating elements (auto-width buttons, the 90%-wide tab bar) | 10 uses |
| `shadow.primary` | `5px 5px 0` `color.text.primary` | full-width primary buttons (h56, w100%) | 13 uses |
| `state.error.shadow` | `4px 4px 0` `#9E5202` | error state (5d) **A** | 3 uses |

**RN implementation note**: a blur-0 isotropic hard shadow cannot be reproduced with standard RN shadow props — iOS exposes `shadowOffset`/`shadowRadius`/`shadowOpacity`, Android only `elevation`, and `elevation` cannot express zero blur. **Decided (OQ-6)**: the base `HardShadow` component layers an ink-filled View the size of the element behind it, translated by the token's offset. Same result on both platforms, no new dependency. Tokens are unchanged.

---

## 8. Border & Dashed Semantics

`dashed` is a **semantic system, not decoration** (58 uses / 21 screens). It never means "draft".

**Dashed has two uses, and only two (decided 2026-10-18, Uryu).**
- **A frame: an empty or not-started state.** Something with nothing in it yet, or not begun: an empty list's frame, a bag not opened yet (`dashed.sealed`), a required field not filled yet (`dashed.requiredSlot`), 5d's empty required swatch (`state.error.dashed`). - **A line: two parts of one block.** `divider.soft` (1.5 dashed `border.soft`) splits a single card or block into two parts that belong together — the bag card's info over its "Finish bag" strip, the star card's stars over their caption, Edit bag / Edit cup's sections. A line *between* blocks or list items is never dashed (Round 9: list items have none; a list's header line is solid).

**It never says "you can press this."** A pressable add entry is a button like any other (§9 Add button; the lists' add rows; 5b's Search opener), never a dashed slot. Superseded: the 2026-10-06 rule that dashed also marked "an entry for adding something", and the 2026-10-07 rule that a dark dashed frame could be pressed and a muted one could not.

| token | value | meaning | reach |
|---|---|---|---|
| `dashed.emptyFrame` | `2px dashed` `color.border.muted` | an empty state's frame, not a thing to press (2a's empty list frame; not built). Was `border.addSlot.inert`, which also covered a blocked add button (now a disabled button) | 1 use |
| ~~`border.addSlot`~~ | — | **removed 2026-10-18**: the pressable add slot. Its uses became buttons (§9 Add button, the lists' add rows, 5b's Search opener) | — |
| `divider.soft` | `1.5px dashed` `color.border.soft` | a secondary line inside a card, separating meta or a closing remark from the body | 24 uses |
| `border.track` | `1.5px dashed` `color.border.muted` | **retiring** with `axis.rail.derived` (see above). The axis rail of a value the user did not enter, only. Since 2026-10-07 it no longer covers the search placeholder, which moved to `border.addSlot` (drift D-21) | 14 uses |
| `state.error.dashed` | `1.5px dashed` `#9E5202` | error emphasis (5d) **A** | 1 use |

**RN implementation note**: iOS cannot dash a single border side. Single-edge dashed lines (`divider.soft` and the like) render through the base `DashedRule` component, which clips a fully dashed box to its top edge. Full dashed frames (`border.addSlot`, formerly `border.empty`; the 5d error swatch) use `borderStyle: 'dashed'` directly.

---

## 9. Patterns — screen-level regularities

### Screen shell
Every screen is `layout.screen.top` (60) → content → `layout.screen.bottom` (34), with `layout.gutter` (22) as the only horizontal padding. The header block is title + optional right-aligned meta, **open at its foot** (revised 2026-10-26, Uryu: the source's `2px solid` bottom border is not drawn; the header ends on its padding). Below, "the rule" in the header notes means the header's foot; distances measured to it are kept, and heights "to the rule's bottom" are 2 less now. 6a is the one screen with a shallower top, a one-off exception (§10, OQ-8); use `layout.screen.top`.

**RN implementation note (base `ScreenFrame`, 2026-10-04)**: the source frames measure 60 / 34 from the device edge, so they already include the status bar and home indicator. On device: top = `max(safe-area top, layout.screen.top)` and bottom = `max(safe-area bottom, layout.screen.bottom)`. On notched iPhones the inset wins (e.g. 62 at the top on iPhone 16 Pro). On devices without a notch the design value wins. An optional leading control (the 5a close button) sits above the title at `gap.row`. The source's 10px header gap is an equidistant value the scale already absorbed, so it is not drift.

**Title-to-rule distance (2026-10-04)**: set by the header's bottom padding, `space.8`, not by line-box leftover. On iOS the title renders on Instrument Serif's natural box (§3.2), which ends at the descender line, 12.4 below the baseline. So baseline → rule = 12.4 + 8 = **20.4**, the source's distance (40px box + 14px padding).
- Measured on device for "Profile", "Home", "Record coffee" and a descender test string ("Typography"): nothing clips at the top or the bottom; descenders clear the rule by 11.7.
- **Resolved — accepted platform difference, do not re-open (2026-10-04)**: on iOS, title ink sits about 5.5pt lower in the header than in the source, and the header is 5pt taller (52 + 8 against 41 + 14). The spec was drawn under CSS line-box rules, which place the baseline 34.1 below the box top. iOS's natural box places it 39.6 below. Closing the gap would mean trimming the top of the line box, which is exactly the clipping bug this fix removed. The offset is the correct result on iOS, not a defect.

**Header meta, page scroll, footer (base `ScreenFrame`, 2026-10-05, first used by Record coffee)**:
- **Meta**: the optional right-aligned header meta (5a's date / time) sits at the foot of the header, `space.14` from the title column. Its bottom padding is `space.12`. The source sets the meta 6 above a header foot that was itself 14 above the rule, 20 in all. With the header padding now 8, the meta takes 12 to stay 20 above the rule, which lands its baseline 2.1 above the title's, as in the source. Title-to-rule geometry is unchanged.
- **Scroll** (revised 2026-10-06): with `scroll` the header is **pinned** and **collapses** as the page scrolls (Header collapse, below). The content scrolls beneath the rule. Superseded: the whole page scrolling with the header, as in 5a's `overflow: auto` root.
- **Footer**: the footer panel follows the body. It sits on `color.surface.raised` with a 2px ink top rule, padding `space.20` on top, `layout.gutter` at the sides and `max(safe-area bottom, layout.screen.bottom)` below, and stacks its children `gap.section` apart. Like the source's `margin-top: auto`, it sits at the bottom when the content is short and follows the content when it is long. The body keeps `gap.section` of bottom padding so the last block never touches the footer rule (the source's `auto` can collapse to 0).

**Compact header — current (revised 2026-10-07, on review)**: the Record sheet's header, shared by Log a cup (5a) and Tasting note (5b).
- **Layout**: the control and the title share **one row at the left**: Log a cup's close, Tasting note's back arrow, `space.12` before the title. The date / time (Log a cup) or "Step 2 of 2 / Skippable" (Tasting note) is the **standard right-aligned meta**: two lines, right-aligned, `gap.tight` apart, its foot 20 above the rule.
- **Geometry**: otherwise identical to the standard header. Title padding `space.8`, then the rule, and the same 122 to the rule's bottom on iPhone 14. The header ends on the title again, so the standard padding applies.
- **Vertical alignment**: the control is centred on the **title's cap band** (cap top to baseline), measured from the title's own text layout (`onTextLayout`: ascender, capHeight). It is not centred on the line box, and there is no fixed optical constant: the old +4 described a title + date column that no longer exists.
  - Measured on iPhone 14: control centre minus cap-band centre is 0 for "Log a cup" and 0.3 for "Tasting note".
  - It holds for any title and any font; for ja this replaces the per-language +4 / 0 split.
- **Title (2026-11-10, Uryu)**: `title.caps` in ink on every compact header, the pages that aren't tabs, as 8f / 8g draw it (21a, 21d). Was `display.lg`, which the other boards still draw.
- **Collapse**:
  - the row rises to the safe-area top; the title no longer scales (`title.caps` is already small; it scaled while it was `display.lg`);
  - the control moves with the row and stays centred on the scaled cap band (never fades, §1);
  - the meta fades.
- Superseded (the 2026-10-05 layout below): the date / time under the title, and the header ending on it with `inset.container.v`.

**Compact header (base `ScreenFrame` `compact`, 2026-10-05, Record coffee) — superseded 2026-10-07**: an evaluation layout that reclaims vertical space and keeps the close control reachable.
- **Layout**: the close `IconButton` and the title column share one row, `space.12` apart (widened from `gap.row` on review). The title column is the `display.lg` title, then `gap.tight` (heading + caption are one meaning unit), then the date / time on one line (`label.caps`, `gap.row` between the two strings). The title stays at `display.lg`; ja / zh titles need its width budget.
- **Spacing to the rule**: `inset.container.v` (14). The header now ends on an Archivo line whose natural box matches the CSS line box, so the source's 14 applies as-is. The `space.8` of the stacked header only ever corrected for the serif title's 12.4 descent box.
- **Vertical alignment**: the button is centred on the title column's line boxes (title + `gap.tight` + date line), then shifted **+4pt down** as an optical correction. The column's visible ink starts 10.8 below its top (Instrument Serif's empty ascent above cap height) and ends 2.5 above its bottom (the date line's descent), so the box centre sits about 4 above the ink centre. Tuned by eye at 3× across 0…5 on the 390pt device: 0 and 3 read high, **4** reads centred, 5 reads low.
- **ja**: pure centring is correct for ja. Hiragino's 40pt line box leaves only 3.4 empty above the ink, and 0 reads centred. The fixed +4 makes ja read about 4pt low. Decided 2026-10-05: ship +4 (English is the only shipping locale) and move the per-language value into the OQ-14 mapping.
- **Pinned**: with `scroll`, the header (rule included) stays fixed and only the content below the rule scrolls. The ScrollView starts at the rule and clips there. Verified: header pixels are byte-identical between scroll positions.
- **Measured (390 × 844)**: header to the rule bottom 145.3 (the stacked header was 174); viewport below the rule 698.7, content 728, so it scrolls 29.3. The button + "Log a cup" take 184 of the 346pt row, with 162 clear. 「コーヒーを記録」 and 「コーヒーの記録」 are both 278 wide, fitting the 290 title budget with 12 clear.
- **Do not use `alignItems: 'baseline'`** for this row: see the §3.2 platform note.

### Section rhythm
Section heading = a `size.dot.bullet` square (`marker.required` / `marker.optional`) + `label.eyebrow`, optionally a right-aligned status (`icon.xs` + `color.text.success`). Then `gap.section` to the content.

**Stable height (base `SectionLabel`, 2026-10-05)**: the row reserves `icon.xs` height (14) whether or not a status is shown. The check glyph is taller than the eyebrow line box (about 11), so rows with SET / PRE-FILLED used to be 3pt taller, and a REQUIRED → SET or unrated → SET change pushed everything below it down. Measured on device: no status and all five statuses give 14; tapping the first star moves nothing. The status text is not shrunk; only a wrapping label can make the row taller.

### List row
**No item dividers (Design Round 9, 2026-10-18)**: in every app list (Records 2a, Home's Recently sipped 1b and My gear / My beans 4a / 4b, the Bag / Method pickers, 3a's gear list and the search sheet's list) items are set apart by spacing alone, `spacing.inset.listRow` (12 vertical; Round 9 draws 12 and 11, and 11 folds to 12), with the list's gap 0. The one line between a list's header and its first item stays; the line on the second item onward and under the last item is gone (Home's "Manage my beans" too sits under the last row with no rule, as 4a / 4b draw it). Out of scope: dashed lines, the field dividers inside a card (2c's "What I logged", the FieldRows in 5a / 11a), the search list's 2px frame.

`[thumbnail] [content column] [right meta column]`. The right column stacks rating over date, right-aligned — dates and ratings align down the whole list because they live in a fixed-width column, not at the end of a text run. Content column: title (`title`) → chips (`badge.inline`) → provenance (`body.sm`) → tasting note (`body.sm`, `color.text.muted`).

**Row order — one rule for all three modes (2026-10-06)**: **line 1 = what was drunk** (bean name / drink / product name), **line 2 = where it came from** (roaster / café / **store**). Do not add a per-mode rule: the principle is one; only what "where it came from" holds differs by mode.

| mode | line 1 (`title`, `name` truncation, ≤ 2 lines) | line 2 (`source`, `meta` truncation, 1 line) |
|---|---|---|
| I made it | bean name | roaster · process |
| Barista | drink | café |
| Packaged | product name | **the store** (Bought at) — **not at this stage**, so the row is **one line**, with no empty line 2 (Design Round 7, 14b). When Bought at returns, line 2 is the store, as 2a / 13a / 1a draw it ("7-Eleven · Can 185 ml") |

- **Corrected 2026-10-14: this row said "Packaged line 2 = brand".** That was **an analogy** from bean name / roaster, written 2026-10-06, **not drawn in any mock**: the mocks put the store on line 2, and 5e's only brand-like field ("Brand") holds brand and product in one value ("Boss Craft · Black"). A packaged coffee's name usually carries its brand, so there is no separate brand field (Design Round 7: none needed later either). Rules written by analogy rather than from a mock may exist elsewhere; check them against the mocks before relying on them.

- Why this direction: line 1 is the two-line heading slot. Putting a MapKit café name there (the longest and least predictable string) would put the most fragile text in the most prominent place. As line 2 it falls under the one-line rule below. A proposal to swap Barista / Packaged (source first) was withdrawn on review.
- I made it's line 2 stays "roaster · process". Changing it to the brew method waits for a brew-method input (`gaps.md` 10): without one the line would be empty.

**Long names (2026-10-06)**: café and brand names come from the user or from MapKit, whose official names run long. **The DB stores the full name; only display truncates.**
- Café and brand names: **1 line, tail ellipsis** (`meta`).
- Drink and product names: **at most 2 lines** (`name`).
- This holds wherever they appear (list rows, field values, pickers); the full name is reached on the detail screen.

### Card
`2px solid color.border.container` (ink until Design Round 22; §1 Border colour) on `color.surface.raised`, `inset.container`, internal groups separated by `gap.section`, meta separated by `divider.soft`. No radius, no shadow unless it is a control.

### Notice (13a / 13b, Design Round 5, 2026-10-13)
A one-line confirmation above the bottom bar, today only after a delete: **"‹cup title› deleted."** (the title by 2a's rule, `cupTitle`).
- **Look**: `color.surface.inverse` with `color.text.onInverse`; square, no border, no shadow; min `size.notice.minHeight` (48), `space.16` a side. The name in `text.noticeName` (14/700), one line, truncates; "deleted." in `text.notice` (14/600), never truncates.
- **Place**: `spacing.gap.section` (12) above the bar — **the same place on every screen**, including those pushed over the bar (3d, after a bag is deleted in 3g): decided 2026-10-15 (Uryu), so it never moves with the screen. **Width: the screen gutter** (`layout.gutter`) on both sides — the mock's 90% is the old floating bar's width; the built bar is full width with its icons inside the gutter (drift D-55).
- **Motion**: `motion.expand` in (fade + rise `space.8`), `motion.notice.hold` (2s), `motion.expand` out. Reduce Motion: fade only.
- **Behaviour**: not pressable, touches pass through; no close, **no Undo** (11b: a delete can't be undone). A new notice replaces the one showing. The sentence is announced to the screen reader.

### Bottom sheet (2b; 3b's action sheet removed by drift D-26)
Planned uses (2026-10-09 / -10):
- the confirmation for "Remove from my gear" and "Delete this bag", built like 3b's former action sheet (`gaps.md` 18);
- the search sheet shared by the flavour tags' Search and the bag's Origin: built once, for the flavour tags first, then reused.

`position: absolute`, pinned bottom, `color.surface.raised`, `2px solid` top border, `padding: 22 22 34`, a `size.sheet.handle` bar centred at the top with `-6` optical margin. Behind it: the page at `opacity: 0.45` plus `color.scrim`.

**Variants (built 2026-10-10 / -11, base `BottomSheet`)**:
- **wrapping** (picker, date): height follows the content, at most up to `insets.top + space.12`; taller content scrolls inside.
- **full** (search): from `insets.top + space.12` to the keyboard's top, following the keyboard frame by frame. **The bottom padding eases from 34 (the home indicator's room) to `gap.section` (12) while the keyboard is up**, since the keyboard covers the indicator. When the keyboard goes, only the bottom edge moves; the top never jumps.
- **The list's 2px frame stays whole (2026-10-12)**: in the full variant the frame is drawn around the list's area and only its inside scrolls, so the outline is never cut by the sheet's edge or the keyboard (§1: 2px is the box's outline). That the content moves says it scrolls.
- **Sheet titles**: a sheet with a title (picker, date) sets it in `display.sm`, with "Done" opposite. Sections inside take `label.eyebrow`.
- Measured on an SE (375 × 667), search sheet: sheet top 32; the search field row ends and the list starts at 125 (handle, field 46, gaps); first row 52 + the 2px frame, each next row 53.5 (with its divider); the "Add \"Word\"" row is a row like the others (52 / 53.5). With the standard keyboard (216 + 44 predictive bar = 260) the list has 667 − 260 − 12 − 125 = **270pt: 5 full rows** (the 5th ends at 393 of 395). The keyboard could not be shown on the headless simulator; 270pt / 5 rows was confirmed on a device.

### Header eyebrow and stat (2026-10-06)
**Eyebrow**: every tab has a small label above its title, from its mock verbatim, in `label.eyebrow` `color.text.accent`, directly above the title (no gap, as in the mocks).

| tab | eyebrow | source |
|---|---|---|
| Home | Extract Press (renders EXTRACT PRESS; the mock's "MoreCoffee" until the rename, 2026-11-08) | 1b |
| Records | The archive | 2a |
| Profile | Extract Press (the mock's "Morecoffee" until the rename, 2026-11-08) | 6a |

Try next's "Based on {n} cups" (8d) went with its tab (2026-11-08: no Try next tab in V1).

1b and 2a set it at 11 / .22em, which `label.eyebrow` already folds in (11 / .04–.22em, §3), so this is not drift. Record coffee (5a) has none.

**Stat** (`ScreenFrame` `stat`; Records only, 2a's count): the numeral in `display.sm` `color.text.accent` (2a: Instrument Serif 30 / .9, folded into `display.sm`), with "Cups" in `label.eyebrow` `color.text.muted` below it, right-aligned.
- **Placement (revised on device, 2026-10-17)**: 8 (`space.8`) from the numeral's baseline to the label's cap top, and the pair (numeral cap top to label baseline) centred on the title's cap band. Both are measured from the text layouts. It used to be `gap.tight` (4) between line boxes, with its foot 20 above the rule. On iOS's natural boxes that came out as a 15 gap, with the pair about 9 above the title's cap band.
- It is **out of flow** (absolute, right), in the standard and the compact header alike, so the header height stays the title column's (compact: the row's; 2026-10-17. In flow, the stat had made compact headers 14 taller). Every tab's rule then sits at the same height (131 on iPhone 14), and a swipe at rest shows no step. In flow, the numeral's iOS natural box (39) pushed Records' rule 3 lower.
- The value goes through `Intl.NumberFormat` (1,247). Right-aligned, its right edge stays at 367.3 whatever the digit count. Measured at 147, 1,247 and 12,470:
  - numeral left edge 338.3 / 319.7 / 306;
  - the title ends at 127.3, so 12,470 still clears it by 179 expanded and 205 collapsed.
  - Stats now also appear on compact headers: My beans, Finished bags, Add a bag, Add gear, Edit bag.

### Header collapse (2026-10-06)
Every `ScreenFrame` with `scroll`: Records (standard header), and Log a cup and Tasting note (compact header, in the Record sheet).

**Mechanism.** Transforms only, driven by the ScrollView offset through native-driver `Animated` interpolations. No `fontSize`, no `height`, nothing in JS per frame.
- The header box keeps its height. (Until 2026-10-26 the **rule** was its own view moving up by the collapse amount; there is no rule now.)
- The **ScrollView** starts at the header's foot and clips there, so content always disappears beneath the header, never beside it. It moves up by the collapse amount, and reaches past the screen bottom by the collapse distance to stay flush. The content inside moves back down by the same amount, so it still tracks the finger 1:1.
- A spacer the size of the collapse distance keeps the end of the content reachable.
- Collapse amount = scroll offset, clamped to [0, distance]. It is linear by construction: the rule stays glued to the content under the finger. Nothing settles after the finger lifts.

**Title.**
- Standard header: the title column scales around the **title's left baseline**. The baseline is measured from the text layout (`onTextLayout` ascender), not assumed. The column also moves up, so the collapsed title's box top lands on the safe-area top.
- Compact header (revised 2026-10-07): the title scales around its left-centre as the row rises to the safe-area top. The control does not scale (its 44pt target stays). It moves with the row and stays centred on the title's cap band, with the measured offset scaled with the title. The meta fades.

**What each part does (revised 2026-10-06, on review).**
- Serif display text **scales** with the collapse. The title goes 1 → 0.75.
- The stat's numeral **keeps its size** and slides to the collapsed title's baseline, so the collapsed header reads "Records … 147" at one size (30) on one baseline.
- Small labels **never scale**: ×0.75 would take them to 7.5–9px. They **fade out** over the first half of the collapse (`COLLAPSE.fadeBy` = 0.5) while riding the part they belong to. This covers the eyebrow (on the title's top), the stat's "Cups" (with the numeral) and Record coffee's date / time line (on the title's bottom).
- With its date gone, Record coffee's close button re-centres on the title alone, with the optical offset scaled (+4 → +4 × scale).

**Values — the tunables.** One tunable lives in code (`COLLAPSE` in `ScreenFrame.js`). The rest are derived:

| value | rule | iPhone 14 (390 × 844, safe-area top 47) |
|---|---|---|
| title scale | 1 → **`displaySm` / `displayLg` = 0.75** (40 → 30, the next display size; not a new value) | 1 → 0.75 |
| label fade | over the first `fadeBy` = **0.5** of the collapse distance, and always within the reachable distance (a page that scrolls only a little never rests with half-faded labels) | Records 0–18.5. Tasting note 0–10.5. Log a cup 0–6 |
| collapse distance = scroll distance | standard: (title-column bottom) − (safe-area top + 0.75 × title height). Compact: (row bottom) − (safe-area top + max(0.75 × title height, control height)). Capped at how far the page can scroll | Records **37**. Tasting note **21**. Log a cup **21**, capped at its **6** scroll (its header is 23 shorter now, so the page barely scrolls) |
| expanded height (to the rule's bottom) | eyebrow + title column; stat out of flow | Records **133** (every tab the same). Log a cup / Tasting note **122** |
| collapsed height | expanded − distance | Records **96**. Tasting note **101**. Log a cup **116** at its cap |

- On Dynamic Island phones (safe-area top 59, top padding 60) the same rule gives Records 1 + 13 = **14**: the title still shrinks, the header gives back less.
- **A page that cannot scroll never collapses** (`distance` = 0), even when bounced. A page that scrolls less than the full distance collapses only that far.

**Measured (iPhone 14 simulator, 2026-10-06 revision).**
- Records, offset −30 / 0 / 10 / 20 / 30 / 38 / 200:
  - rule 131 / 131 / 121 / 111 / 101 / 94 / 94;
  - title ink 81.3–111 → 74.3–101.7 → 67–92.7 → 59.7–83.3 → 54.7–77 (left edge 23 → 22.7);
  - numeral ink 65.3–87.3 → 62.7–84.3 → 60–81.7 → 57–79 → 55.3–77.3, right edge 367 throughout;
  - eyebrow 62–69 and "Cups" 102.3–109 at rest, gone by offset 10 (opacity under ~0.5 no longer reads).
  - Collapsed, the numeral baseline (77.3) sits on the title's (77).
  - −30 and 0 are identical, as are 38, 39, 40 and 200: nothing shifts at either end.
- Record coffee, offset −30 / 0 / 5 / 15 / 22 / 29 / 60:
  - rule 143.3 / 143.3 / 138.3 / 128.3 / 121.3 / 114.3 / 114;
  - close 76.7–120.7 → 73.3 → 66.3 → 61.3 → 56.3–100.3;
  - title ink 71–108 → 69.3–105 → 66–99.3 → 63.3–95 → 61–91.
  - Close centre minus title ink centre: 9.2 at rest (centred on title + date), 8.1 → 5.6 → 4.1 → 2.3 at the cap. It ends centred on the title alone (≈ 0.4 at full collapse, where 0 would be ink-centred).
  - −30 = 0 and 29 ≈ 60: no jump at either end.
- Frame timing while scrolling with the collapse active: 60 fps on the JS thread, worst frame 19.9 ms, none over 20 ms.

- Tasting note (5b, standard header with a fixed back button), offset −30 / 0 / 5 / 10 / 13 / 14 / 20 / 400:
  - back button 60–104 at every offset: never moves, never fades;
  - rule 172 / 172 / 167 / 162 / 159 / 159 / 159 / 159;
  - title ink 122.3–160 → 121.3–155.3 → 120.3–151 → 120–148, then unchanged;
  - "Step 2 of 2 / Skippable" gone by offset 5;
  - the first content line ("Ethiopia Guji") 16 under the rule through the collapse (190 → 177), then 1:1.
  - **Full collapse is only 13**: the title box top stops under the back button (104 + `gap.row`), not at the safe-area top, so only the title's shrink is given back. Scroll range 380.7, so it always completes.
  - "Skippable" fading loses no information: "Save without the note" stays at the foot of the page, and the intro line says untouched axes are left out.

- In the Record sheet (2026-10-07, after the move):
  - Tasting note, offset −30 / 0 / 7 / 14 / 21 / 22 / 200: rule 122 / 122 / 115 / 108 / 101 / 101 / 101. The first content line stays 16 under the rule (138 → 117), then 1:1. The control stays centred on the cap band (0.3 → 0.9). −30 = 0 and 21 = 200.
  - Log a cup, offset −30 / 0 / 3 / 6 / 50: rule 122 / 122 / 119 / 116 / 116; meta gone by 6.
  - Frame timing in the sheet (Tasting note): 60 fps, worst frame 18.6 ms, none over 20 ms.
  - The collapse works the same inside the modal.

**With the pager.** Each screen owns its collapse, tied to its own scroll position. Swiping away from a half-collapsed Records shows the next screen's own header (expanded for the placeholders). Coming back shows Records exactly as left. During the swipe the two rules sit at different heights across the seam (measured 107 vs 120 at a half swipe). This was judged right: a shared collapse would detach each header from its own content.

### Record sheet steps (2026-10-07; swipe revised 2026-10-08)
**Revised 2026-10-08: swipe back only from the left screen edge.**
- Three device logs showed the full-width swipe-back pager taking touches meant for the taste axes. Each time the axis received nothing, and blocking from the axis (`blocksExternalGesture`, hit areas) did not hold.
- Swipe back now starts only from a strip at the left edge, the iOS edge-swipe convention. No touch on the card (the axes start well inside it) can move the sheet.
- The steps are moved by one Reanimated value, not a ScrollView. The edge swipe follows the finger.
- Tuned from the next device log:
  - 22pt (the gutter) was too hard to hit: swipes starting at x 27–51 never began. Most that did begin failed on a little vertical drift (±10) or stopped short of 35%.
  - Now the strip is **`size.tapTarget` (44)** wide, vertical drift up to **±30** is tolerated (horizontal 10 still decides first), and it goes back past **25%** of the width or on a **300pt/s** flick.
  - The axes' touch bands start ~65pt in (77pt on a 430pt phone).
- The button push and the back arrow use **`motion.expand` again** (the push confirmed on device on 2026-10-07): no native scroll position has to be shared with the drag any more.
- The notes below describe the earlier pager.

The Record sheet (`AddCoffeeOverlay`) has two steps: Log a cup (5a), then Tasting note (5b) via "Add tasting note".
- Step 2 **pushes in from the right**; its back arrow, or a **swipe to the right** (added 2026-10-07), takes it back. No mock draws the step change; agreed on review.
- **Mechanism (revised 2026-10-07)**: the two steps are pages of a native horizontal paging ScrollView, like the tab pager. The swipe, its settle and the arbitration with each step's vertical scroll all run on the UI thread.
- Swiping is enabled only while step 2 shows. On step 1 the pager is locked, so step 2 is reached only through "Add tasting note".
- Because the button and the back arrow now move that same native scroll position, they use the platform's scroll animation (`scrollTo`), not `motion.expand`: a separate Animated push could not hand over to the drag. Superseded: the `motion.expand` push (confirmed on device the same day). The sheet's own slide-up still uses `motion.expand`.
- Step 1 stays mounted underneath, so its rating and fields survive a visit to step 2.
- Closing the sheet resets it to step 1.

### Tab pager (2026-10-06) — **swiping removed 2026-10-07**
**Tabs switch by the tab bar only.** Swiping between the four tab screens was removed so the horizontal gesture stays free: future tabs inside a screen, and horizontal controls such as the taste axis, would otherwise compete with a screen-wide swipe and could not be resolved. The horizontal ScrollView stays, with scrolling disabled, to keep every screen mounted and to drive the bar's indicator. The notes below describe the swipe as it was.

Swiping horizontally moves between the four tab screens: Home → Records → Try next → Profile. Swipe left for the next tab, right for the previous. The + is a modal trigger, not a stop.
- **Native paging ScrollView in `AppShell`, no gesture or animation library.** The drag, the eased settle on release (UIKit's paging deceleration), the edge rubber-band (iOS bounce; Android's system overscroll stretch) and the arbitration with each screen's own vertical ScrollView all run in the native scroll view on the UI thread. Nothing crosses to JS per frame.
- **Ends stop, never wrap.** Home → Profile does not wrap; the edge is felt as the bounce.
- **Horizontal vs vertical** is decided by the platform, not by thresholds of ours: on iOS, nested perpendicular UIScrollViews claim the gesture by the direction of the initial movement; on Android, by which axis passes the touch slop first. A mostly vertical drag goes to the screen's list. There are no custom numbers to tune. If explicit thresholds are ever needed, that takes react-native-gesture-handler (not installed; deliberately not added for this).
- **The bar's active state follows the drag continuously.** A native-driver `Animated.event` on the pager offset crossfades each tab's active glyph over its inactive one (opacity 1 on its page, 0 one page away). The settled page then becomes the tab's accessibility state.
- **A footer tap still switches instantly**: `scrollTo` without animation, no slide through the pages in between.
- **One backdrop behind all pages.** `AppShell` draws the ground and its texture once (the paper grain since 2026-11-17); `ScreenFrame` skips its own inside the pager (`ScreenBackdropContext`). Otherwise each page's texture would slide with it and break at the seam, since 390 / 7 is not a whole number of tiles. The Record overlay and the error screen sit outside the pager and keep their own.
- **Scope**: tab screens only. The Record overlay is above the pager, not inside it, so swiping in it never pages. No back gesture yet, because no detail screen exists.
- Measured (390pt simulator, programmatic animated page changes): 60 fps on the JS thread, p95 17.5 ms, one ~25 ms frame per page change at settle (the bar re-rendering; screens are memoised and do not re-render). Footer taps land on the right page in all four directions. Gesture arbitration with real fingers needs a physical device: the simulator cannot inject swipes here.

### Bottom bar (2026-11-08, Design Round 23; 25a / 25b)
**Bottom bar (2026-11-08, Round 23).** Two pieces, floating: a body with three tabs (Home · Records · Profile) and the + to its right.
- **Both pieces**: 56 tall (`size.tabBar.height`), square corners, a 2px frame, `space[12]` apart.
- **Position**: inset by `layout.gutter` at the sides, and the home-indicator inset less `space[8]` above the bottom edge.
- **Both pieces are controls** (handoff-round23 v2; Uryu on 25a): a `border.strong` frame and `shadow.floating`.
  - The body is on `surface.raised`. Its three slots share its width, and each is the whole touch area.
  - The + is on `color.action.bg` and darkens to `state.pressed.action`.
- **The band**: behind the bar, from `space[12]` above it to the edge, plain ground hides the content (no rule, no fade). Screens keep the band plus `space[20]` under their content.

*The 2026-10-05 objection (elevation over a full list read as noise) is met by the band: the shadows fall on plain ground, never on rows.* (v1, built 2026-11-08 and replaced 2026-11-09: a quiet `border.container` body with no shadow.)

**Built 2026-11-08**:
- `FooterNav` draws the two pieces. `AppShell` ends the tab pager at the band, so the fixed `DotTexture` shows through. *(2026-11-17, Uryu: the pager runs to the screen's edge, pages show around and between the pieces, and each tab page ends with the band's height of room, `FooterBandContext`.)*
- The tab screens keep `space[20]` under their content; the toast sits `space[12]` above the band.
- **Open**: an iPhone with no home indicator (SE) has no inset. There the bar sits `space[12]` above the edge. That value is ours, for Design to confirm.

### Bottom bar, 2026-10-05 to 2026-11-08 (superseded: kept as history)
**The bar no longer hides (decided on device, 2026-10-12)**: it stays put while a page scrolls; the hide / reveal below is superseded.

~~**Hide and reveal (2026-10-06)**~~: the bar **hides on downward scroll**, sliding its full height off the bottom edge. **Any upward scroll brings it fully back at once**: no threshold, no waiting for the top, because + is the primary action and scrolling back up the list is when a missed cup comes to mind.
- It is binary: always either on its way out or fully back, never part-way.
- The move is eased (`motion.expand`), since it runs on after the finger.
- Only a change of direction triggers it, from the ScrollView's scroll events. The animation runs on the native driver.
- The top and bottom bounces do not count. A page that cannot scroll never hides it. Any pager drag or tab tap brings it back, so a short screen is never left without the bar.
- Measured: the reveal starts 9 ms after an upward scroll begins and completes 340 ms later. A real flick decelerates for longer, so the bar is back first. A programmatic scroll (UIKit's fixed 326 ms) finishes about 20 ms ahead of it.

**Current spec (base `FooterNav`)**: the tab bar spans the **full screen width on the bottom edge**, on `color.surface.raised`, with **no hard shadow**. Its `2px` ink top rule is the boundary: with the bar on the screen edge, that line does the separating work the shadow used to do.
- **Row**: `size.tabBar.height` (**56** since 2026-10-18, to carry the tab names; 48 from 2026-10-12, 60 before that), with **the home-indicator inset less `space.8`** below it (34 − 8 = 26 on notched iPhones; 2026-10-15, on device: a little taller than 2026-10-12's inset less `space.14` (20), the row unchanged; the indicator, ~8 above the edge and 5 tall, stays clear). The 40 slot box sits centred, 8 above and below; the touch area is the whole row (≥ 44). The bar is 2 + 56 + 26 = 84 on notched iPhones.
- **Tab names (2026-10-18, ours, not synced with Design)**: under each tab glyph, its name in `textStyle.tabLabel` (Archivo 10 / 600, line 12, 0.2 tracking; 10 is the smallest size on the scale, as iOS's own tab labels), sentence case, `gap.tight` (4) below the glyph, in the glyph's colour (`component.tabBar.icon`: active blue, inactive `#9B8F87`), crossfading with it as the pager moves. Each glyph sits centred in a 20 box (`component.tabBar.glyph`; Profile's is 19) so the names share one baseline. Glyph + gap + name = 36, centred in the 40 slot box. The + has no name. It sits `component.tabBar.addLift` (`space.4`) above the block's centre (on device, centred, it read low: the tabs' weight is in the glyphs), so its centre is at 24 in the row, halfway between the block's (28) and the glyphs' (20). Only the drawing moves.
- **Slots: four, Home · Records · + · Profile (2026-11-08, planner, layout A)**. Try next is no longer a tab: V1 shows it as a card on Home (`try-next-v1.md`), and its placeholder screen would fail App Review. The icons sit inside the screen gutter: the two outer slots take `layout.gutter` (22) of padding on their outer side, then all four share the remaining width equally, so the icons are evenly spaced. **The + is no longer in the middle**: it sits right of centre, at about 5/8 of the width (61 %). Even spacing was chosen over a centred + with two tabs left and one right (lopsided) and over a + at the end (the thumb has learned it inside). **Reach is to be checked on Uryu's phone (15 Pro Max)** before this is final. The outer slots still reach the screen edge, so the gutter is part of their touch area. At 390pt: icon centres every 86.5 (65.3 / 151.8 / 238.3 / 324.8); touch areas Home 0–108.5, Records 108.5–195, + 195–281.5, Profile 281.5–390, all 60 tall.
  - Superseded 2026-11-08, five slots with the + exactly in the middle: the icons sit inside the screen gutter: the two outer slots take `layout.gutter` (22) of padding on their outer side, then all five share the remaining width equally, so the icons are evenly spaced and the centre + sits exactly in the middle. The outer slots still reach the screen edge, so the gutter is part of their touch area (the icons move in; the touch areas do not shrink). Measured at 390pt: icon centres every 69 (56.7 / 126 / 195 / 264.3 / 333.3); touch areas Home 0–91.3 and Profile 298.7–390 (both start at the screen edge, 0pt), inner slots 69 wide, all 60 tall. Superseded: five equal 78pt slots with centres 39 … 351 (2026-10-05).
- **Pressed** (§1, by surface): the tab icons are bare glyphs, so they scale to `state.pressed.scale` over `motion.press`. There is no square fill behind them any more. The + is an ink square, a surface whose fill has no darker tier, so it scales too (§1 "no darker tier left"; 2026-10-18, it showed no change before). Both give a light impact haptic. Measured: Home glyph 20 → 17.6 while held, its touch area fixed at 0–91.3 × 60; the + touch area fixed at 69.3 × 60. (Superseded 2026-10-06: a `state.pressed.surface` fill in the 60 × 40 / 68 × 40 slot box.)
- **No fade band** (removed on review, 2026-10-05): with the bar on the screen edge, the 30pt fade above the rule only covered the content just above the bar. The rule alone separates. Rebuilt tab screens keep `layout.empty.block` of room under their content.

**Why it changed**: the source (6a / 8d, and in flow on 1b / 2a / 4a / 4b) draws a 90%-wide floating bar with `shadow.floating`. That spec was drawn against an empty screen. Over real content (a full Records list) the elevation read as noise and worked against the design, so the bar went full width and the shadow came off.

**Superseded**: the 90% width, the 2px box outline, `shadow.floating`, the `space.4` side padding, and the fade band (`state.fade`, `layout.fade.top`). `state.fade` and `layout.fade.top` had **no consumer** and were removed from tokens.ts (2026-10-18); `shadow.floating` keeps its §7 role for width-flexible primaries (the setup flow's 8c / 8o, `drift.md` D-33). `HardShadow` itself is still used by the primary `Button`, `StarRating`'s error state, and the FieldRow harness.

### Add button (base `AddButton`; was Empty slot / `EmptySlot`, 2026-10-05; a button since 2026-10-18)
**A button like any other (decided 2026-10-18, Uryu)**: dashed means only an empty or not-started state (§8), so a pressable add entry takes the secondary button's surface, not a dashed slot.

**Standalone form** (an entry on its own surface: 3d's "Add a bag", Home's empty-shelf "Add a bag" / "Add gear", 5a's photo slot when it returns), full width:
- **Anatomy**: a `2px solid` ink frame on `color.surface.ground` (§9 Buttons, `secondary`), `inset.control` padding, then glyph → label → optional trailing tag, `space.12` apart. The glyph is `icon.md` by default (5a's camera); 3b's plus is `icon.sm`. The label is `label.caps` in ink. The tag is `label.caps` in `color.text.muted`, pushed to the right edge. Left-aligned, unlike a centred secondary button: it carries a tag.
- **States**: default; **pressed**, the fill darkens to `state.pressed.surface` (§1 Hard Rule); **disabled** (5d), as Button's: `border.muted` frame, glyph `color.icon.muted`, label `color.text.muted`; no press response.
- **Source fit**: 3x pads 14 / 16 (`inset.control` exactly); 5x pads 16, folded to it. The 10–11px glyph-label gap folds to `space.12`. The mocks draw it dashed (3a, 3b, 3d, 5a, 5d, 5e): drift by decision, not to be redrawn here.

**In-list form** (the pickers' "Add a bag" / "Add gear", the search sheet's "Add \"Word\""): **a row like the list's others** — the same height and padding, pressed like them — with an ink plus (`icon.sm`, no frame) in the 24 place where the row's marker or checkbox sits, and the label in `title` (sentence case), ink. No frame: a 2px box would read as an unselected marker. It locks with the list at a cap (plus and label `text.muted`). Was a 24 `border.addSlot` dashed box (2026-10-12).

- **Not part of this component**: the 76px square photo slot (3c), the 2a empty-list frame (`dashed.emptyFrame`, not a button), and the "Try next — opens at 5 cups" teaser card (1b, 4a, 4b, 5c).

### Add gear at the cap (3a; a build-time decision, 2026-11-18, Uryu)
3a doesn't draw the zero-slot state; this was decided in the build rather than sent back to Design.
- **Full only, a line at the top of the page, above the tabs and the list**: "No slots left. Uncheck one to choose another." (something is checked) or "No slots left. Remove gear from My gear to free one." (the shelf is already at 8). Not shown otherwise. **Since 2026-12-09 a status note** (base `StatusNote`; Uryu: it must read apart from the page's copy): the Required bar's box (`surface.muted`, 1.5 `border.muted` frame), the `info` glyph and the line in `body`, ink. Not drawn by Design (TODO(Design)); was `body` in `text.secondary`.
- **Why there**: a tap on a locked row gives the warning haptic (§1 Selection limit, 3a's exception). On a 375 × 667 screen (SE) the footer is below the fold, so with the explanation down there the haptic fired with nothing visible to say why, which read as a bug rather than a limit. The only slot indicator always on screen at 375 is the header's "8 / 8 Selected", so the full-state message goes up with it.
- **The footer stays as built**: "N slots left" under Save, "0 slots left" when full. It is right in the normal state.

### Badge (base `Badge`, 2026-10-05)
A chip that labels, never acts: square, filled, no border, `label.eyebrow` (2a's 11/700/.06em folds to it).
- **Tones**: `neutral` · `accent` · `success` · `info` · `raised` · `selected`, each `color.badge.bg.*` with its paired `color.badge.fg.*`.
- **Placements**: `inline` (`badge.inline`, inside a list row) and `standalone` (`badge.standalone`, alone on a surface), as §4 splits them.
- **Mode badges**: `made_it` → success ("I made it"), `barista` → info ("Barista"), `packaged` → neutral ("Packaged"); colours from 2a.
- **Single line**: it keeps its own width rather than wrapping (the source's `nowrap`). Long translations are `gaps.md` 7. Not tappable; OQ-13 still decides which chips act.

### Record row (base `RecordRow`, 2026-10-05)
The List row pattern above as a component (source 2a): a `size.thumbnail.list` placeholder thumbnail, then the content column (`title` with `name` truncation → inline Badges, `gap.row` apart → source in `body`, `color.text.secondary`, `meta` truncation → note in `body.sm`, muted, `note` truncation), then the fixed right column (`icon.fill.sm` star + `numeral.inline` rating over the `label.eyebrow` date).
- **Spacing**: `space.14` between columns, `spacing.inset.listRow.v` (12; was `space.16`, Design Round 9) vertical padding. Only the list's **first** row draws the top hairline in `color.divider.hairlineStrong` (2a's #D8C9BF), the one line under the list's header (`first`). The content column stacks `gap.tight` apart; the source's 5 folds to it.
- **§3.2 adjustment**: `numeral.inline` renders on its natural 28.6 box on iOS, 6.8 below the baseline, against the spec's 22px box with 3.5 below. The right column therefore stacks rating and date with **0** gap, not the source's 4. That puts the date 6.8 under the digits, against 7.5 in the source; with 4 it would be 10.8. `lineHeight` is untouched.
- Informational: no press, no chevron. The detail screen does not exist yet. Photos show once they can be added (TODO).

### Bought at row (inline composition in Record coffee, 5e — not a base component) — **[not at this stage]** (2026-10-11: Packaged records the product name only; the row is display-only until it returns)
The optional "Bought at" row in Record coffee's Packaged mode is composed inline in the screen from `Glyph` + `Text`. It is not built from `FieldRow`, because its anatomy differs:
- a **weak frame**: `shape.borderWidth.weak` (1.5; was `divider`, split 2026-11-15) in `color.border.muted` on `color.surface.raised`, not the 2px ink card;
- an **inline glyph**: `bag`, `icon.md`, `color.icon.muted`, with no swatch;
- the **name** in `label`, truncated with the `name` preset, filling the row;
- ~~a right-aligned value ("¥180")~~ — dropped 2026-10-05: the data model has no price, deliberately (`drift.md` D-15);
- **no chevron** and no eyebrow label. It is inert; pressed darkens it to `state.pressed.surface` (§1).

Padding is `inset.control` (the source's 13 / 16 folds to it) and the gap is `space.12` (the source's 11 folds to it). It sits under a `SectionLabel` with the `optional` status.

**Promotion rule — read this before building a similar row**: this is the **only** occurrence across the designs, so the rule of two keeps it inline. A **second occurrence promotes it to a base component**, with harness states and a §9 entry, and this inline copy is replaced by it. Do not compose it inline a second time.

**Mode switching (Record coffee, 2026-10-05)**: the rating persists across a switch (it is about the cup, not who made it). The conditional field set resets: it is keyed by mode and remounts. The photo slot persists. The conditional block's height animates with `motion.expand` (Animated, `Easing.bezier` on the token's control points), which is 5a's own mechanism, so the photo slot and footer slide rather than jump. LayoutAnimation was not used because it cannot take the token's bezier.

**Required bar (Design Round 9, 2026-10-18; base `RequiredBar`)**: replaces the intro line below, in all three modes (5e draws Packaged's; the others follow it). A `surface.muted` box (Round 9's "`surface.mutedStrong`" was Design's slip, confirmed 2026-10-18) in a 1.5 `border.muted` frame, padding `space.8` (the mock's 8 / 10 / 7, folded), `space.6` between its rows. Header: "Required" (`label.eyebrow`, ink), the sub-line (`body.sm`, `text.secondary`, one line; the mock's 11 / 500 folds to 12) and the live count "1/2" → "2/2" (`label.caps`; `text.muted` below full, green `text.success` once complete — confirmed by Design 2026-10-18). Under it one slot per required field (§1 Required marks), sharing the width `space.4` apart, 24 tall: filled = the mint `#CFDCC8` with an `icon.xs` check and the label (`label.eyebrow`) in `#4A6640`, beanFreshness's "drink now" pair; empty = `dashed.requiredSlot` (1.5 dashed `text.muted`, Design 2026-10-18), no fill, muted label. Status colours, not the active ink: the bar is not pressable. Sub-lines (Design's Round 9 copy check, 2026-10-18): Packaged "Packaged cups skip brewing & café" (5e, with D-14's rename); I made it "Pre-filled from your shelf" / with an empty shelf "Add a bag & gear once to pre-fill"; Barista "Cups made for you skip beans & brewing" (ours: Design proposed "Café cups skip beans & brewing" to match 5e's opening; Uryu kept the 2026-10-05 rule that every line names the cup by who made it, not where it came from, 2026-10-18). The sub-line crossfades on a mode switch as the intro line did. 5d's card still replaces the bar.

~~**Intro line per mode (2026-10-05)**~~ (superseded by the Required bar, 2026-10-18): the line under the header changes with the mode. I made it is 5a verbatim ("Marked fields are required — all of them start pre-filled.") and Packaged is 5e with one word changed ("Packaged cups skip brewing and café — two fields left."; the mock says "Bottled", see `drift.md` D-14). No mock has a Barista line, because 5d replaces it with the error summary. Barista's line was **written to 5e's pattern** (what the mode skips, then how many fields are left): "Cups made for you skip beans and brewing — two fields left." Every line names the cup by who made it, matching the "Who made it?" field, not by its vessel or where it came from ("Café cups" was rejected on review). The line **crossfades** with `motion.expand` (same duration and bezier as the field block), the outgoing line laid over the incoming one, inside the same height-animating wrapper. At 390pt I made it's and Packaged's lines fit one line; Barista's wraps to two since the intro became a block with padding (2026-10-11), and the block eases to the new height. (A bug cut it to one line instead: ExpandingBlock measured its content against the animated height; fixed 2026-10-11.)

### A bag's facts in Details (`useBagFacts`, `DetailRow`; 31g, 32e / 32f; Uryu, 2026-11-15)
Roast level, Origin, Region and Process are rows in the bag form's Details card, **under Roaster**, on 19a and 3c alike: one Details, no separate "About the coffee" block, and no slider (32a's roast slider and the block were dropped on Uryu's call, 2026-11-15).

| part | value |
|---|---|
| row | `DetailRow` `flush` (the card pads it): label `textStyle.detailLabel` (14 / 600, `text.secondary`), the value in `label` ink, "Add" in `textStyle.detailEmpty` (15 / 500, `text.muted`) when empty, the shared chevron; **no divider between rows** (selection rows, as Profile's); the whole row opens its sheet. Origin's value carries its flag before the name (`textStyle.flag`; none for a written origin) |
| Roast level | 31g's sheet as a `ChoiceSheet`: the four levels light → dark (D-74), **no legend** (Uryu, 2026-11-15: the list's order says light → dark; 31g's flame row is gone), no search, no free text, Clear empties it |
| Origin, Region, Process | as §9 Choice sheet: Origin searchable with free text on no match; Region scoped by Origin, free text always, a listed region picked with no origin sets origin too; Process the five values |

- **Not a sixth taste axis**: a word in a list row, never in the Taste DNA card.
- **Saving**: on 19a every change or clear joins the Save bar (a region that sets its origin is two); on 3c the facts are written on add. Saving rewrites the cups' copies (`bean_roast_level`, `bean_origin`, `bean_region`, `bean_process`).
- The sheets are hosted at the screen's root (`useBagFacts` → `{ rows, sheets }`); `BagForm` draws the rows as `facts` under Roaster.

### Choice sheet (`ChoiceSheet`, `TextLink`; Turn 31, 32e / 32f, 2026-11-14)
One value for a bag's fact — Origin, Region, Process — from lists, by search, or as written. **One component, driven by data**: the three are configurations (brief 4b). `ChoiceSheetBody` is the content alone (the dev harness draws its states inline).

| part | value |
|---|---|
| header | title `display.sm` ink; under it an optional scope in `meta` muted ("In Ethiopia", "No origin yet"); **Clear** at the right (`TextLink`), which empties the value and closes |
| search | optional: `SearchField`, focused only when tapped. Typing turns the lists into one **Results** list: names matching at the start of any word (`matchWordStart`: "Ke" → Kenya, "Rica" → Costa Rica, "Costa R", case- and accent-insensitive), the typed part ink, the rest `text.muted`; an alias match ("ivory") shows the name whole |
| note | optional: a `textStyle.sheetNote` line (13 / 500, `text.secondary`) and a `TextLink` (Region with no origin: Choose origin first) |
| lists | one or two, each under a `label.eyebrow`, in one 2px `border.container` frame on raised; rows at least `size.choiceRow` (48), `inset.listRow`, a 1.5 hairline above every row after the first; name in `label`, an optional meta line (`bodySm` muted: "3 bags", "Colombia"); **the current value carries an ink check** (`icon.md`) |
| flags | Origin only (2026-11-15): a `size.flagSlot` (24) column at the front of every row in all three lists (From my bags, All origins, Results), the country's flag emoji (`flags.js`, from `origins.json`'s ISO code; `textStyle.flag`, 20). **No network, no CDN**: the app promises "No account, no server" and must draw offline. A written origin with no code keeps the slot empty, so names never shift. Once picked, the Origin row in Details shows the flag before the name too (Uryu, 2026-11-15) |
| free text | `noMatch` (Origin): with no result, "No country called “…”." and **Use “…” as written**; `always` (Region): "Not here?" and the same, under any results; none (Process) |

- **A check, not RadioList's square** (an exception to Design Round 10, 17's rule for single-select rows): these are long, searched lists of names where the check marks the one in force, as 32e and the brief draw them. RadioList stays the rule for short option lists.
- One tap picks and closes. `TextLink`: a sentence-case text action, `textStyle.textLink` (13 / 600) ink, underlined, a 44 touch area, pressed by scale — `Button text`'s non-caps sibling.

### Taste axis slider (base `AxisSlider`) — the one place this component is specified (current as of 2026-11-14)

**Current (Turn 29, 30a–30d, 2026-11-14) — supersedes everything below where they differ.** One row per axis, 44 tall (`size.tapTarget`), rows `gap.row` (8) apart, on the `size.axisColumn` grid:

| part | value |
|---|---|
| title | `size.axisColumn.title` (88), `textStyle.axisLabel`, ink; wraps, never shrinks. **No colour key** |
| track | fills the row between the columns (`space[8]` each side; 166 at 402, 150 at 390, 194 at 430): `size.axis.rail` (28) tall, 2px `text.secondary` frame on `surface.raised`; a `size.axis.dot` (6) dot in `border.subtle` at each whole number |
| stops | **nine**, 1–5 in halves (`AXIS_SCALE`): 17.25pt apart at 402, 15.75 at 390, 13.9 at 375 |
| handle | 20 square, inset 2, white 2 × 6 grip. **Not assessed**: `border.subtle` fill, `border.muted` frame, **waiting at 1** (a placeholder, never a value; nothing is pre-set to a midpoint). **Assessed**: `text.accent` fill, `border.strong` frame |
| reading | `size.axisColumn.reading` (56), right-aligned: the value **always to one decimal, "1.0" … "5.0"** (`textStyle.axisReading`, 15 / 700 tabular, ink; Uryu 2026-11-14: one width, so nothing shifts as it changes; 30b draws "1", "3.5") and `space[6]` then the ✕ (`ClearButton` `square`: 24 on `surface.sunken`, `icon.clear` in `text.secondary`, 44 target by hitSlop that reaches into the 8 gap and the card padding, never the track); not assessed: "Not noted" (`textStyle.axisUnset`, 11 / 600, `text.muted`). While dragging it shows the stop under the finger |
| scale key | under the last track, once: "1 · Faint" at the track's left end, "Strong · 5" at its right, `label.eyebrow` muted, `space[2]` below the track (`AxisScaleKey`) |

- **Gestures**: the whole 44 band left of the reading column (title and track) is the drag area; a selection haptic at every stop; release commits. **A tap on the track sets the nearest stop** with a light impact, so **a tap on the waiting handle confirms 1** without dragging away and back. A tap on the title does nothing. Vertical travel goes to the scroll view.
- **✕ clears to not assessed**: no value, so no `cup_axes` row (data-model.md).
- **Device check owed**: with the handle dragged to 5, the finger must not catch the ✕ on release (the ✕ is outside the gesture's band, so a release over it should not press it).
- **5b's content height (2026-11-14, simulator, `ScreenFrame`'s ScrollView)**: content 940 against a viewport of 732 at 390 × 844 (scrolls 208), 940 against 820 at 430 × 932. For comparison, the three Record modes on record: 728 / 728 / 808 at 390. The rows are fixed height, so the content doesn't change with width.

*History (bipolar, 2026-10-08 → 2026-11-13):*

The input of Taste DNA, on 5b only. **Its display is a different component, AxisReadout** (next section). The two look different, so what can be operated is clear at a glance. A value the user entered must never be confused with one that came out of their records (§1 Colour roles: entered = brown, computed = neutral). Token sizes: §5 `size.axis.*`.

**Look** (from Uryu's screenshots, size B, 2026-10-08):
- **Track**: 260 × 34, centred in its card. A 2px `color.text.secondary` frame (#5C5049, the screenshot's colour; no border token is that dark short of ink) on `surface.raised`. The same in every state.
- **Dots**: a 6pt round dot in `border.subtle` at each of the 5 stops (1.33:1 on the card).
- **Stops**: 15pt inside the frame (stop 0 is 17pt from the track's outer edge), 56.5pt apart. The handle's layer and the dots' layer both sit inside the frame.
- **Handle**: a 26pt square, inset 2 from the frame. It is the Switch knob's geometry: border 2, inset 2, handle = track − 8.
  - It is **always opaque** and simply covers the dot under it.
  - Hiding the dot by step would drop the destination dot before the 100ms move arrives.
- **Grip**: a 2 × 8 white line (`icon.onAction`) at the handle's centre, in both states. It is decoration; the fill carries the state.
- **Intent**:
  - The square handle belongs with the switch knob, so the shape vocabulary lines up.
  - Dots say *where you can stop*; the handle says *where you are*.

**States: exactly two.** The track is the same in both; the handle carries the state.

| state | handle |
|---|---|
| `empty` (value null) | `surface.muted` fill, 2px `border.muted`; rests at Balanced as a **placeholder, never a value** |
| `entered` | `icon.accent` fill, 2px ink (`border.strong`) |

- **Pressed**: the handle scales to 0.88 over `motion.press` for the whole touch. It is under 44pt to the eye (§1 Pressed). **Nothing else changes while dragging**: no colour, no label change. Per step there is a selection haptic.

**Labels and the status line**:
- The pole labels are `label.caps`, `text.muted`, at the track's ends. 260 fits the longest pair (Low / High sweetness, 245).
- Under the track, `gap.tight` (4) below, in a fixed 17pt slot, **right-aligned**:
  - entered → **Clear**: `meta` as written, ink, **underlined**, hidden while dragging;
  - empty → **"Not noted"**: `meta`, `text.muted` (6.19:1).
- Clear's touch area is padded 8 up and 20 down (45 tall). It reaches 4pt into the track's bottom right, an accepted overlap (`gaps.md` 14).

**Five steps.**

| step | value (points) | Acid ↔ Bitter | Body | Roast | Sweetness |
|---|---|---|---|---|---|
| 0 | 0 | Very bright | Very light-bodied | Very light roast | Barely sweet |
| 1 | 25 | Bright | Light-bodied | Light roast | Lightly sweet |
| 2 | 50 | **Balanced** | **Medium-bodied** | **Medium roast** | **Medium sweet** |
| 3 | 75 | Bitter | Full-bodied | Dark roast | Sweet |
| 4 | 100 | Very bitter | Very full-bodied | Very dark roast | Very sweet |

- **Step names** are the screen reader's value. They are adjectives per axis, not a template over the pole labels.
  - The middle step uses each axis's most natural word, not the same word on every axis.
  - Bright, not "Acidic" (negative in English; the mocks say Bright).
  - Roast stays a noun phrase.
  - Sweetness is one-directional, so its weakest step is "Barely sweet".
- **The Roast axis is the cup's perceived roast, not the bag's label.** The bag's roast level is separate, transcribed data in **4 steps** (Light / Medium / Medium-dark / Dark, + unset) and never pre-fills the axis.
  - The uneven 4 against the axis's 5 is deliberate: matching counts would invite "set both the same". Do not add medium-light.
  - A gap between the two tells how this person tastes.
- **Why five, not finer**: Taste DNA is a weighted average with recency decay, so coarse input averages into fine output. "38 or 39?" works against logging in 15 seconds.
- **Storage**: integer points 0–100, step i = round(i × 100 / 4). A later change of step count needs no migration: old values snap to the nearest step.

**Behaviour.**
- **Discrete**: the handle snaps stop to stop (eased over `motion.press`). Tap-to-set and drag both work.
- **Commit on release**: nothing commits while the finger is down; a gesture taken away restores the committed step. **Clear** is the one way back to empty.
- **Gesture**: pan (`activeOffsetX` / `failOffsetY` ±10) and tap, exclusive. Vertical scroll has priority.
  - The touch band is a real view padded to 44 tall (5 above and below the track), not a `hitSlop`. On iOS a touch outside a view's own bounds goes to the view underneath.
  - The Record sheet swipes back only from a 44pt strip at the left edge (§9 Record sheet steps), so nothing competes with the axes.
- **Screen reader**:
  - role adjustable, one swipe = one step;
  - the value is the step's name; an empty axis reads "Not entered yet";
  - the first adjustment of an empty axis starts from Balanced;
  - custom action Clear when entered.
- **Order of the axes is fixed**: Acid ↔ Bitter, Body, Roast, Sweetness. First setup's "How do you take your coffee?" (8n) orders only the flavour suggestions, never the axes (C-1, 2026-10-10).
- **Device-tuning constants** (in code): `ACTIVE_OFFSET_X` / `FAIL_OFFSET_Y` = 10, `TAP_MAX_DISTANCE` = 8; the edge swipe's `EDGE` / `FAIL_OFFSET_Y` / `BACK_*`.

**Superseded — do not draw** (kept so they are recognised, not reused):
- a rail that states provenance by solid vs dashed (`axis.rail.entered` / `.derived`);
- 20 / 28pt rails;
- a full-width rail;
- reference lines at the stops;
- 12 × 30 / 12 × 32 / 16 × 40 needles;
- the gold `lit` handle while dragging (#C9821A);
- pole labels turning ink while leaning;
- Clear centred under the handle;
- the "Strongly / Leaning" step names.

### Taste axis readout (AxisReadout — spec 2026-10-07, built 2026-10-11; unipolar one-line row since 2026-11-14, Turn 30, 31b)
The display of axis values: Home's card (1b / 4a / 4b), 5c, 2c, 11a and 8f. It is **not operable** and belongs to the read-only bar family of `beanFreshness`.

**Current: a ruler and a pin (Turn 40, 41b; decided by Uryu 2026-12-08, built the same day) — supersedes everything below where they differ.** Source: `design-response-next.md`, "Taste DNA: the axes as a position", For Code. Every read-only axis row (Home's card, 2c, 5c, 11a, 8f); 5b's sliders are inputs and unchanged.

| part | value |
|---|---|
| row | `size.axisRuler.row` (20) tall; rows `spacing.gap.readout` (14) apart; title 88 · `space[8]` · ruler · (`space[6]` · step 48) |
| ruler | a `size.axisRuler.line` (1.5) rule in `border.muted` across the track, and a 1.5 × 7 tick (`size.axisRuler.tick`) in `border.muted` at each whole number, 0 / 25 / 50 / 75 / 100 %, the end ticks flush inside the track. **No fill** (41a's problem: a fill reads as "the amount" and the pale side as "nothing") |
| pin | 4 × 16 (`size.axisRuler.pin`; 41b drew 20, lowered by Uryu on device 2026-12-08) in the axis's `color.axis.*`, with a 1 ring in `surface.raised` outside it (`size.axisRuler.outline`, Uryu on device 2026-12-08: it stands the pin off the rule), centred on the line and on (value − 1) / 4, kept inside the track (flush left at 1, flush right at 5) |
| scale | once per card, above the first row, on the track's columns (`AxisReadouts`): FAINT over 1 (flush left), MEDIUM over 3 (centred), STRONG over 5 (flush right), `textStyle.axisScale` (9 / 700 caps .12em) in `text.placeholder`, `space[6]` above the rows. Hidden from VoiceOver: each row reads its own word |
| step (8f) | optional `step`: the step word (Faint … Strong, nearest whole number), `textStyle.axisStep` (Instrument Serif **italic** 14 / 20, sentence case; §1 Type's one exception) in `text.muted`, left-aligned in a `size.axisColumn.step` (48) column `space[6]` after the ruler |
| not noted | the ruler, no pin, no step word; "Not noted yet" / "Not noted" on a `surface.raised` patch in the middle, as before |
| previous (5c) | a `border.muted` pin of the same size behind the current one. 5c's legend key is that pin. Once 5c has faded in, the pin slides from it to its new place over `motion.expand` (AxisReadout `animate`; Uryu, 2026-12-17) |
| first reading (5c) | the pin stands at its value in `border.muted` and turns to the axis's colour over `motion.expand`, after the fade-in (Uryu, 2026-12-17). Reduce Motion: the colour change stays, the slide above goes |
| tone | sets the empty words only. **Open (TODO(Design))**: the marker carried computed (`text.muted`) vs entered (`border.accent`) until 41b; every pin is now the axis colour, so 2c / 11a and the profile's readouts look alike |

*Superseded 2026-12-08 — 31b / 31d (2026-11-14):* One line per axis, 17 tall (`meta`'s line height), rows `spacing.gap.section` (12) apart (every readout list sits inside a framed card):

| part | value |
|---|---|
| title | `size.axisColumn.title` (88) column on the left: the axis's name, `textStyle.axisLabel` (10 / 700 caps .06em), ink. **No colour key** (removed on Uryu's comment; the fill shows the colour) |
| track | `size.meter.track` (4) on `border.subtle`, filling the rest of the line, `space[8]` after the title |
| fill | from the left edge to (value − 1) / 4, the axis's `color.axis.*` |
| marker | 2 × 14 at the value, kept inside the track (flush left at 1, flush right at 5): computed `text.muted`, entered `border.accent`. **Load-bearing at 1**: the fill is zero wide and the marker flush left is the reading |
| step (8f) | optional `step`: a `size.axisColumn.step` (56) column at the right, the step word (Faint … Strong, nearest whole number), `axisLabel` in `text.secondary`, right-aligned. No numbers |
| not noted | no marker, no fill; "Not noted yet" / "Not noted" centred over the track on a `surface.raised` patch (`space.8` each side), `textStyle.axisEmpty` (11 / 500) in `text.placeholder`. **3.08:1, under the text floor on purpose**: it marks an absence. Do not "fix" it |
| ticks, gradient | none |

- **Value 1 and Not noted can't be read as each other**: a tick at the left end of an empty track, against words and no tick, in colour and in greyscale (dev harness: Axis readout).
- 5c's ghost: the earlier value's fill and a 2 × 14 marker in `border.muted`, under the current one.
- The 12 × 4 key (`AxisKey`) survives on the change tags only (31e).
- **Home's card height (2026-11-14)**: 287 pt established, five rows, measured on the simulator at 430 pt wide from a screenshot (frame top to frame bottom, including the "Open my taste DNA" row). Not compared with a before figure: the pre-round build was never measured the same way, so 31c's 292 → 217 estimate is unchecked. It answers the one question that mattered: five one-line rows did not make the card taller than four two-line ones.
- **Resolved 2026-11-15** (was an open item: about 58 pt from the last readout row to the middle of "Open my taste DNA"): the Open row's `gap.section` margin is gone and the row is `size.tapTarget` (44, was 44 + the card's 14), still down to the frame. The label now sits about 22 under the last axis and about 14 over the frame (Uryu: the card's foot read empty).

*History (bipolar, 2026-10-07 → 2026-11-13):*

| part | value | from beanFreshness |
|---|---|---|
| track | `size.meter.track` (4), `surface.muted` | same |
| fill | **from 50 to the value**, the axis's `color.axis.*` (Round 21; was `border.medium`) | changed: it fills from the left there, in freshness colours |
| marker | 2 × 14 at the value: computed `text.muted`, entered `border.accent` | same geometry (todayMarker) |
| key | 12 × 4 (`size.axis.key`) in the axis colour, `gap.row` before the left pole label (`AxisPoles`), on every readout, also at 50 and when not noted | — |
| ticks | **none** | — |
| gradient | **none** | — |

- **Round 21 (2026-11-06) supersedes the two tones' fills below.** The fill is the axis's colour in both tones (3.08–5.21:1 on the track, so it can carry direction and distance); the tone sets **the marker only**: computed `text.muted`, entered `border.accent`. 2c's brown fill is retired. 5c's ghost is unchanged (`border.muted`, under the coloured fill). The marker stays: at 50 there is no fill, and the role lives on it. The "Moved N points" lines below are replaced by change tags (`DnaChange.js`, `Badge` with the axis key).
- **Two tones (2026-10-11)**, by §1 Colour roles:
  - **computed** (1b / 4a / 4b / 8f, and **5c**, whose before / after are the profile: both computed, so both neutral; decided 2026-10-11): fill `border.medium`, marker `text.muted` — the table above. 5c's movement reads weakly by design (the fill only helps); the line "Moved N points toward ‹pole›" carries it. Check on a device; do not fix it with colour first.
  - **entered — 2c only** ("Where it sat": the values entered for that one cup): fill `color.icon.accent` (#9E5202, the entered slider handle's fill; 4.04:1 on the track), marker `color.border.accent` (#8A4602, the selected flavour chip's frame; 5.0:1 on the track, 6.95:1 on a card). Same 4pt shape, so it is still plainly not operable; an inoperable slider was rejected because its shape invites a drag.
- **Fill from the middle (B)**: the axis is bipolar, so "22 toward bitter" is the true reading, not "72% bitter". At exactly 50 there is no fill, and the marker alone at the centre reads as "balanced".
- **The marker carries the value; the fill only helps.** Measured: the fill is **1.67:1** against the track, under the 3:1 needed for a meaningful graphic. The marker is **4.45:1** on the track and 6.19:1 on a card. A fill-only readout would also show nothing at 50.
- **No ticks**: on a 4pt bar they are barely visible and add noise; the fill's origin at 50 is the reference.
- **4pt** (`size.meter.track`): beside the 20pt slider the difference is unmistakable. No new size.
- **5c, ghost and delta**: two fills.
  - The previous value is drawn in `border.muted` underneath, and the current one in `border.medium` on top.
  - The ghost is a `border.muted` 2 × 14 marker at the previous value.
  - Moving away from 50, the extra current fill is the movement; moving toward 50, the exposed lighter fill is.
  - It reads weakly, so the copy under the axis carries the movement ("Moved 6 points brighter"; `gaps.md` 13).
- Built 2026-10-11: `axis.rail.derived`, `axis.needle.derived`, `dashed.track` and the `derived` mode of `AxisSlider` are removed, with their dev pages. `axis.ghost` / `axis.delta` removed too (decided 2026-10-11): §9's ghost and delta above use other tokens. **Value null**: see below.
- **Value null** (nothing noted on that axis; Design 10b, decided 2026-10-12): the bare track with **"Not noted yet" centred on it** (a profile, `computed`; on one cup's own values, `entered` — 2c, 11a — **"Not noted"**: they can't change, so no "yet"; 2026-10-14), on a `surface.raised` patch padded `space.8` each side, in `text.placeholder` (2026-11-09, Uryu on device: `text.muted` read as noise beside the pale track; 3.08:1 on raised, the 3:1 floor), so the gap reads as "no value", never "balanced". Every readout sits in a 17pt slot (`meta`'s line height) with the track centred, so filled and empty rows are the same height.
  - **The two words are two states, not a wobble. Do not unify them** (confirmed 2026-10-23, Round 13, B1). "Yet" promises the gap will fill.
    - **A profile's empty axis** (Home, 8f, 5c) = **"Not noted yet"**: nothing noted so far; a later cup that notes it fills it.
    - **A cup's own empty axis** (2c, 11a) = **"Not noted"**: this cup was logged without it, and a cup's axes can't be edited, so it never fills.
- **The Taste DNA card always shows all four axes; its height does not change with what has been noted.** Home is re-read every time it is shown, and a card that grew with each newly noted axis would move everything below it. **Option B was rejected for this** (only noted axes, with one line naming the rest; Design 10d / 10e): it is shorter at first, but it grows up to three times. Do not switch to it because empty axes "say nothing" — keeping them is what keeps the page still.

### Component catalog — pending (Step 4, logged 2026-10-06)
Three parts of 5b are drawn inline in `TastingNoteScreen` for now (display only). They become base components in a later round. Each entry lists what to settle then.
- **Axis slider**: built; specified in §9 Taste axis slider (the one place).
- **Flavour chip, multi-select**: three looks, all bordered surfaces that darken on press:
  - selected: `badge.bg.accent` + `border.accent`, `accentStrong` label;
  - unselected: `border.muted`, `secondary` label;
  - Search opener: an action among the options, so a button's `2px solid` ink frame and an ink label (2026-10-18, §8: dashed is not "pressable"); told apart from the options' 1.5 `border.muted` by weight and colour. At the limit: `border.muted` frame, `muted` label. Was `border.addSlot` (2px dashed #6B5D55), and before that `border.track` (drift D-21).
  - To report then: whether other screens have a multi-select set to share it with.
  - Rows: at 14 horizontal padding (the mock's) the chips stay 44 tall in 2 rows. 5 are shown, selected + unselected, plus Search (2026-10-08; `gaps.md` 3, 15).
  - Selected stays brown: an entered value (§1 Colour roles). Spec waits on the decisions in `components.md`.
- **Cup summary row** (5b): `size.thumbnail.summary` thumbnail, name (`label`), one line of meta (`body.sm` muted), and the rating star + `numeral.inline` on the right.
  - To report then: how it differs from `RecordRow` (2a) in information, not just layout, and whether the mocks explain showing the same cup two ways. That decides merging versus a separate component.

### Text input error (3c's Bean name; 2026-10-11, confirmed by Design)
- Pressed "Open this bag" with no name: the field's label reads "Bean name · required" in `state.error.text`, and its own 2px underline turns `state.error.border`. No new values: the field's underline, colour only.
- New is only where it applies: 5d puts errors on FieldRows and the rating card; this is the first underlined text input with one. Typing a name clears it.

### Section heading (base `SectionLabel`, variants 2026-10-06)
Two variants, both `label.eyebrow` `color.text.muted` with an optional right-side status:
- **`marked`** has the `size.dot.bullet` square. Read from its distribution, the square marks **a section of an input form** (it appears only where the user is filling something in). It is used only on the Record coffee form (5a, 5d, 5e): How was it?, Who made it?, From my shelf, Café details, Product, Bought at.
- **`plain`** has no bullet. It covers every other section heading:
  - 5b Flavors, My words;
  - 2c What I logged, Flavors;
  - 3f From archived bags;
  - 6a My taste DNA, My shelf;
  - 6b Taste DNA, My data, Account;
  - 6c App, Help & feedback, Support us, Legal;
  - 7a This week, Earlier;
  - 8d Also worth a cup; 8e Why this, for you / The plan; 8f What you keep saying; 8h Most used / Used once or twice; 8i Nudge me to log / From the app; 8j What is this about / Tell us; 8k Signed-in devices / Deleting; 8l Recent searches; 8m App language / What changes.
- Not headings, so not `SectionLabel`: FieldRow labels (Beans, Method, Café, Drink, Brand, Package), form field labels (3c, 3e, 6d) and header eyebrows / meta.
- Status `count` is a neutral right-side count (5b "3 of 5").

### Radio marker (8n; spec 2026-10-10, built 2026-10-11 in `RadioList`, the bag / gear picker)
- Square, never round (§1 Shape; drift D-35).
- **Outer**: `size.checkbox` (24), 2px frame. Unselected: `border.muted` frame on raised. Selected: ink frame.
- **Inner mark** (selected only): **24 − 2 × 2 − 2 × 4 = 12** square, ink (a chosen option, D-36). Border 2 and gap 4 on each side; written as a formula, not a token.
- Must read differently from the checkbox (ticked square) at a glance. Design's proposal is awaited (D-35).
- The 12 is 24 − 2 × 2 (frame) − 2 × 4 (gap); 24 − 2 × 2 alone would be 20, the frame's inside.

### Star rating (base `StarRating`)
Card per the Card pattern (`inset.container`, `gap.section`). Five `size.control.row` (52) tap targets spread with space-between. Filled star `icon.fill.xl`, empty star `icon.xl` stroke in `color.border.muted`; optional caption under `divider.soft`; 5d error state per `state.error.*`.

**Pressed**: a **48px disc** in `state.pressed.surface` behind the star. The 52px touch target is unchanged; only the visual changes. It is a circle because the star is a radial control (§1 Shape: press feedback follows the element's shape).
- **Optical offset: disc centre 1px *below* the 52px box centre** (disc top inset 3, left inset 2).
- Why down, not up: the star's mass does sit low relative to its own bounding box (area centroid y = 12.53 vs bbox centre 11.50 in the 24-unit viewBox). But the glyph is drawn centred on its viewBox (y = 12), not on its bbox, so the 52px box centre is already *above* the star's mass: centroid +0.84px, circumcentre +0.81px at 38px.
- Tuned by eye at 3× across −2…+2px: at +1 the top tip clears the disc edge by 7.17px and the bottom tips by 7.52px; at 0 the star reads low and at +2 it reads high.
- Implementation note: the glyph sits in its own View so it paints above the absolute disc on web as well as native.

**Caption copy (2026-10-06)**: one line per rating, shown the moment a star is set. There is no empty level.

| ★ | Caption |
|---|---|
| 1 | Not for me |
| 2 | Not again |
| 3 | Does the job |
| 4 | Would have again |
| 5 | One to remember |

- Grammar follows 5a's "Would order again": subject dropped, sentence case, never "Your". The verb is mode-neutral: "have" works for a cup I made as well as one bought, where "order" does not. So 4 is 5a's line with the verb swapped, and the five rise monotonically.
- **Fixed height, one line.** The caption is held to one line (`meta` truncation). While unrated the line is still reserved (an empty line), so neither the first tap nor any later change moves the card. Measured at 390pt: the caption box is 310 × 16.3 at every rating, and the next section label stays at y 349.7 from 0 through 5 stars.
- A two-line reserve was rejected: ja / zh likely fit one line and would carry a permanent empty line. If a translation overflows (it would ellipsize), revisit then. The code says so at the caption.

### Buttons
**Two axes, kept apart (decided 2026-10-09; not built yet, `components.md` "Button: variant and size").**
- **`variant`** (surface and role):
  - `primary`: `color.action.bg` fill, `2px solid` outline, `shadow.primary`, `button.caps`;
  - `secondary`: `color.surface.ground`, `2px solid` ink outline, `color.text.primary` label;
  - `text`: no fill, no frame, ink, **underlined** (§1 Tap affordance).
    - **Stacked under full-width buttons** (11a's Delete this cup; decided on device 2026-10-13): the text action takes a full-width **`size.tapTarget` (44) row**, label centred — as 11a's mock draws it. Sized to its label, it sat the footer gap (12) under the primary, minus the 5pt hard shadow. Applies to every such stack.
    - **With a trailing glyph — a lead** (1b's See all, redrawn by Design 2026-10-18; was a `row` primary): `label.caps` then the arrow (`icon.sm`; the mock's 14 / 2.6 has no pair, `icon.sm` keeps its stroke), `gap.tight` apart, both `color.text.secondary`, **no underline**: it sits in the slot right of a section title, where §1 lets the underline go, and the arrow says "goes somewhere". Touch area padded to 44 with `hitSlop`. Beside "Recently sipped" it sits `space.2` below centre (optical, on device 2026-10-18): centred, its caps read high next to a mostly lowercase serif title, whose x-height centre is 3.2 under its cap centre. `text.secondary` departs from §1's "text actions are ink"; Design confirmed it (2026-10-18): never the blue `action` colour, which is only for primary actions and the active tab.
  - `quiet` (1.5 `border.muted`, no fill) was proposed and **dropped**: that is §1's look for an *unselected option*.
- **`size`** (surfaced variants only): `full` (full width: **56 primary, 52 secondary**, so the secondary sits one step under the primary it stacks beneath) · `row` (44) · `compact` (40) · `small` (36, touch area padded to 44 with `hitSlop`, `gaps.md` 19).
  - 48 (8f, one use) is decided with 8f.
- **`text` has no size**: its `type` is `caps` (`label.caps`) or `inline` (`meta` as written; the taste axis Clear). This replaces today's `small` prop, freeing `small` for the 36 height.
- **Code today**: `variant` primary / secondary / text plus a `small` flag on text. Both filled variants render 56 (secondary should be 52: drift D-32).

Trailing icon (base `Button`, 2026-10-05): an optional glyph after the label (5a "Add tasting note →"), `icon.sm`, `gap.row` from the label, coloured like the label: `color.icon.onAction` on primary, `color.icon.default` on secondary, `color.icon.muted` when disabled. 1b's buttons carry a *leading* icon instead; that form has not been built.

Icon button (base `IconButton`): `size.tapTarget` square, `2px solid` `color.border.strong` on `color.surface.raised`, one `icon.md` glyph in `color.icon.default`, no shadow. It is the header close / back control on 3a–3f, 5a, 5b, 5d and 5e. 6d, 7a, 7b and 8e–8m use the same button with the `-2` optical nudge applied at the point of use. The `1.5px` `color.border.muted` frame (3b, 8e) and the `color.badge.bg.accent` fill (2a, 3b) are variants that have not been built.

Disabled (decided 2026-10-04, `gaps.md` 4 — not in the shipped screens): either variant drops to `color.surface.ground` fill, `color.border.muted` outline, `color.text.muted` label, and no shadow. This reuses the `border.empty.inert` vocabulary from 5d (muted border = cannot be actioned) rather than introducing opacity, which the design uses only for the scrim backdrop.

---

## 10. Exceptions

**There are five true exceptions** (six until 2026-10-06, when the 5b italic was promoted to `text.note`). **All are one-off values awaiting re-check. Do not reference them on a new screen.** They sit on 2b (a skeleton title colour), 3b (three fill icons), 6a (a badge rotation and a root top padding) and 8c (a footer bottom padding). Their values are deliberately not listed here; use the tokens.

- 8n, added later, repeats 8c's footer padding, so that one may no longer be a one-off; it is re-checked with the setup flow.

Also standing: `rotation.sticker = -3` (4 screens).

---

## 11. Open Questions

1. **`texture.dot` colour, pending a visual check.** `#E3D4CA` was merged into `#E4D6CC` at ΔE00 ≈ 0.6 (below the perceptual threshold, so treated as parallel drift). But a 1px dot is a tiny mark, and there is a chance the darker value was chosen so the dot stays visible. A real optical compensation would not differ by only 1 unit, hence the drift call. **Re-check by eye once it is rendered with `<Pattern>` in RN; if the dots look washed out, give `texture.dot` its own darker value.** *Rendered 2026-10-05: in the simulator the dots read clearly, not washed out, so no change for now. The final call should be made on a physical device, including at low brightness.*
2. ~~**Texture implementation is undecided.**~~ **Resolved for `texture.dot` (2026-10-05)**: SVG `<Pattern>` in `DotTexture`, fixed behind `ScreenFrame` (§2 Texture). `texture.rule` was removed 2026-10-11 (no longer needed). RN has no `background-image` and no CSS gradients. Both textures must be rebuilt with react-native-svg `<Pattern>` (already a project dependency), which is why the tokens carry geometry rather than only colour.
3. ~~**`beanFreshness.peakBand` changes colour by state and we cannot tell whether that is intent.**~~ **Settled 2026-10-14 (Design Round 7, 14a): (b), drift.** The band is the bag's window and stays `#CFDCC8` in every state; pastPeak's beige band is gone. Original note: Interpretation (a): a window that has passed drops its saturation and yields attention to `elapsed`. Interpretation (b): drift — the band's colour was changed along with the state. The drinking window is a property of the bag, not of the state, which is what makes (b) plausible. **Decided by the third state (resting / too fresh): if peakBand is mint again there, (a); if it stays beige, (b).** Until then the state-dependent definition stands; do not unify or split.
4. **`beanFreshness` has no third state.** The peak band starts at 17% of the track, so days 0–4 (degassing) have no defined state. Logically a "resting" / "too fresh" state should exist. Not invented here.
5. **`state.archived` cannot be implemented as-is.** RN style has no `filter` (newer RN has experimental support; availability in this project is unverified). Four options, none eliminated: (a) keep separately desaturated colour values, (b) process on the image side, (c) react-native-svg `feColorMatrix`, (d) a translucent overlay.
6. ~~**Hard-shadow implementation undecided**~~ — **resolved 2026-10-04**: layered offset View (`HardShadow`). See §7.
7. ~~**`motion.expand` implementation undecided.**~~ **Resolved**: Reanimated `withTiming` with `Easing.bezier(...motion.x.controlPoints)` for timed motion (§1 Animation systems, 2026-12-02). The token carries duration and four control points, never a CSS string.
8. **6a is the only screen with a shallow header** (root top 44 vs 60 elsewhere). Exception recorded, but it is also a structural fact: Profile's header is built differently. Confirm whether that is intended when the screen-shell template is specified.
9. **`margin.container` is not unified anywhere in the product.** Every other spacing role converged on a two-axis default; this one's mode represents only 20% of 66 uses. Layout is built from padding and gap, and margin appears to be used for ad-hoc nudges. **When specifying components, check each margin use individually for whether it is needed at all.**
10. **`3px` and `7px` belong to no role** — they spread thinly across 5 and 7 axes (157 uses total) and are likely undifferentiated micro-adjustments. Review whether existing defaults can replace them.
11. **Finding, not a gap: there is only one hairline divider tier** (`#E4D6CC` / `#D8C9BF` at 1.5px). This matches border width being binary and border style being binary — deliberate restraint. If stronger separation is ever needed, use a `2px` box outline rather than adding a hairline tier.
12. **The active-day underline in the weekday strip is unimplemented.** The date numerals carry `border-bottom: 2px solid transparent`, and the current day is distinguished only by ink colour (`color.text.primary` vs `color.text.muted`). Decide whether the underline should render.
13. **Only 3 chips in the entire product are tappable**, and the sort chips in 3f and the range chips in 2b — which read as controls — are plain `<span>`s with no pointer affordance and no selected state. Confirm which chips are meant to be interactive.
14. **CJK text loses its weight.** Archivo has no CJK glyphs, so ja/zh fall back to the system font. Because RN selects weight by face (`Archivo_700Bold`) rather than by `fontWeight`, the fallback renders at regular weight — a bold `title` in Japanese looks like `body`. Observed on web in the dev harness; confirm on iOS/Android.
    **Decided direction — deferred to V1.1, do not re-decide**: extend the §3.2 mapping from (family, weight) to **(family, weight, lang)**. On **iOS**, ja / zh resolve to explicit per-weight system families — Hiragino Sans for ja, PingFang SC for zh — named per weight rather than relying on `fontWeight` (exact face names to be verified when implemented). On **Android**, ship a **Noto Sans CJK subset** per weight, loaded through the same `fontAssets` path. Not adopted: passing `fontWeight` alongside the Latin face (risks synthetic bold on Archivo).
    **Batched with it**: `label.eyebrow`'s letter spacing (1.6) is tuned for Latin capitals and is wrong for CJK. It is fixed in the same V1.1 i18n pass, most likely as a per-lang value through the same mapping. No change before then.
    **Also batched — CJK chip height (found 2026-10-04 in device review)**: zh chips render taller than ja because of font metrics, not layout. At 12px, PingFang SC's line box is 17px (ascent 13 / descent 4, about 1.4em) against Hiragino Sans's 12px (11 / 1, about 1.0em). The ink is about 11px in both, so zh carries roughly 3px of extra empty line box above and below the glyphs. A second effect makes it uneven within a row: Hiragino Sans has no simplified glyphs such as 师, so on a device that falls back to Hiragino, 咖啡师 mixes in PingFang and gets a taller line box than its row-mates. The layout half is fixed (chips centre their label, `SegmentedControl`). The metric gap is left to the (family, weight, lang) mapping, which resolves zh to PingFang for the whole label. Any per-lang vertical tuning belongs to that mapping, not to per-language padding overrides in components.
    ~~**Also batched — compact header optical offset (2026-10-05)**~~ **Resolved 2026-10-07**: the control is now centred on the title's measured cap band, so no per-language constant is needed (§9 Compact header — current).

---

## 12. Changelog

One line per change to this document or to the token values, with the reason.

- 2026-10-04 — §3.1 added: truncation policy (`name` 2 / `meta` 1 / `note` 3 / `none`), landed in the base `Text` component because user-input text had no defined behaviour (`gaps.md` 1).
- 2026-10-04 — OQ-14 added: CJK fallback renders at regular weight, found while validating §3.1 with ja/zh strings.
- 2026-10-04 — OQ-6 resolved: hard shadows render as an offset ink View behind the element, because Android `elevation` cannot express blur 0.
- 2026-10-04 — §9 Buttons: disabled state defined from existing tokens (ground / border.muted / text.muted, no shadow), because the base Button needed one and no screen designs it.
- 2026-10-04 — Copy: maker chip "Ready-to-drink" → "Packaged" (ja 市販品, zh 市售), because the axis is who made it, not the container. The three chips now fit one line at 390 / 393pt.
- 2026-10-04 — §3.1 truncation policy confirmed by design; `gaps.md` 1 marked resolved.
- 2026-10-04 — `drift.md` D-10: the 52 / 50px secondary buttons in 3b, 5a and 1b are drift. Secondary is 56px with `button.caps` per §9, because it shares the primary's geometry.
- 2026-10-04 — StarRating card padding confirmed as `inset.container` (14/16), per the §9 Card pattern. The 18/16 in 5a / 5d is not an exception.
- 2026-10-04 — §3.2 added: documents the (family, weight) → face mapping in `src/theme/fonts.js`, because it is a system component that OQ-14 extends, not a TokenSheet detail.
- 2026-10-04 — OQ-14 direction fixed for V1.1: (family, weight, lang) mapping, Hiragino / PingFang per-weight on iOS, Noto Sans CJK subset on Android. `label.eyebrow` CJK letter spacing is batched into the same pass. Recorded so it is not re-decided.
- 2026-10-04 — Findability: `HardShadow` (§7) and `DashedRule` (§8) are base primitives that shipped inside the StarRating commit (`e6f5779`), not in commits of their own. The history is left as is.
- 2026-10-04 — **Token added: `state.pressed.surface` (alias of `surface.muted`) and `state.pressed.action` (`#05639C`), plus the §1 Pressed Hard Rule.** Pressed appears in every tappable component, which clears the rule of two. It darkens the fill rather than lowering opacity, because opacity washes out `HardShadow` and the ink borders on the warm ground. `surface.muted` was chosen over `surface.sunken` because sunken sits only ΔE00 3.16 below ground.
- 2026-10-04 — §9: IconButton pattern documented and the base component built. The pressed Hard Rule lists it as a target and it did not exist yet; the header close / back button is the variant used across the 3x, 5x, 6d, 7x and 8x screens.
- 2026-10-04 — `SegmentedControl` chips centre their label (`justifyContent` / `alignItems: center`), because a row stretches every chip to its tallest. A chip with a shorter line box kept its text at the top, with the surplus below — the zh "more padding below" seen in device review. No per-language padding; the PingFang / Hiragino metric gap goes to OQ-14.
- 2026-10-04 — StarRating pressed fill changed from the 52px square to a 48px disc, 1px below the box centre (§9 Star rating). It is the product's one circle, recorded as exception E-7 rather than a token because it has a single use. The pressed Hard Rule is unchanged.
- 2026-10-04 — **§1 Shape rewritten; E-7 removed.** The old rule ("no border radius, anywhere") conflated container geometry with press feedback. It now reads: containers are square-cornered, and press feedback follows the shape of the element it sits behind (square for rectangular controls, circle for radial ones). Narrowing the rule removes the need for an exception, so E-7 is deleted from the exceptions record and its §1 / §10 pointers are dropped. The StarRating disc and its +1px offset stay in §9 as an implementation note.
- 2026-10-04 — Loading state: deliberately not needed, rather than deferred.
- 2026-10-04 — **Token added: `component.tabBar`** (slot 60 × 40, add slot 68 × 40, icon colours `#9B8F87` inactive / `#C6BBD3` calendar accent, plus aliases). Rebuilding the bottom bar found that the extraction had missed both icon colours, because the source writes them in lowercase hex; they are the only lowercase values on in-scope screens. Both clear the ≥3-screen threshold (6 and 5 screens), so they become tokens instead of being snapped to the nearest existing colour. §2 C, §6 correction, `drift.md` "not drift".
- 2026-10-04 — `drift.md` D-11: the 6a / 8d fade goes solid at 40% of its wrapper; the shell ships the token's 30px band ending at the bar edge.
- 2026-10-04 — Shell moved to tokens: `ScreenFrame`, `FooterNav` (rebuilt to the §9 floating bar), tab icons, the Record overlay (now `motion.expand`), `AppShell`. The old `theme/token.ts` was deleted. Screens not yet rebuilt render a plain placeholder; their retired files stay on disk, unreferenced. §9 notes the safe-area rule for 60 / 34. Saves write to local SQLite and are instant. Loading TODOs removed; revisit when Step 5 adds real async (MapKit, barcode lookup).
- 2026-10-04 — §3.2 platform note + iOS adjustment: on iOS a `lineHeight` below the face's natural line box is dropped. Measured on device: iOS takes the whole deficit from above the baseline and clips to the frame (the "f" in `display.lg` was cut flat), while CSS splits it evenly. The tokens are unchanged, because they are correct in CSS terms. The header's title-to-rule distance is now a container padding (`space.8` → baseline-to-rule 20.4, the source's value) instead of line-box leftover (§9).
- 2026-10-04 — §9: the ~5.5pt lower title on iOS is reclassified from an open item to an accepted platform difference. The spec follows CSS line-box rules, and matching it would require clipping the top of the line box, which is the bug just fixed.
- 2026-10-05 — Base components added: `EmptySlot` (the `border.empty` row slot, with default / pressed / disabled states) and a trailing icon on `Button`. Both were needed by Record coffee (5a) but are owned by the base set, not the screen. No new tokens; `drift.md` D-12 records 5x's 11/600 tag against `label.caps`.
- 2026-10-05 — Record coffee (5a, I MADE IT mode, static): first screen rebuilt from its mock. `ScreenFrame` gains a header meta slot, page scroll and a footer panel (§9 Screen shell). `drift.md` D-13: 5a / 5d / 5e section spacing (16 / 18 / 20) → `gap.section`.
- 2026-10-05 — §3.2 platform note: iOS gives Yoga no glyph baseline. A short-lived `textBaseline` helper in `fonts.js` computed the baseline from font metrics so the Record coffee close button could sit on the title baseline. It was removed when the header switched to centring the button on the title column; the header was its only consumer, and centring needs no font metrics.
- 2026-10-05 — §9 Compact header: Record coffee's close button now shares the title row, the date / time drops beneath the title, and the header is pinned. The button is centred on the title column with a +4 optical correction, tuned by eye; it replaced baseline alignment. ja reads centred at 0, so its value moves to the OQ-14 mapping.
- 2026-10-05 — §9 Compact header: close → title gap widened from `gap.row` (8) to `space.12` on review. The ja titles still fit, 12 clear of the 290 budget.
- 2026-10-05 — Record coffee: Barista (5a) and Packaged (5e) field sets built. The 5e "Bought at" row is an inline composition recorded in §9, with a promotion rule so a second occurrence becomes a base component. Mode switches keep the rating and the photo slot, reset the field set, and animate the height with `motion.expand`.
- 2026-10-05 — Record coffee intro line is now per mode: 5a and 5e verbatim; the Barista line is written to 5e's pattern, pending review. It crossfades with `motion.expand`.
- 2026-10-05 — Intro copy: Packaged "Bottled cups…" → "Packaged cups…" (D-14: the rename wins over the 5e mock); Barista "Café cups…" → "Cups made for you…", so every line names who made the cup.
- 2026-10-05 — Data layer (Step 6): schema, migrations and types on the implementation side. No price column, so the Bought at row drops ¥180 (`drift.md` D-15).
- 2026-10-05 — Record coffee writes real cups (Step 6b). Field sets read their values from the database, and meta lines show only what the stored rows can back. The mock's history- and location-derived lines ("drink now", "250 m away · your 4th visit", "What you ordered here last time", "Bought twice in the last month") and "Chilled, unsweetened" wait for the features behind them.
- 2026-10-05 — Base components added: `Badge` and `RecordRow`, for the Records list (2a). No new tokens. Record coffee now defaults its rating to 0, with Save disabled until a star is tapped (minimum viable validation), and shows the live date / time it will store, formatted by Intl.
- 2026-10-05 — Records (2a) reads from the database: `RecordRow`s newest first, grouped under month headers. The source line degrades by mode (`drift.md` D-16), the brew-category badge is withheld (`gaps.md` 10), and the empty state is a plain one-line placeholder (`gaps.md` 5).
- 2026-10-05 — `SectionLabel` reserves `icon.xs` height, so a status appearing no longer shifts the layout (§9 Section rhythm).
- 2026-10-05 — §9 Bottom bar replaces the Floating bar spec: full width on the bottom edge, no hard shadow, the 2px top rule as its boundary, five equal slots. The floating 90% bar with `shadow.floating` was drawn against an empty screen; on real content the elevation worked against the design. `shadow.floating` is now unused (kept, pending a decision).
- 2026-10-05 — §9 Bottom bar: the fade band above the rule is removed. On the edge bar it only covered the content just above it. `state.fade` and `layout.fade.top` are now unused (kept, pending a decision).
- 2026-10-05 — `texture.dot` implemented: `DotTexture` (one SVG `<Pattern>` from the token values), fixed behind every `ScreenFrame`, under opaque surfaces. OQ-2 resolved for the dot texture; OQ-1 rendered, final check on a physical device.
- 2026-10-06 — §9 Bottom bar: icons inset by `layout.gutter`, which the outer slots take as padding, so their touch areas still reach the screen edge. Icon centres now every 69pt instead of 78.
- 2026-10-06 — StarRating caption: five per-rating lines (§9 Star rating), mode-neutral, fixed one-line height reserved while unrated.
- 2026-10-06 — **Tokens added: `state.pressed.scale` (0.88) and `motion.press` (100ms, `motion.expand`'s bezier).** §1 Pressed rewritten: feedback is decided by whether the element has a surface (surface → darken, none → scale; never opacity). The five existing components are unchanged. Haptics rule: a discrete press is a light impact; sweeping across options is selection. Bottom-bar tab icons now scale with no square fill.
- 2026-10-06 — §9 List row: the row-order rule is written down for all three modes (line 1 what was drunk, line 2 where it came from), and the long-name rule for café / brand (1 line) vs drink / product (2 lines). Packaged is the only name for the third mode; READY-TO-DRINK survives only in the mocks and in records of the rename.
- 2026-10-06 — §9 Tab pager: horizontal swipe between the four tabs, as a native paging ScrollView (no gesture or animation library added). The bar's active glyph follows the drag. One backdrop sits behind the pager.
- 2026-10-06 — §9 Header collapse: scrolling screens pin the header and collapse it with transforms only (title 1 → 0.75 = displaySm / displayLg; distance derived from the safe area, Records 26 on iPhone 14). §9 Bottom bar hides on downward scroll and comes fully back on any upward scroll.
- 2026-10-06 — §9 Header eyebrow and stat: every tab carries its mock eyebrow, and Records shows the cup count (2a). Collapse revised: the stat numeral keeps its size and lands on the title baseline; small labels (eyebrow, "Cups", Record coffee's date) fade over the first half instead of scaling.
- 2026-10-06 — §1 Hard Rule, Header collapse: controls never fade or disable; only information fades. ScreenFrame's standard-header `leading` is now fixed (the title shrinks below it) and its `meta` fades.
- 2026-10-06 — **Token added: `size.thumbnail.summary` (40). Style added: `text.note`** (Instrument Serif 20 italic / 28), promoted from E-3; 15 styles. `SectionLabel` gains `marked` / `plain` variants and a `count` status.
- 2026-10-06 — Tasting note (5b) built as a static shell, stood in for Try next for verification . Axis slider, flavour chip and cup summary row logged as pending components (§9).
- 2026-10-06 — **Renamed** `axis.rail.readonly / editable` → `derived / entered` (provenance, §2 B) and `border.empty.disabled` → `border.empty.inert`. §8 now lists dashed's two uses separately. §1 Hard Rule added: name state tokens for their meaning, across every screen.
- 2026-10-07 — Tasting note moved into the Record sheet as step 2 (push from the right, `motion.expand`); Try next is its placeholder again (done). §9 Compact header revised for both steps: control + title on one row, meta as the right-aligned standard column, the control centred on the measured cap band (no fixed +4). Labels finish fading within the reachable collapse.
- 2026-10-07 — Record sheet: swipe right on Tasting note returns to Log a cup. The steps are now a native paging ScrollView, locked on step 1; button and back use the platform scroll animation instead of `motion.expand`.
- 2026-10-07 — §1 Hard Rules added: **Focus** (one 2px `color.caret` frame outside, `space.2` gap, non-touch focus only), **Tap affordance** (option form = outline / ink + 44 + in a set; roles and states on every pressable; 6a / 8d / 8h / 8f held), **Selection limit** (lock the unselected, accent count, one light impact at the limit). `border.empty` → `border.addSlot` (+ `.inert`); `border.track` is rails only.
- 2026-10-07 — §1 added: **Colour roles** (blue = in force, ink = chosen; settings checkboxes are chosen) and **Disabled options** (the lock look as every option set's disabled state, two reasons). Tap affordance: 6a / 8d attribute tags are a display form, 8f / 8h word tags are pressable, and height decides. Focus: on iOS delegated to the OS.
- 2026-10-07 — §9 Taste axis slider spec written: four states (derived / empty / provisional / entered) each deciding rail and needle, 0–100 points, commit on release with revert on scroll takeover, Clear only when entered, ±5 dead zone, vertical scroll priority, adjustable role. §1 added: Animation systems (Animated stays, Reanimated for finger-following gestures) and Dashed does not mean "cannot be operated" (colour decides).
- 2026-10-07 — Tab swipe removed (tab bar only). Taste axis slider revised: five steps named Strongly / Leaning / Balanced, one rail for every state (1.5 `border.muted` on ground), needle empty / lit (#C9821A) / entered, stops inset 6pt, a haptic per step. AxisReadout specified (fill from 50, marker carries the value). §1 Pressed: under 44pt scale, 44pt and up darken. `border.addSlot` lightened to #6B5D55; the dashed rule moved from §1 to §8.
- 2026-10-08 — Taste axis slider L3 + H1: rail 240 × 28 centred with the labels at its ends, handle 16 × 40, stops 56pt apart; a centre grip that turns white once entered; Clear under the handle. Tokens: `size.axis.rail` 20 → 28, `size.axis.railWidth` and `size.axis.handle` added.
- 2026-10-08 — Record sheet: swipe back only from the left edge (22pt gutter), with the steps on a Reanimated value and the push back on `motion.expand`. Taste axis: pole labels `label.caps`, rail 260 (61pt steps), Clear smaller (`label.eyebrow`) and hidden while dragging.
- 2026-10-08 — §1 Colour roles: three roles. Brown = a value the user entered (axis entered, selected flavour tags), beside blue = in force and ink = chosen. Tap affordance: 5b's brown multi-select is an application of the rule, not an exception. StarRating's gold left open.
- 2026-10-08 — §1 Colour roles: scope limited to the state of options and values (badges, errors, markers, caret out of scope). Rating stars keep `icon.rating` gold as their own vocabulary. 8f's blue DNA bars: drift D-22 (corrected later the same day: replaced by AxisReadout, neutral).
- 2026-10-08 — §9 Taste axis slider: revision specified (square handle derived from the Switch knob, dots at the stops, Clear / Not noted right-aligned under the track, no lit colour while dragging). Size and colours pending.
- 2026-10-08 — §9 Taste axis step names: per-axis adjectives (Very bright … Very bitter, Very light-bodied … Very full-bodied, Very light roast … Very dark roast, Barely sweet … Very sweet); the middle step takes each axis's most natural word.
- 2026-10-08 — Taste axis slider built to the revision, size B: track 260 × 34 (2 `text.secondary` frame, `border.subtle` dots), square 26 handle inset 2, grip 2 × 8 white, Clear / Not noted right-aligned; lit and pole-ink removed. Tokens: `size.axis` rail 34 / inset / handle 26 / dot; `axis.needle.lit` and `state.lit` removed.
- 2026-10-08 — §1 Colour roles: computed / historical / estimated values are neutral, never brown (colour carries "did I enter this?"); a five-step order for choosing a value's colour; never colour for emphasis.
- 2026-10-09 — Taste axis: Clear in `meta` as written, like "Not noted" (was `label.eyebrow` caps); "Not noted" in `border.medium`, quieter than Clear.
- 2026-10-09 — Taste axis: handle centred in the track (its layer now inside the frame, like the dots); Clear / Not noted `gap.tight` under the track; Clear's slop top 8 / bottom 20; "Not noted" back to `text.muted` (2.32:1 was under the 3:1 floor).
- 2026-10-09 — §1 Colour roles: 8f's "most used" frame on "juicy 9" classed as a marker (out of scope).
- 2026-10-09 — §1 Tap affordance: a text-only action is underlined (colour alone never marks pressable; first use: Clear); an outline with no fill never means selected (every selected option is ink-filled). 8f's "juicy 9" frame removed (D-23).
- 2026-10-09 — §1 Tap affordance: three means (row chevron, text underline, surface frame / fill), none by colour. Text actions are ink + underline, never brown; brown now carries only entered values. Destructive actions: no own look yet, protected by confirm / undo.
- 2026-10-09 — §1 Words: bag = one bag bought (the unit acted on); beans = the coffee and the shelf. Mismatches → D-31.
- 2026-10-09 — §9 Taste axis: the Roast axis is perceived roast, five steps, independent of the bag's transcribed roast level.
- 2026-10-10 — §1 Pressed: perceptibility is the condition above surface and size. Where a darker fill cannot be seen (under 44pt) or does not exist (an ink-filled selected chip in a clearable set), scale is used.
- 2026-10-10 — Header: 33 screens covered (the 30 of the token pass + 3g, 8n, 8o read directly); `process/` files marked not to be used for values. §9 Buttons rewritten to the variant × size decision. Roast line: bag levels in 4 steps. Bottom sheet: 3b removed, planned uses listed. Stale lines in the pending catalog and `text.inlineAction` brought up to date.
- 2026-10-10 — Prepared for Design: references to files Design does not receive (exceptions record, data model, to-do list, RN token object, i18n notes) replaced by inline summaries. §10 rewritten: five true exceptions, located but with values withheld, never to be referenced on a new screen.
- 2026-10-10 — **Self-contradictions removed** (Design's review). The taste axis is specified once, in §9 Taste axis slider: two states, the square handle, the solid track. §2 B, §1 Pressed, §2 colours, §5 `size.axis.needle` and §8's dashed rail now point there, and the old parts are marked retiring. A "Superseded — do not draw" list names every earlier version (the solid / dashed provenance rail, 20 / 28 rails, needles, the gold lit, pole ink, reference lines, Clear under the handle). Also fixed: §9 still described pole labels lighting while dragging, a 12pt touch band (5 now) and Clear's 16pt slop (8 / 20 now). §2 C no longer calls the tab bar "floating", and `shadow.floating` is no longer said to have no consumer (D-33).
- 2026-10-10 — §3: the claim that single-line numerals were "folded to 1.02 — no visual difference" is corrected. They keep 0.82 / 1.0; glyph extents are measured and recorded. The error was reasoning about the line box without the ink. 1b's 2px label-to-numeral gap is drift D-34.
- 2026-10-10 — §1 Words: "shelf" defined as registered belongings, gear + beans (picked in 5a); words are excluded because they come out of logging rather than being picked.
- 2026-10-10 — §1: drift's correct values refer to this document directly, never to another screen's part (D-25 / D-40 broke on that).
- 2026-10-10 — §5: the rule for what is a size token (drawn alike in 2+ places; derived values are formulas in §9); `size.switch` and `size.button.row` added. §4: serif-ink spacing uses primitives directly (D-34). §9: Radio marker spec with its inner mark as a formula.
- 2026-10-10 — §1: a required mark is the promise "always filled"; a field that cannot be filled (no bag, no gear) shows no mark and does not block Save.
- 2026-10-10 — §1: three save paths; only 5b's "Save without the note" drops tasting input, explicitly. Corrects the earlier "5a's Save = no note" rule, which would have dropped 5b's input silently.
- 2026-10-10 — §1 Saving a cup: 5b's second button reads "Discard and save" once anything is entered (a new decision overriding the mock's "Save without the note").
- 2026-10-10 — §1 Haptics: three kinds (light impact, selection, warning); consult before adding a fourth. Warning's first use: 5b's locked Search opener (an exception to "a locked option stays silent", pending the wider question).
- 2026-10-11 — §1 Haptics: a disabled action (button, sheet opener) gives the warning haptic, only where the screen shows why; options in a set stay silent.
- 2026-10-11 — AxisReadout built (Home's Taste DNA card). The old display axis removed: `axis.rail.derived`, `axis.needle`, `dashed.track`, AxisSlider's `derived` mode and its dev pages. `axis.ghost` / `axis.delta` removed as well (5c uses AxisReadout's own ghost / delta).
- 2026-10-11 — AxisReadout gets an **entered** tone (2c: icon.accent fill, border.accent marker) beside **computed**. `texture.rule` removed (only the old display axis used it).
- 2026-10-11 — Header: this file is the one source (the repo copy); "sealed 2026-09-20" dates the extraction only. §2 Texture: `texture.rule` gone from the table and notes. §1 Required marks: every mode; Save is never disabled; how it combines with §9 SectionLabel `marked`. §9 Radio marker built; the 12 formula spelled out.
- 2026-10-11 — §1: values that cannot be edited are displayed (2c's read-only look), not disabled; OS-drawn controls are outside the type / weight / radius rules (consult before adding one); the outline-without-fill rule is for option parts, a radio row's marker shows selection. §9: List row's Packaged line 2 empty at this stage; Bought at [not at this stage]; Bottom sheet variants (wrapping / full) with the keyboard's effect on the bottom padding and SE measurements.
- 2026-10-12 — §9 Text input error (3c's Bean name), confirmed by Design as within the error set.
- 2026-10-12 — Design round 2: AxisReadout's empty axis shows "Not noted yet" (10b) and the Taste DNA card keeps four axes and a fixed height (A over B, with the reason). Unchecked checkboxes are `border.muted`, not ink (the contradiction in §1 removed). §9 Empty slot gets its in-list form; §8 lists it. §9 Bottom sheet: the list frame stays whole; sheet titles in `display.sm`.
- 2026-10-12 — §9 Bottom bar: `size.tabBar.height` 60 → 48 (decided on device); icons centred in the row, the home-indicator inset kept below.
- 2026-10-12 — `color.text.placeholder` (#9B8F87) added for every placeholder and add slot label (decided on device; D-38 settled).
- 2026-10-12 — §1 Type: no italics in the app; `text.note` (My words) is upright, and the italic face is no longer loaded.
- 2026-10-12 — §9 Bottom bar: no hide on scroll; below the row, the home-indicator inset less `space.14`.
- 2026-10-12 — §1 Disabled options: unselected markers are a 2px ink frame, disabled ones `border.muted` + `text.muted` label; a disabled option always shows its reason (a row's meta, a set's count). The two §1 lines on unchecked boxes now agree. `gaps.md` 12 closed by rule.
- 2026-10-13 — §9 Buttons: a text action stacked under full-width buttons takes a 44 row, label centred.
- 2026-10-13 — §2 Icons: `icon.fill.md` (20) for 2c's rating stars, as its mock draws them.
- 2026-10-13 — §9 Notice (13b): the deleted notice; tokens `text.noticeName` / `text.notice`, `size.notice.minHeight`, `motion.notice.hold`.
- 2026-10-14 — §3: `text.displayXs` (Instrument Serif 24, 3d's "Finished bags" entry, from the mock) and `text.inlineActionOff` (inlineAction without the underline: 3f's Reopen at 5 / 5, Design Round 6). §9 Notice also says "‹name› reopened." after 3f's Reopen (the verb is ours).
- 2026-10-14 — §9 beanFreshness: counted from the roast date, three states (resting provisional), built on 3d / 4b; `text.meterLabel`; `beanFreshness.*.label`, `.marker`; the `clock` glyph.
- 2026-10-14 — §9 List row: line 2 = where it came from (roaster / café / store). Packaged's "line 2 = brand" removed — it was an analogy, not from a mock; at this stage a Packaged row is one line.
- 2026-10-14 — Design Round 7: beanFreshness resting = past peak's neutral pair, peak band mint in all states (OQ-3 settled as drift); 3d's guide line; 3c / 3d stat "On the shelf"; Packaged rows one line, 2c Packaged hides What I logged; greeting split 12 / 18.
- 2026-10-14 — §9 AxisReadout: an empty axis reads "Not noted" on a cup's own values (entered), "Not noted yet" on a profile (computed).
- 2026-10-14 — EmptySlot's label and glyph back to ink (as 3d), out of `text.placeholder`'s list.
- 2026-10-15 — §9 Notice: one place on every screen, the bar's offset, also where the bar is covered.
- 2026-10-15 — §9 Bottom bar: under the row, the inset less `space.8` (26), was `space.14` (20); the row and the icons' top room unchanged.
- 2026-10-17 — Design Round 8 (15a / 15b): the Taste DNA stamp is a button (Badge `icon` "info", `icon.stamp` 14 / 2.4, gap 6, left padding −2; a 44 transparent hit wrapper, −6 on top / right / bottom; upright, no `rotation.sticker`; pressed = scale, its visible box is under 44). The sub-line under "My taste DNA" is gone (5c keeps its summary). It opens the info sheet (`DnaInfoSheet`): §9 Bottom sheet with `maxHeight` (`size.sheet.info.maxHeight` 0.78) and `swipeToClose` (the edge swipe's 25% / 300pt/s on the other axis). The progress box has no frame (on device: the mock's 2px ink frame read as a second button over "Got it"); `surface.ground` alone. Not built: the progress box's "N of 5 cups" row (Try next, V2), the DNA page and Profile chip (no such screens yet). Title in `display.sm` (sheet titles), not the mock's 34; "Got it" renders 56 (D-32).
- 2026-10-17 — `ClearButton` (ours, not synced with Design): a one-line text field with text shows a × at its right end that empties it — BagForm's typed fields and `SearchField` (iOS's own clear button stays off). `close` glyph, `icon.sm`, `icon.muted`; a 44 square pulled back by the glyph's inset so the glyph ends on the field's edge; pressed = scale. Not on My words (multi-line).
- 2026-10-18 — Unused tokens removed from tokens.ts: `state.fade` and `layout.fade.top` (the bar's fade band, gone since 2026-10-05), `color.text.onAction` (the primary label uses `color.action.fg`), `color.surface.mutedDark` and `opticalMargin.reset`. Tokens for screens not built yet (`size.switch`, `size.avatar`, `state.archived`, `shadow.floating` …) stay.
- 2026-10-18 — The search sheet (Packaged's product, 5b's flavours) closes on a swipe down too (§9 Bottom sheet `swipeToClose`, as 15b), not only on Done or the dimmed page. Ours, not synced with Design.
- 2026-10-18 — §9 Bottom sheet `full`: the sheet runs on behind the keyboard (its height added to the bottom padding), so the translucent keyboard shows `surface.raised`, not the dimmed page. On device.
- 2026-10-18 — §9 Bottom bar: tab names under the glyphs (`textStyle.tabLabel`, 10 / 600, the glyph's colour); `size.tabBar.height` 48 → 56 to carry them, the inset under the row unchanged. The + stays unnamed. Ours, not synced with Design.
- 2026-10-18 — §1 Pressed / §9 Bottom bar: the + scales when pressed, like the tab icons. It is ink, so §1's "no darker tier left" already called for scale; the old "no visual change" line predated that rule. It sits 4 higher than the block's centre (`component.tabBar.addLift`), on device.
- 2026-10-18 — Design Round 9: app lists drop their item dividers (§9 List row): `spacing.inset.listRow` (12) on RecordRow, ShelfBlock, RadioList and CheckboxList; only a list's first row keeps the line under its header (RecordRow `first`). Home's "Manage my beans" loses its rule.
- 2026-10-18 — Design Round 9: 5e's Required bar replaces the intro line in all three modes (§9, base `RequiredBar`, `component.requiredBar`, `dashed.requiredSlot`). Packaged's product is required (§1 Required marks): it gates Save with 5d's state, which now names what is missing ("Still needs a product", count and footer per field; ours, for Design).
- 2026-10-18 — §9 Buttons: Home's See all is a text lead, as Design redrew 1b / 4a / 4b: `label.caps` + arrow in `text.secondary`, no fill, no frame, no underline (was a 44 `row` primary). `Button` `variant="text"` with `trailingIcon`.
- 2026-10-18 — Design's Round 9 copy check applied: Required bar sub-lines (I made it with an empty shelf "Add a bag & gear once to pre-fill"; Design's Barista "Café cups…" not taken, see below), 5d's star hint "Tap a star — only you know how it tasted.", the product / two-field 5d copy kept. `dashed.requiredSlot` is `text.muted`; the bar ground (`surface.muted`), the muted count and See all's `text.secondary` are confirmed.
- 2026-10-18 — Barista's sub-line stays "Cups made for you skip beans & brewing" (Uryu): every line names the cup by who made it (2026-10-05). Design's "Café cups…" not taken; to tell Design.
- 2026-10-18 — §8: **dashed means only an empty or not-started state** (Uryu). Pressable add entries are buttons: §9 Empty slot becomes **Add button** (`AddButton`, a 2px solid ink frame on ground), the lists' add rows show a plain ink plus, 5b's Search opener a 2px solid ink frame. `dashed.addSlot` removed; `addSlotInert` → `dashed.emptyFrame`.
- 2026-10-18 — §8: `divider.soft` stays dashed (Uryu): dashed's second use is the line that splits two parts of one block. The two uses: a frame = empty / not started, a line = two parts of one block.
- 2026-10-18 — §1 Pressed: frameless whole rows take **`state.pressed.row`** (ink 6%, an overlay), full bleed to their container's edges (the screen, or the card's frame). RecordRow, ShelfBlock's Manage, My beans' card info and Finished bags, RadioList / CheckboxList / FieldRow rows. Framed controls keep `state.pressed.surface`.
- 2026-10-20 — `tabBar.icon.accentInactive` / `accentActive` removed (D-45; the review trigger under §2 Component-specific anatomies, C. `tabBar`, fired).
- 2026-10-20 — T-6 pass 1 (§1 against the code, `todo.md`): base `InlineAction` for the bare text actions (5d's Go to first, 3f's Reopen bag), which now scale when pressed (§1 Pressed: surface-less); 3a's gear limit gives the light impact at the cap and its locked rows the screen-reader hint (§1 Selection limit), through CheckboxList's `lockedHint`, which 5b's search sheet now carries too.
- 2026-10-20 — Design's T-6 reply: text actions are ink, so §3 pairs `text.inlineAction` with `color.text.primary` and `color.text.link` is removed (no other use; blue stays as the in-force fill). §1 Selection limit: the accent count is for inline counts, not header stats (3a); the screen-reader hint's line sets the meaning, not the copy. `InlineAction` added to `components.md` (Design).
- 2026-10-21 — Design's Round 10 reply (E, 2b / 8l): §3 `text.bodySmTabular` (`body.sm` + tabular numerals) for 8l's result heading; drift D-57 (2b's check mark → square radio), D-58 ("Show 3 cups" → "Done"), D-59 (8l's "4.5" → whole stars); `gaps.md` 16 dropped until a real filter exists.
- 2026-10-21 — 8f built (minimal): the Taste DNA card's axes are shared as `DnaAxes`, with each axis's band name under its readout on 8f (`meta`, `text.muted`). 2c's "Feeds my taste DNA" links to 8f again (D-48): chevron by the heading, full-bleed `state.pressed.row`, no dashed frame (§8).
- 2026-10-21 — 6a's upper part built: base `MenuRow` (glyph, label over an optional sub line, accent value, chevron when pressable; no item dividers), for 6a's My shelf and 6b's My data. Glyphs `dripper`, `beanBag` (6a) and `download` (6b), verbatim. Week streak's rule is ours: Monday-first weeks with a cup, counted back from this week, or from last week while this one has none (`weekStreak`).
- 2026-10-22 — 3b / 3e (minimal) built. New base `Switch` (`size.switch`; on: `color.action.bg` track, ink frames; off: `surface.sunken`, `border.muted` frames; knob fills `state.pressed.surface` when pressed; 44pt touch through hitSlop). `GEAR_CATEGORY` / `onCups` shared in `constants/gear.js`; BagForm's `Field` exported for 3e. Home's "Manage my gear" (4a) shown; 8l's Gear scope back.
- 2026-10-22 — Every bottom sheet now closes on a swipe down (§9 Bottom sheet `swipeToClose`): each draws the handle, so each should move. Added to the picker sheet (5a / 11a's Bag and Method; its list is now gesture handler's ScrollView), the date sheet, and the confirmation sheets (3g delete, 3e remove, 11a delete, Discard), where a swipe is Cancel, as the dimmed page is. Ours, not synced with Design.
- 2026-10-23 — §1 Tap affordance: pressable blocks get one treatment (Design Round 11, C; `todo.md` T-10). New `component.chevron` (16, `text.secondary`) and base `Chevron`, used by every pressable row and block; 8l's results drop their frame and use `RecordRow` (with a new `match`: the matched text on a Badge's fill, in its own case); 6a's Taste DNA card keeps its pressed fill (`state.pressed.row`) inside its frame. §1's attribute-tag note follows 6a's Badges (Round 11, D6).
- 2026-10-23 — Taste DNA, per Design's Round 10 (D11–13) and Round 11 (B, D6): the summary line (`dnaSummary`: band names only, middle bands dropped, the two farthest from 50) on 8f (`display.lg`) and 6a's card (`display.xs`; 6a draws 27, which has no style); 8f's "Flavours I pick most" (top 4 tags with counts, 8f's word-tag look, not pressable) and its empty line; Home's card gets a foot row "Open my taste DNA ›" (the card itself stays not pressable).
- 2026-10-23 — After a device check (Uryu): `RecordRow`'s `match` removed, so 8l's results show no matched text (beside the mode badge it read as a second badge); 6a's summary line `display.xs` → `display.sm`; Home's foot row has no bottom padding of its own, so its label sits in the middle of the pressed fill.
- 2026-10-23 — Design Round 12: §1 gets "A sheet with a handle closes on a swipe down" (13). 3e shows its category as a plain line (7) and the default's remove line in Design's words (9); 3e / 3g group cup counts from 1,000, tabular (10). Home's Taste DNA card shows "Rate a cup and note one taste to start." with nothing noted. 5c's summary names the two largest moves only. Kept, against Round 12's re-answers (`design-brief-round-13.md`): the empty axis's "Not noted yet", 5c's other copy, lock-in in notes, the placeholder colour (`gaps.md` 36).
- 2026-10-23 — 2a's category chips: All / I made it / Barista / Packaged under the search row, `SegmentedControl` as 8l's scopes (44 tall, not the board's 25-tall outline chips), one at a time, All by default, not stored. The chip picks the cups, 2b arranges them; 8l ignores it. Waiting for Design (Round 13, E3 / E4): the header count (the total for now) and a chip's empty line (ours, provisional).
- 2026-10-23 — Design Round 13 (E): 2a's "N Cups" counts the cups shown under the chip; switching chips starts the list from the top; a chip with no cups shows one line for its type ("No home brews yet." / "No café cups yet." / "No cans or bottles yet."; body, `text.secondary`, the fact only). A1: 3e's category stays over the card; B / C: Design agreed to keep what was built.
- 2026-10-24 — 2a pins its chips and group headings (Uryu): once scrolled past, the chips stay under the rule; each group heading stays under the chips until the next heading pushes it up; scrolling back, both return with the content. ScreenFrame's new `ContentScrollContext` gives the content's movement under the rule. A pinned block hides the rows passing under it: `surface.ground` edge to edge, with the page's dots drawn in it and lined up with the page's (new `AlignedDotTexture`; ScreenFrame's context also gives the page's top on screen), so it reads as the page. With no fill, rows' text overlapped (Uryu, on device). The hairline under a heading is now the heading's, so it stays while pinned (2a's rows no longer draw `first`'s line). Ours, not in the board (queued for Design).
- 2026-10-26 — §9 Screen shell: the header's 2px ink rule is gone (Uryu, tried on device): every `ScreenFrame` header and 8l's search header end open on their padding. Its 2pt goes too, so everything below the header sits 2 higher (Records 133 → 131, the Record sheet 122 → 120 to the foot); the collapse is unchanged (the ScrollView alone moves up). The footer panel's top rule stays. Ours, not in the board (queued for Design).
- 2026-10-26 — `SegmentedControl` `compact` (Uryu): new `inset.controlCompact` (`{ v: space.14, h: space.6 }`), `gap.tight` between chips, each chip at least 44 wide (`size.tapTarget`); still 44 tall. Used by 2a's category chips (row 304 wide: one line from 375pt; was 393, two lines even at 430pt) and 2b's Group by (333: one line from 390pt; was 425). Widths from Archivo Bold's advances at `label.caps`, not yet measured on device. 5a's maker chips and 8l's scopes keep `inset.control`.
- 2026-10-26 — `inset.controlCompact` → `{ v: space.8, h: space.8 }` (Uryu, on device: h 6 too tight, v 14 too tall). The compact chip is 32 tall with a 6 hit-slop above and below (44 target). 2a's chips: row 317, one line from 375pt. 2b's Group by: 349, one line from 402pt (390 / 393 wrap one chip).
- 2026-10-26 — Compact chips: new `gap.controlCompact` (`space.6`) between them, was `gap.tight` (Uryu: a little more room). 2a's row 323 (one line from 375pt), 2b's Group by 355 (from 402pt).
- 2026-10-27 — Design Round 14 built: Home's shelf (17a / 17b) and Gear & beans (17c / 17d, 3b and 3d merged). New tokens `size.thumbnail.compact` (44; D-51 settled for Home), `size.statusColumn` (84: the mini bar, and the status column's least width; it grows with "Last · …"), `component.pageIndicator` (24 / 10, ink / `border.muted`, `size.meter.track`, gap `space.4`). Tab label and count `labelCaps`, status word and slot label `meterLabel`, gear line 2 `bodySm`; tab gap `space.20`. Bean status uses `component.beanFreshness` (Round 7). On device (Uryu): Gear & beans' two sides start under the tab's underline, gear with no first-row rule, beans' first card `gap.section` under it; the underlines fade with the scroll, and the slot count crossfades over `motion.expand`.
- 2026-10-27 — Design Round 15: Round 14's bean colour table withdrawn (Round 7 stands); Home's shelf: "Sealed" alone for a sealed bag, an empty column without a roast date, both after Resting; kettle and scale empty; §3.1 adds `shelf` (1 line, Home's shelf rows only); 1b's "See all" takes the › (was →); `inset.controlCompact` / `gap.controlCompact` carry a "use for" note. Addendum: C8 as built accepted (17c / 17d follow: no gear first-row rule, 46 thumbnails, beans 12 under the underline); Home's shelf rows stay unpressable; › goes to another place, → is the next step in the same sheet (5a keeps it).
- 2026-10-31 — Design Round 17 built (8g, 21a–21e): §3 `text.countTabular` (14 / 600, tabular) for My numbers' counts. 21a's "7 more to lock in" (12 / 700) takes `meta` (12 / 600), and its 9pt rule bullet keeps `size.dot.bullet` (6): neither has a style or a size of its own.
- 2026-11-06 — Design Round 21 built (23a–23h). New tokens: `color.axis.{acidity,body,roast,sweetness}` (identity, the four axes only, never text; §1, §2), `size.axis.key` (12 × 4), `size.statColumn` (150, Home's stat column; not the shelf's `statusColumn`). AxisReadout: fill in the axis colour, marker by role, the key on every readout (`AxisPoles`); AxisSlider: the key only, hung outside the 260 track. 5c / 2c: change tags replace the per-axis lines. Home: the This week panel goes; total, three stats (glyphs `calendar`, `store` new, Bags takes 6a's `beanBag`; `icon.sm`) and a month strip (`size.dot.bullet`, today's underline square + 2 × `borderWidth.box`, derived). Build questions (same day): the stat column hugs its content from a four-digit total; 6a's Week streak becomes Cafés (ink). Bags (Home and 6a, `countBags`): every bag added plus deleted bags my cups still name (by name + roaster + roast date); Uryu, overturning 23c's "bags across my cups", sent back to Design.
- 2026-11-07 — Design Round 22 built (24b; 24d not applied): §1 Border colour — controls keep `border.strong`, containers and chrome edges go to `border.container` (new alias of `border.muted`, same hex; `border.control` proposed too, not added: controls already say `border.strong`). 22 frames moved; widths unchanged. 8d's shadow: 8d isn't built.
- 2026-11-08 — §9 Bottom bar: four slots (Home · Records · + · Profile), layout A (planner). Try next is no tab in V1 (a card on Home instead), and its placeholder would fail App Review. The + moves right of centre (about 5/8). Reach is to be checked on device. §1's clearable chip is built for the first time (SegmentedControl `clearable`, 3c / 3g's Process): the selected chip presses by scale.
- 2026-11-08 — Design Round 23 built (E, 25a / 25b): §9 Bottom bar is two floating pieces, the three-tab body (quiet frame, no shadow) and a blue + (`border.strong`, `shadow.floating`). A band of ground hides the content behind it. §1: the + moves from scale to darken (`state.pressed.action`). Tokens: `tabBar.addSlot`, `addLift` and the ink `add` removed; `tabBar.add` is now the plus glyph's size and stroke (icon.lg's 22 at icon.sm's 2.6).
- 2026-11-08 — Design Round 23 built (B, C): Try next's card on Home (`TryNextCard`, 25c / 25d) and Restore's row and sheets (`RestoreSheet`, 25e–25g). New glyphs `restore` and `spark`. **Token gap, reported to Design**: 25c / 25d set the card's reason, the hidden line and 8n's "New phone?" at 13 / 1.45, and no text style has 13. They take `body` (14 / 21) until Design picks a token.
- 2026-11-09 — Design's handoff index (`handoff-README.md`) checked against the build. Two parts had been built from stale copies. §9 Bottom bar: the tab body takes the +'s `border.strong` frame and `shadow.floating` (handoff-round23 v2; v1's quiet frame was built on 2026-11-08). `tabBar.add` removed as handoff-round23 §0 says: the plus reads `icon.lg.size` / `icon.sm.strokeWidth` directly. Home's top block (Round 22 §5, which the copy built from on 2026-11-06 didn't have): one panel (`surface.raised`, 2px `border.muted`, `inset.container`, `space[4]` under the header), the total in the new `numeral.lg` (64 / 52), the row centre-aligned, no hairline under the stats, rows `space[6]` apart. Measured on 402 × 874: bar body x 22–312, + x 324–380, both y 792–848; Taste DNA card top 369.7.
- 2026-11-09 — (Superseded the same day by Round 24, below.) Destructive actions take the warning colour (Uryu): `Button` `destructive` (primary: `state.error.action` fill; secondary / text: `state.error.text` label), new `state.error.action` (`bg` / `pressed` / `fg`, the error set's own hexes). Applied to every delete command (§1 Tap affordance lists them). Conflicts with §1's "never brown on an action"; flagged to Design.
- 2026-11-09 — §1 Tap affordance: destructive actions are red (`color.text.destructive`), label and glyph only; delete confirm sheets lose their primary. `state.error.action.*` removed (Round 24). Built: `color.text.destructive` / `color.icon.destructive` (`#B4153F`); `Button` `destructive` on secondary and text only; the three delete sheets' delete is secondary on top; 3g / 3e's rows red label and bin, hint muted; 18a's Clear back to ink.
- 2026-11-09 — §3 `label.eyebrow` letter spacing 1.60 → 1.20 (.16em → .12em), on Uryu's ask: every eyebrow and section label (the tabs' eyebrows, Profile's MY SHELF / MY DATA, …) reads tighter. Still inside the mocks' range (10/.08–.16em). Not yet told to Design.
- 2026-11-10 — §3 `title.caps` (13 / 700, .12em, uppercase; code `titleCaps`): the title beside Back on 8f and 8g, as 21a / 21d draw it, and on Licences (no board; the 8-series settings pages all draw it so). It never scales on collapse, the row only rises. Then, the same day, Uryu: **every page that isn't a tab** (every `ScreenFrame` `compact`: 2c, 3a, 3c, 3e / 3g, 3f, 5a Log a cup, 5b, 11a, 17c, 8f, 8g, Licences) takes it, though those boards draw `display.lg` (drift D-71). The tabs (Home, Records, Profile) and 5c's "Noted." keep `display.lg`.
- 2026-11-09 — §9 AxisReadout: an empty axis's "Not noted yet" / "Not noted" in `text.placeholder` (was `text.muted`; Uryu on device: too dark beside the track, read as noise). 3.08:1 on raised, the 3:1 floor `border.medium` failed on 2026-10-09.
- 2026-11-13 — **Token renamed: `color.axis.roast` → `color.axis.bitterness`, same hex `#9D3D36` (Turn 30, 31a).** Ember was picked as heat rather than bean, and char is what bitterness tastes of; it stays clear of brown ("a value I entered") and of `text.destructive` (ΔE00 9.2) as before. **Bitterness is a new dimension that merely inherits the hue — it is not roast renamed.** Bitterness comes from over-extraction as much as from roast level, which is why the two had to separate: roast level is now a fact of the bag (`bags.roast_level`), with no axis, no colour and no place in Taste DNA (`data-model.md` "Roast is not a taste axis"). **Token added: `color.axis.aftertaste`, Tide `#03665F`** (OKLCH L 0.46 · C 0.08 · h 187; 4.82:1 on the track; ΔE00 31.3–47.7 to the set, inside its 20.1–57.7 band; deuteranopia's nearest is Sweetness at 13.3, above the set's weakest pair, Acidity–Bitterness 11.7). The axes are now a registry (`src/constants/tasteAxes.js`): a new axis is one entry there plus one `color.axis.*` token. AxisReadout / AxisSlider run on the 1–5 scale as an interim until Turn 29 / 30's commits 2–3 rebuild them.
- 2026-11-14 — §9 Taste axis readout rebuilt to 31b / 31d on Uryu's ask ("strictly as the design: title left, axis right, no colour key"): one line per axis, title column 88, track on `border.subtle` filling the line, fill from the left edge, marker kept inside the track, rows 12 apart, 8f's 56 step-word column as an option on the same component (`step`). `AxisPoles` is gone; the 12 × 4 key stays on the change tags (31e) only, and is gone from the 5b slider too (30a draws none). **Tokens added** (the board's measures had none): `textStyle.axisLabel` (10 / 700 caps .06em, lh 17), `textStyle.axisEmpty` (11 / 500, lh 17), `size.axisReadout` (title 88, step 56). Rows are `spacing.gap.section` (12) apart: a `gap.readout` was added and taken out the same day, since `gap.section` already means 12 inside an enclosed surface and every readout list sits in a framed card (no third name for one value).
- 2026-11-14 — §9 Taste axis slider rebuilt to 30a–30d (Turn 29): one 44 row per axis, title 88 · track (fills) · reading 56; nine stops in halves; the not-assessed handle waits at 1 in grey (`border.subtle` / `border.muted`), assessed is `text.accent` / `border.strong`; the reading column holds the number and a 24 ✕ on `surface.sunken`, or "Not noted"; a tap on the track sets the nearest stop, so a tap on the waiting handle confirms 1; the scale key once under the last track. The board's 88 / 56 / 17.25 win over the round's brief (96, 16.25: the brief's 96 is the title column plus its 8 gap). Tokens: `size.axis` rail 34 → 28, handle 26 → 20, `railWidth` removed, `clear` 24 added; grip 8 → 6 tall; the empty handle's fill `surface.muted` → `border.subtle` (same hex, the board's name); `size.axisReadout` renamed **`size.axisColumn`** (title 88, reading 56, step 56), since the input and the readout share the grid; `textStyle.axisReading` (15 / 700 tabular), `textStyle.axisUnset` (11 / 600), `icon.clear` (12 at 3). `ClearButton` gains a `square` variant rather than a new component.
- 2026-11-14 — 5b's reading shows one decimal always ("1.0", "3.5", "5.0"; Uryu on device). 30b draws "1" and "3.5": with tabular figures a fixed "N.N" keeps the number one width, so it and the ✕ don't jump as a drag moves between whole and half stops. Drift entry D-72.
- 2026-11-14 — §9 Option slider and "About the coffee" (Turn 31, 32a–32d, Design's answer to Round 29): roast level set in place on 19a (the block's first row) and 3c (under Roaster), replacing 31g's list row and sheet before they shipped. New: `OptionSlider` (base), `RoastLevel`, `AboutCoffee`; `useStopSlider`, the stop-slider gesture extracted from `AxisSlider` so both share one feel; `Glyph` `flameLight` / `flameDark` (the repo's pair). Tokens: `component.option` (border.muted frame, divider.hairlineStrong ticks, ink handle), `size.option.word` (84), `icon.legend` (14 at 2).
- 2026-11-14 — §9 Save bar redrawn to 32a and applied to every Save bar (19a, 3e, 11a; Uryu): one row, the count of changes left ("1 change"), "Save changes" right as a button sized to its label; was 19b's full-width Save with a centred line under it. `SaveBar` now draws its own row (props `changes`, `onSave`, `note`); each page counts the fields that differ. Tokens: `textStyle.saveCount` (13 / 600 tabular), `textStyle.buttonCapsBar` (14 / 700 caps .06em), `Button` size `bar` (44, `shadow.floating`); the panel's top padding 20 → 14. D-76.
- 2026-11-14 — The roast level row on Uryu's device check: the word column left-aligned (the gap to the track is the same for every word; the ✕ keeps its place), and the title in `label.eyebrow` muted, as the bag form's Bean name / Roaster. `textStyle.detailLabel` removed (no other use). D-77.
- 2026-11-14 — The roast level row's foot: the legend line's spacers kept the ✕'s 24 height (the line was 10 taller than its flames) and the row now pads 12 under the legend as over the title (32a: 8). Measured at 390: 14.4 over the title's capitals, 13 under the flames (was about 14 / 18).
- 2026-11-14 — §9 Choice sheet (4b, 32e / 32f): one data-driven sheet for Origin, Region and Process (title + Clear, optional scope, optional search with word-start matching, one or two lists with an ink check on the current value, free text when no match or always). New `TextLink` (base). Tokens: `textStyle.sheetNote` (13 / 500), `textStyle.textLink` (13 / 600), `size.choiceRow` (48; 32e's 10 padding folds to the list rows' 12).
- 2026-11-14 — 4c: Origin, Region and Process in "About the coffee" (19a under Roast level; 3c as a block under the form) with their choice sheets; Process leaves 3c / 3g's form (its chips, 2026-11-08). `DetailRow` (base) back, with `textStyle.detailLabel` / `detailEmpty`. ChoiceSheet: the search field gets a row of its own (SearchField grows to fill its row; in a column it stretched or collapsed with the list). Measured: the roast track is 173 at 375 (stops 48.3), 187 at 390 (53), 227 at 430 (66.3).
- 2026-11-15 — Roast level is a row and 31g's sheet again, not 32a's slider, and "About the coffee" is folded into Details: Roast level, Origin, Region and Process are rows under Roaster on 19a and 3c (Uryu). `ChoiceSheet` gains a `legend` slot (the flame pair); `DetailRow` gains `flush`; `useAboutCoffee` becomes `useBagFacts` (rows + sheets). Removed with the slider: `OptionSlider`, `RoastLevel`, `component.option`, `size.option`, `icon.legend` (`useStopSlider` stays, the tasting slider's). D-73, D-74, D-77, D-78.
- 2026-11-15 — Roast level's sheet loses 31g's "Lighter … Darker" row and its flames (Uryu): the four levels in order say it. With it go `ChoiceSheet`'s `legend` slot and `Glyph`'s `flameLight` / `flameDark` (no other use). D-74.
- 2026-11-15 — **One divider** (Uryu): every line that divides — list and sheet rows' hairlines, the bag / gear form fields' underlines, Profile's stat rules, Search's rule and tab line, the shelf's first-row rule, 3f's rule, 8g's and 21a's rules (were 2px `border.container`), and the dashed card split (`dashed.dividerSoft`, was `border.soft`) — is `color.divider.hairline` (#E4D6CC) at `shape.borderWidth.divider` (1.5): two tiers lighter than the frames' `border.container` (#C8BCB4 → #D8C9BF → #E4D6CC) and thinner (1.5 < 2), so a divider never reads as a frame. Not dividers, unchanged: panel edges (sheet, Save bar, footer: `border.container`, 2), the open tab's and Home's today underline (ink indicators), a focused field's underline (ink: focus). Underlined fields' line box 46 → 36 (`size.underlineField`): the underline about 8 under the text (was about 13).
- 2026-11-15 — **Dividers 1.5 → 1** (Uryu: 1.5 read too close to the frames' 2). `shape.borderWidth.divider` is now 1 and dividers only; the weak frames that shared it (chips, the delete row, a swatch, the Required bar, Search's chips) take a new `shape.borderWidth.weak` (1.5), unchanged. `dashed.dividerSoft` 1.5 → 1. §Dividers rewritten as the one rule.
- 2026-11-15 — Flags in the Origin sheet's lists: a Unicode flag emoji from the ISO code (`flags.js`; no CDN, no image request, drawn offline), in a `size.flagSlot` (24) column kept on every row (empty for a written origin). Sheet only: the 19a row stays a name. Tokens: `textStyle.flag`, `size.flagSlot`. i18n-notes: Android's flag emoji vary.
- 2026-11-15 — Selection rows lose their dividers (Uryu): 5a / 11a's pressable FieldRows and the bag's facts rows sit apart by padding alone, as Profile's rows; typed fields keep their underline, 2c's read-only rows their divider. The Origin row in Details shows the country's flag before the name (`DetailRow` `flag`).
- 2026-11-15 — Home's Taste DNA card: "Open my taste DNA" no longer pads the card's foot (its `gap.section` margin dropped, the row 44 instead of 58, still to the frame). About 22 under the last axis, 14 over the frame.
- 2026-11-15 — Home's "Recently sipped" in `label.caps` ink, the shelf's open tab's style (MY GEAR), not `display.sm` (Uryu, a trial): Home's two list blocks now head alike. "See all ›" loses its 2pt optical drop (it balanced caps against a serif). D-79.
- 2026-11-15 — Home's "Recently sipped" sits as far over its first row's divider as the shelf tabs' labels over their line (Uryu): the heading row pads `space[12]` under (was 2), centred so "See all ›" shares its line. Measured at 430: about 15 and 14.4 from the caps' foot to the line (was about 6 and 14.4).
- 2026-11-15 — Home's titled blocks set apart by room alone (Uryu): no divider under "Recently sipped" (its first RecordRow no longer draws one) or under the shelf's tabs (ShelfBlock's first row loses its rule; the open tab's ink underline stays). More room above a heading than under it: measured at 430, 32 from the DNA card to "Recently sipped" and about 39 from the last cup to "My gear", against about 20 from each heading to its first row. Recently sipped pads space.4 under its heading (was 12) and hands back its last row's 12 (the tabs' 44 touch band brings its own room); the shelf's first row pads 6 on top. D-80.
- 2026-11-17 — ground: `texture.dot` retired, `texture.grain` (paper grain PNG, 0–9%) replaces it (Uryu, Turn 34 / 35b). `GrainTexture` / `AlignedGrainTexture` replace `DotTexture` / `AlignedDotTexture`.
- 2026-11-27 — §9 tabs: one underline per tab row slides and stretches to the open tab (`TabIndicator`), instead of one underline fading into the next (Uryu). The shelf's follows the pages' scroll; search's moves over `motion.expand`.
- 2026-11-28 — §1 Motion: `motion.tabSwitch` (170ms, expand's curve), a footer tab's cross-dissolve (Planner). A double tap on a footer icon within 300ms scrolls its page to the top (Uryu, 2026-11-29).
- 2026-11-29 — §1 Pressed: a shelf tile (bag or gear) scales its object on a press, not its caption (Uryu).
- 2026-11-29 — §1 Haptics: the star rating's graded case (selection per star; light / medium / heavy at 3 / 4 / 5, with `StarBurst`), and slide to pick on 5a's stars (Uryu).
- 2026-12-02 — §1 Animation systems revised: timed animations on Reanimated (120Hz on ProMotion, where RN Animated ran at 60; heights off the JS thread); a sheet starts its slide on its first layout and slides by its own height; the sheet's dim is one composited colour, not two layers under a group opacity. Scroll-linked values stay on Animated. OQ-7 resolved. Checked on device by Uryu: much smoother.
- 2026-12-08 — §9 Taste axis readout redrawn to 41b (Turn 40, decided by Uryu): a ruler (1.5 rule, ticks at 1–5) and a 4 × 20 pin in the axis colour, no fill; the scale named once per card (`AxisScale` / `AxisReadouts`); rows 14 apart (`spacing.gap.readout`); 8f's step word in Instrument Serif italic in a 48 column. §1 Type gains its one italic (`textStyle.axisStep`). **Tokens added**: `size.axisRuler` (line 1.5, tick 1.5 × 7, pin 4 × 20), `spacing.gap.readout` (14), `textStyle.axisScale`, `textStyle.axisStep`; `size.axisColumn.step` 56 → 48. Open: entered and computed no longer differ in the readout. Same day, on device (Uryu): the pin lowered 20 → 16, the row stays 20 (`size.axisRuler.row`); a 1 ring in the card's colour round the pin (`size.axisRuler.outline`).
- 2026-12-08 — §1 Type: `text.note` is italic again (Uryu, on device): My words and My settings note. Records' one-line My words (`noteRow`) with it. With `axisStep`, the app's only italics.
- 2026-12-13 — Home's shelf (37a): tiles 144 × 160 (were 192), `space[8]` under the tabs' divider (was 16), so the pictures are smaller and sit closer under it; `tileStatus` tracking 0.16em → 0.06em (the shelf's, the Beans and My gear grids' status line), nearer the name above it (Uryu, on device).
- 2026-12-15 — Home's stats panel, plan A (phase-2 home-stats-abc; Uryu): text styles `numeralStat` (serif 50 / 49), `numeralCount` (24 / 24) and `numeralCountCompact` (20 / 20), `categoryLabel` (Archivo 12 / 600) and `categoryLabelCompact` (11 / 600), `labelEyebrowStacked` (labelEyebrow on 15); `component.homeStats` (136 tall, the board's insets, the 13 bar with 3 gaps and a 3 minimum piece, `#EDE4DF` empty track, 17 / 15 icons; narrow under 394). The mix uses Records' tints (`component.archive.mode`).
- 2026-12-16 — Coffee stats (phase-2 coffee-stats-periods; brief of 2026-12-16): text styles `periodTitle` (serif 36 / 40), `panelTitle` (26 / 29) and `panelTitleCompact` (23 / 26), `numeralRow` (27 / 30), `labelEyebrowCompact` (9 / 700 caps · 0.8), `calendarDay` / `calendarDayOn` (Archivo 16 / 600 · 700), `calendarMonth` (11 / 700 caps · 1) and `calendarMonthCompact` (10 / 0.7), `periodLabel` (14 / 700 · 0.45), `listName` (14 / 700), `yearNote` (9 / 700 caps · 1); `component.coffeeStats` (the prototype's `.b` values: the panel, the metrics' rules, the calendar's 49 days and three heat steps `#ECD4B7` / `#A85E16` / `#693008` with their numbers' colours, the Year view's lighter first step `#E6BF91`, empty `#EFE8E2` and days-to-come `#ECE3DD` cells, the future day `#C6B9B0`, the ratings track `#F0E9E4`; narrow under 398). `SegmentedControl` gains `fill` (equal chips, 6 apart). The mix and By year use Records' tints (`component.archive.mode`).
- 2026-12-17 — Buy me a coffee (phase-2 coffee-tips-classic; brief of 2026-12-17): `lead` is now 15 / 500 on 21 in text.secondary (was 15 / 600 on 22, ink), with `leadCompact` (14 / 20); new `tipTitle` (serif 44 / 48, -0.55) and `tipTitleCompact` (39), `thanksTitle` (serif 64 / 64, -1.2) and `thanksTitleCompact` (56), `tipName` (16 / 700 / 20) and `tipNameCompact` (15 / 19), `tipPrice` (serif 28 / 31, -0.35) and `tipPriceCompact` (25), `receiptPrice` (serif 26 / 29), `tipCaps` (10 / 700 caps · 1.15 on 13), `tipStatus` (14 / 500 / 19), `finePrint` (12 / 500 / 17); `priceTag` removed. `component.tip` rewritten (the 76 row with its 1.5 ink frame and 2 / 2 hard shadow, the 48 drawings, the gold price rule `#D3BB92`, the third tip's 200 fade from 0.48; narrow under 396 wide, compact under 851 tall), `component.tipThanks` (the card's gold rules `#A27F48` / `#DFC79E` 6 apart, the receipt's rule `#D0B58A`) and `component.tipToast` (the toast's one play: 620 on (.32, 0, .19, 1), rays 270–690 ease-in-out). The toast's curves are a deliberate exception to §1's one easing: Design drew that motion on its own. The drawings are `assets/tips/` (TIP_ART, TOAST_ART).
- 2026-12-17 — §9 Taste axis readout, 5c's change played (Uryu; not drawn): after 5c's fade-in, a moved axis's pin slides from the ghost to its new place, and a first reading's pin turns from `border.muted` to the axis's colour, all at once over `motion.expand` on its easing (AxisReadout `animate` / `animateDelay`). Reduce Motion drops the slide, keeps the colour. No new token.
- 2026-12-18 — First run (phase-2 first-run-shelf; brief of 2026-12-18; replaces 36a–36e, 40a–40c): Welcome A (b1-welcome-a art, "first cup first") and the two setup steps on their own frame (`SetupFrame`). New: `component.welcome`, `setupFrame`, `setupGear`, `setupBag` (retired `component.welcomePlate`, `addBag.setup`, `bagLift.ghost.equal`); `color.picked` (a picked row's fill, frame and DEFAULT tag); text styles `welcomeTitle(+Compact)`, `welcomeLead`, `setupTitle(+Compact)`, `setupName(+Compact)`, `setupField(+Compact)`, `smallLine`, `smallLineStrong`, `finePrintStrong`, `entryTitle(+Narrow)`, `boxTitle`, `addEntry`, `buttonWay`, `labelChip`, `stepCaps`, `brandCaps`; glyphs `lock`, `shelf` (`phone` retired); `Button` size `way` and `leadingIcon`; `Badge` tone `picked`; `SegmentedControl` `marks`; `DotGround` `bare`. Deviations D-105–D-110.
- 2026-12-18 — The first cup's Saved (phase-2 saved-ab, "A + B"): `FirstCupSaved` (5c for the first cup ever logged, decided by the save's own count), `SavedCupArt` (the picture as SVG layers, played once), `FirstReading` (Taste DNA's first reading, also on the everyday 5c of a later cup that gives the profile its first reading). New: `component.savedFirst` (sizes and the play's timings), `component.savedCupArt` (the drawing's inks); text styles `savedTitle(+Compact)`, `savedHeadline(+Compact)`, `savedName`; glyphs `sliders`, `penLine`, `growth`; `useReduceMotionKnown`. Deviations D-111–D-115.
- 2026-12-16 — Profile, plan A (phase-2 profile-overview; brief of 2026-12-16): text styles `tasteSummary` (serif 30 / 35) and `tasteSummaryCompact` (28 / 32), `displayXsCompact` (22 / 22, "Logging since"'s month narrow), `flavourWord` (13 / 600), `shelfCount` (13 / 600); `component.profile` (the card's 16 insets and its parts' gaps, the flavour word's 1.5 border.muted frame, the 49 Coffee stats row, My shelf's 56 rows with the 38 picture column, the bag at 38 × 40 and the V60 at 60 × 75; narrow under 396). `MenuRow` gains `leading`; `StaleSwitchRow` passes it on. Dividers stay divider.hairline (drift D-99).
- 2026-12-03 — Housekeeping with `design/INDEX.md`: §2 "the four axes" → five; §5 `size.tabBar.height` 60 → 56 (Round 23, as built); the header points to the index for decisions after 2026-11-17 not yet folded into §9.
- 2026-12-18 — Tokens: `component.savedDaily` and the text styles `savedNameCompact`, `savedDailyHeadline` (+Compact), `savedDelta`, `axisStepLarge` (+Compact), for the everyday Saved (phase-2 saved-daily). AxisReadout takes a wider end column (`column`, `stepVariant`, `end`) and AxisReadouts a row `gap`, because that page ends each row in a larger step word or the change.
