# Work order: Packing Line 3e, the real Gnafrica unlock (v0.1)

**Status:** Approved
**Written by:** Claudia, 2026-12-10.  **Approved by:** Nathan, 2026-12-10 ("approved."), after his full-reset call on draft 4
**Model:** Opus 5.5

## Goal

The last Gnafrica order.  Five good shifts after Gnohio opens bring Gnafrica in for real, with its unlock card and rule page (3d), so everything built behind the debug bar in 3a to 3d.1 reaches testers.  The good shift count restarts at each unlock, so a save with a pile of old good shifts still spends time on Gnohio's rules first.  Still hidden behind `?ship=1`.

## Nathan's words and decisions

- **The Gnafrica calls (Nathan, 2026-12-09: "all look good."), DESIGNS.md, "Gnafrica," call 1:** "Unlock: 5 good shifts, and the count restarts at each unlock.  The save keeps its all-time `goodShifts` and adds a count since the last unlock, so a save that already holds a pile of good shifts still spends time on Gnohio's rules before Gnafrica opens.  A flat 5 still ramps, since every new rule makes a good shift harder to earn.  The card reads 'Good shift! ⭐ 3 of 5 for Gnafrica.'"
- The Gnafrica build plan (approved with the calls): 3e is the real unlock.
- The good shift (1q, 1q.1): a GRIP shift where every row on the report card is a check.  TNP trips never count.
- Everyone playing the live site knows it is a test build (2026-11).
- The driver's 1.12 height stays a draft; this order does not touch it.
- **Claudia's drafts (2026-12-10, approved with this order, Nathan: "approved."):**
    1. **The new count** is `goodSinceUnlock` in the save: good shifts since the last region opened.  Every region's progress (the card line, the map tag, the unlock itself) reads it.  The all-time `goodShifts` keeps counting as today, for stats.
    2. **Old saves, when 3e first loads** (the field is missing): a save at 1 region starts `goodSinceUnlock` at its all-time `goodShifts`, so Gnohio's path does not change (a save at 7 still opens Gnohio on its next good shift).  A save at 2 or more regions starts at 0.
    3. **Any unlock restarts the count at 0:** the real one in play and the debug bar's "Unlock next region."
    4. ~~"Reset regions" keeps the all-time `goodShifts` (as in 2e) and sets `goodSinceUnlock` to 0.~~  **Replaced by Nathan (2026-12-10): "It needs to be a full reset.  Otherwise, how am I to test from a new user?"**  "Reset regions" puts the Packing Line back to a new player's start: 1 region, `goodShifts` 0, `goodSinceUnlock` 0, no pending unlock card, and the region rule pages (`gnohio-warn`, `gnafrica-cooler`) marked unseen so they show again on their cards.  Claudia's draft for the edges: the factory (cogs, gnomes, items), Stonks, TNP, and the shift count stay, and so do the first five tutorial pages and the settings (theme, calm motion, hints), since the Info tab's Reset button already wipes everything for a true first visit.  This replaces 2e's "Reset regions leaves the good shift count alone."

## Read first

