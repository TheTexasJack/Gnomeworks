# Work order: Packing Line 3c, the cooler, the box row, and "Wrong box" (v0.1)

**Status:** Reviewed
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

Built by Claude Code (Opus 5.5) on Nathan's machine, 2026-12-09, as **v0.2.0-draft.114**.  **Build time:** about 75 minutes, 19:32 to 20:47 CST, of which about 55 minutes were the smoke test running: targeted runs while building (`ONLY=boxes` four times, `pack,warn,tabs,boxes` once, `fleet` twice, `fleet,multi,boxes` once), and three full runs.  The first full run (5 min) stopped on two old checks reading the moved numbers; the second (15 min) found the `fleetCheck` tap below; the third passed: **All clear**, 1013 s.  No background shell is left running.

**Game copies** (`assets/packing/`, commands in `docs/ASSETS.md`): `box_temp_closed` (20 KB) and `box_temp_open` (17 KB), 400x400.  Each master is cropped with Pillow to the square (-51, -20, 1307, 1338), then `art.py resize --height 400`, as the plain box's copies were made.  The 1358 px square puts the cooler's alpha-over-40 width (982 px) at the plain box's (907 of 1254), centered on it, with its bottom (row 1153) on the plain box's bottom line.  Measured on the copies: plain x 55 to 345, y 53 to 346; cooler closed x 55 to 345, y 38 to 346 (290 by 308, 1.062 tall to wide); open y 87 to 346.

**Config** (`CONFIG.shipping.pack.boxes`): a list, plain first.  Each entry: `id`, `name` ("Plain box", "Cooler"), `from` (1, 3), `regions` (none; `gnafrica`, `gnonmoon`), `open`, `closed`, `label`, `mark`, `addr`, `inside` (a spot per supply), `stickers` (slots, width), `warn` (slots, width, height), `badge` (size, at, shift), and the cooler's `rule`.  The plain box's numbers moved in unchanged.  `pack.boxOpen`, `boxClosed`, `label`, `mark`, `addr.place`, `inside[].spot`, `stickers.slots` and `width`, `warn.slots`, `width`, and `height`, and `multi.badge`'s size and spot are gone; the badge keeps its words and colors in `multi.badge`.  New `score.reasons.wrongBox` ("Wrong box"), placed in `score.order` after `missing`.  Two log lines in `log.packing` (`boxMissing`, `boxExtra`).

**The cooler on screen:** every type is a 400 px square canvas standing on the same bottom center, so the cooler is drawn at the plain box's width, about 6% taller, bottoms level, on the bench, in the hand, and on the stack, with no placement code changed.  Its tap and drop areas are that canvas (plus `dropPad`), the same as the plain box, and its art sits inside it.  On screen: 91.6 px canvas on desktop, 112.8 on the phone; 64.2 and 80.2 on the stack.

