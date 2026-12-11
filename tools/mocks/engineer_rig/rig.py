"""Gnome Engineer cut-out rig: the preview tool (Claudia, 2026-12-10).  Cloud only; the game does not load it.

Builds the Engineer's Shop Floor station from Mara's separate parts, the way Nathan accepted it on 2026-12-10
(stills v0.5, loop v0.1).  The design, Nathan's calls, and what is still open: docs/DESIGNS.md, "The Engineer on
the Shop Floor."

Handedness rule (the gnome faces screen-right, so his RIGHT side is the side nearest the viewer):
  near arm = his RIGHT arm -> parts/arm_right.png, Mara's replacement sheet (the BACK of the hand faces the viewer)
  far arm  = his LEFT arm  -> parts/arm_left.png, Mara's original sheet (the INSIDE of the hand faces the viewer)
Both sheets are used exactly as drawn (never mirrored), only turned in the picture plane.
Every part already has real transparency, so nothing is keyed out by color.
Canvas = Mara's 480 x 408 stage x 3.5 (1680 x 1428); the sleeveless body sprite sits 1:1 at (-187, +147).

Needs: Python 3, Pillow, numpy, opencv-python.
"""
import math
import os

import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

PARTS = os.environ.get('ENGINEER_PARTS', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'parts'))
F_BODY, F_SQUINT, F_RARM, F_LARM, F_BOILER = 'body.png', 'body_squint.png', 'arm_right.png', 'arm_left.png', 'boiler_wheel_steam.png'
K = 3.5
CW, CH = int(480 * K), int(408 * K)
BODY_AT = (-187.0, 147.0)            # body sprite px -> canvas px
FLOOR = 1237 + 147.0                  # the soles, in canvas px
I2 = np.array([[1, 0, 0], [0, 1, 0]], np.float32)

def load(f):
    a = np.array(Image.open(os.path.join(PARTS, f)).convert('RGBA')).astype(np.float32)
    al = a[:, :, 3]
    al = np.where(al >= 250, 255, al); al = np.where(al < 8, 0, al)
    a[:, :, 3] = al
    return a

def components(arr, min_area=2000):
    n, lab, st, _ = cv2.connectedComponentsWithStats((arr[:, :, 3] > 20).astype(np.uint8), connectivity=8)
    out = []
    for i in range(1, n):
        if st[i, cv2.CC_STAT_AREA] > min_area:
            m = cv2.dilate((lab == i).astype(np.uint8), np.ones((7, 7), np.uint8))
            a = arr.copy(); a[:, :, 3] *= m
            out.append((int(st[i, 1]), int(st[i, 0]), a))
    return out

class Piece:
    """A cut piece of a sheet: `arr` is the crop, (ox, oy) its top-left in sheet px."""
    def __init__(self, arr):
        ys, xs = np.nonzero(arr[:, :, 3] > 0)
        self.ox, self.oy = int(xs.min()), int(ys.min())
        self.arr = arr[self.oy:int(ys.max()) + 1, self.ox:int(xs.max()) + 1].copy()

def new_canvas(w=CW, h=CH):
    return np.zeros((h, w, 4), np.float32)          # premultiplied RGBA, 0..255

def put(dst, arr, M, opacity=1.0):
    pm = arr.copy(); pm[:, :, :3] *= pm[:, :, 3:4] / 255.0
    w = cv2.warpAffine(pm, M, (dst.shape[1], dst.shape[0]), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT, borderValue=0)
    if opacity != 1.0: w *= opacity
    dst[:] = w + dst * (1 - w[:, :, 3:4] / 255.0)

def place(dst, piece, pivot, at, ang=0.0, sx=1.0, sy=1.0, opacity=1.0):
    """Draw `piece` so its sheet point `pivot` lands on canvas point `at`, turned `ang` degrees counterclockwise."""
    th = math.radians(ang); c, s = math.cos(th), math.sin(th)
    pu, pv = pivot[0] - piece.ox, pivot[1] - piece.oy
    M = np.array([[c * sx, s * sy, at[0] - (c * sx * pu + s * sy * pv)],
                  [-s * sx, c * sy, at[1] - (-s * sx * pu + c * sy * pv)]], np.float32)
    put(dst, piece.arr, M, opacity)

