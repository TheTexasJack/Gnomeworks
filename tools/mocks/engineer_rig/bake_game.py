"""Bakes the Gnome Engineer's game files (v0.1, 2026-12-11).  Run from the repo root:
    python3 tools/mocks/engineer_rig/bake_game.py [out_dir]
Default out_dir is the repo root, so it writes the four files the game loads:
  assets/crew/engineer_loop.webp    the loop: 168 px tall, 10 frames a second, no breath (about 270 KB)
  assets/crew/engineer_static.webp  the rest pose (frame 0), for Calm motion and pause
  assets/crew/engineer_action.webp  the wheel turn (frame 50), Calm motion's second pose
  assets/icons/icon_engineer.webp   the stand-in shop badge, 192 px: his rest pose inside the crew's gear frame
Nathan's calls (2026-12-11, "approved."): one animated WebP, 10 frames a second, no breath (under 1 px at game
size, and it made every frame different: 1.1 MB with it); Calm motion swaps the rest and wheel-turn stills like
the crew; paused he holds the rest still.  The three crew files share one crop box, so a swap never shifts him.
The badge's ring is the Tiny Gnome badge's clean top quarter turned four times (the gear has 12 even teeth; his
hands cover the ring's sides).  Claude Code on Beast does not run this; the files are committed.  About 40 s."""
import os
import sys

import numpy as np
from PIL import Image

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import anim
import rig as r

H = 168
STEP = 2                         # every other frame of the 20 fps timeline: 10 frames a second
STATIC, ACTION = 0, 50
BADGE = 192
BADGE_HEAD = (470, 540, 1050)    # canvas point at the badge's centre, and the square side that fills the badge

def crop_box(frames):
    x0 = y0 = 10 ** 9; x1 = y1 = 0
    for im in frames:
        ys, xs = np.nonzero(np.array(im)[:, :, 3] > 8)
        x0, y0, x1, y1 = min(x0, xs.min()), min(y0, ys.min()), max(x1, xs.max()), max(y1, ys.max())
    return int(x0), int(y0), int(x1) + 1, int(y1) + 1

def badge(rest, ring_src):
    N = BADGE; yy, xx = np.mgrid[:N, :N]; c = (N - 1) / 2; d = np.hypot(xx - c, yy - c); R_IN = 73
    src = np.array(Image.open(ring_src).convert('RGBA').resize((N, N), Image.LANCZOS), np.float32)
    top = (yy < c) & (np.abs(xx - c) <= (c - yy) + 0.5) & (d >= 71)
    q = np.zeros_like(src); q[top] = src[top]; ring = q.copy()
    for k in (1, 2, 3):
        rr = np.rot90(q, k); m = rr[:, :, 3] > ring[:, :, 3]; ring[m] = rr[m]
    u = np.clip(d / R_IN, 0, 1)[..., None] ** 1.6
    out = np.zeros((N, N, 4), np.float32)
    out[..., :3] = np.array([128, 18, 10], np.float32) * (1 - u) + np.array([28, 2, 0], np.float32) * u
    out[..., 3] = np.where(d <= R_IN + 1, 255, 0)
    hx, hy, side = BADGE_HEAD; s = N / side; x0, y0 = hx - c / s, hy - c / s
    g = np.array(rest.crop((round(x0), round(y0), round(x0 + side), round(y0 + side))).resize((N, N), Image.LANCZOS), np.float32)
    a = g[..., 3:4] / 255 * (d <= R_IN - 0.5)[..., None]
    out[..., :3] = g[..., :3] * a + out[..., :3] * (1 - a)
    ra = ring[..., 3:4] / 255
    out[..., :3] = ring[..., :3] * ra + out[..., :3] * (1 - ra); out[..., 3] = np.maximum(out[..., 3], ring[..., 3])
    return Image.fromarray(out.clip(0, 255).astype(np.uint8))

if __name__ == '__main__':
    root = sys.argv[1] if len(sys.argv) > 1 else '.'
    anim.squash = lambda t: anim.Q_(t)          # no breath
    full = {t: r.to_image(anim.render(t)) for t in range(0, anim.N, STEP)}
    box = crop_box(full.values())
    W = round((box[2] - box[0]) * H / (box[3] - box[1]))
    small = {t: im.crop(box).resize((W, H), Image.LANCZOS) for t, im in full.items()}
    os.makedirs(f'{root}/assets/crew', exist_ok=True); os.makedirs(f'{root}/assets/icons', exist_ok=True)
    seq = [small[t] for t in sorted(small)]
    p = f'{root}/assets/crew/engineer_loop.webp'
    seq[0].save(p, save_all=True, append_images=seq[1:], duration=1000 // anim.FPS * STEP, loop=0, quality=70, method=6, minimize_size=True, allow_mixed=True)
    print(p, os.path.getsize(p) // 1024, 'KB', (W, H), len(seq), 'frames')
    for name, t in (('engineer_static', STATIC), ('engineer_action', ACTION)):
        p = f'{root}/assets/crew/{name}.webp'; small[t].save(p, 'WEBP', quality=88, method=6); print(p, os.path.getsize(p) // 1024, 'KB')
    p = f'{root}/assets/icons/icon_engineer.webp'
    badge(full[STATIC], f'{root}/assets/icons/icon_tiny.webp' if os.path.exists(f'{root}/assets/icons/icon_tiny.webp') else 'assets/icons/icon_tiny.webp').save(p, 'WEBP', quality=88, method=6)
    print(p, os.path.getsize(p) // 1024, 'KB', 'crop box', box)
