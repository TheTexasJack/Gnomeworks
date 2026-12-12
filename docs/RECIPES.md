# Recipes

Every recipe ends the same way: bump `GW.VERSION` in `js/config.js`, run `node tools/stamp.js`, add a line to `CHANGELOG.md`, run `node tools/smoke-test.js`, commit, push.

## Update the White Pages after a map update

The White Pages tab (`js/whitepages.js`) is generated from the map's locations file, like `js/destinations.js`.

1. After the locations file changes (a new place, a name filled in, a place moved or removed), run `node tools/whitepages.js` from the repo root.  If the file's name changed (a new map version), change `SRC` at the top of the tool first.
2. Read its report: places per area code with the numbers left in each, the new numbers, and any retired ones.  Every number already given stays the same.  A place that moved region gets a new number in its new region (its old one is retired); a place that left the map keeps its number under `retired`.
3. A new region needs its area code in `CONFIG.shipping.whitePages.areaCodes` first; the tool stops and says so.
4. Commit `js/whitepages.js` with the change.  Never edit it by hand: a number changed by hand would stick, since the tool keeps whatever it finds.

## Add a junk item

1. Pick an emoji and find its Twemoji file: lowercase hex codepoints joined by `-`, with `fe0f` dropped (for example 🧦 is `1f9e6.svg`).
2. Copy the SVG from a Twemoji checkout (`assets/svg/`) into `assets/emoji/`.
3. Add a line to `items` in `js/config.js`:
   `{ id: "rubber_duck", name: "Rubber Duck", group: "toys", tier: "common", emoji: "🦆" },`
4. The shelf, drops, and counts pick it up automatically.
5. Check `docs/INVENTORY.md` beforehand so the emoji isn't already used, keep each junk group at 12 (4 per shelf row), and rerun `node tools/inventory.js` afterward to refresh it.

Skip flags, people, hand gestures, skin tones, religious or political symbols, and anything like weapons-for-real or drugs.  It is a public store game.

## Add a Tiny Monster form or a new family

1. Slice the art: `python3 tools/art.py sheet sheet.png --out assets/monsters --names newt_normal newt_glowing ...`
2. Add an item per form, with `group: 'monsters'`, `family`, `variant` (normal, glowing, goopy, evil), the tier (normal = rare, glowing and goopy = superrare, evil = legendary), and `img`.
3. Names are 9 letters or less, punny, and checked for weird word combos.

## Add a gnome type (producer)

1. Art from Mara: a static/action pair (with its little machine), plus a gear-framed badge.
2. `python3 tools/art.py pair pair.png --names golem_static golem_action --out assets/crew`
3. Badge: `art.py sheet` (or `fit`) into `assets/icons/icon_golem.webp` at 192.
4. In `js/config.js`:
   - `producers`: `{ id: 'golem', icon: 'icon_golem', name: 'Golem Pilot', desc: '...', baseCost: 1600000, growth: 1.15, rate: 1400, unlock: { cogsSeen: 1000000 } }`
   - `floor.stations`: `golem: { label: 'Golem', slot: 5, parts: [{ img: 'golem_static', h: 17 }] }` (slots 0 to 11, bottom row first; 0 to 4 are taken)
   - `hats.spots`: add `golem_static` and `golem_action` positions if he should wear the hat.
   - A looping animation (the Engineer, P2): give the part `anim: 'loop', loop: 'golem_loop'` and put the animated WebP beside the two stills in `assets/crew/`, all on one crop box; add its length and sound moments to `floor.loop` (a code-made `hissAt` like the Engineer's, or a `sounds` list of files like Bortho's, P4).  The game shows the loop, the rest still when paused, and the two stills under Calm (ARCHITECTURE, "Loop parts").
5. In `js/state.js`, add the id to `SOURCES` so its clicks show in Stats.  Add a Stats row in `ui.js` `updateStats`.
6. Optional: a chatter sound in `js/sfx.js` `chatter()` under the new id.
7. Check the floor screenshot from the smoke test at both sizes and adjust `h`, overlap, and hat spots.  Plates shrink their own text to fit.
8. Its x2 line in `oneTime` (`mult: { producer, x: 2 }`, unlock at 5, 15, 30, 50), and run `node tools/pacing.js` before and after (change its `NEW` to the new id and `PREV` to the one before, and its end to the new line's last upgrade, so "before" leaves the new gnome out).

## Give a picture a Night version

1. Make the night picture the **exact same size** as the day one (so stations, plates, and hatches still line up), and name it `<name>_night.webp` next to it.
2. If code loads the picture (machine wall, floors, Help Wanted, title), add the pair to `NIGHT` in `js/theme.js`.  If CSS loads it, add a `.night ...` rule in the Night section at the bottom of `css/style.css`.
3. Check both themes: Info > Look > Theme.

## Add an event

1. Copy the shape of `js/wild.js`: `tick(now, s)` to start it on a timer, `shift(ms)` for Pause, `start()` to fire it.  Add its script to `index.html` before `main.js`, and call its `tick` and `shift` from `main.js`.
2. Put every number in a new `CONFIG` block.  Pay out in "seconds of production."
3. Real taps only (`e.isTrusted`), a reduced-motion version, and a `?debug=1` button.
4. Write it up in `docs/EVENTS.md`.

## Add a hat

1. Art: one hat, worn view (no inside of the brim showing).  `art.py fit` into `assets/hats/hat_<id>.webp`.
2. `hats.byMonth` in `js/config.js`: `1: { id: 'party', name: 'Party Hat' },`
3. Preview with `?hat=party`.  If it sits wrong on everyone, the hat's own canvas has extra space: re-crop it before touching `hats.spots`.

## Tune the game

Everything is in `js/config.js`: costs, rates, odds, shiny timing, offline cap, pity counts, tier weights.  Change numbers, reload, play.  Use `?debug=1` for cogs and instant shinies.

## Start a new season (wipe all player progress)

1. Raise `season` in `js/config.js` by one.
2. Ship it.  Every player's save resets on their next visit with a "new season" message.
3. Once accounts and a leaderboard exist (v0.3), the server data needs its own reset steps, documented then.

## Ship a release

```
# 1. bump GW.VERSION in js/config.js (and the version line in README.md)
node tools/stamp.js          # stamps the version on every CSS and JS link in index.html
# 2. add the top entry to CHANGELOG.md
node tools/smoke-test.js
git add -A
git commit -m "v0.2.0-draft.N: short description"
git push origin main
# 3. wait 1 to 10 minutes, then Ctrl+Shift+R on the live site and check the footer version
```

## Move the repo to a new home

1. Create the GitHub Organization (or account) Jarrett picks.
2. Repo Settings, Transfer ownership, to the new owner.
3. In the new location: Settings, Pages, Deploy from a branch, `main`, root.
4. Optional custom domain: add it under Settings, Pages, and add a CNAME DNS record pointing at `<owner>.github.io`.
5. Update the game link in `README.md`, `docs/README.md`, and the Wix embed.
6. Everyone's save resets at the new address (saves belong to the address).  Do this once, before launch.

## Get a player's game report

1. Info tab, scroll to the bottom, tap the 🔩 next to the version 10 times.
2. Tap **Export game report**.  The file downloads (`gnomeworks-report-<version>-<date>.json`) and is copied to the clipboard.
3. Send the file (or paste the text) to Claudia.  It holds the full save, so it can also restore a save if ever needed.
