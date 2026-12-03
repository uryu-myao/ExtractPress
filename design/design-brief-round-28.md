# Design brief — Round 28 (2026-11-12)

Round 28 · after Round 27 (best-before bags, bag reminders, the welcome; answered 2026-11-11, boards 29a–29e)

**Status: draft, waiting for Uryu's check (2026-11-12). Not sent.**

Reply under "Round 28" in `design-response-next.md`, numbered as in this brief. One subject: **Buy me a coffee before App Review**, plus one correction.

- **A** reports decisions, a correction and changes made on device. No answer needed; say if one breaks a board.
- **B** asks one thing to write.

Round 27 is built (2026-11-12) as drawn.

## A. Decided, and a correction

1. **Correction: there was no "Turn 10" in Round 26's "For Code".** Our Round 27 brief (D3) said there was. It was our misreading: the line we saw belongs to Round 2, as you found, and it's right there. Sorry for the trouble. The "Boards: Turn 27 (28a–28g)" line you added does no harm; keep it or drop it.
2. **The three tips (Uryu, 2026-11-12).** Consumable in-app purchases, unlocking nothing, so nothing to restore:

   | Tip | Product ID | Price (Japan) |
   |---|---|---|
   | A drip coffee | `app.smallpress.extract.support.drip` | ¥300 |
   | A pour-over | `app.smallpress.extract.support.pourover` | ¥600 |
   | A bag of beans | `app.smallpress.extract.support.beans` | **¥1,200** |

   - **The third is ¥1,200, not 28g's ¥1,500**: 300 / 600 / 1,200 doubles each time, which reads at a glance. Please change 28g.
   - **Prices on the screen come from StoreKit**, in the viewer's currency and format, never from our text. The boards' "¥300" is a sample; another country sees its own price.
   - "support", not "tip", in the ids: they stay on App Store Connect for good and App Review reads them; it matches 6c's Support us.

3. **Changes Uryu asked for on device (2026-11-12, built).** Say if any breaks a board.
   - **"‹name› saved."** after saving a bag (19a) or gear (3e): 13b's notice, the verb ours. The Save bar sliding away didn't say the save worked.
   - **11a's Save is a Save bar**, as on 19a / 3e: absent until the first edit, pinned at the foot. "Delete this cup" closes the page's content. In the footer, Save followed long content out of reach.
   - **2c opens over the bottom bar**, from everywhere (Records, search, 5c, Home's recently sipped). 2c's mock draws the bar; Uryu wants the record page without it.
   - **7b has no "Next notification" / "Back to list"**: the foot holds the notice's action alone, or nothing. With a handful of notices they added nothing Back doesn't, and they crowded the button (28d, 29e).
   - **6c's Bag reminders sub line wraps** to its full length, as 29d draws it (other rows' sub lines still keep to one line).
   - **7a's read rows**: the badge never changes (a greyed badge read as another kind); read is no square and the title and summary in `text.muted`. Unread keeps the square and full-strength text.
   - **The welcome wears a "Welcome" badge**, its own word instead of "Notice". It is still a Notice for delivery (everyone gets it).

## B. Please write

1. **28e: say what a tip gets.**
   - App Review (Guideline 3.1.1) wants a purchase screen to say what the purchase gets. Here it gets **nothing**, and that has to be written down, or the review fails: a reviewer who pays and sees nothing change thinks the purchase broke.
   - 28e's line today, "Extract Press has no ads and no account. A tip keeps it that way.", says why to tip, not what a tip does.
   - **The fact to state**: nothing in the app changes; the whole app is free, and stays free. Something like "Nothing changes in the app. The whole thing is free and stays free." The words and the place are yours: in the line, beside the tips, or in the small print.
   - Keep 28g's thank-you as drawn: right after paying, the screen has to show it went through, or people pay twice.
