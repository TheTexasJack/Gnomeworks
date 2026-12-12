# Work order: P4, Bortho, the Clockwork Gnome (v0.1)

**Status:** Reviewed (built by Claude Code 2026-12-12, v0.2.0-draft.132; reviewed by Claudia 2026-12-12) (built by Claude Code 2026-12-12, v0.2.0-draft.132; Claudia's review is next)
**Written by:** Claudia, 2026-12-12, from Nathan's approvals of 2026-12-11 and 12 (DESIGNS.md, "The four 1.0 producers" and "Bortho: first of the four").  **Approved by:** Nathan, 2026-12-12 ("approved.").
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

**Built by Claude Code on Beast, 2026-12-12, v0.2.0-draft.132.**  Build time: about 22 minutes (00:43 to 01:05 CST), including one full smoke run (522 s) and several `ONLY=bortho` runs (about 60 s each).

### What was done

1. `git pull` (fast-forward to b02805a).
2. **The producer:** `producers` adds `bortho` after the Engineer, word for word from step 2.
3. **His x2 line:** four `oneTime` entries under `// Bortho line (P4).`, after the Engineer's: `bortho_oil`, `bortho_spring`, `bortho_cogs`, `bortho_key`, prices, counts, names, and lines as ordered, each `mult: { producer: 'bortho', x: 2 }`.  **No economy code changed:** `prodMult` and the Wizard's aura cover him, as they did the Engineer.
4. **His station:** `floor.stations.bortho`: label Bortho, slot 10, one part `{ img: 'bortho_static', h: 25.55, anim: 'loop', loop: 'bortho_loop' }`, no hat spot (the smoke check confirms no hat on him).  `floor.loop.bortho_loop: { ms: 3500, ... }`.  The loop part is P2's, unchanged: loop on the Shop Floor while not paused and Calm off, a fresh blob each showing so it starts from frame 1, the rest still paused or on another view, the two stills on the Calm beat.  Nothing reads his count, so it never speeds up.
5. **His sounds:** `floor.loop.bortho_loop.sounds` lists `key.mp3` at 300, 500, 700, 900 ms and `clunk.mp3` at 2300 ms.  **Volume picked: `soundVolume: 0.12`.**  Both files peak near -6 dB, so 0.12 puts them near -24 dB at their peaks, between the Engineer's hiss (about -30 dB) and the Warrior's thud (about -19 dB), the middle of the crew's chatter.
    - `ui.js` now builds one cue list per loop (`loopCues`): the Engineer's hiss is a cue (`hissAt`, unchanged at 3450 ms), Bortho's files are cues.  `syncLoops` plays each as its moment passes, on the loop's clock from when the picture shows, and under Calm on a clock started when Calm shows him (the same moments, every 3.5 s).  A cue more than one pass late (a hidden tab) is skipped, so nothing bursts on return.
    - `sfx.chatter(pid, { file, vol })` plays a file's decoded buffer through the same chatter switch and budget as the crew.  The file is fetched and decoded on first ask; until then, or opened from disk, nothing plays and no budget is spent.
    - **Heads up on the budget:** each key click spends one token of the budget (2 tokens, refilling 2 a second).  Even alone on the floor about 3 of the 4 clicks get through; on a full floor the smoke run heard 5 of 8 key clicks and 1 of 2 clunks in two passes.  That matches the order's "Known" note.  The sound band after 1.0 is the fix.
6. **The cabinet tap** (new `js/bortho.js`, loaded after `pressure.js`): `ui.js` puts an invisible `.cabinet-tap` in any station with a `cabinet`, placed from `CONFIG.floor.stations.bortho.cabinet` `{ x: 0.64, y: 0.14, w: 0.36, h: 0.84 }` through `--cab-*`, grown toward `minPx` 44 on touch screens and kept inside the station (it sits on the station's right edge, so a grown area moves left, never out).  **Sizes:** 33 x 82 px at 1400 x 900 (station 93 x 97); 44 x 71 px at 390 x 844 (from 29 x 71), touching no other station or plate.
    - The listener on `#floor` stops the tap there, so it never turns the gear (gear tap count unchanged in the check).  Real taps only, Shop Floor only, not paused.
    - A tap: the station rattles (0.3 s, 3 px each way and settling, Web Animations on `transform` with its `translateX(-50%)` kept), `puff.webp` rises from the funnel at `{ x: 0.768, y: 0.212 }` (size 0.3 of the station's width, 0.6 s, my picks), and "It's working ok!" floats above the station for 1.5 s: bold, yellow (`#ffd23f`, the Vent It! color), the Pressure words' dark outline and glow, no background, 44 px tall, with a small rise and fade.  A tap while it floats restarts it (one element, never stacked).  The words go early if the player leaves the Shop Floor or pauses.
    - **One call of mine to check:** his slot is on the top row, so on desktop the words would sit on the view buttons above the Shop Floor.  I keep them just inside the Shop Floor's top edge, so on desktop they overlap the empty headroom above him a little.  On the phone there is room and they sit right above the station.
    - Under Calm: the words only (fade, no rise), no rattle or puff.
    - All numbers and the words are in `CONFIG.floor.stations.bortho.cabinet`.
7. **Stats:** a "Borthos" row after "Gnome Engineers".  `SOURCES` adds `bortho`, so `migrate` gives an old save `producers.bortho` and `clicks.bortho` as 0 (checked on both layouts, no errors).
8. **Pacing:** `tools/pacing.js` now compares without and with Bortho and runs to Perpetual Key (`NEW = 'bortho'`, `PREV = 'engineer'`).  Its "before" matches the P2 tool's "after" exactly (checked by running the old tool from git).  Greedy buyer, 3 taps a second, gnome and tap cogs only:

| Time to | Before (no Bortho) | After |
|---|---|---|
| First Wizard | 20 m | 20 m |
| First Engineer | 30 m | 30 m |
| Lucky Rag (30 Engineers) | 1 h 38 m | 1 h 38 m |
| Perpetual Pirouette | 1 h 55 m | 2 h 46 m |
| Steam Whistle (50 Engineers) | 3 h 33 m | 5 h 30 m |
| Bortho unlocks (32B seen) | - | 1 h 20 m |
| First Bortho | - | 1 h 55 m |
| Fresh Oil (5) | - | 3 h 14 m |
| Tighter Spring (15) | - | 4 h 51 m |
| Spare Cogs (30) | - | 8 h 47 m |
| Perpetual Key (50) | - | 22 h 12 m |
| The end | 3 h 33 m (Steam Whistle) | 22 h 12 m (Perpetual Key) |

   **The gap from the Engineer:** first Engineer to Bortho's unlock 50 m; to the first Bortho 1 h 25 m, with 36 Engineers owned.  So the 20M to 51B jump takes under an hour and a half in the simulation, and he arrives before Steam Whistle.

| Share of gnome output | 10 Borthos | 50 Borthos | The end |
|---|---|---|---|
| Matryoshka | 0.6% | 0.1% | 0.0% |
| Wizard | 2.0% | 0.2% | 0.1% |
| Engineer | 6.4% | 1.3% | 0.6% |
| Bortho | 90.8% | 98.5% | 99.3% |

   (Tiny, Necromancer, Warrior, Cloner under 0.1% at each.)  Owned at the end: Tiny 104, Necromancer 99, Warrior 79, Cloner 88, Matryoshka 83, Wizard 75, Engineer 72, Bortho 50.

   **Honest read:** Bortho takes over harder than the Engineer did (91% at 10 against the Engineer's 47%, 98.5% at 50 against 72%).  He is priced for the ladder's slot 10 with the Bard and the Farmer below him; without them each Bortho is 227 times an Engineer's clicks for 2,550 times his price, and the rest of the crew cannot keep up.  The end moves from 3 h 33 m to 22 h 12 m, almost all of it the climb from Spare Cogs to Perpetual Key (960T at 50 Borthos, each Bortho near 48T by then).  Steam Whistle and Perpetual Pirouette come later because the buyer spends on Borthos.  His numbers are Nathan's approved ones, so I changed nothing; when the Bard and Farmer land the middle of this table changes.  A call for Claudia and Nathan.
   **Speed check** (HANDOFF, "Things that bit us"): every gnome type at 100 and the Megagnome, Shop Floor at 390 x 844 on touch over http, 10 s of `requestAnimationFrame` after 2.5 s to settle, two runs each.  Before (HEAD, 7 types): 601 frames, 16.65 ms average, 16.8 ms worst, 0 over 20 ms, also at 4x CPU slowdown.  After (8 types): 601 to 602 frames, 16.64 to 16.66 ms, 16.8 ms worst, 0 over 20 ms, also at 4x.  No cost a frame timer can see on Beast; a real phone is the test left.
9. **`borthoCheck`** (`ONLY=bortho`, its own pass, 1400 x 900 and 390 x 844 on touch, over http): every point in step 9 passes, plus the sounds asked for at their moments (8 key clicks and 2 clunks in two passes, the same under Calm), none paused or on The Machine.  The start-over check compares only his side of the box (left of the cabinet), since the still cabinet would water the difference down: at the start 1.2 to 1.3, later up to 6.3 to 6.6.  His plate at counts 1 to 999K: 7.2 px on desktop throughout, 6.4 to 7.0 px on the phone ("Bortho ×1.00K" the smallest); no plate on the floor clips.  `bortho` is in the `ONLY=` list.
10. **Docs:** `GW.VERSION` 0.2.0-draft.132, `node tools/stamp.js` (24 links, `js/bortho.js` added), `CHANGELOG.md`; DESIGNS (built), ASSETS (his three crew files, the badge, `assets/sfx/bortho/`), ARCHITECTURE (loop cues, `js/bortho.js`, "Bortho's cabinet"), RECIPES (sound lists, the pacing tool's `PREV`), HANDOFF, TASKS, releases README (draft.131 was missing from its list, added too).
11. **The release note:** `docs/releases/v0.2.0-draft.132.md`, 935 characters, below.  Checked against the README: under 2000, no em dashes, minor note so no Known issues or How to update, the cog match unmentioned.
12. **Full smoke test:** all clear, 522 s on Beast.

### Screenshots (Beast, `tools/out/`, not in git)

- `bortho-floor-desktop.png`, `bortho-floor-phone.png`: slot 10 with every gnome type and the Megagnome.
- `bortho-cabinet-desktop.png`, `bortho-cabinet-phone.png`: the words up after a tap, the tap areas outlined (cyan the cabinet, pink the boiler; test only).
- `bortho-shop-desktop.png`: his shop row and his four upgrades.

Looked at all five: he stands in slot 10 (top row, third from the left) with his cabinet, his plate reads, the words sit above him in the Pressure style, the badge shows.

### Things worth knowing

- **The budget eats key clicks** (step 5).  If Nathan wants all four clicks heard alone on the floor, the four could share one budget token per pass; that is a change to what the order says, so I left it.
- **Words placement on desktop** (step 6) is my call.
- **Puff size and rise** (0.3 of the station width, 0.3 station heights) are my picks; all in `CONFIG`.
- **Scope kept:** no art or sound files touched, `tools/mocks/` untouched, no hat spot, no cog match or breakdown, nothing installed.  One shell command was blocked by the machine's rules (an `rm -rf` of my own scratch copy); I redid it without deleting anything.

### Release note

```
**Gnomeworks v0.2.0-draft.132** (2026-12-12)
A new gnome joins the crew: Bortho, the Clockwork Gnome.

**New**
- Bortho shows up in the shop once you have earned 32B cogs in all.  He costs 51B and makes 1.7M clicks a second.  Wind him up and he's Wackelwerk.
- He works on the top row of the Shop Floor, in front of his clockwork cabinet: his wind-up key clicks around, he tosses a cog into the funnel, and his arm does something no gnome arm should.  Listen for the tick tick clunk.
- His cabinet answers a tap.  Give it a poke and see what it tells you.
- His upgrades: Fresh Oil, Tighter Spring, Spare Cogs, and Perpetual Key.  They show up when you own 5, 15, 30, and 50 Borthos, and each one doubles every Bortho's clicks.
- Stats now counts Bortho's clicks.
- With Calm motion on, he switches gently between two poses like the rest of the crew, and his cabinet answers with no shaking.  He holds still while the game is paused.
```

## Review (Claudia)

**Passes.**  Read the diff, the Result, and its notes; no run of my own (Claude Code's full run was clean; the floor layout is the one Nathan approved in floor test v0.2).  The shop entry, the x2 line, the station, the loop sounds, the cabinet tap (`js/bortho.js`), and the Stats row match the order word for word.

**Claude Code's calls, ruled by Claudia:** the words stay inside the Shop Floor's top edge on desktop (kept: they would cover the view buttons); the puff's size and rise (kept, in `CONFIG`); volume 0.12 for his sounds, between the hiss and the Warrior's thud (kept; Nathan's listen decides).

**For Nathan (balance):** with no Bard or Farmer yet, Bortho makes 91% of gnome output at 10 and 98.5% at 50, and the pacing run's end moves from 3 h 33 m to 22 h 12 m (the climb to Perpetual Key at 960T).  The first Bortho comes 1 h 25 m after the first Engineer.  Claudia's read: the share falls once the Bard (slot 8) and the Farmer (slot 9) fill the ladder below him, and a top producer leading late is normal for the genre; the longer end is new content.  Nathan's call whether to leave it or build the Bard and the Farmer next.

**Release note:** fine as written (935 characters).

