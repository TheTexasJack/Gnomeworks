# Work order: Packing Line 2d, Gnohio's rule page on the unlock card, Gnohio's road lines, and the slip and label margin (v0.1)

**Status:** Reviewed
**Written by:** Claudia, 2026-12-08.  **Approved by:** Nathan, 2026-12-08 ("Testing is complete.  This is approved.")
**Model:** Opus 5.5

## Goal

When Gnohio unlocks, the unlock card tells the player what changed: safety stickers, and slips that show only the town.  The same page joins the How to Ship book.  Gnohio's boxes get their own road lines in the shipping log.  The real unlock stays off (2e turns it on), so this shows only after the debug bar's "Unlock next region."  Still hidden behind `?ship=1`.

## Nathan's words and decisions

- Gnohio draft 6 (approved 2026-12-07, "These are all approved."): Gnohio's tutorial page shows with the unlock card, so the new region and its new rule arrive on one screen.
- Gnohio draft 5 (approved 2026-12-07): the unlock card is the unlock moment for now; the Daily Cog takes the job over when it is built.
- The tutorial (approved 2026-11-23): staged pages, each shown the first time its thing appears; each region unlock gets its own page; pictures are small shots of the real room, captured with Playwright and cropped to WebP, no new painted art; text in plain English, so Elana can read it.
- Gnohio's shipping log lines: approved by Nathan 2026-12-07 ("Approved.").
- **Claudia's addition (approved by Nathan with this order, 2026-12-08):** the page also explains the town-only slips from 2a.  From Gnohio on, the slip no longer names the region, which is the biggest change a player meets, and nothing in the game says so yet.  The wall map is the reference for it (approved 2026-11-23: "Tap the wall map to open the full map ... This is the reference for the reading challenge").

## Read first

- `CLAUDE.md`, then `docs/DESIGNS.md`: "The tutorial, moved up," "The map in the room and region unlocks," "Gnohio," and "Safety stickers, the details."
- The 1q and 1q.1 orders (tutorial pages, the How to Ship book), 1r (the unlock card), 2a, 2c, and their Results.
- `js/tutorial.js`, `js/regions.js` (`buildCard`, `showCard`), and `CONFIG.shipping.tutorial`, `CONFIG.regions.card`, and `CONFIG.shipping.log` in `js/config.js`.
- The approved lines: `docs/lore/shipping-log-gnohio-v0.1.md`.

## Do

1. `git pull` in `/srv/GW/Gnomeworks`.
2. **Gnohio's rule page**, a new tutorial page (`id: 'gnohio'`) in `CONFIG.shipping.tutorial.pages`, after the fakes page.  Draft words (Claudia's, approved by Nathan with this order, 2026-12-08; Claude Code may tighten them for fit, keeping them plain):
    - Title: "New in Gnohio: safety stickers!"
    - Text: "Every order now says how many safety stickers its box needs.  Drag the safety stickers onto the closed box, then tap them to add more.  Put on exactly that many.  Orders show only the town now, so tap the map on the wall to find its region, and stamp the box for that region."
    - Picture: a shot of the real room, captured with Playwright and cropped to WebP at the size of the other pages (`pic: [480, 300]`), showing a closed box with 7 safety stickers beside an open slip that asks for 7.  Kept as `assets/tutorial/gnohio.webp`.
    - Alt text in config.
3. **On the unlock card.**  When Gnohio's card shows, the page's picture, title, and text appear on the card under the map close-up and the postcards, so the new region and its rule arrive on one screen.  "Got it!" closes the card and marks the page seen, so it joins the How to Ship book in order.  A region with no page shows its card as today.
    - **If it will not fit** on the 390 x 664 phone without scrolling, or reads too small, the card's button reads "Next ›" and the page shows right after it in the same panel (one tap, no second popup).  Pick whichever reads better, show both in screenshots, and list it as a call for Nathan.
