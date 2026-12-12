# Work order: P3.3, the boiler taps work under Calm motion (v0.1)

**Status:** Approved
**Written by:** Claudia, 2026-12-11, from Nathan's phone test.  **Approved by:** Nathan, 2026-12-11 ("That's fine. Approved").
**Model:** Opus 5.5

## Goal

Players with Calm motion on (by the Info tab switch or a device set to reduce motion) can still play Pressure Spike, but only by asking for it: 20 boiler taps on the Shop Floor open the stage.  Timed spikes under Calm keep venting on their own, as built.

## Nathan's words (2026-12-11)

His phone test of draft.124: "Clicking the broiler over and over does make the hiss, but no pressure game."  (His Android reduces motion, so Calm is on; P3.2 made the taps start nothing under Calm.)  Then, on Claudia's options: "I say under calm only the multiple hits sets it off."

## Read first

- `CLAUDE.md`; `docs/requests/2026-12-11-p3-2-boiler-taps.md` (its Result and Review).
- `js/pressure.js`: `boilerTap` (the Calm early return near line 538), `openStage`, the blowout shake (`pz-shake`, near line 467), and every other `GW.calm()` check (timed spikes and `debugStart` stay as they are).
- `css/style.css`: the `pz-` rules and `html.calm` rules.

## Do

1. `git pull` in `/srv/GW/Gnomeworks`.
2. **The taps under Calm:** remove the Calm early return in `boilerTap`.  Under Calm the taps count and start the stage exactly as they do with Calm off (10 Engineers, nothing else open, 20 real taps within 1 second of each other, the robot check, the whistle, straight to the stage).  The puff stays off under Calm; the hiss plays, as built.
3. **Timed spikes under Calm do not change:** no floating words; they vent on their own with the toast, as built.  `debugStart` keeps its Calm behavior.
4. **The stage under Calm** (the player asked for it, so it plays as built), with one change: **no blowout shake** under Calm (skip `pz-shake`; the BLOWOUT! card, the sound, and the dark puff stay).  Anything else on the stage that moves the whole screen also stays still under Calm; report what you found.
5. **Smoke check:** update `boilerCheck`'s Calm case: under Calm, 20 taps 0.3 s apart start the stage (no words, no puff, the hiss asked for); a blowout under Calm adds no `pz-shake`; a timed spike under Calm still vents on its own with no words.
6. `GW.VERSION` to `0.2.0-draft.125`, `node tools/stamp.js`, a `CHANGELOG.md` entry; DESIGNS ("The boiler taps": Nathan's call above), EVENTS (Pressure Spike under Calm), HANDOFF and TASKS.
7. **The release note:** the boiler taps stay a secret (Nathan), so this version's note says nothing about them.  This version changes nothing else a player can see, so `docs/releases/v0.2.0-draft.125.md` holds one line: "No public note: this version changes only the secret (Nathan, 2026-12-11).  Nothing to post."
8. Run the full smoke test, fill in the Result with the build time, set Status to Done, commit, and push.

## Do not

- Show the floating words under Calm, or change timed spikes in any way.
- Change the stage's art, songs, charts, gauge, or payouts.
- Add any hint, toast, or setting that names the boiler taps.
- Install anything.

## Done when

- With Calm on, 20 boiler taps open Pressure Spike's stage; with Calm on, timed spikes still vent on their own with no words.
- A blowout under Calm does not shake the screen.

## Result (filled in by Claude Code)

## Review (Claudia)
