"""Pressure Spike: the game's sound effects (Claudia, 2026-12-11).  Cloud only.  Run from the repo root:
    python3 tools/mocks/pressure_spike/sfx.py
From art-masters/sfx/pressure-spike/: the vent whistle (vent_b, Claudia's pick: the quickest start), Nathan's four miss
crashes (the first three bangs of loud_banging and the pan drop, 0.43 s each), and his blowout (the fourth, massive bang).
Each is trimmed to its first sound, faded, set to the same peak, and written as an mp3 to tools/out/pressure-spike/sfx/."""
import os, subprocess
import numpy as np

SR = 48000; SRC = 'art-masters/sfx/pressure-spike/'; OUT = 'tools/out/pressure-spike/sfx'
PEAK = {'vent': 0.70, 'miss': 0.55, 'blowout': 0.80}     # misses stay a little under the song, the blowout and vent over it

def dec(n):
    return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', SRC + n, '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32).reshape(-1, 2).copy()

def first_sound(a, db=-30):
    env = np.abs(a).max(1); i = np.argmax(env > env.max() * 10 ** (db / 20)); return max(0, i - int(0.004 * SR))

def cut(a, t0, dur, fade):
    s = a[int(t0 * SR):int((t0 + dur) * SR)].copy(); n = int(fade * SR); s[-n:] *= np.linspace(1, 0, n)[:, None] ** 2
    m = int(0.004 * SR); s[:m] *= np.linspace(0, 1, m)[:, None]; return s

def save(name, a, peak):
    import wave
    a = a * (peak / np.abs(a).max()); p = f'/tmp/_sfx_{name}.wav'; w = wave.open(p, 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((np.clip(a, -1, 1) * 32767).astype(np.int16).tobytes()); w.close()
    out = f'{OUT}/{name}.mp3'; subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', p, '-c:a', 'libmp3lame', '-b:a', '128k', out], check=True)
    print(out, f'{len(a) / SR:.2f} s', os.path.getsize(out) // 1024, 'KB')

if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    v = dec('vent_b.mp3'); i = first_sound(v); v = v[i:]; n = int(0.4 * SR); v[-n:] *= np.linspace(1, 0, n)[:, None] ** 2; save('vent', v, PEAK['vent'])
    bang, pan = dec('loud_banging.mp3'), dec('pan_drop.mp3')
    for k, (src, t) in enumerate([(bang, 1.25), (bang, 1.93), (bang, 2.83), (pan, 3.05)], 1):
        save(f'miss_{k}', cut(src, t - 0.01, 0.43, 0.25), PEAK['miss'])
    save('blowout', cut(bang, 4.98, 3.46, 0.9), PEAK['blowout'])
