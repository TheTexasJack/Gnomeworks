# Work order: Packing Line 3f, housekeeping (v0.1)

**Status:** Approved
**Written by:** Claudia, 2026-12-10, from the 2i and 3e reviews and the Calm motion review.  **Approved by:** Nathan, 2026-12-10 ("approved.")
**Model:** Opus 5.5

## Goal

Four small fixes before the producers start: the smoke test gets fast again, one sticker name fits its tile, the map viewer's progress tag gets smaller on phones, and the Info tab's settings each get their own line.  Nothing about how the game plays changes.

## Nathan's words and decisions

- The housekeeping order was offered "whenever Nathan wants it" (HANDOFF, from the 2i review); Nathan, 2026-12-10, after 3e: "ok.  hit me with it".
- Review rule (2026-12-08): "don't waste resources doing something twice if it isn't needed."  A 21-minute smoke test on every build is the same waste in the other direction.
- **Claudia's drafts (2026-12-10, approved with this order, Nathan: "approved."):**
    1. **The smoke test, back near its 2h time.**  3e took a full run on Beast from about 11 minutes to 21, mostly from about 19 extra played shifts per layout in `unlockCheck`.  Each path still gets played once in full; repeats get set up through the save in place of played shifts.  Target: 13 minutes or less on Beast, with every check 3e added still checking the same thing.
    2. **"ELECTRONICS stamp" fits its tile** on the Stickers tab at 412 px wide (it runs past the tile's edges; Claude Code's note in 2i).  It shrinks to fit or takes two lines, whichever reads better at 412, 390, and 360; the other three Stickers tiles keep their size.
    3. **The map viewer's progress tag is smaller on phones.**  Gnohio's tag (2e) and Gnafrica's (3e) cover most of their region on a phone and sit 14 px or so from the screen's left edge.  Draft: a phone font size of its own in config (draft 13 px, desktop stays 15), with each region's spot nudged if needed so the tag sits at least 16 px from either screen edge on a 390 px phone.
    4. **The Info tab's settings each get their own line.**  The older settings run into each other on one line; Calm motion already has its own (Calm motion review, 2026-11-23).
- Left off this order on purpose: smaller stamp names for 360 and 375 px phones (only if testers mind the half-row scroll; none have said so), and the hats (waiting on Nathan's GIMP fix).

## Read first

- `CLAUDE.md`, then the 2i and 3e orders, their Results, and Claudia's reviews.
- `tools/smoke-test.js` (`unlockCheck`, `warnCheck`, and how 2h runs the passes together), the Stickers tab in `js/shipping.js` and `css/`, `CONFIG.shipping.regions.tag`, `js/regions.js` (the map tag), and the Info tab's settings in `index.html`, `js/main.js`, and the CSS.

## Do

1. `git pull` in `/srv/GW/Gnomeworks`.
2. **The smoke test (draft 1).**  Time a full run first and record it.  Then, in `unlockCheck`:
    - Play the five shifts that open a region in full only once per region (Gnohio once, Gnafrica once).
    - After "Reset regions," check the reset itself (1 region, both counts 0, no card waiting, region pages unseen, `goodShifts` 0), then set the count to 4 through the save and play one good shift: it opens Gnohio with its rule page on the card.
    - Anywhere else a run of played shifts only moves the count, set the count through the save and play the last shift.
    - Look for other passes that play shifts only to set something up, and do the same where it keeps the check honest.  List each change in the Result with the reason it still checks the same thing.
    - Time a full run after and record both times.
3. **"ELECTRONICS stamp" (draft 2).**  Make it fit inside its tile at 412, 390, and 360 px, by shrinking to fit or two lines.  Sizes in config.  Add a check to the Stickers part of `tabsCheck`: every Stickers tile name sits inside its tile at 412 and 390.
4. **The map tag (draft 3).**  Add a phone font size to `regions.tag` (draft 13; desktop 15).  At 390 x 844, with the map fitted, check both tags sit at least 16 px from either screen edge; nudge `tag.at` for a region only if needed, and report any move.  `unlockCheck` checks the edge gap on the phone.
5. **The Info tab (draft 4).**  Each setting on its own line, on desktop and phone, matching Calm motion's line.  No setting changes what it does.
6. Every number and word in `js/config.js`.  Bump `GW.VERSION` to the next draft number, run `node tools/stamp.js`, add a `CHANGELOG.md` entry, and update the docs that describe what changed (`docs/ENVIRONMENT.md` for the test's time, HANDOFF and TASKS).
7. **The release note** is a minor one (`docs/releases/README.md`): what testers see (the sticker name, the smaller tag on phones, the tidier Info tab).  The smoke test is not something players see, so it stays out.
8. Run the full smoke test (this is the run whose time counts for draft 1's target).
9. **Screenshots** into `tools/out/`: the Stickers tab at 412 x 915 and 360 x 800; the map viewer with Gnohio's tag and with Gnafrica's at 390 x 844; the Info tab on desktop and phone.  List them in the Result.
10. In the Result, record the build time, the smoke test's time before and after, and the release note.
11. Fill in the Result, set Status to Done, commit, and push.

## Do not

- Drop a check to save time.  If a check can only stay honest by playing shifts, keep it and say so in the Result.
- Change stamp tiles, the stamp names on the Stamps tab, or the tag's desktop size.
- Change any setting's behavior.
- Install anything.

## Done when

- A full smoke test on Beast takes 13 minutes or less (or the Result says which checks kept it above that, and why), and it passes.
- "ELECTRONICS stamp" sits inside its tile at 412, 390, and 360.
- Both map tags are smaller on a phone and at least 16 px from the screen's edges at 390.
- The Info tab's settings each have their own line.

## Result (filled in by Claude Code)
