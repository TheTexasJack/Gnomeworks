# Work order: Packing Line 3b, Gnafrica's truck, driver, fake truck, and elf (v0.1)

**Status:** Reviewed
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

Built by Claude Code (Opus 5.5) on Nathan's machine, 2026-12-09, as **v0.2.0-draft.113**.  **Build time:** about 22 minutes, 18:47 to 19:09 CST, of which about 17 minutes were the smoke test running (a targeted `ONLY=fleet` run of 2 min 10 s, then the full run of 14 min 35 s, partly while the docs were written).

**Game copies** (`assets/packing/`, commands in `docs/ASSETS.md`):

- `truck_gnafrica` and `truck_fake_gnafrica`: both masters cropped to the same rows (box (0, 86, 1448, 983), the real truck's alpha-over-40 rows, which hold the fake's too), then `art.py resize --height 569`.  569 is Gnohio's detail (560 px for its 883 rows) at Gnafrica's 897 rows.  919x569, 145 and 165 KB.
- `driver_gnafrica_grumpy` (182x400, 38 KB), `driver_gnafrica_happy` (207x400, 40 KB), `elf_gnafrica_grumpy` (158x400, 39 KB), `elf_gnafrica_happy` (192x400, 45 KB): whole canvas at 400 px tall.

**Config:** `CONFIG.shipping.fleet.gnafrica`, shaped like Gnohio's:

- `truck.place`: wide `{ h: 57.25, top: 18.93, xTo: 74.07 }`, tall `{ h: 30.17, top: 36.3, xTo: 63.42 }`.  `xFrom` comes from the layout.
- `driver.scale` 1.12, `happy.shiftX` 6.52.
- `tnp.truck.fit` `{ scale: 1, dx: 0, dy: 0 }`, `tnp.driver.scale` 1, `happy.shiftX` 2.6.

No code changed in `js/shipping.js` or `js/main.js`: 2b's fleet code already rolls from every unlocked region with an entry, and "Next truck" already steps through all of them.

**Placement pass:**

