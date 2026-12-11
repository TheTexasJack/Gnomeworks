# Work order: Producers P2, the Gnome Engineer (v0.1)

**Status:** Reviewed (built by Claude Code 2026-12-11, v0.2.0-draft.120; reviewed by Claudia 2026-12-11)
**Written by:** Claudia, 2026-12-11, from the Engineer talks (2026-12-10 and 11).  **Approved by:** Nathan, 2026-12-11 ("Your changes approved.")
**Model:** Opus 5.5

## Goal

Add the Gnome Engineer, the first of the 1.0 producers: a seventh gnome type in the shop with his own x2 upgrade line, working in slot 7 of the Shop Floor as a looping animation (he taps the gauge, turns the valve wheel, lets out steam, and wipes his brow).  He follows the crew's rules for Calm motion, pause, and the Shipping view rest.  While here, the Shop Floor's name plates shrink to fit on a phone.

## Nathan's words and decisions

Everything below is approved.  The design and the history are in [DESIGNS.md](../DESIGNS.md), "The Engineer on the Shop Floor."

- **Name and numbers (Nathan, 2026-12-10, "Drafts approved."):** "Name: Gnome Engineer, like Gnome Wizard, with Engineer on the plaque."  Price 20M, 7,500 clicks per second each, growth 1.15, unlocks at 12.5M cogs seen.
- **His x2 line (prices approved 2026-12-10; names and lines approved 2026-12-11, "approved."):**

| Own | Price | Name | Line |
|---|---|---|---|
| 5 | 250,000,000 | Fresh Gaskets | No more hissing leaks.  Engineers x2. |
| 15 | 2,500,000,000 | Clean Glass | Now he can read the gauge without squinting.  Engineers x2. |
| 30 | 30,000,000,000 | Lucky Rag | Never washed.  Never fails.  Engineers x2. |
| 50 | 375,000,000,000 | Steam Whistle | Toot toot!  The loudest boiler in Gnomadica.  Engineers x2. |

- **His shop line (2026-12-11, "approved."):** "Taps the gauge, turns the wheel, wipes his brow."
- **Slot 7 at height 17, the crew's height (2026-12-11):** "yes, it looks right." and "the placement is good."  The pictures he approved: `docs/art-style/references/engineer-floor-test-v0.1-desktop.png` and `-phone.png`, with a clip each.
- **How he plays in the game (2026-12-11, "approved."), Claudia's six drafts:**
    1. One animated WebP, 168 px tall, 10 frames a second, no breath: about 270 KB.  The game only shows the picture; it never runs the puppet.
    2. Calm motion: he swaps between two stills, rest and turning the wheel, on the crew's slow Calm beat.  No loop.
    3. Paused: he holds the rest still, as the crew freeze.
    4. Shipping view: he rests with the floor, and the loop starts over when the player comes back.
    5. Speed: his loop stays 5 seconds at any count.  He does not bounce, squish, or speed up with his count like the crew.
    6. Sound: a soft steam hiss at the puff, made in code like the crew's chatter, sharing their chatter budget.
