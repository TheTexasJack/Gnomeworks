# Work order: P3, Pressure Spike, the Engineer's rhythm mini-game (v0.2)

**Status:** Reviewed (built by Claude Code 2026-12-11, v0.2.0-draft.121; reviewed by Claudia 2026-12-11)
**Written by:** Claudia, 2026-12-11, from the Pressure Spike talks of 2026-12-11; v0.2 swaps the warning card for Nathan's floating words.  **Approved by:** Nathan, 2026-12-11 ("Approved.")
**Model:** Opus 5.5 (Claudia's pick; Fable 5.2 if the song and arrow timing fights back)

## Goal

Build Pressure Spike: about every 10 to 12 minutes, from 10 Engineers owned, the boiler's pressure rises: a red "Pressure!" floats above the Engineer; the player taps it, and a 16 second arrow lane rhythm game takes over the screen on a boiler room stage, with one of five songs and the band that plays it.  Hitting arrows vents the steam (a bonus); mostly missing blows it (a small loss, played with Nathan's pan crashes).  Every art and sound file is already baked and committed; this order is the code.

## Nathan's words and decisions

Everything below is in [DESIGNS.md](../DESIGNS.md), "Pressure Spike: the Engineer's mini-game," with his words in full.  The short version:

- **It's a tap game with lanes, DDR style** (Nathan: "on the phone, we could just make the lane tapabble.  it's a tap game.").  On desktop, the arrow keys and WASD too.  It "would take over the screen, all other events are on pause, you now play DDR ... and then back into it."
- **Moved up to now** (Nathan: "The players need a new "thing" and this is a new for the floor.  So I say we tackle this now.").
- **16 seconds of arrows** ("how about 16 seconds?"), with Claudia's shape approved ("your other drafts sound good"): a 2 second count-in, 16 seconds of arrows, an end sting.
- **About every 10 to 12 minutes** ("lets make it every around 10 to 12 minutes").
- **Claudia's drafts approved 2026-12-11** ("your drafts are fine"): a warning before it starts (now the floating words, call 5), and ignored it vents on its own with nothing lost; every other event pauses while it plays and production keeps running; wide hit windows for kids; an audio delay setting (Bluetooth headphones lag); under Calm motion it skips with no loss; a vent pays about 30 seconds of production and a blowout costs about 20 seconds' worth, never below zero cogs; from 10 Engineers owned; only while the player is actively playing; never in the Shipping view; pause freezes it.
- **Five songs, five troupes** ("the numbers match up the song to the troop"), one stage for Day and Night ("I say we make it agnostic to them"), the troupe standing behind the lanes ("the DDR lanes can just cover them over top").
- **The layout, mock v0.2, approved** ("these look real good.  The overlay works,  the shade idea you have really sets the lane.  your arrows are fine.  Approved!").
- **How it starts (Nathan, 2026-12-11):** "we should have a Pressure! flash just above the engineer, in red,  they press it, it goes to the mini game, then everything else kicks off.  put a smaller yellow "Vent It!" under it and they press that and skips the game.  No back ground on these, just floating, pulsing words with exclamation points."  Claudia's adjustments approved ("all your other drafts approved"), with the float time set by Nathan: "15 seconds on the float to keep the flow of the game going."
- **The preview's timing** ("the video shows a good timing and the beats were spot on.  good job!") and **the sound picks** (toot c, vent b: "LMAO loved it.  approved.").

## Calls in this order (Claudia's drafts, approved with the order)

