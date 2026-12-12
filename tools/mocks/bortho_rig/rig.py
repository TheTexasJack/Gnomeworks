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
ARM_SCALE = 0.80            # Mara's arms run long; at rest they stay this length (Nathan approved the rest pose at 2026-12-11 17:01)
NEAR_SHOULDER = (131, 542)  # body pixels: the socket Mara drew
FAR_SHOULDER = (420, 560)   # hidden behind his beard and chest
KEY_SOCKET = (47, 707)      # body pixels: the ring low on his back
CAB_SCALE = 1.3             # cabinet height in his heights (Nathan: "I like a.")
CAB_X = 0.38                # cabinet's left edge from his left edge, in his heights
FUNNEL = (429, 140)         # cabinet pixels: the funnel's mouth
HAT = {'cx': 295, 'brim': 128, 'w': 450}   # body pixels: a seasonal hat's bottom center and width on his dome
HATS = ['classic', 'valentine', 'clover', 'easter', 'witch', 'santa']

def hat_image(name):
    """A seasonal hat from Nathan's masters (art-masters/hats/), cropped like the game copies, at HAT's width."""
    import os
    root = os.path.abspath(os.path.join(HERE, '../../..'))
    g = Image.open(os.path.join(root, 'assets/hats/hat_%s.webp' % name)).convert('RGBA')
    return g.resize((HAT['w'], round(g.height * HAT['w'] / g.width)), Image.LANCZOS)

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

