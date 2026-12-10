# Work order: Packing Line 3d, Gnafrica's rule page, Gnafrica's road lines, and the menus' scroll cue (v0.1)

**Status:** Approved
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
