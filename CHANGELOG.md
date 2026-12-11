# Changelog

Every change gets a new version number.  Newest at the top.

## v0.2.0-draft.122 (2026-12-11)

- P3.1: Pressure Spike tweaks, and Shipping goes live (work order `2026-12-11-p3-1-pressure-tweaks-and-shipping-live`).  **Pressure Spike:** `pressure.minSeconds` 300 and `maxSeconds` 420 (every 5 to 7 minutes of running game); `presenceSeconds` and `present()` are gone, so a due spike shows with no taps, waiting only while another event, the hunt, an unlock card or the map viewer, or a tutorial page is open (and never while paused, resting, or on a hidden tab).  When the words appear the steam whistle plays (`pressure.sounds.whistle`, `vent.mp3`, on the effects volume) in place of the shiny sound.  On The Machine the words sit centered above the whole crew strip at the bottom of the machine window (option B), and `body.pz-glow` makes the Engineer's crew badge glow red and pulse gently (`--pz-red` from `pressure.colors.pressure`; steady under reduced motion) until they go; with the crew in a side rail they sit at the bottom of the machine window, centered on it.  The Shop Floor is unchanged.  **Music volume:** a slider under Effects volume in the Info tab (0 to 100, step 5), saved as `s.audio.music`; `CONFIG.audio { fx: 0.6, music: 0.6 }` holds both defaults (`state.js` and `sfx.js` read them).  `sfx.js` adds `musicBus` beside `fxBus`, `musicLevel()`, a `music` flag on `play()`, and `gains()` for the smoke test; the songs play through it on the Web Audio clock, and the `<audio>` element clock takes its volume.  Mute silences both.  **Shipping live:** `shipping.enabled: true`; `testParam` and its check are gone (`GW.ship.enabled()` reads only `enabled`).  `?ship=1` is dropped from `tools/smoke-test.js` and `tools/tutorial-shots.js` and from the docs (DECISIONS.md has the line).  **Smoke test:** `pressureCheck` now floats a spike with no taps at all and checks the whistle was asked for, holds a due spike behind the How to Ship book, checks the words above the crew strip, over no badge, centered, with the badge glowing (and not after), on both sizes, the Music volume slider (60, 20, mute, back) on both clocks with the effects volume held, and the Info tab's slider; the new `liveCheck` pass (`ONLY=live`) checks the Shipping button with no flag on both layouts, a new save's and a never-shipped old save's first visit (the welcome page), and a save with shipping progress keeping it.

## v0.2.0-draft.121 (2026-12-11)

- P3: Pressure Spike, the Engineer's rhythm mini-game (work order `2026-12-11-pressure-spike-p3`).  **The event** (`js/pressure.js`, `GW.pressure`): from 10 Engineers, a timer of 600 to 720 seconds of play (`s.pressure.due`, counted only while the game runs); when due and the player is present (a trusted tap or key in the last 120 s, on The Machine or the Shop Floor, not paused, not resting, no Wild Magic, Clone Attack, hunt, tutorial page, or unlock card open, tab visible) the floating words show: a red "Pressure!" and a smaller yellow "Vent It!", no background, a dark outline and glow, pulsing, at least 44 px tall, above the Engineer's station (slot 7) on the Shop Floor or his crew badge on The Machine.  15 s with neither tapped, or "Vent It!", vents it with nothing gained or lost (a toast); Calm motion skips it the same way; the Shipping view or an open hunt hides the words and holds their time.  "Pressure!" opens the stage on `document.body`: the stage box keeps 16:9 (wider than tall) or 9:16, as large as fits, centered, the rest in the stage's wall color; the troupe, four smoky glass lanes, the targets, the gauge with its needle drawn in code, and the plaque text on desktop, all placed from mock v0.2's shares (`CONFIG.pressure.layout`).  Arrows rise 2.0 s to their targets; Steamy! (90 ms, gauge -3%), Hiss! (160 ms, -2%), Clank! (missed, +1.5% and a pan crash, the four in turn), a stray tap +0.5%; each arrow of a jump judged alone; the target flash, steam puff, and hit word with the combo.  The gauge starts at 70%, creeps 1.5% a second from beat 1 to the last beat's window, blows at once at 100%; at the last beat under 77.5% VENTED! (+30 s of production, the vent whistle) or BLOWOUT! (-20 s of production, never below zero, the big pan crash, a shake, a dark puff over the gauge), the end card for 2 s.  A saved shuffle bag of the five songs (`s.pressure.bag`, `last`).  Input: lanes are pointer targets (multi-touch), the arrow keys and WASD, real input only; arrow keys and space do not scroll while the stage is open.  Every other event waits while the words or the stage are up (`main.js` shifts Wild Magic, Clone Attack, and the shiny instead of ticking them); production keeps running.  **The song clock:** over http the song is decoded on the AudioContext while the words float and played through `fxBus`, judged on the context's output clock; from disk (or not decoded 6 s after the tap) an `<audio>` element and its `currentTime`; a silent clock if neither plays.  Taps are dated by their event `timeStamp`.  Pause pauses the clock (the stage has its own pause button; `GW.game.togglePause`); a hidden tab pauses the game.  **Rhythm timing:** a new Info tab setting under Sound, -150 to +150 ms (`gnomeworks.rhythmDelay`, per device), shifting the arrows and the judging.  **`js/sfx.js`:** `loadBuffer`, `decoded`, `play`, `oneShot`, `level`, `canFetch`, `clock`.  **Config:** `CONFIG.pressure` holds every number, the song list, the layout, colors, and words.  **Save and Stats:** `s.pressure { bag, due, last }` (older saves get the default); Stats rows "Pressure Spikes vented," "Pressure Spikes blown," "Best Pressure Spike combo."  **Debug:** "Pressure Spike" (the words now) and "Song: N."  `index.html` loads `js/pressure-charts.js` and `js/pressure.js` before `main.js`.  **The smoke test** adds `pressureCheck` (`ONLY=pressure`, its own pass, 1400 x 900 over http and 390 x 844 on touch from disk); screenshots `pressure-desktop.png`, `pressure-phone.png`, `pressure-float-floor-phone.png`, `pressure-float-machine-desktop.png`, `pressure-vented-desktop.png`, `pressure-blowout-phone.png`.

## v0.2.0-draft.120 (2026-12-11)

- Producers P2: the Gnome Engineer, the first of the 1.0 producers (work order `2026-12-11-producers-p2-gnome-engineer`).  **The producer:** `producers` adds `engineer` after the Wizard (Gnome Engineer, "Taps the gauge, turns the wheel, wipes his brow.", 20M, growth 1.15, 7,500 clicks per second, unlock at 12.5M cogs seen, badge `icon_engineer`, Claudia's stand-in).  **His x2 line** (`oneTime`, "Engineer line (P2)", after the Wizard's): Fresh Gaskets 250M, Clean Glass 2.5B, Lucky Rag 30B, Steam Whistle 375B, at 5, 15, 30, and 50 Engineers, each `mult: { producer: 'engineer', x: 2 }`.  No economy code changed: `prodMult` and the Wizard's aura already cover any gnome type.  **His station:** `floor.stations.engineer`, slot 7, `engineer_static` at height 17, no hat spot, and a new part animation, `anim: 'loop', loop: 'engineer_loop'`.  **Loop parts** (`js/ui.js`, `syncLoops`, run every frame): on the Shop Floor, not paused, Calm off, the animated loop shows (`f-loop`, `.looping` hides the stills), started over from its first frame each time it shows again (a new blob URL of the one fetched copy; from disk, the plain file); paused or on another view the rest still; under Calm the rest still with the crew's Calm beat swapping to `engineer_action`.  A purchase that rebuilds the station keeps the running loop.  It never squashes or speeds up with his count.  `CONFIG.floor.loop.engineer_loop` holds its length (5000 ms) and the steam puff (3450 ms).  **The hiss:** `chatter('engineer')` in `js/sfx.js`, two layers of filtered noise about a third of a second long, at the puff of each loop and every 5 s under Calm, through the chatter setting and budget (`noise()` takes `loop: true` so a long sound never runs off the noise buffer).  **Stats:** `engineer` in `SOURCES`, a "Gnome Engineers" row after the Wizards; old saves get `producers.engineer` and `clicks.engineer` as 0 through `migrate`.  **Plates shrink to fit** (`fitPlates`, `CONFIG.floor.plateFit` 0.96): a plate whose text is wider than 96% of it gets a smaller font in proportion; plates that fit keep `plateFont`.  **`tools/pacing.js`** compares without and with the Engineer, runs to Steam Whistle when he exists, and prints the times to his first and each upgrade and his share tables.  **The smoke test** adds `engineerCheck` (`ONLY=engineer`, its own pass, 1400 x 900 and 390 x 844 on touch, served over http): the shop at 12.5M and not before, slot 7 and his plate, the loop showing and starting over (checked in pixels against the rest still), paused and Calm, his line's unlocks and x16, the Stats row, a save from before P2, and every plate's text inside its plate at counts 1 to 999K; screenshots `engineer-floor-*`, `engineer-shop-*`, `engineer-calm-phone.png`.

## v0.2.0-draft.119 (2026-12-10)

- Producers P1: x2 upgrade lines for the Gnome Necromancer, Gnome Cloner, and Matryoshka Gnome (work order `2026-12-10-producers-p1-upgrade-lines`), so the middle gnomes are worth buying beside the Wizard.  Twelve new `oneTime` entries in `js/config.js`, grouped by gnome ahead of the Wizard line, each `mult: { producer, x: 2 }` with `unlock` at 5, 15, 30, and 50 of its gnome: Necromancer (`tinier`) Bone Polish 3K, Spare Arms 30K, Night Shift 400K, Skeleton Crew 5M; Cloner Bigger Vat 150K, Double Batch 1.5M, Copy of a Copy 20M, Clone the Cloner 250M; Matryoshka One More Inside 1.8M, Thinner Shells 18M, Nesting Instinct 220M, Gnomes All the Way Down 2.5B.  No code change: `prodMult` already stacks `mult` upgrades for any gnome type.  The Wizard, the Tiny Gnome, the Warrior, every base price, rate, and growth are unchanged; old saves show the new upgrades as not bought.  New `tools/pacing.js`: a greedy-buyer simulation from a new save to Perpetual Pirouette, before and after the lines (numbers and math read from the game's own files; it changes nothing).  The smoke test adds `linesCheck` (`ONLY=lines`, its own pass, 1400 x 900 and 390 x 844 on touch): each upgrade shows at its count and not one gnome before, all twelve fit their rows beside the Wizard's (lines per name and description printed), each line multiplies its gnome by 16 and moves no other, bought ones leave the shop; screenshots `lines-desktop.png` and `lines-phone.png`.

## v0.2.0-draft.118 (2026-12-10)

- Packing Line, step 3f (still hidden behind `?ship=1`): housekeeping (work order `2026-12-10-packing-line-3f-housekeeping`).  Nothing about how the game plays changes.  **"ELECTRONICS stamp" fits its tile:** a warning stamp can carry `nameSize` (its name's size in % of the tile's width, in place of the usual 15.5, still between .5 and .7 rem); ELECTRONICS has 13, so the one long word sits inside its 77 px tile on a 412 px phone (6 px of room at 412 and 360, 8 at 390).  The other Stickers tiles keep their size.  The tile name's CSS reads `--name-size`.  **The map tag on a phone:** new `CONFIG.shipping.regions.tag.phoneFont` (13 px below `shipping.tallQuery`; desktop stays 15).  At 390 x 844 with the map fitted, Gnohio's tag sits 18 px from the left edge and Gnafrica's 27 px, so neither `tag.at` moved.  **The Info tab:** each `.setting` is its own line (`display: block`), like Calm motion's.  **The smoke test:** a full run on Beast went from 1319 s to 463 s.  `unlockCheck` plays Gnohio's five good shifts once from 0 (1 to 5 of 5) and, after "Reset regions," sets the count to 4 through the save and plays the one shift that opens Gnohio (two fewer shifts per layout).  The desktop and phone passes each run as three groups side by side (`GROUPS`), each on its own page after its own basic run; every check runs as before.  Each main pass prints its seconds per check.  New checks: the map tag's size on each layout and its 16 px edge gap on the phone (`unlockCheck`, both tags), and every Stickers name inside its tile, line by line (`tabsCheck`, 412, 390, and 1280).

## v0.2.0-draft.117 (2026-12-10)

- Packing Line, step 3e (still hidden behind `?ship=1`): the real Gnafrica unlock (work order `2026-12-10-packing-line-3e-gnafrica-real-unlock`).  **The count since the last unlock:** new save field `goodSinceUnlock`, the good shifts since the last region opened.  Each good shift adds 1 to it and to the all-time `goodShifts` (kept for stats).  `GW.regions.progress()` (`next()`), the card's good shift line, the map viewer's tag, and `afterGoodShift()` read it.  A real unlock and the debug bar's "Unlock next region" set it to 0.  **Old saves** (`migrate`, field missing): at 1 region it starts at the all-time `goodShifts`, so a save at 7 still opens Gnohio on its next good shift; at 2 or more it starts at 0.  **Gnafrica:** `regions.goodShiftsFor` adds `gnafrica: 5`.  The good shift that brings the count to 5 at 2 regions opens Gnafrica: the save goes to 3 regions and Gnafrica's card shows with its rule page (`gnafrica-cooler`) after the report card closes, as 2e did for Gnohio.  From then on the cooler, multi-item orders, the box pick, the contents screen, and Gnafrica's trucks (3a to 3d.1) are live.  Slanic and later regions have no count.  **The card line** reads "Good shift! ⭐ 3 of 5 for Gnafrica" at 2 regions (the existing `card.good.progress`); "5 of 5 for Gnafrica" measures 244 of 331 px on desktop and 257 of 348 px on the phone.  Plain "Good shift! ⭐" at 3 regions.  **Gnafrica's map tag:** `regions.tag.at.gnafrica` [28, 89], on Gnafrica's open gray desert below its two volcanoes, clear of the Dry Ridge; gone at 3 regions.  **"Reset regions"** is now a full Packing Line region reset (Nathan, 2026-12-10): `regions` 1, `goodShifts` and `goodSinceUnlock` 0, no waiting card, and every tutorial page with a `region` key marked unseen; the factory, Stonks, TNP, `shifts`, the first five tutorial pages, and the settings stay.  Comments in `js/config.js` and `js/regions.js` updated.  The smoke test's `unlockCheck` (both layouts) adds: Gnohio's unlock restarting the count ("1 of 5 for Gnafrica" next, all time kept); "Unlock next region" setting it to 0; "Reset regions" as a full reset, then five good shifts opening Gnohio with its page; old saves at 1 region with 7 and at 2 regions with 12; from 2 regions at 0, five good shifts with a bad shift and a TNP trip between (1 to 5 of 5, the fifth fitting, Gnafrica's card and page after the report card, the count back to 0), Gnafrica's map tag on its spot and on screen (and after a zoom), no tag and a plain line at 3 regions, Gnafrica's driver in the rolls, and an empty bench on the next trip.  `regionCheck`'s "4 good shifts open nothing" sets the new count too, and `warnCheck` puts the count back to 0 before each of its trips, since its many good shifts at 2 regions would now open Gnafrica partway through.  Screenshots `3e-<layout>-*.png`.

