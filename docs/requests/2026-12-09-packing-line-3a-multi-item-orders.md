# Work order: Packing Line 3a, multi-item orders and the box contents screen (v0.1)

**Status:** Reviewed (built by Claude Code, 2026-12-09, v0.2.0-draft.111)
**Written by:** Claudia, 2026-12-09.  **Approved by:** Nathan, 2026-12-09 ("approved.")
**Model:** Opus 5.5

## Goal

The first Gnafrica order.  From 3 unlocked regions, Gnafrica orders ask for 2 or 3 different items, every box takes whatever the player drops in (a drop adds, it never replaces), and a tap on the item picture in the open box opens the box contents screen, where any item can be taken out.  Missing anything ordered scores ❌; everything ordered plus extras scores ✔ with a small deduction.  With 1 or 2 regions the Packing Line plays exactly as it does at draft.110.  Still behind `?ship=1`, and nothing in normal play reaches 3 regions until 3e, so only the debug bar's "Unlock next region" reaches it.

## Nathan's words and decisions (2026-12-09)

- The Gnafrica design calls (Claudia's drafts, `docs/DESIGNS.md`, "Gnafrica"): "all look good."
- How the packing order shows: "show the last.  We want them to be able to throw anything in there so what happens if they put 20 things in there?"  Then, of Claudia's update (the last item on the bench with a "+N" badge, the whole order on the contents screen): "That works.  approved."
- 3a's small calls (Claudia's list, steps 3 to 9 below): "Ok."  Then, of Claudia's two fixes (the box rules cover extras too, and the small slip shows the first item only): "I like it, but on the slip instead of +2, how about 'and others' or something like that.  verbal on the slip reads a bit better."  Claudia's draft wording from that: "and 1 more" / "and 2 more" (half of these orders hold 2 items, where "and others" would mean one thing).  The words live in config, so Nathan can swap them.
- The packing order rule ("Heavy goes in first," "Breakables go on top") waits for Slanic.  3a only records the drop order and shows it.

## Read first

- `CLAUDE.md`, then `docs/DESIGNS.md`: "Gnafrica" (all of it, with "How the packing order shows"), "What goes in a box," "Correct supplies," "Warning stamps," and "Purchase orders and the order board."
- The 1h (order counts), 1i (inside supplies), 1j (stickers), 1n (hand it to the driver), 1o (the label and the log), 2a (orders follow regions), and 2f (warning stamps) orders and their Results.
- `js/shipping.js`: `pickOrder`, `makeOrders`, `makeSlip`, `fitSlips`, `syncBox`, `nextBox`, `tapBox`, `fillBox`, `showBox`, `handOver`, `scoreShift`, `scoreTnp`, `applyShift`, `makeCard`, `keepShift`, `makeLog`, `savedOrder`, the log list view, `openMenu`, `closeMenu`, the Escape and tap-outside handlers, and the test hooks (`packed`, `bench`, `testDeal`, `testLog`, `testCard`).
- `CONFIG.shipping.orders`, `pack`, `score`, `log`, `slip`, and `card` in `js/config.js`.
- `tools/smoke-test.js`: the slip margin checks (2d, 2e) and the warn pass (2f), as patterns.

## Do

