"""Pressure Spike layout mock (Claudia, 2026-12-11).  Cloud only; the game does not load it.  Run from the repo root:
    python3 tools/mocks/pressure_spike/mock.py
Puts a troupe on Nathan's stage, the four smoky glass lanes over it, the arrow targets, a few arrows, and Mara's gauge
(cut from the Engineer's boiler sheet, needle drawn in code), on both layouts.  Writes tools/out/pressure-spike-mock-<VERSION>-<layout>.png."""
import math
import os

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

VERSION = 'v0.2'
M = 'art-masters/pressure-spike/'
BOILER = 'tools/mocks/engineer_rig/parts/boiler_wheel_steam.png'
GAUGE_C, GAUGE_R = (268, 343), 184          # glass center and the rim's outer edge on Mara's boiler sheet
FB = '/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf'
LANES = [('left', (190, 90, 225)), ('down', (60, 175, 230)), ('up', (85, 200, 95)), ('right', (235, 95, 50))]
ROT = {'up': 0, 'right': -90, 'down': 180, 'left': 90}
SS = 4                                       # supersampling for the vector pieces

def gauge(size, needle_deg):
    sheet = Image.open(BOILER).convert('RGBA'); cx, cy = GAUGE_C; R = GAUGE_R
    g = sheet.crop((cx - R, cy - R, cx + R, cy + R))
    mask = Image.new('L', (2 * R * SS, 2 * R * SS), 0); ImageDraw.Draw(mask).ellipse((0, 0, 2 * R * SS - 1, 2 * R * SS - 1), fill=255)
    g.putalpha(Image.fromarray(np.minimum(np.array(g.getchannel('A')), np.array(mask.resize((2 * R, 2 * R), Image.LANCZOS)))))
    d = ImageDraw.Draw(g); a = math.radians(needle_deg); ux, uy = math.sin(a), -math.cos(a); nx, ny = -uy, ux; L = 150
    tip = (R + 0.8 * L * ux, R + 0.8 * L * uy); tail = (R - 0.2 * L * ux, R - 0.2 * L * uy)
    d.polygon([tip, (tail[0] + nx * 9, tail[1] + ny * 9), (tail[0] - nx * 9, tail[1] - ny * 9)], fill=(52, 32, 22, 255))
    d.ellipse((R - 21, R - 21, R + 21, R + 21), fill=(96, 58, 18, 255)); d.ellipse((R - 16, R - 16, R + 16, R + 16), fill=(214, 160, 46, 255))
    return g.resize((size, size), Image.LANCZOS)

