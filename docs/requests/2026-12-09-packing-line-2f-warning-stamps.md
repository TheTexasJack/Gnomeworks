# Work order: Packing Line 2f, warning stamps replace the safety stickers (v0.1)

**Status:** Reviewed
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

Built by Claude Code (Opus 5.5) on Nathan's machine, 2026-12-09, as **v0.2.0-draft.107**.  **Build time:** about 35 minutes, 08:01 to 08:36 CST.  The smoke test took about 26 minutes of that: one targeted run of the new check (`ONLY=warn`, 5.5 minutes, passed the first time) and one full run (20 minutes, 08:14 to 08:34, "All clear").  Coding, art, and docs took the other 9.

**Game copies** (`assets/packing/`, commands in `docs/ASSETS.md`): `warn_sharp` (128x116, 6 KB) and `warn_electronics` (76x128, 4 KB), made with `art.py resize --trim --max 128` from the 512 px PNG masters.  FRAGILE and HEAVY were made with `art.py sheet --keep-shape`, but `sheet` cuts the SHARP stamp's two drops away from the hand (it finds 4 pictures), so `resize --trim` keeps the stamp whole at the same size.  The 16 `safety_*.webp` copies are deleted; the masters in `15-16-hazard-stamps/` stay.  Checklist: 16b added, 16 marked replaced.

**What was built** (numbers and words in `CONFIG.shipping.pack.warn`, `pack.chart`, `score`, `log`, `tutorial.pages`, and `CONFIG.items`):

- **Taken out:** the slip's count (label, number, picture, spoken words), the Safety stickers tile with its badge and minus, the stickers on the box face, both safety reasons, the rule line, both log lines, `pack.safety` and `slip.safety`, and all their CSS.  **Old saves:** `js/state.js` drops a pre-2f save's safety sticker words from its last shift (the two reasons leave each row, a row left with none reads as a check, and the two log lines leave each log), any stray `safety` field, and the old page id `gnohio` from its seen pages (`pack.oldSafety`).
- **Item marks:** `marks: ['sharp']` or `['electronics']` on the 17 approved items, separate from `pack`.  No icon anywhere.
- **The tiles:** from `warn.from: 2`, SHARP stamp and ELECTRONICS stamp after FRAGILE and HEAVY.  Free, closed box only (an open box shakes), a second drop changes nothing, reopening keeps them.
- **On the box:** lower right, on top like FRAGILE, only while closed.  Each draws inside FRAGILE's box (6.16% by 8.5% of the canvas), centered across it and standing on the stamp gap's line (81.04%), so SHARP is about 25 x 22 px and ELECTRONICS 20 x 34 px of the 400 px canvas.  Slots: the corner slot's right edge one stamp gap from the face's right, the second slot FRAGILE's 2% gap to its left.  The label clears them on the plain box.
- **Sound:** `GW.sfx.pat()` with `warn.thump` (150 Hz falling to 80, 0.1 s at 0.18, noise 500 Hz for 0.06 s at 0.12), lighter and shorter than the region stamp's thump (120 to 60 Hz, 0.16 s at 0.28).
- **Scoring:** from 2 regions, "No SHARP stamp" and "No ELECTRONICS stamp" at the region's `wrong`, in the order's main-reason order; extras do nothing.
- **Packing Rules:** "Sharp or electronic?  Stamp it SHARP or ELECTRONICS." with both stamps side by side in the icon space.
- **Log:** `warnRight` and `warnMissing`, Claudia's lines, only when true; lore moved to `docs/lore/shipping-log-gnohio-v0.2.md` (the old lines kept there for the record).
- **Gnohio's page:** id `gnohio-warn`, the approved title and words unchanged (they fit without tightening), new alt text, and a new `assets/tutorial/gnohio.webp` from `tools/tutorial-shots.js gnohio` (an open order for Scissors beside a closed, stamped box with SHARP).  The book shows only the new page.

**Smoke test:** `node tools/smoke-test.js` passes ("All clear", desktop and phone).  The new `warnCheck` replaces `safetyCheck`:

- regions 1: no SHARP or ELECTRONICS tile, 4 rule lines, Scissors with no SHARP scores right (+10).
- regions 2: the Stickers section reads FRAGILE, HEAVY, SHARP stamp, ELECTRONICS stamp; the rule line has both pictures; SHARP onto an open box puts nothing on; onto the closed box it sits in the corner slot at FRAGILE's measured size (checked against FRAGILE itself), a second drop changes nothing, reopening hides it and keeps it, closing shows it again.
- Scoring: Scissors without SHARP "No SHARP stamp", with it right, with neither SHARP nor a region stamp "No SHARP stamp +1"; Battery without ELECTRONICS "No ELECTRONICS stamp", with it right (ELECTRONICS alone in the corner slot); Printer with nothing "No HEAVY +1", with HEAVY only "No ELECTRONICS stamp", with HEAVY, ELECTRONICS, and SHARP right (two stamps side by side, SHARP in the corner, the 2% gap measured); Plunger with neither right, with both right.
- The log's two lines only when true (40 logs per case, and none at 1 region).  No `safety_*` file in `assets/packing`, none named in the code, none loaded.
- 2c's checks kept: SHIP TO over the town at least 1 px (3.64 px at the least), the label's town line at least 2 px (3.50 px), the Gnohio driver at 1.08.
- `gnohioCheck`: a save at 2 regions that saw the old page and holds safety sticker words in its last shift loads cleanly, drops them, gets the new page once on entering, and its book ends on the new page (6 / 6); its report card shows no safety words.  `unlockCheck` and `gnohioCheck` use the new page id; the region checks turn `warn.from` off where they turned `safety.from` off.  `ONLY=` takes `warn` in place of `safety`.

