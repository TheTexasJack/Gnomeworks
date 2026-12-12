# Bortho's loop timeline (v0.1): 3.5 s at 10 fps, stepped (Nathan: "he should jitter and jerk like a clockwork
# should").  Every frame is a held pose; snaps overshoot a little and buzz for a frame or two.
import math
import rig

FPS, SECONDS = 10, 3.5
N = round(FPS * SECONDS)
REST = rig.REST

def frame(i):
    t = i / FPS
    p = dict(REST)
    buzz = lambda k: ((3, -2) if k % 2 == 0 else (-3, 1))
    # 1. the key winds in four quarter-turn clicks, a shudder on each (0.3 to 1.1 s)
    clicks = [0.3, 0.5, 0.7, 0.9]   # four clicks: 45, 90, 135, 180 (which looks like 0)
    done = sum(1 for c in clicks if t >= c)
    p['key_turn'] = done * 45   # each click is a quarter of the 180 cycle: 0, 45, 90, 135, then 0 again
    if any(abs(t - c) < 0.05 for c in clicks):
        p['shudder'] = buzz(i)
    # 2. the cog pops into his hand and goes up in ticks, one joint at a time (1.1 to 1.7 s)
    lift = dict(near_target=(215, 60), near_hand='grip', near_hand_ang=-80, cog=(320, -95))
    if 1.1 <= t < 1.3:      # shoulder first: the arm swings up, elbow still bent, the cog in hand
        p.update(near=(-30, 60, 40), near_hand='grip')
        p['cog_hand'] = True
    elif 1.3 <= t < 1.5:    # then the elbow: the forearm telescopes up (the spring shows)
        p.update(lift); p.pop('near', None); p['near_target'] = (200, 160)
        p['cog'] = None; p['cog_hand'] = True
    elif 1.5 <= t < 1.8:    # overhead, with a wind-up dip and a buzz
        p.update(lift); p.pop('near', None)
        if t >= 1.65:
            p['near_target'] = (215, 90); p['cog'] = (320, -65); p['shudder'] = buzz(i)
    # 3. the toss snaps; the cog arcs into the funnel (1.8 to 2.3 s)
    toss = dict(near_target=(330, -40), near_hand='open', near_hand_ang=-60)
    if 1.8 <= t < 2.0:
        p.update(toss); p.pop('near', None)
    if 1.8 <= t < 2.3:
        p['cog_fly'] = (t - 1.8) / 0.5
    # 4. the 360: the arm keeps going, held straight, 45 degrees a tick (2.0 to 2.8 s), then snaps back
    if 2.0 <= t < 2.8:
        k = round((t - 2.0) * FPS)          # 0..7
        a = -70 + 45 * (k + 1)
        p.pop('near_target', None); p['near'] = (a, a, a); p['near_hand'] = 'open'
    if 2.8 <= t < 3.0:
        p['near'] = (REST['near'][0] + 6, REST['near'][1] + 6, REST['near'][2])   # overshoot
        p['shudder'] = buzz(i)
    # 5. clunk: the puff and the eye flash (2.3 to 2.9 s)
    if 2.3 <= t < 2.9:
        p['puff'] = min(1.0, (t - 2.3) / 0.6 + 0.15)
        p['lit'] = t < 2.7
    return p

def render(i):
    p = frame(i)
    fly = p.pop('cog_fly', None)
    hand = p.pop('cog_hand', False)
    img, j, m = rig.render(p)
    if hand or fly is not None:
        from PIL import Image
        if fly is not None:
            # from the toss hand to the funnel mouth, a high arc, turning as it goes
            _, j0, m0 = rig.render(dict(REST, near_target=(330, -40), near_hand='open', near_hand_ang=-60))
            hx, hy = j0['near'][-1]; fx, fy = m0['funnel']
            x = hx + (fx - hx) * fly; y = hy + (fy - hy) * fly - 220 * 4 * fly * (1 - fly)
            s = 330 if fly < 0.85 else round(330 * (1 - (fly - 0.85) / 0.15 * 0.5))
            c = rig.COG.resize((s, s), Image.LANCZOS).rotate(-200 * fly, resample=Image.BICUBIC)
            if fly < 0.97:
                img.alpha_composite(c, (round(x - s / 2), round(y - s / 2)))
        else:
            hx, hy = j['near'][-1]
            c = rig.COG.resize((330, 330), Image.LANCZOS)
            img.alpha_composite(c, (round(hx - 165), round(hy - 260)))
    return img
