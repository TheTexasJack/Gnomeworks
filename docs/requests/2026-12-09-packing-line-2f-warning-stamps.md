# Work order: Packing Line 2f, warning stamps replace the safety stickers (v0.1)

**Status:** Approved
**Written by:** Claudia, 2026-12-09.  **Approved by:** Nathan, 2026-12-09 ("Approved")
**Model:** Opus 5.5

## Goal

Gnohio's rule changes from a counted pile of safety stickers to two warning stamps that follow the items in the box: **SHARP** for anything sharp, **ELECTRONICS** for anything electronic.  Heavy items keep the HEAVY sticker they already need.  Everything built for the counted stickers in 2c comes out.  Still hidden behind `?ship=1`.

## Nathan's words and decisions (2026-12-09)

- "I think 5 to 10 got misinterpreted.  That was never meant to be the rule, but what could go on a box.  That said, we should set it to be base on the item."
- "I believe these are words the post office adds to boxes.  What if we do them as outline stamps instead of shipping stamps.  A hand bleed blade outline and a lightning bolt.  Simple one color svg."
- Of Claudia's stamp art v0.1: "Those are good.  Even small I can tell.  We are already heading to a messy box by the end (it's the point!).  So these are perfect.  All your drafts approved."
- The approved design, in full: `docs/DESIGNS.md`, "Warning stamps" under Gnohio.  In short: the counted stickers go away; heavy is already covered by HEAVY; from Gnohio on, a box holding something sharp needs SHARP and one holding something electronic needs ELECTRONICS; one of each mark per box; scored like FRAGILE and HEAVY (missing is wrong, extras do nothing); no hint icons, so only obvious items carry the marks.

## Read first

- `CLAUDE.md`, then `docs/DESIGNS.md`: "Warning stamps" and "Gnohio," and the 1j notes on FRAGILE and HEAVY ("Built in 1j").
- The 1j (FRAGILE and HEAVY), 2c (safety stickers, the code this order removes), and 2d (the Gnohio page) orders and their Results.
- The art: `art-masters/packing-line/16b-warning-stamps/` (`stamp-sharp.png`, `stamp-electronics.png`, 512 px renders of the approved SVGs, and its `README.md`).
- `CONFIG.shipping.pack` (`safety`, `stickers`), `CONFIG.shipping.scoring.reasons` and `order`, the log's `safetyRight` and `safetyWrong` lines, the slip's `safety` entry, `CONFIG.shipping.tutorial.pages` (`gnohio`), and `CONFIG.items` in `js/config.js`; `js/shipping.js`; `tools/tutorial-shots.js`.

## Do

1. `git pull` in `/srv/GW/Gnomeworks`.
2. **Take the counted safety stickers out:** the count on the slip (its label, number, picture, and spoken words), the Safety stickers tile with its badge and minus, the stickers on the box face, their scoring ("No safety stickers," "Wrong sticker count"), their Packing Rules line, their two log lines, and the 16 `assets/packing/safety_*.webp` game copies.  A save that still holds safety sticker data loads cleanly and drops it.  The masters in `15-16-hazard-stamps/` stay.
3. **Item marks.**  Each item can carry a list of warning marks (for example `marks: ['sharp']`), separate from its one packing tag (breakable, heavy, soft).  Approved lists:
    - **Sharp:** Poop Knife, Razor, Pushpin, Scissors, Saw, Fork and Knife, Hook, Magical Sword, Diamond Pickaxe.
    - **Electronics:** Printer, Battery, Dead Battery, Lightbulb, Plug, Alarm Clock, Control Knobs, Satellite Dish.
    - No icon shows these marks anywhere: players judge sharp or electronic from the item.
