# Work order: P3.6, calmer drawing: the factory line and text only when it changes (v0.1)

**Status:** Reviewed (built by Claude Code 2026-12-11, v0.2.0-draft.129; reviewed by Claudia 2026-12-11)
**Written by:** Claudia, 2026-12-11.  The five drafts and the bundled text fix were approved by Nathan 2026-12-11 ("Approved.").  **Approved by:** Nathan, 2026-12-11 ("approved.", with Claudia's two additions: a new shelf find jumps the line, and hidden panels may skip updates until shown).
**Model:** Opus 5.5

## Goal

Less drawing work every frame, with no change to the math: items enter the belt one at a time like a factory line, rares first, and the game writes numbers on screen only when they change.  Together they give the page headroom, so it stays smooth with a video playing beside it.

## Nathan's words (2026-12-11)

After P3.5: "I still see a little jitter just with the game itself and you here.  A few tricks here.  We slow down the rush of drawn items.  They don't really do anything.  So we could stage them one at a time.  one added, pause, one added, pause. like a factory line.  it shouldn't change anything math wise, just a visual draw."  Also: "It really jitters if I open another window with Youtube running."  (His Firefox decodes video in software: hardware video decoding is blocklisted on his machine.)

## Read first

- `CLAUDE.md`; P3.5's Result (its finding: about 81 layouts a second on the Shop Floor because shelf counts, shop prices, and cog counters are rewritten every frame; the shelf counts about 820 times a second); `docs/perf/` (Nathan's recordings).
- `js/ui.js`: `popItem`, `beltItem`, `flashShelf`, `updateShop`, `updateShelf`, `updateStats`, `updateCrew`, `updateFloor`, `updateHeader`; `js/main.js` (where those are called each frame).

## Do

1. `git pull` in `/srv/GW/Gnomeworks`.
2. **The factory line (Shop Floor belt):** a new icon enters the belt at most every `CONFIG.floor.beltGapSeconds` (0.9).  Items made in between are counted as always and simply not drawn.
3. **Rares jump the line:** an item of tier super rare or legendary, or any item that is new to the player's shelf, takes the next free spot ahead of ordinary items.
4. **No backlog:** the line holds at most one waiting item; a newer item replaces it, except that a rarer one is never replaced by a commoner one.  The belt never falls behind what is being made.
5. **Shelf flashes:** each shelf row flashes at most once per `CONFIG.floor.shelfFlashSeconds` (0.5), however many of that item land.
6. **The Machine's hatch pops:** the same limit as the belt, `CONFIG.machine.popGapSeconds` (0.9), with the same rare rule, while on The Machine view.
7. **Text only when it changes:** in every per-frame update (the shelf counts, the group counts and the shelf's footer, shop costs and owned counts, the Stats rows, the crew strip, the floor plates, and the header's cogs, rate, and items made), write `textContent` (or a style or class) only when the new value differs from what is shown; keep the last shown value beside each element.  Anything that is hidden (a closed tab, a view not shown) may skip its update until it shows, as long as it is correct the moment it appears.
8. **Nothing else changes:** the economy, the item rolls, collections, Stats numbers, saves, and every event are untouched.  Calm motion keeps its own rules.
9. **Measure:** in the Result, P3.4's kind of recording on Beast before and after, plus Chromium's layout count over 15 s on the Shop Floor with a full crew (P3.5 found about 1,271 with a drag, about 81 a second idle).  Nathan records again on his Firefox, with and without YouTube.
10. **Smoke checks:** belt icons arrive no closer than 0.9 s apart under heavy production, and a forced legendary appears on the next spot; shelf counts, shop prices, and the header still show the right numbers after buys, item drops, and view or tab switches; a hidden tab's numbers are right the moment it opens.
11. `GW.VERSION` to `0.2.0-draft.129`, `node tools/stamp.js`, a `CHANGELOG.md` entry; ARCHITECTURE (the factory line and the write-on-change rule), HANDOFF, TASKS.
12. **The release note:** a short real one: the belt now runs like a factory line, one item at a time with rares first, and the game runs lighter.  Check it against `docs/releases/README.md`.
13. Run the full smoke test, fill in the Result with the build time and the before and after numbers, set Status to Done, commit, and push.

## Do not

- Change any math, roll, or count (only what is drawn).
- Drop a rare or legendary from view.
- Install anything.

