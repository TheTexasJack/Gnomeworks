# Events and mini-games

Everything that interrupts the normal tap-and-idle loop.  Built events are first, then planned ones.  Planned designs with their agreed decisions live in [DESIGNS.md](DESIGNS.md).

## Rules every event follows

- **Real hands only.**  Anything that pays out checks `event.isTrusted`, so scripted clicks never count.
- **The factory rests in the Shipping view (Nathan, 2026-11-23).**  No event, shiny, pop-up, or producer runs or shows in the room; timers are pushed forward as in pause, and the time is credited on leaving through the offline catch-up.  **Every future producer and event follows this rule:** it ticks from the normal branch of `frame()` in `main.js`, and anything that can start it from elsewhere checks `GW.game.resting()` (as `wild.start`, `clones.trigger`, and `hunt.open` do).  Built in draft.80; details in ARCHITECTURE.md.
- **Pause freezes it.**  `main.js` calls each event's `shift(ms)` while paused, pushing every timer forward.
- **Reduced motion.**  Devices that ask for less motion get still, glowing versions (no spinning, bobbing, or pulsing).
- **No gambling.**  Events pay out for doing something, never for betting.  Jarrett owns the game and can ask for otherwise.
- **Rewards scale with income.**  Payouts are "N seconds of your production," so they matter at 100 cogs or 100 billion.
- **Off-screen fairness.**  An event never takes something from a player who couldn't see it.
- **Debug buttons.**  `?debug=1` adds buttons to fire each event on demand.

## Built

### Shinies (since v0.1)

| | |
| --- | --- |
| What | A glowing button appears on the side of the machine every 45 to 120 seconds and stays 20 seconds.  Tap it for a Super Rare, a Legendary, or a Lucky Sprocket (60 seconds of production). |
| Hot shinies | Gold if you tapped the gear in the last 30 seconds.  Only gold ones can be Legendary. |
| Pity | Super Rare or better by the 6th claim; a Legendary on a hot shiny by the 25th. |
| Code | `main.js` (`spawnPopup`, `claim`, `updatePopups`), `economy.js` (`claimPopup`) |
| Config | `popup` |

### Wild Magic (draft.38, timer fixed in draft.40)

| | |
| --- | --- |
| Unlock | The **Wild Magic** upgrade (10 Wizards, 100M cogs). |
| What | The Wizards lose control.  6 junk items spin around the machine inside purple swirls.  Tap each one to break it (8 seconds of production each).  One target is a golden cog swirl worth 3x.  Catch all 6 for a 30-second bonus.  The spell fizzles on its own after 9 seconds. |
| How often | Every 2 to 5 minutes, sooner with more Wizards (40 Wizards halves it), never more than once every 45 seconds. |
| Styles | `wild.style` in config: `spin` (bare emoji), `whoosh` (swirls), `storm` (swirls plus the golden bonus; the live one).  `?wild=spin` previews another. |
| Code | `js/wild.js`, hooked from `main.js` (`GW.wild.tick`, `GW.wild.shift`) |
| Art | `assets/crew/fx_swirl`, `fx_swirl_cogs` (bonus), `fx_swirl_debris` (catch burst) |
| Stats | `wildEvents`, `wildCleared` |

### Clone Attack (draft.40, tuned through draft.50)

