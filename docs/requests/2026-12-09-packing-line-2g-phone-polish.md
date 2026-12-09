# Work order: Packing Line 2g, phone polish: the sideways sign, the map viewer on a zoomed page, and the Gnohio picture (v0.3)

**Status:** Reviewed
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

Built 2026-12-09 as **v0.2.0-draft.108**.

**The sideways sign.**  `js/main.js` adds a `button.sideways-sign` to `.topbar` (now `position: relative`) and shows it only while `(orientation: landscape) and (max-height: 500px) and (pointer: coarse)` matches (the 500 from `CONFIG.layout.sideways.maxHeight`).  It is absolutely placed in the gap between the title and the cog counter, so it adds no height and never covers the counter.  Yellow face, black and yellow hazard-stripe border, Claudia's approved words.  On phones under 720 px wide the counter sits below the banner, so there the sign runs to the banner's right edge, and its words shrink (11 px down to 9 px at the least) until it fits the banner.  A tap hides it for the visit; nothing is saved.  Night dims it like the slips.  Words, font sizes, width, gaps, and the 500 px limit are in `CONFIG.layout.sideways`.

**The map viewer on a zoomed page.**  Reproduced first: at 1.25 zoom on 412 x 915 the visible area was 330 px wide and the close button sat at x 356 to 402; at 915 x 412 it sat at x 859 to 905 of a 732 px visible area.  New `GW.util.screenPanel(el, then)` (`js/util.js`): while a panel is open it covers `window.visualViewport` (offset, and size times scale) and is scaled by 1 / scale from its corner, so the map, its tag, and the close button sit inside the visible area at their usual size and safe-area insets.  It refits on the visual viewport's `resize` and `scroll`.  Pointer and wheel spots go through `local(e)` (the viewer's own pixels), so drag, pinch, and wheel work at any zoom.  Without `visualViewport` it does nothing and the viewer works as before.  After the fix, on the zoomed 412 x 915 page the button is at x 285 to 322 and on 915 x 412 at x 687 to 724, both inside.

**The safety net.**  A tap on the dark area off the picture closes the viewer: one finger, at most 10 px of movement, lifted within 500 ms (`regions.map.tap`).  A drag or a pinch from there still moves the map.  After the close button or such a tap closes it, the rest of that press (pointerup and click) is kept from the room for up to 700 ms (`tap.eatMs`), so the tap never lands on the room under it.  No back-button close.

**The other full-screen panels.**  Both were cut off on a page zoomed first, so both got the same fix (`screenPanel`):
- The tutorial page view (`js/tutorial.js`, the book and first-time pages): at 412 x 915 zoomed 1.25 the page ran from x 16 to 396 against 330 visible.  Now 13 to 316.
- The unlock card (`js/regions.js`): at 412 x 915 zoomed its "Got it!" sat at y 718 to 761 against 732 visible.  Now the card runs 100 to 632, "Got it!" 574 to 609.

**Found, not fixed (outside this order):** held sideways at 915 x 412 with no zoom at all, the tutorial page and the unlock card are taller than the screen, and "Got it!" sits below the bottom edge (the book's at y 482, the card's at y 458 to 518, on a 412 px screen), with no way to scroll to it.  A player who turns sideways while a first-time page shows may be stuck until they turn the phone upright.  This belongs to the landscape layout after 1.0, but Nathan may want a small fix sooner.  Noted in TASKS and in the release note's Known issues.

**The Gnohio picture.**  `tools/tutorial-shots.js gnohio` now crops the box half close on the box face's lower right: the crop is 6 SHARP-stamp widths wide, with the end of the shipping label above the stamp and the box's corner beside it.  The stamp is about 40 px wide in the 480 x 300 picture (was about 12).  The open work order stays on the left.  Same size as the other pages.  The stamp art itself is thin red line work, so it reads as a stamp but not boldly; a bigger stamp on the box would be a game change, not a crop.  I tried 4.2 and 5 stamp widths too: the stamp grew a little but went soft and the label dropped out of frame.

