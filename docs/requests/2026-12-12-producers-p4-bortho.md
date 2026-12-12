# Work order: P4, Bortho, the Clockwork Gnome (v0.1)

**Status:** Draft (waiting on Nathan's approval)
**Written by:** Claudia, 2026-12-12, from Nathan's approvals of 2026-12-11 and 12 (DESIGNS.md, "The four 1.0 producers" and "Bortho: first of the four").  **Approved by:** (not yet)
**Model:** Opus 5.5

## Goal

The second of the 1.0 producers: Bortho, Nathan's clockwork gnome, in the shop and in slot 10 on the Shop Floor with his stepped loop, his clockwork sounds, a cabinet that answers a tap with "It's working ok!", and his four x2 upgrades.  Built like P2 (the Engineer).

## Nathan's words (2026-12-11 and 12)

"Bortho is a must, that's a request."  "I say full mechanical."  "We only need to have standing prop behind him.  When clicked, it'll lead to the train part."  "we can put a temp message that says "it's working ok!" so they know in the future, it won't be."  "When he moves.  he should jitter and jerk like a clockwork should."  "You could have his arm just do a 360."  "his cog numbers are approved."  Description: "Wind him up and he's Wackelwerk."  "no hats for Bortho".  "for his tick tick clunk you are free to use elevenlabs."  Every call is in DESIGNS.md.

## Read first

- `CLAUDE.md`; `docs/requests/2026-12-11-producers-p2-gnome-engineer.md` (P2's Result and Review: the loop part, `syncLoops`, Stats, plates, `engineerCheck`, the pacing table); DESIGNS.md, "The four 1.0 producers" (the price ladder) and "Bortho: first of the four" (every call); `js/config.js` (`producers`, `oneTime`, `floor.stations`, `floor.loop`); `js/ui.js` (station parts, `syncLoops`); `js/sfx.js` (`chatter`, the Engineer's hiss); `js/pressure.js` (the boiler tap area and its floating words, as models); `tools/pacing.js`.
- The baked files (do not re-bake; `tools/mocks/bortho_rig/` is cloud only): `assets/crew/bortho_loop.webp` (240 x 252, 35 frames at 10 fps, 3.5 s), `bortho_static.webp` (rest), `bortho_action.webp` (eye flash and puff), `assets/icons/icon_bortho.webp` (stand-in badge), `assets/sfx/bortho/key.mp3`, `clunk.mp3`.

## Do

1. `git pull` in `/srv/GW/Gnomeworks`.
2. **The producer:** `producers` gets `bortho` after the Engineer: name **Bortho**, desc **"Wind him up and he's Wackelwerk."**, icon `icon_bortho`, `baseCost` 51,000,000,000 (51B), `growth` 1.15, `rate` 1,700,000 clicks per second, `unlock: { cogsSeen: 32000000000 }` (32B).
3. **His x2 line** (`oneTime`, after the Engineer's, each `mult: { producer: 'bortho', x: 2 }`):
    - **Fresh Oil**, 640B, at 5 Borthos: "A drop on every gear.  He squeaks less.  Bortho x2."
    - **Tighter Spring**, 6.4T, at 15: "Wound one more click.  He insists it's fine.  Bortho x2."
    - **Spare Cogs**, 77T, at 30: "A pocket full, just in case.  Bortho x2."
    - **Perpetual Key**, 960T, at 50: "The key turns itself now.  Nobody asked how.  Bortho x2."
4. **His station:** `floor.stations.bortho`: label **Bortho**, slot **10**, one part `{ img: 'bortho_static', h: 25.55, anim: 'loop', loop: 'bortho_loop' }` (the box is taller than he is, for the cog's arc and the arm's spin, so 25.55 makes his body as tall as the Engineer's 17; the tall layout's usual 0.5 scale applies), no hat spot (Nathan: no hats for Bortho).  `floor.loop.bortho_loop: { ms: 3500 }`.  The loop part works as P2's: it shows on the Shop Floor while not paused and Calm is off, starts from its first frame each time it shows, never speeds up with his count; paused or another view, the rest still; Calm swaps `bortho_static` and `bortho_action` on the crew's Calm beat.  He rests with the Shipping view like everyone.
5. **His sounds:** `assets/sfx/bortho/key.mp3` at 300, 500, 700, and 900 ms into each pass of the loop, and `clunk.mp3` at 2300 ms (`floor.loop.bortho_loop.sounds`, a list of `{ at, file }`).  They play only while his loop is showing, through the chatter switch and the chatter budget like the Engineer's hiss, at a volume in `CONFIG` matched to the crew's chatter (report the level you picked).  Under Calm, the same times on the Calm beat's clock.  **Known:** the chatter budget drops most floor sounds on a full floor (P2's measurement, the sound band after 1.0), so his sounds will be heard now and then; that is expected.
6. **The cabinet tap:** an invisible tap area over the cabinet in his station, as shares of the station box in `CONFIG.floor.stations.bortho.cabinet`: `{ x: 0.64, y: 0.14, w: 0.36, h: 0.84 }` (measured from the bake: the cabinet runs from 0.524 across, but his body covers it to 0.63), grown toward 44 px on a touch screen like the boiler's (P3.2).  Real taps only, Shop Floor only; a tap never turns the gear (stopped like the boiler's).  A tap: the station rattles (a quick 0.3 s jiggle of a few px, on `transform`), a small puff (`assets/pressure/puff.webp`) rises from the funnel (shares `{ x: 0.768, y: 0.212 }`), and **"It's working ok!"** floats above the station in the Pressure words' style (outline and glow, no background, at least 44 px tall on a phone), for 1.5 s; a tap while it floats restarts it, never stacks.  Under Calm: the words only, no rattle or puff.  Words and timings in `CONFIG`.
7. **Stats:** a "Borthos" row after the Gnome Engineers; old saves get `producers.bortho` and `clicks.bortho` as 0 through `migrate`.
8. **Pacing:** `tools/pacing.js` compares without and with Bortho (as P2 did for the Engineer) and runs to Perpetual Key.  In the Result: the table, the time from the Engineer to Bortho's unlock and first buy (he arrives before the Bard and the Farmer, so there is a jump from 20M to 51B), his share of output at 10, 50, and the end, and the late-game speed check (`HANDOFF`, "Things that bit us").
9. **Smoke check `borthoCheck`** (like `engineerCheck`), at 1400 x 900 and 390 x 844 on touch: the shop shows him at 32B cogs seen and not before; slot 10 and his plate; the loop shows and starts over; paused and Calm show the stills; his x2 line unlocks at 5, 15, 30, 50 and gives x16; the Stats row; a save from before P4; the cabinet tap shows the words, rattles and puffs (Calm: the words only) and makes no gear tap; every plate's text inside its plate at counts 1 to 999K.  Add `bortho` to the names `ONLY=` takes.
10. `GW.VERSION` to the next draft number (`0.2.0-draft.132` after P3.8's 131), `node tools/stamp.js`, a `CHANGELOG.md` entry; DESIGNS (built), ASSETS (his files), HANDOFF, TASKS.
11. **The release note:** a real one: Bortho, the Clockwork Gnome, joins the Shop Floor (his price range in player words, his four upgrades, and that his cabinet answers a tap).  The cabinet's future (the cog match) stays unmentioned.  Check it against `docs/releases/README.md`.
12. Run the full smoke test, fill in the Result with the build time, screenshots of slot 10 on desktop and phone, and the pacing table, set Status to Done, commit, and push.

## Do not

- Re-bake or edit any of his art or sound files, or touch `tools/mocks/`.
- Give him a hat spot.
- Build the cog match or any breakdown (after 1.0).
- Install anything.

## Done when

- Bortho is in the shop at 51B (unlock at 32B seen) with his four upgrades, works in slot 10 with his loop, stills, sounds, and the cabinet tap, and shows in Stats.
- The Result has the pacing table and the gap from the Engineer to Bortho.

## Result (filled in by Claude Code)

## Review (Claudia)
