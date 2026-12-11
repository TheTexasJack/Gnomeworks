# Gnome Engineer rig preview (v0.1)

A cloud-only preview tool.  It builds the Engineer's Shop Floor station from Mara's separate parts as a cut-out puppet, and renders the pictures Nathan reviews.  **The game does not load anything from this folder, and nothing here is built into the game yet.**  The design, Nathan's calls in his words, and what is still open: [docs/DESIGNS.md](../../../docs/DESIGNS.md), "The Engineer on the Shop Floor."

**For the next animated character:** follow the Animation Parts Pipeline in CommandCenter, `docs/ANIMATION-PARTS.md` (v0.1, approved 2026-12-11): a beat sheet, a parts request spec for the art tool, the intake checklist, a shared parts bin, and the bake.  It covers paper doll animation only; 3D is a future topic (Nathan, 2026-12-11).

## What Nathan accepted (2026-12-10)

| Picture | Made by | Nathan |
| --- | --- | --- |
| `docs/art-style/references/engineer-station-test-v0.5.png` | `make_sheet.py` | v0.4: "This one is good."  v0.5 adds the squint he asked for. |
| `docs/art-style/references/engineer-loop-v0.1.webp` | `make_loop.py` | "that looks acceptable." |
| `docs/art-style/references/engineer-floor-test-v0.1-desktop.png` and `-phone.png`, with a 10 second `.mp4` clip each | `bake_floor.py`, `floor_test.js`, `make_floor_sheet.py` | 2026-12-11: "yes, it looks right." and "the placement is good."  Slot 7, height 17 (8.5 on a phone). |

The station test and the loop scripts rebuild those two files exactly (checked byte for byte on 2026-12-10).  The floor test rebuilds its pictures with the same Engineer, but the crew, the Wizard's spin, and the belt are live, so they differ a little from run to run.

## Run it

From the repo root, in Claudia's cloud session (needs Python 3, Pillow, numpy, and opencv-python; Claude Code on Beast does not run it):

    python3 tools/mocks/engineer_rig/make_sheet.py        # the five key poses and the hand check
    python3 tools/mocks/engineer_rig/make_loop.py         # the 5 second loop, about a minute

    python3 tools/mocks/engineer_rig/bake_floor.py        # the floor test: bake the loop small, about a minute
    NODE_PATH=$(npm root -g) node tools/mocks/engineer_rig/floor_test.js   # stills and clips on the real Shop Floor (needs ffmpeg)
    python3 tools/mocks/engineer_rig/make_floor_sheet.py  # the two review sheets

They write to `tools/out/` unless given a path (the floor test to `tools/out/engineer-floor/`).  Bump `VERSION` in the script on every change to a picture.

## Files

- `rig.py`: the puppet.  Loads the parts, cuts each arm at the elbow and wrist, and draws one frame from a pose (lean, squash, each arm's angles or the point its hand holds, needle, wheel, steam, rag in the pocket, squint).
- `anim.py`: the loop's timeline, 100 frames at 20 a second, on Mara's markers (first tap 25, second tap 32, turn valve 45, regrip 55, steam and pressure drop 69, lift rag 75, wipe brow 81, rag back 96).
- `make_sheet.py`, `make_loop.py`: the two pictures.
- `bake_game.py`: the game's four files (Nathan's calls 2026-12-11): `assets/crew/engineer_loop.webp` (168 px, 10 frames a second, no breath, about 270 KB), `engineer_static.webp` and `engineer_action.webp` (the rest pose and the wheel turn, for Calm motion and pause, on the loop's crop box), and the stand-in badge `assets/icons/icon_engineer.webp` (his rest pose inside a gear ring rebuilt from the Tiny Gnome badge's clean top quarter, since the gear has 12 even teeth).  Claude Code does not run it; the files are committed.
- `bake_floor.py`, `floor_test.js`, `make_floor_sheet.py`: the floor test.  The bake crops all 100 frames to the box every frame fits in (his cap is its top edge, so height 17 makes him as tall as the Warrior and Wizard) and writes a 180 px animated WebP (about 1.1 MB, a test bake only; the game's copy is settled in step 3).  The test loads the game with every gnome type and the Megagnome, puts him in slot 7, and shoots desktop (1400 x 900 at 1x) and a 390 px phone (at 3x).  The phone clip is soft: the browser's screencast only gives CSS pixels.
- `parts/`: the five of Mara's pictures the rig uses, exactly as Nathan sent them on 2026-12-10, renamed.  They move to `art-masters/` when Nathan approves them as masters.

| File | Mara's file name | Used for |
| --- | --- | --- |
| `parts/body.png` | `Sleeveless_gnomish_engineer_body_sprite-1.png` | the body |
| `parts/body_squint.png` | `Suspicious_boiler_peek_sprite-3.png` | the same body squinting; it replaces the body whenever he leans in |
| `parts/arm_right.png` | `Replacement_Gnome_right-arm_sprite_sheet.png` | the near arm (his right): pointing, fist, fist with the rag |
| `parts/arm_left.png` | `Gnomish_arm_animation_parts_sheet-2.png` | the far arm (his left): the fist; its pointing and rag poses are unused so far |
| `parts/boiler_wheel_steam.png` | `Steampunk_boiler__red_wheel__and_steam.png` | the boiler, the valve wheel, the steam puff |

Not used, and not in the repo (Nathan has them): Mara's 100-frame animation (`Gnomish-Engineer-Producer.zip`; its near arm is drawn as a left arm), `Extra_Gnomeworks_Engineer_Arm_Pose_Atlas.png` (Nathan: "Those are not it either."), and the badge icon `Gnomish_Engineer_with_Brass_Steam_Dial.png` (not reviewed yet).

## Lessons (2026-12-10)

1. **Handedness.**  The gnome faces screen-right, so the arm nearest the viewer is his right arm and the arm behind his body is his left.  The near arm shows the back of the hand (`arm_right.png`).  The far arm shows the inside of the hand, the finger curls and the thumbnail (`arm_left.png`).  Neither sheet is ever mirrored; an arm only turns in the picture plane.  Check every hand up close before showing a picture.
2. **The parts already have real transparency.**  Check with `python3 tools/art.py check <file>` before cutting anything.  Keying out white on these punched holes in his eye whites, his nose shine, and the brass buttons.
3. **The hand piece draws over the shoulder piece** at the elbow, the sleeve sits on the outside of the shoulder, and both arm pieces end in a round, outlined cap (Nathan, 2026-12-10).
4. **A lean is a skew,** so the boots stay planted.  The squint body replaces the normal body whenever the lean is at least `SQUINT_K` (Nathan: "As he leans in, he also sqints.  that's a replacement of the frame.").
5. **The wheel art is slightly lopsided,** so a loop only joins cleanly if the wheel ends at the angle it started from.
6. **Measure, then look.**  `anim.render(t, report)` records how far each hand sits from the rim point it should hold; loop v0.1 holds both hands on the rim in every frame of the turn.
