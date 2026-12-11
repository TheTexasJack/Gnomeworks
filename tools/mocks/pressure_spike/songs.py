"""Pressure Spike: the game's song files and draft charts (Claudia, 2026-12-11).  Cloud only.  Run from the repo root:
    python3 tools/mocks/pressure_spike/songs.py [toot.mp3]     (the pick: art-masters/sfx/pressure-spike/toot_c.mp3)
For each master in art-masters/pressure-spike/songs/: beat 1 is moved to exactly 2.0 s (the count-in toots sit on the 4
beats before it, at 0.0, 0.5, 1.0, and 1.5 s, when a toot file is given), the song is trimmed to 8 bars plus 2 beats of
ring-out with a fade, evened out to the same loudness, and written as a small mp3 with a draft chart (JSON) beside it, to
tools/out/pressure-spike/.  Needs ffmpeg."""
import json, os, random, subprocess, sys
import numpy as np

VERSION = 'v0.1'
SRC, OUT = 'art-masters/pressure-spike/songs', 'tools/out/pressure-spike'
SR, BPM, LEAD = 48000, 120.0, 2.0          # beat 1 lands at LEAD seconds in the game file
BEAT = 60 / BPM
BARS, RING = 8, 2                          # 8 bars of arrows, then 2 beats of ring-out with a fade
TARGET_LUFS = -16.0
TOOT_PEAK = 0.45                           # the count-in toots' peak level against the -16 LUFS song
# Measured first beats (tools in the 2026-12-11 intake: 120.0 BPM, about 3 ms off on average)
FIRST = {'song_1_flute': 0.4391, 'song_2_folk': 0.4395, 'song_3_disco': 0.4434, 'song_4_breakdance': 0.4368, 'song_5_conspiracy': 0.4386}
SEEDS = {'song_1_flute': 11, 'song_2_folk': 22, 'song_3_disco': 33, 'song_4_breakdance': 44, 'song_5_conspiracy': 55}

def decode(path):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, 2).copy()

def lufs(a):
    p = '/tmp/_ps_lufs.wav'; write_wav(p, a)
    err = subprocess.run(['ffmpeg', '-nostats', '-i', p, '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr
    return float([l for l in err.splitlines() if l.strip().startswith('I:')][-1].split()[1])

def write_wav(path, a):
    import wave
    w = wave.open(path, 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((np.clip(a, -1, 1) * 32767).astype(np.int16).tobytes()); w.close()

def chart(name):
    """Draft: one arrow per beat for 8 bars, a rest at the end of each 2-bar phrase, a two-arrow jump on the first beat
    of bars 3 and 7; never the same lane three times in a row."""
    rnd = random.Random(SEEDS[name]); notes, last = [], []
    for b in range(BARS * 4):
        if b % 8 == 7: continue
        if b in (8, 24):
            notes.append({'beat': b, 'lanes': [0, 3] if b == 8 else [1, 2]}); last = []; continue
        options = [l for l in range(4) if not (len(last) >= 2 and last[-1] == last[-2] == l)]
        l = rnd.choice(options); notes.append({'beat': b, 'lanes': [l]}); last.append(l)
    return {'version': VERSION, 'song': name, 'bpm': BPM, 'firstBeat': LEAD, 'beats': BARS * 4,
            'arrows': sum(len(n['lanes']) for n in notes), 'notes': notes}

if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    toot = decode(sys.argv[1]) if len(sys.argv) > 1 else None
    if toot is not None: toot *= TOOT_PEAK / np.abs(toot).max()
    for f in sorted(os.listdir(SRC)):
        name = f[:-4]; a = decode(os.path.join(SRC, f)); first = FIRST[name]
        pad = int(round((LEAD - first) * SR)); a = np.vstack([np.zeros((pad, 2), np.float32), a])
        end = int(round((LEAD + (BARS * 4 + RING) * BEAT) * SR)); a = a[:end]
        if len(a) < end: a = np.vstack([a, np.zeros((end - len(a), 2), np.float32)])
        fade = int(RING * BEAT * SR); a[-fade:] *= np.linspace(1, 0, fade)[:, None] ** 2
        song = a[int(LEAD * SR):int((LEAD + BARS * 4 * BEAT) * SR)]
        a *= 10 ** ((TARGET_LUFS - lufs(song)) / 20)
        if toot is not None:
            for k in range(4):
                s = int(k * BEAT * SR); n = min(len(toot), int(LEAD * SR) - s); a[s:s + n] += toot[:n]
        peak = np.abs(a).max()
        if peak > 0.94: a *= 0.94 / peak
        wav = f'/tmp/_ps_{name}.wav'; write_wav(wav, a)
        mp3 = f'{OUT}/{name}.mp3'
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', wav, '-c:a', 'libmp3lame', '-b:a', '112k', mp3], check=True)
        c = chart(name); json.dump(c, open(f'{OUT}/{name}.json', 'w'), indent=1)
        print(f'{name}: {len(a) / SR:.2f} s, {os.path.getsize(mp3) // 1024} KB, {c["arrows"]} arrows, final level {lufs(a[int(LEAD * SR):int((LEAD + BARS * 4 * BEAT) * SR)]):.1f} LUFS')