1. **Hit words and windows:** a tap within 90 ms of an arrow is **Steamy!** (pressure down 3%); within 160 ms, **Hiss!** (down 2%); an arrow that passes 160 ms with no tap is **Clank!** (up 1.5%, and one of Nathan's small pan crashes, rotating through the four).  A tap with no arrow in reach lifts the pressure 0.5% with no sound, so mashing every lane does not win.  Each arrow of a jump is judged on its own.
2. **The gauge:** pressure starts at 70% and creeps up 1.5% a second while the arrows run.  The painted red zone starts at 77.5%.  At 100% it blows at once.  At the song's last beat, under 77.5% vents; in the red blows.  With these numbers, hitting about half the arrows still vents.  All of them are in `CONFIG.pressure` for tuning with testers.
3. **Songs:** a shuffle bag of the five, saved, so none repeats until all five have played.
4. **"Actively playing":** a real tap anywhere in the game in the last 2 minutes, on The Machine or the Shop Floor, not paused, not resting, and no other event, unlock card, tutorial page, or hunt open.  When the timer comes due and the player is not there, it waits for them; it never stacks.
5. **How it starts: the floating words (Nathan's idea, 2026-12-11).**  A red **Pressure!** floats and pulses just above the Engineer, with a smaller yellow **Vent It!** under it: no background, only the words, each with a thick dark outline and a soft glow so they read on any part of the floor.  On the Shop Floor they sit above his station (slot 7); on The Machine they sit above his badge in the crew strip under the machine (away from the gear, so fast tapping never hits them).  Each is at least 44 px tall on a phone.  **Pressure!** opens the stage; **Vent It!** skips the game (it vents, nothing gained, nothing lost).  After **15 seconds** with neither tapped, the boiler vents on its own (nothing gained, nothing lost).  Other events wait while the words float.  The how-to ("Tap the arrows when they reach the top!", and on desktop "or use the arrow keys or WASD") shows on the stage during the count-in toots.  Under Calm motion the words never show; the boiler vents on its own with a short toast ("The boiler vented on its own.").  Leaving for the Shipping view hides the words and holds their 15 seconds until the player comes back.
6. **The end card:** "VENTED!" with the bonus, or "BLOWOUT!" with the loss, for about 2 seconds over the stage, then back to the game.
7. **Pause** during the song pauses the song and the arrows together; unpausing picks up where it stopped.
8. **The stage box keeps its shape:** 16:9 on desktop and 9:16 on a phone, as large as fits, centered, with the rest of the screen in the stage's dark wall color.

## The files (already committed; do not re-bake them)

| File | What it is |
|---|---|
| `assets/pressure/stage_wide.webp`, `stage_tall.webp` | The stage, 1600 x 900 and 900 x 1600 |
| `assets/pressure/troupe_1.webp` to `troupe_5.webp` | The five bands, 960 px wide, transparent, cropped to the band (the bottom edge is their feet) |
| `assets/pressure/gauge.webp` | Mara's gauge face, 368 x 368, transparent, no needle |
| `assets/pressure/puff.webp` | The steam puff for hits |
| `assets/pressure/arrow.svg`, `target.svg` | The arrow and its target, pointing up; turn them per lane.  The arrow's lane color is `currentColor` |
| `assets/sfx/pressure/song_1_flute.mp3` to `song_5_conspiracy.mp3` | The songs, 19.0 s each.  The count-in toots play at 0.0, 0.5, 1.0, and 1.5 s; beat 1 is at exactly 2.0 s; 120 BPM; 32 beats, then 2 beats of ring-out |
| `assets/sfx/pressure/vent.mp3`, `blowout.mp3`, `miss_1.mp3` to `miss_4.mp3` | The vent whistle, Nathan's massive pan crash, and his four small ones |
| `js/pressure-charts.js` | `GW.PRESSURE_CHARTS`, generated: per song, `firstBeat` (2.0), `bpm`, and `notes` (`beat`, `lanes`: 0 left, 1 down, 2 up, 3 right).  Never edit by hand; the tools are in `tools/mocks/pressure_spike/` (cloud only) |

Song N plays with troupe N.

## The layout (mock v0.2, approved)

All positions are shares of the stage box.  The mock that Nathan approved is `tools/mocks/pressure_spike/mock.py` (its numbers are in pixels of 1600 x 900 and 900 x 1600); `preview.py` shows the motion.

| | Desktop (16:9) | Phone (9:16) |
|---|---|---|
| Troupe | 53.75% of the width, centered, feet at 90.6% of the height | 97.8% of the width, centered, feet at 91.9% |
| Lanes | 37.5% of the width, centered, from 9.8% of the height to the bottom | 70% of the width, from 17.2% to the bottom |
| Gap between lanes | 3% of the lanes' total width | the same |
| Target centers | 16.7% of the height | 22.2% |
| Arrow size | 82% of a lane's width | the same |
| Gauge | center at 11.75%, 27.8%; 12.5% of the width (on the left boiler) | center at 50%, 10%; 21.1% of the width (on the top plaque) |
| "PRESSURE SPIKE" | on the brass plaque: center at 50.5%, 5%; bold serif about 2.1% of the height, color #46280e | none (the gauge covers the plaque) |

- **Smoky glass lanes:** fill rgba(12, 9, 7, 0.49), a 2 px border rgba(214, 160, 46, 0.43), corner radius 18% of a lane's width.  The gaps between lanes stay clear.
- **Lane colors:** left (190, 90, 225), down (60, 175, 230), up (85, 200, 95), right (235, 95, 50).
- **Arrows** rise from the bottom of the stage box to their target in 2.0 seconds.
- **A hit:** the target flashes for 0.12 s, a steam puff rises and fades for 0.5 s, and the hit word with the combo count ("Steamy!  x12") shows under the targets for 0.4 s, gold with a dark shadow.
- **The needle,** drawn in code over `gauge.webp`: pivot at the image's center; the glass radius is 150/184 of the image's half width; the needle runs 80% of the glass radius forward and 20% back, color #342016, with a brass hub.  Angle: 0 is straight up, clockwise is up the scale; angle = -100 + 200 x pressure, so the scale's ends are -100 and +100 degrees and the red zone starts at +55.
- **A blowout:** a short screen shake and a darkened steam puff over the gauge; nothing that flashes.

## Read first

- `CLAUDE.md`; [DESIGNS.md](../DESIGNS.md), "Pressure Spike"; [EVENTS.md](../EVENTS.md), "Rules every event follows" (real taps only, rests in the Shipping view, pause shifts timers, reduced motion, off-screen fairness, debug buttons).
- `js/wild.js` and `js/clones.js` (an event's `tick`, `shift`, and `GW.game.resting()`), `js/main.js` (the frame loop and how events start and pause), `js/sfx.js` (the AudioContext, `fxBus`, mute and volume, `loadSamples` and its file:// fallback), `js/motion.js` (`GW.calm()`), `js/mega.js` and `js/hunt.js` (the full-screen hunt panel on `document.body`).
- HANDOFF, "Things that bit us": full-screen pop-ups go on `document.body`.

## Do

1. `git pull` in `/srv/GW/Gnomeworks`.
2. **`CONFIG.pressure` in `js/config.js`:** every number in this order (unlock count 10, the 10 to 12 minute timer, the 2 minute presence window, the 15 second float, the hit windows and pressure steps, the gauge's start, creep, red line, and limits, the payouts in seconds of production, the arrow travel time, the layout table, the colors), and the song list (file, troupe, chart key).
3. **`js/pressure.js`** (a new event, the shape of `js/wild.js`): its timer, `tick` and `shift`, the presence rule, the floating words, the full-screen stage panel on `document.body`, the lanes, the input, the judging, the gauge, the end card, the payout, and the shuffle bag.  Add `js/pressure-charts.js` and `js/pressure.js` to `index.html` before `main.js`, and run `node tools/stamp.js`.
4. **The song clock:** where the page can fetch (the live site), decode the song through `GW.sfx`'s AudioContext and play it through `fxBus`, so the mute and volume settings apply, and judge every tap against the AudioContext's clock.  Opened from disk (`file:`), play it through an `<audio>` element and use its `currentTime`.  Either way, the audio delay setting (Info tab, "Rhythm timing," -150 to +150 ms, default 0, saved) shifts the judging.  Start the song from the tap on **Pressure!**, which also unlocks audio on a phone.
5. **Input:** on touch, each lane is a tap target from the targets to the bottom of the stage, with multi-touch for jumps; on desktop, the arrow keys and W, A, S, D (W up, A left, S down, D right), and clicks on the lanes.  Real input only (`isTrusted`).  While the stage is open, the arrow keys and space do not scroll the page.
6. **Every other event pauses** while the floating words or the stage are up, through their existing `shift`; production keeps running.  It never starts in the Shipping view, with Calm motion on, or while paused.
7. **The payout:** a vent adds the vent's seconds of production to cogs; a blowout takes the blowout's seconds, never below zero.  Show the amount on the end card.
8. **Save and Stats:** `s.pressure` (the shuffle bag, the next due time) and Stats rows "Pressure Spikes vented," "Pressure Spikes blown," and "Best Pressure Spike combo."  Old saves load with none.
9. **Debug (`?debug=1`):** a "Pressure Spike" button that brings up the floating words now (skipping the timer, the unlock, and presence), and "Song: N" to pick the next song.
10. **A smoke check, `pressureCheck`, its own pass (`ONLY=pressure`), at 1400 x 900 and 390 x 844 on touch:** the files load with no 404; from the debug button the words float above the Engineer on the Shop Floor and above his badge on The Machine, at least 44 px tall on the phone, and **Pressure!** opens the stage; a perfect run by pressing the keys on the chart's beat times vents it and pays the bonus; a run with no presses blows it, cogs never go below zero, and the blowout sound is asked for; **Vent It!** and the 15 second timeout cost nothing; the Shipping view holds the 15 seconds; Calm motion skips it; the stage box, all four lanes, the targets, and the gauge sit inside the screen on both sizes; other event timers do not move while it is open; the Stats rows count.  Add a frame-time check during a run at 390 x 844 and report the worst frame.
11. **Screenshots into `tools/out/`:** `pressure-desktop.png` and `pressure-phone.png` mid-song, `pressure-float-floor-phone.png`, `pressure-float-machine-desktop.png`, `pressure-vented-desktop.png`, `pressure-blowout-phone.png`.  List them in the Result.
12. **Docs:** `GW.VERSION` to `0.2.0-draft.121`, `node tools/stamp.js`, a `CHANGELOG.md` entry; EVENTS.md (Pressure Spike under Built, in the same table form as the others); DESIGNS ("Pressure Spike": built); HANDOFF and TASKS; ARCHITECTURE (`js/pressure.js`, the song clock); ASSETS (`assets/pressure/`, `assets/sfx/pressure/`, the generated `js/pressure-charts.js`).
13. **The release note** ([releases/README.md](../releases/README.md)): a new mini-game for players who own 10 Engineers, in player words (Pressure! above the Engineer, the arrows, the five bands, vent it or blow it, Calm motion skips it, the Rhythm timing setting).  Put it in the Result too.
14. Run the full smoke test.
15. Fill in the Result with the build time, set Status to Done, commit, and push.

## Do not

- Re-bake or edit any file in `assets/pressure/`, `assets/sfx/pressure/`, or `js/pressure-charts.js`, or run `tools/mocks/`.  If a file looks wrong, stop and report it.
- Tie the Engineer's count to the arrows or the timer (more arrows with more Engineers is a later idea), or link a blowout to Bortho.
- Change any other event, the Packing Line, the producers, or the economy.
- Install anything.

## Done when

- From 10 Engineers, about every 10 to 12 minutes while the player is playing, **Pressure!** and **Vent It!** float above the Engineer for 15 seconds; **Pressure!** plays one of the five songs with its band and chart; hits vent it, misses blow it, and the payout lands.
- The layout matches the approved mock on both sizes.
- Ignoring it, Calm motion, the Shipping view, and pause behave as above.
- The full smoke test passes.

## Result (filled in by Claude Code)

**Built by Claude Code on Beast, 2026-12-11, v0.2.0-draft.121.**  Build time: from the pull just after 12:05 CST to 12:28 CST, including one full smoke run (527 s) and three `ONLY=pressure` runs.  Nothing was installed; no file in `assets/pressure/`, `assets/sfx/pressure/`, `js/pressure-charts.js`, or `tools/mocks/` was changed or run.

**What was built** (every step of "Do"):

- `CONFIG.pressure` in `js/config.js`: every number in this order, the song list (file, troupe, chart key), the sounds, the layout table as shares of the stage box, the colors, the needle, and every word the player sees.
- `js/pressure.js` (`GW.pressure`, the shape of `js/wild.js`): the timer (`s.pressure.due`, seconds of play, counted only while the game runs), `tick` and `shift`, the presence rule, the floating words, the stage on `document.body`, lanes, input, judging, the gauge, the end card, the payout, and the shuffle bag.  `index.html` loads `js/pressure-charts.js` and `js/pressure.js` before `main.js`; stamped.
- The song clock: over http the song is fetched and decoded on `GW.sfx`'s AudioContext while the words float, played through `fxBus`, and judged on the context's output clock.  From disk, an `<audio>` element and its `currentTime`.  Small additions to `js/sfx.js` make this possible (`loadBuffer`, `decoded`, `play`, `oneShot`, `level`, `canFetch`, `clock`); nothing already in it changed.  Rhythm timing is in the Info tab under Sound, saved per device (`gnomeworks.rhythmDelay`).
- `main.js`: `GW.pressure.tick` runs first in the normal branch.  While `GW.pressure.holds()`, Wild Magic, Clone Attack, and the shiny are shifted instead of ticked.  `GW.pressure.shift` runs in the paused and resting branch.  `GW.game.togglePause` is exposed for the stage's pause button.  The game report and the debug bar ("Pressure Spike," "Song: N") are wired in.  No other event's file changed.
- Save and Stats: `s.pressure { bag, due, last }` (old saves get the default through `migrate`), and the three Stats rows after "Banana Monsters beaten."

**Calls I made (please check):**

1. **The arrow is drawn inline.**  An `<img>` of `arrow.svg` cannot take the lane color through `currentColor`, so `pressure.js` draws the same polygons inline, with the glow filter defined once on the stage.  `arrow.svg` itself is untouched.  `target.svg` loads as a file.
2. **The stage's own pause button** (top right, 44 px).  On a phone the game's pause button is under the stage, and call 7 needs a way to pause.  It and P both use the game's own pause, and a "Paused" card with Resume shows on the stage.
3. **A hidden tab pauses the game** during a song, so nobody blows a boiler they can't see (off-screen fairness).
4. **"Last beat" is the chart's 32nd beat (17.5 s) plus the 160 ms window.**  The gauge creeps from beat 1 to then, and the vent or blow is decided then, so the last arrows can still be hit.
5. **Payout uses Wild Magic's formula:** the larger of N seconds of gnome production and N seconds of 2 taps a second.  The same formula sets the blowout's loss, capped at the cogs on hand.
6. **A song still decoding 6 s after the tap** (`loadWaitSeconds`) plays from an `<audio>` element.  If that cannot play either, a silent clock keeps the arrows going.
7. **The words are held, not just hidden, while a hunt is open.**  This is the same as the Shipping view (presence keeps a hunt from being open when they first show).
8. **Toasts:** Vent It! shows "Vented!  The boiler is calm again.", the 15 s timeout shows "The boiler vented on its own.  Nothing lost.", and Calm shows the order's "The boiler vented on its own."

**For Nathan and Claudia to look at:**

- **The words on The Machine on desktop** (`pressure-float-machine-desktop.png`): at 1400 x 900 the crew strip wraps to three rows and the Engineer's badge is alone on the third.  "Above his badge" puts Pressure! and Vent It! over the Cloner, Necromancer, and Matryoshka badges.  They read clearly through their outline and glow, and they are away from the gear, as the order wants.  If it looks too busy, one option is to place them above the whole crew strip, centered over his badge.  I left it as ordered.
- **The gauge numbers, worked out** (unchanged, for tuning): the arrows lift the gauge from 70% to about 93.5% by creep alone.  To vent, a player needs about 14 of 30 hits if they are all Steamy!, or about 18 of 30 if they are all Hiss!.  So "about half" holds for timing that is mostly Steamy!.  Misses bunched at the start can also hit 100% early.  The no-press run blows after 14 misses.
- **Frame time:** worst frame 16.8 ms in headless Chromium at 390 x 844 (99th percentile 16.8 ms, 1199 frames).  That is the headless 60 fps cap; a real phone needs Nathan's test.

**Smoke test.**  `pressureCheck` (`ONLY=pressure`, its own pass) runs at 1400 x 900 over http (the Web Audio clock) and 390 x 844 on touch from disk (the `<audio>` clock).  It checks:
- No missing files and no 4xx.
- The unlock: nothing at 9 Engineers; at 10, a timer of 600 to 720 s.
- Presence: a due spike waits for a recent real tap, then floats.
- The words: above his station on the Shop Floor and above his badge on The Machine, Vent It! under Pressure!, on screen, and 44 px or taller on the phone.
- Vent It! and the timeout cost nothing and reset the timer.
- The Shipping view hides the words and holds their time (desktop).
- Calm: no words, the toast, and a due spike under Calm shows nothing.
- "Song: 1" plays song 1 with troupe 1.
- The stage box is 16:9 or 9:16, and the box, all four lanes, the targets, and the gauge are inside the screen; the how-to shows during the count-in.
- A perfect run vents, hit 30 of 30 with a best combo of 30 on both sizes, and pays 30 s of production.  On desktop it used the arrow keys and WASD in turn, with a pause in the middle (the song held still within 20 ms for 1 s, and the Paused card showed).  On the phone it used two-finger lane taps over CDP for the jumps.
- Wild Magic's and Clone Attack's timers do not move while the stage is open.
- A run with no presses blows, cogs never go below zero, and the miss and blowout sounds are asked for.
- The shuffle bag, the Stats rows (1, 1, 30), and a save from before P3 loading.

**Full run:** all clear, 527 s.

**Screenshots** (in `tools/out/` on Beast): `pressure-desktop.png` and `pressure-phone.png` (mid-song), `pressure-float-floor-phone.png`, `pressure-float-machine-desktop.png`, `pressure-vented-desktop.png`, `pressure-blowout-phone.png`.

**Release note** (`docs/releases/v0.2.0-draft.121.md`, 1376 characters):

```
**Gnomeworks v0.2.0-draft.121** (2026-12-11)
A new mini-game for Engineer owners: Pressure Spike!

**New**
- Once you own 10 Gnome Engineers, his boiler builds up pressure every 10 to 12 minutes while you play.  A red **Pressure!** floats above the Engineer, with a yellow **Vent It!** under it.
- Tap **Pressure!** and the boiler room takes over the screen.  A gnome band plays one of five songs, and arrows rise up four lanes.  Tap a lane when its arrow reaches the top.  On a computer the arrow keys and WASD work too.
- Every hit lets off steam and drops the gauge.  Misses clank and push it up.  Keep the needle out of the red to the end and the boiler **VENTS** for a bonus of cogs.  Let it hit the top and it **BLOWS OUT**, costing a few cogs (never below zero).
- Five songs, five bands: flute, folk, disco, breakdance, and a spooky conspiracy tune.  You hear all five before any repeats.
- Not in the mood?  Tap **Vent It!**, or just leave it for 15 seconds.  Nothing is lost either way.
- Other events wait while it plays, and your gnomes keep working.  Pause stops the song too.
- With Calm motion on, the boiler vents on its own and you lose nothing.
- New setting in the Info tab: **Rhythm timing**.  If the arrows feel off with Bluetooth headphones, slide it toward + until hits line up.
- Stats now counts Pressure Spikes vented and blown, and your best combo.
```

## Review (Claudia, 2026-12-11)

**Passes.**  Read the diff and the Result; a targeted cloud run (`ONLY=pressure`, 97 s) was all clear: a perfect run 30 of 30 on both clocks (Web Audio and the `<audio>` element), no presses blow it after 14 misses with cogs never below zero, the phone's frames at 16.8 ms at the 99th percentile (one 67 ms frame, likely the stage opening).  The stage matches mock v0.2 on both sizes; the floating words read well on the phone's Shop Floor.  Every number is in `CONFIG.pressure`.  Claude Code's own calls (the stage's pause button, a hidden tab pausing the song, Wild Magic's payout formula, arrows drawn in code) are sound.

**The words on The Machine (the Result's flag):** confirmed.  Above his badge, the words sit on top of the Necromancer, Matryoshka, and Wizard badges on desktop and on the phone.  Claudia mocked the fix Claude Code suggested (above the whole crew strip) with his badge glowing red so it still points at him; Nathan's pick decides a small follow-up order.  (Claudia first read the bottom crew row as cut off; it is not: the crew box grows to fit, and the debug bar and a toast covered it in the screenshot.)

**The gauge (the Result's flag):** Claudia's "about half the arrows vents" holds for Steamy! hits (14 of 30) but not for Hiss! hits (18 of 30), because she counted only perfect hits.  No change proposed until a tester plays it; `goodDrop` is the number to move if it feels stingy.

**The release note:** 1,376 characters, no em dashes, the minor-note rule.  One word changed in the copy handed to Nathan: a blowout costs about 20 seconds of production, so "costing a few cogs" became "costing some cogs."