## v0.2.0-draft.116 (2026-12-10)

- Packing Line, step 3d.1 (still hidden behind `?ship=1`): players get their own box (work order `2026-12-09-packing-line-3d1-get-your-own-box`, from Nathan's phone test of Gnafrica).  From 3 unlocked regions (`CONFIG.shipping.pack.fetch.from`, with the choice of box on; debug only until 3e) no box comes out on its own: not at the start of a trip, not on an APPROVED stamp, not after a hand-off.  **Getting a box:** a Plain box or Cooler tile from the Packing tab dropped on the empty bench (the box's spot, grown by `fetch.pad`, 25% on each side) puts that box there, open and empty, for the leftmost APPROVED order, with the box's pop-in (none with Calm motion) and the supply pat.  With no APPROVED order waiting, or dropped anywhere else, the tile springs back.  With a box on the bench the drop works as in 3c (swap, the closed box's shake, the same type does nothing).  A box whose order stops being APPROVED still goes away, and an empty open box still moves to the leftmost APPROVED order.  The tutorial's `pack` page is still due on the first box.  **The hint:** while the bench is empty and an APPROVED order waits, the computer's screen glows and a brass tag reads "Get a box from the computer!" (`tips.box`), under the computer on desktop and on the empty bench under the computer and the clipboards on a phone (`layouts.<layout>.boxTag`).  It follows the instructions setting.  The belt's tip waits for a box.  **The rule page** (`gnafrica-cooler`) has the approved new text.  Scoring is unchanged: an APPROVED order with no box handed over scores "Not packed."  With 1 or 2 regions nothing changed.  Test hooks: `GW.ship.fetchOn()`, `wantsBox()`, `wantedBox()`, `benchSpot()`.  The smoke test adds `getBox()` (the Packing tab's box tile dragged onto the bench), used by every check that packs at 3 or more regions (`fleetCheck`, `tabsCheck`, `gnafricaCheck`, `cueCheck`, `multiCheck`, `unlockCheck`, `boxesCheck`); `boxesCheck` adds the 1 and 2 region box after each stamp and hand-off, and at 3 regions no box on its own, the hint and where it sits, the tile springing back, a Plain box and a Cooler from their tiles, and "Not packed" for an order that never got a box.

## v0.2.0-draft.115 (2026-12-09)

- Packing Line, step 3d (still hidden behind `?ship=1`): Gnafrica's rule page, Gnafrica's road lines, and the menus' scroll cue (work order `2026-12-09-packing-line-3d-gnafrica-page-road-lines-scroll-cue`).  **Gnafrica's rule page:** a new tutorial page, `gnafrica-cooler` (`region: 'gnafrica'`), after Gnohio's, with the approved title and words and Claudia's draft alt.  It shows on Gnafrica's unlock card the way Gnohio's does (inline on desktop, after "Next ›" on a phone, per `regions.card.rulePage`) and joins the How to Ship book as its 7th page; a save at 3 regions without it gets it on entering the room.  The real unlock is still off, so only the debug bar's "Unlock next region" reaches it.  Its picture, `assets/tutorial/gnafrica.webp` (480x300, 24 KB), is an open Gnafrica work order for three things beside a close crop of the open cooler with the last item, its "+2," and packing peanuts; `node tools/tutorial-shots.js gnafrica` makes it alone.  **Road lines:** Gnafrica's 21 approved lines from `docs/lore/shipping-log-gnafrica-v0.1.md`, word for word, in `CONFIG.shipping.log.road.gnafrica`; a Gnafrica box draws from them and the general lines, and Gnomerica's and Gnohio's boxes keep theirs.  `docs/lore/shipping-log-v0.1.md` points to the file.  **The scroll cue:** on every menu list (the item menu, every supplies tab, the box contents screen), while it has more below its bottom edge, its last 24 px fade out (a css mask) and a small brass down chevron sits centered on the bottom edge, bobbing 2 px every 1.6 s (still with reduced or Calm motion).  Both go within 2 px of the end and come back on a scroll up; a list that fits shows neither.  Neither catches taps.  It updates on a scroll, a size change, a tab switch, a new tile, an item taken out, and a turned phone.  Numbers in `CONFIG.shipping.pack.scrollCue`.  The smoke test adds `gnafricaCheck` (`ONLY=gnafrica`, both layouts: none at 2 regions, the card and its page from the unlock, the book's 7th page, the road lines against the lore doc, 30 logs per region, a real Gnafrica box's log) and `cueCheck` in the supplies tabs pass (the phone's Rules tab at 3 regions, its end and back, the desktop Rules tab with none, the item menu, a 20-item contents screen, a drag from under the chevron, a ✕ tapped in the faded edge); `packCheck`'s "no chevron on the Rules page" check now skips the scroll cue's chevron.

## v0.2.0-draft.114 (2026-12-09)

- Packing Line, step 3c (still hidden behind `?ship=1`): the cooler, the box row, and "Wrong box" (work order `2026-12-09-packing-line-3c-cooler-and-box-row`).  Everything switches on from 3 unlocked regions, which only the debug bar reaches until 3e; with 1 or 2 regions the Packing Line plays as at draft.113.  **Box types:** new `CONFIG.shipping.pack.boxes`, a list: the plain box (`Plain box`, every region no other type claims) and the cooler (`temp`, `Cooler`, regions `gnafrica` and `gnonmoon`, `from` 3).  Each holds its pictures and every number on its face and in its opening; the plain box's numbers moved there unchanged (`pack.boxOpen`, `boxClosed`, `label`, `mark`, `addr.place`, the `inside` spots, the `stickers` and `warn` slots and sizes, and the badge's size and spot are gone from their old places).  **The cooler on screen:** new game copies `assets/packing/box_temp_closed.webp` and `box_temp_open.webp` (400x400) put the cooler on the plain box's canvas at its width with its own shape, about 6% taller, bottoms level, on the same spot on the bench, in the hand, and on the stack.  Its face follows box face v0.3 (`FACE['temp']`, `L['temp']`): the stamp in the postage corner, FRAGILE and HEAVY at the upper left, SHARP and ELECTRONICS at the lower right, the label 40% of its width, centered 62.5% down.  Open, the supplies stand in its blue cavity and the item picture (with "+N" and its tag) on its cream front.  **The box row:** with more than one reached type the Packing tab shows Plain box and Cooler (their closed pictures) above the supplies, in a row of their own.  A box tile dropped on the open bench box swaps its type with everything kept (items in order, supplies, stickers, warning stamps, the region stamp) and the supply pat; a closed box shakes it off; the same type changes nothing.  The bench box always comes out plain; a handed-over box keeps its type on the stack and in the record.  **Scoring:** "Wrong box" (`score.reasons.wrongBox`, after Missing item) at the region's `wrong` for a GRIP order in the wrong type: a Gnafrica order in a plain box or a cooler on any other region's order.  TNP trips and glitter fakes score as before.  **Rules tab:** "Shipping to Gnafrica?  Use the cooler." with the closed cooler, after the warning stamps line (each type's `rule`).  **Shipping Log:** two packing lines (`boxMissing`, `boxExtra`; lore v0.4).  **Save:** each row of the last shift keeps its `box`; an older save's shipped rows load as plain (`js/state.js`).  Test hooks: `bench().box`, `packed()[i].box`, `GW.ship.testBox()`, `boxTypes()`, `boxChoice()`, `needBox()`.  The smoke test adds `boxesCheck` (`ONLY=boxes`, both layouts); `multiCheck`'s Gnafrica trips and `fleetCheck`'s Gnafrica pass now pack in the cooler, and `tabsCheck` expects 6 rules at 10 regions.

## v0.2.0-draft.113 (2026-12-09)

