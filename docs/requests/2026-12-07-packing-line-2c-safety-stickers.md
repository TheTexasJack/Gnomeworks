# Work order: Packing Line 2c, safety stickers, and the phone slip and label fixes (v0.1)

**Status:** Approved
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

