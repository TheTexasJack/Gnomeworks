# Work order: Packing Line 3b, Gnafrica's truck, driver, fake truck, and elf (v0.1)

**Status:** Approved
**Written by:** Claudia, 2026-12-09.  **Approved by:** Nathan, 2026-12-09 ("very good.  good we caught that.  Approved.")
**Model:** Opus 5.5

## Goal

Gnafrica's truck, driver, fake truck, and elf join the fleet, placed on desktop and phone, the same way 2b added Gnohio's.  With 3 regions unlocked, each trip's truck and driver come from Gnomerica, Gnohio, or Gnafrica at random.  The real unlock stays off, so this shows only after the debug bar's "Unlock next region."  Still behind `?ship=1`.

## Nathan's words and decisions

- Gnafrica's design calls (2026-12-09, "all look good."): its truck, driver, fake truck, and elf get a placement pass like 2b, as 3b.  `docs/DESIGNS.md`, "Gnafrica."
- Drivers and their orders (2026-11-23): each trip's driver is random from the unlocked regions, with his own region's truck and look.  "A driver can do jobs for everything unlocked so far."
- Placement (2026-11-22 and 23): each new region's truck and driver gets its own placement pass on desktop and phone.  "Later drivers are slightly taller and each truck has small differences."
- Drivers always arrive grumpy, go happy on a good report card, and show no new pose on a bad one.  Elves follow the same rule.
- The art is approved (production checklist: the Gnafrica truck's terracotta cactus, the Gnafrica driver, and the Gnafrica imposter).

## Read first

- `CLAUDE.md`, then `docs/DESIGNS.md`: "Drivers and their orders," "The driver's moods," and "Gnafrica."
- Work order 2b (`2026-12-07-packing-line-2b-gnohio-fleet.md`): the Result and Claudia's review.  3b follows it step for step.  Its calls stand: the truck keeps Gnomerica's length and parks on the same spots, and "Next truck" stays set until stepped back to Random.  Gnohio's driver height became 1.08 in 2c.
- `CONFIG.shipping.fleet` in `js/config.js` (Gnomerica's and Gnohio's entries) and `fleetDebug`.
- The art masters: `art-masters/packing-line/24-trucks/truck-gnafrica.png`, `25-drivers/driver-gnafrica-grumpy.png` and `-happy.png`, `28-fake-trucks/fake-truck-gnafrica.png`, `29-elf-imposters/elf-gnafrica-grumpy.png` and `-happy.png`.  The waiting poses are not used.

**Claudia's measurements (alpha over 40):** the Gnafrica truck master is 1448 x 1086, art from x 5 to 1445 and y 86 to 982 (1441 x 897, 1.61 to 1), a little taller for its length than Gnohio's (1448 x 883, 1.64 to 1).  The fake Gnafrica truck shares its canvas and nearly lines up (x 8 to 1440, y 86 to 981).  Driver: 427 x 938 (grumpy, art 413 x 918), 490 x 945 (happy).  Elf: 430 x 1086 (grumpy), 522 x 1086 (happy).  Gnohio's grumpy driver, for comparison: 422 x 934 (art 402 x 914).

## Do

1. `git pull` in `/srv/GW/Gnomeworks`.
2. **Game copies** with `tools/art.py`, in `assets/packing/`, the same way 2b made Gnohio's: `truck_gnafrica` and `truck_fake_gnafrica` (clear rows trimmed, at the same detail as Gnohio's), and `driver_gnafrica_grumpy`, `driver_gnafrica_happy`, `elf_gnafrica_grumpy`, `elf_gnafrica_happy` (whole canvas at 400 px tall, so each set keeps one baseline).  Record sizes and commands in `docs/ASSETS.md`.
3. **Gnafrica's fleet entry** in config, shaped like Gnohio's: the truck's picture and its place on each layout, the driver's pictures, `scale`, and happy `shiftX`, the fake truck's picture and `fit`, and the elf's pictures, `scale`, and happy `shiftX`.
4. **Placement pass, desktop and phone, Day and Night:**
    - The Gnafrica truck backs in through the same doorway and clip as the others and parks on the same spots, starting from Gnohio's numbers and adjusting for its shape.  Same length as Gnomerica's, as 2b's call 1.
    - The Gnafrica driver stands where the others do, on the same feet line, slightly taller than Gnohio's: a draft `scale` of 1.12 (Claudia's draft, approved by Nathan with this order; he judges it in his phone test).  Report whether he still fits the doorway and his hand tag on both layouts.
    - The happy pose's feet stand where the grumpy pose's do (`shiftX`, as in 1e).
    - The fake Gnafrica truck draws on the real one's spot (a `fit`).  Report how closely the outlines match.
    - The Gnafrica elf's hat tip reaches the Gnafrica driver's hat top (1m's rule), on the same spot, with his own happy `shiftX`.
    - The "Hand it to the driver!" tag, the driver's glow, and the hand-off target follow the Gnafrica driver and elf.  Boxes still land on the same stack.
    - Anything that will not fit cleanly goes in the Result as a call for Nathan, with your pick.
5. **Debug:** "Next truck" now steps through all three regions with a fleet entry, then Random.  No new controls.
6. Every number in `js/config.js`.  Bump `GW.VERSION` to `v0.2.0-draft.113`, run `node tools/stamp.js`, add a `CHANGELOG.md` entry, update `docs/ARCHITECTURE.md` and `docs/ASSETS.md`, and write the version's Discord release note in `docs/releases/` (a minor note; nothing changes in play yet; no debug tools named).
7. **Smoke test** (extend the fleet pass):
    - With `regions` 3: over 40 rolled trips all three regions appear, and those trips' orders still come from all three.
    - With `regions` 10: trips come only from the three regions with a fleet entry.
    - The Gnafrica truck and driver (grumpy, then happy after a perfect shift), the fake Gnafrica truck, and the Gnafrica elf draw at their placements on both layouts; a box handed to the Gnafrica driver and to the Gnafrica elf lands on the stack.
    - "Next truck" forces Gnafrica.
    - Then the full run.
8. **Screenshots** into `tools/out/`, both layouts, Day and Night: the Gnafrica truck parked with its driver grumpy, then happy; the fake Gnafrica truck with its elf, grumpy and happy; and Gnohio's parked pair in the same frame size for comparison.  List them in the Result.
9. In the Result, record how long the build took and how much was the smoke test, list any call you made (with your pick), and paste the release note.
10. Fill in the Result, set Status to Done, commit, and push.

## Do not

- Change Gnomerica's or Gnohio's numbers.
- Build the cooler or the box row (3c), the rule page or road lines (3d), or the unlock (3e).
- Change orders, slips, scoring, or anything with 1 or 2 regions unlocked.
- Install anything.

## Done when

- With three regions unlocked, trucks and drivers from all three arrive at random, each parked and standing right on both layouts, and TNP trips use the matching fake truck and elf.
- With 1 or 2 regions, the Packing Line plays exactly as at draft.112.
- The smoke test passes, the screenshots exist, and the release note is in `docs/releases/`.

## Result (filled in by Claude Code)
