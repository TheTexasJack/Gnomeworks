# Bortho's loop preview (v0.1): every frame from anim.py, cropped to one box, as an animated WebP and an mp4.
# Cloud only.  Run from the repo root:  python3 tools/mocks/bortho_rig/make_loop.py [outdir]
import sys, os, subprocess
sys.path.insert(0, __file__.rsplit('/', 1)[0])
import anim
from PIL import Image
VERSION = 'v0.2'
out = sys.argv[1] if len(sys.argv) > 1 else 'tools/out'
frames = [anim.render(i) for i in range(anim.N)]
box = None
for f in frames:
    b = f.getchannel('A').getbbox()
    box = b if box is None else (min(box[0], b[0]), min(box[1], b[1]), max(box[2], b[2]), max(box[3], b[3]))
H = 540
tiles = []
for f in frames:
    c = f.crop(box); bg = Image.new('RGBA', c.size, (52, 40, 30, 255)); bg.alpha_composite(c)
    tiles.append(bg.convert('RGB').resize((round(c.width * H / c.height) // 2 * 2, H), Image.LANCZOS))
webp = os.path.join(out, 'bortho-loop-' + VERSION + '.webp')
tiles[0].save(webp, save_all=True, append_images=tiles[1:], duration=1000 // anim.FPS, loop=0, quality=85)
d = os.path.join(out, 'bortho-loop-frames'); os.makedirs(d, exist_ok=True)
for i, t in enumerate(tiles): t.save(os.path.join(d, 'f%03d.png' % i))
mp4 = os.path.join(out, 'bortho-loop-' + VERSION + '.mp4')
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-framerate', str(anim.FPS), '-i', os.path.join(d, 'f%03d.png'),
    '-vf', 'loop=2:%d:0,fps=30' % anim.N, '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '18', '-pix_fmt', 'yuv420p', mp4], check=True)
print(webp, mp4, len(tiles), box)