4. **Old saves.**  A save that unlocked Gnohio before this page existed (the test button) sees the page once, the next time the Shipping view opens.  Players at `regions` 1 never see it.
5. **Gnohio's road lines.**  The 16 approved road lines from `docs/lore/shipping-log-gnohio-v0.1.md` go into `CONFIG.shipping.log` under Gnohio.  A Gnohio box draws from them and the general lines, with no repeats in one log, as Gnomerica's do.  Add a short "Road: Gnohio" pointer to `docs/lore/shipping-log-v0.1.md` linking the Gnohio file.
6. **The fix from Claudia's 2c review.**  On the phone with two regions, the cloud's smoke test finds "SHIP TO" overlapping the town line by 0.36 px on the small slips, and the label's town line 0.07 px short on "Grit Spit and Fellers."  It passes on Nathan's machine only because the fonts differ, and players' phones differ more.  Give both a real margin: at least 2 px between "SHIP TO" and the town line on the 390 px phone's small slip, and at least 2 px of room around the label's town line, with one region and with two, at the longest town name.  Change the two smoke checks to test for that margin (2 px), so they cannot pass by a fraction of a pixel.
7. **The debug bar wraps on a phone.**  Nathan could not reach the region buttons on his phone (2026-12-08).  The bar is one row 776 px wide on a 390 px phone, so "Unlock next region" (from x 501), "Reset regions," "Next truck," and "Next: elf" sit past the right edge.  Let it wrap onto as many rows as it needs, every button inside the screen at 390 px, without covering the chain or the bench more than it must.  Add a smoke check that every debug button is inside the viewport on the phone.
8. Every number and word in `js/config.js`.  Bump `GW.VERSION` to the next draft number, run `node tools/stamp.js`, add a `CHANGELOG.md` entry, update `docs/ARCHITECTURE.md` and `docs/ASSETS.md`, and update `tools/smoke-test.js`:
    - The test button's unlock to `regions` 2 shows Gnohio's card with the rule page on it (or its "Next ›" page); "Got it!" marks `gnohio` seen; the How to Ship book then lists it after the fakes page; `?tutorial=reset` brings it back.
    - A save already at `regions` 2 without the page seen gets it once on entering the Shipping view.
    - At `regions` 1 the page never shows.
    - A Gnohio box's log draws at least one Gnohio road line over several shifts, and never a line twice in one log.
    - Run the full test (the `ONLY=` runs are fine while building).
9. **Screenshots** into `tools/out/`, both layouts, Day and Night: Gnohio's unlock card with the rule page (and the "Next ›" version if tried), the How to Ship book open on the Gnohio page, a Gnohio box's shipping log with a Gnohio road line, and 4x close-ups of the phone's small slip and label at "Grit Spit and Fellers" with two regions.  List them in the Result.
10. In the Result, record how long the build took and how much of it was the smoke test.
11. Fill in the Result, set Status to Done, commit, and push.

## Do not

- Turn on the real unlock (2e).
- Change the first five tutorial pages, the unlock card's map close-up or postcards, the safety stickers, or the trucks.
- Start the supplies menu layout pass or the smoke test speed-up (both come after 2e).
- Install anything.

## Done when

- Unlocking Gnohio through the test button shows its card with the safety sticker and town-only rule, and the page stays in the How to Ship book.
- Gnohio boxes get Gnohio road lines in the shipping log.
- The phone's small slip and label keep at least 2 px of margin, and the smoke test checks it.
- Every debug button can be tapped on a 390 px phone.
- With one region, the Packing Line plays exactly as it does at draft.104.
- The smoke test passes and the screenshots exist.

## Result (filled in by Claude Code)

Built by Claude Code (Opus 5.5) on Nathan's machine, 2026-12-08, as **v0.2.0-draft.105**.  **Build time:** about 50 minutes, 08:08 to 08:58 CST.  The smoke test took about 28 minutes of that: the full run (14 minutes) and five shorter `ONLY=` runs of the new and changed checks (1 to 5 minutes each, two of them stopping early on test mistakes).  Measuring the slip and label across fonts took about 10 minutes; coding, the picture, and docs took the rest.

**What was built** (every number and word in `js/config.js`):