def to_image(dst, bg=None):
    a = dst[:, :, 3:4] / 255.0
    if bg is not None:
        rgb = dst[:, :, :3] + np.array(bg, np.float32) * (1 - a)
        return Image.fromarray(np.clip(rgb, 0, 255).astype(np.uint8), 'RGB')
    rgb = np.where(a > 0, dst[:, :, :3] / np.maximum(a, 1e-6), 0)
    return Image.fromarray(np.clip(np.dstack([rgb, dst[:, :, 3]]), 0, 255).astype(np.uint8), 'RGBA')

# ---------------------------------------------------------------- arms
POSES = ('point', 'fist', 'rag')
OUTLINE = (78, 42, 20)
WRIST = 860                           # sheet x where the bare forearm is cut from the hand (so a reach stretches only the forearm)
def half(arr, x):
    ys = np.nonzero(arr[:, int(x), 3] > 40)[0]
    return (ys.min() + ys.max()) / 2.0, (ys.max() - ys.min()) / 2.0

def cut(arr, x0, x1, cap=None, cx=0, cy=0, R=0):
    """Keep sheet columns x0..x1 of one arm.  cap='left'/'right' gives that end a round, outlined end (a circle at (cx, cy))."""
    h, w = arr.shape[:2]
    m = Image.new('L', (w, h), 0); d = ImageDraw.Draw(m)
    if cap == 'right': d.rectangle((x0, 0, cx, h), fill=255)
    elif cap == 'left': d.rectangle((cx, 0, x1, h), fill=255)
    else: d.rectangle((x0, 0, x1, h), fill=255)
    if cap: d.ellipse((cx - R, cy - R, cx + R, cy + R), fill=255); m = m.filter(ImageFilter.GaussianBlur(1.5))
    m = np.array(m, np.float32) / 255.0
    if cap == 'left': m[:, int(x1) + 1:] = 0          # a hard cut on the far end (the wrist)
    out = arr.copy(); out[:, :, 3] *= m
    if cap:
        ring = Image.new('L', (w, h), 0); d = ImageDraw.Draw(ring)
        d.ellipse((cx - R, cy - R, cx + R, cy + R), outline=255, width=7)
        ring = np.array(ring.filter(ImageFilter.GaussianBlur(0.8)), np.float32) / 255.0
        side = np.zeros((h, w), np.float32)
        if cap == 'right': side[:, int(cx):] = 1
        else: side[:, :int(cx)] = 1
        ring *= side * (arr[:, :, 3] > 40)
        for k in range(3): out[:, :, k] = out[:, :, k] * (1 - ring) + OUTLINE[k] * ring
        out[:, :, 3] = np.maximum(out[:, :, 3], 255 * ring)
    return out

def build_arm(sheet_file, shoulder_x, elbow_x, tips):
    rows = [a for _, _, a in sorted(components(load(sheet_file)), key=lambda t: t[0])]
    assert len(rows) == 3, len(rows)
    arts = dict(zip(POSES, rows))
    A = {'fore': {}, 'hand': {}, 'pivot': {}, 'tip': tips, 'arts': arts}
    ex = elbow_x['fist']; ucy, uR = half(arts['fist'], ex + 40)
    A['upper'] = Piece(cut(arts['fist'], 0, ex, 'right', ex, ucy, int(uR)))      # the sleeve, the same piece for every pose
    A['upper_pivot'] = (shoulder_x, ucy); A['L1'] = ex - shoulder_x
    for p in POSES:
        ex = elbow_x[p]; cy, R = half(arts[p], ex + 40)
        A['fore'][p] = Piece(cut(arts[p], ex, WRIST + 2, 'left', ex, cy, int(R)))  # elbow to wrist
        A['hand'][p] = Piece(cut(arts[p], WRIST - 2, arts[p].shape[1]))            # wrist to fingertips
        A['pivot'][p] = (ex, cy)
    return A

# Near (right) arm: the same cuts Nathan approved in rig test v0.7, now in sheet px.
RIGHT = build_arm(F_RARM, 394, {'point': 673, 'fist': 657, 'rag': 671},
                  {'point': (1228, 122), 'fist': (1030, 487), 'rag': (1030, 790)})
