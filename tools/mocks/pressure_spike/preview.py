"""Pressure Spike preview clip (Claudia, 2026-12-11).  Cloud only.  Run from the repo root after songs.py:
    python3 tools/mocks/pressure_spike/preview.py [song_name]
A perfect autoplay of one song on the approved desktop layout (mock v0.2): its chart scrolling up the lanes (2 seconds from
the bottom to the targets), a steam puff and "Steamy!" on each hit, the gauge falling as it vents, and the vent whistle
(tools/out/pressure-spike/sfx/vent.mp3, from sfx.py) on the final beat with "VENTED!".  Draft numbers:
pressure starts at 70%, creeps up 1.5% a second, drops 2.8% a hit.  Writes tools/out/pressure-spike-preview-<VERSION>-<song>.mp4."""
import json, os, subprocess, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import mock

VERSION = 'v0.2'
S = 0.6; W, H = int(1600 * S), int(900 * S); FPS = 30
TROUPE = {'song_1_flute': 'troupe_1_flute_crew.png', 'song_2_folk': 'troupe_2_jug_band.png', 'song_3_disco': 'troupe_3_disco.png',
          'song_4_breakdance': 'troupe_4_breakdance.png', 'song_5_conspiracy': 'troupe_5_conspiracy.png'}
FB = '/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf'

def steam_sprite(h):
    import cv2
    a = np.array(Image.open(mock.BOILER).convert('RGBA'))
    n, lab, st, _ = cv2.connectedComponentsWithStats((a[:, :, 3] > 20).astype(np.uint8), 8)
    i = max(range(1, n), key=lambda k: st[k, 1] if st[k, 0] > 1100 else -1)   # the lower right piece: the puff
    x, y, w, hh = st[i, :4]; im = Image.fromarray(a[y:y + hh, x:x + w]); return im.resize((round(w * h / hh), h), Image.LANCZOS)

