# Work order: Packing Line 2c, safety stickers, and the phone slip and label fixes (v0.1)

**Status:** Reviewed
**Written by:** Claudia, 2026-12-07.  **Approved by:** Nathan, 2026-12-07 ("Approved! ready to continue.")
**Model:** Opus 5.5

## Goal

Gnohio's rule.  From two unlocked regions, every slip prints how many safety stickers its box needs (5 to 10), the supplies menu gets a Safety stickers tile, and the count on the box must match exactly.  Two phone layout problems found in the 2a review are fixed here, since this order works on the slip and the box face anyway.  The real unlock stays off, so the rule shows only after the debug bar's "Unlock next region."  Still hidden behind `?ship=1`.

## Nathan's words and decisions (2026-12-07)

- Gnohio drafts 2 and 3: "I like these.  These are all approved."  The safety sticker count (5 to 10) is printed on the slip; one drag puts the first sticker on, then each tap adds one.
- The details, Claudia's draft, approved by Nathan ("Approved."): the count must be exact (too few or too many is "Wrong sticker count," none is "No safety stickers"); the first sticker goes on by dragging the Safety stickers tile onto a closed box; each tap on that tile then adds one to the box on the bench; the tile shows how many are on the box; a small minus button on the tile peels one off; a tap on the box still reopens it.
- The complications table (2026-11-04): Gnohio adds safety stickers, 5 to 10 per box, on every package.
- The box face (approved v0.3, 2026-11-23): safety stickers in the lower right, in tidy rows of 5 like a strip of postage.  "Tiny stickers are fine."
- Gnohio's shipping log lines: approved by Nathan 2026-12-07 ("Approved.").
- Full design: `docs/DESIGNS.md`, "Gnohio" and "Safety stickers, the details."

## Read first

