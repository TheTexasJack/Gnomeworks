# Handoff

For a fresh session picking up Gnomeworks.  Rewritten 2026-11-22, pause notes 2026-12-08; game version **v0.2.0-draft.110** (2i, 2026-12-09).  **Coming back after a pause? Start at "Start here after the pause" below.**  Read this, then [TASKS.md](TASKS.md), then whatever doc the work needs.

## Opening a new chat thread (Nathan, 2026-11-23)

Claude.ai does not carry GitHub access from one thread to the next, so each new thread needs Nathan's permission in his first message.  Nathan pastes this to open a thread:

    Claudia, new thread for Gnomeworks.  You have permission to read and write the Gnomeworks GitHub repo (TheTexasJack/Gnomeworks).  Read CLAUDE.md, docs/HANDOFF.md, and docs/TASKS.md.

Claudia keeps this block current and points to it when a thread is winding down.

## Where things stand

- **Live:** https://thetexasjack.github.io/Gnomeworks/ (repo `TheTexasJack/Gnomeworks`, branch `main`).  Everything is pushed; no open branches.
- **The game:** 6 gnome types (Tiny, Necromancer, Warrior, Cloner, Matryoshka, Wizard) plus the Megagnome, 148 collectibles, Day and Night themes, desktop, phone, and landscape phone layouts.
- **Events built:** shinies, Wild Magic, Clone Attack, the Megagnome and his crossbow hunt (with the Banana Monster boss).  How each works: [EVENTS.md](EVENTS.md).
- **Calm motion (draft.100, Alex's request):** a switch in the Info tab gives any player the gentle motion a device set to reduce motion gets.  `GW.calm()` in `js/motion.js` is the one question every script asks; each reduced-motion CSS rule has a twin under `html.calm` ([ARCHITECTURE.md](ARCHITECTURE.md)).
- **Beta 1, the Packing Line (behind `?ship=1`):** Gnomerica and Gnohio are built, and 5 good shifts open Gnohio for real (draft.106).  Eight regions to go for the 1.0 line.
- **Real play data:** Nathan reached 20B cogs and 8.75M clicks a second in about two days of light play, with every gnome count between 50 and 92.  The 15% price climb keeps counts low on its own.  Playtesters reach the Megagnome in about 5 to 7 hours (2026-11-08, a measurement, not a target).

## The Packing Line (Beta 1)

Nathan's shipping mini-game.  The design is in [DESIGNS.md](DESIGNS.md#packing-line); the art status is in [art-style/PACKING-LINE-PRODUCTION-CHECKLIST.md](art-style/PACKING-LINE-PRODUCTION-CHECKLIST.md).

- **Art: all 45 packages closed (2026-11-22),** approved, covered by existing art, or dropped by Nathan.  Masters are in `art-masters/packing-line/` and `art-masters/postcards/`.  **Approved art is cleared for integration through work orders (Nathan, 2026-11-22).**  Never use a `not-for-game/` folder.
- **Logos and paperwork drawn by Claudia as vector (SVG):** the GRIP mark (23), the TNP logo (27), and the APPROVED and DENIED stamps (32).  The work order (06), supply list (05d), shipping log (36), and The Daily Cog (35) are Nathan's blank parchment with code-drawn text on top.
- **Covered by the painted rooms:** the order board (the lower parchment frame), the STONKS ticker screen (code draws inside it), the conveyor (a button that opens the item menu; not animated), and the Report Card and Log clipboards.
- **Layer 1 rules are approved (2026-11-22):** correct supplies (every box gets peanuts, Soft has no rule, one tag per item, the tag table), Gnomerica orders ask for 1 item because it is the first tier, ~~one drag ships the whole pile down to the display copy~~ each order asks for a count set by the item's packing tag and shipping deducts only that count (1h, Nathan, 2026-11-23), score by region difficulty, tap a slip to read it full size, recoverable ticker.
- **Work orders and drivers are separate calls (Nathan, 2026-11-22):** each work order is stamped APPROVED or DENIED; any driver is sent away by closing the door with the chain.  Details and the two open points are in DESIGNS.md under "Work orders and drivers."  Fakes start after the first few shifts, so none of this blocks layer 1.
- **The wall map** is the approved small icon.  **The in-game full map is the stylized Brasswood v18** (`docs/art-style/proofs/gnomadica-v029-approved-sign-v18.svg`), chosen by Nathan 2026-11-23 over the plain generated v0.29 ("it looks better too").  `tools/map/region_states.py` renders its region states to WebP; the approved mocks are in `docs/art-style/references/region-map/` (v0.3).  The plain v0.29 stays the lore master ([art-style/ACTIVE-CARTOGRAPHY-HANDOFF.md](art-style/ACTIVE-CARTOGRAPHY-HANDOFF.md)).

## What's built, in order (1b to 2g)

The first target was a playable loop for Jarrett at the Dagorhir Thanksgiving (2026-11-25).  It was met two days early, and the build kept going.  Each step's work order and Result are in [requests/](requests/README.md).

1. **1b (done):** the room, the door and chain, the truck backed into the room, the grumpy driver.
2. **1c-2 (done, draft.79):** three work orders on the board, tap to read.
3. **1c-3 (done, draft.80):** the factory rests while the player is in the Shipping view.  No shinies, events, or pop-ups in the room.
4. **1d (done, draft.81):** tap the conveyor for the item menu, drag the ordered item into a cardboard box, close it, stamp it.  The phone screen holds still in the room.  **1d.1 (done, draft.82):** the label shows only the item's picture while the box is open, the stamp lands solid and on top, and the item menu sits on the supply drawer frame (05a).  **1d.2 (done, draft.83):** the stamp sits small and straight in the box's upper right corner, like postage (box face v0.3).
5. **1e (done, draft.84):** close the door to hand off, the driver reacts, the truck leaves, the report card, and the GRIP line on the STONKS screen.  **1e.1 (done, draft.85):** the report card keeps the town, item, and reason on one line each, shrinking long names to fit.
6. **1f (done, draft.86):** leaving the room mid-trip warns first (Stay or Send it off), a sent-off shift always shows its report card before the view switches, and the GRIP line fills the STONKS screen.
7. **1g (done, draft.87):** the computer opens the supplies menu (Stamps for now; drag the stamp onto a closed box), the stamp tray is gone, the belt glows with a tag at the start of a trip, the computer glows while a box waits for its stamp, and every tip follows the instructions setting.
8. **1h (done, draft.88):** each order asks for a count set by its item's packing tag ("500 × Toilet Paper", "2 × Toilet"), one drag packs that count, and shipping deducts only that count, so the next shift can still be filled.  The tags are in `CONFIG.items` (`pack`).
9. **1i (done, draft.89):** the tags show (junk tiles, the "Packing rules" chart at the top of the supplies menu, the open box; never the slip), packing peanuts and bubble wrap go into the open box from the supplies menu's Packing section, a missing one scores "No peanuts" or "No bubble wrap" (Breakables), and the report card shows each row's main reason and "+N".  Junk on a closed box shakes too.
10. **1j (done, draft.90):** FRAGILE and HEAVY from the supplies menu's Stickers section go on a closed box, in the box face's upper left; a missing one scores "No FRAGILE" or "No HEAVY"; the "Packing rules" chart hides with instructions off.  Gnomerica's correct supplies rule is complete.
11. **1k (done, draft.91):** polish.  The "Packing rules" chart minimizes behind a code-drawn chevron (open the first time, minimized after), the door rolls up and down like a garage door, a view button tapped after the chain stays lit until the switch, and the open box's pictures sit on bare cardboard.
12. **1l (done, draft.92):** every slip is stamped APPROVED or DENIED (with a BAM) before it is packed, glitter fakes appear on some boards from shift 4, TNP's red line joins GRIP's on the STONKS screen, and the Packing Rules bar always shows.
13. **1m (done, draft.93):** from shift 4 some trips are TNP trips, the elf imposter in Gnomerica's fake truck (25%, never more than 2 in a row).  Sending him away drops TNP; filling his orders drops ours and lifts TNP, and he goes happy.  An unstamped real order is now "Not approved", a small hit.
14. **1n (done, draft.94):** the region stamp is only a mark, so stickers and the stamp go on in any order.  The player hands a closed box over by dragging it to the driver, who sets it on the stack; an open box, or one dropped elsewhere, springs back.  A "Hand it to the driver!" tag and a glow on the driver show while a closed box waits.
15. **1o (done, draft.95):** every closed box wears its shipping label (town, region, "via GRIP") per box face v0.3; the driver sets a box on the stack in one smooth arc with a single settle; the Report Card clipboard reopens the last card and the Log clipboard opens the Shipping Log, a short funny log per shipped box (lines from `docs/lore/shipping-log-v0.1.md`), saved with the last shift.
16. **1p (done, draft.96):** the two clipboards wear faces drawn in code (REPORT CARD with the last shift's ✔ and ✘, SHIPPING LOG with a red truck and ruled lines), both glow after a shift until opened, and an approved fake's box gets its own log lines and end (lore v0.2).
17. **1q (done, draft.97):** the tutorial's first five pages, each once per save at its moment, with real room shots (`tools/tutorial-shots.js`), the How to Ship book (two spots behind `CONFIG.shipping.tutorial.book.place`, Nathan's pick), "Good shift! ⭐" on the card with `goodShifts` in the save, and only the Log clipboard glowing after a shift.
18. **1q.1 (done, draft.98):** Nathan's bookshelf on the wall is the How to Ship button (placed from his mocks, glowing until the book is first opened), the `top` spot is gone, and a good shift needs every row ✔ (an approved fake spoils it).
19. **1q.2 (done, draft.99):** at Night the shelf shows Nathan's painted night shelf, with no code dim.
20. **1r (done, draft.101):** Nathan's clean map on the wall in the upper frame opens the map viewer (only unlocked regions in color, its own pinch and pan), and the unlock card ("Drivers can now deliver to a new region!", the close-up, and the three postcards in a stack) shows from the debug bar's "Unlock next region."  The save's `regions` is 1 for everyone; nothing in play unlocks a region until the Gnohio build turns on `CONFIG.shipping.regions.liveUnlock`.
21. **2a (done, draft.102):** with more than one region unlocked (only through the debug bar for now), orders come from every unlocked region, the supplies menu holds every unlocked region's stamp, slips show the town only, the label's region line follows the stamp on the box, and Gnohio scores its own 12 and 3.  Drivers stay Gnomerica's until 2b.
22. **2b (done, draft.103):** each trip's truck and driver (or fake truck and elf) come from one unlocked region with a fleet entry (`CONFIG.shipping.fleet`), at random; Gnohio's four pictures are placed on both layouts; the debug bar has "Next truck: <region>" and "Next: elf".
23. **2c (done, draft.104; replaced by 2f):** from 2 unlocked regions every slip asks for 5 to 10 safety stickers; the Stickers section's Safety stickers tile puts the first on by a drag, then each tap adds one (a badge shows the count, a minus peels one off); they fill the box face's lower right in rows of 5; only the exact count scores right.  The phone's small slip and label fixes from the 2a review, and Gnohio's driver at 1.08.
24. **2d (done, draft.105):** Gnohio's rule page (safety stickers and town-only slips, pointing to the wall map) on Gnohio's unlock card, inline on the wide card and after "Next ›" on a phone; it joins the How to Ship book, and a save already at 2 regions gets it on entering the room.  Gnohio's 16 road lines in the shipping log.  The phone's small slip and label keep at least 2 px of margin (the smoke test checks it), and the debug bar wraps on a phone.
25. **2e (done, draft.106):** the real unlock.  The good shift that reaches 5 opens Gnohio, and its unlock card (with its rule page) shows when that shift's report card closes; a save already past 5 opens on its next good shift.  While Gnohio is locked the good shift line reads "Good shift! ⭐ 3 of 5 for Gnohio," and the map viewer tags Gnohio "Gnohio: 3 of 5 good shifts."
26. **2f (done, draft.107):** the warning stamps replace the counted safety stickers (Nathan, 2026-12-09).  From 2 unlocked regions the Stickers section adds SHARP and ELECTRONICS stamps; they go on a closed box like FRAGILE and sit in the box face's lower right.  A sharp item needs SHARP and an electronic one ELECTRONICS ("No SHARP stamp," "No ELECTRONICS stamp"); heavy items still need only HEAVY.  Gnohio's rule page is new (`gnohio-warn`), so saves that saw the old one see it once.  Everything from 2c's stickers is gone.
27. **2g (done, draft.108):** phone polish from Nathan's 2026-12-09 phone test.  Phones held sideways show a small construction sign over the banner (taps away for the visit).  The map viewer, the tutorial page, and the unlock card follow the visible area (`GW.util.screenPanel`), so a page zoomed before they open no longer hides their buttons; a tap on the dark area around the map also closes it.  Gnohio's rule picture crops close on the SHARP stamp.
28. **2h (done, draft.109):** a How to Ship page or the unlock card taller than the screen (a phone held sideways) scrolls inside its paper frame to its button; upright and desktop look as before.  The smoke test runs its passes at the same time: a full run on Beast went from 20 min 10 s to 11 min 13 s.

**Truck and driver placement is approved on desktop and phone (Nathan, 2026-11-22, tested again 2026-11-23).**  Each new region's truck and driver gets its own placement pass when it is built: later drivers are slightly taller and each truck has small differences.  **The box has the stage:** packing pieces may cover the driver.

**Beta 1 (Nathan, 2026-11-23):** the Packing Line behind `?ship=1` is called **Beta 1**.  The demo loop was done Monday morning, ahead of schedule, so work keeps going; pushes to Beta 1 are fine.  **Production post-mortem when Beta 1 is done (Nathan):** a post-mortem with every statistic we can get on how it was made: work orders, review rounds, commits, coding and build times, draft versions, and the delays between steps, from the work orders, git, and the chats.  The game is in a post-beta, pre-1.0 stage (Nathan, 2026-11-23).  Each Result records its build time from 1f on (the earlier ones are in the chat and the commit times).

After Thanksgiving: the other three box types.  (The supplies rules, the garage-door roll, and APPROVED and DENIED are built: 1i, 1j, 1k, 1l.)

## The 1.0 line (Nathan, 2026-12-07)

Nathan: "we are already well past what he wants so what we need is a finished product.  If we need to move much over to future, that's fine.  But I think at a minimum, we get the shipping lane done, setup the additional producers and then present it.  The rest really needs coordination with him."

- **For 1.0:** the shipping lane done, the additional producers set up, then present it to Jarrett.
- **Everything else** moves to the future and waits on coordination with Jarrett.  He is testing The SpaceCow Protocol first (built with ElevenLabs sound effects and music), and then he tells us what he wants for Gnomeworks.
- **The shipping lane covers all ten regions (Nathan, 2026-12-07):** "lets get through all the areas, not just the inner island."  The art for every region is already approved (trucks, drivers, elves, fake trucks, the four box types, supplies, Gni's objects, runes, postcards), so the work is design talk and work orders.
- **Art stays with Mara for the rest of Gnomeworks (Nathan, 2026-12-07):** "For now, we use Mara if we need art."  The switch off Mara comes later.  "Testing and transitioning art mid project is asking for a lot of wasted time and adjustment."  Creative Claw and ElevenLabs are connected in Claudia's cloud thread but are not used for Gnomeworks art.
- **Lore gap before Gnonmoon:** no Gnonmoon place has Factory Imports, so Gnonmoon has no destinations (found by 1c-1).  A gazetteer pass fixes it before the Gnonmoon build.
- **Open, Claudia's drafts waiting on Nathan:**
    - Producers go in as plain producers for 1.0 (art, price, rate, upgrades, a station).  Their mini-games (Bortho's cog match, the Engineer's valves, and the rest) come later.
    - Which six fill the six empty stations.  There are seven candidates (see TASKS, Proposal backlog).
    - Which regions bring which producer.  With all ten regions in, DESIGNS.md's plan works as written (the Moonsmith comes with Gnonmoon, last); only that pairing is set.

## Start here after the pause (Claudia, 2026-12-08)

**Paste the opener from the top of this file** (it carries the GitHub permission).  Nathan paused Gnomeworks on 2026-12-08 to finish a few other projects.

- **Where it stands:** **v0.2.0-draft.106**, everything pushed, nothing in progress.  Gnohio is built and reviewed, 2a to 2e, all in one day and a morning (2026-12-07 and 08): orders, stamps, slips, the label, and scoring follow the unlocked regions (2a, draft.102); Gnohio's truck, driver, fake truck, and elf (2b, draft.103); safety stickers (2c, draft.104); Gnohio's rule page on the unlock card and its road lines (2d, draft.105); the real unlock with the progress count (2e, draft.106).  Each order holds Nathan's approval, Claude Code's Result, and Claudia's review: [requests/](requests/README.md), files `2026-12-07-packing-line-2a` to `2026-12-08-packing-line-2e`.
- **Next, in order:**
    0. **Done and reviewed: work order 2f (draft.107, 2026-12-09):** warning stamps replace the safety stickers.  [requests/2026-12-09-packing-line-2f-warning-stamps.md](requests/2026-12-09-packing-line-2f-warning-stamps.md).
    0. **Done, awaiting review: work order 2g (draft.108, 2026-12-09):** phone polish.  [requests/2026-12-09-packing-line-2g-phone-polish.md](requests/2026-12-09-packing-line-2g-phone-polish.md).
    0b. **Done and reviewed: work order 2g (draft.108, 2026-12-09):** the sideways sign, the map viewer on a page zoomed before it opens (and the book and the unlock card), the closer Gnohio picture.  [requests/2026-12-09-packing-line-2g-phone-polish.md](requests/2026-12-09-packing-line-2g-phone-polish.md).
    0c. **Done and reviewed: work order 2h (draft.109, 2026-12-09):** sideways pages and the unlock card scroll to their button, and the smoke test runs its passes at once (20 min down to 11 on Beast).  [requests/2026-12-09-packing-line-2h-sideways-pages-and-faster-smoke-test.md](requests/2026-12-09-packing-line-2h-sideways-pages-and-faster-smoke-test.md).
    0d. **Done: work order 2i (draft.110, 2026-12-09), awaiting Claudia's review:** the supplies menu gets tabs: Rules, Packing, Stickers, Stamps, one section at a time, all ten stamps on a phone with no scrolling.  Claudia's mock option B, approved by Nathan ("good.  draft approved.").  [requests/2026-12-09-packing-line-2i-supplies-menu-tabs.md](requests/2026-12-09-packing-line-2i-supplies-menu-tabs.md).
    1. **Nathan's test of 2e (draft.106).**  On a fresh browser or after the debug bar's "Reset regions": play good shifts with `?ship=1` and watch "Good shift! ⭐ 1 of 5 for Gnohio" count up, the map viewer's tag, and the fifth good shift opening Gnohio with its card and rule page.  `?ship=1&debug=1` adds the debug bar ("Unlock next region," "Reset regions," "Next truck," "Next: elf").
    2. **A housekeeping order before Gnafrica** (Claudia drafts it after the test): the supplies menu layout pass (the Stamps section's scroll and the PACKING heading that stays pinned; 2f took out the safety sticker minus, and the Stickers section now holds four tiles) (the Stamps scroll and the pinned heading went with 2i's tabs), and the smoke test running both layouts at once (done in 2h).  Also the 2e call on the map tag's size on a phone, if Nathan wants it smaller.
    3. **The Gnafrica design talk** (region 3 of 10), then its build in small orders (3a and on), the same pattern as Gnohio.  Known so far: Gnafrica packages need the temperature-controlled box (its art is approved, `art-masters/packing-line/10-13-boxes/`); multi-item orders and the box contents screen start with Gnafrica (approved 2026-12-07); Gnafrica's truck, driver, fake truck, and elf get a placement pass like 2b.  Open: how many good shifts open Gnafrica (only Gnohio's 5 is set), Gnafrica's score, how a multi-item order works on the slip, in the box, and on the label, its rule page, and its road lines (Claudia drafts them from the gazetteer).
    4. **The producers for 1.0** (see "The 1.0 line" above for the open drafts), then the remaining regions, the Daily Cog, and presenting it to Jarrett.
- **Release notes (Nathan, 2026-12-08):** from now on every version gets a Discord note, written by Claude Code with the version bump and handed to Nathan by Claudia.  The first, [releases/v0.2.0-draft.106.md](releases/v0.2.0-draft.106.md), covers the whole Gnohio update.
- **Overdue for Nathan:** the hat lip fix.  The Santa hat (December) has shown the inside-of-brim lip on every gnome since December 1.  January goes back to the classic hat.
- **Review rule (Nathan, 2026-12-08):** "if something isn't clean, we run it, but don't waste resources doing something twice if it isn't needed."  Claudia reads the diff, the Result, and its notes every time.  She runs a targeted check (`ONLY=<names>`) only when an order changes layout or text sizing (fonts differ between machines) or something looks off, and the full run only when Claude Code reports a failure or the targeted run finds something.
- **How Claudia reviews:** pull, read the diff and the Result, and when the rule calls for a run, use `ONLY=<names> NODE_PATH=$(npm root -g) node tools/smoke-test.js` in the background (names: rest pack polish leave fake elf tutorial region regionOrder fleet warn gnohio unlock calm phone sideways).  Since 2h the passes (desktop, phone, calm motion, phone polish, sideways pages) run at the same time and each prints its lines under its own heading with its time; `SERIAL=1` runs them one after another.  A full run on Beast takes about 11 minutes (was 20; the desktop pass sets the time); in the cloud expect less gain if it has few cores.  A targeted run takes about 5 minutes in the cloud.  Claude Code's `tools/out/` stays on Beast and is not committed; the cloud run makes its own screenshots.  Stress-test text with the longest names (town "Grit Spit and Fellers," item "Fire Extinguisher").  The cloud's fallback font (Gelasio) runs tighter than Beast's: the slip's SHIP TO gap is 1.64 px here and 3.64 px there, and the check needs 1 px (Nathan closed the font question 2026-12-08).  Map pictures are made in the cloud only (`rsvg-convert`); Claude Code never re-renders them.
- **Older thread notes** (2026-11-24, the 1r review and that thread's decisions) are in git history; every decision from them is in DESIGNS.md.

## Handing a work order to Nathan (his format, 2026-11-23)

When an order is approved and pushed, end the reply with this, exactly, so he can paste it into Claude Code:

    <order> is Approved and pushed ✅
    `/clear`, then:

    ```
    git pull, then do the work order docs/requests/<file>.md
    ```

Nathan runs it, then pastes Claude Code's Result and his own test notes back into the chat.  Claudia reviews, rules on the order's "calls for Nathan" with her pick for each, checks the order's release note against [releases/README.md](releases/README.md) and hands it to Nathan in a code block to post (she never posts it), and writes the next order.  Orders are Draft until Nathan approves; write his approval into the order (Status and "Approved by") before handing it over.  Claudia may push docs while Claude Code builds, but only new files or files the build won't touch, since both push to `main`.

## How the work flows now

- **Claudia (cloud Claude, in chat)** designs and reviews with Nathan and writes work orders in [requests/](requests/README.md).
- **Claude Code on Nathan's machine ("Beast")** builds from approved work orders and fills in each order's Result.  Setup and rules: [ENVIRONMENT.md](ENVIRONMENT.md#claude-code-on-nathans-machine-beast) and `CLAUDE.md` at the root.
- **Mara** (Nathan's ChatGPT) made most of the art.  Her quality dropped around 2026-11-19, so new art leans on Nathan's GIMP work and Claudia's vector drawing.  ChatGPT chats die without warning when image-heavy.

Our parcel company is **GRIP** (Gnuma Gnuma Regional Independent Parcels).  The rival is **TNP Corp** (The North Pole Corp).  Lore, the map (v0.29, gazetteer v0.27), trade, and region stamps are done; see lore/regions.md.

Expect side requests from Jarrett and his 6-year-old daughter too (she asked for the Banana Monster).  Handle them as small steps between Packing Line steps.

## Waiting on others

- **Nathan:** the hat lip fix in GIMP (keep canvas sizes).  **Overdue:** the deadline was December 1, and the Santa hat shows the lip all December.
- **Jarrett:** repo home and address (moving resets every save, so before launch), music, accounts and leaderboard, logo, license.

## How Nathan likes to work

- **Small steps, approval at each.**  Build, show screenshots or a short video, wait for "push."  Commit straight to `main` (no branches or pull requests).  He's said he doesn't need downloadable test builds: a mockup screenshot is enough.
- **Every change:** bump `GW.VERSION` in `js/config.js`, `node tools/stamp.js`, a `CHANGELOG.md` entry, the version's Discord release note in `docs/releases/` (Nathan's rule, 2026-12-08: [releases/README.md](releases/README.md)), `node tools/smoke-test.js` (add `NODE_PATH=$(npm root -g)` only in the cloud session), commit, push.  Keep the docs current as you go.
- **Ideas are drafts** until he approves them.  He wants honest pushback and his words followed exactly.  Don't ask him follow-up questions at the end of replies.
- **Repo writing:** two spaces after periods, no em dashes, no "not X, it's Y" phrasing.
- **Mara** is his ChatGPT and made most of the art.  He often fixes art himself in GIMP, and Claudia draws logos and simple shapes as vector art.  **Alex Gore** (his daughter) records voices.
- **Standing game rules:** no gambling mechanics unless Jarrett (the owner) directly asks for one, real taps only for anything rare, kid-friendly (cartoon splats are fine for this D&D crowd), phone first, every number in `js/config.js`.
- He plays on Linux Mint; Jarrett plays on desktop; testers use phones (one Android has reduced motion on).

## Things that bit us (so they don't again)

- Late-game lag came from rolling item drops once per gnome type per frame.  Roll once per tick.  Re-run the speed check after adding producers.
- An event that needs N hits must not spawn when fewer than N bolts or chances remain.
- Overlays inside the machine box can sit behind the Shop Floor; full-screen pop-ups go on `document.body`.
- New script files plus cached old ones can crash the page; that's what version stamps prevent.  Never skip `tools/stamp.js`.
- Numbers are capped at 1e300 (`maxNumber`).  Don't raise it.

## Map of the docs

| Doc | For |
| --- | --- |
| [README.md](README.md) | Index and people |
| [ENVIRONMENT.md](ENVIRONMENT.md) | Commands, tools, cloud-session quirks |
| [ARCHITECTURE.md](ARCHITECTURE.md) | Files, game loop, save data, math |
| [EVENTS.md](EVENTS.md) | Every built event |
| [DESIGNS.md](DESIGNS.md) | Agreed but unbuilt features |
| [ASSETS.md](ASSETS.md) | Art and sound files and the pipeline |
| [RECIPES.md](RECIPES.md) | Step-by-step how-tos |
| [INVENTORY.md](INVENTORY.md) | Every collectible (generated) |
| [TASKS.md](TASKS.md) | Status, backlog, known issues |
| [DECISIONS.md](DECISIONS.md) | Why things are the way they are |
| [lore/](lore/README.md) | The world, and the planned Gnomopedia |