- **Gnohio's rule page:** a sixth tutorial page, `gnohio`, after the fakes page, with the order's words unchanged (they fit both layouts without tightening) and alt text in config.  A new `region: 'gnohio'` key ties it to Gnohio's unlock card.  The picture is `assets/tutorial/gnohio.webp` (480 x 300, 21 KB): the open slip asking for 7 safety stickers, town only, beside the closed box with 7 on it, stamped Gnohio, from a Gnohio truck.  `tools/tutorial-shots.js` makes it (`node tools/tutorial-shots.js gnohio` makes only this one, so the first five pictures are untouched).
- **On the unlock card:** `CONFIG.shipping.regions.card.rulePage` sets it per layout.  **Desktop: inline.**  The page's picture, title, and words sit under the close-up and postcards after a dashed rule, the picture beside the words, text 16 px.  The card grows from 545 to 746 px on a 1400 x 900 screen, with nothing to scroll.  **Phone: "Next ›".**  The card alone already fills 624 px of a 390 x 664 screen, and inline puts "Got it!" at y 960, off the screen.  So the card's button reads "Next ›", and one tap swaps the card for the page in the same panel: title, picture, and words at 14.5 px, 493 px tall.  "Got it!" then closes it, with the 400 ms guard again after "Next ›".  "Got it!" marks the page seen, so it joins the How to Ship book in order (6 / 6, after the fakes page).  A region with no page shows its card as before.
- **Old saves:** a save at 2 regions without the page seen gets it once, as an ordinary tutorial page, the next time the Shipping view opens (`GW.tutorial.regionsDue`, from `setActive`).  That also covers a reload with the card up, and `?tutorial=reset`.  At 1 region nothing has a region page, so it never shows, entering or not, and Reset regions puts it out of reach again.
- **Road lines:** Gnohio's 16 approved lines, copied from `docs/lore/shipping-log-gnohio-v0.1.md` by script, in `CONFIG.shipping.log.road.gnohio`.  The existing `makeLog()` lookup already used the box's region, so a Gnohio box draws from Gnohio's and the general lines with no repeats, as Gnomerica's does, and never from Gnomerica's.  `docs/lore/shipping-log-v0.1.md` has a "Road: Gnohio" pointer to the Gnohio file.
- **The slip margin:** the 2c gap was .9cqh, which is 0.44 px on the phone's 49 px tall small slip, where the town is 2.5 px tall.  At that size Chrome rounds each font's ascent and descent to whole pixels, so the fit moves by a pixel or more from font to font.  That is why the cloud and Beast disagreed.  Now SHIP TO keeps at least `slip.shipGap` (3) px above the town on any slip.  On a small slip the block rises up to `slip.shipLift` (1.2% of the slip) toward the red rule, and the ITEM block moves down by the rest.  Full size slips are unchanged (their .9cqh is already about 3 px or more).  Measured on Beast, phone, "Grit Spit and Fellers": 3.64 px with 1 region and 2 (it was 1.08).
- **The label margin:** each label line's clip gets `pack.addr.room` (.45em plus 2.5 px) of room on every side.  It sits outside the writing area: the line's left, width, and bottom move out by the same amount, so the letters stay on the ruled line, and `fitAddr()` takes the padding off both widths, so the shrink-to-fit is unchanged.  The town line's smallest room on the phone is now 3.50 to 3.64 px on every side (it was 0.75 px at the top, and 0.07 px short in the cloud).
- **The debug bar** wraps (`flex-wrap`, at most the screen's width less 12 px): 3 rows on a 390 px phone, one row on desktop as before.  Every button is inside the screen at 390 x 844 and 390 x 664.

**Smoke test:** `node tools/smoke-test.js` passes ("All clear", desktop and phone, 14 minutes).  Slip gap 3.66 px desktop and 3.64 px phone; label room 3.50 to 3.60 px.

- **New `gnohioCheck` (both layouts):** every debug button inside the screen (the phone at 844 and 664 tall), and the unlock is tapped on the bar itself.  At 1 region no page on entering, re-entering, or after Reset regions.  The test button's unlock shows Gnohio's card with its page in the layout's mode, fitting the screen (the phone at 390 x 664), words matching the config, picture loaded.  On the phone: "Next ›" first, the page alone after it, and a tap inside the 400 ms guard does nothing.  The page is not seen until "Got it!", which closes the card and leaves the seen list as the five pages then `gnohio`.  The book ends on it, 6 / 6, and it never shows again on entering.  The other mode also opens (phone inline: does not fit; desktop next: fits).  `?tutorial=reset` clears it and it follows the welcome page.  A saved game at 2 without it gets it once on entering, and not before.  Road lines: 16 Gnohio lines; 30 Gnohio logs and 30 Gnomerica logs through the hand-off's builder, none with a repeated line, no Gnomerica line in a Gnohio log or the other way, and every Gnohio log drew a Gnohio line (30/30).  Then real shifts until a Gnohio box ships with a Gnohio line, which the Shipping Log shows.
- **Changed in `safetyCheck` (2c):** the slip gap is measured in px and must be at least 2.  The label's town line must have at least 2 px between its letters and its clip on all four sides, and still fit.  The 2c numbers (1.08 px and 0.75 px) fail these checks.  Night close-ups were added.

**Screenshots** (`tools/out/`; `<l>` is `desktop` or `phone`; each has a `-night` twin unless noted):

- Gnohio's unlock card with the page, in each layout's mode: `2d-<l>-card.png` (desktop inline; phone the card with "Next ›") and `2d-phone-card-page.png` (the page after "Next ›").
- The other mode, Day only: `2d-desktop-card-next.png` with `2d-desktop-card-next-page.png`, and `2d-phone-card-inline.png` (it runs off the screen).
- The How to Ship book on the Gnohio page: `2d-<l>-book-gnohio.png`.
- A Gnohio box's Shipping Log with Gnohio road lines: `2d-<l>-log.png`.
- The debug bar wrapped on the phone, Day only: `2d-phone-debug-bar.png`.
- 4x close-ups at "Grit Spit and Fellers", two regions: `2c-<l>-slip-small-closeup.png` and `2c-<l>-slip-small-night-closeup.png`, `2c-<l>-label-closeup.png` and `2c-<l>-label-night-closeup.png`.  One region, Day: `2c-phone-slip-small-1-region-closeup.png`.

**Calls for Nathan (Claude Code's picks are in place):**

1. **"Next ›" on the phone, inline on desktop.**  Inline does not fit a 390 x 664 phone (the card already fills 624 px), so the phone gets the order's fallback.  The wide card has room, so desktop keeps the page on the card, which is closest to your words, "arrive on one screen."  One config line (`regions.card.rulePage`) makes both the same either way.
2. **How far the slip margin can go.**  On the phone's small slip, SHIP TO, the town line, and the region stamp corner (1 region) or the safety count (2 regions) share about 5 px of height at the longest town name.  More gap under SHIP TO pushes the town into the stamp corner.  3 px is the balance: on Beast the gap is 3.64 px and the town clears the stamp corner by 2.3 px and the safety label by 3.2 px.  I tried other serif fonts by forcing them in the test page (phone, 1 region, gap / stamp clearance in px): Noto Serif, the usual Android fallback, 2.64 / 0.30; FreeSerif 2.64 / 1.30; P052, a Palatino look-alike and the nearest I have to an iPhone's Palatino, 0.64 / 0.30.  DejaVu Serif runs the region line into ITEM with or without this change.  So no font overlaps SHIP TO any more (P052 overlapped by 1.9 px before), but 2 px is not guaranteed on every phone.  A fix for every font needs a layout call: let a long town line shrink to stay left of the stamp corner, or ship one web font with the game so every phone draws the same letters.  The cloud's Gelasio should land near 2.2 px (2c's cloud run was 1.44 px below Beast's).  If Claudia's run comes up short, raising `slip.shipGap` to 3.5 gives about 0.5 px more, and the town comes that much closer to the stamp corner.
3. **The label's room is invisible.**  It is extra clip around each line, so the label looks the same as at draft.104 in Beast's font.  In P052 the town line's tops and the "p" were cut off before, and now they show.
4. **`?tutorial=reset` at 2 regions** shows Gnohio's page right after the welcome page, since it is due on entering the room, ahead of the stamp, pack, hand, and fakes pages.  The book keeps the config order.  It only affects testers using the reset.

Nothing was installed.  The real unlock is still off (`liveUnlock` false).  The first five tutorial pages and their pictures, the card's close-up and postcards, the safety stickers, and the trucks are unchanged.  With one region the Packing Line plays as at draft.104.  The only change you can see is the small board slip: SHIP TO sits a little higher and ITEM a little lower, at every town length.


## Review (Claudia, 2026-12-08)

Accepted as built.  Read the diff and the Result; the rule page, the "Next ›" step on the phone, the road lines, and the debug bar wrap match the order.

- **Nathan's ruling on the slip margin (2026-12-08):** "I don't think we can test every font.  And I don't think we should try.  It's really not up to us to tell people how to setup their phone.  we'll call this closed."  No further layout work on the margin.  SHIP TO no longer overlaps the town in any font Claude Code tried.
- **One targeted run in the cloud** (`ONLY=safety`, under Nathan's new review rule below), because Claude Code expected the cloud's font to clear 2 px by only 0.2 px: it came up short.  The SHIP TO gap is 1.64 to 1.66 px in the cloud on both layouts, so the 2 px check fails there and would fail every later cloud run.  **Ruling:** under Nathan's "closed," the check should guard against touching, so 2e lowers its threshold to 1 px (no game change).  Every machine measured so far clears that except the Palatino look-alike, which no smoke run uses.
- **Call 1** ("Next ›" on the phone, the page on the card on desktop): stands.
- **Calls 3 and 4** (the label's room cannot be seen; `?tutorial=reset` shows Gnohio's page second): fine as they are.
- The Gnohio page's picture (a 7-sticker slip beside a 7-sticker box) reads well.
- **Parked for 1.0 polish (TASKS):** bundling one web font with the game, so every phone draws the same letters.