| | |
| --- | --- |
| Unlock | Owning at least one Gnome Cloner. |
| What | **4 escaped clones** (different mutants each time, from 10 kinds) mill around the Shop Floor ground level, each snatches a junk item off the belt (10% of your stack of it) with Alex's "heh heh," then they run the stairs Donkey Kong style for 2 laps and escape. |
| Saving your junk | Press and hold a clone (he switches to the pinched-by-a-hand pose; the cursor hides so the hand is your cursor), drag him over the vat behind the Cloner, and let go on the glowing **Drop here!** arrow.  SPLOOSH: the junk comes back plus 10 seconds of production.  Drop him anywhere else and he falls to the level below and keeps running. |
| Instructions | A big sign across the top of the floor for the whole attack; it turns green while you hold a clone.  Can be hidden in Info > Look > "Show event instructions" (the arrow stays). |
| Machine view | A "Clones are loose in the shop!" sign pops up; tap it to jump to the floor.  Ignore it for 20 seconds and the clones give up and take nothing.  While you're on the Machine view the clones freeze. |
| How often | Every 2.5 to 6 minutes, sooner with more Cloners (40 halves it), never more than once a minute. |
| Code | `js/clones.js`; the vat is a second part of the Cloner station in `floor.stations` |
| Config | `clones` (count, steal share, lap count, speeds, run paths for both floor layouts, timing) |
| Art | `assets/clones/clone_<kind>_run/_grab/_held`, `vat_full`, `vat_sploosh`, `clone_warning` |
| Sound | `assets/sfx/hehe.mp3` (recorded by Alex), `assets/sfx/sploosh.mp3` (Pixabay), with code-made fallbacks |
| Stats | `clonesSplooshed`, `clonesEscaped` |
| Playtest notes | Jarrett (2026-11-02): didn't know to drop them in the vat and felt overwhelmed for a second (good).  Fixed with the big sign and arrow.  2 clones felt too easy; now 4. |

### The Megagnome and the hunt (draft.54)

| | |
| --- | --- |
| Get him | Shop row "The Megagnome," always listed: needs a Gnome Cloner, the Wild Magic upgrade, and 100B cogs.  One per player. |
| What he does | Events only.  Spends food automatically: eats a loose clone every 2.5 seconds after a 4-second "first crack" for the player; eats clones before they escape if you're on the Machine view; catches regular Wild Magic items (never the golden one).  Shinies stay hands-only. |
| Food | Max 5.  Shown on his shop icon, crew badge, and Stats. |
| The hunt | Tap his row (every 10 minutes).  Drag down to pull back, sideways to aim (slingshot style), release to fire.  5 bolts, 5 seconds of production per shot, you can miss.  Prey runs back and forth and speeds up after each kill.  Kill = 1 food.  The hunt ends when bolts run out or he's full. |
| Boss | Banana Monster, 15% of spawns: 3 hits, 3 food, bananas everywhere.  Drops the Banana Monster Trophy (Legendary, `huntOnly`) 25% of the time, guaranteed by the 4th boss kill. |
| Code | `js/mega.js` (shop row, food, poses, helping), `js/hunt.js` (the mini-game); hooks in `clones.js` (`megaHelp`) and `wild.js` (`megaAt`) |
| Config | `mega` |
| Art | `assets/mega/` (poses, crossbow, bolt, 8 prey, banana boss, Day and Night backdrops), `icons/icon_mega`, `treasures/banana_trophy` |
| Sound | `assets/sfx/yum.mp3`, `burp.mp3` (Nathan); Alex's `ugh_high1/2/3`, `ugh_short`, `ugh_splat` (random kills), `ugh_low` (boss hit), `ugh_choke` (boss death), `ugh_disgust` (spare); the twang is code-made |
| Save | `s.mega { owned, food, nextHunt, hunts, kills, bossKills, trophyPity, eaten }`; `stats.megaHelps`, `stats.huntShots` |

### Pressure Spike (draft.121, P3; changed in draft.122, P3.1; the boiler taps in draft.123, P3.2; under Calm in draft.125, P3.3)

