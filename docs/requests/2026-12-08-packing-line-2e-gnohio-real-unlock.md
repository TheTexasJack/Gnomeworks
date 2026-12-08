# Work order: Packing Line 2e, the real Gnohio unlock and the progress count (v0.1)

**Status:** Approved
**Written by:** Claudia, 2026-12-08.  **Approved by:** Nathan, 2026-12-08 ("approved.")
**Model:** Opus 5.5

## Goal

The last Gnohio order.  Five good shifts open Gnohio for real, with its unlock card and rule page (2d).  Players can see how close they are: the report card's good shift line counts up, and the wall map tags Gnohio with the count.  Still hidden behind `?ship=1`, so only testers see it.

## Nathan's words and decisions

- The Gnohio build plan (approved with 2a, 2026-12-07): 2e is the real unlock, 5 good shifts open Gnohio.
- The good shift (1q, 1q.1): a GRIP shift where every row on the report card is a check.  TNP trips never count.
- Everyone playing the live site knows it is a test build, so unfinished features may go live (2026-11).
- **Claudia's drafts (2026-12-08, approved by Nathan with this order):**
    - **A progress count.**  Nothing tells a player how close the next region is; the save counts good shifts and the report card only says "Good shift! ⭐."  While Gnohio is still locked, the good shift line counts up (draft words: "Good shift! ⭐ 3 of 5 for Gnohio"), and the full wall map tags Gnohio's gray region with the count (draft words: "Gnohio: 3 of 5 good shifts").
    - **Testers keep their count.**  Good shifts have counted in the save since 1q, so a save that already has 5 or more opens Gnohio on its next good shift after this goes live.

## Read first

- `CLAUDE.md`, then `docs/DESIGNS.md`: "The map in the room and region unlocks," "The tutorial, moved up," and "Gnohio."
- The 1q, 1q.1, 1r, and 2d orders and their Results.
- `js/regions.js` (`afterGoodShift`, `showCard`, `openMap`), the report card's good shift tag in `js/shipping.js`, and `CONFIG.shipping.regions` and the card's `good` entry in `js/config.js`.

## Do

1. `git pull` in `/srv/GW/Gnomeworks`.
2. **The real unlock.**  Set `regions.liveUnlock` to true.  In `afterGoodShift`, when the save is at 1 region and its good shift count reaches `goodShiftsFor` (5), the save goes to 2 regions and Gnohio's unlock card shows, with its rule page (2d), after the report card closes.  Only Gnohio opens this way; later regions stay locked until their own builds add their rules.
3. **Old saves.**  A save that already has 5 or more good shifts opens Gnohio on its next good shift, never on load and never in the middle of a shift.  A save the test button already moved to 2 regions stays where it is.
4. **The count on the report card.**  While the next region is still locked and has a count set, the good shift line adds the progress (draft words: "Good shift! ⭐ 3 of 5 for Gnohio"), counting the shift just finished.  On the shift that opens Gnohio it reads "Good shift! ⭐ 5 of 5 for Gnohio."  With nothing left to open, it stays "Good shift! ⭐."  It must fit the card on both layouts at the longest it gets; words and sizes in config.
5. **The tag on the wall map.**  In the full wall map viewer, while Gnohio is locked, a small tag sits on or beside its gray region (draft words: "Gnohio: 3 of 5 good shifts").  It disappears once Gnohio opens.  The small map in the room does not get it.  Words in config.
6. **The slip margin checks (Claudia's 2d review, under Nathan's 2026-12-08 ruling that the margin is closed):** the smoke test's two "SHIP TO above the town line" checks require 1 px in place of 2 px.  The cloud measures 1.64 px, so 2 px fails there.  No game change.
7. The debug bar's "Unlock next region" and "Reset regions" keep working.  "Reset regions" leaves the good shift count alone.
8. Every number and word in `js/config.js`.  Bump `GW.VERSION` to the next draft number, run `node tools/stamp.js`, add a `CHANGELOG.md` entry, update `docs/ARCHITECTURE.md` and `docs/DESIGNS.md` ("Gnohio": the real unlock is on), and update `tools/smoke-test.js`:
    - At 1 region with 3 good shifts, a good shift shows "4 of 5 for Gnohio" and does not unlock.
    - At 4, a good shift shows "5 of 5," opens Gnohio after the report card, and the card shows with the rule page; the next trip can bring Gnohio's driver.
    - A save loaded at 7 good shifts stays at 1 region until its next good shift, then opens Gnohio.
    - A bad shift and a TNP trip neither count nor unlock.
    - At 2 regions, the good shift line is plain "Good shift! ⭐" and the wall map has no tag.
    - The wall map viewer shows the tag at 1 region with the right count.
    - Run the full test.
9. **Screenshots** into `tools/out/`, both layouts, Day: a report card with "3 of 5 for Gnohio," the shift that opens Gnohio (its report card, then the unlock card), and the wall map viewer with the tag.  List them in the Result.
10. In the Result, record how long the build took and how much of it was the smoke test.
11. Fill in the Result, set Status to Done, commit, and push.

## Do not

- Set any count or rule for Gnafrica or later regions.
- Turn on `shipping.enabled` (the Packing Line stays behind `?ship=1`).
- Start the supplies menu layout pass or the smoke test speed-up (the housekeeping order after 2e).
- Install anything.

## Done when

- With `?ship=1`, five good shifts open Gnohio for real, with its card and rule page, and the next trips can bring Gnohio's driver.
- The report card and the wall map show how close Gnohio is.
- The smoke test passes and the screenshots exist.

## Result (filled in by Claude Code)

