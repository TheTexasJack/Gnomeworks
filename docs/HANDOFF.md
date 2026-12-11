# Handoff

For a fresh session picking up Gnomeworks.  Rewritten 2026-11-22, new-thread notes 2026-12-10; game version **v0.2.0-draft.122** (P3.1, Pressure Spike tweaks and Shipping live, 2026-12-11).  **New thread? Start at "Start here, new thread" below.**  Read this, then [TASKS.md](TASKS.md), then whatever doc the work needs.

## Opening a new chat thread (Nathan, 2026-11-23)

Claude.ai does not carry GitHub access from one thread to the next, so each new thread needs Nathan's permission in his first message.  Nathan pastes this to open a thread:

    Claudia, new thread for Gnomeworks.  You have permission to read and write the Gnomeworks GitHub repo (TheTexasJack/Gnomeworks).  Read CLAUDE.md, docs/HANDOFF.md, and docs/TASKS.md.  We're picking up with HANDOFF's "Tomorrow" list.

Claudia keeps this block current and points to it when a thread is winding down.

## Where things stand

- **Live:** https://thetexasjack.github.io/Gnomeworks/ (repo `TheTexasJack/Gnomeworks`, branch `main`).  Everything is pushed; no open branches.
- **The game:** 7 gnome types (Tiny, Necromancer, Warrior, Cloner, Matryoshka, Wizard, and the Gnome Engineer from draft.120) plus the Megagnome, 148 collectibles, Day and Night themes, desktop, phone, and landscape phone layouts.
- **Events built:** shinies, Wild Magic, Clone Attack, the Megagnome and his crossbow hunt (with the Banana Monster boss), and Pressure Spike (the Engineer's rhythm mini-game, draft.121; every 5 to 7 minutes with no taps needed since draft.122).  How each works: [EVENTS.md](EVENTS.md).
- **Calm motion (draft.100, Alex's request):** a switch in the Info tab gives any player the gentle motion a device set to reduce motion gets.  `GW.calm()` in `js/motion.js` is the one question every script asks; each reduced-motion CSS rule has a twin under `html.calm` ([ARCHITECTURE.md](ARCHITECTURE.md)).
- **The Packing Line, live for every player since draft.122 (P3.1, Nathan 2026-12-11):** the Shipping view and its button show with no address flag, and `?ship=1` is retired (a similar flag comes back later for dev testing and release; DECISIONS.md).  Gnomerica and Gnohio are built, and 5 good shifts open Gnohio for real (draft.106).  Gnafrica (3a to 3d.1, draft.111 to 116) opens for real after 5 more good shifts (3e, draft.117), and the count restarts at each unlock.  Seven regions after it for the 1.0 line.
- **Real play data:** Nathan reached 20B cogs and 8.75M clicks a second in about two days of light play, with every gnome count between 50 and 92.  The 15% price climb keeps counts low on its own.  Playtesters reach the Megagnome in about 5 to 7 hours (2026-11-08, a measurement, not a target).

## The Packing Line (Beta 1, now history: live since draft.122)

Nathan's shipping mini-game.  The design is in [DESIGNS.md](DESIGNS.md#packing-line); the art status is in [art-style/PACKING-LINE-PRODUCTION-CHECKLIST.md](art-style/PACKING-LINE-PRODUCTION-CHECKLIST.md).

- **Art: all 45 packages closed (2026-11-22),** approved, covered by existing art, or dropped by Nathan.  Masters are in `art-masters/packing-line/` and `art-masters/postcards/`.  **Approved art is cleared for integration through work orders (Nathan, 2026-11-22).**  Never use a `not-for-game/` folder.
- **Logos and paperwork drawn by Claudia as vector (SVG):** the GRIP mark (23), the TNP logo (27), and the APPROVED and DENIED stamps (32).  The work order (06), supply list (05d), shipping log (36), and The Daily Cog (35) are Nathan's blank parchment with code-drawn text on top.
- **Covered by the painted rooms:** the order board (the lower parchment frame), the STONKS ticker screen (code draws inside it), the conveyor (a button that opens the item menu; not animated), and the Report Card and Log clipboards.
- **Layer 1 rules are approved (2026-11-22):** correct supplies (every box gets peanuts, Soft has no rule, one tag per item, the tag table), Gnomerica orders ask for 1 item because it is the first tier, ~~one drag ships the whole pile down to the display copy~~ each order asks for a count set by the item's packing tag and shipping deducts only that count (1h, Nathan, 2026-11-23), score by region difficulty, tap a slip to read it full size, recoverable ticker.
- **Work orders and drivers are separate calls (Nathan, 2026-11-22):** each work order is stamped APPROVED or DENIED; any driver is sent away by closing the door with the chain.  Details and the two open points are in DESIGNS.md under "Work orders and drivers."  Fakes start after the first few shifts, so none of this blocks layer 1.
- **The wall map** is the approved small icon.  **The in-game full map is the stylized Brasswood v18** (`docs/art-style/proofs/gnomadica-v029-approved-sign-v18.svg`), chosen by Nathan 2026-11-23 over the plain generated v0.29 ("it looks better too").  `tools/map/region_states.py` renders its region states to WebP; the approved mocks are in `docs/art-style/references/region-map/` (v0.3).  The plain v0.29 stays the lore master ([art-style/ACTIVE-CARTOGRAPHY-HANDOFF.md](art-style/ACTIVE-CARTOGRAPHY-HANDOFF.md)).

## What's built, in order (1b to 3d)

The first target was a playable loop for Jarrett at the Dagorhir Thanksgiving (2026-11-25).  It was met two days early, and the build kept going.  Each step's work order and Result are in [requests/](requests/README.md).

1. **1b (done):** the room, the door and chain, the truck backed into the room, the grumpy driver.
2. **1c-2 (done, draft.79):** three work orders on the board, tap to read.
3. **1c-3 (done, draft.80):** the factory rests while the player is in the Shipping view.  No shinies, events, or pop-ups in the room.
4. **1d (done, draft.81):** tap the conveyor for the item menu, drag the ordered item into a cardboard box, close it, stamp it.  The phone screen holds still in the room.  **1d.1 (done, draft.82):** the label shows only the item's picture while the box is open, the stamp lands solid and on top, and the item menu sits on the supply drawer frame (05a).  **1d.2 (done, draft.83):** the stamp sits small and straight in the box's upper right corner, like postage (box face v0.3).
5. **1e (done, draft.84):** close the door to hand off, the driver reacts, the truck leaves, the report card, and the GRIP line on the STONKS screen.  **1e.1 (done, draft.85):** the report card keeps the town, item, and reason on one line each, shrinking long names to fit.
6. **1f (done, draft.86):** leaving the room mid-trip warns first (Stay or Send it off), a sent-off shift always shows its report card before the view switches, and the GRIP line fills the STONKS screen.
7. **1g (done, draft.87):** the computer opens the supplies menu (Stamps for now; drag the stamp onto a closed box), the stamp tray is gone, the belt glows with a tag at the start of a trip, the computer glows while a box waits for its stamp, and every tip follows the instructions setting.
8. **1h (done, draft.88):** each order asks for a count set by its item's packing tag ("500 × Toilet Paper", "2 × Toilet"), one drag packs that count, and shipping deducts only that count, so the next shift can still be filled.  The tags are in `CONFIG.items` (`pack`).
9. **1i (done, draft.89):** the tags show (junk tiles, the "Packing rules" chart at the top of the supplies menu, the open box; never the slip), packing peanuts and bubble wrap go into the open box from the supplies menu's Packing section, a missing one scores "No peanuts" or "No bubble wrap" (Breakables), and the report card shows each row's main reason and "+N".  Junk on a closed box shakes too.
10. **1j (done, draft.90):** FRAGILE and HEAVY from the supplies menu's Stickers section go on a closed box, in the box face's upper left; a missing one scores "No FRAGILE" or "No HEAVY"; the "Packing rules" chart hides with instructions off.  Gnomerica's correct supplies rule is complete.
11. **1k (done, draft.91):** polish.  The "Packing rules" chart minimizes behind a code-drawn chevron (open the first time, minimized after), the door rolls up and down like a garage door, a view button tapped after the chain stays lit until the switch, and the open box's pictures sit on bare cardboard.
12. **1l (done, draft.92):** every slip is stamped APPROVED or DENIED (with a BAM) before it is packed, glitter fakes appear on some boards from shift 4, TNP's red line joins GRIP's on the STONKS screen, and the Packing Rules bar always shows.
13. **1m (done, draft.93):** from shift 4 some trips are TNP trips, the elf imposter in Gnomerica's fake truck (25%, never more than 2 in a row).  Sending him away drops TNP; filling his orders drops ours and lifts TNP, and he goes happy.  An unstamped real order is now "Not approved", a small hit.
14. **1n (done, draft.94):** the region stamp is only a mark, so stickers and the stamp go on in any order.  The player hands a closed box over by dragging it to the driver, who sets it on the stack; an open box, or one dropped elsewhere, springs back.  A "Hand it to the driver!" tag and a glow on the driver show while a closed box waits.
15. **1o (done, draft.95):** every closed box wears its shipping label (town, region, "via GRIP") per box face v0.3; the driver sets a box on the stack in one smooth arc with a single settle; the Report Card clipboard reopens the last card and the Log clipboard opens the Shipping Log, a short funny log per shipped box (lines from `docs/lore/shipping-log-v0.1.md`), saved with the last shift.
16. **1p (done, draft.96):** the two clipboards wear faces drawn in code (REPORT CARD with the last shift's ✔ and ✘, SHIPPING LOG with a red truck and ruled lines), both glow after a shift until opened, and an approved fake's box gets its own log lines and end (lore v0.2).
17. **1q (done, draft.97):** the tutorial's first five pages, each once per save at its moment, with real room shots (`tools/tutorial-shots.js`), the How to Ship book (two spots behind `CONFIG.shipping.tutorial.book.place`, Nathan's pick), "Good shift! ⭐" on the card with `goodShifts` in the save, and only the Log clipboard glowing after a shift.
18. **1q.1 (done, draft.98):** Nathan's bookshelf on the wall is the How to Ship button (placed from his mocks, glowing until the book is first opened), the `top` spot is gone, and a good shift needs every row ✔ (an approved fake spoils it).
19. **1q.2 (done, draft.99):** at Night the shelf shows Nathan's painted night shelf, with no code dim.
20. **1r (done, draft.101):** Nathan's clean map on the wall in the upper frame opens the map viewer (only unlocked regions in color, its own pinch and pan), and the unlock card ("Drivers can now deliver to a new region!", the close-up, and the three postcards in a stack) shows from the debug bar's "Unlock next region."  The save's `regions` is 1 for everyone; nothing in play unlocks a region until the Gnohio build turns on `CONFIG.shipping.regions.liveUnlock`.
21. **2a (done, draft.102):** with more than one region unlocked (only through the debug bar for now), orders come from every unlocked region, the supplies menu holds every unlocked region's stamp, slips show the town only, the label's region line follows the stamp on the box, and Gnohio scores its own 12 and 3.  Drivers stay Gnomerica's until 2b.
22. **2b (done, draft.103):** each trip's truck and driver (or fake truck and elf) come from one unlocked region with a fleet entry (`CONFIG.shipping.fleet`), at random; Gnohio's four pictures are placed on both layouts; the debug bar has "Next truck: <region>" and "Next: elf".
23. **2c (done, draft.104; replaced by 2f):** from 2 unlocked regions every slip asks for 5 to 10 safety stickers; the Stickers section's Safety stickers tile puts the first on by a drag, then each tap adds one (a badge shows the count, a minus peels one off); they fill the box face's lower right in rows of 5; only the exact count scores right.  The phone's small slip and label fixes from the 2a review, and Gnohio's driver at 1.08.
24. **2d (done, draft.105):** Gnohio's rule page (safety stickers and town-only slips, pointing to the wall map) on Gnohio's unlock card, inline on the wide card and after "Next ›" on a phone; it joins the How to Ship book, and a save already at 2 regions gets it on entering the room.  Gnohio's 16 road lines in the shipping log.  The phone's small slip and label keep at least 2 px of margin (the smoke test checks it), and the debug bar wraps on a phone.
25. **2e (done, draft.106):** the real unlock.  The good shift that reaches 5 opens Gnohio, and its unlock card (with its rule page) shows when that shift's report card closes; a save already past 5 opens on its next good shift.  While Gnohio is locked the good shift line reads "Good shift! ⭐ 3 of 5 for Gnohio," and the map viewer tags Gnohio "Gnohio: 3 of 5 good shifts."
26. **2f (done, draft.107):** the warning stamps replace the counted safety stickers (Nathan, 2026-12-09).  From 2 unlocked regions the Stickers section adds SHARP and ELECTRONICS stamps; they go on a closed box like FRAGILE and sit in the box face's lower right.  A sharp item needs SHARP and an electronic one ELECTRONICS ("No SHARP stamp," "No ELECTRONICS stamp"); heavy items still need only HEAVY.  Gnohio's rule page is new (`gnohio-warn`), so saves that saw the old one see it once.  Everything from 2c's stickers is gone.
27. **2g (done, draft.108):** phone polish from Nathan's 2026-12-09 phone test.  Phones held sideways show a small construction sign over the banner (taps away for the visit).  The map viewer, the tutorial page, and the unlock card follow the visible area (`GW.util.screenPanel`), so a page zoomed before they open no longer hides their buttons; a tap on the dark area around the map also closes it.  Gnohio's rule picture crops close on the SHARP stamp.
28. **2h (done, draft.109):** a How to Ship page or the unlock card taller than the screen (a phone held sideways) scrolls inside its paper frame to its button; upright and desktop look as before.  The smoke test runs its passes at the same time: a full run on Beast went from 20 min 10 s to 11 min 13 s.
29. **2i (done, draft.110):** the supplies menu shows one section at a time under four tabs, Rules, Packing, Stickers, Stamps, and opens on the likely one (Rules the very first time, then Packing with the box open, Stickers once closed).  Stamps go five across on phones 384 px and wider, so all ten fit with no scrolling; narrower menus get fewer columns and scroll (Nathan's call).  The Rules page lost its chevron.
30. **3a (done, draft.111):** Gnafrica's first order, behind 3 unlocked regions (only the debug bar reaches it until 3e).  Gnafrica orders ask for 2 or 3 different items; every drop adds to the box (the same item twice shakes it, an unordered item goes in at its tag's smallest count); the open box shows the last item in with a "+N" badge; a tap on that picture opens the box contents screen (TOP to BOTTOM, a ✕ per item); "Missing item" and "Extras in the box" (1 less) score; the box rules follow every item.  With 1 or 2 regions nothing changed.
31. **3a.1 (done, draft.112):** polish from Claudia's review of 3a: the ✕ on the contents screen acts on a tap (a scroll that starts on it never takes an item out), the phone's contents screen shows a whole 3-item box, each line on a multi-item slip keeps its count with its name, and "and 2 more" is measured to sit 2.5 px under its line on any font.
32. **3b (done, draft.113):** Gnafrica's truck, driver, fake truck, and elf (`CONFIG.shipping.fleet.gnafrica`), placed on both layouts like 2b: the truck as long as Gnomerica's and about 6% taller, its painted rear and bottom on the same spots; the driver at 1.12 (approved, Nathan 2026-12-10).  With 3 regions each trip's truck comes from any of the three; "Next truck" steps through all three.
33. **3c (done, draft.114):** the cooler, the box row, and "Wrong box," from 3 regions (debug only until 3e).  `CONFIG.shipping.pack.boxes` lists the box types; the Packing tab shows Plain box and Cooler above the supplies, a box tile dropped on the open box swaps its type with everything kept, the cooler wears box face v0.3, and a box of the wrong type scores ❌ "Wrong box."  With 1 or 2 regions nothing changed.
34. **3d (done, draft.115):** Gnafrica's rule page (`gnafrica-cooler`: the cooler, multi-item orders, the contents screen) on Gnafrica's unlock card and in the How to Ship book, with its picture `assets/tutorial/gnafrica.webp`; Gnafrica's 21 road lines in the shipping log; and the scroll cue on every menu list (a fade and a bobbing brass chevron while there is more below).  The page and road lines show only from 3 regions (debug until 3e); the scroll cue is live for everyone.
35. **3d.1 (done, draft.116):** players get their own box (Nathan's phone test).  From 3 regions (debug until 3e) no box comes out on its own: the player drags the plain box or the Cooler from the Packing tab onto the empty bench, and it lands open and empty for the leftmost APPROVED order.  While an APPROVED order waits on an empty bench the computer glows and a brass tag reads "Get a box from the computer!"  Swapping still fixes a wrong pick.  Gnafrica's rule page says so.  With 1 or 2 regions the plain box still comes out on its own.
36. **3e (done, draft.117, reviewed):** the real Gnafrica unlock.  The save's `goodSinceUnlock` counts good shifts since the last region opened (`goodShifts` stays all time); 5 of them at 2 regions open Gnafrica, its card and rule page after the report card, and everything from 3a to 3d.1 is live.  Every unlock restarts the count; old saves at 1 region start at their `goodShifts`, at 2 or more at 0.  The card reads "3 of 5 for Gnafrica," and the map viewer tags Gnafrica's desert.  "Reset regions" is a full region reset (1 region, both counts 0, region pages unseen; Nathan, 2026-12-10).
37. **3f (done, draft.118):** housekeeping.  "ELECTRONICS stamp" shrinks to fit its Stickers tile (`warn.list[].nameSize`), the map viewer's tag is 13 px on a phone (`regions.tag.phoneFont`), every Info tab setting has its own line, and the smoke test runs in about 8 minutes on Beast (desktop and phone each in three groups side by side; `unlockCheck` sets the count after "Reset regions" through the save).

**Truck and driver placement is approved on desktop and phone (Nathan, 2026-11-22, tested again 2026-11-23).**  Each new region's truck and driver gets its own placement pass when it is built: later drivers are slightly taller and each truck has small differences.  **The box has the stage:** packing pieces may cover the driver.

**Beta 1 (Nathan, 2026-11-23; history since draft.122):** the Packing Line behind `?ship=1` was called **Beta 1**, from draft.70 to draft.121.  From draft.122 it is live for everyone and the flag is retired.  The demo loop was done Monday morning, ahead of schedule, so work keeps going; pushes to Beta 1 are fine.  **Production post-mortem when Beta 1 is done (Nathan):** a post-mortem with every statistic we can get on how it was made: work orders, review rounds, commits, coding and build times, draft versions, and the delays between steps, from the work orders, git, and the chats.  The game is in a post-beta, pre-1.0 stage (Nathan, 2026-11-23).  Each Result records its build time from 1f on (the earlier ones are in the chat and the commit times).

After Thanksgiving: the other three box types.  (The supplies rules, the garage-door roll, and APPROVED and DENIED are built: 1i, 1j, 1k, 1l.)

## The 1.0 line (Nathan, 2026-12-07)

Nathan: "we are already well past what he wants so what we need is a finished product.  If we need to move much over to future, that's fine.  But I think at a minimum, we get the shipping lane done, setup the additional producers and then present it.  The rest really needs coordination with him."

- **For 1.0:** the shipping lane done, the additional producers set up, then present it to Jarrett.
- **Everything else** moves to the future and waits on coordination with Jarrett.  He is testing The SpaceCow Protocol first (built with ElevenLabs sound effects and music), and then he tells us what he wants for Gnomeworks.
- **The shipping lane covers all ten regions (Nathan, 2026-12-07):** "lets get through all the areas, not just the inner island."  The art for every region is already approved (trucks, drivers, elves, fake trucks, the four box types, supplies, Gni's objects, runes, postcards), so the work is design talk and work orders.
- **Art stays with Mara for the rest of Gnomeworks (Nathan, 2026-12-07):** "For now, we use Mara if we need art."  The switch off Mara comes later.  "Testing and transitioning art mid project is asking for a lot of wasted time and adjustment."  Creative Claw and ElevenLabs are connected in Claudia's cloud thread but are not used for Gnomeworks art.
- **Lore gap before Gnonmoon:** no Gnonmoon place has Factory Imports, so Gnonmoon has no destinations (found by 1c-1).  A gazetteer pass fixes it before the Gnonmoon build.
- **Open, Claudia's drafts waiting on Nathan:**
    - Producers go in as plain producers for 1.0 (art, price, rate, upgrades, a station).  Their mini-games (Bortho's cog match, the Engineer's valves, and the rest) come later.  Nathan on the producers, 2026-12-10: "we just give them a cost to buy and add whatever animation we want."  The mini-games were not part of that talk.
    - Which five fill the five empty stations (slots 7 to 11).  There are seven candidates (see TASKS, Proposal backlog).  Claudia's draft: the Engineer (Jarrett's), Bortho (Nathan's), and the Moonsmith, plus two of the Golem Pilot, the Gnome Bard, the Shroom Farmer, and the Airship Captain.
    - ~~Which regions bring which producer.~~  **Settled (Nathan, 2026-12-10):** producers come from their regions in lore only; in the game they unlock and sell on a cog cost like the first six, with no tie to the Packing Line.  So the producers do not wait on regions 4 to 10.
    - **Animation (Nathan, 2026-12-10):** he can now make fuller animations with Mara (proven in his other games), within ChatGPT's limited use.  The new producers may get richer animation than the first six' squish and boing; the first six can be animated more later.
    - **Correction (Claudia, 2026-12-10):** the Shop Floor has 5 empty stations (slots 7 to 11), not 6; the Megagnome took slot 6.
- **The pilot producer is the Gnome Engineer (2026-12-10).**  Nathan had Mara animate Claudia's station draft; her frames drew the near arm as a left arm, so Claudia rebuilt him as a cut-out puppet from Mara's separate parts.  Nathan accepted the key poses ("This one is good.") and the 5 second loop ("that looks acceptable.").  The design, every call in his words, and the open list: [DESIGNS.md](DESIGNS.md), "The Engineer on the Shop Floor."  The tool, the parts, and the lessons: `tools/mocks/engineer_rig/` (cloud only).  The accepted pictures: `docs/art-style/references/engineer-station-test-v0.5.png` and `engineer-loop-v0.1.webp`.  **Nothing is in the game yet.**
    - **The rule that cost the most time:** the gnome faces screen-right, so the near arm is his right (the back of the hand shows) and the far arm is his left (the inside of the hand shows).  Never mirror an arm sheet, and check every hand up close before showing Nathan a picture.
    - **Mara's PNGs already have real transparency.**  Run `python3 tools/art.py check <file>` before cutting anything out.
    - **Balance (Nathan, 2026-12-10):** the Wizard overwhelmed the middle gnomes because only the Tiny Gnome and the Wizard had x2 upgrade lines.  Approved fix: the Necromancer, Cloner, and Matryoshka each get a four-step x2 line, and the Wizard stays as he is.  Work order P1 (`docs/requests/2026-12-10-producers-p1-upgrade-lines.md`) is **built (draft.119, Claude Code 2026-12-10) and reviewed by Claudia (2026-12-10)**.  Its Result has the pacing table from `node tools/pacing.js`: the end (Perpetual Pirouette) comes about 45 minutes sooner, and at 50 Wizards the Wizard makes about 55% of gnome output (98% before), the Matryoshka about 38%.  Every new producer arrives with its own line.
    - **P1's review (2026-12-10):** in the pacing simulation the Wizard sits at 50% to 61% of output for most of the run, with the Matryoshka at 30% to 40%, and ends at about 71% once Perpetual Pirouette is bought.  The run to that upgrade is about 45 minutes shorter.  Run `node tools/pacing.js` for every producer added from here on, and count the Wizard's aura (up to +50% to every other gnome) in any estimate.
    - **The Engineer's shop entry is set (Nathan, 2026-12-10):** Gnome Engineer, "Engineer" on the plaque, 20M, 7,500 clicks per second, unlock at 12.5M cogs seen, line at 250M, 2.5B, 30B, 375B.  Details in DESIGNS.md.
    - **Next for the Engineer, in order (Claudia's draft):** ~~a look at game size on the real Shop Floor~~ (approved 2026-12-11, slot 7); ~~his description line and upgrade names~~ (approved 2026-12-11); how the puppet plays in the game and its Calm motion version; then the work order.  Mara is also working on a fix of her own, so her version may come back for a comparison.

## Start here, new thread (Claudia, 2026-12-10)

### Tomorrow (written 2026-12-11, after P3.1's review, for the next thread)

Everything is pushed and draft.122 is live.  Nothing is half done.  The 2026-12-11 thread finished the Gnome Engineer (P2, draft.120) and Pressure Spike (P3 and P3.1, draft.121 and 122), and put the Shipping room live for everyone.  The next steps, in order, are **Claudia's draft** (step 1 is Nathan's); each one stops for Nathan's approval:

1. **The boiler taps (Nathan, 2026-12-11):** "lets add an alternative way to spawn pressure.  on the shop floor, clicking the engineer's broiler 20 times in a row also triggers it.  But note that as the next step and we'll prep for a new thread."  Claudia's drafts for the work order (where the tap area sits, what "in a row" means, straight to the stage or the words, the timer, a cooldown so it can't be farmed for the vent bonus, a puff and hiss on each tap, Calm, and whether it stays a secret) are in DESIGNS.md, "Next: the boiler taps."  Settle those with Nathan, then work order P3.2.
2. **The eval of the Engineer pilot** (Nathan, 2026-12-11: "we will do an eval after the push.").  What the paper doll method cost and gave, the rules for Mara going forward (Nathan, 2026-12-11: "Astra can generate animation frames, but we need bits."), and what the other four producers keep or change.  CommandCenter's `docs/ANIMATION-PARTS.md` (v0.1) is the pipeline to check against.
3. **A tester run to tune `CONFIG.pressure`** (the gauge numbers, the hit windows, the payouts; TASKS has the numbers).  This waits on testers.
4. **Then the other four producers** (which four is Nathan's call), each down the Animation Parts Pipeline (paper doll only; 3D is a future topic).
5. **The Engineer's badge rebuild** once Nathan's blank gear circle arrives (TASKS).

The 2026-12-11 thread's release note for draft.122 is combined with draft.121's (Nathan's request), so draft.122's note is the one posted for both.  Notes for later, in Nathan's words: the sound band after 1.0 ("slate a sound "band" fix for after 1"), and a better map after release ("Our current map is hard to read with some of the letters.  That'll come after release.").

Still parked and not for tomorrow unless Nathan says so: Mara's own fix of the animation, the hat lip fix, the phone tests.

**Paste the opener from the top of this file** (it carries the GitHub permission).  The 2026-12-09 thread built all of Gnafrica behind the debug bar in one day (3a to 3d.1), and Nathan closed it to open a fresh one.  He keeps Gnomeworks in the classic project chat on purpose (Nathan, 2026-12-09): "switching to a threaded project turns you into a coordinator, and you skip a few things."

- **Where it stands:** **v0.2.0-draft.122** (P3.1: Pressure Spike every 5 to 7 minutes with no taps, the whistle, the words above the crew strip, Music volume; the Shipping view live for everyone; built by Claude Code and reviewed by Claudia 2026-12-11), everything pushed.  Before it, draft.121 (P3, Pressure Spike; reviewed), draft.120 (P2, the Gnome Engineer; reviewed), draft.119 (P1, the x2 lines for the Necromancer, Cloner, and Matryoshka; reviewed), and before that draft.118 (3f, reviewed).  The 2026-12-10 thread opened Gnafrica for real (3e), did the housekeeping order (3f), and started the 1.0 producers with the Gnome Engineer pilot (accepted as a preview; see "The 1.0 line" above).  Gnafrica, region 3 of 10, opens after 5 good shifts with Gnohio open (live for everyone since draft.122; the debug bar's "Unlock next region" and "Reset regions" still work with `?debug=1`): multi-item orders and the box contents screen (3a, 3a.1), its truck, driver, fake truck, and elf (3b), the cooler, the box row, and "Wrong box" (3c), its rule page, road lines, and the menus' scroll cue (3d), and players getting their own box (3d.1, from Nathan's phone test).  The design and every approval: [DESIGNS.md](DESIGNS.md), "Gnafrica."  Each order holds Nathan's approval, Claude Code's Result, and Claudia's review: [requests/](requests/README.md).
- **Next, in order:**
    1. ~~Work order 3e~~ **done and reviewed (draft.117, 2026-12-10).**  Gnafrica went live for testers behind `?ship=1` (live for everyone since draft.122).  The release note is in its Result.  What it held:
        - **5 good shifts open Gnafrica, and the count restarts at each unlock** (`regions.goodShiftsFor.gnafrica: 5`).  The save keeps its all-time `goodShifts` and adds a count since the last unlock.  Claudia's draft for old saves: a save at 1 region starts that count at its all-time `goodShifts` (Gnohio's path does not change); a save already at 2 regions starts it at 0 when 3e first loads.
        - **The report card's line** reads "Good shift! ⭐ 3 of 5 for Gnafrica" from the new count.
        - **Gnafrica's map tag** (`regions.tag.at.gnafrica`): a spot on Gnafrica's gray area in the map viewer, clear of names, picked and reported by Claude Code the way 2e placed Gnohio's.
        - `liveUnlock` is already on (2e), so nothing else switches.
        - **The release note is a real one:** Gnafrica opens for testers, so it says what is new to them (the cooler, picking boxes, two or three things per order, the contents screen), checked against [releases/README.md](releases/README.md).
        - Claudia's suggestion for the order: a smoke check that plays 5 good shifts at 2 regions and opens Gnafrica's card in play, on both layouts.
    2. ~~Nathan's call on the Gnafrica driver's height~~ **settled (Nathan, 2026-12-10): "driver heights are not a concern for me, so your draft is fine."**  Gnafrica's driver stays at 1.12.  Later drivers' heights are drafted in each region's placement pass; at 0.04 a region, region 10 would be 1.36, so later regions will likely level off.
    3. ~~The housekeeping order~~ **3f done and reviewed (draft.118, 2026-12-10).**  "ELECTRONICS stamp" fits its tile (`warn.list[].nameSize`), the map tag is 13 px on a phone (`regions.tag.phoneFont`; both tags 16 px or more from the edges at 390, no spot moved), every Info tab setting has its own line, and a full smoke test on Beast takes 463 s (1319 s before): two fewer shifts per layout in `unlockCheck`, and desktop and phone each run as three groups side by side.  Smaller stamp names for 360 and 375 px phones stay off the list unless testers mind; the hats wait on Nathan's GIMP fix.  Next housekeeping item (Claudia's draft, not approved): `gnafricaCheck`'s road-line waits end in `.catch(() => {})`, so a stall runs out quietly; make them fail or log.
    4. **The producers for 1.0, in progress:** the Gnome Engineer is live (P2, draft.120) with his mini-game, Pressure Spike (P3 and P3.1, draft.121 and 122); next are the boiler taps and the pilot's eval ("Tomorrow" above).  Then the other four producers, then the remaining regions (Slanic to Gnonmoon), the Daily Cog, and presenting it to Jarrett.  Slanic brings the water-resistant box and switches on Nathan's packing order rule ("Heavy goes in first," "Breakables go on top"; DESIGNS.md, "Gnafrica" 6); the box contents screen already shows the order (TOP to BOTTOM).  Gnonmoon needs a gazetteer pass first, a wider Rules line, and its own plain-box log line (3c's call 5).
- **Waiting on Nathan:** the Engineer's open list (DESIGNS.md, "The Engineer on the Shop Floor"), and which five producers fill the stations; a phone test of draft.110's tabs and 2e's "3 of 5 for Gnohio" count if he hasn't yet.  **Overdue:** the hat lip fix.  The Santa hat (December) has shown the inside-of-brim lip on every gnome since December 1.  January goes back to the classic hat.
- **Release notes (Nathan, 2026-12-08; trimmed 2026-12-09):** every version reaching testers gets a Discord note, written by Claude Code with the version bump.  Claudia checks it against [releases/README.md](releases/README.md) and hands it to Nathan in a code block; he posts it, never Claudia.  Known issues and How to update appear only when they change.
- **Review rule (Nathan, 2026-12-08):** "if something isn't clean, we run it, but don't waste resources doing something twice if it isn't needed."  Claudia reads the diff, the Result, and its notes every time.  She runs a targeted check (`ONLY=<names>`) only when an order changes layout or text sizing (fonts differ between machines) or something looks off, and the full run only when Claude Code reports a failure or the targeted run finds something.
- **How Claudia reviews:** pull, read the diff and the Result, and when the rule calls for a run, use `ONLY=<names> NODE_PATH=$(npm root -g) node tools/smoke-test.js` in the background (names: rest pack polish leave fake elf tutorial region regionOrder fleet warn gnohio gnafrica unlock multi boxes calm phone tabs sideways lines engineer pressure live).  Since 2h the passes run at the same time and each prints its lines under its own heading with its time; `SERIAL=1` runs them one after another.  A full run on Beast takes about 8 minutes (463 s at 3f, draft.118; desktop and phone each run as three groups, and each main pass prints its seconds per check); the 2i targeted run (`tabs,pack,polish,phone`) took under 2 minutes in the cloud.  Claude Code's `tools/out/` stays on Beast; the cloud run makes its own screenshots.  For sizes the smoke test skips (360, 375, 384 px phones), a short Playwright script that opens the room, sets `GW.game.s.regions = 10`, taps the computer, and measures works; the tutorial's "Got it!" needs a real tap about 1.3 s after it shows.  Stress-test text with the longest names (town "Grit Spit and Fellers," item "Fire Extinguisher," stamp "Gnufoundland").  The cloud's fallback font (Gelasio) runs tighter than Beast's; Nathan closed the font question 2026-12-08.  Map pictures are made in the cloud only (`rsvg-convert`); Claude Code never re-renders them.
- **Habits from the last thread, to keep:**
    - **Approval:** Claudia never writes an approval Nathan didn't clearly give.  The approval question goes in its own final paragraph and names the action; once he says yes, his exact words go into the order's Status and "Approved by."
    - **Questions mid-build:** Claude Code sometimes stops with a multiple-choice question.  Nathan pastes it here; Claudia gives her pick and why, and owns it when her order caused it (2i's "at least five" assumed a wider desktop menu); Nathan answers Claude Code.
    - **While Claude Code builds,** Claudia pushes only new files or files the build won't touch (HANDOFF, TASKS, DESIGNS, and the releases README are touched by most builds).
    - **Nathan saying "pushed"** after a handoff means he gave the command to Claude Code; he says it now and then so there is a record.
    - **The Gnafrica rhythm** (2026-12-09): design calls, then each order drafted, approved, built, and reviewed in the cloud with a targeted run (`ONLY=multi`, `fleet`, `boxes`, `tabs,gnafrica`), its screenshots looked at, then the next order.  Nathan's own phone test came before the real unlock.
    - **Workarounds:** Claude Code on Beast works under hard stops (no installs, no sudo, no `rm -rf`).  When it works around a stop, check that the workaround doesn't reach the stopped result another way.  Nathan (2026-12-09): "AI means well, but its trying to get a job done and its very very smart."
    - **Art** stays with Mara for the rest of Gnomeworks (see "The 1.0 line").
- **Older notes** (the 2026-12-08 pause notes and the 2026-11-24 thread notes) are in git history; every decision from them is in DESIGNS.md.

## Handing a work order to Nathan (his format, 2026-11-23)

When an order is approved and pushed, end the reply with this, exactly, so he can paste it into Claude Code:

    <order> is Approved and pushed ✅
    `/clear`, then:

    ```
    git pull, then do the work order docs/requests/<file>.md
    ```

Nathan runs it, then pastes Claude Code's Result and his own test notes back into the chat.  Claudia reviews, rules on the order's "calls for Nathan" with her pick for each, checks the order's release note against [releases/README.md](releases/README.md) and hands it to Nathan in a code block to post (she never posts it), and writes the next order.  Orders are Draft until Nathan approves; write his approval into the order (Status and "Approved by") before handing it over.  Claudia may push docs while Claude Code builds, but only new files or files the build won't touch, since both push to `main`.

## How the work flows now

- **Claudia (cloud Claude, in chat)** designs and reviews with Nathan and writes work orders in [requests/](requests/README.md).
- **Claude Code on Nathan's machine ("Beast")** builds from approved work orders and fills in each order's Result.  Setup and rules: [ENVIRONMENT.md](ENVIRONMENT.md#claude-code-on-nathans-machine-beast) and `CLAUDE.md` at the root.
- **Mara** (Nathan's ChatGPT) made most of the art.  Her quality dropped around 2026-11-19, so new art leans on Nathan's GIMP work and Claudia's vector drawing.  ChatGPT chats die without warning when image-heavy.

Our parcel company is **GRIP** (Gnuma Gnuma Regional Independent Parcels).  The rival is **TNP Corp** (The North Pole Corp).  Lore, the map (v0.29, gazetteer v0.27), trade, and region stamps are done; see lore/regions.md.

Expect side requests from Jarrett and his 6-year-old daughter too (she asked for the Banana Monster).  Handle them as small steps between Packing Line steps.

## Waiting on others

- **Nathan:** the hat lip fix in GIMP (keep canvas sizes).  **Overdue:** the deadline was December 1, and the Santa hat shows the lip all December.
- **Jarrett:** repo home and address (moving resets every save, so before launch), music, accounts and leaderboard, logo, license.

## How Nathan likes to work

- **Small steps, approval at each.**  Build, show screenshots or a short video, wait for "push."  Commit straight to `main` (no branches or pull requests).  He's said he doesn't need downloadable test builds: a mockup screenshot is enough.
- **Every change:** bump `GW.VERSION` in `js/config.js`, `node tools/stamp.js`, a `CHANGELOG.md` entry, the version's Discord release note in `docs/releases/` (Nathan's rule, 2026-12-08: [releases/README.md](releases/README.md)), `node tools/smoke-test.js` (add `NODE_PATH=$(npm root -g)` only in the cloud session), commit, push.  Keep the docs current as you go.
- **Ideas are drafts** until he approves them.  He wants honest pushback and his words followed exactly.  Don't ask him follow-up questions at the end of replies.
- **Repo writing:** two spaces after periods, no em dashes, no "not X, it's Y" phrasing.
- **Mara** is his ChatGPT and made most of the art.  He often fixes art himself in GIMP, and Claudia draws logos and simple shapes as vector art.  **Alex Gore** (his daughter) records voices.
- **Standing game rules:** no gambling mechanics unless Jarrett (the owner) directly asks for one, real taps only for anything rare, kid-friendly (cartoon splats are fine for this D&D crowd), phone first, every number in `js/config.js`.
- He plays on Linux Mint; Jarrett plays on desktop; testers use phones (one Android has reduced motion on).

## Things that bit us (so they don't again)

- Late-game lag came from rolling item drops once per gnome type per frame.  Roll once per tick.  Re-run the speed check after adding producers.
- An event that needs N hits must not spawn when fewer than N bolts or chances remain.
- Overlays inside the machine box can sit behind the Shop Floor; full-screen pop-ups go on `document.body`.
- New script files plus cached old ones can crash the page; that's what version stamps prevent.  Never skip `tools/stamp.js`.
- Numbers are capped at 1e300 (`maxNumber`).  Don't raise it.

## Map of the docs

| Doc | For |
| --- | --- |
| [README.md](README.md) | Index and people |
| [ENVIRONMENT.md](ENVIRONMENT.md) | Commands, tools, cloud-session quirks |
| [ARCHITECTURE.md](ARCHITECTURE.md) | Files, game loop, save data, math |
| [EVENTS.md](EVENTS.md) | Every built event |
| [DESIGNS.md](DESIGNS.md) | Agreed but unbuilt features |
| [ASSETS.md](ASSETS.md) | Art and sound files and the pipeline |
| [RECIPES.md](RECIPES.md) | Step-by-step how-tos |
| [INVENTORY.md](INVENTORY.md) | Every collectible (generated) |
| [TASKS.md](TASKS.md) | Status, backlog, known issues |
| [DECISIONS.md](DECISIONS.md) | Why things are the way they are |
| [lore/](lore/README.md) | The world, and the planned Gnomopedia |