| | |
| --- | --- |
| Unlock | Owning 10 Gnome Engineers. |
| What | The boiler's pressure rises.  A steam whistle toots (`vent.mp3`, the whistle that ends a vented session, on the effects volume; a browser plays nothing before the player's first tap or key, and the words still show), and a red **Pressure!** and a smaller yellow **Vent It!** float and pulse for 15 seconds: above the Engineer's station on the Shop Floor; on The Machine centered above the whole crew strip, at the bottom of the machine window (over no badge), while his crew badge glows red and pulses gently until the words go (P3.1).  **Pressure!** opens the stage over the whole screen: a boiler room with one of five bands, four smoky glass lanes over them, and the gauge.  A 2 second count-in (with the how-to), then 16 seconds of arrows rising to the targets, tapped on the lanes (multi-touch for jumps) or with the arrow keys or WASD.  Within 90 ms **Steamy!** (gauge down 3%), within 160 ms **Hiss!** (down 2%), missed **Clank!** (up 1.5% and one of Nathan's small pan crashes); a tap with no arrow in reach lifts it 0.5%.  The gauge starts at 70% and creeps up 1.5% a second; at 100% it blows at once.  At the last beat, under the red line (77.5%) **VENTED!** pays 30 seconds of production; in the red **BLOWOUT!** (Nathan's massive pan crash, a shake) takes 20 seconds' worth, never below zero cogs. |
| Skipping | **Vent It!**, or 15 seconds with neither tapped, vents it on its own: nothing gained, nothing lost. |
| How often | Every 5 to 7 minutes of running game (the timer counts only while the game runs: not paused, not resting in the Shipping view).  No taps or activity needed (P3.1, Nathan 2026-12-11): when it comes due it shows, unless another event, the hunt, an unlock card, or a tutorial page is open; then it waits for that to clear.  It never stacks. |
| While it runs | Every other event waits (Wild Magic, Clone Attack, and the shiny are shifted); production keeps running.  The Shipping view (or an open hunt) hides the words and holds their 15 seconds.  Pause freezes the song and the arrows together (the stage has its own pause button; P works too); a hidden tab pauses the game. |
| Second way in (secret) | **A secret (Nathan, 2026-12-11): nothing in the game, the tutorial, the release notes, or Stats names it.**  20 real taps in a row on the Engineer's boiler on the Shop Floor (an invisible area over it, grown toward 44 x 44 px on touch screens), each at most 1 second after the last, play the whistle and open the stage straight away, skipping the words (P3.2, draft.123).  It answers only when a due spike could show (10 Engineers, not paused or resting, nothing floating, playing, or open); taps too even to be a person (the gear's robot check math) start the count over.  Same songs from the same bag, same chart, gauge, and payouts; the 5 to 7 minute timer starts over when it ends.  No cooldown.  Each tap puffs steam from the stack (any Engineer count) and hisses; boiler taps make no cogs and the gear's cap, robot check, and Taking a Break never see them.  Calm motion (P3.3, draft.125): the taps count and open the stage the same, with the hiss and no puff.  `CONFIG.pressure.boiler`. |
| Calm motion | Timed spikes: the words never show; the boiler vents on its own with a toast, nothing lost.  The boiler taps are the only way in under Calm (Nathan, 2026-12-11: "I say under calm only the multiple hits sets it off."); the stage plays as built, with no blowout shake (P3.3, draft.125). |
| Songs | Five songs, each with its band (song N, troupe N), from a saved shuffle bag: none repeats until all five have played. |
| Rhythm timing | Info tab, -150 to +150 ms, saved on the device, for Bluetooth headphones: shifts the arrows and the judging. |
| Music volume | Info tab, under Effects volume (0 to 100, step 5, default 60, saved with the sound settings; P3.1).  The songs play at it; the whistles, the blowout, the misses, and every other sound stay on the effects volume.  Mute silences both. |
| Code | `js/pressure.js` (the song clock: ARCHITECTURE.md), hooked from `main.js` (`GW.pressure.tick`, `shift`, `holds`); `js/pressure-charts.js` (generated) |
| Config | `pressure` |
| Art | `assets/pressure/` |
| Sound | `assets/sfx/pressure/` |
| Save | `s.pressure { bag, due, last }`; `stats.pressureVented`, `pressureBlown`, `pressureBestCombo` |
| Debug | "Pressure Spike" (the words now, skipping the timer and the unlock) and "Song: N" (the next song) |

## Planned (not built)

| Event | Status | Where |
| --- | --- | --- |
| Packing Line (drag shelf items into boxes) | Ideas gathered, math pass first | [DESIGNS.md](DESIGNS.md#packing-line) |
| Gear Jam, Pest Patrol, Alchemy Cauldron, Bard Jam, Expeditions | Proposal ideas only | Jarrett's proposal doc |
