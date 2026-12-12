# Work order: P3.5, a smoother Shop Floor (v0.1)

**Status:** Reviewed (built by Claude Code 2026-12-11, v0.2.0-draft.127; reviewed by Claudia 2026-12-11)
**Written by:** Claudia, 2026-12-11, from Nathan's three perf recordings.  **Approved by:** Nathan, 2026-12-11 ("approve").
**Model:** Opus 5.5

## Goal

The Shop Floor's moving things run on the graphics card (transform and opacity) in place of re-layout and repaint every frame, so the belt icons glide and a dragged clone follows the mouse.  Plus the toast that sits under the debug bar.  Nothing looks different.

## Nathan's words (2026-12-11)

"when dragging the clones over to the vat, the mouse is a bit jerky.  and the icons running across the screen seem to be a bit jerky."  On the debug bar: "Pop up messages on the debug menu are behind the debug menu.  I'm not too worried about it now, bot something to note."

## What the recordings say (Claudia, 2026-12-11)

Three 15 second recordings on Beast, Firefox 162 on Linux, 1920 x 895, 60 Hz, a full crew (77 to 178 of each type, about 2,800 page elements), Night theme (drag, watch, and a Pressure Spike start; the files are in `docs/perf/`, numbers below):

| Recording | fps | Frames over 1.5x the median | Worst gap | Game's own work (median, worst) |
| --- | --- | --- | --- | --- |
| 1, dragging clones | 53.1 | 253 of 795 | 67 ms | 1 ms, 15 ms |
| 2, just watching | 56.7 | 212 of 848 | 92 ms | 1 ms, 11 ms |
| 3, a Pressure Spike start | 57.7 | 234 of 864 | 71 ms | 1 ms, 17 ms |

