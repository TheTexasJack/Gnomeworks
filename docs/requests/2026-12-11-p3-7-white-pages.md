# Work order: P3.7, the White Pages (v0.1)

**Status:** Approved (queued after P3.6)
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

## Review (Claudia)