4. **Game copies** of the two stamps with `tools/art.py` from the 512 px PNG masters, the way FRAGILE and HEAVY were made (1j), in `assets/packing/`.  Record sizes and commands in `docs/ASSETS.md`.
5. **The stamps in the supplies menu.**  From 2 unlocked regions (`warn.from: 2` or similar), the Stickers section adds **SHARP stamp** and **ELECTRONICS stamp** tiles after FRAGILE and HEAVY.  They behave like FRAGILE: free and unlimited, onto a closed box only (an open box shakes them off), a second drop changes nothing, and reopening keeps them.  Words in config.
6. **On the box:** in the box face's lower right, side by side at FRAGILE and HEAVY's size and gap (box face v0.3's one-gap rule), drawn on top, showing only while the box is closed.  One stamp alone takes the slot nearest the corner (Claudia's draft, approved by Nathan with this order, 2026-12-09; report it as a call if it reads oddly).  The label may cover them, as the box face allows.  Each goes on with a stamp thump lighter than the region stamp's BAM (Claude Code's pick of sound; numbers in config).
7. **Scoring**, following the items in the box, like FRAGILE and HEAVY: a box holding a sharp item without SHARP scores **"No SHARP stamp,"** and one holding an electronic item without ELECTRONICS scores **"No ELECTRONICS stamp,"** each at the region's `wrong` amount.  Extras do nothing.  Main-reason order: Not packed, Wrong item, No peanuts, No bubble wrap, No FRAGILE, No HEAVY, No SHARP stamp, No ELECTRONICS stamp, No stamp, Wrong stamp.  From 2 regions only.
8. **The Packing Rules bar:** the safety sticker line becomes one line with both stamp pictures (draft words: "Sharp or electronic?  Stamp it SHARP or ELECTRONICS."), from 2 regions, under the bar's usual open and minimize rules.
9. **The shipping log:** the two safety sticker lines are replaced (Claudia's drafts, approved by Nathan with this order, 2026-12-09), from 2 regions:
    - When the box needed a warning stamp and has every one it needs: "The driver saw the warning stamps and carried the box extra carefully."
    - When one is missing: "A warning stamp was missing, so the driver had to guess what was inside."
    - Update `docs/lore/shipping-log-gnohio-v0.1.md` to match (as v0.2).
10. **Gnohio's rule page** (Claudia's draft words, approved by Nathan with this order, 2026-12-09; Claude Code may tighten them for fit, keeping them plain):
    - Title: "New in Gnohio: warning stamps!"
    - Text: "Anything sharp gets the SHARP stamp, and anything electronic gets the ELECTRONICS stamp.  Drag them onto the closed box.  Orders show only the town now, so tap the map on the wall to find its region, and stamp the box for that region."
    - A new picture with `tools/tutorial-shots.js`: an open work order for Scissors beside a closed box with the SHARP stamp on it.  New alt text.
    - The page gets a new id so a save that already saw the safety sticker page sees this one once, the next time the Shipping view opens.  The How to Ship book shows only the new page.
11. Every number and word in `js/config.js`.  Bump `GW.VERSION` to the next draft number, run `node tools/stamp.js`, add a `CHANGELOG.md` entry, update `docs/ARCHITECTURE.md`, `docs/ASSETS.md`, and the art checklist (item 16 replaced by `16b-warning-stamps/`), and write the version's Discord release note in `docs/releases/` (its **Changed** section says the safety stickers became warning stamps, and that a plunger needs none).  Update `tools/smoke-test.js`, replacing the safety sticker checks:
    - With `regions` 1: no SHARP or ELECTRONICS tiles, no new rule line, scoring as today.
    - With `regions` 2: Scissors without SHARP scores "No SHARP stamp" and with it scores right; Battery likewise with ELECTRONICS; Printer needs HEAVY and ELECTRONICS; a Plunger needs neither, and both stamps on it still score right; the stamps sit in the lower right at FRAGILE's size; an open box shakes them off; reopening keeps them.
    - The log's two stamp lines show only when true; a save with old safety sticker data loads cleanly; the new Gnohio page shows once to a save that saw the old one.
    - No `safety_*.webp` file is loaded anywhere.
    - Run the full test.
12. **Screenshots** into `tools/out/`, both layouts, Day, at `regions` 2: the supplies menu's Stickers section with all four tiles, a closed box with SHARP, one with ELECTRONICS, one with both plus FRAGILE or HEAVY and the label, a report card with "No SHARP stamp," and the new Gnohio page.  List them in the Result.
13. In the Result, record how long the build took and how much was the smoke test, and paste the release note.
14. Fill in the Result, set Status to Done, commit, and push.

## Do not

- Change FRAGILE, HEAVY, the region stamps, the slip's town-only layout, or the trucks.
- Add any icon for sharp or electronic items to tiles, the chart, the slip, or the open box.
- Start the supplies menu layout pass or the smoke test speed-up (the housekeeping order).
- Install anything.

## Done when

- With two regions unlocked, sharp and electronic items need their warning stamps, heavy items need only HEAVY, and nothing else about safety stickers remains.
- With one region, the Packing Line plays exactly as it does at draft.106.
- The smoke test passes, the screenshots exist, and the release note is in `docs/releases/`.

## Result (filled in by Claude Code)