- `CLAUDE.md`, then `docs/DESIGNS.md`: "Gnafrica" (calls 1 to 7, and 3a's details), and "Gnohio."
- The 2e order and its Result (the same work, one region earlier), and 3d and 3d.1.
- `js/regions.js` (`goodCount`, `next`, `afterGoodShift`, `testUnlock`, `testReset`), `applyShift` in `js/shipping.js`, `fresh` and `migrate` in `js/state.js`, and `CONFIG.shipping.regions` in `js/config.js`.
- `docs/releases/README.md`.

## Do

1. `git pull` in `/srv/GW/Gnomeworks`.
2. **The count since the last unlock.**  Add `goodSinceUnlock` to the save (draft 1), with the old-save rule in `migrate` (draft 2).  Each good shift adds 1 to it beside `goodShifts`.  `next()` and everything built on it (the card line, the map tag, `afterGoodShift`) use it in place of `goodShifts`.  A real unlock and the debug bar's unlock set it to 0 (draft 3); "Reset regions" is a full Packing Line reset (draft 4, Nathan's call).
3. **Gnafrica's count.**  `regions.goodShiftsFor` gets `gnafrica: 5`.  The good shift that brings the count to 5 at 2 regions opens Gnafrica: the save goes to 3 regions, and Gnafrica's unlock card shows with its rule page (`gnafrica-cooler`) after the report card closes, the same path as 2e.  From that point the bench waits for the player's box (3d.1), the cooler and multi-item orders are live, and the next trips can bring Gnafrica's truck, driver, fake truck, and elf.  Slanic and later regions get no count.
4. **The card line.**  While Gnafrica is locked at 2 regions it reads "Good shift! ⭐ 3 of 5 for Gnafrica" (the existing `card.good.progress` words, with the new count).  "Gnafrica" is 2 letters longer than "Gnohio": check that "5 of 5 for Gnafrica" fits the card on both layouts, as 2e measured.  At 3 regions it is plain "Good shift! ⭐."
5. **Gnafrica's map tag.**  Add `regions.tag.at.gnafrica`: a spot on Gnafrica's gray area in the map viewer, clear of the place names, picked by you the way 2e placed Gnohio's.  Check it stays on screen on the phone with the map fitted.  Report the spot and why in the Result.  The tag is gone at 3 regions.
6. **Update the comments** in `js/config.js` and `js/regions.js` that say the count is the all-time `goodShifts`, or that only Gnohio has a count.
7. Every number and word in `js/config.js`.  Bump `GW.VERSION` to the next draft number, run `node tools/stamp.js`, add a `CHANGELOG.md` entry, update `docs/ARCHITECTURE.md` (the new save field) and `docs/DESIGNS.md` ("Gnafrica": 3e built, the real unlock is on).
8. **The release note is a real one.**  Gnafrica opens for testers, so the note says what is new to them: Gnafrica opens after 5 good shifts with Gnohio open; the cooler for Gnafrica's boxes; picking every box yourself from the computer; orders for two or three things; tapping the box's picture to see what is inside or take something out; Gnafrica's truck and driver; the count toward the next region starting fresh at each unlock.  Follow `docs/releases/README.md` (players' words, no file names, under 2000 characters).
9. **The smoke test** (extend `unlockCheck`, or add a `gnafricaUnlock` pass if that reads cleaner, both layouts):
    - At 2 regions with `goodSinceUnlock` 3, a good shift reads "4 of 5 for Gnafrica" and opens nothing.
    - Claudia's suggestion: from 2 regions at a count of 0, play 5 good shifts in play; the fifth reads "5 of 5 for Gnafrica" and fits, the save is at 3 regions with no card until the report card closes, then Gnafrica's card shows with its rule page; the next trip starts with an empty bench (3d.1).
    - After that unlock, `goodSinceUnlock` is 0 and the all-time `goodShifts` kept counting.
    - The map viewer at 2 regions shows "Gnafrica: N of 5 good shifts" at its spot, on screen; at 3 regions there is no tag.
    - Old saves: a save without the field at 1 region with 7 good shifts gets `goodSinceUnlock` 7 and opens Gnohio on its next good shift (2e's check still passes); one at 2 regions with 12 good shifts gets 0 and reads "1 of 5 for Gnafrica" on its next good shift.
    - The Gnohio unlock restarts the count: after Gnohio opens, the next good shift reads "1 of 5 for Gnafrica."
    - "Unlock next region" sets the count to 0.  "Reset regions" sets `regions` to 1, both counts to 0, clears a pending card, and marks the region rule pages unseen; after it, 5 good shifts open Gnohio with its rule page on the card, as for a new player.  Update 2e's "Reset regions keeps the count" check to match.
    - A bad shift and a TNP trip neither count nor unlock, at 2 regions too.
    - Run the full test.
10. **Screenshots** into `tools/out/`, both layouts, Day: a report card with "3 of 5 for Gnafrica," the shift that opens Gnafrica (its report card, then the unlock card and its rule page), and the map viewer with Gnafrica's tag.  List them in the Result.
11. In the Result, record how long the build took and how much of it was the smoke test.  Put the release note in the Result.
12. Fill in the Result, set Status to Done, commit, and push.

## Do not

- Set a count for Slanic or any later region.
- Change the driver's 1.12 height, the map tag's font size, or anything on the housekeeping list.
- Turn on `shipping.enabled` (the Packing Line stays behind `?ship=1`).
- Install anything.

## Done when

- With `?ship=1`, five good shifts at 2 regions open Gnafrica for real, with its card and rule page, and the next trips bring the cooler, multi-item orders, the box pick, and Gnafrica's trucks.
- The count restarts at each unlock, and old saves follow drafts 2 to 4.
- The report card and the map viewer show how close Gnafrica is.
- The smoke test passes, the screenshots exist, and the release note is in the Result.

## Result (filled in by Claude Code)
