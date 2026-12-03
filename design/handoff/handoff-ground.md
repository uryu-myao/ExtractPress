# Handoff: the app's ground, paper grain (Option A)

**Version 1, 2026-11-17.** Decided by Uryu: **35b (A · paper grain)**.

Reference frames are in `ExtractPress-design.dc.html`, Turn 34. **35b** shows the decision; **35a** shows the dot grid it replaces. 35c–35e were not chosen. The reasoning is in `design-response-next.md`, "The app's ground".

The other boards in the file still draw the old dots. They aren't redrawn, so **35b is the reference** for the ground.

---

## 0. Token check

| Token | Change |
|---|---|
| `color.surface.ground` (#F4EDEA) | **unchanged**: still the paper colour under the grain |
| `texture.dot` | **retired** (the 7 × 7 tile, 1px #E3D4CA dot) |
| **`texture.grain`** (new) | a tiled PNG, `assets/textures/grain.png` / `@2x` / `@3x` |

**Grain, as delivered:**
- Each pixel is a warm brown, rgb(89, 64, 46), at an alpha of **0–9%** (mean about 4.5%).
- The noise is softly blurred and tiles **seamlessly**.
- The tiles are transparent, so the paper colour stays a token.

| File | Pixels | For |
|---|---|---|
| `grain.png` | 160 × 160 | @1x |
| `grain@2x.png` | 320 × 320 | @2x |
| `grain@3x.png` | 480 × 480 | @3x |

All three cover **160 × 160 pt**. The grain is drawn at each scale's own pixel density, so it stays fine on every phone, not enlarged.

---

## 1. Build

- **Replace `DotTexture` with `GrainTexture`** in `ScreenFrame`, in the same place: fixed behind everything, outside any ScrollView, memoised, no props. Every screen inherits it, it never scrolls and it never re-renders on scroll, as §3.2 says for the dots.
- **Implementation**: an `Image` (or `ImageBackground`) of `require('assets/textures/grain.png')` over a `surface.ground` view, with `resizeMode="repeat"`.
  - Let RN pick @2x / @3x.
  - Set its style to 160 × 160 per tile; with `repeat`, size it to the screen.
- **Don't** use an SVG `feTurbulence`. The mock draws it that way, but react-native-svg doesn't support it, so the PNG is the source.
- **What it covers**: only the page ground. Opaque surfaces still cover it: cards, chips, field groups, sheets, the bottom bar's pieces, thumbnails. Same as the dots.
- **Where the dots were drawn on purpose** (the bottom bar's band, 25a; 7a / 4a / 3d page grounds), they become the grain. Nothing else carries the texture.

## 2. Contrast (text on the ground)

| Text | Plain paper | Grain, mean | Grain, darkest pixel | Old dots, on a dot |
|---|---|---|---|---|
| `text.muted` | 5.46 | 5.09 | 4.73 | 4.45 |
| `text.secondary` | 6.72 | 6.26 | 5.82 | — |
| `text.accent` | 4.96 | 4.62 | 4.29 | 4.04 |

- The grain costs less contrast than the dots did.
- Only isolated darkest pixels dip under 4.5 for `text.accent`; the mean holds.
- The placeholder grey (#9B8F87) was already a deliberate exception (Not noted yet, Not recorded).

## 3. design-system.md

- **§3.2**: replace the `texture.dot` paragraph with `texture.grain`: the PNG tiles, 160pt, alpha 0–9%, and the contrast table above.
- **Changelog**: "2026-11-17 — ground: `texture.dot` retired, `texture.grain` (paper grain PNG, 0–9%) replaces it (Uryu, Turn 34 / 35b)."

## 4. Check on device
- **In daylight**, at normal distance, the grain should only just show. If it reads as dirt or a pattern, report it and don't raise the alpha locally.
- **Scrolling Records fast**: the ground mustn't move or flicker (it's fixed).
- **Seams**: none at the 160pt tile edges.
