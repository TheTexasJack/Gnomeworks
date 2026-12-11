# Bortho, the Clockwork Gnome: the cut-out puppet (v0.1, 2026-12-11).  Cloud only; the game never loads this folder.
# Parts: Mara's two sheets in parts/ (sheet1_bortho.png, sheet2_props.png), cut by the boxes below.  Pivots were
# measured on a 25 px grid (2026-12-11), in each piece's own pixels.  Arm pieces are drawn pointing right (angle 0);
# a pose turns each piece about its pivot (degrees, clockwise on screen).  Never mirror a piece.
import math
from PIL import Image

HERE = __file__.rsplit('/', 1)[0]
S1 = Image.open(HERE + '/parts/sheet1_bortho.png').convert('RGBA')
S2 = Image.open(HERE + '/parts/sheet2_props.png').convert('RGBA')

BODY = S1.crop((59, 60, 711, 1285))            # 652 x 1225, he faces screen-right
BODY_LIT = S1.crop((827, 60, 1479, 1285))      # the same body, eye lenses lit
H = BODY.height
CAB = S2.crop((61, 68, 900, 1660))             # 839 x 1592
COG = S2.crop((1036, 237, 1523, 724))
PUFF = S2.crop((1142, 1129, 1419, 1369))
KEY = S1.crop((1779, 1043, 2317, 1327))        # bow left, shaft right; axis y 142

# (box, pivot, child pivot) in piece pixels
PIECES = {
    'up_r': ((1563, 15, 2022, 234), (105, 110), (400, 115)),
    'fo_r': ((2131, 52, 2478, 196), (65, 75), (298, 75)),
    'hd_r_open': ((1648, 288, 1939, 486), (45, 98), (200, 98)),
    'hd_r_grip': ((2166, 285, 2414, 472), (45, 92), (175, 92)),
    'up_l': ((1575, 532, 2021, 740), (103, 103), (385, 103)),
    'fo_l': ((2134, 565, 2476, 706), (63, 70), (297, 70)),
    'hd_l_open': ((1652, 787, 1952, 988), (42, 100), (200, 100)),
    'hd_l_grip': ((2171, 813, 2413, 993), (40, 90), (170, 90)),
}
ARM_SCALE = 0.97            # Mara's arms run long; this keeps a hanging hand above his boots and lets him lift the cog overhead
NEAR_SHOULDER = (131, 542)  # body pixels: the socket Mara drew
FAR_SHOULDER = (420, 560)   # hidden behind his beard and chest
KEY_SOCKET = (47, 707)      # body pixels: the ring low on his back
CAB_SCALE = 1.3             # cabinet height in his heights (Nathan: "I like a.")
CAB_X = 0.38                # cabinet's left edge from his left edge, in his heights
FUNNEL = (429, 140)         # cabinet pixels: the funnel's mouth

def _piece(name, ang):
    box, (px, py), (cx, cy) = PIECES[name]
    img = S1.crop(box)
    s = ARM_SCALE
    img = img.resize((round(img.width * s), round(img.height * s)), Image.LANCZOS)
    px, py, cx, cy = px * s, py * s, cx * s, cy * s
    pad = int(2 * max(img.size)) + 4
    c = Image.new('RGBA', (pad, pad), (0, 0, 0, 0))
    c.alpha_composite(img, (round(pad / 2 - px), round(pad / 2 - py)))
    r = c.rotate(-ang, resample=Image.BICUBIC, center=(pad / 2, pad / 2))
    a = math.radians(ang)
    dx, dy = cx - px, cy - py
    child = (dx * math.cos(a) - dy * math.sin(a), dx * math.sin(a) + dy * math.cos(a))
    return r, pad / 2, child

def length(name):
    _, (px, py), (cx, cy) = PIECES[name]
    return math.hypot(cx - px, cy - py) * ARM_SCALE

def draw_arm(canvas, at, names, angs):
    """Draw a chain from the shoulder; each later piece on top (the forearm over the upper arm at the elbow,
    the hand over the forearm at the wrist).  Returns every joint point."""
    x, y = at
    pts = [(x, y)]
    for n, ang in zip(names, angs):
        r, c, (dx, dy) = _piece(n, ang)
        canvas.alpha_composite(r, (round(x - c), round(y - c)))
        x, y = x + dx, y + dy
        pts.append((x, y))
    return pts