**Smoke test.**  New `phoneCheck` (`ONLY=phone`): the sign shows at 915 x 412 on a touch screen, over the banner and clear of the counter, the room's top stays put when a tap hides it, and it does not come back in the same visit; at 412 x 915, 1280 x 800, and 1024 x 768 it never shows.  With the page zoomed to 1.25 first (Chrome's `Emulation.setPageScaleFactor`), at 915 x 412 and 412 x 915: the map and its close button lie inside the visual viewport, the button is still full size, and a real tap on it closes the map; a drag from the dark area keeps it open and moves the map; a tap there closes it and the room hears nothing; a tap on the picture keeps it open.  On the zoomed 412 x 915 page the book and its "Got it!" and the unlock card and its "Got it!" are inside the visible area, and a tap on the book's "Got it!" closes it.  `regionCheck`'s room-tap check now reopens the viewer, since that tap lands on the dark area and closes it.  Full run: all clear.

**Screenshots** (in `tools/out/`):
- `2g-sign-915x412-day.png` and `2g-sign-915x412-night.png`: the sign at 915 x 412, Day and Night.
- `2g-map-zoomed-915x412.png`: the map open on a 915 x 412 page zoomed to 1.25.
- `2g-gnohio-picture.png`: the new Gnohio picture (a PNG copy of `assets/tutorial/gnohio.webp`).

**Time.**  About 33 minutes from `git pull` (10:07) to the full test passing (10:39).  The smoke test took about 24 of them: a 3 minute targeted run (`ONLY=phone,region,tutorial`) and the full run at 20 minutes 45 seconds.

**Release note** (`docs/releases/v0.2.0-draft.108.md`, 1457 characters):

```
**Gnomeworks v0.2.0-draft.108** (2026-12-09)
Phone fixes: the map always closes, and phones held sideways get a heads-up sign.

**New**
- Sideways sign: on a phone held sideways, a small construction sign on the top banner says sideways play is under construction.  It takes no space from the game.  Tap it to hide it until your next visit.
- Map safety net: a tap on the dark area around the map closes it.  Dragging or pinching from there still moves the map.

**Changed**
- The Gnohio page in the How to Ship book has a closer picture of the box, so the SHARP stamp is easy to read.

**Fixed**
- The map's close button: on a phone page that was zoomed in before the map opened, the close button could end up off screen.  The map now fits what you can see, with its close button in the corner, at any zoom.  Thanks Nathan for tracking it down.
- The How to Ship pages and the new region card also fit the screen on a zoomed page.

**Known issues**
- The Santa hat shows a thin line inside its brim.  A fix is coming.
- On phones, the supplies menu needs a little scrolling.  A tidier layout is coming.
- Phones held sideways squeeze the room, and a How to Ship page or a new region card can run past the bottom of the screen there.  Play upright for now.

**How to update**
- Refresh the page (on a phone, pull down to reload).  The footer should read v0.2.0-draft.108.
- The Packing Line is still in testing: add ?ship=1 to the end of the game's address.
```


## Review (Claudia, 2026-12-09)

Accepted as built.  Read the diff, the Result, and the release note.  The sign's words sit in a fixed space on the banner, so under Nathan's review rule it got one targeted cloud run (`ONLY=phone`): "All clear," and the cloud's 915 x 412 screenshot shows the sign clear of the cog counter.

- The sign, the map viewer sized to what the player can see, the tap outside, the closing tap kept from the room, and the same fix for the book and the unlock card all match the order.  Reproducing the bug headless before fixing it was the right move.
- **Call 1 (sideways, "Got it!" sits below the screen with no way to scroll, even without zoom):** this one is a trap, beyond a layout nicety, since a first-time page can leave a sideways player stuck.  **Ruling:** fix it in the next order (2h): the pages and the card scroll inside themselves when taller than the screen.  The real landscape layout still waits until after 1.0.
- **Call 2 (SHARP reads as thin lines):** leave it.  Nathan judged the stamp readable even small (2026-12-09).  If it ever needs to stand out, a heavier stroke in the SVG does it at the same size on the box.
- **The release note:** Claudia took out "Thanks Nathan for tracking it down," since Nathan posts the note himself (1,423 characters).  He can put it back if he wants it.
