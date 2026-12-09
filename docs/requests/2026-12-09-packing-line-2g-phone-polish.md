# Work order: Packing Line 2g, phone polish: the sideways sign, the map viewer on a zoomed page, and the Gnohio picture (v0.3)

**Status:** Approved
**Written by:** Claudia, 2026-12-09 (v0.2 trimmed the map viewer fix; v0.3 puts it back after Nathan reproduced it).  **Approved by:** Nathan, 2026-12-09 ("so yes, if you want to fix that.")
**Model:** Opus 5.5

## Goal

Three fixes from Nathan's phone test on 2026-12-09.  Phones held sideways get a small "under construction" sign.  The wall map can always be closed, even when the page was zoomed in before it opened.  The Gnohio rule page's picture shows the SHARP stamp clearly.

## Nathan's words and decisions (2026-12-09)

- "On mobile, map button to dismiss map is barely visible, and landscape phone layout needs work."  (His Android phone, portrait and landscape screenshots.)
- Rotation lock: a web page cannot lock rotation on iPhones, and Android allows it only in full screen, so Claudia offered a "turn your phone upright" screen.  Nathan: "that seems intrusive so, how about a under construction banner."  Claudia's draft for the sign (below) was agreed: "Agreed.  It can be after 1 since it's just layout cleanup."  The real landscape layout waits until after 1.0; the sign comes now.
- 2f call 4 (Claudia's 2f review): the SHARP stamp is about 12 px in the new Gnohio picture, so the picture gets a tighter crop.
- **The map's close button (v0.3):** Nathan reproduced it: "IF you zoom the page first, then click the map, the map is fucky and you can't close it ... the issue was just that.  zoom first, then open the map.  note you cannot zoom on a standard horizontal phone, only landscape."  On his phone the page only pinch-zooms in landscape, so the bug lives where the sideways sign goes.  Earlier, under v0.2: Claudia traced the hidden button to the page being pinch-zoomed before the map opened (at 1.25 zoom on a 412 px phone, the button sits past the visible edge).  Nathan then tested portrait and landscape, at fit and zoomed inside the map, and the button showed every time ("the x button stays in the upper right").  That retest never zoomed the page first.

## Read first

- `CLAUDE.md`, then the topbar styles in `css/style.css`.
- The 1r (the map viewer) and 2e (the map tag) orders and their Results; `js/regions.js` (`openMap`, `closeMap`, the viewer's pinch, wheel, and drag) and the `.map-view`, `.map-close`, and `.map-tag` styles.
- Claudia's finding: the viewer is `position: fixed; inset: 0`, sized to the layout viewport, so it ignores page zoom.  With the page zoomed to 1.25 on a 412 x 915 phone (Chrome DevTools Protocol `Emulation.setPageScaleFactor`), the visible area is 330 px wide and the close button sits at x 356 to 402, out of sight.
- `tools/tutorial-shots.js` (the `gnohio` shot) and the 2f order and its Result.

## Do

1. `git pull` in `/srv/GW/Gnomeworks`.
2. **The sideways sign.**  On short landscape screens (landscape, height 500 px or less, and a coarse pointer: phones held sideways), show a small sign over the top banner's art that adds no height to the page:
    - It looks like a construction sign, with yellow and black hazard stripes like the ones painted in the shipping room.
    - Words (Claudia's draft, approved by Nathan): "🚧 Sideways play is under construction.  Turn your phone upright for the best fit."
    - A tap hides it for the rest of the visit (not saved), and it comes back on the next visit.
    - It never shows in portrait, on tablets, or on desktops.  It leaves the cog count readable.
    - Words, sizes, and the 500 px limit in config.
3. **The map viewer follows the visible area.**  While it is open, size and place the viewer to `window.visualViewport` (its offset, width, and height, updated on its `resize` and `scroll` events), so the map, its tag, and the close button sit inside what the player can see at any page zoom.  The close button keeps its size and safe-area insets on screen.  Where `visualViewport` is missing, the viewer works as today.
    - **A safety net:** a tap on the dark area outside the map picture also closes it.  A drag or a pinch that starts there still moves the map, so only a tap (little movement, short press) closes.
    - **The other full-screen panels:** check the tutorial pages and the unlock card the same way (page zoomed first, then opened).  If any is cut off or loses its button, give it the same fix, and list what changed.
4. **The Gnohio picture.**  Recrop `assets/tutorial/gnohio.webp` with `tools/tutorial-shots.js` so the SHARP stamp on the box reads clearly (the slip and the stamped box still both in the picture).  Same size as the other pages.
5. Every number and word in `js/config.js`.  Bump `GW.VERSION` to the next draft number, run `node tools/stamp.js`, add a `CHANGELOG.md` entry, update `docs/ARCHITECTURE.md`, and write the version's Discord release note in `docs/releases/` (its Fixed section names the map's close button on a zoomed page, the known issue in draft.107's note).  Update `tools/smoke-test.js`:
    - At 915 x 412 on a touch device, the sign shows over the banner, adds no height (the room's top is where it is without the sign), and a tap hides it; at 412 x 915, 1280 x 800, and 1024 x 768 it never shows.
    - With the page zoomed to 1.25 first, at 915 x 412 and at 412 x 915: the open map's close button lies inside the visual viewport, and a tap on it closes the map.
    - A tap on the dark area closes the map; a drag that starts there does not.
    - Run the full test.
6. **Screenshots** into `tools/out/`: the sign at 915 x 412, Day and Night; the map open on a zoomed 915 x 412 page; and the new Gnohio picture.  List them in the Result.
7. In the Result, record how long the build took and how much was the smoke test, and paste the release note.
8. Fill in the Result, set Status to Done, commit, and push.

## Do not

- Add a back-button close for the map (dropped in v0.3; the tap outside is the safety net).
- Build a landscape layout (after 1.0), lock the rotation, or block play in landscape.
- Turn off pinch zoom for the page.
- Install anything.

## Done when

- Phones held sideways show the small under-construction sign, which costs no space and taps away.
- With the page zoomed before the map opens, the map still fits the screen and closes with its button or a tap outside.
- The Gnohio picture shows the SHARP stamp clearly.
- The smoke test passes, the screenshots exist, and the release note is in `docs/releases/`.

## Result (filled in by Claude Code)

