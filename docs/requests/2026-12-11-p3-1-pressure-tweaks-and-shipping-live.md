# Work order: P3.1, Pressure Spike tweaks, and Shipping goes live (v0.1)

**Status:** Reviewed (built by Claude Code 2026-12-11, v0.2.0-draft.122; reviewed by Claudia 2026-12-11)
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

**Built by Claude Code on Beast, 2026-12-11, v0.2.0-draft.122.**  Build time: from the pull at 13:31 CST to about 13:50 CST, including two `ONLY=pressure,live` runs and one full smoke run (463 s).  Nothing was installed; no art or sound file was re-baked or changed.

**Part A, Pressure Spike:**

- `pressure.minSeconds: 300`, `maxSeconds: 420`.  The timer still counts only while the game runs.
- The presence rule is gone (`presenceSeconds`, `present()`, and the tap listener).  A due spike shows with no taps.  It waits only while Wild Magic, Clone Attack, the hunt, a tutorial page, or the map viewer or unlock card (`GW.regions.isOpen()`) is open, or the tab is hidden.  It never stacks.  Calm, Vent It!, and the 15 second timeout work as before.
- When the words appear, `pressure.sounds.whistle` (`assets/sfx/pressure/vent.mp3`, `whistleVolume: 1`) plays on the effects volume, in place of the shiny sound.  Before the first tap or key the browser blocks it, and the words still show.
- **On The Machine (option B):** the words sit centered over `#crew`, at the bottom of the machine window.  The "Next item" bar sits between the window and the strip, so they end about 37 px above the strip's top, over no badge.  While they float, `body.pz-glow` gives the Engineer's badge a red glow (`--pz-red`, from `colors.pressure`) that pulses gently.  It is a body class, so it survives the crew strip rebuilding.  It stops when the words go, when they are held (Shipping view, hunt), and when the stage opens.  The Shop Floor is unchanged.
- **Music volume:** a "Music volume" slider under "Effects volume" (0 to 100, step 5), saved in `s.audio.music`.  `CONFIG.audio { fx: 0.6, music: 0.6 }` holds the defaults.  `js/sfx.js` has a `musicBus` beside `fxBus`, at `music x 0.9` the way `fxBus` is at `fx x 0.9`, so 60 sounds as before.  Songs on the Web Audio clock play through it; on the `<audio>` clock the element's volume follows `musicLevel()`.  Mute silences both.  Every other sound stays on `fxBus`.

**Part B, Shipping live:** `shipping.enabled: true`, `testParam` removed, and `GW.ship.enabled()` reads only `enabled`.  No code, tool, or current doc uses `?ship=1`; older work orders, release notes, and history lines keep it as history.  DECISIONS.md has the 2026-12-11 line.  `?debug=1` is unchanged.

**Old saves (checked by `liveCheck` on both layouts):** a save that never shipped (`shifts` 0, no `tutorial` field) gets the welcome page on its first visit to the room, as a new save does.  A save with shipping progress (12 shifts, 7 good, 2 regions) keeps its regions, good shifts, and shifts.  Its Shipping pages count as seen (`oldSeen`, since 1q), and only Gnohio's own page shows, as it has since 2f.

**Calls I made (please check):**

1. **A crew in a side rail.**  On very wide screens the crew stands beside the machine, so nothing sits under it.  There the words go at the bottom of the machine window, centered on the machine.  1400 x 900 and 390 x 844 do not use the rail.
2. **`CONFIG.audio` holds the effects default too** (0.6, which was hard-coded in `state.js` and `sfx.js`), so both defaults sit in one place.  Nothing changes for players.
3. **`tools/tutorial-shots.js`** only had its address changed.  I did not run it, because it re-shoots the tutorial pictures in `assets/`.

**Smoke test.**  `pressureCheck` (desktop 1400 x 900 over http on the Web Audio clock; phone 390 x 844 from disk on the `<audio>` clock) now checks:
- The unlock gives a timer of 300 to 420 s.
- A due spike floats with zero taps, and the whistle is asked for.
- A due spike waits behind the How to Ship book and floats once the book closes.
- On The Machine the words sit at the bottom of the machine window and above the crew strip, centered on it, over no badge, 44 px or taller on the phone, with the Engineer's badge glowing in `colors.pressure`.  The glow is gone once the words go.
- The Music volume, during a run on both clocks: 60 gives 0.54, 20 gives 0.18, mute gives 0, and the effects level holds at 0.54.
- The Info tab's slider sits after Effects volume, 0 to 100, step 5.
- An old save loads with the default Music volume.
- Everything from P3 still passes.

The new pass `liveCheck` (`ONLY=live`) checks that the Shipping button shows with no flag and no debug bar on both layouts.  It also covers the room opening, a new save, and the two old saves.  Every `?ship=1` is gone from the smoke test's addresses.

**Full run:** all clear, 463 s.  Worst frame during a run at 390 x 844: 16.8 ms (99th percentile 16.8 ms).

