"""Gnomish Engineer loop, first pass (Claudia's draft timing, on Mara's markers).  100 frames at 20 fps = 5 seconds.
Mara's markers (animation.json): 25 first tap, 32 second tap, 45 turn valve, 55 regrip, 69 steam release and
pressure drop, 75 lift rag, 81 wipe brow, 96 return rag to pocket."""
import math

import rig as r
N, FPS = 100, 20
G, GR = r.GAUGE, r.GAUGE_R

def ease(u): u = min(1.0, max(0.0, u)); return u * u * (3 - 2 * u)
def lerp(a, b, u): return a + (b - a) * u
def track(keys):
    """Piecewise eased value from (frame, value) keys; holds before the first and after the last."""
    def f(t):
        if t <= keys[0][0]: return keys[0][1]
        for (t0, v0), (t1, v1) in zip(keys, keys[1:]):
            if t <= t1: return v0 if t1 == t0 else lerp(v0, v1, ease((t - t0) / (t1 - t0)))
        return keys[-1][1]
    return f
def bump(t, c, w): u = (t - c) / w; return math.cos(u * math.pi / 2) ** 2 if abs(u) < 1 else 0.0
def arc(t, t0, t1): return math.sin(math.pi * (t - t0) / (t1 - t0)) if t0 < t < t1 else 0.0

# ---- body
K_ = track([(0, 0), (16, 0), (23, .08), (36, .08), (44, .15), (69, .15), (77, 0), (100, 0)])
def lean(t): return K_(t) + .010 * bump(t, 25, 2.5) + .010 * bump(t, 32, 2.5)            # a small nod into each tap
Q_ = track([(0, 1), (36, 1), (44, .97), (69, .97), (77, 1), (100, 1)])
def squash(t): return Q_(t) + .004 * math.sin(2 * math.pi * t / 50.0)                     # breathing, two breaths a loop
def squint(t): return lean(t) >= r.SQUINT_K
def rag_in_pocket(t): return not (75 <= t < 96)

# ---- boiler
NEEDLE_ = track([(0, -62), (5, -62), (24, 38), (45, 52), (68, 52), (69, 50), (77, -72), (81, -57), (85, -62), (100, -62)])
def _tap(t, T): return 3.5 * math.exp(-(t - T) / 1.6) * math.cos(math.pi * (t - T)) if 0 <= t - T <= 5 else 0.0
def needle(t):                                                                         # it jumps when he taps the glass, and trembles at the top
    return NEEDLE_(t) + (1.5 * math.sin(t * 2.4) if 45 <= t <= 68 else 0.0) + _tap(t, 25) + _tap(t, 32)
WHEEL_ = track([(0, 0), (45, 0), (54, 90), (59, 90), (68, 180), (70, 180), (75, 105), (88, 0), (100, 0)])   # opened two quarter turns, then closed again
def steam(t):
    out = []
    for t0, life, s0, s1, dx, rise, flip in ((69, 22, .16, .56, 0, 150, False), (73, 20, .14, .46, -22, 125, True), (78, 16, .12, .38, 14, 100, False)):
        u = (t - t0) / life
        if 0 <= u <= 1:
            op = min(1.0, u * 5) * min(1.0, (1 - u) * 2.5)
            out.append((lerp(s0, s1, ease(u) * .6 + u * .4), dx * u, rise * u, op, flip))
    return out

# ---- far arm (his left): the hand stays on the wheel's rim the whole loop
FAR_TH = track([(0, 150), (36, 150), (44, 60), (45, 60), (54, -30), (55, -30), (58, 60), (59, 60), (68, -30), (70, -30), (75, 45), (88, 150), (100, 150)])
GRIP_F = track([(0, .86), (36, .86), (44, .92), (70, .92), (88, .86), (100, .86)])
def far_f(t): return GRIP_F(t) + .22 * arc(t, 36, 44) + .28 * arc(t, 55, 58)              # lifts off the rim to regrip
FAR_S2 = track([(0, 1.0), (40, 1.0), (45, 1.2), (74, 1.2), (80, 1.0), (100, 1.0)])           # a little stretch at the bottom of the turn
# ---- near arm (his right)
NEAR_TH = track([(44, 200), (45, 200), (54, 110), (55, 110), (58, 200), (59, 200), (68, 110)])
def near_f(t): return .92 + .28 * arc(t, 55, 58)
BACK = track([(23, 45), (25, 0), (28, 36), (30, 36), (32, 0), (35, 30), (36, 30)])      # fingertip's distance off the glass
NORMAL = dict(s1=1.15, s2=1.0, fwd=0.0); REACH = dict(s1=1.25, s2=1.3, fwd=55.0)
TAP_AT = (G[0] - .60 * GR, G[1] - .02 * GR)

