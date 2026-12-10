# Work order: Packing Line 3d.1, players get their own box (v0.1)

**Status:** Approved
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