The game's own code is about 1 ms a frame, so the lost frames are the browser's layout and painting, and they happen while just watching too: about one frame in four runs long, and every second has a hitch of 37 to 92 ms.  The machine was nearly idle (Nathan's process list).

## Read first

- `CLAUDE.md`; this order's recordings above; `css/style.css` (`.belt`, `@keyframes belt`, `.belt-item` and `@keyframes ride` near lines 711 to 716, `.clone-arrow` and `#floor.dragging-clone` near 1134, `.part-vat.vat-ready` near 1139, the toast and `.debug-bar`); `js/ui.js` (the belt near line 366, `beltItem`); `js/clones.js` (the drag, `moveTo`, near lines 70 to 100); `js/perf.js` (to record after).

## Do

1. `git pull` in `/srv/GW/Gnomeworks`.
2. **Belt items glide on transform:** `@keyframes ride` moves each item with `transform: translateX(...)` from the belt's left end to its right end in place of animating `left`; the item's start spot, the 6 second ride, the fades, and the pause rule stay the same.  Keep the existing `translate(-50%, -85%)` offset in the same transform.
3. **The belt texture scrolls on transform:** in place of animating `background-position`, the belt's texture sits on an inner strip (wider than the belt by one texture tile) that moves with `translateX` and repeats seamlessly, clipped by the belt (`overflow: hidden`).  Same speed, same look, the pause rule kept.
4. **A dragged clone moves on transform:** while held, the clone follows the pointer with a `transform: translate(...)` from where the drag began, updated at most once per frame (`requestAnimationFrame`; the latest pointer position wins); on release its final spot is written back as it is today, so the vat check, the drop, and the fling are unchanged.
5. **The glows become cheap:** the clone arrows' and the vat's green glows (`#floor.dragging-clone .clone-arrow svg` and `.part-vat.vat-ready > img`, each two stacked `drop-shadow` filters) are drawn once and pulse by `opacity` only: a glow layer (a blurred copy made once, or one `drop-shadow` set and never changed while animating) behind the shape whose opacity animates.  The same look at rest and at the brightest point.
6. **The toast above the debug bar:** toasts and pop-ups show above the `?debug=1` bar (Nathan's screenshot: `docs/art-style/references/bug-debug-bar-covers-toast-2026-12-11.png`).  Normal play does not change.
7. **Leave for later:** the drop-shadow on every station picture (`.station img`), unless the after recording still shows hitches; report what you think it costs.
8. **Record after:** in the Result, the same kind of recording as P3.4's sample on Beast, before and after this change (a full crew, the Shop Floor, a clone dragged).  Nathan records again on his Firefox after.
9. **Smoke checks:** the belt items still cross the whole belt in 6 seconds and stop when paused; a dragged clone still lands in the vat and is caught; the arrows and vat still glow while a clone is held; the toast shows above the debug bar.  Calm motion behaves as before (its own rules for the belt and the glows).  Screenshots of the floor before and after look the same.
10. `GW.VERSION` to `0.2.0-draft.127`, `node tools/stamp.js`, a `CHANGELOG.md` entry; ARCHITECTURE (how the floor animates), HANDOFF, TASKS.
11. **The release note:** players see a smoother Shop Floor on desktop, so a short real note: the belt and dragging clones are smoother.  Check it against `docs/releases/README.md`.
12. Run the full smoke test, fill in the Result with the build time and the before and after numbers, set Status to Done, commit, and push.

## Do not

- Change how anything looks, its speed, or any rule (the vat, the fling, the belt timing).
- Change the station pictures or bake shadows into art (step 7 is a report only).
- Install anything.

## Done when

- The belt items, the belt texture, a dragged clone, and the glows animate with transform or opacity only.
- The toast shows above the debug bar.
- The Result has before and after recordings.

## Result (filled in by Claude Code)

Built 2026-12-11 as **v0.2.0-draft.127**, 20:17 to 20:37 (about 20 minutes, one full smoke run included).

**What was built (Do 2 to 6):**

- **Belt items** (`css/style.css`, `js/ui.js`): each item sits at the belt's left end (`left: var(--ride-from)`, as before) and `@keyframes ride` slides it from `translateX(0)` to `translateX(var(--ride-dist))`, with the `translate(-50%, -85%)` offset kept in the same transform.  `buildFloor` sets `--ride-dist` to the belt's width in `cqw` (the floor is the size container) and no longer sets the unused `--ride-to`.  Same 6 s, same fades (0 to 6%, 90 to 100%), same pause rule.
- **Belt texture:** `.belt` now clips (`overflow: hidden`) a new `.belt-strip`, the same repeating gradient on a strip one tile (3.6cqw) wider than the belt, starting one tile left of it so the pattern lines up as before; `@keyframes belt` slides it `translateX(0)` to `translateX(3.6cqw)` every 1.1 s.  `body.paused .belt-strip` pauses it.
- **A dragged clone** (`js/clones.js`): the grab places him with `left` and `top` as before and measures the drop spot once (`dropSpot()`).  Each `pointermove` stores the latest position and asks for one `requestAnimationFrame`; that frame sets `transform: translate(<dx>px, <dy>px) translate(-50%, -6%)` from where the grab began and checks the vat against the stored drop spot (`overSpot`), calling `markVat` only when the answer changes.  Before, every `pointermove` wrote `left` and `top` and measured the floor, the vat, and a clone (three forced layouts per event).  On release the transform is cleared, his spot is written back to `left` and `top` from the release point (from the last move on a `pointercancel`, which may carry no position), and a style flush settles that spot before the release styles, so the sploosh's shrink starts where it did.  The vat check on release, the sploosh, the drop, and the fall are the same code as before.  `.clone.held` has `will-change: transform`.
- **The glows:** the arrow is two copies of its SVG: `.arrow-rest` carries the old resting glow, `.arrow-hot` (on top) the old held glow, each filter set once.  `#floor.dragging-clone` swaps them by opacity (before, holding a clone changed the filter).  The ready vat gets `.vat-glow`, a copy of its picture with the old green glow (made the first time by `markVat`, kept on the vat's current picture), over the plain picture; `.vat-ready` shows it and hides the plain one by opacity.  The old rule replaced the station's dark drop-shadow with the green glow on the ready vat, and this keeps that look.  The arrow's bob is still `transform`.  There is no glow pulse in the game to move to opacity: the glows switch on and off, and now they do it by opacity only.
- **The toast above the debug bar** (`js/main.js`, `css/style.css`): with `?debug=1`, `--debug-bar-h` is set to the bar's top from the window's bottom (a `ResizeObserver` on the bar and window resize), and `#toast`'s `bottom` is `calc(18px + var(--debug-bar-h, 0px))`.  Without `?debug=1` the variable is unset and the toast is where it was.  At 1400 x 900 the toast's bottom is now 18 px above the bar (it overlapped it by 16 px); at 390 x 844, where the bar wraps to several rows, 18 px above it (it overlapped it by 88 px).  The pop-ups that cover the screen (the Pressure Spike stage, the map viewer, the tutorial pages) were already above the bar.  The Megagnome's hunt (z-index 50) still sits under the bar's corner, as before; it is debug only and I left it, so the bar's buttons stay reachable during a hunt.

**Smoke checks (Do 9),** a Playwright script on both builds, before and after, at 1400 x 900 and 390 x 844, Night:

| Check | Before (draft.126) | After (draft.127) |
| --- | --- | --- |
| A belt item's center, share of the belt, at 0, 3, and 6 s | 0, 0.50, 1.00 (wide); 0, 0.49, 0.99 (phone) | 0, 0.49, 0.99 (wide); 0, 0.49, 1.00 (phone) |
| Opacity at 0, 0.5 to 5 s, 6 s | 0, 1, 0 | 0, 1, 0 |
| Paused for 0.7 s: item and texture move | 0 px, no change | 0 px, no change |
| A clone dragged over the arrow: vat ready, the arrow and vat glow | yes | yes, the same clone spot to the pixel (418 px wide, 546 px phone) |
| Released there: splooshed and caught (toast) | 1 | 1 |
| Released elsewhere: falls and carries on, no leftover transform | yes | yes |
| Toast clear of the debug bar | no | yes |

Screenshots of the floor with a clone held over the vat, before and after, match by eye on both layouts (the arrow's held glow, the vat's glow, the belt); the pixel differences are the live floor itself (the gnomes' poses, the random belt items, where the clones wander).  Calm motion keeps its own rules: `.clone.calm` and `html.calm .clone-arrow` are untouched, and there is no Calm rule for the belt, before or after.

**Before and after recordings (Do 8),** headless Chromium from Playwright on Beast, as in P3.4's sample: 1920 x 895 (Nathan's size), Night, 120 of every gnome type (2,600 page elements), the Shop Floor, a Clone Attack on, a clone dragged for about 13 of the 15 s.  Beside the recorder's file, Chromium's own counters over the same window:

| | Before (draft.126) | After (draft.127) |
| --- | --- | --- |
| Frames, fps, worst gap | 899, 60, 16.8 ms | 899, 60, 16.8 ms |
| Frames over 1.5x the median | 0 | 0 |
| The game's own work (median, worst) | 0.2 ms, 2.2 ms | 0.2 ms, 2.2 ms |
| Layouts in the 15 s | 1,844 | 1,271 (31% fewer) |
| Style recalculations | 3,222 | 2,587 (20% fewer) |
| Layout time | 383 ms | 320 ms |

**What the numbers can and cannot show:** headless Chromium paces frames on its own clock and paints nothing to a screen (Beast's display is not open to the `gwcode` user, so a headed run failed: "Missing X server"), so frames stay at 60 before and after.  The layout counts are real: the drag no longer lays the page out on every pointer event.  Nathan's Firefox recording is the real test (Do 8: he records again).  **One more finding for later (not approved, not built):** with the floor just watched and no clones, the page still lays out about 81 times a second before and after this change, because the game rewrites text every frame even on the Shop Floor: in 5 s with a full crew, 4,104 changes to the item shelf's counts (`tile-count`), 836 to the shop's costs, 418 to the shelf's group counts, 300 each to the cog, per-second, and items-made counters, and 1,200 `transform` writes to The Machine's gear SVG while it is out of sight.  Writing only when the text changes, and not animating the hidden gear, is the likely next fix if Nathan's recording still shows hitches.

**Station drop-shadows (Do 7, report only, nothing changed):** 29 of the 30 station pictures with a full crew carry `filter: drop-shadow(0 .8cqh .7cqh ...)` (20 visible at once; the rest are the hidden action frames).  In Chromium a still picture's shadow is drawn once and kept, so I expect it costs little there; each act swap (`.part.act`, about 10 a second with a full crew) redraws that station's shadow.  Firefox on Linux draws filters on the graphics card each frame its area changes, so it may cost more there; I cannot measure Firefox on Beast.  My guess is it is the smaller cost next to the every-frame layout above.  Baking the shadows into the art would remove it, and that waits for Nathan's call.

**Smoke test:** the full run (479 s) passed everything except `boxes` on desktop, "an old save's rows load with box types ["plain"]", the same flake as in P3.4's first run.  It passed alone (`ONLY=boxes`, 166 s).  That is twice now in a parallel full run, each time passing alone; it looks like a timing race in the check that reloads a second page after 400 ms, and it is worth a housekeeping fix.

**Release note:** `docs/releases/v0.2.0-draft.127.md` (337 characters):

```
**Gnomeworks v0.2.0-draft.127** (2026-12-11)
The Shop Floor runs smoother on desktop, with the same look and speeds.

**Fixed**
- Conveyor items glide across the belt, and the belt itself scrolls more smoothly.
- A clone you drag in a Clone Attack follows your mouse or finger closely.  Thanks, Nathan, for the report and the recordings.
```

## Review (Claudia)

**Passes.**  Read the diff, the Result, and its notes; no run of my own (nothing looks different, and Claude Code compared before and after screenshots and pixel spots on both versions).  The drag follows on transform once a frame and writes left and top back before the sploosh or the drop; a cancel uses the last spot.  The vat check measures the drop spot once at the grab, which holds while nothing on the floor moves under a held clone.  The arrows swap two pre-glowed copies by opacity, and the ready vat shows a glowing copy by opacity.  The toast moves above the bar only with `?debug=1`.

**Claude Code's next finding (not approved):** the Shop Floor still lays out about 81 times a second because shelf counts, shop prices, and cog counters are rewritten every frame (the shelf counts about 820 times a second).  Writing text only when it changes is the likely next fix; Nathan's Firefox recording decides.

**Release note:** fine, with one edit (Claudia): "Thanks, Nathan, for the report and the recordings" comes out, since Nathan posts the note himself.

