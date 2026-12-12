# Work order: P3.6, calmer drawing: the factory line and text only when it changes (v0.1)

**Status:** Approved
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

## Review (Claudia)
