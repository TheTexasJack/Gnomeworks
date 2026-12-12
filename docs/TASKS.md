# Tasks and status

Last updated 2026-12-11, at v0.2.0-draft.131 (P3.8, the stop-and-go belt and the full item mix; before it draft.130, P3.7, the White Pages tab in the computer; before it draft.129, P3.6, calmer drawing: the factory line and text only when it changes; before it draft.128, the shipping label cleanup, and draft.127, P3.5, a smoother Shop Floor; before it draft.126, P3.4, the perf recorder, debug only, and draft.125, P3.3, the boiler taps under Calm motion, and draft.124, the hat lip fix).  Next: the four producers' beat sheets (HANDOFF, "Tomorrow").  The Packing Line, with Gnomerica, Gnohio, and Gnafrica, is live for every player; `?ship=1` is retired.  The 1.0 producers have started: the Gnome Engineer is in the game.  HANDOFF's "Start here, new thread" has the next steps.

## The 1.0 line (Nathan, 2026-12-07)

- [ ] The shipping lane done, all ten regions (Nathan, 2026-12-07).  See HANDOFF, "The 1.0 line."
    - [x] Gnomerica (layer 1, 1a to 1r, draft.70 to draft.101).
    - [x] Gnohio (2a to 2e, draft.102 to draft.106, 2026-12-07 and 08).
    - [x] 2f (draft.107): warning stamps (SHARP, ELECTRONICS) replace the counted safety stickers (Nathan, 2026-12-09).  Reviewed by Claudia 2026-12-09.
    - [x] 2g (draft.108): phone polish (the sideways sign, the map viewer on a page zoomed before it opens, the Gnohio picture).  The tutorial page and the unlock card got the same zoom fix.  Reviewed by Claudia 2026-12-09.
    - [x] 2h (draft.109): sideways How to Ship pages and the unlock card scroll to their button (the 2g trap), and the smoke test runs its passes at the same time.  Reviewed by Claudia 2026-12-09.
    - [x] 2i (draft.110): the supplies menu gets tabs (Rules, Packing, Stickers, Stamps); all ten stamps on a phone with no scrolling.  Narrow menus (1280 x 800 desktop, sideways) get fewer stamp columns and scroll (Nathan, 2026-12-09).  Reviewed by Claudia 2026-12-09.
    - [ ] After 1.0: a real landscape layout for phones (Nathan, 2026-12-09: "It can be after 1 since it's just layout cleanup").  The 2g sign promises it.  Found in 2g: sideways (915 x 412, no zoom), the tutorial page and the unlock card are taller than the screen; since 2h (draft.109) they scroll to their button, and the real layout still waits.
    - [x] The Gnafrica design talk: the calls are approved (Nathan, 2026-12-09: "all look good.").  DESIGNS.md, "Gnafrica."
    - [x] 3a (draft.111): multi-item orders and the box contents screen, from 3 regions (debug only).  Built by Claude Code 2026-12-09; reviewed by Claudia.
    - [x] 3a.1 (draft.112): contents screen and slip polish from the review (the ✕ on a tap, a whole 3-item box on the phone, whole slip lines, the "and 2 more" gap).  Built by Claude Code 2026-12-09; reviewed by Claudia.
    - [x] 3b (draft.113): Gnafrica's truck, driver, fake truck, and elf, placed on desktop and phone (like 2b); with 3 regions each trip's truck comes from any of the three.  Built by Claude Code 2026-12-09; reviewed by Claudia; the driver's 1.12 height approved by Nathan 2026-12-10.
    - [x] 3c (draft.114): the cooler, the box row in the Packing tab, and "Wrong box," from 3 regions (debug only).  Built by Claude Code 2026-12-09; reviewed by Claudia.
    - [x] 3d (draft.115): Gnafrica's rule page and road lines (the words and road lines approved 2026-12-09), plus the menus' scroll cue.  Built by Claude Code 2026-12-09; reviewed by Claudia.
    - [x] Nathan's phone test of Gnafrica through the debug bar (2026-12-09).  He left the tutorial picture as it is.  The driver's 1.12 height was approved 2026-12-10.
    - [x] 3d.1 (draft.116): players get their own box (Nathan, 2026-12-09: "It would be better if they have to get their own box instead of having the wrong one given to them").  Claudia's six drafts approved ("these are approved."); work order approved 2026-12-09 ("approved.").  Built by Claude Code 2026-12-10; reviewed by Claudia.
    - [x] 3e (draft.117): Gnafrica's real unlock.  5 good shifts with Gnohio open bring Gnafrica in; the count (`goodSinceUnlock`) restarts at each unlock; the card's "3 of 5 for Gnafrica" and Gnafrica's map tag; "Reset regions" is a full region reset (Nathan, 2026-12-10).  Built by Claude Code 2026-12-10; reviewed by Claudia.  Gnafrica is live for testers.
    - [x] Gnafrica (3a to 3e, draft.111 to draft.117, 2026-12-09 and 10).
    - [x] The Gnafrica driver's 1.12 height (Nathan, 2026-12-10: "driver heights are not a concern for me, so your draft is fine.").
    - [x] 3f (draft.118): housekeeping (Nathan, 2026-12-10: "ok.  hit me with it").  "ELECTRONICS stamp" fits its tile at 412, 390, and 360; the map tag is 13 px on a phone and 16 px or more from the edges at 390; every Info tab setting on its own line; a full smoke test on Beast 1319 s down to 463 s.  Built by Claude Code 2026-12-10; reviewed by Claudia (a full run is 463 to 547 s).
    - [ ] Smaller stamp names for 360 and 375 px phones, only if testers mind the half-row scroll (left off 3f on purpose).
    - [ ] Slanic (the water-resistant box, and the packing order rule switches on), Gno Dao Cradle, Gni, Slaanilok, Shen Shin, Gnufoundland, Gnonmoon (Gnonmoon needs a gazetteer pass for destinations first, a wider Rules line, and its own plain-box log line).
