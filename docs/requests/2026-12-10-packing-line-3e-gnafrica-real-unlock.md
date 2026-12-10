# Work order: Packing Line 3e, the real Gnafrica unlock (v0.1)

**Status:** Reviewed (built by Claude Code 2026-12-10, v0.2.0-draft.117; reviewed by Claudia 2026-12-10)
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

Built 2026-12-10 as **v0.2.0-draft.117**.  Every step of Do is done.  The smoke test passes on both layouts.

**The count since the last unlock.**  New save field `goodSinceUnlock` (`js/state.js`, `fresh`).  In `applyShift` (`js/shipping.js`) each good shift adds 1 to it and to `goodShifts`, which still counts all time.  `goodCount()` in `js/regions.js` now reads `goodSinceUnlock`, so `next()` (`GW.regions.progress()`), the card line, the map tag, and `afterGoodShift()` all use it.  `afterGoodShift()` sets it to 0 when a region opens, and so does `testUnlock()` ("Unlock next region").

**Old saves** (`migrate`, when the field is missing): at 1 region it starts at the all-time `goodShifts`, so a save at 7 still opens Gnohio on its next good shift.  At 2 or more regions it starts at 0.

**Gnafrica.**  `regions.goodShiftsFor` is now `{ gnohio: 5, gnafrica: 5 }`.  The good shift that brings the count to 5 at 2 regions opens Gnafrica through the same 2e path: the save goes to 3 regions, the card waits in `regionCard`, and it shows with `gnafrica-cooler` once the report card closes.  Slanic and later regions have no count.

