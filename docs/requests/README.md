# Work orders for Claude Code (v0.3)

Nathan and the cloud Claude ("Claudia") design and review in chat.  Claude Code, running on Nathan's machine, does the heavy building.  Jobs pass between them as work orders in this folder, so nothing depends on a chat surviving.

## How it works

1. Claudia writes a work order here: `YYYY-MM-DD-short-name.md`, using the template below.  Nathan approves it.
2. Nathan opens Claude Code in the repo, has it `git pull`, and points it at the order.
3. Claude Code builds it, following [CLAUDE.md](../../CLAUDE.md), writes the version's Discord release note ([releases/](../releases/README.md), Nathan's rule 2026-12-08), then fills in the **Result** section of the same file, commits, and pushes.
4. Back in chat, Claudia pulls and reviews the work against the order.  Fixes become a new order or an addendum.

**Handing an order over (Nathan, 2026-11-23):** Claudia ends her reply with the order's name, "is Approved and pushed ✅", then "`/clear`, then:" and a code block holding `git pull, then do the work order docs/requests/<file>.md`.  Full format in [HANDOFF.md](../HANDOFF.md#handing-a-work-order-to-nathan-his-format-2026-11-23).

**Model choice (Nathan, 2026-11-22):** Claude Code runs on Opus 5.5 by default.  Fable 5.2 is available but uses far more of the plan, so each order names the model it needs, and Fable is saved for hard problems (tricky bugs, performance, anything Opus has already missed once).

Only one builder works on a set of files at a time.  Always pull before starting.

## Template

```markdown
# Work order: <title> (v0.1)

**Status:** Draft / Approved / In progress / Done / Reviewed
**Written by:** Claudia, <date>.  **Approved by:** Nathan, <date>.
**Model:** Opus 5.5 / Fable 5.2 (Claudia's pick; Nathan sets it with /model)

## Goal
One or two sentences.

## Read first
Docs and files the builder needs.

## Do
Numbered steps, small enough to check one by one.

## Do not
Anything out of scope.

## Done when
How we know it worked: tests, screenshots, numbers.

## Result (filled in by Claude Code)
What was built, commits, version number, how long the build took (the time Claude Code reports), the release note (also in docs/releases/), anything left open.
```