- Packing Line, step 3b (still hidden behind `?ship=1`): Gnafrica's truck, driver, fake truck, and elf (work order `2026-12-09-packing-line-3b-gnafrica-fleet`).  `CONFIG.shipping.fleet.gnafrica` holds its pictures, the truck's `place` on each layout (wide h 57.25 top 18.93 xTo 74.07, tall h 30.17 top 36.3 xTo 63.42: as long as Gnomerica's, its painted rear and lowest point on the same spots, about 6% taller), the driver's `scale` 1.12 (a draft for Nathan's phone test) and happy `shiftX` 6.52, the fake truck's `fit` (none; 97.8% of the outlines match), and the elf's `scale` 1 and happy `shiftX` 2.6.  With 3 regions unlocked each trip's truck and driver come from Gnomerica, Gnohio, or Gnafrica at random, and "Next truck" steps through all three, then Random.  Gnomerica's and Gnohio's numbers are unchanged, and with 1 or 2 regions nothing changed.  New game copies in `assets/packing/`: `truck_gnafrica`, `truck_fake_gnafrica`, `driver_gnafrica_grumpy` and `_happy`, `elf_gnafrica_grumpy` and `_happy`.  The smoke test's `fleetCheck` runs one region pass for Gnohio and Gnafrica, adds 3 regions (all three trucks, orders from all three on each) and Gnafrica in "Next truck", expects all three at 10 regions, and writes the 3b screenshots.

## v0.2.0-draft.112 (2026-12-09)

- Packing Line, step 3a.1 (still hidden behind `?ship=1`): contents screen and slip polish from Claudia's review of 3a (work order `2026-12-09-packing-line-3a1-contents-and-slip-polish`).  Everything here is from 3 unlocked regions; with 1 or 2 nothing changed.  **The ✕ acts on a tap:** a press on an ✕ is the list's own press (`menuDown`), so it takes the item out on release and only when the pointer moved no more than `slopPx`; a press that moves farther scrolls the list (a finger) or does nothing (a mouse).  The button shows `is-pressed` while held.  Enter and Space still work.  **The phone shows a whole 3-item box:** on the tall layout the contents screen packs tighter (`pack.contents.tall`, set as `--c-*` css variables): a smaller heading and TOP and BOTTOM marks, a slimmer supplies row (24 px pictures), and rows with 2 px padding and 34 px pictures (the ✕ stays 34 px).  A 3-item box fits with no scrolling at 390 x 844 and 412 x 915; 360 x 800 scrolls 11 px.  The wide layout is unchanged.  **Whole slip lines:** a full size slip with more than one ITEM line widens the block into the empty stamp corner of a town-only slip (`slip.multiRight`, 10%), shrinks every line together to the size that puts the widest on one line (never below `itemFont.min`), and a line still too wide breaks inside its name with the count kept on the first word ("25 × Alarm" / "Clock").  One-line slips and the small slip keep their layout.  **"and 2 more":** `fitSlips` now measures the gap on screen, from the lower of the item line's ink and picture to the top of the words' ink, and adds margin until it is `slip.moreGap` (2.5 px), inside the shrink loop, so the small ITEM block still ends above the bottom stripes.  The smoke test's `multiCheck` adds the ✕ press checks (mouse on both layouts, a finger scroll and tap on the phone), the phone fit at 390 x 844 and 412 x 915 (360 x 800 reported), the longest-names slip and a squeezed one, and raises the "and 2 more" check to 2 px.

## v0.2.0-draft.111 (2026-12-09)

- Packing Line, step 3a (still hidden behind `?ship=1`): multi-item orders and the box contents screen, Gnafrica's first order (work order `2026-12-09-packing-line-3a-multi-item-orders`).  Everything switches on from 3 unlocked regions (`pack.multi.from`), which only the debug bar reaches until 3e; with 1 or 2 regions the Packing Line plays as at draft.110.  **Orders:** an order holds `lines` (`[{ item, qty }]`, different items, each at its tag's count from piles the shelf can spare) and keeps its first line as `item` and `qty`.  `orders.lines` sets how many per region: Gnafrica 2 or 3, every other region 1; a place that can spare fewer gives what it can.  Every line's item counts as used on the board.  **The slip:** full size lists every ITEM line, and a block of several lines shrinks together to end above `slip.itemFont.bottom`; the board's small slip shows the first line and "and 2 more" (`slip.more`, `moreFont`, at least `moreGap` px below the line).  The spoken label names every line.  **The box:** every drop adds (an ordered item at its line's count, any other at its tag's smallest count, never more than the shelf can spare; the same item twice only shakes), in drop order.  The open box shows the last item in with a code-drawn "+N" badge at the picture's top left (`pack.multi.badge`); its spoken label names every item, top first.  **The box contents screen:** a tap on the picture (or badge) opens a third menu on the supply drawer frame, in the menus' place: "In the box," every item TOP to BOTTOM with its picture, count, tag, and a ✕ that takes it out, the inside supplies under the list, words in `pack.contents`.  It opens and closes like the menus (one at a time, a tap outside or Escape), and the last item out closes it and leaves the box open and empty.  A tap elsewhere on the box still closes it.  **Scoring:** "Missing item" (new, after Wrong item) when only part of the order is in the box, "Wrong item" when none is; extras on an otherwise right box score a check with the gray note "Extras in the box" and `score.extras` (1) less.  Bubble wrap, FRAGILE, HEAVY, SHARP, and ELECTRONICS follow every item in the box, extras included.  Gnafrica scores 15 and 3.  Shipping takes every item's count off the shelf.  **Card and log:** the item line reads "50 × Socks +2" with the first item's picture; the saved last shift keeps every line (`lines`; old one-item rows load as one line); the log's packing lines follow every item, `many` names the largest line, "Missing item" ends like Wrong item, and a new line for extras (lore v0.3).  Test hooks: `packed()` and `bench()` add `items` in drop order, new `GW.ship.multi()`.  The smoke test adds `multiCheck` (`ONLY=multi`, both layouts).

## v0.2.0-draft.110 (2026-12-09)

- Packing Line, step 2i (still hidden behind `?ship=1`): the supplies menu gets tabs (work order `2026-12-09-packing-line-2i-supplies-menu-tabs`; Claudia's mock option B, approved by Nathan).  **The tabs:** Rules, Packing, Stickers, Stamps (`pack.supplies.sections`), dark wood with the chosen one in the menu's parchment, joined to its page.  One page shows at a time; a section with nothing in it has no tab.  The tab bar sits above the scrolling list, so it never scrolls or starts a drag.  **Rules:** the Packing Rules list under its "Packing Rules" heading, with no chevron or minimizing; it scrolls inside the menu when taller than the window, whatever the instructions setting.  **Packing and Stickers:** today's tiles at today's size.  **Stamps:** five across (`supplies.stampCols`), so all ten regions' stamps fit with no scrolling at 412 x 915 and 390 x 844, every name inside its tile.  A tile is never narrower than `supplies.stampMinPx` (54 px), so a narrower menu gets fewer columns and scrolls: 3 across in the 228 px menu at 1280 x 800, 2 on a sideways phone (Nathan's call, 2026-12-09).  **Opening tab:** Rules the very first time the menu opens (`supplies.seenKey`, the old bar's key, so a player who saw the bar has seen the menu), then Packing while the box is open or there is none, and Stickers once it is closed; a tapped tab stays until the menu closes.  The old "rules minimized" choice is no longer read; `pack.chart.storeKey`, `turnMs`, and `barMinPx` are gone.  New `GW.ship.supplyTab()`.  The smoke test adds `tabsCheck` (`ONLY=tabs`, its own pass: tab order, one page at a time, a hidden empty tab, the opening tab, the Stamps fit, the Rules scroll by finger and wheel, the tab bar never dragging, and drags of peanuts, FRAGILE, SHARP, and a stamp from their tabs, at 412 x 915, 390 x 844, and 1280 x 800), replaces the heading and minimizing checks in `packCheck` and `polishCheck`, and taps a tile's tab before touching it (`toTab()`).

## v0.2.0-draft.109 (2026-12-09)

- Packing Line, step 2h: sideways pages that scroll, and a faster smoke test (work order `2026-12-09-packing-line-2h-sideways-pages-and-faster-smoke-test`).  **Sideways pages:** a How to Ship page or the unlock card taller than the visible screen now scrolls inside its paper frame, by touch or mouse wheel, so "Got it!" (or "Next ›") can always be reached.  `.tut-page` (shared by both) keeps `max-height: 100%` and gains `overflow-y: auto`, `touch-action: pan-y`, `overscroll-behavior: contain`, and a thin scrollbar; as its own scroller it takes a swipe even though its view has `touch-action: none`.  Each page, card step, and card opens at its top.  At 915 x 412 the welcome page has 161 px to scroll and Gnohio's card 350 px.  Where a page fits nothing scrolls: at 412 x 915 and 1280 x 800 the pages and card match draft.108 (a pixel compare differs only in antialiasing, at most a few levels, from the page being its own layer).  The 2g zoom fix still holds (the panel stays inside the visible area).  No new numbers or words.  **The smoke test:** its passes (desktop, phone, calm motion, phone polish, and the new sideways pages) run at the same time, each in its own Chromium; each pass's lines print together under `== <pass> (<seconds> s) ==` when it finishes, the final PROBLEMS list is grouped by pass, and a pass that throws is reported while the others finish.  `ONLY=` works as before and takes `sideways`; `SERIAL=1` runs the passes one after another.  A full run on Beast: 20 min 10 s before (the passes one after another), 11 min 13 s after (the desktop pass, 673 s, sets the time; the phone pass takes 508 s).  New `sidewaysCheck` (`ONLY=sideways`): at 915 x 412 on a touch screen with no zoom, finger swipes on the welcome page (fresh save) and Gnohio's card bring the button on screen and a tap on it works; every book page reaches its button; a mouse wheel scrolls a page; at 412 x 915 and 1280 x 800 no page or card step scrolls and the buttons work.  Screenshots `2h-page-915x412-top`, `-button`, `2h-card-915x412-top`, `-button`.

## v0.2.0-draft.108 (2026-12-09)

- Packing Line, step 2g: phone polish from Nathan's phone test of 2026-12-09 (work order `2026-12-09-packing-line-2g-phone-polish`).  **The sideways sign:** on landscape screens at most 500 px tall with a touch screen (`CONFIG.layout.sideways.maxHeight`; phones held sideways, never portrait, tablets, or desktops) a small yellow construction sign with black and yellow hazard stripes sits over the banner's art between the title and the cog counter: "🚧 Sideways play is under construction.  Turn your phone upright for the best fit." (Claudia's words, approved by Nathan).  It is placed absolutely, so it adds no height, it never covers the counter, and its words shrink on narrow banners (`sideways.font` to `minFont`).  A tap hides it for the visit; it is not saved.  Night dims it like the slips.  **The map viewer on a zoomed page:** while open, the viewer covers `window.visualViewport` and is scaled back by the page's zoom (new `GW.util.screenPanel`), so the map, its tag, and the close button sit inside what the player can see at their usual size, even when the page was pinch-zoomed before the map opened.  Pointer and wheel spots are read in the viewer's own pixels.  Without `visualViewport` it works as before.  **The safety net:** a tap on the dark area around the map closes it (`regions.map.tap`: at most 10 px of movement, within 500 ms); a drag or pinch from there still moves the map, and the rest of a closing press never reaches the room.  **The tutorial page and the unlock card** were cut off the same way on a zoomed page (a 412 px phone at 1.25 zoom showed 330 px; the book's page ran to 396 px and the card's "Got it!" sat below the bottom), so both use `screenPanel` too.  **Gnohio's picture:** `assets/tutorial/gnohio.webp` keeps the open order on the left and now crops close on the box face's lower right: the end of the label and the SHARP stamp at about 40 px wide (was about 12) beside the box's corner (`tools/tutorial-shots.js gnohio`, the crop 6 stamp widths wide).  The smoke test adds `phoneCheck` (`ONLY=phone`): the sign at 915 x 412, 412 x 915, 1280 x 800, and 1024 x 768; the zoomed map, its close button, the dark-area tap and drag at 915 x 412 and 412 x 915; and the book and card on a zoomed 412 x 915 page.  `regionCheck` reopens the viewer after its room-tap check, since that tap now closes it.

## v0.2.0-draft.107 (2026-12-09)

- Packing Line, step 2f (still hidden behind `?ship=1`): warning stamps replace the counted safety stickers (work order `2026-12-09-packing-line-2f-warning-stamps`; Nathan's design change of 2026-12-09, DESIGNS.md "Warning stamps").  **Gone:** the safety sticker count on the slip (label, number, picture, and spoken words), the Safety stickers tile with its badge and minus, the stickers on the box face, "No safety stickers" and "Wrong sticker count", their Packing Rules line, their two log lines, `CONFIG.shipping.pack.safety` and `slip.safety`, and the 16 `assets/packing/safety_*.webp` copies (the masters stay).  A save from before drops their words from its last shift and the old page from its seen pages (`pack.oldSafety`, in `js/state.js`).  **Item marks:** `CONFIG.items` gains `marks` (`sharp`: Poop Knife, Razor, Pushpin, Scissors, Saw, Fork and Knife, Hook, Magical Sword, Diamond Pickaxe; `electronics`: Printer, Battery, Dead Battery, Lightbulb, Plug, Alarm Clock, Control Knobs, Satellite Dish), separate from the packing tag and never shown.  **The stamps:** from 2 unlocked regions (`pack.warn.from`) the Stickers section adds SHARP stamp and ELECTRONICS stamp after FRAGILE and HEAVY.  Like FRAGILE they are free, go on a closed box only (an open box shakes them off), go on once, and stay when the box is reopened.  On the box they sit in the face's lower right at FRAGILE's size and gap, the first in the slot nearest the corner, drawn on top while the box is closed, each with a light stamp thump (`pack.warn.thump`).  **Scoring:** a box whose item is sharp without SHARP scores "No SHARP stamp," and one whose item is electronic without ELECTRONICS "No ELECTRONICS stamp," at the region's `wrong`, after No HEAVY in the main-reason order; extras do nothing.  Heavy items still need only HEAVY.  **Packing Rules:** "Sharp or electronic?  Stamp it SHARP or ELECTRONICS." with both pictures.  **Shipping log:** two new lines, only when true (lore `shipping-log-gnohio-v0.2.md`).  **Gnohio's page:** "New in Gnohio: warning stamps!" with a new picture (an open order for Scissors beside a closed box with SHARP) under a new id, `gnohio-warn`, so a save that saw the old page sees it once.  New art: `assets/packing/warn_sharp.webp` and `warn_electronics.webp`.  The smoke test's `warnCheck` replaces `safetyCheck` (keeping 2c's slip and label fits), `gnohioCheck` adds an old save with safety sticker data, and `ONLY=` takes `warn` in place of `safety`.

## v0.2.0-draft.106 (2026-12-08)

- Packing Line, step 2e (still hidden behind `?ship=1`): the real Gnohio unlock and the progress count (work order `2026-12-08-packing-line-2e-gnohio-real-unlock`).  **The unlock:** `CONFIG.shipping.regions.liveUnlock` is true, and `goodShiftsFor` is now a count per region id, `{ gnohio: 5 }` (no other region has one).  The good shift that brings the save's `goodShifts` to 5 moves the save to 2 regions; Gnohio's unlock card, with its rule page (2d), shows when that shift's report card closes, and a leave that waited for the report card waits for the unlock card too.  The card waits in the save's new `regionCard`, so a game closed with the report card up shows it on the next entry to the room.  A save already at 5 or more opens on its next good shift, never on load; a save at 2 regions stays there.  **The count on the report card:** while Gnohio is locked the good shift line reads "Good shift! ⭐ 3 of 5 for Gnohio" (`card.good.progress`, at `card.good.progressFont`), counting the shift just finished, and "5 of 5" on the shift that opens Gnohio; with nothing left to open it stays "Good shift! ⭐."  The line is saved with the shift, so the clipboard's card shows the same words.  **The tag on the map viewer:** "Gnohio: 3 of 5 good shifts" (`regions.tag`) on Gnohio's gray land while it is locked, moving with the map at its own size; gone at 2 regions.  The wall map in the room has no tag.  "Reset regions" leaves the good shift count alone.  New `GW.regions.goodLine()`, `showPending()`, `progress()`, and `mapTag()`.  The smoke test's new `unlockCheck` plays it through on both layouts, the tutorial check expects "1 of 5 for Gnohio," and the 2d "SHIP TO above the town line" checks need 1 px (Nathan's 2026-12-08 ruling).

## v0.2.0-draft.105 (2026-12-08)

- Packing Line, step 2d (still hidden behind `?ship=1`): Gnohio's rule page on the unlock card, Gnohio's road lines, a real margin for the phone's small slip and label, and the debug bar on a phone (work order `2026-12-08-packing-line-2d-gnohio-page-and-road-lines`).  **The page:** a sixth tutorial page, `gnohio`, after the fakes page, with Claudia's approved words ("New in Gnohio: safety stickers!", the sticker rule and town-only slips with the wall map) and a new room shot, `assets/tutorial/gnohio.webp` (an open slip asking for 7 beside a closed box with 7, made by `node tools/tutorial-shots.js gnohio`).  A page's new `region` key ties it to a region's unlock card.  **On the card:** `CONFIG.shipping.regions.card.rulePage` sets how it shows per layout.  On the wide card it sits inline, under the close-up and postcards (the card grows to 746 px on a 1400 x 900 screen).  On a phone the card alone already fills about 620 of a 390 x 664 screen, so the button reads "Next ›" and one tap swaps the card for the page in the same panel.  "Got it!" closes the card and marks the page seen, so it joins the How to Ship book.  A save already at 2 regions without the page seen gets it once, as an ordinary page, on entering the Shipping view; at 1 region it never shows; `?tutorial=reset` brings it back.  **Road lines:** Gnohio's 16 approved lines (`docs/lore/shipping-log-gnohio-v0.1.md`) are in `CONFIG.shipping.log.road.gnohio`; a Gnohio box draws from them and the general lines, no repeats, as Gnomerica's does.  **The small slip:** SHIP TO keeps at least `slip.shipGap` (3) px above the town line on any slip; on the phone's small slip the block rises up to `slip.shipLift` (1.2% of the slip) toward the red rule and the ITEM block moves down by the rest.  Full size slips are unchanged.  **The label:** each line's clip gets `pack.addr.room` (.45em plus 2.5 px) of room on every side, outside its writing area, so no font cuts a letter; the letters and the shrink-to-fit stay where they were.  **The debug bar** wraps onto as many rows as it needs (3 on a 390 px phone).  The smoke test adds `gnohioCheck` (both layouts), and the 2c slip and label checks now ask for 2 px in place of "more than 0".

## v0.2.0-draft.104 (2026-12-07)

- Packing Line, step 2c (still hidden behind `?ship=1`): safety stickers, Gnohio's rule, and the phone slip and label fixes (work order `2026-12-07-packing-line-2c-safety-stickers`).  **The rule:** from 2 unlocked regions (`CONFIG.shipping.pack.safety.from`), every order from every region asks for 5 to 10 safety stickers (`safety.count`, picked evenly, kept for the trip), printed in the slip's lower right under a red SAFETY STICKERS label with a small sticker, on the board and full size, and in the slip's spoken label.  **The tile:** the Stickers section gets a Safety stickers tile after FRAGILE and HEAVY (three pool stickers overlapped, drawn in code).  A drag onto a closed box puts one on (an open box shakes); then each tap on the tile adds one, up to 10 (past 10, or with no closed box, the tap shakes the box; with none on, a tap only picks the tile up).  A badge shows the count on the bench box, and a minus button (52 x 32 px) peels one off.  **On the box:** each sticker is a random design from the pool of 16 (hazard 03 to 08 and 10 to 19), in rows of 5 in the box face's lower right from the bottom right, under the label, only while the box is closed, kept when it is reopened, with FRAGILE's press and pat.  **Scoring:** the exact count is right; none is "No safety stickers" and any other count "Wrong sticker count", at the region's `wrong`, in the main-reason order after No HEAVY.  **The Packing Rules bar** adds "Safety stickers: exactly as many as the slip says." from 2 regions.  **The shipping log** adds the two approved Gnohio packing lines, each only when true.  **Phone fixes:** the small board slip's SHIP TO has its own space above the town line, and the label's town line keeps its top edge.  **Gnohio's driver** is 1.08 times Gnomerica's height (`fleet.gnohio.driver.scale`; the elf follows).  New art: `assets/packing/safety_03` to `safety_19` (16 files).  The smoke test adds `safetyCheck` (both layouts), the `GW.ship.testLog()` hook, and `ONLY=<checks>` for running single checks while working.

## v0.2.0-draft.103 (2026-12-07)

- Packing Line, step 2b (still hidden behind `?ship=1`): Gnohio's truck, driver, fake truck, and elf, and a driver from any unlocked region (work order `2026-12-07-packing-line-2b-gnohio-fleet`).  **The fleet:** `CONFIG.shipping.truck`, `.driver`, and `.tnp` moved into `CONFIG.shipping.fleet.gnomerica`, every number unchanged (`driver.happyMs` is now `trip.happyMs`).  `fleet.gnohio` holds Gnohio's pictures, the truck's own size and stop on each layout (`truck.place`), the driver's height (`driver.scale` 1.05, a draft for Nathan's test), each happy pose's `shiftX`, the fake truck's `fit`, and the elf's `scale`.  **Each trip's region:** picked evenly from the unlocked regions with a fleet entry; a GRIP trip brings that region's truck and driver, a TNP trip its fake truck and elf.  Orders still come from every unlocked region.  With one region every trip is Gnomerica's, as at draft.102.  **Placement:** the Gnohio truck draws as long as Gnomerica's, with its rear and its lowest point on the same spots, so it stands about 4% taller (wide h 56.16 top 20.02, tall h 29.6 top 36.87).  The driver and elf stand on Gnomerica's feet point; the hand tag rises with a taller driver to keep its gap over the hat.  An elf sent packing saves his region with the card, so the reopened card shows the right elf.  **Debug bar:** "Next truck: <region>" steps the region every trip uses (Random, Gnomerica, Gnohio, Random), and "Next: elf" makes the next trip TNP's.  New game copies in `assets/packing/`: `truck_gnohio`, `truck_fake_gnohio`, `driver_gnohio_grumpy` and `_happy`, `elf_gnohio_grumpy` and `_happy`.  The smoke test checks 1, 2, and 10 regions, the Gnohio placements, hand-offs, and happy poses in both layouts, and writes the 2b screenshots.

## v0.2.0-draft.102 (2026-12-07)

- Packing Line, step 2a (still hidden behind `?ship=1`): orders, stamps, the slip, the label, and scoring follow the unlocked regions (work order `2026-12-07-packing-line-2a-orders-follow-regions`).  **Orders:** each order picks one of the unlocked regions (the save's `regions`, the first that many in `GW.DESTINATIONS.regions`) evenly, skipping any region with no destinations, then a place in it, then its item and count as before; `CONFIG.shipping.orders.region` is gone.  GRIP trips, glitter fakes, and elf trips all use it.  **Stamps:** the supplies menu's Stamps section holds every unlocked region's stamp in the unlock order; `pack.stamps` is gone.  **Town-only slips:** from `slip.townOnlyFrom` (2) unlocked regions, slips show the town only, with no region name, no region stamp corner, and no region in the spoken label, on the board and full size.  **The label:** from the same count, the shipping label's region line names the region of the stamp on the box, blank until a stamp goes on; a different stamp changes it.  **Scoring:** Gnohio scores right 12, wrong 3 (`score.regions.gnohio`); a region with no entry scores as Gnomerica.  A Gnohio box's log draws only the general road lines until 2d.  With one region (every save, since `liveUnlock` stays false) the Packing Line plays as at draft.101; only the debug bar's "Unlock next region" shows any of this.  Drivers, trucks, and the tutorial are unchanged.  New test hook `GW.ship.testDeal()`.  The smoke test checks 1, 2, and 10 regions in both layouts and writes the 2a screenshots (with 4x close-ups of the board and the box).

## v0.2.0-draft.101 (2026-11-23)

- Packing Line, step 1r (still hidden behind `?ship=1`): the wall map, the map viewer, and the region unlock card (work order `2026-11-23-packing-line-1r-wall-map-and-unlock-card`).  New `js/regions.js` (`GW.regions`).  **The save:** `regions`, how many regions are unlocked in the unlock order, 1 for every save, old and new.  **The wall map:** Nathan's clean map (new game copy `assets/packing/wall_map.webp`, 400x231, 50 KB, made with `art.py resize --trim`) fitted inside the room's upper parchment frame on both layouts, with a little parchment all around, just over the room art and under everything else; Night dims it like the slips.  **The map viewer:** a tap on the wall map opens `assets/map/map-state-NN.webp` for the unlocked count in a pop-up on `document.body`, loaded only then.  It opens fitted; a pinch on phones or the wheel on desktop zooms, a drag pans, zoom stops at the picture's full size, and the map can't be dragged off screen.  The close button or Escape closes it, and the room hears nothing while it is open.  **The unlock card:** built like a tutorial page, with "Drivers can now deliver to a new region!" (Nathan's words), the region's name, its close-up, and its three postcards in a slightly fanned stack (a tap brings the next one to the top); "Got it!" needs a real tap after 400 ms.  It fits a 390 x 844 phone with no scrolling (624 px tall).  New game copies of all 30 postcards in `assets/postcards/` (longer side 512 px, `art.py resize --max 512`).  **No real unlock:** `CONFIG.shipping.regions.liveUnlock` is false, so nothing in play unlocks a region; `goodShiftsFor: 5` waits for the Gnohio build.  With `?debug=1` the debug bar has "Unlock next region" (one more, up to 10, and its card) and "Reset regions" (back to 1).  Orders, drivers, stamps, the label, the tutorial, and scoring are unchanged and still Gnomerica only.  `tools/art.py resize` gained `--trim` (crop the clear edges) and `--max` (fit the longer side, never enlarging).  The smoke test's new `regionCheck` covers all of it on both layouts.

## v0.2.0-draft.100 (2026-11-23)

- Calm motion, for desktop too (Alex's request, work order `2026-11-23-calm-motion-setting`).  A new switch in the Info tab's Look section, "Calm motion (gentle animations, like a device set to reduce motion)", off by default and saved in `gnomeworks.calm`, gives any player the gentle motion a device set to reduce motion gets, with no reload.  New `js/motion.js`: `GW.calm()` is true when the device asks for less motion or the switch is on, and every script that read `prefers-reduced-motion` now asks it (`ui.js`, `wild.js`, `clones.js`, `hunt.js`, `shipping.js`; the game report in `main.js` records the device setting, the switch, and the result).  While calm, `<html>` has the `calm` class, set before anything draws, and each of the 15 reduced-motion blocks in `style.css` (17 rules) has a twin under `:where(html.calm)`.  The device still wins: its setting locks the switch on, and the note under the switch reads "Your device is set to reduce motion, so the game uses gentle animations."  Words in `CONFIG.motion`.  The smoke test tries it on desktop (`calmCheck`).

## v0.2.0-draft.99 (2026-11-23)

- Packing Line, step 1q.2 (still hidden behind `?ship=1`): the night bookshelf.  At Night the How to Ship bookshelf shows Nathan's painted night shelf (checklist 39; new game copy `assets/packing/how_to_ship_shelf_night.webp`, 240x149, 16 KB, transparent, trimmed and sized like the day copy) in place of the day shelf dimmed by code, so it matches the room's night lighting.  It is listed with the other night twins in `js/theme.js`, and the room's redraw swaps it with the theme.  The Night brightness filter on the shelf is gone.  Day, the spot, the width, the tap, and the glow are unchanged; the night shelf is fitted by width, so it is about 0.6% taller (0.2 to 0.3 px on screen).  The tutorial pictures stay Day shots.  The smoke test now checks the day shelf at Day and the night shelf at Night, with no filter on it at Night, on both layouts.

## v0.2.0-draft.98 (2026-11-23)

- Packing Line, step 1q.1 (still hidden behind `?ship=1`): the How to Ship bookshelf.  **The shelf:** Nathan's painted bookshelf (checklist 39; new game copy `assets/packing/how_to_ship_shelf.webp`, 240x148, 16 KB, transparent) replaces 1q's brass "How to Ship" tag on both layouts.  It sits on the wall where Nathan's mocks put it (desktop: right of the porthole, above the computer; phone: under the porthole, left of the STONKS screen), at `CONFIG.shipping.tutorial.book.spot` (desktop x 21.5, y 37.1, width 8.5; phone x 10.1, y 31.9, width 18.3, in % of the room).  A tap anywhere on it opens the book, as the tag did.  No words on it; its screen reader name is "How to Ship".  It sits just over the room art and under everything else, and dims with the room at Night.  The `wall` and `top` switch (`book.place`) and the `top` spot are gone.  **The glow:** the shelf glows softly like the clipboards from the moment the book has its first page until the player opens it once (saved as `tutorial.bookOpened`; `?tutorial=reset` clears it too).  It is a tip, so it follows "Show instructions"; steady with reduced motion.  **Good shift:** now every row on the card must be ✔, so approving a glitter fake makes it not a good shift (Claudia's ruling, approved by Nathan).  TNP trips still count neither way.  **Tutorial pictures** remade, so the pack picture shows the shelf.  The smoke test now checks the shelf on both layouts (the art, no words, its name, inside the room, nothing covering it, opening the book), the glow (off before a page, on after the first, off with instructions off, off for good once opened, remembered in the save, back after a reset), and a shift with an approved fake and every real order ✔ not being a good shift.

## v0.2.0-draft.97 (2026-11-23)

- Packing Line, step 1q (still hidden behind `?ship=1`): the tutorial's first five pages.  **Pages:** each shows the first time its thing appears, once per save: "Welcome to the Packing Line!" on entering the Shipping view, "Read and stamp." with the first orders on the board, "Pack the box." with the first box on the bench, "Hand it over." when the first box is closed, and "Watch out for fakes!" at the start of the first shift where fakes can appear (shift 4).  Each is a parchment pop-up over the whole screen with a title, its words (Claudia's, approved by Nathan), a small shot of the real room, and one button, **"Got it!"**.  Only a real tap or Enter closes it, and not in its first 0.4 seconds; taps and keys meant for the room do nothing while it shows.  Pages due together show one after the other.  It fits a 390 x 844 phone with no scrolling.  **The pictures** are made by the new `tools/tutorial-shots.js`, which plays the room in Playwright, crops each shot, and saves it as a 480 x 300 WebP in `assets/tutorial/`.  **Older saves** skip what they have lived through: 1 or more shifts counts pages 1 to 4 as seen, 4 or more counts page 5 too.  `?tutorial=reset` clears the seen pages.  **The How to Ship book:** a small brass button in the room reopens the pages seen so far, one at a time, with Back and Next; unseen pages stay out.  Two spots behind `CONFIG.shipping.tutorial.book.place` for Nathan's pick: `wall` (beside the porthole, near the computer; the default) and `top` (the room's top left corner, under the view buttons).  "Show instructions" still only hides the room's tips.  **Good shift:** a GRIP shift where every real order scores ✔ adds a gold "Good shift! ⭐" tag at the bottom of the report card (kept when the card is reopened), and the save counts `goodShifts`; TNP trips count neither way.  **The 1p glow fix:** the report card that pops up on its own at the end of a shift counts as opening the Report Card clipboard, so after a shift only the Log clipboard glows (and the card's clipboard no longer glows while the truck leaves).  The smoke test checks all of it on both layouts.

## v0.2.0-draft.96 (2026-11-23)

- Packing Line, step 1p (still hidden behind `?ship=1`): faces for the two clipboards.  **The Report Card clipboard** (left) now shows a tiny report card drawn in code on its paper: REPORT CARD on two lines, then three short rows, each a little box with the last shift's ✔ (green) or ✘ (red) for that row and a line.  Before the first shift the boxes are empty.  **The Shipping Log clipboard** (right) shows SHIPPING LOG on two lines, a small red truck drawn in code like the address label's, and three ruled lines.  Titles are bold, in the game's font, as large as the paper allows on both layouts; Night dims the faces with the room.  Sizes and words are in `CONFIG.shipping.clipFace`, and each clipboard's paper is measured into `layouts.<layout>.paper`.  **News glow:** after each shift both clipboards glow softly, breathing, until each is opened once (steady with reduced motion, hidden with "Show instructions" off).  The save's `lastShift.unread` remembers which still glow.  **An approved fake's log** (lore doc v0.2, approved by Nathan): a glitter order APPROVED and packed now gets GRIP's road lines plus one of the two "approved fake" lines in the middle, and ends "Delivered to {town}.  But nobody there ordered it!  A gnome in a jingly hat took it." (`CONFIG.shipping.log.fake`).  Saved rows now carry `fake`.  The smoke test now checks both faces in both layouts (titles, the card's marks against the last shift, the truck and lines), empty boxes before the first shift, both glows after a shift, none with instructions off, each stopping once its clipboard opens and the save remembering it, and an approved fake's box packed, handed over, and ending with its own line.

## v0.2.0-draft.95 (2026-11-23)

- Packing Line, step 1o (still hidden behind `?ship=1`): the shipping label, a smooth drop, and the shipping log.  **The shipping label.**  Every closed box wears the approved address label (checklist 07, new game copy `assets/packing/address_label.webp`, 400x215) in the middle of its face, per box face v0.3: centered, half the box's width, 56% down the box (`CONFIG.shipping.pack.addr`, [50, 54.3, 36.25] in % of the box canvas).  The printer puts it on as the box closes (no drag), and it shows on the bench, in the hand, and on the stack; it hides while the box is open.  Its three ruled lines carry live text in the game's font: the town, the region, and "via GRIP."  A long town shrinks to fit its line.  It draws above the box and below the stickers and the stamp.  **A smooth drop.**  A box handed to the driver now moves to its stack spot in one eased arc (a short rise, then down), changing size and turning to its tilt on the way, then lands with one small settle and the thump, and stops (`pack.hand.drop`).  Reduced motion: a straight slide, no settle.  `pack.slideMs` is gone.  **The clipboards.**  The two clipboards painted under STONKS are buttons once a shift has been scored (`layouts.<layout>.clips`).  The left one opens the last shift's report card again (nothing new is scored).  The right one opens the **Shipping Log**, the work order's parchment (approved as the log page, checklist 36) listing each box shipped last shift with its town, count and item, and ✔ or ✘.  A tap on a box opens its log: about 8 lines with clock times, built as `docs/lore/shipping-log-v0.1.md` says from its lines, copied exactly into `CONFIG.shipping.log`.  An elf's box gets TNP's lines and ends at the North Pole.  A tap or Escape steps back, then closes.  Boxes kept from TNP or never shipped have no log.  **Saving.**  The save gains `lastShift`: the last shift's report card rows and each shipped box's log, made once at the hand-off, so reopening and reloading show the same lines.  Older saves load it as null.  The smoke test now checks the label on every closed box (and hidden on an open one, kept on the stack), the drop's path (no turning back sideways, one turn up to down, ending on its stack spot and still), the clipboards doing nothing before the first shift, both clipboards after a shift, the Escape and tap steps, each log's start and end lines (TNP's too), the same log after a reload, and a pre-1o save.

## v0.2.0-draft.94 (2026-11-23)

- Packing Line, step 1n (still hidden behind `?ship=1`): hand the box to the driver.  **The stamp stops sending.**  The region stamp now lands with its thump and nothing else; the box stays on the bench, so stickers go on before or after the stamp, and a box can be reopened to fix something and closed again (its stamp and stickers hide while it is open and come back when it closes).  A different region's stamp replaces the first.  **Dragging the box.**  A closed box drags with a finger or a mouse, with the menus' feel: a short hold or a move past the slop picks it up, and a plain tap still reopens it.  The box follows the pointer.  **The driver is the drop target** (GRIP's or the elf): his outline, padded (`CONFIG.shipping.pack.hand`, 25% of his width and 8% of his height on each side) so a finger finds him even where the box or the stack covers him, and he glows brighter while the box is over him.  Dropped on him, the box slides to the stack at his feet (the same spot and look as before) with a thump, and the next APPROVED order's box comes out.  Dropped anywhere else, or open, it springs back to the bench (`hand.backMs`, a snap with reduced motion).  Handing over without a stamp or stickers is allowed and scores as before, and pulling the chain with a closed box still on the bench ships it as is, now with its stamp if it has one.  **The tip.**  While a closed box sits on the bench, a brass tag above the driver reads "Hand it to the driver!" (`tips.hand`, draft wording, Claudia; placed by `layouts.<layout>.handTag`) and the driver glows softly, breathing like the other tips (steady with reduced motion).  Both follow "Show instructions."  The computer's glow now waits only for a closed box with no stamp.  **The sent-packing card** line may take two lines instead of shrinking.  `setAsideDelayMs` is gone from the config.  The smoke test now stamps the Breakable box before its FRAGILE and checks the stamp keeps the box on the bench, the driver tip (and its hiding with instructions off), a tap reopening a stamped box, an open box and a box dropped short of the driver springing back, every box handed over by a drag to the driver, and a closed, stamped box left on the bench at the chain shipping with only "No HEAVY".

## v0.2.0-draft.93 (2026-11-23)

- Packing Line, step 1m (still hidden behind `?ship=1`): elf imposters in their fake trucks.  **TNP trips.**  From the fourth shift, each trip has a 25% chance (`CONFIG.shipping.fakes.elfChance`, draft) of being a TNP trip, never more than 2 in a row (`maxTnpInRow`, counted in the save's new `tnpRow`).  A TNP trip is all TNP: Gnomerica's fake truck (red with green splotches and candy-cane wheels) backs in and the elf imposter walks in and waits grumpy.  His slips have no glitter; the elf and truck are the tell.  They are stamped and packed like any slip.  **New art:** `truck_fake_gnomerica` (986x568), `elf_gnomerica_grumpy` (163x400), and `elf_gnomerica_happy` (191x400) in `assets/packing/`.  **Placement:** the pair uses the real pair's numbers on both layouts.  The fake truck's art is the real truck's shape on a slightly different canvas, so it has its own fit (`CONFIG.shipping.tnp.truck.fit`: 1.015 times the height, nudged to line up), and the elf's happy pose has its own `shiftX`.  **Sending him away:** pulling the chain with nothing handed over drops TNP by 5 (`score.elf.sentAway`, draft) and shows a short report card, one green line "TNP driver sent packing!" with the elf in the picture frame.  He stays grumpy and leaves.  **Filling his orders:** each packed box handed to him moves ours down 3 and TNP up 10 (`score.elf.shipped`, drafts), his row reads "Shipped to TNP", the orders not handed over read "Kept from TNP" (✔), the shelf drops for the boxes, and he goes happy.  The leave warning covers TNP trips with the same scoring.  **Not approved (1m v0.2):** a real order never stamped now reads "Not approved", a small hit (−1, `score.notApproved`); one approved but not packed stays "Not packed" (−3).  So a GRIP driver sent away with nothing stamped costs −3 for a full board.  Main-reason order: Approved a fake, Missed a fake, Denied a real order, Not approved, Not packed, then the rest.  Smoke test: a new elf check (both layouts) and the other checks turn elves off.

## v0.2.0-draft.92 (2026-11-23)

- Packing Line, step 1l (still hidden behind `?ship=1`): APPROVED or DENIED, glitter fakes, and TNP's line.  **Stamp it, then pack it.**  The full-size work order now has two stamp buttons in a row under it, APPROVED and DENIED, drawn from the approved stamp art (`stamp-approved-v1.0.svg`, `stamp-denied-v1.0.svg`, new in `assets/packing/`).  A tap slams that stamp onto the slip: it starts big and lands with a BAM (a new code-made sound) and a small jolt, placed as in the approved mock, and the small slip on the board shows it too.  The stamp can be changed until that order's box is packed.  The box on the bench now belongs to the leftmost APPROVED order not yet packed; with none, the bench has no box, and a DENIED order never gets one.  Unstamped slips glow softly on the board (a tip, off with "Show instructions").  The chain is ready once every order is stamped and every APPROVED one is packed.  **Glitter fakes.**  From the player's fourth shift (`shipping.fakes.startShift`), each board has a 30% chance (`fakes.chance`, draft) of carrying one glitter slip: the normal slip under a pastel shimmer with code-drawn sparkles that twinkle (still with reduced motion).  It asks for a normal-looking order from a real town.  **Scoring** (draft amounts in `shipping.score`): "Denied a real order" counts as unfilled; "Caught a fake!" (a fake DENIED) is a right row, ours +5 and TNP −5; "Approved a fake" (packed or not) lifts TNP 10; "Missed a fake" (left unstamped) lifts TNP 5; a perfect shift pulls TNP down 5 more; neither line goes below 0.  **TNP's line.**  The STONKS screen now draws two labeled lines on one scale, GRIP in green and TNP in TNP red, and both tick to their new values when the report card closes.  The card's bottom line reads "Stonks this shift: +N   TNP: +N".  The save gains `tnp`, `tnpHistory`, and `shifts` (completed hand-offs); older saves load with TNP at 0 and their shifts counted from their GRIP history.  **The Packing Rules bar always shows** (Nathan's test of draft.91): titled "Packing Rules", first in the supplies menu, minimized after the first time, whatever the instructions setting.  The smoke test now stamps every order before packing it, checks that DENIED gives no box and changing to APPROVED brings one, the bar with instructions off, a forced fake board scored each way, the TNP line, and a pre-1l save.  It also fixes the shift 2 reason counts it expected ("No peanuts +2" for a Breakable and "+1" for a Heavy).

## v0.2.0-draft.91 (2026-11-23)

- Packing Line, step 1k (still hidden behind `?ship=1`): four polish items.  **The "Packing rules" chart minimizes.**  Its heading bar is now one big tap target with a thin chevron drawn in code at its right end (no font character, no words), pointing down while the chart is minimized and turning to point up while it is open.  The chart is open the first time the supplies menu shows it and minimized from then on, unless the player opens it; the choice is kept in this browser (`gnomeworks.rules`) and survives a reload.  Minimized, it is a single slim bar.  With instructions off it stays hidden, bar and all.  **The rolling door.**  Pulling the chain rolls the closed door up into the roller, revealing the open doorway from the bottom up, before the truck backs in; once the truck has gone, the door rolls back down before the report card shows.  It rattles while it moves (a new code-made sound).  Reduced motion: a short crossfade.  **The view buttons answer.**  A view button tapped after the chain is pulled (or after Send it off) stays lit in its pressed style until the report card closes and the view switches.  **Transparent pictures on the open box.**  The cream card behind the item and its tag is gone; the item, tag, and supply pictures sit straight on the cardboard with a soft dark shadow.  New settings: `shipping.trip` (`doorUpMs`, `doorDownMs`, `doorPad`, `doorCalmMs`, `rattle`) and `shipping.pack.chart` (`storeKey`, `turnMs`, `barMinPx`).  The smoke test now checks the chart open in a fresh browser and minimized after a reload, the bar opening it and the choice kept, and a trip with the door rolling up ahead of the truck and down after it.

## v0.2.0-draft.90 (2026-11-23)

- Packing Line, step 1j (still hidden behind `?ship=1`): the FRAGILE and HEAVY stickers.  The second half of Gnomerica's correct supplies rule, the outside of the box.  The supplies menu has a new **Stickers** section between Packing and Stamps, holding FRAGILE and HEAVY, free and unlimited.  They go on a closed box before its stamp (an open box shakes them off), and adding one twice changes nothing.  They land in the box face's upper left (box face v0.3): the same gap from the face's top and left as the stamp has from its top and right, 8.5% of the box's width each, side by side with a 2% gap, FRAGILE first, tops level with the stamp's top; a box with one sticker uses the first slot.  They show only while the box is closed, drawn solid and on top like the stamp, pressing on with a small jolt and a soft pat (a new sound, softer than the stamp's thump).  Each order's record keeps its stickers, and scoring adds "No FRAGILE" (a Breakable item without it) and "No HEAVY" (a Heavy item without it), following the item actually in the box; extras do nothing.  Main-reason order: Not packed, Wrong item, No peanuts, No bubble wrap, No FRAGILE, No HEAVY, No stamp, Wrong stamp.  The "Packing rules" chart now follows the instructions setting: hidden while "Show instructions" is off.  New art: `sticker_fragile` and `sticker_heavy` in `assets/packing/`, cropped tight like the box face mock.  The smoke test's first shift now always packs a Breakable, a Heavy, and a Soft item with their stickers, checks the sticker shake on an open box, the chart with instructions off, and a Toilet without its HEAVY sticker reading "No HEAVY".

## v0.2.0-draft.89 (2026-11-23)

- Packing Line, step 1i (still hidden behind `?ship=1`): tags shown, peanuts and bubble wrap.  The first half of Gnomerica's correct supplies rule, the inside of the box.  Each junk tile in the item menu shows its packing tag's icon in its top right corner (Breakable, Heavy, or Soft, the approved 15b art; untagged items show none).  The supplies menu opens with a "Packing rules" chart: "Every box: packing peanuts.", "Breakable: bubble wrap and a FRAGILE sticker.", "Heavy: a HEAVY sticker.", "Soft: nothing to worry about!"  Under it a new **Packing** section holds packing peanuts and bubble wrap, free and unlimited, dragged into the open box like junk; adding one twice changes nothing.  The open box shows the item's picture with its tag beside it, and the peanuts and bubble wrap in its opening once added; a closed box shows none of this.  A closed box now shakes off junk and inside supplies, as an open box shakes off a stamp.  Each order's record keeps the supplies that went in, and scoring adds two misses: "No peanuts" (every box) and "No bubble wrap" (a Breakable item).  The report card shows each row's main reason and a count of the rest ("No peanuts +1").  The work order slip shows no tags.  New art: `supply_peanuts`, `supply_bubble_wrap`, and `tag_breakable`, `tag_heavy`, `tag_soft` in `assets/packing/`.  The smoke test now runs a perfect shift with the right supplies and a shift with none, and checks the tile tags, the chart, and the shakes.

## v0.2.0-draft.88 (2026-11-23)

- Packing Line, step 1h (still hidden behind `?ship=1`), from Nathan's test of draft.87: orders ask for a count.  Each work order now asks for a believable number of its item, set by the item's packing tag: Heavy 1 or 2, Breakable 2 to 24, no tag 5 to 150, Soft 25 to 500, only ever as many as the shelf can spare (if none of the tag's numbers fit, everything it can spare).  The slip shows it under ITEM ("500 × Toilet Paper", the count on the line above when the name and picture need the room, and a long name shrinking a little to stay clear of the stamp), and so does each report card row.  The same drag fills the order: the box takes the ordered count of whatever item is dropped in.  Shipping takes only each box's count off the shelf, never below the display copy, so the next shift can still be filled (whole-pile shipping is gone).  Every junk item now carries its packing tag in `CONFIG.items` (`pack`), from the approved table; nothing shows the tags yet.  The smoke test now runs two shifts in a row from a shelf of 40 each, checks every count, and checks a shelf too small for any of the tag's numbers.

## v0.2.0-draft.87 (2026-11-23)

- Packing Line, step 1g (still hidden behind `?ship=1`): the supplies menu and the room's tips.  The computer on the left desk is now a button: a tap opens the supplies menu, built the same way as the item menu (the same place, size, supply drawer frame, scrolling, and drag).  Only one menu is open at a time, and a tap on the other menu's button switches straight to it.  Layer 1's supplies menu has one section, **Stamps**, holding Gnomerica's stamp.  Dragging the stamp onto a closed box stamps it exactly as the tray did (the postage corner, solid, the thump, then the box goes to the stack and the next box comes out).  A stamp dropped on an open box does nothing but give the box a small shake.  A tap on a menu tile only shows it picked up.  The stamp tray beside the box is gone.  The room's tips: at the start of each trip the conveyor glows and a brass tag beside it reads "Tap the belt to fill the box!" until the item menu first opens; the computer's screen glows while a closed box waits for its stamp; and the chain's glow and "Pull to ship!" tag are as before.  All of them follow the instructions setting, whose label now reads "Show instructions (the big signs during events, and the Packing Line's tips)" while the Packing Line shows.  Reduced motion: the glows hold steady and the shake is one small swing.  The smoke test now stamps by dragging from the supplies menu and checks the tips, the menu switch, and a stamp on an open box.

## v0.2.0-draft.86 (2026-11-23)

- Packing Line, step 1f (still hidden behind `?ship=1`): the leave warning and a full GRIP line.  Tapping "The Machine" or "Shop Floor" while the driver waits with orders on the board shows a small parchment pop-up over the room, in the slips' style: "Leave the Packing Line?  This ends the day and sends the truck off as it is."  **Stay**, a tap outside it, or Escape closes it and nothing changes.  **Send it off** runs the same hand-off as pulling the chain (anything unfinished scores "Not packed"), the truck leaves, the report card shows in the room, and the view switches to the one tapped once the card closes.  With the door closed, or a trip with no orders, the player leaves as before.  Tapping a view button after the chain is pulled shows no warning: the trip finishes, the card shows, and the view switches when it closes, so a scored shift's card is never skipped.  The GRIP line now spreads the saved shifts across the STONKS screen's full width, first to last; a single shift is a flat line across at its value.  The smoke test now checks the warning, Stay, Escape, Send it off, and leaving after the pull.

## v0.2.0-draft.85 (2026-11-23)

- Packing Line, step 1e.1 (still hidden behind `?ship=1`), from Nathan's phone test of draft.84: the report card fits the longest names.  In every row the town, the item, and the reason each stay on one line.  A line too long for its row shrinks its own text to fit, never below a floor in `CONFIG.shipping.card.fontMin`, and only past that ends with "...".  Nothing wraps, so the red reason is never pushed into the row's bottom rule.  Checked with "Grit Spit and Fellers", "Fire Extinguisher", and "Wrong stamp" on 360 and 390 px phones and on desktop, Day and Night.  A test hook, `GW.ship.testCard`, shows a card for made-up rows without scoring or saving.

## v0.2.0-draft.84 (2026-11-23)

- Packing Line, step 1e (still hidden behind `?ship=1`): the hand-off, the report card, and the GRIP line.  When every order has a stamped box, the door chain glows and sways gently and a brass tag by its handle reads "Pull to ship!" (no sway with reduced motion).  Pulling the chain hands the boxes to the driver.  Each order is scored: right when the box holds the ordered item and carries the region stamp, wrong for a wrong item, a missing or wrong stamp, or no finished box.  Right orders add Stonks by region (Gnomerica 10), wrong ones take 3 off, and Stonks never drop below 0.  Everything that shipped leaves the shelf, down to the display copy, wrong items included.  After a perfect shift the driver gives a thumbs up before he leaves; otherwise he stays grumpy.  Once the door closes, the report card shows each order's town, the item, a check or a cross, the reason for a cross, and the Stonks for the shift; a tap or Escape closes it.  The STONKS screen on the back wall now shows GRIP, our Stonks, and a green line of the last 10 shifts, which ticks up when the report card closes.  Stonks and the shift history are saved; old saves start at 0.  New art: the happy driver and the report card.  The smoke test now finishes a whole shift.

## v0.2.0-draft.83 (2026-11-23)

- Packing Line, step 1d.2 (still hidden behind `?ship=1`): the region stamp lands small and straight in the box's upper right corner, like postage, following the approved box face layout (mock v0.3).  Its top and right edges sit the same gap in from the top and right of the box's front face.  It is 10% of the box's width (was 44% of the canvas, tilted), with no tilt.  It still lands solid, on top of everything, with the thump.  Only the stamp moved; the shipping label and the other stickers come with later layers.

## v0.2.0-draft.82 (2026-11-23)

- Packing Line, step 1d.1 (still hidden behind `?ship=1`), from Nathan's test of draft.81.  The box label shows only the item's picture, larger, with no count and no name, and only while the box is open and filled.  A closed box, a stamped box, and the boxes on the stack show no label, so a packed box looks like a plain shipped box.  The record for the hand-off still keeps the item and its exact count.  The stamp lands solid at full opacity (no more see-through blend), larger (44% of the box's canvas, was 30%), with a small shadow, and a stamped box draws in front of everything else on the bench, the stack, the tray, and the driver.  The item menu now sits on the approved supply drawer frame (05a): brass corners, wood sides, and the parchment behind the tiles, drawn as a nine-slice so the corners keep their shape on the wide phone strip and the tall desktop panel.  Night dims the frame as it does the slips.  The menu's place, size, scrolling, and dragging are unchanged.  New art: `assets/packing/menu_frame.webp`.

## v0.2.0-draft.81 (2026-11-23)

- Packing Line, step 1d (still hidden behind `?ship=1`): packing and stamping.  Orders are packed one at a time, left to right: the slip being packed is lifted and glows on the board, and packed slips get a green check.  An open cardboard box sits on the bench for the active order.  Tapping the conveyor opens the item menu, tiles like the shelf's (picture, name, count) grouped like the shelf, scrolling inside itself.  Items with more than 1 can be picked up; items at 1 or 0 are greyed out.  A tap outside the menu or Escape closes it.  Dragging a tile onto the open box puts the whole pile in, down to the display copy, and the box shows a label with the item's picture and the count it will ship.  A different item replaces the first, and the menu stays open.  With a mouse a tile picks up as soon as it moves; with a finger, a swipe scrolls the menu, and holding a tile for a moment or carrying it out of the menu picks it up.  A tap closes a filled box (and opens a closed one again).  The stamp tray beside the box then offers Gnomerica's stamp; a tap stamps the box with a thump, it moves to the stack by the truck, and the next order's box appears.  Nothing ships yet: the shelf, the save, and Stonks are unchanged, and closing the door clears the boxes and the record (kept for the hand-off, 1e).  On phones the room holds still: drags in it never scroll, bounce, zoom, or swipe to another view (the view buttons still leave), and the page scrolls the whole room into view when the Shipping view opens.  New art: the plain box, open and closed.  The smoke test now packs all three orders.

## v0.2.0-draft.80 (2026-11-23)

- Packing Line, step 1c-3 (still hidden behind `?ship=1`): the factory rests while the player is in the Shipping view, as if they had stepped away.  No items pop, no shinies, no Wild Magic, no Clone Attack, no hunt, and no factory messages show in the room, and cogs and items hold still.  Anything already running when the player walks in (a shiny, Wild Magic, a Clone Attack warning, a hunt) freezes and hides, and carries on where it left off on the Machine or the Shop Floor.  On leaving the room, the gnomes are paid for the time through the usual welcome-back catch-up (same 8 hour cap; visits under 5 seconds pay nothing, as with any catch-up), shown by the shelf flash.  Closing or reloading the page in the room pays the time once, on the next load.  Pausing in the room pays what is owed so far.  Every future producer and event follows the same rule (`GW.game.resting()` in `main.js`).  The smoke test now checks all of this.

## v0.2.0-draft.79 (2026-11-23)

- Packing Line, step 1c-2 (still hidden behind `?ship=1`): work orders on the order board.  When Gnomerica's driver finishes walking in, up to three work orders pin to the lower parchment frame on the back wall (the lower left frame on desktop, the frame under the STONKS screen on phones), each with a small brass pin.  Each order is a real Gnomerica place asking for one item it buys that the shelf holds more than 1 of (the display copy never ships), and no two orders ask for the same item.  A slip follows the approved mock: Nathan's parchment, red stripes top and bottom, the GRIP mark, WORK ORDER, SHIP TO with the town and its region, ITEM with the item's name and picture, and the region stamp in the lower right corner, drawn larger on the board so it reads at small size.  All text is live, in the game's font.  Tapping a slip opens it full size over the room; any tap or Escape closes it, and nothing else in the room responds while it is open.  With no junk to spare, the board shows one note, "Nothing to ship yet.  Make more junk!"  Orders are not saved: closing the door clears them, and the next trip makes new ones.  On phones the board ends left of the parked truck, so every slip stays in view.  New art: the slip paper, the GRIP mark, and all ten region stamps (`assets/packing/`).

## v0.2.0-draft.78 (2026-11-23)

- Packing Line, step 1b.7 (still hidden behind `?ship=1`), from Nathan's phone mock.  On phones the truck now backs through the doorway into the room, the same way as on desktop: its rear doors and bumper sit in front of the left door frame and the back wall, and only the header and the right side of the frame stay in front of it.  Its size and stopping place are measured from Nathan's mock.  The pull chain moved to the right of the doorway, hanging in front of the truck's wheel, and its top comes out from behind the roller's gear cap, so the spot where the chain meets the roller never moves when it is pulled.  The driver, at full size, stands in front of the bench's right end where the mock has him.  Desktop, the trip's timing, and the door are unchanged.

## v0.2.0-draft.77 (2026-11-22)

- Packing Line, step 1b.6 (still hidden behind `?ship=1`), from Nathan's GIMP mocks.  On desktop the truck now backs through the doorway into the room: its rear doors and bumper sit in front of the left door frame and the back wall, and only the header and the right side of the frame stay in front of it.  Its size and stopping place are measured from Nathan's mock.  The pull chain moved to the right of the doorway, hanging in front of the truck's wheel, and its top comes out from behind the roller's gear cap, which is drawn in front of it, so the spot where the chain meets the roller never moves when it is pulled.  The driver keeps his spot, now standing in front of the parked truck.  On phones, the truck and doorway go back to their draft.75 placement.  The trip's timing and the door are unchanged.

## v0.2.0-draft.76 (2026-11-22)

- Packing Line, step 1b.5 (still hidden behind `?ship=1`), from Nathan's bug report: no more strip of bare concrete between the door frame and the parked truck.  The doorway outline's left edge now sits on the frame's inner edge in both layouts (measured on the Day and Night art), and the truck stops with its rear left corner tucked just behind the frame.  Its height is re-set so its lowest point still rests on the doorway's floor line.  Desktop shows the whole rear; on phones the opening is narrower than the rear, so the right door's outer edge and hinges stay behind the right side of the frame.  Sizes, the trip, the door, the chain, and the driver are unchanged.

## v0.2.0-draft.75 (2026-11-22)

- Packing Line, step 1c-1 (data only, nothing on screen changes): `js/destinations.js` (`GW.DESTINATIONS`) lists the ten regions in unlock order with their stamp colors and symbols, and the 53 places that buy from the factory, each with the item ids it buys.  It is generated from the map's locations file by `node tools/destinations.js`, which takes item names from `js/config.js`, adds the whole Bathroom group to every place (everybody needs a bathroom), and reports any import name that matches no item (none today).  The page loads it right after config; nothing reads it yet.

## v0.2.0-draft.74 (2026-11-22)

- Packing Line, step 1b.4 (still hidden behind `?ship=1`): the driver now waits grumpy (arms crossed, standing), at full size.  On desktop he stands centered in the doorway, just in front of the sill, in front of his truck, clear of the bench, the chain, and the conveyor.  On phones he stands in front of the packing bench's right end, his feet lower than the bench's front legs so he reads as in front of it.  He still walks in from the doorway after the truck settles and back out before it leaves, with the same timings.  `shipping.driverSpot` and the lean spots are gone: each layout has one `driver.at`.  The leaning copy `driver_gnomerica_waiting.webp` is removed (its master stays in `art-masters/`).

## v0.2.0-draft.73 (2026-11-22)

- Packing Line, step 1b.2 (still hidden behind `?ship=1`), from Nathan's review: the driver waits beside the right end of the packing bench with his elbow on its top, in both layouts (`shipping.driverSpot` is now `'bench'`).  The mirrored phone pose is gone.  On phones, the truck and driver are sized to match the desktop room's proportions: the truck is 1.12 times the doorway's height in both (now 76% of draft.72's phone size), and the driver is 2.01 times the bench's height in both (72%).  The desktop chain now hangs from above the top of the room, so its handle sits just above the driver's cap instead of in front of him.  The desktop truck, the trip, and the door are unchanged.

## v0.2.0-draft.72 (2026-11-22)

- Packing Line, step 1b.1 (still hidden behind `?ship=1`), from Nathan's review: the truck now rests on the doorway's floor line, with its lowest point touching the line and nothing hanging below it (wide room: a little smaller, 55% of the room's height instead of 60%).  On phones the truck and the driver are twice as big.  The driver now leans on something, and `shipping.driverSpot` picks where: `'truck'` (the default; his forearm on the truck's rear bumper) or `'bench'` (on the right end of the packing bench).  On phones the `'truck'` spot mirrors him so he leans right onto the truck, because leaning left would put half of him off the screen.  Trip behavior and timing are unchanged.

## v0.2.0-draft.71 (2026-11-22)

- Packing Line, step 1b (still hidden behind `?ship=1`): Gnomerica's truck and driver.  Pulling the chain opens the door, then the red Gnomerica truck backs in from the right and stops with its rear doors filling the doorway, with a small settle bounce.  It shows only through the opening, behind the door frame.  Then the driver walks in from the doorway with a light step bob and waits beside the door.  Pulling the chain again sends him back out, the truck drives off to the right, and the door shows closed.  Chain pulls in the middle of a trip are ignored.  The truck and driver don't respond to taps yet.  Reduced motion keeps the moves and drops the bounce and the bob.  Positions, sizes, the doorway outline, and timings live in `shipping` in config.
- Art tool: `art.py resize` scales a whole picture without cropping it, for art whose canvas has to stay as drawn.

## v0.2.0-draft.70 (2026-11-22)

- Packing Line, step 1a: the Shipping view (hidden from players).  With `?ship=1` in the address, a third view button, "📦 Shipping", opens the shipping room: Mara's room as finished by Nathan, wide above 720px and tall below, Day and Night.  A real tap on the pull chain by the door rolls the door up (the open twin, lined up pixel for pixel), and the next tap closes it.  The chain bounces when pulled and makes a click.  The door starts closed each time the room opens.  Phones can swipe to it.  Taps in the room don't crank the machine.  Without `?ship=1` nothing changes: the button, the swipe, and a saved Shipping view all act as if the view does not exist (`shipping.enabled` in config turns it on for everyone).  Numbers live in `shipping` in config.

## v0.2.0-draft.69 (2026-11-15)

- Smoke test: cancelled image loads no longer count as missing files.
- Phones held sideways get their own layout (Nathan's bug: in landscape the machine was tiny and the clipboard list had almost no room).  The banner slims to a thin strip, the machine fills the height with the next-item gauge and crew beside it, the Shop Floor sizes to fit with its bar underneath, and the clipboard drops its clip and nameplate so the list gets the space.  Applies to any landscape screen 540px tall or less; the numbers live in `layout` in config.

## v0.2.0-draft.68 (2026-11-08)

- Secret game report: on the Info tab, tap the 🔩 next to the version 10 times.  An "Export game report" button appears; it downloads a JSON file and copies it to the clipboard.  The report holds the version, device and screen, cogs, rates by source, tap value, producers, upgrades, collection progress by group, the Megagnome, stats (including anti-clicker catches), what each event is doing and when it's next due, and the full save.  Nothing is sent anywhere.

## v0.2.0-draft.67 (2026-11-08)

- Swipe between views on phones and tablets: swipe left on the machine for the Shop Floor, right to come back.  Views live in a list (`views` in config) so the Packing Line can join as a third view.  Short drags and up-and-down scrolling don't switch.  Mouse dragging on desktop does nothing; the buttons still work everywhere.

## v0.2.0-draft.66 (2026-11-08)

- ON STRIKE was too touchy: Nathan got it from normal clicking after about 50 taps (draft.64's stutter fix made it stricter about steady humans).  It now needs 40 taps within about 1.5% of each other, which only a machine holds.  Taking a Break handles every other clicker.  Tested: a very steady human (4% wobble, 200 taps) gets no strike; a perfect clicker still does.

## v0.2.0-draft.65 (2026-11-08)

- Taking a Break (Nathan's name for it).  After a minute of nonstop gear tapping, a sign swings onto the machine: the gnomes are enjoying a banana and a cup of cocoa.  Taps do nothing until the gear is left alone for 5 seconds, with a "Back to work in 5…" countdown.  Tapping during the break starts the countdown over, so an auto clicker, multi-point ones included, stays on break.  Shinies, Wild Magic, and clones are not affected.  Numbers live in `tap.break`.

## v0.2.0-draft.64 (2026-11-08)

- Auto clicker check hardened: it now judges timing by the middle gap instead of the average, so one browser stutter can't make a clicker look human and lift the strike early.  A clicker that stutters every 25 clicks is caught after 30 taps and stays caught.

## v0.2.0-draft.63 (2026-11-08)

- Auto clicker fix (a playtester ran one).  The tap cap drops from 20 to 12 a second; fast humans, four-finger drummers included, barely touch it.
- The gnomes now spot auto clickers by their metronome timing: over 30 fast taps with nearly identical gaps, the gear stops counting taps, sputters, and an ON STRIKE sign drops onto the machine with a random line ("Gnome Union Rule #1: no robots on the gear").  Uneven timing or a 3-second rest lifts the strike.  Caught taps never make shinies hot.  Numbers live in `tap.robot`; Stats keeps a hidden `robotsCaught` count.

## v0.2.0-draft.62 (2026-11-04)

- The Gnome Wizard has his real gear-framed badge (Nathan's art), replacing the temporary square picture.

## v0.2.0-draft.61 (2026-11-03)

- Hunt prey can have their own size (`size` in `mega.prey`, 1 = normal).  The Shroomturtle runs at 75% and the elk at 85%, so they're harder to hit.

## v0.2.0-draft.60 (2026-11-03)

- Hunt prey fix: the Shroomturtle picture held two creatures (the turtle and the elk), the elk picture was really the Crystal Lizard, and the Crystal Lizard had no picture at all.  Split and renamed so each creature has its own picture, and the elk now faces the right way.  The turtle and elk were cut from the shared sheet, so they're a little softer than the rest; a fresh cut from Mara's original would sharpen them.

## v0.2.0-draft.59 (2026-11-03)

- The Megagnome gives a soft belly jiggle every couple of seconds on the Shop Floor, so he no longer stands frozen while the crew works.  He holds still while chomping and burping, and on devices set to reduce motion.  Timing lives in `floor.anim` (`megaEvery`, `megaJiggle`).

## v0.2.0-draft.58 (2026-11-03)

- The Megagnome goes hatless again; the hats didn't suit him.

## v0.2.0-draft.57 (2026-11-03)

- The Megagnome wears the month's hat (Santa in December), and it stays on his head when he chomps and burps.  The Matryoshka and Wizard stay hatless.

## v0.2.0-draft.56 (2026-11-03)

- Hunt fix: the Banana Monster only appears while you still have at least 3 bolts, so he can always be beaten.  (Nathan met him with one bolt left.)

## v0.2.0-draft.55 (2026-11-03)

- Hunt: the crossbow sits lower and swings from a pivot below the box with a smaller tilt, and the painted arms fade out at the cut edges, so aiming hard left or right no longer shows where the arms end.

## v0.2.0-draft.54 (2026-11-03)

- Version stamps: every CSS and JS link carries the version (`main.js?v=0.2.0-draft.54`), so after a release browsers pull a matching set instead of mixing new and cached files.  `tools/stamp.js` writes them; the smoke test fails if they're stale.
- The hunt opens with a big "Feed the Megagnome!" sign explaining the pull-back and food, and his shop row says "Tap here to go hunting."  Both follow the Info > Look > "Show event instructions" setting.
- **The Megagnome.**  Listed in the shop from the start with his checklist (a Gnome Cloner, the Wild Magic upgrade) and a 100B price, plus a "ready in about..." countdown once the checklist is done.  One per player, events only: he stands on the Shop Floor and spends his food by himself.  During a Clone Attack he waits 4 seconds, then eats a loose clone every 2.5 seconds (the junk comes back).  If you're on the Machine view when clones break loose, he eats them before anyone gets out.  During Wild Magic he snaps up regular spinning items (never the golden one).  Chomp and burp sounds by Nathan; his food shows on his shop icon, crew badge, and the Stats tab.
- **The hunt.**  Tap his shop row to go hunting (every 10 minutes).  A box pops up over the machine: prey runs back and forth, you drag down to pull the crossbow back, sideways to aim, and let go to fire.  5 bolts, each shot costs 5 seconds of production, you can miss.  One hit kills (8 kinds of beast, each with its own color of Mara's goo splat).  Each kill is 1 food, up to 5.  Day and Night forest backdrops.
- **The Banana Monster** (requested by Jarrett's daughter): a rare boss that takes 3 hits, sheds bananas, and bursts into a shower of them for 3 food.  Beating him can drop the new 4th Legendary Treasure, the **Banana Monster Trophy** (25% a time, guaranteed by the 4th boss), which never comes from shinies.
- Hunt voices by Alex: five "UGH!" takes picked at random for kills (never the same twice in a row), a low grunt when the Banana boss is hit, and a choke when he goes down.  "Voices by Alex Gore" is credited in Info.

## v0.2.0-draft.53 (2026-11-02)

- Safety ceiling: cogs, items, clicks, and every other running total stop at 1e300 (`maxNumber` in config), just below where JavaScript numbers break into Infinity.  Nobody is near it (late saves are around 1e10), but a months-long save can never break.

## v0.2.0-draft.52 (2026-11-02)

- Smoother late game.  The gnome math used to roll item drops once per gnome type every frame; now it rolls once for all of them, and the drop tables are built once instead of every roll.  On a save like Nathan's (17M clicks a second) the game math dropped from about 400 ms to about 40 ms per 5 seconds, and the worst frame hitch from about 150 ms to about 40 ms.
- Next-item bar: once items come faster than 2 a second (when the fill was just a blur), it becomes a steady brass ticker that marches at a constant pace.  Slow games keep the real fill.  Tunable as `machine.tickerItemsPerSec`.

## v0.2.0-draft.51 (2026-11-02)

- Stats: the Gnome Wizards' clicks now show (and count toward the total), and a new Events section counts Wild Magic spells, spells fully broken, clones splooshed, and clones that got away.
- Docs pass: new docs/EVENTS.md (every built event) and docs/DESIGNS.md (Megagnome and the hunt, Packing Line, monster info card, Rogue, with what's decided and what's open).  TASKS, ARCHITECTURE, DECISIONS, RECIPES, and both READMEs brought up to date.

## v0.2.0-draft.50 (2026-11-02)

- New setting in Info > Look: "Show event instructions."  On by default.  Turn it off to hide the big Clone Attack signs and the "Drop here!" label (the glowing arrow stays, so you can still find the vat).

## v0.2.0-draft.49 (2026-11-02)

- Clone Attack is easier to understand: a big sign across the top of the Shop Floor stays up for the whole attack ("Clones are stealing your junk!  Grab a clone and drop him in the vat").  While you're holding a clone it turns green and says "Now drop him in the vat!  Let go on the green arrow."  The arrow's "Drop here!" label is bigger and stays on screen on phones.  The pop-up toast at the start is gone, since the sign replaces it.  (Jarrett's playtest: he didn't know where to drop them.)

## v0.2.0-draft.48 (2026-11-02)

- Legendary Treasures: the Diamond Pickaxe and Magical Sword get Mara's painted art in place of their emoji.

## v0.2.0-draft.47 (2026-11-02)

- Night theme.  Info > Look > Theme: Auto (follows your device's dark mode, the default), Day, or Night.  Night swaps in Mara's moonlit art: the banner, the title sign, the machine wall, both Shop Floor layouts, Help Wanted signs, the pause sign, black wood boards, and chalkboard clipboards with dark measuring tools.  Text on the chalkboards is chalk white.  Phones get their own moonlit banner too.
- New page boards: the background wood is a fresh plank set, mirror-tiled so there are no seams at the edges.  The side rails and gnome strip use it too.
- Legendary Treasure: the Purple Underpants are now the Lucky Purple Underpants, in pixel art (kept crisp, never blurred).

## v0.2.0-draft.46 (2026-11-02)

- Clone Attack: 4 clones per attack (was 2), each a different mutant.

## v0.2.0-draft.45 (2026-11-02)

- Clone Attack: the clones' "heh heh" is now a real recorded giggle (recorded for the game by Nathan's daughter), trimmed and leveled.  The code-made giggle stays as a fallback.

## v0.2.0-draft.44 (2026-11-02)

- Clone Attack: a glowing green arrow with "Drop here!" bobs over the vat for the whole attack, marking exactly where to let go.  The drop spot sits higher, so the dangling clone clears the rim and falls in.  The arrow bobs faster while you're carrying a clone.

## v0.2.0-draft.43 (2026-11-02)

- Opening the game straight from disk (index.html on your computer) no longer logs an error trying to load the splash sound; it quietly uses the code-made sploop instead.

## v0.2.0-draft.42 (2026-11-02)

- Clone Attack: the SPLOOSH is now a real recorded splash ("Splash 2" by freesound_community on Pixabay, trimmed to 1.4 seconds, 12 KB).  The code-made sploop stays as a fallback if the file can't load.  Credited in Info.

## v0.2.0-draft.41 (2026-11-02)

- Clone Attack: the drop spot moved up.  Since you hold a clone by the pinching hand, you now drop him with him dangling over the mouth of the vat, not on top of it.  The vat glows green while he's in the right spot.

## v0.2.0-draft.40 (2026-11-02)

- Clone Attack event (prototype).  Needs a Cloner; comes around every few minutes, sooner with more Cloners.  Two escaped clones (from 10 mutant kinds) mill around the Shop Floor, snatch an item off the belt (10% of your stack of it) with a gremlin "heh heh", then run the stairs Donkey Kong style for two laps and escape with it.  Press and hold a clone, drag him into the vat behind the Cloner, and SPLOOSH: the junk comes back plus 10 seconds of production.  Drop him anywhere else and he falls to the floor below and keeps running.  On the Machine view Mara's "Clones are loose in the shop!" sign pops up instead; tap it to jump to the floor.  Ignore it for 20 seconds and the clones give up, taking nothing.  Real pointers only; freezes with Pause or when you leave the floor.
- The Cloner station now has Mara's goop vat behind him.
- New Tiny Monster: the basic slime (normal form), finishing the slime family (draft name: Jellybub).  147 collectibles.
- Fix: the Wild Magic event never started on its own (only from the debug bar).  It now runs on its timer once the upgrade is bought.

## v0.2.0-draft.39 (2026-11-02)

- Desktop: the Collection Shelf is on a clipboard too, matching the shop.  Still 4 items per row.  Its set square and T-square sit flipped from the shop's, so the two boards don't look copy-pasted.  Phones are unchanged (everything already shares one clipboard there).
- Shelf item names shrink to fit their tile on narrow screens, so long monster names like Glimmander show in full instead of being cut off.

## v0.2.0-draft.38 (2026-11-02)

- Wild Magic event (prototype).  Buy the Wild Magic upgrade (10 Wizards, 100M) and every few minutes the Wizards lose control: 6 pieces of junk spin around the machine inside purple swirls.  Tap each one (real taps only) for 8 seconds of production, catch all 6 for a 30-second bonus, and one golden cog swirl pays triple.  The spell fizzles on its own after 9 seconds.  More Wizards make it come around more often.  Freezes with Pause; reduced motion gets glowing, still targets.  Debug bar (?debug=1) has buttons to fire each style.

## v0.2.0-draft.37 (2026-11-02)

- New Warrior Gnome description: "The might of adventure powers the machine."

## v0.2.0-draft.36 (2026-11-02)

- Every junk group grows from 10 to 12 items, so the shelf fills clean 4-by-3 rows on phones and desktop alike.  The desktop shelf now shows 4 per row to match.  New items: Jeans, Coat, Razor, Hair Pick, Clipboard, Printer, Clamp, Hook, Frying Pan, Jar, Teddy Bear, Boomerang, Microscope, Satellite Dish, Pet Rock, and Shopping Cart.  The collection totals 146 (147 with the basic slime in draft.40).
- New doc: docs/INVENTORY.md, the master list of every collectible.

## v0.2.0-draft.35 (2026-11-02)

- New gnome: the Gnome Wizard (Jarrett's idea).  "It is not the cog that turns, but you."  Unlocks at 1M cogs seen, costs 1.6M, clicks 1,400 a second.  On the Shop Floor he flips to his upside-down pose (with its own painted magic) and spins in place, faster the more you own.
- Wizard upgrades: Dizzy Robes, Counter-Clockwise Casting, Tornado Beard, and Perpetual Pirouette (Wizards x2 each, at 5, 15, 30, and 50 Wizards).  Not the Cog, But You (at 25 Wizards): every Wizard makes all other gnomes 1% faster, up to +50%.
- Wizard art and three swirl effects by Mara.  The swirls are saved for spinning items in the Wild Magic event.

## v0.2.0-draft.34 (2026-11-02)

- Shelf labels are easier to read: item names are bright white and bold, counts are pale gold, both with a dark outline.  Group counts are brighter too.

## v0.2.0-draft.33 (2026-11-02)

- The right panel (Shop, Stats, Info) is now a clipboard: Mara's brass clip, wood board, and grid paper, built so the paper repeats seamlessly however long the list gets.  Text on it is dark ink.  A T-square and a set square peek out from behind the top corners.
- Info: the sound note now points to the speaker button next to the tabs.

## v0.2.0-draft.32 (2026-11-02)

- New junk item: Control Knobs, in Questionable Inventions.  Every junk group now has 10 items, and the collection totals 130.

## v0.2.0-draft.31 (2026-11-02)

- Wide screens: when there is room beside the machine, the next-item gauge stands on its left as a tall brass tube that fills from the bottom, and the gnome crew stacks down its right side as badges with counts.  Both used to sit below the machine, out of view on most monitors.  Narrower screens and the Shop Floor view keep the old layout.  Tunable as `layout.railMinWidth`.

## v0.2.0-draft.30 (2026-11-02)

- Wide screens use more of the screen.  The page grows to 1800 px wide, the Collection Shelf column grows to about 420 px (5 items per row), and the Shop column to about 440 px.  Screens 1400 px and narrower look the same as before.
- The desktop banner tops out at 165 px tall on wide screens, trimming a little sky and rooftop so the machine stays in view.

## v0.2.0-draft.29 (2026-11-02)

- The word TAP under the little gear fades out about a minute after the page opens.  The pulsing ring stays as the hint.  Tunable as `tap.labelFadeSeconds` in config.

## v0.2.0-draft.28 (2026-11-02)

- The desktop banner is now the factory-and-sky scene: brighter, calmer, and roomy enough for holiday versions later (Santa in the sky, a dragon on the mountain).  The gnome-and-conveyor strip is kept as a spare.

## v0.2.0-draft.27 (2026-11-02)

- Nathan's reworked banners.  Desktop shows the full gnome-and-conveyor strip, and the header keeps the strip's shape so no heads get cut off.  Phones get a new wide scene with the gnomes peeking out around the logo and the counter.  A factory-and-sky strip is saved as a spare.

## v0.2.0-draft.26 (2026-11-02)

- On phones the logo and the cog counter are centered again, like before.  The phone banner is placeholder art until a version with the gnome off to one side arrives.

## v0.2.0-draft.25 (2026-11-02)

- New header banners by Mara: a gnome industry scene on desktop (gnomes boxing junk off the conveyor) and a gnome with a hand truck on phones.  The header is a bit taller to show them.  Soft shading at the edges keeps the logo and the cog counter readable.
- On phones the logo and the cog counter sit on the right so the gnome stays in view.

## v0.2.0-draft.24 (2026-11-02)

- The cog counter sits at the right end of the banner on desktop, leaving room for a banner picture.  On phones it is a compact centered plate instead of a full-width bar.

## v0.2.0-draft.23 (2026-11-02)

- The pause and sound buttons are now small icon buttons in the right-hand panel, just under the Shop, Stats, and Info tabs, on the same line as the "Gnomes" heading.  They stay put on every tab.  The banner now holds only the title and the cog counter.  On phones the buttons move down with the panel.
- The pause button shows its label as a tooltip ("Pause (P)") and to screen readers.

## v0.2.0-draft.22 (2026-11-02)

* The side panels, the header banner, and the gnome strip use Mara's painted wood planks (darkened for readable text) with brass corner rivets, in place of the old flat gradients.

## v0.2.0-draft.21 (2026-11-02)

Interface cleanup, step 1.

* One button style everywhere: oak buttons with brass trim and rivets that press down when tapped, lit brass when active.  Covers the view toggle, the tabs, pause, sound, resume, and reset.
* Pause and sound use drawn icons, since some systems showed a blank box for the old pause symbol.
* Header: the cog count sits in its own brass-framed plaque.  On phones it gets a full row under the title instead of wrapping awkwardly.
* Shop rows stay readable when you cannot afford them.  A thin brass meter shows how close you are, and rows you can buy glow.
* The gnome strip under the machine is a row of badge chips.
* The "next item" bar looks like a lit brass gauge.
* Fixed an empty message box peeking up from the bottom of the screen.

## v0.2.0-draft.20 (2026-11-02)

* Devices set to reduce motion now see the Shop Floor gnomes switch between their static and action poses (slower, with no squash, stretch, or shake).  Before, they stood completely still.
* The Info tab says when a device is set to reduce motion, which makes "the gnomes don't move" easy to diagnose.

## v0.2.0-draft.19 (2026-11-02)

Documentation and tools.  No gameplay changes.

* New `docs/` folder: environment and commands, architecture, art pipeline, recipes, current tasks, and the decision log, so the project can be picked up cold.
* New `tools/art.py`: the art pipeline used so far (check, cutout, sheet, pair, fit, gear) as one script.
* New `tools/smoke-test.js`: headless desktop and phone test with screenshots.
* `assets/README.md` updated to the current art spec.

## v0.2.0-draft.18 (2026-11-02)

* Gnome badges redrawn with red beards to match the Shop Floor gnomes.

## v0.2.0-draft.17 (2026-11-02)

* Hats are back, with Mara's art.  The gnomes on the Shop Floor wear the hat of the month, and it rides along through the squish and boing.
* Calendar: Valentine (February), Shamrock (March), Bunny (April), Witch (October), Santa (December), and the Classic red hat every other month.
* The Info tab says which hat is in season.  Preview any hat with ?hat=witch (or santa, easter, clover, valentine, classic) on the address.

## v0.2.0-draft.16 (2026-11-02)

* Mara's gear-framed badges for all five gnome types, shown on their shop rows and in the crew strip under the machine.

## v0.2.0-draft.15 (2026-11-02)

Sound effects, all synthesized in code (no sound files, no licenses).

* Tap: a wooden ratchet tick with a brass ping that climbs in pitch while you tap fast.
* Items: hatch clunk and pop, with a sparkle for Uncommon and a chime for Rare.  Quieter on the Shop Floor.
* Shop: a ka-ching when you buy, a dull thunk when you cannot afford it.
* Shinies: a twinkle when one appears (brighter when gold), coins for a Lucky Sprocket, a magic chime for Super Rare, and a fanfare for Legendary.
* Gnome chatter on the Shop Floor: crank squeaks, skeleton clatter, warrior thuds, cloner bloops, and matryoshka pops, capped at about 2 a second.
* Speaker button in the header mutes all game sound.  Effects volume and a gnome chatter switch are in the Info tab.  Settings are saved.
* Sound starts after the first tap, as browsers require.  On iPhones the sounds are marked as ambient so they mix with the player's own music.

## v0.2.0-draft.14 (2026-11-02)

* The training dummy now stands behind the warrior, so his weapon hits in front of it instead of disappearing behind it.

## v0.2.0-draft.13 (2026-11-01)

Layer 2, step 2: squish and boing.

* Every gnome on the Shop Floor squishes down, swaps to Mara's action frame, and boings back up.  Faster gnome types bounce faster (between every 2.2 and every 0.45 seconds).
* The Necromancer's action frame is shifted so he stays put while the summoning cloud rises beside him.
* Warriors carry their current weapon (dagger, sword, hammer, wand, staff, or gnome on a stick), raised in the wind-up and swung forward on the strike.  The training dummy wobbles and a slash flashes on every hit.
* Matryoshka pops open on each bounce (the 3 and 5 doll sets just bounce).
* Animations stop while paused, when the floor is not showing, and for players who turn on reduced motion.

## v0.2.0-draft.12 (2026-11-01)

* New machine wall from Mara with the gearbox, gauges, pipes, and chute painted in.  The gears now sit on its mounts, and the hatch flap opens over its built-in opening.
* Phones get Mara's tall Shop Floor, with bigger gnomes and a vertical layout.  It switches automatically under 720px wide.

## v0.2.0-draft.11 (2026-11-01)

* Bathroom Disasters: Suspicious Pile is out (the Number Twos have that covered), and the Poop Knife is in.  Still Uncommon.

## v0.2.0-draft.10 (2026-11-01)

Layer 2, step 1: the Shop Floor.

* New view toggle above the machine: The Machine or the Shop Floor.  The choice is remembered.
* The Shop Floor uses Mara's three-level workshop.  Each gnome type gets its own station with its count on the brass plate, and empty stations show a HELP WANTED sign.
* Tapping anywhere on the Shop Floor cranks the machine, shinies still appear, and items ride the conveyor belt instead of popping out of the hatch.
* Tiny Gnome station swaps to the two-handed gnome after Double-Handed Cranking.  The Matryoshka station grows into a set of 3 at 10 owned and a set of 5 at 25.
* Tinier Gnomes are now the Gnome Necromancer, raising a skeleton crew.  Same cost, same speed, same save data.
* Two new gnome types: Gnome Cloner (12K cogs, 40 clicks/sec) and Matryoshka Gnome (140K cogs, 260 clicks/sec).  Draft numbers.
* The strip under the machine shows Mara's gnome art instead of the placeholder gnomes.
* Hats are parked for now.  They need to be redrawn to fit the new gnome art.
* Weapons, the training dummy action frame, the slash effect, and all action frames are sliced and in the repo, ready for step 2 (animation).

## v0.2.0-draft.9 (2026-11-01)

* Rarer items are 50% more common, from tester feedback.  Rare machine drops went from 8 to 12 weight (about 7.8% to 11.3% of drops).  Shinies: Super Rare 30% to 45%, Legendary 6% to 9% (gold shinies only).  Lucky Sprockets drop from 64% to 46% of shinies.

## v0.2.0-draft.8 (2026-11-01)

* Filled the monster gaps: Glowbat (Super Rare), Goopamice (Super Rare), and Hexamice (Legendary).  Every family except the slimes now has all four forms, 43 monsters in total.

## v0.2.0-draft.7 (2026-11-01)

* New shelf group, Number Twos: Ploppy (Rare, from the machine), Cogplop and Prizeplop (Super Rare, from shinies), and Goldplop (Legendary, gold shinies only).

## v0.2.0-draft.6 (2026-11-01)

* Shinies now appear every 45 to 120 seconds whether or not you are tapping, and stay for 20 seconds.
* A shiny turns gold ("hot") while you have tapped the gear in the last 30 seconds.  Only hot shinies can be Legendary, and the Legendary guarantee waits for a hot one.
* Shinies pop in with a bounce, and the machine edges flash gold when one appears.

## v0.2.0-draft.5 (2026-11-01)

* Shorter, punnier monster names (9 letters or less).  Families: Tickhop, Hootgear, Magmander, Shroomtle, Zapfox, Potamice, Fluffbat, Pebblem, Bloomlet, Cogsnake, and the slimes.  Every glowing, goopy, and evil form has its own name, like Scowl, Gooconda, and Vampuff.

## v0.2.0-draft.4 (2026-11-01)

* 40 Tiny Monsters from Mara's critter art, in 11 families (Windup Hare, Goggle Owl, Magma Salamander, Shroomshell Tortoise, Volt Fox, Potion Mouse, Fluffbat, Pebble Golem, Bloom Sprout, Cogsnake, and the Slime family).
* Each family is one row on the shelf: normal, glowing, goopy, evil.  Missing forms leave an empty slot.
* New Legendary tier (gold).  Normal monsters are Rare and come out of the machine.  Glowing and Goopy are Super Rare, and Evil monsters plus the three treasures are Legendary.  Super Rare and Legendary only come from popups, claimed by a real tap.
* Popups: 6% Legendary, 30% Super Rare, otherwise a Lucky Sprocket.  A Super Rare or better is guaranteed by the 6th popup, and a Legendary by the 25th.  Popups favor monsters you do not have yet.
* Removed the placeholder Tiny Monster emoji item.

## v0.2.0-draft.3 (2026-11-01)

* 79 junk items from Nathan's curated emoji list, in 8 groups: Laundry and Clothing, Bathroom Disasters, Office Nonsense, Workshop Junk, Kitchen Experiments, Toys and Curiosities, Questionable Inventions, and Absolutely Random.  Two per group are Uncommon.
* Junk uses bundled Twemoji art (CC-BY 4.0, credited in the Info tab), so every device sees the same pictures.  If a picture fails to load, the device emoji shows instead.
* The shelf is grouped now.  Each group folds open or shut and shows found/total, completed groups glow, and new finds get a NEW badge until you look at them.
* Removed the old placeholder items (chips, shirt, trading card).  Testers who already found them keep the count in their save, but they no longer show on the shelf.

## v0.2.0-draft.2 (2026-11-01)

* Mara's Gnomeworks sign is now the title in the header.
* The pause screen uses her blank sign with PAUSED lettered on it.
* Shop name moved into `branding` in `js/config.js`, with a slot for the shop logo once the rebrand is final.

## v0.2.0-draft.1 (2026-11-01)

First art pass, for review.

* Mara's brass gears replace the code-drawn ones.  The gear train is now drive (8 teeth) to a compound gear (12 teeth with a 7 tooth pinion in front) to the big gear (15 teeth), so speeds follow the real tooth counts.
* Mara's tavern wall is the machine backdrop, and her plank texture is the page background.
* The machine is now square to fit the wall art.
* Art is stored as compressed WebP in `assets/gears` and `assets/bg`.

## v0.1.2 (2026-11-01)

* Pause button in the header (or press P).  Freezes gnomes, popups, the play clock, and tapping.
* A paused game stays paused through reloads, and offline progress does not build up while paused.

## v0.1.1 (2026-11-01)

* Game is live on GitHub Pages at https://thetexasjack.github.io/Gnomeworks/
* README updated with the live link.

## v0.1.0 (2026-11-01)

First playable build.  Layer 1: core game with placeholder art.

* The machine: a wall of meshing gears drawn in code.  Tapping anywhere on the machine turns the little gear, and one full turn of the big gear drops an item out of the hatch.
* 12 starter items across Common, Uncommon, Rare, and Super Rare.
* Collection shelf with hidden "???" slots for items not found yet.
* Shop: Tiny Gnomes, Tinier Gnomes, Warrior Gnomes, Brass Knuckles, Faster Gears, Better Gear Ratio, Auto Poker, tiny gnome inventions, Rally Cry, and the warrior weapon ladder up to Gnome on a Stick.
* Rare popups on the side of the machine.  Only a real tap can claim one.  Lucky Sprockets pay cogs, and super rares go on the shelf, with a pity counter so nobody goes forever without one.
* Stats tab showing every click by who clicked it.
* Hat of the month for the gnomes (November: Harvest Hat).
* Saves in the browser every 10 seconds, plus offline progress for up to 8 hours.
* Season number in the config to wipe player saves for a new season.
* Phone and desktop layouts.
* `?debug=1` testing buttons and `?hat=` hat preview.
