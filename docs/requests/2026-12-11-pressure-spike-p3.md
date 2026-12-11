# Work order: P3, Pressure Spike, the Engineer's rhythm mini-game (v0.2)

**Status:** Approved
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