- `CLAUDE.md`, then `docs/DESIGNS.md`: "Gnohio," "Safety stickers, the details," "The box face," and "Correct supplies: Gnomerica's rule" (how FRAGILE and HEAVY work).
- The 1j (FRAGILE and HEAVY), 1i (the Packing Rules bar and the report card's reasons), 1o (the label), 2a, and 2b orders and their Results, including Claudia's 2a and 2b reviews.
- The box face mock and its numbers: `docs/art-style/references/box-face-mock-v0.3.png` and `tools/mocks/box_face_mock.py` (plain box: safety stickers 6.5% of the box's width, the same gap as the other corners, rows of 5).
- The sticker pool: `art-masters/packing-line/15-16-hazard-stamps/`, hazard 03 to 08 and 10 to 19 (16 designs).  01 and 02 are FRAGILE and HEAVY, and 09 is the Soft tag's picture, so those three stay out of the pool.
- The approved log lines: `docs/lore/shipping-log-gnohio-v0.1.md`.

## Do

1. `git pull` in `/srv/GW/Gnomeworks`.
2. **When the rule is on:** from 2 unlocked regions (a config number, for example `safety.from: 2`), on every box from every region.  With 1 region nothing in this order shows, and the Packing Line plays as it does at draft.103.
3. **Game copies** of the 16 pool stickers with `tools/art.py`, the way FRAGILE and HEAVY were made (1j), in `assets/packing/`.  Record sizes and commands in `docs/ASSETS.md`.
4. **The count on the slip.**  Each order gets a count from 5 to 10, picked evenly (`safety.count: [5, 10]`), kept for the trip.  The slip shows it in the lower right space the stamp corner left (2a): a red **SAFETY STICKERS** label like SHIP TO and ITEM, with the count and a small sticker picture, on the board and full size.  The slip's spoken label adds the count.  It must read on the phone's small board slip.
5. **The tile.**  The supplies menu's Stickers section gets a **Safety stickers** tile after FRAGILE and HEAVY (its picture: three pool stickers slightly overlapped, drawn in code, no new art).
    - Dragging it onto a closed box puts one sticker on.  Onto an open box, it shakes the box, like FRAGILE.
    - Once the bench box has at least one, each tap on the tile adds one more, up to 10.  Past 10, or with no closed box on the bench, the tap only shakes the box.  With none on the box, a tap only shows the tile picked up, as every tile does today.
    - The tile shows the number on the bench box (a small badge), and a small **minus** button on it peels the last one off.  Both must be easy to hit with a finger on a 390 px phone.
    - Words in config.
6. **On the box.**  Each sticker draws a design from the pool at random (kept with the box, so a reload or reopening shows the same ones), in the box face's lower right, in rows of 5 from the bottom right, per box face v0.3.  They show only while the box is closed and stay on when it is reopened, like FRAGILE and HEAVY.  Each one goes on with the soft pat FRAGILE uses.  The label may cover them, as the box face allows.
7. **Scoring.**  The right count is right.  None scores **"No safety stickers,"** and any other count scores **"Wrong sticker count,"** each at the region's `wrong` amount like every other miss.  Main-reason order: Not packed, Wrong item, No peanuts, No bubble wrap, No FRAGILE, No HEAVY, No safety stickers, Wrong sticker count, No stamp, Wrong stamp.  Elf trips score as they do today.
8. **The Packing Rules bar** adds a line from 2 regions, with the sticker picture: "Safety stickers: exactly as many as the slip says" (draft wording, Claude Code may tighten it).  It follows the same open and minimize rules as the rest of the bar.
9. **The shipping log:** the two approved packing lines from `docs/lore/shipping-log-gnohio-v0.1.md` go into `CONFIG.shipping.log`, from 2 regions: "Safety stickers right" when the count matches, "Safety stickers missing or wrong" otherwise.  The road lines wait for 2d.
10. **The phone fixes from the 2a review:**
    - On the phone's small board slip, the red "SHIP TO" overlaps the top of the town line.  Give them their own space so they never touch, with one region and with two, at the longest town name ("Grit Spit and Fellers").
    - On the phone's box label, the long town line loses its top edge.  Show the whole line, shrinking it to fit as it does now.
11. **Gnohio driver height (Claudia's 2b review, approved by Nathan with this order, 2026-12-07):** set `fleet.gnohio.driver.scale` to **1.08** so he reads slightly taller than Gnomerica's driver.  The hand tag follows on its own.
12. Every number and word in `js/config.js`.  Bump `GW.VERSION` to the next draft number, run `node tools/stamp.js`, add a `CHANGELOG.md` entry, update `docs/ARCHITECTURE.md` and `docs/ASSETS.md`, and update `tools/smoke-test.js`:
    - With `regions` 1: no count on any slip, no Safety stickers tile, no new rule line, and scoring as today.
    - With `regions` 2: every slip shows a count from 5 to 10 (and its spoken label says it); a drag puts one on; taps on the tile add up to 10 and no further; the badge follows; minus peels one; a tap on the box still reopens it, and the stickers are still there when it closes; an open box shakes off a drag.
    - Scoring at `regions` 2: the right count scores right; none scores "No safety stickers"; one too few and one too many each score "Wrong sticker count"; the report card shows the main reason in the new order.
    - The log's two sticker lines show only when their condition is true.
    - The phone small slip's "SHIP TO" and town line do not overlap, and the phone label's town line is not clipped, at the longest town name.
    - Run it.
13. **Screenshots** into `tools/out/`, both layouts, Day, at `regions` 2: the board with counts, a slip full size, the menu with the tile and its badge, a closed box with 5, 7, and 10 stickers (with the label on top), a report card with "Wrong sticker count," and 4x close-ups of the phone small slip and the phone label at the longest town name.  List them in the Result.
14. In the Result, record how long the build took, and note how much of it was the smoke test.
15. Fill in the Result, set Status to Done, commit, and push.

## Do not

- Write Gnohio's tutorial page, put in Gnohio's road lines, or turn on the real unlock (2d and 2e).
- Change FRAGILE, HEAVY, the stamps, the box face's other corners, or any region's truck placement.
- Start the supplies menu layout pass (it comes with or right after 2c as its own order); note in the Result how the menu fits on a phone with the new tile.
- Install anything.

## Done when

- With two regions unlocked through the test button, every slip asks for 5 to 10 safety stickers, the player can put on, add, and peel stickers from the tile, and only the exact count scores right.
- The phone's small slip and box label read cleanly at the longest town name.
- With one region, the Packing Line plays exactly as it does at draft.103 (apart from the two phone fixes).
- The smoke test passes and the screenshots exist.

## Result (filled in by Claude Code)

Built by Claude Code (Opus 5.5) on Nathan's machine, 2026-12-07, as **v0.2.0-draft.104**.  **Build time:** about 90 minutes, 22:12 to 23:42 CST.  The smoke test took about 60 minutes of that: two full runs (about 12.5 minutes each; the first caught the 2a and 2b checks failing, below) and four shorter runs of just the new or affected checks (3 to 10 minutes each).  Coding, art, and docs took the other 30.

**Game copies** (`assets/packing/`, commands in `docs/ASSETS.md`): `safety_03` to `safety_08` and `safety_10` to `safety_19`, 16 files, 88 to 101 x 128, 6 to 7 KB each, made the way FRAGILE and HEAVY were (`art.py sheet --keep-shape --size 128 --pad 0`, cropped tight).  Hazard 01, 02, and 09 stay out of the pool.  Checklist 16 updated.

**What was built** (all numbers and words in `CONFIG.shipping.pack.safety`, `slip.safety`, `score`, `pack.chart`, and `log`):

- **The rule:** `safety.from: 2`.  From 2 unlocked regions every order (GRIP, glitter fake, and elf) gets a count picked evenly from `safety.count: [5, 10]`, kept for the trip.  With 1 region nothing in this order shows.
- **The slip:** a red SAFETY STICKERS label (on two lines), the count in big bold type, and a small sticker (`safety_06`, the snowflake), in the lower right space the stamp corner left, on the board and full size.  The spoken label adds "7 safety stickers".  On the phone's small board slip the count is about 4 CSS px tall (12 device px at 3x) and reads in the close-up.
- **The tile:** Safety stickers, after FRAGILE and HEAVY, its picture three pool stickers (03, 05, 06) slightly overlapped and turned, drawn in code; the drag ghost shows the same.  A drag onto a closed box puts one on, an open box shakes.  With at least one on, each tap adds one up to 10; past 10, or with the box open, a tap shakes.  With none on, a tap only shows the tile picked up.  A red badge in the tile's top right corner shows the count on the bench box.  The minus is a 52 x 32 px pill button under the tile's name and peels the last one off a closed box (an open box shakes).  Badge and minus hide at 0; the minus keeps its space, so the tile does not jump when the first one goes on.
- **On the box:** each sticker is a random pool design, none twice on one box (16 designs, at most 10 stickers), kept with the box, so reopening, closing, a layout change, and the stack all show the same ones.  Box face v0.3 numbers: 6.5% of the box's width, the stamp's 4.5% gap from the face's right and bottom, 2% between, rows of 5.  They draw under the label, only while the box is closed, with FRAGILE's press, jolt, and pat.  Measured against the label at 10 stickers, the top row clears the label by about 9 px of the 400 px canvas, so the label does not cover them on the plain box.
- **Scoring:** the exact count is right; none is "No safety stickers", any other count "Wrong sticker count", at the region's `wrong`.  The main-reason order is the order's list.  Elf trips are unchanged.
- **Packing Rules bar:** from 2 regions, a fifth line with the snowflake sticker: "Safety stickers: exactly as many as the slip says."  It follows the bar's open and minimize rules.
- **Shipping log:** the two approved lines (`safetyRight`, `safetyWrong`), each only when true.  The road lines wait for 2d.
- **Phone fixes:** the small slip's SHIP TO gets 0.9% of the slip's height below it, so its letters end above the town's (measured gap 0.42 of the town's font size, both layouts, 1 and 2 regions).  Each label line gets `padding-top: .3em` inside its clip, so the long town line keeps its top edge.  The line's bottom stays on its ruled line, and the shrink-to-fit still works.
- **Gnohio's driver:** `fleet.gnohio.driver.scale` 1.08.  The elf grows with him, since his scale is of the driver's height, so his hat tip still meets the driver's hat top.  The hand tag follows on its own.

**Smoke test:** `node tools/smoke-test.js` passes ("All clear", desktop and phone).  The new `safetyCheck` runs on both layouts:

- regions 1: 60 dealt orders with no count, no count on the slip or in its spoken label, no tile, 4 rule lines, and a right box scores right.
- regions 2: 60 dealt orders all from 5 to 10, both ends seen.  Every board slip shows and says its count, and the open slip shows it too.  A drag onto an open box shakes and puts none on.  A tap with none on does nothing.  A drag onto the closed box puts one on, with badge 1 and the minus showing (at least 44 x 30 px).  11 more taps stop at 10 with badge 10 and 10 different designs.  Minus leaves 9.  A tap on the box reopens it, where the stickers hide and a tap or minus changes nothing.  Closing it shows the same 9 designs, with the bottom row filled first from the right.  The rule's fifth line has the sticker picture.  The Stickers section reads FRAGILE, HEAVY, Safety stickers.
- Scoring with a count of 7: 7 scores the region's `right`.  None scores "No safety stickers".  6 scores "Wrong sticker count".  8 with no stamp scores "Wrong sticker count+No stamp", and the card shows "Wrong sticker count +1".
- The log: 40 logs each through the hand-off's own builder (`GW.ship.testLog()`).  The right line shows only on a right count, the wrong line only on none or a wrong count, and neither shows on an order without a count.
- The phone fixes, at "Grit Spit and Fellers" on every town, 1 region and 2: SHIP TO's letters end above the town line's (glyph measurements from a baseline probe), and the label's town line has room above its letters inside its clip and still fits its width.
- The Gnohio driver's scale is 1.08.
- **Changed in older checks:** `regionOrderCheck` (2a) and `fleetCheck` (2b) pack boxes at 2 regions without stickers, so they now turn the sticker rule off for their run (`pack.safety.from` 99).  Without that they failed with "No safety stickers", as they should.  `safetyCheck` covers the stickers.
- **New for working on one part:** `ONLY=safety,fleet node tools/smoke-test.js` runs just the named checks.  A full run is still what every commit needs.
- **What I did not check:** that the two layout checks would have failed on draft.103's CSS.  The draft.103 close-ups show the overlap, and the draft.104 close-ups show it gone.

**Screenshots** (`tools/out/`, Day, regions 2, every town renamed "Grit Spit and Fellers"; `<l>` is `desktop` or `phone`; each `-closeup` is 4x):

- The board with counts: `2c-<l>-board.png`, `2c-<l>-board-closeup.png`.
- A slip full size: `2c-<l>-slip-open.png`.
- The menu with the tile and its badge (10): `2c-<l>-menu-safety.png`.
- A closed box with 5, 7, and 10 under the label: `2c-<l>-box-5.png`, `-box-7.png`, `-box-10.png`, each with a `-closeup`.
- A report card with "Wrong sticker count": `2c-<l>-card-wrong-count.png`.  It shows the "Wrong sticker count" row of the 6-sticker trip.
- The small slip at the longest town name: `2c-<l>-slip-small-closeup.png` (2 regions) and `2c-<l>-slip-small-1-region-closeup.png` (phone).
- The label at the longest town name: `2c-<l>-label-closeup.png`.

**How the menu fits on a phone:** the Stickers row is now taller, because the minus row stretches FRAGILE and HEAVY to match (about 96 px against the Packing row's 52).  On a 390 px phone the Packing and Stickers sections fill the menu, and Stamps needs a scroll, as it already did.  The pinned PACKING heading still shows over the tiles (already in TASKS).  For the layout pass: the minus could sit beside the badge instead of under the name, which would bring the row back to its old height.

**Calls for Nathan (Claude Code's picks are in place):**

1. **Bottom row first.**  The order says "rows of 5 from the bottom right, per box face v0.3".  The mock draws 7 as a full top row with 2 under it.  I fill the bottom row first, so no sticker jumps up a row when the 6th goes on.  It is a one-line change if you want the mock's look.
2. **No repeated design on one box** while the pool lasts.  They are still picked at random.
3. **The slip and rule picture** is the snowflake sticker (`safety.icon`).  The tile's three are 03, 05, and 06.  I kept the skull, radioactive, and explosive designs out of those pictures, though they stay in the pool.
4. **Reload:** designs are kept with the box through reopening, layout changes, and the stack.  A page reload ends the trip, as before, so nothing from a trip survives a reload.
5. **Minus on an open box shakes** and peels nothing, since the stickers are hidden then, like any outside mark.

Nothing was installed.  FRAGILE, HEAVY, the stamps, the other box face corners, truck placement, the unlock, the tutorial, and the road lines are unchanged.


## Review (Claudia, 2026-12-08)

Accepted, with one fix carried into 2d.  Pulled draft.104, read the diff, ran the full smoke test in the cloud, and checked the cloud run's 2c screenshots and close-ups.

- The slip count, the tile (drag, tap, badge, minus), the boxes with 5, 7, and 10, the scoring order, the rules line, and the two log lines all match the order.  The friendly tile and slip pictures were a good call for a kid's game.
- **The smoke test fails in the cloud on the phone, with two regions:** "SHIP TO" overlaps the town line by 0.36 px on all three small slips, and the label's town line comes up 0.07 px short ("room": -0.068) on "Grit Spit and Fellers."  It passes on Nathan's machine because the fonts differ: the game's font stack starts with Palatino, and each machine falls back to a different face (the cloud lands on Gelasio, a Georgia match).  Real phones differ more again (iPhones have Palatino; most Android phones fall back to Noto Serif).  A fit that clears by a fraction of a pixel on one machine will touch on others.  **Ruling:** 2d gives both a real margin (at least 2 px on the 390 px phone, in this cloud's fonts and on Nathan's machine) and makes the two checks test for that margin, so they no longer pass by a hair.
- **Call 1 (bottom row first): Claude Code's pick stands,** so no sticker jumps up a row when the sixth goes on.  It differs from the box face mock (7 as a full top row with 2 under it); Nathan can flip it to the mock's look with one line.
- **Calls 2 to 4 stand:** no design repeats on one box; the snowflake on the tile and slip, with the skull, radioactive, and explosive designs kept to the box; the minus on an open box only shakes it.
- **The supplies menu** (the minus row makes Stickers about 96 px tall on the phone): the minus moves beside the badge in the menu layout pass after 2e.
- **`ONLY=` for the smoke test** is a good addition; the full run still goes before every commit.
