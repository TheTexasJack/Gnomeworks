# Work order: P3.8, the stop-and-go belt and the item mix (v0.1)

**Status:** Reviewed (built by Claude Code 2026-12-11, v0.2.0-draft.131; reviewed by Claudia 2026-12-11) (v0.2.0-draft.131, 2026-12-11)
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

Built 2026-12-11 as **v0.2.0-draft.131**, 23:12 to about 23:32 (about 20 minutes, one full smoke run of 7 min 36 s included).

**What was built:**

- **The mix (Do 2):** `TIER_RANK` in `js/main.js` gives common, uncommon, and rare the same rank (0), so a newer ordinary item always takes the waiting spot.  Super rares (3), legendaries (4), and new shelf finds (at least 3.5) still outrank them and are never pushed out by an ordinary item.  This covers the belt and the hatch.  Over 20 steps with a full crew the belt showed common 11 to 15, uncommon 4 to 6, rare 1 to 3 (three runs).
- **The stop-and-go belt (Do 3 to 7):** `CONFIG.floor.belt` = `{ slots: 7, holdSeconds: 1.0, slideSeconds: 0.35, fadeSeconds: 0.15, tile: 3.6 }`; `beltGapSeconds` is gone.  `js/ui.js` keeps the belt's own state and clock (`beltItem`, `beltSlide`, `beltSettle`, `beltTick`).  `drainPops` hands over the waiting item when `UI.beltReady()` says the first slot is free and nothing is sliding; it fades into slot 0 (0.15 s, no slide) with its drop sound, the belt holds 1.0 s, then every item slides one slot right in 0.35 s and the one in the last slot fades out as it slides off.  With nothing waiting the belt stays still until an item arrives, then places it and holds a full second before sliding.  Slots are centered at (i + 0.5) of the belt's width over 7.  The texture strip moves one slot in the same 0.35 s with the same easing and holds still with the items; it is one slot plus one stripe tile wider than the belt and keeps its offset modulo the tile, so the wrap never shows.  Everything moves with Web Animations on `transform` and opacity; between steps each item's slot is written to its inline `transform`, so nothing changes layout during a slide.  `@keyframes ride`, `@keyframes belt`, and `--ride-dist` are gone.
- **Calm motion (Do 8):** at each step under Calm, items fade out and back in one slot along (the move happens while invisible) and the last one fades away; the texture holds still.  Same 1.35 s cycle.  Before this, Calm had no belt rule.
- **Pause and the Shipping view (Do 9):** pausing stops the belt's clock and pauses the step's animations mid-slide; resuming finishes the step.  Off the Shop Floor the belt is cleared (the Shipping view, as today, and also The Machine view, since the belt now runs on a clock that only ticks on the Shop Floor; coming back it fills again one step at a time).  Rebuilding the floor (a phone turned between layouts) clears it too.
- **The hatch (Do 10) and the drop sound (Do 11):** unchanged but for the mix.  The sound now plays about once per step on the Shop Floor, with each item's own tier sound.
- **No math, roll, or count changed.**  The belt's look and size are the same.

**Smoke check (Do 12),** the `factory` pass, Chromium at 1400 x 900, 120 of every gnome type (about 52,000 items a second):

| Check | Result |
| --- | --- |
| Tiers over 20 steps | common 15, uncommon 4, rare 1 (full run); every run had at least 2 tiers |
| Where items appear | only slot 0, every step |
| Each slide | every item one slot right, the last one gone |
| Holds | average 991 ms (each within 60 ms of 1.0 s) |
| Slides | average 359 ms (each within 60 ms of 0.35 s) |
| No production | still (idle, no item or texture move over 2 s) |
| A forced legendary, sent with a common behind it | the next item placed (200 to 267 ms later) |
| Under Calm | no item moved and the texture held still mid-step |
| Paused mid-slide | nothing moved over 1.5 s; the slide finished after resuming |
| Hatch | pops 900 ms apart, a forced legendary next, as P3.6 |

The full smoke test passes (`node tools/smoke-test.js`, 456 s, "All clear").

**Stills and clip (desktop, 1400 x 900, a full crew), in `tools/out/` on Beast:** `p3-8-belt-strip-desktop.png` (12 stills of the belt about 200 ms apart, each labeled with its time and phase: an item fades into the first slot, the belt holds, slides one slot, holds again; the items are a mix, toilet paper, a salt shaker, a ladder, a gear, a boomerang, dice, a wand) and `p3-8-belt-desktop.webm` (about 15 s of the Shop Floor from page load).

**One thing to know:** the belt now steps on its own clock in the game loop, so on a very slow frame (a busy phone) a hold or slide can end a frame late; the smoke run measured within 60 ms each time.

**Release note (`docs/releases/v0.2.0-draft.131.md`, 679 characters):**

```
**Gnomeworks v0.2.0-draft.131** (2026-12-11)
The Shop Floor belt now runs like a stop-and-go assembly line, with every kind of item again.

**Fixed**
- The belt showed only Tiny Monsters, and every drop made the rare TING.  Now it carries the full mix: junk, uncommons, and rares, each with its own sound.  Super rares, legendaries, and new finds for your shelf still go first.
- The machine's hatch pops the full mix too.

**Changed**
- The belt moves in steps: an item appears, the belt holds for a second, then everything slides one spot down the line.  When your gnomes have nothing new, the belt waits.
- With Calm motion on, items fade from spot to spot and nothing slides.
```

## Review (Claudia)

**Passes.**  Read the diff, the Result, and its notes; no run of my own (no layout or text sizing changed, and Claude Code's full run was clean).  `TIER_RANK` puts common, uncommon, and rare on one rank, so the newest ordinary item takes the waiting spot; super rares, legendaries, and new finds still outrank them.  The belt asks the line for an item only when its first slot is free during a hold, so it steps only with something to place; the hatch keeps its gap.  The measured cycle (991 ms holds, 359 ms slides) and the mix over 20 steps (about 15 common, 4 uncommon, 1 rare) match the order.

**Claude Code's difference, ruled by Claudia:** leaving the Shop Floor for The Machine also clears the belt, and it refills one step at a time on return.  Kept: the belt's clock runs only on the Shop Floor, and a belt frozen mid-step while away would look stranger than a fresh one.

**Release note:** fine as written (680 characters).

