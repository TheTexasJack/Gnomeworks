# Designs not built yet

Features that have been talked through but have no code.  Each one lists what Nathan **decided**, what is still **open**, and what art it needs.  Anything marked "draft" was Claudia's suggestion and is not approved.

## Megagnome and the hunt

**Built and complete (draft.54 to draft.61; Nathan closed it 2026-11-04).**  Kept here as the record of how it was designed.  No open items.

**Built in draft.54** (see [EVENTS.md](EVENTS.md)).  Kept here as the design record.

The event clicker.  Discussed 2026-11-02.

**Decided**

- **One Megagnome per player, ever.**  A big late-game purchase.
- He is the **event helper**: he spends his **event charges automatically** during events.  That is the idle pull.  Players don't tap him.
- He **gives the player first crack**: he waits a few seconds after an event starts before helping.
- **Charges come from a hunting mini-game**, not from feeding him gnomes.  (The earlier "feed him 200 Tiny Gnomes" idea was dropped; it broke the price math, and two days of real play showed counts stay under 100 anyway.)
- **The hunt:** a small box pops up.  Prey moves back and forth.  Drag down to pull the crossbow back, aim, release to fire.  **One hit kills.  You can miss.  Every shot costs cogs.**  Hits are food, food refills his charges, with a gulp and a burp.

- **Price: 100B cogs.**  Several days of play; a goal to shoot for.
- **He's listed in the shop from the start**, unlike other gnomes that appear when unlocked, with a short checklist of his requirements and his cost, and a countdown to when you can afford him (like the shop meters).
- **Events only.**  He makes no clicks.
- **Food counter next to his icon.**  Each hunt kill is 1 food.  He spends food automatically on events.  **Max 5 food**, enough to cover one missed event (a Clone Attack is 4 clones).
- **Hunt cooldown:** a delay before you can hunt again, so food builds up over time instead of all at once.
- **Crossbow art without the string**; the string is drawn in code so it stretches with the pull.  Bolt as its own image.

**Draft details (not approved)**

- Clone Attack: every few seconds he eats one clone (1 charge), the loot comes back like a sploosh.  If you're on the Machine view he handles the clones off-screen and a toast tells you ("The Megagnome ate 3 clones while you were busy.  BURP.").
- Wild Magic: he catches a regular spinning item now and then; the golden cog stays for real hands.
- Shinies stay hands-only.  He never touches them.
- With an empty belly he sits there looking sad and hungry.
- Shot price around 5 seconds of production, so a good hunter profits a little and a sloppy one breaks even.
- The prey starts slow and speeds up with each hit.
- The prey is its own wild game (boars, running turnips, fat chickens, walking mushrooms), **not Tiny Monsters**, since those are the collection.  Cartoon, no blood.
- Name ideas: Gnomezilla, Gnomelith.

**Open**

- Nothing; numbers settled 2026-11-02 (below).  Tune after play.

**Prey and hits (decided 2026-11-02)**

- No hit poses.  A kill shows a cartoon burst image instead; Nathan sends a few colors and Claudia picks what reads best on the Day and Night hunts.
- Death sound: Alex records a silly "UGH!" (a few takes get picked at random).  Then she gets the "Voices by Alex" credit.
- **Banana Monster boss**, requested by Jarrett's 6-year-old daughter: takes **3 hits**, white or yellow burst, and tiny bananas fly out when he goes down.  Draft: rarer than normal prey, and worth more food to make the 3 bolts worth it.
- **Banana Monster Trophy**: a 4th Legendary Treasure for her (fills the treasures row to 4).  Art from Nathan.  Draft: it only drops from beating the Banana Monster boss in a hunt (a chance each time, guaranteed by some number of boss kills), so it's the one Legendary you earn by hunting instead of from a gold shiny.

**Numbers (approved 2026-11-02)**

- Requirements: own a Gnome Cloner and the Wild Magic upgrade, plus 100B cogs.
- Hunt cooldown: 10 minutes.
- 5 bolts per hunt; each shot costs 5 seconds of production.

**Art needed (Mara)**

- Megagnome: idle, chomping, burping (same canvas so the swaps line up), visibly huge.  A shop badge.
- Crossbow (one image; the code rotates it), a bolt.
- 4 or 5 prey kinds, each with a normal pose and a "hit" pose (puff or X eyes).
- Optional hunt backdrop (the scenic banner can stand in).
- Optional: a burp recorded by Alex.

## Packing Line

Nathan's sorting game, first mini-game in line.  Discussed 2026-11-02, reshaped 2026-11-03.

**Live for every player from draft.122 (work order P3.1, Nathan 2026-12-11).**  "its time to move shipping out from under the ?=ship=1 tag.  it moves to normal.  /?ship=1 can be retired for now.  but in the future, we'll use something like this for dev testing and release."  Beta 1 (built behind `?ship=1`, draft.70 to draft.121) is history; `CONFIG.shipping.enabled` stays as the switch.

An early Claude doc ("Gnomeworks Packing Line: Design and Asset Guide", v0.1) predates every decision below and is retired.  This file is the current design.

The idea: the clicker is the farm, the shelf is the warehouse, the Packing Line is where the stock goes out.  Emptying the shelf is the point.  An empty shelf sends the player back to the gear to click more.  A shipping game grows out of the clicker.

**Decided**

