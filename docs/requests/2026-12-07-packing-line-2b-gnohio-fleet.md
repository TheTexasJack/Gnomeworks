# Work order: Packing Line 2b, Gnohio's truck, driver, fake truck, and elf, and a driver from any unlocked region (v0.1)

**Status:** Reviewed
**Written by:** Claudia, 2026-12-07.  **Approved by:** Nathan, 2026-12-07 ("ok.  Approved.")
**Model:** Opus 5.5

## Goal

Each trip's truck and driver come from one of the unlocked regions, picked at random, and Gnohio's pair, fake truck, and elf join Gnomerica's, placed on desktop and phone.  Orders still come from every unlocked region (2a), whatever the driver's region.  The real unlock stays off, so this shows only after the debug bar's "Unlock next region."  Still hidden behind `?ship=1`.

## Nathan's words and decisions

- Drivers and their orders (2026-11-23): once a region is unlocked, its driver can arrive, each trip's driver is random from the unlocked regions, and each driver comes with his own region's truck and look.  "A driver can do jobs for everything unlocked so far."
- Placement (2026-11-22 and 23): each new region's truck and driver gets its own placement pass on desktop and phone.  "Later drivers are slightly taller and each truck has small differences."
- The box has the stage: packing pieces may cover the driver.
- Drivers always arrive grumpy, go happy on a good report card, and show no new pose on a bad one.  Elves follow the same rule.
- The shipping lane covers all ten regions (2026-12-07): "lets get through all the areas, not just the inner island."

## Read first

- `CLAUDE.md`, then `docs/DESIGNS.md`: "Drivers and their orders," "The driver's moods," and "Work orders and drivers."
- The 1b to 1b.7 orders and Results (how Gnomerica's pair was placed, Nathan's mocks), 1e (the happy pose and its `shiftX`), 1m (the fake truck's `fit` and the elf's `scale`), and 2a.
- The art masters: `art-masters/packing-line/24-trucks/truck-gnohio.png`, `25-drivers/driver-gnohio-grumpy.png` and `-happy.png`, `28-fake-trucks/fake-truck-gnohio.png`, `29-elf-imposters/elf-gnohio-grumpy.png` and `-happy.png`.  `25-drivers/NAMES.md` notes that Gnomerica's driver sheet is a smaller canvas than the others, and that elves stand 15 to 25 percent taller than the drivers on the same canvas.
- `CONFIG.shipping` in `js/config.js`: `layouts.<layout>.truck` and `.driver`, `truck`, `driver`, and `tnp`.