# Far (left) arm: Mara's original sheet, cut the same way.
LEFT = build_arm(F_LARM, 410, {'point': 673, 'fist': 673, 'rag': 673},
                 {'point': (1222, 105), 'fist': (1060, 487), 'rag': (1040, 770)})
ARM = {'near': RIGHT, 'far': LEFT}

def link2(side, pose, sc, s2):
    """Elbow -> the hand's hold point: length and angle off the forearm's line.  s2 stretches only elbow-to-wrist."""
    A = ARM[side]; (ex, cy), (tx, ty) = A['pivot'][pose], A['tip'][pose]
    dx, dy = (WRIST - ex) * sc * s2 + (tx - WRIST) * sc, -(ty - cy) * sc
    return math.hypot(dx, dy), math.atan2(dy, dx)

def solve(side, pose, shoulder, target, sc=0.62, s1=1.15, s2=1.0, bend=1):
    """Angles (a1, a2) that put the hand's hold point on `target`.  bend=+1 keeps the elbow low and back."""
    L1 = ARM[side]['L1'] * sc * s1; r2, phi = link2(side, pose, sc, s2)
    dx, dy = target[0] - shoulder[0], -(target[1] - shoulder[1])
    D = min(max(math.hypot(dx, dy), abs(L1 - r2) + 0.5), L1 + r2 - 0.5)
    base = math.atan2(dy, dx)
    a1 = base - bend * math.acos((L1 * L1 + D * D - r2 * r2) / (2 * L1 * D))
    ex, ey = shoulder[0] + L1 * math.cos(a1), shoulder[1] - L1 * math.sin(a1)
    a2 = math.atan2(-(target[1] - ey), target[0] - ex) - phi
    return math.degrees(a1), math.degrees(a2)

def reach(side, pose, sc=0.62, s1=1.15, s2=1.0):
    return ARM[side]['L1'] * sc * s1 + link2(side, pose, sc, s2)[0]

def draw_arm(dst, side, pose, a1, a2, shoulder, sc=0.62, s1=1.15, s2=1.0):
    """Shoulder piece first, hand piece on top of it at the elbow (Nathan, 2026-12-10)."""
    A = ARM[side]; L1 = A['L1'] * sc * s1
    c1, s1_ = math.cos(math.radians(a1)), math.sin(math.radians(a1)); c2, s2_ = math.cos(math.radians(a2)), math.sin(math.radians(a2))
    elbow = (shoulder[0] + L1 * c1, shoulder[1] - L1 * s1_)
    ex, cy = A['pivot'][pose]; Lf = (WRIST - ex) * sc * s2
    wrist = (elbow[0] + Lf * c2, elbow[1] - Lf * s2_)
    place(dst, A['upper'], A['upper_pivot'], shoulder, a1, sc * s1, sc)
    place(dst, A['fore'][pose], (ex, cy), elbow, a2, sc * s2, sc)
    place(dst, A['hand'][pose], (WRIST, cy), wrist, a2, sc, sc)
    return elbow

def hold_point(side, pose, a1, a2, shoulder, sc=0.62, s1=1.15, s2=1.0):
    A = ARM[side]; L1 = A['L1'] * sc * s1; r2, phi = link2(side, pose, sc, s2)
    ex, ey = shoulder[0] + L1 * math.cos(math.radians(a1)), shoulder[1] - L1 * math.sin(math.radians(a1))
    t = math.radians(a2) + phi
    return (ex + r2 * math.cos(t), ey - r2 * math.sin(t))

# ---------------------------------------------------------------- body
BODY = load(F_BODY)
SQUINT = load(F_SQUINT)
FAR_SC = 0.58                         # the far arm is a touch smaller: it is farther away
NEAR_SHOULDER_B = (418.0, 585.0)      # body px, approved in rig test v0.6
FAR_SHOULDER_B = (770.0, 600.0)       # body px, behind the far side of the chest (the far sleeve stays tucked behind him)
POCKET_TOP_B = 742                    # body px: the apron pocket's top edge
SQUINT_K = 0.03                       # he squints whenever he leans in at least this much (Nathan, 2026-12-10: "As he leans in, he also squints.  that's a replacement of the frame.")

