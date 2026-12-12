# Work order: P3.4, the perf recorder (v0.1)

**Status:** Draft (waiting on Nathan's approval)
**Written by:** Claudia, 2026-12-11.  The recorder's design was approved by Nathan 2026-12-11 ("approve!").  **Approved by:** (not yet)
**Model:** Opus 5.5

## Goal

A debug-only tool that records 15 seconds of how smoothly the game runs and downloads the numbers as a JSON file, so Nathan can send it to Claudia for diagnosis.  It changes nothing in normal play.

## Nathan's words (2026-12-11)

"One desktop improvement.  when dragging the clones over to the vat, the mouse is a bit jerky.  and the icons running across the screen seem to be a bit jerky.  Why don't you put in a debug stats that I can export to you for diagnosis."

**Claudia's suspects (for the fix that follows, P3.5; not part of this order):** the belt items ride by animating `left` (`@keyframes ride`, css/style.css near line 715), which re-lays out the page every frame on the main thread; and the clone drag moves the clone with `style.left` and `style.top` on every `pointermove` (js/clones.js near lines 81 and 97).  Both would be smoother on `transform`.  This order only measures.

## Read first

- `CLAUDE.md`; `js/main.js` (the `frame` loop near line 246, the `?debug=1` bar near line 589); `js/clones.js` (the drag); `js/ui.js` (`beltItem`).

## Do

1. `git pull` in `/srv/GW/Gnomeworks`.
2. **A "Record perf" button** in the `?debug=1` bar (only there).  A tap starts a 15 second recording (`CONFIG.debug.perf.seconds`, a new key); the button reads "Recording… 12" counting down, then "Record perf" again.  A second tap while recording stops it early and saves what it has.
3. **What it records** (every measurement in the file's own plain words):
    - **Frames:** every `requestAnimationFrame` gap in the recording: count, average fps, median, 95th percentile, and worst frame time in ms, and how many frames took longer than 1.5 and 3 times the median (dropped frames).
    - **The game's own work:** the time spent inside `frame` (the main loop) each frame: median, 95th percentile, worst.  Wrap the existing call; do not change what it does.
    - **Long tasks:** `PerformanceObserver` for `longtask` where the browser supports it (count, total ms, the longest); say "not supported" where it does not.
    - **Pointer:** `pointermove` events per second over the whole page, and separately while a clone is held (the drag), with the median gap between them.
    - **Scene, sampled once a second:** the view, the number of belt items and clones on screen, the count of each gnome type owned, and how many DOM elements the page has.
    - **Settings:** Calm motion (on or off, and whether the device asks for reduced motion), Theme, chatter on or off.
    - **Device:** user agent, screen and viewport size, `devicePixelRatio`, a refresh rate estimate (the median frame gap while idle in the first second), hardware concurrency, and the game version.
4. **The file:** at the end it downloads `gnomeworks-perf-<version>-<YYYYMMDD-HHMMSS>.json` (a small object, pretty printed, under about 50 KB; no save data, no personal data beyond the browser's user agent) and shows a toast "Perf saved: <file name>".  Where a download is blocked, it opens the JSON in a new tab instead.
5. **Off by default:** nothing records, observes, or wraps anything unless the button is tapped, and only with `?debug=1`.  The wrap of `frame` costs nothing when not recording.
6. **Smoke check `perfCheck`:** with `?debug=1`, record 2 seconds (shorten through the config in the test), check that a file is offered with every section above present and numbers in sane ranges; without `?debug=1` the button is not there.  Add `perf` to the names `ONLY=` takes.
7. `GW.VERSION` to `0.2.0-draft.126`, `node tools/stamp.js`, a `CHANGELOG.md` entry; ENVIRONMENT.md (the debug bar's buttons), HANDOFF, TASKS.
8. **The release note:** debug tools stay out of the notes, and nothing else changes for players, so `docs/releases/v0.2.0-draft.126.md` holds one line: "No public note: this version adds only a debug tool.  Nothing to post."
9. Run the full smoke test, fill in the Result with the build time and a sample recording's numbers from Beast (desktop, the Shop Floor with a full crew, while dragging a clone), set Status to Done, commit, and push.

## Do not

- Change the belt, the clone drag, or anything that moves (that is P3.5, after the numbers).
- Record anything without the button, or outside `?debug=1`.
- Send the file anywhere; it only downloads.
- Install anything.

## Done when

- With `?debug=1`, "Record perf" records 15 seconds and downloads a JSON file with frames, the game's own work, long tasks, pointer rates, the scene, settings, and the device.
- Without `?debug=1` nothing changes.

## Result (filled in by Claude Code)

## Review (Claudia)
