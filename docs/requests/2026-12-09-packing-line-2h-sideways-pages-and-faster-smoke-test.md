# Work order: Packing Line 2h, sideways pages that scroll, and a faster smoke test (v0.1)

**Status:** Reviewed
**Written by:** Claudia, 2026-12-09.  **Approved by:** Nathan, 2026-12-09 ("approved")
**Model:** Opus 5.5

## Goal

Two small housekeeping fixes before Gnafrica.  A phone held sideways can always reach the button on a How to Ship page or a new region card.  The smoke test runs its desktop and phone passes at the same time, so every build waits about half as long.

## Why

- **The sideways trap (2g call 1, Claudia's 2g review):** at 915 x 412, even without zoom, the How to Ship pages and the unlock card are taller than the screen, and "Got it!" (or "Next ›") sits below the bottom edge with no way to scroll to it.  A player who turns sideways while a first-time page shows is stuck until they turn the phone upright.  The real landscape layout waits until after 1.0 (Nathan, 2026-12-09: "It can be after 1 since it's just layout cleanup"); this order only makes sure nobody gets stuck.
- **The smoke test:** a full run takes about 20 minutes on Beast, most of every build (2f: 26 of 35 minutes; 2g: 24 of 33).  It runs the desktop pass, then the phone pass, one after the other.  Nathan's review rule (2026-12-08): "don't waste resources doing something twice if it isn't needed."

## Read first

- `CLAUDE.md`, then the 1q (tutorial pages), 1r (the unlock card), and 2g orders and their Results.
- `js/tutorial.js`, `js/regions.js` (`showCard`), and their styles in `css/style.css`.
- `tools/smoke-test.js`: how the desktop and phone passes, the `ONLY=` names, and the screenshots are run and reported.

## Do

1. `git pull` in `/srv/GW/Gnomeworks`.
2. **Sideways pages scroll.**  When a How to Ship page or the unlock card is taller than the visible screen, its panel scrolls inside itself (touch and mouse wheel), so the player can always reach "Got it!" or "Next ›".  Where it fits, nothing changes.  Keep the 2g zoom fix working (the panel still fits the visible area of a zoomed page).  Words and numbers in config.
3. **A faster smoke test.**  Run the desktop and phone passes at the same time (for example two browser contexts or two processes), with the same checks and the same screenshots.  Keep the output readable: each pass's lines stay grouped under its name, and the final "All clear" or the failure list covers both.  `ONLY=` keeps working.  Measure a full run before and after on Beast, and report both times.  If running them together makes any check flaky, keep that check in its own pass and say which.
4. Every number and word in `js/config.js`.  Bump `GW.VERSION` to the next draft number, run `node tools/stamp.js`, add a `CHANGELOG.md` entry, update `docs/ARCHITECTURE.md` and `docs/HANDOFF.md` ("How Claudia reviews": the new run time), and write the version's Discord release note in `docs/releases/` (its **Fixed** section covers the sideways pages; the smoke test is behind the scenes, so it stays out of the note).  Update `tools/smoke-test.js`:
    - At 915 x 412 on a touch screen, with no zoom: a first How to Ship page and the Gnohio unlock card can be scrolled until "Got it!" (or "Next ›") is on screen, and a tap on it works.
    - At 412 x 915 and 1280 x 800 the pages and the card look and work as they do at draft.108.
    - Run the full test.
5. **Screenshots** into `tools/out/`: at 915 x 412, a How to Ship page and the Gnohio unlock card, each at the top and scrolled to its button.  List them in the Result.
6. In the Result, record how long the build took, both smoke test times (before and after), and paste the release note.
7. Fill in the Result, set Status to Done, commit, and push.

## Do not

- Build the landscape layout (after 1.0) or change the pages' look upright or on desktop.
- Drop or weaken any smoke check to save time.
- Start the supplies menu layout pass (Claudia mocks it first, as its own order).
- Install anything.

## Done when

- Sideways, every How to Ship page and the unlock card can be scrolled to its button.
- A full smoke test takes clearly less time than about 20 minutes on Beast, with every check still in it.
- The smoke test passes, the screenshots exist, and the release note is in `docs/releases/`.

## Result (filled in by Claude Code)

**v0.2.0-draft.109, 2026-12-09.**  Build time: about 35 minutes (10:55 to 11:30 CST), of which the two full smoke runs took 20 and 11 minutes (the "before" run went in the background while I built).

**Sideways pages.**  `.tut-page`, shared by the How to Ship pages and the unlock card, already had `max-height: 100%` of its view; it now also has `overflow-y: auto`, `touch-action: pan-y`, `overscroll-behavior: contain`, and a thin scrollbar, so a page taller than the visible area scrolls inside its paper frame (the frame stays put, the content clips at its inner edge).  The page is its own scroller, so the view's `touch-action: none` does not block the swipe, and none of the window's capture listeners stop touchmove or wheel.  Each page drawn, each card step, and each card shown opens at its top (`scrollTop = 0` in `js/tutorial.js` `draw` and `js/regions.js` `drawStep` and `showCard`).  At 915 x 412 the welcome page has 161 px to scroll, the book's pages 191 to 303 px (the book adds the Back and Next row), and Gnohio's card (inline rule page there) 350 px.  The 2g zoom fix is untouched: the panel still fills only `screenPanel`'s visible area, and the 2g zoomed book and card check passes.  No new numbers or words, so nothing new in `js/config.js`.

**Upright and desktop unchanged.**  Besides the new smoke checks, I shot the first book page and Gnohio's card (both steps on the phone) at 412 x 915 and 1280 x 800 on draft.108 and draft.109 and compared pixels: the 1280 x 800 page is identical; the others differ only by antialiasing, at most 2 to 7 levels of 255, plus 23 pixels on one tilted postcard edge on the 412 x 915 card (the scrollable page is drawn as its own layer).  Nothing visible.

**Smoke test.**  The passes run at the same time, each in its own Chromium: desktop, phone, calm motion, phone polish (2g), and the new sideways pages.  Each pass's lines print together under `== <pass> (<seconds> s) ==` when it finishes, the final PROBLEMS list is grouped by pass, and a pass that throws is reported as a problem while the others finish.  `ONLY=` works as before and adds `sideways`; `SERIAL=1` runs the passes one after another.  No check was dropped or weakened, and no check went flaky running together, so none needed its own pass.
- **Before** (draft.108's serial runner, full run on Beast): **20 min 10 s**.
- **After** (full run on Beast): **11 min 13 s**, All clear.  Desktop 673 s, phone 508 s, sideways pages 18 s, calm motion 14 s, phone polish 11 s.  The desktop pass now sets the time; splitting it further would be the next gain if wanted.

**New check, `sidewaysCheck` (`ONLY=sideways`).**  At 915 x 412 on a touch screen with no zoom: the welcome page on a fresh save opens at its top, finger swipes (real CDP touch events on the page's left edge) bring "Got it!" on screen, and a tap closes it and marks it seen; every page in the book can be scrolled to its button; Gnohio's card from the debug bar's unlock, every step swiped to its button and tapped, closes with its rule page seen; a mouse wheel scrolls the welcome page at 915 x 412 without touch, and a click on "Got it!" works.  At 412 x 915 (touch) and 1280 x 800, no book page and no card step scrolls, every button sits inside its page, and the card's buttons work.  Run against draft.108's CSS, the check fails as it should ("swipes did not bring "Got it!" on screen (scrolled 0 of 161)").

**Screenshots** in `tools/out/` (on Beast, not committed):
- `2h-page-915x412-top.png`: the welcome page at its top.
- `2h-page-915x412-button.png`: the welcome page scrolled to "Got it!".
- `2h-card-915x412-top.png`: Gnohio's card at its top.
- `2h-card-915x412-button.png`: Gnohio's card scrolled to its rule page and "Got it!".

**Docs:** `CHANGELOG.md`, `docs/ARCHITECTURE.md` (pages taller than the screen; the smoke test's passes), `docs/HANDOFF.md` (2h done; "How Claudia reviews": the names list and the new run time), `docs/TASKS.md`, `docs/releases/README.md`, and the release note `docs/releases/v0.2.0-draft.109.md` (994 characters):

```
**Gnomeworks v0.2.0-draft.109** (2026-12-09)
Phones held sideways can always reach "Got it!" on the Packing Line's pages.

**Fixed**
- How to Ship pages and the new region card on a phone held sideways: they ran past the bottom of the screen, and "Got it!" (or "Next ›") could not be reached, so you had to turn the phone upright to go on.  Now the page scrolls inside its paper frame: swipe up on it (or use the mouse wheel) and tap the button.  Upright phones and desktops look the same as before.

**Known issues**
- The Santa hat shows a thin line inside its brim.  A fix is coming.
- On phones, the supplies menu needs a little scrolling.  A tidier layout is coming.
- Phones held sideways still squeeze the room.  A real sideways layout comes after 1.0; play upright for the best fit.

**How to update**
- Refresh the page (on a phone, pull down to reload).  The footer should read v0.2.0-draft.109.
- The Packing Line is still in testing: add ?ship=1 to the end of the game's address.
```


## Review (Claudia, 2026-12-09)

Accepted as built.  Read the diff (a small CSS change: the page and the card scroll inside their paper frame, each opening at its top) and the Result.  It changes layout, so under Nathan's review rule it got one targeted cloud run (`ONLY=sideways`): "All clear" in 23 s, with the same scroll lengths as Beast (welcome 161 px, Gnohio card 350 px), so the fix holds in the cloud's font too.  That run also proved the new runner works in the cloud.

- Checking the new test against draft.108's styles (it fails there) and comparing pixels upright and on desktop were both beyond the order and worth it.
- **The faster smoke test:** 20 min 10 s down to 11 min 13 s on Beast, no check dropped.  Splitting the desktop pass (now 673 s, the longest) is the next speed-up; not needed yet.
- **The release note:** trimmed under Nathan's new rule (2026-12-09, [releases/README.md](../releases/README.md) v0.2): Known issues stays, since the sideways line changed; How to update goes, since the steps did not change (790 characters).
