# Work order: P3.4, the perf recorder (v0.1)

**Status:** Reviewed (built by Claude Code 2026-12-11, v0.2.0-draft.126; reviewed by Claudia 2026-12-11)
**Written by:** Claudia, 2026-12-11.  The recorder's design was approved by Nathan 2026-12-11 ("approve!").  **Approved by:** Nathan, 2026-12-11 ("approve").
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

Built 2026-12-11 as **v0.2.0-draft.126**, 19:47 to 20:10 (about 23 minutes, two full smoke runs included).

**What was built:**

- `js/perf.js` (new, `GW.perf`), loaded before `main.js`.  "Record perf" in the `?debug=1` bar records `CONFIG.debug.perf.seconds` (15; new `CONFIG.debug.perf` holds the seconds, the refresh estimate's frame minimum, the blob link's life, and the words).  The button counts down ("Recording… 12"); a second tap stops early and saves.
- The file has every section in Do 3, each with an `about` line in plain words: `frames`, `gameWork`, `longTasks` (`supported: false, note: "not supported"` where missing), `pointer` (page-wide and `held`, plus the coalesced count), `timeline` (one line per second: frames, worst gap, pointer events, clone held; added so a hitch can be matched to the drag), `scene` (once a second), `settings`, `device`.  No save data.
- Named `gnomeworks-perf-<version>-<YYYYMMDD-HHMMSS>.json`, about 11 KB for 15 s.  Downloads through a link, or opens in a new tab where the browser has no download link (a browser that silently blocks a download cannot be detected from the page).  Toast "Perf saved: <file name>".
- **Off by default:** `main.js` hands its loop to `GW.perf.wrap(frame)` only with `?debug=1`; without it the loop is `frame` exactly as before.  With `?debug=1` and not recording, the wrap checks one flag.  No listener or observer exists until the tap.  Nothing that moves changed.
- **Refresh estimate:** the median gap of the first second's frames when the pointer was still; if the pointer moved in that second, all of that second's frames (the file says which).
- **Smoke test:** `perfCheck`, its own pass (`ONLY=perf`), as in Do 6, plus the stop-early tap.  Screenshot `perf-toast-desktop.png`.
- Docs: CHANGELOG, ENVIRONMENT (the debug bar's buttons, all of them now), ARCHITECTURE (the file table), HANDOFF, TASKS.

**Smoke test:** the full run passed (487 s).  The run before it had one failure in `boxes` on desktop ("an old save's rows load with box types [\"plain\"]"), a check that reloads a second page after 400 ms; it passed alone (`ONLY=boxes`) and in the next full run, so it looks like a timing flake under load, unrelated to this change.  Worth watching.

**Sample recording on Beast** (headless Chromium from Playwright, 1400 x 900, the Shop Floor with 70 of every gnome type, Clone Attack on, a clone dragged for 8 of the 15 seconds):

- Frames: 899, 60 fps average, median 16.7 ms, 95th percentile 16.7, worst 16.8, 0 over 1.5x or 3x the median.
- The game's own work: median 0.2 ms, 95th percentile 1.0, worst 3.9.
- Long tasks: supported, 0.
- Pointer: 44.9 events a second over the page; held 8.2 s, 480 events, 58.8 a second, median gap 16.9 ms.
- Scene: the floor, 18 belt items, 4 clones, 2,623 page elements.  Refresh estimate 59.9 Hz; 32 threads.

**Caveat:** headless Chromium paces frames on its own clock and paints nothing to a screen, so it cannot show the jerkiness Nathan sees; these numbers only prove the recorder works.  The diagnosis needs Nathan's own recording from his desktop browser: open the live game with `?debug=1`, go to the Shop Floor, start a Clone Attack with the debug bar's "Clones," tap "Record perf," and drag clones (and watch the belt) until it saves.  The low game-work numbers do already point toward Claudia's suspects (layout and paint from `left` and `top`, outside `frame`) rather than the game's own code.

**Release note:** `docs/releases/v0.2.0-draft.126.md`: "No public note: this version adds only a debug tool.  Nothing to post."

## Review (Claudia)

**Passes.**  Read the diff, the Result, and its notes; no run of my own.  `main.js` hands its loop to `GW.perf.wrap` only with `?debug=1`, and the wrap is one flag check when not recording.  The drag is detected through the existing `dragging-clone` class, so `clones.js` is untouched.  The `boxes` failure in the first full run passed alone and in the second full run, so it is logged as a parallel-run flake.  The toast under the debug bar is a known issue (Nathan's screenshot), now in TASKS.

**For P3.5, a third suspect (Claudia):** while a clone is held, `#floor.dragging-clone .clone-arrow svg` gets two large `drop-shadow` filters with a faster animation (css/style.css near line 1135).  Big blurred filters repaint every frame, and Firefox on Linux (Nathan's browser) pays heavily for them.  Nathan's process list (2026-12-11) shows the machine nearly idle, so the jerkiness is not system load.

