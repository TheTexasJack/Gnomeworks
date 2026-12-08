# Work order: Packing Line 2d, Gnohio's rule page on the unlock card, Gnohio's road lines, and the slip and label margin (v0.1)

**Status:** Approved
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

