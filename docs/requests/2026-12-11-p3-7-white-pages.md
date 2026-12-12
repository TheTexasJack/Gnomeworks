# Work order: P3.7, the White Pages (v0.1)

**Status:** Reviewed (built by Claude Code 2026-12-11, v0.2.0-draft.130; reviewed by Claudia 2026-12-11) (built by Claude Code 2026-12-11, v0.2.0-draft.130)
**Written by:** Claudia, 2026-12-11.  Claudia's six drafts were approved by Nathan 2026-12-11 ("Approved").  **Approved by:** Nathan, 2026-12-11 ("approved.").
**Model:** Opus 5.5

## Goal

A phone book in the Shipping room's computer: a White Pages tab that lists every place on the map with its region and a made-up phone number, so players can look up which region a town is in.  It is a phone book, not the lore tab.

## Nathan's words (2026-12-11)

"we have a tester feedback.  The Map.  We already talked about it.  So, I've decided we should make a white pages.  something that simply lists all the towns, where they are and some fake phone numbers.  after that we can start padding it with various gnomes we have named or make up a bunch of the various monsters, creatures and stuff and give them phone numbers.  We can put it in the computer as another tab, just call it White Pages."

"For now, fill out every town and place.  We don't want to have to worry about unlocks with this list.  It just lists what's out there.  This isn't the LORE tab.  it's a list of phone numbers of place.  So for the towns, we can call it Locations and then after that People."

"also note that we should come up with a bunch of fake locations too. Hotels, restaurants, tour guides, lawn service, etc."  (A later content pass; not this order.)

## Read first