- Art for anything new comes from Mara until Gnomeworks is finished (Nathan, 2026-12-07).
- [ ] The additional producers set up in the five empty stations (slots 7 to 11; the Megagnome took slot 6).
    - [x] Producers unlock and sell on a cog cost like the first six; the region tie is lore only (Nathan, 2026-12-10).
    - [x] The pilot, the Gnome Engineer: his station's key poses and 5 second loop accepted as a cut-out puppet preview (Nathan, 2026-12-10: "This one is good." and "that looks acceptable.").  DESIGNS.md, "The Engineer on the Shop Floor"; `tools/mocks/engineer_rig/`.  Nothing is in the game yet.
    - [x] The Engineer at game size on the real Shop Floor, beside the first seven: slot 7, height 17 (Nathan, 2026-12-11: "yes, it looks right." and "the placement is good.").  Floor test v0.1 in `docs/art-style/references/`.
    - [x] Work order P1 (draft.119): x2 upgrade lines for the Necromancer, Cloner, and Matryoshka, so the Wizard stops overwhelming them (approved by Nathan, 2026-12-10, names and all).  Built by Claude Code 2026-12-10, with `tools/pacing.js` and the pacing table in its Result; reviewed by Claudia 2026-12-10.  `docs/requests/2026-12-10-producers-p1-upgrade-lines.md`.
    - [x] The Engineer's name and numbers (Nathan, 2026-12-10): Gnome Engineer, 20M, 7,500 clicks per second, unlock at 12.5M cogs seen, x2 line at 250M, 2.5B, 30B, 375B.
    - [x] The Engineer's description line and his four upgrade names and lines (Nathan, 2026-12-11: "approved.").  DESIGNS.md, "His words."  His slot is 7 (approved 2026-12-11).
    - [x] How the puppet plays in the game: one 10 fps animated WebP, no breath, about 270 KB; Calm swaps two stills; paused holds the rest still; rests with the Shipping view; fixed 5 second loop; a code-made hiss (Nathan, 2026-12-11: "approved.").  The four game files are baked and committed.
    - [x] Work order P2, the Gnome Engineer (draft.120, `docs/requests/2026-12-11-producers-p2-gnome-engineer.md`): approved by Nathan 2026-12-11 ("Your changes approved."); built by Claude Code 2026-12-11 (his shop entry and x2 line, slot 7 with the loop part, the hiss, Stats, plates that shrink to fit, `engineerCheck`, the pacing table and speed check in its Result).  Reviewed by Claudia 2026-12-11.  Waiting on Nathan: a listen to the hiss and a look on his phone.
    - [x] The eval of the Engineer pilot after P2 (Nathan, 2026-12-11: "we will do an eval after the push."): drafted, `docs/EVAL-ENGINEER-PILOT.md` v0.2 (2026-12-11); its "What changes" drafts wait on Nathan.
    - [x] Pressure Spike designed (Nathan, 2026-12-11): the Engineer's 16 second arrow lane mini-game, about every 10 to 12 minutes from 10 Engineers.  DESIGNS.md, "Pressure Spike."
    - [x] Pressure Spike's art and sound (2026-12-11): the stage and five troupes (Mara, through Nathan), five songs (ElevenLabs), the count-in toot and vent whistle (ElevenLabs sound effects), Nathan's pan crashes; the layout (mock v0.2), the preview's timing, and the sound picks approved; everything baked and committed.
    - [x] Work order P3 v0.2, Pressure Spike (`docs/requests/2026-12-11-pressure-spike-p3.md`): approved by Nathan 2026-12-11 ("Approved."), built by Claude Code (draft.121, 2026-12-11).
    - [x] Claudia's review of P3 (2026-12-11): passes.
    - [x] Work order P3.1 (`docs/requests/2026-12-11-p3-1-pressure-tweaks-and-shipping-live.md`): Pressure Spike every 5 to 7 minutes with no activity needed, the whistle when it shows, the words above the crew strip on The Machine (option B, Nathan 2026-12-11), a Music volume setting; and the Shipping view live for everyone with `?ship=1` retired.  Approved by Nathan 2026-12-11 ("approved."); built by Claude Code (draft.122, 2026-12-11) and reviewed by Claudia (passes).
    - [x] Work order P3.2 (`docs/requests/2026-12-11-p3-2-boiler-taps.md`): 20 taps in a row on the Engineer's boiler on the Shop Floor whistle and open Pressure Spike's stage, a secret with no cooldown.  Approved by Nathan 2026-12-11 ("Approved."); built by Claude Code (draft.123, 2026-12-11) and reviewed by Claudia (passes).  No public release note (Nathan: "nothing in release notes").
    - [ ] Claudia's review of P3.2.
    - [x] Work order P3.3 (`docs/requests/2026-12-11-p3-3-boiler-taps-under-calm.md`): under Calm only the boiler taps start the stage (Nathan, 2026-12-11: "I say under calm only the multiple hits sets it off."); no blowout shake under Calm.  Approved by Nathan 2026-12-11 ("That's fine. Approved").  Built by Claude Code (draft.125, 2026-12-11).
    - [x] Claudia's review of P3.3 (passes, 2026-12-11).  Nathan's Android test with reduced motion (2026-12-11): "it works great!"
    - [x] Work order P3.4 (`docs/requests/2026-12-11-p3-4-perf-recorder.md`): a debug-only perf recorder that downloads a JSON file, for the jerky clone drag and belt icons on desktop (Nathan, 2026-12-11).  Approved by Nathan 2026-12-11 ("approve").  Built by Claude Code (draft.126, 2026-12-11).
    - [x] Claudia's review of P3.4 (passes, 2026-12-11).  Next: Nathan records on his desktop, then P3.5, the fix.
    - [x] Small, debug only (Nathan, 2026-12-11): toasts and pop-ups sit behind the debug bar ("I'm not too worried about it now, bot something to note.").  Screenshot: `docs/art-style/references/bug-debug-bar-covers-toast-2026-12-11.png`.  Fixed in P3.5 (draft.127): with `?debug=1` the toast sits above the bar.
    - [ ] Watch: `boxes` failed in a parallel full run during P3.4 and again during P3.5 ("an old save's rows load with box types ["plain"]"), passing alone both times (a timing flake in the check that reloads a second page after 400 ms).  Worth a housekeeping fix.
    - [x] Nathan records on his desktop browser with `?debug=1` (the Shop Floor, a full crew, dragging a clone) and sends the file to Claudia.  Then P3.5, the fix, from his numbers.  Three recordings, 2026-12-11, in `docs/perf/`.
    - [x] Work order P3.5 (`docs/requests/2026-12-11-p3-5-smooth-floor.md`): the belt items, the belt texture, a dragged clone, and the clone glows move on transform and opacity; the toast above the debug bar.  Approved by Nathan 2026-12-11 ("approve").  Built by Claude Code (draft.127, 2026-12-11).
    - [x] Claudia's review of P3.5 (passes, 2026-12-11).
    - [ ] Nathan records again on his Firefox (`?debug=1`, the Shop Floor, a full crew, a clone dragged, and just watching) and sends the files, to compare with `docs/perf/2026-12-11-nathan-*.json`.
    - [x] Work order P3.6 (`docs/requests/2026-12-11-p3-6-calmer-drawing.md`): the belt and the hatch as a factory line (one item every 0.9 s, rares and new finds first), one shelf flash per row per 0.5 s, and text written only when it changes (hidden tabs and closed shelf groups wait until they show).  Approved by Nathan 2026-12-11 ("approved.").  Built by Claude Code (draft.129, 2026-12-11).
    - [x] Claudia's review of P3.6 (passes, 2026-12-11).
    - [x] Work order P3.7 (`docs/requests/2026-12-11-p3-7-white-pages.md`), from tester feedback about the map: the computer's White Pages tab, every place on the map with its region and a fixed, fiction-safe number (`tools/whitepages.js`), People "Coming soon."  Approved by Nathan 2026-12-11 ("approved.").  Built by Claude Code (draft.130, 2026-12-11).  Unnamed map places show as "Unnamed town (Region)" (Nathan's pick during the build).
    - [x] Claudia's review of P3.7 (passes, 2026-12-11).
    - [x] Work order P3.8 (`docs/requests/2026-12-11-p3-8-stop-and-go-belt.md`), from Nathan on draft.129 (only Tiny Monsters, a constant flow): the full item mix again, and a stop-and-go belt (appear, hold 1 s, slide one slot).  Approved by Nathan 2026-12-11 ("approved.").  Built by Claude Code (draft.131, 2026-12-11).
    - [ ] Claudia's review of P3.8.
    - [ ] Later White Pages content passes (Nathan, parked): People (named gnomes, monsters, creatures) and made-up businesses (hotels, restaurants, tour guides, lawn service).  DESIGNS.md, "White Pages."
    - [ ] Nathan records again on his Firefox after P3.6, with and without YouTube in another window.
    - [ ] Next suspects if hitches remain (Claude Code, P3.6 Result, not approved): the header's "Made" and cog counters still change, and so lay out the page, nearly every frame at high production (they show live numbers); showing them a few times a second would remove most of what is left.  Then the station pictures' act swaps (about 24 class changes a second with a full crew) and their drop-shadows (P3.5 step 7).
    - [x] Nathan's check of draft.131 (2026-12-11): "this is working.  Now, the jitter is not obvious.  The mouse movement still is a little rough when running youtube".  **Parked to the very end (Nathan):** "We'll leave this here and revisit at the very end of all future additions."  The header counter idea above waits for that pass.
    - [x] Work order P4, Bortho (`docs/requests/2026-12-12-producers-p4-bortho.md`): approved by Nathan 2026-12-12 ("approved.").  Built by Claude Code (draft.132, 2026-12-12): slot 10, his loop, key and clunk, the cabinet tap ("It's working ok!"), his x2 line, Stats.
    - [ ] Claudia's review of P4.  The Result's pacing flag for her and Nathan: with no Bard or Farmer yet, Bortho makes 91% of gnome output at 10 and 98.5% at 50, and the run to Perpetual Key is about 22 hours in the simulation (3.5 before).
    - [ ] Nathan: a listen to Bortho's key and clunk, and a look at him on his phone.
    - [ ] A tester run to tune `CONFIG.pressure` (the gauge numbers, the hit windows, the payouts).  Venting takes 14 of 30 Steamy! hits or 18 of 30 Hiss! hits; `goodDrop` is the number to move if it feels stingy.
    - [ ] Housekeeping, Claudia's draft (not approved): `js/motion.js` keeps the device's reduce-motion value from its change listener, so a change on the Shop Floor is noticed without a reload (found in P2's Result).
    - [ ] After 1.0: the sound band (Nathan, 2026-12-11: "slate a sound "band" fix for after 1").  Structured floor sounds in place of the random chatter budget; the Engineer's hiss is rarely heard until then (DESIGNS.md, "The sound band").
    - [ ] Optional, only if anyone minds: wider phone plates so long names like "Matryoshka ×55" keep full size (P2 review).
    - [ ] Nathan: a blank gear circle for every new producer's badge; then Claudia rebuilds the Engineer's and Bortho's badges on it.
    - [x] Mara's badge icon for him: not used (Nathan, 2026-12-11, "like a cursed gnomish DALI"); P2 ships Claudia's stand-in.  Her own fix of the animation, if it comes back, is still open.
    - [x] The other four producers (Nathan, 2026-12-11: "They are approved."): Bortho, the Gnome Bard, the Shroom Farmer, and the Moonsmith.  Beat sheets v0.1 in DESIGNS.md, "The four 1.0 producers."
    - [ ] Whether the first seven get fuller animation too (after 1.0).
    - [ ] The beat sheets (Nathan approves), then the four Mara requests, then the shop entries and `node tools/pacing.js`.
    - [ ] The eval's drafts (`docs/EVAL-ENGINEER-PILOT.md`, "What changes"), waiting on Nathan.
- [ ] Present it to Jarrett.

- [ ] **After release (Nathan, 2026-12-11): a better map.**  "Our current map is hard to read with some of the letters.  That'll come after release."  The map viewer's stylized Brasswood v18; the plain v0.29 stays the lore master.

Everything else moves to the future and waits on coordination with Jarrett.

## Where we are

| Layer | Version | Status |
| --- | --- | --- |
| Core game: gears, items, shop, saves | v0.1 | Done |
| Art and juice: Mara's art, Shop Floor, animation, sound, hats, collections, Night theme, first events | v0.2 | Mostly done (draft.62), polish items below |
| Accounts and leaderboard | v0.3 | Waiting on Jarrett's yes or no |
| Admin tools and stats | v0.4 | Planned |
| Security pass and Jarrett's guide | v0.5 | Planned |
| Live on the Wix site | v1.0 | Planned |

Game content right now: 8 gnome types (Tiny, Necromancer with skeleton crew, Warrior, Cloner, Matryoshka, Wizard, Engineer, Bortho), the Megagnome's station, 3 empty stations, 148 collectibles (96 junk items in 8 groups of 12, 44 Tiny Monsters, 4 Number Twos, 4 Legendary Treasures), 6 hats, 2 events (Wild Magic, Clone Attack) plus shinies, the Megagnome and the hunt that feeds him, Day and Night themes.  Details: [EVENTS.md](EVENTS.md).  Unbuilt designs: [DESIGNS.md](DESIGNS.md).

## Waiting on Jarrett

Nathan sent him the proposal ("Gnomeworks: Producers and Mini-Games Proposal v0.2") on 2026-11-02.

- [ ] Repo home: a branded GitHub Organization or account, and possibly a custom domain.  **Do this before launch**, since moving resets every save.
    - Nathan, 2026-12-11: the repo goes private when Gnomeworks is handed to Jarrett.  Claudia's flag: GitHub Pages from a private repo needs a paid plan (Pro, Team, or Enterprise), so the live site needs one of those, a public game repo, or another host.
- [ ] Background music: off, shuffle, by view, by season, or by event, and which Steammetal Studios tracks.
    - Nathan, 2026-12-11: "Jarrett hasn't committed yet and I don't think he will.  I think he expects me to just DO something.  and most people have it off."  The sound band is slated for after 1.0 (DESIGNS.md, "The sound band").
- [ ] Accounts and leaderboard: yes or no, and Discord or email sign-in.
- [ ] Which mini-games and new gnome types to build.
- [ ] Shop logo, after his rebrand.
- [ ] License: an explicit "all rights reserved" LICENSE file, and who owns the art.

## Nathan

- [ ] After 1d.1: review the item menu's new frame (05a) on the phone and check it for seams where the stretched sides meet the corners (Nathan, 2026-11-23).

- [x] Remove the inside-of-brim lip from the six hats in GIMP (keep the canvas size), then send them over.  Done 2026-12-11; shipped in draft.124.
- [ ] Optional: on the Android phone, Settings, Accessibility, "Remove animations" is likely on.  Turning it off brings back the full bounce.

## Claudia (ready to build when asked)

- [x] Drop in the fixed hats and re-check every hat spot (draft.124, 2026-12-11: old crop boxes kept, so no spot moved).
- [x] Gear-framed shop badge for the Gnome Wizard (draft.62).
- [ ] Packing Line: lore, layer 1 mechanics, and art are done (2026-11-22).  The build runs through work orders on Claude Code.  See "Packing Line next steps" below.
- [ ] Mid-to-late pacing pass.  Nathan's report (draft.68, 12.35 hours open): the Wizard makes 97% of production, items paid 28% of all cogs, shelf holds 7 to 12 billion of each junk item.
- [ ] **Future step, before launch:** clean old item IDs out of saves.  Nathan's save still holds `shirt`, `chips`, `tcg_card`, `tiny_monster`, and `poop` from early versions.  They don't show or count anywhere, so it's harmless until then.  Do it as a save-schema bump in `js/state.js` (drop any item ID not in `CONFIG.items` on load), and run it before or with the repo move, since that resets saves anyway.
- [ ] Themed buttons, when button art exists.
- [ ] Once Jarrett picks: repo move, music system, then the chosen proposal items.

## Packing Line next steps (updated 2026-11-22)

1. ~~**Lore pass**~~ done 2026-11-15 (company is GRIP, trade merged, stamps decided).
2. **Mechanics:**
    - [x] How much of a pile one package ships: the order's count only, set by the item's packing tag (Nathan, 2026-11-23; built in 1h, draft.88).  Replaced the whole pile (2026-11-22).
    - [x] What a failed shipment does: only the ticker lines move (Stonks is score only, 2026-11-15).
    - [x] What Stonks buy: nothing.  Stonks is the marker against TNP Corp, and stamps, boxes, and supplies are free (Nathan, 2026-11-15).
    - [x] Trade draft merged into gazetteer v0.25: every junk item has a buyer, and every trading place buys Bathroom items (2026-11-15).
    - [x] How a purchase order is read and filled: the order board, the randomizer, Gnomerica's 1-item orders, the correct supplies rule and item tags (approved 2026-11-22).  See DESIGNS.md.
    - [x] The "new thing to watch for" each region adds: the complications table in DESIGNS.md.
    - [x] Work orders and drivers: APPROVED or DENIED stamps on orders; the door chain sends any driver away (Nathan, 2026-11-22).
    - [x] Stamp scoring and what follows a sent-away driver: reopen the door for a random driver, no more than 2 TNP drivers in a row (Nathan, 2026-11-22).
    - [x] **Future upgrade (Nathan, 2026-11-22):** the shipping door opens and closes smoothly, rolling up like a garage door, in place of the instant swap built in 1a.  Built in 1k (draft.91).
    - [x] ~~Replace the leaning poses with new standing art.~~  Settled without new art (Nathan, 2026-11-22): drivers always arrive grumpy, so the grumpy pose (arms crossed, standing) is the waiting pose.  See DESIGNS.md, "The driver's moods."
    - [x] ~~Before the Shipping view goes live: the view buttons wrap on a 390px phone, and the chain needs Space and Enter (1a review).~~  Closed (Nathan, 2026-11-23): the two-line view buttons are accepted.  The chain alone with keys would not make the room keyboard-playable (packing needs a drag), so it becomes a later full keyboard pass.
    - [ ] Later: a full keyboard pass for the Shipping view (chain, slips, menu, packing, stamping).
    - [ ] Shipping log event logic, and throw-ins.
    - [ ] Region to producer pairings (only Moonsmith from Gnonmoon is set).
    - [ ] Rune tracing that works with a finger on phones.
3. ~~**Assets**~~ done 2026-11-22: all 45 packages closed in [art-style/PACKING-LINE-PRODUCTION-CHECKLIST.md](art-style/PACKING-LINE-PRODUCTION-CHECKLIST.md), cleared for integration.
4. **Build:** layer 1 core, one work order per step (1a to 1g).
    - [x] 1a: the Shipping view, the room art, and the door chain (draft.70, hidden behind `?ship=1` until draft.122).
    - [x] 1b: Gnomerica's truck backs into the doorway, the driver walks in and waits; closing sends them away (draft.71, hidden).
    - [x] 1b.1: truck rests on the doorway floor line, both twice as big on phones, the driver leans on the truck or the bench (`shipping.driverSpot`, Nathan to pick) (draft.72).
    - [x] 1b.2: the driver waits beside the bench with his elbow on it (Nathan's pick), and phone sizes match the wide room's proportions (draft.73).
    - [x] 1b.3 stopped at placement (no room at full size); 1b.4: the driver waits grumpy at full size, in the doorway in front of his truck on desktop and in front of the bench's right end on phones, by the depth rule (draft.74).
    - [ ] Later option (Nathan, 2026-11-22): replace the leaning poses with standing poses, which ends the leaning problem.
    - [x] 1b.5: no gap beside the truck: the doorway outline's left edge sits on the frame's inner edge, and the truck's rear left corner tucks just behind it (draft.76).
    - [x] 1b.6: on desktop the truck backs into the room (Nathan's mock 1), with only the header and right jamb in front; the chain hangs right of the door from behind the roller's gear cap.  Phone back to draft.75 (draft.77).
    - [x] 1b.7: the phone matches Nathan's phone mock: the truck backs into the room, the chain hangs right of the door from behind the roller's gear cap, and the driver stands in front of the bench's right end (draft.78).
    - [x] 1c-1: the destinations data, `js/destinations.js` generated from the map's locations file by `tools/destinations.js` (draft.75, nothing on screen).
    - [ ] Lore gap: no Gnonmoon place has Factory Imports, so Gnonmoon has no destinations yet (found by 1c-1).
    - [x] 1c-2: three Gnomerica work orders on the order board, tap to read full size; on phones the board ends left of the parked truck (draft.79).
    - [x] 1d.1 (draft.82): the box label shows only the item's picture, a closed box shows none, the stamp lands bold and on top, and the item menu sits on the supply drawer frame (05a) (Nathan's test of draft.81).
    - [x] 1d.2 (draft.83): the region stamp sits small and straight in the box's upper right corner, the same gap from the top and the right (box face v0.3).
    - [x] **Built in 1g (draft.87) (Nathan, 2026-11-23):** replace the stamp tray with one supplies menu (stamps, idols, sprays, stickers, and the rest) on the supply drawer frame (05a), which the item menu has used since 1d.1.  See DESIGNS.md, "One supplies menu for every tool."
    - [ ] Later layer: the shipping label on every box, in the middle (Nathan, 2026-11-23; DESIGNS.md, "The box face").
    - [x] 1e.1 (draft.85): the report card fits the longest names (Nathan's phone test of draft.84): one line each, shrinking to fit.  The shipping label on boxes will need the same longest-name check when it is built.
    - [x] 1f (draft.86): the leave warning, and the GRIP line uses the whole screen.
    - [x] 1g (draft.87): the computer opens the supplies menu (stamps for now), the stamp tray is gone, and the belt and every tip follow the instructions setting.
    - [x] 1h (draft.88): orders ask for a count set by the item's tag (Heavy 1 or 2, Soft up to 500), one drag packs that count, and shipping deducts only that count (Nathan, 2026-11-23).  Replaces whole-pile shipping, which emptied the shelf in one shift.
    - [x] 1i (draft.89): tags shown (junk tiles, the "Packing rules" chart, the open box; never the slip), peanuts and bubble wrap, their scoring, and "main reason +N" on the report card.
    - [x] 1j (reviewed, draft.90): FRAGILE and HEAVY stickers on the closed box (box face v0.3, upper left), and their scoring.
    - [x] 1k (draft.91): polish: the Packing rules chart minimizes with a code-drawn chevron, the rolling door, the view button answers after the chain, transparent pictures on the open box.
    - [x] **Supplies menu layout pass, done in 2i (draft.110) as tabs:** 2f removed the safety sticker tile and its minus row, and Stickers now holds four tiles (FRAGILE, HEAVY, SHARP stamp, ELECTRONICS stamp; two rows on a phone); Stamps already needs a scroll.  First noted when sprays and gifts were expected: the tiles already need a short scroll on a phone (1k Result: 341 px of tiles in a 208 px menu).  Options from Claude Code: put sections side by side, shorter supply tiles, or a taller supplies frame.
        - Note for that pass (Nathan, 2026-11-23): the PACKING section heading stays pinned at the top while the menu scrolls, likely the item menu's sticky group headings carried over.  No action until the list grows and it can be tested fully.
    - [ ] **Future enhancement (Nathan, 2026-11-23):** a real moving roll for the door.  The 1k wipe is fine for now, but the striped safety bar on the door's bottom edge stays put while the door is wiped away, which gives the trick away.  The bar (and ideally the slats) should travel up into the roller; likely needs the door as its own art layer.
    - [x] 1l (draft.92): APPROVED or DENIED on every slip (stamp it, then pack it), glitter fakes on GRIP trucks from shift 4, TNP's line on the STONKS screen, and the Packing Rules bar always showing.
    - [x] 1m (draft.93): elf imposters in their fake trucks from shift 4 (25%, never more than 2 in a row), sending them away (TNP −5, "TNP driver sent packing!"), filling their orders (ours −3 and TNP +10 per box, "Shipped to TNP"), their placement pass, and "Not approved" (−1) for an unstamped real order.
    - [x] 1n (draft.94): the stamp stops sending the box, so marks go on in any order; the player drags the closed box to the driver, who sets it on the stack, and anything else springs back; a "Hand it to the driver!" tag and a glow on the driver; the sent-packing card line wraps (Nathan, 2026-11-23).
    - [x] 1o (draft.95): the shipping label on every closed box, a smooth drop at the driver, the Report Card and Log clipboards, and the shipping log (lines in docs/lore/shipping-log-v0.1.md, approved).
    - [x] 2a (draft.102): the first Gnohio order.  Orders come from every unlocked region (evenly by region), the supplies menu holds every unlocked region's stamp, slips show the town only from 2 regions, the label's region line follows the stamp, and Gnohio scores its own 12 and 3.  Drivers and the real unlock wait for 2b and 2e.
    - [x] 2b (draft.103): Gnohio's truck, driver, fake truck, and elf, placed on desktop and phone; each trip's truck and driver come from one unlocked region with a fleet entry, at random; debug buttons "Next truck" and "Next: elf".  Tested by Nathan 2026-12-08 (the driver went to 1.08 in 2c).
    - [x] 2c (draft.104, replaced by 2f in draft.107): safety stickers.  From 2 regions every slip asks for 5 to 10, the Stickers section's Safety stickers tile puts the first on by a drag and adds one per tap (badge and minus), the box face's lower right shows them in rows of 5, and only the exact count scores right.  The phone's small slip SHIP TO and the label's town line fixed; Gnohio's driver at 1.08.  Tested by Nathan 2026-12-08.
    - [x] 2d (draft.105): Gnohio's rule page on its unlock card (inline on desktop, "Next ›" on a phone), in the How to Ship book after the fakes page, and once for a save already at 2 regions; Gnohio's 16 road lines; a 2 px margin for the phone's small slip and label, checked by the smoke test; the debug bar wraps on a phone.  Waiting on Nathan's test and his four calls (in the 2d Result).
    - [x] **Smoke test speed-up (done in 2h, draft.109: 20 min down to 11 on Beast):** run the desktop and phone layouts at once.  A full run takes 14 to 17 minutes on Beast, most of every build (2c: 60 of 90 minutes; 2e: 25 of 35).
    - [x] 2e (draft.106): the real unlock.  5 good shifts open Gnohio, its card and rule page after the report card; old saves open on their next good shift; "Good shift! ⭐ N of 5 for Gnohio" on the card and "Gnohio: N of 5 good shifts" on the map viewer while Gnohio is locked; the smoke test's slip margin is 1 px.
    - [x] 2f (draft.107): warning stamps.  From 2 regions the Stickers section adds SHARP and ELECTRONICS stamps (free, once each, onto a closed box), drawn in the box face's lower right; a sharp item needs SHARP and an electronic one ELECTRONICS, following the item's `marks`.  The counted safety stickers, their tile, slip count, scoring, rule line, log lines, and art are gone; Gnohio's page is new (`gnohio-warn`).
    - [x] 1p (draft.96): faces for the two clipboards (a tiny report card with the last shift's marks; SHIPPING LOG with a truck), a glow after each shift, and an approved fake's log lines (lore v0.2, approved).
    - [x] **The Packing Line tutorial, pages 1 to 5 (1q, draft.97),** with the How to Ship book (two spots built; Nathan picks), the good shift line and count, and the 1p glow fix.  **1q.1 (draft.98):** the bookshelf replaces the button, glowing until first opened; a good shift needs every row ✔.  **1q.2 (draft.99):** Nathan's painted night shelf at Night, no code dim.  Region pages come with the unlock card.  **1r (draft.101):** the wall map in the upper frame, the map viewer (pinch, wheel, drag, only unlocked regions in color), and the unlock card with its close-up and postcard stack, behind the debug bar's test button; `regions.liveUnlock` stays false until the Gnohio build.  (Moved up by Nathan, 2026-11-23, evening; DESIGNS.md, "The tutorial, moved up.")  The older note follows.
    - [ ] ~~**Future enhancement (Nathan, 2026-11-23): a Packing Line tutorial.**~~  Short, with small shots of what to do and how to spot fakes (glitter slips, elves in fake trucks), since a first glance at glitter may not read as "fake."  Seen once: after the player taps through it, it doesn't come back, but it can be found later in the lore tab with the Gnomopedia.  Separate from the planned opening comic.  **Timing (Nathan, 2026-11-23):** players learn when they first open the finished game.  With logins, scoring, and leaderboards comes the opening flow: an intro screen, then the comic, then the game.  Not addressed until then; the rest of the game comes first.
    - [x] **Future enhancement (Nathan, 2026-11-23):** the item and supply pictures on the open box should sit on a transparent background, or at least not white.  Built in 1k (draft.91).
    - [x] Small polish, in 1i (1g review, draft.89): junk dropped on a closed box shakes too, as supplies and stamps do.
    - [x] 1j (draft.90): FRAGILE and HEAVY stickers on the box face's upper left, "No FRAGILE" and "No HEAVY", and the chart hidden with instructions off.
    - [x] Small polish (1f review): after the chain is pulled, a tapped view button gives no sign it was heard until the report card shows.  Built in 1k (draft.91).
    - [ ] **Production post-mortem when Beta 1 is done (Nathan, 2026-11-23):** every statistic we can get (work orders, reviews, commits, coding and build times, drafts, delays between steps).  See HANDOFF.
    - [ ] **Future enhancement (Nathan, 2026-11-23):** a box contents screen (tap a box to see everything in it), for when later regions ask for 2 or 3 items per order.  Layer 1 boxes hold one item.  With it, boxes take whatever the player adds: extras still complete the order with a small deduction, and a missing ordered item is still wrong (Nathan, 2026-11-23; DESIGNS.md, "What goes in a box").
    - [x] **Built in 1f (draft.86).**  Leaving the Shipping view mid-trip (tapping "The Machine" or "Shop Floor") shows a warning first: leaving ends the day and sends off the current truck as is.  Confirming counts as a hand-off, so 1e's scoring applies (unfinished orders score "Not packed") (agreed, Nathan, 2026-11-23).
    - [ ] **Future enhancement (Nathan, 2026-11-23):** hold the trip's state (the truck, driver, orders, and packed boxes) until the player ends the day, for experience and consistency.  **Order (Nathan, 2026-11-23):** the warning comes first and states what leaving does today; holding the state is the later change, and the warning retires with it.
    - [ ] **Future enhancement (Nathan, 2026-11-23):** on the phone, fill the empty right end of the order board (right of the three slips, from about 62%) with a small filler pinned to the board, made knowing the parked truck covers part of it.  The slips stay their current size.
    - [ ] **Open (Claudia's 1c-2 review, 2026-11-23):** about 77% of the items Gnomerica places can ask for are Bathroom items, since every place buys all 12 of them on top of its few Factory Imports, and the randomizer picks evenly from the combined list.  So most orders ask for Bathroom junk.  Decided (Nathan, 2026-11-23): fine as is.  Future enhancement: a trade economy of what ships where, with supply and demand and a buying system (DESIGNS.md, "Trade economy").
    - [x] 1c-3 (draft.80; approved v0.2, option A): the factory rests while the player is in the Shipping view, credited on leaving through the existing catch-up.  Future producers stay out of the room too (Nathan, 2026-11-23).
    - [x] Phone screen lock in the Shipping view: no scroll, bounce, zoom, or view swipe (Nathan, 2026-11-23).  Built in 1d (draft.81), step 5a.
    - [x] 1d (draft.81; approved v0.3): pack and stamp.
    - [x] 1e (draft.84; approved v0.2): hand-off, report card, GRIP line, and the chain's "Pull to ship!" cue.  The last piece of the Wednesday demo cut (HANDOFF.md).  Draft calls for Nathan and Claudia to check are in the work order's Result (score amounts, the unstamped-box rule, the tag's spot over the driver).
    - [ ] Each new region's truck and driver gets its own placement pass on desktop and phone (Nathan, 2026-11-23).
    - [ ] Next: the other boxes (Gnomerica's supplies layer is complete with 1j).

## Done draft.20 to draft.51

Interface: oak-and-brass buttons, pause and sound moved beside the tabs, plank then clipboard panels (shop and, on desktop, the shelf), Mara's and Nathan's banners (desktop and phone), wider desktop layout with side rails for the next-item gauge and crew, seamless page boards, TAP label fades after a minute, brighter shelf labels, monster names shrink to fit.  Content: Gnome Wizard and five Wizard upgrades, 16 more junk items (12 per group), Control Knobs, basic slime (Jellybub), pixel Lucky Purple Underpants, painted Diamond Pickaxe and Magical Sword, new Warrior description.  Events: Wild Magic, Clone Attack.  Themes: Night.  Tools: `docs/INVENTORY.md` generator.  Full list in `CHANGELOG.md`.

## Done draft.52 to draft.57

Late-game lag fix (one item roll per tick) and the next-item ticker, a 1e300 safety ceiling, the Megagnome (shop checklist, events-only helper, food), the crossbow hunt with splats and Alex's voices, the Banana Monster boss and its trophy, version stamps on CSS and JS, hunt instructions, crossbow tilt fix, boss-needs-3-bolts fix.  (Megagnome hats tried and removed.)

## Done draft.58 to draft.62

Megagnome hatless, then his belly jiggle.  **The Megagnome is complete** (Nathan, 2026-11-04); the floor-tap and keyboard hunt ideas are closed.  Also: hunt prey split fix (Shroomturtle, elk, Crystal Lizard), per-prey size, the Gnome Wizard's badge.

## Proposal backlog (all drafts, nothing approved yet)

Producers for the 5 empty stations (slots 7 to 11; the Megagnome took slot 6, and the Wizard took the Golem Pilot's 1.6M slot): Golem Pilot, Boiler Stoker (20M; Jarrett's Gnome Engineer replaces him), Gnome Bard (260M), Shroom Farmer (3.6B), Airship Captain (51B), Clockwork Chrononaut (750B), Moonsmith (11T).

Future producers unlock with regions (see the Packing Line in DESIGNS.md).  Moonsmith comes from Gnonmoon, the last region.  Other pairings are open, not every region brings a producer, prices are balanced separately from the unlock order, and this producer list may change to fit the structure, make a better mini-game, or meet a request from Jarrett or Elana.

Mini-games: Packing Line (Nathan's sorting game, first in line), Gear Jam, Pest Patrol, Alchemy Cauldron, Bard Jam, Expeditions.

Nathan's own future add (2026-11-08): **Bortho, the Clockwork Gnome**, a producer with a cog match repair mini-game.  Queued after the Packing Line.  See [DESIGNS.md](DESIGNS.md#bortho-the-clockwork-gnome-future).

Jarrett's request (2026-11-08): **Gnome Engineer**, replacing the Boiler Stoker, with a valve-turning mini-game (turn valves until the heat dissipates).  Comes after Bortho, since a missed boiler sets off Bortho's breakdown.  See [DESIGNS.md](DESIGNS.md#gnome-engineer-future-jarretts-request).

Parked (2026-11-04): a later pass on the Tiny Monsters to make each one unique instead of four forms of the same family.  Unique designs could become plushies Jarrett sells at the shop.  Do it together with the Tiny Monster info card pass (quick Pokedex-style card that links into the full Gnomopedia entry), so the cleanup, the unique designs, and the cards land at once.  After lore cleanup and the Packing Line core.  Monsters get assigned to regions during the lore cleanup so they can appear on that region's stamp.

Nathan's notes on the backlog (2026-11-03), all still Jarrett's call:

- Many proposal items will likely be dropped or changed.
- The Alchemy Cauldron overlaps the Clone game that already exists, so it is likely dropped or folded in.  (2026-11-15: Nathan's Number Twos chemistry game with the Cloner would cover it.  See DESIGNS.md, What ships.)
- Nathan will push for the Golem Pilot and Expeditions later (send-a-crew-out missions, as in FF14 ventures and STO duty officers).
- Current focus: the lore, the region maps, and the Packing Line outline, since shipping closes the game loop.

The Packing Line, the Tiny Monster info card, and the Rogue are written up in [DESIGNS.md](DESIGNS.md).

Answered 2026-11-03: shipped items leave the shelf, down to 1.

- [ ] **1.0 polish idea (Claudia, 2026-12-08, parked):** bundle one web font with the game (about 100 KB) so every phone draws the same letters.  The slip's SHIP TO gap measures 3.64 px on Nathan's machine, 1.64 px in the cloud, 2.64 px in Noto Serif (most Android phones), and 0.64 px in a Palatino look-alike (closest to an iPhone).  Nathan closed the margin question on 2026-12-08 ("we'll call this closed"), so this is only an option if the slip ever bothers him on a real phone.
- [ ] **Small polish (Calm motion review, 2026-11-23):** the older settings in the Info tab run into each other on one line (Claude Code gave the new Calm motion switch its own line and left the rest).  Give each setting its own line in a later polish pass.

## Known issues and accepted quirks

| Issue | Status |
| --- | --- |
| Hats show the inside of the brim | Fixed in draft.124 (2026-12-11): Nathan's GIMP fix, cropped on the old boxes so no hat spot moved. |
| `Temp/BattleLordsTimeline.html` (Nathan's Dagorhir timeline) ships to GitHub Pages | Accepted by Nathan, 2026-12-08 (repo audit): it stays live here for now, since his Dagorhir repo is private and would take the public link offline.  It moves once a public home for Dagorhir is found (Nathan, 2026-12-08), such as the planned chapter website.  The same note sits in `Temp/readme.md`.  `.gitignore` cannot hide it, since the file is tracked. |
| Shop Floor gnomes stood still on devices set to reduce motion (Nathan's Android) | Fixed in draft.20: gentle pose swaps |
| Tall phone floor has an empty bottom level with no plates | Accepted; Mara could add a 4th plate row for 16 stations |
| Matryoshka sets (10 and 25 owned) only wiggle, no open/close | Accepted, Nathan likes it |
| Highlights painted on gears rotate with them | Accepted |
| Skeletons and matryoshka wear no hats | Accepted for now |
| Goopamice and Hexamice are drawn in a sketchier style | Accepted |
| "Glimmander" is 10 letters (target 9) | Accepted |
| The `v0.1.0` git tag never made it to GitHub | Accepted; history lives in commit messages and the changelog |
| Gnome Wizard clicks were missing from Stats | Fixed in draft.51 |
| Two of Nathan's three day board images are unused spares | Accepted, kept for later |
| Numbers past 1e300 | Capped (draft.53).  If players ever reach it, the answer is a big-number library or a prestige reset, not raising the cap. |
| Phones held sideways had a tiny machine and a nearly empty clipboard | Fixed in draft.69: landscape phone layout |
| Sounds are fairly quiet on desktop speakers | Watch it; raise `fxBus` gain in `sfx.js` if testers agree |
