"""Bakes Bortho's game files (v0.1, 2026-12-12).  Run from the repo root:
    python3 tools/mocks/bortho_rig/bake_game.py [out_dir]
Writes, for the game (Nathan's calls 2026-12-12, "approved."; no seasonal hats: "no hats for Bortho"):
  assets/crew/bortho_loop.webp    the loop (anim.py, 3.5 s at 10 fps, stepped), one crop box for all three crew files
  assets/crew/bortho_static.webp  the rest pose (frame 0), for Calm motion and pause
  assets/crew/bortho_action.webp  the eye flash and puff, arms at rest, Calm motion's second pose (a still of its own:
                                  the loop's frame at that moment has his arm mid-spin)
  assets/icons/icon_bortho.webp   the stand-in shop badge, 192 px: his rest pose in the crew's gear ring (the Engineer's
                                  badge method); rebuilt on Nathan's blank gear circle when it arrives
Prints the station height (cqh) that makes his body as tall as the Engineer's (17).  Claude Code does not run this."""
import os, sys
import numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import anim, rig
import importlib.util                # the Engineer's badge builder (ring from the Tiny Gnome badge), loaded by path
_spec = importlib.util.spec_from_file_location('engineer_bake', os.path.join(HERE, '../engineer_rig/bake_game.py'))

H = 252                              # his body about 168 px tall, the Engineer's detail; the box is taller (the cog arc, the 360)
STATIC = 0
BADGE_SIDE = 1000

def crop_box(frames):
    x0 = y0 = 10 ** 9; x1 = y1 = 0
    for im in frames:
        ys, xs = np.nonzero(np.array(im)[:, :, 3] > 8)
        x0, y0, x1, y1 = min(x0, xs.min()), min(y0, ys.min()), max(x1, xs.max()), max(y1, ys.max())
    return int(x0), int(y0), int(x1) + 1, int(y1) + 1

if __name__ == '__main__':
    root = sys.argv[1] if len(sys.argv) > 1 else '.'
    full = [anim.render(i) for i in range(anim.N)]
    box = crop_box(full)
    W = round((box[2] - box[0]) * H / (box[3] - box[1]))
    small = [im.crop(box).resize((W, H), Image.LANCZOS) for im in full]
    os.makedirs(f'{root}/assets/crew', exist_ok=True); os.makedirs(f'{root}/assets/icons', exist_ok=True)
    p = f'{root}/assets/crew/bortho_loop.webp'
    small[0].save(p, save_all=True, append_images=small[1:], duration=1000 // anim.FPS, loop=0, quality=70, method=6, minimize_size=True, allow_mixed=True)
    print(p, os.path.getsize(p) // 1024, 'KB', (W, H), len(small), 'frames')
    act = rig.render(dict(rig.REST, lit=True, puff=0.6))[0].crop(box).resize((W, H), Image.LANCZOS)
    for name, im in (('bortho_static', small[STATIC]), ('bortho_action', act)):
        p = f'{root}/assets/crew/{name}.webp'; im.save(p, 'WEBP', quality=88, method=6); print(p, os.path.getsize(p) // 1024, 'KB')
    img, j, m = rig.render(dict(rig.REST)); ox, oy = m['origin']
    sys.path.insert(1, os.path.join(HERE, '../engineer_rig'))
    eb = importlib.util.module_from_spec(_spec); _spec.loader.exec_module(eb)
    eb.BADGE_HEAD = (ox + 300, oy + 360, BADGE_SIDE)
    ring = f'{root}/assets/icons/icon_tiny.webp'
    p = f'{root}/assets/icons/icon_bortho.webp'; eb.badge(img, ring).save(p, 'WEBP', quality=88, method=6)
    print(p, os.path.getsize(p) // 1024, 'KB')
    share = rig.H / (box[3] - box[1])
    print('crop box', box, 'his body share of the box', round(share, 4), '-> station height', round(17 / share, 2), 'cqh (desktop)')
