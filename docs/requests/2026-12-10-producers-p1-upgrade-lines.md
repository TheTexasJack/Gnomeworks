# Work order: Producers P1, upgrade lines for the Necromancer, Cloner, and Matryoshka (v0.1)

**Status:** Reviewed (built by Claude Code 2026-12-10, v0.2.0-draft.119; reviewed by Claudia 2026-12-10)
**Written by:** Claudia, 2026-12-10, from the balance talk.  **Approved by:** Nathan, 2026-12-10 ("Approved.")
**Model:** Opus 5.5

## Goal

Give the Gnome Necromancer, the Gnome Cloner, and the Matryoshka Gnome a four-step "x2" upgrade line each, the same shape the Tiny Gnome and the Gnome Wizard already have.  After this, the three middle gnomes are worth buying again beside the Wizard.  The Wizard does not change.

## Nathan's words and decisions

- Nathan, 2026-12-10: "Wizard right now is massive, and overwhelms the others, making it no reason to spend on them.  Do we counter this?  lower it?  make the other producers more?"
- **What the numbers showed (Claudia, from `js/config.js` at draft.118):** the Tiny Gnome and the Wizard each have four x2 upgrades (x16 in all).  The Warrior gets about x3 from weapons.  The Necromancer, Cloner, and Matryoshka have none.  Cogs to buy one click per second with every upgrade owned, at the first copy: Necromancer 62, Warrior 61, Wizard 71, Cloner 300, Matryoshka 538.  A 1.6M Wizard is a better buy than a 12K Cloner.
- **Claudia's draft, approved (Nathan, 2026-12-10: "I'm fine with the growth then.  Drafts approved."):** make the others more and leave the Wizard alone.  Each of the three gets its own four-step x2 line, priced on the pattern both existing lines follow (about 12x, 125x, 1,500x, and 19,000x the gnome's base price), unlocking at 5, 15, 30, and 50 owned.
- **"The growth" he is fine with:** the newest gnome type will still be roughly three quarters of the output.  Lines do not change that, and nothing here tries to.
- The Gnome Engineer's numbers were approved in the same message and come in his own order (see DESIGNS.md, "The Engineer on the Shop Floor").

## The lines

