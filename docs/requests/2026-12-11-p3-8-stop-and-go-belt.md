# Work order: P3.8, the stop-and-go belt and the item mix (v0.1)

**Status:** Approved (queued after P3.7)
**Written by:** Claudia, 2026-12-11.  Claudia's eight drafts were approved by Nathan 2026-12-11 ("approved").  **Approved by:** Nathan, 2026-12-11 ("approved.").
**Model:** Opus 5.5

## Goal

Two fixes to P3.6's factory line.  The belt shows the full mix of items again, and it moves like an assembly line: an item appears, the belt slides one step, it holds for a second, and so on.

## Nathan's words (2026-12-11)

On draft.129: "The machine is only putting out tiny monsters.  It removed all the other stuff.  That's not what I wanted.  and now it constantly TINGS because of it."  Then: "So what it is right now is a line of constant flowing tiny monsters and poops.  What I wanted is the same as before, but it would produce one, pause for a second, then slide across and produce another, slide across and then another.  1 second pause inbetween instead of a constant flow."

**The cause (Claudia's order, P3.6 step 4):** "a rarer one is never replaced by a commoner one."  At a full crew about three items land in each 0.9 s gap, nearly every gap holds a rare-tier item (the Tiny Monsters), so the waiting spot is always a rare one and every drawn item plays the rare sound.

## Read first

- `CLAUDE.md`; `docs/requests/2026-12-11-p3-6-calmer-drawing.md` (its Result and Review); `js/main.js` (the factory line: `TIER_RANK`, `lineRank`, `lineOffer`, `drainPops`, near lines 158 to 196); `js/ui.js` (`beltItem`, the belt and its strip from P3.5); `css/style.css` (`.belt`, `.belt-strip`, `.belt-item`, `@keyframes ride` and the strip's animation); `CONFIG.floor`.

## Do

1. `git pull` in `/srv/GW/Gnomeworks`.
2. **The mix:** in the line, common, uncommon, and rare all rank as ordinary (the same rank), so a newer ordinary item always takes the waiting spot.  Super rares, legendaries, and new shelf finds still outrank them and take the next spot, and a waiting one of those is not pushed out by an ordinary item.  This applies to the belt and the Machine's hatch.
3. **The stop-and-go belt (the Shop Floor):** the belt has `CONFIG.floor.belt.slots` (7) evenly spaced slots along its length.  It runs in steps: it **holds** for `CONFIG.floor.belt.holdSeconds` (1.0), then everything on it **slides one slot** to the right in `CONFIG.floor.belt.slideSeconds` (0.35), then holds again.
4. **Placing items:** during a hold, if an item is waiting in the line, it appears in the first slot (a quick fade in, no slide).  Then the belt slides.  The item in the last slot fades out as it slides off the end.
5. **Only step with something to place:** if no item is waiting when a hold ends, the belt stays still until one arrives; then it places it and the cycle runs.  A slow early factory looks slow.
6. **The belt texture** (P3.5's strip) moves only during a slide, by exactly one slot's distance, in the same 0.35 s, so the belt and its items move together; it holds still with them.
7. **Cheap to draw:** the items ride in one row that moves on `transform` (or each item moves on `transform`), never `left`; nothing changes layout during a slide.  P3.5's and P3.6's gains stay.
8. **Calm motion:** no slide.  Items fade in and out in their slots in place, on the same 1.35 s cycle; the texture holds still.
9. **Pause and the Shipping view:** pausing freezes the cycle mid-step and resumes it; resting (the Shipping view) clears the belt as today.
10. **The Machine's hatch pops** stay as P3.6 built them (one every `CONFIG.machine.popGapSeconds`), with the mix fix from step 2.
11. **The drop sound** stays with each drawn item (P3.6), so it now plays about once per step, with the item's own tier sound.
12. **Smoke check:** update P3.6's factory check: with heavy production the belt shows several tiers (not only rare ones) over 20 steps; items appear only in the first slot and move one slot per step; holds measure about 1.0 s and slides about 0.35 s; with no production the belt holds still; a forced legendary appears at the next step; under Calm nothing slides; paused, nothing moves.
13. `GW.VERSION` to the next draft number after P3.7 (`0.2.0-draft.131` if P3.7 is draft.130), `node tools/stamp.js`, a `CHANGELOG.md` entry; ARCHITECTURE (the stepped belt), HANDOFF, TASKS.
14. **The release note:** the belt now runs like a stop-and-go assembly line with the full mix of items again (the draft.129 note said items came one at a time; this one fixes that only Tiny Monsters were showing).
15. Run the full smoke test, fill in the Result with the build time, a short clip or a strip of stills of the belt on desktop, set Status to Done, commit, and push.

## Do not

- Change any math, roll, or count.
- Change the hatch's pace, the belt's look, or its size.
- Install anything.

## Done when

- The belt shows the full mix of items, and it steps: appear, slide one slot, hold a second.
- With no items it holds still, and under Calm it fades in place.

## Result (filled in by Claude Code)

## Review (Claudia)
