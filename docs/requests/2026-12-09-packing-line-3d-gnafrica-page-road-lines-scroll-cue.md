# Work order: Packing Line 3d, Gnafrica's rule page, Gnafrica's road lines, and the menus' scroll cue (v0.1)

**Status:** Reviewed
**Written by:** Claudia, 2026-12-09.  **Approved by:** Nathan, 2026-12-09 ("approved."; the rule page words, the 21 road lines, and pulling the scroll cue into 3d were approved before it, also "approved.")
**Model:** Opus 5.5

## Goal

When Gnafrica unlocks, its card tells the player what changed: the cooler, multi-item orders, and the box contents screen.  The same page joins the How to Ship book.  Gnafrica's boxes get their own road lines in the shipping log.  And every menu list that runs past its frame shows a scroll cue, so the Rules tab's last lines (Gnohio's and Gnafrica's rules, cut off on a phone) are easy to find.  The real unlock stays off until 3e, so the page and the road lines show only after the debug bar's "Unlock next region."  Still behind `?ship=1`.

## Nathan's words and decisions (2026-12-09)

- Gnafrica's design call 7 ("all look good."): Claudia drafts Gnafrica's rule page and road lines from the gazetteer and Alex's notes.
- Of Claudia's drafts (the rule page words, the 21 road lines, and her pick to pull the housekeeping list's scroll cue into 3d, from her 3c review): "approved."
- The road lines: [docs/lore/shipping-log-gnafrica-v0.1.md](../lore/shipping-log-gnafrica-v0.1.md), approved.
- The scroll cue's look below is Claudia's draft, approved by Nathan with this order.

## Read first

- `CLAUDE.md`, then work order 2d (`2026-12-08-packing-line-2d-gnohio-page-and-road-lines.md`): its Result and Claudia's review.  3d follows it for the page and the road lines.
- Work order 3c's review (the phone's Rules tab scrolls 72 px to the cooler's line) and 3a.1's Result (the 360 px contents screen scrolls 11 px).
- `CONFIG.shipping.tutorial.pages` (Gnohio's `gnohio-warn` page), `CONFIG.shipping.regions.card` (`rulePage`), and `CONFIG.shipping.log.road` (Gnohio's lines) in `js/config.js`.
- `tools/tutorial-shots.js` (how `gnohio.webp` is made) and the `#ship .ship-menu-list` rules in `css/style.css`.
- `docs/lore/shipping-log-gnafrica-v0.1.md`.

## Do

1. `git pull` in `/srv/GW/Gnomeworks`.
2. **Gnafrica's rule page**, added to `tutorial.pages` the way 2d added Gnohio's: `region: 'gnafrica'`, so it shows on Gnafrica's unlock card (inline on desktop, next on the phone, per `card.rulePage`) and joins the How to Ship book once Gnafrica is unlocked.  A new page id (for example `gnafrica-cooler`), so every save sees it once.  The words, as approved:
    - **Title:** "New in Gnafrica: the cooler!"
    - **Text:** "Gnafrica is hot, so its boxes go in the cooler.  Tap the computer, then drag the Cooler from Packing onto the open box.  Gnafrica orders ask for two or three things, so drag in each one.  Tap the picture on the box to see what is inside, or to take something out.  Every other region still uses the plain box."
    - **Alt** (draft): "An open work order for three things, beside an open cooler."
