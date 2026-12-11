# Bortho's key poses (v0.1) and the hand check.  Cloud only.  Run from the repo root:
#   python3 tools/mocks/bortho_rig/make_poses.py [out.png]
import sys
sys.path.insert(0, __file__.rsplit('/', 1)[0])
import rig
from PIL import Image, ImageDraw
VERSION = 'v0.2'
P = dict(rig.REST)
POSES = [
    ('1 Rest', dict(P)),
    ('2 Wind (key clicks, shudder)', dict(P, key_turn=60, shudder=(4, -3))),
    ('3 Lift the cog overhead', dict(near_target=(215, 60), far_target=(430, 50), near_hand='grip', far_hand='grip',
        near_hand_ang=-80, far_hand_ang=-100, cog=(320, -95))),
    ('4 Toss into the funnel', dict(near_target=(330, -40), near_hand='open', near_hand_ang=-60, far=rig.REST['far'],
        far_hand='open', cog=None)),
    ('5 The 360 (mid-spin)', dict(near=(-120, -120, -120), far=rig.REST['far'], near_hand='open', far_hand='open')),
    ('6 Puff and eye flash', dict(P, lit=True, puff=0.6)),
]
tiles, hands = [], []
for name, pose in POSES:
    if name.startswith('4'):
        img, j, m = rig.render(dict(pose))
        fx, fy = m['funnel']; hx, hy = j['near'][-1]
        pose['cog'] = (hx + 0.55 * (fx - hx), hy + 0.55 * (fy - hy) - 160); pose['cog_space'] = 'canvas'; pose['cog_angle'] = 40
    img, j, m = rig.render(pose)
    bb = img.getchannel('A').getbbox(); img = img.crop(bb)
    bg = Image.new('RGBA', img.size, (52, 40, 30, 255)); bg.alpha_composite(img)
    t = bg.convert('RGB'); t = t.resize((round(t.width * 560 / t.height), 560), Image.LANCZOS)
    tiles.append((name, t))
    for side in ('near', 'far'):
        x, y = j[side][-2]; x -= bb[0]; y -= bb[1]
        c = bg.crop((round(x - 170), round(y - 170), round(x + 170), round(y + 170))).convert('RGB').resize((200, 200), Image.LANCZOS)
        hands.append((name.split(' ')[0] + ' ' + ('right (near)' if side == 'near' else 'left (far)'), c))
W = sum(t.width for _, t in tiles) + 20 * len(tiles)
out = Image.new('RGB', (max(W, 1200), 560 + 60 + 240 + 50), (30, 22, 16)); d = ImageDraw.Draw(out); x = 10
for name, t in tiles:
    out.paste(t, (x, 40)); d.text((x, 14), name, fill=(255, 226, 120)); x += t.width + 20
x = 10
for name, c in hands:
    out.paste(c, (x, 640)); d.text((x, 620), name, fill=(255, 226, 120)); x += 210
d.text((10, out.height - 26), 'Bortho key poses ' + VERSION + ' (rig v0.2, telescoping arms; still frames, the motion is ticked and jerky)', fill=(255, 226, 120))
out.save(sys.argv[1] if len(sys.argv) > 1 else 'tools/out/bortho-key-poses-' + VERSION + '.png'); print(out.size)
