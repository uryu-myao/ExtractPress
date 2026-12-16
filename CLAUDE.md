# CLAUDE.md

The entry for any agent working in this repository (Claude Code reads this file; `AGENTS.md` points here). Read it whole; open the other files when the task needs them.

## What this is

**Extract Press** (internal name **MoreCoffee**) is a local-first iOS app for logging the coffee you drink and learning your own taste from it: a cup's rating, five taste axes, flavours and words; your shelf of bags and gear; a Taste DNA computed from your cups. No account, no backend. React Native 0.88 + Expo SDK 58, SQLite on the phone. V1 goes to the App Store by the end of December 2026 (`design/v1-status.md`).

Users see Extract Press; `expo.slug`, `package.json` `name`, code identifiers and older docs say MoreCoffee (`design/rename-plan.md`). Repository `uryu-myao/ExtractPress`. Uryu owns the app. Two other parties appear in the docs: **Design**, who answers briefs (`design/design-response-next.md`), and the **planner**, whose dated decisions count like Uryu's.

## Map: where to look

| You need | Read |
|---|---|
| How the code is built: shell, navigation, screens, data layer, motion, checks, build | **`ARCHITECTURE.md`** |
| What the design says, which doc wins, every design / product doc | **`design/INDEX.md`** |
| A token, a hard rule, a component pattern | `design/design-system.md` (§ numbers as in the index) → values in `src/theme/tokens.ts` |
| A decision newer than 2026-11-17 | `design/design-response-next.md` ("For Code"), `design/handoff/handoff-README.md`, the component's header comment |
| The database | `design/data-model.md` (why) · `src/data/schema.ts` (shape) |
| Taste DNA's rules | `design/taste-dna.md` · `src/constants/tasteAxes.js` · `src/data/tasteDna.ts` |
| What is in V1, what is open | `design/v1-status.md` · `design/gaps.md` · `design/todo.md` · `design/drift.md` |
| How to brief Design | `design/ways-of-working.md` · `design/design-brief-next.md` |
| Icons and illustrations (style, slots, delivery) | `design/visual-assets.md` |
| One screen or component | its file's header comment (boards, decisions, dates), then the files it cites |

## Commands

```bash
# Start the development server
npx expo start

# Run on specific platforms
npx expo start --ios
npx expo start --android
npx expo start --web

# Release build onto Uryu's iPhone (JS bundled in, no Metro needed). Signed
# by the paid team (Y57C6973DT), so the build no longer expires after 7 days.
# Phone connected by cable or "Connect via network". Records survive a
# reinstall. EXPO_PUBLIC_SETUP_DEV=1 keeps Profile's "Dev: run first setup
# again" row in the Release bundle; always set it for the phone, never for an
# App Store build.
EXPO_PUBLIC_SETUP_DEV=1 npm run ios:device

# After adding a native dependency or a config plugin, regenerate ios/
# (gitignored, Continuous Native Generation) before building:
CI=1 npx expo prebuild --platform ios --no-install && (cd ios && pod install)

# If ios:device can't find a profile or hangs at "Connecting", build and
# install directly (-allowProvisioningUpdates fetches the profile):
(cd ios && EXPO_PUBLIC_SETUP_DEV=1 xcodebuild -workspace ExtractPress.xcworkspace -scheme ExtractPress \
  -configuration Release -destination id=00008130-001661C42142001C \
  -derivedDataPath build -allowProvisioningUpdates \
  -allowProvisioningDeviceRegistration build)
xcrun devicectl device install app --device 00008130-001661C42142001C \
  ios/build/Build/Products/Release-iphoneos/ExtractPress.app

# Rule checks (each also runs on every commit, .githooks/pre-commit)
npm run check:schema   # also check:dna, check:csv, check:backup, check:trynext,
                       # check:notices, check:origins, check:gear, check:labeltext,
                       # check:stats

# The base-component dev harness
EXPO_PUBLIC_DEV_HARNESS=1 npx expo start
```

No unit-test runner and no linter. Motion and layout are judged on device in a **Release** build.

## Architecture in one screen

- `App.js` → `src/AppShell.js`. **No router**: `AppShell` holds the tab pager (Home · Records · Profile, registered in `src/screens/index.js`), the floating `FooterNav`, `ShellStack` (screens pushed over the tabs and the bar), the Record sheet (`AddCoffeeOverlay`: 5a → 5b → 5c), app-level sheets, and `FirstSetup`.
- Screens ask for things through `src/navigation.js` (`requestPush`, `requestShell`, `requestOpenCup` …), never by importing each other.
- `src/screens/ScreenFrame.js` is the frame of every screen (header, collapse, scroll body, footer).
- Data: `src/data/` (SQLite via `expo-sqlite`, versioned migrations, `repository.ts` for every read and write).
- Visual values: `src/theme/tokens.ts`. Type: the base `Text` (`variant`, `color`, `truncate`).
- Motion: timed animations on Reanimated (`usePressScale` for press scale); RN `Animated` only for values that follow a scroll position.

Details: `ARCHITECTURE.md`.

## Rules for building UI

From `design/design-system.md` §1; the index summarises the rest.

- **Tokens only.** Never hardcode a colour, space, size, font size, radius, shadow or duration. Missing token → add one to `tokens.ts` with a semantic name (named for what the state means, not where it was first seen).
- **Square corners** on every container. Borders: 2 = a box's outline, 1.5 = a weak frame, 1 = a divider. Ink frame = a control; quiet `border.container` = a container. Shadows are hard (blur 0).
- **Type**: Archivo 500 / 600 / 700 and Instrument Serif; the serif only for titles, numerals, the note text and a readout's step word; italics only for the user's free text (`note`) and that step word (`axisStep`); composite text styles, never patched.
- **Colour carries meaning, never emphasis**: entered = brown, computed = neutral, in force = blue, chosen = ink.
- **Pressed**: a surface darkens instantly; a bare glyph scales to 0.88 over `motion.press`; opacity never changes.
- **Pressable**: a row or block shows the chevron; text alone an underline; options are 44pt and in a set.
- **Motion**: one easing; `motion.expand` 340, `motion.press` 100, `motion.tabSwitch` 170.
- **Reuse before creating**: check `src/components/base/` and `src/components/` first; extend rather than duplicate.
- **Flex layouts**, responsive at 375–440pt widths (Uryu's phone: iPhone 15 Pro Max, 430pt).
- **No invented interactions or product behaviour.** If the design is ambiguous, leave `// TODO(Design):` and say so in the summary.
- **Order of work**: structure → shared components → tokens → spacing and hierarchy → only the states that are shown.

## Working conventions

- **Decisions live in files**, dated and attributed ("Uryu, 2026-11-29", "Design Round 23"). A new decision goes where it belongs: a hard rule or token → `design-system.md` (+ its §12 changelog); a design deviation → `drift.md`; an undesigned state or a decision not to build → `gaps.md`; a structural follow-up → `todo.md`; a question for Design → `design-brief-next.md`; the database → `data-model.md`.
- **Header comments are the spec at the point of use**: keep them true when you change the code.
- **Git**: stage by explicit file path only (the working tree often holds Uryu's own uncommitted design files); one change per commit, a message that says why.
- **Retired files** (`HomeScreen.js`, `ProfileScreen.js`, `AddCoffeeScreen.js` … listed in `ARCHITECTURE.md` §3) are not examples.

## Output format for implementation tasks

After completing each implementation task, provide:
- Files changed
- Short summary of what was implemented
- Any design ambiguities
- Any deviations from the mock