3. **Its picture,** `assets/tutorial/gnafrica.webp`, made by `tools/tutorial-shots.js` the way `gnohio.webp` is: an open Gnafrica work order with three items beside a close crop of the open cooler showing the last item, its "+2," and the supplies in its cavity.  `node tools/tutorial-shots.js gnafrica` makes it alone (the script's `ONLY` accepts `gnafrica` as well as `gnohio`).  Same size and look as the other pages' pictures.
4. **Gnafrica's road lines:** all 21 lines from the lore doc into `log.road.gnafrica`, word for word, used for Gnafrica boxes the way Gnohio's are for Gnohio's.  Add a pointer comment like Gnohio's.  Add them to `docs/lore/shipping-log-v0.1.md` if that doc lists every region's lines.
5. **The scroll cue** (Claudia's draft, approved with this order), on every menu list that can scroll: the item menu, every supplies tab, and the box contents screen.
    - While a list has more below its bottom edge, a soft fade covers its last 24 px and a small brass down chevron sits centered on the bottom edge.
    - Both go away once the list is scrolled to within 2 px of its end, and come back if it is scrolled up again.  A list that fits shows neither.
    - The chevron bobs slowly (2 px, about 1.6 s a cycle); with reduced motion it holds still.
    - Neither catches taps: a tap or a finger scroll on them reaches the list as before (`pointer-events: none`).
    - It updates when the list's content or size changes (a tab switch, a new box tile, an item taken out, a turned phone).
    - Numbers in config.
6. Every word and number in `js/config.js`.  Bump `GW.VERSION` to `v0.2.0-draft.115`, run `node tools/stamp.js`, add a `CHANGELOG.md` entry, update `docs/ARCHITECTURE.md` and `docs/ASSETS.md` (the new picture), and write the version's Discord release note in `docs/releases/` (the scroll cue is the one thing testers see now; the page and road lines wait for Gnafrica).
7. **Smoke test:** extend the region and tabs passes, then the full run.
    - "Unlock next region" from 2 to 3 shows Gnafrica's card with its page (inline on desktop, next on the phone), and the How to Ship book holds the page afterward.  At 2 regions the book has no Gnafrica page.
    - A Gnafrica box's log uses Gnafrica's road lines; Gnomerica's and Gnohio's boxes keep theirs.
    - The scroll cue: on the phone at 3 regions the Rules tab shows it, scrolled to the end hides it, scrolled back up shows it again; the desktop Rules tab (it fits) shows none.  A 20-item contents screen on the phone shows it.  A tap through the cue's spot still reaches the tile or ✕ under it.
8. **Screenshots** into `tools/out/`: Gnafrica's unlock card on both layouts (with the page, and the phone's next page), the How to Ship book's Gnafrica page, the phone's Rules tab with the cue and scrolled to its end, and `assets/tutorial/gnafrica.webp` itself.  List them in the Result.
9. In the Result, record how long the build took and how much was the smoke test, list any call you made (with your pick), and paste the release note.  Stop any background shell before writing it (`docs/ENVIRONMENT.md`).
10. Fill in the Result, set Status to Done, commit, and push.

## Do not

- Turn on Gnafrica's real unlock, its good shift count, the count restart, or its map tag (3e).
- Change any other page's words, Gnohio's road lines, or anything with 1 or 2 regions besides the scroll cue.
- Install anything.

## Done when

- With 3 regions (debug), Gnafrica's card and the How to Ship book show its page and picture, and Gnafrica boxes log their own road lines.
- Every menu list that runs past its frame shows the scroll cue until it is scrolled to its end.
- The smoke test passes, the screenshots exist, and the release note is in `docs/releases/`.

## Result (filled in by Claude Code)

Built by Claude Code (Opus 5.5) on Nathan's machine, 2026-12-09, as **v0.2.0-draft.115**.  **Build time:** about 45 minutes, 22:45 to 23:30 CST.  The smoke test took about 38 minutes of that wall time: two targeted runs (`ONLY=gnafrica,tabs`, 53 s each, the first catching a test mistake), two full runs (17 min 26 s and 17 min 35 s), and one `ONLY=pack` run (67 s) between them.  The first full run had one problem, an old 2i check that forbade any SVG in the supplies menu (it guarded against the retired Rules chevron) and so caught the new scroll cue's chevron; the check now skips the cue, and the second full run is all clear.  Docs were written while the first full run went.

**What was built** (every number and word in `js/config.js`):

- **Gnafrica's rule page:** `gnafrica-cooler`, `region: 'gnafrica'`, after Gnohio's page, with the approved title and text word for word and Claudia's draft alt.  No new card code was needed: 2d's region page path picks it up, so it shows on Gnafrica's card inline on desktop and after "Next ›" on the phone, and "Got it!" adds it to the How to Ship book as page 7 / 7.  At 2 regions the book has 6 pages and nothing shows on entering.
- **Its picture:** `assets/tutorial/gnafrica.webp` (480 x 300, 24 KB), same size and look as the others: the open Sockarillo work order (10 × Wedge of Cheese, 100 × Kite, 300 × Socks, town only) beside a close crop of the open cooler with the Socks on top, its "+2," and packing peanuts in the cavity.  `node tools/tutorial-shots.js gnafrica` makes it alone (`ONLY` accepts `gnohio` or `gnafrica`; with no argument it makes all seven).
- **Road lines:** all 21 lines copied from `docs/lore/shipping-log-gnafrica-v0.1.md` by script into `CONFIG.shipping.log.road.gnafrica`, with a pointer comment like Gnohio's.  `makeLog()` already used the box's region, so Gnafrica boxes draw from them and the general lines; Gnomerica's and Gnohio's keep theirs.  `docs/lore/shipping-log-v0.1.md` has a "Road: Gnafrica" pointer section.
- **The scroll cue** (`CONFIG.shipping.pack.scrollCue`: fade 24, endPx 2, chevron 22 x 12 px with 3 px lines, lift 3, bob 2 px, bobMs 1600): `scrollCue(m)` in `buildMenu`, so the item menu, every supplies tab, and the contents screen all get it.  While a list has more than 2 px below, the list wears `has-more` and the chevron sits centered on its bottom edge; at the end both go, and a scroll up brings them back.  It updates on scroll, a ResizeObserver (opening, a turned phone), a MutationObserver (tab switch, new tile, item taken out), image loads, and `openMenu`.  With reduced motion or Calm motion the chevron holds still (a Calm twin rule, as every reduced-motion rule has).  Measured: the phone's Rules tab at 3 regions has 72 px more below (as 3c's review said) and shows the cue; the desktop Rules tab fits and shows none.