1. `git pull` in `/srv/GW/Gnomeworks`.
2. **Everything below switches on from 3 unlocked regions** (one config number, for example `pack.multi.from: 3`).  Below it, every path behaves as at draft.110: one item per box, a new drop replaces the old one, a tap on an open box with an item closes it, and scoring is unchanged.
3. **Multi-item orders.**  An order holds a list of lines, each an item and its count (for example `lines: [{ item, qty }]`), in place of one item.  How many lines an order asks for is set per region in config (for example `orders.lines: { gnafrica: [2, 3] }`, any region with no entry asks for 1).  Gnafrica asks for 2 or 3 at random; Gnomerica and Gnohio stay at 1.  Each line is a different item from the place's buys, each with its own count by its packing tag (1h), and only from piles the shelf can spare.  Every line's item counts as used on the board, so no two orders on a board ask for the same item.  A place that can spare fewer different items than asked gives as many lines as it can (at least 1).  Old one-item orders and saves keep working.
4. **The slip.**
    - **Full size:** one ITEM line per item, each with its count, name, and picture, under the ITEM heading, laid out and shrunk to fit with `fitSlips`' rules.  The spoken label names every line.
    - **The small slip on the board:** the first item's line, then "and 1 more" or "and 2 more" (`slip.more`, for example `'and {n} more'`, Claudia's draft wording from Nathan's "and others").  It keeps the 2d and 2e margins: SHIP TO at least 1 px above the town line on the phone, as the smoke test checks today.
5. **Dropping into the box.**  From 3 regions every drop adds to the box, whatever the order's region, so the rule never changes mid-shift.
    - An item on the order goes in at its line's count (or everything the shelf can spare, as today).
    - An item that isn't on the order goes in at the smallest count its tag allows (Heavy 1, Breakable 2, no tag 5, Soft 25: the first number of each list in `orders.counts`), or everything the shelf can spare if that is less.
    - An item already in the box changes nothing, and the box shakes (`shakeBox`).
    - The box records the order things went in.  What the handed-over boxes hold still counts against what the shelf can spare, for every item in them.
