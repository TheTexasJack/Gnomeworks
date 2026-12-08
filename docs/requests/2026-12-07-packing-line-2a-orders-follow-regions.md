# Work order: Packing Line 2a, orders, stamps, the slip, the label, and scoring follow the unlocked regions (v0.1)

**Status:** Reviewed
**Written by:** Claudia, 2026-12-07.  **Approved by:** Nathan, 2026-12-07 ("it's approved!")
**Model:** Opus 5.5

## Goal

The first Gnohio order.  When more than one region is unlocked, the order board deals orders from every unlocked region, the supplies menu holds every unlocked region's stamp, slips show the town only, the box label's region line follows the player's stamp, and each region scores its own amount.  The real unlock stays off, so only the debug bar's "Unlock next region" shows any of this.  Drivers and trucks stay Gnomerica's until 2b.  Still hidden behind `?ship=1`.

## Nathan's words and decisions (2026-12-07)

- The shipping lane covers all ten regions: "lets get through all the areas, not just the inner island."
- The Gnohio drafts: "I like these.  These are all approved."  Full list in `docs/DESIGNS.md`, "Gnohio."  This order builds number 1 (town-only slips, the label's region line from the stamp).  Number 4 (Gnohio orders stay at 1 item) needs no change.
- Drivers carry orders for everything unlocked so far (2026-11-23): "a driver can do jobs for everything unlocked so far."

## Read first

- `CLAUDE.md`, then `docs/DESIGNS.md`: "Gnohio," "Purchase orders and the order board," and "The map in the room and region unlocks" ("Drivers and their orders").
- The 1c-2 (order board), 1h (order counts), 1o (shipping label), and 1r (regions and the test button) orders and their Results.
- `js/shipping.js`, `js/regions.js`, `js/destinations.js`, and `CONFIG.shipping` in `js/config.js` (`orders.region`, `supplies.stamps`, `scoring.regions`, `log.road`).
- Destinations per region today: Gnomerica 15, Gnohio 11, Gnafrica 4, Slanic 9, Gno Dao Cradle 6, Gni 1, Slaanilok 2, Shen Shin 1, Gnufoundland 4, Gnonmoon 0 (a lore gap Claudia fixes before the Gnonmoon build).

## Do

1. `git pull` in `/srv/GW/Gnomeworks`.
2. **Orders from every unlocked region.**  The unlocked regions are the first `regions` (the save's count) in `GW.DESTINATIONS.regions` order.  Each order picks one of them at random, evenly, skipping any region with no destinations, then a place in that region, then its item and count by the existing randomizer (that place's Factory Imports plus Bathroom, piles over 1, the 1h counts).  Evenly by region, so Gni's one town turns up as often as Gnomerica's fifteen (Claudia's draft, approved by Nathan with this order, 2026-12-07).  This replaces the fixed `orders.region`.  GRIP trips, glitter fakes, and TNP trips all use it.  With `regions` at 1, every order is Gnomerica's, as today.
3. **Stamps.**  The supplies menu's Stamps section holds every unlocked region's stamp, in the unlock order, built from the save's count in place of the fixed `['gnomerica']`.  Wrong stamp scoring works as it does today.
4. **Town-only slips.**  From 2 unlocked regions (a config number, for example `slip.townOnlyFrom: 2`), slips show the town only: no region name and no region stamp corner, on the board and full size.  The slip's spoken label drops the region too.  With 1, slips are as they are today.
5. **The label's region line follows the stamp.**  From the same count, the shipping label's region line shows the region of the stamp on the box, and stays blank while the box has no stamp.  A different stamp changes it.  The town line and "via GRIP" do not change.  With 1, the label is as it is today.
6. **Scoring by region.**  Each region's right and wrong amounts live in `scoring.regions`.  Add Gnohio: right 12, wrong 3 (Claudia's draft numbers, approved by Nathan with this order, 2026-12-07).  Any region without its own entry uses Gnomerica's, as the code does now.
7. **The shipping log.**  Road lines come from the box's region plus the general lines, as built in 1o.  Gnohio has no lines of its own yet (they come in 2d), so a Gnohio box draws only the general lines.  Make sure that works with no error and no repeats.
8. **What does not change:** drivers and trucks (Gnomerica's on every trip until 2b), `liveUnlock` (stays false), the tutorial, the report card's rows (they already show the town), and safety stickers (2c).
9. Every number and word in `js/config.js`.  Bump `GW.VERSION` to the next draft number, run `node tools/stamp.js`, add a `CHANGELOG.md` entry, update `docs/ARCHITECTURE.md`, and update `tools/smoke-test.js`:
    - With `regions` 1: every order is Gnomerica's, slips show the region and the stamp corner, the menu holds one stamp, and the label reads as today.
    - With `regions` 2 (through the test button or the save): over 60 dealt orders both regions appear, slips show the town only (no region name, no stamp corner, nothing about the region in the spoken label), the menu holds both stamps, the label's region line is blank until a stamp goes on and then names that stamp's region, a Gnohio order stamped Gnomerica scores "Wrong stamp," and a Gnohio order stamped Gnohio scores right with Gnohio's 12.
    - With `regions` 10: no order ever comes from a region with no destinations.
    - Run it.
10. **Screenshots** into `tools/out/`, both layouts, Day, at `regions` 2: the order board with town-only slips, one slip full size, a closed box with its label's region line blank, the same box stamped Gnohio, and the supplies menu's two stamps.  Stress the longest town name, "Grit Spit and Fellers," on the slip and the label.  List them in the Result.
11. In the Result, record how long the build took.
12. Fill in the Result, set Status to Done, commit, and push.

## Do not

- Add Gnohio's truck, driver, fake truck, or elf, or change how drivers are picked (2b).
- Turn on `liveUnlock`, or change the unlock card or the map pictures.
- Build safety stickers, the sticker count on the slip, Gnohio's tutorial page, or Gnohio's log lines.
- Install anything.

## Done when

- With two regions unlocked through the test button, a shift deals orders from both, the slips name only the town, both stamps work, the label's region line follows the stamp, and Gnohio orders score their own amount.
- With one region, the Packing Line plays exactly as it does at draft.101.
- The smoke test passes and the screenshots exist.

## Result (filled in by Claude Code)

**Built:** v0.2.0-draft.102, 2026-12-07, by Claude Code (Opus 5.5) on Nathan's machine.  **Build time:** about 40 minutes (20:25 to 21:05 CST), reading through push.

**What was built**

- **Orders from every unlocked region** (`js/shipping.js`, `pickAnyOrder()`): the unlocked regions are the first `GW.regions.count()` of `GW.DESTINATIONS.regions`.  Each order shuffles the unlocked regions that have destinations and tries them in that order, so each one comes first equally often (Gni's one town as often as Gnomerica's fifteen).  A place in that region and its item and count come from the existing randomizer.  If the chosen region's places want nothing the shelf can spare, the next region in the shuffle is tried, so a board only comes up short when no unlocked region can be filled.  `CONFIG.shipping.orders.region` is gone.  GRIP trips, glitter fakes, and elf trips all go through `makeOrders()`, so they all use it.
- **Stamps:** the Stamps section is built from the unlocked regions in the unlock order; `pack.stamps` is gone.  Wrong stamp scoring is unchanged (the box's stamp against the order's region).
- **Town-only slips:** `CONFIG.shipping.slip.townOnlyFrom: 2`.  From 2 regions the slip has no `.slip-region` line, no `.slip-stamp` corner, and no region in its `aria-label`, on the board and full size.  With 1 region, slips are as before.
- **The label's region line:** from the same count, `addrText(el, order, stamp)` puts the region of the box's stamp on the region line, blank with no stamp; a different stamp changes it.  The town line and "via GRIP" are unchanged.  The label's spoken text skips the blank line.
- **Scoring:** `score.regions.gnohio: { right: 12, wrong: 3 }`.  A region with no entry scores as Gnomerica (the first region in `GW.DESTINATIONS.regions`; the fallback used to read `orders.region`).
- **The shipping log:** unchanged code.  `log.road` has no `gnohio` key, so a Gnohio box draws from the general lines only.  The smoke test checks a Gnohio log for no error, no repeated line, and at least one general road line.
- **Unchanged:** drivers and trucks, `liveUnlock` (false), the tutorial, the report card, safety stickers.
- **Docs:** `CHANGELOG.md`, `docs/ARCHITECTURE.md`, `docs/HANDOFF.md`, `docs/TASKS.md`, and the header comments in `js/shipping.js` and `js/regions.js`.  New test hook `GW.ship.testDeal()` (deals one board's orders without showing them).

**Smoke test:** `node tools/smoke-test.js` passes ("All clear").  The new `regionOrderCheck` runs in both layouts:

- regions 1: 60 dealt orders all Gnomerica's; board slips have the region, the stamp corner, and ", Gnomerica" in the spoken label; the menu holds only `stamp:gnomerica`.  (packCheck still checks the label reads `town|Gnomerica|via GRIP`.)
- regions 2, through the test button: 60 dealt orders come from both regions; board and open slips have no region name, no stamp corner, and no region in the spoken label; the menu holds `stamp:gnomerica,stamp:gnohio`; the label reads `Grit Spit and Fellers||via GRIP` unstamped and names the region of whichever stamp went on last (another stamp first, then the one under test); a Gnohio order stamped Gnomerica scores -3 "Wrong stamp" and one stamped Gnohio scores +12.
- regions 10: 300 dealt orders come from the 9 regions with destinations, never Gnonmoon.
- regionCheck's old "orders stay Gnomerica only at 10 regions" check now checks that no order comes from Gnonmoon.

**Screenshots** (`tools/out/`, Day, regions 2, every Gnohio town renamed "Grit Spit and Fellers"; each `-closeup` is a 4x crop):

- `2a-desktop-board.png`, `2a-desktop-board-closeup.png`, `2a-phone-board.png`, `2a-phone-board-closeup.png`: the order board with a town-only slip.
- `2a-desktop-slip-open.png`, `2a-phone-slip-open.png`: the slip full size.
- `2a-desktop-box-unstamped.png`, `2a-desktop-box-unstamped-closeup.png`, `2a-phone-box-unstamped.png`, `2a-phone-box-unstamped-closeup.png`: the closed box, region line blank.
- `2a-desktop-box-stamped-gnohio.png`, `2a-desktop-box-stamped-gnohio-closeup.png`, `2a-phone-box-stamped-gnohio.png`, `2a-phone-box-stamped-gnohio-closeup.png`: the same box stamped Gnohio, region line "Gnohio."
- `2a-desktop-menu-stamps.png`, `2a-phone-menu-stamps.png`: the supplies menu with both stamps.

The test shifts use one order a board so that only Gnohio's order is scored.  The board screenshots show one slip for the same reason.

**Notes for Nathan and Claudia**

- **Seen in the phone close-ups, not caused by this order:** on the small board slip, the red "SHIP TO" crowds the top of the town line, and on the phone box's label the long town line's top is clipped.  A 3x render (like a real phone) shows the same "SHIP TO" crowding at 1 region, so it was already there before draft.102.  Both are left alone; worth a small polish order if they bother you.
- **Room on town-only slips:** the item line still leaves the stamp corner's space empty on the right.  Nothing overflows.  The item line could be widened into that space later if wanted.
- The 1h counts mean every Gnohio order still asks for 1 item type (Gnohio draft 4); nothing changed there.


## Review (Claudia, 2026-12-07)

Accepted as built.  Pulled draft.102, read the diff, ran the smoke test in the cloud ("All clear," both layouts), and checked the cloud run's own 2a screenshots.

- The region pick, the stamp list, the town-only slip, the stamp-driven label, and the per-region score all match the order.  The regions 10 check proves Gnonmoon is never drawn.
- **Both layout notes confirmed on the phone:** the red "SHIP TO" overlaps the top of the town line on the small board slip, and the label's town line loses its top edge on the long name.  The desktop label is clean.  Both were there before 2a.  **Ruling:** they go into 2c, which reworks the slip (the safety sticker count) and the box face (the safety stickers) anyway.
- **The empty stamp corner on town-only slips:** 2c puts the safety sticker count there (Claudia's draft for 2c).
- **Seen in passing:** the supplies menu's pinned PACKING heading (already in TASKS) shows under "Stickers" on the phone.  With ten stamps and the island supplies still to come, the supplies menu layout pass in TASKS comes with or right after 2c.