def with_rag(b):
    """A body sprite with a bit of the rag sticking up out of the apron pocket (the rolled folds from the rag arm)."""
    art = RIGHT['arts']['rag'][905:1012, 895:1212]           # the rag's hanging folds, below the fist
    art = np.ascontiguousarray(art[::-1, ::-1])              # turned upside down: the folds stick up out of the pocket
    h, w = art.shape[:2]; s = 0.36; hh = int(h * s)
    M = np.array([[s, 0, 612], [0, s, POCKET_TOP_B + 10 - hh]], np.float32)
    layer = np.zeros_like(b); put(layer, art, M)
    layer[POCKET_TOP_B:, :, :] = 0                            # tucked: nothing shows below the pocket's edge
    a = layer[:, :, 3:4] / 255.0
    pm = b.copy(); pm[:, :, :3] *= pm[:, :, 3:4] / 255.0
    pm = layer + pm * (1 - a)
    al = pm[:, :, 3:4]; pm[:, :, :3] = np.where(al > 0, pm[:, :, :3] / np.maximum(al / 255.0, 1e-6), 0)
    return pm
_BODIES = {}
def body(rag=True, squint=False):
    key = (bool(rag), bool(squint))
    if key not in _BODIES:
        b = SQUINT if squint else BODY
        _BODIES[key] = with_rag(b) if rag else b
    return _BODIES[key]

def lean_matrix(k=0.0, q=1.0):
    """Body px -> canvas px.  k leans him toward the boiler (a skew, so the boots stay planted); q squashes him a little."""
    ox, oy = BODY_AT
    return np.array([[1, -k, ox + k * (FLOOR - oy)], [0, q, FLOOR * (1 - q) + q * oy]], np.float32)

def body_pt(p, k=0.0, q=1.0):
    M = lean_matrix(k, q); return (float(M[0, 0] * p[0] + M[0, 1] * p[1] + M[0, 2]), float(M[1, 0] * p[0] + M[1, 1] * p[1] + M[1, 2]))

# ---------------------------------------------------------------- boiler, wheel, needle, steam
_parts = sorted(components(load(F_BOILER)), key=lambda t: t[1])
BOILER = Piece(_parts[0][2])
_rest = sorted(_parts[1:], key=lambda t: t[0])
WHEEL, STEAM = Piece(_rest[0][2]), Piece(_rest[1][2])
BS = 0.274 * K                                   # boiler art -> canvas, measured off Mara's frames
B_OFF = (169.7 * K, 123.4 * K)
def b2c(p): return (p[0] * BS + B_OFF[0], p[1] * BS + B_OFF[1])
GAUGE = b2c((268, 343)); GAUGE_R = 150 * BS      # glass center and radius
STEM = b2c((222, 660))                           # the valve stem the wheel sits on
STACK = b2c((868, 128))                          # the stack's mouth
WHEEL_R = 33 * K                                 # Mara's wheel radius on the stage
WHEEL_S = WHEEL_R / 193.0
WHEEL_HUB = (1289, 232)
def rim(deg, f=0.86):
    """A point on the wheel's rim; 0 = 3 o'clock, counterclockwise."""
    return (STEM[0] + f * WHEEL_R * math.cos(math.radians(deg)), STEM[1] - f * WHEEL_R * math.sin(math.radians(deg)))

_BASE = None
def boiler_base():
    global _BASE
    if _BASE is None:
        _BASE = new_canvas(); place(_BASE, BOILER, (0, 0), B_OFF, 0, BS, BS)
    return _BASE.copy()

