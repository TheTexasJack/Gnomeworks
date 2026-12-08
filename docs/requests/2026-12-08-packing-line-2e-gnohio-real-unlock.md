# Work order: Packing Line 2e, the real Gnohio unlock and the progress count (v0.1)

**Status:** Reviewed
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

Built by Claude Code (Opus 5.5) on Beast, 2026-12-08, as **v0.2.0-draft.106**.

**The real unlock.**  `CONFIG.shipping.regions.liveUnlock` is true.  `goodShiftsFor` is now a count per region id, `{ gnohio: 5 }`, so only Gnohio opens in play; a region with no entry never does, and no count is set for Gnafrica or later.  In `applyShift()` a good shift adds to `goodShifts`, takes its card line, then calls `GW.regions.afterGoodShift()`.  At the count the save goes to 2 regions and remembers the card in a new save field, `regionCard`.  When the report card closes, `GW.regions.showPending()` shows Gnohio's unlock card with its rule page (inline on desktop, "Next ›" on a phone, as in 2d).  If the player chose "Send it off" to leave the room, the leave waits for the unlock card's "Got it!" too.  Because the card waits in the save, a game closed with the report card still up shows it on the next entry to the room.

**Old saves.**  The check runs only after a good shift is counted, so a save at 5 or more stays at 1 region on load and opens on its next good shift (tested at 7: that shift reads "5 of 5").  A save already at 2 regions stays there.  "Reset regions" sets regions back to 1, clears a waiting card, and leaves `goodShifts` alone; "Unlock next region" works as before.

**The count on the report card.**  While Gnohio is locked the line reads "Good shift! ⭐ 3 of 5 for Gnohio" (`card.good.progress`), counting the shift just finished and never going past 5, so the opening shift reads "5 of 5 for Gnohio."  At 2 regions it is plain "Good shift! ⭐."  The line with the count draws at `card.good.progressFont` (4.4 cqw; the plain line keeps 4.6).  At its longest it measures 235 of 331 px on the desktop card and 247 of 348 px on the phone.  The line is saved with the shift, so the Report Card clipboard shows the same words.

**The tag on the wall map.**  The map viewer shows "Gnohio: 4 of 5 good shifts" (`regions.tag.text`) in a small gold tag, like the good shift tag, on Gnohio's gray plain west of Cogington (`tag.at.gnohio`, % of the map picture).  It moves with the map when you zoom or pan, but stays the same size so it can be read.  It is gone at 2 regions.  The small map in the room has no tag.

**The slip margin checks.**  The two "SHIP TO above the town line" checks need 1 px (`SHIP_MARGIN`).  The label's town line checks keep their 2 px (`MARGIN`), since the order changed only the SHIP TO checks.  Beast measures 3.6 px for both.

**The smoke test.**  New `unlockCheck` (both layouts): 2 to 3 ("3 of 5") and 3 to 4 ("4 of 5", nothing opens); the map viewer's tag text, its spot, and its spot after a zoom; a bad shift and a TNP trip neither count nor open; 4 to 5 reads "5 of 5" and fits, the save is at 2 regions with no unlock card until the report card closes, then Gnohio's card shows with its rule page; "Got it!" marks the page seen; Gnohio's driver comes in the rolls and on the next trip; at 2 regions the line is plain and the map has no tag; "Reset regions" keeps the count; a save loaded at 7 stays at 1, then opens on its next good shift; a reload with the report card up shows the unlock card on entering the room.  `regionCheck` now checks that 4 good shifts open nothing with the real unlock on, and `tutorialCheck` expects "1 of 5 for Gnohio" on its first good shift.

**One fix outside the order:** `regionOrderCheck` (2a) required at least one general road line in a Gnohio box's log.  Since 2d, Gnohio has its own 16 road lines, so a box can draw only those, and the full run failed on exactly that.  This was a random failure already there before 2e.  The check now counts Gnohio's own road lines too.

**Test runs.**  The full run took 17 min 9 s.  Everything passed except that `regionOrderCheck` failure.  After the fix (and putting the label margin back to 2 px), `ONLY=regionOrder,safety` passed on both layouts in 4 min.  `ONLY=unlock` alone took 3 min 36 s (most of it is the basic run every `ONLY` starts with).  I did not run the whole test a second time, since the fix touches one check and that check passed on the rerun.

**Screenshots** (`tools/out/`, Day; `wide` = desktop, `tall` = phone):
- `2e-wide-card-3-of-5.png`, `2e-tall-card-3-of-5.png`: the report card with "3 of 5 for Gnohio."
- `2e-wide-open-report-card.png`, `2e-tall-open-report-card.png`: the shift that opens Gnohio ("5 of 5 for Gnohio").
- `2e-wide-open-unlock-card.png`, `2e-tall-open-unlock-card.png`, `2e-tall-open-unlock-page.png`: Gnohio's unlock card right after (desktop inline; phone card, then its rule page after "Next ›").
- `2e-wide-map-tag.png`, `2e-tall-map-tag.png`: the map viewer with "Gnohio: 4 of 5 good shifts."

**Build time:** about 35 minutes (09:50 to 10:25).  Smoke test runs added up to about 25 minutes: the full run's 17 min (in the background while I wrote the docs), plus the 3.5 and 4 min targeted runs.

**Calls for Nathan:**
1. **The tag's spot.**  On a phone the fitted map is small, so the tag covers much of Gnohio and almost touches the screen's left edge.  It is still readable and stays on screen.  I left it as is; `tag.at` and `tag.font` move it or shrink it.
2. **The progress line's size.**  4.4 cqw, a little smaller than the plain line's 4.6, so "5 of 5 for Gnohio" has room on both cards.  One size for both would also fit (about 245 of 331 px).

Nothing was installed.  `shipping.enabled` is unchanged, so the Packing Line stays behind `?ship=1`.


## Review (Claudia, 2026-12-08)

Accepted as built.  Read the diff and the Result.  The order changes text sizing (the count line) and adds the map tag, so under Nathan's review rule it got one targeted cloud run (`ONLY=unlock`): "All clear" on both layouts, and the phone screens (the "3 of 5" card, the map tag, the rule page after "Next ›") read cleanly.

- The unlock, the pending card that waits for the report card (and for a leave), old saves opening on their next good shift, the count line, and the map tag all match the order.  Keeping the good shift count on "Reset regions" is right.
- **Call 1 (the map tag's size on a phone): Claude Code's pick stands.**  It covers much of Gnohio and sits near the left edge, and it reads well; Gnohio is the region it names.  It can shrink in the housekeeping order if Nathan wants.
- **Call 2 (the count line a little smaller than the plain line): Claude Code's pick stands.**  "Good shift! ⭐ 3 of 5 for Gnohio" fits both cards.
- **The 2a road line check** that failed at random (a Gnohio box can now draw only Gnohio's own road lines): the fix is right, and rerunning only that check was enough.
- **Gnohio is done (2a to 2e).**  Next: Nathan's test of draft.106, then the housekeeping order, then the Gnafrica design talk (HANDOFF, "Start here after the pause").
