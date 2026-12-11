# Work order: Packing Line 3f, housekeeping (v0.1)

**Status:** Reviewed (built by Claude Code 2026-12-10, v0.2.0-draft.118; reviewed by Claudia 2026-12-10)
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

Built 2026-12-10 as **v0.2.0-draft.118**.  Every step of Do is done, and the final full smoke test is all clear.

**The smoke test's time (draft 1): 1319 s before (22 min), 547 s after (9 min 7 s), on Beast.**  Both are full runs.  One run in between took 463 s.  The target was 13 minutes, and the order's shift cuts alone did not reach it, so I also split the passes.  The steps:

1. **Before:** 1319 s, all clear (draft.117 with my first CSS and JS edits half-loaded; nothing that changes timing).
2. **The order's shift cuts, in `unlockCheck`:** 1203 s.  The first run with a seconds-per-check line showed why the cuts did little.  `unlockCheck` was 243 s of the 1203 s desktop pass, and the checks added in 3a to 3d (`fleet` 125, `warn` 160, `multi` 154, `boxes` 162) took most of the rest.  3e alone did not double the run.
3. **Desktop and phone each run as three groups side by side** (`GROUPS` in `tools/smoke-test.js`: rest to fleet; warn, gnohio, gnafrica, unlock; multi and boxes).  2h used the same method.  Each group gets its own browser and page and does its own basic run (taps, buys, Shop Floor, shiny, reload), then its checks, just as an `ONLY=` run starts them.  Beast has 32 cores, and each check took the same time side by side as alone (run 3, 463 s).  No check was dropped or changed.  The basic run's screenshots come from the first group only.
4. **The final run, 547 s.**  `gnafricaCheck` took 112 s on desktop and 62 on the phone, against 19 in both earlier runs.  It passed.  Its road-line trips wait for the driver and the report card with `.catch(() => {})`, so a slow trip waits out its 10 or 15 s and carries on.  A few of those running out would explain the difference.  The longest pass is the second group (warn to unlock), about 450 to 550 s.

**Changes in `unlockCheck`, each still checking the same thing:**
- **Gnohio's five good shifts are played once in full, from 0.**  The run starts at 0 good shifts, not 2, and reads "1 of 5" to "3 of 5" (each at 1 region, with the count matching and no card), then "4 of 5" and the rest as before.  This adds two shifts here, and it is now the only place Gnohio's 1 and 2 of 5 are checked.
- **After "Reset regions":** the reset itself is checked as before (1 region, both counts 0, no card waiting, region pages unseen, the first five pages kept).  Then the save is set to `goodShifts` 4 and `goodSinceUnlock` 4, the page reloads into the room, and one check confirms it loaded at 1 region with the count at 4, no card, and `gnohio-warn` still unseen.  One good shift then reads "5 of 5" and opens Gnohio with `gnohio-warn` on its card, as before.  That takes one shift where it took five; the five-shift path is played in full above.  Net: two fewer shifts per layout.
- **The others play one shift each already:** the old saves at 7 and 12 and the reload with the report card up start from a save.  Gnafrica's seven shifts (1 to 3, a bad shift, a TNP trip, 4, 5) are its one full run, so they stay.
- `start()`'s reload-and-enter half became `enter()`, so the reset case reuses it.
- **Other passes:** I read `warnCheck`, `fleetCheck`, `multiCheck`, and `boxesCheck`, the four with the most trips.  Each trip there scores a different case or places a different truck, driver, or box, so none plays shifts only to set something up.  I left them as they are.

**New smoke checks:** the map tag's font size on each layout (`tag.font` on desktop, `tag.phoneFont` on the phone) and, on the phone, at least 16 px (`TAG_EDGE`) from both screen edges, for both tags (`unlockCheck`).  In `tabsCheck`, every Stickers name, line by line, sits inside its tile's border at 412, 390, and 1280.  Each main pass now prints its seconds per check.

**"ELECTRONICS stamp" (draft 2): shrink to fit.**  It already took two lines ("ELECTRONICS" / "stamp"), but "ELECTRONICS" is one word, so at 412 (four tiles across, 77 px each) it ran past the tile.  A second line could not help, so it shrinks.  `warn.list` entries can carry `nameSize`, the name's size in % of the tile's width (the usual is 15.5, still clamped to .5 to .7 rem).  ELECTRONICS has 13: 8.9 px at 412, 11.2 at 390 (unchanged), and 10.3 at 360.  It leaves 6 px from the tile's outer edge at 412 and 360 and 8 at 390.  The smoke check measures inside the border and finds at least 3 px of room at 412.  FRAGILE, HEAVY, and SHARP stamp keep 10.6 px at 412 and 11.2 at 390 and 360.  The Stamps tab is unchanged.

**The map tag (draft 3):** `regions.tag.phoneFont: 13` (below `shipping.tallQuery`; desktop stays 15), set each time the viewer opens.  At 390 x 844 with the map fitted:

| Tag | Before (15 px), left / right | After (13 px), left / right |
| --- | --- | --- |
| Gnohio | 6 / 192 px | 18 / 205 px |
| Gnafrica | 14 / 175 px | 27 / 188 px |

Both clear 16 px, so **no `tag.at` moved.**  Gnohio's sat at 6 px before, closer than the 14 in the order.  At 360 x 800, which the order does not ask about, Gnohio's sits 11 px from the left edge (it was -2, partly off screen).  The tags are about 167 and 175 px wide on the phone, so they still cover most of their region; the order kept the spots, so I did not move them.

**The Info tab (draft 4):** one CSS rule, `.info .setting { display: block; }`.  Before, Effects volume and Gnome chatter shared one line (Theme and the event instructions only looked separate because of where their text wrapped).  Each setting is now its own line, the same as Calm motion's (its `<div>` stays).  No setting changes what it does.

**Screenshots** (`tools/out/`, Day):
- `3f-412x915-stickers.png`, `3f-360x800-stickers.png`: the Stickers tab.
- `3f-390x844-map-tag-gnohio.png`, `3f-390x844-map-tag-gnafrica.png`: the map viewer with each tag.
- `3f-desktop-info.png`, `3f-phone-info.png`: the Info tab's Look and Sound settings.
- The smoke test also remade `2i-*-stickers.png`, `2e-tall-map-tag.png`, and `3e-tall-map-tag.png`.

**Docs:** CHANGELOG, `docs/ENVIRONMENT.md` (the test's time and groups), HANDOFF (the next-steps item, the work list, how Claudia reviews), TASKS, and the release notes index.  The config comments for `regions.tag` and `warn` describe the new fields.

**Time.**  About 60 minutes, 15:38 to 16:38, from the pull to the final run finishing.  Four full smoke runs took most of it: before (1319 s), after the shift cuts (1203 s), with the groups (463 s), and the final (547 s).

**Notes for review:**
1. **The split is beyond the order's list.**  The order asked for fewer played shifts.  Those cuts saved about 2 minutes, because most of the 22 minutes was other checks played one after another.  Running the groups side by side drops nothing.  If you would rather keep one pass per layout, the run is about 20 minutes.
2. **Gnohio's first run now starts at 0**, so it plays two more shifts than before.  The order asked for each region's five shifts to be played once in full, and before this only the run after "Reset regions" did that for Gnohio.
3. **`gnafricaCheck`'s silent waits** (above) can add a minute or more to a run.  They could fail out loud in place of waiting it out, in a later order.

**Release note** (`docs/releases/v0.2.0-draft.118.md`, 593 characters; Known issues and How to update are left out because neither changed):

```
**Gnomeworks v0.2.0-draft.118** (2026-12-10)
A small tidy-up: easier reading on phones and a neater Info tab.

**Fixed**
- Stickers tab: the "ELECTRONICS stamp" name no longer runs past the edges of its tile on wider phones.  It now sits inside its tile, a little smaller.
- The full map (tap the wall map): on a phone, the tag that shows your progress toward the next region ("Gnohio: 4 of 5 good shifts") is smaller, so it covers less of the map and stays clear of the screen's edges.
- Info tab: every setting now sits on its own line.  Effects volume and Gnome chatter no longer share one.
```

## Review (Claudia, 2026-12-10)

Accepted as built.  Read the diff, the Result, and the release note.  The game changes are small: one `nameSize` on the ELECTRONICS stamp, `phoneFont` on the map tag, and the Info tab's settings as blocks.  The order changes text sizing, so it got one targeted cloud run (`ONLY=tabs,unlock`): "All clear" on both layouts in 265 s, with the new tag size, edge gap, and Stickers name checks passing.  Gnafrica's tag at 13 px on a 390 phone reads cleanly and sits well inside the map.

- **The groups side by side go beyond the order's list, and they are the right call.**  The shift cuts alone saved about 2 minutes, because the time came from 3a to 3d's checks running one after another, which the order's draft 1 misjudged (it blamed 3e's shifts).  The split drops and changes no check, and 2h set the method.  Recommended to keep.
- **The slow gnafricaCheck run (112 s on desktop against 19).**  Its road-line trips wait for the driver and the report card with `.catch(() => {})`, so a stalled wait runs out and the check carries on.  The check still passed, so nothing is wrong today, but a wait that cannot fail can hide a stall.  For a later housekeeping pass (Claudia's draft, not approved): make those waits fail with a clear message, or log each one that runs out.
- **Gnohio's tag was 6 px from the phone's edge before 3f**, not the 14 the order said.  It is 18 now, Gnafrica's 27, and neither spot moved.
- **The release note** follows `docs/releases/README.md`: 594 characters with the header, no em dashes, minor (no Known issues or How to update).  Handed to Nathan to post.
- **The deploy:** GitHub Pages timed out on draft.118's first deploy (its own "updating pages" step, after a clean build), and the re-run sat queued for hours.  This review's push starts a fresh one.

