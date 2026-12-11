# Work order: P3.2, the boiler taps (v0.1)

**Status:** Reviewed (built by Claude Code 2026-12-11, v0.2.0-draft.123; reviewed by Claudia 2026-12-11)
**Written by:** Claudia, 2026-12-11, from Nathan's calls in the new thread.  **Approved by:** Nathan, 2026-12-11 ("Approved.").
**Model:** Opus 5.5

## Goal

A second way into Pressure Spike: 20 quick taps in a row on the Gnome Engineer's boiler on the Shop Floor play the whistle and go straight to the stage.  It is a secret.  Nothing in the game, the tutorial, or the release note tells players about it.

## Nathan's words (2026-12-11)

"lets add an alternative way to spawn pressure.  on the shop floor, clicking the engineer's broiler 20 times in a row also triggers it."

On Claudia's drafts: "I agree on whistle to the stage.  No farming cooldown.  IF they want to play Pressure over and over...we let them.  It's actually a lot harder than it looks, especially up and down at the same time.  And yes, it's a secret.  nothing in release notes. no hints,  those that learn it, learn it."

## Read first

- `CLAUDE.md`; `docs/requests/2026-12-11-pressure-spike-p3.md` and `2026-12-11-p3-1-pressure-tweaks-and-shipping-live.md` (their Results and Reviews).
- `js/pressure.js` (`unlocked`, `anchor`, `showFloat`, `ventQuiet`, `tick`, the timer's `due` and `interval()`, the start of a run from the **Pressure!** word, `debugStart`), `CONFIG.pressure`.
- The Shop Floor station code for slot 7 (`CONFIG.floor.stations.engineer`, `engineer_static` and `engineer_loop`), and the Engineer's loop picture `docs/art-style/references/engineer-loop-v0.1.webp` to find the boiler.
- `js/main.js` lines 61 to 94 (the gear's robot check, `CONFIG.tap.robot`) and the code-made hiss in `js/sfx.js` (P2, near line 227).
- `assets/pressure/puff.webp` (the stage's hit puff).

## Do

1. `git pull` in `/srv/GW/Gnomeworks`.
2. **The tap area:** an invisible tap area over the boiler in the Engineer's Shop Floor station (slot 7), placed from his loop picture and set as shares of the station box in `CONFIG.pressure.boiler.area`.  Shop Floor only; The Machine's crew badge does nothing new.  On a phone, grow the area toward 44 x 44 px where the station has room, without covering another station or plate.  Report its size in px at 1400 x 900 and 390 x 844.  If a tap on the station already does something, report it and leave it as it is.
3. **"In a row":** 20 real taps (`isTrusted`), each no more than 1 second after the one before; a longer gap starts the count over at the next tap.  `CONFIG.pressure.boiler: { taps: 20, gapSeconds: 1 }`.  Boiler taps are their own count: they make no cogs, and they never count toward the gear's tap cap, the gear's robot check, or Taking a Break.
4. **The robot check:** run the gear's spread math (`CONFIG.tap.robot.maxSpread`) over the boiler's own last 20 tap gaps.  Taps too even to be a person reset the count and start nothing.  No strike, no toast, no stat; the boiler simply does not answer.
5. **When it answers:** only when the Pressure Spike timer itself could show the words: 10 or more Engineers (`unlockEngineers`), the game not paused or resting, and no spike floating or playing, no other event, hunt, unlock card, or tutorial page open.  Otherwise taps still puff and hiss (step 7), the count does not run, and nothing starts.
6. **What the 20th tap does (Nathan's pick):** the whistle (`P.sounds.whistle`), then straight to the stage, skipping the floating words, exactly as a tap on **Pressure!** starts a run.  Same songs in the same order, same chart, gauge, and payouts.  No cooldown (Nathan): a player may run it again as soon as the last one ends.
7. **Each tap:** a small steam puff (`puff.webp`) rising from the boiler and the Engineer's code-made hiss, so the taps feel alive.  Keep the hiss from stacking into noise: at most one every `CONFIG.pressure.boiler.hissGapSeconds` (Claudia's draft: 0.12).  Puff size and time in `CONFIG.pressure.boiler`.  The puffs show for any Engineer count, including under 10, so the boiler always reacts.
8. **Calm motion:** no puff, the hiss stays, and the taps start nothing (under Calm every spike already vents on its own).
9. **The timer:** a boiler run restarts the 5 to 7 minute timer when it ends, the same as a run from the words, so a timed spike does not land right after it.
10. **Keep it secret:** nothing on screen, in the tutorial, in the How to Ship book, in the Engineer's description, or in Stats names it.  The docs (DESIGNS, EVENTS, CHANGELOG) record it normally.
11. **Smoke check `boilerCheck`,** on both layouts: 20 taps 0.3 s apart with 10 Engineers start the stage with no floating words; 19 taps, a 1.2 s gap, then 1 tap starts nothing; 20 taps exactly 0.25 s apart (machine even) start nothing; 9 Engineers start nothing but still puff; under Calm, nothing starts and no puff shows; taps while the words float start nothing new; after the run ends, the timer is due 300 to 420 s out.  Add `boiler` to the names `ONLY=` takes.
12. `GW.VERSION` to `0.2.0-draft.123`, `node tools/stamp.js`, a `CHANGELOG.md` entry; HANDOFF, TASKS, DESIGNS ("Next: the boiler taps" becomes built, with Nathan's calls), EVENTS (Pressure Spike's second way in, marked secret).
13. **The release note (Nathan: "nothing in release notes"):** this version adds only the secret, so `docs/releases/v0.2.0-draft.123.md` holds one line: "No public note: this version adds only a secret (Nathan, 2026-12-11).  Nothing to post."  Say the same in the Result.  The next version's note never mentions the boiler either.
14. **Screenshots into `tools/out/`:** `boiler-area-desktop.png` and `boiler-area-phone.png` with the tap area outlined (debug outline only, never in play), and `boiler-puff-phone.png` mid-tap.
15. Run the full smoke test, fill in the Result with the build time, set Status to Done, commit, and push.

## Do not

- Change the stage, the songs, the charts, the gauge numbers, the payouts, or the 5 to 7 minute timer's length.
- Add a cooldown between boiler runs (Nathan).
- Add any hint, tip, toast, or Stats line that names the boiler taps.
- Re-bake any art or sound file.
- Install anything.

## Done when

- 20 real taps in a row on the Engineer's boiler, with 10 or more Engineers and nothing else going on, play the whistle and start Pressure Spike's stage.
- Each tap puffs and hisses; Calm keeps only the hiss and starts nothing.
- No player-facing text mentions it, and the release note file says there is nothing to post.

## Result (filled in by Claude Code)

**Built by Claude Code on Beast, 2026-12-11, v0.2.0-draft.123.**  Build time: from the pull at 14:28 CST to about 14:45 CST, including one `ONLY=boiler` run and one full smoke run (460 s).  Nothing was installed; no art or sound file was re-baked or changed.

- **The tap area:** `ui.js` adds an invisible `.boiler-tap` div (`aria-hidden`, no cursor change) inside the Engineer's Shop Floor station when he is there.  `CONFIG.pressure.boiler.area` { x .42, y .27, w .58, h .62 } as shares of the station box, measured off `engineer_static.webp` (the loop's frames share its box): the boiler body from the gauge to the stack, his body and the wheel's left half outside it.  On a touch screen (`pointer: coarse`) CSS grows it toward `minPx` 44, centered, never below the station's bottom edge.  **1400 x 900: 47 x 40 px** (station 81 x 65).  **390 x 844: 44 x 44 px** (from 41 x 35; station 70 x 56).  The check confirms it touches no other station or plate on either layout.
- **What a tap on the station did before (reported, per step 2):** the station itself does nothing (`pointer-events: none`), but a tap anywhere on the Shop Floor, the boiler included, was a gear tap (cogs, the tap cap, the robot check, Taking a Break).  Step 3 says boiler taps make no cogs and never count toward those, so inside the boiler area only the tap now stops at `#floor` before `main.js` sees it.  Everywhere else on the Shop Floor still taps the gear, and a swipe that starts on the boiler still changes views.
- **In a row:** 20 real taps (`isTrusted`, main button), each at most `gapSeconds` 1 after the last; a longer gap starts over at the next tap.  `CONFIG.pressure.boiler { taps: 20, gapSeconds: 1, hissGapSeconds: 0.12, area, minPx: 44, puff }`.
- **The robot check:** at the 20th tap, the gear's spread math with `tap.robot.maxSpread` (0.015) over the count's gaps.  20 taps have 19 gaps, so it reads those 19 (the work order's "last 20 tap gaps" would need a 21st tap).  Too even: the count starts over, nothing shows.  In the check, machine taps on a fixed clock measured a spread of 0.002 to 0.008 over two runs (under the 0.015 line, the phone closest); human-like taps 0.08 to 0.13.
- **When it answers:** `unlocked()` (10 Engineers), nothing floating or playing, and `clear()`, the timer's own check (Shop Floor, not paused, not resting, no Wild Magic, Clone Attack, hunt, tutorial page, unlock card or map viewer, tab visible).  Otherwise the taps puff and hiss and the count is cleared.
- **The 20th tap:** the whistle (`P.sounds.whistle`), then `openStage(song)`, which now takes a song when there are no words.  The song comes from the same shuffle bag (`peekSong` at the first counted tap, so it starts decoding early on the live site; `playSong` marks it played as before).  Same chart, gauge, payouts, and Stats.  No cooldown.  `closeStage` already restarts the 5 to 7 minute timer, so a boiler run does too.
- **Each tap:** `puff.webp` rising from the stack (`boiler.puff`: x .87, y .30, size .34 of the station's width, 0.6 s, rising .35 station heights), for any Engineer count.  The hiss is the Engineer's code-made hiss, now `steam()` in `sfx.js`, shared by his chatter.  **A call to check:** the new `GW.sfx.hiss()` plays on the effects volume like the gear's tick, outside the "gnome chatter" switch and its 2-a-second budget, since it answers the player's own tap (the budget would have dropped most of them).  At most one every 0.12 s.  If Nathan wants the chatter switch to silence it too, that is one line.
- **Calm motion:** the hiss only; no puff, the count does not run, nothing starts.
- **Secret:** no player-facing text added anywhere.  The docs (DESIGNS, EVENTS, ARCHITECTURE, CHANGELOG, HANDOFF, TASKS) record it.
- **Smoke test:** `boilerCheck` (its own pass, `ONLY=boiler`), on 1400 x 900 and 390 x 844 on touch: the area's size and clearance; 9 Engineers puff and hiss, start nothing, and add no gear taps; 19 taps, a 1.2 s gap, then 1 start nothing (count 1); 20 taps exactly 0.25 s apart start nothing; Calm (hiss, no puff, nothing); taps while the words float start nothing new; 20 taps about 0.3 s apart (±60 ms) whistle and open the stage with no words and no gear taps; after it ends the timer is due 300 to 420 s out (343 to 369 s over two runs); a second boiler run right after starts (no cooldown).
- **Screenshots** in `tools/out/`: `boiler-area-desktop.png` and `boiler-area-phone.png` (the area outlined by `body.boiler-debug`, which only the smoke test sets), `boiler-puff-phone.png` (mid-tap, the puff over the stack), and `boiler-stage-phone.png`.
- **Release note:** `docs/releases/v0.2.0-draft.123.md` holds one line: "No public note: this version adds only a secret (Nathan, 2026-12-11).  Nothing to post."  Nothing to post for this version.

**Full smoke run:** all clear in 460 s (every pass, the new `boiler taps` pass included, 118 s).

## Review (Claudia)

**Passes.**  Read the diff, the Result, and its notes; no run of my own (no layout or text sizing changed beyond the measured tap area, and Claude Code's full run was clean in 460 s).

- **Boiler taps never reach the gear:** the listener sits on `#floor` and stops the tap there, before the gear's listener on `#machine`.  The sound unlock listens on `document` in the capture phase, so a first-ever tap on the boiler still unlocks sound.
- **Order of checks** matches the order: paused or resting does nothing, the hiss is spaced by `hissGapSeconds`, Calm hisses only, the puff shows at any Engineer count, and the count runs only when a spike could show.
- **The song** is picked and prefetched on the first tap, so the stage opens with no wait.  The timer restarts at the stage's end through `closeStage`, the same path as a run from the words.

**Claude Code's three calls, ruled by Claudia and Nathan (2026-12-11):** (1) boiler taps no longer turn the gear inside the boiler area: kept, it is what step 3 meant; (2) the hiss plays on the effects volume outside the chatter switch: kept, it answers the player's own tap like the gear's tick; (3) the robot check reads 19 gaps: correct, 20 taps have 19 gaps, and the order's "last 20 gaps" was Claudia's mistake.

**Release note:** nothing to post (Nathan).