**The card line.**  It uses the existing `card.good.progress` words; no font change was needed.  "Good shift! ⭐ 5 of 5 for Gnafrica" measures 244 of 331 px on desktop and 257 of 348 px on the phone (Gnohio's: 235 and 247).  At 3 regions the line is plain "Good shift! ⭐."

**Gnafrica's map tag: `regions.tag.at.gnafrica` [28, 89]** (about x 573, y 1263 on the 2048 × 1419 map).  Why: I compared `map-state-02` with `-03` to find Gnafrica's gray land (x 323 to 766, y 977 to 1377).  At 2 regions its only visible name is "the Dry Ridge," along its north edge, with the two volcanoes under it.  The open desert below the volcanoes is the widest clear part of the region, and the tag there covers only a dashed road.  I put it slightly right of the region's middle, so its left edge stays on a phone screen.  On the phone with the map fitted, the tag sits 14 px from the left edge and 175 px from the right.  Like Gnohio's tag (2e), it is wider than the whole region at that size.  On desktop it sits inside Gnafrica's desert.  It stays on its spot after a zoom, and it is gone at 3 regions.

**"Reset regions" (Nathan's full reset).**  `testReset()` now sets `regions` to 1, `goodShifts` and `goodSinceUnlock` to 0, and `regionCard` to 0 (closing a card that is open).  It also marks every tutorial page with a `region` key unseen, which today means `gnohio-warn` and `gnafrica-cooler`, and any later region's page will be covered too.  The factory, Stonks, TNP, `shifts`, the first five tutorial pages (`bookOpened` included), and the settings stay, as drafted.

**Comments** updated in `js/config.js` (`regions` and `card.good`), `js/regions.js` (the header and the unlock functions), `js/state.js`, and `js/shipping.js`.  `docs/ARCHITECTURE.md` (the new save field, the count, both debug buttons) and `docs/DESIGNS.md` ("Gnafrica": 3e built) are current.  So are HANDOFF, TASKS, and the release notes index.

**The smoke test.**  `unlockCheck` (both layouts) is extended:
- Gnohio's unlock leaves the count at 0 with the all-time 5 kept, and the next good shift reads "1 of 5 for Gnafrica."
- "Unlock next region" sets the count to 0.
- "Reset regions" leaves 1 region, both counts at 0, no card (one was set to wait), both region pages unseen, and the first five pages kept.  Five good shifts after it read 1 to 5 of 5 for Gnohio and open Gnohio with its rule page on the card.  This replaces 2e's "keeps the count" check.
- Old saves: one at 1 region with 7 gets 7 and opens Gnohio on its next good shift (2e's check).  One at 2 regions with 12 gets 0 and reads "1 of 5 for Gnafrica."
- From 2 regions at 0, five good shifts read 1 to 5 of 5 for Gnafrica, with a bad shift and a TNP trip after the third (neither counts nor opens).  "4 of 5" opens nothing.  The fifth fits the card.  The save is at 3 regions with the count at 0 and no card until the report card closes, then Gnafrica's card shows with `gnafrica-cooler` ("Next ›" on the phone).
- The map viewer at 2 regions shows "Gnafrica: 4 of 5 good shifts" on its spot, on screen, and still on it after a zoom.  At 3 regions there is no tag and the line is plain.  Gnafrica's driver comes in the rolls, and the next trip starts with an empty bench that wants a box (3d.1).

`regionCheck`'s "4 good shifts open nothing" sets the new count too.  **One fix outside the order's list:** my first full run stopped in `warnCheck` on both layouts ("the driver did not arrive").  That check plays many right trips at 2 regions, so its fifth good shift now really opens Gnafrica, and the unlock card blocked the next trip.  The game was doing what this order asks, so I changed the check: it puts `goodSinceUnlock` back to 0 before each of its trips.  The second full run is all clear.

**Screenshots** (`tools/out/`, Day):
- `3e-wide-card-3-of-5.png`, `3e-tall-card-3-of-5.png`: "Good shift! ⭐ 3 of 5 for Gnafrica."
- `3e-wide-open-report-card.png`, `3e-tall-open-report-card.png`: the shift that opens Gnafrica ("5 of 5 for Gnafrica").
- `3e-wide-open-unlock-card.png`: Gnafrica's card with its rule page inline.  `3e-tall-open-unlock-card.png`, then `3e-tall-open-unlock-page.png`: the card, then the rule page after "Next ›."
- `3e-wide-map-tag.png`, `3e-tall-map-tag.png`: the map viewer with "Gnafrica: 4 of 5 good shifts."

The 2e screenshots (`2e-*.png`) were remade by the same check.

**Time.**  About 40 minutes, 10:05 to 10:45, from the pull to the second full run finishing.  About 36 minutes of that was the smoke test:
- the targeted `ONLY=unlock,region` run: 4 min 47 s, all clear on the first try;
- the first full run: 10 min 23 s, stopped in `warnCheck`;
- the second full run: 21 min 6 s, all clear.

**The full run is now about twice as long** (1266 s, against about 11 minutes at 2h).  `unlockCheck` now plays about 19 more shifts per layout: the new checks the order lists, run on both layouts.  Most of the new time is the five shifts after "Reset regions" and the seven Gnafrica shifts.  If that is too slow, the five shifts after the reset could become two (2 of 5 already shows the count restarted).

**Notes for review:**
1. **The phone tag sits near the left edge** (14 px).  It is the same trade as Gnohio's tag in 2e: the fitted map is small and the tag is wider than the region.  `tag.at.gnafrica` moves it, and the housekeeping list already has the tag size on a phone.
2. **Testers already at 2 regions start at 0 toward Gnafrica** (draft 2).  The release note says so under Changed, so nobody thinks their good shifts were lost.

**Release note** (`docs/releases/v0.2.0-draft.117.md`, 1562 characters).  Known issues and How to update are left out because neither changed:

```
**Gnomeworks v0.2.0-draft.117** (2026-12-10)
Gnafrica, the Packing Line's third region, opens after 5 good shifts with Gnohio open.

**New**
- Gnafrica: once Gnohio is open, 5 good shifts open Gnafrica on the wall map, with its unlock card, its postcards, and its How to Ship page.
- Progress count: the report card says "Good shift! ⭐ 3 of 5 for Gnafrica," and the full wall map shows your count on Gnafrica.
- The cooler: Gnafrica is hot, so its boxes go in the cooler.  A Gnafrica box in the plain box scores ❌ "Wrong box," and so does a cooler on any other region's order.
- Pick your own box: once Gnafrica opens, no box waits on the bench.  Tap the computer and drag the Plain box or the Cooler from Packing onto the bench.  Picked the wrong one?  Drag the other box onto it to swap, and everything inside moves over.
- Bigger orders: Gnafrica orders ask for two or three different things.  Drag each one into the box.  Leaving one out scores "Missing item," and extras cost a little.
- What's in the box: tap the picture on the open box to see everything inside, top to bottom, and tap ✕ to take something out.
- Gnafrica's truck and driver, plus a new fake truck and elf to watch for.
- New shipping log stories for boxes headed to Gnafrica.

**Changed**
- The count toward the next region starts fresh each time a region opens.  If Gnohio is already open for you, your count toward Gnafrica starts at 0, whatever you played before.  If Gnohio is still locked, your good shifts still count toward it.
- Gnafrica boxes pay the most: a right box scores 15.
```

## Review (Claudia, 2026-12-10)

Accepted as built.  Read the diff, the Result, and the release note.  The order lengthens the card line and adds a map tag, so under Nathan's review rule it got one targeted cloud run (`ONLY=unlock`): "All clear" on both layouts in 5 minutes.  "5 of 5 for Gnafrica" is 257 of 348 px on the phone card and 245 of 331 on desktop, and the screenshots (the "3 of 5" card and the map tag, both layouts) read cleanly.

- The new count, the old-save rule, every unlock restarting at 0, and the full "Reset regions" match the order and Nathan's call.  The reset clears only the pages with a `region`, so the first five tutorial pages stay, as drafted.
- **The warnCheck change is sound.**  The check plays many right trips at 2 regions, so its fifth good shift really opened Gnafrica; setting the count to 0 before each trip keeps it testing the warning stamps, and the unlock itself is covered by `unlockCheck`.  It hides nothing.
- **The map tag:** on Gnafrica's desert below the volcanoes, clear of names, 14 px from the phone's left edge.  The same trade as Gnohio's in 2e; it stays on the housekeeping list with that one.
- **The smoke test doubled, 11 to 21 minutes on Beast.**  Claudia's draft: in the housekeeping order, cut the five shifts after "Reset regions" to two (the five-shift path is already played twice, Gnohio and Gnafrica) and look for other repeats in `unlockCheck`.  Not approved yet.
- **The release note** follows `docs/releases/README.md`: 1569 characters, no em dashes, two spaces after periods, players' words, and no Known issues or How to update.  Handed to Nathan to post.

