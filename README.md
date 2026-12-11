# Gnomeworks

A gnome-powered clicker game made for The Stoned Gnome.  Tap the little gear, the little gear turns the big gear, and every full turn of the big gear pops something out of the hatch in the wall.

Current version: shown in the game's footer, with every change in [CHANGELOG.md](CHANGELOG.md) and each tester release note in [docs/releases/](docs/releases/README.md).  The Packing Line (the Shipping view) is live for every player since draft.122; Beta 1, its build behind a test flag, is history.

## Play it

* **Online:** the game lives at https://thetexasjack.github.io/Gnomeworks/ (capital G matters)
* **On your own computer:** download the repo and open `index.html` in a browser.  No install or build step needed.
* **Testing helpers:** add `?debug=1` to the address for buttons that add cogs, spawn a rare popup, fire Wild Magic or a Clone Attack, or skip ahead an hour.  Add `?hat=witch` (or any hat id from the config) to preview a month's hat.

## How it is built

Plain HTML, CSS, and JavaScript.  No frameworks and no build tools, so it can be dropped into a Wix page with an iframe.

| File | What it does |
| --- | --- |
| `index.html` | Page layout |
| `css/style.css` | The oak and brass tavern look |
| `js/config.js` | **The tuning file.**  Items, upgrades, costs, drop rates, hats, season |
| `js/util.js` | Number formatting and small helpers |
| `js/theme.js` | Day and Night themes |
| `js/sfx.js` | Sound effects, mostly synthesized in code, plus a couple of recorded ones |
| `js/state.js` | Saving and loading (this browser only) |
| `js/economy.js` | All the math: rates, taps, item drops, shop, popups, offline progress |
| `js/gears.js` | Draws the wall, the meshing gears, and the hatch |
| `js/ui.js` | Shop, shelf, stats, gnome crew, effects |
| `js/wild.js` | Wild Magic event |
| `js/clones.js` | Clone Attack event |
| `js/main.js` | Input, the game loop, popups, autosave |

## Project docs

Everything needed to pick the project up cold is in [docs/](docs/README.md): environment and commands, architecture, the art pipeline, recipes, current tasks, and the decision log.  The art pipeline and smoke test scripts are in [tools/](tools/).

## Tuning the game

Open `js/config.js`, change a number, reload.  Everything the game uses is in there: item list and rarity tiers, gnome costs and click rates, upgrade costs, the warrior weapon ladder (dagger 3, sword 4, hammer 5, wand 6, staff 7, gnome on a stick 8 +1), popup timing, and the hat calendar.

**Bump `GW.VERSION` in `js/config.js` on every change** and add a line to `CHANGELOG.md`.

## Seasons

`season` in `js/config.js` is the reset switch for player saves.  Raising it by one wipes every player's local progress the next time they visit and shows a "new season" message.  (Server data such as the leaderboard gets its own reset steps once that layer exists.)

## Anti-cheese rules

* Only a real tap or key press counts.  Scripted clicks are ignored.
* Taps are capped at 20 per second.
* Shiny popups appear every 45 to 120 seconds whether or not you are tapping, and only a real tap can claim them.  No gnome or upgrade can ever grab one.
* Legendaries only come from "hot" (gold) shinies, which means you tapped the gear in the last 30 seconds.
* Events (Wild Magic, Clone Attack) pay out only for real taps and drags.

## Art

Mara's painted art for the gnomes, machine, floors, banners, monsters, and events; Twemoji for junk items.  See [docs/ASSETS.md](docs/ASSETS.md).

## Roadmap

* v0.1: core game, placeholder art
* v0.2: real art, Night theme, and the first events  (this version)
* v0.3: accounts (Discord or email sign-in) and leaderboard
* v0.4: admin tools and visit stats
* v0.5: security pass and a setup guide for the shop
* v1.0: live on the shop's Wix site
