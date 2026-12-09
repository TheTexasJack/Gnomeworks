# Work order: Packing Line 3a, multi-item orders and the box contents screen (v0.1)

**Status:** Approved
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