- **No seasonal hat** (Claudia's draft from the floor test, written into DESIGNS on 2026-12-11; his cap is his look, as the Wizard and the Megagnome skip it).  He has no hat spot, so the hat code already leaves him alone.
- **Plates shrink to fit on a phone** (Claudia's draft from the same test): in the cloud's fonts "Matryoshka ×55" already clips on a 390 px phone today, and "Engineer ×100" would be close.
- **Producers come from their regions in lore only** (Nathan, 2026-12-10): he unlocks and sells on his cog cost alone, with no tie to the Packing Line.
- **The badge:** Claudia's stand-in (below).  Mara's badge for him is not used: Nathan, 2026-12-11, "Mara's engineer on her badge has his arm going under his overall to poke to dial and his body is at the same time, behind the boiler, like a cursed gnomish DALI.  you fix is clean."  On the stand-in's gear ring: "your Gear is ok, but it's slightly off from the others.  I think it's fine and no one will notice, but I'll get us a blank gear circle."  When his blank gear circle arrives, Claudia rebuilds the badge on it as the same file name and size, with no code change.

## The files (already in the repo; Claudia baked them in the cloud)

| File | What it is |
|---|---|
| `assets/crew/engineer_loop.webp` | The loop: 210 x 168, 50 frames at 10 a second (5 seconds), transparent, 269 KB |
| `assets/crew/engineer_static.webp` | The rest pose (the loop's first frame), 210 x 168 |
| `assets/crew/engineer_action.webp` | Turning the wheel (the loop's frame at 2.5 seconds), 210 x 168 |
| `assets/icons/icon_engineer.webp` | The stand-in shop badge, 192 x 192: his rest pose inside the crew's gear frame |

All three crew files share one crop box, so swapping between them never shifts him.  The box's top edge is his cap, so height 17 makes him as tall as the Warrior and the Wizard.  They are made by `tools/mocks/engineer_rig/bake_game.py`, which runs in the cloud only.

## Read first

- `CLAUDE.md`, then [RECIPES.md](../RECIPES.md), "Add a gnome type (producer)": this order follows it, plus the loop.
- `js/config.js`: `producers`, `oneTime` (the Wizard line and P1's lines with `mult`), `floor.stations`, `floor.anim`, `hats.spots`.
- `js/ui.js`: `updateFloor`, `animateFloor`, `playPart` (the Calm path swaps the `act` class), `updateStats`, the plates.
- `js/state.js` (`SOURCES`), `js/sfx.js` (`chatter`), `js/motion.js` (`GW.calm()`), and how pause sets `s.paused`.
- `tools/pacing.js` and `tools/smoke-test.js` (P1's `linesCheck` is the model for the upgrade checks).

## Do

1. `git pull` in `/srv/GW/Gnomeworks`.
2. **Pacing, before:** run `node tools/pacing.js` and keep its output for the table in step 13.
3. **The producer:** add to `producers` in `js/config.js`, after the Wizard:
   `{ id: 'engineer', icon: 'icon_engineer', name: 'Gnome Engineer', desc: 'Taps the gauge, turns the wheel, wipes his brow.', baseCost: 20000000, growth: 1.15, rate: 7500, unlock: { cogsSeen: 12500000 } }`
4. **His x2 line:** add the four upgrades above to `oneTime`, with a comment "Engineer line (P2)", after the Wizard's entries.  Ids `eng_gaskets`, `eng_glass`, `eng_rag`, `eng_whistle`, each with `mult: { producer: 'engineer', x: 2 }` and `unlock: { producer: 'engineer', count: <own> }`.  `prodMult` and the Wizard's aura should cover him with no code change, as they did for P1; if code must change, say why in the Result.
5. **His station:** `floor.stations.engineer`: `label: 'Engineer'`, `slot: 7`, one part with `img: 'engineer_static'`, `h: 17`, and a new kind of part animation for the loop (for example `anim: 'loop', loop: 'engineer_loop'`).  The action picture is `engineer_action` (the existing `_static` to `_action` rule finds it).  Add no hat spot.
6. **The loop part in `js/ui.js`:** a loop part holds the loop picture and the two stills, and shows exactly one of them:
    - **On the Shop Floor, not paused, Calm off:** the loop.  Each time the loop is shown again (coming back from the Shipping view or The Machine, unpausing, turning Calm off) it starts over from its first frame.
    - **Paused:** the rest still.
    - **Calm on:** the rest still, swapping to the wheel turn and back on the crew's Calm beat through the existing `act` path in `playPart`.  The loop never shows under Calm.
    - It never squashes, bounces, or speeds up with his count, and its 5 second length is fixed by the picture.  The crew's drop shadow applies to him as to them.
    - Number the loop's length (5000 ms) and the hiss moment (3450 ms) in `CONFIG.floor`, next to `anim`.
7. **The hiss:** a `case 'engineer'` in `chatter()` in `js/sfx.js`, made in code like the others: a soft, short steam hiss (filtered noise, about a third of a second, quiet beside the crew).  It plays once per loop, 3.45 seconds after the loop starts (the steam puff), and under Calm once every 5 seconds.  It goes through the same chatter setting and budget as the crew, so it can be skipped when the floor is busy.  It does not need to be frame exact.
8. **Stats:** add `'engineer'` to `SOURCES` in `js/state.js`, and a "Gnome Engineers" row in `updateStats`, after the Wizards.  Old saves pick up `producers.engineer` and `clicks.engineer` as 0 through `migrate`; confirm that in the Result.
9. **Plates shrink to fit:** on both layouts, a Shop Floor plate whose text is wider than the plate makes its text smaller until it fits, and no plate clips its text.  Plates that already fit do not change.  Check the longest the game can show for each type (for example "Matryoshka ×55", "Matryoshka ×999", "Engineer ×100", and whatever the count format gives past 1,000) at 390 x 844 and 1400 x 900, and list the smallest font used in the Result.
10. **A smoke check, `engineerCheck`, its own pass (`ONLY=engineer`), at 1400 x 900 and at 390 x 844 on touch:**
    - He is not in the shop below 12.5M cogs seen, and is at 12.5M, with his name, line, price, and badge.
    - With one bought, slot 7 shows him (no Help Wanted sign), his plate reads "Engineer ×1", and the loop picture is the one showing.
    - Paused, the rest still shows; unpaused, the loop shows again.
    - With the Calm switch on, the loop does not show, and the rest and wheel turn stills both show within a few seconds.
    - Each of the four upgrades shows at its count and not at one fewer, and with all four bought Engineers make exactly 16 times their clicks while every other gnome type is unchanged.
    - The Stats row counts his clicks.
    - A save from before this order (no `engineer` keys) loads with 0 Engineers and no errors.
    - Every plate's text fits its plate (step 9).
11. **Speed check** (HANDOFF, "Things that bit us": re-run it after adding producers): with every gnome type at 100, the Engineer included, and the Megagnome owned, record 10 seconds on the Shop Floor at 390 x 844 with `requestAnimationFrame` timing.  Report the average and the worst frame time, and the same run on the code before this order (from git) for comparison.
12. **Screenshots into `tools/out/`:** `engineer-floor-desktop.png` and `engineer-floor-phone.png` (every gnome type and the Megagnome owned), `engineer-shop-desktop.png` and `engineer-shop-phone.png` (his shop row and his line showing), and `engineer-calm-phone.png`.  List them in the Result.
13. **Pacing, after:** run `node tools/pacing.js` again.  If it stops at Perpetual Pirouette, extend its end to Steam Whistle when the Engineer exists.  Put a before and after table in the Result: time to the first Engineer, to each of his four upgrades, to Perpetual Pirouette, and to the end, and each gnome type's share of output at 10, 25, and 50 Engineers, with the Wizard's aura counted.
14. **Docs:** `GW.VERSION` to `0.2.0-draft.120`, `node tools/stamp.js`, a `CHANGELOG.md` entry; HANDOFF and TASKS; DESIGNS ("The Engineer on the Shop Floor": built); ASSETS (the four files and the loop part); ARCHITECTURE (the loop part and its states); RECIPES (a line on loop parts in "Add a gnome type").
15. **The release note** ([releases/README.md](../releases/README.md)): a new gnome in the shop and on the Shop Floor, his four upgrades, and the plates that now fit on phones, in player words.  Put it in the Result too.
16. Run the full smoke test.
17. Fill in the Result with the build time, set Status to Done, commit, and push.

## Do not

- Run `tools/mocks/engineer_rig/` or change the four art files.  If one looks wrong, stop and report it.
- Add a hat spot for him, or tie his loop's speed to his count.
- Build his valve mini-game, the boiler growing with more Engineers, or any other producer.
- Change any other gnome's price, rate, growth, or upgrades.
- Touch the Packing Line.
- Install anything.

## Done when

- The Gnome Engineer is in the shop and on the Shop Floor in slot 7 with his loop, his line of four doubles only Engineers, and Calm motion, pause, and the Shipping view all behave as above.
- No plate clips its text on either layout.
- The pacing table and the speed check are in the Result.
- The full smoke test passes.

## Result (filled in by Claude Code)

**Built by Claude Code on Beast, 2026-12-11, v0.2.0-draft.120.**  Build time: about 35 minutes (08:55 to 09:30 CST), including two full smoke runs (about 8 minutes each).

### What was done

1. `git pull` (fast-forward to b286f92).
2. **Pacing, before:** run from a clean copy of HEAD (the config was already edited when I ran it, so I ran the old tool on `git archive HEAD` in the scratchpad).  Its numbers are the "Before" column below and match the new tool's "Before" exactly.
3. **The producer:** `producers` adds `engineer` after the Wizard, word for word from step 3.
4. **His x2 line:** four `oneTime` entries under `// Engineer line (P2).`, after the Wizard's entries (after Wild Magic, before Rally Cry), ids, prices, names, lines, `mult`, and `unlock` as ordered.  **No economy code changed:** `prodMult` stacks any `mult`, and `rates()` gives every producer but the Wizard the aura, so the Engineer gets it.
5. **His station:** `floor.stations.engineer`: `label: 'Engineer'`, `slot: 7`, one part `{ img: 'engineer_static', h: 17, anim: 'loop', loop: 'engineer_loop' }`.  No hat spot.  `engineer_action` comes from the `_static` to `_action` rule.
6. **The loop part (`js/ui.js`, `loopPart`, `loopOn`, `loopOff`, `syncLoops`):** the part holds the rest still and the action still as every part does, plus the loop picture (`f-loop`) while it plays, and shows exactly one:
    - On the Shop Floor, not paused, Calm off: the loop (`.looping` on the part hides both stills; CSS in `style.css` beside the `.act` rules).
    - Paused, or on The Machine or the Shipping view: the rest still.  The loop element is removed, so nothing animates off screen.
    - Calm on: the rest still, and the crew's Calm beat in `playPart` adds `.act` for the wheel turn.  The loop never shows.
    - `syncLoops` runs every frame from `animateFloor`, before its paused return, and compares the wanted state with the last one.
    - **Starting over from the first frame:** each showing uses a new blob URL of the one copy fetched at first use.  I tested this in Chromium on Beast by comparing screenshots with the rest still.  A new `<img>` with the same address, the same element hidden and shown, and a changed `#fragment` all picked the loop up mid-way, some of the time or every time.  Four blob restarts in a row all landed on frame 1.  Opened from disk (`file:`, where fetch is refused) it falls back to the file with a new `#fragment`, which mostly restarts.  The main smoke passes run from disk, so they cover the fallback, and `engineerCheck` runs over http for the real path.
    - **A purchase does not restart him:** any count change rebuilds every station, so the running loop element is moved into the new part (probe: same blob after buying an Engineer and a Tiny Gnome, one loop element).
    - It never squashes or bounces (`playPart` returns for a loop part outside Calm), and nothing reads his count, so the loop stays 5 s.  The drop shadow applies, since `.station img` covers the loop picture.
    - `CONFIG.floor.loop.engineer_loop`: `{ ms: 5000, hissAt: 3450 }`, next to `anim`.
7. **The hiss:** `case 'engineer'` in `chatter()`: band-passed noise falling from about 5.2 kHz to 3.4 kHz over 0.34 s, plus a fainter high-passed layer of 0.22 s.  Both are quieter than the crew's sounds (0.06 and 0.025 against the crew's 0.06 to 0.2, times the same 0.55).  It goes through the same `chatter()` setting check and budget.  `noise()` takes a new `loop: true` so a 0.34 s sound cannot run off the end of the 0.5 s noise buffer at its random start offset.  The crew's per-beat chatter is skipped for a loop part, and `syncLoops` plays the hiss instead.  Probe timing: 3437 and 8437 ms after the loop showed; under Calm, 3473 and 8472 ms after Calm went on.  Headless Chromium has no ears, so the sound itself needs Nathan's listen.
8. **Stats:** `'engineer'` added to `SOURCES`, and a "Gnome Engineers" row after "Gnome Wizards."  **Old saves:** `migrate` fills every missing key of `producers` and `clicks` from `fresh()`, which builds them from `CONFIG.producers` and `SOURCES`.  So a save with no `engineer` keys loads with `producers.engineer = 0` and `clicks.engineer = 0`.  Confirmed in `engineerCheck` on both layouts, with no errors.
9. **Plates shrink to fit (`fitPlates`, `CONFIG.floor.plateFit: 0.96`):** after every floor update, each plate starts at its layout's `plateFont`.  If its text (measured with a Range) is wider than 96% of the plate, the text shrinks in proportion, still in cqw.  Plates that fit do not change.  While the floor is hidden it waits until the Shop Floor shows, and it fits again when the page's fonts finish loading.  Counts tried on every plate at once (1, 55, 100, 999, 1,000, 55,500, 100,000, 999,000; the count format past 1,000 gives "1.00K", "55.5K", "100K", "999K").  No plate's text went past its plate on either layout (Beast's fonts).  Smallest font per count, in px:

| Count | 1400 x 900 | 390 x 844 |
|---|---|---|
| ×1 | 7.2 (no shrink) | 6.2 ("Matryoshka ×1") |
| ×55 | 7.2 (no shrink) | 5.8 ("Matryoshka ×55") |
| ×100 | 7.2 (no shrink) | 5.4 ("Matryoshka ×100") |
| ×999 | 7.2 (no shrink) | 5.4 ("Matryoshka ×999") |
| ×1.00K | 6.6 ("Matryoshka ×1.00K") | **4.7** ("Matryoshka ×1.00K") |
| ×100K | 6.8 | 4.9 |

   **Smallest font used: 4.7 px on the phone, 6.6 px on desktop**, both for "Matryoshka ×1.00K".  On a phone the Matryoshka plate shrinks a little even at ×1 in Beast's fonts.  The plates were already small: the phone's `plateFont` 1.9cqw is about 6.5 px on a 390 px phone.  "Engineer ×100" fits at the phone's size with no shrink.

10. **`engineerCheck`** (`ONLY=engineer`, its own pass, 1400 x 900 and 390 x 844 on touch, served over a local http server so his loop takes the blob path): every point in step 10 passes.  Beyond the list:
    - It checks the start-over in pixels.  Back from The Machine, the part's screenshot differs from the paused rest still by a mean of under 4 levels, and 2.5 s in it differs by more than 3 times that.
    - It checks that the loop is a new blob after coming back.
    - It checks that Calm shows only one picture at a time.
    - It runs the x16 check with the Wizard's aura on.
11. **Speed check:** every gnome type at 100, the Engineer included, and the Megagnome owned, on the Shop Floor at 390 x 844 on touch, served over http, 10 s of `requestAnimationFrame` timing after 2.5 s to settle, two runs each:

| Run | Frames | Average | Worst | Over 20 ms |
|---|---|---|---|---|
| Before this order (HEAD, 6 types + Megagnome) | 601, 601 | 16.64, 16.64 ms | 16.8, 16.8 ms | 0, 0 |
| After (7 types + Megagnome) | 601, 601 | 16.64, 16.66 ms | 16.8, 16.8 ms | 0, 0 |
| Before, CPU slowed 4x (DevTools throttle) | 601, 601 | 16.66, 16.64 ms | 16.8, 16.8 ms | 0, 0 |
| After, CPU slowed 4x | 602, 601 | 16.64, 16.64 ms | 16.8, 16.8 ms | 0, 0 |

   Every run holds 60 frames a second with no dropped frame, so the Engineer costs nothing a frame timer can see on Beast, even with the CPU slowed 4x.  A real phone decoding the 10 fps WebP is the one test left (Nathan's phone).
12. **Screenshots** in `tools/out/` (Beast only): `engineer-floor-desktop.png`, `engineer-floor-phone.png` (every gnome type and the Megagnome, the Engineer at 100), `engineer-shop-desktop.png`, `engineer-shop-phone.png` (his row and his four upgrades: the other rows are hidden for the shot only), `engineer-calm-phone.png`.  Looked at all five: he stands in slot 7 (middle row, right) at the crew's height, his plate reads, and the badge shows.
13. **Pacing, after:** `tools/pacing.js` now compares without and with the Engineer.  "Before" takes out the Engineer and his line; P1's comparison is in P1's Result.  It runs to Steam Whistle when the Engineer exists, otherwise to Perpetual Pirouette.  It prints his first, each upgrade, Perpetual Pirouette, the end, and share tables at 10, 25, and 50 Engineers as well as Wizards, all with the Wizard's aura counted (as `rates()` does).  Greedy buyer, 3 taps a second, gnome and tap cogs only:

| Time to | Before (no Engineer) | After |
|---|---|---|
| First Wizard | 20 m | 20 m |
| First Engineer | - | 30 m |
| Fresh Gaskets (5) | - | 43 m |
| Clean Glass (15) | - | 1 h 01 m |
| Lucky Rag (30) | - | 1 h 38 m |
| Steam Whistle (50) | - | 3 h 33 m |
| Perpetual Pirouette | 2 h 21 m | 1 h 55 m |
| The end | 2 h 21 m (Perpetual Pirouette) | 3 h 33 m (Steam Whistle) |

| Share of gnome output | 10 Engineers | 25 Engineers | 50 Engineers |
|---|---|---|---|
| Tiny Gnome | 0.1% | 0.1% | 0.0% |
| Necromancer | 0.5% | 0.4% | 0.1% |
| Warrior | 0.1% | 0.1% | 0.0% |
| Cloner | 3.7% | 1.4% | 1.1% |
| Matryoshka | 9.0% | 8.5% | 6.5% |
| Wizard | 40.0% | 14.5% | 20.7% |
| Engineer | 46.6% | 75.0% | 71.6% |

   At 50 Wizards: before, Wizard 55.3%, Matryoshka 37.6%; after, Engineer 78.0%, Wizard 12.8%, Matryoshka 7.7%.  Owned at the end, after: Tiny 87, Necromancer 81, Warrior 62, Cloner 70, Matryoshka 66, Wizard 58, Engineer 50.

   **Honest read:** the Engineer takes over the way the Wizard did before P1.  From about 25 Engineers he makes three quarters of gnome output, and the Wizard falls to 15% to 21%.  That is the usual idle-game ladder (each new gnome is the new top earner), and his numbers are Nathan's approved ones, so I changed nothing.  But "the middle gnomes are worth buying" from P1 now holds only until the Engineer arrives.  Perpetual Pirouette comes 26 minutes sooner because the Engineer speeds everything up, and the run to the new end is 3 h 33 m.  Whether the next producers should each arrive this strong is a call for Claudia and Nathan.
14. **Docs:** `GW.VERSION` 0.2.0-draft.120, `node tools/stamp.js` (19 links), `CHANGELOG.md`; HANDOFF (version, the game's seven types, step 4 built, the ONLY names); TASKS (P2 checked, content count); DESIGNS ("The Engineer on the Shop Floor": built, and how the six play); ASSETS (the three crew files with the loop's real frame layout, the badge); ARCHITECTURE ("Loop parts" and "Plates shrink to fit"); RECIPES (a loop part line, a plates line, the x2 line and the pacing run in "Add a gnome type"); ENVIRONMENT (the pacing tool's line); releases README.
15. **The release note:** `docs/releases/v0.2.0-draft.120.md`, 882 characters, below.
16. **Full smoke test:** all clear, 493 s on Beast (the second run, after the `calmCheck` fix below; the first run, 486 s, failed only that check).  `ONLY=engineer` takes about 35 s.

### Things worth knowing

- **The loop file holds 48 frames, not 50.**  The encoder merged the three identical first frames into one 300 ms frame.  The other 47 are 100 ms each, so the total is still 5000 ms, and it loops forever (loop count 0).  This is the bake's own choice, and the art was not touched.  It changes nothing in play.
- **A bug I made and fixed, and an older one it points to:** the first full run failed `calmCheck` ("the device lock did not let go with the switch off").  The cause was `syncLoops` asking `GW.calm()` every frame on every view.  Reading the device's reduced-motion query (`matchMedia(...).matches`) every frame keeps Chrome from ever sending its change event, so `html.calm` never cleared.  Now `syncLoops` asks only on the Shop Floor and not paused, and `calmCheck` passes.  **Pre-existing, not fixed (outside this order):** `animateFloor` has always called `GW.calm()` every frame on the Shop Floor.  So a device whose reduce-motion setting changes while the player is on the Shop Floor may not tell the game until a reload.  A small fix would have `js/motion.js` keep the device's value from its change listener instead of reading `.matches` on each call.  That is Claudia's call for a later order.
- **The hiss's loudness and feel** need a human ear.
- **Scope kept:** no art files touched, no `tools/mocks/engineer_rig/` run, no hat spot, no other gnome's numbers or lines changed, the Packing Line untouched, nothing installed.

### Release note

```
**Gnomeworks v0.2.0-draft.120** (2026-12-11)
A new gnome joins the crew: the Gnome Engineer.

**New**
- The Gnome Engineer shows up in the shop once you have earned 12.5M cogs in all.  He costs 20M and makes 7,500 clicks a second.
- He works the boiler on the Shop Floor, second row on the right: he taps the gauge, turns the valve wheel, lets off a puff of steam, and wipes his brow.  Listen for the hiss.
- His upgrades: Fresh Gaskets, Clean Glass, Lucky Rag, and Steam Whistle.  They show up when you own 5, 15, 30, and 50 Engineers, and each one doubles every Engineer's clicks.
- Stats now counts the Engineers' clicks.
- With Calm motion on, he switches gently between two poses like the rest of the crew.  He holds still while the game is paused.

**Fixed**
- The name plates on the Shop Floor shrink their text to fit, so long ones like "Matryoshka ×55" no longer get cut off on some phones.
```

## Review (Claudia, 2026-12-11)

**Passes.**  Read the diff and the Result; a targeted cloud run (`ONLY=engineer`, since plate sizes changed and fonts differ between machines) was all clear in 43 s.  Everything in the order is there, the four art files are untouched, and no other gnome's numbers moved.  The release note is 901 characters, no em dashes, and follows the minor-note rule (no Known issues or How to update).

**The loop restart is done well.**  The loop file downloads once; each showing gets a new blob URL of that one copy, released when he hides, so nothing downloads twice and nothing leaks.  Opened from disk it falls back to the file itself.  A rebuilt station (buying more gnomes) keeps the running loop.

**Balance (the Result's flag):** at 25 to 50 Engineers he makes 72% to 75% of gnome output and the Wizard drops to 15% to 21%.  That is the shape Nathan approved in P1 ("the newest gnome type will still be roughly three quarters of the output"; Nathan, 2026-12-10: "I'm fine with the growth then.").  No change proposed.  The middle gnomes keep their x2 lines, so they stay worth a buy against their own prices.

**Plates on a 390 px phone at 3x (cloud fonts):** at Nathan's real counts only "Matryoshka ×55" shrinks (5.8 px against the others' 7.0 px) and it reads fine.  The 4.7 px case ("Matryoshka ×1.00K") needs 1,000 Matryoshkas, which the 15% price climb puts out of reach (real counts sit between 50 and 92).  "Engineer ×100" at 6.6 px sits about 1 px high on its plate; cosmetic.  Claudia's draft for later, only if it bothers anyone: wider phone plates (`plateW`), so long names keep full size.

**For later (Claudia's draft, not approved):** the older reduce-motion bug the Result found.  `animateFloor` reads the device's reduce-motion query every frame on the Shop Floor, which can keep Chrome from noticing a change until a reload.  The fix the Result suggests (`js/motion.js` keeps the value from its change listener) goes on the housekeeping list.

**For Nathan:** a listen to the hiss on his machine, and a look at him on his phone.

