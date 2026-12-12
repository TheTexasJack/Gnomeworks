# Work order: P3.5, a smoother Shop Floor (v0.1)

**Status:** Draft (waiting on Nathan's approval)
**Written by:** Claudia, 2026-12-11, from Nathan's three perf recordings.  **Approved by:** (not yet)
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

## Review (Claudia)