## Done when

- Belt icons and hatch pops arrive one at a time at the configured gap, rares first, with no backlog.
- Per-frame updates write only changed values, and the Result shows the layout count before and after.

## Result (filled in by Claude Code)

Built 2026-12-11 as **v0.2.0-draft.129**, 21:45 to 22:22 (about 37 minutes, two full smoke runs included).

**What was built (Do 2 to 7):**

- **The factory line** (`js/main.js`): the old pop queue (3 a second, up to 6 waiting) is replaced by one waiting spot.  A drawn item enters the belt at most every `CONFIG.floor.beltGapSeconds` (0.9) on the Shop Floor, or pops from the hatch at most every `CONFIG.machine.popGapSeconds` (0.9) on The Machine view.  Each item offered has a rank: its tier (common 0 to legendary 4), and a new shelf find counts as at least a super rare and wins ties.  A newer item takes the waiting spot unless the waiting one ranks higher, so a rare is never pushed out by a commoner one and the belt is never more than one item behind.  A new find that the economy's drawn sample missed (for big batches the sample is separate rolls) is offered from the event's new items, so it shows too.  Items passed over join the "+N items" float, as before.  `CONFIG.machine.maxVisualItemsPerSecond` is gone.  One side effect to know: the drop sound plays with each drawn item, so with a full crew it now plays about once a second in place of three times.
- **Shelf flashes** (`js/ui.js`, `flashShelf`): a row flashes at most once per `CONFIG.floor.shelfFlashSeconds` (0.5), and finds its tiles from the shelf's own list in place of a page-wide search.
- **Text only when it changes** (`js/ui.js`): `setText`, `setHidden`, `setStyle`, and `setProp` keep the last value written beside each element (`el._gw`) and write only when it differs.  Used for the shop rows (cost, owned, hidden, meter width, disabled, section heads), the Megagnome's shop row (`js/mega.js`, which also stopped removing and re-adding its classes four times a second), the shelf (item counts, group counts, NEW pill, footer), the Stats table (built once, then cell by cell; before, it was rebuilt from HTML four times a second while open), and the header (cogs, rate, next-item bar, items made).  `classList.toggle` with a force already does nothing when nothing changes, so classes needed no memo.  The crew strip and the floor plates were already rebuilt only when their signature changes; they are unchanged.  The gears (`js/gears.js`) write their `transform` only when it changes.
- **Hidden things wait:** the gears are not turned while the Shop Floor hides them (the first frame back on The Machine draws them; the angle keeps its count as before).  The shop in a closed tab and a shelf in a closed tab return early, and a closed shelf group skips its item counts (its group count and NEW pill still update).  Each catches up before it shows: the tab button's click runs its update, and a group's summary click writes that group's counts before the browser opens it.
- **Nothing else changed:** the economy, the rolls, the counts, collections, Stats numbers, saves, and events are untouched.  Calm motion has no belt rule, before or after.

**Smoke checks (Do 10),** a new `factory` pass (`ONLY=factory`), Chromium at 1400 x 900 with 120 of every gnome type (about 52,000 items a second):