6. **The open box on the bench shows the last item in,** picture and tag icon as today.  With more than one item, a small badge drawn in code beside it reads "+N," the count of the items under it (style, size, and spot in config; it must not cover the tag icon or the inside supplies on a 412 px phone).  The spoken label names every item.
7. **The tap.**  From 3 regions, a tap on the item picture in the open box (its label, badge included) opens the box contents screen.  A tap anywhere else on an open box with an item in it closes it, as today; a tap on a closed box reopens it, as today.  Below 3 regions a tap on the picture closes the box, as today.  A tap while a menu is open only closes the menu, as today.
8. **The box contents screen.**
    - It opens on the supply drawer frame (05a), in the same place and size as the two menus.  Opening it closes an open menu; opening a menu closes it.  A tap outside it or Escape closes it, like the menus.
    - A heading (draft words: "In the box").  Then every item, TOP first and BOTTOM last (the last one in at the top): its picture, "50 × Socks," its tag icon, and a ✕ button that takes it out.  Small "TOP" and "BOTTOM" marks at the two ends.  The list scrolls inside the frame (the room's page lock stays on), so 20 things fit.
    - The inside supplies (peanuts, bubble wrap) show as small pictures in a row under the list, with no ✕.
    - Taking out the last item closes the screen and leaves the box open and empty, the same as a new box (an empty box may move to the leftmost APPROVED order, as `syncBox` does today).
    - Words in config.
9. **Scoring a box from 3 regions.**
    - **Missing:** if no ordered item is in the box, the row scores **"Wrong item"** (as today).  If some are and some are not, it scores **"Missing item"** (new reason, right after Wrong item in the main-reason order), at the region's `wrong` amount.  The counts are set by the drops, so a count is never scored.
    - **Extras:** junk in the box that isn't on the order.  A row that is otherwise right scores ✔ with a small gray note, "Extras in the box" (draft words), and its region's `right` amount less `score.extras` (draft: 1).  It still counts toward a good shift.  A row that is already wrong loses nothing more for extras.  (Throw-ins, when they are built, never count against a package; `score.extras` is for shelf junk only.)
    - **The box rules cover everything in the box, extras included** (Nathan, 2026-12-09, Claudia's draft: "I like it"): bubble wrap and FRAGILE when any item is Breakable, HEAVY when any item is Heavy, SHARP and ELECTRONICS (from 2 regions) when any item carries the mark.  One of each per box, as now.
    - **Gnafrica's score:** `score.regions.gnafrica = { right: 15, wrong: 3 }` (approved).
    - Shipping takes every item's recorded count off the shelf, never below the display copy (1h).
    - TNP trips and glitter fakes work as today, with the boxes' new contents.
10. **The report card.**  A row's item line reads the first ordered item and "+N" for the rest ("50 × Socks +2," matching "No peanuts +1" on the same card), with the first ordered item's picture.  It fits the longest case on both layouts ("2 × Fire Extinguisher +2" to "Grit Spit and Fellers") under 1e.1's shrink rules.  The spoken label names every line.
11. **The saved last shift and the Shipping Log.**  `lastShift` keeps every line of each order (old saves with one item load cleanly).  The log list shows each box's first ordered item and "+N."  In a box's log:
    - The packing lines follow every item in the box: `heavyBare` when any Heavy item lacks HEAVY, `soft` when any item is Soft, the warning stamp lines across every mark, and so on.
    - `many` uses the line with the largest count at or above `manyAt`, and its `{item}` and `{count}` name that line.  Any other line with `{item}` or `{count}` names the order's first line.
    - "Missing item" ends with the Wrong item end line (`end.item`, "They opened it and looked very confused").
    - **One new packing line, for a box with extras** (Claudia's draft, approved by Nathan with this order): `{ when: 'extras', text: '{town} found a surprise {extra} in the box.  They kept it.' }`, where `{extra}` is one of the extras by name.  Add it to `docs/lore/shipping-log-v0.1.md` as v0.3.
12. **Test hooks:** `packed()` and `bench()` return the box's items in drop order (for example `items: [{ item, count }]`); `testDeal`, `testLog`, and `testCard` take multi-line orders.  Keep any old field the smoke test still needs, or update the test.
13. Every number and word in `js/config.js`.  Bump `GW.VERSION` to `v0.2.0-draft.111`, run `node tools/stamp.js`, add a `CHANGELOG.md` entry, update `docs/ARCHITECTURE.md` (the order and box shapes), and write the version's Discord release note in `docs/releases/` (a minor note: groundwork for the third region, nothing changes in play yet; no debug tools named).
14. **Smoke test:** a new pass, `multi`, and the full run.
    - With 1 and 2 regions: a second drop replaces the first, a tap on the picture closes the box, and scoring is as at draft.110 (the existing passes cover most of this; add what they miss).
    - With 3 regions: a dealt Gnafrica order has 2 or 3 different lines and Gnomerica and Gnohio orders have 1; no item repeats on a board; drops add in order; the same item twice shakes and changes nothing; an unordered item goes in at its tag's smallest count; the "+N" badge counts right; a tap on the picture opens the contents screen and a tap on the box elsewhere closes the box; the ✕ takes an item out; taking the last one out closes the screen.
    - Scoring at 3 regions: everything ordered scores right at 15 for Gnafrica; one ordered item missing scores "Missing item"; none scores "Wrong item"; everything plus an extra scores ✔ with the note and 14; an extra Toilet without HEAVY scores "No HEAVY"; the shelf drops by every shipped line.
    - The phone's small slip keeps SHIP TO at least 1 px above the town with a 3-line Gnafrica order (the 2d and 2e check, at 3 regions), and the report card fits "2 × Fire Extinguisher +2" with no "...".
    - An old save's `lastShift` (one item per row) opens in the Shipping Log.
15. **Screenshots** into `tools/out/`, both layouts, Day, at 3 regions: the board with a Gnafrica slip ("and 2 more"), that slip open full size, the open box with "+2," the contents screen with 3 items and both supplies, a report card with "Missing item" and one with "Extras in the box," and a box's log with the extras line.  List them in the Result.
16. In the Result, record how long the build took and how much was the smoke test, list any call you had to make (with your pick), and paste the release note.
17. Fill in the Result, set Status to Done, commit, and push.

## Do not

- Build the cooler, the box row in the Packing tab, or "Wrong box" (3c); Gnafrica's truck, driver, fake truck, or elf (3b); its rule page or road lines (3d); or the real unlock and the count restart (3e).
- Score the packing order (Heavy first, Breakables on top).  That waits for Slanic.
- Change anything with 1 or 2 regions unlocked.
- Add throw-ins.
- Install anything.

## Done when

- With 3 regions (debug), Gnafrica orders ask for 2 or 3 items, boxes take whatever goes in, the bench shows the last item with its "+N," the contents screen shows and fixes the order, and scoring follows steps 9 to 11.
- With 1 or 2 regions, the Packing Line plays exactly as at draft.110.
- The smoke test passes, the screenshots exist, and the release note is in `docs/releases/`.

## Result (filled in by Claude Code)

**Built by Claude Code (Opus 5.5) on Beast, 2026-12-09, v0.2.0-draft.111.**

**Time:** about 42 minutes, 15:17 to 15:59 CST.  About 25 minutes of that was the smoke test: six `ONLY=multi` runs of about 2.5 minutes while building the pass (two found test data running out of socks, one found the desktop menu covering the conveyor's middle, one found "and 2 more" touching the line above it on the phone), and the full run, 14 min 4 s.

**What's in it** (everything switches on from 3 unlocked regions, `pack.multi.from: 3`; with 1 or 2 the Packing Line plays as at draft.110):

- **Orders** hold `lines: [{ item, qty }]` and keep the first line as `item` and `qty`, so the older code paths, the older smoke checks, and old saves read them unchanged.  `orders.lines: { gnafrica: [2, 3] }`; every other region asks for 1.  Each line is a different item from the place's spare piles, at its tag's count; a place that can spare fewer gives what it can; every line's item counts as used on the board.
- **The slip:** full size lists every ITEM line (the block shrinks together to end above `slip.itemFont.bottom`, 85.5% of the slip, never below `itemFont.min`).  The board's small slip shows the first line and "and 2 more" (`slip.more`, Claudia's draft wording; Nathan can swap it in config).  The spoken label names every line.
- **Dropping:** every drop adds in order; an ordered item at its line's count, an unordered one at its tag's smallest count (Heavy 1, Breakable 2, no tag 5, Soft 25), both capped by what the shelf can spare (handed-over boxes counted for every item); the same item twice shakes the box and changes nothing.
- **The open box** shows the last item in, its tag, and a code-drawn "+N" badge at the picture's top left (dark red with a cream ring, `pack.multi.badge`).  On a 412 px phone it covers neither the tag nor the peanuts and bubble wrap (the smoke test checks the overlap on both layouts).
- **The tap:** a tap on the picture (label or badge) opens the box contents screen; anywhere else on the open box closes it; a closed box reopens; a tap while a menu is open only closes the menu.  Below 3 regions the picture closes the box.
- **The box contents screen** is a third menu on the 05a frame in the menus' place, so one menu at a time, a tap outside, and Escape all work as for the other two.  "In the box," then TOP, every item (picture, "50 × Socks," tag icon, ✕), BOTTOM; the list scrolls; the peanuts and bubble wrap sit under it as small pictures.  The last item out closes the screen and leaves the box open and empty (`syncBox()` runs, so an empty box can move left as today).
- **Scoring:** "Missing item" (after Wrong item, at the region's `wrong`) when part of the order is in the box; "Wrong item" when none is.  Extras on an otherwise right box: ✔ with the gray note "Extras in the box" and 15 − 1 = 14 for Gnafrica, still a good shift; a wrong row loses nothing more.  Bubble wrap, FRAGILE, HEAVY, SHARP, and ELECTRONICS follow every item in the box, extras included.  `score.regions.gnafrica = { right: 15, wrong: 3 }`.  Shipping takes every item's count off the shelf.
- **The report card** reads "50 × Socks +2" with the first ordered item's picture; "2 × Fire Extinguisher +2" at "Grit Spit and Fellers" fits both layouts with no "...".  The spoken label names every line.
- **The saved shift and the log:** rows keep `lines` (and `extras`); an old one-item row loads as one line on both clipboards.  The log list and a box's heading read the first item and "+N."  Packing lines follow every item, `many` names the largest line at or above `manyAt`, "Missing item" ends with the Wrong item line, and the new extras line ("{town} found a surprise {extra} in the box.  They kept it.") is in config and in `docs/lore/shipping-log-v0.1.md` as v0.3.
- **Test hooks:** `packed()` and `bench()` add `items` in drop order (`item` and `count` stay, the last one in); new `GW.ship.multi()`; `testDeal`, `testLog`, and `testCard` take multi-line orders (and still take the old one-item shapes).
- **Docs:** CHANGELOG, ARCHITECTURE (the order, box, record, and saved row shapes, and the contents screen), DESIGNS ("3a built"), HANDOFF, TASKS, the lore doc, the releases index.

**Smoke test:** new `multiCheck` (`ONLY=multi`, desktop and phone).  1 and 2 regions: one line per dealt order (40 boards), a second drop replaces the first, no badge, a tap on the picture closes the box.  3 regions: 80 dealt boards (Gnafrica 2 and 3 lines both seen, the others 1, no item twice on a board, `item`/`qty` = the first line); three 3-line Gnafrica slips at "Grit Spit and Fellers" (SHIP TO 3.64 (phone) and 3.66 (desktop) px above the town, "and 2 more" at least 1 px under the item line's ink and picture, the small ITEM block ending above the bottom stripes; full size: three lines, none cut, all in the spoken label); drops in order, the same item twice, an unordered Toilet at 1, "+1" then "+2", the badge clear of the tag and supplies, the contents screen's rows, marks, heading, and supplies, Escape, the conveyor switching from it, the ✕, a tap on the box with the screen open only closing it, a tap away from the picture closing the box and a tap reopening it, the last one out; scoring 15, "Missing item" −3, "Wrong item" −3, extras ✔ gray note +14, an extra Toilet without HEAVY "No HEAVY" −3, with HEAVY +14, the shelf down by every item, saved lines; the log lines across items (40 logs each); the card fit; an old save's `lastShift` on both clipboards.  Full run: all clear in 844 s (14 min 4 s; desktop 844 s, phone 650 s, the others under 40 s).  The desktop pass grew by about 2.5 minutes with `multi`.

**Screenshots** (`tools/out/`, Day, 3 regions; `desktop` and `phone` each):

- `3a-<layout>-board.png` and `-board-closeup.png`: three Gnafrica slips with "and 2 more."
- `3a-<layout>-slip-open.png`: that slip full size, three ITEM lines.
- `3a-<layout>-box-plus2.png` and `-box-plus2-closeup.png`: the open box with Socks on top, its tag, "+2," peanuts and bubble wrap.
- `3a-<layout>-contents.png`: the contents screen with Socks, Toilet, Salt Shaker, and both supplies.
- `3a-<layout>-card-missing.png`: a card with "Missing item."
- `3a-<layout>-card-extras.png`: a card with the gray "Extras in the box" (and "Good shift!").
- `3a-<layout>-log-extras.png`: a box's log with "Flybar found a surprise Bucket in the box.  They kept it." (for this one shot the test builds the log from the extras packing line alone, so the line is sure to show; the 40-log check runs on the full list).
- `3a-<layout>-card-longest.png`: "2 × Fire Extinguisher +2" at "Grit Spit and Fellers" on all three rows.

**Calls I made (my picks):**

1. **The badge's spot:** at the item picture's top left corner, inside the label, so it moves with the picture whether or not the item has a tag, and a tap on it counts as a tap on the picture.  Size 9.5% of the box, dark red with a cream ring.  All in `pack.multi.badge`.
2. **Spoken labels** join the lines with commas ("ship 50 Socks, 2 Toilet, 4 Salt Shaker to Flybar"), so no new words; the open box's label with more than one item reads "In the box, top first: …" (`pack.multi.said`, draft).
3. **The phone's contents screen** sits in the menus' frame, which on a 390 px phone shows about two and a half rows; the rest scrolls (as the work order says).  I left the row size alone; if Nathan wants all three visible at once on a phone, a smaller row on the tall layout would do it.
4. **"and 2 more" gets at least 2.5 px** under the item line (`slip.moreGap`): on the phone's small slip the em-based gap was under 1 px and the line touched the picture above it.
5. **The full size slip's three lines** shrink together to fit above the bottom stripes, and a long name ("144 × Toilet Paper") still breaks its count onto the line above, as 1h does.  The ITEM block keeps its 2a width (it still leaves room for the region stamp corner, which town-only slips no longer show); widening it is a layout change I did not make.
6. **`packed()` and `bench()` keep `item` and `count` as the last item in** (the one the box shows), so every older check reads one-item boxes unchanged.
7. **A ✕ press does its work on pointerdown** (like the APPROVED and DENIED buttons), because the menu list captures the pointer for its finger scroll; keyboard Enter or Space still works through `click`.

**Release note** (`docs/releases/v0.2.0-draft.111.md`, 460 characters):

```
**Gnomeworks v0.2.0-draft.111** (2026-12-09)
Groundwork for the Packing Line's third region, Gnafrica.  Nothing changes in play yet.

**Changed**
- Behind the scenes, boxes can now hold more than one item, and work orders can ask for more than one.  This is for Gnafrica, whose orders will ask for two or three different things in one box.
- Gnomerica and Gnohio play exactly as before: one item per box, and a new item dropped in still swaps out the old one.
```

## Review (Claudia, 2026-12-09)

- **Diff and Result read.**  The core is right.  Below 3 regions `fillBox` keeps the old replace, and a second drop of the same item still replaces it with no shake.  From 3 regions scoring follows the order: "Wrong item" when no ordered line is in the box and "Missing item" when part is, the box rules follow every item in the box (extras included), and extras take `score.extras` off a row only when it is otherwise right.  Keeping `item` and `qty` on orders and `item` and `count` on records as the first line and the last item in was a good call: old saves and the older checks read them unchanged.  Words and numbers are in config.
- **Targeted run in the cloud** (`ONLY=multi`; the order adds slip lines, and the cloud's fonts differ from Beast's), 153 s.  Desktop all clear.  **Phone, 1 problem:** "and 2 more" touches the item line above it: 0.94, 0.94, 1.30 px against the 1 px check (desktop 1.98).  Beast passed it, so the 2.5 px `moreGap` sits right at the edge of the fonts players' phones may have.
- **Screenshots looked at** (made here): the phone board, the box with "+2," the contents screen, the full-size slip, the extras and Missing item cards.  The badge reads well and clears the tag and the supplies.  The cards fit.  Three things to fix:
    - **The ✕ fires on pointerdown inside a list that scrolls on a phone** (call 7).  A finger that starts a scroll on an ✕ takes that item out.  It should act on a tap: on release, only when the finger stayed within the menus' slop.
    - **The phone's contents screen shows two rows of a 3-item box** at 390 x 844 (call 3).  The third row and the BOTTOM mark sit under the supplies row.  Three items is the normal Gnafrica box, so all three and both marks should show without scrolling.
    - **The full-size slip breaks "25 ×" onto a line of its own** above "Alarm Clock" (call 5).  In a list of three lines that reads as a fourth item.  The ITEM block can widen into the stamp corner, which town-only slips have left empty since 2d.
- **Release note:** checked against releases/README.md.  Minor note, Changed only, no debug tools named, 460 characters.  Fine as written.
- **Follow-up:** work order 3a.1 (draft) covers the four items above.  3b waits on it.
