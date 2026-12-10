# Work order: Packing Line 3d.1, players get their own box (v0.1)

**Status:** Reviewed
**Written by:** Claudia, 2026-12-09, from Nathan's phone test of Gnafrica.  **Approved by:** Nathan, 2026-12-09 ("approved."; Claudia's six drafts below were approved before it, "these are approved.")
**Model:** Opus 5.5

## Goal

From 3 unlocked regions, no box comes out on its own.  The bench stays empty until the player drags a box (the plain box or the Cooler) from the Packing tab onto it, so the box is always the player's choice.  With 1 or 2 regions a plain box still comes out on its own, as today.  Debug only until 3e.

## Nathan's words and decisions (2026-12-09)

- His phone test: "Do note on box selection, it defaults to an empty cardboard box.  they have to get a cooler and put it on the table.  It would be better if they have to get their own box instead of having the wrong one given to them."  This replaces "The bench box always comes out plain" (Gnafrica design call 4, `docs/DESIGNS.md`).
- Claudia's six drafts, "these are approved.":
    1. Only from 3 regions, when there is a choice.  With 1 or 2 regions a plain box still comes out on its own.
    2. Getting a box: tap the computer (the Packing tab already opens with the box row on top) and drag the plain box or the Cooler onto the bench.  It lands open and empty, for the leftmost APPROVED order.  With no APPROVED order waiting, the tile springs back.
    3. The hint: when the bench is empty and an APPROVED order is waiting, a brass tag reads **"Get a box from the computer!"**
    4. Swapping stays: the other box tile dragged onto an open box still swaps it and keeps everything.
    5. After each hand-off, the bench stays empty until the player gets the next box.
    6. The rule page's new text (below).
- The tutorial picture stays as it is (Nathan, 2026-12-09: "I don't think anyone will notice the tutorial.  We can leave it.").

## Read first

- `CLAUDE.md`, then work orders 3c (the box row, `swapBox`) and 3d (the rule page), with their Results and reviews.
- `js/shipping.js`: `activeIndex`, `syncBox`, `nextBox`, `resetPack`, `swapBox`, the supplies menu's drop handling (`menuUp`), and the tips (`beltTip`, the computer's and the belt's glow).
- `CONFIG.shipping.pack.boxes`, `pack.multi.from`, `tips`, and `tutorial.pages` (`gnafrica-cooler`) in `js/config.js`.

## Do