- `CLAUDE.md`; `docs/lore/map/gnomadica-locations-v0.29.json` (`locations`, 100 entries, and `added_places`, 28 more on the map); `tools/destinations.js` and `js/destinations.js` (how map data becomes a game file); `js/shipping.js` (the supplies menu's tabs: Rules, Packing, Stickers, Stamps, `.ship-tab[data-tab]`, and the scroll cue); `CONFIG.shipping` (the menu).

## Do

1. `git pull` in `/srv/GW/Gnomeworks`.
2. **The data:** a new generator `tools/whitepages.js` writes `js/whitepages.js` (`GW.WHITE_PAGES`, a generated file with the same header style as `js/destinations.js`) from the map's locations file: every entry in `locations` and `added_places` except those whose type is `region` (the region headings themselves).  That is about 117 places today.  Each entry: `id`, `name`, `region` (the region's id from `GW.DESTINATIONS.regions`; an entry whose region is Gnomadica itself gets the area code below), `type`, `phone`.
3. **The phone numbers:** every number is fiction-safe, **555-01xx** (the range set aside for fiction), behind a gnomish area code for its region, written like **(GMR) 555-0147**.  Area codes (Claudia's draft, in `CONFIG.shipping.whitePages.areaCodes`): Gnomerica GMR, Gnohio GHO, Gnafrica GAF, Slanic SLN, Gno Dao Cradle GDC, Gni GNI, Slaanilok SLK, Shen Shin SHN, Gnufoundland GNF, Gnonmoon GNM, Gnomadica (the whole chart) GDA.  **A number never changes once given:** the generator keeps every number already in `js/whitepages.js` and gives new places the next free number in their region's 0100 to 0199 range, picked from a hash of the place's id so they do not run in alphabetical order.  It stops with an error if a region runs out.
4. **The tab:** a fifth tab in the computer's supplies menu, labeled **White Pages**, after Stamps.  It holds two headed sections: **Locations** (every entry, alphabetical by name, with a letter header at each new first letter) and **People** with one line under it: "Coming soon."  Each line: the place's name, its region's stamp icon and name, and the number.  Shown for every player from the first visit, whatever regions are unlocked.  The menu's scroll cue works here like the other tabs.  Read only: nothing on it can be dragged onto a box.
5. **Fit:** five tabs must fit the tab row on a 360 px phone, desktop, and sideways; if "White Pages" does not fit, shrink the tab labels evenly or let that one label wrap to two lines, your pick, and report it.  Lines never overflow their row; a long name ("Grit Spit and Fellers") shrinks or wraps cleanly.  The opening tab rules (Rules the very first time, then Packing or Stickers) do not change.
6. **Smoke check `pagesCheck`:** the tab is there with 1 region and with 10; it lists every non-region place in the locations file, alphabetical, each with a number matching `(AAA) 555-01NN`; no two places share a number; the People section reads "Coming soon."; no line overflows at 360, 390, and 1400 px; the tab row fits.  Rerunning `tools/whitepages.js` changes no number.  Add `pages` to the names `ONLY=` takes.
7. `GW.VERSION` to `0.2.0-draft.130`, `node tools/stamp.js`, a `CHANGELOG.md` entry; DESIGNS (a "White Pages" section with Nathan's words, the parked People and fake businesses passes), ARCHITECTURE (the generated file), RECIPES (how to rerun the generator after a map update), HANDOFF, TASKS.
8. **The release note:** a real one, crediting the tester feedback: the computer now has a White Pages tab that lists every place and its region (handy when an order shows only a town).  Check it against `docs/releases/README.md`.
9. Run the full smoke test, fill in the Result with the build time and screenshots of the tab on a phone and on desktop, set Status to Done, commit, and push.

## Do not

- Show what a place buys, or any lore text (this is a phone book).
- Gate the list by unlocked regions.
- Add any people or made-up businesses yet (later content passes).
- Install anything.

## Done when

- The computer's menu has a White Pages tab listing every place on the map with its region and a fixed, fiction-safe number, alphabetical, with a People section that says "Coming soon."
- The generator keeps existing numbers when rerun.

## Result (filled in by Claude Code)

Built 2026-12-11 as **v0.2.0-draft.130**, 22:40 to 23:00 (about 20 minutes, one full smoke run included).

**One question asked during the build:** 14 of the 117 places on the map still have placeholder names ("Gnomerica 1 (name open)" and the like).  Nathan picked "List as 'Unnamed town'": they show as "Unnamed town (Gnomerica)" and keep their number once named, as long as the id in the locations file stays the same.  The label is `CONFIG.shipping.whitePages.unnamed`.

**What was built (Do 2 to 5):**

- **The data:** `tools/whitepages.js` writes `js/whitepages.js` (`GW.WHITE_PAGES`, the same header style as `js/destinations.js`) from `docs/lore/map/gnomadica-locations-v0.29.json`: every entry in `locations` and `added_places` but the 11 region headings, 117 places.  Each has `id`, `name`, `region`, `type`, `phone`, and `unnamed: true` for the 14 above.  Gnuma Gnuma, the one place whose region is Gnomadica itself, gets `gnomadica` and GDA.
- **The numbers:** (AAA) 555-01NN with the area codes from the order in `CONFIG.shipping.whitePages.areaCodes`.  The tool reads its own last output first and keeps every number.  A new place gets the next free number in its region, starting from an FNV-1a hash of its id.  Two additions to keep "never changes" true: a place that leaves the map keeps its number in a `retired` list, so it is never handed to another place (and comes back if the place does), and a place that moves region gets a new number in its new region, its old one retired.  A region with no area code or no numbers left stops the tool with an error.  Tested by hand: a changed number survives a rerun, a removed place lands in `retired`.  Most numbers left in a region: Gnomerica has 28 places, so 72 left.
- **The tab:** a fifth tab, **White Pages**, after Stamps (`supplies.sections`, `makePages` in `js/shipping.js`).  Locations, alphabetical, a letter header at each new first letter ("#" for "6th Age Ruins"), then People with "Coming soon."  Each line: the name in bold, then the region's stamp and name, with the number at the right.  Gnomadica has no stamp, so its line keeps the stamp's space empty.  It shows for every player at any region count.  Nothing on it is a tile, so nothing drags.  The scroll cue works as on the other tabs.
- **Fit (my pick, Do 5):** the tabs now share the row equally, each at least as wide as its longest word, so "White Pages" wraps to two lines and no label is cut off.  Before, with automatic widths, "White Pages" took its full width and the other four were cut off with "...".  Tab gap 4 px to 3 px and side padding 3 px to 1 px.  On a phone held sideways (915 x 412) the menu is only 223 px wide, so the labels' size floor goes from 8.8 px to 8 px there; at 360, 390, and desktop they stay 12.9 to 13.6 px.  Lines: a long name wraps by words over the full width; on the narrow sideways menu the number moves under the region when both do not fit (the first try squeezed the region name to one letter per line, which the new check now catches).  The opening tab rules are unchanged.

**Smoke check `pagesCheck` (Do 6),** `ONLY=pages`, a pass of its own: rerunning the tool leaves `js/whitepages.js` byte for byte the same; then at 360 x 740, 390 x 844, 915 x 412 (touch) and 1400 x 900, with 1 region and with 10: Rules on the first opening, White Pages last, the tab row fitting with no label cut off, all 117 non-region places of the locations file, alphabetical, letter headers matching, every number (AAA) 555-01NN with its region's code, no number shared, "Locations" then "People" with "Coming soon.", no line overflowing its row or splitting a word (checked failing on purpose with the broken first try), the scroll cue there and gone at the end, and a drag from a line picking nothing up.  The `pack` and `tabs` checks' tab lists now end in White Pages.  `pages` added to the names `ONLY=` takes.

**Full smoke test:** 486 s, all clear (white pages pass 15 s).

**Screenshots** (in `tools/out/` on Beast): `p3-7-360x740-pages.png`, `p3-7-390x844-pages.png` and `p3-7-390x844-pages-end.png` (phone; the end shows Zohee Bay and People "Coming soon."), `p3-7-915x412-pages.png` (sideways), `p3-7-1400x900-pages.png` and `-end.png` (desktop).

**Docs:** DESIGNS ("White Pages", with Nathan's words and the parked People and made-up businesses passes), ARCHITECTURE (the generated file), RECIPES ("Update the White Pages after a map update"), HANDOFF, TASKS (also ticked Claudia's P3.6 review), CHANGELOG.

**Release note:** `docs/releases/v0.2.0-draft.130.md` (518 characters), checked against `docs/releases/README.md` (no Known issues or How to update: neither changed).  The feedback came without a tester's name, so it thanks the testers:

```
**Gnomeworks v0.2.0-draft.130** (2026-12-11)
The Shipping room's computer has a phone book: the White Pages.

**New**
- White Pages tab in the computer, after Stamps.  It lists every place on the map, A to Z, with its region and a phone number.  Handy when an order shows only a town and you need its region.
- Every place is listed from day one, whatever regions you have open.  Places the map has not named yet show as "Unnamed town."
- People are coming soon.

Thanks to our testers for the feedback about the map.
```

## Review (Claudia)

**Passes.**  Read the diff, the Result, and its notes; `ONLY=pages` run in the cloud: all clear.  117 places, every number `(AAA) 555-01NN`, the retired list and the moved-region rule (Claude Code's additions) keep numbers from ever being reused, which follows Nathan's "fixed forever."  Looked at the phone screenshot (390 x 844): five tabs fit with "White Pages" on two lines, letter headers and lines read cleanly.

**Note for later (Claudia, not a fix):** on a phone the menu shows only about two listings at a time, so 117 places is a lot of scrolling.  If testers mind, a letter jump row or a search box is the next step.

**Release note:** fine as written (518 characters).

