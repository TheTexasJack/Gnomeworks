# Work order: Packing Line 2g, phone polish: the sideways sign and the Gnohio picture (v0.2)

**Status:** Draft
**Written by:** Claudia, 2026-12-09 (v0.2 trims the map viewer fix after Nathan's test).  **Approved by:** (waiting on Nathan)
**Model:** Opus 5.5

## Goal

Two fixes from Nathan's phone test on 2026-12-09.  Phones held sideways get a small "under construction" sign.  The Gnohio rule page's picture shows the SHARP stamp clearly.

## Nathan's words and decisions (2026-12-09)

- "On mobile, map button to dismiss map is barely visible, and landscape phone layout needs work."  (His Android phone, portrait and landscape screenshots.)
- Rotation lock: a web page cannot lock rotation on iPhones, and Android allows it only in full screen, so Claudia offered a "turn your phone upright" screen.  Nathan: "that seems intrusive so, how about a under construction banner."  Claudia's draft for the sign (below) was agreed: "Agreed.  It can be after 1 since it's just layout cleanup."  The real landscape layout waits until after 1.0; the sign comes now.
- 2f call 4 (Claudia's 2f review): the SHARP stamp is about 12 px in the new Gnohio picture, so the picture gets a tighter crop.
- **The map's close button, parked (v0.2):** Claudia traced the hidden button to the page being pinch-zoomed before the map opened (at 1.25 zoom on a 412 px phone, the button sits past the visible edge).  Nathan then tested portrait and landscape, at fit and zoomed inside the map, and the button showed every time ("the x button stays in the upper right").  The fix waits in TASKS until a tester hits it again.

## Read first

- `CLAUDE.md`, then the topbar styles in `css/style.css`.
- `tools/tutorial-shots.js` (the `gnohio` shot) and the 2f order and its Result.

## Do

1. `git pull` in `/srv/GW/Gnomeworks`.
2. **The sideways sign.**  On short landscape screens (landscape, height 500 px or less, and a coarse pointer: phones held sideways), show a small sign over the top banner's art that adds no height to the page:
    - It looks like a construction sign, with yellow and black hazard stripes like the ones painted in the shipping room.
    - Words (Claudia's draft, approved by Nathan): "🚧 Sideways play is under construction.  Turn your phone upright for the best fit."
    - A tap hides it for the rest of the visit (not saved), and it comes back on the next visit.
    - It never shows in portrait, on tablets, or on desktops.  It leaves the cog count readable.
    - Words, sizes, and the 500 px limit in config.
3. **The Gnohio picture.**  Recrop `assets/tutorial/gnohio.webp` with `tools/tutorial-shots.js` so the SHARP stamp on the box reads clearly (the slip and the stamped box still both in the picture).  Same size as the other pages.
4. Every number and word in `js/config.js`.  Bump `GW.VERSION` to the next draft number, run `node tools/stamp.js`, add a `CHANGELOG.md` entry, update `docs/ARCHITECTURE.md`, and write the version's Discord release note in `docs/releases/` (keep draft.107's known issue about the map's close button on a zoomed page).  Update `tools/smoke-test.js`:
    - At 915 x 412 on a touch device, the sign shows over the banner, adds no height (the room's top is where it is without the sign), and a tap hides it; at 412 x 915, 1280 x 800, and 1024 x 768 it never shows.
    - Run the full test.
5. **Screenshots** into `tools/out/`: the sign at 915 x 412, Day and Night, and the new Gnohio picture.  List them in the Result.
6. In the Result, record how long the build took and how much was the smoke test, and paste the release note.
7. Fill in the Result, set Status to Done, commit, and push.

## Do not

- Change the map viewer (parked, see above).
- Build a landscape layout (after 1.0), lock the rotation, or block play in landscape.
- Turn off pinch zoom for the page.
- Install anything.

## Done when

- Phones held sideways show the small under-construction sign, which costs no space and taps away.
- The Gnohio picture shows the SHARP stamp clearly.
- The smoke test passes, the screenshots exist, and the release note is in `docs/releases/`.

## Result (filled in by Claude Code)