def _solved(pose, sh, target, p):
    dx, dy = target[0] - sh[0], target[1] - sh[1]; D = math.hypot(dx, dy) or 1.0
    off = (p['fwd'] * dx / D, p['fwd'] * dy / D)
    a = r.solve('near', pose, (sh[0] + off[0], sh[1] + off[1]), target, .62, p['s1'], p['s2'])
    return dict(pose=pose, a=a, p=p, off=off)
def P_rest(t, sh): return dict(pose='fist', a=(-95, -75), p=NORMAL, off=(0, 0))
def P_poke(back):
    def f(t, sh):
        b = back(t) if callable(back) else back
        return _solved('point', sh, (TAP_AT[0] - b, TAP_AT[1] + .12 * b), NORMAL)
    return f
def P_grip(t, sh): return _solved('fist', sh, r.rim(NEAR_TH(t), near_f(t)), REACH)
def P_pocket(pose): return lambda t, sh: dict(pose=pose, a=(-105, -5), p=NORMAL, off=(0, 0))
def P_brow(t, sh):
    w = math.sin(2 * math.pi * 2 * (t - 81) / 11.0) if 81 <= t <= 92 else 0.0
    return dict(pose='rag', a=(15 + 6 * w, 105 + 15 * w), p=NORMAL, off=(0, 0))
# (from, to, pose at `from`, pose at `to`, the frame the hand art swaps on)
NEAR_SEGS = [(0, 16, P_rest, P_rest, None), (16, 23, P_rest, P_poke(45), 20), (23, 36, P_poke(BACK), P_poke(BACK), None),
             (36, 44, P_poke(30), P_grip, 40), (44, 69, P_grip, P_grip, None), (69, 75, P_grip, P_pocket('fist'), None),
             (75, 81, P_pocket('rag'), P_brow, None), (81, 92, P_brow, P_brow, None), (92, 96, P_brow, P_pocket('rag'), None),
             (96, 100, P_pocket('fist'), P_rest, None)]
def near_pose(t, sh):
    for t0, t1, A, B, swap in NEAR_SEGS:
        if t0 <= t < t1 or (t1 == N and t == N):
            a, b = A(t, sh), B(t, sh); u = ease((t - t0) / (t1 - t0))
            pose = a['pose'] if (swap is None or t < swap) else b['pose']
            return dict(pose=pose, a=(lerp(a['a'][0], b['a'][0], u), lerp(a['a'][1], b['a'][1], u)),
                        s1=lerp(a['p']['s1'], b['p']['s1'], u), s2=lerp(a['p']['s2'], b['p']['s2'], u),
                        off=(lerp(a['off'][0], b['off'][0], u), lerp(a['off'][1], b['off'][1], u)))
    raise ValueError(t)

def render(t, report=None):
    """One frame, as a premultiplied canvas."""
    t = t % N; k, q = lean(t), squash(t)
    c = r.new_canvas(); r.draw_boiler(c, needle(t), WHEEL_(t), steam(t))
    fs = r.body_pt(r.FAR_SHOULDER_B, k, q); ft = r.rim(FAR_TH(t), far_f(t))
    fs2 = FAR_S2(t)
    fa = r.solve('far', 'fist', fs, ft, r.FAR_SC, 1.15, fs2)
    r.draw_arm(c, 'far', 'fist', fa[0], fa[1], fs, r.FAR_SC, 1.15, fs2)
    r.put(c, r.body(rag_in_pocket(t), squint(t)), r.lean_matrix(k, q))
    ns = r.body_pt(r.NEAR_SHOULDER_B, k, q); n = near_pose(t, ns); ns2 = (ns[0] + n['off'][0], ns[1] + n['off'][1])
    r.draw_arm(c, 'near', n['pose'], n['a'][0], n['a'][1], ns2, .62, n['s1'], n['s2'])
    if report is not None:
        fh = r.hold_point('far', 'fist', fa[0], fa[1], fs, r.FAR_SC, 1.15, fs2)
        nh = r.hold_point('near', n['pose'], n['a'][0], n['a'][1], ns2, .62, n['s1'], n['s2']); nt = r.rim(NEAR_TH(t), near_f(t))
        report.append(dict(t=t, k=round(k, 3), squint=squint(t), near=n['pose'], near_a=(round(n['a'][0], 1), round(n['a'][1], 1)),
                           far_gap=round(math.hypot(fh[0] - ft[0], fh[1] - ft[1]), 1), near_gap=round(math.hypot(nh[0] - nt[0], nh[1] - nt[1]), 1) if 44 <= t <= 68 else None, wheel=round(WHEEL_(t), 1), needle=round(needle(t), 1)))
    return c

BEATS = [(0, 'pressure rising'), (19, 'leans in, squints'), (25, 'tap, tap'), (37, 'hands to the wheel'), (45, 'opens the valve'),
         (55, 'regrip'), (59, 'opens the valve'), (69, 'steam out, needle drops'), (75, 'grabs the rag'), (81, 'wipes his brow, closes the valve'), (93, 'rag back in the pocket')]
def beat(t):
    name = BEATS[0][1]
    for f, n in BEATS:
        if t >= f: name = n
    return name