def spring(canvas, a, b, width, coils=None):
    """A brass coil spring from point a to point b (Nathan, 2026-12-11: "we could add a little spring for the
    telescoping arm").  Drawn at 4x and shrunk, with a dark outline like Mara's pieces."""
    from PIL import ImageDraw
    L = math.hypot(b[0] - a[0], b[1] - a[1])
    if L < 4:
        return
    S = 4
    w, h = round(L * S) + 8 * S, round(width * S) + 8 * S
    im = Image.new('RGBA', (w, h), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    n = coils or max(3, round(L / (width * 0.55)))
    pts = []
    for i in range(n * 12 + 1):
        u = i / (n * 12)
        pts.append((4 * S + u * L * S, h / 2 + math.sin(u * n * 2 * math.pi) * (width * S / 2 - 2 * S)))
    d.line(pts, fill=(58, 30, 12, 255), width=round(width * S * 0.30), joint='curve')
    d.line(pts, fill=(214, 160, 46, 255), width=round(width * S * 0.19), joint='curve')
    d.line([(x, y - width * S * 0.03) for x, y in pts], fill=(255, 226, 120, 255), width=max(1, round(width * S * 0.04)))
    im = im.resize((w // S, h // S), Image.LANCZOS)
    ang = math.degrees(math.atan2(b[1] - a[1], b[0] - a[0]))
    pad = int(2 * max(im.size)) + 4
    c = Image.new('RGBA', (pad, pad), (0, 0, 0, 0))
    c.alpha_composite(im, (round(pad / 2 - 4), round(pad / 2 - im.height / 2)))
    r = c.rotate(-ang, resample=Image.BICUBIC, center=(pad / 2, pad / 2))
    canvas.alpha_composite(r, (round(a[0] - pad / 2), round(a[1] - pad / 2)))

def draw_arm(canvas, at, names, angs, stretch=0):
    """Draw a chain from the shoulder; each later piece on top (the forearm over the upper arm at the elbow,
    the hand over the forearm at the wrist).  stretch (px) slides the forearm out from the elbow along its own
    line, with a spring in the gap (the telescoping arm).  Returns every joint point."""
    x, y = at
    pts = [(x, y)]
    for i, (n, ang) in enumerate(zip(names, angs)):
        if i == 1 and stretch > 0:
            a = math.radians(ang)
            nx, ny = x + stretch * math.cos(a), y + stretch * math.sin(a)
            spring(canvas, (x, y), (nx, ny), 60 * ARM_SCALE)
            x, y = nx, ny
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

def reach_stretch(shoulder, target, up, fo, bend=0.88):
    """How far the forearm must telescope out so the wrist reaches target with the elbow still a little bent."""
    d = math.hypot(target[0] - shoulder[0], target[1] - shoulder[1])
    return max(0.0, d / bend - length(up) - length(fo))

def _key_measure(img):
    import numpy as np
    a = np.array(img)[:, :, 3] > 100
    ys, xs = np.where(a); x0, x1 = xs.min(), xs.max()
    xm = int(x0 + 0.82 * (x1 - x0)); col = np.where(a[:, xm])[0]
    th = col.max() - col.min(); axis = (col.max() + col.min()) / 2
    for x in range(xm, x0, -1):
        c = np.where(a[:, x])[0]
        if len(c) and c.max() - c.min() > 1.5 * th:
            return th, axis, x
    return th, axis, xm

def _key_views():
    """The key turning about its shaft, in four views (Nathan, 2026-12-11: the turn cycles through about 170
    degrees; the bow is symmetric, so 180 looks like 0 and the screw on the back never shows):
    0 = Sheet 1's key; 45 = Mara's half turn; 90 = edge-on, the top view of her rotation sheet (the nub on top);
    135 = her flipped view with the stray nub removed by Claudia (key_135_fixed.png).  Each is scaled so the shaft
    is as thick as Sheet 1's, and cropped to the bow, the collar and a stub of shaft past the collar."""
    srcs = {0: KEY, 45: Image.open(HERE + '/parts/key_045.png').convert('RGBA'),
            90: Image.open(HERE + '/parts/key_sheet_mara.png').convert('RGBA').crop((67, 117, 1182, 319)),
            135: Image.open(HERE + '/parts/key_135_fixed.png').convert('RGBA')}
    th0, ax0, cr0 = _key_measure(KEY)
    stub = 124                       # px of shaft shown past the collar, in Sheet 1's pixels
    views = {}
    for deg, im in srcs.items():
        im = im.crop(im.getchannel('A').point(lambda v: 255 if v > 8 else 0).getbbox())
        th, ax, cr = _key_measure(im)
        s = th0 / th * 0.95
        im = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)
        ax, cr = ax * s, cr * s
        end = round(cr + stub * 0.95)
        views[deg] = (im.crop((0, 0, end, im.height)), (end, ax))
    return views
KEY_VIEWS = _key_views()

def key_image(turn):
    """The key seen from his side at a turn in degrees: the nearest of the four views (turn mod 180).
    Returns the picture and its anchor (the stub's end on the shaft's axis), which sits in his socket."""
    deg = (round((turn % 180) / 45) * 45) % 180
    return KEY_VIEWS[deg]

def render(pose):
    """pose keys: near (3 angles) or near_target, far (3 angles) or far_target, near_hand, far_hand ('open'|'grip'),
    key_turn, cog (x, y) in body pixels or None, cog_angle, lit, puff (0..1), shudder (dx, dy) body pixels."""
    ch = round(CAB_SCALE * H)
    cab = CAB.resize((round(CAB.width * ch / CAB.height), ch), Image.LANCZOS)
    W, HT = round(H * 2.0) + 200, ch + 300
    img = Image.new('RGBA', (W, HT), (0, 0, 0, 0))
    floor = HT - 20
    bx, by = 460, floor - H
    sx, sy = pose.get('shudder', (0, 0))
    cx = bx + round(H * CAB_X)
    img.alpha_composite(cab, (cx, floor - ch))
    O = lambda p: (bx + sx + p[0], by + sy + p[1])
    joints = {}
    # far arm, behind the body
    fh = 'hd_l_' + pose.get('far_hand', 'open')
    if 'far_target' in pose:
        fs = reach_stretch(O(FAR_SHOULDER), O(pose['far_target']), 'up_l', 'fo_l')
        a1, a2 = ik(O(FAR_SHOULDER), O(pose['far_target']), length('up_l'), length('fo_l') + fs)
        fang = (a1, a2, pose.get('far_hand_ang', a2))
    else:
        fang, fs = pose['far'], pose.get('far_stretch', 0)
    joints['far'] = draw_arm(img, O(FAR_SHOULDER), ['up_l', 'fo_l', fh], fang, fs)
    # the key in his socket, behind the body
    k, (ex, ey) = key_image(pose.get('key_turn', 0))
    ks = O(KEY_SOCKET)
    img.alpha_composite(k, (round(ks[0] + 25 - ex), round(ks[1] - ey)))
    img.alpha_composite(BODY_LIT if pose.get('lit') else BODY, O((0, 0)))
    if pose.get('hat'):          # the seasonal hat rides his dome with every shudder (drawn under the near arm)
        h = hat_image(pose['hat']); hp = O((HAT['cx'], HAT['brim']))
        img.alpha_composite(h, (round(hp[0] - h.width / 2), round(hp[1] - h.height)))
    # the cog (in front of the body and the far hand, behind the near hand)
    if pose.get('cog') is not None:
        c = COG.resize((330, 330), Image.LANCZOS).rotate(-pose.get('cog_angle', 0), resample=Image.BICUBIC)
        p = pose['cog'] if pose.get('cog_space') == 'canvas' else O(pose['cog'])
        img.alpha_composite(c, (round(p[0] - 165), round(p[1] - 165)))
    nh = 'hd_r_' + pose.get('near_hand', 'open')
    if 'near_target' in pose:
        ns = reach_stretch(O(NEAR_SHOULDER), O(pose['near_target']), 'up_r', 'fo_r')
        a1, a2 = ik(O(NEAR_SHOULDER), O(pose['near_target']), length('up_r'), length('fo_r') + ns)
        nang = (a1, a2, pose.get('near_hand_ang', a2))
    else:
        nang, ns = pose['near'], pose.get('near_stretch', 0)
    joints['near'] = draw_arm(img, O(NEAR_SHOULDER), ['up_r', 'fo_r', nh], nang, ns)
    if pose.get('puff'):
        f = pose['puff']
        pf = PUFF.resize((round(PUFF.width * (0.8 + 0.6 * f)), round(PUFF.height * (0.8 + 0.6 * f))), Image.LANCZOS)
        a = pf.getchannel('A').point(lambda v: round(v * (1 - 0.5 * f)))
        pf.putalpha(a)
        fx, fy = cx + FUNNEL[0], floor - ch + FUNNEL[1]
        img.alpha_composite(pf, (round(fx - pf.width / 2), round(fy - pf.height - 60 * f)))
    return img, joints, {'funnel': (cx + FUNNEL[0], floor - ch + FUNNEL[1]), 'origin': (bx, by)}

REST = {'near': (100, 78, 85), 'far': (98, 80, 85), 'near_hand': 'open', 'far_hand': 'open'}
