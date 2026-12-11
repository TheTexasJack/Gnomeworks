# Eval: the Gnome Engineer pilot (v0.2, Draft)

**Status:** Claudia's draft, 2026-12-11, waiting on Nathan.  Nathan asked for it (2026-12-11): "we will do an eval after the push."  It covers the Engineer from his station draft to the boiler taps (draft.120 to draft.123), what the paper doll method cost and gave, and what the other four producers keep or change.  The lessons themselves already live in CommandCenter's `docs/ANIMATION-PARTS.md` (v0.1) and `tools/mocks/engineer_rig/README.md`; this doc does not repeat them.

## The time log

From the commit times (CST).  "Active" leaves out the overnight gap.

| Step | From | To | Active |
| --- | --- | --- | --- |
| Producers talk to the puppet accepted (Mara's frames tried, the arm fights, the rig, key poses, the loop) | 12-10 21:17 | 12-10 23:23 | about 2 h 05 m |
| Floor test, his words, how he plays, the bake, work order P2 | 12-11 morning | 12-11 08:53 | about 1 h (start time not in git) |
| P2 built by Claude Code | 08:53 | 09:27 | 34 m |
| P2 reviewed | 09:27 | 10:08 | 41 m |
| **The Engineer, the producer** | | | **about 4 h 20 m** |
| Pressure Spike designed, art and songs, P3 written and approved | 10:33 | 12:05 | 1 h 32 m |
| P3 built | 12:05 | 12:27 | 22 m |
| P3 reviewed | 12:27 | 12:48 | 21 m |
| P3.1 (tweaks, Shipping live): written, built, reviewed | 13:21 | 14:13 | 52 m |
| P3.2 (the boiler taps): written, built, reviewed | 14:21 | 15:18 | 57 m |
| **Pressure Spike, the mini-game** | | | **about 4 h 05 m** |

Claude Code's build time was 22 to 34 minutes an order; everything else was design, art, and review.  The single slowest stretch was the first two hours: the arms.

## What it cost

- **Mara's work that was not used:** the 100-frame animation (near arm drawn as a left arm, could not be patched, about 3.7 MB as game art), the extra arm pose atlas ("Those are not it either."), and the badge ("like a cursed gnomish DALI").  Three of her deliveries, all of them finished pictures.  **Her usage (Nathan, 2026-12-11):** "ON the second generation to try and fix it, i ran out of usage.  That means with about 100 and a few more frames, we get one run."  Then (Nathan): "It just means if we reach our end, we are now out of ChatGPT Work.  Note:  Image usage limits extend to normal chat too."  Astra is only in ChatGPT Work, and the image budget is shared with normal chat, so a wrong 100-frame run can leave nothing for the fix.  The result (Nathan): "Delays.  Sometimes up to a week in waiting."
- **Claudia's wrong tries:** two on the near arm (too small, then the wrong sheet) and one that put the right-arm art on the far side ("you just inverted the problem!").  All three were handedness or scale, and all three would have been caught by the intake checklist that now exists.
- **ElevenLabs credits** for Pressure Spike's songs: five test rounds of two takes at about 139 credits a take before the folk take landed, then the four new styles.  The prompt lessons are in DESIGNS.md, so the next music job skips most of that.

## What it gave

- **A small, clean producer:** the loop is 269 KB at 10 fps; the first six gnomes' 20 pose pictures are 1.27 MB for the same 65 px job.
- **Calm motion and pause for free:** two stills from the same rig, so they match the loop exactly.
- **A rig that can be reused:** `rig.py`, `anim.py`, and the bake scripts, plus the parts list file drafted in the pipeline doc.
- **The pipeline itself:** the beat sheet, the art request spec, the intake checklist, and the parts bin, all written from this pilot.
- **A mini-game that players can replay on purpose** (the boiler taps), which no other producer has.

## What the other four keep

1. **Parts, never an animation run.**  Every request to Mara opens with "don't animate it, just create the frames" (Nathan, 2026-12-11), followed by the pipeline's spec: separate parts with space around them, real transparency, arms in two pieces with round caps, handedness named, props separate.  Nathan: "Astra can generate animation frames, but we need bits."
2. **The intake checklist before any pose,** with every hand checked up close before Nathan sees a picture.
3. **The floor test in the real game** at game size before the bake.
4. **One work order per producer,** like P2: shop entry and x2 line, station and loop, Stats, the pacing table from `node tools/pacing.js`, and the speed check.
5. **Two stills for Calm and pause** from the same rig.

## What changes (Claudia's drafts, none approved)

1. **Shorter loops.**  The pipeline's draft is 3 to 4 seconds; the Engineer's is 5.  Two or three big beats that read at 65 px, nothing that only works up close (his left hand on the wheel is fine at game size, but it took time to settle).
2. **Make the rig shared on the second producer, not before.**  One character is not enough to see what is shared and what is his.  Build producer two on a copy of the Engineer's rig, then pull out the parts list file, a generic timeline, and one bake script from what the two have in common.
3. **Ask Mara for all four characters' parts early, one request per character, in a queue.**  Her chats die when they get image heavy, and the arms were the slowest step, so her turnaround should not hold up a build.  A limit hit can mean up to a week of waiting (Nathan), so the requests go out before the builds that need them.  The intake check runs as each one arrives.
4. **Wait for the blank gear circle before any badge.**  Every new producer's badge is his rest pose in Nathan's circle; the Engineer's badge gets rebuilt on it too.
5. **No mini-games for the other four in 1.0.**  Pressure Spike cost about as much as the Engineer himself.  The other events (Bortho's breakdown, the Moonsmith's shards, and the rest) stay after 1.0 with their producers, as drafted in DESIGNS.md.
6. **Seasonal hats (an open question).**  The Engineer wears his cap and no seasonal hat, because an animated loop cannot carry a hat that follows his head.  Most of the first six wear the Santa hat this month (the Matryoshka and the Wizard already go without one).  Either the new producers wear their own headgear and skip seasonal hats (no extra work), or they move to a sprite sheet so a hat can follow each frame (the pipeline's open item; the Engineer measured 460 KB as a sprite sheet).  Claudia's pick: their own headgear for 1.0, hats after 1.0 if anyone misses them.

## What Nathan decides next

- Which four producers fill slots 8 to 11.  The candidates are in TASKS ("Proposal backlog").  Claudia's draft: Bortho, the Moonsmith, the Golem Pilot, and the Gnome Bard.
- The drafts in "What changes" above.
