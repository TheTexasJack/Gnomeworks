# Work order: Packing Line 2i, the supplies menu gets tabs (v0.1)

**Status:** Approved
**Written by:** Claudia, 2026-12-09.  **Approved by:** Nathan, 2026-12-09: "approved!"
**Model:** Opus 5.5

## Goal

The supplies menu shows one section at a time under four tabs, **Rules, Packing, Stickers, Stamps**, so a phone sees every stamp at once.  The menu opens on the tab the player most likely needs.  Still hidden behind `?ship=1`.

## Nathan's words and decisions

- Of Claudia's mock (2026-12-09), option B, tabs: "good.  draft approved."  The design and its numbers: `docs/DESIGNS.md`, "The supplies menu gets tabs."  The mock: `docs/art-style/references/supplies-menu-mock-v0.1.png` (today, option A, B on Stamps, B on Rules) and `supplies-menu-mock-v0.1-stickers-tab.png` (B on Stickers), made live in the game at 412 x 915 with all ten regions.
- The Packing Rules (1l, 2026-11-23): "It should be at the top and say 'Packing Rules' with the downward chevron."  The Rules tab is first, at the top, and its page keeps the heading "Packing Rules."  The chevron goes, since the tab itself opens and closes the rules.
- Why: the menu's window is about 220 px tall on a 412 px phone and cannot grow (the order board and the bench sit below it), while its content is about 670 px with all ten stamps.

## Read first

- `CLAUDE.md`, then `docs/DESIGNS.md`: "The supplies menu gets tabs," "One supplies menu for every tool," and the 1i, 1j, and 1l notes on the menu and the Packing Rules.
- The 1g (supplies menu), 1l (the Packing Rules bar), 2f (warning stamps), and 2h orders and their Results.
- `js/shipping.js` (`fillSupplies`, `section`, `makeChart`, `openMenu`, the tile drag), the `.ship-menu*`, `.ship-rules*`, and `.supply-tile` styles in `css/style.css`, and `CONFIG.shipping.supplies` and the rules chart's words in `js/config.js`.

## Do

1. `git pull` in `/srv/GW/Gnomeworks`.
2. **Four tabs** across the top of the supplies menu, in this order: **Rules, Packing, Stickers, Stamps** (words in config).  They look like the mock: dark wood tabs, the active one in the menu's parchment color, joined to the panel below.  Only the active tab's section shows.  A tab whose section is empty (for example Stickers before it has anything) is hidden.
3. **Rules tab:** the Packing Rules list, with its "Packing Rules" heading and without the chevron or the minimize.  It scrolls inside the menu when it is taller than the window.  It shows whatever the instructions setting, as the bar does today (1l).
4. **Packing and Stickers tabs:** today's tiles at today's size.
5. **Stamps tab:** five across on a phone, so all ten region stamps fit with no scrolling at 412 x 915 and 390 x 844.  Their names must stay readable; "Gno Dao Cradle" may take two lines, and "Gnufoundland" must fit its tile.  On wider screens, use whatever column count fits the menu, at least five.
6. **Which tab the menu opens on** (Claudia's draft, approved by Nathan):
    - **Rules** the very first time the supplies menu ever opens (kept in the save, like the bar's first showing today).
    - After that, **Packing** while the box on the bench is open (or there is no box), and **Stickers** once it is closed.
    - A tab the player taps stays chosen until the menu closes.
7. **Dragging works the same** from every tab: a tile still drags onto the box, a tap still only shows it picked up, and a finger still scrolls a tab that is taller than the window.  The tab bar itself never starts a drag.
8. **Everything else in the menu stays:** the tiles, their order within each section, the junk (items) menu, and the room.  Old saves keep working; the old "rules minimized" setting is simply no longer used.
9. Every number and word in `js/config.js`.  Bump `GW.VERSION` to the next draft number, run `node tools/stamp.js`, add a `CHANGELOG.md` entry, update `docs/ARCHITECTURE.md`, and write the version's Discord release note in `docs/releases/` (its Known issues changes, since the supplies menu line goes away).  Update `tools/smoke-test.js`, replacing the menu checks that expect the Packing, Stickers, and Stamps headings and the minimizable bar:
    - The four tabs show in order; one section shows at a time; an empty section's tab is hidden.
    - A fresh browser opens on Rules; then an open box opens on Packing and a closed box on Stickers; a tapped tab stays until the menu closes.
    - At 412 x 915 and 390 x 844 with all ten regions, the Stamps tab shows all ten stamps with no scrolling, every name inside its tile.
    - A drag from each tab (peanuts, FRAGILE, SHARP, a region stamp) still lands on the box as before.
    - The Rules tab scrolls when the rules are taller than the window, and shows with instructions off.
    - Desktop (1280 x 800) works the same way.
    - Run the full test.
10. **Screenshots** into `tools/out/`: each tab at 412 x 915 and 390 x 844 with all ten regions, and the menu at 1280 x 800.  List them in the Result.
11. In the Result, record how long the build took and how much was the smoke test, and paste the release note.
12. Fill in the Result, set Status to Done, commit, and push.

## Do not

- Make the menu taller or move it over the order board or the bench.
- Change the junk (items) menu, the tiles' art, or what any supply does.
- Install anything.

## Done when

- The supplies menu has Rules, Packing, Stickers, and Stamps tabs and opens on the right one.
- A phone sees all ten stamps at once, and every drag still works.
- The smoke test passes, the screenshots exist, and the release note is in `docs/releases/`.

## Result (filled in by Claude Code)

