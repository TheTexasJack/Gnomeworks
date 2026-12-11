# Art request: Bortho's parts (v0.1)

**Status:** Draft for Nathan to send to Mara.  Written by Claudia 2026-12-11 from beat sheet v0.4, approved by Nathan 2026-12-11 ("approved").  The design: [DESIGNS.md](../../DESIGNS.md), "Bortho: first of the four."  The spec it follows: CommandCenter `docs/ANIMATION-PARTS.md` v0.2.

## How to send it

- **Two prompts, two images, in one chat:** Sheet 1 (Bortho himself), then Sheet 2 (his props).  Splitting them keeps the parts from crowding or touching.
- **Attach two references with Sheet 1:** the Engineer's body part (`tools/mocks/engineer_rig/parts/body.png`) for scale and painted style, and the Tiny Gnome (`assets/crew/tiny_static.webp`) for the Shop Floor look.
- If her chat dies mid-way, Sheet 2 can go in a new chat with the finished Sheet 1 attached as the reference.

## Sheet 1: Bortho himself (paste this)

```
Don't animate it, just create the frames.  I need separate parts for a cut-out (paper doll) animation, not a finished picture and not an animation.

Character: Bortho, the Clockwork Gnome, a producer in a cozy steampunk gnome workshop game.  He is fully mechanical: a gnome built of clockwork.  Polished brass and copper body with rivets, a riveted brass beard, round glass eye lenses, small exposed gears at the joints.  Friendly and a little goofy, not scary.  Same painted style and lighting as the attached gnome references, and the same body height as the attached Engineer body.

He faces screen-right in a three-quarter view, like the attached Engineer.

His head is bald and smooth on top (a rounded brass dome) with NO hat, helmet, or anything on top of the head, so a hat can be placed on him later.

A large wind-up key sticks out of his back.  Draw the key as its own separate part too (see below), and leave a round key socket on his back.

One sheet, transparent background (real transparency, no white, no checkerboard).  Every part separate with clear space around it.  Nothing touching or overlapping.

Parts on this sheet:
1. His body standing in a relaxed rest pose, with BOTH ARMS REMOVED (clean round shoulder sockets).
2. The same body with his eye lenses lit up (glowing warm yellow).
3. His RIGHT arm (the arm nearest the viewer, since he faces right), in two pieces: upper arm (shoulder to elbow) and forearm.  Each piece ends in a round, outlined cap at the joints so it can rotate without showing a cut edge.
4. His LEFT arm (the far arm, behind his body), in two pieces the same way.
5. Hands for his RIGHT arm: open hand, and a gripping hand (as if holding a cog).  The back of the hand faces the viewer.
6. Hands for his LEFT arm: open hand, and a gripping hand.  The palm side faces the viewer.
7. The wind-up key, alone.

Never mirror one arm to make the other.  Label nothing with text on the image.
```

## Sheet 2: his props (paste this)

```
Don't animate it, just create the frames.  Same game and painted style as Bortho, the Clockwork Gnome (attached).

One sheet, transparent background (real transparency, no white, no checkerboard).  Every item separate with clear space around it.  Nothing touching or overlapping.  No text.

1. A tall clockwork cabinet that stands behind Bortho, about 1.3 times his height.  It looks like a Rube Goldberg machine built into a brass and wood cabinet: pipes, small gears, a funnel or slot near the top where a cog drops in, little levers and dials, all painted on as one piece.  Front view, slightly turned, matching Bortho's lighting.
2. A single brass cog, big enough that he holds it over his head with both hands (about the width of his head).
3. A small puff of steam or smoke, soft and round, white-gray.
```

## Intake check (Claudia, when the sheets come back)

1. `python3 tools/art.py check <file>` on both: real transparency, nothing keyed out.
2. Scale: the body at the Engineer's body height; arms in proportion.
3. Every hand up close: the right arm's hands show the back of the hand, the left arm's show the palm.
4. Handedness of every arm piece against the label; nothing mirrored.
5. The head clear on top for a hat; the key socket on his back lines up with the key.
6. Pivots marked (shoulder, elbow, wrist, key, cabinet slot) into his parts list file.

## Sheet 1 intake (Claudia, 2026-12-11): passes

Saved as `tools/mocks/bortho_rig/parts/sheet1_bortho.png` (Mara's `Bortho-Clockwork-Gnome.png`, as sent).  2560 x 1344, real transparency, 11 separate parts.  The body is 1225 px tall (the Engineer's is 1218).  The head is a bald dome, clear for a hat.  The near shoulder socket and the key socket on his back are where they should be.  Arms: the closed brass pair is his right (near), the open pair with the pistons his left (far, its inside showing).  Hands: the right ones show their backs, the left ones their palms, the thumb on top in all four (correct for hands pointing forward).  Notes: the arms run long (hanging straight they would pass his boots), so the rig scales them, as it did the Engineer's; the brows and mustache are painted as hair and the nose is pinkish (Nathan's call on "full mechanical"; Claudia's pick, keep).

## Sheet 2 intake (Claudia, 2026-12-11): passes

Saved as `tools/mocks/bortho_rig/parts/sheet2_props.png` (Mara's `Bortho-Clockwork-Props.png`, as sent).  1600 x 1728, real transparency, 3 separate parts: the cabinet (839 x 1592, a funnel on top, a zigzag chute, a lever with a red ball, gauges, gears, a piston, two levers, a drawer; all painted, nothing to move), the cog (487 x 487, about his head's width), and the puff (277 x 240, clean on a dark background, no white fringe).  **Open (Nathan):** the cabinet's size.  At the asked 1.3 times his height the funnel sits above his raised hands; at about 1.05 times it sits under them (scale mock v0.1).
