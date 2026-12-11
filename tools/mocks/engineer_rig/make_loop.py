"""The Engineer's loop as an animated WebP (5 seconds, 20 frames a second).  Run from the repo root:
    python3 tools/mocks/engineer_rig/make_loop.py [out.webp]
Default out: tools/out/engineer-loop-<VERSION>.webp.  v0.1 is the loop Nathan accepted on 2026-12-10.
Takes about a minute.  The timeline is in anim.py."""
import os
import sys

from PIL import Image, ImageDraw, ImageFont

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import anim
import rig as r

VERSION = 'v0.1'
BG = (70, 50, 35)
FB = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'; FR = '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'

def frame_image(t, size=(960, 816)):
    return r.to_image(anim.render(t), BG).resize(size, Image.LANCZOS)

if __name__ == '__main__':
    out = sys.argv[1] if len(sys.argv) > 1 else f'tools/out/engineer-loop-{VERSION}.webp'
    f1 = ImageFont.truetype(FB, 20); f2 = ImageFont.truetype(FR, 16); f3 = ImageFont.truetype(FB, 17)
    W, H, HEAD = 840, 714, 58
    frames = []
    for t in range(anim.N):
        im = frame_image(t).resize((W, H), Image.LANCZOS)
        fr = Image.new('RGB', (W, H + HEAD), (24, 16, 10)); fr.paste(im, (0, HEAD)); d = ImageDraw.Draw(fr)
        d.text((14, 6), f'Gnomish Engineer, loop {VERSION}', font=f1, fill=(255, 232, 130))
        d.text((14, 33), "5 seconds at 20 frames a second.  First-pass timing, on Mara's markers.", font=f2, fill=(230, 214, 180))
        b = anim.beat(t); w = d.textlength(b, font=f3)
        d.rectangle((10, HEAD + H - 40, 10 + w + 16, HEAD + H - 10), fill=(24, 16, 10)); d.text((18, HEAD + H - 36), b, font=f3, fill=(255, 232, 130))
        n = f'frame {t:02d}'; w2 = d.textlength(n, font=f2)
        d.rectangle((W - w2 - 26, HEAD + H - 38, W - 10, HEAD + H - 12), fill=(24, 16, 10)); d.text((W - w2 - 18, HEAD + H - 35), n, font=f2, fill=(230, 214, 180))
        frames.append(fr)
    os.makedirs(os.path.dirname(out) or '.', exist_ok=True)
    frames[0].save(out, save_all=True, append_images=frames[1:], duration=50, loop=0, quality=80, method=4)
    print(out, os.path.getsize(out) // 1024, 'KB', frames[0].size)