def main(song):
    c = json.load(open(f'tools/out/pressure-spike/{song}.json'))
    base = Image.open(mock.M + 'stage_wide.png').convert('RGBA').resize((1600, 900), Image.LANCZOS)
    t = Image.open(mock.M + TROUPE[song]).convert('RGBA'); b = mock.troupe_box(t); t = t.crop((b[0], b[1], b[2] + 1, b[3] + 1))
    tw = 860; th = round(t.height * tw / t.width); base.alpha_composite(t.resize((tw, th), Image.LANCZOS), (800 - tw // 2, 815 - th))
    xs, lw = mock.lanes(base, 800 - 300, 600, 88, 900, gap=18); asz = round(lw * 0.82); ty = 150
    for (name, col), x in zip(mock.LANES, xs): base.alpha_composite(mock.arrow(asz, name, col, target=True), (round(x - asz / 2), ty - asz // 2))
    d = ImageDraw.Draw(base); f = ImageFont.truetype(FB, 19); txt = 'PRESSURE SPIKE'; d.text((808 - d.textlength(txt, font=f) / 2, 45 - 12), txt, font=f, fill=(70, 40, 14))
    base = base.resize((W, H), Image.LANCZOS)
    xs = [x * S for x in xs]; ty *= S; a2 = round(asz * S)
    spr = [mock.arrow(a2, n, col) for n, col in mock.LANES]
    flash = [Image.blend(Image.new('RGBA', s.size, (0, 0, 0, 0)), s, 1.0) for s in spr]
    gs = round(200 * S)
    puff = steam_sprite(round(asz * S * 0.9))
    fj = ImageFont.truetype(FB, round(a2 * 0.42)); fn = ImageFont.truetype(FB, round(a2 * 0.9))
    notes = [(c['firstBeat'] + n['beat'] * 60 / c['bpm'], l) for n in c['notes'] for l in n['lanes']]
    hit_times = sorted(set(T for T, _ in notes))
    speed = (H - ty) / 2.0
    t_end = c['firstBeat'] + c['beats'] * 60 / c['bpm']; dur = t_end + 2.6
    fv = ImageFont.truetype(FB, round(a2 * 1.1))
    os.makedirs('/tmp/ps_frames', exist_ok=True)
    for i in range(int(dur * FPS)):
        tt = i / FPS; fr = base.copy(); d = ImageDraw.Draw(fr)
        hits = [T for T in hit_times if T <= tt]
        p = min(0.97, max(0.05, 0.70 + 0.015 * max(0.0, tt - c['firstBeat']) - 0.028 * len(hits)))
        g = mock.gauge(gs * 2, -100 + p * 175).resize((gs, gs), Image.LANCZOS) if i % 2 == 0 or i == 0 else g
        fr.alpha_composite(g, (round(188 * S - gs / 2), round(250 * S - gs / 2)))
        for T, l in notes:
            y = ty + (T - tt) * speed
            if tt < T and y < H + a2: fr.alpha_composite(spr[l], (round(xs[l] - a2 / 2), round(y - a2 / 2)))
            elif 0 <= tt - T < 0.12: fr.alpha_composite(flash[l], (round(xs[l] - a2 / 2), round(ty - a2 / 2)))
            if 0 <= tt - T < 0.5:
                u = (tt - T) / 0.5; pf = puff.copy(); pf.putalpha(Image.fromarray((np.array(pf.getchannel('A')) * (1 - u)).astype(np.uint8)))
                fr.alpha_composite(pf, (round(xs[l] - pf.width / 2), round(ty - pf.height / 2 - u * 40)))
        if hits and tt - hits[-1] < 0.4:
            j = f'Steamy!  x{len(hits)}'; jw = d.textlength(j, font=fj); y0 = ty + a2 * 0.72
            d.text((W / 2 - jw / 2 + 2, y0 + 2), j, font=fj, fill=(0, 0, 0)); d.text((W / 2 - jw / 2, y0), j, font=fj, fill=(255, 226, 120))
        if tt < c['firstBeat']:
            k = 4 - int(tt / (60 / c['bpm'])); s = str(k) if k >= 1 else ''
            d.text((W / 2 - d.textlength(s, font=fn) / 2, H * 0.42), s, font=fn, fill=(255, 226, 120), stroke_width=3, stroke_fill=(40, 24, 10))
        if tt >= t_end:
            v = 'VENTED!'; vw = d.textlength(v, font=fv)
            d.text((W / 2 - vw / 2, H * 0.40), v, font=fv, fill=(255, 226, 120), stroke_width=4, stroke_fill=(40, 24, 10))
        lab = f'Pressure Spike preview {VERSION}, {song}, perfect play'; hf = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 14)
        d.rectangle((6, H - 26, 6 + d.textlength(lab, font=hf) + 12, H - 6), fill=(24, 16, 10)); d.text((12, H - 24), lab, font=hf, fill=(255, 232, 130))
        fr.convert('RGB').save(f'/tmp/ps_frames/f{i:05d}.jpg', quality=90)
    out = f'tools/out/pressure-spike-preview-{VERSION}-{song}.mp4'
    ms = int(t_end * 1000)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-framerate', str(FPS), '-i', '/tmp/ps_frames/f%05d.jpg', '-i', f'tools/out/pressure-spike/{song}.mp3',
                    '-i', 'tools/out/pressure-spike/sfx/vent.mp3', '-filter_complex', f'[2:a]adelay={ms}|{ms}[v];[1:a][v]amix=inputs=2:duration=longest:normalize=0[a]',
                    '-map', '0:v', '-map', '[a]', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '20', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '160k',
                    '-t', f'{dur:.2f}', '-movflags', '+faststart', out], check=True)
    print(out, os.path.getsize(out) // 1024, 'KB')

if __name__ == '__main__':
    main(sys.argv[1] if len(sys.argv) > 1 else 'song_1_flute')
