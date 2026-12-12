# Work order: P3.3, the boiler taps work under Calm motion (v0.1)

**Status:** Reviewed (built by Claude Code 2026-12-11, v0.2.0-draft.125; reviewed by Claudia 2026-12-11)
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

**Built 2026-12-11, about 18:40 to 18:55 CST (about 15 minutes, plus an 8 minute full smoke test), as v0.2.0-draft.125.**

- **The taps under Calm:** the Calm early return in `boilerTap` (`js/pressure.js`) is gone.  Under Calm the taps count and open the stage exactly as with Calm off (10 Engineers, nothing else open, 20 real taps each within 1 s, the robot check, the whistle, straight to the stage).  The puff is skipped under Calm; the hiss plays as before.  The comment above the boiler code now gives Nathan's call.
- **Timed spikes and `debugStart`:** unchanged.  Under Calm they still vent on their own with the toast and no words.
- **The stage under Calm:** `finish` skips `pz-shake` under Calm; the BLOWOUT! card, the pan crash, and the dark puff stay.  **What I found moving the whole screen:** only the blowout shake.  Everything else on the stage moves inside it: the rising arrows (the game itself), the needle, the target flash (brightness only), the hit and dark puffs (local, over a target or the gauge), and the close fade (opacity only, no movement).  The stage opens with no animation.  Nothing else changed.
- **Smoke test:** `boilerCheck`'s old Calm case (hiss only, nothing starts) is replaced by one that runs after the second boiler run, on both sizes: under Calm 20 taps about 0.3 s apart open the stage, with the whistle and at least 10 hisses asked for, no words, and no puffs; a blowout under Calm adds no `pz-shake`; a timed spike under Calm (`due` set to 0) vents on its own with the calm toast, no words, no stage, and the timer reset.  A Calm-off blowout is now checked to shake, so the Calm check proves something.
- **Full smoke test:** all clear (487 s).  Boiler pass: `boiler (desktop): ... 20 taps open the stage (spread 0.070), blowout shakes, timer 381 s, again at once, Calm: taps open the stage, no puff, no shake, timed spike vents`; the phone line reads the same (spread 0.066, timer 396 s).
- **Docs:** CHANGELOG, DESIGNS ("The boiler taps," Calm motion, with Nathan's words), EVENTS (Pressure Spike's heading, second way in, and Calm motion rows), HANDOFF, TASKS (P3.3 checked, Claudia's review of P3.3 added).
- **Release note:** `docs/releases/v0.2.0-draft.125.md` holds one line: "No public note: this version changes only the secret (Nathan, 2026-12-11).  Nothing to post."
- Not checked on a real phone; Nathan's Android with reduced motion is the test that matters.

## Review (Claudia)

**Passes.**  Read the diff, the Result, and its notes; no run of my own (no layout or text changed, and Claude Code's full run was clean).  The Calm early return is gone from `boilerTap`; the puff is skipped under Calm and the hiss still plays; `openStage` has no Calm check of its own, so the stage opens; the shake is skipped under Calm and nothing else was touched.  Timed spikes and `debugStart` keep their Calm venting.  The smoke check's Calm-off shake case makes the Calm result meaningful.  Nathan's Android test is the one left.  Release note: nothing to post.

