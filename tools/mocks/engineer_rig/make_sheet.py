"""The Engineer's key poses on one sheet (station test).  Run from the repo root:
    python3 tools/mocks/engineer_rig/make_sheet.py [out.png]
Default out: tools/out/engineer-station-test-<VERSION>.png.  v0.5 is the sheet Nathan accepted on 2026-12-10."""
import os
import sys

from PIL import Image, ImageDraw, ImageFont

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import rig as r

VERSION = 'v0.5'
BG = (70, 50, 35)
FB = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'; FR = '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
G, GR = r.GAUGE, r.GAUGE_R
REST_FAR = dict(pose='fist', target=r.rim(150))                     # his left hand rests on the wheel
REACH = dict(s1=1.2, s2=1.2, fwd=40)                                # a long reach: the shoulder rolls forward, the arm stretches a little
STILLS = [
    ('1  Rest, needle rising', dict(near=dict(pose='fist', angles=(-95, -75)), far=REST_FAR, needle=-55)),
    ('2  Poke the gauge', dict(near=dict(pose='point', target=(G[0] - 0.60 * GR, G[1] - 0.02 * GR)), far=REST_FAR, k=0.08, needle=38)),
    ('3  Turn the wheel', dict(near=dict(pose='fist', target=r.rim(200), **REACH), far=dict(pose='fist', target=r.rim(60)), k=0.13, q=0.97, needle=52, wheel=20)),
    ('4  Steam out, needle drops', dict(near=dict(pose='fist', target=r.rim(170), **REACH), far=dict(pose='fist', target=r.rim(30)), k=0.13, q=0.97, needle=5, wheel=50, steam=(0.34, 10, 1.0))),
    ('5  Wipe brow', dict(near=dict(pose='rag', angles=(15, 105)), far=REST_FAR, needle=-50, wheel=110, steam=(0.56, 120, 0.8), rag=False)),
]

def label(d, xy, text, font, fill=(255, 232, 130)):
    x, y = xy; w = d.textlength(text, font=font); h = font.size
    d.rectangle((x - 8, y - 5, x + w + 8, y + h + 8), fill=(24, 16, 10)); d.text((x, y), text, font=font, fill=fill)

if __name__ == '__main__':
    out = sys.argv[1] if len(sys.argv) > 1 else f'tools/out/engineer-station-test-{VERSION}.png'
    S = 2.4; cw, ch = int(r.CW / S), int(r.CH / S); HEAD = 64
    sheet = Image.new('RGB', (cw * 3, ch * 2 + HEAD), BG); d = ImageDraw.Draw(sheet)
    f1 = ImageFont.truetype(FB, 24); f2 = ImageFont.truetype(FR, 19); f3 = ImageFont.truetype(FB, 19)
    d.rectangle((0, 0, cw * 3, HEAD), fill=(24, 16, 10))
    d.text((16, 8), f'Gnomish Engineer, station test {VERSION}', font=f1, fill=(255, 232, 130))
    d.text((16, 38), 'Near arm = his RIGHT arm (back of the hand shows).   Far arm = his LEFT arm (inside of the hand shows).   He squints while he leans in (poses 2 to 4).   Key poses only.', font=f2, fill=(230, 214, 180))
    full = []
    for n, (name, spec) in enumerate(STILLS):
        c, info = r.frame(**spec); im = r.to_image(c, BG); full.append((im, info))
        x, y = (n % 3) * cw, (n // 3) * ch + HEAD
        sheet.paste(im.resize((cw, ch), Image.LANCZOS), (x, y)); label(d, (x + 14, y + 12), name, f3)
    # cell 6: both hands on the wheel, close up (from still 3)
    im, info = full[2]; box = (447, 752, 1097, 1304)
    x, y = 2 * cw, ch + HEAD
    sheet.paste(im.crop(box).resize((cw, ch), Image.LANCZOS), (x, y))
    sx, sy = cw / (box[2] - box[0]), ch / (box[3] - box[1])
    def pt(p): return (x + (p[0] - box[0]) * sx, y + (p[1] - box[1]) * sy)
    label(d, (x + 14, y + 12), 'Hand check: close-up of 3', f3)
    nh = pt(info['near']['hold']); fh = pt(info['far']['hold'])
    p1 = (x + 18, y + ch - 92); p2 = (x + 18, y + ch - 50)
    d.line((p1[0] + 150, p1[1], nh[0] - 6, nh[1] + 40), fill=(255, 232, 130), width=3)
    d.line((p2[0] + 470, p2[1], fh[0] + 28, fh[1] + 52), fill=(255, 232, 130), width=3)
    label(d, p1, 'Near hand = his RIGHT: back of the hand', f3); label(d, p2, 'Far hand = his LEFT: inside of the hand (finger curls)', f3)
    os.makedirs(os.path.dirname(out) or '.', exist_ok=True); sheet.save(out); print(out, sheet.size)
