# Pressure Spike sounds: masters (v0.2, 2026-12-11)

Nathan's own pan crash recordings for Pressure Spike (DESIGNS.md, "Pressure Spike"), exactly as he sent them on 2026-12-11.  Masters only: the game never loads this folder.

| File | Length | What is in it |
| --- | --- | --- |
| `loud_banging.mp3` | 9.06 s | Four crashes, at 1.25 s, 1.93 s, 2.83 s, and 4.99 s.  The last one rings for almost 3 seconds: the massive one ("the last pan crashing is massive, good if you just mess up," Nathan). |
| `pan_drop.mp3` | 4.36 s | One pan drop at 3.05 s. |

Both are mono, 44.1 kHz, 128 kbps.  ffmpeg reports a missing header at the start of each; they decode in full.

**Cuts v0.1 (Claudia's draft, sent to Nathan 2026-12-11, not approved yet):** four miss sounds of 0.43 s each (the first three crashes and the pan drop, a 0.25 s fade out), rotated so misses do not repeat, and the blowout (the fourth crash, 3.46 s, a 0.9 s fade out).

## The count-in toots and the vent whistle (ElevenLabs sound effects, 2026-12-11)

Made by Claudia in ElevenLabs' sound effects model (`eleven_text_to_sound_v3`, flow `58mPsV8kbyjftZYNbaG9`), downloaded by Nathan, renamed here.  All six are mechanical chime whistles (a chord of about three pitches), with no human whistling.

| File | Length | Note |
| --- | --- | --- |
| `toot_a.mp3` | sound 0.44 s | |
| `toot_b.mp3` | sound 0.52 s | |
| `toot_c.mp3` | sound 0.31 s | **Claudia's pick** for the count-in: the crispest at 0.5 s apart |
| `vent_a.mp3` | sound from 0.31 s | |
| `vent_b.mp3` | sound from 0.14 s | **Claudia's pick** for the vent: it starts fastest, so it lands on the final beat |
| `vent_c.mp3` | sound from 0.32 s | |

The game copies are made by `tools/mocks/pressure_spike/songs.py` (the toots in each song's first 2 seconds) and `sfx.py` (the vent, four misses, the blowout).