def ik(shoulder, target, l1, l2, elbow_back=True):
    """Two-bone reach: angles (degrees) of the upper arm and forearm so the wrist lands on target.
    elbow_back bends the elbow toward screen-left (his back)."""
    dx, dy = target[0] - shoulder[0], target[1] - shoulder[1]
    d = min(math.hypot(dx, dy), l1 + l2 - 1e-3)
    base = math.atan2(dy, dx)
    a1 = math.acos(max(-1, min(1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d))))
    up = base + a1 if not elbow_back else base - a1
    ex, ey = shoulder[0] + l1 * math.cos(up), shoulder[1] + l1 * math.sin(up)
    fo = math.atan2(target[1] - ey, target[0] - ex)
    # pick the bend whose elbow sits further left (his back) when elbow_back
    alt = base - a1 if not elbow_back else base + a1
    ex2 = shoulder[0] + l1 * math.cos(alt)
    if elbow_back and ex2 < ex:
        up = alt; ex, ey = ex2, shoulder[1] + l1 * math.sin(alt); fo = math.atan2(target[1] - ey, target[0] - ex)
    return math.degrees(up), math.degrees(fo)

def key_image(turn):
    """The key seen from his side: only the bow, the collar and a stub of shaft show.  turn is degrees about the
    shaft; the bow squashes as it turns edge-on (never below 12% so it never vanishes)."""
    k = KEY.crop((0, 0, round(KEY.width * 0.72), KEY.height))
    k = k.resize((round(k.width * 0.95), round(k.height * 0.95)), Image.LANCZOS)
    sy = max(0.12, abs(math.cos(math.radians(turn))))
    if sy < 0.999:
        k = k.resize((k.width, max(2, round(k.height * sy))), Image.LANCZOS)
    return k

def render(pose):
    """pose keys: near (3 angles) or near_target, far (3 angles) or far_target, near_hand, far_hand ('open'|'grip'),
    key_turn, cog (x, y) in body pixels or None, cog_angle, lit, puff (0..1), shudder (dx, dy) body pixels."""
    ch = round(CAB_SCALE * H)
    cab = CAB.resize((round(CAB.width * ch / CAB.height), ch), Image.LANCZOS)
    W, HT = round(H * 2.0), ch + 300
    img = Image.new('RGBA', (W, HT), (0, 0, 0, 0))
    floor = HT - 20
    bx, by = 260, floor - H
    sx, sy = pose.get('shudder', (0, 0))
    cx = bx + round(H * CAB_X)
    img.alpha_composite(cab, (cx, floor - ch))
    O = lambda p: (bx + sx + p[0], by + sy + p[1])
    joints = {}
    # far arm, behind the body
    fh = 'hd_l_' + pose.get('far_hand', 'open')
    if 'far_target' in pose:
        a1, a2 = ik(O(FAR_SHOULDER), O(pose['far_target']), length('up_l'), length('fo_l'))
        fang = (a1, a2, pose.get('far_hand_ang', a2))
    else:
        fang = pose['far']
    joints['far'] = draw_arm(img, O(FAR_SHOULDER), ['up_l', 'fo_l', fh], fang)
    # the key in his socket, behind the body
    k = key_image(pose.get('key_turn', 0))
    ks = O(KEY_SOCKET)
    img.alpha_composite(k, (round(ks[0] + 25 - k.width), round(ks[1] - k.height / 2)))
    img.alpha_composite(BODY_LIT if pose.get('lit') else BODY, O((0, 0)))
    # the cog (in front of the body and the far hand, behind the near hand)
    if pose.get('cog') is not None:
        c = COG.resize((330, 330), Image.LANCZOS).rotate(-pose.get('cog_angle', 0), resample=Image.BICUBIC)
        p = pose['cog'] if pose.get('cog_space') == 'canvas' else O(pose['cog'])
        img.alpha_composite(c, (round(p[0] - 165), round(p[1] - 165)))
    nh = 'hd_r_' + pose.get('near_hand', 'open')
    if 'near_target' in pose:
        a1, a2 = ik(O(NEAR_SHOULDER), O(pose['near_target']), length('up_r'), length('fo_r'))
        nang = (a1, a2, pose.get('near_hand_ang', a2))
    else:
        nang = pose['near']
    joints['near'] = draw_arm(img, O(NEAR_SHOULDER), ['up_r', 'fo_r', nh], nang)
    if pose.get('puff'):
        f = pose['puff']
        pf = PUFF.resize((round(PUFF.width * (0.8 + 0.6 * f)), round(PUFF.height * (0.8 + 0.6 * f))), Image.LANCZOS)
        a = pf.getchannel('A').point(lambda v: round(v * (1 - 0.5 * f)))
        pf.putalpha(a)
        fx, fy = cx + FUNNEL[0], floor - ch + FUNNEL[1]
        img.alpha_composite(pf, (round(fx - pf.width / 2), round(fy - pf.height - 60 * f)))
    return img, joints, {'funnel': (cx + FUNNEL[0], floor - ch + FUNNEL[1]), 'origin': (bx, by)}

REST = {'near': (112, 38, 60), 'far': (106, 44, 62), 'near_hand': 'open', 'far_hand': 'open'}