Prices, unlock counts, names, and description lines are all approved (the names and lines were Claudia's drafts; Nathan, 2026-12-10: "Approved.").

| Gnome (base price) | Own | Price | Name | Line |
|---|---|---|---|---|
| Necromancer (250) | 5 | 3,000 | Bone Polish | Shiny skeletons crank smoother.  Necromancers x2. |
| | 15 | 30,000 | Spare Arms | Every skeleton borrows an extra pair.  Necromancers x2. |
| | 30 | 400,000 | Night Shift | Skeletons do not sleep.  Now neither does the crank.  Necromancers x2. |
| | 50 | 5,000,000 | Skeleton Crew | He raises the whole graveyard shift.  Necromancers x2. |
| Cloner (12,000) | 5 | 150,000 | Bigger Vat | More goo, more gnomes.  Cloners x2. |
| | 15 | 1,500,000 | Double Batch | Two at a time.  They argue about who is the original.  Cloners x2. |
| | 30 | 20,000,000 | Copy of a Copy | A little blurry, still cranks.  Cloners x2. |
| | 50 | 250,000,000 | Clone the Cloner | He finally thought of it.  Cloners x2. |
| Matryoshka (140,000) | 5 | 1,800,000 | One More Inside | There was room for another.  Matryoshkas x2. |
| | 15 | 18,000,000 | Thinner Shells | Thinner shells, more gnomes per gnome.  Matryoshkas x2. |
| | 30 | 220,000,000 | Nesting Instinct | They stack themselves now.  Matryoshkas x2. |
| | 50 | 2,500,000,000 | Gnomes All the Way Down | Nobody has found the last one yet.  Matryoshkas x2. |

## Read first

- `CLAUDE.md`, then `js/config.js` (`producers`, `oneTime`, the "Wizard line" entries with `mult: { producer, x }`), `js/economy.js` (`prodMult`, `rates`), and how the shop lists one-time upgrades in `js/ui.js`.
- `tools/smoke-test.js`: any check that counts or buys one-time upgrades.

## Do

1. `git pull` in `/srv/GW/Gnomeworks`.
2. Add the twelve upgrades above to `oneTime` in `js/config.js`, each with `mult: { producer: '<id>', x: 2 }` and `unlock: { producer: '<id>', count: <own> }`.  The ids are `tinier` (Necromancer), `cloner`, and `matryoshka`.  Group them by gnome with a comment, in shop order, ahead of the Wizard line.
3. `prodMult` already stacks `mult` upgrades for any gnome type.  Confirm the three lines work with no code change; if code must change, say why in the Result.
4. Check the shop with all twelve showing on a 390 px phone and on desktop: every name and line fits its row the way the Wizard's do.  Report any that needed a change (do not reword them; report it).
5. Add a smoke-test check: with each line bought, that gnome type's clicks per second are 16 times what they were, and the Wizard's and Tiny Gnome's are unchanged.
6. **A pacing table in the Result:** a simple greedy-buyer simulation (a script in `tools/`, numbers read from `js/config.js`) from a new save to the Wizard's last upgrade, before and after this order: time to the first Cloner, first Matryoshka, first Wizard, and each gnome type's share of output at 10, 25, and 50 Wizards.  This is for Nathan and Claudia to read; it changes nothing.
7. Bump `GW.VERSION` to the next draft number, run `node tools/stamp.js`, add a `CHANGELOG.md` entry, and update HANDOFF and TASKS.
8. **The release note** (`docs/releases/README.md`): twelve new upgrades for three gnomes, in player words.  Put it in the Result too.
9. Run the full smoke test.
10. **Screenshots** into `tools/out/`: the shop with a new line showing, at 390 x 844 and on desktop.  List them in the Result.
11. Fill in the Result with the build time, set Status to Done, commit, and push.

## Do not

- Change the Wizard, the Tiny Gnome, the Warrior, any base price, any rate, or any growth number.
- Add the Gnome Engineer or any other new producer.
- Change old saves.  The new upgrades simply show as not bought.
- Install anything.

## Done when

- The twelve upgrades are in the shop, unlock at 5, 15, 30, and 50 of their gnome, and each doubles that gnome type only.
- The pacing table is in the Result.
- The full smoke test passes.

## Result (filled in by Claude Code)

**Built 2026-12-10 by Claude Code (Opus 5.5) on Beast, as v0.2.0-draft.119.  Build time: about 12 minutes by Beast's clock (23:35 to 23:47 CST), the full smoke test included.**

**What changed**

- `js/config.js`: the twelve upgrades in `oneTime`, grouped by gnome with a comment each (Necromancer, Cloner, Matryoshka), ahead of the Wizard line, with the approved names, lines, prices, and unlock counts, each `mult: { producer: '<id>', x: 2 }` and `unlock: { producer: '<id>', count: <own> }`.  Ids: `necro_polish`, `necro_arms`, `necro_night`, `necro_crew`, `clone_vat`, `clone_double`, `clone_copy`, `clone_cloner`, `matry_more`, `matry_thin`, `matry_nest`, `matry_all`.  `GW.VERSION` is `0.2.0-draft.119`.
- **No code change was needed (step 3).**  `prodMult` in `js/economy.js` multiplies every bought `oneTime` entry whose `mult.producer` matches, and `rates()` uses it for every gnome type with a `rate` other than the Tiny Gnome (the Necromancer, Cloner, and Matryoshka included).  The shop builds its Inventions list from `oneTime` and hides bought ones, so the new rows came for free.  Old saves keep `oneTime` as a map of bought ids, so the new ones load as not bought.
- `tools/smoke-test.js`: new `linesCheck`, its own pass (`ONLY=lines`).
- `tools/pacing.js`: new, the greedy-buyer simulation (step 6).
- Docs: CHANGELOG, HANDOFF, TASKS, ENVIRONMENT (the pacing command), the release note and its README line.

Nothing else changed: no Wizard, Tiny Gnome, or Warrior number, no base price, rate, or growth.

**The shop fit (step 4).**  With all twelve showing (50 of each gnome) at 1400 x 900 and at 390 x 844 on touch, every new row and every Wizard row stays inside its row: no sideways overflow, and the text never runs into the price column.  Every name is one line; every description is one or two lines, the same as the Wizard's (Counter-Clockwise Casting is two lines on desktop; Dizzy Robes, Perpetual Pirouette two-line descriptions).  Nothing needed a change and nothing was reworded.  One thing to look at: the desktop shop column is narrower than the phone's, so on desktop Bigger Vat's and Copy of a Copy's lines leave "x2." alone on the second line ("...Cloners" / "x2.").  It fits; it reads a little ragged.  The Wizard's lines do not happen to do it.

**The smoke check (step 5).**  `linesCheck`, at 1400 x 900 and 390 x 844 on touch: each of the twelve shows at its count and not at one fewer, and is a x2 on its own gnome; all twelve show at 50 owned and fit their rows as above (lines per name and description are printed beside the Wizard's); with each line bought that gnome type's clicks per second are exactly 16 times what they were, the other two lines' gnomes do not move, and the Tiny Gnome, the Warrior, and the Wizard are unchanged after all three; bought ones leave the shop.

**Full smoke test (step 9):** all clear, 512 s on Beast (the new `producer lines` pass took 5 s).

**Screenshots (step 10):** `tools/out/lines-phone.png` (390 x 844: the Necromancer, Cloner, and Matryoshka lines, Bone Polish at the top) and `tools/out/lines-desktop.png` (1400 x 900: the shop column from Bone Polish down).  Both are on Beast.

**The pacing table (step 6).**  `node tools/pacing.js`.  The buyer taps 3 times a second the whole way and always buys whatever the shop shows that has the smallest time to afford plus time to pay itself back (gnomes, Brass Knuckles, Faster Gears, Auto Poker, Rally Cry, the x2 lines, the Wizard aura, Warrior weapons).  It counts cogs from gnomes and taps only: items off the big gear, shinies, Wild Magic, the Megagnome, and the Packing Line are left out, so real players move faster.  "Before" is the same game with the twelve taken out.  It changes nothing.

| Time to | Before | After |
|---|---|---|
| First Cloner | 7 m | 8 m |
| First Matryoshka | 13 m | 11 m |
| First Wizard | 21 m | 20 m |
| Perpetual Pirouette (the end) | 3 h 06 m | 2 h 21 m |

Share of gnome output at 10, 25, and 50 Wizards (before / after):

| Gnome | 10 Wizards | 25 Wizards | 50 Wizards |
|---|---|---|---|
| Tiny Gnome | 0.6% / 0.3% | 0.3% / 0.2% | 0.1% / 0.1% |
| Necromancer | 0.4% / 2.5% | 0.1% / 1.5% | 0.0% / 0.7% |
| Warrior | 1.0% / 0.5% | 0.3% / 0.2% | 0.2% / 0.2% |
| Cloner | 2.2% / 7.4% | 0.7% / 5.4% | 0.3% / 6.2% |
| Matryoshka | 10.3% / 39.1% | 3.5% / 31.7% | 1.8% / 37.6% |
| Wizard | 85.6% / 50.1% | 95.1% / 60.9% | 97.6% / 55.3% |

Owned at the end (before / after): Tiny Gnome 81 / 82, Necromancer 56 / 76, Warrior 56 / 57, Cloner 44 / 65, Matryoshka 40 / 61, Wizard 50 / 50.  At 1 tap a second (`TAPS=1`) the end is 3 h 25 m before and 2 h 36 m after.

**For Nathan and Claudia to read (no change made):** the order expected the newest gnome type to stay roughly three quarters of the output.  In this simulation the Wizard ends at about 55% with the Matryoshka at about 38%, because the Matryoshka's line is fully bought (61 owned) while the Wizard has his own four.  The Necromancer and the Warrior stay under 3% late, which is expected for the cheap gnomes.  The run to Perpetual Pirouette is about 45 minutes shorter.  The buyer is simple, so the times are rough; the before-and-after gap is the useful part.

**The release note (step 8),** `docs/releases/v0.2.0-draft.119.md`, 999 characters:

```
**Gnomeworks v0.2.0-draft.119** (2026-12-10)
Twelve new upgrades make the Necromancer, the Cloner, and the Matryoshka worth buying again beside the Wizard.

**New**
- Gnome Necromancer upgrades: Bone Polish, Spare Arms, Night Shift, and Skeleton Crew.  Each doubles every Necromancer's clicks.
- Gnome Cloner upgrades: Bigger Vat, Double Batch, Copy of a Copy, and Clone the Cloner.  Each doubles every Cloner's clicks.
- Matryoshka Gnome upgrades: One More Inside, Thinner Shells, Nesting Instinct, and Gnomes All the Way Down.  Each doubles every Matryoshka's clicks.
- They show up in the shop's Inventions list when you own 5, 15, 30, and 50 of that gnome, the same way the Tiny Gnome's and the Wizard's do.  Buy all four and that gnome clicks 16 times as fast.
- Already own 50 of them?  All four are waiting in the shop now.

**Changed**
- The Wizard is still the strongest gnome, but he no longer makes the others pointless.  Nothing about the Wizard, the Tiny Gnome, or the Warrior changed.
```

## Review (Claudia, 2026-12-10)

**Passes.**  The twelve upgrades are in `js/config.js` as approved, no game code changed, and nothing about the Wizard, Tiny Gnome, or Warrior moved.  Targeted cloud run `ONLY=lines`: all clear.  The release note is 999 characters with no em dashes.

**The flag (55% against "roughly three quarters") is real, and the estimate in this order was mine and was too simple.**  Two things it left out:

1. **When the Wizard's last upgrade lands.**  The table's "50 Wizards" column is read as the 50th Wizard is bought, before Perpetual Pirouette (30B, unlocks at 50).  With the end counts from the Result (Matryoshka 61, Wizard 50) and every upgrade owned, `rates()` gives the Wizard 71.2% and the Matryoshka 24.2%.  Without Pirouette it gives 55.3% and 37.6%, the table's numbers.
2. **The Wizard's aura.**  "Not the Cog, But You" adds up to 50% to every gnome but the Wizard, so the upgraded middle gnomes get more from it than the estimate counted.

So the Wizard ends near three quarters, and for most of the run he sits between 50% and 61% with the Matryoshka at 30% to 40%.  That is closer to what Nathan asked for ("no reason to spend on them") than the estimate was.  No change proposed.

**For Nathan to know:**
- The run to Perpetual Pirouette is about 45 minutes shorter in the simulation (3 h 06 m to 2 h 21 m).  The Engineer and the producers after him add game past that point.
- On desktop, Bigger Vat's and Copy of a Copy's lines leave "x2." alone on the second line.  It fits; it is cosmetic.  Left as is unless Nathan wants it changed.
- `tools/pacing.js` is the tool to run for every producer added from here on.
