// Makes the tutorial's pictures (1q): plays the Packing Line in a headless browser the way the smoke test does,
// crops a shot of the real room for each page, and saves it small as WebP in assets/tutorial/ (the size in
// CONFIG.shipping.tutorial.pic).  Run it again whenever the room changes.  The How to Ship bookshelf (1q.1) shows
// on the wall in any shot that takes in that part of the room.
//
//   welcome.webp  the truck at the door, with its driver
//   stamp.webp    an open slip with its APPROVED and DENIED buttons
//   pack.webp     the belt, the computer, and an open box with an item in it
//   hand.webp     a closed box held over the driver
//   fakes.webp    a glitter slip beside the elf in his fake truck
//   gnohio.webp   an open work order for Scissors beside a close crop of the closed box: its label and the SHARP stamp
//                 (2f; cropped closer in 2g so the stamp reads clearly), Gnohio unlocked
//   gnafrica.webp an open Gnafrica work order for three things beside a close crop of the open cooler: the last item
//                 in, its "+2," and the packing peanuts in its cavity (3d), Gnafrica unlocked
//
// Needs: Node 18+ and Playwright with Chromium (as the smoke test).  The WebP is made by Chromium's own canvas, so
// nothing else is needed.  Run from the repo root:  node tools/tutorial-shots.js
// One picture only (the others stay as they are):  node tools/tutorial-shots.js gnohio  (or gnafrica)
const path = require('path');
const fs = require('fs');
const { chromium } = require('playwright');

const ROOT = path.resolve(__dirname, '..');
const URL = 'file://' + path.join(ROOT, 'index.html');
const OUT = path.join(ROOT, 'assets', 'tutorial');
const QUALITY = 0.82;                 // WebP quality
fs.mkdirSync(OUT, { recursive: true });

const ONLY = process.argv[2] || null;    // 'gnohio' makes only gnohio.webp, 'gnafrica' only gnafrica.webp
if (ONLY && ONLY !== 'gnohio' && ONLY !== 'gnafrica') { console.log('Unknown picture: ' + ONLY + ' (only gnohio or gnafrica can be made alone)'); process.exit(1); }

