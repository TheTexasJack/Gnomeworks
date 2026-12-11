// The Engineer at game size on the real Shop Floor (floor test v0.1, 2026-12-11).  Cloud only.
// Run from the repo root after bake_floor.py:  NODE_PATH=$(npm root -g) node tools/mocks/engineer_rig/floor_test.js
// Loads the game with every gnome type and the Megagnome (counts like Nathan's save), puts the baked Engineer in
// slot 7 at height 17 (the crew's height; the tall layout's 0.5 scale on a phone), and writes to tools/out/engineer-floor/:
// four stills per layout (desktop 1400 x 900 at 1x, phone 390 x 844 at 3x) and a 10 second clip per layout
// (needs ffmpeg).  The phone clip is soft: the browser's screencast only gives CSS pixels (390 wide).
// Then make_floor_sheet.py builds the two review sheets.
const path = require('path'), fs = require('fs'), { execFileSync } = require('child_process');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '../../..'), OUT = path.join(ROOT, 'tools/out/engineer-floor');
const URL = 'file://' + path.join(ROOT, 'index.html');
const SLOT = 7, H = 17, STILLS = ['000', '028', '050', '085'];
const LAYOUTS = [['desktop', { width: 1400, height: 900 }, false, 1], ['phone', { width: 390, height: 844 }, true, 3]];

async function put(page, file) {
  await page.evaluate(([src, slot, h]) => {
    const st = document.querySelectorAll('#floor .station')[slot], plate = document.querySelectorAll('#floor .plate')[slot];
    const scale = window.matchMedia('(max-width: 720px)').matches ? 0.5 : 1;
    st.className = 'station'; st.innerHTML = '';
    const wrap = document.createElement('span'); wrap.className = 'part'; wrap.style.height = (h * scale) + 'cqh';
    const im = document.createElement('img'); im.className = 'f-static'; im.src = src; im.alt = ''; wrap.appendChild(im);
    st.appendChild(wrap);
    plate.textContent = 'Engineer ×12'; plate.classList.remove('locked');
  }, ['file://' + path.join(OUT, file), SLOT, H]);
  await page.waitForTimeout(300);
}

(async () => {
  const browser = await chromium.launch();
  for (const [name, viewport, touch, dpr] of LAYOUTS) {
    const ctx = await browser.newContext({ viewport, hasTouch: touch, isMobile: touch, deviceScaleFactor: dpr });
    const page = await ctx.newPage();
    page.on('pageerror', e => console.log('page error:', e.message));
    await page.goto(URL); await page.waitForTimeout(500);
    await page.addStyleTag({ content: '#toast { display: none !important; }' });
    await page.evaluate(() => {
      const s = GW.game.s;
      Object.assign(s.producers, { tiny: 92, tinier: 71, warrior: 64, cloner: 58, matryoshka: 55, wizard: 50 });
      s.cogsSeen = 1e10; s.cogs = 2e10;
      if (s.mega) s.mega.owned = true; else s.mega = { owned: true, food: 3 };
    });
    await page.click('[data-view="floor"]'); await page.waitForTimeout(800);
    const box = await page.locator('#floor').boundingBox();
    for (const t of STILLS) { await put(page, `still-${t}.png`); await page.screenshot({ path: path.join(OUT, `shot-${name}-${t}.png`), clip: box }); }
    // The clip: the browser's own screencast, frame times kept.
    await put(page, 'engineer-loop-180.webp');
    const dir = path.join(OUT, 'cast-' + name); fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir);
    const cdp = await ctx.newCDPSession(page), stamps = []; let n = 0;
    cdp.on('Page.screencastFrame', async f => {
      fs.writeFileSync(path.join(dir, `c${String(n++).padStart(4, '0')}.jpg`), Buffer.from(f.data, 'base64'));
      stamps.push(f.metadata.timestamp);
      try { await cdp.send('Page.screencastFrameAck', { sessionId: f.sessionId }); } catch (e) { /* closing */ }
    });
    await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 92, everyNthFrame: 1 });
    await page.waitForTimeout(10500);
    await cdp.send('Page.stopScreencast');
    await ctx.close();
    let list = '';
    for (let i = 0; i < stamps.length; i++) list += `file 'c${String(i).padStart(4, '0')}.jpg'\n` + (i < stamps.length - 1 ? `duration ${(stamps[i + 1] - stamps[i]).toFixed(4)}\n` : '');
    fs.writeFileSync(path.join(dir, 'list.txt'), list);
    const crop = `crop=${Math.round(box.width)}:${Math.round(box.height)}:${Math.round(box.x)}:${Math.round(box.y)}`;
    const vf = touch ? `${crop},scale=iw*2:ih*2:flags=lanczos,fps=30` : `${crop},fps=30`;
    const mp4 = path.join(OUT, `engineer-floor-test-v0.1-${name}.mp4`);
    execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', path.join(dir, 'list.txt'), '-t', '10',
      '-vf', vf, '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '18', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', mp4]);
    console.log(name, 'floor', JSON.stringify(box), stamps.length, 'frames ->', path.relative(ROOT, mp4));
  }
  await browser.close();
})();
