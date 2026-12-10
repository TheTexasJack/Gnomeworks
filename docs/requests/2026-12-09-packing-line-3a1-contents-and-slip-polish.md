# Work order: Packing Line 3a.1, contents screen and slip polish (v0.1)

**Status:** Reviewed (built by Claude Code, 2026-12-09, v0.2.0-draft.112)
**Written by:** Claudia, 2026-12-09, from her review of 3a.  **Approved by:** Nathan, 2026-12-09 ("approved.")
**Model:** Opus 5.5

## Goal

Four fixes to what 3a built, all from 3 unlocked regions (debug only until 3e).  With 1 or 2 regions nothing changes.

## Read first

- `CLAUDE.md`, then work order 3a (`2026-12-09-packing-line-3a-multi-item-orders.md`): its Result, calls 3, 5, and 7, and Claudia's review.
- `js/shipping.js`: `contentsRow`, `takeOut`, `menuDown`, `menuMove`, `menuUp`, `fillContents`, `makeSlip`, `fitSlips`.
- `CONFIG.shipping.slip` (`more`, `moreGap`, `itemFont`) and `pack.contents`; the `#ship .contents-*` rules in `css/style.css`.

## Do

1. `git pull` in `/srv/GW/Gnomeworks`.
2. **The ✕ acts on a tap.**  Today it fires on pointerdown, so a finger that starts a scroll on an ✕ takes that item out.  Make it act on release, and only when the pointer stayed within the menus' slop (`K.slopPx`, the same rule a tile uses).  A press that moves farther scrolls the list, the same as a press anywhere else in it.  Enter and Space still work.  The button keeps its pressed look while held.
3. **The phone shows a whole 3-item box.**  At 390 x 844 and 412 x 915, the contents screen of a 3-item box shows the heading, TOP, all three rows, BOTTOM, and the supplies row without scrolling.  Make room in this order, stopping when it fits: tighten the space around the heading and the two marks; slim the supplies row; then shorten the rows.  The ✕ stays at least 34 px square (its size today) and the item pictures stay at least 30 px.  More than 3 items still scroll.  Report what fits at 360 x 800 too, without making it a requirement.  The desktop layout stays as it is.
4. **Each item line on a multi-line slip stays whole.**  Today the full-size slip breaks a long line's count onto a line of its own ("25 ×" over "Alarm Clock"), which reads as one more item in a list.  On a slip with more than one item line, the ITEM block widens into the stamp corner on its right (town-only slips have left it empty since 2d), and the lines shrink together before any line breaks.  If a line still does not fit at `itemFont.min`, it breaks inside the name and keeps its count with the first word ("25 × Alarm" / "Clock").  One-line slips keep their 1h layout.  The small slip on the board is unchanged.
5. **"and 2 more" clears its line on more fonts.**  The cloud measured 0.94, 0.94, and 1.30 px between "and 2 more" and the item line above it on the phone's small slip (desktop 1.98), under the 1 px check, while Beast passed.  Raise `slip.moreGap` (or measure it from the item line's picture and ink, whichever is lower) so Beast measures at least 2 px on the phone, keeping the small ITEM block above the bottom stripes.  Report the measured gaps.
6. Every number in `js/config.js`.  Bump `GW.VERSION` to `v0.2.0-draft.112`, run `node tools/stamp.js`, add a `CHANGELOG.md` entry, and write the version's Discord release note in `docs/releases/` (a minor note; nothing changes in play yet; no debug tools named).
7. **Smoke test:** extend `multi`.
    - A pointer that presses an ✕ and moves past the slop scrolls the list and leaves the item in.  A tap takes it out.
    - On the phone, a 3-item box's contents screen shows every row and both marks inside the frame with no scrolling (both tall sizes above).
    - A 3-line full-size slip with the longest names in the game puts each line's count and name on one line (or breaks inside the name with the count kept), on both layouts.
    - "and 2 more" at least 2 px under the item line on the phone.
    - Then the full run.
8. **Screenshots** into `tools/out/`: the phone contents screen with 3 items (390 x 844), the full-size slip with "Alarm Clock" or a longer name on both layouts, and the phone board close-up.  List them in the Result.
9. In the Result, record how long the build took and how much was the smoke test, list any call you made (with your pick), and paste the release note.
10. Fill in the Result, set Status to Done, commit, and push.