def draw_needle(dst, needle):
    """0 = straight up, + = clockwise, toward the red."""
    R = int(GAUGE_R) + 4; x0, y0 = int(GAUGE[0]) - R, int(GAUGE[1]) - R; gx, gy = GAUGE[0] - x0, GAUGE[1] - y0
    lay = Image.new('RGBA', (2 * R, 2 * R)); d = ImageDraw.Draw(lay)
    a = math.radians(needle); ux, uy = math.sin(a), -math.cos(a); nx, ny = -uy, ux
    tip = (gx + 0.80 * GAUGE_R * ux, gy + 0.80 * GAUGE_R * uy)
    tail = (gx - 0.20 * GAUGE_R * ux, gy - 0.20 * GAUGE_R * uy)
    d.polygon([tip, (tail[0] + nx * 9, tail[1] + ny * 9), (tail[0] - nx * 9, tail[1] - ny * 9)], fill=(52, 32, 22, 255))
    d.ellipse((gx - 21, gy - 21, gx + 21, gy + 21), fill=(96, 58, 18, 255))
    d.ellipse((gx - 16, gy - 16, gx + 16, gy + 16), fill=(214, 160, 46, 255))
    d.ellipse((gx - 10, gy - 12, gx + 2, gy - 2), fill=(250, 220, 130, 255))
    put(dst, np.array(lay).astype(np.float32), np.array([[1, 0, x0], [0, 1, y0]], np.float32))

_STEAM_FLIP = None
def draw_steam(dst, puffs):
    """puffs = [(scale, dx, rise, opacity, flip)], each one Mara's steam puff growing out of the stack's mouth."""
    global _STEAM_FLIP
    for s, dx, rise, op, flip in puffs:
        if op <= 0: continue
        if flip:
            if _STEAM_FLIP is None:
                _STEAM_FLIP = Piece(STEAM.arr[:, ::-1].copy()); _STEAM_FLIP.ox, _STEAM_FLIP.oy = 0, 0
            w = STEAM.arr.shape[1]; px = w - 1 - (1266 - STEAM.ox)
            place(dst, _STEAM_FLIP, (px, 938 - STEAM.oy), (STACK[0] + dx, STACK[1] + 26 - rise), 0, s, s, op)
        else:
            place(dst, STEAM, (1266, 938), (STACK[0] + dx, STACK[1] + 26 - rise), 0, s, s, op)

def draw_boiler(dst, needle=-70.0, wheel=0.0, steam=None):
    dst[:] = boiler_base()
    draw_needle(dst, needle)
    place(dst, WHEEL, WHEEL_HUB, STEM, -wheel, WHEEL_S, WHEEL_S)      # + = clockwise
    if steam:
        if isinstance(steam, tuple): steam = [(steam[0], 0, steam[1], steam[2], False)]
        draw_steam(dst, steam)

# ---------------------------------------------------------------- one frame of the station
def frame(near, far, k=0.0, q=1.0, needle=-70.0, wheel=0.0, steam=None, rag=True, squint=None):
    """near / far = dict(pose=..., angles=(a1, a2)) or dict(pose=..., target=(x, y)); optional s1, s2, bend, fwd.
    fwd = how far (canvas px) the shoulder rolls forward toward the target, as a shoulder does in a long reach."""
    c = new_canvas()
    draw_boiler(c, needle, wheel, steam)
    info = {}
    def do(side, spec, shoulder):
        s1, s2, sc = spec.get('s1', 1.15), spec.get('s2', 1.0), spec.get('sc', FAR_SC if side == 'far' else 0.62)
        if 'target' in spec:
            f = spec.get('fwd', 0.0)
            if f:
                dx, dy = spec['target'][0] - shoulder[0], spec['target'][1] - shoulder[1]; D = math.hypot(dx, dy)
                shoulder = (shoulder[0] + f * dx / D, shoulder[1] + f * dy / D)
            a1, a2 = solve(side, spec['pose'], shoulder, spec['target'], sc, s1, s2, spec.get('bend', 1))
        else: a1, a2 = spec['angles']
        draw_arm(c, side, spec['pose'], a1, a2, shoulder, sc, s1, s2)
        info[side] = dict(angles=(round(a1, 1), round(a2, 1)), hold=tuple(round(v) for v in hold_point(side, spec['pose'], a1, a2, shoulder, sc, s1, s2)), shoulder=tuple(round(v) for v in shoulder))
    if far: do('far', far, body_pt(FAR_SHOULDER_B, k, q))
    put(c, body(rag, k >= SQUINT_K if squint is None else squint), lean_matrix(k, q))
    if near: do('near', near, body_pt(NEAR_SHOULDER_B, k, q))
    return c, info
