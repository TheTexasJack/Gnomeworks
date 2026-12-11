# Work order: Producers P1, upgrade lines for the Necromancer, Cloner, and Matryoshka (v0.1)

**Status:** Draft (the plan and prices are approved; the twelve upgrade names and lines below are Claudia's drafts, waiting on Nathan)
**Written by:** Claudia, 2026-12-10, from the balance talk.  **Approved by:** (waiting)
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

Prices and unlock counts are approved.  **Names and description lines are Claudia's drafts.**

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

(waiting)
