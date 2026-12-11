"""The two review sheets for the floor test (v0.1, 2026-12-11).  Run from the repo root after floor_test.js:
    python3 tools/mocks/engineer_rig/make_floor_sheet.py
Writes tools/out/engineer-floor/engineer-floor-test-v0.1-desktop.png and -phone.png: four poses as close-ups of the
middle row (Wizard, Megagnome, Engineer) at the real pixels, then the whole floor at pose 3."""
from PIL import Image, ImageDraw, ImageFont

VERSION = 'v0.1'
OUT = 'tools/out/engineer-floor'
FB = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'; FR = '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
BG = (24, 16, 10); Y = (255, 232, 130); T = (230, 214, 180)
POSES = [('000', '1  Rest, needle rising'), ('028', '2  Poke the gauge'), ('050', '3  Turn the wheel'), ('085', '4  Wipe brow')]

def label(d, xy, s, f):
    w = d.textlength(s, font=f); d.rectangle((xy[0], xy[1], xy[0] + w + 12, xy[1] + f.size + 8), fill=BG); d.text((xy[0] + 6, xy[1] + 3), s, font=f, fill=Y)

def sheet(name, crop, scale_floor, title, sub, f1s, f2s, f3s):
    f1 = ImageFont.truetype(FB, f1s); f2 = ImageFont.truetype(FR, f2s); f3 = ImageFont.truetype(FB, f3s)
    crops = [Image.open(f'{OUT}/shot-{name}-{t}.png').crop(crop) for t, _ in POSES]
    cw, ch = crops[0].size; gap = 6
    full = Image.open(f'{OUT}/shot-{name}-050.png')
    if scale_floor != 1: full = full.resize((round(full.width * scale_floor), round(full.height * scale_floor)), Image.LANCZOS)
    W = max(cw * 2 + gap, full.width + 24); HEAD = f1s + (f2s + 6) * len(sub) + 24
    out = Image.new('RGB', (W, HEAD + ch * 2 + gap + 14 + f2s + 10 + full.height + 12), BG); d = ImageDraw.Draw(out)
    d.text((12, 8), title, font=f1, fill=Y)
    for i, line in enumerate(sub): d.text((12, 14 + f1s + i * (f2s + 6)), line, font=f2, fill=T)
    for i, (c, (t, lab)) in enumerate(zip(crops, POSES)):
        x = (i % 2) * (cw + gap); y = HEAD + (i // 2) * (ch + gap); out.paste(c, (x, y)); label(d, (x + 4, y + 4), lab, f3)
    y = HEAD + ch * 2 + gap + 14
    d.text((12, y), 'The whole floor, pose 3' + ('' if scale_floor == 1 else f'  (shown at {int(scale_floor * 100)}%)'), font=f2, fill=T)
    out.paste(full, ((W - full.width) // 2, y + f2s + 10))
    p = f'{OUT}/engineer-floor-test-{VERSION}-{name}.png'; out.save(p); print(p, out.size)

if __name__ == '__main__':
    sheet('desktop', (225, 105, 630, 228), 1, f'Gnome Engineer at game size, floor test {VERSION}, desktop',
          ['1400 x 900 window, 1:1 pixels.  Slot 7, height 17, same as the Warrior and Wizard.',
           'Close-ups (Wizard, Megagnome, Engineer) are the real pixels, not enlarged.'], 15, 12, 12)
    sheet('phone', (370, 800, 1110, 1080), 0.5, f'Gnome Engineer at game size, floor test {VERSION}, 390 px phone',
          ['390 x 844 at 3x, the real phone pixels.  Slot 7, height 8.5 (the tall layout\'s 0.5 scale).',
           'Close-ups: Wizard, Megagnome, Engineer.'], 30, 22, 22)
