# Work order: Packing Line 3c, the cooler, the box row, and "Wrong box" (v0.1)

**Status:** Approved
**Written by:** Claudia, 2026-12-09.  **Approved by:** Nathan, 2026-12-09 ("approved!")
**Model:** Opus 5.5

## Goal

From 3 unlocked regions, the player picks the box.  The top of the supplies menu's Packing tab gets a row of box tiles, the plain box and the cooler (the temperature-controlled box), and a box tile dragged onto the open box swaps it, with everything on and in it moving over.  A Gnafrica package needs the cooler, and every other package needs the plain box; the wrong one scores ❌ "Wrong box" both ways.  The cooler wears the box face v0.3 layout drawn for it.  Built so Slanic's water-resistant box and Shen Shin's wooden box later add a config entry each.  With 1 or 2 regions nothing changes.  Still debug only until 3e.

## Nathan's words and decisions

- Gnafrica's design calls (Claudia's drafts, approved 2026-12-09: "all look good."), `docs/DESIGNS.md`, "Gnafrica":
    - **4.** The box choice sits at the top of the Packing tab, with no fifth tab: a row of box tiles, plain and the cooler from 3 regions (Slanic and Shen Shin add theirs later).  The bench box always comes out plain; dragging a box tile onto the open box swaps it, and everything inside moves over.  A closed box shakes it off.
    - **5.** The wrong box scores ❌ both ways ("Wrong box"): a Gnafrica package in a plain box, or a cooler sent anywhere else.
- The complications table (`docs/DESIGNS.md`): the temperature-controlled box is for Gnafrica and Gnonmoon; the water-resistant box for Slanic, Slaanilok, and Gnufoundland; the wooden box for Shen Shin.
- The box face (approved v0.3, 2026-11-23): planned for the most crowded box, a Gnonmoon cooler.  `tools/mocks/box_face_mock.py` holds the cooler's numbers.
- The cooler art is approved (production checklist 11, 2026-11-15): closed cream-and-blue cooler with a brass temperature unit; open with the lid removed and the blue insulated cavity showing.
- **Claudia's drafts, approved by Nathan with this order:** the tile names, the reason's place in the order, the Rules tab line, the two log lines, the cooler's size on screen, and a second drop of the same box (all marked "draft" below).

## Read first

- `CLAUDE.md`, then `docs/DESIGNS.md`: "Gnafrica," the complications table, "The box face," "Correct supplies," and "Warning stamps."
- Work orders 1i (inside supplies), 1j (stickers, the box face slots), 1o (the shipping label), 2f (warning stamps and their slots), 2i (the supplies menu's tabs), and 3a with 3a.1.
- `tools/mocks/box_face_mock.py` and its picture, `docs/art-style/references/box-face-mock-v0.3.png`.  `FACE['temp']` is the cooler's front face as fractions of its tightly cropped art (10 to 90% across, 48 to 86% down), and `L['temp']` its layout as fractions of the box's width: the one gap `m` 0.035, the region stamp `rs` 0.085, the handling stickers `hs` 0.075 with `gap` 0.015, the label `lw` 0.40 centered at `ly` 0.625 down.  The mock squashes the cooler's art to a square, so read its fractions against the art's own width and height.
- `CONFIG.shipping.pack` in `js/config.js`: `boxOpen`, `boxClosed`, `label`, `mark`, `addr`, `inside`, `stickers`, `warn`, `supplies`, `chart`, and `multi`; `score.reasons` and `order`; `log.packing`.
- The art masters: `art-masters/packing-line/10-13-boxes/box_temp_closed.png` and `box_temp_open.png`.

**Claudia's measurements (alpha over 40, on the 1254 px masters):** the plain box closed is 907 x 917 (x 173 to 1079, y 166 to 1082); the cooler closed is 982 x 1044 (x 136 to 1117, y 109 to 1152), 1.063 tall to wide; the cooler open is 982 x 878 (y 275 to 1152), its lid gone.

## Do

1. `git pull` in `/srv/GW/Gnomeworks`.
2. **Game copies** with `tools/art.py`: `assets/packing/box_temp_closed.webp` and `box_temp_open.webp`, made the way the plain box's were.  Record sizes and commands in `docs/ASSETS.md`.
3. **Box types in config** (for example `pack.boxes`): a list, each with an id, a tile name, its open and closed pictures, its face numbers, its placement numbers, and the regions that need it.  The plain box comes first and is right for every region no other box claims.  The cooler: tile name **"Cooler"** (draft; the plain box's tile reads **"Plain box"**, draft), regions `gnafrica` and `gnonmoon` (Gnonmoon's orders only come once it unlocks), `from` 3 regions.  The existing plain box numbers (`boxOpen`, `boxClosed`, `label`, `mark`, `addr.place`, the `inside` spots, the `stickers` and `warn` slots, the `+N` badge) move into the plain entry, every number unchanged.
4. **The cooler on screen** (draft): drawn at the plain box's width with its own proportions, about 6% taller, bottoms level, centered on the same spot, on the bench, in the hand, and on the stack.  Its tap and drop targets follow its shape.  If it reads too big or too small beside the plain box, report it as a call with your pick.
5. **The cooler's face**, from box face v0.3 (`FACE['temp']`, `L['temp']`), in % of its canvas the way the plain box's numbers are:
    - the region stamp in its postage corner (top right of the face, the one gap `m` in from the top and right, `rs` wide);
    - FRAGILE and HEAVY in the face's upper left (`hs` wide, `gap` between, tops level with the stamp's);
    - the SHARP and ELECTRONICS stamps in the face's lower right at FRAGILE's size and gap, by 2f's one-gap rule;
    - the shipping label centered, `lw` wide, its center `ly` down the box, its three lines fitting the longest town name in `js/destinations.js` with 1o's shrink rule.
    - Report anything that crowds or overlaps on the cooler's smaller face as a call.
