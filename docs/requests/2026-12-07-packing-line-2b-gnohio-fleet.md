# Work order: Packing Line 2b, Gnohio's truck, driver, fake truck, and elf, and a driver from any unlocked region (v0.1)

**Status:** Approved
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