**Claudia's measurements (alpha over 40):** the Gnohio truck master is 1448 x 1086 with clear rows above and below (art from y 83 to 966).  It has the same shape and three-quarter view as Gnomerica's, rear doors on the left, and is a little taller for its length (1448 x 883, 1.64 to 1, against Gnomerica's 1045 x 613, 1.70 to 1).  The fake Gnohio truck shares its canvas and lines up with it (art from y 85 to 964).  Driver: 422 x 934 (grumpy), 468 x 937 (happy).  Elf: 448 x 1086 (grumpy), 508 x 1086 (happy).

## Do

1. `git pull` in `/srv/GW/Gnomeworks`.
2. **Game copies** with `tools/art.py`, in `assets/packing/`: `truck_gnohio` and `truck_fake_gnohio` (clear rows trimmed, at about the same detail as Gnomerica's 560 px tall copy), and `driver_gnohio_grumpy`, `driver_gnohio_happy`, `elf_gnohio_grumpy`, `elf_gnohio_happy` (whole canvas at 400 px tall, as Gnomerica's are, so each set keeps one baseline).  The waiting poses are not used.  Record sizes and commands in `docs/ASSETS.md`.
3. **One fleet entry per region** in config.  Gnomerica's `truck`, `driver`, and `tnp` entries move into a per-region list (for example `shipping.fleet.gnomerica`), every number unchanged.  Gnohio gets its own entry: the truck's picture and its size and stopping place on each layout (relative to the layout's numbers, or its own), the driver's pictures, height, and happy `shiftX`, the fake truck's picture and `fit`, and the elf's pictures, `scale`, and happy `shiftX`.
4. **Each trip's region.**  A trip picks a region at random, evenly, from the unlocked regions that have a fleet entry (Claudia's draft, approved by Nathan with this order, 2026-12-07).  A GRIP trip brings that region's truck and driver.  A TNP trip (1m: 25%, never more than 2 in a row) brings that region's fake truck and elf.  The trip's orders still come from every unlocked region (2a).  With one region unlocked, every trip is Gnomerica's, as today.  Regions 3 to 10 have no fleet entry yet, so they never send a driver until their own passes.
5. **Placement pass, desktop and phone, Day and Night:**
    - The Gnohio truck backs in through the same doorway and clip as Gnomerica's (only the header and the right jamb in front of it), its rear against the doorway the way Gnomerica's sits in Nathan's mocks.  Start from Gnomerica's numbers, adjust for the Gnohio truck's shape, and record the final numbers.
    - The Gnohio driver stands where Gnomerica's does (desktop: in the doorway in front of his truck; phone: in front of the bench's right end), on the same feet line, slightly taller: a draft 1.05 times Gnomerica's height (Claudia's draft, approved by Nathan with this order, 2026-12-07; he judges it in his test).
    - The happy pose's feet stand where the grumpy pose's do (`shiftX`, as in 1e).
    - The fake Gnohio truck draws on the real one's spot (a `fit`, as in 1m).  Report how closely the outlines match.
    - The Gnohio elf's hat tip reaches the Gnohio driver's hat top, the same rule Gnomerica's elf follows (1m), on the same spot, with his own happy `shiftX`.
    - The "Hand it to the driver!" tag, the driver's glow, and the hand-off target (his padded outline) follow the Gnohio driver and elf, including the taller hat.  Boxes still land on the same stack.
    - Anything that will not fit cleanly (the truck's rear at the doorway, the feet line, the tag over the hat) goes in the Result as a call for Nathan, with Claude Code's pick.
6. **Debug controls** (`?debug=1`), words in config, for Nathan's phone test: "Next truck: <region>" cycles the region the next trip uses through the unlocked regions with a fleet entry, then back to "Random"; "Next: elf" makes the next trip a TNP trip whatever the shift count.
7. Every number and word in `js/config.js`.  Bump `GW.VERSION` to the next draft number, run `node tools/stamp.js`, add a `CHANGELOG.md` entry, update `docs/ARCHITECTURE.md` and `docs/ASSETS.md`, and update `tools/smoke-test.js`:
    - With `regions` 1: every trip uses Gnomerica's truck, driver, fake truck, and elf, as today.
    - With `regions` 2: over 40 rolled trips both regions appear, and the orders on those trips still come from both regions.
    - With `regions` 10: trips come only from Gnomerica and Gnohio, the two regions with a fleet entry.
    - The Gnohio truck and driver (grumpy, then happy after a perfect shift), the fake Gnohio truck, and the Gnohio elf draw at their placements on both layouts; a box handed to the Gnohio driver and to the Gnohio elf lands on the stack.
    - The debug controls force the next trip's region and the elf.
    - Run it.
8. **Screenshots** into `tools/out/`, both layouts, Day and Night: the Gnohio truck parked with its driver grumpy, then happy; the fake Gnohio truck with its elf, grumpy and happy; and Gnomerica's parked pair in the same frame size for comparison.  List them in the Result.
9. In the Result, record how long the build took.
10. Fill in the Result, set Status to Done, commit, and push.

## Do not

- Add any other region's truck, driver, fake truck, or elf, or change Gnomerica's placement numbers.
- Change orders, stamps, slips, the label, scoring, the unlock, or the tutorial.
- Fix the 2a layout notes ("SHIP TO" crowding, the label's clipped town line); they go into 2c.
- Install anything.

## Done when

- With two regions unlocked, trucks and drivers from both regions arrive at random, each parked and standing right on both layouts, and TNP trips use the matching fake truck and elf.
- With one region, the Packing Line plays exactly as it does at draft.102.
- The smoke test passes and the screenshots exist.

## Result (filled in by Claude Code)

Built by Claude Code (Opus 5.5) on Nathan's machine, 2026-12-07, as **v0.2.0-draft.103**.  **Build time:** about 30 minutes, 21:25 to 21:55 CST, of which about 20 minutes were the smoke test running (two full runs).

**Game copies** (`assets/packing/`, commands in `docs/ASSETS.md`):

- `truck_gnohio` and `truck_fake_gnohio`: both masters cropped to the same rows (box (0, 83, 1448, 966), the real truck's alpha-over-40 rows, which hold the fake's too), then `art.py resize --height 560`.  918x560, 122 and 135 KB.
- `driver_gnohio_grumpy` (181x400), `driver_gnohio_happy` (200x400), `elf_gnohio_grumpy` (165x400), `elf_gnohio_happy` (187x400): whole canvas at 400 px tall, 35 to 42 KB.

**Config:** `CONFIG.shipping.truck`, `.driver`, and `.tnp` moved into `CONFIG.shipping.fleet.gnomerica`, every number unchanged.  `driver.happyMs` (1300) moved to `trip.happyMs`, since it is the same for every driver.  `fleet.gnohio` holds:

- `truck.place`: wide `{ h: 56.16, top: 20.02 }`, tall `{ h: 29.6, top: 36.87 }`.  `xFrom` and `xTo` come from the layout (Gnomerica's).
- `driver.scale` 1.05 (of the layout's driver height), `happy.shiftX` 1.25.
- `tnp.truck.fit` `{ scale: 1, dx: 0, dy: 0 }`, `tnp.driver.scale` 1, `happy.shiftX` 2.41.

`layouts.<layout>.truck` and `.driver` stay Gnomerica's numbers, unchanged.  `CONFIG.shipping.fleetDebug` holds the debug buttons' words.

**How it works:** `arrive()` rolls the trip's region with `rollFleet()` (evenly from the unlocked regions with a fleet entry) along with `rollTnp()`.  The truck, driver, fake truck, and elf all come from that region's entry.  Orders still come from every unlocked region (2a, untouched).  With one region every trip is Gnomerica's.  Regions 3 to 10 have no entry, so they never send a driver.

**Placement pass:**

- **Truck:** the Gnohio truck draws as long as Gnomerica's (the art's length matches), with its rear on Gnomerica's stopping spot and its lowest point on the same floor line (wide 76.18, tall 66.47).  Its shape is a little taller for its length, so it stands about 4% taller.  Same doorway clip.  In the screenshots its rear sits against the doorway the way Gnomerica's does.  The smoke test checks the rear and the bottom match Gnomerica's within 1.2 px on both layouts.
- **Driver:** on Gnomerica's feet point, 1.05 times his height.  The smoke test checks the feet within 1.2 px and the ratio within 0.01.
- **Happy poses:** `shiftX` measured from the feet (the middle of the lowest 5 to 10% of the art) at 400 px tall.  The same method gives Gnomerica's -3.33 exactly.  Driver 1.25 (his happy feet sit 2.5 px left of his grumpy feet), elf 2.41 (4.5 px).
- **Fake truck:** the two masters share a canvas and line up.  **99.2% of the outlines match with no fit** (better than Gnomerica's 98.8%); a search of small scales and shifts found nothing better.
- **Elf:** at the same height as the Gnohio driver, the elf's hat tip and the driver's hat top sit within 1 px of each other (driver top 4 px, elf top 3 px, of 400), so `scale` 1, the same as Gnomerica's elf.
- **Tag, glow, drop area:** the glow and the padded drop area were already drawn from the driver's picture, so they follow him.  The "Hand it to the driver!" tag now rises by the driver's extra height (`placeHandTag()`), so it keeps Gnomerica's gap over the taller hat.  The smoke test checks the gap matches within 1.2 px for the Gnohio driver and elf.  Boxes land on the same stack.

**Debug controls (`?debug=1`):** "Next truck: Random" steps to Gnomerica, Gnohio, then back to Random.  "Next: elf" turns on ("Next: elf (on)") and makes the next trip TNP's whatever the shift count, then turns itself off.

**Also changed:** an elf sent packing now saves his region with the last shift (`lastShift.fleet`), so the reopened report card shows the right elf.  Older saves have none and show the current trip's elf, which is Gnomerica's at one region.

**Smoke test:** new `fleetCheck`, both layouts.  regions 1: 40 rolled trips all Gnomerica, a real trip and an elf trip show Gnomerica's pictures.  regions 2: over 40 rolled trips both regions come, and the orders dealt on each region's trips come from both regions.  regions 10: 100 rolls only Gnomerica and Gnohio.  The Gnohio truck and driver, fake truck, and elf at their placements (checks above); a box handed to the Gnohio driver and to the Gnohio elf lands on the stack; the driver goes happy after a perfect (good) shift and the elf after a box.  The debug buttons' labels, the held region, and the one-trip elf.  `elfCheck` reads the new config path.  Result: **All clear**, both layouts.

**Screenshots** (`tools/out/`, the whole room, the same frame size for each layout): `2b-<wide|tall>-<day|night>-<pose>.png`, with pose:

- `gnomerica-grumpy`, `gnomerica-happy`: Gnomerica's parked pair, for comparison.
- `gnohio-grumpy`, `gnohio-happy`: the Gnohio truck and driver.
- `gnomerica-elf-grumpy`: Gnomerica's fake truck and elf.
- `gnohio-elf-grumpy`, `gnohio-elf-happy`: the fake Gnohio truck and elf.

28 files: 7 poses, 2 layouts, Day and Night.

**Calls for Nathan (Claude Code's picks are in place):**

- **The truck's size.**  I matched the Gnohio truck's length to Gnomerica's, so it stands about 4% taller.  Matching heights would make it about 4% shorter end to end instead.  Both sit cleanly in the doorway.
- **The driver's height (1.05).**  He is narrower than Gnomerica's driver, so in the room he reads about the same size, not clearly taller.  If you want him to look taller, try 1.08 to 1.10 (`fleet.gnohio.driver.scale`); the tag follows on its own.
- **"Next truck" holds.**  I read it as a setting: the region it names is used for every trip until you step it back to Random, so you can open and close the door again and again on one truck.  "Next: elf" is for one trip only, as the order says.
- Nothing else needed a call: the rear at the doorway, the feet line, and the tag over the hat all fit cleanly on both layouts, Day and Night.


## Review (Claudia, 2026-12-07)

Accepted as built.  Pulled draft.103, read the diff, ran the smoke test in the cloud ("All clear," both layouts), and checked the cloud run's own 2b screenshots, Day and Night, beside Gnomerica's pair.

- The fleet list, the even roll from regions with an entry, the elf's region kept with the last shift, and the hand tag rising with a taller driver all match the order.  The saved elf region was a good catch.
- **Call 1 (truck size): Claude Code's pick stands.**  Same length as Gnomerica's, about 4% taller.  It parks on Gnomerica's spots and reads as its own truck, which fits Nathan's "each truck has small differences."
- **Call 2 (driver height): Claudia's pick is 1.08.**  At 1.05 the Gnohio driver reads the same size as Gnomerica's on both layouts (he is narrower), so "slightly taller" does not show.  1.08 is a one-number change (`fleet.gnohio.driver.scale`); it rides along in 2c if Nathan approves it there.
- **Call 3 ("Next truck" stays set until stepped back to Random): Claude Code's pick stands.**  It makes testing one truck over and over easy.