- **Truck:** as long as Gnomerica's (2b's call 1), with its lowest point on the same floor line (wide 76.18, tall 66.47).  Its shape is 1.61 to 1, so it stands about 6% taller than Gnomerica's (2% taller than Gnohio's: 218.5 against 214.3 px on desktop, 200.2 against 196.4 on the phone).  One difference from Gnohio: the Gnafrica art starts 3 px into its 919 px canvas, so `xTo` moves left by that much (wide 74.24 to 74.07, tall 63.7 to 63.42) and the painted rear lands on Gnomerica's stopping spot.  Same doorway and clip.  The smoke test checks the painted rear and the bottom against Gnomerica's within 1.2 px on both layouts.
- **Driver:** on Gnomerica's feet point at 1.12 (136.8 px tall on desktop against Gnohio's 131.9; 170.9 against 164.8 on the phone).  **He fits:** on desktop his hat top sits at 168.5 px of a 382 px room, well under the doorway's header, and on the phone he stands in front of the bench's right end as the others do.  The hand tag rises with him and stays inside the room (top 134.8 px of 382 on desktop, 358.4 of 664 on the phone) with the same gap over his hat.
- **Happy pose:** `shiftX` from the feet (the middle of the lowest 5 to 10% of the art) at 400 px tall, the 2b method.  His happy pose holds the thumb out on his right, so its feet sit 13.5 px left of the grumpy pose's, a bigger shift than the others (6.52); in the screenshots his boots stay put.  Elf 2.6 (5 px).
- **Fake truck:** the two masters share a canvas.  **97.8% of the outlines match with no fit.**  The best small fit found (1 px left and 2 px down on the 569 px copy) reaches only 98.0%, under a pixel on screen, so no fit, as Gnohio's.
- **Elf:** at the driver's height his hat tip sits 2 px of 400 above the driver's hat top (about 0.7 px in the room), so `scale` 1, as for the other elves.
- **Tag, glow, drop area:** they follow his picture (2b's `placeHandTag()`); the smoke test checks the tag's gap for the Gnafrica driver and elf.  Boxes land on the same stack.

**Debug:** with 3 regions "Next truck" reads Gnomerica, Gnohio, Gnafrica, Random.  No new controls.

**Smoke test:** `fleetCheck` now runs one region pass (`regionPass`) for Gnohio at 2 regions and for Gnafrica at 3: truck and driver placed, a box handed to the driver lands on the stack, he goes happy after a perfect (good) shift; the fake truck and elf on the real pair's spot, a box handed to the elf lands on the stack, the elf goes happy.  New at 3 regions: over 40 rolled trips all three regions come and each region's trips have orders from all three; "Next truck" reads Gnomerica, Gnohio, Gnafrica, Random, and held on Gnafrica 20 rolls are all Gnafrica.  At 10 regions only the three with an entry come.  Result: **All clear**, both layouts, targeted and full run (875 s).

**Screenshots** (`tools/out/`, the whole room, the same frame size on each layout): `3b-<wide|tall>-<day|night>-<pose>.png`, with pose `gnafrica-grumpy`, `gnafrica-happy`, `gnafrica-elf-grumpy`, `gnafrica-elf-happy`, and Gnohio's parked pair `gnohio-grumpy` and `gnohio-happy` for comparison: 24 files.  2b's 28 screenshots are written as before.

**Calls for Nathan (my picks are in place):**

- **The truck's rear.**  I moved `xTo` 3 px of art to the left so the painted rear matches Gnomerica's, which is "parks on the same spots" read for the paint.  Left at Gnohio's `xTo`, the rear would sit about 2 px right of the others.
- **The fake truck's fit.**  None (97.8%), since the best fit gains 0.2 points and moves it under a pixel.
- **The driver at 1.12** reads clearly taller than Gnohio's at 1.08 in the screenshots, without crowding the doorway or the tag.  Yours to judge on the phone.
- Nothing else needed a call.

**Release note** (`docs/releases/v0.2.0-draft.113.md`):

```
**Gnomeworks v0.2.0-draft.113** (2026-12-09)
Gnafrica's delivery crew is ready for the Packing Line.  Nothing changes in play yet.

**New**
- Gnafrica's truck, driver, and their TNP look-alikes are parked and placed on desktop and phone.  Once Gnafrica opens, each truck that backs in can come from Gnomerica, Gnohio, or Gnafrica.
- The Gnafrica driver stands a little taller than the drivers before him.
```

## Review (Claudia, 2026-12-09)

Accepted as built.  Pulled draft.113, read the diff (config, six game copies, docs, and the smoke test; no game code, since 2b's fleet code already reads every entry), and ran `ONLY=fleet` in the cloud: **all clear**, 134 s.  The cloud measures the Gnafrica driver 136.8 px tall against Gnohio's 131.9 and the truck 218.5 px against 214.3, with the hand tag inside the room.

- **Screenshots** (made here): both layouts, Day and Night, beside Gnohio's pair.  The Gnafrica truck parks on the same spots and reads as its own truck, the driver reads taller and fits the doorway, the elf's hat meets the driver's hat line, and the happy poses keep their feet.
- **Call 1 (`xTo` moved 3 px so the painted rear lines up): stands.**  The same treatment the lineup has had all along.
- **Call 2 (no fit for the fake truck at 97.8%): stands.**  The best shift moved it under a pixel.
- **Call 3 (1.12):** Nathan judges it on his phone.  Claudia's note: at 0.04 a region, region 10's driver would stand 1.36 times Gnomerica's, so the later regions will likely level off.
- **Release note:** checked against releases/README.md.  New only, 405 characters.  One wording note for Nathan: "TNP look-alikes" names the fake trucks, which players are meant to spot on their own; a line without it is offered in the chat.
