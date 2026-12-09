# Work order: Packing Line 2i, the supplies menu gets tabs (v0.1)

**Status:** Reviewed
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

Built 2026-12-09 by Claude Code (Opus 5.5) on Beast as v0.2.0-draft.110.

**What was built**

- **Tabs:** Rules, Packing, Stickers, Stamps across the top of the supplies menu (`pack.supplies.sections`, words in config).  Dark wood tabs, the chosen one in the menu's parchment, joined to its page.  One page shows at a time; a section with nothing in it has no tab.  The tab bar sits above the scrolling list, outside its pointer handling, so it never scrolls or starts a drag.
- **Rules:** the Packing Rules list under its "Packing Rules" heading, with no chevron or minimizing.  It scrolls inside the menu (at 412 x 915 it is 21 px taller than the window; at 390 x 844, 42 px).  It shows with instructions off.
- **Packing and Stickers:** today's tiles at today's size.
- **Stamps:** five across on both phones, all ten with no scrolling, every name inside its tile ("Gno Dao Cradle" on two lines).
- **Opening tab:** Rules the very first time, then Packing with no box or an open one and Stickers with a closed one; a tapped tab stays until the menu closes.  "Kept in the save" is done the way the bar's first showing was, in this browser's storage, under the bar's old key (`supplies.seenKey: 'gnomeworks.rules'`), so a player who already saw the bar is not shown Rules first again.  The old "min"/"open" value is no longer read.  `pack.chart.storeKey`, `turnMs`, and `barMinPx` are gone.
- Drags, taps, and finger scrolls work the same from every tab.  The junk menu, the tiles' art, and what each supply does are unchanged.  The menu is no taller and has not moved.

**Nathan's call during the build (2026-12-09):** the menu is narrower on a 1280 x 800 desktop (228 px) than on a phone (332 px), so five across left 39 px tiles and "Gnufoundland" could not fit at a readable size.  Asked; Nathan chose "Fewer columns": five across wherever a stamp tile can be at least 54 px wide (`supplies.stampMinPx`), and as many columns as fit in a narrower menu, which scrolls.  At 1280 x 800 that is 3 across (Stamps scrolls); on a sideways phone, 2 across.  At 1920 x 1080 it is 5 across with no scrolling.  The tab words shrink with the menu, so they fit sideways too.

**Worth knowing**

- At 412 x 915 "ELECTRONICS stamp" runs slightly past its tile's edges on the Stickers tab.  It did the same before this change (Claudia's mock shows it too), and the order kept those tiles at today's size, so I left it.  It could go in the housekeeping order.

**Smoke test**

- New `tabsCheck` pass (`ONLY=tabs`), at 412 x 915 and 390 x 844 (touch) and 1280 x 800: the tab order; one page at a time; an empty Stickers section has no tab; a fresh browser opens on Rules, no box and an open box on Packing, a closed box on Stickers; a tapped Stamps tab stays through a drag and is gone after the menu closes (in `polishCheck`); ten stamps, names inside their tiles, five across with no scrolling on the phones; the Rules tab scrolls by finger (phones) and wheel (desktop) and shows with instructions off; a drag from the tab bar picks up nothing; peanuts, FRAGILE, SHARP, and the Gnufoundland stamp each land on the box from their own tab.
- `packCheck`'s heading and bar checks now check the tabs and the Rules page; `polishCheck`'s minimize checks now check the opening tab after a reload.  A new `toTab()` helper taps a tile's tab before any check touches the tile, so the older checks drag as before.
- Full run: all clear, 677 s (11 min 17 s; the desktop pass sets the time).

**Screenshots** (in `tools/out/`): `2i-412x915-rules.png`, `-packing`, `-stickers`, `-stamps`; `2i-390x844-rules.png`, `-packing`, `-stickers`, `-stamps`; `2i-1280x800-rules.png`, `-packing`, `-stickers`, `-stamps`, and `2i-1280x800-menu.png` (the Stamps tab with the box closed and stamped).

**Time:** about 31 minutes from the pull to this Result, of which the full smoke test was 11 min 17 s (plus about 3 minutes of `ONLY=tabs` runs while building).

**Release note** (`docs/releases/v0.2.0-draft.110.md`, 1014 characters):

```
**Gnomeworks v0.2.0-draft.110** (2026-12-09)
The Packing Line's supplies menu now has tabs, so a phone shows every region stamp at once.

**Changed**
- The supplies menu (tap the computer) has four tabs: Rules, Packing, Stickers, and Stamps.  One shows at a time, so there is no more scrolling past the rules to find a stamp.
- The menu opens on the tab you most likely need: the Packing Rules the very first time, then Packing while the box is open and Stickers once it is closed.  Tap any tab to switch; dragging onto the box works the same from every tab.
- Stamps sit five across on a phone, so all ten region stamps fit on one screen.  On a desktop the menu is narrower, so the stamps sit three across and scroll a little.
- The Packing Rules are their own tab now, with no arrow to open or close them.

**Known issues**
- The Santa hat shows a thin line inside its brim.  A fix is coming.
- Phones held sideways still squeeze the room.  A real sideways layout comes after 1.0; play upright for the best fit.
```

## Review (Claudia, 2026-12-09)

- **Diff and Result read.**  Clean.  The tab bar sits outside the list's pointer handling, so it cannot start a drag or a scroll.  The old bar's chevron, minimize, saved choice, and their config values are gone with nothing left pointing at them.  Words and numbers are in config.  The Result's call (Nathan's "Fewer columns") is recorded in DESIGNS.
- **Targeted run in the cloud** (`ONLY=tabs,pack,polish,phone`; the order changes layout and text sizing, and the cloud's fonts differ from Beast's): all clear, passes run together, 108 s.  Looked at each tab at 412 x 915, 390 x 844, and 1280 x 800.  Matches the mock.
- **Narrow phones, my own check** (common sizes the smoke test does not cover): 360 x 800, 375 x 812, and 380 x 840 get four stamps across (tiles 64 to 69 px), and the Stamps tab scrolls 52 to 62 px, about half a row.  384 x 854 and 390 x 844 get five across with no scrolling.  Every name sits inside its tile at every size.  Still a big gain over the old menu's three screens of scrolling.
- **54 px against the option's 56 px:** the option Nathan picked said 56, "the 390 px phone's tile size."  The 390 tile measures 55.8 px, so 56 would have been a hair too tight, and 54 lets a 384 px phone keep five across (54.7 px, names fit).  Same columns at every size tested.  Kept.
- **Release note:** checked against releases/README.md.  Known issues is in because its list changed (the supplies menu line went).  One line changed by Claudia for accuracy: "five across on a phone" became "five across on most phones," with smaller phones and laptop screens scrolling a little.
- **For the housekeeping order** (Claudia's draft list, not approved):
    - The Rules page cuts its last line on a phone with no sign that it scrolls (21 px hidden at 412, 42 at 390), and the cut line is Gnohio's SHARP and ELECTRONICS rule.  Each region adds rules, so it grows.  A soft fade or a small "more below" cue would fix it.
    - "ELECTRONICS stamp" runs past its tile on the Stickers tab at 412 (from before 2i; Claude Code's note).
    - 2e's map tag size on a phone, if Nathan wants it smaller.
    - Smaller stamp names so 360 and 375 px phones keep five across, only if testers on small phones mind the half-row scroll.
