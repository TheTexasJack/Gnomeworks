# Work order: Packing Line 3a.1, contents screen and slip polish (v0.1)

**Status:** Approved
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