1. `git pull` in `/srv/GW/Gnomeworks`.
2. **From 3 regions (`boxes` choice on; one config number, for example `pack.fetch.from: 3`), the bench box no longer appears on its own.**  `nextBox` and `syncBox` leave the bench empty: at the start of a trip, when an order is stamped APPROVED, and after each hand-off.  A box whose order stops being APPROVED still goes away as today, and an empty open box still moves to the leftmost APPROVED order.  Below 3 regions every path stays as at draft.115.
3. **Getting a box.**  A box tile from the Packing tab dropped on the empty bench (the box's spot on each layout, a generous target around it) puts that box there, open and empty, for the leftmost APPROVED order, with the same pop-in the box has today (none with calm motion).  The tutorial's `pack` page is still due on the first box on the bench.
    - With no APPROVED order waiting, the tile springs back and nothing appears.
    - Dropped anywhere else, the tile springs back, as any tile does.
    - With a box already on the bench, the drop works as 3c built it: onto an open box it swaps, onto a closed one it shakes off, the same type changes nothing.
4. **The hint.**  While the bench is empty and an APPROVED order is waiting (from 3 regions), the computer glows the way it does for its tips and a brass tag beside it reads **"Get a box from the computer!"** (`tips.box`).  It follows the instructions setting like every tip in the room.  The belt's tip ("Tap the belt to fill the box!") waits until a box is on the bench.  Report where the tag sits on each layout, clear of the menus and the board.
5. **The rule page's text** (`gnafrica-cooler`, same id, title, picture, and alt), as approved:
    > Gnafrica is hot, so its boxes go in the cooler.  From now on you pick every box: tap the computer and drag a box from Packing onto the bench.  Gnafrica orders ask for two or three things, so drag in each one.  Tap the picture on the box to see what is inside, or to take something out.  Every other region still uses the plain box.
6. **Scoring and the rest stay as they are.**  An APPROVED order with no box handed over scores "Not packed," as today.  TNP trips work the same way: the player gets a box for an elf's order too.
7. Every number and word in `js/config.js`.  Bump `GW.VERSION` to `v0.2.0-draft.116`, run `node tools/stamp.js`, add a `CHANGELOG.md` entry, update `docs/ARCHITECTURE.md` and `docs/DESIGNS.md` (mark the six drafts built), and write the version's Discord release note in `docs/releases/` (minor; nothing changes in play yet; no debug tools named).
8. **Smoke test:** extend `boxes`, update every 3-region check that relied on the box appearing on its own (`multi`, `boxes`, `gnafrica`, and any other) to get its box from the Packing tab, then the full run.
    - With 1 and 2 regions: the plain box still comes out on its own, at the start of a trip and after each hand-off.
    - With 3 regions: no box comes out at the start, after an APPROVED stamp, or after a hand-off; the hint tag shows while an APPROVED order waits on an empty bench and hides once a box is there; the belt tip waits for the box.
    - A Cooler tile dropped on the empty bench puts an open Cooler there for the leftmost APPROVED order; a plain box tile does the same with a plain box; with no APPROVED order the tile springs back and the bench stays empty.
    - Swapping, the closed-box shake, and the same-type drop work as in 3c.
    - A shift where one APPROVED order never gets a box scores it "Not packed."
9. **Screenshots** into `tools/out/`, both layouts, Day, at 3 regions: the empty bench with the hint tag and the glowing computer, the Packing tab with a box tile being dragged to the bench, the box landed on the bench, and the Gnafrica rule page with its new text.  List them in the Result.
10. In the Result, record how long the build took and how much was the smoke test, list any call you made (with your pick), and paste the release note.  Stop any background shell before writing it (`docs/ENVIRONMENT.md`).
11. Fill in the Result, set Status to Done, commit, and push.

## Do not

- Change anything with 1 or 2 regions unlocked.
- Change the tutorial picture, the box face, scoring, or the road lines.
- Start 3e (the real unlock, the count restart, the map tag).
- Install anything.

## Done when

- With 3 regions (debug), the bench starts and stays empty until the player drags a box onto it from the Packing tab, the hint tag points the way, and swapping still fixes a wrong pick.
- With 1 or 2 regions, the plain box still comes out on its own.
- The smoke test passes, the screenshots exist, and the release note is in `docs/releases/`.

## Result (filled in by Claude Code)

Built by Claude Code (Opus 5.5) on Nathan's machine, 2026-12-09 to 10, as **v0.2.0-draft.116**.  **Build time:** about 42 minutes, 23:55 to 00:37 CST, of which about 32 minutes were the smoke test running: one targeted run before the test changes (`ONLY=regionOrder,fleet,gnafrica,unlock,multi,boxes,tabs`, 2 min, stopping at the first 3-region check that expected a box on its own), one after (`ONLY=fleet,gnafrica,unlock,multi,boxes,tabs`, 10.6 min, two problems below), one `ONLY=gnafrica` (26 s), and the full run: **All clear**, 1137 s.  Docs were written during the runs.  No background shell is left running.

**What was built** (every number and word in `js/config.js`):

- **No box on its own from 3 regions:** `CONFIG.shipping.pack.fetch: { from: 3, pad: 25 }`.  `fetchOn()` = a choice of box (`boxChoice()`) and `from` reached.  Then `nextBox()` does nothing, so the bench stays empty at the start of a trip, on an APPROVED stamp, and after each hand-off.  `syncBox()` is unchanged otherwise: a box whose order stops being APPROVED goes away, and an empty open box moves to the leftmost APPROVED order.  Below 3 regions `nextBox()` calls the same code as at draft.115 (now `placeBox('plain')`).
- **Getting a box:** in `menuUp()`, a box tile dropped with no bench box inside `overBench()` (the box's square canvas on that layout, grown 25% on each side) calls `placeBox(id)`: that box, open and empty, for the leftmost APPROVED order, with the same pop-in (none with Calm motion), the supply pat, and the tutorial's `pack` page due.  With no APPROVED order waiting it returns false and the tile springs back like any tile; anywhere else it springs back too.  With a box on the bench the 3c drop is untouched (swap, the closed box's shake, the same type does nothing).
- **The hint:** `wantsBox()` (from 3 regions, the trip here, no bench box, an APPROVED order waiting) shows the new `.ship-box-tag` ("Get a box from the computer!", `tips.box`) and the computer's screen glow, the same glow it uses for its stamp tip.  Both are `.ship-tip`, so instructions off hides them.  The belt tip already waited for a box.
- **Where the tag sits** (`layouts.<layout>.boxTag`, [left, center y, width] in % of the room, the belt tag's look):
    - Desktop: `[2, 64, 28.5]`, right under the computer, at x 2.0 to 30.5% and y 60.2 to 67.8% of the room.  Clear of the board, the clipboards, the bench, and the driver.  The supplies menu covers it while open (the menu is drawn above the room's tags), so it never sits on the menu.
    - Phone: `[3, 64.6, 58]`, under the computer and the clipboards, on the back edge of the empty bench, at x 3.0 to 61.0% and y 62.2 to 67.0%.  Clear of the board, the clipboards, the computer, the driver, and the menus (they cover the room's top 38%).
    - The smoke test checks both: no overlap with the board, the clipboards, the computer, or the driver, and inside the room.
- **The rule page** (`gnafrica-cooler`): the approved text, word for word; id, title, picture, and alt unchanged.
- **Test hooks:** `GW.ship.fetchOn()`, `wantsBox()`, `wantedBox()` (the type the waiting order needs), `benchSpot()` (the empty bench's canvas on screen).

Scoring is unchanged: an APPROVED order with no box handed over scores "Not packed."  TNP trips work the same way (the player gets a box for the elf's order).  Nothing changed with 1 or 2 regions, the tutorial picture, the box face, scoring, or the road lines.  3e is not started.  Nothing was installed.

**Smoke test** (`node tools/smoke-test.js`, All clear, 1137 s):

- **New `getBox(page, id)`:** while the bench waits, it opens the supplies menu, taps Packing, drags the box tile (default: the type the order needs) onto the bench with the mouse, and closes the menu; below 3 regions it does nothing.  Used where checks pack at 3 or more regions: `fleetCheck` (`packSoft`, which no longer swaps in the cooler, and the elf's box), `tabsCheck` (10 regions), `gnafricaCheck` (the real Gnafrica box), `cueCheck` (the 20-item box), `multiCheck` (its `approve`; its scoring trips no longer drag the Cooler in), `unlockCheck` (`pack`), and `boxesCheck`'s scoring trips (the Cooler or the Plain box tile straight onto the bench).
- **`boxesCheck` adds:**
    - 1 and 2 regions: getting your own box is off; a plain box comes out open on the APPROVED stamp and again after the hand-off; no hint.
    - 3 regions: no box at the start of the trip, no hint with no APPROVED order; a Cooler tile with no APPROVED order springs back; after an APPROVED stamp the bench stays empty, the tag shows with its words and the computer glows, the belt tip waits; with instructions off both hide; a second APPROVED stamp brings no box; a Plain box tile dropped on the driver springs back; dropped on the bench it lands open and empty for order 0, pops in, the hint goes, and the belt tip shows; the Cooler tile does the same in the scoring trips.  Swapping, the closed box's shake, and the same type are 3c's checks, unchanged.  After the cooler's hand-off the bench stays empty and the hint shows for the second order, which then scores "Not packed" with no box.
- **Changed:** `gnafricaCheck`'s real Gnafrica shift now tries up to 20 trips (was 10).

**Problems found on the way:** the second targeted run had two.  (1) My new "Not packed" check also asked that the first order score right, but that box holds three items picked for the face test, so it rightly scores "Missing item."  The check now looks only at the second order.  (2) `gnafricaCheck` found no Gnafrica road line in 10 real shifts on desktop.  It passed on the next run on both layouts with the cooler.  It needs a random Gnafrica order (about 1 in 3) whose log draws a Gnafrica road line (about 5 in 6), so 10 tries miss about 1 time in 27.  This was there before 3d.1.  20 tries miss about 1 time in 700.

**Screenshots** (`tools/out/`, Day, 3 regions, `<name>` = `desktop` (1400 x 900) and `phone` (390 x 844)):

- `3d1-<name>-empty-bench.png`: the empty bench, the hint tag, and the glowing computer.
- `3d1-<name>-dragging-box.png`: the Packing tab with the Plain box tile being dragged to the bench.
- `3d1-<name>-box-landed.png`: the plain box on the bench, open and empty, the belt tip showing.
- `3d1-<name>-rule-page.png`: the How to Ship book's Gnafrica page with its new text (fits on the phone with no scrolling).

**Calls (my picks are in place):**

1. **The computer's glow** is the screen glow it already uses for "stamp the closed box."  Each glow means "tap the computer," so one glow serves both.
2. **The tag stays up while the supplies menu is open.**  On desktop the menu covers it; on the phone it shows below the menu, by the bench it points to.  Hiding it while the menu is open is a one-line change if Nathan prefers.
3. **The drop target** is the box's own spot, grown 25% on each side (`fetch.pad`), wider than the 12% a box gives for supplies (`dropPad`), since the bench is empty and nothing else there takes drops.
4. **No drop glow on the empty bench** while a tile is over it.  The box pops in when it lands, and the order did not ask for one.
5. **A sound:** the box landing plays the supply pat, as a swap does.
6. **The phone tag is a little narrower** than the belt's (58% of the room against 62%), so it stays clear of the truck's edge; its words are about 6% smaller.

**Release note** (`docs/releases/v0.2.0-draft.116.md`, 640 characters):

```
**Gnomeworks v0.2.0-draft.116** (2026-12-10)
Gnafrica's packers will pick their own boxes.  Nothing changes in play yet.

**New**
- Once Gnafrica opens, no box is waiting on the bench.  Tap the computer and drag the Plain box or the Cooler from Packing onto the bench, so the box is always your choice.
- While an approved order waits for its box, the computer glows and a tag reads "Get a box from the computer!"
- Picked the wrong one?  Drag the other box onto it to swap.  Everything inside moves over.
- Gnafrica's How to Ship page explains the new step.
- Gnomerica and Gnohio work as before: the plain box still comes out on its own.
```

## Review (Claudia, 2026-12-10)

Accepted as built.  Pulled draft.116, read the Result, and ran `ONLY=boxes` in the cloud (the hint tag carries text): **all clear**, 178 s on desktop.  With 1 and 2 regions the plain box still comes out after each stamp and hand-off; with 3 regions no box comes out on its own, the hint shows, a Cooler or plain box tile lands on the bench, a tile springs back with no APPROVED order, and an order with no box scores "Not packed."

- **Screenshots** (made here): the phone's empty bench with "Get a box from the computer!", a box tile mid-drag (the tag sits on the bench, so on a phone it also marks where to drop), and the box landed with the belt's tip back; the desktop tag under the computer.
- **Calls 1 to 6 stand.**  Call 2 (the tag stays up while the menu is open) helps on the phone, where it marks the drop spot.  Call 4 (no highlight on the bench while a tile is held over it): fine for now; if testers miss the bench, a glow there is a small follow-up.
- **The flaky Gnafrica log check** (10 tries missed about 1 in 27, now 20): fine.
- **The refused pull before the commit:** harmless (the push fast-forwarded).  CLAUDE.md's "pull before starting" is the pull that matters.
- **Release note:** checked against releases/README.md.  New only, 640 characters.  Fine as written.