- The player drags **one item tile** from the shelf into a box.  One drag ships a big batch.
- **Shipping removes items from the shelf.**  Players can sell off everything they have.
- **Every item stops at 1.**  The last one is the display copy, so collections and shelf tiles never go dark.
- **Swipe:** when the dock is built as a view, add `'shipping'` to `views` in config so phones can swipe to it (draft.67).
- **Open and Close buttons.**  Open raises the shipping door and makes the shelf draggable.  Close shuts it, and the player goes back to the clicker.
- **Destinations come from the Gnomadica map and gazetteer** (decided 2026-11-04).  Each region gets its own stamp; towns are the address line.  Early shifts check only the region stamp, later shifts check the town too.
- **Every island is its own region:** Gnufoundland, Shen Shin, Slaanilok, Gni, and Gnonmoon, alongside the five main-island regions.  Ten regions, ten stamps.
- **Regions unlock as you go:** after a set number of successful missions, the next region opens.  Gnomerica (the factory's home) is first.  Its unlock also opens that region's Gnomopedia entries.
- **The gazetteer's imports and exports are base values.**  The game reads a destinations file generated from the gazetteer, so lore and game never drift apart.
- **Variable needs and a market for imports and exports are held for a separate future game,** kept out of the Packing Line.
- **Region unlock by expedition (Nathan's idea, 2026-11-04, details open):** after enough successful missions, an Expedition button appears.  The player drags a few crew from the factory into a small adventure squad (mostly cosmetic) and sends them off.  About 10 minutes later the squad returns with a short story: why the region opens up, who matters there, and what they want.  The region is then unlocked.
    - **Theater, not a mini-game** (Nathan): the squad is about five adventurers from the factory.  They are not counted or spent, and sending them never touches production.
    - **Guardrails (agreed):** the timer runs while the player is away; the expedition always succeeds, and any mishaps are only funny.
    - The return story doubles as the region's first Gnomopedia entry, and "what they want" can become that region's first order on the order board.
    - **Unlock order (decided):** a counterclockwise spiral around the map.  Gnomerica is home.  The main island goes Gnohio, Gnafrica, Slanic, Gno Dao Cradle.  The outer islands go Gni, Slaanilok, Shen Shin, Gnufoundland, Gnonmoon.  The pattern itself is the reason.
    - **Each unlock adds a new thing to watch for and a new step in sending a package.**  Details to be worked out later.
    - ~~Future producers come from regions** (Nathan, 2026-11-04): a region unlock can unlock the producer that region supplies.  Gnonmoon is last, so the **Moonsmith is last** too.  The other pairings are open.~~
    - **Replaced (Nathan, 2026-12-10): producers come from their regions in lore only.**  "We are basically balancing two games that only have one connect and I think, we just give them a cost to buy and add whatever animation we want."  New producers unlock and sell like the first six (a cog cost), with no tie to the Packing Line.  The Moonsmith still comes from Gnonmoon in the lore.
    - **Not every region brings a producer.**  A region can bring some other thing or an event, or nothing at all.
    - **Lore decides the pairing, and producer prices are balanced on their own.**  The shipping game only unlocks a producer; it does not set its price.  Balancing the two together would force placements that break the lore (like moving Mycelia's mushrooms to the wrong region).
    - **The producer list can change** to fit this structure, to make a better mini-game, or because Jarrett (or Elana) asks.
    - **Heroes are a separate, long-term idea:** named hero characters who sit in the background for lore and moments like this.  They need their own design, apart from the expedition squad, and are not needed now.
- **Shipping does not pay cogs.**  It earns **Stonks** (Nathan's pick, ties to the stock ticker; placeholder icon 📈).
- **Stonks is a score, never spent (Nathan, 2026-11-15).**  Stonks is simply the marker that TNP Corp is measured against.  Nothing in shipping costs anything: stamps, boxes, stickers, and every other supply are free.  There is no Stonks shop.  This keeps the shipping game what it is: an organizer and a Simon Says variant.
- Clone Attack on an emptied shelf stealing 1 sock is fine (and funny).
- ~~Math before code: stamp prices and upgrade costs get a pass before building.~~  Retired 2026-11-15: nothing in shipping costs anything.

**Math pass notes (2026-11-03, model at early, mid, and Nathan's day-2 numbers)**

- Paying per item at the item drop bonus is worthless: under 2 seconds of production even for a 90% drag late game.  Any per-item price has to scale with the game (for example, priced in gear turns).
- A percentage drag takes about that percentage of ~35 minutes to grow back, at every stage, because growth compounds.  Shoebox holes refill in minutes, Container holes in about half an hour.
- Shipping limits itself: nothing ships faster than the machine makes it.  The first open of a full shelf is a big one-time payout, and after that each sell-off pays for whatever built up since.
- ~~Box upgrades (Shoebox 10%, Crate 25%, Pallet 50%, Shipping Container 90%) as speed upgrades.~~  Dropped 2026-11-04 (Nathan): boxes cost nothing, and the challenge is the packing match.

**Order of work (Nathan, 2026-11-04):** finish the lore pass, then nail down the full gameplay mechanics, then make assets, then build.  (Status 2026-11-22: lore, layer 1 mechanics, and all 45 art packages are done; the build is next.)  First mechanics to settle: how much of a pile one package ships, what the Stonks shop sells (if anything), and what a failed shipment does to spendable Stonks versus the ticker line.  (2026-11-15: Stonks is score only and nothing is bought, so a failure just drops our line and lifts TNP's.  The pile question has a draft answer in Purchase orders below.)

**Shipping log (Nathan, 2026-11-04, decided; build after the core)**

- After a package ships, the player can open its **shipping log**: about **10 short entries** on how the journey went, auto-filled at random from a pool of events.  Flavor only: it changes nothing in the game.
- The pool can mix general road events with region lines (crossing Gnod Dam, a stop in Gassy Dog, a Lantern Chain ferry) and lines about the packing (a tracker pinging from the mountains, an 800 lb "light" box).  Event logic is still to be written.
- **The lines and how a log is built:** [lore/shipping-log-v0.1.md](lore/shipping-log-v0.1.md) (Claudia's draft, approved by Nathan 2026-11-23): about 8 entries with clock times (start, 4 or 5 road lines, 1 or 2 packing lines that match the box, the end line for its result; an elf's box gets TNP's lines).
- **Built in 1o (draft.95):** the right clipboard under STONKS opens the **Shipping Log** for the last shift, the work order's parchment (approved as the log page, checklist 36) listing each shipped box (its ✔ or ✘, town, and count and item).  A tap on a box opens its log, built from the lore doc's lines (copied into `CONFIG.shipping.log`) once at the hand-off and saved, so a reload shows the same lines.  A tap or Escape steps back, then closes.  Boxes kept from TNP or never shipped have no log.  The left clipboard opens the last report card again (nothing new is scored).  Before the first shift neither does anything.  Only the last shift is saved (`lastShift`).
- **Built in 1p (draft.96):** each clipboard wears a face drawn in code on its paper so it says what it is: the left a tiny report card (REPORT CARD on two lines, then three rows with the last shift's ✔ or ✘, empty boxes before the first shift), the right SHIPPING LOG on two lines with the address label's red truck and three ruled lines.  After each shift both glow softly until each is opened once (a tip, off with instructions off; steady with reduced motion), remembered in the save.  An approved fake's box gets GRIP's lines, one of the two "approved fake" lines in the middle, and its own end (lore doc v0.2).

**Packing complications by region (Nathan, 2026-11-04, decided; details open)**

Each region unlock adds one complication, and they stack.  Some apply to every package from then on, and some only to packages bound for that region.

| Unlocks with | New requirement | Applies to |
| --- | --- | --- |
| Gnomerica | The correct supplies in the box (see Correct supplies below) | Every package |
| Gnohio | ~~Safety stickers, 5 to 10 per box~~ Warning stamps: SHARP and ELECTRONICS (2026-12-09; see "Warning stamps" under Gnohio) | Every package |
| Gnafrica | Temperature-controlled box | Gnafrica packages |
| Slanic | Water-resistant box | Slanic packages |
| Gno Dao Cradle | A wireless tracker in the box (boxes kept getting lost in the mountains) | Every package |
| Gni | A Shrubbery or Red Herring sticker | Gni packages only |
| Slaanilok | Water-resistant box, sprayed with bug repellent | Slaanilok packages |
| Shen Shin | Wooden box.  ~~Every package is weighed and gets a weight sticker~~ (held 2026-11-15: weight is not a mechanic for now; the idea was Light, Medium, or Heavy with a made-up number, since gnomes use magic and an 800 lb box is fine) | Wooden box: Shen Shin packages only (they are insulted by anything less).  Weighing: every package |
| Gnufoundland | Water-resistant box, bug spray, and a complimentary dog toy or treat | Gnufoundland packages |
| Gnonmoon | Temperature-controlled box, a complimentary Idol gift, and an anti-demon rune traced onto the box (a simple shape-tracing game, easy with a mouse, like a Korean letter) | Gnonmoon packages |

**Correct supplies: Gnomerica's rule (Nathan, 2026-11-15; Claudia's details approved by Nathan 2026-11-22)**

Every junk item gets a packing tag: **Breakable**, **Soft**, **Heavy**, or none.  A chart in the menu explains the three, and each item tile shows its icon.

**Built in 1i (draft.89):** the inside of the box.  Each tagged junk tile shows its tag's icon in a corner; the supplies menu opens with the "Packing rules" chart; its Packing section holds packing peanuts and bubble wrap, free and unlimited, which go into an open box only; the open box shows the item's picture with its tag beside it and the supplies once added.  Not on the work order slip (Nathan, 2026-11-23: reading the order stays the challenge).  Scoring: "No peanuts" for any box without them, "No bubble wrap" for a Breakable item without it; extras do nothing.  The report card shows a row's main reason and "+N" for the rest, in this order: Not packed, Wrong item, No peanuts, No bubble wrap, No stamp, Wrong stamp.

**Built in 1j (draft.90):** the outside of the box.  The supplies menu's Stickers section (between Packing and Stamps) holds FRAGILE and HEAVY, free and unlimited, which go on a closed box only, ~~before its stamp~~ before or after its stamp (1n); an open box shakes them off, and a second drop changes nothing.  They sit in the box face's upper left per v0.3 (8.5% of the box's width, 2% gap, FRAGILE first, tops level with the stamp; one sticker takes the first slot), solid and on top, with a soft pat.  They show only while the box is closed; reopening keeps them.  Scoring: "No FRAGILE" for a Breakable item without it, "No HEAVY" for a Heavy item without it, following the item in the box; extras do nothing.  Main-reason order: Not packed, Wrong item, No peanuts, No bubble wrap, No FRAGILE, No HEAVY, No stamp, Wrong stamp.  ~~The "Packing rules" chart shows only while "Show instructions" is on (Claudia's draft from 1i's call 1, approved by Nathan 2026-11-23); the rules stay the same either way.~~  Replaced in 1l (Nathan, test of draft.91): the bar always shows.

**Built in 1k (draft.91):** the chart's heading bar opens and minimizes it, with a code-drawn chevron (down while minimized, up while open); it is open the first time it shows and minimized after that unless the player opens it, remembered per browser.  The shipping door rolls up before the truck and down after it (a crossfade with reduced motion), with a rattle.

**Built in 1l (draft.92):** the "Packing Rules" bar always shows, the first thing in the supplies menu, whatever the instructions setting (Nathan, test of draft.91: "It should be at the top and say 'Packing Rules' with the downward chevron").

- **Breakables go on top**, and a box with a breakable needs **bubble wrap**.  (Nathan)
- **Packing peanuts** (the cornstarch kind) fill the box.  (Nathan)  Every box gets peanuts (approved 2026-11-22).
- **Heavy goes in first.**  Putting a heavy item in last earns an ❌.  (Nathan)  With one item per box this never mattered; it switches on with Slanic, together with "Breakables go on top" (Nathan, 2026-12-09; see "Gnafrica" below).
- **Outside stickers:** a **FRAGILE** sticker on any box holding a breakable, a **HEAVY** sticker on any box holding something heavy.  (Nathan)
- **Soft** items have no rule (approved 2026-11-22).  They are safe anywhere, so the chart tells players they never need to worry about them.
- Each item carries one tag only.  A Toilet is Heavy (approved 2026-11-22).
- ~~Draft ramp over Gnomerica's first few days.~~  Not needed (Nathan, 2026-11-15): the full rule set is fine from the start, since Elana already plays more complicated games.

Item tags (approved by Nathan 2026-11-22; the final list goes in `js/config.js`):

| Group | Breakable | Heavy | Soft |
| --- | --- | --- | --- |
| Workshop | | Toolbox, Brick, Ladder | |
| Random | Potted Plant, Old Vase | Log, Chair, Pet Rock, Shopping Cart | Laundry Basket |
| Bathroom | | Toilet, Bathtub | Toilet Paper, Sponge |
| Laundry | | | Socks, Underpants, Shorts, Gloves, Scarf, Necktie, Ball Cap, Jeans, Coat |
| Kitchen | Salt Shaker, Teapot, Bowl, Jar | Frying Pan | |
| Office | | Stack of Books, Printer | |
| Inventions | Test Tube, Petri Dish, Lightbulb, Microscope | Fire Extinguisher | |
| Toys | Magic 8-Ball, Balloon | | Teddy Bear |

Everything not listed has no tag.

- **The Purchase Order (Nathan, 2026-11-04):** every package comes with a purchase order that tells the player what to load.  It is the thing the player reads and matches.
- **The packing is the game (Nathan, 2026-11-04):** a match game inspired by Simon Says (the inspiration only, not its rules).  Read what the package needs, put the right things on it, ship.  **Completing the order is what counts.  Extra items do nothing, except on Gnonmoon.**
- **Gnonmoon is the final challenge: its packages must be EXACT** (Nathan, 2026-11-04).  Everything the order needs, and nothing else.
- **Boxes and packing supplies are free (Nathan, 2026-11-04).**  The factory makes them, so stock is unlimited, as in most shipping games: the point is the packing.  Every box and supply sits on the packing bench from the start and does nothing until a region needs it.
- **Hidden alternates (Nathan, 2026-11-04):** some requirements have a secret second answer that also counts, and the player is never told.  Gni accepts a Red Herring sticker or an actual red herring fish.  Gni also accepts a Shrubbery sticker or the real shrub from the corner of the room, which the player can click to add to the box (taking it changes nothing in the room).
- **Throw-ins (Nathan's idea, 2026-11-04, settle with the mechanics):** a few grabbable things around the packing room that do nothing and change nothing.  They are just fun to toss in, and the shipping log can react ("Ugh, not this guy!  He gets 10 rocks with his order!").  Extras never count against a package (decided).  The only exception is Gnonmoon, where packages must be exact.
- **By Shen Shin**, every package needs the correct supplies, its warning stamps (~~a safety sticker~~, 2026-12-09), a tracker, and the correct box for its destination.  (The weight sticker is held, 2026-11-15.)
- **The Gnonmoon gift slot (Nathan, 2026-11-04):** the dog toy and the Idol gift share one slot.  A normal Gnonmoon package (Idol gift plus the anti-demon rune) ships fine for everyone.  One recipient, the dog guy, has a special mark on his purchase order.  Spotting it and swapping the Idol for a dog toy earns a big Stonks boost, like a critical hit for noticing.  A dog toy sent to anyone else gets creative insults in the shipping log and a big Stonks hit.  The mark keeps this a skill to spot rather than a gamble.
- **The dog guy's look (Nathan, 2026-11-04):** a kissy, lovable goof who blows kisses and floats hearts, especially over anything dog.  Classic cartoon gush, Tom and Jerry style.  His purchase order mark can be a paw print inside a heart.  **Update (Nathan, 2026-11-22):** the kiss lives on the paw-in-a-heart mark only.  His picture is a happy peace-sign selfie with no floating hearts or blown kisses, so he stays lovable and never creepy.
- **The shipment score is the core mechanic (Nathan, 2026-11-04):** a successful shipment sends our Stonks up.  A failed one sends our Stonks down and TNP Corp's Stonks up.

**Packing Line asset list:** superseded by the tiered list in [art-style/PACKING-LINE-ASSETS-v0.3.md](art-style/PACKING-LINE-ASSETS-v0.3.md) (2026-11-15).  The older draft below is kept for history.

**Older draft asset list (2026-11-04)**

- The packing room backdrop, the bench, and the shipping door.
- Boxes: plain cardboard, temperature-controlled, water-resistant, wooden (Shen Shin).
- Region stamps, one per region (ten): one color and one symbol each, no names (decided 2026-11-15, see [lore/regions.md](lore/regions.md)).  Placeholder sheet in `docs/lore/stamps/`.
- The compact lore map for the packing room wall, the player's region reference (Tier 1).
- Supplies and stickers: the SHARP and ELECTRONICS warning stamps (~~safety stickers~~, 2026-12-09), the wireless tracker, the Red Herring sticker, the Shrubbery sticker, the anti-demon rune (drawn by the player).
- Gni's secret alternates: a red herring fish and a shrub in the corner of the room.
- Bug repellent spray can and its spray cloud.
- Complimentary gifts: dog toy or treat, Idol gift.
- Throw-ins: a few silly grabbables (rocks and the like).

Notes to settle when this is built (Claudia):
- Packages to regions without a special box use a plain cardboard box.
- The shipping log itself stays flavor only.  Stonks carry the score.
- ~~Open: Stonks is both the shipping currency and our line on the ticker.~~  Settled 2026-11-15: Stonks is only our line on the ticker.
- How much of a pile one package ships: settled 2026-11-23 (1h).  Each order asks for a count set by its item's packing tag, and shipping takes only that count off the shelf, never below the display copy (see "Purchase orders and the order board").  This replaced whole-pile shipping (2026-11-22), which emptied the shelf in one shift.  Settled 2026-11-15: there are no spendable Stonks, so a failure only moves the ticker lines.  The ticker notes still call for recoverable mistakes and no losses that stack forever.
- The rune tracing game needs to work with a finger on phones as well as a mouse.

**A shift on the Packing Line (Nathan, 2026-11-15, decided)**

1. The player enters the shipping lane and pulls a chain or presses a button.  The shipping door opens.
2. A truck slides in through the door with its shipping agent (the driver), and three work orders appear on the order board.
3. The truck, the driver, or both can be fake (TNP Corp), and a work order can be fake.  The game gives plenty of clues.  Work orders and drivers are handled separately (Nathan, 2026-11-22; see Work orders and drivers below).
4. The player approves or denies each work order, fills the approved ones, and hands them to the driver.
5. Once done, the game does the math: each delivery succeeds or fails based on the complications in play.

Settled the same day (Nathan picked each):

- **The room (Nathan's sketch):** supplies live in a drawer that pulls out from the left; the junk comes from the conveyor belt (tap it and an item menu pops up); a pull-down supply list holds the rules and the Breakable, Soft, and Heavy chart; the Report Card and Log hang under STONKS.  Full layout in [art-style/PACKING-LINE-ASSETS-v0.3.md](art-style/PACKING-LINE-ASSETS-v0.3.md).

- ~~**One region per truck.**  Each region has its own truck and driver, and all three orders on a truck go to towns in that region.~~  Replaced 2026-11-23 (Nathan): a driver can do jobs for everything unlocked so far.  The town line on each order is the reading challenge.
- **Fakes start after the first few shifts.**  Players learn the packing first.  Fakes start with one picture tell, and more tells come later.
- ~~Both fake mistakes move the ticker; dismissing a real driver is a small dip and a replacement driver comes in.~~  Replaced 2026-11-22 by the rules below.

**The room is only the Packing Line (Nathan, 2026-11-23, decided)**

- **The factory rests while the player is in the Shipping view.**  No shinies, no Wild Magic, no Clone Attack alert, no hunt, no producer or special pop-ups.  "All factory work should stop when in the shipping lane, just as if a person is away.  The screen will fill up too much for what they are focused on."
- **Counted as away (Nathan, 2026-11-23, option A):** time in the room is credited on leaving through the existing offline catch-up, so packing never costs production.
- **Future producers stay out of the room too (Nathan, 2026-11-23).**  Every producer, event, and pop-up added later follows the same rest rule.
- **The phone screen holds still in the room (Nathan, 2026-11-23):** no page scroll, bounce, zoom, or view swipe under the player's hands.  Desktop is fine.
- **What goes in a box (Nathan, 2026-11-23, decided):** layer 1 boxes hold one item, and a new drop replaces the old one, so a wrong pick is fixed by dropping the right item.  **Later, boxes take whatever the player adds.**  A box holding everything ordered plus extras still completes the order, with a small deduction for filling it wrong ("a person getting 2 toilets and a roll of toilet paper when they order toilet paper isn't going to complain").  A box missing anything ordered is still wrong, as planned.
- **One supplies menu for every tool (Nathan, 2026-11-23, direction; built in 1g, draft.87):** the small stamp tray built in 1d was fine for a start, and 1g replaced it with the supplies menu.  One gesture for both menus: drag onto the box; a tap on a tile only shows it picked up.  An open box takes junk and inside supplies, a closed box outside marks (the region stamp now); the wrong side only shakes the box (junk on a closed box too, since 1i).  Layer 1's menu holds the "Packing Rules" bar, Packing (peanuts and bubble wrap, 1i), and Stamps.  Original direction:  As tools grow (stamps, idols, sprays, stickers, and the rest), there is no room for trays, so stamping and supplies open one menu like the item menu, filled with every tool the player has, on the approved supply drawer frame (checklist 05a, `art-masters/packing-line/05a-supply-drawer/`).  The junk item menu uses the same frame (Nathan, 2026-11-23; work order 1d.1).
- **The supplies menu gets tabs (Claudia's draft B, approved by Nathan 2026-12-09: "good.  draft approved."):** on a 412 px phone with all ten regions the menu's window is about 220 px tall but its content about 670 px, three screens of scrolling, and the open Packing Rules took nearly the whole window.  The window cannot grow, since the order board (read while picking a stamp) and the bench sit below it.  So the menu shows one section at a time under four tabs, **Rules, Packing, Stickers, Stamps**; the stamps go five across, so all ten fit with no scrolling; the Rules tab can scroll as regions add lines.  The menu opens on the right tab: **Rules the very first time, then Packing while the box is open and Stickers once it is closed.**  Mock (live in the game, 412 x 915): [art-style/references/supplies-menu-mock-v0.1.png](art-style/references/supplies-menu-mock-v0.1.png) (today, option A, B on Stamps, B on Rules).  Build: work order 2i.  **Built in 2i (draft.110):** as above.  The Rules page keeps its "Packing Rules" heading and loses the chevron.  The supplies menu is narrower on a 1280 x 800 desktop (228 px) than on a phone (332 px), so five across would squeeze "Gnufoundland" out of its tile; Nathan's call (2026-12-09): five across wherever a stamp tile can be at least 54 px wide, and fewer columns (3 at 1280 x 800, 2 sideways) with scrolling in a narrower menu.  Claudia's review check: 360 and 375 px phones get four across and the Stamps tab scrolls about half a row; 384 px and up get five across with no scrolling.
- **Two buttons in the room (Nathan, 2026-11-23; built in 1g, draft.87):** the conveyor opens the junk menu; the computer on the left desk opens the stamps and supplies menu.  The belt glows with a tag at the start of each trip, the computer's screen glows while a closed box waits for its stamp, and every tip in the room follows the instructions setting.  It fits the room sketch, where the supply drawer pulls out from the left beside the computer.
- **The box face (approved v0.3, Nathan, 2026-11-23):** laid out like a post office box, and planned for the most crowded box (a Gnonmoon cooler from a mixed order: region stamp, shipping label, FRAGILE and HEAVY, ~~10 safety stickers~~ the warning stamps (2026-12-09), and the rune).  Mock: [art-style/references/box-face-mock-v0.3.png](art-style/references/box-face-mock-v0.3.png), drawn by `tools/mocks/box_face_mock.py`, which holds the numbers.
    - **Upper right:** the region stamp, small and straight, like postage.
    - **Upper left:** the handling stickers (FRAGILE, HEAVY) side by side.
    - **Middle:** the shipping label, on every box: town, region, "via GRIP" on its ruled lines.  It may cover other stickers.
    - **Lower right:** ~~safety stickers in tidy rows of 5, like a strip of postage.~~  The warning stamps, SHARP and ELECTRONICS, side by side at FRAGILE and HEAVY's size (2026-12-09).
    - **Lower left:** the rune (Gnonmoon).
    - **One gap:** each corner group sits the same distance from its top or bottom edge as from its side edge.  Each box type has its own front face rectangle, gap, and sizes (the cooler's cream panel is small, so it is crowded, which Nathan accepted).  Plain box: face 3 to 97% across, 21 to 97% down; gap 4.5% of the box width; region stamp 10%; handling stickers 8.5%; safety stickers 6.5%; label 50% wide.
    - Tiny stickers are fine (Nathan: "I'll let you know if they are too small").  Layer 1 builds the region stamp (work order 1d.2) and FRAGILE and HEAVY (1j, draft.90); the label and the rest come with their layers.
- **Leaving the room ends the day (Nathan, 2026-11-23; built in 1f, draft.86):** tapping "The Machine" or "Shop Floor" mid-trip warns that this ends the day and sends off the current truck as is, scored as a hand-off.  Stay changes nothing; Send it off scores the shift, shows the report card, then switches views.  Leaving after the chain is pulled waits for the card, so no scored shift skips it.
- **Hold the trip until the day ends (Nathan, 2026-11-23, future enhancement):** the truck, driver, orders, and packed boxes wait for the player to come back.  The warning comes first and states what leaving does today; holding the state is the later change, and the warning retires with it (Nathan, 2026-11-23).
- **The package has the stage.**  The driver is flavor behind the flow of the game, so the box and other packing pieces may cover him.
- **Placement is tested per region.**  The Gnomerica truck and driver are approved on desktop and phone.  Later drivers are slightly taller and each truck has small differences, so each new pair gets its own placement pass.

**The driver's moods (Nathan, 2026-11-22, decided)**

- **Drivers always show up grumpy.**  The grumpy pose (arms crossed, standing) is how every driver waits while the player packs.  "A grumpy driver?  there is something real about that."
- **A successful delivery turns him around:** on a good report card he gives a thumbs up (the happy pose), smiles, and drives away.
- **No negative reaction.**  A bad report card shows no new pose; he stays grumpy and leaves.
- **The leaning pose is retired,** so the driver can stand wherever he fits.  It solved the lean problems found in 1b to 1b.2 (leaning on air, a foot in the bench).
- The elf imposters follow the same rule: grumpy while waiting, happy on success (Claudia's draft, approved by Nathan 2026-11-22).

**Work orders and drivers (Nathan, 2026-11-22, decided)**

Work orders and drivers are two separate calls.

- **Work orders are approved or denied.**  Each slip on the order board gets the APPROVED or DENIED stamp (it starts big and lands with a BAM).  A fake work order is the normal slip with a glitter effect.
- **Any driver is sent away with the door chain.**  Closing the door sends the driver away.  There is no separate send-away control.
- **A real (GRIP) driver** who leaves with all their work orders done is good.  Sent away without all their work orders: a Stonks hit (our line down).
- **A fake (TNP) driver** sent away: a small hit to TNP (their line down).  Completing work orders for a fake driver is bad (our line down, theirs up).
- **Built in 1l (draft.92):** the full-size slip has the APPROVED and DENIED buttons (the approved stamp art) in a row under it; a tap slams the stamp onto the slip, big to small, with a BAM, placed as in the mock, and the board's slip shows it too.  A stamp can change until that order's box is packed.  The bench box belongs to the leftmost APPROVED order not yet packed (an empty box moves to a newly approved order further left; one with an item stays with its order; a box whose order is DENIED goes away), and a DENIED order gets no box.  Unstamped slips glow softly (a tip).  From the fourth shift (`fakes.startShift`, counted in the save's `shifts`), a GRIP board has a 30% chance (`fakes.chance`, draft) of one glitter slip: a pastel shimmer and code-drawn sparkles over the normal slip, still with reduced motion.  Scoring (draft amounts): real APPROVED and packed right as before; real DENIED "Denied a real order" (unfilled); fake DENIED "Caught a fake!" (ours +5, TNP −5); fake APPROVED "Approved a fake" (TNP +10; a packed fake's box still ships); fake unstamped "Missed a fake" (TNP +5); real unstamped "Not packed"; a perfect shift pulls TNP down 5 more; neither line below 0.  The STONKS screen draws GRIP (green) and TNP (TNP red) on one scale, each labeled with its number, and the report card's bottom line reads "Stonks this shift: +N   TNP: +N".
- **Stamp scoring (Claudia's draft, approved by Nathan 2026-11-22):** stamping APPROVED on a real order and DENIED on a fake order are the correct calls; denying a real order counts as unfilled (❌), and approving a fake order counts as a TNP win.
- **TNP build decisions (Nathan, 2026-11-23):** elves always arrive in their fake trucks (a trip is all GRIP or all TNP); every slip is stamped APPROVED or DENIED, then packed ("stamp it and pack it"); fakes start from shift 4; glitter slips appear only on real GRIP trucks, since the elf is his own tell; Stonks moves: approving a glitter slip lifts TNP, filling an elf's orders drops ours and lifts TNP, sending an elf away drops TNP a little, and other misses move ours only; an elf sent away gets a short report card ("TNP driver sent packing!").  Work orders 1l and 1m.
- **Hand it to the driver (Nathan, 2026-11-23):** "Once a user places the location stamp, it's shipped.  We need a way for the user to apply all stamps and item and then send it."  "Let's drag the box to the driver.  He can put it on the ground."  Rules (Claudia's drafts, approved by Nathan 2026-11-23): marks go on in any order, and a box can be reopened to fix it; only a closed box can be handed over (an open box dropped on the driver springs back); handing over without a stamp or stickers is allowed and scores those ❌s; pulling the chain with a closed box still on the bench ships it as is (1e), an open one is "Not packed"; a tap on a closed box still reopens it.
- **Built in 1n (draft.94):** the region stamp is only a mark: it lands with its thump and the box stays on the bench, so stickers and the stamp go on in any order (the stamp shows only while the box is closed, like the stickers, and a different region's stamp replaces it).  A closed box drags like a menu tile (a short hold or a move past the slop; a plain tap still reopens it) and follows the finger.  Dropped on the driver (GRIP's or the elf; his outline grown by `pack.hand.padX` and `padY`), it slides to the stack at his feet, the same spot and look as before, and the next APPROVED order's box comes out.  Dropped anywhere else, or open, it springs back to the bench.  While a closed box sits on the bench, a brass tag above the driver reads "Hand it to the driver!" (`tips.hand`, draft wording, Claudia) and he glows softly (steady with reduced motion; both off with instructions off).  The "TNP driver sent packing!" card line may take two lines (1m call 5).
- **Built in 1m (draft.93):** from shift 4 each trip has a 25% chance (`fakes.elfChance`, draft) of being a TNP trip, never more than 2 in a row (`fakes.maxTnpInRow`, saved as `tnpRow`).  The elf arrives in Gnomerica's fake truck, placed by the real pair's numbers (the fake truck has its own small fit, since its canvas differs).  His slips have no glitter and are stamped and packed like any slip.  Sent away with nothing handed over: TNP −5 and a short card, "TNP driver sent packing!" (drafts); he stays grumpy.  Each packed box handed to him: ours −3 and TNP +10, "Shipped to TNP" (drafts); orders not handed over read "Kept from TNP" (✔, Claude Code's draft wording); he goes happy and the shelf drops for the boxes.  The leave warning scores a TNP trip the same way.  A real order never stamped is "Not approved" (−1, draft), so a GRIP driver sent away with nothing stamped is a small hit; approved but not packed stays "Not packed" (−3).
- **Built in 1o (draft.95):** every closed box wears its shipping label (the approved address label, 07) in the middle of its face, per box face v0.3: centered, 50% of the box's width, 56% down the box (`pack.addr.place` [50, 54.3, 36.25] in % of the box canvas), above the box and below the stickers and the stamp.  The printer puts it on as the box closes; it shows on the bench, in the hand, and on the stack, and hides while the box is open.  Its three ruled lines carry live text in the game's font: the town (shrinking to fit), the region, and "via GRIP."  A box handed to the driver now lands on the stack in one smooth eased arc (a short rise, then down) with one small settle and the thump (Nathan: "a weird wiggle instead of a smooth drop"); reduced motion is a straight slide with no settle.  Numbers in `pack.hand.drop`.
- **After a driver is sent away (Nathan, 2026-11-22):** the player can open the door again and gets a random driver again.  **No more than 2 TNP drivers in a row** (the limit lives in `js/config.js`).
- **A report card after the truck leaves,** Papers Please style.  Each order gets a ✅ or ❌ with a picture of why, so kids learn from their mistakes.
- **The label is the reading challenge** (Cat Mail Co. style).  An order shows the town, and the player has to know which region that town is in to pick the right region stamp.  Players learn the map by shipping.
- **No clock.**  A shift ends when the player closes the door: the truck leaves, the report card shows the score, and the next day starts.
- **Closing early is allowed and costs.**  Any order not filled when the door closes is unfulfilled and gets a ❌ on the report card.  Opening and closing the door over and over just tanks our Stonks.

**Purchase orders and the order board (approved 2026-11-15; details approved by Nathan 2026-11-22)**

- **Order board:** a truck brings 3 work orders, each from a trading place in an unlocked region.  The player fills all three.
- **What an order asks for (the randomizer):** items are drawn only from that place's Factory Imports (plus any Bathroom item, since every place buys those), and only from piles with more than 1 on the shelf, so every order can be packed.  Gnomerica orders ask for 1 item, because Gnomerica is the first tier (Nathan, 2026-11-22); later regions ask for 2 or 3; Gnonmoon must be exact.
- **How many (1h, Nathan, 2026-11-23):** each order asks for a believable count of its item, set by the item's packing tag: Heavy 1 or 2; Breakable 2, 3, 4, 6, 10, 12, or 24; no tag 5, 10, 12, 20, 24, 25, 50, 75, 100, 125, or 150; Soft 25, 50, 100, 144, 200, 250, 300, or 500 (`CONFIG.shipping.orders.counts`).  Only numbers the shelf can spare (its count less the display copy) are picked; if none fit, the order asks for everything it can spare.  The slip and the report card show it as "500 × Toilet Paper".  "The numbers simply tell the story."  Supply and demand come much later.
- **Packing:** dragging a shelf tile onto the box puts the order's count of that item in, the same drag as before with no number picker (Nathan, 2026-11-23).  A wrong item goes in at the same count, or everything the shelf can spare if it has fewer.  ~~The whole pile, down to the display copy~~ (2026-11-22, replaced by 1h).
- **How much one package ships (1h, Nathan, 2026-11-23):** each shipped box takes its recorded count off the shelf, never below the display copy.  "Deduct it."
- **Rotation:** a pile only drops by what was ordered, so the next shift can still be filled; a pile at 1 is skipped until it grows back.
- **Score:** each correct order lifts our Stonks by an amount set by region difficulty, never by pile size.
- **Reading a slip (approved 2026-11-22):** the order board shows the three slips small; tapping one opens it full size to read.  ~~The region stamp corner stays visible at small size.~~  From Gnohio, slips show the town only, with no region name and no stamp corner (Nathan, 2026-12-07; see "Gnohio" below).

**Ideas on the table (drafts, build in this order)**

1. **Core:** Open and Close, drag to box, Stonks, stop at 1.
   - **Stamps are a mechanic and cost nothing** (2026-11-15).  Once regions exist, each region needs its own stamp, and a wrong stamp sends the box back.  ~~TNP fakes carry Christmas-looking stamps (snowflakes, holly).~~  Struck 2026-11-23: fakes are glitter only (decided 2026-11-22).  A region's stamps arrive free when it unlocks.
2. ~~**Stonks shop:**~~  Dropped 2026-11-15 (Nathan): Stonks is never spent, so there is no shop, Packing Gnome, faster belt, or wider door.
3. **Orders:** customers ask for specific items ("The Wizard Academy needs 2M Magic Wands", "The Banana Monster wants every banana you have").  Rewards found only here: order-only collectibles, stamp bonuses, maybe hats.  Gives the 96 junk items a purpose beyond counting.
4. **TNP Corp (The North Pole Corp):** the rival, a corporate North Pole that runs itself while the big guy sleeps.  Santa is never named.  Papers Please style checks:
   - ~~A height chart on the dock wall~~ dropped 2026-11-22 (Nathan): the elf imposters are obvious without one (curly bell shoes, fake beard on a string, striped sleeves, a Santa hat peeking out).
   - Fake trucks (decided 2026-11-20): each region's truck painted green with that region's art taped on as torn posters.  Gnomerica's fake is the crude first try on purpose (the red truck with green paint splotches and candy-cane wheels).  ~~Mudflaps, hoofprints, N0RTH plate~~ replaced.
   - Fake paperwork (decided 2026-11-22): the normal work order with a glitter effect drawn by code.
   - Picture tells first, so a 6-year-old can play without reading.
5. **The stock ticker:** a screen with two lines, GRIP vs TNP Corp.  The second game's goal is keeping our line above theirs.  Getting fooled or missing orders pushes TNP up, clean shipments push ours up.
   - A scoreboard only: players never buy, sell, or bet on shares (the default no-gambling rule; Jarrett can override it, since the game is his).
   - TNP moves only while the player works shifts, so nobody comes back to a lost lead after being away.
   - Mistakes are recoverable (a meter that clean shifts push back down), avoiding losses that stack forever (approved by Nathan 2026-11-22).
   - The ticker is drawn by code inside the STONKS screen painted in the room (Nathan, 2026-11-22).
6. **The Daily Cog:** a newspaper between shifts carrying the war story (TNP buys the bolt supply, a defector reindeer, the Megagnome guarding the dock).  Masthead art approved 2026-11-22.  Claudia's draft of its jobs, in order: introduce a newly unlocked region's rule, recap the last shift as a headline, carry the GRIP vs TNP story.

**Packing Line tutorial (Nathan, 2026-11-23, future enhancement):** a short tutorial with small shots of what to do and how to spot fakes.  It shows once; after the player taps through it, it doesn't come back, but it lives on in the lore tab with the Gnomopedia.  This is separate from the planned opening comic.  ~~**Timing (Nathan, 2026-11-23):** it belongs to the opening flow that comes with logins, scoring, and leaderboards (an intro screen, then the comic, then the game), so players learn when they first open the finished game.  Not addressed until then; the rest of the game comes first.~~  Moved up (Nathan, 2026-11-23, evening): as more is added, players risk seeing too much and not knowing what to do or what things mean.

**The tutorial, moved up (Claudia's draft, approved by Nathan 2026-11-23)**

- **When it is built:** after the Wednesday demo, before the Gnohio build.  The 1p clipboard glow fix rides along in an early order.
- **Its own trigger:** it no longer waits for logins or the opening flow.  It shows the first time a player enters the Shipping view (remembered in the save).  The opening flow can link to it later.
- **Where it lives until the Gnomopedia exists:** a small "How to Ship" button in the room reopens it (on the Packing Rules bar or as a manual on the wall; placement settled in its work order).
- **Staged pages:** each page shows the first time its thing appears, so nothing is front-loaded.
    1. What a shift is: a truck comes, you fill its orders, you close the door.  Then the report card, and what a good shift is.
    2. Read and stamp: APPROVED or DENIED.
    3. Pack it: the item, peanuts, bubble wrap, stickers, the region stamp.
    4. Hand it over: drag the box to the driver, then pull the chain.
    5. Shift 4, fakes: glitter slips and elves in fake trucks, shown when they start.
    6. Each region unlock gets its own page.  The Daily Cog tells the story, the page explains the rule, and the Cog's headline points to the page.
- **Pictures:** small shots of the real room, captured with Playwright and cropped to WebP.  No new painted art.  Text in plain English, so Elana can read it.
- **Two layers:** the "Show instructions" setting stays the in-room hint layer (glows and tags).  The tutorial is the explaining layer.
- **Built (1q, draft.97):** pages 1 to 5 and the How to Ship book.  **1q.1 (draft.98):** the book's button is Nathan's painted bookshelf on the wall, placed from his mocks, glowing until the book is first opened.

**The map in the room and region unlocks (Nathan, 2026-11-23, evening; every point below approved by Nathan 2026-11-23 except "Still open")**

- **The unlock card (Nathan):** when a region unlocks, a "Drivers can now deliver to a new region!" message shows the highlighted map.  This is the tutorial's region page.
- **Both pictures (Claudia's draft, approved by Nathan):** a close-up crop of the new region from `tools/map/build_map.py`, lit with its neighbors dimmed (where it is), beside one of its three approved travel postcards (what it is like).  All ten close-ups come from the one script, so they never drift from the lore.
- **Tap the wall map** to open the full map, with its own pinch and pan on phones (the room locks page zoom).  This is the reference for the reading challenge.
- **Locked regions are grayed out (Nathan's idea, approved):** the first time the map opens, only Gnomerica is unlocked and the rest are gray.  Each region lights up as it unlocks.  Claudia's notes: the gray keeps the coastlines so the world still looks big; town names in gray regions stay hidden, so nothing is spoiled and the map stays clear for kids; the unlock order is a fixed spiral, so there are only ten map states.  Jarrett's shareable master map stays fully shown.
- **A light map for phones (Nathan, 2026-11-23):** a full-size map lags hard on a phone, so the game uses a smaller one.  The master (`docs/lore/map/gnomadica-map-v0.29.svg`) is 1660 by 1150 but about 900 KB, with about 5,000 shapes and 70 live filters (the paper texture), which is what makes it heavy.  Claudia's draft, approved by Nathan: the game never loads the SVG.  The script renders each of the ten map states once to WebP, about 2048 px wide (enough to stay sharp under a pinch), and the close-ups at about 1024 px.  Only the current state loads, and only when the map is opened.  Sizes live in `js/config.js`; the shareable master map stays full detail.
- **The look (Nathan, 2026-11-23; mocks v0.3 approved):** locked land is **dark gray** (Nathan: "dark gray instead of a light gray"), so it reads as unexplored; land details still show through as dark shapes; edges blend softly, since the map has color washes and no drawn borders.  Innie Lake goes dark with Slanic, which is fine (Nathan).  The source is the **stylized Brasswood v18 map** with the approved oak and brass sign (Nathan: "This works.  And it looks better too."), and the close-up's slight dim on open neighbors stays as is.  Script: `tools/map/region_states.py` (v0.3; needs `rsvg-convert`, so Claudia runs it in the cloud).  Mocks: `docs/art-style/references/region-map/`.  Sizes at v0.3: about 275 KB for a full state at 2048 px, about 100 KB for a close-up at 1024 px.
- **Order of work (Claudia's draft, approved by Nathan):** Claude Code builds the tutorial's first five pages and the 1p glow fix while Claudia makes the region close-ups in the cloud (tools and images only, so no push collisions; a Gnohio mock first for Nathan's review).  Then one work order for the unlock card and the in-room map, then the Gnohio build.
- **Drivers and their orders (Nathan, 2026-11-23, decided):** once a region is unlocked, its driver can arrive; each trip's driver is random from the unlocked regions, and each driver is based on his own region (his truck and look).  **A driver can do jobs for everything unlocked so far** (Nathan): his three orders are drawn from all unlocked regions, so the truck never gives away the region and the player has to read each town.  This replaces "One region per truck" (2026-11-15).
- **Unlock count (Nathan, 2026-11-23):** 5 good shifts open Gnohio.  "Gnohio is just the first area," more an example of the process, though it does bring its items.
- **The unlock card's postcards (Nathan, 2026-11-23):** a stack of the region's three postcards, slightly fanned; a tap brings the next one to the top (Claudia's draft of the tap).  Every region has three.
- **Build order (Nathan, 2026-11-23, approved):** the unlock card and the in-room map are built first with a test button only; real players cannot unlock Gnohio until the Gnohio build turns it on.
- **The wall map (Nathan, 2026-11-23):** a hybrid.  His clean torn-parchment map (`art-masters/packing-line/05-wall-map/map_clean.png`) sits inside the room's empty upper parchment frame; Night uses the code dim like the slips.  Mocks v0.2 in `docs/art-style/references/`.
**Gnohio (Claudia's drafts, approved by Nathan 2026-12-07: "I like these.  These are all approved.")**

1. **Town-only slips:** from Gnohio, slips show the town only, with no region name and no stamp corner, so the town is the reading challenge.  The box label's region line comes from the player's stamp.  (Replaces "the region stamp corner stays visible at small size," 2026-11-22.)
2. ~~**The safety sticker count is printed on the slip,** from 5 to 10.~~  Replaced 2026-12-09 by the warning stamps (below).
3. ~~**One drag puts the first safety sticker on, then each tap adds one,** filling the box face's lower right in rows of 5 (box face v0.3).~~  Replaced 2026-12-09 by the warning stamps (below).
4. **Gnohio orders stay at 1 item.**  Multi-item boxes and the box contents screen start with Gnafrica, so Gnohio adds one new rule.
5. **The unlock card is the unlock moment for now.**  The Daily Cog takes the job over when it is built, and the expedition comes later.
6. **Gnohio's tutorial page (~~the safety sticker rule~~ the warning stamp rule, 2026-12-09) shows with the unlock card,** so the new region and its new rule arrive on one screen.

**Warning stamps (Nathan and Claudia, approved by Nathan 2026-12-09), replacing the safety stickers below.**  Nathan: "I think 5 to 10 got misinterpreted.  That was never meant to be the rule, but what could go on a box.  That said, we should set it to be base on the item."  Then: "I believe these are words the post office adds to boxes.  What if we do them as outline stamps instead of shipping stamps."  Claudia's drafts, approved ("All your drafts approved"; of the stamp art: "Even small I can tell.  We are already heading to a messy box by the end (it's the point!)."):

1. **The counted safety stickers go away:** the tile, its badge and minus, the count on the slip, and the random hazard designs on the box.
2. **Heavy is already covered** by the HEAVY sticker from Gnomerica, so heavy items need nothing extra.
3. **From Gnohio on, two warning stamps:** any box holding something sharp gets the **SHARP** stamp (a blade cutting the edge of a hand, two drops), and anything electronic gets the **ELECTRONICS** stamp (a lightning bolt).  One-color outline stamps, drawn by Claudia: `art-masters/packing-line/16b-warning-stamps/`.  They sit in the supplies menu and drag onto a closed box like FRAGILE, and draw at FRAGILE and HEAVY's size in the box face's lower right.
4. **One of each mark per box:** a box with scissors and a saw gets one SHARP stamp; a saw and a battery get both.
5. **Scoring like FRAGILE and HEAVY:** "No SHARP stamp" or "No ELECTRONICS stamp" when one is missing, following the items in the box; extras do nothing, as with FRAGILE.
6. **No hint icons:** players judge sharp or electronic from the item itself, so only obvious items carry the marks.  **Sharp:** Poop Knife, Razor, Pushpin, Scissors, Saw, Fork and Knife, Hook, Magical Sword, Diamond Pickaxe.  **Electronics:** Printer, Battery, Dead Battery, Lightbulb, Plug, Alarm Clock, Control Knobs, Satellite Dish.
- **Build:** work order 2f.  **Built in 2f (draft.107):** all of the above from 2 unlocked regions (`CONFIG.shipping.pack.warn`), with the marks in `CONFIG.items` (`marks`), the Packing Rules line with both pictures, the two log lines (lore v0.2), and Gnohio's page under its new id `gnohio-warn`.  One stamp alone sits in the slot nearest the corner; two sit side by side with SHARP in the corner.  Each fits inside FRAGILE's size and stands on the stamp gap's line.  2c's safety sticker code and game copies are gone, and a save from before drops their words.

~~**Safety stickers, the details (Claudia's draft, approved by Nathan 2026-12-07: "Approved.")**~~  Replaced 2026-12-09 by the warning stamps (above); kept for the record:  Tapping a closed box already reopens it (1n), so the taps in Gnohio draft 3 live on the supplies menu's tile.

- **The count must be exact.**  Too few or too many scores ❌ "Wrong sticker count"; none at all scores "No safety stickers."  Without an exact count, everyone would put on 10 and never read the slip.
- **The first one goes on by dragging** the Safety stickers tile onto a closed box.  **Then each tap on that tile adds one** to the box on the bench.  The tile shows how many are on the box now.
- **A small minus button on the tile peels one off.**
- **A tap on the box still reopens it,** as before.
- Gnohio's shipping log lines (road and the two safety sticker packing lines) are approved: [lore/shipping-log-gnohio-v0.2.md](lore/shipping-log-gnohio-v0.2.md).
- **Built in 2c (draft.104):** all of the above, from 2 unlocked regions (`CONFIG.shipping.pack.safety`), with the two packing log lines.  The stickers fill the box face's lower right from the bottom right, the bottom row first, so none moves as more go on.

**The Gnohio build, in small orders (Claudia's draft, 2026-12-07):** 2a, orders, stamps, the slip, the label, and scoring follow the unlocked regions; 2b, Gnohio's truck, driver, fake truck, and elf, a random driver from the unlocked regions, and their placement pass; 2c, safety stickers (replaced by the warning stamps in 2f, 2026-12-09); 2d, Gnohio's tutorial page with the unlock card, and Gnohio's shipping log lines; 2e, the real unlock (5 good shifts open Gnohio).  **2d built (draft.105):** the page (safety stickers and town-only slips, pointing to the wall map) sits inline on the wide unlock card and follows "Next ›" in the same panel on a phone (`CONFIG.shipping.regions.card.rulePage`), joins the How to Ship book after the fakes page, and reaches a save already at 2 regions on its next entry to the room; Gnohio boxes draw Gnohio's 16 road lines.  **2e built (draft.106): the real unlock is on.**  The good shift that brings the save's good shift count to 5 opens Gnohio (`CONFIG.shipping.regions.goodShiftsFor`, Gnohio only), and its unlock card, with its rule page, shows when that shift's report card closes.  A save already past 5 opens on its next good shift, never on load.  The progress count (Claudia's draft, approved by Nathan 2026-12-08): while Gnohio is locked the good shift line reads "Good shift! ⭐ 3 of 5 for Gnohio," and the map viewer tags Gnohio's gray land "Gnohio: 3 of 5 good shifts" (the wall map in the room has no tag).  At 2 regions the line is plain "Good shift! ⭐" and the tag is gone.

**Gnafrica (Claudia's drafts from the design talk, approved by Nathan 2026-12-09: "all look good.")**  Decided before the talk: Gnafrica packages need the temperature-controlled box (complications table; art approved in `art-masters/packing-line/10-13-boxes/`), and multi-item orders with the box contents screen start with Gnafrica (Gnohio draft 4, approved 2026-12-07).  Its truck, driver, fake truck, and elf are approved art and get a placement pass like 2b.  The build needs no new art.  Gnafrica has 4 places that order (Sockarillo, Flybar, Grit Spit and Fellers, Pretty Good Chances), against Gnomerica's 15 and Gnohio's 11, so it is the easiest region to learn by town name while it brings the most new things.

1. **Unlock: 5 good shifts, and the count restarts at each unlock.**  The save keeps its all-time `goodShifts` and adds a count since the last unlock, so a save that already holds a pile of good shifts still spends time on Gnohio's rules before Gnafrica opens.  A flat 5 still ramps, since every new rule makes a good shift harder to earn.  The card reads "Good shift! ⭐ 3 of 5 for Gnafrica."
2. **Score: 15 and 3** (Gnomerica 10 and 3, Gnohio 12 and 3).  The bigger jump fits the bigger step; the wrong amount stays 3 so mistakes stay recoverable.
3. **Multi-item orders:** Gnafrica orders ask for 2 or 3 different items, each at its packing tag's count, and the slip gets one ITEM line per item.  From 3 unlocked regions, every drop adds to the box, whatever the box's region, so the rule never changes mid-shift.  A tap on the item picture in the open box opens the box contents screen: each item with its count and a button that takes it out, which is how a wrong pick is fixed.  (Corrected 2026-12-09: the draft said a tap on the open box, but that tap has closed the box since 1d, so a tap anywhere else on the box still closes it.)  Scoring follows "What goes in a box" (Nathan, 2026-11-23): a box missing anything ordered scores ❌; everything ordered plus extras scores ✔ with a small deduction (draft: −1).
4. **The box choice sits at the top of the Packing tab,** with no fifth tab: the menu already opens on Packing while the box is open, so the choice sits where packing starts.  A row of box tiles, plain and the cooler from 3 regions (Slanic and Shen Shin add theirs later).  ~~The bench box always comes out plain;~~ dragging a box tile onto the open box swaps it, and everything inside moves over.  A closed box shakes it off.  **Replaced after Nathan's phone test (2026-12-09):** "on box selection, it defaults to an empty cardboard box.  they have to get a cooler and put it on the table.  It would be better if they have to get their own box instead of having the wrong one given to them."  How that works: Claudia's six drafts, approved by Nathan 2026-12-09 ("these are approved."), are in work order 3d.1: from 3 regions the bench starts empty and the player drags the plain box or the Cooler from the Packing tab onto it (with 1 or 2 regions the plain box still comes out on its own); with no APPROVED order the tile springs back; a hint tag reads "Get a box from the computer!"; swapping stays; the bench empties after each hand-off; and Gnafrica's rule page says so.  **Built in 3d.1 (draft.116),** all six, from 3 regions (debug only until 3e): `CONFIG.shipping.pack.fetch.from`; the tag sits under the computer on desktop and on the empty bench under the computer and the clipboards on a phone (`layouts.<layout>.boxTag`).
5. **The wrong box scores ❌ both ways** ("Wrong box"): a Gnafrica package in a plain box, or a cooler sent anywhere else.  If a cooler cost nothing, every box would ship as a cooler and the town would go unread (the same reasoning as the exact sticker count, 2026-12-07).
6. **Nathan's packing order rule waits for Slanic.**  "Heavy goes in first" and "Breakables go on top" (2026-11-15, under Correct supplies) first matter with multi-item boxes.  Gnafrica already brings three new things (multi-item orders, the contents screen, the cooler), and Slanic's only new thing is another box tile, so the order rule switches on with Slanic.
7. **Gnafrica's rule page and road lines:** Claudia drafts both from the gazetteer and Alex's notes once these calls are in.

**The Gnafrica build, in small orders (approved with the above):** 3a, multi-item orders, the box contents screen, and their scoring; 3b, Gnafrica's truck, driver, fake truck, and elf, and their placement pass; 3c, the box row, the cooler, and "Wrong box"; 3d, the rule page and road lines; 3e, the real unlock.  **3a built (draft.111):** from 3 unlocked regions (debug only until 3e), Gnafrica orders ask for 2 or 3 items, every drop adds, the open box shows the last item with "+N," a tap on its picture opens the box contents screen (TOP to BOTTOM, a ✕ per item, the supplies under the list), and scoring follows 3a's details below ("Missing item," "Extras in the box" at 1 less, the box rules across every item, Gnafrica 15 and 3).  With 1 or 2 regions nothing changed.  **3a.1 (draft.112):** the ✕ acts on a tap, a 3-item box fits the phone's contents screen, multi-item slip lines stay whole, and "and 2 more" is measured clear of its line.  **3d.1 (draft.116):** from 3 regions players get their own box from the Packing tab (call 4 above).  **3e built (draft.117): the real unlock is on.**  The save's `goodSinceUnlock` counts good shifts since the last region opened (the all-time `goodShifts` keeps counting, for stats); `regions.goodShiftsFor` has `gnafrica: 5`, so the good shift that brings the count to 5 at 2 regions opens Gnafrica, its card and rule page after the report card, and from then on the cooler, multi-item orders, the box pick, and Gnafrica's trucks are live.  Every unlock (in play or the debug bar's) restarts the count at 0.  A save from before 3e at 1 region starts the count at its all-time good shifts (Gnohio's path is unchanged); at 2 or more it starts at 0.  The card reads "Good shift! ⭐ 3 of 5 for Gnafrica," and the map viewer tags Gnafrica's gray desert below its volcanoes (`regions.tag.at.gnafrica`).  "Reset regions" is now a full Packing Line region reset (Nathan, 2026-12-10: "It needs to be a full reset.  Otherwise, how am I to test from a new user?"): 1 region, both counts 0, no card waiting, and the region rule pages unseen.

**How the packing order shows (approved by Nathan 2026-12-09: "That works.  approved.").**  Nathan asked whether to show the order or only the last thing in the box and track the rest behind the scenes.  Claudia's draft: show it, since anything that scores should be something the player can see and fix (the report card exists so kids learn from their mistakes).

- ~~**The open box on the bench:** the items pile up in the opening, the first lowest and furthest back, each new one a little higher and in front.~~  Replaced by Nathan's direction (2026-12-09): "show the last.  We want them to be able to throw anything in there so what happens if they put 20 things in there?"  A pile breaks down at 20 things.
- **The open box on the bench shows only the last thing in** (Nathan, 2026-12-09), at the size layer 1 uses today.  A small code-drawn badge beside it, "+N," counts what sits under it, so a player who drops in a second item sees the first is still there.
- **The box contents screen holds the order:** every item listed the way you look into a box, TOP first and BOTTOM last, each with its count and packing tag icon, so a Heavy icon at the top of the list stands out.  The list scrolls, so 20 things fit.
- **Fixing it:** take the item out on the contents screen and drag it back in; it lands on top.  No drag to reorder (fiddly on a phone, and pulling a thing out and putting it back is how real packing works).
- **Supplies stay out of the stack:** peanuts and bubble wrap keep their small spots in the opening.
- **Built in 3a, scored from Slanic:** the box records the drop order from 3a and the contents screen shows it, so Slanic only adds the scoring and a line on the Rules page.

**3a's details (Claudia's drafts; Nathan, 2026-12-09: "Ok." to the list, and "I like it" to the two fixes found on his "you sure"):** the full list is in work order 3a.  In short: the tap on the item picture (above); the report card's item line reads the first ordered item and "+N"; "Wrong item" when nothing ordered is in the box and "Missing item" when part is; extras score ✔ with the note "Extras in the box" and 1 less; the same item twice only shakes the box; an unordered item goes in at its tag's smallest count; the contents screen sits on the supply drawer frame (05a), TOP to BOTTOM, with a ✕ per item and the supplies as small pictures; lines per order set by region in config (Gnafrica 2 or 3).  The two fixes: **the box rules cover everything in the box, extras included** (a thrown-in Toilet needs HEAVY), and **the small board slip shows the first item and words for the rest**, since three item lines do not fit the phone's small slip (Nathan: "verbal on the slip reads a bit better"; Claudia's draft wording "and 2 more").  The full-size slip lists every item.

**Good shift (Nathan, 2026-11-23, liked; count still a draft):** a shift where every row on the card scores ✔, so an approved glitter fake spoils it (Claudia's ruling on 1q call 3, approved by Nathan 2026-11-23).  TNP trips count neither way.  Claudia's draft: 5 good shifts open Gnohio (counted in the save, number in `js/config.js`).  The tutorial's first page explains it.

**Trade economy (Nathan, 2026-11-23, future enhancement):** the Bathroom-heavy orders are fine for now.  Later, build an economy of what ships where, with supply and demand on trades, and a buying system that leads into it (built together).  Standing rule: it stays trade, never speculation or betting (no gambling mechanics unless Jarrett asks).

**Done 2026-11-15:** our company is **GRIP** (Gnuma Gnuma Regional Independent Parcels), and the lore, map, and region stamps are in.  Formerly waiting on Nathan and Mara for these.  Regions feed the shipping labels (where stock goes) and the Tiny Monster info cards (where monsters live), so the shelf, the maps, and the dock share one world.

**Earlier idea, replaced:** a truck every few minutes with a fixed number of boxes, paid per box in seconds of production.  Dropped once draining the shelf became the point.

## What ships, and future enhancements (Nathan, 2026-11-15)

**Decided:** only the 96 junk items ship on the order board.  **Legendary Treasures never ship;** they are trophies and stay on the shelf.  (The Crafter's Mines' Diamond Pickaxe import was swapped for a Ladder in gazetteer v0.26.)  **Tiny Monsters and Number Twos** ship later, through special orders.

**Future enhancement pass (later, not part of the Packing Line core):**

- **Special orders:** rare requests for a specific Tiny Monster or Number Two.  Alex's canon (the factory's extra creatures end up in Gnomadica's forests) supports Tiny Monsters going back to their home region, perhaps through a sanctuary or Dr. Quartz.  This matters more once the Tiny Monsters get their unique pass (one design per monster).
- **Number Twos chemistry game with the Gnome Cloner (Nathan's idea):** a small chemistry game that uses Number Twos as components.  The results ship to Gnomish Farms for Stonks.  This likely absorbs the proposal's Alchemy Cauldron, which already overlapped the Cloner.
- **Tiny Monster breeding (Nathan's idea, after the unique pass):** a breeding game, with the Gnomish Farms supplying rare monster food for it.

## Tiny Monster info card

**Decided:** tap a Tiny Monster on the shelf to open an info screen with the art big, its name, and lore.  No owned count (the tile shows it).

**Ties to the Packing Line:** the region maps Nathan and Mara are making can say where each monster lives, and the same regions feed shipping labels.

**Needs first:** a Gnomeworks lore bible (the machine, the factory, where Tiny Monsters come from, what makes a form glowing, goopy, or evil), written with Nathan before any per-monster entries.  Could extend to junk and Number Twos later.

## Gnomopedia

**Discussion stage (2026-11-03).**  A Gnomopedia in the style of the Mass Effect codex: players who want to know more can tap and read, and players who just want to click never have to.  Sections: Tiny Monsters (the shelf info card), hunt creatures (Alex's), regions, junk groups, the factory, and TNP Corp.  Writing lives in [lore/](lore/README.md).

## Rogue Gnome (Jarrett's idea)

**Talked through, not approved.**

- A pickpocket, very different from the Warrior.  A new dummy that looks like a person: a posh burlap "mark" in a top hat with a fat coin purse.
- He boosts the odds of higher-tier machine drops all the time, and the odds on shinies **only when you tap them**, so idlers can't farm Legendaries.
- Art: Rogue sneaking and reaching poses, the mark standing and the mark with the purse lifted (coins popping, monocle flying).

## The math pass

One pass over the numbers: the Packing Line plus mid-to-late pacing (two days of light play reached 20B and every Wizard upgrade at once).  More producers (#7 to #12) will soak up some of that.

## Smaller ideas

| Idea | Status |
| --- | --- |
| Evil skin (red skies, corrupted gears) as an unlockable or an October event, separate from Night | Idea |
| Holiday banners (Santa in the night sky, a dragon on the mountain), switched by month like the hats | Idea; Mara keeps the logo and counter areas clear |
| "Voices by Alex" credit in Info | When Alex records more sounds |
| Turn events off entirely (a "no Clone Attacks" switch) | Offered, not asked for; would cost those players the rewards |

## Bortho, the Clockwork Gnome (future)

Nathan's request, 2026-11-08.  **Queued behind the Packing Line.**  Nothing built.

**Nathan's words, as given:**

- A clockwork gnome named **Bortho** (first written as Borth; corrected 2026-11-08), a producer.
- His mini-game is a **cog match game**.  The machine stops and breaks; you play a game to remove the broken cogs and put in the correct cog.
- A wrong cog would break for cogs.
- It plays on a different screen from the main machine, which only has 3 cogs.

**How a wrong cog works (Nathan, 2026-11-08):**

- Example: a line of 6 cogs, and one breaks.
- Put in a cog that's **too big**: it breaks, and it breaks the cogs around it too.
- Put in a cog that's **too small**: nothing happens, and you have to replace it again.
- The right size fixes it.

**More decisions (Nathan, 2026-11-08):**

- **The whole machine breaks down** until the player fixes it.
- **It only goes off while the player is present** (for example, tapped the gear recently), so nobody comes back to a dead machine.
- **Cogs are told apart by size and color.**  Size alone still works for color-blind players.
- **Art:** Mara makes an image with the outlines of the right cogs, in their colors and sizes.

**Overlaps to settle (Jarrett's proposal list):**

- Bortho looks like he could take the **Clockwork Chrononaut** slot (producer #11, 750B) or a slot of his own.
- His mini-game sounds close to **Gear Jam** from the proposal mini-games.  Bortho's cog match may be Gear Jam with a name and a face.

**Open questions:**

- What triggers a break: a random event like Clone Attack, or something Bortho's count affects?
- How many cogs break at once, and how many sizes and colors are in play?

## Gnome Engineer (future, Jarrett's request)

Requested by Jarrett, the game's owner, 2026-11-08.  **Queued behind the Packing Line, and after Bortho** (his failure sets off Bortho's breakdown).  Nothing built.  **For 1.0 he arrives first as a producer with a station animation; the mini-game stays future (Claudia's draft for every 1.0 producer):** see "The Engineer on the Shop Floor" at the end of this section.

**Replaced (Nathan, 2026-12-11):** the valve turning below gives way to **Pressure Spike**, a 16 second arrow lane mini-game (see "Pressure Spike: the Engineer's mini-game" after this section).  Nathan: "Pipe turning is a old thing, and may slow things down in tapping."  The notes below stay as the history of Jarrett's request.

**Jarrett's words, as relayed:** a **Gnome Engineer**, with a mini-game: **turn valves until heat dissipates.**

**Decided (Nathan, 2026-11-08):**

- He **replaces the Boiler Stoker** (producer slot #8, 20M on the proposal list).
- **Heat builds from water pressure over time.**
- If the heat isn't let out, it sets off an **immediate broken cog event** (Bortho's breakdown).  So Bortho must exist first.
- Valves turn with a **circle drag**.
- It **can go off while the player is away.**  Players coming back after a while find a rush of events waiting, the steam boiler among them.
- The boiler **idles for a few minutes before it breaks something,** so a player facing several events at once has time to deal with them.

**Claudia's reading, to confirm:** the few-minute countdown starts when the player comes back (or when pressure maxes out while they're watching).  If it ran while they were away, a long absence would always end in a breakdown on arrival.

**Note (corrected 2026-11-08):** a rush on return already happens.  If the game stays open in a background tab, every event timer keeps counting, so Wild Magic, a Clone Attack, and a shiny all come due and fire together when the player looks again (Nathan sees this after about 12 hours).  The boiler joins that rush.

**Still open:**

- How many valves, and how far each must turn.
- How fast pressure builds, and whether more Engineers make it slower or faster.
- How the boiler and Bortho's breakdown feel different: Bortho is a matching puzzle, so the Engineer could be about speed and juggling valves.

### The Engineer on the Shop Floor: the 1.0 pilot (2026-12-10)

The Engineer is the first of the 1.0 producers and the pilot for fuller producer animation.  Nathan on the 1.0 producers (2026-12-10): "we just give them a cost to buy and add whatever animation we want."  The valve mini-game above stays future (Claudia's draft for every 1.0 producer; the mini-games were not part of that talk).  **Built in P2 (v0.2.0-draft.120, Claude Code 2026-12-11):** in the shop, his x2 line, slot 7 with his loop, the hiss, the Stats row, and plates that shrink to fit.  How the loop part works: ARCHITECTURE, "Loop parts."

**What he does (Claudia's station draft, 2026-12-10; Nathan had Mara animate it):** the Engineer stands left of a squat brass boiler with a pressure gauge, one red valve wheel, and a short stack.  One loop, 5 seconds: the needle creeps up; he leans in, squints, and taps the gauge glass twice; he turns the valve wheel with both hands; steam puffs from the stack and the needle drops; he wipes his brow with the rag from his apron pocket; back to the start.  It is the valve turning Jarrett asked for, playing as a show on the floor.

**Mara's art (sent by Nathan 2026-12-10):** a 100-frame animation at 20 frames a second (a boiler layer and an engineer layer, with timing markers), and separate parts: a sleeveless body, the same body squinting, a replacement right-arm sheet, the original arm sheet, a sheet with the boiler, the wheel, and a steam puff, an extra arm pose atlas, and a badge icon.  Every PNG already has real transparency.

**Why a cut-out puppet in place of Mara's frames:** in her frames the arm nearest the viewer is drawn as a left arm (Nathan: "the arm facing us is backwards.  We see the inside of the hand."), the frames cannot be patched without painting new art, and 100 frames come to about 3.7 MB as game art, against about 0.5 MB for the whole current crew's station pictures.  The puppet uses her parts as drawn and needs about a dozen small pictures.

**The handedness rule:** the gnome faces screen-right, so the arm nearest the viewer is his right arm and the arm behind his body is his left.

- Near arm = his right = Mara's replacement right-arm sheet.  The back of the hand shows.
- Far arm = his left = Mara's original arm sheet.  The inside of the hand shows (the finger curls and the thumbnail).  Her original sheet is a correct left arm; in her animation it sat on the near side.
- Neither sheet is ever mirrored.  An arm only turns in the picture plane.

**Nathan's calls on the puppet (2026-12-10), in his words:**

- The near arm, after two wrong tries by Claudia: "his arm is tiny, so you'll need it bigger," then "Those are not it either.  Use the replacement arm set."
- The elbow: "it looks like Mara also split the arm, using the shoulder and elbow, and then stretching it a little.  Then using the elbow to the hand."  The puppet does the same.
- The rag: "It starts with a bent arm finger poke and then a grab of the tissue from the pocked on the vest.  it looks like she used just a bit of it to stick out of that pocket."
- "put the arm on the outside of the shoulder.  and round the end of each arm piece."
- The hand piece draws over the shoulder piece at the elbow: "it needs to be on the higher point than the shoulder one to look correct."
- The far arm, after Claudia drew it with the right-arm art: "The far arm is a left arm.  you just inverted the problem!"
- Key poses, station test v0.4: "This one is good.  As he leans in, he also sqints.  that's a replacement of the frame."  (v0.5 adds the squint.)
- The loop, v0.1: "that looks acceptable.  technically, the left hand doesn't really grip the wheel, but mara's didn't either.  I think when it's small no one will notice.  or at least, not in relation to the other producers."

**The puppet as accepted (station test v0.5 and loop v0.1):**

- **Body:** the sleeveless sprite.  The squint sprite replaces it whenever he leans in.  A lean is a skew, so his boots stay planted (Claudia's draft: standing straight, his hand cannot reach the gauge glass or the wheel).
- **Arms:** each is a sleeve piece from shoulder to elbow and a forearm-and-hand piece, round and outlined at the elbow, the hand piece on top.  The near arm has three hands: pointing, fist, and fist with the rag.  A long reach rolls his shoulder forward and stretches the forearm a little.
- **The far hand** rests on the wheel's rim when he is idle, about where Mara had it.  Its fist sits in front of the rim; it does not wrap it (Nathan's note above; the wheel is about 11 px across on a phone and under 30 px on a desktop).
- **Boiler:** Mara's boiler, wheel, and steam puff, at the size and place measured off her frames.  A bit of the rag sticks up out of the apron pocket until he takes it.  The needle is drawn in code.
- **Timing** follows Mara's markers, in frames at 20 a second: first tap 25, second tap 32, turn valve 45, regrip 55, steam and pressure drop 69, lift rag 75, wipe brow 81, rag back in the pocket 96.
- **Claudia's drafts inside the loop:** he opens the valve two quarter turns with a regrip between them, and his left hand closes it again while he wipes his brow (the wheel art is slightly lopsided, so the loop only joins cleanly if the wheel ends where it began; Mara's loop spins it one full turn, which the puppet's arm cannot follow without stretching about 1.5 times); the needle jumps a little at each tap and trembles while he turns; the needle stops just short of the red, so a kid does not read an idle boiler as danger; a slow breath.

**Where it lives:** the preview tool, the five parts it uses, and the timeline are in `tools/mocks/engineer_rig/` (its README has the lessons).  The accepted pictures are `docs/art-style/references/engineer-station-test-v0.5.png` and `docs/art-style/references/engineer-loop-v0.1.webp`.  The parts move to `art-masters/` when Nathan approves them as masters.

**His shop entry (Nathan, 2026-12-10):**

- **Name:** "Name: Gnome Engineer, like Gnome Wizard, with Engineer on the plaque."  The preview tool's pictures still say "Gnomish Engineer" (Mara's file name); the game uses Gnome Engineer.
- **Numbers, Claudia's drafts on the existing curve, approved ("Drafts approved."):** price 20M, 7,500 clicks per second each, unlocks at 12.5M cogs seen, and a four-step x2 upgrade line at 250M, 2.5B, 30B, and 375B (at 5, 15, 30, and 50 owned, the same as the other lines).
- **Why he needs the line on day one:** without it he costs about 2,667 cogs per click per second against a fully upgraded Wizard's 71.  The same goes for every producer after him.
- **The balance talk behind this** (the Wizard overwhelming the middle gnomes, and the fix): work order `docs/requests/2026-12-10-producers-p1-upgrade-lines.md`.

**At game size on the Shop Floor (floor test v0.1, approved by Nathan 2026-12-11):** "yes, it looks right." and "the placement is good."

- **Slot 7, height 17** (8.5 on a phone, the tall layout's 0.5 scale), the same height as the Warrior and Wizard.  The picture is cropped to the box every loop frame fits in, and his cap is its top edge.  The boiler stays inside his bay on both layouts.
- **What reads at game size:** on a phone every pose reads.  On desktop he is about 65 px tall, so the taps and the wheel turn are small wiggles and the squint and needle are hard to see; the brow wipe and the steam puff are the beats players notice.
- The pictures: `docs/art-style/references/engineer-floor-test-v0.1-desktop.png` and `-phone.png`, with a 10 second `.mp4` clip each.  Made by `tools/mocks/engineer_rig/` (`bake_floor.py`, `floor_test.js`, `make_floor_sheet.py`).
- **Claudia's drafts from the test, for the work order:** no seasonal hat (his cap is his look, as the Wizard and the Megagnome skip it); the floor plates shrink to fit on a phone (in the cloud's fonts "Matryoshka ×55" already clips there today, and "Engineer ×100" would be close).  The test bake was about 1.1 MB, far too heavy for a phone, so the game's copy is settled in step 3.

**His words (approved by Nathan 2026-12-11: "approved.", Claudia's drafts):**

- **Shop line:** "Taps the gauge, turns the wheel, wipes his brow."  (Picked over "Somebody has to keep the boiler from blowing its top." and "Full steam ahead, as long as he minds the valve.")
- **His x2 line:**

| Price | Owned | Name | Line |
| --- | --- | --- | --- |
| 250M | 5 | Fresh Gaskets | "No more hissing leaks.  Engineers x2." |
| 2.5B | 15 | Clean Glass | "Now he can read the gauge without squinting.  Engineers x2." |
| 30B | 30 | Lucky Rag | "Never washed.  Never fails.  Engineers x2." |
| 375B | 50 | Steam Whistle | "Toot toot!  The loudest boiler in Gnomadica.  Engineers x2." |

- Names that promise something new on screen (a second boiler) were left out on purpose: kids would look for it.

**How he plays in the game (approved by Nathan 2026-12-11: "approved.", Claudia's six drafts):**

1. **One animated WebP,** 168 px tall, 10 frames a second, no breath: about 270 KB (the accepted 20 fps loop with the breath came to 1.1 MB, since the breath changes every pixel of him in every frame; at game size it is under 1 px).  The game only shows the picture.  Bake test v0.1 compared the two at phone and desktop size.
2. **Calm motion:** he swaps between two stills, rest and turning the wheel, on the crew's slow Calm beat.  This replaces Claudia's earlier draft (only the needle moves), so he follows the crew's rule and needs no separate needle layer.
3. **Paused:** he holds the rest still, as the crew freeze.
4. **Shipping view:** he rests with the floor, and the loop starts over when the player comes back.
5. **Speed:** his loop stays 5 seconds at any count; he does not bounce faster with his count like the crew.
6. **Sound:** a soft steam hiss at the puff, made in code like the crew's chatter, sharing their chatter budget.

**Built (P2, draft.120):** all six play as written.  The loop restarts from its first frame each time it shows again (a new blob URL of the one downloaded copy); a station rebuilt by a purchase keeps the running loop.  The hiss is filtered noise, about a third of a second, at 3.45 s into each loop and every 5 s under Calm.  The game files are baked by `tools/mocks/engineer_rig/bake_game.py` (cloud only): `assets/crew/engineer_loop.webp`, `engineer_static.webp`, `engineer_action.webp`, and the stand-in badge `assets/icons/icon_engineer.webp` (his rest pose inside the crew's gear frame, until Mara's badge is reviewed).  Work order P2: `docs/requests/2026-12-11-producers-p2-gnome-engineer.md`.

**The badge (Nathan, 2026-12-11):** Mara's badge is not used ("his arm going under his overall to poke to dial and his body is at the same time, behind the boiler, like a cursed gnomish DALI.  you fix is clean.").  P2 ships Claudia's stand-in, `assets/icons/icon_engineer.webp`.  Its gear ring "is ok, but it's slightly off from the others.  I think it's fine and no one will notice, but I'll get us a blank gear circle.  and we can just use that going forward."  So every new producer's badge goes in Nathan's blank gear circle, and the Engineer's is rebuilt on it when it arrives (same file, no code change).

**Rules for Mara's animation art from here on (Nathan, 2026-12-11):** "Astra can generate animation frames, but we need bits."  Finished frames alone are not enough: every new animated producer comes as separate parts (body, each arm, props) that a rig like `tools/mocks/engineer_rig/` can put together, and every hand gets checked up close before anything is built on it.  Nathan: "Astra gave us to right arms, and a DALI icon."

**An eval after P2 (Nathan, 2026-12-11):** "This one was a test of the new animations and a big step  we will do an eval after the push."  Once P2 is built and reviewed, look back at the Engineer pilot (Mara's frames, the puppet, the bakes, the time it took) before the next producer.

**Still open (waiting on Nathan):**

- The boiler growing with more Engineers (Claudia's draft: an extra pipe at 10, a second gauge at 25; no art).
- Whether the first seven stations get fuller animation too, so the floor does not show two styles.
- Mara is also working on a fix of her own (Nathan, 2026-12-10: "I'll also have Mara work on it.").

## Pressure Spike: the Engineer's mini-game (designed 2026-12-11)

**Designed with Nathan 2026-12-11.  Built in draft.121 (work order P3, Claude Code, 2026-12-11); how it plays as built is in [EVENTS.md](EVENTS.md), "Pressure Spike."**  **Moved up to now (Nathan, 2026-12-11):** "The players need a new "thing" and this is a new for the floor.  So I say we tackle this now.  You'll need to handle ElevenLabs as CC doesn't have that access.  but once we have the songs, we should be good."  (Claudia's earlier draft had it after the four producers.)  It replaces the valve turning in Jarrett's Gnome Engineer request (above).  "Pressure Spike" is a working name.

**Changed in draft.122 (work order P3.1, Nathan 2026-12-11):** every 5 to 7 minutes of running game, no activity needed (the presence rule is gone), a steam toot when the words appear, the words on The Machine above the whole crew strip with the Engineer's badge glowing red (Claudia's option B mock, "Pressure words on The Machine A vs B v0.1"), and a Music volume setting.  How it plays now: [EVENTS.md](EVENTS.md), "Pressure Spike."  Nathan's words:

- "A few things to fix.  The word pressure and vent it need to be up top.  Options B.  the bottom of the machine is fine.  On the shop floor, it's over the engineer.  Change it so it goes off every 5 to 7 minutes, and does not require any tapping or active use.  When it goes off, play a steam toot.  The same one that ends the rhythm session.  then, as it does now, it goes away in 15 seconds.  add a music volume control to the info settings."
- The Music volume's default is 60, the same as the effects default (Claudia's draft in the approved order), so nothing sounds different until a player moves it.

**Nathan's words:**

- "Pipe turning is a old thing, and may slow things down in tapping, how about a pressure game that's basically a simple DDR but WASD or arrow key push?  get the combos right, it drops, get it wrong, it raises  too high, lose gears/money"
- "on the phone, we could just make the lane tapabble.  it's a tap game.  This would also be a good way to inject a small music element.  We craft 5 different gnome steam themed songs with toots, steam horns and other industrial sounds and in the background, everything pauses as the "dance foor" loads.  it'll just be the same panel we have already.  Then we just need the lines and art for  and a rising steam gage.  You craft the songs on ElevenLabs, with a missed sound.  I have some pan crashing sounds I recorded myself,  we could reuse those.  and the last pan crashing is massive, good if you just mess up.  Then it quickly resets.  We'd need the timing down.  So, it basically would take over the screen, all other events are on pause, you now play DDR for a minute or two and then back into it.  you'd still be tapping."
- "I disagree that it's a piece of the sound band, but it IS a minigame.  your drafts are fine."  It is its own mini-game, separate from the sound band.
- Length: "how about 16 seconds?"  Approved with Claudia's shape (Nathan: "your other drafts sound good").
- How often: "instead of every one 4 to 8 minutes, lets make it every around 10 to 12 minutes."

**How it plays (approved):**

- **Scrolling arrow lanes, DDR style.**  On a phone the four lanes are tapped; on desktop the arrow keys and WASD work too (and the lanes still take taps or clicks).  Arrow keys must not scroll the page while it runs.
- **It takes over the screen** in the full-screen panel the game already has (Claudia's reading: the hunt's panel; not yet confirmed by Nathan).  Every other event pauses through the existing pause mechanism (`shift(ms)`) while it plays; production keeps running.
- **A warning first:** "Pressure rising!" with a Start button and a short countdown.  Ignored, the boiler vents on its own and nothing is lost (an event never takes from a player who could not see it).
- **The shape, about 20 seconds on screen:** about 2 seconds of count-in toots (4 beats), 16 seconds of arrows (8 bars at 120 BPM, about 24 to 32 arrows), then an end sting: a big steam whistle when it vents, Nathan's massive pan crash when it blows.  Then it quickly resets and play goes back to tapping.
- **The steam gauge:** starts around 70% and creeps up by itself; each hit drops it a little, each miss kicks it up and plays one of Nathan's small pan crashes.  At the top it blows early.  Under the red line at the end, it vents.
- **Payout, in seconds of production:** vented, a bonus of about 30 seconds' worth; blown, a loss of about 20 seconds' worth, never below zero cogs.
- **When:** about every 10 to 12 minutes (Nathan), from 10 Engineers owned (like Wild Magic at 10 Wizards), and only while the player is actively playing (the rule Bortho's breakdown uses).  Never in the Shipping view; pause freezes it.
- **Kids:** wide hit windows, so a 6-year-old can do it.  An audio delay setting, since Bluetooth headphones lag.
- **Calm motion:** the arrows scroll, so under Calm it skips and the boiler vents with no loss.
- **Size:** the jingles load only when it fires (about 200 to 300 KB each).

**What it needs:**

- **5 jingles,** gnome steam themed (toots, steam horns, industrial sounds), made by Claudia on ElevenLabs at a set tempo (Nathan's call, 2026-12-11; the first use of ElevenLabs for Gnomeworks).  Check ElevenLabs' music license for a public game on Nathan's plan, and the shortest song it will make (if it will not go as short as about 18 seconds, make a longer one and trim it on a bar line).
- **Step charts,** one per jingle: made from a beat analysis of each jingle on its known tempo grid ("We'd need the timing down").
- **Nathan's pan crash recordings:** the small ones for misses, the massive one for a blowout.  Waiting on Nathan to send them.
- **Lanes and arrows:** simple shapes Claudia draws as vector art.
- **The gauge:** Mara's gauge from the Engineer's boiler sheet (`tools/mocks/engineer_rig/parts/boiler_wheel_steam.png`), with the needle drawn in code, the way the rig draws it.

**The art list v0.1 (Claudia, 2026-12-11, sent to Nathan):**

- **New from Mara, the dance floor:** Nathan, 2026-12-11: "I said we could use the panel, but I can get a new floor created."  A painted boiler room stage in the Shop Floor's style, wide 1600 x 900 and tall 900 x 1600; a darker, low-detail lane area down the middle (about 70% of the width on the tall one, about 40% on the wide one), a clear band across the top of the lanes for the arrow targets, one side clear for the gauge and the Engineer; pipes, a big boiler behind, steam vents, brass, lamps; no text, no gnomes, no gauges.  **One version for Day and Night (Nathan, 2026-12-11: "on the day or night.  I say we make it agnostic to them.").**
- **Covered by existing art:** the gauge (Mara's, cut from the boiler sheet, about 380 px across, no needle painted in; the needle in code), the hit puffs (her steam puff), and the Engineer beside the gauge (from his rig, rendered bigger, squinting when the needle is in the red).
- **Claudia, vector:** the 4 brass arrows, the targets, the lane lines, the hit flashes, the "Pressure rising!" sign text.
- **Maybe later:** a soot cloud for the blowout (a darkened steam puff first).

**The jingles on ElevenLabs (Claudia, 2026-12-11):**

- **License, checked 2026-12-11 against ElevenLabs' Music Terms (last updated 09 October 2026):** Nathan's Creator plan allows "All online and offline commercial use permitted, except film, TV, radio, and Studio Games," with no attribution required.  A Studio Game is a public, monetized game that is not an Indie Game; an Indie Game has under $500,000 in total revenue.  The plan is marked "For Individual Use Only."  Model `eleven_music_v2_5` makes 3 to 600 seconds, so no trim to length is needed.
- **The ElevenLabs flow** is "Gnomeworks Pressure Spike jingles" (flow `58mPsV8kbyjftZYNbaG9`; an empty flow with the same name, `7WBuCAGtbRh11brTdewi`, was made by mistake and can be deleted).  Each take costs about 139 credits.

**Nathan's pan crashes (received 2026-12-11):** masters in `art-masters/sfx/pressure-spike/` (its README maps every crash).  Cuts v0.1, Claudia's draft sent to Nathan: four 0.43 s miss sounds rotated, and the 3.46 s blowout from the last, massive crash.

**Jingle tests (2026-12-11), all in flow `58mPsV8kbyjftZYNbaG9`, 18.5 s, two takes each, about 139 credits a take:**

| Test | Prompt direction | Nathan |
| --- | --- | --- |
| v0.1 | Steampunk industrial with tuba, brass stabs, steam whistle | "it's more big band"; take 2's whistle "is an actual human whistle."  "you might need to specify exactly what we are wanting for industrial.  train whistle, trashcan lids, cow bells, and other percussion instruments." |
| v0.2 | Junkyard percussion only (trash can lids, cowbells, pipes, anvil, ratchet, boiler kick, steam hisses), no brass | "better direction, but they are exclusively percussion ... a tune needs to emerge." |
| v0.3 | v0.2's kit plus a steam calliope tune after two bars | "These are good, but no instruments.  We need those instruments to hit sooner ... they should come in on beat 4 or start with them." |
| v0.4 | The calliope tune first, from the fourth count-in toot, no intro | Take A "went full EDM."  **Take B kept as an option:** "good beat, flute.  not industrial, but a good option." |
| v0.5 | Gnomish folk reel: fiddle, wooden flute, mouth harp, washboard, foot-drum kick, workshop touches; cowbell count-in | Nathan's direction: "Flute might not be a bad instrument here.  It's fae, violin, flute, mouth harp, washboard.  its possible ElevenLabs doesn't have good instustrial trained yet so, we can try folk." |

**v0.5 verdict (Nathan):** "The first one cuts off abruptly but both work."  **Kept: folk take B** ("Lets keep Folk song b.").

**Six songs, a mix of styles (Nathan, 2026-12-11):** "lets give a mix of styles."  Then: "Lets keep Folk song b ... Create A powermetal song, a 70s disco, 80s breakdancing, and modern dubstep. that should be about 6 songs."  Claudia's reading: the six are folk (v0.5 take B), the flute groove (v0.4 take B), power metal, 70s disco, 80s breakdance electro, and modern dubstep; her jug band, sea shanty, and clockwork march drafts drop out.  The four new ones are instrumental, 18.5 s, no intro, with light workshop touches (anvil clanks, steam hisses); 120 BPM except dubstep at 140 with a half-time feel (the genre), whose chart follows its own beat.  The design's "5 jingles" is now about 6.

**The song test (Nathan, 2026-12-11):** "as long as it's usable, the actual style won't matter,  we can match the beats.  it just has to sell the style and sound good."  The dubstep takes "came out as ... more pop than dubstep," so song 6 was tried as witch house (120 BPM, a slow half-time feel, spooky but playful, no vocals or chopped voices).

**Song 6's theme (Nathan, 2026-12-11):** "Witch house for ElevenLabs comes across more like....x files conspiracy.  we can use that, but, that's what I'm going to style them after.  just something to note in the future.  Less accult and more "the secret is out there"."  Its troupe follows that: a gnome conspiracy band (Claudia's note for Mara's brief: original gnomes, such as trench coats, flashlights, a UFO lamp; no lookalikes of the show's characters and no show logo).

**ElevenLabs music lessons (2026-12-11, `eleven_music_v2_5`), for future prompts:**

- "Steampunk industrial" with tuba and brass comes out big band.
- "Whistle" can come out as a person whistling; name the instrument or use a different count-in.
- Percussion-only prompts stay percussion only; a tune has to be asked for.
- Short songs get treated as an intro: say "No intro and no build-up" and name the lead instrument first.
- "Dubstep" came out more pop than dubstep.
- "Witch house" comes out like X-Files conspiracy music (Nathan): less occult, more "the secret is out there."
- Folk instruments (fiddle, flute, mouth harp, washboard) come out well.

**A troupe for each song (Nathan, 2026-12-11):** "he can sit in the back as the song plays over top ... we COULD animate him, the down side is getting the style right.  so I say, while funny, we avoid the challenge and just put the model there.  the DDR lanes can just cover them over top.  in fact, I'll make a troop for each and we'll just plant them in the middle and just DDR lane over them."  A still band picture per song, in the middle of the stage, under the lanes.  Nathan: "I'm fine with that" for Claudia's drafts that follow from it:

- **Smoky glass lanes** (code): each lane gets a dark, see-through strip so the arrows read over the band; the gaps between lanes stay clear.
- **Art list v0.2 for Mara:** (1) the dance floor, one for Day and Night, wide 1600 x 900 and tall 900 x 1600, with the middle as open stage floor for a troupe, and a clear spot for the gauge (one side of the wide one; a strip across the bottom, about 15%, of the tall one); pipes, the boiler, vents, and lamps around the edges; no text, characters, or gauges.  (2) **One troupe per song:** a transparent PNG of the band playing that song's instruments, feet on one floor line, about as wide as tall so one picture fits both layouts, the Shop Floor's painted style, real transparency.  Claudia checks every hand on every instrument up close (the Engineer's lesson).
- The Engineer is not on the stage (the gauge and the troupe are enough, and the phone has no room).

**The layout (mock v0.2, approved by Nathan 2026-12-11):** "these look real good.  The overlay works,  the shade idea you have really sets the lane.  your arrows are fine.  Approved!"  `tools/mocks/pressure_spike/mock.py` makes it (cloud only).

- **Desktop:** the gauge sits on the stage's left boiler as its own pressure gauge; the four lanes take the middle 37.5% of the width over the troupe; "PRESSURE SPIKE" on the brass plaque.
- **Phone:** the gauge sits on the top plaque, centered, with the arrow targets just under it; the lanes take 70% of the width; the troupe fills the bottom, so arrows rise out of the band.
- **Smoky glass lanes** over the troupe, the gaps clear; Claudia's vector arrows (brass with a color per lane: left purple, down blue, up green, right orange), targets as brass outlines, the classic left, down, up, right order.
- Still drafts: the hit words (Claudia: Steamy! for perfect, Hiss! for good, Clank! for a miss) and the steam puffs on hits.

**The count-in and the vent sting (approved 2026-12-11):** made in ElevenLabs' sound effects model (`eleven_text_to_sound_v3`, which takes "steam locomotive whistle" literally): one short toot, placed by Claudia on the 4 count-in beats, and a long whistle blast with a steam release for a vent.  Three takes of each, about 15 credits; waiting on Nathan to download his picks.

**Preview v0.1 (2026-12-11):** song 1 autoplayed on the approved desktop layout with its draft chart.  Nathan: "the video shows a good timing and the beats were spot on.  good job!"

**How it starts (Nathan's idea, 2026-12-11; replaces the "Pressure rising!" card):** "we should have a Pressure! flash just above the engineer, in red,  they press it, it goes to the mini game, then everything else kicks off.  put a smaller yellow "Vent It!" under it and they press that and skips the game.  No back ground on these, just floating, pulsing words with exclamation points."  Float time: "15 seconds on the float to keep the flow of the game going."  Claudia's adjustments, approved ("all your other drafts approved"): on The Machine the words float above the Engineer's badge in the crew strip; a thick dark outline and a soft glow in place of a background; at least 44 px tall on a phone; the how-to moves onto the stage during the count-in; other events wait while the words float.

**The game's sound, as baked (Claudia, 2026-12-11; tools in `tools/mocks/pressure_spike/`):**

- **Songs (`songs.py`):** each 19.0 s: the count-in toots on 0.0, 0.5, 1.0, and 1.5 s (toot_c), beat 1 at exactly 2.0 s, 8 bars (32 beats at 120 BPM), then 2 beats of ring-out with a fade.  All at -16 LUFS, 112 kbps mp3, 260 KB each.  Every song lands within 4 ms of its beat grid.
- **Draft charts (`songs.py`, JSON beside each song):** one arrow per beat, a rest at the end of each 2-bar phrase, a two-arrow jump on the first beat of bars 3 and 7, never the same lane three times in a row: 30 arrows per song.  Arrows rise from the bottom to the targets in 2 seconds.
- **Sound effects (`sfx.py`):** the vent whistle (vent_b, 2.4 s), four 0.43 s miss crashes, and the 3.5 s blowout, each set to the same peak.
- **Draft gauge numbers (to tune with a tester):** starts at 70%, creeps up 1.5% a second, a hit drops it 2.8%, a miss lifts it about 2%, so hitting about half the arrows still vents it.

**Getting the jingles into the repo:** this cloud session's network settings block ElevenLabs' file host (`elevenlabsusercontent.com`), so Claudia cannot download a take.  Either Nathan downloads the takes he picks and uploads them in the chat, or he allows that host in claude.ai (Settings, Capabilities); a new chat picks the setting up.

**Open (drafts, not decided):**

- Whether more Engineers make it come sooner (Claudia's earlier draft did; Nathan set about every 10 to 12 minutes).
- More arrows with more Engineers (eighth notes in place of quarter notes) in the same 16 seconds.
- Once Bortho exists, a blowout could set off his breakdown, Jarrett's original chain.

**The boiler taps (Nathan, 2026-12-11; built in draft.123, P3.2).**  "lets add an alternative way to spawn pressure.  on the shop floor, clicking the engineer's broiler 20 times in a row also triggers it.  But note that as the next step and we'll prep for a new thread."  Built as below (`CONFIG.pressure.boiler`; EVENTS.md has the details).  **Nathan's calls (2026-12-11):** "I agree on whistle to the stage.  No farming cooldown.  IF they want to play Pressure over and over...we let them.  It's actually a lot harder than it looks, especially up and down at the same time.  And yes, it's a secret.  nothing in release notes. no hints,  those that learn it, learn it."  So: straight to the stage, no cooldown, a full secret.  Work order P3.2 (approved by Nathan 2026-12-11, built in draft.123): `docs/requests/2026-12-11-p3-2-boiler-taps.md`.

- **Where:** a tap area over the boiler in the Engineer's Shop Floor station (slot 7), placed from his loop picture.  Shop Floor only, as Nathan said.
- **"In a row":** 20 real taps (`isTrusted`), no more than 1 second apart; a longer gap starts the count over.  Taps too even to be a person (the gear's robot check, `CONFIG.tap.robot`) don't count.  Both numbers live in `CONFIG.pressure`.
- **When it answers:** from 10 Engineers, and only when no spike is floating or playing and nothing else is open (the timer's own check).  Otherwise the taps do nothing.
- **What it starts:** the whistle, then straight to the stage, skipping the floating words, since the player asked for it.  The other way is to show the words; Nathan's call.
- **The timer:** a boiler spike restarts the 5 to 7 minute timer, so a timed one doesn't land right after it.
- ~~**Farming (Claudia's flag):** a 2 minute cooldown.~~  **No cooldown (Nathan, 2026-12-11).**
- **Each tap:** a small steam puff and the code-made hiss, so the boiler feels alive and a player knows the taps land.  Calm motion keeps the hiss and drops the puff.
- **Calm motion (Nathan, 2026-12-11; built in draft.125, P3.3):** "I say under calm only the multiple hits sets it off."  Under Calm, timed spikes still vent on their own with no words, and 20 boiler taps open the stage exactly as with Calm off (the player asked for it).  The stage plays as built, except the blowout does not shake the screen.  Before P3.3 the taps started nothing under Calm (Nathan's phone test of draft.124: "Clicking the broiler over and over does make the hiss, but no pressure game.").  Work order: `docs/requests/2026-12-11-p3-3-boiler-taps-under-calm.md`.
- **Boiler taps are their own:** they make no cogs and never count toward the gear's tap cap, robot check, or Taking a Break.  The tap area is invisible, over the boiler from the gauge to the stack, grown toward 44 x 44 px on touch screens (47 x 40 px on a 1400 x 900 desktop, 44 x 44 on a 390 x 844 phone).
- **How players find out:** a full secret, with no hint anywhere, the release note included (Nathan, 2026-12-11).

**Events for the other producers (Claudia's drafts 2026-12-11, not approved):** Bortho's breakdown (his cog match, a full mini-game); the Moonsmith's falling moon shards, the Shroom Farmer's pests (Pest Patrol), and the Airship Captain's dropped crates (light tap events); the Golem Pilot with Expeditions and the Gnome Bard with Bard Jam (full).  Claudia's pick: only Pressure Spike for 1.0, the rest after 1.0 with their producers.  The existing crew has 3 events across 7 (Wild Magic, Clone Attack, the hunt), so not every producer needs one, and each new event adds to the rush a returning player finds.

## The sound band (after 1.0)

**Slated for after 1.0 (Nathan, 2026-12-11):** "Since we don't want a cacaphonie, we might could stage out the sounds so we don't have a lot of stuff firing uselessly, maybe build a smaller, structured play as various producers are added.  We could even turn it into a band almost.  like a gnomish industrial beat."  Then: "FOR NOW, lets leave it as is, and slate a sound "band" fix for after 1.  We have four more producers to manage."

**On music (Nathan, 2026-12-11):** "Jarrett hasn't committed yet and I don't think he will.  I think he expects me to just DO something.  and most people have it off."

**What started it:** the Engineer's hiss (P2) is rarely heard.  Measured in the cloud on a full floor (2026-12-11): the crew asked for about 320 sounds in 30 seconds against the chatter budget's 2 a second, so each gnome type is heard here and there at random, and the hiss (once per 5 seconds) got through 2 of 6 times.  It is also the quietest sound on the floor (about a third of the Matryoshka's level).  Left as is for 1.0.

**Claudia's drafts for then (none approved):**

- **Turn taking:** gnome types play one at a time, in shop order, at the same 2 sounds a second, in place of "whoever asks first."
- **The hiss always plays** (once per 5 seconds, still spending a turn from the budget), louder and longer.  Two drafts, in `tools/mocks/sound/hiss_test.js` (Nathan heard the test as an mp3): A, bandpass noise from 3000 Hz to 1800 Hz, Q 0.6, 0.5 s, volume 0.16, with a 6000 Hz highpass layer at 0.07; B, from 2600 Hz to 1500 Hz, 0.6 s, volume 0.24, with a 5500 Hz layer at 0.1 (volumes times the chatter's 0.55).
- **The Gnome Beat:** one slow tempo and a 2-bar pattern, each gnome type an instrument: the Warrior's thump is the kick, the Matryoshka's click the snare, the Tiny Gnome's tick the hi-hat, the Necromancer's rattle the shaker, the Cloner's blips the melody, the Wizard's whoosh the cymbal swell, the Engineer's hiss the open hat.  Each producer bought adds a layer; bigger counts add fills.  At 96 BPM the Engineer's 5 second loop is exactly 2 bars, his first gauge tap lands on beat 3, and his steam puff is 12 ms from an eighth note.
- **Open question for then:** do the gnomes bounce on the beat (the floor dances), or keep bouncing faster as they earn more?  They cannot do both.
- **With music:** a beat under a Steammetal track clashes in tempo and key unless the two are designed together.

## The four 1.0 producers (approved 2026-12-11)

**Which four (Nathan, 2026-12-11):** "Bortho is a must, that's a request.  Gnome Bard might be good ... Shroom farmer might be interesting ... And Moonsmith is a must."  Then: "They are approved."  The Golem Pilot sits out of 1.0 (Expeditions stays future).  For 1.0 each is a plain producer with a station loop; their mini-games are parked below.  Each goes down CommandCenter's Animation Parts Pipeline (paper doll only), and the eval of the Engineer pilot is `docs/EVAL-ENGINEER-PILOT.md`.

### The price ladder (2026-12-11)

Each step about 13 times the cost, 6 times the rate, and 2.3 times the payback, like the first seven.  The old proposal's prices assumed the Airship Captain; with him cut they would leave a jump of about 200 times, so Claudia redrew them.

| Slot | Producer | Cost | Clicks per second | Unlock (cogs seen) | x2 line (at 5, 15, 30, 50) |
| --- | --- | --- | --- | --- | --- |
| 8 | Gnome Bard | 260M | 45,000 | 160M | drafted when built |
| 9 | Shroom Farmer | 3.6B | 280,000 | 2.25B | drafted when built |
| 10 | Bortho | 51B | 1.7M | 32B | 640B, 6.4T, 77T, 960T |
| 11 | Moonsmith | 750B | 11M | 470B | drafted when built |

**Bortho's words (approved by Nathan, 2026-12-12):** shop name **Bortho** (plaque "Bortho ×N"); description, in Nathan's words: **"Wind him up and he's Wackelwerk."**  His x2 line, Claudia's drafts approved ("the rest are approved."): **Fresh Oil** (5, 640B) "A drop on every gear.  He squeaks less.  Bortho x2."; **Tighter Spring** (15, 6.4T) "Wound one more click.  He insists it's fine.  Bortho x2."; **Spare Cogs** (30, 77T) "A pocket full, just in case.  Bortho x2."; **Perpetual Key** (50, 960T) "The key turns itself now.  Nobody asked how.  Bortho x2."

**How Bortho plays in the game (approved by Nathan, 2026-12-12: "approved.")**, with one change: **no seasonal hats** (Nathan: "Skip the hats.  no hats for Bortho"; hat fit v0.2 was tried and set aside).  One animated WebP loop at 10 fps (3.5 s, a fixed speed); Calm swaps two stills (the rest pose and the eye flash with the puff, arms at rest); paused he holds the rest still; he rests with the Shipping view; a code-made clockwork tick-tick-clunk on the key clicks and the funnel drop, through the chatter switch and budget; the cabinet tap (a rattle, a small puff, floating "It's working ok!" in the Pressure words' style; real taps, Shop Floor only; under Calm the words only); a stand-in badge until Nathan's blank gear circle arrives.

**Baked (Claudia, 2026-12-12, `tools/mocks/bortho_rig/bake_game.py`):** `assets/crew/bortho_loop.webp` (240 x 252, 35 frames, 245 KB), `bortho_static.webp` (22 KB), `bortho_action.webp` (23 KB), `assets/icons/icon_bortho.webp` (16 KB).  One crop box for the three crew files, so a swap never shifts him.  The box is taller than he is (the cog's arc and the 360), so his station height is **25.55** (desktop) to make his body as tall as the Engineer's 17.  Not loaded by the game until P4.

**His sounds (Nathan, 2026-12-12: "for his tick tick clunk you are free to use elevenlabs.")**  ElevenLabs flow `ENgJGGJbGijEtG4qwGrm` ("Gnomeworks: Bortho clockwork sounds", `eleven_text_to_sound_v3`, 8 credits a take): the key click ("Single wind-up toy key turning one click, small brass ratchet tick-tick, crisp metallic, close-mic") and the funnel clunk ("Small brass cog dropping into a metal funnel, one hollow clunk with a short rattle, cartoon clockwork machine"), four takes each.  Nathan picks and downloads (the cloud session cannot reach ElevenLabs' file host); Claudia trims and levels them like Pressure Spike's sounds.  **Picked by Nathan (2026-12-12):** key click take 4 and the funnel clunk.  Masters in `art-masters/sfx/bortho/`; game copies `assets/sfx/bortho/key.mp3` (0.5 s) and `clunk.mp3` (1.36 s), trimmed to the sound with a short fade, mono 64 kbps, both peaking at about -6 dB.  In the loop: the click on each of the four key clicks (0.3, 0.5, 0.7, 0.9 s) and the clunk as the cog lands in the funnel (2.3 s).  Preview with sound: loop v0.2 with sound (cloud).  Sounds approved by Nathan 2026-12-12 ("approved").  Work order P4: `docs/requests/2026-12-12-producers-p4-bortho.md`.

**Bortho's numbers approved (Nathan, 2026-12-11):** "his cog numbers are approved."  The other three stay drafts until each is built.  Bortho ships before the Bard and the Farmer, so his work order runs `node tools/pacing.js` with him in and reports the gap from the Engineer (20M) to him (51B).

### Beat sheets v0.1 (Claudia's drafts, none approved)

Slots by price, cheapest first, from the proposal's draft prices (pacing comes later).  Every beat must read at 65 px tall.  Each faces screen-right, so his near arm is his right.

| Slot | Producer | Draft price | Loop | Beat 1 | Beat 2 | Beat 3 |
| --- | --- | --- | --- | --- | --- | --- |
| 8 | Gnome Bard | 260M | 3.5 s | A big strum: the near arm sweeps across the lute, two music notes pop out | A foot stomp and head bob on the beat, his cap feather bouncing | A flourish: the lute swings up, one more note, back to rest |
| 9 | Shroom Farmer | 3.6B | 3.5 s | Tips a watering can over a mushroom bed, droplets fall | A mushroom pops up big with a squash and stretch | He plucks it and tosses it into a basket at his feet |
| 10 | Bortho, the Clockwork Gnome | 750B (the Chrononaut's slot) | 3 s | The wind-up key in his back turns a full turn | He lifts a cog over his head and sets it onto a gear train | The train spins and a spark pops; his eyes flash |
| 11 | Moonsmith | 11T | 4 s | Raises his hammer high | Strikes a glowing crescent ingot on the anvil: a silver-blue spark burst and an anvil flash | Lifts the piece in tongs and it cools in a puff of steam |

### Bortho: first of the four (2026-12-11)

**Built (P4, draft.132, Claude Code 2026-12-12):** in the shop at 51B (unlock at 32B seen) with his four x2 upgrades, slot 10 with his loop, stills, key and clunk sounds, and the cabinet tap ("It's working ok!", a rattle, a puff; Calm: the words only), and a Stats row.  The work order's Result has the pacing table.  The cog match and any breakdown stay after 1.0.

**Order:** Claudia's pick, Bortho first (Nathan's must, the cleanest paper doll, and his Mara request starts the queue).

**Nathan's calls (2026-12-11):**

- **Full mechanical:** "I say full mechanical."  A gnome built of clockwork: brass face, riveted beard.
- **A cabinet behind him, no floor props:** "let me offer and adjustment because we can diagon alley this.  We only need to have standing prop behind him.  When clicked, it'll lead to the train part.  Why this?  IF we start to try to fit train bits on the floor, it's going to not fit, go over people or we try to make a window, instead.  We make a clickable prop, then we are off."
- **The 1.0 tap:** "we can put a temp message that says "it's working ok!" so they know in the future, it won't be."
- **Rube Goldberg (Nathan, 2026-12-11):** "It doesn't have to be ALL clockwork.  We can make it a rube goldberg clockwork."  Claudia's reading: Bortho stays full mechanical, and the cabinet behind him is a clockwork Rube Goldberg contraption.  Then: "I don't think it needs to be a chain.  just a cabinet to click, , like the boiler."  So the cabinet has the Rube Goldberg clockwork look, painted on, with no moving chain; it is a tap target like the boiler.

**Claudia's drafts from those (approved by Nathan 2026-12-11 with beat sheet v0.4):**

- **The cabinet:** a tall clockwork cabinet standing behind him in his station, a tap target like the boiler.  In his loop he slots the cog into it and it puffs; no gear train on the floor.
- **The 1.0 tap on the cabinet:** a rattle, a small puff, and floating words "It's working ok!" in the Pressure words' style (outline, glow, no background).  Real taps only.
- **After 1.0:** the cabinet becomes the door to his cog match, and possibly the third secret (a tap order that opens it, Diagon Alley style).

**Beat sheet v0.4, 3 s, facing screen-right, slot 10 (approved by Nathan 2026-12-11, with the cabinet drafts: "approved"):**

| Time | Beat | What reads at 65 px |
| --- | --- | --- |
| 0.0 to 0.8 s | The big wind-up key in his back makes one full turn; a small shudder | The oversized key behind him |
| 0.8 to 2.0 s | He lifts a cog over his head with both arms and slots it into the cabinet | A big bright brass cog, a clear up and down |
| 2.0 to 3.0 s | A small puff from the cabinet and his eye lenses flash; back to rest | The puff and the eye flash |

**From the floor tests (2026-12-11):** Nathan picked the cabinet at 1.3 times his height ("I like a."; "Still A.").  The key goes in the socket Mara drew low on his back (Nathan: "your missing the hole for the key that Mara drew"); only the bow, the collar, and a stub of the shaft show, so it reads as a wind-up key (a long shaft read as a fork).  At 1.3 times his height the funnel sits above his raised hands, so beat 2 is a toss into the funnel (Claudia's draft, not approved).  **The arms (Nathan, 2026-12-11):** "move bortho's right arm to the left a mittle, and the elbow is pointing inward giving the impression of a backwards arm."  So at rest the elbow points back, toward his key, and the forearm angles forward (key test v0.3).  **Rest pose approved (Nathan, 2026-12-11):** "That looks good."

**How he moves (Nathan, 2026-12-11):** "When he moves.  he should jitter and jerk like a clockwork should.  maybe move weirdly."  Claudia's drafts (not approved): (1) tick, don't glide: hold and snap between poses, stepped, never eased; (2) one joint at a time: shoulder, then elbow, then wrist; (3) every snap overshoots a hair and settles with a 2 to 3 px buzz; (4) the key winds in four quarter-turn clicks, each with a shudder through his body; (5) a hiccup once a loop: one joint double-jerks or stalls a beat before catching up.  **The weird part (Nathan, 2026-12-11):** "You could have his arm just do a 360."  Claudia's draft: it replaces the hiccup; right after the toss, his throwing arm (the near arm) keeps going, a full 360 at the shoulder in 8 ticks, held straight, passing in front of his body, then snaps back to rest.  The loop may grow to about 3.5 s.  **Telescoping arms (Nathan, 2026-12-11):** "If you need to make his arm stretch out, .  we could add a little spring for the telescoping arm."  Rig v0.2: the arms stay at the approved rest length, and on a reach the forearm slides out from the elbow with a code-drawn brass spring in the gap.  The flat zigzag spring is fine (Nathan: "the zigzag at that size will be just fine.").  **Key poses v0.2 approved (Nathan, 2026-12-11: "approved"),** with Claudia's pick of a one-handed lift (the far hand stays behind his head).  **The key turn (2026-12-11):** Mara's half turn, edge-on, and flipped views (the flipped view's stray nub removed by Claudia) cycle 0, 45, 90, 135 in four clicks; the screw side never shows (Nathan: the turn is about 170 degrees).  Loop v0.2.  Nathan: "That is MUCH cleaner.  and the key shaft is consistent now."  **Floor test v0.2 (2026-12-11):** loop v0.2 in slot 10 at game size, desktop and phone (`tools/mocks/bortho_rig/floor_test.js`).  Nathan: "looks good!"  The cog still pops into his hand with no pickup (left as is).  **Approved (Nathan, 2026-12-11): "Approved."** the motion style (1 to 4), the toss into the funnel, and the arm 360.  Choppy motion suits 8 to 10 fps, which keeps the loop small.

**His Mara request:** `docs/art-style/briefs/bortho-parts-v0.1.md` (two sheets, ready to paste).  **Parts:** the body with no arms (full mechanical, hatless head so seasonal hats fit), each arm in two pieces with round caps (near is his right, far is his left), open and gripping hands for each, the wind-up key, the cog, the cabinet (one piece, a Rube Goldberg clockwork look painted on, nothing moving), a puff, the eye lenses lit and unlit.

**Parts each needs (for the Mara requests):**

- **Bard:** body (arms off), near arm with a strumming hand, far arm with a hand on the lute's neck, the lute, 2 or 3 music notes, a cap feather as its own piece.
- **Shroom Farmer:** body, near arm holding the watering can, far arm with an open hand and a plucking hand, the can, droplets, a mushroom in three sizes (sprout, popped, picked), the basket.
- **Bortho:** body with the arms off, two jointed arms (a clockwork body suits the paper doll best of the four), the wind-up key, a cog to lift, the gear train, a spark, eye glow.
- **Moonsmith:** body, near arm with the hammer, far arm with tongs, the anvil, the crescent ingot hot and cooled, a spark burst.  **From the parts bin:** the Engineer's steam puff for the quench.

**Hats (Nathan, 2026-12-11):** "If they have a normal hat, they get no other hat...like the engineer and the fat man.  so we'll leave them hatless in the art so they can have hats."  So all four are drawn hatless and wear the seasonal hats.  (Claudia's headgear drafts are dropped.)  The Moonsmith (Nathan, 2026-12-11): "it will just depend on the art.  If the googles are in the way, we'll figure something out...or he won't get a hat.  simple as that".

**How a hat rides an animated loop (Claudia's draft, not approved):** an animated loop is one picture, so a hat laid over it in the game cannot follow the head.  The rig knows the head's place in every frame, so the bake makes one loop per hat (none, classic, valentine, clover, easter, witch, santa) with the hat drawn on, and the game loads only the current month's.  Players still download one loop (about 270 KB); the repo holds seven per producer.  The Engineer keeps his cap and no seasonal hat.

## White Pages (built 2026-12-11, P3.7, draft.130)

A phone book in the Shipping room's computer, from tester feedback about the map: players could not tell which region a town on an order is in.

**Nathan's words (2026-12-11):** "we have a tester feedback.  The Map.  We already talked about it.  So, I've decided we should make a white pages.  something that simply lists all the towns, where they are and some fake phone numbers.  after that we can start padding it with various gnomes we have named or make up a bunch of the various monsters, creatures and stuff and give them phone numbers.  We can put it in the computer as another tab, just call it White Pages."  And: "For now, fill out every town and place.  We don't want to have to worry about unlocks with this list.  It just lists what's out there.  This isn't the LORE tab.  it's a list of phone numbers of place.  So for the towns, we can call it Locations and then after that People."

**What is built:**

- **The tab:** the supplies menu's fifth tab, White Pages, after Stamps.  Locations lists every place on the map but the region headings (117 at map v0.29), alphabetical, with a letter header at each new first letter; each line has the name, the region's stamp and name, and the number.  Then People, with only "Coming soon."  Shown for every player from the first visit, whatever regions are open.  Read only.  No lore and nothing about what a place buys: it is a phone book.
- **The numbers:** 555-0100 to 555-0199, the range set aside for fiction, behind a gnomish area code per region (`CONFIG.shipping.whitePages.areaCodes`): Gnomerica GMR, Gnohio GHO, Gnafrica GAF, Slanic SLN, Gno Dao Cradle GDC, Gni GNI, Slaanilok SLK, Shen Shin SHN, Gnufoundland GNF, Gnonmoon GNM, and Gnomadica (the whole chart, Gnuma Gnuma) GDA.  Written like (GMR) 555-0147.  **A number never changes once given:** `tools/whitepages.js` keeps every number already given, and a place that leaves the map keeps its number in the file's `retired` list.
- **Places the map has not named yet** (14 at v0.29, "Gnomerica 1 (name open)" and the like) show as "Unnamed town (Gnomerica)" (Nathan, 2026-12-11, picked over leaving them out or listing the map's placeholder).  Each keeps its number when it is named, as long as its id in the locations file stays the same.
- **The tab row:** five tabs share the row equally, each at least as wide as its longest word, so "White Pages" wraps to two lines.  On a phone held sideways the labels may go down to 8 px (the floor was 8.8 px) so all five fit.

**Parked, later content passes (not built):**

- **People (Nathan):** "start padding it with various gnomes we have named or make up a bunch of the various monsters, creatures and stuff and give them phone numbers."
- **Made-up businesses (Nathan, 2026-12-11):** "also note that we should come up with a bunch of fake locations too. Hotels, restaurants, tour guides, lawn service, etc."

## Parked ideas for after 1.0 (Nathan, 2026-12-11)

Logged so they are not lost.  None is in the 1.0 line (the shipping lane, the four producers, then Jarrett), and each waits on Jarrett's say.

- **The four producers' mini-games (Nathan, 2026-12-11):** "Gnome Bard might be good if we do a parappa type thing.  Shroom farmer might be interesting.  for that mini game, we could do a terraria style mushroom cave clicking."  Bortho's cog match is above.  Claudia's flag: a PaRappa game is a second rhythm game beside Pressure Spike, so the Bard's might want a different hook; the mushroom cave clicking has no overlap with anything built.
- **The hack (Nathan, 2026-12-11):** "I want to add two secret clicks.  We have a secret group now of conspiracy theorist.  I'm thinking, click the right thing,, the game fades to matrix style green letter overlay, fade to letters, solve a puzzle and you "hack" the game.  then "Injecting you back into the game!""  Ties to Pressure Spike's conspiracy troupe (song 5).  Open: which two things are clicked, what the puzzle is, and what a hack gives.  Claudia's note: green falling-letter rain is a general look; no film names, logos, or lines from the film on screen.
- **After 1.0, and one more secret (Nathan, 2026-12-11):** "I'm fine with it going in after 1.  We'll need one more secret after that and we have no assets for them either."  So: the boiler taps (built), the hack, then one more secret, not designed yet; neither has art.

## Far future

Ideas with merit that are parked until the game is further along.  Not planned, not scheduled.

| Idea | What it needs | Notes |
| --- | --- | --- |
| Robot badge on the leaderboard: players with more than 5 ON STRIKE catches get a 🤖 next to their name (Nathan, 2026-11-08) | Jarrett's accounts and leaderboard | Claudia's draft tweaks: count only catches from draft.66 on (Nathan's own save shows 4 from the touchy pre-fix check), count strikes and never Taking a Break, treat it as a joke badge since the count lives in the player's save.  **Decided:** a full season reset clears it.  **Dev tag:** Nathan, as the dev, carries every tag plus his own: his flaming book Prometheus symbol (art when the leaderboard is built). |
| Lore narration: a small play button at the end of each Gnomopedia entry that reads it aloud | An ElevenLabs build and subscription (or recorded voices), audio files per entry | Added 2026-11-03.  Entries stay plain English for Elana to read; narration would be an extra. |

### Beyond GitHub

Added 2026-11-07.  Gnomeworks is meant to become a full game for the shop one day, and GitHub Pages has limits that will matter then.  (OMNISLATE stays on Pages for good, because it will only ever be a table prop.)

| Limit | GitHub Pages today | Why it matters for Gnomeworks |
| --- | --- | --- |
| Site size | 1 GB per published site; 1 GB recommended per source repo.  Each repo gets its own 1 GB. | Art, sound, and music only grow.  The repo was about 16 MB on 2026-11-07. |
| Bandwidth | Soft limit of 100 GB per month | A game shared beyond the shop could pass this.  OMNISLATE never will. |
| Builds | Soft limit of 10 builds per hour when deploying from a branch | A heavy push day could stall deploys.  A GitHub Actions workflow removes this limit. |
| Allowed use | Not for running an online business, e-commerce, or commercial SaaS | If Gnomeworks ever sells anything or takes payments, Pages is the wrong home. |
| Deploy timeout | 10 minutes | Only matters for a very large site. |

**Options to weigh when the time comes** (Claudia's drafts, nothing decided):

- Cloudflare Pages: free tier with generous bandwidth.  25 MB cap per file.
- Large media (music, video) moved to object storage such as Cloudflare R2, with the game files staying small.
- The Cheese Block behind a Cloudflare Tunnel, if the game ever needs server-side saves or accounts.
- The Wix "Embed a site" element keeps working wherever the game moves, as long as it has a URL.

Source: [GitHub Pages limits](https://docs.github.com/pages/getting-started-with-github-pages/github-pages-limits)
