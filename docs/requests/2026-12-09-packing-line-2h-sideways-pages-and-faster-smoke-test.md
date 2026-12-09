# Work order: Packing Line 2h, sideways pages that scroll, and a faster smoke test (v0.1)

**Status:** Approved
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

