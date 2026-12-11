"""Bakes the Engineer's loop for the floor test (v0.1, 2026-12-11).  Run from the repo root:
    python3 tools/mocks/engineer_rig/bake_floor.py
Renders the 100 loop frames, crops them to the box every frame fits in (the gnome's cap is the top of it),
and writes to tools/out/engineer-floor/: the loop as a 180 px tall animated WebP, and four still frames at 360 px.
A test bake only: the game's own copy is settled in step 3 ("how the puppet plays in the game").  About a minute."""
import os
import sys

import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import anim
import rig as r
from PIL import Image

OUT = 'tools/out/engineer-floor'
STILLS = (0, 28, 50, 85)          # rest, poke the gauge, turn the wheel, wipe brow
H = 180

if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    frames = [r.to_image(anim.render(t)) for t in range(anim.N)]
    x0 = y0 = 10 ** 9; x1 = y1 = 0
    for im in frames:
        ys, xs = np.nonzero(np.array(im)[:, :, 3] > 8)
        x0, y0, x1, y1 = min(x0, xs.min()), min(y0, ys.min()), max(x1, xs.max()), max(y1, ys.max())
    box = (int(x0), int(y0), int(x1) + 1, int(y1) + 1)
    W = round((box[2] - box[0]) * H / (box[3] - box[1]))
    small = [im.crop(box).resize((W, H), Image.LANCZOS) for im in frames]
    out = f'{OUT}/engineer-loop-{H}.webp'
    small[0].save(out, save_all=True, append_images=small[1:], duration=1000 // anim.FPS, loop=0, quality=80, method=6)
    for t in STILLS:
        frames[t].crop(box).resize((W * 2, H * 2), Image.LANCZOS).save(f'{OUT}/still-{t:03d}.png')
    print('crop box', box, '->', (W, H), out, os.path.getsize(out) // 1024, 'KB')