## Do not

- Change anything with 1 or 2 regions unlocked, the one-line slip, or the small slip's layout beyond the gap in step 5.
- Start 3b (Gnafrica's fleet) or anything after it.
- Install anything.

## Done when

- A scroll that starts on an ✕ never takes an item out.
- A 3-item box fits on the phone's contents screen without scrolling.
- No line on a multi-line slip leaves its count on a line alone.
- "and 2 more" clears its line by at least 2 px on Beast's phone pass.
- The smoke test passes, the screenshots exist, and the release note is in `docs/releases/`.

## Result (filled in by Claude Code)

**Built by Claude Code (Opus 5.5) on Beast, 2026-12-09, v0.2.0-draft.112.**

**Time:** about 35 minutes, 17:10 to 17:45 CST.  About 20 minutes of that was the smoke test: two `ONLY=multi` runs of about 2.5 minutes (the first found my own test measuring a broken line's first row against the block's box instead of its first row of letters), and the full run, 13 min 44 s.  Before that, a scratch probe measured the contents screen, the full-size slip, and the "and 2 more" gap at four sizes, old code against new.

**What's in it** (all from 3 unlocked regions; with 1 or 2 nothing changed):

1. **The ✕ acts on a tap.**  The ✕ no longer has its own pointerdown.  A press on it is the list's press: `menuDown()` notes the button (`drag.out`) and gives it `is-pressed` (the pressed look, held while the press is held); a move past `K.slopPx` clears it and the list scrolls under a finger as from anywhere else; `menuUp()` on a press that stayed within the slop calls `takeOut(k)`.  Enter and Space still work through `click`.
2. **The phone shows a whole 3-item box.**  Measured first: at 390 x 844 the list needed 53 px more, at 412 x 915 39 px, at 360 x 800 73 px.  On the tall layout, in the work order's order: the heading (29 to 22 px) and the TOP and BOTTOM marks (20 to 15 px each), then the supplies row (44 to 30 px, 24 px pictures), then the rows (49 to 39 px: 2 px padding, 34 px pictures; the ✕ stays 34 px square).  All in `pack.contents.tall`, set as `--c-*` css variables by `placePack()`; the wide layout keeps 3a's sizes.  **Result:** 390 x 844 and 412 x 915 show the heading, TOP, all three rows, BOTTOM, and the supplies with no scrolling; **360 x 800 scrolls 11 px** (BOTTOM sits under the supplies row).  More than 3 items still scroll.
3. **Whole slip lines.**  A full size slip with more than one ITEM line: on a town-only slip the block's right edge moves to `slip.multiRight` (10%, SHIP TO's edge, into the empty stamp corner); every line is built as count and first word (`.slip-lead`, unbreakable), the middle words, and last word with picture (`.slip-tail`); `fitSlips()` sizes all the lines together to the largest size that puts the widest on one line (never below `itemFont.min`), then the 3a shrink to `itemFont.bottom`.  With the longest names an order can hold ("150 × Wedge of Cheese," "500 × Laundry Basket," "2 × Fire Extinguisher") every line sits on one line at the full 6.4 cqw on both layouts and the phone.  Squeezed for the test (`multiRight` 45), each line breaks inside its name with the count on the first word ("150 × Wedge" / "of Cheese").  One-line slips and the small slip keep their layout.
4. **"and 2 more."**  `fitSlips()` now measures the gap on screen, from the lower of the item line's ink and its picture to the top of the words' ink (the smoke test's own measure, in `inkOf()`), and adds margin until it reaches `slip.moreGap`.  The check runs at every size the block's shrink loop tries, so the small ITEM block still ends above the stripes.  **Measured on Beast:** 2.50 px on the phone and 2.50 px on desktop (3a: 2.89 and 2.91 from a fixed margin); the small ITEM block ends at 83.7% (phone) and 83.2% (desktop), the stripes at 87.2%.  Since the gap is measured on whatever font the device draws, the cloud should read 2.5 px too, where 3a's fixed margin gave it 0.94.

**Smoke test** (`multiCheck`, extended): a mouse press on an ✕ shows `is-pressed`, moves 30 px, and leaves the item in (both layouts); on the phone, a finger that starts on an ✕ scrolls a shortened list (the scroll is checked) and leaves the item in, and a finger tap takes it out; the contents screen at 390 x 844 and 412 x 915 with no scroll, every row and both marks inside the list, the supplies inside the frame, the ✕ 34 px and pictures at least 30 px (360 x 800 printed only); the longest-names 3-line slip with every line on one row, and the squeezed slip breaking inside the name with the count kept, both layouts; "and 2 more" at least 2 px (was 1).  **Full run: all clear in 824 s** (13 min 44 s; desktop 824 s, phone 661 s, the others under 35 s).

**Screenshots** (`tools/out/`, Day, 3 regions):

- `3a-phone-contents-3a1.png` (390 x 844) and `3a-phone-contents.png`: the contents screen with Socks, Toilet, Salt Shaker, and both supplies, whole.  `3a-desktop-contents.png`: desktop, unchanged.
- `3a-desktop-slip-longest.png` and `3a-phone-slip-longest.png`: the full-size slip with "500 × Laundry Basket," "150 × Wedge of Cheese," and "2 × Fire Extinguisher," each on one line.
- `3a-phone-board-closeup.png` (and `3a-desktop-board-closeup.png`): the small slips with "and 2 more."

**Calls I made (my picks):**

1. **"Measure it" over "raise it" for step 5.**  Beast already measured 2.89 px with 3a's margin, so raising the number would not have helped the cloud's fonts.  `moreGap` now means the measured clear space (2.5 px), and the css margin fell back to `.3em` as the starting point.  At 3 px the desktop's small ITEM block ran 0.2% into the stripes with the longest names, so 2.5 it is.
2. **A mouse press on an ✕ that moves away** does nothing (the menus' mouse rule: a mouse never drag-scrolls a list); only a finger scrolls.
3. **The pressed look** is the `is-pressed` class (and `:active` for a keyboard press with focus showing), so the ✕ stops looking pressed the moment a press turns into a scroll.
4. **The widened block** applies to town-only slips only (every slip at 3 regions); a slip that still shows a stamp corner keeps the block's 2a width and uses the same line building.
5. **Screenshot names** keep the `3a-` prefix of the pass they come from; the new ones are `-contents-3a1` and `-slip-longest`.

**Release note** (`docs/releases/v0.2.0-draft.112.md`, 450 characters):

```
**Gnomeworks v0.2.0-draft.112** (2026-12-09)
More groundwork for the Packing Line's third region, Gnafrica.  Nothing changes in play yet.

**Changed**
- Behind the scenes, the screen that lists what is in a box fits a whole three-item box on a phone, and its take-out buttons only act on a tap, so scrolling the list never takes something out by mistake.
- Work orders that ask for several items keep each item's count and name together on one line.
```

## Review (Claudia, 2026-12-09)

Accepted as built.  Pulled draft.112, read the Result, and ran `ONLY=multi` in the cloud, where 3a's phone pass had failed: **all clear**, 166 s.

- **"and 2 more":** 2.50 px on both layouts in the cloud (3a: 0.94 on the phone).  Measuring the gap on whatever font the device draws was the right fix (call 1); it holds on players' phones the same way.  The small ITEM block ends at 85.9% (phone) and 86.2% (desktop) in the cloud, under the stripes at 87.2%, so the cloud's fonts sit closer to the stripes than Beast's 83.7% and 83.2%.  It passes; noted in case a later slip change adds height there.
- **The contents screen:** 0 px of scroll at 390 x 844 and 412 x 915 in the cloud too; 360 x 800 scrolls 11 px, as on Beast.  Looked at the phone screenshot: heading, TOP, three rows, BOTTOM, and the supplies, all whole, ✕ still a good size.
- **The slip:** the longest names (Fire Extinguisher, Laundry Basket, Wedge of Cheese) each sit on one line on the phone's full-size slip, using the empty stamp corner.  The breaking rule (count kept with the first word) is in place for anything longer.
- **The ✕:** a tap takes the item out, and a finger that starts on it scrolls.  Calls 2 to 5 stand.
- **Release note:** checked against releases/README.md.  Minor note, Changed only, 450 characters.  Fine as written.
- **For the housekeeping list** (Claudia's draft, not approved): 360 x 800 phones scroll the contents screen 11 px, with BOTTOM under the supplies row.
