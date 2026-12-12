// Bortho at game size on the real Shop Floor (floor test, 2026-12-11).  Cloud only.  Run from the repo root after
// baking tools/out/bortho-floor/loop-240.webp:  NODE_PATH=$(npm root -g) node tools/mocks/bortho_rig/floor_test.js <heightCqh>
// Puts the loop in slot 10 beside a full crew and records 8 seconds per layout (needs ffmpeg).
const path = require('path'), fs = require('fs'), { execFileSync } = require('child_process');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '../../..'), OUT = path.join(ROOT, 'tools/out/bortho-floor');
const URL = 'file://' + path.join(ROOT, 'index.html'), SLOT = 10, H = parseFloat(process.argv[2] || '25.6');
const LAYOUTS = [['desktop', { width: 1400, height: 900 }, false, 1], ['phone', { width: 390, height: 844 }, true, 3]];
(async () => {
  const browser = await chromium.launch();
  for (const [name, viewport, touch, dpr] of LAYOUTS) {
    const ctx = await browser.newContext({ viewport, hasTouch: touch, isMobile: touch, deviceScaleFactor: dpr });
    const page = await ctx.newPage();
    await page.goto(URL); await page.waitForTimeout(500);
    await page.addStyleTag({ content: '#toast { display: none !important; }' });
    await page.evaluate(() => {
      const s = GW.game.s;
      Object.assign(s.producers, { tiny: 92, tinier: 71, warrior: 64, cloner: 58, matryoshka: 55, wizard: 50, engineer: 40 });
      s.cogsSeen = 1e10; s.cogs = 2e10; if (s.mega) s.mega.owned = true; else s.mega = { owned: true, food: 3 };
    });
    await page.click('[data-view="floor"]'); await page.waitForTimeout(900);
    await page.evaluate(([src, slot, h]) => {
      const st = document.querySelectorAll('#floor .station')[slot], pl = document.querySelectorAll('#floor .plate')[slot];
      const sc = window.matchMedia('(max-width: 720px)').matches ? 0.5 : 1; st.className = 'station'; st.innerHTML = '';
      const w = document.createElement('span'); w.className = 'part'; w.style.height = (h * sc) + 'cqh';
      const im = document.createElement('img'); im.className = 'f-static'; im.src = src; w.appendChild(im); st.appendChild(w);
      pl.textContent = 'Bortho ×12'; pl.classList.remove('locked');
    }, ['file://' + path.join(OUT, 'loop-240.webp'), SLOT, H]);
    await page.waitForTimeout(600);
    const box = await page.locator('#floor').boundingBox();
    await page.screenshot({ path: path.join(OUT, `loop-still-${name}.png`), clip: box });
    const dir = path.join(OUT, 'cast-' + name); fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir);
    const cdp = await ctx.newCDPSession(page), stamps = []; let n = 0;
    cdp.on('Page.screencastFrame', async f => {
      fs.writeFileSync(path.join(dir, `c${String(n++).padStart(4, '0')}.jpg`), Buffer.from(f.data, 'base64'));
      stamps.push(f.metadata.timestamp);
      try { await cdp.send('Page.screencastFrameAck', { sessionId: f.sessionId }); } catch (e) {}
    });
    await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 92, everyNthFrame: 1 });
    await page.waitForTimeout(8500);
    await cdp.send('Page.stopScreencast'); await ctx.close();
    let list = '';
    for (let i = 0; i < stamps.length; i++) list += `file 'c${String(i).padStart(4, '0')}.jpg'\n` + (i < stamps.length - 1 ? `duration ${(stamps[i + 1] - stamps[i]).toFixed(4)}\n` : '');
    fs.writeFileSync(path.join(dir, 'list.txt'), list);
    const crop = `crop=${Math.round(box.width)}:${Math.round(box.height)}:${Math.round(box.x)}:${Math.round(box.y)}`;
    const vf = touch ? `${crop},scale=iw*2:ih*2:flags=lanczos,fps=30` : `${crop},scale=iw*2:ih*2:flags=lanczos,fps=30`;
    const mp4 = path.join(OUT, `bortho-floor-test-v0.2-${name}.mp4`);
    execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', path.join(dir, 'list.txt'), '-t', '8',
      '-vf', vf, '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '18', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', mp4]);
    console.log(name, stamps.length, 'frames ->', path.relative(ROOT, mp4));
  }
  await browser.close();
})();