**The cooler's face** (box face v0.3, `FACE['temp']` and `L['temp']`, read against the art's width 290 and height 308), in % of its canvas:
- stamp `mark` [73.38, 52.81, 6.16, 0]: 24.65 px wide, right edge 305.85 px, top 196 px (the gap `m`, 10.15 px, in from the face's top and right);
- FRAGILE and HEAVY `slots` [[26.26, 49.0], [32.78, 49.0]], `width` 5.44 (21.75 px, gap 4.35 px), tops level with the stamp's;
- SHARP and ELECTRONICS `slots` [[73.74, 73.18], [67.22, 73.18]], `width` 5.44, `height` 7.56 (FRAGILE's size), the corner slot's right edge at 305.85 px and both bottoms `m` above the face's bottom;
- the label `addr` [50, 57.63, 29]: 116 px wide, its center 62.5% down the art.  Its lines shrink by 1o's rule; the longest town by measured width, "North Ham'n'Gnome," fits.

**The open cooler:** the supplies stand on the cavity's white lip, at the plain box's spots scaled to the narrower cavity: `inside` peanuts [38, 37, 24], bubble [62, 37, 29].  The item picture with its tag, "+2" badge, and tap target sits on the cream front: `label` [48, 64, 56].

**The box row:** with more than one reached type, the Packing tab's page starts with a grid of its own (`.ship-box-row`, a thin rule under it) holding a tile per reached type: closed picture and name, `data-supply="box:<id>"`.  It fits with no scrolling at 390 x 844 (and on desktop).  `swapBox(id)` redresses the same box element (`dressBox()`), so its items, supplies, stickers, warning stamps, and region stamp stay, with the supply's pat and thump.  A closed box shakes the tile off.  The same type does nothing and does not glow.  `nextBox()` always starts plain; the record, the stack, and `lastShift` rows keep `box`.  An older save's shipped rows load as `'plain'` (`js/state.js`).

**Scoring:** `wrongBox` when more than one type is reached and a GRIP order's box is not `needBox()` of its region.  TNP trips and fakes are unchanged.

**Rules tab:** "Shipping to Gnafrica?  Use the cooler." with the closed cooler's picture, after the warning stamps line, built from each reached type's `rule`.

**Shipping Log:** both lines in `log.packing`, each shown only when true.  The plain box line also carries `region: 'gnafrica'`, so a Gnonmoon order in a plain box will not say "Gnafrican sun."  Lore file bumped to v0.4.

**Test hooks:** `bench().box`, `packed()[i].box`, `GW.ship.testBox(id)`, `boxTypes()`, `boxChoice()`, `needBox(rid)`.

**Smoke test:** new `boxesCheck` (`ONLY=boxes`, desktop and phone), covering everything in Do 13:
- **1 and 2 regions:** only the plain type, no box tiles, no box rule, plain dressing, a right box scores right in a plain box, and no box log lines.
- **3 regions, the menu:** the tiles in order, the box row above the supplies, and no scrolling on the phone.
- **3 regions, the swap:** everything kept, the cooler pictures, a second Cooler changes nothing, the "+2" badge clear of the tag and the supplies, and a tap on the picture opens the contents screen.
- **3 regions, the face:** both faces checked (the plain box's and the cooler's): every part inside its face, no two parts overlapping by more than 0.5 px, every label line fitting.
- **3 regions, the rest:** a closed box shakes off a box tile; the handed cooler is on the stack and in the record; the next bench box is plain.
- **Scoring:** Gnafrica in the cooler 15; Gnafrica in a plain box −3 "Wrong box"; Gnomerica in the cooler −3 "Wrong box"; Gnomerica in a plain box 10; a TNP trip in either box "Shipped to TNP".
- **Log, Rules, save:** both log lines, only when true; the reason order; the Rules line and its picture; an old save's last shift opens in the Shipping Log; and after a reload its rows load as `plain`.

Existing checks updated: the plain box's numbers are read from `boxes[0]` (`packCheck`, `warnCheck`).  `multiCheck`'s Gnafrica trips drag the Cooler in.  `fleetCheck`'s packing drags the Cooler in for a Gnafrica order, in its own opening of the menu.  `tabsCheck` expects 6 rules at 10 regions.

**Screenshots** (`tools/out/`, Day, 3 regions, `<name>` = `desktop` (1400 x 900) and `phone` (390 x 844)):
- `3c-<name>-packing-tab`: the Packing tab with the box row.
- `3c-<name>-open-cooler` and `-open-cooler-closeup`: three items ("+2"), peanuts, and bubble wrap.
- `3c-<name>-closed-cooler`: a Gnafrica stamp, FRAGILE, HEAVY, SHARP, ELECTRONICS, and the label with the longest town.
- `3c-<name>-closed-cooler-vs-plain-and-mock`: the same box plain and as the cooler with the same marks, beside the v0.3 mock's cooler.
- `3c-<name>-cooler-on-stack`.
- `3c-<name>-card-wrong-box`.
- `3c-<name>-rules-tab`: on the phone, scrolled to its last line.

**Calls for Nathan (my picks are in place):**
- **The cooler's size.**  At the plain box's width and about 6% taller it reads as the same size class, a little taller, beside the plain box and on the stack.  My pick: keep the order's size.
- **The face is tight, as v0.3 drew it.**  FRAGILE and HEAVY end exactly where the label starts, SHARP and ELECTRONICS start exactly where it ends, and the warning stamps sit 0.2 px under the label (on screen: HEAVY to label 0.01 px, ELECTRONICS to label 0.2 px; nothing overlaps).  In the screenshots the face reads cleanly, like the mock.  My pick: keep v0.3's numbers.  A small inset (for example a label at 38%) is the fix if it looks crowded on a phone.
- **The gap `m`** is 3.5% of the width on every side (10.15 px), so the stamp sits one gap in from the top and the right.  The mock's fraction read against the height would put the top gap 0.65 px lower (invisible).
- **The item picture on the open cooler.**  The order reads "placed in its blue cavity the way the plain box shows them in its opening."  The plain box shows the supplies in its opening and the item picture on its front, so the cooler does the same: supplies in the cavity, item on the cream front.  I set it low (center 64%) so the box's middle stays bare to tap, as on the plain box.  At first it sat at 59.5%, and a tap on the middle of the open cooler opened the contents screen instead of closing it (the smoke test caught it).
- **The box row** has no heading, only a thin rule between it and the supplies.
- **On the phone the Rules tab** now scrolls 72 px to reach the cooler's line (it already scrolled for the warning stamps line).  The scroll cue on the housekeeping list would cover it.
- **The cooler's Rules line names only Gnafrica**, by the order's words.  Gnonmoon will need the line widened, and its own plain box log line, when Gnonmoon is built.

**Release note** (`docs/releases/v0.2.0-draft.114.md`):

```
**Gnomeworks v0.2.0-draft.114** (2026-12-09)
Gnafrica's cooler is ready for the Packing Line.  Nothing changes in play yet.

**New**
- A cream-and-blue cooler joins the plain cardboard box.  Once Gnafrica opens, the Packing tab shows a row of boxes above the packing peanuts and bubble wrap.
- Drag the Cooler onto an open box to swap it.  Everything already in it and on it moves over.
- Orders for Gnafrica need the cooler, and every other order needs the plain box.  The wrong one scores ❌ "Wrong box."
- The Packing Rules page gets a new line: "Shipping to Gnafrica?  Use the cooler."
- Two new Shipping Log lines for a box sent in the wrong type.
```

## Review (Claudia, 2026-12-09)

Accepted as built.  Pulled draft.114, read the Result, and ran `ONLY=boxes` in the cloud (the cooler's label carries text, so its fit depends on fonts): **all clear**, 149 s a layout.  "North Ham'n'Gnome" fits the cooler's label on both layouts in the cloud too.

- **Screenshots** (made here): the closed cooler beside the plain box and the v0.3 mock, the open cooler close-up, the phone's Packing tab, the "Wrong box" card, and the cooler on the stack.  The cooler's face matches v0.3's proportions (label about 44% of the cooler's width, stickers about 7%, the same in the mock), nothing overlaps, and the open cooler's item picture, `+2`, and tag read well on the cream front with the supplies in the blue cavity.  Both rows fit the phone's Packing tab.
- **Calls 1 to 3 stand** (the order's size, v0.3's numbers kept, the item picture on the front).  HEAVY ends 0.01 px from the label in the cloud and ELECTRONICS 0.18 px: tight, as v0.3 drew it, and both are pictures, so fonts cannot push them into each other.
- **Call 4 (the phone's Rules tab scrolls 72 px to the cooler's line):** a real gap now.  Two of the rules a player most needs to look up, Gnohio's and Gnafrica's, sit below the fold on a phone with no sign there is more.  Claudia's pick: pull the housekeeping list's scroll cue into 3d, which teaches Gnafrica's rules anyway.
- **Call 5 (Gnonmoon's Rules line and plain-box log line):** noted for Gnonmoon's build.
- **Release note:** checked against releases/README.md.  New only, 654 characters.  Fine as written.