**Smoke test:** `node tools/smoke-test.js` passes ("All clear", full run 1055 s).

- **New `gnafricaCheck`** (both layouts, `ONLY=gnafrica`): none at 2 regions, the book 6 / 6; the debug bar's "Unlock next region" from 2 to 3 shows Gnafrica's card with its page in the layout's mode, fitting the screen (the phone also at 390 x 664), words and alt matching config, the picture loaded; seen only after "Got it!", right after Gnohio's page; the book ends on it at 7 / 7; it never shows again.  The road lines match the lore doc line for line; 30 logs per region through the hand-off's builder: no repeats, every Gnafrica log drew a Gnafrica line (30/30) and never another region's, and Gnomerica's and Gnohio's never drew Gnafrica's.  A real Gnafrica box's log shows a Gnafrica line in the Shipping Log.
- **New `cueCheck`** (in the supplies tabs pass, 390 x 844 and 1400 x 900): on the phone at 3 regions the Rules tab shows the fade and chevron (centered on the list's bottom edge, `pointer-events: none`, the list under it, bobbing); a finger swipe to the end hides both; a swipe back up shows them; the Stamps tab (fits) shows none, and Rules shows it again after a tab switch.  The item menu shows it exactly while it has more below, none at its end.  A 21-item box's contents screen shows it; a drag that starts under the chevron picks up the tile there; a tap on a ✕ inside the faded edge takes that item out; none at the end.  Desktop's Rules tab shows none.
- **Changed:** `packCheck`'s "no chevron on the Rules page" check skips the cue's chevron.

**Screenshots** (`tools/out/`):

- Gnafrica's unlock card: `3d-desktop-card.png` (inline, with the page) and `3d-phone-card.png` (with "Next ›"), then `3d-phone-card-page.png` (the phone's next page).  Each has a `-night` twin.
- The How to Ship book's Gnafrica page: `3d-desktop-book-gnafrica.png`, `3d-phone-book-gnafrica.png` (and `-night`).
- The phone's Rules tab with the cue and scrolled to its end: `3d-390x844-rules-cue.png`, `3d-390x844-rules-end.png`.  Desktop Rules tab with none: `3d-1400x900-rules.png`.
- The 21-item contents screen with the cue: `3d-390x844-contents-cue.png`.
- A Gnafrica box's Shipping Log: `3d-desktop-log.png`, `3d-phone-log.png` (and `-night`).
- The picture itself: `assets/tutorial/gnafrica.webp`, copied as `tools/out/3d-gnafrica.webp`.