**Screenshots** (`tools/out/`, Day, regions 2; `<l>` is `desktop` or `phone`):

- The Stickers section with all four tiles: `2f-<l>-menu-stickers.png`.
- A closed box with SHARP: `2f-<l>-box-sharp.png` and `-closeup`.
- With ELECTRONICS: `2f-<l>-box-electronics.png` and `-closeup`.
- With SHARP, ELECTRONICS, and HEAVY, under the label: `2f-<l>-box-both.png` and `-closeup`.
- A report card with "No SHARP stamp": `2f-<l>-card-no-sharp.png`.
- The new Gnohio page: `2d-<l>-card.png` (and `-night`; on the phone `2d-phone-card-page.png` after "Next ›"), and the book on it: `2d-<l>-book-warn.png`.
- Also: the board and small slip at the longest town name, and the label close-up (`2f-<l>-board.png`, `-slip-small-closeup`, `-label-closeup`).

**Calls for Nathan (Claude Code's picks are in place):**

1. **The stamps stand on the slot's bottom line** inside FRAGILE's size, so the short SHARP and the tall bolt share a baseline.  Centering them up and down is a one-line CSS change.
2. **One stamp alone uses the corner slot, as the order said; two go in menu order with SHARP in the corner** (mirroring FRAGILE in the upper left).  It reads fine in the close-ups.
3. **An old save's last report card:** a row whose only reason was a safety sticker reason now reads as a check.  The shift's saved "good" mark and score are left as they were.
4. **The new tutorial picture:** at the page's size the SHARP stamp is small (about 12 px) in the box's corner.  It shows, but the order slip reads more clearly than the stamp.  A tighter crop on the box would make the stamp bigger.
5. **The picture's order** comes from a headless page where every Gnohio town buys Scissors, so Rocks Throw asks for 10 Scissors.  Only the screenshot tool does this.

Nothing was installed.  FRAGILE, HEAVY, the region stamps, the town-only slip, and the trucks are unchanged.  With one region nothing from this order shows.

**Release note** (`docs/releases/v0.2.0-draft.107.md`, 1342 characters):

```
**Gnomeworks v0.2.0-draft.107** (2026-12-09)
Gnohio's safety stickers are now two warning stamps that follow what is in the box.

**New**
- Warning stamps: once Gnohio opens, the computer's Stickers section has a SHARP stamp and an ELECTRONICS stamp.  Anything sharp (scissors, a saw, a razor) needs SHARP, and anything electronic (a battery, a lightbulb, a printer) needs ELECTRONICS.  Drag them onto the closed box, like FRAGILE.  Missing one costs the box.
- A new Gnohio page in the How to Ship book explains the stamps.  If you already saw the old page, the new one shows once the next time you open the Shipping room.
- Two new shipping log stories about the warning stamps.

**Changed**
- The safety stickers became warning stamps.  Orders no longer ask for a number of stickers, and there is nothing to count.
- Only sharp and electronic items need a stamp.  A plunger needs none, and heavy items still need only their HEAVY sticker.
- Extra stamps do no harm.

**Known issues**
- The Santa hat shows a thin line inside its brim.  A fix is coming.
- On phones, the supplies menu needs a little scrolling.  A tidier layout is coming.

**How to update**
- Refresh the page (on a phone, pull down to reload).  The footer should read v0.2.0-draft.107.
- The Packing Line is still in testing: add ?ship=1 to the end of the game's address.
```

## Review (Claudia, 2026-12-09)

Accepted as built.  Read the diff, the Result, and the release note.  No cloud run under Nathan's review rule: the new layout is pictures on the box face, which fonts cannot move, and Claude Code's full run passed with no tight text fits reported.

- The marks, the stamps (tiles, box face, thump), the scoring that follows the items, the rule line, the log lines, the new Gnohio page shown once to old saves, and the clean load of old safety sticker data all match the order.
- **The art tool change** (`art.py resize --trim --max 128` in place of `sheet`, which cut SHARP's drops off): right call.
- **Calls 1 and 2 stand:** the stamps share a bottom line, and SHARP takes the corner slot when both are on.
- **Call 3** (an old save's last report card shows a check where a safety sticker was the only miss): fine, a one-time leftover for testers.
- **Call 4** (SHARP is about 12 px in the Gnohio picture): the recrop goes into 2g.
- **Call 5** (the picture's Scissors order comes from the screenshot tool): fine.
- **The release note** (1341 characters, no em dashes, two spaces after periods) is ready for Nathan to post.