def arrow(size, direction, color, target=False):
    S = size * SS; im = Image.new('RGBA', (S, S), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    pts = [(0.50, 0.08), (0.92, 0.52), (0.66, 0.52), (0.66, 0.92), (0.34, 0.92), (0.34, 0.52), (0.08, 0.52)]
    P = [(x * S, y * S) for x, y in pts]
    if target:
        d.polygon(P, fill=(20, 14, 10, 150), outline=(214, 160, 46, 255), width=int(0.045 * S))
    else:
        glow = Image.new('RGBA', (S, S), (0, 0, 0, 0)); ImageDraw.Draw(glow).polygon(P, fill=color + (255,))
        im.alpha_composite(glow.filter(ImageFilter.GaussianBlur(0.06 * S)))
        d.polygon(P, fill=(196, 142, 40, 255), outline=(70, 40, 14, 255), width=int(0.04 * S))
        inner = [(0.5 + (x - 0.5) * 0.74, 0.5 + (y - 0.5) * 0.74) for x, y in pts]
        d.polygon([(x * S, y * S) for x, y in inner], fill=color + (255,))
        d.ellipse((0.42 * S, 0.30 * S, 0.50 * S, 0.38 * S), fill=(255, 240, 190, 200))
    return im.rotate(ROT[direction], resample=Image.BICUBIC).resize((size, size), Image.LANCZOS)

def troupe_box(im):
    a = np.array(im.getchannel('A')); ys, xs = np.nonzero(a > 20); return xs.min(), ys.min(), xs.max(), ys.max()

def lanes(base, x0, total_w, y0, y1, gap):
    w = (total_w - 3 * gap) / 4; layer = Image.new('RGBA', base.size, (0, 0, 0, 0)); d = ImageDraw.Draw(layer); xs = []
    for i in range(4):
        x = x0 + i * (w + gap); xs.append(x + w / 2)
        d.rounded_rectangle((x, y0, x + w, y1), radius=int(w * 0.18), fill=(12, 9, 7, 125), outline=(214, 160, 46, 110), width=2)
    base.alpha_composite(layer); return xs, w

def build(layout, stage, troupe, size, troupe_w, feet_y, lane_frac, lane_top, target_y, gauge_at, gauge_size, plaque, arrows_at):
    W, H = size
    base = Image.open(M + stage).convert('RGBA').resize((W, H), Image.LANCZOS)
    t = Image.open(M + troupe).convert('RGBA'); bx0, by0, bx1, by1 = troupe_box(t); t = t.crop((bx0, by0, bx1 + 1, by1 + 1))
    th = round(t.height * troupe_w / t.width); t = t.resize((troupe_w, th), Image.LANCZOS)
    base.alpha_composite(t, (round(W / 2 - troupe_w / 2), round(feet_y - th)))
    tw = W * lane_frac; xs, lw = lanes(base, W / 2 - tw / 2, tw, lane_top, H, gap=round(tw * 0.03))
    asz = round(lw * 0.82)
    for (name, col), x in zip(LANES, xs):
        base.alpha_composite(arrow(asz, name, col, target=True), (round(x - asz / 2), round(target_y - asz / 2)))
    for lane, y in arrows_at:
        name, col = LANES[lane]; base.alpha_composite(arrow(asz, name, col), (round(xs[lane] - asz / 2), round(y - asz / 2)))
    g = gauge(gauge_size, 32); base.alpha_composite(g, (round(gauge_at[0] - gauge_size / 2), round(gauge_at[1] - gauge_size / 2)))
    if plaque:
        d = ImageDraw.Draw(base); f = ImageFont.truetype(FB, plaque[2]); txt = 'PRESSURE SPIKE'; tw2 = d.textlength(txt, font=f)
        d.text((plaque[0] - tw2 / 2, plaque[1] - plaque[2] * 0.62), txt, font=f, fill=(70, 40, 14))
    d = ImageDraw.Draw(base); f = ImageFont.truetype(FB, round(asz * 0.42)); j = 'Steamy!  x12'; jw = d.textlength(j, font=f)
    d.text((W / 2 - jw / 2 + 2, target_y + asz * 0.72 + 2), j, font=f, fill=(0, 0, 0, 160)); d.text((W / 2 - jw / 2, target_y + asz * 0.72), j, font=f, fill=(255, 226, 120))
    hd = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 22 if W > 1000 else 24)
    lab = f'Pressure Spike mock {VERSION}, {layout}'; lw2 = d.textlength(lab, font=hd)
    d.rectangle((8, H - 40, 8 + lw2 + 16, H - 8), fill=(24, 16, 10)); d.text((16, H - 37), lab, font=hd, fill=(255, 232, 130))
    os.makedirs('tools/out', exist_ok=True); p = f'tools/out/pressure-spike-mock-{VERSION}-{layout}.png'; base.convert('RGB').save(p); print(p, base.size)

if __name__ == '__main__':
    # wide: the stage's middle wall runs x 402 to 1234 and its floor y 574 to 842 at 1600 x 900; the gauge sits on the left boiler
    build('desktop', 'stage_wide.png', 'troupe_1_flute_crew.png', (1600, 900), troupe_w=860, feet_y=815, lane_frac=0.375, lane_top=88,
          target_y=150, gauge_at=(188, 250), gauge_size=200, plaque=(808, 45, 19),
          arrows_at=[(0, 330), (1, 470), (2, 600), (3, 600), (0, 760), (3, 880)])
    # tall: the middle wall runs x 158 to 741 and its floor y 1019 to 1502 at 900 x 1600; the gauge sits on the top plaque
    build('phone', 'stage_tall.png', 'troupe_5_conspiracy.png', (900, 1600), troupe_w=880, feet_y=1470, lane_frac=0.70, lane_top=275,
          target_y=355, gauge_at=(450, 160), gauge_size=190, plaque=None,
          arrows_at=[(0, 560), (1, 760), (2, 960), (3, 960), (1, 1200), (2, 1430)])