**Calls (Claude Code's picks are in place):**

1. **The fade is a mask on the list.**  The list's last 24 px fade out with a css mask, so the frame's own parchment shows through in Day and Night with no color to match, and nothing is laid over the tiles.  The order's "Neither catches taps" holds: a mask never catches taps, and the chevron has `pointer-events: none`.
2. **The chevron's look.**  Brass (`--brass`) with a thin dark brown outline: brass alone washed out on the parchment.  It sits 3 px above the list's bottom edge, inside the fade, so it never covers the brass frame.
3. **The picture's three items** are Socks, Wedge of Cheese, and Kite (no stickers or warning stamps needed), so the crop shows only the cooler, the "+2," and peanuts.
4. **The contents screen test** uses 21 items (20 plus one dragged from under the chevron), to check both at once.

Nothing was installed.  The real unlock, Gnafrica's good shift count, the count restart, and its map tag are untouched (3e).  No other page's words and no Gnohio road lines changed.  With 1 or 2 regions the only change is the scroll cue, which shows wherever a menu runs past its frame (for example the desktop Stamps tab at 1280 x 800, which scrolls since 2i).  No background shell is running.

**Release note** (`docs/releases/v0.2.0-draft.115.md`, 722 characters):

```
**Gnomeworks v0.2.0-draft.115** (2026-12-09)
Packing Line menus now show when there is more to scroll.

**New**
- A scroll hint on the Packing Line menus.  When a menu has more below what fits, its bottom edge fades and a small brass arrow points down.  Scroll to the end and both go away; scroll back up and they return.  It works in the item menu, every supplies tab, and the box contents screen.  On a phone this makes the last Packing Rules easy to find.
- The arrow never gets in the way.  Taps and drags under it reach the menu as before.  With reduced motion or Calm motion it holds still.
- Gnafrica's How to Ship page and its own Shipping Log lines are ready for when Gnafrica opens.  Nothing changes in play yet.
```

## Review (Claudia, 2026-12-09)

Accepted as built, with one detail for the next polish order.  Pulled draft.115, read the Result, and ran `ONLY=tabs,gnafrica` in the cloud (the Rules tab's overflow depends on fonts): **all clear**.  The phone's Rules tab shows the cue at 390 x 844, hides it at the end, and brings it back on a scroll up; drags and the contents screen's ✕ still work through it; the desktop Rules tab fits and shows none.  Gnafrica's card (inline on desktop, next on the phone), the book's page 7 of 7, and the road lines (21 in `log.road.gnafrica`, word for word) check out.

- **Screenshots** (made here): the phone's Rules tab with the cue and at its end (the cooler's line and icon read well), the phone card's Gnafrica page, and a Gnafrica box's log with its road lines and the "plain box baked" line.
- **Calls 1 and 2 (the fade by transparency, the outlined chevron): stand.**
- **Call 3 (the picture's items): stands, by Nathan's choice** (2026-12-09: "Honestly?  I don't think anyone will notice the tutorial.  We can leave it.").  Claudia's note, kept for the record:  The picture's Sockarillo work order asks for Wedge of Cheese and Kite, which Sockarillo does not buy (its Factory Imports are Socks, Work Boot, and Bathtub, plus any Bathroom item; Kite is Flybar's).  Nathan's tiny details rule: the teaching picture should show an order the game could really deal.  Claudia's pick: Socks, Toilet Paper, and Toothbrush, all Sockarillo-buyable and none needing a sticker or stamp, so call 3's reason holds.
- **Release note:** checked against releases/README.md.  New only, 723 characters.  Fine as written.
- **Before 3e turns Gnafrica on:** Nathan's phone test of Gnafrica through the debug bar, since 3e makes it live for testers (CLAUDE.md: show Nathan before anything big goes live).  Nathan tested it on his phone (2026-12-09); his finding (players get their own box) is work order 3d.1, then 3e.