(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1400, height: 900 }, deviceScaleFactor: 2, colorScheme: 'light' });   // Day
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.goto(URL + '?ship=1');
  await page.waitForTimeout(500);
  const [W, H] = await page.evaluate(() => GW.CONFIG.shipping.tutorial.pic);
  // Every page seen, so none covers the room; no fakes or elves until the fakes shot; a full shelf.
  await page.evaluate(() => {
    const s = GW.game.s, F = GW.CONFIG.shipping.fakes;
    GW.CONFIG.shipping.tutorial.pages.forEach(p => { s.tutorial.seen[p.id] = true; });
    s.tutorial.bookOpened = true;                        // the bookshelf shows on the wall without its new-book glow (1q.1)
    F.chance = 0; F.elfChance = 0; s.shifts = 0;
    GW.state.save = () => true;                          // the shots never touch the saved game
    document.documentElement.classList.remove('night');
  });
  await page.click('[data-view="shipping"]');
  await page.waitForTimeout(400);
  await page.evaluate(() => GW.CONFIG.items.forEach(it => { GW.game.s.items[it.id] = it.group === 'monsters' ? 0 : 40; }));
  const room = await page.locator('#ship').boundingBox();
  const mid = async sel => { const b = await page.locator(sel).first().boundingBox(); return { x: b.x + b.width / 2, y: b.y + b.height / 2 }; };
  const tap = async sel => { const c = await mid(sel); await page.mouse.click(c.x, c.y); };
  // A shot of part of the room: [x, y, w] in % of the room (y = the top), at the picture's shape.
  const shot = async (x, y, w, aspect) => {
    const cw = room.width * w / 100, ch = cw / (aspect || W / H);
    return page.screenshot({ clip: { x: room.x + room.width * x / 100, y: room.y + room.height * y / 100, width: cw, height: ch } });
  };
  const dragTo = async (from, to, letGo) => {
    await page.locator(from).first().scrollIntoViewIfNeeded();
    const a = await mid(from), b = await mid(to);
    await page.mouse.move(a.x, a.y); await page.mouse.down();
    for (let i = 1; i <= 10; i++) await page.mouse.move(a.x + (b.x - a.x) * i / 10, a.y + (b.y - a.y) * i / 10);
    if (letGo !== false) await page.mouse.up();
  };
  // Draws the shots side by side on a canvas at W x H and returns the WebP bytes.
  const webp = async (pngs) => {
    const urls = pngs.map(b => 'data:image/png;base64,' + b.toString('base64'));
    const data = await page.evaluate(async ([urls, W, H, q]) => {
      const imgs = await Promise.all(urls.map(u => new Promise(ok => { const i = new Image(); i.onload = () => ok(i); i.src = u; })));
      const c = document.createElement('canvas'); c.width = W; c.height = H;
      const g = c.getContext('2d'); g.imageSmoothingQuality = 'high';
      const each = W / imgs.length;
      imgs.forEach((im, k) => g.drawImage(im, k * each, 0, each, H));
      if (imgs.length > 1) { g.fillStyle = '#8a5a2b'; for (let k = 1; k < imgs.length; k++) g.fillRect(k * each - 2, 0, 4, H); }
      const out = c.toDataURL('image/webp', q);
      return out.startsWith('data:image/webp') ? out : null;
    }, [urls, W, H, QUALITY]);
    if (!data) throw new Error('this Chromium cannot write WebP from a canvas');
    return Buffer.from(data.split(',')[1], 'base64');
  };
  const save = (name, buf) => { fs.writeFileSync(path.join(OUT, name), buf); console.log(`${name}: ${buf.length} bytes`); };
  const open = async () => { await tap('.ship-chain'); await page.waitForFunction(() => GW.ship.tripState() === 'here', null, { timeout: 10000 }); await page.waitForTimeout(400); };

  if (!ONLY) {
  // 1. The truck at the door, with its driver.
  await open();
  save('welcome.webp', await webp([await shot(48, 22, 52)]));

  // 2. An open slip with its stamp buttons (the whole room's height, so the slip and the buttons both show).
  await tap('.ship-board .ship-slip');
  await page.waitForTimeout(300);
  save('stamp.webp', await webp([await shot((100 - 160 * room.height / room.width) / 2, 0, 160 * room.height / room.width)]));
  await page.click('.slip-stamp-btn[data-verdict="approved"]');
  await page.waitForTimeout(400);
  await page.keyboard.press('Escape');
  await page.waitForTimeout(300);

  // 3. The belt, the computer, and an open box with the ordered item in it (the belt's tip glowing).
  const item = await page.evaluate(() => GW.ship.orders()[0].item.id);
  await tap('.ship-conveyor');
  await dragTo(`.ship-menu-items .ship-tile[data-item="${item}"]`, '.ship-box:not(.is-stacked)');
  await page.keyboard.press('Escape');
  await page.evaluate(() => document.querySelectorAll('.ship-belt-glow, .ship-belt-tag').forEach(e => { e.hidden = false; }));
  await page.waitForTimeout(300);
  save('pack.webp', await webp([await shot(0, 20, 72)]));

  // 4. The closed box held over the driver.
  await tap('.ship-box:not(.is-stacked)');
  await page.waitForTimeout(200);
  const d = await page.locator('.ship-driver img').boundingBox(), a = await page.locator('.ship-box:not(.is-stacked)').boundingBox();
  await page.mouse.move(a.x + a.width / 2, a.y + a.height / 2); await page.mouse.down();
  for (let i = 1; i <= 10; i++) await page.mouse.move(a.x + a.width / 2 + (d.x + d.width / 2 - a.x - a.width / 2) * i / 10, a.y + a.height / 2 + (d.y + d.height * 0.45 - a.y - a.height / 2) * i / 10);
  await page.waitForTimeout(300);
  save('hand.webp', await webp([await shot(52, 30, 48)]));
  await page.mouse.move(a.x + a.width / 2, a.y + a.height / 2); await page.mouse.up();
  await page.waitForTimeout(300);

  // 5. A glitter slip (open full size) beside the elf in his fake truck.
  await tap('.ship-chain');
  await page.waitForFunction(() => GW.ship.cardOpen(), null, { timeout: 15000 });
  await page.keyboard.press('Escape');
  await page.evaluate(() => { const F = GW.CONFIG.shipping.fakes; F.chance = 1; GW.game.s.shifts = 3; GW.game.s.tnpRow = 0;
    GW.CONFIG.items.forEach(it => { GW.game.s.items[it.id] = it.group === 'monsters' ? 0 : 40; }); });
  await open();
  const fake = await page.evaluate(() => GW.ship.fakes().indexOf(true));
  await page.locator('.ship-board .ship-slip').nth(fake).click();
  await page.waitForTimeout(500);
  const half = W / 2 / H, sw = 92 * room.height / room.width * half;   // the open slip, at the half picture's shape
  const glitter = await shot((100 - sw) / 2, 4, sw, half);
  await page.keyboard.press('Escape');
  await tap('.ship-chain');
  await page.waitForFunction(() => GW.ship.cardOpen(), null, { timeout: 15000 });
  await page.keyboard.press('Escape');
  await page.evaluate(() => { GW.CONFIG.shipping.fakes.elfChance = 1; GW.game.s.tnpRow = 0;
    GW.CONFIG.items.forEach(it => { GW.game.s.items[it.id] = it.group === 'monsters' ? 0 : 40; }); });
  await open();
  if (!await page.evaluate(() => GW.ship.tnpTrip())) throw new Error('the elf did not come');
  const elf = await shot(63, 18, 34, half);
  save('fakes.webp', await webp([glitter, elf]));
  await tap('.ship-chain');
  await page.waitForFunction(() => GW.ship.cardOpen(), null, { timeout: 15000 });
  await page.keyboard.press('Escape');
  await page.waitForFunction(() => GW.ship.tripState() === 'closed', null, { timeout: 10000 });
  }

  if (!ONLY || ONLY === 'gnohio')
  // 6. Gnohio's rule page (2f): an open work order for Scissors (town only), beside a closed box with the SHARP stamp
  // on it, stamped for its region.  Two regions unlocked, a Gnohio truck, one Gnohio order.  Only Scissors is on the
  // shelf, and in this headless page every Gnohio town buys Scissors, so the order is for Scissors.
  {
    await page.evaluate(() => { const s = GW.game.s, P = GW.CONFIG.shipping; s.regions = 2; P.fakes.chance = 0; P.fakes.elfChance = 0;
      P.orders.count = 1; s.tnpRow = 0; GW.DESTINATIONS.places.forEach(p => { if (p.region === 'gnohio') p.buys = ['scissors']; }); });
    while (await page.evaluate(() => GW.ship.debugFleet()) !== 'gnohio') await page.evaluate(() => GW.ship.debugNextFleet());
    let tries = 0;
    for (;;) {
      await page.evaluate(() => GW.CONFIG.items.forEach(it => { GW.game.s.items[it.id] = it.id === 'scissors' ? 40 : 0; }));
      await open();
      if (await page.evaluate(() => GW.ship.orders()[0] && GW.ship.orders()[0].place.region) === 'gnohio') break;
      if (++tries > 30) throw new Error('no Gnohio order came');
      await tap('.ship-chain');
      await page.waitForFunction(() => GW.ship.cardOpen(), null, { timeout: 15000 });
      await page.keyboard.press('Escape');
      await page.waitForFunction(() => GW.ship.tripState() === 'closed', null, { timeout: 10000 });
    }
    const half = W / 2 / H, sw = 92 * room.height / room.width * half;
    await tap('.ship-board .ship-slip');
    await page.waitForTimeout(500);
    const slip = await shot((100 - sw) / 2, 4, sw, half);
    await page.click('.slip-stamp-btn[data-verdict="approved"]');
    await page.waitForTimeout(400);
    await page.keyboard.press('Escape');
    await page.waitForTimeout(300);
    const BOX = '.ship-box:not(.is-stacked)', item = await page.evaluate(() => GW.ship.orders()[0].item.id);
    await tap('.ship-conveyor');
    await dragTo(`.ship-menu-items .ship-tile[data-item="${item}"]`, BOX);
    await page.keyboard.press('Escape');
    await tap(BOX);
    await page.waitForTimeout(200);
    await tap('.ship-computer');
    await page.waitForTimeout(300);
    await dragTo('.supply-tile[data-supply="warn:sharp"]', BOX);
    await dragTo('.supply-tile[data-supply="stamp:gnohio"]', BOX);
    await page.waitForTimeout(400);
    await page.keyboard.press('Escape');
    await page.waitForTimeout(500);
    const got = await page.evaluate(() => GW.ship.bench());
    if (got.item !== 'scissors' || got.outside.join() !== 'sharp' || got.state !== 'closed' || got.stamp !== 'gnohio') throw new Error('the box is not ready: ' + JSON.stringify(got));
    // 2g: a close crop of the box face's lower right, so the SHARP stamp reads clearly: the stamp right of center
    // (the crop is `zoom` stamp widths wide), with the end of the label above it and the box's corner beside it.
    const st = await page.locator(BOX + ' .box-warn[data-warn="sharp"]').boundingBox(), b = await page.locator(BOX).boundingBox();
    const zoom = 6, cw = Math.min(st.width * zoom, b.width * 0.9), ch = cw / half;
    const cx = Math.min(st.x + st.width / 2 - cw * 0.12, b.x + b.width - cw / 2 + st.width * 0.6), cy = st.y + st.height / 2 - ch * 0.18;
    const bx = (cx - cw / 2 - room.x) / room.width * 100, by = (cy - ch / 2 - room.y) / room.height * 100;
    const boxShot = await shot(bx, by, cw / room.width * 100, half);
    save('gnohio.webp', await webp([slip, boxShot]));
  }

  // 7. Gnafrica's rule page (3d): an open Gnafrica work order for three things, beside a close crop of the open cooler
  // with all three in it: the last one in on top with its "+2," and the packing peanuts in the cavity.  Three regions
  // unlocked, a Gnafrica truck, one Gnafrica order of three lines.  Only Socks, Cheese, and a Kite are on the shelf, and
  // every Gnafrica town buys just those, so the order asks for all three.
  if (!ONLY || ONLY === 'gnafrica') {
    const THREE = ['socks', 'cheese', 'kite'];
    await page.evaluate(t => { const s = GW.game.s, P = GW.CONFIG.shipping; s.regions = 3; P.fakes.chance = 0; P.fakes.elfChance = 0;
      P.orders.count = 1; P.orders.lines.gnafrica = [3, 3]; s.tnpRow = 0; GW.DESTINATIONS.places.forEach(p => { if (p.region === 'gnafrica') p.buys = t.slice(); }); }, THREE);
    while (await page.evaluate(() => GW.ship.debugFleet()) !== 'gnafrica') await page.evaluate(() => GW.ship.debugNextFleet());
    let tries = 0;
    for (;;) {
      await page.evaluate(t => GW.CONFIG.items.forEach(it => { GW.game.s.items[it.id] = t.includes(it.id) ? 600 : 0; }), THREE);
      await open();
      const o = await page.evaluate(() => { const x = GW.ship.orders()[0]; return x ? { region: x.place.region, n: (x.lines || []).length } : {}; });
      if (o.region === 'gnafrica' && o.n === 3) break;
      if (++tries > 30) throw new Error('no three-item Gnafrica order came');
      await tap('.ship-chain');
      await page.waitForFunction(() => GW.ship.cardOpen(), null, { timeout: 15000 });
      await page.keyboard.press('Escape');
      await page.waitForFunction(() => GW.ship.tripState() === 'closed', null, { timeout: 10000 });
    }
    const half = W / 2 / H, sw = 92 * room.height / room.width * half;
    await tap('.ship-board .ship-slip');
    await page.waitForTimeout(500);
    const slip = await shot((100 - sw) / 2, 4, sw, half);
    await page.click('.slip-stamp-btn[data-verdict="approved"]');
    await page.waitForTimeout(400);
    await page.keyboard.press('Escape');
    await page.waitForTimeout(300);
    const BOX = '.ship-box:not(.is-stacked)';
    const ids = await page.evaluate(() => GW.ship.orders()[0].lines.map(l => l.item.id));
    await tap('.ship-computer');
    await page.waitForTimeout(300);
    await page.click('.ship-tab[data-tab="packing"]');
    await dragTo('.supply-tile[data-supply="box:temp"]', BOX);
    await dragTo('.supply-tile[data-supply="supply:peanuts"]', BOX);
    await page.keyboard.press('Escape');
    await tap('.ship-conveyor');
    for (const id of ids) await dragTo(`.ship-menu-items .ship-tile[data-item="${id}"]`, BOX);
    await page.keyboard.press('Escape');
    await page.waitForTimeout(500);
    const got = await page.evaluate(() => GW.ship.bench());
    if (got.box !== 'temp' || got.state !== 'open' || got.items.length !== 3 || got.inside.join() !== 'peanuts') throw new Error('the cooler is not ready: ' + JSON.stringify(got));
    // A close crop of the open cooler: its cavity (the last item, its "+2," and the peanuts) a little above center.
    const b = await page.locator(BOX).boundingBox();
    const cw = b.width * 1.06, ch = cw / half, cx = b.x + b.width / 2, cy = b.y + b.height * 0.5;
    const boxShot = await shot((cx - cw / 2 - room.x) / room.width * 100, (cy - ch / 2 - room.y) / room.height * 100, cw / room.width * 100, half);
    save('gnafrica.webp', await webp([slip, boxShot]));
  }

  await browser.close();
  if (errors.length) { console.log('PROBLEMS:\n' + errors.join('\n')); process.exit(1); }
  console.log('Done.  Pictures in assets/tutorial/');
})();