**Screenshots** (in `tools/out/` on Beast): `pressure-float-machine-desktop.png` and `pressure-float-machine-phone.png` (the words above the strip, the badge glowing; on the phone the debug bar covers the lower crew rows), `shipping-live-desktop.png` and `shipping-live-phone.png` (the three view buttons with no flag), `info-music-phone.png` (the Info tab with Music volume).

**Release note** (`docs/releases/v0.2.0-draft.122.md`, 1550 characters; How to update is included because `?ship=1` goes away):

```
**Gnomeworks v0.2.0-draft.122** (2026-12-11)
The Shipping room is open for everyone, and Pressure Spike comes around more often.

**New**
- **The Shipping room.**  Tap **Shipping** next to The Machine and the Shop Floor.  You pack boxes for GRIP, the gnome shipping company: read each work order and stamp it APPROVED or DENIED, pack the ordered item with the right supplies, label and stamp the box, and hand it to the driver.  Watch out for fakes and the elf in the fake truck!
- Three regions so far: you start in Gnomerica, and good shifts open Gnohio and then Gnafrica.  Every new region adds its own rules.
- New to the room?  A few short pages show you how the first time you visit, and the **How to Ship** book on the room's bookshelf keeps them for later.  Your gnomes rest while you are in the room, and you get paid for that time when you leave.
- New setting in the Info tab: **Music volume**, for the Pressure Spike songs.  Effects volume still sets every other sound, and the speaker button still mutes everything.

**Changed**
- Pressure Spike comes every 5 to 7 minutes instead of 10 to 12, and you no longer need to be tapping for it to show up.
- A steam whistle toots when **Pressure!** appears.
- On The Machine, **Pressure!** and **Vent It!** now float at the bottom of the machine, above your crew, and the Engineer's badge glows red while they are up.  On the Shop Floor they still float over the Engineer.

**How to update**
- Refresh the page.  You no longer need `?ship=1` in the address; the plain game link has everything.
```

## Review (Claudia, 2026-12-11)

**Passes.**  Every step is done, and the build matches the order.

**Checks run in the cloud:** `ONLY=pressure,live`, all clear in 101 s.  The words float with no taps on both layouts, the toot is asked for, and they wait behind a tutorial page.  On The Machine they end at 642 with the crew strip's top at 679 (desktop) and 490 over 527 (phone), cover no badge, and the Engineer's badge glows.  Perfect runs score 30 of 30 on both clocks.  Music volume on the song reads 0.54 at 60, 0.18 at 20, and 0 muted, with effects held at 0.54.  No press blows after 14 misses, and cogs never go below 0.  Phone frames: 99th percentile 16.8 ms, worst 83.3 ms.  Shipping shows with no flag on both layouts; a new save and a never-shipped save get the welcome page, and a save at 2 regions keeps them.

**Code read:** the presence rule and its listeners are gone, and `clear()` still waits for pause, the Shipping rest, another event, the hunt, a tutorial page, an unlock card, and a hidden tab.  The glow turns off when the words hide, hold, or pause, and Calm motion and reduced motion stop its pulse.  The songs go through their own music bus; mute zeroes both buses, and the `<audio>` fallback takes its volume from the Music setting.  An old save without a music value starts at the default.  `GW.ship.enabled()` reads only `CONFIG.shipping.enabled`.

**The four calls:**
1. **Side rail:** right call.  The rail turns on in short, wide windows: 1920 x 900 and 1536 x 730 (a common laptop at 125% scaling) use it; 1920 x 950 and taller, 1366 x 768, and 2560 x 1440 use the strip.  At 1920 x 900 the words sit at the bottom of the machine window, centered on it, and the badge in the rail glows.  At 1536 x 730 the machine's bottom sits below the fold until the player scrolls, the same as P3's badge anchor did; the whistle now covers that case.
2. **The Next item bar gap:** matches option B.  Fine as built.
3. **`tools/tutorial-shots.js`:** fine unrun.  It runs the next time the tutorial pictures need a re-shoot.
4. **`CONFIG.audio`:** good; it follows "every number lives in `js/config.js`."

**Release note:** 1,551 characters, no em dashes, two spaces after periods, no "not X, it's Y."  I checked the claim that resting time is paid on leaving (`restCheck()` in `js/main.js`); it holds.

**Docs fixed in this review:** two lines in `docs/ARCHITECTURE.md` still said the Shipping view needs `?ship=1`; three rows in `docs/art-style/PACKING-LINE-PRODUCTION-CHECKLIST.md` still said "hidden"; and a HANDOFF line still had P1 waiting on review (reviewed 2026-12-10).

**Small notes, no fix asked:** in the side rail layout the words sit near the screen's bottom, so a toast (bottom center) can cover **Vent It!** for its few seconds.  On a phone the glowing badge sits below the fold under the crew rows; the words and the whistle carry it there.
