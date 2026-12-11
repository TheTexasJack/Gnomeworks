# Work order: P3.1, Pressure Spike tweaks, and Shipping goes live (v0.1)

**Status:** Approved
**Written by:** Claudia, 2026-12-11, from Nathan's notes after P3's review.  **Approved by:** Nathan, 2026-12-11 ("approved.").
**Model:** Opus 5.5

## Goal

Two parts.  **A:** Pressure Spike comes more often, needs no activity, announces itself with a steam whistle, and its words sit above the crew strip on The Machine; a Music volume setting joins the Info tab.  **B:** the Shipping view (the Packing Line) opens for every player, and the `?ship=1` test flag is retired.

## Nathan's words (2026-12-11)

"A few things to fix.  The word pressure and vent it need to be up top.  Options B.  the bottom of the machine is fine.  On the shop floor, it's over the engineer.  Change it so it goes off every 5 to 7 minutes, and does not require any tapping or active use.  When it goes off, play a steam toot.  The same one that ends the rhythm session.  then, as it does now, it goes away in 15 seconds.  add a music volume control to the info settings.

Also, its time to move shipping out from under the ?=ship=1 tag.  it moves to normal.  /?ship=1 can be retired for now.  but in the future, we'll use something like this for dev testing and release."

"Option B" is Claudia's mock from the P3 review (`Pressure words on The Machine A vs B v0.1`): the words centered above the whole crew strip, at the bottom of the machine window, with the Engineer's crew badge glowing red.

## Read first

- `CLAUDE.md`; `docs/requests/2026-12-11-pressure-spike-p3.md` (its Result and Review); `js/pressure.js` (`anchor`, `placeWords`, `present`, `tick`, `showFloat`), `CONFIG.pressure`.
- `js/sfx.js` (the AudioContext, `fxBus`, `settings`, `apply`, `level`, the Pressure Spike helpers) and the Info tab's sound settings in `index.html` and `js/ui.js`.
- `CONFIG.shipping.enabled` and `testParam`, `js/main.js` (the saved view's fallback), `js/shipping.js` (`enabled`), and every `ship=1` in `tools/`, `docs/`, and the code.

## Do: Part A, Pressure Spike

1. `git pull` in `/srv/GW/Gnomeworks`.
2. **Every 5 to 7 minutes:** `minSeconds: 300`, `maxSeconds: 420`.  The countdown still runs only while the game runs (not paused, not resting in the Shipping view).
3. **No activity needed:** remove the presence rule (`presenceSeconds` and `present()`).  When the timer comes due, the words show, unless the game is paused or resting, or another event, the hunt, an unlock card, or a tutorial page is open; then it waits for that to clear, and it never stacks.  Calm motion stays as built: the words never show, and the boiler vents on its own with its toast.  Nothing is ever lost when nobody taps (Vent It! and the 15 second timeout cost nothing, as built).
4. **The steam whistle when the words appear:** play `assets/sfx/pressure/vent.mp3` (the whistle that ends a vented session) through the effects volume, in place of the shiny sound.  A browser will not play sound before the player's first tap or key on the page; that is expected, and the words still show.
5. **The words on The Machine (option B):** centered above the whole crew strip (`#crew`), at the bottom of the machine window, not over any badge; and while they float, the Engineer's crew badge glows red and pulses gently (`CONFIG.pressure.colors.pressure`, the same red as **Pressure!**).  The glow stops when the words go.  On the Shop Floor nothing changes: the words float over the Engineer's station.  Keep the 15 second float.
6. **Music volume (Info tab):** a "Music volume" slider under "Effects volume" (0 to 100, step 5), saved with the sound settings.  Add a music gain in `js/sfx.js` beside `fxBus`, and play the Pressure Spike songs through it on the Web Audio clock; on the `<audio>` element clock, set the element's volume from it.  The vent whistle, the blowout, the misses, and every other sound stay on the effects volume.  Mute silences both.  **Claudia's draft:** the default is 60, the same as the effects default, so nothing sounds different until a player moves it.  Number it in `CONFIG`.

## Do: Part B, Shipping goes live

7. **`CONFIG.shipping.enabled: true`.**  The Shipping view and its button show for every player, with no address flag.
8. **Retire `?ship=1`:** remove `testParam` and every check of it in the code.  Keep `CONFIG.shipping.enabled` itself as the switch.  Add a line to DECISIONS.md: the flag is retired for now, and a similar flag will come back for dev testing and release (Nathan, 2026-12-11).
9. **Tools and docs:** drop `?ship=1` from the smoke test's addresses, `tools/tutorial-shots.js`, and the docs (HANDOFF, TASKS, DESIGNS, ENVIRONMENT's flag table, EVENTS, README).  "Beta 1" in the docs becomes history: the Packing Line is live for everyone from draft.122.  `?debug=1` stays as it is.
10. **Old saves:** a save that never opened the Shipping view gets the Packing Line's tutorial pages at their moments, as a new player does; a save with shipping progress keeps it.  Confirm both in the Result.

## Do: both

11. **Smoke checks:** update `pressureCheck`: it fires with no taps at all; the toot is asked for when the words appear; on The Machine at 1400 x 900 and 390 x 844 the words sit above the crew strip, overlap no badge, and the Engineer's badge glows while they float and not after; the Music volume slider changes the song's level and mute silences it.  Add a check that the Shipping view and its button show with no address flag, on both layouts.
12. `GW.VERSION` to `0.2.0-draft.122`, `node tools/stamp.js`, a `CHANGELOG.md` entry; HANDOFF, TASKS, DESIGNS ("Pressure Spike": the changes, with Nathan's words; the Packing Line: live), EVENTS (Pressure Spike's timer and start).
13. **The release note** ([releases/README.md](../releases/README.md)): the Shipping room opens for everyone (what it is, in player words: packing boxes for GRIP, three regions so far, the How to Ship book), and Pressure Spike's changes (more often, the whistle, the Music volume setting).  Put it in the Result too.
14. **Screenshots into `tools/out/`:** `pressure-float-machine-desktop.png` and `pressure-float-machine-phone.png` (the words above the strip, the badge glowing), `shipping-live-desktop.png` and `shipping-live-phone.png` (the view buttons with no flag), and the Info tab with the Music volume slider on the phone.
15. Run the full smoke test, fill in the Result with the build time, set Status to Done, commit, and push.

## Do not

- Change the stage, the songs, the charts, the gauge numbers, or the payouts.
- Change the Packing Line's rules, regions, or unlock counts.
- Re-bake any art or sound file.
- Install anything.

## Done when

- Pressure Spike shows every 5 to 7 minutes of running game with no taps needed, plays the whistle, floats 15 seconds, and sits above the crew strip on The Machine with the Engineer's badge glowing.
- The Info tab has a working Music volume.
- The Shipping view is there for every player, and nothing in the game or the tools uses `?ship=1`.
- The full smoke test passes.

## Result (filled in by Claude Code)