| Check | Result |
| --- | --- |
| Belt icons in 5 s, closest two | 5, 900 ms apart (by the frame clock the game's gap uses) |
| Hatch pops in 5 s, closest two | 5 to 6, 900 ms apart |
| A forced legendary, sent with a common behind it | the next icon on the belt (200 to 285 ms later) and the hatch (435 to 517 ms) |
| An unfound uncommon the sample missed | the next icon |
| Six flashes on one row at once, then one 0.55 s later | 1 flash, then 1 |
| Header, shop costs and owned counts, open shelf counts, footer (read paused) | right after item drops, a group opening, a buy, a view switch, and the Shop tab reopening |
| A closed group's counts the moment its summary is clicked | right |
| A buy while the Shop tab is closed, read in the same click that opens it | right |
| The Stats tab's "Items made" as it opens | right |
| The gears on the Shop Floor; the first 80 ms back on The Machine | not redrawn; turned |
| The phone's (390 x 844) Shelf tab, group counts and footer as it opens | right (108 found) |

**Before and after (Do 9),** headless Chromium from Playwright on Beast, P3.4's setup: 1920 x 895, Night, 120 of every gnome type, the Shop Floor, 15 s.  "Drag": a Clone Attack on and clones dragged for about 13 s, with the game's own perf recorder running.  "Idle": just watching, no clones.  Two runs: one with both builds at once, one after the other; the counts held steady, the times did not.

| | Before (draft.128) | After (draft.129) |
| --- | --- | --- |
| Drag: frames, fps, worst gap, frames over 1.5x median | 899, 60, 16.8 ms, 0 | 899, 60, 16.8 ms, 0 |
| Drag: the game's own work (median, worst) | 0.2 ms, 2.9 to 4.2 ms | 0.2 to 0.3 ms, 2.2 to 4.8 ms |
| Drag: icons on the belt at once | 19 | 6 to 7 |
| Drag: layouts in 15 s | 1,048 | 1,005 to 1,018 |
| Drag: style recalculations | 2,161 to 2,224 | 1,085 to 1,329 (40 to 50% fewer) |
| Drag: layout time | 293 to 303 ms | 183 to 307 ms |
| Idle: layouts in 15 s | 1,222 to 1,223 (81 a second) | 1,074 (72 a second) |
| Idle: style recalculations | 2,306 to 2,346 | 1,286 to 1,566 (32 to 44% fewer) |
| Idle: layout time | 266 to 278 ms | 152 to 243 ms |

Page changes in 5 s, idle (a MutationObserver over the page):

| | Before | After |
| --- | --- | --- |
| Shelf item counts | 4,104 | 0 (every group closed; an open group's counts change about 4 times a second each, since they really change) |
| Gear `transform` | 1,200 | 0 |
| Shop costs, owned counts, row hidden | 836, 209, 76 | 0 |
| Shelf group counts, NEW pills, footer | 418, 38, 38 | 0 |
| Header cogs, rate | 300, 300 | 0 |
| Header items made | 300 | 263 |
| Station act swaps (`span.part` class) | 122 | 116 to 119 |

**What the numbers show:** the redundant writes are gone, and style work is roughly halved.  The layout count fell only from 81 to 72 a second because Chromium does one layout per frame if anything at all changed, and at this production the header's "Made" counter really changes in 263 of 300 frames (at lower production the cog counter does the same).  So the count of layouts is now set by the live counters, while each layout has less to do.  Headless Chromium paints nothing and holds 60 fps either way, so the frame numbers cannot show a difference; Nathan's Firefox recordings, with and without YouTube, are the real test.  **A next step if hitches remain (not approved, not built):** show the header's live counters a few times a second in place of every frame; that would remove most of the layouts left.  After that, the station act swaps and their drop-shadows (P3.5 step 7).

**Smoke test:** the first full run (469 s) passed everything except the new `factory` check: two belt icons 896 ms apart.  The check read the clock in its observer, a little after the frame; the game times the gap by the frame's clock.  The check now reads `document.timeline.currentTime`, the same clock, and the second full run (462 s) passed everything, `boxes` included.

**Release note:** `docs/releases/v0.2.0-draft.129.md` (553 characters):

```
**Gnomeworks v0.2.0-draft.129** (2026-12-11)
The conveyor belt now runs like a factory line, and the game runs lighter.

**Changed**
- Conveyor items enter the belt one at a time, with a short pause between each.  Super rares, legendaries, and new finds for your shelf always go first.  Your gnomes make just as many items as before; fewer of them ride the belt.
- The machine's hatch pops items at the same steady pace.
- The game redraws numbers only when they change, so it has more room to run smoothly, even with a video playing in another window.
```

## Review (Claudia)

**Passes.**  Read the diff, the Result, and its notes; no run of my own (Claude Code's second full run was clean, and nothing changes size or text).  `setText`, `setHidden`, `setStyle`, and `setProp` keep the last value on each element and touch the page only on a change; closed tabs and groups skip their updates and catch up in the click that opens them; the Stats table is built once and rebuilt only if its row count changes; shelf flashes are limited per row.

**Claude Code's unordered change, ruled by Claudia:** the drop sound now plays with each drawn item (about once a second at a full crew, from three).  Kept: it matches what the player sees, and it is in the spirit of the sound band (fewer sounds firing uselessly).

**Claude Code's next suggestion (not approved):** update the header's live counters a few times a second in place of every frame, since "Made" changes in nearly every frame and still costs a layout.  It waits on Nathan's Firefox recordings of draft.129.

**Release note:** fine as written (553 characters).

