# Work order: Producers P2, the Gnome Engineer (v0.1)

**Status:** Approved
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