6. **The open cooler:** the item picture (the last in, with its `+N` badge and tag icon, 3a), and the peanut and bubble wrap pictures, placed in its blue cavity the way the plain box shows them in its opening.  The item picture stays the tap target for the box contents screen.
7. **The box row.**  From 3 regions, the Packing tab shows a row of box tiles above the inside supplies: every box type whose `from` is reached, plain first, each with its closed picture and name.  On a 390 px phone the Packing tab shows both rows with no scrolling.
    - A box tile dragged onto the **open** bench box swaps it: the box takes the new type, and everything in and on it moves over (items in their order, inside supplies, and any stickers, warning stamps, or region stamp from before it was reopened).  A short pat, as when a supply goes in.
    - Onto a **closed** box: the box shakes it off (`shake`), as a junk item on a closed box does.
    - Onto a box that is already that type: nothing changes (draft).
    - The bench box always comes out plain.  A handed-over box keeps its type on the stack and on the record.
8. **Scoring, from 3 regions.**  A row whose box type is wrong for its order's region scores **"Wrong box"** at the region's `wrong` amount: a Gnafrica order in a plain box, or a cooler on any order from a region the cooler does not list.  "Wrong box" goes in the main-reason order right after "Missing item," before "No peanuts" (draft: the box is the first thing packed).  TNP trips and glitter fakes score as today, whatever the box.  With 1 or 2 regions there is no "Wrong box."
9. **The Rules tab**, from 3 regions, one more line after the warning stamps line, with a small picture of the cooler: **"Shipping to Gnafrica?  Use the cooler."** (draft).  Built from the box list, so Slanic's line can follow the same way.
10. **The Shipping Log:** two packing lines for "Wrong box" (drafts):
    - a Gnafrica order in a plain box: `'The plain box baked in the Gnafrican sun.  Everything inside came out warm.'`
    - a cooler sent anywhere else: `'{town} got a cooler they never needed.  They use it for picnics now.'`
    - Add both to `docs/lore/shipping-log-v0.1.md` (v0.4).
11. **The saved last shift** keeps each row's box type; old saves without it load as plain.  Test hooks report each box's type, and a test hook can set the bench box's type.
12. Every number and word in `js/config.js`.  Bump `GW.VERSION` to `v0.2.0-draft.114`, run `node tools/stamp.js`, add a `CHANGELOG.md` entry, update `docs/ARCHITECTURE.md` and `docs/ASSETS.md`, mark the cooler's integration in `docs/art-style/PACKING-LINE-PRODUCTION-CHECKLIST.md`, and write the version's Discord release note in `docs/releases/` (minor; nothing changes in play yet; no debug tools named).
13. **Smoke test:** a new pass, `boxes`, and the full run.
    - With 1 and 2 regions: no box row, no "Wrong box," and the plain box everywhere, as at draft.113.
    - With 3 regions: the Packing tab shows Plain box and Cooler above the supplies (no scrolling on the phone); the cooler swaps onto an open box with its items in order, its supplies, and any stickers and stamps kept; a closed box shakes it off; the same type twice changes nothing; the next bench box comes out plain.
    - Scoring at 3 regions: a Gnafrica order in the cooler scores right (15), in a plain box "Wrong box"; a Gnomerica order in the cooler "Wrong box"; a TNP row scores as today in either box.
    - The cooler's face: the stamp, FRAGILE and HEAVY, both warning stamps, and the label inside the face with nothing overlapping, on both layouts; the longest town name fits its label line.
    - An old save's `lastShift` with no box types opens in the Shipping Log.
14. **Screenshots** into `tools/out/`, both layouts, Day, at 3 regions: the Packing tab with the box row; the open cooler with three items (`+2`), peanuts, and bubble wrap; a closed cooler with everything on it (a Gnafrica stamp, FRAGILE and HEAVY, SHARP and ELECTRONICS, the label) beside a plain box with the same, and a close-up of it next to the v0.3 mock; the cooler on the stack; a report card with "Wrong box"; and the Rules tab.  List them in the Result.
15. In the Result, record how long the build took and how much was the smoke test, list any call you made (with your pick), and paste the release note.  Stop any background shell before writing it (`docs/ENVIRONMENT.md`).
16. Fill in the Result, set Status to Done, commit, and push.

## Do not

- Add the water-resistant or wooden boxes, or their regions.
- Build Gnafrica's rule page or road lines (3d), or the real unlock and the count restart (3e).
- Score the packing order (Slanic).
- Change anything with 1 or 2 regions unlocked.
- Install anything.

## Done when

- With 3 regions (debug), the Packing tab has the box row, the cooler swaps onto an open box with everything kept, it draws right open and closed with the v0.3 face, and "Wrong box" scores both ways.
- With 1 or 2 regions, the Packing Line plays exactly as at draft.113.
- The smoke test passes, the screenshots exist, and the release note is in `docs/releases/`.

## Result (filled in by Claude Code)
