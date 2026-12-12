// Gnomeworks smoke test.  Loads the game in a headless browser at desktop and
// phone sizes, taps the machine, buys every gnome type, flips to the Shop Floor,
// claims a shiny, reloads, tries the Calm motion switch, and fails if anything logs an error or a file 404s.
// Screenshots land in tools/out/.
//
// Needs: Node 18+ and Playwright with Chromium  (npm install playwright; npx playwright install chromium)
// Run from the repo root:  node tools/smoke-test.js
const path = require('path');
const fs = require('fs');
const { chromium } = require('playwright');

const ROOT = path.resolve(__dirname, '..');
const URL = 'file://' + path.join(ROOT, 'index.html');
const OUT = path.join(__dirname, 'out');
fs.mkdirSync(OUT, { recursive: true });

// The supplies menu shows one tab at a time (2i): before the test touches a supply tile, a real tap on its tab
// brings its page up when another tab is showing.
async function toTab(page, sel) {
  if (typeof sel !== 'string' || !sel.includes('supply-tile')) return;
  const tab = await page.evaluate(q => { const t = document.querySelector(q), p = t && t.closest('.ship-pane');
    return p && p.hidden && !p.closest('.ship-menu').hidden ? p.dataset.tab : null; }, sel);
  if (!tab) return;
  const b = await page.locator(`.ship-menu-supplies .ship-tab[data-tab="${tab}"]`).boundingBox();
  await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2);
  await page.waitForTimeout(60);
}

// The factory rests in the Shipping view (docs/EVENTS.md): counts hold still, nothing starts or expires,
// a running event resumes on leaving, and the time is paid once, on leaving or on a reload in the room.
const gnomeClicks = s => Object.keys(s.clicks).filter(k => k !== 'tap').reduce((n, k) => n + s.clicks[k], 0);
async function restCheck(page, errors) {
  const fail = m => errors.push('resting: ' + m);
  await page.goto(URL + '?debug=1');
  await page.waitForTimeout(400);
  await page.click('.debug-bar button:has-text("Wild: spin")');
  await page.waitForTimeout(200);
  await page.click('[data-view="shipping"]');
  const rate = await page.evaluate(() => GW.econ.rates(GW.game.s).total);
  const before = await page.evaluate(`(${gnomeClicks})(GW.game.s) + ',' + GW.game.s.cogs + ',' + GW.game.s.itemsMade`);
  await page.click('.debug-bar button:has-text("Popup")');   // a shiny now due must not spawn in the room
  await page.click('.debug-bar button:has-text("Clones")');
  const t0 = Date.now();
  await page.waitForTimeout(10500);                          // longer than Wild Magic lasts
  const held = await page.evaluate(`(${gnomeClicks})(GW.game.s) + ',' + GW.game.s.cogs + ',' + GW.game.s.itemsMade`);
  if (held !== before) fail(`counts changed in the room (${before} -> ${held})`);
  if (await page.$('.rare-popup')) fail('a shiny spawned in the room');
  if (await page.evaluate(() => GW.clones.isActive())) fail('a Clone Attack started in the room');
  if (await page.isVisible('.wild-target')) fail('Wild Magic shows in the room');
  const c0 = await page.evaluate(`(${gnomeClicks})(GW.game.s)`);
  await page.click('[data-view="machine"]');
  const secs = (Date.now() - t0) / 1000;
  const paid = await page.evaluate(`(${gnomeClicks})(GW.game.s)`) - c0;
  if (paid < rate * secs * 0.8 || paid > rate * secs * 1.2) fail(`leaving paid ${paid} clicks, expected about ${Math.round(rate * secs)}`);
  if (!await page.evaluate(() => GW.wild.isActive())) fail('Wild Magic did not resume after the room');
  if (await page.evaluate(() => GW.game.restOwed()) !== 0) fail('rest still owed after leaving');
  await page.waitForTimeout(1000);
  const ticking = await page.evaluate(`(${gnomeClicks})(GW.game.s)`) - c0 - paid;
  if (ticking > rate * 2) fail(`paid twice: ${ticking} extra clicks a second after leaving`);
  // Reload in the room: the rest is paid once, by the welcome-back catch-up.
  await page.click('[data-view="shipping"]');
  const r0 = await page.evaluate(`(${gnomeClicks})(GW.game.s)`), t1 = Date.now();
  await page.waitForTimeout(6000);
  await page.reload();
  await page.waitForTimeout(400);
  const secs2 = (Date.now() - t1) / 1000;
  const paid2 = await page.evaluate(`(${gnomeClicks})(GW.game.s)`) - r0;
  if (paid2 < rate * (secs2 - 1) * 0.8 || paid2 > rate * secs2 * 1.2) fail(`reload in the room paid ${paid2} clicks, expected about ${Math.round(rate * secs2)}`);
  await page.click('[data-view="machine"]');
  const r1 = await page.evaluate(`(${gnomeClicks})(GW.game.s)`);
  if (r1 - r0 - paid2 > rate * 2) fail(`reload in the room was paid again on leaving (${r1 - r0 - paid2} clicks)`);
  console.log(`resting: rate ${Math.round(rate)}/s, room ${secs.toFixed(1)}s paid ${Math.round(paid)}, reload ${secs2.toFixed(1)}s paid ${Math.round(paid2)}`);
}

// Packing (1d, 1g, 1h): open the door, drag each order's item from the conveyor menu into the box, close it, and drag
// the stamp from the computer's supplies menu onto it.  Every order asks for a count from its item's packing tag that
// the shelf can spare; the record must hold exactly those counts, the shelf must not change while packing, and closing
// the door clears it all.  Shipping takes exactly the recorded counts off the shelf, and a second shift right after,
// from the same ordinary shelf, can still be filled.  On the way: the belt's tip shows until the item menu opens, the
// computer glows while a closed box waits, a stamp dropped on an open box only shakes it, and instructions off hides
// every tip.  Inside supplies (1i): every junk tile with a packing tag shows its icon, the supplies menu opens with
// the 4-line chart, the first shift is perfect (peanuts in every box, bubble wrap around Breakables, peanuts added
// twice change nothing, peanuts and junk dropped on a closed box only shake it), and the second leaves every box
// without supplies, so each row reads "No peanuts" (plus "+N" for the rest).  Outside stickers (1j): the supplies menu
// shows Packing, Stickers, Stamps; the chart hides with instructions off; a sticker on an open box only shakes it;
// shift 1 adds FRAGILE to Breakables and HEAVY to Heavies (one added twice changes nothing) and each lands in the
// first slot;
// shift 2 adds none, so a Breakable reads "No peanuts +2" and a Heavy "No peanuts +1".
// APPROVED or DENIED (1l): no box comes out until an order is APPROVED; the full-size slip has the two stamp buttons,
// DENIED gives no box, changing it to APPROVED brings one, and the board's slip shows the stamp.  The Packing Rules
// bar shows with instructions off too.  Glitter fakes are off here (fakeCheck forces them).
// Then a shelf with only 3 Toilet Paper gets one order for the 2 it can spare, and a shelf with only Toilets gets
// one order that, packed with peanuts and stamped but no HEAVY sticker, reads "No Heavy".
async function packCheck(page, errors) {
  const fail = m => errors.push('packing: ' + m);
  const mid = async sel => { await toTab(page, sel); const b = await page.locator(sel).first().boundingBox(); return { x: b.x + b.width / 2, y: b.y + b.height / 2 }; };
  const shown = sel => page.evaluate(q => { const el = document.querySelector(q); return !!el && !el.hidden && getComputedStyle(el).display !== 'none'; }, sel);
  const dragTo = async (from, to) => {
    await toTab(page, from); await page.locator(from).scrollIntoViewIfNeeded();
    const a = await mid(from), b = await mid(to);
    await page.mouse.move(a.x, a.y); await page.mouse.down();
    for (let i = 1; i <= 8; i++) await page.mouse.move(a.x + (b.x - a.x) * i / 8, a.y + (b.y - a.y) * i / 8);
    await page.mouse.up();
  };
  const stamp = (i, v) => stampSlip(page, i, v);
  const hand = () => handToDriver(page);
  const bench = () => page.evaluate(() => !!document.querySelector('.ship-box:not(.is-stacked)'));
  const SHELF = 40;                                                   // an ordinary shelf: 40 of every junk item
  await page.goto(URL + '?debug=1');
  await page.waitForTimeout(400);
  await page.click('[data-view="shipping"]');
  await page.waitForTimeout(300);
  await page.evaluate(() => { GW.CONFIG.shipping.fakes.chance = 0; GW.CONFIG.shipping.fakes.elfChance = 0; });   // no glitter fakes or elves in these shifts
  await page.evaluate(n => GW.CONFIG.items.forEach(it => { GW.game.s.items[it.id] = it.group === 'monsters' ? 0 : n; }), SHELF);   // in the room, where counts hold still
  await page.evaluate(() => { GW.game.s.lastShift = null; });
  for (const k of ['card', 'log']) { const p = await mid('.ship-clip-' + k); await page.mouse.click(p.x, p.y); }
  if (await page.evaluate(() => GW.ship.cardOpen() || GW.ship.logMode() !== null)) fail('a clipboard opened something before the first shift');
  const stonks0 = await page.evaluate(() => GW.game.s.stonks);
  const right = await page.evaluate(() => GW.CONFIG.shipping.score.regions.gnomerica.right);
  const wrong = await page.evaluate(() => GW.CONFIG.shipping.score.regions.gnomerica.wrong);
  let c, shipped = [];
  // Shift 1 draws from one Breakable, one Heavy, and one Soft item that Gnomerica buys (the rest of the shelf waits),
  // so the stickers are always tried; shift 2 gets the whole ordinary shelf back, with shift 1's piles as shipped.
  const trio = await page.evaluate(() => {
    const buys = new Set(), pick = t => GW.CONFIG.items.find(it => it.pack === t && buys.has(it.id)).id;
    GW.DESTINATIONS.places.filter(p => p.region === 'gnomerica').forEach(p => p.buys.forEach(id => buys.add(id)));
    return [pick('breakable'), pick('heavy'), pick('soft')];
  });
  await page.evaluate(t => GW.CONFIG.items.forEach(it => { if (!t.includes(it.id)) GW.game.s.items[it.id] = 0; }), trio);
  // Shift 1's towns all get the work order's long name (1o), so the label's shrink is tried; shift 2 has the real ones.
  const realNames = await page.evaluate(() => GW.DESTINATIONS.places.map(p => p.name));
  await page.evaluate(() => GW.DESTINATIONS.places.forEach(p => { if (p.region === 'gnomerica') p.name = 'Grit Spit and Fellers'; }));
  for (let shift = 1; shift <= 2; shift++) {
    const tag = `shift ${shift}: `;
    if (shift === 2) await page.evaluate(names => GW.DESTINATIONS.places.forEach((p, i) => { p.name = names[i]; }), realNames);
    if (shift === 2) await page.evaluate(([t, n]) => GW.CONFIG.items.forEach(it => { if (!t.includes(it.id) && it.group !== 'monsters') GW.game.s.items[it.id] = n; }), [trio, SHELF]);
    c = await mid('.ship-chain'); await page.mouse.click(c.x, c.y);
    await page.waitForFunction(() => GW.ship.tripState() === 'here', null, { timeout: 8000 });
    const orders = await page.evaluate(() => GW.ship.orders().map(o => ({ id: o.item.id, qty: o.qty, pack: o.item.pack || '', town: o.place.name })));
    const shelf = await page.evaluate(() => JSON.stringify(GW.game.s.items));
    const before = await page.evaluate(() => Object.assign({}, GW.game.s.items));
    if (orders.length !== 3) fail(tag + `only ${orders.length} orders from an ordinary shelf`);
    if (shift === 1 && orders.map(o => o.id).sort().join() !== trio.slice().sort().join()) fail(tag + `orders ${orders.map(o => o.id)} from a shelf of ${trio}`);
    if (shift === 1) { const fp = await faceProblem(page, [false, false]); if (fp) fail('before the first shift, clipboard faces: ' + fp); }   // empty boxes, no glow (1p)
    const counts = await page.evaluate(() => GW.CONFIG.shipping.orders.counts);
    orders.forEach(o => {
      const spare = before[o.id] - 1, fits = counts[o.pack].filter(n => n <= spare);
      if (fits.length ? !fits.includes(o.qty) : o.qty !== spare) fail(tag + `${o.id} (${o.pack || 'no tag'}) asks for ${o.qty} of ${before[o.id]}`);
    });
    const slips = await page.$$eval('.ship-board .slip-item', els => els.map(e => e.textContent));
    if (orders.some((o, i) => !slips[i] || !slips[i].startsWith(o.qty + ' × '))) fail(tag + 'a slip does not show its count: ' + slips.join(' | '));
    // Stamp it, then pack it (1l): no box until an order is APPROVED.
    if (await bench()) fail(tag + 'a box came out before any order was APPROVED');
    if (await page.$$eval('.ship-board .ship-slip.is-unstamped', e => e.length) !== orders.length) fail(tag + 'the unstamped slips do not glow');
    if (shift === 1) {
      c = await mid('.ship-board .ship-slip'); await page.mouse.click(c.x, c.y);
      if (await page.$$eval('.ship-slip-view .slip-stamp-btn', b => b.length) !== 2) fail('the open slip does not have two stamp buttons');
      await page.keyboard.press('Escape');
      await stamp(0, 'denied');
      if (await bench()) fail('a DENIED order got a box');
      await stamp(0, 'approved');                                       // a mis-tap changed
      if (!await bench()) fail('changing DENIED to APPROVED brought no box');
      if (await page.$eval('.ship-board .ship-slip', e => (e.querySelector('.slip-verdict') || {}).dataset?.verdict) !== 'approved') fail('the board slip does not show APPROVED');
    }
    for (let i = shift === 1 ? 1 : 0; i < orders.length; i++) await stamp(i, 'approved');
    if (await page.evaluate(() => GW.ship.verdicts().join()) !== 'approved,approved,approved') fail(tag + 'stamps are ' + await page.evaluate(() => GW.ship.verdicts().join()));
    if (await page.evaluate(() => GW.ship.activeOrder()) !== 0) fail(tag + 'the box is not the leftmost APPROVED order\'s');
    if (shift === 1) {
      if (!await shown('.ship-belt-glow') || !await shown('.ship-belt-tag')) fail('the belt tip did not show at the start of the trip');
      await page.evaluate(() => document.documentElement.classList.add('no-hints'));
      if (await shown('.ship-belt-glow') || await shown('.ship-belt-tag')) fail('the belt tip showed with instructions off');
      await page.evaluate(() => document.documentElement.classList.remove('no-hints'));
      // A stamp dropped on the open, empty box does nothing.
      c = await mid('.ship-computer'); await page.mouse.click(c.x, c.y);
      if (await page.evaluate(() => GW.ship.menuKind()) !== 'supplies') { fail('the computer did not open the supplies menu'); return; }
      // The tabs (2i): Rules, Packing, Stickers, Stamps, White Pages (P3.7); a fresh browser opens on Rules, its page alone showing.
      if (await page.$$eval('.ship-menu-supplies .ship-tab', h => h.map(x => x.textContent).join()) !== 'Rules,Packing,Stickers,Stamps,White Pages') fail('the supplies menu tabs are not Rules, Packing, Stickers, Stamps, White Pages');
      if (await page.evaluate(() => GW.ship.supplyTab()) !== 'rules') fail('a fresh browser did not open the supplies menu on Rules');
      if (await page.$$eval('.ship-menu-supplies .ship-pane', p => p.filter(x => !x.hidden).map(x => x.dataset.tab).join()) !== 'rules') fail('more than the Rules page shows');
      if (await page.$$eval('.ship-menu-supplies .ship-rules .ship-rule', r => r.length) !== 4) fail('the Packing rules chart does not show 4 rules');
      if (!await shown('.ship-menu-supplies .ship-rules')) fail('the chart is hidden with instructions on');
      if (await page.$eval('.ship-menu-supplies .ship-rules-title', t => t.textContent) !== 'Packing Rules' || await page.$('.ship-menu-supplies svg:not(.ship-scroll-cue)')) fail('the Rules page is not headed "Packing Rules" without a chevron');
      await page.evaluate(() => document.documentElement.classList.add('no-hints'));
      if (!await shown('.ship-menu-supplies .ship-rules')) fail('the Packing Rules hid with instructions off (they always show, 1l)');
      await page.evaluate(() => document.documentElement.classList.remove('no-hints'));
      await dragTo('.supply-tile[data-supply="stamp:gnomerica"]', '.ship-box:not(.is-stacked)');
      if (await page.evaluate(() => GW.ship.boxState()) !== 'open') fail('a stamp changed an open box');
      await dragTo('.supply-tile[data-supply="sticker:heavy"]', '.ship-box:not(.is-stacked)');
      const shookOpen = await page.evaluate(() => document.querySelector('.ship-box:not(.is-stacked) .box-body').getAnimations().length > 0);
      if (!shookOpen) fail('a sticker dropped on an open box did not shake it');
      if (await page.evaluate(() => GW.ship.boxState() + ':' + GW.ship.bench().outside.join()) !== 'open:') fail('a sticker changed an open box');
      // The conveyor's uncovered end switches menus straight from the supplies menu.
      const cv = await page.locator('.ship-conveyor').boundingBox();
      await page.mouse.click(cv.x + cv.width * 0.92, cv.y + cv.height * 0.5);
      if (await page.evaluate(() => GW.ship.menuKind()) !== 'items') fail('the conveyor did not switch from the supplies menu');
      await page.keyboard.press('Escape');
    }
    for (const o of orders) {
      c = await mid('.ship-conveyor'); await page.mouse.click(c.x, c.y);
      if (await page.evaluate(() => GW.ship.menuKind()) !== 'items') { fail('the conveyor did not open the item menu'); return; }
      if (await shown('.ship-belt-glow') || await shown('.ship-belt-tag')) fail('the belt tip stayed after the item menu opened');
      if (await page.isVisible('.ship-menu-supplies')) fail('two menus open at once');
      if (await page.textContent(`.ship-tile[data-item="${o.id}"]`).then(t => !t.includes(String(before[o.id])))) fail(tag + `the ${o.id} tile does not show the shelf count ${before[o.id]}`);
      if (shift === 1 && o === orders[0]) {                                // every known tagged tile shows its tag; untagged and "???" ones none
        const bad = await page.$$eval('.ship-menu-items .ship-tile', ts => ts.filter(t => !!t.querySelector('.tile-tag') !== (t.querySelector('.tile-name').textContent !== '???' && !!(GW.econ.itemDef(t.dataset.item) || {}).pack)).map(t => t.dataset.item));
        if (bad.length) fail('tag icons wrong on tiles: ' + bad.join(', '));
      }
      await dragTo(`.ship-tile[data-item="${o.id}"]`, '.ship-box:not(.is-stacked)');
      await page.keyboard.press('Escape');
      if (shift === 1) {                                                  // the right supplies inside
        c = await mid('.ship-computer'); await page.mouse.click(c.x, c.y);
        await dragTo('.supply-tile[data-supply="supply:peanuts"]', '.ship-box:not(.is-stacked)');
        if (o === orders[0]) await dragTo('.supply-tile[data-supply="supply:peanuts"]', '.ship-box:not(.is-stacked)');
        if (o.pack === 'breakable') await dragTo('.supply-tile[data-supply="supply:bubble"]', '.ship-box:not(.is-stacked)');
        await page.keyboard.press('Escape');
        const want = o.pack === 'breakable' ? 'peanuts,bubble' : 'peanuts';
        if (await page.evaluate(() => GW.ship.bench().inside.join()) !== want) fail(tag + `${o.id} box holds "${await page.evaluate(() => GW.ship.bench().inside.join())}", expected ${want}`);
        if (await page.$$eval('.ship-box:not(.is-stacked) .box-in:not([hidden])', p => p.length) !== want.split(',').length) fail('the open box does not show its supplies');
        if (o.pack && !await page.$('.ship-box:not(.is-stacked) .box-label .box-tag')) fail('the open box does not show the item\'s tag');
      }
      const b = await mid('.ship-box:not(.is-stacked)');
      await page.mouse.click(b.x, b.y);                                     // close the box
      if (await page.evaluate(() => GW.ship.boxState()) !== 'closed') { fail('the filled box did not close'); return; }
      if (await page.$$eval('.ship-box:not(.is-stacked) .box-in:not([hidden]), .ship-box:not(.is-stacked) .box-label:not([hidden])', p => p.length)) fail('a closed box shows what is inside');
      // The shipping label (1o): on as the box closes, with the order's town, region, and "via GRIP".
      const addr = await page.evaluate(() => { const a = document.querySelector('.ship-box:not(.is-stacked) .box-addr'); return getComputedStyle(a).visibility + '|' + [...a.querySelectorAll('.addr-line')].map(l => l.textContent).join('|'); });
      if (addr !== 'visible|' + o.town + '|Gnomerica|via GRIP') fail(tag + 'the closed box\'s label reads "' + addr + '", expected ' + o.town);
      const fit = await page.evaluate(() => { const l = document.querySelector('.ship-box:not(.is-stacked) .addr-town'); return [l.scrollWidth <= l.clientWidth, parseFloat(l.style.fontSize)]; });
      const full = await page.evaluate(() => GW.CONFIG.shipping.pack.addr.font[0]);
      if (!fit[0]) fail(tag + `the town "${o.town}" overflows its label line`);
      if (shift === 1 && !(fit[1] < full)) fail('"Grit Spit and Fellers" did not shrink on the label (' + fit[1] + 'cqw)');
      if (shift === 1 && o === orders[0]) {                                // junk and peanuts on a closed box only shake it
        const was = await page.evaluate(() => JSON.stringify(GW.ship.bench()));
        c = await mid('.ship-conveyor'); await page.mouse.click(c.x, c.y);
        await dragTo(`.ship-tile[data-item="${orders[1].id}"]`, '.ship-box:not(.is-stacked)');
        const shook = await page.evaluate(() => document.querySelector('.ship-box:not(.is-stacked) .box-body').getAnimations().length > 0);
        await page.keyboard.press('Escape');
        c = await mid('.ship-computer'); await page.mouse.click(c.x, c.y);
        await dragTo('.supply-tile[data-supply="supply:bubble"]', '.ship-box:not(.is-stacked)');
        await page.keyboard.press('Escape');
        if (!shook) fail('junk dropped on a closed box did not shake it');
        if (await page.evaluate(() => JSON.stringify(GW.ship.bench())) !== was) fail('junk or a supply changed a closed box');
      }
      if (!await shown('.ship-screen-glow')) fail('the computer did not glow beside a closed box');
      c = await mid('.ship-computer'); await page.mouse.click(c.x, c.y);
      if (await page.evaluate(() => GW.ship.menuKind()) !== 'supplies') { fail('the computer did not open the supplies menu'); return; }
      // Stamp first, then FRAGILE (1n): the Breakable box gets its stamp before its sticker, and the box stays put.
      const stampFirst = shift === 1 && o.pack === 'breakable';
      if (stampFirst) {
        await dragTo('.supply-tile[data-supply="stamp:gnomerica"]', '.ship-box:not(.is-stacked)');
        await page.waitForTimeout(500);
        if (await page.evaluate(() => GW.ship.boxState() + ':' + GW.ship.bench().stamp + ':' + GW.ship.packed().filter(Boolean).length) !== 'closed:gnomerica:' + orders.indexOf(o)) fail('the stamp sent the box or did not land: ' + await page.evaluate(() => GW.ship.boxState() + ':' + GW.ship.bench().stamp));
      }
      if (shift === 1) {                                                  // the right stickers outside (1j)
        const st = o.pack === 'breakable' ? 'fragile' : o.pack === 'heavy' ? 'heavy' : '';
        if (st) {
          await dragTo(`.supply-tile[data-supply="sticker:${st}"]`, '.ship-box:not(.is-stacked)');
          await dragTo(`.supply-tile[data-supply="sticker:${st}"]`, '.ship-box:not(.is-stacked)');
        }
        if (await page.evaluate(() => GW.ship.bench().outside.join()) !== st) fail(tag + `${o.id} box has stickers "${await page.evaluate(() => GW.ship.bench().outside.join())}", expected "${st}"`);
        const pics = await page.$$eval('.ship-box:not(.is-stacked) .box-sticker:not([hidden])', p => p.map(x => x.dataset.sticker + '@' + x.style.left));
        const slot = await page.evaluate(() => GW.CONFIG.shipping.pack.boxes[0].stickers.slots[0][0] + '%');   // the plain box (3c)
        if (pics.join() !== (st ? st + '@' + slot : '')) fail(tag + `the box shows stickers "${pics.join()}"`);
      }
      if (shift === 1 && o === orders[0]) {
        await toTab(page, '.supply-tile[data-supply="stamp:gnomerica"]'); await page.locator('.supply-tile[data-supply="stamp:gnomerica"]').scrollIntoViewIfNeeded();
        c = await mid('.supply-tile[data-supply="stamp:gnomerica"]'); await page.mouse.click(c.x, c.y);   // a tap on the tile alone does nothing
        if (await page.evaluate(() => GW.ship.boxState()) !== 'closed' || !await page.evaluate(() => GW.ship.menuOpen())) fail('a tap on the stamp tile did something');
      }
      if (!stampFirst) await dragTo('.supply-tile[data-supply="stamp:gnomerica"]', '.ship-box:not(.is-stacked)');
      await page.keyboard.press('Escape');
      await page.waitForTimeout(400);
      if (await page.evaluate(() => GW.ship.boxState() + ':' + GW.ship.bench().stamp) !== 'closed:gnomerica') fail(tag + 'the stamped box left the bench before it was handed over');
      if (await page.evaluate(() => !document.querySelector('.ship-box:not(.is-stacked) .box-mark').hidden) !== true) fail('the stamp does not show on the closed box');
      if (!await shown('.ship-hand-tag') || !await page.evaluate(() => document.querySelector('.ship-driver').classList.contains('is-hand'))) fail('the driver tip did not show beside a closed box');
      if (shift === 1 && o === orders[0]) {
        await page.evaluate(() => document.documentElement.classList.add('no-hints'));
        if (await shown('.ship-hand-tag')) fail('the driver tip showed with instructions off');
        await page.evaluate(() => document.documentElement.classList.remove('no-hints'));
        // A tap on a closed, stamped box still reopens it; the stamp hides and is kept.  An open box dropped on the
        // driver springs back.
        c = await mid('.ship-box:not(.is-stacked)'); await page.mouse.click(c.x, c.y);
        if (await page.evaluate(() => GW.ship.boxState() + ':' + GW.ship.bench().stamp + ':' + document.querySelector('.ship-box:not(.is-stacked) .box-mark').hidden) !== 'open:gnomerica:true') fail('a tap did not reopen the stamped box');
        if (await page.evaluate(() => getComputedStyle(document.querySelector('.ship-box:not(.is-stacked) .box-addr')).visibility) !== 'hidden') fail('the label showed on an open box');
        if (await shown('.ship-hand-tag')) fail('the driver tip showed beside an open box');
        const at = await page.locator('.ship-box:not(.is-stacked)').boundingBox();
        await hand();
        await page.waitForTimeout(500);
        const back = await page.locator('.ship-box:not(.is-stacked)').boundingBox();
        if (await page.evaluate(() => GW.ship.boxState() + ':' + GW.ship.packed().filter(Boolean).length) !== 'open:0') fail('an open box dropped on the driver was taken');
        if (Math.abs(back.x - at.x) > 2 || Math.abs(back.y - at.y) > 2) fail('the open box did not spring back to the bench');
        c = await mid('.ship-box:not(.is-stacked)'); await page.mouse.click(c.x, c.y);
        if (await page.evaluate(() => GW.ship.boxState() + ':' + GW.ship.bench().stamp) !== 'closed:gnomerica') fail('closing again lost the stamp');
        // A closed box dropped short of the driver springs back too.
        const bx = await mid('.ship-box:not(.is-stacked)');
        await page.mouse.move(bx.x, bx.y); await page.mouse.down();
        for (let i = 1; i <= 6; i++) await page.mouse.move(bx.x, bx.y - i * 12);
        await page.mouse.up();
        await page.waitForTimeout(500);
        if (await page.evaluate(() => GW.ship.boxState() + ':' + GW.ship.packed().filter(Boolean).length) !== 'closed:0') fail('a closed box dropped away from the driver was taken');
      }
      const n0 = await page.evaluate(() => GW.ship.packed().filter(Boolean).length);
      const watch = shift === 1 && o === orders[0];
      if (watch) await page.evaluate(() => {             // the drop's path (1o), sampled every frame for 1.2 s
        window.__drop = []; const t1 = performance.now() + 1200;
        (function f() { const b = document.querySelector('.ship-box.is-stacked'); if (b) { const r = b.getBoundingClientRect(); window.__drop.push([r.left + r.width / 2, r.bottom]); } if (performance.now() < t1) requestAnimationFrame(f); })();
      });
      await hand();
      try { await page.waitForFunction(n => GW.ship.packed().filter(Boolean).length === n + 1, n0, { timeout: 2000 }); } catch (e) { fail(tag + 'a closed box dropped on the driver was not handed over'); }
      await page.waitForTimeout(watch ? 1300 : 700);
      if (watch) {
        // One smooth arc: x never turns back, y turns at most once (up, then down), it ends on its stack spot, and
        // nothing is still moving.  The settle squashes the box's picture, never its place.
        const d = await page.evaluate(() => {
          const el = document.querySelector('.ship-box.is-stacked'), S = GW.CONFIG.shipping.layouts[matchMedia(GW.CONFIG.shipping.tallQuery).matches ? 'tall' : 'wide'].stack;
          const wh = GW.CONFIG.shipping.layouts[matchMedia(GW.CONFIG.shipping.tallQuery).matches ? 'tall' : 'wide'].aspect.split('/'), sp = S.spots[0];
          const x = S.x + sp[0] * S.h / (parseFloat(wh[0]) / parseFloat(wh[1]));
          return { pts: window.__drop, left: parseFloat(el.style.left), top: parseFloat(el.style.top), x, y: S.y + sp[1] * S.h, moving: el.getAnimations({ subtree: true }).length };
        });
        const turns = k => { let n = 0, dir = 0; for (let i = 1; i < d.pts.length; i++) { const v = d.pts[i][k] - d.pts[i - 1][k]; if (Math.abs(v) < 0.3) continue; const sg = Math.sign(v); if (dir && sg !== dir) n++; dir = sg; } return n; };
        if (d.pts.length < 10) fail('the drop was not seen (' + d.pts.length + ' frames)');
        if (turns(0) > 0 || turns(1) > 1) fail(`the drop wiggles: x turns ${turns(0)} times, y ${turns(1)}`);
        if (Math.abs(d.left - d.x) > 0.01 || Math.abs(d.top - d.y) > 0.01) fail(`the drop ended at ${d.left}, ${d.top}, not its stack spot ${d.x}, ${d.y}`);
        if (d.moving) fail('the box was still moving after the drop');
        const last = d.pts[d.pts.length - 1], still = await page.evaluate(() => { const r = document.querySelector('.ship-box.is-stacked').getBoundingClientRect(); return [r.left + r.width / 2, r.bottom]; });
        if (Math.abs(still[0] - last[0]) > 0.5 || Math.abs(still[1] - last[1]) > 0.5) fail('the stacked box moved after the drop ended');
      }
    }
    const towns = await page.$$eval('.ship-box.is-stacked .addr-town', t => t.map(x => x.textContent + ':' + getComputedStyle(x.closest('.box-addr')).visibility));
    if (towns.join() !== orders.map(o => o.town + ':visible').join()) fail(tag + 'the stacked boxes\' labels read ' + towns.join());
    const rec = await page.evaluate(() => GW.ship.packed());
    const inside = o => shift === 2 ? '' : o.pack === 'breakable' ? 'peanuts,bubble' : 'peanuts';
    const outside = o => shift === 2 ? '' : o.pack === 'breakable' ? 'fragile' : o.pack === 'heavy' ? 'heavy' : '';
    if (rec.length !== orders.length || rec.some((r, i) => !r || r.item !== orders[i].id || r.count !== orders[i].qty || r.stamp !== 'gnomerica' || r.inside.join() !== inside(orders[i]) || r.outside.join() !== outside(orders[i]))) fail(tag + 'record wrong: ' + JSON.stringify(rec));
    if (await page.$('.ship-box:not(.is-stacked)')) fail('a box appeared after every order was packed');
    if (await page.evaluate(() => JSON.stringify(GW.game.s.items)) !== shelf) fail(tag + 'the shelf changed while packing');
    if (!await page.evaluate(() => document.querySelector('.ship-chain').classList.contains('is-ready') && !document.querySelector('.ship-finish').hidden)) fail('the chain did not show how to finish');
    c = await mid('.ship-chain'); await page.mouse.click(c.x, c.y);
    if (await page.evaluate(() => GW.ship.packed().length + document.querySelectorAll('.ship-box').length)) fail('closing the door did not clear the packing');
    // The hand-off (1e, 1h): shipping takes exactly the ordered counts off the shelf and nothing else.
    const after = await page.evaluate(() => Object.assign({}, GW.game.s.items));
    const moved = Object.keys(after).filter(id => after[id] !== before[id]);
    orders.forEach(o => { if (after[o.id] !== before[o.id] - o.qty) fail(tag + `${o.id} went ${before[o.id]} to ${after[o.id]}, ordered ${o.qty}`); });
    if (moved.length !== orders.length) fail(tag + 'shipping changed other piles: ' + moved.join(', '));
    const want = stonks0 + 3 * right - (shift === 2 ? orders.length * wrong : 0);   // shift 1 all right; shift 2 has no supplies: every row wrong
    if (await page.evaluate(() => GW.game.s.stonks) !== want) fail(tag + 'Stonks did not rise to ' + want);
    try { await page.waitForFunction(() => GW.ship.cardOpen(), null, { timeout: 12000 }); } catch (e) { fail(tag + 'no report card after the door closed'); return; }
    const rights = await page.$$eval('.ship-card .card-row.is-right', r => r.length);
    if (rights !== (shift === 1 ? orders.length : 0)) fail(tag + `report card shows ${rights} right of ${orders.length}`);
    if (shift === 2) {
      const whys = await page.$$eval('.ship-card .card-why', els => els.map(e => e.textContent));
      const exp = orders.map(o => 'No peanuts' + (o.pack === 'breakable' ? ' +2' : o.pack === 'heavy' ? ' +1' : ''));
      if (whys.join('|') !== exp.join('|')) fail(tag + `the card reads "${whys.join(' | ')}", expected "${exp.join(' | ')}"`);
    }
    const items = await page.$$eval('.ship-card .card-item', els => els.map(e => e.textContent));
    if (orders.some((o, i) => !items[i] || !items[i].startsWith(o.qty + ' × '))) fail(tag + 'a report card row does not show its count: ' + items.join(' | '));
    await page.keyboard.press('Escape');
    if (await page.evaluate(() => GW.ship.cardOpen())) fail('Escape did not close the report card');
    const fp = await faceProblem(page, [false, true]);                 // the new marks; the card popped up on its own, so only the Log glows (1q)
    if (fp) fail(tag + 'clipboard faces: ' + fp);
    if (shift === 1) await clipCheck(page, fail, orders);
    await page.waitForTimeout(1200);
    if (await page.textContent('.stonks-num') !== String(want)) fail(tag + 'the STONKS screen did not move to ' + want);
    shipped.push(orders.map(o => o.qty + ' ' + o.id).join(', '));
  }
  // Too few for any friendly number: 3 Toilet Paper (and nothing else) asks for the 2 the shelf can spare.
  await page.evaluate(() => GW.CONFIG.items.forEach(it => { GW.game.s.items[it.id] = it.id === 'tp' ? 3 : 0; }));
  c = await mid('.ship-chain'); await page.mouse.click(c.x, c.y);
  await page.waitForFunction(() => GW.ship.tripState() === 'here', null, { timeout: 8000 });
  const few = await page.evaluate(() => GW.ship.orders().map(o => o.qty + ' ' + o.item.id).join());
  if (few !== '2 tp') fail('a shelf of 3 Toilet Paper made orders "' + few + '" (expected 2 tp)');
  c = await mid('.ship-chain'); await page.mouse.click(c.x, c.y);   // send it off unpacked
  try { await page.waitForFunction(() => GW.ship.cardOpen(), null, { timeout: 12000 }); } catch (e) { fail('no report card after the small shift'); return; }
  await page.keyboard.press('Escape');
  if (await page.evaluate(() => GW.game.s.items.tp) !== 3) fail('an unpacked order took Toilet Paper off the shelf');
  // A Heavy box with peanuts and its stamp but no HEAVY sticker (1j): "No Heavy".
  await page.evaluate(() => GW.CONFIG.items.forEach(it => { GW.game.s.items[it.id] = it.id === 'toilet' ? 40 : 0; }));
  c = await mid('.ship-chain'); await page.mouse.click(c.x, c.y);
  await page.waitForFunction(() => GW.ship.tripState() === 'here', null, { timeout: 8000 });
  await stamp(0, 'approved');
  c = await mid('.ship-conveyor'); await page.mouse.click(c.x, c.y);
  await dragTo('.ship-tile[data-item="toilet"]', '.ship-box:not(.is-stacked)');
  await page.keyboard.press('Escape');
  c = await mid('.ship-computer'); await page.mouse.click(c.x, c.y);
  await dragTo('.supply-tile[data-supply="supply:peanuts"]', '.ship-box:not(.is-stacked)');
  await page.keyboard.press('Escape');
  c = await mid('.ship-box:not(.is-stacked)'); await page.mouse.click(c.x, c.y);
  c = await mid('.ship-computer'); await page.mouse.click(c.x, c.y);
  await dragTo('.supply-tile[data-supply="stamp:gnomerica"]', '.ship-box:not(.is-stacked)');
  await page.keyboard.press('Escape');
  await page.waitForTimeout(400);
  if (await page.evaluate(() => GW.ship.boxState() + ':' + !GW.ship.packed()[0]) !== 'closed:true') fail('the Toilet box left the bench when stamped');
  c = await mid('.ship-chain'); await page.mouse.click(c.x, c.y);   // the closed box left on the bench ships as it is (1n)
  try { await page.waitForFunction(() => GW.ship.cardOpen(), null, { timeout: 12000 }); } catch (e) { fail('no report card after the Toilet shift'); return; }
  const heavyWhy = await page.$$eval('.ship-card .card-why', els => els.map(e => e.textContent).join('|'));
  if (heavyWhy !== 'No Heavy') fail(`a Toilet left on the bench without its HEAVY sticker reads "${heavyWhy}", expected "No Heavy"`);
  await page.keyboard.press('Escape');
  const notApproved = await page.evaluate(() => GW.CONFIG.shipping.score.notApproved.ours);   // the small shift went off unstamped (1m)
  const want = stonks0 + 3 * right - 3 * wrong + notApproved - wrong;
  await page.waitForTimeout(400);
  const shownLog = await openLogRow(page, 0);
  await page.keyboard.press('Escape'); await page.keyboard.press('Escape');
  const kept = await page.evaluate(() => JSON.stringify(GW.game.s.lastShift));   // after the log is opened (1p: its glow is off)
  await page.reload();
  await page.waitForTimeout(400);
  if (await page.evaluate(() => JSON.stringify(GW.game.s.lastShift)) !== kept) fail('the last shift was not saved as it was');
  await page.click('[data-view="shipping"]');
  await page.waitForTimeout(300);
  if (await openLogRow(page, 0) !== shownLog || !shownLog) fail('the log read differently after a reload');
  await page.keyboard.press('Escape'); await page.keyboard.press('Escape');
  await page.click('[data-view="machine"]');
  await page.waitForTimeout(300);
  if (await page.evaluate(() => GW.game.s.stonks + ',' + GW.game.s.stonksHistory.length) !== want + ',4') fail('Stonks were not saved');
  if (await page.evaluate(() => GW.game.s.tnpHistory.length + ',' + GW.game.s.shifts) !== '4,4') fail('the TNP history or the shift count was not saved');
  // A save from before 1l loads with TNP at 0 and its shifts counted from its history.
  await page.evaluate(() => { const k = GW.CONFIG.saveKey, o = JSON.parse(localStorage.getItem(k)); delete o.tnp; delete o.tnpHistory; delete o.shifts; delete o.lastShift;
    GW.state.save = () => false; localStorage.setItem(k, JSON.stringify(o)); location.reload(); });
  await page.waitForTimeout(600);
  if (await page.evaluate(() => GW.game.s.lastShift) !== null) fail('a pre-1o save did not load with lastShift null');
  if (await page.evaluate(() => GW.game.s.tnp + ',' + JSON.stringify(GW.game.s.tnpHistory) + ',' + GW.game.s.shifts) !== '0,[],4') fail('a pre-1l save did not load with TNP 0 and 4 shifts: ' + await page.evaluate(() => GW.game.s.tnp + ',' + JSON.stringify(GW.game.s.tnpHistory) + ',' + GW.game.s.shifts));
  // An old save with no Stonks loads at 0.
  await page.evaluate(() => { const k = GW.CONFIG.saveKey, o = JSON.parse(localStorage.getItem(k)); delete o.stonks; delete o.stonksHistory;
    GW.state.save = () => false; localStorage.setItem(k, JSON.stringify(o)); });
  await page.reload();
  await page.waitForTimeout(400);
  if (await page.evaluate(() => GW.game.s.stonks + ',' + JSON.stringify(GW.game.s.stonksHistory)) !== '0,[]') fail('an old save did not load with Stonks at 0');
  console.log(`packing: two shifts (a Breakable, a Heavy, and a Soft, then an ordinary shelf of ${SHELF} each) (${shipped.join('; ')}), then 2 tp from 3, then a Toilet with no HEAVY; Stonks ${want}`);
}

// The clipboards' faces (1p): each face's title, the card face's marks ('ok', 'x', or '' for an empty box), the log
// face's truck and ruled lines, and whether each news glow shows.  faceProblem compares them with the save's last
// shift (empty boxes before the first) and returns a problem or ''.
async function faceProblem(page, glows) {
  return page.evaluate(glows => {
    const F = GW.CONFIG.shipping.clipFace, L = GW.game.s.lastShift, q = s => document.querySelector(s);
    const shown = el => !!el && !el.hidden && getComputedStyle(el).display !== 'none' && el.getBoundingClientRect().width > 0;
    const card = q('.clip-face-card'), log = q('.clip-face-log');
    if (!shown(card) || !shown(log)) return 'a face does not show';
    const t = el => [...el.querySelectorAll('.face-title > div')].map(d => d.textContent).join(' ');
    if (t(card) !== F.card.title.join(' ') || t(log) !== F.log.title.join(' ')) return 'the titles read "' + t(card) + '" and "' + t(log) + '"';
    if (parseFloat(getComputedStyle(card.querySelector('.face-title')).fontSize) < 6) return 'the title is under 6 px';
    const marks = [...card.querySelectorAll('.face-row')].map(r => r.classList.contains('is-right') ? 'ok' : r.classList.contains('is-wrong') ? 'x' : '');
    const boxes = [...card.querySelectorAll('.face-box')].map(b => b.textContent);
    const want = [...Array(F.rows)].map((_, k) => L && L.rows[k] ? (L.rows[k].ok ? 'ok' : 'x') : '');
    if (marks.join() !== want.join()) return 'the card face shows ' + marks.join() + ', the last shift ' + want.join();
    if (boxes.join() !== want.map(m => m === 'ok' ? '\u2714' : m === 'x' ? '\u2718' : '').join()) return 'the card face\'s boxes read ' + boxes.join();
    if (!shown(log.querySelector('svg.face-truck')) || log.querySelectorAll('.face-rule').length !== F.lines) return 'the log face has no truck or not ' + F.lines + ' lines';
    const g = ['card', 'log'].map(k => shown(q('.ship-clip-glow-' + k)));
    if (glows && g.join() !== glows.join()) return 'the glows show ' + g.join() + ', expected ' + glows.join();
    return '';
  }, glows || null);
}

// The shipping log (1o): the end line a saved row's log must finish with (docs/lore/shipping-log-v0.1.md).  An
// approved fake's box (1p) always ends with its own line.
function logEndOk(L, x, tnp) {
  const last = x.log[x.log.length - 1][1], fill = t => t.split('{town}').join(x.town);
  if (tnp) return last === L.tnp.end;
  if (x.fake) return last === fill(L.fake.end);
  if (x.ok) return L.end.right.map(fill).includes(last);
  return last === fill(x.why.includes('Wrong item') ? L.end.item : x.why.includes('No stamp') ? L.end.noStamp : L.end.other);
}
// Every saved log: starts with the start line at 08:00, ends with its result's end line, has 7 to 9 lines with times
// that climb, and every middle line is a road or packing line from the config.  Returns a problem or ''.
async function logProblem(page, tnp) {
  return page.evaluate(([tnp, endSrc]) => {
    const logEndOk = eval('(' + endSrc + ')'), L = GW.CONFIG.shipping.log, S = GW.game.s.lastShift;
    if (!S) return 'no lastShift saved';
    for (const x of S.rows) {
      if (!x.log) continue;
      const f = t => t.split('{town}').join(x.town).split('{count}').join(String(x.qty)).split('{item}').join((GW.econ.itemDef(x.item) || {}).name);
      const mids = new Set((tnp ? L.tnp.road : L.road[x.region].concat(L.road.any)).concat(L.packing.map(p => f(p.text)), x.fake ? L.fake.road.map(f) : []));
      if (x.log[0][0] !== '08:00' || x.log[0][1] !== L.start) return x.town + ': does not start with the start line';
      if (!logEndOk(L, x, tnp)) return x.town + ': ends with "' + x.log[x.log.length - 1][1] + '"';
      const more = x.fake && !tnp ? 1 : 0;                                 // an approved fake's own line (1p)
      if (x.log.length < 7 + more || x.log.length > 9 + more) return x.town + ': ' + x.log.length + ' lines';
      if (x.log.some((e, k) => k && e[0] <= x.log[k - 1][0])) return x.town + ': the times do not climb';
      const bad = x.log.slice(1, -1).filter(e => !mids.has(e[1]));
      if (bad.length) return x.town + ': a line not from the config: ' + bad[0][1];
    }
    return '';
  }, [tnp, logEndOk.toString()]);
}

// After a shift (1o): the left clipboard reopens the report card (same rows, nothing scored), the right one opens the
// Shipping Log with one row per shipped box, a tap opens a box's log, and Escape steps back, then closes.
async function clipCheck(page, fail, orders) {
  const mid = async sel => { await toTab(page, sel); const b = await page.locator(sel).first().boundingBox(); return { x: b.x + b.width / 2, y: b.y + b.height / 2 }; };
  const s0 = await page.evaluate(() => GW.game.s.stonks + ',' + GW.game.s.shifts);
  // The news glows (1p): off with instructions off, on again with them on; each stops once its clipboard opens.
  await page.evaluate(() => document.documentElement.classList.add('no-hints'));
  let fp = await faceProblem(page, [false, false]);
  if (fp) fail('instructions off: ' + fp);
  await page.evaluate(() => document.documentElement.classList.remove('no-hints'));
  let c = await mid('.ship-clip-card'); await page.mouse.click(c.x, c.y);
  if (!await page.evaluate(() => GW.ship.cardOpen())) { fail('the Report Card clipboard did not open the card'); return; }
  const towns = await page.$$eval('.ship-card .card-town', t => t.map(x => x.textContent));
  if (towns.join() !== orders.map(o => o.town).join()) fail('the reopened card reads ' + towns.join());
  await page.keyboard.press('Escape');
  if (await page.evaluate(() => GW.game.s.stonks + ',' + GW.game.s.shifts) !== s0) fail('reopening the card scored again');
  fp = await faceProblem(page, [false, true]);
  if (fp) fail('after opening the card: ' + fp);
  c = await mid('.ship-clip-log'); await page.mouse.click(c.x, c.y);
  if (await page.evaluate(() => GW.ship.logMode()) !== 'list') { fail('the Log clipboard did not open the Shipping Log'); return; }
  const rows = await page.$$eval('.ship-log .log-row .log-town', t => t.map(x => x.textContent));
  if (rows.join() !== orders.map(o => o.town).join()) fail('the Shipping Log lists ' + rows.join());
  c = await mid('.ship-log .log-row'); await page.mouse.click(c.x, c.y);
  if (await page.evaluate(() => GW.ship.logMode()) !== 0) fail('a tap on a row did not open its log');
  const lines = await page.$$eval('.ship-log .log-entry', e => e.map(x => x.textContent));
  const saved = await page.evaluate(() => GW.game.s.lastShift.rows[0].log.map(e => e[0] + e[1]));
  if (lines.join('|') !== saved.join('|')) fail('the box\'s page does not show its saved log');
  const p = await logProblem(page, false);
  if (p) fail('log: ' + p);
  await page.keyboard.press('Escape');
  if (await page.evaluate(() => GW.ship.logMode()) !== 'list') fail('Escape did not step back to the list');
  c = await mid('.ship-log .log-row'); await page.mouse.click(c.x, c.y);
  const v = await page.locator('.ship-log-view').boundingBox();
  await page.mouse.click(v.x + 6, v.y + 6);                             // a tap anywhere on the room steps back too
  if (await page.evaluate(() => GW.ship.logMode()) !== 'list') fail('a tap did not step back to the list');
  await page.keyboard.press('Escape');
  if (await page.evaluate(() => GW.ship.logMode()) !== null) fail('Escape did not close the Shipping Log');
  fp = await faceProblem(page, [false, false]);
  if (fp) fail('after opening both: ' + fp);
  const kept = await page.evaluate(() => JSON.stringify(GW.game.s.lastShift.unread));
  if (kept !== '{"card":false,"log":false}') fail('the save does not remember both clipboards opened: ' + kept);
}
// Opens the Shipping Log from its clipboard and row k's log; returns the page's lines ('' if it did not open).
async function openLogRow(page, k) {
  const mid = async loc => { const b = await loc.boundingBox(); return { x: b.x + b.width / 2, y: b.y + b.height / 2 }; };
  let c = await mid(page.locator('.ship-clip-log')); await page.mouse.click(c.x, c.y);
  if (!await page.$('.ship-log .log-row')) return '';
  c = await mid(page.locator('.ship-log .log-row').nth(k)); await page.mouse.click(c.x, c.y);
  return (await page.$$eval('.ship-log .log-entry', e => e.map(x => x.textContent))).join('|');
}

// Drags the box on the bench onto the driver with the mouse and lets go (1n).
async function handToDriver(page) {
  const a = await page.locator('.ship-box:not(.is-stacked)').boundingBox(), d = await page.locator('.ship-driver img').boundingBox();
  const x0 = a.x + a.width / 2, y0 = a.y + a.height / 2, x1 = d.x + d.width / 2, y1 = d.y + d.height * 0.45;
  await page.mouse.move(x0, y0); await page.mouse.down();
  for (let i = 1; i <= 10; i++) await page.mouse.move(x0 + (x1 - x0) * i / 10, y0 + (y1 - y0) * i / 10);
  await page.mouse.up();
}

// Getting your own box (3d.1): from pack.fetch.from regions no box comes out on its own.  While the bench waits for
// one, this opens the supplies menu on its Packing tab, drags box tile `id` (default: the type the waiting order needs)
// onto the empty bench with the mouse, and closes the menu.  Returns the type it got, or null when none was waiting.
async function getBox(page, id) {
  if (!await page.evaluate(() => GW.ship.wantsBox())) return null;
  id = id || await page.evaluate(() => GW.ship.wantedBox());
  const click = async sel => { const b = await page.locator(sel).first().boundingBox(); await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2); await page.waitForTimeout(120); };
  if (await page.evaluate(() => GW.ship.menuKind()) !== 'supplies') await click('.ship-computer');
  if (await page.evaluate(() => GW.ship.supplyTab()) !== 'packing') await click('.ship-menu-supplies .ship-tab[data-tab="packing"]');
  await dragTile(page, `.ship-menu-supplies .supply-tile[data-supply="box:${id}"]`, await page.evaluate(() => GW.ship.benchSpot()));
  await page.keyboard.press('Escape'); await page.waitForTimeout(80);
  return await page.evaluate(() => GW.ship.bench().box);
}
// Drags a menu tile (by selector) with the mouse to the middle of rect `to` ({ x, y, width, height } on screen).
async function dragTile(page, sel, to) {
  const a = await page.locator(sel).first().boundingBox(), x0 = a.x + a.width / 2, y0 = a.y + a.height / 2, x1 = to.x + to.width / 2, y1 = to.y + to.height / 2;
  await page.mouse.move(x0, y0); await page.mouse.down();
  for (let i = 1; i <= 8; i++) await page.mouse.move(x0 + (x1 - x0) * i / 8, y0 + (y1 - y0) * i / 8);
  await page.mouse.up(); await page.waitForTimeout(120);
}

// Opens order i's slip full size, taps its APPROVED or DENIED button, and closes the slip (1l).
async function stampSlip(page, i, v) {
  const slip = page.locator('.ship-board .ship-slip').nth(i), b = await slip.boundingBox();
  await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2);
  const btn = await page.locator(`.ship-slip-view .slip-stamp-btn[data-verdict="${v}"]`).boundingBox();
  await page.mouse.click(btn.x + btn.width / 2, btn.y + btn.height / 2);
  await page.waitForTimeout(350);                                        // the stamp lands
  await page.keyboard.press('Escape');
}

// Glitter fakes and TNP's line (1l): before shift 4 no fakes come even at a 100% chance; from shift 4 a forced fake
// board has exactly one glitter slip (glitter on the board and full size).  DENIED: "Caught a fake!" (ours +5, TNP
// -5); APPROVED: "Approved a fake" (TNP +10), with the real orders DENIED reading "Denied a real order"; a one-order
// board with its fake DENIED is perfect (TNP -5 more); left unstamped, "Missed a fake" (TNP +5).  The STONKS screen
// then shows both lines and both numbers.
async function fakeCheck(page, errors) {
  const fail = m => errors.push('fakes: ' + m);
  const mid = async sel => { await toTab(page, sel); const b = await page.locator(sel).first().boundingBox(); return { x: b.x + b.width / 2, y: b.y + b.height / 2 }; };
  const s = () => page.evaluate(() => ({ stonks: GW.game.s.stonks, tnp: GW.game.s.tnp, shifts: GW.game.s.shifts }));
  const trip = async (shelf) => {
    await page.evaluate(n => GW.CONFIG.items.forEach(it => { GW.game.s.items[it.id] = n === 'socks' ? (it.id === 'socks' ? 40 : 0) : it.group === 'monsters' ? 0 : 40; }), shelf);
    const c = await mid('.ship-chain'); await page.mouse.click(c.x, c.y);
    await page.waitForFunction(() => GW.ship.tripState() === 'here', null, { timeout: 8000 });
    return page.evaluate(() => GW.ship.fakes());
  };
  const ship = async (tag) => {
    const c = await mid('.ship-chain'); await page.mouse.click(c.x, c.y);
    try { await page.waitForFunction(() => GW.ship.cardOpen(), null, { timeout: 12000 }); } catch (e) { fail(tag + ': no report card'); return null; }
    const card = await page.evaluate(() => ({ rows: [...document.querySelectorAll('.ship-card .card-row')].map(r => (r.classList.contains('is-right') ? 'ok:' : 'x:') + ((r.querySelector('.card-why') || {}).textContent || '')),
      total: document.querySelector('.ship-card .card-total').textContent }));
    await page.keyboard.press('Escape');
    return card;
  };
  await page.goto(URL + '?debug=1');
  await page.waitForTimeout(400);
  await page.click('[data-view="shipping"]');
  await page.waitForTimeout(300);
  await page.evaluate(() => { GW.CONFIG.shipping.fakes.chance = 1; GW.CONFIG.shipping.fakes.elfChance = 0; GW.game.s.shifts = 1; GW.game.s.tnp = 20; });
  let f = await trip('all');
  if (f.some(x => x)) fail('a glitter fake came before shift 4');
  await ship('shift 2');
  await page.evaluate(() => { GW.game.s.shifts = 3; });
  // A: the fake DENIED, the real orders left unstamped.
  let s0 = await s();
  f = await trip('all');
  const k = f.indexOf(true);
  if (f.filter(x => x).length !== 1) { fail(`a forced board has ${f.filter(x => x).length} fakes (expected 1)`); return; }
  if (!await page.$(`.ship-board .ship-slip:nth-child(${k + 1}).is-fake .slip-glitter .glitter-star`)) fail('the fake has no glitter on the board');
  if (await page.$$eval('.ship-board .slip-glitter', g => g.length) !== 1) fail('glitter on a real slip');
  const slip = page.locator('.ship-board .ship-slip').nth(k), b = await slip.boundingBox();
  await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2);
  if (!await page.$('.ship-slip-view .ship-slip.is-fake .slip-glitter .glitter-star')) fail('the open fake has no glitter');
  await page.keyboard.press('Escape');
  await stampSlip(page, k, 'denied');
  let card = await ship('A');
  let s1 = await s();
  if (card && card.rows[k] !== 'ok:Caught a fake!') fail(`a DENIED fake reads "${card.rows[k]}"`);
  if (card && card.rows.filter((r, i) => i !== k).some(r => r !== 'x:Not approved')) fail('unstamped real orders read ' + card.rows.join(' | '));
  const naPts = await page.evaluate(() => GW.CONFIG.shipping.score.notApproved.ours);
  if (s1.tnp !== s0.tnp - 5 || s1.stonks !== Math.max(0, s0.stonks + 5 + 2 * naPts) || s1.shifts !== s0.shifts + 1) fail(`caught: ${JSON.stringify(s0)} -> ${JSON.stringify(s1)}`);
  if (card && !card.total.includes('TNP: \u22125')) fail(`the card's bottom line reads "${card.total}"`);
  // B: the fake APPROVED, the real orders DENIED.
  f = await trip('all');
  const k2 = f.indexOf(true);
  for (let i = 0; i < f.length; i++) await stampSlip(page, i, i === k2 ? 'approved' : 'denied');
  if (await page.evaluate(() => GW.ship.activeOrder()) !== k2) fail('the APPROVED fake did not get the box');
  // Packed and handed over (1p), so it ships on GRIP's truck with its own log.
  const fid = await page.evaluate(k => GW.ship.orders()[k].item.id, k2);
  let fc = await mid('.ship-conveyor'); await page.mouse.click(fc.x, fc.y);
  await toTab(page, `.ship-menu-items .ship-tile[data-item="${fid}"]`); await page.locator(`.ship-menu-items .ship-tile[data-item="${fid}"]`).scrollIntoViewIfNeeded();
  const fa = await mid(`.ship-menu-items .ship-tile[data-item="${fid}"]`), fb = await mid('.ship-box:not(.is-stacked)');
  await page.mouse.move(fa.x, fa.y); await page.mouse.down();
  for (let i = 1; i <= 8; i++) await page.mouse.move(fa.x + (fb.x - fa.x) * i / 8, fa.y + (fb.y - fa.y) * i / 8);
  await page.mouse.up();
  await page.keyboard.press('Escape');
  fc = await mid('.ship-box:not(.is-stacked)'); await page.mouse.click(fc.x, fc.y);
  await handToDriver(page);
  await page.waitForTimeout(900);
  if (!await page.evaluate(k => !!GW.ship.packed()[k], k2)) fail('the APPROVED fake\'s box was not handed over');
  card = await ship('B');
  const s2 = await s();
  if (card && card.rows[k2] !== 'x:Approved a fake') fail(`an APPROVED fake reads "${card.rows[k2]}"`);
  if (card && card.rows.filter((r, i) => i !== k2).some(r => r !== 'x:Denied a real order')) fail('DENIED real orders read ' + card.rows.join(' | '));
  if (s2.tnp !== s1.tnp + 10) fail(`approved a fake: TNP ${s1.tnp} -> ${s2.tnp}`);
  // An approved fake's log (1p, lore v0.2): GRIP's lines, one of its own lines in the middle, and its own end.
  const fx = await page.evaluate(k => GW.game.s.lastShift.rows[k], k2), FL = await page.evaluate(() => GW.CONFIG.shipping.log);
  if (!fx || !fx.log || !fx.fake) fail('the approved fake\'s box has no log');
  else {
    const fill = t => t.split('{town}').join(fx.town), own = fx.log.map(e => e[1]).map((l, k) => FL.fake.road.map(fill).includes(l) ? k : -1).filter(k => k >= 0);
    if (fx.log[fx.log.length - 1][1] !== fill(FL.fake.end)) fail('the approved fake\'s log ends with "' + fx.log[fx.log.length - 1][1] + '"');
    if (own.length !== 1 || own[0] === 0 || own[0] === fx.log.length - 1) fail('the approved fake\'s log has its own line at ' + own.join());
    const lp = await logProblem(page, false);
    if (lp) fail('log: ' + lp);
  }
  // C: one order, a fake, DENIED: a perfect shift.
  f = await trip('socks');
  if (f.join() !== 'true') { fail('the one-order board is ' + f.join()); return; }
  await stampSlip(page, 0, 'denied');
  card = await ship('C');
  const s3 = await s();
  if (card && card.rows.join() !== 'ok:Caught a fake!') fail('the perfect fake shift reads ' + card.rows.join());
  if (s3.tnp !== s2.tnp - 10) fail(`a perfect shift with a caught fake: TNP ${s2.tnp} -> ${s3.tnp} (expected -10)`);
  // D: one fake left unstamped.
  await trip('socks');
  card = await ship('D');
  const s4 = await s();
  if (card && card.rows.join() !== 'x:Missed a fake') fail('an unstamped fake reads ' + card.rows.join());
  if (s4.tnp !== s3.tnp + 5) fail(`missed a fake: TNP ${s3.tnp} -> ${s4.tnp}`);
  await page.waitForTimeout(1200);
  const screen = await page.evaluate(() => ({ nums: [...document.querySelectorAll('.stonks-num')].map(n => n.textContent), lines: [...document.querySelectorAll('.stonks-chart polyline')].map(l => l.getAttribute('points').split(' ').length) }));
  if (screen.nums.join() !== s4.stonks + ',' + s4.tnp || screen.lines.length !== 2 || screen.lines.some(n => n < 2)) fail('the STONKS screen shows ' + JSON.stringify(screen));
  console.log(`fakes: none before shift 4; caught, approved, perfect caught, and missed all scored; TNP ${s0.tnp} -> ${s1.tnp} -> ${s2.tnp} -> ${s3.tnp} -> ${s4.tnp}`);
}

// TNP trips (1m), run in both layouts: with every trip forced TNP from shift 4, the first is the elf in his fake truck
// with no glitter (at a 100% glitter chance); sent away with nothing handed over, TNP drops by sentAway and the card is the one "sent packing"
// row.  The second is TNP too: one packed box handed over moves ours down and TNP up per box, the elf goes happy, and
// that row reads "Shipped to TNP" (the rest "Kept from TNP").  The third must be GRIP's (no more than 2 in a row):
// sent away with nothing stamped, every row reads "Not approved" at notApproved each.  Then 60 rolls at a 100%
// chance never give 3 TNP trips in a row, and none come before shift 4.
async function elfCheck(page, errors, name) {
  const fail = m => errors.push(`elves (${name}): ` + m);
  const mid = async (sel, n = 0) => { await toTab(page, sel); const b = await page.locator(sel).nth(n).boundingBox(); return { x: b.x + b.width / 2, y: b.y + b.height / 2 }; };
  const s = () => page.evaluate(() => ({ stonks: GW.game.s.stonks, tnp: GW.game.s.tnp }));
  const Sc = await page.evaluate(() => GW.CONFIG.shipping.score);
  const pull = async () => { const c = await mid('.ship-chain'); await page.mouse.click(c.x, c.y); };
  const arrive = async () => { await pull(); await page.waitForFunction(() => GW.ship.tripState() === 'here', null, { timeout: 8000 }); };
  const ship = async (tag) => {
    await pull();
    try { await page.waitForFunction(() => GW.ship.cardOpen(), null, { timeout: 12000 }); } catch (e) { fail(tag + ': no report card'); return null; }
    const card = await page.evaluate(() => [...document.querySelectorAll('.ship-card .card-row')].map(r => (r.classList.contains('is-right') ? 'ok:' : 'x:') +
      ((r.querySelector('.card-why') || r.querySelector('.card-note') || {}).textContent || '')));
    await page.keyboard.press('Escape');
    return card;
  };
  await page.goto(URL);                 // no debug bar: on a phone it covers the conveyor
  await page.waitForTimeout(400);
  await page.click('[data-view="shipping"]');
  await page.waitForTimeout(300);
  await page.evaluate(() => { const g = GW.game.s, F = GW.CONFIG.shipping.fakes; F.chance = 1; F.elfChance = 1; g.shifts = 3; g.tnpRow = 0; g.stonks = 40; g.tnp = 40;
    GW.CONFIG.items.forEach(it => { g.items[it.id] = it.group === 'monsters' ? 0 : 400; }); });
  // 1: sent packing.
  let s0 = await s();
  await arrive();
  const look = await page.evaluate(() => ({ tnp: GW.ship.tnpTrip(), truck: document.querySelector('.ship-truck').getAttribute('src'), driver: document.querySelector('.ship-driver img').getAttribute('src'),
    glitter: document.querySelectorAll('.ship-board .slip-glitter').length, P: GW.CONFIG.shipping.fleet.gnomerica.tnp }));
  if (!look.tnp) { fail('a forced TNP trip did not come'); return; }
  if (look.truck !== look.P.truck.img || look.driver !== look.P.driver.img) fail(`the TNP trip shows ${look.truck} and ${look.driver}`);
  if (look.glitter) fail('an elf\'s slip has glitter');
  let card = await ship('sent away');
  let s1 = await s();
  if (card && card.join() !== 'ok:' + Sc.sentPacking) fail('the sent-away card reads ' + card.join(' | '));
  if (s1.tnp !== s0.tnp + Sc.elf.sentAway.tnp || s1.stonks !== s0.stonks + Sc.elf.sentAway.ours) fail(`sent away: ${JSON.stringify(s0)} -> ${JSON.stringify(s1)}`);
  const fp = await faceProblem(page, [false, true]);                    // the faces in this layout (1p): one ✔, two empty; only the Log glows (1q)
  if (fp) fail('clipboard faces: ' + fp);
  // 2: one box handed to the elf.
  await arrive();
  if (!await page.evaluate(() => GW.ship.tnpTrip())) fail('the second forced trip was not TNP');
  await stampSlip(page, 0, 'approved');
  const id = await page.evaluate(() => GW.ship.orders()[0].item.id), n0 = await page.evaluate(i => GW.game.s.items[i], id), qty = await page.evaluate(() => GW.ship.orders()[0].qty);
  let c = await mid('.ship-conveyor'); await page.mouse.click(c.x, c.y);
  await toTab(page, `.ship-menu-items .ship-tile[data-item="${id}"]`); await page.locator(`.ship-menu-items .ship-tile[data-item="${id}"]`).scrollIntoViewIfNeeded();
  const a = await mid(`.ship-menu-items .ship-tile[data-item="${id}"]`), b = await mid('.ship-box:not(.is-stacked)');
  await page.mouse.move(a.x, a.y); await page.mouse.down();
  for (let i = 1; i <= 8; i++) await page.mouse.move(a.x + (b.x - a.x) * i / 8, a.y + (b.y - a.y) * i / 8);
  await page.mouse.up();
  await page.keyboard.press('Escape');
  c = await mid('.ship-box:not(.is-stacked)'); await page.mouse.click(c.x, c.y);
  if (await page.evaluate(() => GW.ship.boxState()) !== 'closed') fail('the elf\'s box did not close');
  await pull();
  await page.waitForTimeout(250);
  if (!await page.evaluate(h => document.querySelector('.ship-driver img').getAttribute('src') === h, look.P.driver.happy.img)) fail('the elf did not go happy');
  try { await page.waitForFunction(() => GW.ship.cardOpen(), null, { timeout: 12000 }); } catch (e) { fail('no card after filling'); return; }
  card = await page.evaluate(() => [...document.querySelectorAll('.ship-card .card-row')].map(r => (r.classList.contains('is-right') ? 'ok:' : 'x:') + ((r.querySelector('.card-why') || {}).textContent || '')));
  await page.keyboard.press('Escape');
  const s2 = await s();
  if (card[0] !== 'x:' + Sc.reasons.shippedTnp || card.slice(1).some(r => r !== 'ok:' + Sc.kept)) fail('the filled card reads ' + card.join(' | '));
  if (s2.stonks !== s1.stonks + Sc.elf.shipped.ours || s2.tnp !== s1.tnp + Sc.elf.shipped.tnp) fail(`filled: ${JSON.stringify(s1)} -> ${JSON.stringify(s2)}`);
  if (await page.evaluate(i => GW.game.s.items[i], id) !== n0 - qty) fail('the shelf did not drop for the box shipped to TNP');
  // The elf's box has a TNP log (1o): only it has one (the kept orders have none), built from TNP's lines.
  const tnpLogs = await page.evaluate(() => GW.game.s.lastShift.rows.map(x => !!x.log).join());
  if (tnpLogs !== ['true'].concat(card.slice(1).map(() => 'false')).join()) fail('the TNP shift\'s logs: ' + tnpLogs);
  const tp = await logProblem(page, true);
  if (tp) fail('TNP log: ' + tp);
  if (name === 'desktop' || name === 'phone') {
    const lines = await openLogRow(page, 0);
    if (!lines.endsWith(await page.evaluate(() => GW.CONFIG.shipping.log.tnp.end))) fail('the TNP box\'s page does not end with the North Pole: ' + lines);
    if (process.env.SHOTS) await page.screenshot({ path: path.join(OUT, `1o-${name === 'desktop' ? 'wide' : 'tall'}-day-log-tnp.png`) });
    await page.keyboard.press('Escape'); await page.keyboard.press('Escape');
    if (await page.evaluate(() => GW.ship.logMode()) !== null) fail('the TNP log did not close');
  }
  // 3: GRIP's, sent away unstamped (glitter off again: the elf's boards had none at a 100% chance).
  await page.evaluate(() => { GW.CONFIG.shipping.fakes.chance = 0; });
  await arrive();
  if (await page.evaluate(() => GW.ship.tnpTrip())) fail('a third TNP trip in a row');
  const nOrders = await page.evaluate(() => GW.ship.orders().length);
  card = await ship('unstamped GRIP');
  const s3 = await s();
  if (card && (card.length !== nOrders || card.some(r => r !== 'x:' + Sc.reasons.notApproved))) fail('the unstamped GRIP board reads ' + (card || []).join(' | '));
  if (s3.stonks !== s2.stonks + nOrders * Sc.notApproved.ours || s3.tnp !== s2.tnp) fail(`not approved: ${JSON.stringify(s2)} -> ${JSON.stringify(s3)}`);
  // Many rolls.
  const rolls = await page.evaluate(() => { const g = GW.game.s, out = []; g.tnpRow = 0; for (let i = 0; i < 60; i++) out.push(GW.ship.testRoll() ? 'T' : 'G');
    GW.CONFIG.shipping.fakes.elfChance = 0.5; for (let i = 0; i < 200; i++) out.push(GW.ship.testRoll() ? 'T' : 'G');
    g.shifts = 0; GW.CONFIG.shipping.fakes.elfChance = 1; const early = GW.ship.testRoll(); g.tnpRow = 0; return { seq: out.join(''), early }; });
  if (/TTT/.test(rolls.seq)) fail('3 TNP trips in a row: ' + rolls.seq);
  if (!/TT/.test(rolls.seq)) fail('never 2 TNP trips in a row at a 100% chance');
  if (rolls.early) fail('a TNP trip before shift 4');
  console.log(`elves (${name}): sent packing (TNP ${s0.tnp} -> ${s1.tnp}), filled (ours ${s1.stonks} -> ${s2.stonks}, TNP ${s1.tnp} -> ${s2.tnp}), then GRIP Not approved x${nOrders}; 260 rolls, never 3 in a row`);
}

// Leaving mid-trip (1f): a view button shows the warning; Stay keeps the trip; Send it off scores the shift, shows
// the card, and lands on the tapped view once the card closes.  Leaving after the chain is pulled waits for the card.
// The polish (1k): the door rolls up before the truck comes in and the trip completes.  The supplies menu (2i): after
// its first opening it opens on Packing while the box is open, and a tapped tab stays only until the menu closes.
async function polishCheck(page, errors) {
  const fail = m => errors.push('polish: ' + m);
  const mid = async sel => { await toTab(page, sel); const b = await page.locator(sel).first().boundingBox(); return { x: b.x + b.width / 2, y: b.y + b.height / 2 }; };
  const tab = () => page.evaluate(() => GW.ship.supplyTab());
  const openRoom = async () => {
    await page.reload(); await page.waitForTimeout(400);
    await page.click('[data-view="shipping"]'); await page.waitForTimeout(300);
    await page.evaluate(() => { GW.CONFIG.shipping.fakes.elfChance = 0; GW.CONFIG.items.forEach(it => { GW.game.s.items[it.id] = it.group === 'monsters' ? 0 : 40; }); });
  };
  await openRoom();
  let c = await mid('.ship-chain'); await page.mouse.click(c.x, c.y);
  await page.waitForTimeout(150);
  const rolling = await page.evaluate(() => { const d = document.querySelector('.ship-door'); return !d.hidden && d.getAnimations().length > 0 && getComputedStyle(document.querySelector('.ship-truck')).visibility === 'hidden'; });
  if (!rolling) fail('the door did not roll up ahead of the truck');
  try { await page.waitForFunction(() => GW.ship.tripState() === 'here', null, { timeout: 8000 }); } catch (e) { fail('the trip did not arrive with the rolling door'); return; }
  if (await page.evaluate(() => !document.querySelector('.ship-door').hidden)) fail('the rolled-up door still shows');
  c = await mid('.ship-computer'); await page.mouse.click(c.x, c.y);
  if (await tab() !== 'packing') fail('after a reload, an open box opened the supplies menu on ' + await tab());
  c = await mid('.ship-tab[data-tab="rules"]'); await page.mouse.click(c.x, c.y);
  if (await tab() !== 'rules') fail('a tap on the Rules tab did not show it');
  await page.keyboard.press('Escape');
  c = await mid('.ship-chain'); await page.mouse.click(c.x, c.y);    // send him off unpacked: the door rolls down after the truck
  try { await page.waitForFunction(() => GW.ship.cardOpen(), null, { timeout: 12000 }); } catch (e) { fail('no report card after the door rolled down'); return; }
  if (await page.evaluate(() => GW.ship.isOpen() || !document.querySelector('.ship-door').hidden)) fail('the door did not end closed');
  await page.keyboard.press('Escape');
  await openRoom();
  c = await mid('.ship-chain'); await page.mouse.click(c.x, c.y);
  await page.waitForFunction(() => GW.ship.tripState() === 'here', null, { timeout: 8000 });
  c = await mid('.ship-computer'); await page.mouse.click(c.x, c.y);
  if (await tab() !== 'packing') fail('the tapped Rules tab outlasted the menu closing');
  await page.keyboard.press('Escape');
  console.log('polish: the supplies menu\'s opening tab after a reload and the rolling door ok');
}

// The supplies menu's tabs (2i), at 412 x 915 and 390 x 844 (touch) and 1280 x 800, with all ten regions: the tabs
// in order, one page at a time, an empty section's tab hidden; the opening tab (Rules the first time, then Packing
// with no box or an open one, Stickers with a closed one; a tapped tab stays until the menu closes); the Stamps tab
// (all ten with no scrolling on the phones, every name inside its tile); the Stickers tab (every name, each line,
// inside its tile's border, 3f); the Rules tab scrolling (a finger on the
// phones, the wheel on desktop) and showing with instructions off; the tab bar never starting a drag; and a drag
// from each tab (peanuts, FRAGILE, SHARP, a region stamp) landing on the box.  Screenshots of each tab.
async function tabsCheck(browser, errors) {
  for (const [name, viewport, touch] of [['412x915', { width: 412, height: 915 }, true], ['390x844', { width: 390, height: 844 }, true], ['1280x800', { width: 1280, height: 800 }, false]]) {
    const fail = m => errors.push(`supplies tabs (${name}): ` + m);
    const ctx = await browser.newContext({ viewport, hasTouch: touch, isMobile: touch });
    const page = await ctx.newPage();
    page.on('pageerror', e => fail('page error: ' + e.message));
    const mid = async sel => { await toTab(page, sel); const b = await page.locator(sel).first().boundingBox(); return { x: b.x + b.width / 2, y: b.y + b.height / 2 }; };
    const tap = async sel => { const c = await mid(sel); await page.mouse.click(c.x, c.y); await page.waitForTimeout(80); };
    const dragTo = async (from, to) => {
      await toTab(page, from); await page.locator(from).first().scrollIntoViewIfNeeded();
      const a = await mid(from), b = await mid(to);
      await page.mouse.move(a.x, a.y); await page.mouse.down();
      for (let i = 1; i <= 8; i++) await page.mouse.move(a.x + (b.x - a.x) * i / 8, a.y + (b.y - a.y) * i / 8);
      await page.mouse.up(); await page.waitForTimeout(200);
    };
    const BOX = '.ship-box:not(.is-stacked)', LIST = '.ship-menu-supplies .ship-menu-list';
    const tab = () => page.evaluate(() => GW.ship.supplyTab());
    const panes = () => page.$$eval('.ship-menu-supplies .ship-pane', p => p.filter(x => !x.hidden && x.offsetParent).map(x => x.dataset.tab).join());
    const bench = () => page.evaluate(() => GW.ship.bench());
    const shot = f => page.screenshot({ path: path.join(OUT, `2i-${name}-${f}.png`) });
    const openSupplies = async () => { if (await page.evaluate(() => GW.ship.menuKind()) !== 'supplies') await tap('.ship-computer'); };
    await page.goto(URL + '?debug=1');
    await page.waitForTimeout(400);
    await page.evaluate(() => { const s = GW.game.s; GW.CONFIG.shipping.tutorial.pages.forEach(p => { s.tutorial.seen[p.id] = true; }); s.regions = 10; s.shifts = 0;
      GW.CONFIG.shipping.fakes.elfChance = 0; GW.CONFIG.shipping.orders.count = 1;
      GW.CONFIG.items.forEach(i => { s.items[i.id] = i.id === 'scissors' ? 40 : 0; }); GW.DESTINATIONS.places.forEach(p => { p.buys = ['scissors']; }); });
    await page.click('[data-view="shipping"]'); await page.waitForTimeout(400);
    await page.addStyleTag({ content: '.debug-bar { display: none !important; }' });   // it covers the belt on a phone

    // First opening: Rules, the tabs in order, one page at a time.
    await tap('.ship-computer');
    if (await tab() !== 'rules') fail('a fresh browser opened on ' + await tab());
    if (await page.$$eval('.ship-menu-supplies .ship-tab', t => t.map(x => x.textContent).join()) !== 'Rules,Packing,Stickers,Stamps,White Pages') fail('the tabs are not Rules, Packing, Stickers, Stamps, White Pages');
    if (await panes() !== 'rules') fail('pages showing: ' + await panes());
    await page.evaluate(() => document.documentElement.classList.add('no-hints'));
    if (await panes() !== 'rules' || await page.$$eval('.ship-pane-rules .ship-rule', r => r.length) !== 6) fail('the Rules tab does not show its 6 rules with instructions off');   // 3c: the cooler's line
    await page.evaluate(() => document.documentElement.classList.remove('no-hints'));
    const sz = await page.$eval(LIST, l => ({ sh: l.scrollHeight, ch: l.clientHeight }));
    if (sz.sh > sz.ch + 1) {                                 // the Rules page scrolls inside the menu
      const r = await page.locator('.ship-pane-rules').boundingBox(), x = r.x + r.width / 2, y = r.y + Math.min(r.height, sz.ch) - 20;
      if (touch) {
        const cdp = await ctx.newCDPSession(page);
        await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
        for (let i = 1; i <= 8; i++) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y: y - i * 12 }] });
        await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
      } else { await page.mouse.move(x, y); await page.mouse.wheel(0, 200); }
      await page.waitForTimeout(200);
      if (!(await page.$eval(LIST, l => l.scrollTop) > 0)) fail('the Rules tab did not scroll');
      await page.$eval(LIST, l => { l.scrollTop = 0; });
    } else console.log(`supplies tabs (${name}): the rules fit without scrolling`);
    await shot('rules');
    for (const t of ['packing', 'stickers', 'stamps']) {
      await tap(`.ship-tab[data-tab="${t}"]`);
      if (await tab() !== t || await panes() !== t) fail(`a tap on ${t} shows ${await panes()}`);
      await shot(t);
      if (t === 'stickers') {                                // every name inside its tile's border, each line (3f: ELECTRONICS)
        const sk = await page.evaluate(() => [...document.querySelectorAll('.ship-pane-stickers .supply-tile')].map(t => {
          const n = t.querySelector('.tile-name'), r = document.createRange(), b = t.getBoundingClientRect(), e = t.clientLeft; r.selectNodeContents(n);
          const out = [...r.getClientRects()].some(a => a.left < b.left + e - 0.5 || a.right > b.right - e + 0.5);
          return { name: n.textContent, out, room: Math.round(Math.min(...[...r.getClientRects()].map(a => Math.min(a.left - b.left - e, b.right - e - a.right)))) }; }));
        if (sk.length !== 4) fail(`the Stickers tab has ${sk.length} tiles`);
        const so = sk.filter(x => x.out).map(x => x.name);
        if (so.length) fail('Stickers names outside their tiles: ' + so.join(', '));
        console.log(`supplies tabs (${name}): Stickers names inside their tiles, least room ${Math.min(...sk.map(x => x.room))} px`);
      }
    }
    // All ten stamps, every name inside its tile; no scrolling on the phones.
    const st = await page.evaluate(sel => { const l = document.querySelector(sel), tiles = [...l.querySelectorAll('.ship-pane-stamps .supply-tile')];
      const out = tiles.filter(t => { const n = t.querySelector('.tile-name'), r = document.createRange(); r.selectNodeContents(n);
        const a = r.getBoundingClientRect(), b = t.getBoundingClientRect(); return a.left < b.left || a.right > b.right; }).map(t => t.querySelector('.tile-name').textContent);
      const lr = l.getBoundingClientRect(), low = tiles.filter(t => t.getBoundingClientRect().bottom > lr.bottom + 1).length;
      return { n: tiles.length, out, scroll: l.scrollHeight > l.clientHeight + 1, low, cols: getComputedStyle(tiles[0].parentNode).gridTemplateColumns.split(' ').length }; }, LIST);
    if (st.n !== 10) fail(`the Stamps tab has ${st.n} stamps`);
    if (st.out.length) fail('names outside their tiles: ' + st.out.join(', '));
    if (touch && (st.scroll || st.low || st.cols < 5)) fail(`the Stamps tab does not show all ten at once (${st.cols} across, ${st.low} below the window)`);
    console.log(`supplies tabs (${name}): stamps ${st.cols} across${st.scroll ? ', scrolling' : ', no scrolling'}`);
    // An empty section has no tab.
    await page.keyboard.press('Escape');
    await page.evaluate(() => { const K = GW.CONFIG.shipping.pack; window._st = [K.stickers.list, K.warn.list]; K.stickers.list = []; K.warn.list = []; });
    await tap('.ship-computer');
    if (await page.$$eval('.ship-menu-supplies .ship-tab', t => t.map(x => x.dataset.tab).join()) !== 'rules,packing,stamps,pages') fail('an empty Stickers section kept its tab');
    await page.keyboard.press('Escape');
    await page.evaluate(() => { const K = GW.CONFIG.shipping.pack; K.stickers.list = window._st[0]; K.warn.list = window._st[1]; });
    // No box: Packing.  A tapped tab stays while the menu is open.
    await tap('.ship-computer');
    if (await tab() !== 'packing') fail('with no box the menu opened on ' + await tab());
    await page.keyboard.press('Escape');
    await tap('.ship-chain');
    await page.waitForFunction(() => GW.ship.tripState() === 'here', null, { timeout: 10000 }).catch(() => fail('the driver did not arrive'));
    await page.waitForTimeout(200);
    { const b = await page.locator('.ship-board .ship-slip').nth(0).boundingBox(); await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2); await page.waitForTimeout(250);
      const btn = await page.locator('.ship-slip-view .slip-stamp-btn[data-verdict="approved"]').boundingBox(); await page.mouse.click(btn.x + btn.width / 2, btn.y + btn.height / 2);
      await page.waitForTimeout(350); await page.keyboard.press('Escape'); await page.waitForTimeout(150); }
    await getBox(page);                                   // 10 regions: the player gets the box (3d.1)
    await tap('.ship-computer');
    if (await tab() !== 'packing') fail('with an open box the menu opened on ' + await tab());
    await tap('.ship-tab[data-tab="stamps"]');
    await dragTo('.supply-tile[data-supply="stamp:gnomerica"]', BOX);   // the open box shakes it off; the tab stays
    if (await tab() !== 'stamps') fail('the tapped Stamps tab did not stay while the menu was open');
    { const a = await page.locator('.ship-tab[data-tab="packing"]').boundingBox(), b = await page.locator(BOX).boundingBox();   // the tab bar never starts a drag
      await page.mouse.move(a.x + a.width / 2, a.y + a.height / 2); await page.mouse.down();
      for (let i = 1; i <= 8; i++) await page.mouse.move(a.x + a.width / 2 + (b.x + b.width / 2 - a.x - a.width / 2) * i / 8, a.y + a.height / 2 + (b.y + b.height / 2 - a.y - a.height / 2) * i / 8);
      const ghost = await page.$('.ship-ghost'); await page.mouse.up(); await page.waitForTimeout(150);
      if (ghost || (await bench()).inside.length) fail('a drag from the tab bar picked something up'); }
    await dragTo('.supply-tile[data-supply="supply:peanuts"]', BOX);   // from Packing
    if ((await bench()).inside.join() !== 'peanuts') fail('peanuts from the Packing tab did not land: ' + JSON.stringify(await bench()));
    await page.keyboard.press('Escape');
    await tap('.ship-conveyor');
    await dragTo('.ship-menu-items .ship-tile[data-item="scissors"]', BOX);
    await page.keyboard.press('Escape');
    await tap(BOX);
    if (await page.evaluate(() => GW.ship.boxState()) !== 'closed') fail('the box did not close');
    await tap('.ship-computer');
    if (await tab() !== 'stickers') fail('with a closed box the menu opened on ' + await tab());
    await dragTo('.supply-tile[data-supply="sticker:fragile"]', BOX);
    await dragTo('.supply-tile[data-supply="warn:sharp"]', BOX);
    await dragTo('.supply-tile[data-supply="stamp:gnufoundland"]', BOX);   // from Stamps (toTab taps it)
    const b = await bench();
    if (b.outside.join() !== 'fragile,sharp' || b.stamp !== 'gnufoundland') fail('drags from Stickers and Stamps: ' + JSON.stringify(b));
    if (name === '1280x800') { await tap('.ship-tab[data-tab="stamps"]'); await shot('menu'); }
    await page.keyboard.press('Escape');
    await ctx.close();
  }
  console.log('supplies tabs: order, opening tab, Stamps fit, Rules scroll, drags from every tab ok');
  await cueCheck(browser, errors);   // 3d
}

async function leaveCheck(page, errors) {
  const fail = m => errors.push('leaving: ' + m);
  const mid = async sel => { await toTab(page, sel); const b = await page.locator(sel).first().boundingBox(); return { x: b.x + b.width / 2, y: b.y + b.height / 2 }; };
  const open = async () => { const c = await mid('.ship-chain'); await page.mouse.click(c.x, c.y);
    await page.waitForFunction(() => GW.ship.tripState() === 'here', null, { timeout: 8000 }); };
  await page.goto(URL + '?debug=1');
  await page.waitForTimeout(400);
  await page.click('[data-view="shipping"]');
  await page.waitForTimeout(300);
  await page.evaluate(() => { GW.CONFIG.shipping.fakes.elfChance = 0; GW.CONFIG.items.forEach(it => { GW.game.s.items[it.id] = 5000; }); });
  await page.click('[data-view="floor"]');
  if (await page.evaluate(() => GW.ship.warnOpen() || GW.game.s.view !== 'floor')) fail('leaving with the door closed warned or did not leave');
  await page.click('[data-view="shipping"]');
  await page.waitForTimeout(300);
  await page.evaluate(() => { GW.CONFIG.shipping.fakes.elfChance = 0; GW.CONFIG.items.forEach(it => { GW.game.s.items[it.id] = 5000; }); });
  await open();
  const orders = await page.evaluate(() => JSON.stringify(GW.ship.orders().map(o => o.item.id)));
  const h0 = await page.evaluate(() => GW.game.s.stonksHistory.length);
  await page.click('[data-view="floor"]');
  if (!await page.evaluate(() => GW.ship.warnOpen())) { fail('no warning mid-trip'); return; }
  if (await page.evaluate(() => GW.game.s.view) !== 'shipping') fail('the view switched under the warning');
  await page.click('.warn-stay');
  if (await page.evaluate(() => GW.ship.warnOpen() || GW.ship.tripState() !== 'here' || GW.game.s.view !== 'shipping')) fail('Stay changed something');
  if (await page.evaluate(() => JSON.stringify(GW.ship.orders().map(o => o.item.id))) !== orders) fail('Stay changed the orders');
  await page.click('[data-view="machine"]');
  await page.keyboard.press('Escape');
  if (await page.evaluate(() => GW.ship.warnOpen() || GW.game.s.view !== 'shipping')) fail('Escape did not close the warning');
  await page.click('[data-view="floor"]');
  await page.click('.warn-go');
  if (await page.evaluate(() => GW.game.s.stonksHistory.length) !== h0 + 1) fail('Send it off did not score the shift');
  try { await page.waitForFunction(() => GW.ship.cardOpen(), null, { timeout: 12000 }); } catch (e) { fail('no report card after Send it off'); return; }
  const wrong = await page.$$eval('.ship-card .card-row.is-wrong', r => r.length);
  if (wrong !== JSON.parse(orders).length) fail(`the card shows ${wrong} misses (expected every order Not approved)`);
  if (await page.evaluate(() => GW.game.s.view) !== 'shipping') fail('the view switched before the card closed');
  await page.keyboard.press('Escape');
  if (await page.evaluate(() => GW.game.s.view) !== 'floor') fail('did not land on the Shop Floor after the card');
  // After the pull: no warning, the trip finishes, the card shows, then the view switches.
  await page.click('[data-view="shipping"]');
  await page.waitForTimeout(300);
  await page.evaluate(() => { GW.CONFIG.shipping.fakes.elfChance = 0; GW.CONFIG.items.forEach(it => { GW.game.s.items[it.id] = 5000; }); });
  await open();
  const c = await mid('.ship-chain'); await page.mouse.click(c.x, c.y);
  await page.click('[data-view="machine"]');
  if (await page.evaluate(() => GW.ship.warnOpen() || GW.game.s.view !== 'shipping')) fail('leaving after the pull warned or skipped the card');
  try { await page.waitForFunction(() => GW.ship.cardOpen(), null, { timeout: 12000 }); } catch (e) { fail('no report card when leaving after the pull'); return; }
  await page.mouse.click(c.x, c.y);    // any tap closes the card
  if (await page.evaluate(() => GW.game.s.view) !== 'machine') fail('did not land on the Machine after the card');
  console.log('leaving: warning, Stay, Escape, Send it off, and leaving after the pull all ok');
}

// The tutorial (1q), on both layouts, from a fresh save: each page shows at its moment and only once, fits the screen
// with its picture, and only a real tap or Enter on "Got it!" closes it (a script's click, a tap on the room, Escape,
// and a tap in the first armMs do nothing, and the room under it hears nothing).  Pages due together queue (stamp,
// then fakes, on a save at the fakes shift).  An older save skips the pages it has lived through; ?tutorial=reset
// brings them back.  The How to Ship bookshelf (1q.1) shows on the wall with no words, answers taps, and opens the
// book with only the seen pages, with back and next.  It glows from the first page seen until the book is first
// opened (saved), and not with instructions off.  Day shows the day shelf and Night the painted night shelf, with no
// brightness filter (1q.2).  A good shift shows its line and counts; a shift with an approved
// glitter fake and every real order right does not (1q.1); a TNP trip does not either.  After a shift only the Log clipboard glows (the card that
// popped up on its own counts as opened), and the card's clipboard does not glow while that card is on its way.
async function tutorialCheck(page, errors, name) {
  const fail = m => errors.push(`tutorial (${name}): ` + m);
  const mid = async sel => { await toTab(page, sel); const b = await page.locator(sel).first().boundingBox(); return { x: b.x + b.width / 2, y: b.y + b.height / 2 }; };
  const tap = async sel => { const c = await mid(sel); await page.mouse.click(c.x, c.y); };
  const cur = () => page.evaluate(() => GW.tutorial.current());
  const seen = () => page.evaluate(() => GW.tutorial.seenList().join());
  const arm = () => page.waitForTimeout(450);                          // past the page's armMs
  const got = async () => { await arm(); await tap('.tut-got'); await page.waitForTimeout(100); };
  const shelf = (only) => page.evaluate(o => GW.CONFIG.items.forEach(it => { GW.game.s.items[it.id] = o ? (o.split(',').includes(it.id) ? 40 : 0) : it.group === 'monsters' ? 0 : 40; }), only || null);
  const arrive = async () => { await tap('.ship-chain'); await page.waitForFunction(() => GW.ship.tripState() === 'here', null, { timeout: 10000 }); };
  const ship = async () => { await tap('.ship-chain'); await page.waitForFunction(() => GW.ship.cardOpen(), null, { timeout: 15000 }); };
  const setSave = (edit) => page.evaluate(src => { const k = GW.CONFIG.saveKey, o = JSON.parse(localStorage.getItem(k)); eval(src)(o);
    GW.state.save = () => false; localStorage.setItem(k, JSON.stringify(o)); }, edit.toString());
  // A fresh save.
  await page.evaluate(() => { GW.state.save = () => false; localStorage.clear(); });
  await page.goto(URL);
  await page.waitForTimeout(500);
  if (await seen() !== '') fail('a fresh save has seen pages: ' + await seen());
  await page.evaluate(() => { const F = GW.CONFIG.shipping.fakes; F.chance = 0; F.elfChance = 0; });
  await page.click('[data-view="shipping"]');
  await page.waitForTimeout(300);
  if (await cur() !== 'welcome') { fail('the welcome page did not show on entering the Shipping view (' + await cur() + ')'); return; }
  // The bookshelf (1q.1): the painted shelf, no words, its screen reader name, inside the room; no glow before a page is seen.
  const sh = await page.evaluate(() => { const b = document.querySelector('.ship-book'), i = b.querySelector('img'), r = b.getBoundingClientRect(), R = document.getElementById('ship').getBoundingClientRect();
    return { art: !!i && i.complete && i.naturalWidth > 0 && i.getAttribute('src') === GW.CONFIG.shipping.tutorial.book.img, words: b.textContent.trim(), spans: b.querySelectorAll('span').length,
      label: b.getAttribute('aria-label'), inRoom: r.left >= R.left && r.top >= R.top && r.right <= R.right && r.bottom <= R.bottom && r.width > 20 && r.height > 10, glow: GW.ship.bookGlow() }; });
  if (!sh.art || sh.words || sh.spans || sh.label !== 'How to Ship' || !sh.inRoom) fail('the bookshelf: ' + JSON.stringify(sh));
  if (sh.glow) fail('the bookshelf glowed before any page was seen');
  // Day and Night (1q.2): Day shows the day shelf, Night Nathan's painted night shelf with no brightness filter on it.
  const dn = await page.evaluate(async () => { const was = GW.theme.setting(), out = {};
    for (const t of ['day', 'night']) { GW.theme.set(t); const b = document.querySelector('.ship-book'), i = b.querySelector('img');
      if (!i.complete) await new Promise(r => { i.onload = i.onerror = r; });
      out[t] = { src: i.getAttribute('src'), ok: i.naturalWidth > 0, night: document.documentElement.classList.contains('night'),
        filter: getComputedStyle(b).filter + ' / ' + getComputedStyle(i).filter }; }
    GW.theme.set(was); return out; });
  if (dn.day.src !== 'assets/packing/how_to_ship_shelf.webp' || !dn.day.ok || dn.day.night) fail('the Day bookshelf: ' + JSON.stringify(dn.day));
  if (dn.night.src !== 'assets/packing/how_to_ship_shelf_night.webp' || !dn.night.ok || !dn.night.night) fail('the Night bookshelf: ' + JSON.stringify(dn.night));
  if (dn.night.filter !== 'none / none') fail('the Night bookshelf has a filter on it: ' + dn.night.filter);
  const fit = await page.evaluate(() => { const r = document.querySelector('.tut-page').getBoundingClientRect(), p = document.querySelector('.tut-pic');
    return { ok: r.top >= 0 && r.left >= 0 && r.bottom <= innerHeight && r.right <= innerWidth, pic: p.complete && p.naturalWidth > 0, h: Math.round(r.height) }; });
  if (!fit.ok) fail(`the page does not fit the screen (${fit.h} px tall)`);
  if (!fit.pic) fail('the welcome page\'s picture did not load');
  // Only a real tap or Enter, after armMs, closes it.
  await page.waitForTimeout(450);
  await page.evaluate(() => { const b = document.querySelector('.tut-got'); b.click(); b.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })); });
  if (await cur() !== 'welcome') fail('a script\'s click closed the page');
  await tap('.ship-chain');
  await page.keyboard.press('Escape');
  if (await cur() !== 'welcome') fail('a tap on the room or Escape closed the page');
  if (await page.evaluate(() => GW.ship.tripState()) !== 'closed') fail('the room heard a tap under the page');
  await got();
  if (await cur() !== null || await seen() !== 'welcome') fail('Got it! did not close the welcome page: ' + await cur() + ' / ' + await seen());
  if (!await page.evaluate(() => GW.ship.bookGlow())) fail('the bookshelf did not glow once the book had its first page');
  // A tip: no glow with instructions off.
  if (await page.evaluate(() => { document.documentElement.classList.add('no-hints'); const f = getComputedStyle(document.querySelector('.ship-book-art')).filter;
    document.documentElement.classList.remove('no-hints'); return f; }) !== 'none') fail('the bookshelf glowed with instructions off');
  await page.click('[data-view="machine"]'); await page.click('[data-view="shipping"]'); await page.waitForTimeout(200);
  if (await cur() !== null) fail('the welcome page showed twice');
  // The first orders: the stamp page (fakes not yet: shift 1).  A tap in its first moment does nothing; Enter closes it.
  await shelf();
  await arrive();
  if (await cur() !== 'stamp') fail('the stamp page did not show with the first orders (' + await cur() + ')');
  await tap('.tut-got');
  if (await cur() !== 'stamp') fail('a tap in the page\'s first moment closed it');
  await arm(); await page.keyboard.press('Enter'); await page.waitForTimeout(100);
  if (await cur() !== null) fail('Enter did not close the stamp page');
  // The first box on the bench: the pack page.  The first box closed: the hand page.
  await stampSlip(page, 0, 'approved');
  if (await cur() !== 'pack') fail('the pack page did not show with the first box (' + await cur() + ')');
  await got();
  await page.keyboard.press('Escape');                                   // stampSlip's Escape was the page's to swallow
  const item = await page.evaluate(() => GW.ship.orders()[0].item.id);
  await tap('.ship-conveyor');
  await toTab(page, `.ship-menu-items .ship-tile[data-item="${item}"]`); await page.locator(`.ship-menu-items .ship-tile[data-item="${item}"]`).scrollIntoViewIfNeeded();
  { const a = await mid(`.ship-menu-items .ship-tile[data-item="${item}"]`), b = await mid('.ship-box:not(.is-stacked)');
    await page.mouse.move(a.x, a.y); await page.mouse.down();
    for (let i = 1; i <= 8; i++) await page.mouse.move(a.x + (b.x - a.x) * i / 8, a.y + (b.y - a.y) * i / 8);
    await page.mouse.up(); }
  await page.keyboard.press('Escape');
  if (await cur() !== null) fail('a page showed before the box was closed: ' + await cur());
  await tap('.ship-box:not(.is-stacked)');
  if (await cur() !== 'hand') fail('the hand page did not show when the box closed (' + await cur() + ')');
  await got();
  if (await seen() !== 'welcome,stamp,pack,hand') fail('seen after the first shift\'s pages: ' + await seen());
  // The shift (not good: two orders left unstamped): only the Log glows after it, and the card's clipboard never
  // glows while its card is on the way.
  await tap('.ship-chain');
  await page.waitForTimeout(200);
  if (await page.evaluate(() => GW.ship.clipGlow('card'))) fail('the card clipboard glowed while its card was on the way');
  await page.waitForFunction(() => GW.ship.cardOpen(), null, { timeout: 15000 });
  await page.keyboard.press('Escape');
  if (await page.evaluate(() => GW.ship.clipGlow('card') + ',' + GW.ship.clipGlow('log') + ',' + JSON.stringify(GW.game.s.lastShift.unread)) !== 'false,true,{"card":false,"log":true}')
    fail('after a shift the glows are ' + await page.evaluate(() => GW.ship.clipGlow('card') + ',' + GW.ship.clipGlow('log')));
  if (await page.evaluate(() => GW.game.s.goodShifts) !== 0) fail('a shift with misses counted as good');
  // Each page only once: the next trip shows nothing.
  await shelf(); await arrive();
  if (await cur() !== null) fail('a page showed again on the second trip: ' + await cur());
  await ship(); await page.keyboard.press('Escape');
  // A good shift: one Socks order, packed right.  packSoft packs each box on the bench right (Soft items: the item
  // and peanuts, then the stamp).
  const packSoft = async n => { for (let i = 0; i < n; i++) {
    const it = await page.evaluate(() => GW.ship.orders()[GW.ship.activeOrder()].item.id);
    await tap('.ship-conveyor');
    await toTab(page, `.ship-menu-items .ship-tile[data-item="${it}"]`); await page.locator(`.ship-menu-items .ship-tile[data-item="${it}"]`).scrollIntoViewIfNeeded();
    const drag = async (from) => { const a = await mid(from), b = await mid('.ship-box:not(.is-stacked)');
      await page.mouse.move(a.x, a.y); await page.mouse.down();
      for (let k = 1; k <= 8; k++) await page.mouse.move(a.x + (b.x - a.x) * k / 8, a.y + (b.y - a.y) * k / 8);
      await page.mouse.up(); };
    await drag(`.ship-menu-items .ship-tile[data-item="${it}"]`);
    await page.keyboard.press('Escape');                                 // the menu covers the computer on desktop
    await tap('.ship-computer');
    await toTab(page, '.supply-tile[data-supply="supply:peanuts"]'); await page.locator('.supply-tile[data-supply="supply:peanuts"]').scrollIntoViewIfNeeded();
    await drag('.supply-tile[data-supply="supply:peanuts"]');
    await page.keyboard.press('Escape');
    await tap('.ship-box:not(.is-stacked)');
    await tap('.ship-computer');
    await toTab(page, '.supply-tile[data-supply="stamp:gnomerica"]'); await page.locator('.supply-tile[data-supply="stamp:gnomerica"]').scrollIntoViewIfNeeded();
    await drag('.supply-tile[data-supply="stamp:gnomerica"]');
    await page.keyboard.press('Escape');
    await handToDriver(page);
    await page.waitForTimeout(500);
  } };
  await shelf('socks'); await arrive();
  const n = await page.evaluate(() => GW.ship.orders().length);
  for (let i = 0; i < n; i++) await stampSlip(page, i, 'approved');
  await packSoft(n);
  await ship();
  const good = await page.evaluate(() => ({ line: (document.querySelector('.ship-card .card-good') || {}).textContent || '', n: GW.game.s.goodShifts, kept: GW.game.s.lastShift.good,
    want: GW.CONFIG.shipping.card.good.progress.replace('{have}', 1).replace('{need}', 5).replace('{region}', 'Gnohio'), why: [...document.querySelectorAll('.ship-card .card-why')].map(e => e.textContent).join('|') }));
  if (good.line !== good.want || good.n !== 1 || good.kept !== true) fail(`a good shift: line "${good.line}", goodShifts ${good.n}, saved ${good.kept} (misses: ${good.why})`);
  await page.screenshot({ path: path.join(OUT, `1q-${name}-good-shift-check.png`) });
  await page.keyboard.press('Escape');
  await tap('.ship-clip-card');
  if (!await page.$('.ship-card .card-good')) fail('the reopened card lost its good shift line');
  await page.keyboard.press('Escape');
  // Every row a check (1q.1): a shift with an approved glitter fake (made a fake here) and every real order packed
  // right is not a good shift.  (Shift 2 again, so the fakes page is not due yet.)
  await page.evaluate(() => { GW.game.s.shifts = 1; });
  await shelf('socks,sponge'); await arrive();
  const n2 = await page.evaluate(() => { const o = GW.ship.orders(); o[0].fake = true; return o.length; });
  if (n2 < 2) fail('the approved fake check needs 2 or more orders, got ' + n2);
  for (let i = 0; i < n2; i++) await stampSlip(page, i, 'approved');
  await packSoft(n2);
  await ship();
  const fk = await page.evaluate(() => ({ rows: GW.game.s.lastShift.rows.map(r => r.ok).join(), good: GW.game.s.lastShift.good, n: GW.game.s.goodShifts, line: !!document.querySelector('.ship-card .card-good') }));
  if (fk.rows !== [false].concat(Array(n2 - 1).fill(true)).join() || fk.good || fk.n !== 1 || fk.line) fail('a shift with an approved fake: ' + JSON.stringify(fk));
  await page.keyboard.press('Escape');
  // The book from the bookshelf: only the seen pages (fakes not seen yet), back and next.  Its glow stops for good.
  if (!await page.evaluate(() => GW.ship.bookGlow())) fail('the bookshelf stopped glowing before the book was opened');
  { const c = await mid('.ship-book');
    if (!await page.evaluate(([x, y]) => !!document.elementFromPoint(x, y).closest('.ship-book'), [c.x, c.y])) fail('something covers the bookshelf'); }
  await tap('.ship-book');
  const b = await page.evaluate(() => ({ cur: GW.tutorial.current(), book: GW.tutorial.inBook(), count: document.querySelector('.tut-count').textContent, back: document.querySelector('.tut-step').disabled,
    glow: GW.ship.bookGlow(), saved: GW.game.s.tutorial.bookOpened }));
  if (b.cur !== 'welcome' || !b.book || b.count !== '1 / 4' || !b.back) fail(`the book from the bookshelf: ${JSON.stringify(b)}`);
  if (b.glow || b.saved !== true) fail(`the bookshelf's glow after the book opened: ${JSON.stringify(b)}`);
  const pages = [];
  for (let i = 0; i < 5; i++) { pages.push(await cur()); await tap('.tut-step:last-of-type'); }
  if (pages.join() !== 'welcome,stamp,pack,hand,hand') fail(`the book pages through ${pages.join()}`);
  await tap('.tut-step');
  if (await cur() !== 'pack') fail('Back did not step back');
  await got();
  if (await cur() !== null) fail('Got it! did not close the book');
  // Pages due together queue: the stamp page again and the fakes shift (shift 4).
  await page.evaluate(() => { delete GW.game.s.tutorial.seen.stamp; GW.game.s.shifts = 3; });
  await shelf(); await arrive();
  if (await cur() !== 'stamp' || (await page.evaluate(() => GW.tutorial.waiting().join())) !== 'fakes') fail('two pages due together: ' + await cur() + ' then ' + await page.evaluate(() => GW.tutorial.waiting().join()));
  await got();
  if (await cur() !== 'fakes') fail('the fakes page did not follow the stamp page');
  await got();
  if (await cur() !== null || await seen() !== 'welcome,stamp,pack,hand,fakes') fail('after the queue: ' + await cur() + ' / ' + await seen());
  if (await page.evaluate(() => GW.ship.bookGlow())) fail('the bookshelf glowed again after a new page, once the book was opened');
  // A TNP trip counts neither way.
  await ship(); await page.keyboard.press('Escape');
  await page.evaluate(() => { GW.CONFIG.shipping.fakes.elfChance = 1; GW.game.s.tnpRow = 0; });
  const g0 = await page.evaluate(() => GW.game.s.goodShifts);
  await shelf(); await arrive();
  if (!await page.evaluate(() => GW.ship.tnpTrip())) fail('the forced elf did not come');
  await ship();
  if (await page.$('.ship-card .card-good') || await page.evaluate(() => GW.game.s.goodShifts) !== g0) fail('a TNP trip counted as a good shift');
  await page.keyboard.press('Escape');
  await page.click('[data-view="machine"]');
  // Older saves (no tutorial): 1 or more shifts skips pages 1 to 4, fakes.startShift or more skips page 5 too.
  for (const [shifts, want] of [[0, ''], [1, 'welcome,stamp,pack,hand'], [3, 'welcome,stamp,pack,hand'], [4, 'welcome,stamp,pack,hand,fakes']]) {
    await setSave(`o => { delete o.tutorial; o.shifts = ${shifts}; }`);
    await page.reload(); await page.waitForTimeout(400);
    if (await seen() !== want) fail(`an older save with ${shifts} shifts has seen "${await seen()}", expected "${want}"`);
    if (await page.evaluate(() => GW.tutorial.bookNew()) !== (shifts >= 1)) fail(`an older save with ${shifts} shifts: the book new is ${!(shifts >= 1)}`);
  }
  // The book opened is remembered in the save (1q.1).
  await setSave(`o => { o.tutorial = { seen: { welcome: true }, bookOpened: true }; }`);
  await page.reload(); await page.waitForTimeout(400);
  if (await page.evaluate(() => GW.tutorial.bookNew())) fail('a save with the book opened made it new again');
  // ?tutorial=reset brings them back.
  await page.goto(URL + '?tutorial=reset'); await page.waitForTimeout(400);
  if (await seen() !== '') fail('?tutorial=reset left ' + await seen());
  await page.click('[data-view="shipping"]'); await page.waitForTimeout(200);
  if (await cur() !== 'welcome') fail('after ?tutorial=reset the welcome page did not show');
  await got();
  if (!await page.evaluate(() => GW.ship.bookGlow())) fail('after ?tutorial=reset the bookshelf did not glow again');
  await page.click('[data-view="machine"]');
  console.log(`tutorial (${name}): pages at their moments, once each, queue, real taps only, older saves, reset, bookshelf and its glow, good shift (not with an approved fake), glows ok (page ${fit.h} px tall)`);
}

// Calm motion (Info tab): the switch gives what a device set to reduce motion gives, with no reload, and is
// remembered; a device that asks for less motion locks it on.  Desktop, its own context.  Screenshots of the Info tab.
async function calmCheck(browser, errors) {
  const fail = m => errors.push('calm motion: ' + m);
  const ctx = await browser.newContext({ viewport: { width: 1400, height: 900 } });
  const page = await ctx.newPage();
  page.on('pageerror', e => fail('page error: ' + e.message));
  await page.goto(URL + '?debug=1');
  await page.waitForTimeout(400);
  await page.evaluate(() => {
    GW.CONFIG.shipping.tutorial.pages.forEach(p => { GW.game.s.tutorial.seen[p.id] = true; });
    const s = GW.game.s; s.cogs = 1e12; s.cogsSeen = 1e12;
    GW.CONFIG.producers.forEach(p => { for (let i = 0; i < 12; i++) GW.econ.buy(s, 'producer', p.id); });
    GW.econ.buy(s, 'oneTime', 'two_hands'); GW.econ.buy(s, 'oneTime', 'w_sword');
    GW.state.save(s);
  });
  // Samples of the calm rules: the chain's sway, a slip's glitter, the shiny's pulse (test copies, off screen).
  const sample = () => page.evaluate(() => {
    let t = document.getElementById('calmSamples');
    if (!t) {
      t = document.createElement('div'); t.id = 'calmSamples'; t.style.cssText = 'position:fixed;left:-500px;top:0';
      t.innerHTML = '<div class="ship-chain is-ready"><img alt=""></div><div class="ship-slip"><svg class="glitter-star"></svg></div><div class="rare-popup"></div>';
      document.body.appendChild(t);
    }
    const a = sel => getComputedStyle(t.querySelector(sel)).animationName;
    return { chain: a('.ship-chain'), glitter: a('.glitter-star'), calm: GW.calm(), cls: document.documentElement.classList.contains('calm'),
      box: document.getElementById('calmOn').checked, locked: document.getElementById('calmOn').disabled,
      note: document.getElementById('motionNote').textContent };
  });
  // The Shop Floor: calm swaps poses (the act class) and runs no squash or boing animations on the gnomes.
  const floor = async () => {
    await page.click('[data-view="floor"]');
    await page.evaluate(() => {
      window.__partAnims = 0; window.__acts = 0;
      if (!window.__wrapped) {
        window.__wrapped = true;
        const orig = Element.prototype.animate;
        Element.prototype.animate = function () { if (this.closest && this.closest('.part')) window.__partAnims++; return orig.apply(this, arguments); };
        new MutationObserver(ms => ms.forEach(m => { if (m.target.classList && m.target.classList.contains('act')) window.__acts++; }))
          .observe(document.body, { subtree: true, attributes: true, attributeFilter: ['class'] });
      }
    });
    await page.waitForTimeout(3500);
    const r = await page.evaluate(() => ({ anims: window.__partAnims, acts: window.__acts }));
    await page.click('[data-view="machine"]');
    return r;
  };
  const info = async shot => {
    await page.click('[data-tab="info"]');
    await page.$eval('#calmOn', e => e.scrollIntoView({ block: 'center' }));
    await page.waitForTimeout(150);
    await page.screenshot({ path: path.join(OUT, shot) });
  };
  const label = await page.evaluate(() => [document.getElementById('calmLabel').textContent, GW.CONFIG.motion.label]);
  if (label[0] !== label[1]) fail(`the switch reads "${label[0]}"`);

  let r = await sample();
  if (r.calm || r.cls || r.box) fail('on by default');
  if (r.chain === 'none' || r.glitter === 'none') fail(`normal motion missing with the switch off (${r.chain}, ${r.glitter})`);
  let f = await floor();
  if (!f.anims) fail('no squash or boing on the Shop Floor with the switch off');
  await info('calm-info-off.png');

  await page.click('#calmOn');
  r = await sample();
  if (!r.calm || !r.cls || !r.box) fail(`the switch did not turn calm on (calm ${r.calm}, class ${r.cls})`);
  if (r.chain !== 'none') fail('the chain still sways with the switch on');
  if (r.glitter !== 'none') fail('a slip\'s glitter still moves with the switch on');
  if (r.note) fail(`the motion note shows "${r.note}" with only the switch on`);
  await info('calm-info-on.png');
  f = await floor();
  if (f.anims) fail(`${f.anims} squash or boing animations on the Shop Floor with the switch on`);
  if (!f.acts) fail('the Shop Floor gnomes did not swap poses with the switch on');

  await page.reload(); await page.waitForTimeout(400);
  r = await sample();
  if (!r.calm || !r.cls || !r.box) fail('the switch did not survive a reload');
  if (r.chain !== 'none' || r.glitter !== 'none') fail('calm rules lost after a reload');

  await page.click('[data-tab="info"]');
  await page.click('#calmOn');
  r = await sample();
  if (r.calm || r.cls || r.box) fail('the switch did not turn off');
  if (r.chain === 'none' || r.glitter === 'none') fail('normal motion did not come back with the switch off');
  f = await floor();
  if (!f.anims) fail('the Shop Floor did not bounce again with the switch off');

  // The device asks for less motion: calm, the switch locked on, the note says why, all with no reload.
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.waitForTimeout(100);
  r = await sample();
  const note = await page.evaluate(() => GW.CONFIG.motion.deviceNote);
  if (!r.calm || !r.cls) fail('the device setting did not turn calm on');
  if (!r.box || !r.locked) fail(`the switch is not locked on under the device setting (checked ${r.box}, disabled ${r.locked})`);
  if (r.note !== note) fail(`the motion note reads "${r.note}" under the device setting`);
  await info('calm-info-locked.png');
  await page.reload(); await page.waitForTimeout(400);
  r = await sample();
  if (!r.calm || !r.box || !r.locked || r.note !== note) fail('the device lock did not hold after a reload');
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.waitForTimeout(100);
  r = await sample();
  if (r.calm || r.cls || r.box || r.locked || r.note) fail('the device lock did not let go with the switch off');
  await ctx.close();
  console.log('calm motion: switch off by default, on, saved over a reload, off again, device lock and note, Shop Floor poses, CSS samples ok');
}

// Regions (1r), on both layouts: the wall map in the upper frame (Day and Night), the map viewer (the picture for the
// unlocked count, loaded only when it opens, zoom and pan that stop at full size and keep the map on screen, the room
// hearing nothing), a fresh and an old save at 1, the test button's cards in order (close-up, three postcards, the
// stack turning over), "Got it!" needing a real tap, nothing unlocking in play while liveUnlock is false, and orders
// staying Gnomerica only.
async function regionCheck(page, errors, name, touch) {
  const fail = m => errors.push(`regions (${name}): ` + m);
  const R = await page.evaluate(() => GW.CONFIG.shipping.regions);
  const debugBtn = label => page.evaluate(t => [...document.querySelectorAll('.debug-bar button')].find(b => b.textContent === t).click(), label);   // the bar runs off a phone's screen
  const mapReqs = [];
  const onReq = r => { if (/assets\/map\/map-state-/.test(r.url())) mapReqs.push(r.url()); };
  page.on('request', onReq);
  // A fresh save starts at 1; an old save with no regions does too.
  await page.evaluate(() => { GW.state.save = () => false; localStorage.clear(); });
  await page.goto(URL + '?debug=1');
  await page.waitForTimeout(400);
  if (await page.evaluate(() => GW.game.s.regions) !== 1) fail('a fresh save does not start at 1');
  await page.evaluate(() => { GW.CONFIG.shipping.tutorial.pages.forEach(p => { GW.game.s.tutorial.seen[p.id] = true; }); delete GW.game.s.regions;
    const k = GW.CONFIG.saveKey, o = JSON.parse(JSON.stringify(GW.game.s)); delete o.regions; GW.state.save = () => false; localStorage.setItem(k, JSON.stringify(o)); });
  await page.reload();
  await page.waitForTimeout(400);
  if (await page.evaluate(() => GW.game.s.regions) !== 1) fail('an old save (no regions) does not start at 1: ' + await page.evaluate(() => GW.game.s.regions));
  await page.click('[data-view="shipping"]');
  await page.waitForTimeout(500);
  // The wall map: inside the frame on this layout, its picture loaded, no dim by Day, the slips' dim at Night.
  const wm = await page.evaluate(() => { const out = {}, was = GW.theme.setting(), S = GW.CONFIG.shipping, F = S.regions.wall.frame[matchMedia(S.tallQuery).matches ? 'tall' : 'wide'];
    const el = document.querySelector('.ship-wallmap'), i = el.querySelector('img'), r = el.getBoundingClientRect(), room = document.getElementById('ship').getBoundingClientRect();
    const fx = room.left + F[0] / 100 * room.width, fy = room.top + F[1] / 100 * room.height, fw = F[2] / 100 * room.width, fh = F[3] / 100 * room.height;
    out.inFrame = r.left > fx && r.top > fy && r.right < fx + fw && r.bottom < fy + fh && r.width > 40 && r.height > 20;
    out.loaded = i.complete && i.naturalWidth > 0;
    out.shown = getComputedStyle(el).display !== 'none' && getComputedStyle(el).visibility !== 'hidden';
    const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); out.onTop = el.contains(hit);
    for (const t of ['day', 'night']) { GW.theme.set(t); out[t] = getComputedStyle(i).filter; }
    GW.theme.set(was); out.night0 = S.slip.nightBrightness; return out; });
  if (!wm.inFrame || !wm.loaded || !wm.shown || !wm.onTop) fail('the wall map: ' + JSON.stringify(wm));
  if (wm.day !== 'none' || !wm.night.includes('brightness(' + wm.night0 + ')')) fail('the wall map\'s Day and Night: ' + JSON.stringify(wm));
  if (mapReqs.length) fail('a map picture loaded before the viewer opened: ' + mapReqs.join());
  // A tap opens the viewer with state 1, which loads only now.
  const wr = await (await page.$('.ship-wallmap')).boundingBox();
  if (touch) await page.touchscreen.tap(wr.x + wr.width / 2, wr.y + wr.height / 2); else await page.mouse.click(wr.x + wr.width / 2, wr.y + wr.height / 2);
  await page.waitForFunction(() => { const i = document.querySelector('.map-pic'); return i && i.complete && i.naturalWidth > 0; }, null, { timeout: 5000 }).catch(() => {});
  if (!await page.evaluate(() => GW.regions.mapOpen())) { fail('a tap on the wall map did not open the viewer'); page.off('request', onReq); return; }
  if (!/map-state-01\.webp$/.test(await page.evaluate(() => GW.regions.mapSrc()))) fail('the viewer did not show state 1: ' + await page.evaluate(() => GW.regions.mapSrc()));
  if (mapReqs.length !== 1) fail('the viewer loaded ' + mapReqs.length + ' map pictures');
  // Fitted at first: the whole map on screen.
  const v0 = await page.evaluate(() => { const v = GW.regions.mapView(), r = document.querySelector('.map-pic').getBoundingClientRect(); return { v, r: [r.left, r.top, r.right, r.bottom], w: innerWidth, h: innerHeight }; });
  if (v0.r[0] < -1 || v0.r[1] < -1 || v0.r[2] > v0.w + 1 || v0.r[3] > v0.h + 1 || Math.abs(v0.v.s - v0.v.fit) > 1e-6) fail('the viewer did not open fitted: ' + JSON.stringify(v0));
  // Room taps do nothing while it is open: a tap where the chain is.
  const trip0 = await page.evaluate(() => GW.ship.tripState());
  const ch = await page.evaluate(() => { const r = document.querySelector('.ship-chain').getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height * .8 }; });
  await page.evaluate(c => { const t = document.elementFromPoint(c.x, c.y); const o = { bubbles: true, pointerId: 9, clientX: c.x, clientY: c.y }; t.dispatchEvent(new PointerEvent('pointerdown', o)); t.dispatchEvent(new PointerEvent('pointerup', o)); }, ch);
  await page.keyboard.press('p');
  if (await page.evaluate(() => GW.ship.tripState()) !== trip0 || await page.evaluate(() => GW.game.s.paused)) fail('the room heard a tap or a key under the viewer');
  // That press was a tap, so on the dark area it closed the viewer (2g); open it again for the checks below.
  if (!await page.evaluate(() => GW.regions.mapOpen())) { await page.evaluate(() => GW.regions.openMap()); await page.waitForTimeout(100); }
  // Zoom: the wheel on desktop, a two-finger pinch on phones (pointer events, as the browser sends them).
  const cx = v0.w / 2, cy = v0.h / 2;
  if (touch) {
    await page.evaluate(([cx, cy]) => { const st = document.querySelector('.map-stage');
      const ev = (t, id, x, y) => st.dispatchEvent(new PointerEvent(t, { bubbles: true, pointerId: id, pointerType: 'touch', clientX: x, clientY: y, isPrimary: id === 1 }));
      ev('pointerdown', 1, cx - 20, cy); ev('pointerdown', 2, cx + 20, cy);
      for (let k = 1; k <= 20; k++) { ev('pointermove', 1, cx - 20 - k * 30, cy); ev('pointermove', 2, cx + 20 + k * 30, cy); }
      ev('pointerup', 1, cx - 620, cy); ev('pointerup', 2, cx + 620, cy); }, [cx, cy]);
  } else {
    await page.mouse.move(cx, cy);
    for (let k = 0; k < 40; k++) await page.mouse.wheel(0, -300);
    await page.waitForTimeout(100);
  }
  const v1 = await page.evaluate(() => GW.regions.mapView());
  if (!(v1.s > v0.v.s * 1.5)) fail('the viewer did not zoom in: ' + JSON.stringify(v1));
  if (Math.abs(v1.s - R.map.maxZoom) > 1e-6) fail('zoom did not stop at full size (' + v1.s + ', max ' + R.map.maxZoom + ')');
  if (touch) await page.screenshot({ path: path.join(OUT, `1r-${name}-viewer-zoomed-check.png`) });
  // Pan: a long drag can't take the map off screen.
  await page.evaluate(([cx, cy]) => { const st = document.querySelector('.map-stage');
    const ev = (t, x, y) => st.dispatchEvent(new PointerEvent(t, { bubbles: true, pointerId: 7, pointerType: 'mouse', clientX: x, clientY: y, isPrimary: true }));
    ev('pointerdown', cx, cy); for (let k = 1; k <= 10; k++) ev('pointermove', cx + k * 500, cy + k * 500); ev('pointerup', cx + 5000, cy + 5000); }, [cx, cy]);
  const v2 = await page.evaluate(() => GW.regions.mapView());
  if (Math.abs(v2.x) > 0.5 || Math.abs(v2.y) > 0.5) fail('a drag took the map off its top left corner: ' + JSON.stringify(v2));
  await page.evaluate(([cx, cy]) => { const st = document.querySelector('.map-stage');
    const ev = (t, x, y) => st.dispatchEvent(new PointerEvent(t, { bubbles: true, pointerId: 7, pointerType: 'mouse', clientX: x, clientY: y, isPrimary: true }));
    ev('pointerdown', cx, cy); for (let k = 1; k <= 10; k++) ev('pointermove', cx - k * 900, cy - k * 900); ev('pointerup', cx - 9000, cy - 9000); }, [cx, cy]);
  const v3 = await page.evaluate(() => { const v = GW.regions.mapView(), r = document.querySelector('.map-pic').getBoundingClientRect(); return { v, right: r.right, bottom: r.bottom, w: innerWidth, h: innerHeight }; });
  if (Math.abs(v3.right - v3.w) > 1 || Math.abs(v3.bottom - v3.h) > 1) fail('a drag took the map off its bottom right corner: ' + JSON.stringify(v3));
  // Zoomed all the way out it can't go below fitted.
  await page.evaluate(() => GW.regions.mapZoom(100, 100, 0.0001));
  if (Math.abs(await page.evaluate(() => GW.regions.mapView().s - GW.regions.mapView().fit)) > 1e-6) fail('the viewer zoomed out past fitted');
  // Escape closes it; the close button too.
  await page.keyboard.press('Escape');
  if (await page.evaluate(() => GW.regions.mapOpen())) fail('Escape did not close the viewer');
  await page.mouse.click(wr.x + wr.width / 2, wr.y + wr.height / 2);
  await page.waitForTimeout(100);
  const cb = await (await page.$('.map-close')).boundingBox();
  await page.mouse.click(cb.x + cb.width / 2, cb.y + cb.height / 2);
  if (await page.evaluate(() => GW.regions.mapOpen())) fail('the close button did not close the viewer');
  if (mapReqs.length !== 1) fail('reopening the viewer loaded the picture again (' + mapReqs.length + ')');
  // The real unlock is on (2e), and below Gnohio's count a good shift opens nothing (unlockCheck plays it through).
  const lu = await page.evaluate(() => { const s = GW.game.s; s.goodShifts = 4; s.goodSinceUnlock = 4; const r = GW.regions.afterGoodShift(); return { live: GW.CONFIG.shipping.regions.liveUnlock, r, n: s.regions, card: GW.regions.cardOpen() }; });
  if (lu.live !== true || lu.r || lu.n !== 1 || lu.card) fail('at 4 good shifts the unlock did something: ' + JSON.stringify(lu));
  // The test button: each card in order, with its close-up and three postcards; the viewer follows.
  const ids = await page.evaluate(() => GW.DESTINATIONS.regions.map(r => r.id));
  for (let n = 2; n <= 10; n++) {
    await debugBtn(R.debug.unlock);
    await page.waitForFunction(() => [...document.querySelectorAll('.reg-closeup, .reg-card img')].every(i => i.complete && i.naturalWidth > 0), null, { timeout: 5000 }).catch(() => {});
    const c = await page.evaluate(() => { const v = document.querySelector('.reg-view'), p = document.querySelector('.reg-page').getBoundingClientRect();
      return { open: GW.regions.cardOpen(), id: GW.regions.cardRegion(), n: GW.game.s.regions, head: v.querySelector('.reg-title').textContent, name: v.querySelector('.reg-name').textContent,
        close: v.querySelector('.reg-closeup').getAttribute('src'), cards: [...v.querySelectorAll('.reg-card img')].map(i => i.getAttribute('src')),
        loaded: [...v.querySelectorAll('.reg-closeup, .reg-card img')].every(i => i.complete && i.naturalWidth > 0), fits: p.top >= 0 && p.bottom <= innerHeight, h: Math.round(p.height),
        scroll: document.scrollingElement.scrollHeight > innerHeight && getComputedStyle(v).overflow === 'auto' }; });
    const want = R.list[n - 1];
    if (!c.open || c.id !== ids[n - 1] || c.n !== n) fail(`card ${n}: ${JSON.stringify(c)}`);
    if (c.head !== R.card.heading) fail(`card ${n} heading: ${c.head}`);
    if (c.close !== want.closeup || c.cards.length !== 3 || !c.loaded || !c.fits) fail(`card ${n} pictures: ${JSON.stringify(c)}`);
    if (n === 2) {
      // "Got it!" needs a real tap, and not in its first armMs; a script's click does nothing.
      await page.evaluate(() => document.querySelector('.reg-view .tut-got').click());
      const g = await (await page.$('.reg-view .tut-got')).boundingBox();
      await page.mouse.click(g.x + g.width / 2, g.y + g.height / 2);
      if (!await page.evaluate(() => GW.regions.cardOpen())) fail('"Got it!" closed the card too early or on a script click');
      // The stack turns over on a tap.
      const o0 = await page.evaluate(() => GW.regions.stackOrder());
      const st = await (await page.$('.reg-stack')).boundingBox();
      if (touch) await page.touchscreen.tap(st.x + st.width / 2, st.y + st.height / 2); else await page.mouse.click(st.x + st.width / 2, st.y + st.height / 2);
      await page.waitForTimeout(R.card.stack.turnMs + 150);
      const o1 = await page.evaluate(() => GW.regions.stackOrder());
      if (o1.join() !== [o0[2], o0[0], o0[1]].join()) fail('the stack did not turn over: ' + o0 + ' -> ' + o1);
    }
    await page.waitForTimeout(450);
    const g = await (await page.$('.reg-view .tut-got')).boundingBox();
    await page.mouse.click(g.x + g.width / 2, g.y + g.height / 2);
    if (await page.evaluate(() => GW.regions.cardOpen())) fail(`card ${n}: a real tap on "Got it!" did not close it`);
    if (n === 2) {
      await page.mouse.click(wr.x + wr.width / 2, wr.y + wr.height / 2);
      await page.waitForTimeout(100);
      if (!/map-state-02\.webp$/.test(await page.evaluate(() => GW.regions.mapSrc()))) fail('after Gnohio the viewer did not show state 2');
      await page.keyboard.press('Escape');
    }
  }
  // Up to 10, then nothing; the reset puts it back to 1.
  await debugBtn(R.debug.unlock);
  if (await page.evaluate(() => GW.game.s.regions) !== 10 || await page.evaluate(() => GW.regions.cardOpen())) fail('the test button went past 10');
  // Orders with every region unlocked come from the unlocked regions with destinations (2a; regionOrderCheck).
  await page.evaluate(() => { GW.CONFIG.items.forEach(it => { GW.game.s.items[it.id] = it.group === 'monsters' ? 0 : 40; }); const F = GW.CONFIG.shipping.fakes; F.chance = 0; F.elfChance = 0; });
  const chain = await page.evaluate(() => { const r = document.querySelector('.ship-chain').getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height * .8 }; });
  await page.mouse.click(chain.x, chain.y);
  await page.waitForFunction(() => GW.ship.tripState() === 'here', null, { timeout: 10000 }).catch(() => {});
  const regs = await page.evaluate(() => GW.ship.orders().map(o => o.place.region));
  if (!regs.length || regs.some(r => r === 'gnonmoon')) fail('orders with 10 regions unlocked: ' + regs.join());
  await debugBtn(R.debug.reset);
  if (await page.evaluate(() => GW.game.s.regions) !== 1) fail('the reset button did not put regions back to 1');
  page.off('request', onReq);
  console.log(`regions (${name}): wall map ${wm.inFrame ? 'in frame' : 'OUT'}, viewer fit ${v0.v.fit.toFixed(3)} to ${v1.s}, cards 2 to 10 ok`);
}

// Orders follow the unlocked regions (2a).  regions 1: every dealt order is Gnomerica's, slips show the region and
// the stamp corner, and the menu holds one stamp (packCheck covers the label at 1).  regions 2: over 60 dealt orders
// both regions appear, slips show the town only (board, full size, and spoken label), the menu holds both stamps, the
// label's region line is blank until a stamp goes on and then names that stamp's region, a Gnohio order stamped
// Gnomerica scores "Wrong stamp", and one stamped Gnohio scores right with Gnohio's amount.  regions 10: no order ever
// comes from a region with no destinations.  Screenshots at regions 2, Day, with the longest town name.
async function regionOrderCheck(page, errors, name) {
  const fail = m => errors.push(`region orders (${name}): ` + m);
  const mid = async sel => { await toTab(page, sel); const b = await page.locator(sel).first().boundingBox(); return { x: b.x + b.width / 2, y: b.y + b.height / 2 }; };
  const dragTo = async (from, to) => {
    await toTab(page, from); await page.locator(from).scrollIntoViewIfNeeded();
    const a = await mid(from), b = await mid(to);
    await page.mouse.move(a.x, a.y); await page.mouse.down();
    for (let i = 1; i <= 8; i++) await page.mouse.move(a.x + (b.x - a.x) * i / 8, a.y + (b.y - a.y) * i / 8);
    await page.mouse.up();
  };
  const shot = f => page.screenshot({ path: path.join(OUT, `2a-${name}-${f}.png`) });
  // A close-up of one element at 4x pixels (the label is a few dozen pixels wide in the room), through Chromium's
  // own screenshot call, which scales a clip.
  const cdp = await page.context().newCDPSession(page);
  const zoomShot = async (sel, f) => {
    const b = await page.locator(sel).first().evaluate(el => { const r = el.getBoundingClientRect(); return { x: r.left + scrollX, y: r.top + scrollY, width: r.width, height: r.height }; });
    const pad = 6, clip = { x: Math.max(0, b.x - pad), y: Math.max(0, b.y - pad), width: b.width + 2 * pad, height: b.height + 2 * pad, scale: 4 };
    const { data } = await cdp.send('Page.captureScreenshot', { format: 'png', clip, captureBeyondViewport: true });
    fs.writeFileSync(path.join(OUT, `2a-${name}-${f}-closeup.png`), Buffer.from(data, 'base64'));
  };
  const deal = n => page.evaluate(n => { const out = []; for (let k = 0; k < n; k++) GW.ship.testDeal().forEach(o => out.push(o.place.region)); return out; }, n);
  const stampTiles = async () => { const c = await mid('.ship-computer'); await page.mouse.click(c.x, c.y);
    const t = await page.$$eval('.ship-menu-supplies .supply-tile', ts => ts.map(x => x.dataset.supply).filter(k => k.startsWith('stamp:'))); return t; };
  await page.evaluate(() => { GW.state.save = () => false; localStorage.clear(); });
  await page.goto(URL + '?debug=1');
  await page.waitForTimeout(400);
  await page.evaluate(() => { GW.CONFIG.shipping.pack.warn.from = 99; });   // this check packs at 2 regions without warning stamps (2f; warnCheck tries them)
  await page.evaluate(() => { const s = GW.game.s; GW.CONFIG.shipping.tutorial.pages.forEach(p => { s.tutorial.seen[p.id] = true; }); s.regions = 1; s.stonks = 100;
    const F = GW.CONFIG.shipping.fakes; F.chance = 0; F.elfChance = 0; GW.theme.set('day'); });
  await page.click('[data-view="shipping"]');
  await page.waitForTimeout(500);
  await page.evaluate(() => { GW.CONFIG.items.forEach(it => { GW.game.s.items[it.id] = it.group === 'monsters' ? 0 : 40; }); });
  const empty = await page.evaluate(() => GW.DESTINATIONS.regions.filter(r => !GW.DESTINATIONS.places.some(p => p.region === r.id)).map(r => r.id));
  // regions 1
  const r1 = await deal(20);
  if (r1.length < 60 || r1.some(r => r !== 'gnomerica')) fail('with 1 region the orders came from ' + [...new Set(r1)].join());
  let c = await mid('.ship-chain'); await page.mouse.click(c.x, c.y);
  await page.waitForFunction(() => GW.ship.tripState() === 'here', null, { timeout: 10000 }).catch(() => {});
  const s1 = await page.$$eval('.ship-board .ship-slip:not(.slip-note)', ss => ss.map(x => !!x.querySelector('.slip-region') && !!x.querySelector('.slip-stamp') && x.getAttribute('aria-label').includes(', Gnomerica')));
  if (!s1.length || s1.some(ok => !ok)) fail('with 1 region a slip lost its region, stamp corner, or spoken region: ' + s1);
  const t1 = await stampTiles();
  if (t1.join() !== 'stamp:gnomerica') fail('with 1 region the menu holds ' + t1.join());
  await page.keyboard.press('Escape');
  // regions 2, through the test button; the trip on the board keeps its orders, so send it off and start fresh.
  await page.evaluate(() => [...document.querySelectorAll('.debug-bar button')].find(b => b.textContent === GW.CONFIG.shipping.regions.debug.unlock).click());
  await page.waitForTimeout(450);
  { const g = await (await page.$('.reg-view .tut-got')).boundingBox(); await page.mouse.click(g.x + g.width / 2, g.y + g.height / 2); }
  if (await page.evaluate(() => GW.game.s.regions) !== 2) fail('the test button did not unlock region 2');
  await page.evaluate(() => { document.querySelector('.debug-bar').style.display = 'none'; });   // on a phone it covers the conveyor
  c = await mid('.ship-chain'); await page.mouse.click(c.x, c.y);
  await page.waitForFunction(() => GW.ship.cardOpen(), null, { timeout: 12000 }).catch(() => {});
  await page.keyboard.press('Escape');
  await page.waitForFunction(() => GW.ship.tripState() === 'closed', null, { timeout: 10000 }).catch(() => {});
  const r2 = await deal(20), seen = [...new Set(r2)].sort().join();
  if (r2.length < 60 || seen !== 'gnohio,gnomerica') fail('with 2 regions 60 orders came from ' + seen);
  // The longest town name on every Gnohio place, for the screenshots.
  const realNames = await page.evaluate(() => GW.DESTINATIONS.places.map(p => p.name));
  await page.evaluate(() => GW.DESTINATIONS.places.forEach(p => { if (p.region === 'gnohio') p.name = 'Grit Spit and Fellers'; }));
  // One Gnohio-only item with no packing rule beyond peanuts on the shelf, one order a board: always a Gnohio order.
  const gi = await page.evaluate(() => { const D = GW.DESTINATIONS, buys = r => new Set([].concat(...D.places.filter(p => p.region === r).map(p => p.buys)));
    const a = buys('gnomerica'), b = buys('gnohio'); const it = GW.CONFIG.items.find(i => b.has(i.id) && !a.has(i.id) && (!i.pack || i.pack === 'soft') && i.group !== 'monsters');
    GW.CONFIG.items.forEach(i => { GW.game.s.items[i.id] = i.id === it.id ? 40 : 0; }); GW.CONFIG.shipping.orders.count = 1; return it.id; });
  const right2 = await page.evaluate(() => GW.CONFIG.shipping.score.regions.gnohio);
  for (const st of ['gnomerica', 'gnohio']) {
    const tag = `stamped ${st}: `;
    c = await mid('.ship-chain'); await page.mouse.click(c.x, c.y);
    await page.waitForFunction(() => GW.ship.tripState() === 'here', null, { timeout: 10000 }).catch(() => {});
    const o = await page.evaluate(() => GW.ship.orders().map(o => o.place.region + ':' + o.item.id).join());
    if (o !== 'gnohio:' + gi) { fail(tag + 'the board holds ' + o); return; }
    const sl = await page.$$eval('.ship-board .ship-slip:not(.slip-note)', ss => ss.map(x => ({ region: !!x.querySelector('.slip-region'), stamp: !!x.querySelector('.slip-stamp'), aria: x.getAttribute('aria-label') })));
    if (sl.some(x => x.region || x.stamp || /Gnohio|Gnomerica/.test(x.aria))) fail(tag + 'a board slip shows its region: ' + JSON.stringify(sl));
    if (st === 'gnomerica') { await shot('board'); await zoomShot('.ship-board', 'board'); }
    { const b = await page.locator('.ship-board .ship-slip').nth(0).boundingBox(); await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2); }
    await page.waitForTimeout(300);
    const op = await page.evaluate(() => { const x = document.querySelector('.ship-slip-view .ship-slip'); return { region: !!x.querySelector('.slip-region'), stamp: !!x.querySelector('.slip-stamp'), aria: x.getAttribute('aria-label'), town: x.querySelector('.slip-town').textContent }; });
    if (op.region || op.stamp || /Gnohio|Gnomerica/.test(op.aria) || op.town !== 'Grit Spit and Fellers') fail(tag + 'the open slip: ' + JSON.stringify(op));
    if (st === 'gnomerica') await shot('slip-open');
    { const btn = await page.locator('.ship-slip-view .slip-stamp-btn[data-verdict="approved"]').boundingBox(); await page.mouse.click(btn.x + btn.width / 2, btn.y + btn.height / 2); }
    await page.waitForTimeout(350);
    await page.keyboard.press('Escape');
    c = await mid('.ship-conveyor'); await page.mouse.click(c.x, c.y);
    await dragTo(`.ship-menu-items .ship-tile[data-item="${gi}"]`, '.ship-box:not(.is-stacked)');
    await page.keyboard.press('Escape');
    const tiles = await stampTiles();
    if (tiles.join() !== 'stamp:gnomerica,stamp:gnohio') fail(tag + 'the menu holds ' + tiles.join());
    await dragTo('.supply-tile[data-supply="supply:peanuts"]', '.ship-box:not(.is-stacked)');
    if (st === 'gnomerica') { await toTab(page, '.supply-tile[data-supply="stamp:gnohio"]'); await page.locator('.supply-tile[data-supply="stamp:gnohio"]').scrollIntoViewIfNeeded(); await shot('menu-stamps'); }
    await page.keyboard.press('Escape');
    c = await mid('.ship-box:not(.is-stacked)'); await page.mouse.click(c.x, c.y);
    const addr = () => page.evaluate(() => { const a = document.querySelector('.ship-box:not(.is-stacked) .box-addr'), t = a.querySelector('.addr-town');
      return { lines: [...a.querySelectorAll('.addr-line')].map(l => l.textContent).join('|'), aria: a.getAttribute('aria-label'), fits: t.scrollWidth <= t.clientWidth }; });
    const a0 = await addr();
    if (a0.lines !== 'Grit Spit and Fellers||via GRIP' || /, ,/.test(a0.aria) || !a0.fits) fail(tag + 'the unstamped label: ' + JSON.stringify(a0));
    if (st === 'gnomerica') { await shot('box-unstamped'); await zoomShot('.ship-box:not(.is-stacked)', 'box-unstamped'); }
    await stampTiles();
    await dragTo('.supply-tile[data-supply="stamp:' + (st === 'gnomerica' ? 'gnohio' : 'gnomerica') + '"]', '.ship-box:not(.is-stacked)');
    await page.waitForTimeout(400);
    await dragTo('.supply-tile[data-supply="stamp:' + st + '"]', '.ship-box:not(.is-stacked)');   // a different stamp changes it
    await page.keyboard.press('Escape');
    await page.waitForTimeout(500);
    const a1 = await addr(), want = st === 'gnomerica' ? 'Gnomerica' : 'Gnohio';
    if (a1.lines !== 'Grit Spit and Fellers|' + want + '|via GRIP' || !a1.fits) fail(tag + 'the stamped label: ' + JSON.stringify(a1));
    if (st === 'gnohio') { await shot('box-stamped-gnohio'); await zoomShot('.ship-box:not(.is-stacked)', 'box-stamped-gnohio'); }
    await handToDriver(page);
    await page.waitForTimeout(800);
    const s0 = await page.evaluate(() => GW.game.s.stonks);
    c = await mid('.ship-chain'); await page.mouse.click(c.x, c.y);
    const r = await page.evaluate(() => ({ stonks: GW.game.s.stonks, why: GW.game.s.lastShift.rows.map(x => x.why.join('+')).join('|'), log: GW.game.s.lastShift.rows[0].log }));
    const exp = st === 'gnomerica' ? s0 - right2.wrong : s0 + right2.right;
    if (r.stonks !== exp || r.why !== (st === 'gnomerica' ? 'Wrong stamp' : '')) fail(tag + `scored ${r.stonks - s0} "${r.why}", expected ${exp - s0}`);
    // A Gnohio box's road lines: the general ones and, since 2d, Gnohio's own (2e: a box can draw only Gnohio's, so
    // both count), none twice.
    const anyRoad = await page.evaluate(() => { const R = GW.CONFIG.shipping.log.road; return R.any.concat(R.gnohio || []).map(l => l.split('{town}').join('Grit Spit and Fellers')); });
    const lines = (r.log || []).map(x => x[1]), road = lines.filter(l => anyRoad.includes(l));
    if (!lines.length || new Set(lines).size !== lines.length || road.length < 1) fail(tag + 'the Gnohio log: ' + JSON.stringify(lines));
    await page.waitForFunction(() => GW.ship.cardOpen(), null, { timeout: 12000 }).catch(() => {});
    await page.keyboard.press('Escape');
    await page.waitForFunction(() => GW.ship.tripState() === 'closed', null, { timeout: 10000 }).catch(() => {});
  }
  await page.evaluate(names => { GW.DESTINATIONS.places.forEach((p, i) => { p.name = names[i]; }); GW.CONFIG.shipping.orders.count = 3; }, realNames);
  // regions 10: never a region with no destinations.
  await page.evaluate(() => { GW.game.s.regions = 10; GW.CONFIG.items.forEach(it => { GW.game.s.items[it.id] = it.group === 'monsters' ? 0 : 40; }); });
  const r10 = await deal(100);
  if (r10.some(r => empty.includes(r))) fail('with 10 regions an order came from ' + r10.filter(r => empty.includes(r)).join());
  await page.evaluate(() => { GW.game.s.regions = 1; });
  console.log(`region orders (${name}): 1 region all Gnomerica; 2 regions ${seen}; 10 regions ${new Set(r10).size} regions, none of ${empty.join() || 'none'}; Gnohio ${right2.right}/-${right2.wrong}`);
}

// The fleet (2b).  regions 1: every rolled trip is Gnomerica's, and a real trip brings his truck and driver (and his
// fake truck and elf).  regions 2: over 40 rolled trips both regions come, and the orders dealt on each region's trips
// still come from both regions.  The debug bar's "Next truck" steps Random, Gnomerica, Gnohio, Random, and holds the
// region it names; "Next: elf" makes the next trip TNP's once.  The Gnohio truck parks with its rear and its lowest
// point where Gnomerica's do; the driver stands on Gnomerica's feet line at his scale; the hand tag keeps Gnomerica's
// gap above the hat; a box handed to him lands on the stack and a perfect shift turns him happy.  The fake Gnohio truck
// draws on the real one's spot, the elf stands on the same feet at his scale, takes a box onto the stack, and goes
// happy.  regions 3 (3b): all three regions' trucks come, each with orders from all three; "Next truck" steps through
// Gnafrica too; the Gnafrica pair, fake truck, and elf pass as Gnohio's do, his truck's painted rear on Gnomerica's
// (3b-<layout>-<day|night>-*.png, with Gnohio's pair again for comparison).  regions 10: trips come only from the
// regions with a fleet entry.  Screenshots (2b-<layout>-<day|night>-*.png):
// each parked pair, grumpy and happy, at the same frame size.
async function fleetCheck(page, errors, name) {
  const fail = m => errors.push(`fleet (${name}): ` + m);
  const lay = name === 'desktop' ? 'wide' : 'tall';
  const mid = async sel => { await toTab(page, sel); const b = await page.locator(sel).first().boundingBox(); return { x: b.x + b.width / 2, y: b.y + b.height / 2 }; };
  const tap = async sel => { const c = await mid(sel); await page.mouse.click(c.x, c.y); };
  const arrive = async () => { await tap('.ship-chain'); await page.waitForFunction(() => GW.ship.tripState() === 'here', null, { timeout: 10000 }); await page.waitForTimeout(150); };
  const sendOff = async () => { await tap('.ship-chain'); await page.waitForFunction(() => GW.ship.cardOpen() || GW.ship.tripState() === 'closed', null, { timeout: 15000 }).catch(() => fail('the trip did not end'));
    await page.keyboard.press('Escape'); await page.waitForFunction(() => GW.ship.tripState() === 'closed', null, { timeout: 10000 }).catch(() => {}); };
  const shelf = only => page.evaluate(o => GW.CONFIG.items.forEach(it => { GW.game.s.items[it.id] = o ? (it.id === o ? 40 : 0) : it.group === 'monsters' ? 0 : 40; }), only || null);
  const drag = async (from) => { await toTab(page, from); await page.locator(from).first().scrollIntoViewIfNeeded(); const a = await mid(from), b = await mid('.ship-box:not(.is-stacked)');
    await page.mouse.move(a.x, a.y); await page.mouse.down();
    for (let k = 1; k <= 8; k++) await page.mouse.move(a.x + (b.x - a.x) * k / 8, a.y + (b.y - a.y) * k / 8);
    await page.mouse.up(); };
  // The bench box packed right for a Soft order (the item and peanuts, closed, the order's region stamp), then handed over.
  const packSoft = async () => {
    await getBox(page);                                   // from 3 regions the box the order needs, from the Packing tab (3d.1; the cooler for Gnafrica, 3c)
    const o = await page.evaluate(() => { const x = GW.ship.orders()[GW.ship.activeOrder()]; return { it: x.item.id, reg: x.place.region }; });
    await tap('.ship-conveyor'); await drag(`.ship-menu-items .ship-tile[data-item="${o.it}"]`); await page.keyboard.press('Escape');
    await tap('.ship-computer'); await drag('.supply-tile[data-supply="supply:peanuts"]'); await page.keyboard.press('Escape');
    await tap('.ship-box:not(.is-stacked)');
    await tap('.ship-computer'); await drag(`.supply-tile[data-supply="stamp:${o.reg}"]`); await page.keyboard.press('Escape');
    await handToDriver(page);
    await page.waitForTimeout(600);
  };
  const stacked = () => page.evaluate(() => document.querySelectorAll('.ship-box.is-stacked').length);
  // Where the pair stands, in px from the room's top left: the truck's box, the driver's picture, and the hand tag.
  const geo = () => page.evaluate(() => {
    const R = document.getElementById('ship').getBoundingClientRect(), f = el => { const r = el.getBoundingClientRect(); return { l: r.left - R.left, t: r.top - R.top, r: r.right - R.left, b: r.bottom - R.top, w: r.width, h: r.height }; };
    const t = document.querySelector('.ship-truck'), d = document.querySelector('.ship-driver img'), tag = document.querySelector('.ship-hand-tag');
    const was = tag.hidden; tag.hidden = false; const g = { truck: f(t), driver: f(d), tag: f(tag), roomW: R.width, roomH: R.height, truckSrc: t.getAttribute('src'), driverSrc: d.getAttribute('src') }; tag.hidden = was;
    return g; });
  const shots = async (f, pre) => { for (const th of ['day', 'night']) { await page.evaluate(t => GW.theme.set(t), th); await page.waitForTimeout(250);
    await page.locator('#ship').screenshot({ path: path.join(OUT, `${pre || '2b'}-${lay}-${th}-${f}.png`) }); }
    await page.evaluate(() => GW.theme.set('day')); };
  const debugBtn = cls => page.evaluate(c => { const b = document.querySelector('.debug-bar ' + c); b.click(); return b.textContent; }, cls);
  const near = (a, b, tol) => Math.abs(a - b) <= tol;

  await page.evaluate(() => { GW.state.save = () => false; localStorage.clear(); });
  await page.goto(URL + '?debug=1');
  await page.waitForTimeout(400);
  await page.evaluate(() => { GW.CONFIG.shipping.pack.warn.from = 99; });   // this check packs at 2 regions without warning stamps (2f; warnCheck tries them)
  const FL = await page.evaluate(() => { const s = GW.game.s; GW.CONFIG.shipping.tutorial.pages.forEach(p => { s.tutorial.seen[p.id] = true; }); s.regions = 1; s.stonks = 100; s.shifts = 0;
    const F = GW.CONFIG.shipping.fakes; F.chance = 0; F.elfChance = 0; GW.CONFIG.shipping.trip.happyMs = 5000; GW.theme.set('day');
    document.querySelector('.debug-bar').style.display = 'none';                       // on a phone it covers the conveyor
    return { fleet: GW.CONFIG.shipping.fleet, L: GW.CONFIG.shipping.layouts[matchMedia(GW.CONFIG.shipping.tallQuery).matches ? 'tall' : 'wide'], names: GW.CONFIG.shipping.fleetDebug }; });
  await page.click('[data-view="shipping"]');
  await page.waitForTimeout(500);
  await shelf();
  // regions 1
  const r1 = await page.evaluate(() => { const out = []; for (let i = 0; i < 40; i++) out.push(GW.ship.testRollFleet()); return out; });
  if (r1.some(r => r !== 'gnomerica')) fail('with 1 region a trip came from ' + [...new Set(r1)].join());
  await arrive();
  const gA = await geo(), G = FL.fleet.gnomerica, H = FL.fleet.gnohio;
  if (gA.truckSrc !== G.truck.img || gA.driverSrc !== G.driver.img) fail(`with 1 region the trip shows ${gA.truckSrc} and ${gA.driverSrc}`);
  await shots('gnomerica-grumpy');
  await sendOff();
  await debugBtn('.debug-elf');
  await arrive();
  const gAe = await geo();
  if (!await page.evaluate(() => GW.ship.tnpTrip()) || gAe.truckSrc !== G.tnp.truck.img || gAe.driverSrc !== G.tnp.driver.img) fail(`"Next: elf" with 1 region brought ${gAe.truckSrc} and ${gAe.driverSrc}`);
  await shots('gnomerica-elf-grumpy');
  await sendOff();
  if (await page.evaluate(() => GW.ship.debugElf())) fail('"Next: elf" stayed on after its trip');
  // regions 2: rolled trips, each with a dealt board.
  await page.evaluate(() => { GW.game.s.regions = 2; });
  const r2 = await page.evaluate(() => { const out = []; for (let i = 0; i < 40; i++) out.push({ f: GW.ship.testRollFleet(), o: GW.ship.testDeal().map(o => o.place.region) }); return out; });
  const fleets2 = new Set(r2.map(x => x.f));
  if (!fleets2.has('gnomerica') || !fleets2.has('gnohio')) fail('over 40 trips with 2 regions only ' + [...fleets2].join() + ' came');
  ['gnomerica', 'gnohio'].forEach(f => { const o = new Set([].concat(...r2.filter(x => x.f === f).map(x => x.o)));
    if (!o.has('gnomerica') || !o.has('gnohio')) fail(`on ${f}'s trips the orders came only from ${[...o].join()}`); });
  // The debug bar's "Next truck".
  const labels = []; for (let i = 0; i < 3; i++) labels.push(await debugBtn('.debug-fleet'));
  const want = ['Gnomerica', 'Gnohio', FL.names.random].map(n => FL.names.next.replace('{region}', n));
  if (labels.join('|') !== want.join('|')) fail('"Next truck" reads ' + labels.join(' | '));
  await debugBtn('.debug-fleet'); await debugBtn('.debug-fleet');
  const forced = await page.evaluate(() => { const out = []; for (let i = 0; i < 20; i++) out.push(GW.ship.testRollFleet()); return out; });
  if (forced.some(f => f !== 'gnohio')) fail('"Next truck: Gnohio" let ' + [...new Set(forced)].join() + ' come');
  // One region's pass (2b, 3b): its truck and driver, one Soft order packed right and handed over, then a perfect
  // shift; then its fake truck and elf, one box handed over.  The truck's painted rear (its art starts `rear` of its
  // picture's width in: Gnafrica's 3 px of 919) and its bottom sit on Gnomerica's, the driver on Gnomerica's feet at
  // his scale, the hand tag the same gap over his hat.  Screenshots under each prefix in `pre`.
  const tol = 1.2;
  const regionPass = async (id, nm, rear, pre) => {
    const H = FL.fleet[id], shots2 = async f => { for (const p of pre) await shots(f, p); };
    await page.evaluate(() => { GW.CONFIG.shipping.orders.count = 1; });
    await shelf('socks');
    await arrive();
    const gB = await geo();
    if (await page.evaluate(() => GW.ship.tripFleet()) !== id || gB.truckSrc !== H.truck.img || gB.driverSrc !== H.driver.img) fail(`the ${nm} trip shows ${gB.truckSrc} and ${gB.driverSrc}`);
    const rB = gB.truck.l + gB.truck.w * rear;
    if (!near(rB, gA.truck.l, tol)) fail(`the ${nm} truck's rear is at ${rB.toFixed(1)} px, Gnomerica's at ${gA.truck.l.toFixed(1)}`);
    if (!near(gB.truck.b, gA.truck.b, tol)) fail(`the ${nm} truck's bottom is at ${gB.truck.b.toFixed(1)} px, Gnomerica's at ${gA.truck.b.toFixed(1)}`);
    if (!near(gB.truck.h / gB.roomH * 100, H.truck.place[lay].h, 0.2)) fail(`the ${nm} truck is ${(gB.truck.h / gB.roomH * 100).toFixed(2)}% tall`);
    if (!near(gB.driver.b, gA.driver.b, tol)) fail(`the ${nm} driver's feet are at ${gB.driver.b.toFixed(1)} px, Gnomerica's at ${gA.driver.b.toFixed(1)}`);
    if (!near(gB.driver.h / gA.driver.h, H.driver.scale, 0.01)) fail(`the ${nm} driver is ${(gB.driver.h / gA.driver.h).toFixed(3)} times Gnomerica's height`);
    if (!near(gB.driver.t - gB.tag.b, gA.driver.t - gA.tag.b, tol)) fail(`the hand tag sits ${(gB.driver.t - gB.tag.b).toFixed(1)} px above the ${nm} driver, ${(gA.driver.t - gA.tag.b).toFixed(1)} above Gnomerica's`);
    if (gB.tag.t < 0) fail(`the hand tag over the ${nm} driver leaves the room (top ${gB.tag.t.toFixed(1)} px)`);
    place[id] = { truck: gB.truck, driver: gB.driver, tag: gB.tag, roomW: gB.roomW, roomH: gB.roomH };
    await shots2(id + '-grumpy');
    await stampSlip(page, 0, 'approved');
    await packSoft();
    if (await stacked() !== 1 || !(await page.evaluate(() => GW.ship.packed()[0]))) fail(`a box handed to the ${nm} driver did not land on the stack`);
    await tap('.ship-chain');
    await page.waitForTimeout(300);
    if (await page.evaluate(() => document.querySelector('.ship-driver img').getAttribute('src')) !== H.driver.happy.img) fail(`the ${nm} driver did not go happy after a perfect shift`);
    else await shots2(id + '-happy');
    await page.waitForFunction(() => GW.ship.cardOpen(), null, { timeout: 15000 }).catch(() => fail(`no card after the ${nm} shift`));
    if (!await page.evaluate(() => GW.game.s.lastShift.good)) fail(`the ${nm} shift was not a good shift`);
    await page.keyboard.press('Escape');
    await page.waitForFunction(() => GW.ship.tripState() === 'closed', null, { timeout: 10000 }).catch(() => {});
    // The fake truck and his elf, one box handed over.
    await shelf();
    if (await debugBtn('.debug-elf') !== FL.names.elfOn) fail('"Next: elf" did not show it is on');
    await arrive();
    const gC = await geo();
    if (!await page.evaluate(i => GW.ship.tnpTrip() && GW.ship.tripFleet() === i, id) || gC.truckSrc !== H.tnp.truck.img || gC.driverSrc !== H.tnp.driver.img) fail(`the ${nm} TNP trip shows ${gC.truckSrc} and ${gC.driverSrc}`);
    if (!near(gC.truck.l, gB.truck.l, tol) || !near(gC.truck.b, gB.truck.b, tol) || !near(gC.truck.h, gB.truck.h * H.tnp.truck.fit.scale, tol)) fail(`the fake ${nm} truck is off the real one's spot: ` + JSON.stringify([gC.truck, gB.truck]));
    if (!near(gC.driver.b, gB.driver.b, tol) || !near(gC.driver.h, gB.driver.h * H.tnp.driver.scale, tol)) fail(`the ${nm} elf does not stand on the driver's spot at his scale: ` + JSON.stringify([gC.driver, gB.driver]));
    if (!near(gC.driver.t - gC.tag.b, gB.driver.t - gB.tag.b, tol)) fail(`the hand tag does not follow the ${nm} elf`);
    await shots2(id + '-elf-grumpy');
    await stampSlip(page, 0, 'approved');
    await getBox(page);                                   // 3d.1
    { const it = await page.evaluate(() => GW.ship.orders()[0].item.id);
      await tap('.ship-conveyor'); await drag(`.ship-menu-items .ship-tile[data-item="${it}"]`); await page.keyboard.press('Escape');
      await tap('.ship-box:not(.is-stacked)'); await handToDriver(page); await page.waitForTimeout(600); }
    if (await stacked() !== 1) fail(`a box handed to the ${nm} elf did not land on the stack`);
    await tap('.ship-chain');
    await page.waitForTimeout(300);
    if (await page.evaluate(() => document.querySelector('.ship-driver img').getAttribute('src')) !== H.tnp.driver.happy.img) fail(`the ${nm} elf did not go happy`);
    else await shots2(id + '-elf-happy');
    await page.waitForFunction(() => GW.ship.cardOpen(), null, { timeout: 15000 }).catch(() => fail(`no card after the ${nm} elf`));
    await page.keyboard.press('Escape');
    await page.waitForFunction(() => GW.ship.tripState() === 'closed', null, { timeout: 10000 }).catch(() => {});
  };
  const place = {};
  await regionPass('gnohio', 'Gnohio', 0, ['2b']);
  // Gnomerica's happy pair, for comparison.
  await debugBtn('.debug-fleet'); await debugBtn('.debug-fleet');                       // Random, then Gnomerica
  await shelf('socks');
  await arrive();
  if (await page.evaluate(() => GW.ship.tripFleet()) !== 'gnomerica') fail('"Next truck: Gnomerica" did not bring Gnomerica\'s truck');
  await stampSlip(page, 0, 'approved'); await packSoft(); await tap('.ship-chain'); await page.waitForTimeout(300);
  await shots('gnomerica-happy');
  await page.waitForFunction(() => GW.ship.cardOpen(), null, { timeout: 15000 }).catch(() => {});
  await page.keyboard.press('Escape');
  await page.waitForFunction(() => GW.ship.tripState() === 'closed', null, { timeout: 10000 }).catch(() => {});
  await debugBtn('.debug-fleet');                                                       // Gnohio
  await shelf(); await debugBtn('.debug-elf'); await arrive(); await stampSlip(page, 0, 'approved');
  { const it = await page.evaluate(() => GW.ship.orders()[0].item.id);
    await tap('.ship-conveyor'); await drag(`.ship-menu-items .ship-tile[data-item="${it}"]`); await page.keyboard.press('Escape'); }
  await sendOff();
  await debugBtn('.debug-fleet');                                                       // Random
  // regions 3 (3b): over 40 rolled trips all three regions come, and the orders dealt on each region's trips come from
  // all three.  "Next truck" steps Gnomerica, Gnohio, Gnafrica, Random; held on Gnafrica, every trip is Gnafrica's.
  await page.evaluate(() => { GW.game.s.regions = 3; GW.CONFIG.shipping.orders.count = 3; });
  await shelf();
  const r3 = await page.evaluate(() => { const out = []; for (let i = 0; i < 40; i++) out.push({ f: GW.ship.testRollFleet(), o: GW.ship.testDeal().map(o => o.place.region) }); return out; });
  const fleets3 = new Set(r3.map(x => x.f)), three = ['gnomerica', 'gnohio', 'gnafrica'];
  if (three.some(f => !fleets3.has(f))) fail('over 40 trips with 3 regions only ' + [...fleets3].join() + ' came');
  three.forEach(f => { const o = new Set([].concat(...r3.filter(x => x.f === f).map(x => x.o)));
    if (three.some(r => !o.has(r))) fail(`with 3 regions, on ${f}'s trips the orders came only from ${[...o].join()}`); });
  const labels3 = []; for (let i = 0; i < 4; i++) labels3.push(await debugBtn('.debug-fleet'));
  const want3 = ['Gnomerica', 'Gnohio', 'Gnafrica', FL.names.random].map(n => FL.names.next.replace('{region}', n));
  if (labels3.join('|') !== want3.join('|')) fail('with 3 regions "Next truck" reads ' + labels3.join(' | '));
  for (let i = 0; i < 3; i++) await debugBtn('.debug-fleet');                          // Gnafrica
  const forced3 = await page.evaluate(() => { const out = []; for (let i = 0; i < 20; i++) out.push(GW.ship.testRollFleet()); return out; });
  if (forced3.some(f => f !== 'gnafrica')) fail('"Next truck: Gnafrica" let ' + [...new Set(forced3)].join() + ' come');
  await regionPass('gnafrica', 'Gnafrica', 3 / 919, ['3b']);
  // Gnohio's parked pair again in the same frame for comparison (3b-...-gnohio-*), then back to Random.
  await debugBtn('.debug-fleet');                                                       // Random
  await debugBtn('.debug-fleet'); await debugBtn('.debug-fleet');                       // Gnomerica, then Gnohio
  await shelf('socks'); await page.evaluate(() => { GW.CONFIG.shipping.orders.count = 1; });
  await arrive();
  if (await page.evaluate(() => GW.ship.tripFleet()) !== 'gnohio') fail('"Next truck: Gnohio" did not bring Gnohio\'s truck with 3 regions');
  await shots('gnohio-grumpy', '3b');
  await stampSlip(page, 0, 'approved'); await packSoft(); await tap('.ship-chain'); await page.waitForTimeout(300);
  await shots('gnohio-happy', '3b');
  await page.waitForFunction(() => GW.ship.cardOpen(), null, { timeout: 15000 }).catch(() => {});
  await page.keyboard.press('Escape');
  await page.waitForFunction(() => GW.ship.tripState() === 'closed', null, { timeout: 10000 }).catch(() => {});
  await debugBtn('.debug-fleet'); await debugBtn('.debug-fleet');                       // Gnafrica, then Random
  if (await page.evaluate(() => GW.ship.debugFleet()) !== null) fail('"Next truck" did not step back to Random after Gnafrica');
  { const g = place.gnafrica, o = place.gnohio; if (g && o) console.log(`fleet (${name}): Gnafrica driver ${g.driver.h.toFixed(1)} px tall (Gnohio's ${o.driver.h.toFixed(1)}), top ${g.driver.t.toFixed(1)}, hand tag top ${g.tag.t.toFixed(1)} of ${g.roomH.toFixed(0)}; truck ${g.truck.h.toFixed(1)} px tall (Gnohio's ${o.truck.h.toFixed(1)})`); }
  // regions 10: only the regions with a fleet entry.
  const r10 = await page.evaluate(() => { GW.game.s.regions = 10; const out = []; for (let i = 0; i < 100; i++) out.push(GW.ship.testRollFleet()); return out; });
  const f10 = [...new Set(r10)].sort().join();
  if (f10 !== 'gnafrica,gnohio,gnomerica') fail('with 10 regions trips came from ' + f10);
  await page.evaluate(() => { GW.game.s.regions = 1; GW.CONFIG.shipping.orders.count = 3; GW.CONFIG.shipping.trip.happyMs = 1300; });
  console.log(`fleet (${name}): 1 region all Gnomerica; 2 regions ${[...fleets2].join('+')}, orders from both on each; 3 regions ${[...fleets3].join('+')}, orders from all three on each; 10 regions ${f10}; Gnohio and Gnafrica trucks, drivers, fake trucks, and elves placed, handed boxes stacked, happy poses; debug buttons ok`);
}

// Warning stamps (2f), with 2c's phone slip and label fits kept.  regions 1: the Stickers section has no SHARP or
// ELECTRONICS tile, the Packing Rules bar has its 4 lines, Scissors with no SHARP scores right, and no log draws a
// warning stamp line.  regions 2: the Stickers section reads FRAGILE, HEAVY, SHARP stamp, ELECTRONICS stamp, the bar's
// fifth line has both stamp pictures; a SHARP drag onto an open box shakes and puts none on; onto the closed box it
// goes on in the lower right corner slot at FRAGILE's size (inside 6.16% by 8.5% of the box, standing on the 81.04%
// line), a second drop changes nothing, a tap reopens the box (the stamp hides) and closing shows it again.  Scoring
// (each trip has one order, every town buying the item): Scissors without SHARP is "No SHARP stamp" and with it right;
// Battery likewise with ELECTRONICS; Printer needs HEAVY and ELECTRONICS ("No HEAVY+No ELECTRONICS stamp", then "No
// ELECTRONICS stamp", then right, with SHARP as an extra); with two stamps they sit side by side, SHARP in the corner,
// FRAGILE's 2% gap apart; a Plunger needs neither and both on it still score right; Scissors with neither SHARP nor
// a region stamp is "No SHARP stamp+No stamp" ("No SHARP stamp +1" on the card).  The log's two stamp lines show only
// when true.  No safety_*.webp is in assets/packing, named in the code, or loaded.  At the longest town name, with 1
// region and 2, the small board slip's SHIP TO ink stays at least 1 px above the town's and the label's town line has
// at least 2 px of room inside its clip (2c and 2d).  The Gnohio driver is 1.08 (2c).
// Screenshots (2f-<layout>-*.png): the Stickers section with all four tiles, a closed box with SHARP, one with
// ELECTRONICS, one with SHARP, ELECTRONICS, and HEAVY under the label, a card with "No SHARP stamp", the board and
// close-ups of the small slip and the label.
async function warnCheck(page, errors, name) {
  const fail = m => errors.push(`warning stamps (${name}): ` + m);
  const mid = async sel => { await toTab(page, sel); const b = await page.locator(sel).first().boundingBox(); return { x: b.x + b.width / 2, y: b.y + b.height / 2 }; };
  const tap = async sel => {
    if (!await page.locator(sel).first().isVisible()) { await page.screenshot({ path: path.join(OUT, `2f-${name}-fail.png`) }); throw new Error(`warning stamps (${name}): ${sel} is not visible`); }
    await toTab(page, sel); await page.locator(sel).first().scrollIntoViewIfNeeded(); const c = await mid(sel); await page.mouse.click(c.x, c.y); };
  const dragTo = async (from, to) => {
    await toTab(page, from); await page.locator(from).first().scrollIntoViewIfNeeded();
    const a = await mid(from), b = await mid(to);
    await page.mouse.move(a.x, a.y); await page.mouse.down();
    for (let i = 1; i <= 8; i++) await page.mouse.move(a.x + (b.x - a.x) * i / 8, a.y + (b.y - a.y) * i / 8);
    await page.mouse.up();
  };
  const shot = f => page.screenshot({ path: path.join(OUT, `2f-${name}-${f}.png`) });
  const cdp = await page.context().newCDPSession(page);
  const zoomShot = async (sel, f) => {
    const b = await page.locator(sel).first().evaluate(el => { const r = el.getBoundingClientRect(); return { x: r.left + scrollX, y: r.top + scrollY, width: r.width, height: r.height }; });
    const pad = 6, clip = { x: Math.max(0, b.x - pad), y: Math.max(0, b.y - pad), width: b.width + 2 * pad, height: b.height + 2 * pad, scale: 4 };
    const { data } = await cdp.send('Page.captureScreenshot', { format: 'png', clip, captureBeyondViewport: true });
    fs.writeFileSync(path.join(OUT, `2f-${name}-${f}-closeup.png`), Buffer.from(data, 'base64'));
  };
  const BOX = '.ship-box:not(.is-stacked)', SHARP = '.supply-tile[data-supply="warn:sharp"]', ELEC = '.supply-tile[data-supply="warn:electronics"]';
  const bench = () => page.evaluate(() => GW.ship.bench());
  const openSupplies = async () => { if (await page.evaluate(() => GW.ship.menuKind()) !== 'supplies') await tap('.ship-computer'); };
  // The ink of one line of text: its baseline (a zero-size probe) less the glyphs' ascent, plus their descent.
  const INK = `(el => { const p = document.createElement('span'); p.style.cssText = 'display:inline-block;width:0;height:0;vertical-align:baseline';
    el.appendChild(p); const base = p.getBoundingClientRect().bottom; p.remove();
    const cs = getComputedStyle(el), cx = document.createElement('canvas').getContext('2d');
    cx.font = cs.fontStyle + ' ' + cs.fontWeight + ' ' + cs.fontSize + ' ' + cs.fontFamily;
    const m = cx.measureText(el.textContent), r = el.getBoundingClientRect(), x = r.left + parseFloat(cs.paddingLeft);
    return { top: base - m.actualBoundingBoxAscent, bottom: base + m.actualBoundingBoxDescent, left: x - m.actualBoundingBoxLeft, right: x + m.actualBoundingBoxRight,
      box: { top: r.top, bottom: r.bottom, left: r.left, right: r.right }, font: parseFloat(cs.fontSize) }; })`;
  // 2d: both fits keep a real margin, in px (fonts differ from machine to machine, and on players' phones more).
  const MARGIN = 2, SHIP_MARGIN = 1;   // SHIP TO over the town: 1 px (2e, Nathan's 2026-12-08 ruling: the cloud measures 1.64 px)
  const slipGap = () => page.evaluate(`(() => { const ink = ${INK}; return [...document.querySelectorAll('.ship-board .ship-slip:not(.slip-note)')].map(s => {
    const a = ink(s.querySelector('.slip-ship .slip-label')), b = ink(s.querySelector('.slip-town')); return b.top - a.bottom; }); })()`);
  const labelTop = () => page.evaluate(`(() => { const ink = ${INK}, t = document.querySelector('${BOX} .addr-town'), a = ink(t), cs = getComputedStyle(t), pad = parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight);
    const r = { top: a.top - a.box.top, bottom: a.box.bottom - a.bottom, left: a.left - a.box.left, right: a.box.right - a.right };
    return { room: Math.min(r.top, r.bottom, r.left, r.right), sides: r, fits: t.scrollWidth - pad <= t.clientWidth - pad + 0.5, text: t.textContent }; })()`);
  // Where each warning stamp on the bench box sits, in % of the box's square canvas (its body): its slot box (left,
  // right, bottom, width, height) and whether it shows.
  const stamps = () => page.evaluate(sel => { const body = document.querySelector(sel + ' .box-body').getBoundingClientRect(), out = {};
    document.querySelectorAll(sel + ' .box-warn').forEach(p => { const r = p.getBoundingClientRect(), x = v => (v - body.left) / body.width * 100, y = v => (v - body.top) / body.height * 100;
      out[p.dataset.warn] = { shown: !p.hidden && p.offsetParent !== null, left: x(r.left), right: x(r.right), bottom: y(r.bottom), w: r.width / body.width * 100, h: r.height / body.height * 100, loaded: p.complete && p.naturalWidth > 0 }; });
    return out; }, BOX);
  const W = await page.evaluate(() => Object.assign({}, GW.CONFIG.shipping.pack.warn, GW.CONFIG.shipping.pack.boxes[0].warn));   // the plain box's slots and size (3c)
  const near = (a, b) => Math.abs(a - b) < 0.35;
  const send = async () => {
    await tap('.ship-chain');
    await page.waitForFunction(() => GW.ship.cardOpen(), null, { timeout: 15000 }).catch(() => fail('no report card'));
  };
  const closeCard = async () => {
    await page.keyboard.press('Escape');
    await page.waitForFunction(() => GW.ship.tripState() === 'closed', null, { timeout: 10000 }).catch(() => {});
  };
  const arrive = async () => {
    await tap('.ship-chain');
    await page.waitForFunction(() => GW.ship.tripState() === 'here', null, { timeout: 10000 }).catch(() => fail('the driver did not arrive'));
    await page.waitForTimeout(200);
  };
  const approve = async () => {
    const b = await page.locator('.ship-board .ship-slip').nth(0).boundingBox(); await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2);
    await page.waitForTimeout(250);
    const btn = await page.locator('.ship-slip-view .slip-stamp-btn[data-verdict="approved"]').boundingBox(); await page.mouse.click(btn.x + btn.width / 2, btn.y + btn.height / 2);
    await page.waitForTimeout(350); await page.keyboard.press('Escape');
  };
  // One order a trip, for `it`: only it on the shelf, and every town buys it.  The count toward the next region goes
  // back to 0 each trip, so this check's many good shifts never open Gnafrica (3e) in the middle of it.
  const only = it => page.evaluate(id => { GW.CONFIG.items.forEach(i => { GW.game.s.items[i.id] = i.id === id ? 40 : 0; }); GW.CONFIG.shipping.orders.count = 1; GW.game.s.goodSinceUnlock = 0;
    GW.DESTINATIONS.places.forEach(p => { p.buys = [id]; }); }, it);
  // Packs the order with its item, peanuts, and (for a Breakable) bubble wrap, and closes the box.
  const packOpen = async it => {
    await tap('.ship-conveyor');
    await dragTo(`.ship-menu-items .ship-tile[data-item="${it}"]`, BOX);
    await page.keyboard.press('Escape');
    await openSupplies();
    await dragTo('.supply-tile[data-supply="supply:peanuts"]', BOX);
  };
  const closeBox = async () => { await page.keyboard.press('Escape'); await tap(BOX); if (await page.evaluate(() => GW.ship.boxState()) !== 'closed') fail('the box did not close'); };
  const put = async sels => { await openSupplies(); for (const s of sels) { await dragTo(s, BOX); await page.waitForTimeout(200); } };
  const stamp = async rid => { await openSupplies(); await dragTo(`.supply-tile[data-supply="stamp:${rid}"]`, BOX); await page.waitForTimeout(350); };
  const pts = await page.evaluate(() => GW.CONFIG.shipping.score.regions);
  const score = async (want, wantWhy, wantCard) => {
    const s0 = await page.evaluate(() => GW.game.s.stonks); await send();
    const r = await page.evaluate(() => ({ stonks: GW.game.s.stonks, why: GW.game.s.lastShift.rows.map(x => x.why.join('+')).join('|'), region: GW.game.s.lastShift.rows[0].region }));
    const card = await page.$$eval('.ship-card .card-why', e => e.map(x => x.textContent).join('|'));
    const p = pts[r.region] || pts.gnomerica, got = r.stonks - s0, exp = want === 'right' ? p.right : -p.wrong;
    if (r.why !== wantWhy || got !== exp || card !== wantCard) fail(`scored ${got} "${r.why}" (card "${card}"), expected ${exp} "${wantWhy}" ("${wantCard}")`);
    return r;
  };
  // One trip: the item packed (with `inside` supplies beyond peanuts), the box closed, `marks` (tile selectors) put on,
  // the region stamp unless `bare`, handed over, and scored.  `before` runs with the box closed and stamped, before the
  // hand-off (for the screenshots).
  const trip = async (it, opts) => {
    await only(it); await arrive(); await approve(); await packOpen(it);
    for (const sp of opts.inside || []) await dragTo(`.supply-tile[data-supply="supply:${sp}"]`, BOX);
    await closeBox();
    if (opts.marks && opts.marks.length) await put(opts.marks);
    if (!opts.bare) await stamp(await page.evaluate(() => GW.ship.orders()[0].place.region));
    await page.keyboard.press('Escape'); await page.waitForTimeout(250);
    if (opts.before) await opts.before();
    await handToDriver(page); await page.waitForTimeout(800);
    const r = await score(opts.want, opts.why, opts.card);
    if (opts.after) await opts.after();
    await closeCard();
    return r;
  };

  await page.evaluate(() => { GW.state.save = () => false; localStorage.clear(); });
  await page.goto(URL + '?debug=1');
  await page.waitForTimeout(400);
  await page.evaluate(() => { const s = GW.game.s; GW.CONFIG.shipping.tutorial.pages.forEach(p => { s.tutorial.seen[p.id] = true; }); s.regions = 1; s.stonks = 100;
    const F = GW.CONFIG.shipping.fakes; F.chance = 0; F.elfChance = 0; GW.theme.set('day'); });
  await page.click('[data-view="shipping"]');
  await page.waitForTimeout(500);
  await page.evaluate(() => { document.querySelector('.debug-bar').style.display = 'none'; });   // on a phone it covers the conveyor
  const real = await page.evaluate(() => GW.DESTINATIONS.places.map(p => ({ name: p.name, buys: p.buys.slice() })));
  await page.evaluate(() => GW.DESTINATIONS.places.forEach(p => { p.name = 'Grit Spit and Fellers'; }));

  // No safety sticker file is left, named, or loaded.
  { const files = fs.readdirSync(path.join(ROOT, 'assets', 'packing')).filter(f => /^safety_/.test(f));
    if (files.length) fail('assets/packing still holds ' + files.join());
    const named = ['js/config.js', 'js/shipping.js', 'css/style.css', 'index.html'].filter(f => /safety_\d/.test(fs.readFileSync(path.join(ROOT, f), 'utf8')));
    if (named.length) fail('safety_*.webp is named in ' + named.join()); }

  // ---- regions 1 ----
  await page.evaluate(() => { GW.CONFIG.shipping.orders.count = 3; GW.CONFIG.items.forEach(i => { GW.game.s.items[i.id] = i.group === 'monsters' ? 0 : 40; }); });
  await arrive();
  const g1 = await slipGap();
  if (g1.some(g => !(g >= SHIP_MARGIN))) fail(`with 1 region the small slip's SHIP TO is less than ${SHIP_MARGIN} px above the town line: ` + g1.map(g => g.toFixed(2)));
  if (name === 'phone') await zoomShot('.ship-board .ship-slip', 'slip-small-1-region');
  await openSupplies();
  if (await page.$(SHARP) || await page.$(ELEC)) fail('with 1 region the menu has a warning stamp tile');
  { const rules1 = await page.$$eval('.ship-menu-supplies .ship-rule', r => r.length); if (rules1 !== 4) fail(`with 1 region the Packing Rules bar has ${rules1} lines`); }
  await page.keyboard.press('Escape');
  await send(); await closeCard();
  const lt1 = await (async () => { let lt = null;
    await trip('scissors', { want: 'right', why: '', card: '', before: async () => { lt = await labelTop(); } });
    return lt; })();
  if (!(lt1.room >= MARGIN) || !lt1.fits) fail(`with 1 region the label's town line has less than ${MARGIN} px of room: ` + JSON.stringify(lt1));

  // ---- regions 2 ----
  await page.evaluate(names => { GW.game.s.regions = 2; GW.DESTINATIONS.places.forEach((p, i) => { p.buys = names[i].buys.slice(); });
    GW.CONFIG.items.forEach(i => { GW.game.s.items[i.id] = i.group === 'monsters' ? 0 : 40; }); GW.CONFIG.shipping.orders.count = 3; }, real);
  if (await page.evaluate(() => GW.CONFIG.shipping.fleet.gnohio.driver.scale) !== 1.08) fail('the Gnohio driver is not 1.08');
  await arrive();
  const g2 = await slipGap();
  if (g2.some(g => !(g >= SHIP_MARGIN))) fail(`with 2 regions the small slip's SHIP TO is less than ${SHIP_MARGIN} px above the town line: ` + g2.map(g => g.toFixed(2)));
  if (await page.$('.ship-slip .slip-safety')) fail('a slip still shows a safety sticker count');
  await shot('board'); await zoomShot('.ship-board .ship-slip', 'slip-small');
  await openSupplies();
  { const rules2 = await page.$$eval('.ship-menu-supplies .ship-rule', r => r.map(x => x.textContent));
    const pics = await page.$$eval('.ship-menu-supplies .ship-rule:last-child img', i => i.map(x => x.getAttribute('src')).join());
    if (rules2.length !== 5 || rules2[4] !== await page.evaluate(() => GW.CONFIG.shipping.pack.chart.rows[4].text) || pics !== W.list.map(w => w.img).join()) fail('the Packing Rules bar: ' + rules2.join('|') + ' / ' + pics); }
  { const heads = await page.$$eval('.ship-menu-supplies .ship-menu-grid', g => g.map(x => [...x.querySelectorAll('.supply-tile')].map(t => t.dataset.supply).join(',')));
    if (!heads.some(h => h === 'sticker:fragile,sticker:heavy,warn:sharp,warn:electronics')) fail('the Stickers section: ' + heads.join(' / '));
    const words = await page.$$eval(`${SHARP} .tile-name, ${ELEC} .tile-name`, e => e.map(x => x.textContent).join());
    if (words !== W.list.map(w => w.name).join()) fail('the tiles read ' + words); }
  await toTab(page, SHARP);                                  // the Stickers tab (2i)
  await page.waitForTimeout(150);
  await shot('menu-stickers');
  await page.keyboard.press('Escape');
  await send(); await closeCard();

  // Scissors: the drag onto an open box, then the closed box, a second drop, reopening, and closing again.
  await only('scissors'); await arrive(); await approve(); await packOpen('scissors');
  await dragTo(SHARP, BOX);                                  // an open box shakes it off
  if ((await bench()).outside.length) fail('a SHARP drag onto an open box put it on');
  await closeBox();
  await put([SHARP]);
  let st = await stamps();
  if ((await bench()).outside.join() !== 'sharp' || !st.sharp.shown || st.electronics.shown) fail('SHARP on the closed box: ' + JSON.stringify(await bench()));
  // In the corner slot, inside FRAGILE's size, standing on the bottom line.
  const S0 = W.slots[0], S1 = W.slots[1];
  if (!near(st.sharp.left, S0[0] - W.width / 2) || !near(st.sharp.right, S0[0] + W.width / 2) || !near(st.sharp.bottom, S0[1]) || !near(st.sharp.w, W.width) || !near(st.sharp.h, W.height) || !st.sharp.loaded)
    fail('SHARP sits at ' + JSON.stringify(st.sharp));
  { const fr = await page.evaluate(sel => { const b = document.querySelector(sel + ' .box-body').getBoundingClientRect(), f = document.querySelector(sel + ' .box-sticker[data-sticker="fragile"]');
      f.hidden = false; const r = f.getBoundingClientRect(); f.hidden = true; return { w: r.width / b.width * 100, h: r.height / b.height * 100 }; }, BOX);
    if (!near(fr.w, st.sharp.w) || Math.abs(fr.h - st.sharp.h) > 0.5) fail(`SHARP's size ${st.sharp.w.toFixed(2)} x ${st.sharp.h.toFixed(2)} differs from FRAGILE's ${fr.w.toFixed(2)} x ${fr.h.toFixed(2)}`); }
  await put([SHARP]);
  if ((await bench()).outside.join() !== 'sharp' || await page.$$eval(BOX + ' .box-warn:not([hidden])', e => e.length) !== 1) fail('a second SHARP changed the box');
  await page.keyboard.press('Escape');
  await tap(BOX);
  if (await page.evaluate(() => GW.ship.boxState()) !== 'open' || (await stamps()).sharp.shown) fail('reopened, the box still shows SHARP');
  if ((await bench()).outside.join() !== 'sharp') fail('reopening lost SHARP');
  await tap(BOX);
  if (!(await stamps()).sharp.shown) fail('closed again, SHARP is gone');
  await stamp(await page.evaluate(() => GW.ship.orders()[0].place.region));
  await page.keyboard.press('Escape'); await page.waitForTimeout(250);
  await shot('box-sharp'); await zoomShot(BOX, 'box-sharp');
  const lt2 = await labelTop();
  if (!(lt2.room >= MARGIN) || !lt2.fits) fail(`with 2 regions the label's town line has less than ${MARGIN} px of room: ` + JSON.stringify(lt2));
  await zoomShot(BOX + ' .box-addr', 'label');
  await handToDriver(page); await page.waitForTimeout(800);
  await score('right', '', '');
  await closeCard();

  // The scoring table.
  await trip('scissors', { want: 'wrong', why: 'No Sharp', card: 'No Sharp', after: () => shot('card-no-sharp') });
  await trip('scissors', { bare: true, want: 'wrong', why: 'No Sharp+No stamp', card: 'No Sharp +1' });
  await trip('battery', { want: 'wrong', why: 'No Electronics', card: 'No Electronics' });
  await trip('battery', { marks: [ELEC], want: 'right', why: '', card: '', before: async () => {
    const s1 = await stamps(); if (!s1.electronics.shown || !near(s1.electronics.left, S0[0] - W.width / 2)) fail('ELECTRONICS alone is not in the corner slot: ' + JSON.stringify(s1.electronics));
    await shot('box-electronics'); await zoomShot(BOX, 'box-electronics'); } });
  await trip('printer', { want: 'wrong', why: 'No Heavy+No Electronics', card: 'No Heavy +1' });
  await trip('printer', { marks: ['.supply-tile[data-supply="sticker:heavy"]'], want: 'wrong', why: 'No Electronics', card: 'No Electronics' });
  await trip('printer', { marks: ['.supply-tile[data-supply="sticker:heavy"]', ELEC, SHARP], want: 'right', why: '', card: '', before: async () => {
    const s2 = await stamps(), gap = s2.sharp.left - s2.electronics.right;   // two side by side: SHARP in the corner, FRAGILE's 2% gap (1.45% of the canvas)
    if (!near(s2.sharp.left, S0[0] - W.width / 2) || !near(s2.electronics.left, S1[0] - W.width / 2) || !near(s2.electronics.bottom, s2.sharp.bottom) || !near(gap, 0.02 * 290 / 4))
      fail('two stamps: ' + JSON.stringify(s2) + ' gap ' + gap.toFixed(2));
    await shot('box-both'); await zoomShot(BOX, 'box-both'); } });
  await trip('plunger', { want: 'right', why: '', card: '' });
  await trip('plunger', { marks: [SHARP, ELEC], want: 'right', why: '', card: '' });

  // The log's two stamp lines, only when true (40 logs each through the hand-off's own builder), and none at 1 region.
  { const L = await page.evaluate(() => { const pk = GW.CONFIG.shipping.log.packing, yes = pk.find(p => p.when === 'warnRight').text, no = pk.find(p => p.when === 'warnMissing').text;
      const pl = { name: 'Grit Spit and Fellers', region: 'gnohio' }, run = (id, outside) => { const it = GW.econ.itemDef(id), o = { place: pl, item: it, qty: 1 }; let y = 0, w = 0;
        for (let k = 0; k < 40; k++) GW.ship.testLog(o, { item: id, count: 1, inside: ['peanuts', 'bubble'], outside: outside, stamp: 'gnohio' }, true, []).forEach(l => { if (l[1] === yes) y++; if (l[1] === no) w++; });
        return [y, w]; };
      const out = { right: run('scissors', ['sharp']), missing: run('scissors', []), both: run('printer', ['heavy', 'electronics']), half: run('printer', ['heavy']), none: run('plunger', ['sharp', 'electronics']) };
      GW.game.s.regions = 1; out.one = run('scissors', []); GW.game.s.regions = 2; return out; });
    if (!L.right[0] || L.right[1] || L.missing[0] || !L.missing[1] || !L.both[0] || L.both[1] || L.half[0] || !L.half[1] || L.none[0] || L.none[1] || L.one[0] || L.one[1])
      fail('the log\'s stamp lines: ' + JSON.stringify(L)); }
  // Nothing loaded a safety sticker.
  { const got = await page.evaluate(() => performance.getEntriesByType('resource').map(e => e.name).filter(n => /safety_/.test(n)));
    if (got.length) fail('loaded ' + got.join()); }
  await page.evaluate(names => { GW.DESTINATIONS.places.forEach((p, i) => { p.name = names[i].name; p.buys = names[i].buys.slice(); }); GW.CONFIG.shipping.orders.count = 3; GW.game.s.regions = 1; }, real);
  console.log(`warning stamps (${name}): 1 region none; 2 regions tiles, rule, open box shakes, corner slot at FRAGILE's size, reopen kept; Scissors, Battery, Printer, Plunger scored; log lines; slip gap ${Math.min(...g1, ...g2).toFixed(2)} px, label room ${Math.min(lt1.room, lt2.room).toFixed(2)} px (at least ${SHIP_MARGIN} and ${MARGIN})`);
}

// The real Gnohio unlock (2e), on both layouts.  From 0 at 1 region, good shifts read "1 of 5" to "4 of 5 for Gnohio"
// and open nothing; at 4 it reads "5 of 5", the report card closes into Gnohio's unlock card with its rule page, and
// the next trip can bring Gnohio's driver.  A save loaded at 7 stays at 1 region on load and opens on its next good
// shift.  A bad shift and a TNP trip neither count nor open.  At 2 regions the line is plain and the map has no tag.
// The map viewer's tag shows the count at 1 region; the room's wall map has none.  The tag is `tag.font` px on desktop
// and `tag.phoneFont` on the phone, where it keeps at least TAG_EDGE px from either screen edge (3f; both tags).  The line fits the card at its
// longest.  Screenshots (2e-<layout>-*.png): a card with "3 of 5", the shift that opens Gnohio (its card, then the
// unlock card), and the map viewer with its tag.
// The count since the last unlock and Gnafrica (3e): the count is the save's goodSinceUnlock.  Gnohio's unlock
// restarts it (the next good shift reads "1 of 5 for Gnafrica") while the all-time goodShifts keeps counting.  From 2
// regions at 0, five good shifts (a bad shift and a TNP trip between, counting nothing) read 1 to 5 of 5 for Gnafrica;
// the fifth fits the card and opens Gnafrica after the report card, with its rule page; the next trip waits for the
// player's box (3d.1) and the line is plain.  The map viewer tags Gnafrica at its spot, on screen, and has no tag at 3.
// Old saves (no goodSinceUnlock): at 1 region with 7 it starts at 7 (opens Gnohio next), at 2 with 12 it starts at 0.
// "Unlock next region" sets the count to 0; "Reset regions" is a full region reset (1 region, both counts 0, no card
// waiting, the region pages unseen); then a save set to 4 after it opens Gnohio with its page on one good shift, as for a
// new player.  Gnohio's and Gnafrica's five good shifts are each played once in full; the other cases start from a
// save (3f, to keep the run short).
// Screenshots (3e-<layout>-*.png): "3 of 5 for Gnafrica", the shift that opens it (its card, the unlock card, and on a
// phone the rule page), and the map viewer with Gnafrica's tag.
const TAG_EDGE = 16;   // the map tag's least gap from a screen edge on the 390 px phone, in px (3f)
async function unlockCheck(page, errors, name, touch) {
  const fail = m => errors.push(`unlock (${name}): ` + m);
  // The map tag's size for the layout, and on the phone its gap from both screen edges (3f).
  const tagSize = (t, who) => { const want = name === 'phone' ? RG.tag.phoneFont : RG.tag.font;
    if (t.fs !== want + 'px') fail(`${who}'s map tag is ${t.fs}, wants ${want}px`);
    if (name === 'phone' && (t.l < TAG_EDGE || t.r < TAG_EDGE)) fail(`${who}'s map tag sits ${t.l} px from the left edge and ${t.r} from the right (at least ${TAG_EDGE})`); };
  const lay = name === 'desktop' ? 'wide' : 'tall';
  const RG = await page.evaluate(() => GW.CONFIG.shipping.regions), CG = await page.evaluate(() => GW.CONFIG.shipping.card.good);
  const prog = (h, reg) => CG.progress.replace('{have}', h).replace('{need}', 5).replace('{region}', reg || 'Gnohio');
  const mid = async sel => { await toTab(page, sel); const b = await page.locator(sel).first().boundingBox(); return { x: b.x + b.width / 2, y: b.y + b.height / 2 }; };
  const tap = async sel => { const c = await mid(sel); await page.mouse.click(c.x, c.y); };
  const arrive = async () => { await tap('.ship-chain'); await page.waitForFunction(() => GW.ship.tripState() === 'here', null, { timeout: 10000 }); await page.waitForTimeout(150); };
  const shelf = () => page.evaluate(() => GW.CONFIG.items.forEach(it => { GW.game.s.items[it.id] = it.id === 'socks' ? 40 : 0; }));
  const drag = async (from) => { await toTab(page, from); await page.locator(from).first().scrollIntoViewIfNeeded(); const a = await mid(from), b = await mid('.ship-box:not(.is-stacked)');
    await page.mouse.move(a.x, a.y); await page.mouse.down();
    for (let k = 1; k <= 8; k++) await page.mouse.move(a.x + (b.x - a.x) * k / 8, a.y + (b.y - a.y) * k / 8);
    await page.mouse.up(); };
  // One Soft order: right = the item, peanuts, closed, its stamp; wrong leaves the peanuts out.
  const pack = async right => {
    await getBox(page);                                   // from 3 regions (3d.1)
    const o = await page.evaluate(() => { const x = GW.ship.orders()[GW.ship.activeOrder()]; return { it: x.item.id, reg: x.place.region }; });
    await tap('.ship-conveyor'); await drag(`.ship-menu-items .ship-tile[data-item="${o.it}"]`); await page.keyboard.press('Escape');
    if (right) { await tap('.ship-computer'); await drag('.supply-tile[data-supply="supply:peanuts"]'); await page.keyboard.press('Escape'); }
    await tap('.ship-box:not(.is-stacked)');
    await tap('.ship-computer'); await drag(`.supply-tile[data-supply="stamp:${o.reg}"]`); await page.keyboard.press('Escape');
    await handToDriver(page);
    await page.waitForTimeout(600);
  };
  // A whole trip: arrive, stamp, pack, pull the chain, wait for the report card.
  const shift = async (right, tnp) => {
    await shelf();
    if (tnp) await page.evaluate(() => GW.ship.debugElf(true));
    await arrive();
    await stampSlip(page, 0, 'approved');
    await pack(right);
    await tap('.ship-chain');
    await page.waitForFunction(() => GW.ship.cardOpen(), null, { timeout: 15000 }).catch(() => fail('no report card'));
    await page.waitForTimeout(150);
  };
  const cardLine = () => page.evaluate(() => { const g = document.querySelector('.ship-card .card-good'), c = document.querySelector('.ship-card');
    if (!g) return null; const r = g.getBoundingClientRect(), cr = c.getBoundingClientRect();
    return { text: g.textContent, fits: r.left >= cr.left && r.right <= cr.right && r.width > 0, w: Math.round(r.width), cw: Math.round(cr.width) }; });
  const closeCard = async () => { await page.keyboard.press('Escape'); await page.waitForTimeout(200); };
  const st = () => page.evaluate(() => ({ n: GW.game.s.regions, g: GW.game.s.goodShifts, u: GW.game.s.goodSinceUnlock, card: GW.regions.cardOpen(), id: GW.regions.cardRegion(), page: GW.regions.cardPage(), due: GW.game.s.regionCard }));
  const shot = (f, pre) => page.screenshot({ path: path.join(OUT, `${pre || '2e'}-${lay}-${f}.png`) });
  const keep = () => page.evaluate(() => { const o = JSON.parse(JSON.stringify(GW.game.s)); o.view = 'machine'; localStorage.setItem(GW.CONFIG.saveKey, JSON.stringify(o)); });
  // A save at `regions` (default 1) with `good` good shifts all time and every page seen but the next region's,
  // loaded fresh, in the room.  `since` = its goodSinceUnlock (default `good`); 'old' leaves the field out, like a
  // save from before 3e.
  const start = async (good, regions, since) => {
    await page.evaluate(() => { GW.state.save = () => false; localStorage.clear(); });
    await page.goto(URL + '?debug=1');
    await page.waitForTimeout(400);
    await page.evaluate(([g, n, u]) => { const s = GW.game.s, nx = (GW.CONFIG.shipping.regions.list[n] || {}).id;
      GW.CONFIG.shipping.tutorial.pages.forEach(p => { s.tutorial.seen[p.id] = !p.region || p.region !== nx; });
      s.regions = n; s.goodShifts = g; s.shifts = 3; s.stonks = 100; s.view = 'machine';
      if (u === 'old') delete s.goodSinceUnlock; else s.goodSinceUnlock = u === undefined || u === null ? g : u; }, [good, regions || 1, since]);
    await keep();
    await enter();
  };
  // Loads the save fresh and goes into the room, with this check's test settings (one order, no fakes, Day).
  const enter = async () => {
    await page.reload();
    await page.waitForTimeout(400);
    await page.evaluate(() => { GW.state.save = () => false; GW.CONFIG.shipping.orders.count = 1; GW.CONFIG.shipping.pack.warn.from = 99;
      const F = GW.CONFIG.shipping.fakes; F.chance = 0; F.elfChance = 0; GW.theme.set('day'); document.querySelector('.debug-bar').style.display = 'none'; });
    await page.click('[data-view="shipping"]');
    await page.waitForTimeout(500);
  };

  // Gnohio's five good shifts, the only time they are all played (3f): from 0, "1 of 5" to "3 of 5", then 3 -> 4
  // ("4 of 5", nothing opens).
  await start(0);
  for (let k = 1; k <= 3; k++) {
    await shift(true);
    const ck = await cardLine(), sk = await st();
    if (!ck || ck.text !== prog(k) || sk.n !== 1 || sk.u !== k || sk.card) fail(`good shift ${k} toward Gnohio: ${JSON.stringify(ck)} ${JSON.stringify(sk)}`);
    if (k === 3) await shot('card-3-of-5');
    await closeCard();
  }
  await shift(true);
  const c4 = await cardLine(), s4 = await st();
  if (!c4 || c4.text !== prog(4) || s4.n !== 1 || s4.g !== 4) fail(`at 3 good shifts: ${JSON.stringify(c4)} ${JSON.stringify(s4)}`);
  await closeCard();
  if ((await st()).card) fail('an unlock card showed at 4 good shifts');
  // The tag on the map viewer: "Gnohio: 4 of 5 good shifts", on Gnohio's spot, the room's wall map has none.
  if (await page.$('.ship-wallmap .map-tag, #ship .map-tag')) fail('the room\'s wall map has a tag');
  await tap('.ship-wallmap');
  await page.waitForFunction(() => { const i = document.querySelector('.map-pic'); return i && i.complete && i.naturalWidth > 0; }, null, { timeout: 5000 }).catch(() => {});
  const tg = await page.evaluate(() => { const t = document.querySelector('.map-tag'), r = t.getBoundingClientRect(), p = document.querySelector('.map-pic').getBoundingClientRect(), at = GW.CONFIG.shipping.regions.tag.at.gnohio;
    return { text: GW.regions.mapTag(), cx: r.left + r.width / 2, cy: r.top + r.height / 2, wx: p.left + at[0] / 100 * p.width, wy: p.top + at[1] / 100 * p.height, on: r.left >= 0 && r.right <= innerWidth,
      l: Math.round(r.left), r: Math.round(innerWidth - r.right), fs: getComputedStyle(t).fontSize }; });
  const tagWant = RG.tag.text.replace('{region}', 'Gnohio').replace('{have}', 4).replace('{need}', 5);
  if (tg.text !== tagWant || Math.abs(tg.cx - tg.wx) > 2 || Math.abs(tg.cy - tg.wy) > 2 || !tg.on) fail('the map tag: ' + JSON.stringify(tg) + ' wants ' + tagWant);
  tagSize(tg, 'Gnohio');
  await shot('map-tag');
  await page.evaluate(() => GW.regions.mapZoom(innerWidth / 2, innerHeight / 2, 1));
  const tz = await page.evaluate(() => { const t = document.querySelector('.map-tag').getBoundingClientRect(), p = document.querySelector('.map-pic').getBoundingClientRect(), at = GW.CONFIG.shipping.regions.tag.at.gnohio;
    return { dx: t.left + t.width / 2 - (p.left + at[0] / 100 * p.width), dy: t.top + t.height / 2 - (p.top + at[1] / 100 * p.height) }; });
  if (Math.abs(tz.dx) > 2 || Math.abs(tz.dy) > 2) fail('the tag left its spot when the map zoomed: ' + JSON.stringify(tz));
  await page.keyboard.press('Escape');
  // A bad shift and a TNP trip: neither counts nor opens.
  await shift(false);
  if (await cardLine()) fail('a bad shift showed the good shift line');
  await closeCard();
  await shift(true, true);
  if (await cardLine()) fail('a TNP trip showed the good shift line');
  await closeCard();
  const sb = await st();
  if (sb.g !== 4 || sb.n !== 1 || sb.card) fail('a bad shift or a TNP trip counted or opened: ' + JSON.stringify(sb));
  // 4 -> 5: "5 of 5", the report card, then Gnohio's card with its rule page, and only after the report card closes.
  await shift(true);
  const c5 = await cardLine(), s5 = await st();
  if (!c5 || c5.text !== prog(5) || !c5.fits) fail('the shift that opens Gnohio read ' + JSON.stringify(c5));
  if (s5.n !== 2 || s5.card || s5.u !== 0 || s5.g !== 5) fail('the opening shift (2 regions, count back to 0, all time 5): ' + JSON.stringify(s5));
  await shot('open-report-card');
  await closeCard();
  await page.waitForFunction(() => [...document.querySelectorAll('.reg-closeup, .reg-card img')].every(i => i.complete && i.naturalWidth > 0), null, { timeout: 5000 }).catch(() => {});
  const so = await st();
  if (!so.card || so.id !== 'gnohio' || !so.page || so.page.id !== 'gnohio-warn' || so.page.mode !== RG.card.rulePage[lay] || so.due) fail('after the report card: ' + JSON.stringify(so));
  await shot('open-unlock-card');
  const got = async () => { await page.waitForTimeout(450); await tap('.reg-view .tut-got'); await page.waitForTimeout(150); };
  await got();
  if (RG.card.rulePage[lay] === 'next') { if ((await st()).page?.step !== 'page') fail('"Next ›" did not show the rule page'); else await shot('open-unlock-page'); await got(); }
  if ((await st()).card || !await page.evaluate(() => GW.tutorial.hasSeen('gnohio-warn'))) fail('"Got it!" did not close the card and mark the page seen');
  // At 2 regions: the next trip can bring Gnohio's driver, and the count toward Gnafrica starts fresh (3e).
  await page.waitForFunction(() => GW.ship.tripState() === 'closed', null, { timeout: 10000 }).catch(() => {});
  const fl = await page.evaluate(() => { const set = new Set(); for (let i = 0; i < 40; i++) set.add(GW.ship.testRollFleet()); return [...set]; });
  if (!fl.includes('gnohio')) fail('at 2 regions no Gnohio driver came in 40 rolls: ' + fl.join());
  await page.evaluate(() => { for (let k = 0; k < 5 && GW.ship.debugFleet() !== 'gnohio'; k++) GW.ship.debugNextFleet(); });
  await page.evaluate(() => { GW.CONFIG.shipping.pack.warn.from = 99; });
  await shift(true);
  if (await page.evaluate(() => GW.ship.tripFleet()) !== 'gnohio') fail('the next trip did not bring Gnohio\'s driver');
  const c6 = await cardLine(), s6 = await st();
  if (!c6 || c6.text !== prog(1, 'Gnafrica') || s6.u !== 1 || s6.g !== 6) fail(`after Gnohio opened, the next good shift: ${JSON.stringify(c6)} ${JSON.stringify(s6)}`);
  await closeCard();
  if ((await st()).card) fail('a card showed after the first good shift at 2 regions');
  // "Unlock next region" restarts the count (3e); then "Reset regions" is a full reset.
  await page.evaluate(() => { GW.game.s.goodSinceUnlock = 3; GW.regions.testUnlock(); });
  const tu = await st();
  if (tu.n !== 3 || tu.u !== 0 || tu.g !== 6) fail('"Unlock next region" did not restart the count: ' + JSON.stringify(tu));
  await page.evaluate(() => { GW.regions.testReset(); GW.game.s.regionCard = 3; GW.regions.testReset(); });
  const rs = await st(), rsSeen = await page.evaluate(() => [GW.tutorial.hasSeen('gnohio-warn'), GW.tutorial.hasSeen('gnafrica-cooler'), GW.tutorial.hasSeen('fakes')]);
  if (rs.n !== 1 || rs.g !== 0 || rs.u !== 0 || rs.card || rs.due || rsSeen.join() !== 'false,false,true') fail('"Reset regions" (1 region, both counts 0, no card, region pages unseen, the first five kept): ' + JSON.stringify(rs) + ' ' + rsSeen.join());
  // After it, the count goes to 4 through the save (3f: the five shifts are played once, above), and one good shift
  // opens Gnohio with its rule page, as for a new player.
  await page.evaluate(() => { const o = JSON.parse(JSON.stringify(GW.game.s)); o.view = 'machine'; o.goodShifts = 4; o.goodSinceUnlock = 4; localStorage.setItem(GW.CONFIG.saveKey, JSON.stringify(o)); });
  await enter();
  const r4 = await st();
  if (r4.n !== 1 || r4.u !== 4 || r4.card || await page.evaluate(() => GW.tutorial.hasSeen('gnohio-warn'))) fail('after "Reset regions", the save at 4: ' + JSON.stringify(r4));
  await shift(true);
  const r5 = await cardLine();
  if (!r5 || r5.text !== prog(5)) fail('after "Reset regions", the good shift at 4 read ' + JSON.stringify(r5));
  await closeCard();
  await page.waitForTimeout(300);
  const rn = await st();
  if (rn.n !== 2 || !rn.card || rn.id !== 'gnohio' || !rn.page || rn.page.id !== 'gnohio-warn') fail('after "Reset regions", five good shifts: ' + JSON.stringify(rn));

  // A save from before 3e at 7: goodSinceUnlock starts at 7, 1 region on load and in the room, then its next good
  // shift opens Gnohio ("5 of 5").
  await start(7, 1, 'old');
  const s7 = await st();
  if (s7.n !== 1 || s7.card || s7.u !== 7) fail('a save from before 3e at 7 good shifts: ' + JSON.stringify(s7));
  await shift(true);
  const c8 = await cardLine();
  if (!c8 || c8.text !== prog(5) || (await st()).n !== 2) fail('the save at 7, its next good shift: ' + JSON.stringify(c8));
  await closeCard();
  if ((await st()).id !== 'gnohio') fail('the save at 7 did not get Gnohio\'s card');
  // The card waits in the save: a reload with the report card up shows it on entering the room.
  await page.evaluate(() => GW.regions.testReset());
  await start(4);
  await shift(true);
  await page.evaluate(() => { const o = JSON.parse(JSON.stringify(GW.game.s)); o.view = 'machine'; localStorage.setItem(GW.CONFIG.saveKey, JSON.stringify(o)); });
  await page.reload();
  await page.waitForTimeout(400);
  await page.evaluate(() => { GW.state.save = () => false; });
  await page.click('[data-view="shipping"]');
  await page.waitForTimeout(500);
  const rl = await st();
  if (!rl.card || rl.id !== 'gnohio' || !rl.page || rl.due) fail('after a reload with the report card up: ' + JSON.stringify(rl));

  // A save from before 3e at 2 regions with 12: the count starts at 0, so its next good shift reads "1 of 5".
  await start(12, 2, 'old');
  const s12 = await st();
  if (s12.n !== 2 || s12.u !== 0 || s12.g !== 12) fail('a save from before 3e at 2 regions: ' + JSON.stringify(s12));
  await shift(true);
  const c12 = await cardLine();
  if (!c12 || c12.text !== prog(1, 'Gnafrica') || (await st()).n !== 2) fail('the old save at 2 regions, its next good shift: ' + JSON.stringify(c12));
  await closeCard();

  // Gnafrica (3e): from 2 regions at 0, five good shifts.
  await start(9, 2, 0);
  for (let k = 1; k <= 3; k++) {
    await shift(true);
    const ck = await cardLine(), sk = await st();
    if (!ck || ck.text !== prog(k, 'Gnafrica') || sk.n !== 2 || sk.u !== k || sk.card) fail(`at 2 regions, good shift ${k}: ${JSON.stringify(ck)} ${JSON.stringify(sk)}`);
    if (k === 3) await shot('card-3-of-5', '3e');
    await closeCard();
  }
  // A bad shift and a TNP trip at 2 regions: neither counts nor opens.
  await shift(false);
  if (await cardLine()) fail('a bad shift at 2 regions showed the good shift line');
  await closeCard();
  await shift(true, true);
  if (await cardLine()) fail('a TNP trip at 2 regions showed the good shift line');
  await closeCard();
  const sg = await st();
  if (sg.u !== 3 || sg.g !== 12 || sg.n !== 2 || sg.card) fail('a bad shift or a TNP trip at 2 regions counted or opened: ' + JSON.stringify(sg));
  // 3 -> 4: "4 of 5 for Gnafrica", nothing opens.
  await shift(true);
  const g4 = await cardLine(), sg4 = await st();
  if (!g4 || g4.text !== prog(4, 'Gnafrica') || sg4.n !== 2 || sg4.u !== 4) fail(`at 2 regions with 3: ${JSON.stringify(g4)} ${JSON.stringify(sg4)}`);
  await closeCard();
  if ((await st()).card) fail('an unlock card showed at 4 of 5 for Gnafrica');
  // Gnafrica's map tag: "Gnafrica: 4 of 5 good shifts" on its spot, on screen, and on it after a zoom.
  await tap('.ship-wallmap');
  await page.waitForFunction(() => { const i = document.querySelector('.map-pic'); return i && i.complete && i.naturalWidth > 0; }, null, { timeout: 5000 }).catch(() => {});
  const ga = await page.evaluate(() => { const t = document.querySelector('.map-tag'), r = t.getBoundingClientRect(), p = document.querySelector('.map-pic').getBoundingClientRect(), at = GW.CONFIG.shipping.regions.tag.at.gnafrica;
    return { text: GW.regions.mapTag(), cx: r.left + r.width / 2, cy: r.top + r.height / 2, wx: p.left + at[0] / 100 * p.width, wy: p.top + at[1] / 100 * p.height,
      on: r.left >= 0 && r.right <= innerWidth && r.top >= 0 && r.bottom <= innerHeight, l: Math.round(r.left), r: Math.round(innerWidth - r.right), fs: getComputedStyle(t).fontSize }; });
  const gWant = RG.tag.text.replace('{region}', 'Gnafrica').replace('{have}', 4).replace('{need}', 5);
  if (ga.text !== gWant || Math.abs(ga.cx - ga.wx) > 2 || Math.abs(ga.cy - ga.wy) > 2 || !ga.on) fail('Gnafrica\'s map tag: ' + JSON.stringify(ga) + ' wants ' + gWant);
  tagSize(ga, 'Gnafrica');
  await shot('map-tag', '3e');
  await page.evaluate(() => GW.regions.mapZoom(innerWidth / 2, innerHeight / 2, 1));
  const gz = await page.evaluate(() => { const t = document.querySelector('.map-tag').getBoundingClientRect(), p = document.querySelector('.map-pic').getBoundingClientRect(), at = GW.CONFIG.shipping.regions.tag.at.gnafrica;
    return { dx: t.left + t.width / 2 - (p.left + at[0] / 100 * p.width), dy: t.top + t.height / 2 - (p.top + at[1] / 100 * p.height) }; });
  if (Math.abs(gz.dx) > 2 || Math.abs(gz.dy) > 2) fail('Gnafrica\'s tag left its spot when the map zoomed: ' + JSON.stringify(gz));
  await page.keyboard.press('Escape');
  // 4 -> 5: "5 of 5 for Gnafrica" fits, 3 regions with no card until the report card closes, then Gnafrica's card
  // with its rule page.
  await shift(true);
  const g5 = await cardLine(), sg5 = await st();
  if (!g5 || g5.text !== prog(5, 'Gnafrica') || !g5.fits) fail('the shift that opens Gnafrica read ' + JSON.stringify(g5));
  if (sg5.n !== 3 || sg5.card || sg5.u !== 0 || sg5.g !== 14) fail('the shift that opens Gnafrica (3 regions, count 0, all time 14): ' + JSON.stringify(sg5));
  await shot('open-report-card', '3e');
  await closeCard();
  await page.waitForFunction(() => [...document.querySelectorAll('.reg-closeup, .reg-card img, .reg-rule img')].every(i => i.complete && i.naturalWidth > 0), null, { timeout: 5000 }).catch(() => {});
  const go = await st();
  if (!go.card || go.id !== 'gnafrica' || !go.page || go.page.id !== 'gnafrica-cooler' || go.page.mode !== RG.card.rulePage[lay] || go.due) fail('after the report card that opens Gnafrica: ' + JSON.stringify(go));
  await shot('open-unlock-card', '3e');
  await got();
  if (RG.card.rulePage[lay] === 'next') { if ((await st()).page?.step !== 'page') fail('"Next ›" did not show Gnafrica\'s rule page'); else await shot('open-unlock-page', '3e'); await got(); }
  if ((await st()).card || !await page.evaluate(() => GW.tutorial.hasSeen('gnafrica-cooler'))) fail('"Got it!" did not close Gnafrica\'s card and mark its page seen');
  // At 3 regions: the line is plain, the map has no tag, Gnafrica's driver comes in the rolls, and the next trip
  // waits for the player's box (3d.1).
  if (await page.evaluate(() => GW.regions.goodLine()) !== CG.text || await page.evaluate(() => GW.regions.progress()) !== null) fail('at 3 regions the good shift line is not plain');
  await page.waitForFunction(() => GW.ship.tripState() === 'closed', null, { timeout: 10000 }).catch(() => {});
  const fa = await page.evaluate(() => { const set = new Set(); for (let i = 0; i < 60; i++) set.add(GW.ship.testRollFleet()); return [...set]; });
  if (!fa.includes('gnafrica')) fail('at 3 regions no Gnafrica driver came in 60 rolls: ' + fa.join());
  await tap('.ship-wallmap');
  await page.waitForTimeout(200);
  if (await page.evaluate(() => GW.regions.mapTag()) !== '') fail('the map has a tag at 3 regions');
  await page.keyboard.press('Escape');
  await page.evaluate(() => GW.CONFIG.items.forEach(it => { GW.game.s.items[it.id] = it.group === 'monsters' ? 0 : 40; }));
  await arrive();
  await stampSlip(page, 0, 'approved');
  const eb = await page.evaluate(() => ({ wants: GW.ship.wantsBox(), box: GW.ship.bench().box }));
  if (!eb.wants || eb.box !== null) fail('the trip after Gnafrica opened did not start with an empty bench: ' + JSON.stringify(eb));
  await page.evaluate(() => { localStorage.clear(); });
  console.log(`unlock (${name}): Gnohio 1 to 5 of 5 (line ${c5 ? c5.w : '?'} of ${c5 ? c5.cw : '?'} px), its map tag (${tg.fs}, ${tg.l} px left, ${tg.r} px right), bad and TNP shifts, its driver; the count restarts; Unlock and Reset regions (then a save at 4 opens it); old saves at 7 and 12; a reload; Gnafrica 1 to 5 of 5 (line ${g5 ? g5.w : '?'} of ${g5 ? g5.cw : '?'} px), its tag (${ga.fs}, ${ga.l} px left, ${ga.r} px right), its card and page, plain at 3, an empty bench`);
}


// Gnohio's rule page, road lines, and the debug bar (2d), on both layouts.  Every debug button sits inside the screen
// (the phone at 390 x 844 and 390 x 664).  At 1 region the page never shows, entering the view or not.  The test
// button's unlock to 2 shows Gnohio's card with the page on it, as card.rulePage says for the layout ('inline' on the
// wide card, 'next' on the phone: "Next ›", then the page alone in the same panel), the card fitting a 390 x 664
// phone with nothing to scroll; "Got it!" needs its armMs, closes the card, and marks the page seen, after the fakes
// page, and the How to Ship book then ends on it.  ?tutorial=reset brings it back, and a save already at 2 without the
// page seen gets it once on entering the view.  Gnohio logs draw Gnohio's road lines and the general ones, never
// Gnomerica's, never a line twice; a real shift's Gnohio box shows one in the Shipping Log.
// Screenshots (2d-<layout>-*.png, Day and Night): the card with the page (and the other rulePage mode), the book on
// the page, and the Shipping Log of a Gnohio box.
async function gnohioCheck(page, errors, name, touch) {
  const fail = m => errors.push(`gnohio (${name}): ` + m);
  const T = await page.evaluate(() => GW.CONFIG.shipping.tutorial), RC = await page.evaluate(() => GW.CONFIG.shipping.regions.card);
  const layout = name === 'phone' ? 'tall' : 'wide', mode = RC.rulePage[layout];
  const PID = 'gnohio-warn';      // Gnohio's page id since 2f (the warning stamps; 2d's safety sticker page was 'gnohio')
  const pg = T.pages.find(p => p.id === PID);
  if (!pg || pg.region !== 'gnohio' || T.pages.map(p => p.id).indexOf(PID) !== T.pages.map(p => p.id).indexOf('fakes') + 1) fail('no gnohio page right after the fakes page');
  const mid = async sel => { await toTab(page, sel); const b = await page.locator(sel).first().boundingBox(); return { x: b.x + b.width / 2, y: b.y + b.height / 2 }; };
  const tap = async sel => { const c = await mid(sel); await page.mouse.click(c.x, c.y); };
  const shot = f => page.screenshot({ path: path.join(OUT, `2d-${name}-${f}.png`) });
  const both = async f => { await page.evaluate(() => GW.theme.set('day')); await page.waitForTimeout(150); await shot(f);
    await page.evaluate(() => GW.theme.set('night')); await page.waitForTimeout(150); await shot(f + '-night'); await page.evaluate(() => GW.theme.set('day')); };
  const cur = () => page.evaluate(() => GW.tutorial.current());
  const seen = () => page.evaluate(() => GW.tutorial.seenList().join());
  const arm = () => page.waitForTimeout(450);
  const FIVE = ['welcome', 'stamp', 'pack', 'hand', 'fakes'];
  // Writes the running save to the browser's storage (saving is off in the checks), so a reload loads it, on the
  // Machine view, so the Shipping view opens only when the check taps it.
  const keep = () => page.evaluate(() => { const o = JSON.parse(JSON.stringify(GW.game.s)); o.view = 'machine'; localStorage.setItem(GW.CONFIG.saveKey, JSON.stringify(o)); });
  const load = async (q, edit) => {
    await page.goto(URL + '?debug=1' + (q || ''));
    await page.waitForTimeout(400);
    await page.evaluate(src => { GW.state.save = () => false; const F = GW.CONFIG.shipping.fakes; F.chance = 0; F.elfChance = 0; GW.theme.set('day'); if (src) eval(src)(GW.game.s); }, edit ? edit.toString() : null);
  };
  const enter = async () => { await page.click('[data-view="shipping"]'); await page.waitForTimeout(400); };
  const leaveView = async () => { await page.click('[data-view="machine"]'); await page.waitForTimeout(300); };
  const debugTap = async label => { const b = await page.locator('.debug-bar button', { hasText: label }).first().boundingBox(); await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2); };
  const barFits = () => page.evaluate(() => [...document.querySelectorAll('.debug-bar button')].filter(b => { const r = b.getBoundingClientRect();
    return r.left < 0 || r.top < 0 || r.right > innerWidth || r.bottom > innerHeight; }).map(b => b.textContent));
  const card = () => page.evaluate(() => { const v = document.querySelector('.reg-view'), p = v.querySelector('.reg-page'), r = p.getBoundingClientRect(), b = p.querySelector('.tut-body'),
    g = p.querySelector('.tut-got').getBoundingClientRect(), rule = p.querySelector('.reg-rule'), pic = p.querySelector('.reg-rule-pic'), vis = el => !!el.offsetParent;
    return { open: GW.regions.cardOpen(), region: GW.regions.cardRegion(), page: GW.regions.cardPage(), btn: p.querySelector('.tut-got').textContent,
      fits: r.top >= 0 && r.bottom <= innerHeight && g.bottom <= innerHeight && b.scrollHeight <= b.clientHeight + 1,
      rule: vis(rule), title: p.querySelector('.reg-rule-title').textContent, text: p.querySelector('.reg-rule-text').textContent, pic: pic.complete && pic.naturalWidth > 0 && pic.getAttribute('src'),
      head: vis(p.querySelector('.reg-title')), pics: vis(p.querySelector('.reg-pics')), textPx: parseFloat(getComputedStyle(p.querySelector('.reg-rule-text')).fontSize) }; });
  const pressGot = async () => { const g = await (await page.$('.reg-view .tut-got')).boundingBox(); await page.mouse.click(g.x + g.width / 2, g.y + g.height / 2); await page.waitForTimeout(150); };

  // ---- the debug bar on the screen ----
  await load('', s => { s.regions = 1; });
  if (touch) for (const h of [844, 664]) {
    await page.setViewportSize({ width: 390, height: h }); await page.waitForTimeout(200);
    const out = await barFits(); if (out.length) fail(`at 390 x ${h} debug buttons sit off the screen: ${out.join(', ')}`);
  } else { const out = await barFits(); if (out.length) fail('debug buttons sit off the screen: ' + out.join(', ')); }
  if (touch) await shot('debug-bar');

  // ---- 1 region: never ----
  await load('', s => { s.regions = 1; s.tutorial.seen = {}; ['welcome', 'stamp', 'pack', 'hand', 'fakes'].forEach(id => { s.tutorial.seen[id] = true; }); });
  await enter();
  if (await cur() !== null) fail('at 1 region a page showed on entering: ' + await cur());
  await leaveView(); await enter();
  if (await cur() !== null || /gnohio/.test(await seen())) fail('at 1 region the gnohio page showed');
  // After a reset to 1 with the page unseen, still nothing.
  await page.evaluate(() => { GW.game.s.regions = 2; GW.regions.testReset(); });
  await leaveView(); await enter();
  if (await cur() !== null) fail('after Reset regions a page showed: ' + await cur());

  // ---- the test button: Gnohio's card with its page ----
  await debugTap(await page.evaluate(() => GW.CONFIG.shipping.regions.debug.unlock));   // a real tap: the bar fits the phone now
  await page.waitForTimeout(500);
  let c = await card();
  if (!c.open || c.region !== 'gnohio' || !c.page || c.page.id !== PID || c.page.mode !== mode) fail('the unlock did not show Gnohio\'s card with its page: ' + JSON.stringify(c));
  if (!c.fits) fail('the card does not fit the screen: ' + JSON.stringify(c));
  if (mode === 'inline') {
    if (!c.rule || !c.head || !c.pics || c.btn !== T.gotIt) fail('inline: the page is not on the card under the pictures: ' + JSON.stringify(c));
  } else {
    if (c.rule || c.btn !== T.next) fail('next: the card\'s button is not "Next ›" or the page shows early: ' + JSON.stringify(c));
  }
  if (c.title !== pg.title || c.text !== pg.text) fail('the page\'s words differ from the config');
  if (touch) { await page.setViewportSize({ width: 390, height: 664 }); await page.waitForTimeout(250); c = await card(); if (!c.fits) fail('the card does not fit a 390 x 664 phone: ' + JSON.stringify(c)); }
  await both('card');
  if (mode === 'next') {
    await arm(); await pressGot();
    await pressGot();                                        // inside the page's own armMs: nothing
    if (!await page.evaluate(() => GW.regions.cardOpen())) fail('"Got it!" closed the page inside its armMs');
    c = await card();
    if (!c.open || !c.page || c.page.step !== 'page' || !c.rule || c.head || c.pics || c.btn !== T.gotIt) fail('"Next ›" did not show the page in the same panel: ' + JSON.stringify(c));
    if (!c.pic) fail('the page\'s picture did not load');
    if (!c.fits) fail('the page does not fit the screen: ' + JSON.stringify(c));
    await both('card-page');
  } else if (!c.pic) fail('the page\'s picture did not load');
  if (/gnohio/.test(await seen())) fail('the page counted as seen before "Got it!"');
  await arm(); await pressGot();
  if (await page.evaluate(() => GW.regions.cardOpen())) fail('"Got it!" did not close the card');
  if (await seen() !== FIVE.concat(PID).join()) fail('"Got it!" did not mark the page seen after the fakes page: ' + await seen());
  if (await cur() !== null) fail('a tutorial page showed after the card: ' + await cur());
  if (touch) await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForTimeout(200);
  // The book ends on it.
  await tap('.ship-book'); await page.waitForTimeout(200);
  const book = await page.evaluate(() => ({ list: GW.tutorial.seenList(), inBook: GW.tutorial.inBook() }));
  if (!book.inBook || book.list[book.list.length - 1] !== PID) fail('the book does not end on the gnohio page: ' + JSON.stringify(book));
  for (let k = 0; k < 6; k++) { await page.keyboard.press('ArrowRight'); await page.waitForTimeout(60); }
  if (await cur() !== PID) fail('the book\'s last page is ' + await cur());
  if (await page.$eval('.tut-view:not(.reg-view) .tut-count', e => e.textContent) !== '6 / 6') fail('the book does not count 6 pages');
  await both('book-gnohio');
  await page.keyboard.press('Escape'); await page.waitForTimeout(150);
  // Entering again shows nothing more.
  await leaveView(); await enter();
  if (await cur() !== null) fail('the page showed again after it was seen');
  await keep();

  // The other rulePage mode, for the screenshots (and that it works).
  { const other = mode === 'inline' ? 'next' : 'inline';
    await page.evaluate(([o, pid]) => { const s = GW.game.s; delete s.tutorial.seen[pid]; GW.CONFIG.shipping.regions.card.rulePage = { wide: o, tall: o }; GW.regions.testReset(); }, [other, PID]);
    if (touch) { await page.setViewportSize({ width: 390, height: 664 }); await page.waitForTimeout(200); }
    await page.evaluate(() => GW.regions.testUnlock()); await page.waitForTimeout(500);
    c = await card();
    if (!c.page || c.page.mode !== other) fail('the other mode did not show: ' + JSON.stringify(c));
    await shot('card-' + other);
    if (other === 'next') { await arm(); await page.keyboard.press('Enter'); await page.waitForTimeout(150); await shot('card-next-page'); }
    console.log(`gnohio (${name}): the ${other} mode ${c.fits ? 'fits' : 'does not fit'} the screen`);
    await arm(); await page.keyboard.press('Enter'); await page.waitForTimeout(150);     // Enter: an inline page on a phone runs past the screen
    if (await page.evaluate(() => GW.regions.cardOpen())) fail('the other mode\'s card did not close');
    if (touch) await page.setViewportSize({ width: 390, height: 844 });
    await page.evaluate(m => { GW.CONFIG.shipping.regions.card.rulePage = m; }, RC.rulePage); }

  // ---- ?tutorial=reset brings it back ----
  await page.evaluate(pid => { GW.game.s.regions = 2; ['welcome', 'stamp', 'pack', 'hand', 'fakes', pid].forEach(id => { GW.game.s.tutorial.seen[id] = true; }); }, PID);
  await keep();
  await load('&tutorial=reset');
  if (await seen() !== '') fail('?tutorial=reset left ' + await seen());
  await enter();
  if (await cur() !== 'welcome' || !(await page.evaluate(() => GW.tutorial.waiting())).includes(PID)) fail('after ?tutorial=reset the gnohio page is not on its way: ' + await cur() + ' / ' + (await page.evaluate(() => GW.tutorial.waiting())));
  await arm(); await tap('.tut-got'); await page.waitForTimeout(100);
  if (await cur() !== PID) fail('after ?tutorial=reset the gnohio page did not follow welcome: ' + await cur());
  await arm(); await tap('.tut-got'); await page.waitForTimeout(100);
  if (!/gnohio/.test(await seen())) fail('after ?tutorial=reset "Got it!" did not mark the page');

  // ---- a save at 2 from before 2f, which saw the old safety sticker page and holds safety sticker words: it loads
  // cleanly, drops them, and gets the warning stamp page once, on entering (2f) ----
  await page.goto(URL + '?debug=1'); await page.waitForTimeout(300);
  await page.evaluate(() => { const s = GW.game.s; s.regions = 2; s.tutorial.seen = {}; ['welcome', 'stamp', 'pack', 'hand', 'fakes', 'gnohio'].forEach(id => { s.tutorial.seen[id] = true; });
    const O = GW.CONFIG.shipping.pack.oldSafety;
    s.lastShift = { tnp: false, fleet: 'gnohio', sentAway: false, good: false, goodLine: null, change: -6, tnpChange: 0, unread: { card: false, log: false }, rows: [
      { town: 'Rocks Throw', region: 'gnohio', item: 'socks', qty: 1, ok: false, why: [O.reasons[1]], note: null, fake: false, safety: 7, log: [['08:00', 'Start'], ['08:10', O.log[1]], ['08:20', 'End']] },
      { town: 'Springwater', region: 'gnohio', item: 'socks', qty: 1, ok: false, why: [O.reasons[0], 'No stamp'], note: null, fake: false, log: [['08:00', 'Start'], ['08:10', O.log[0]]] }] };
    const o = JSON.parse(JSON.stringify(s)); o.view = 'machine'; localStorage.setItem(GW.CONFIG.saveKey, JSON.stringify(o)); GW.state.save = () => false; });
  await load();
  if (await page.evaluate(() => GW.game.s.regions) !== 2) fail('the old save did not load at 2');
  { const o = await page.evaluate(() => { const L = GW.game.s.lastShift, O = GW.CONFIG.shipping.pack.oldSafety;
      return { oldPage: 'gnohio' in GW.game.s.tutorial.seen, why: L.rows.map(r => r.why.join('+')).join('|'), ok: L.rows.map(r => r.ok).join(), safety: L.rows.some(r => 'safety' in r),
        log: L.rows.map(r => r.log.length).join(), left: JSON.stringify(L).includes('safety sticker') }; });
    if (o.oldPage || o.why !== '|No stamp' || o.ok !== 'true,false' || o.safety || o.log !== '2,1' || o.left) fail('the old save kept safety sticker data: ' + JSON.stringify(o)); }
  if (await cur() !== null) fail('the page showed before the Shipping view opened');
  await enter();
  if (await cur() !== PID) fail('a save that saw the old page did not get the new one on entering: ' + await cur());
  await arm(); await tap('.tut-got'); await page.waitForTimeout(100);
  if (await seen() !== FIVE.concat(PID).join()) fail('the old save\'s page was not marked seen: ' + await seen());
  await leaveView(); await enter();
  if (await cur() !== null) fail('the old save got the page twice');
  // The How to Ship book shows only the new page.
  await tap('.ship-book'); await page.waitForTimeout(200);
  for (let k = 0; k < 6; k++) { await page.keyboard.press('ArrowRight'); await page.waitForTimeout(60); }
  if (await cur() !== PID || await page.$eval('.tut-view:not(.reg-view) .tut-count', e => e.textContent) !== '6 / 6') fail('the old save\'s book: ' + await cur());
  await shot('book-warn');
  await page.keyboard.press('Escape'); await page.waitForTimeout(150);
  // The old save's report card and log open with no safety sticker words.
  await tap('.ship-clip-card'); await page.waitForTimeout(250);
  { const t = await page.$eval('.ship-card', e => e.textContent); if (/safety|sticker count/i.test(t)) fail('the old save\'s report card shows ' + t); }
  await page.keyboard.press('Escape'); await page.waitForTimeout(150);

  // ---- road lines ----
  const L = await page.evaluate(() => GW.CONFIG.shipping.log);
  if (!L.road.gnohio || L.road.gnohio.length !== 16) fail('Gnohio has ' + (L.road.gnohio || []).length + ' road lines');
  const logs = await page.evaluate(() => { const P = GW.DESTINATIONS.places, out = [];
    for (const reg of ['gnohio', 'gnomerica']) { const pl = P.find(p => p.region === reg), it = GW.CONFIG.items.find(i => pl.buys.includes(i.id));
      for (let k = 0; k < 30; k++) out.push({ reg, lines: GW.ship.testLog({ place: pl, item: it, qty: 1 }, { item: it.id, count: 1, inside: ['peanuts'], outside: [], stamp: reg }, true, []).map(x => x[1]) }); }
    return out; });
  const has = (lines, list) => lines.filter(l => list.includes(l)).length;
  let gn = 0;
  logs.forEach(g => {
    if (new Set(g.lines).size !== g.lines.length) fail(`a ${g.reg} log repeats a line`);
    if (g.reg === 'gnohio') { gn += has(g.lines, L.road.gnohio) ? 1 : 0; if (has(g.lines, L.road.gnomerica)) fail('a Gnohio log drew a Gnomerica road line'); }
    else if (has(g.lines, L.road.gnohio)) fail('a Gnomerica log drew a Gnohio road line');
  });
  if (gn < 25) fail(`only ${gn} of 30 Gnohio logs drew a Gnohio road line`);
  // A real shift with a Gnohio box, its log in the Shipping Log.  The debug bar is hidden: on a phone it covers the conveyor.
  await page.evaluate(() => { document.querySelector('.debug-bar').style.display = 'none'; });
  await page.evaluate(() => { const P = GW.CONFIG.shipping; P.orders.count = 1; P.pack.warn.from = 99; GW.CONFIG.items.forEach(i => { GW.game.s.items[i.id] = i.group === 'monsters' ? 0 : 40; }); });
  let logged = null;
  for (let t = 0; t < 8 && !logged; t++) {
    await tap('.ship-chain'); await page.waitForFunction(() => GW.ship.tripState() === 'here', null, { timeout: 10000 }).catch(() => {});
    await page.waitForTimeout(200);
    const o = await page.evaluate(() => { const x = GW.ship.orders()[0]; return { reg: x.place.region, item: x.item.id }; });
    if (o.reg === 'gnohio') {
      await stampSlip(page, 0, 'approved');
      await tap('.ship-conveyor');
      await toTab(page, `.ship-menu-items .ship-tile[data-item="${o.item}"]`); await page.locator(`.ship-menu-items .ship-tile[data-item="${o.item}"]`).first().scrollIntoViewIfNeeded();
      const a = await mid(`.ship-menu-items .ship-tile[data-item="${o.item}"]`), b = await mid('.ship-box:not(.is-stacked)');
      await page.mouse.move(a.x, a.y); await page.mouse.down(); for (let i = 1; i <= 8; i++) await page.mouse.move(a.x + (b.x - a.x) * i / 8, a.y + (b.y - a.y) * i / 8); await page.mouse.up();
      await page.keyboard.press('Escape');
      await tap('.ship-box:not(.is-stacked)'); await page.waitForTimeout(150);
      await handToDriver(page); await page.waitForTimeout(800);
    }
    await tap('.ship-chain'); await page.waitForFunction(() => GW.ship.cardOpen(), null, { timeout: 15000 }).catch(() => {});
    await page.keyboard.press('Escape'); await page.waitForFunction(() => GW.ship.tripState() === 'closed', null, { timeout: 10000 }).catch(() => {});
    if (o.reg !== 'gnohio') continue;
    const lines = (await page.evaluate(() => (GW.game.s.lastShift.rows[0] || {}).log || [])).map(x => x[1]);
    if (has(lines, L.road.gnohio)) logged = lines;
  }
  if (!logged) fail('no real Gnohio box got a Gnohio road line in 8 shifts');
  else {
    await tap('.ship-clip-log'); await page.waitForTimeout(200);
    await tap('.ship-log .log-row'); await page.waitForTimeout(250);
    const shown = await page.$$eval('.ship-log .log-entry', e => e.map(x => x.textContent));
    if (!L.road.gnohio.some(l => shown.some(x => x.includes(l)))) fail('the Shipping Log does not show the Gnohio road line');
    await both('log');
    await page.keyboard.press('Escape'); await page.keyboard.press('Escape'); await page.waitForTimeout(150);
  }
  await page.evaluate(() => { GW.CONFIG.shipping.pack.warn.from = 2; });
  console.log(`gnohio (${name}): debug bar on screen; none at 1 region; card ${mode} (page text ${c.textPx ? c.textPx.toFixed(1) : '?'} px); seen after fakes; book 6 / 6; reset and old save once; road lines ${gn}/30`);
}

// Gnafrica's rule page and road lines (3d), on both layouts.  At 2 regions nothing shows and the book has no Gnafrica
// page; "Unlock next region" from 2 to 3 shows Gnafrica's card with its page (inline on desktop, after "Next ›" on the
// phone), "Got it!" adds it to the book as its 7th page; Gnafrica's 21 road lines match the lore doc word for word,
// Gnafrica logs draw them and never Gnomerica's or Gnohio's, and the other two never draw Gnafrica's; a real Gnafrica
// box's log shows one.  Screenshots: 3d-<layout>-*.png.
async function gnafricaCheck(page, errors, name, touch) {
  const fail = m => errors.push(`gnafrica (${name}): ` + m);
  const T = await page.evaluate(() => GW.CONFIG.shipping.tutorial), RC = await page.evaluate(() => GW.CONFIG.shipping.regions.card);
  const mode = RC.rulePage[name === 'phone' ? 'tall' : 'wide'], PID = 'gnafrica-cooler', pg = T.pages.find(p => p.id === PID);
  const ids = T.pages.map(p => p.id);
  if (!pg || pg.region !== 'gnafrica' || ids.indexOf(PID) !== ids.indexOf('gnohio-warn') + 1) fail('no gnafrica page right after the gnohio page');
  const SIX = ['welcome', 'stamp', 'pack', 'hand', 'fakes', 'gnohio-warn'];
  const mid = async sel => { await toTab(page, sel); const b = await page.locator(sel).first().boundingBox(); return { x: b.x + b.width / 2, y: b.y + b.height / 2 }; };
  const tap = async sel => { const c = await mid(sel); await page.mouse.click(c.x, c.y); };
  const shot = f => page.screenshot({ path: path.join(OUT, `3d-${name}-${f}.png`) });
  const both = async f => { await page.evaluate(() => GW.theme.set('day')); await page.waitForTimeout(150); await shot(f);
    await page.evaluate(() => GW.theme.set('night')); await page.waitForTimeout(150); await shot(f + '-night'); await page.evaluate(() => GW.theme.set('day')); };
  const cur = () => page.evaluate(() => GW.tutorial.current());
  const seen = () => page.evaluate(() => GW.tutorial.seenList().join());
  const arm = () => page.waitForTimeout(450);
  const enter = async () => { await page.click('[data-view="shipping"]'); await page.waitForTimeout(400); };
  const leaveView = async () => { await page.click('[data-view="machine"]'); await page.waitForTimeout(300); };
  const debugTap = async label => { const b = await page.locator('.debug-bar button', { hasText: label }).first().boundingBox(); await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2); };
  const card = () => page.evaluate(() => { const v = document.querySelector('.reg-view'), p = v.querySelector('.reg-page'), r = p.getBoundingClientRect(), b = p.querySelector('.tut-body'),
    g = p.querySelector('.tut-got').getBoundingClientRect(), rule = p.querySelector('.reg-rule'), pic = p.querySelector('.reg-rule-pic'), vis = el => !!el.offsetParent;
    return { open: GW.regions.cardOpen(), region: GW.regions.cardRegion(), page: GW.regions.cardPage(), btn: p.querySelector('.tut-got').textContent,
      fits: r.top >= 0 && r.bottom <= innerHeight && g.bottom <= innerHeight && b.scrollHeight <= b.clientHeight + 1,
      rule: vis(rule), title: p.querySelector('.reg-rule-title').textContent, text: p.querySelector('.reg-rule-text').textContent, alt: pic.getAttribute('alt'),
      pic: pic.complete && pic.naturalWidth > 0 && pic.getAttribute('src'), head: vis(p.querySelector('.reg-title')), pics: vis(p.querySelector('.reg-pics')) }; });
  const pressGot = async () => { const g = await (await page.$('.reg-view .tut-got')).boundingBox(); await page.mouse.click(g.x + g.width / 2, g.y + g.height / 2); await page.waitForTimeout(150); };
  const bookEnd = async n => { await tap('.ship-book'); await page.waitForTimeout(200);
    for (let k = 0; k < n + 1; k++) { await page.keyboard.press('ArrowRight'); await page.waitForTimeout(60); }
    return { page: await cur(), count: await page.$eval('.tut-view:not(.reg-view) .tut-count', e => e.textContent).catch(() => null) }; };

  // ---- 2 regions: no Gnafrica page anywhere ----
  await page.goto(URL + '?debug=1'); await page.waitForTimeout(400);
  await page.evaluate(six => { GW.state.save = () => false; const s = GW.game.s, F = GW.CONFIG.shipping.fakes; F.chance = 0; F.elfChance = 0; GW.theme.set('day');
    s.regions = 2; s.tutorial.seen = {}; six.forEach(id => { s.tutorial.seen[id] = true; }); }, SIX);
  await enter();
  if (await cur() !== null) fail('at 2 regions a page showed on entering: ' + await cur());
  { const b = await bookEnd(6); if (b.page !== 'gnohio-warn' || b.count !== '6 / 6') fail('at 2 regions the book: ' + JSON.stringify(b)); }
  await page.keyboard.press('Escape'); await page.waitForTimeout(150);
  if (/gnafrica/.test(await seen())) fail('at 2 regions the gnafrica page counts as seen');

  // ---- "Unlock next region" from 2 to 3: Gnafrica's card with its page ----
  await debugTap(await page.evaluate(() => GW.CONFIG.shipping.regions.debug.unlock));
  await page.waitForTimeout(500);
  if (await page.evaluate(() => GW.game.s.regions) !== 3) fail('the unlock did not reach 3 regions');
  let c = await card();
  if (!c.open || c.region !== 'gnafrica' || !c.page || c.page.id !== PID || c.page.mode !== mode) fail('the unlock did not show Gnafrica\'s card with its page: ' + JSON.stringify(c));
  if (!c.fits) fail('the card does not fit the screen: ' + JSON.stringify(c));
  if (mode === 'inline' && (!c.rule || !c.head || !c.pics || c.btn !== T.gotIt)) fail('inline: the page is not on the card under the pictures: ' + JSON.stringify(c));
  if (mode === 'next' && (c.rule || c.btn !== T.next)) fail('next: the card\'s button is not "Next ›" or the page shows early: ' + JSON.stringify(c));
  if (c.title !== pg.title || c.text !== pg.text || c.alt !== pg.alt) fail('the page\'s words differ from the config');
  if (touch) { await page.setViewportSize({ width: 390, height: 664 }); await page.waitForTimeout(250); c = await card(); if (!c.fits) fail('the card does not fit a 390 x 664 phone: ' + JSON.stringify(c)); }
  await both('card');
  if (mode === 'next') {
    await arm(); await pressGot();
    c = await card();
    if (!c.open || !c.page || c.page.step !== 'page' || !c.rule || c.head || c.pics || c.btn !== T.gotIt) fail('"Next ›" did not show the page in the same panel: ' + JSON.stringify(c));
    if (!c.fits) fail('the page does not fit the screen: ' + JSON.stringify(c));
    await both('card-page');
  }
  if (!c.pic || !/gnafrica\.webp$/.test(c.pic)) fail('the page\'s picture did not load: ' + c.pic);
  if (/gnafrica/.test(await seen())) fail('the page counted as seen before "Got it!"');
  await arm(); await pressGot();
  if (await page.evaluate(() => GW.regions.cardOpen())) fail('"Got it!" did not close the card');
  if (await seen() !== SIX.concat(PID).join()) fail('"Got it!" did not mark the page seen after the gnohio page: ' + await seen());
  if (touch) await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForTimeout(200);
  { const b = await bookEnd(7); if (b.page !== PID || b.count !== '7 / 7') fail('the book does not end on the gnafrica page: ' + JSON.stringify(b)); }
  await both('book-gnafrica');
  await page.screenshot({ path: path.join(OUT, `3d1-${name}-rule-page.png`) });     // the page's new text (3d.1)
  await page.keyboard.press('Escape'); await page.waitForTimeout(150);
  await leaveView(); await enter();
  if (await cur() !== null) fail('the page showed again after it was seen');

  // ---- road lines ----
  const L = await page.evaluate(() => GW.CONFIG.shipping.log);
  const doc = fs.readFileSync(path.join(ROOT, 'docs/lore/shipping-log-gnafrica-v0.1.md'), 'utf8').split('## Road: Gnafrica')[1].split('\n').filter(l => l.startsWith('- ')).map(l => l.slice(2).trim());
  if (!L.road.gnafrica || L.road.gnafrica.length !== 21 || L.road.gnafrica.join('\n') !== doc.join('\n')) fail('Gnafrica\'s road lines differ from the lore doc (' + (L.road.gnafrica || []).length + ' lines)');
  const logs = await page.evaluate(() => { const P = GW.DESTINATIONS.places, out = [];
    for (const reg of ['gnafrica', 'gnohio', 'gnomerica']) { const pl = P.find(p => p.region === reg), it = GW.CONFIG.items.find(i => pl.buys.includes(i.id));
      for (let k = 0; k < 30; k++) out.push({ reg, lines: GW.ship.testLog({ place: pl, item: it, qty: 1 }, { item: it.id, count: 1, inside: ['peanuts'], outside: [], stamp: reg }, true, []).map(x => x[1]) }); }
    return out; });
  const has = (lines, list) => lines.filter(l => list.includes(l)).length;
  let gn = 0;
  logs.forEach(g => {
    if (new Set(g.lines).size !== g.lines.length) fail(`a ${g.reg} log repeats a line`);
    if (g.reg === 'gnafrica') { gn += has(g.lines, L.road.gnafrica) ? 1 : 0; if (has(g.lines, L.road.gnomerica) || has(g.lines, L.road.gnohio)) fail('a Gnafrica log drew another region\'s road line'); }
    else if (has(g.lines, L.road.gnafrica)) fail(`a ${g.reg} log drew a Gnafrica road line`);
    if (g.reg === 'gnohio' && has(g.lines, L.road.gnomerica)) fail('a Gnohio log drew a Gnomerica road line');
    if (g.reg === 'gnomerica' && has(g.lines, L.road.gnohio)) fail('a Gnomerica log drew a Gnohio road line');
  });
  if (gn < 25) fail(`only ${gn} of 30 Gnafrica logs drew a Gnafrica road line`);
  // A real shift with a Gnafrica box (one item is enough for a log), its log in the Shipping Log.
  await page.evaluate(() => { document.querySelector('.debug-bar').style.display = 'none'; });
  await page.evaluate(() => { const P = GW.CONFIG.shipping; P.orders.count = 1; GW.CONFIG.items.forEach(i => { GW.game.s.items[i.id] = i.group === 'monsters' ? 0 : 400; }); });
  let logged = null;
  for (let t = 0; t < 20 && !logged; t++) {      // 20 tries (3d.1): about 1 in 3 orders is Gnafrica's, and its log draws a road line about 5 times in 6
    await tap('.ship-chain'); await page.waitForFunction(() => GW.ship.tripState() === 'here', null, { timeout: 10000 }).catch(() => {});
    await page.waitForTimeout(200);
    const o = await page.evaluate(() => { const x = GW.ship.orders()[0]; return { reg: x.place.region, item: x.item.id }; });
    if (o.reg === 'gnafrica') {
      await stampSlip(page, 0, 'approved');
      if (await getBox(page) !== 'temp') fail('the Cooler tile did not put a cooler on the bench: ' + JSON.stringify(await page.evaluate(() => GW.ship.bench())));   // 3d.1
      await tap('.ship-conveyor');
      const sel = `.ship-menu-items .ship-tile[data-item="${o.item}"]`;
      await toTab(page, sel); await page.locator(sel).first().scrollIntoViewIfNeeded();
      const a = await mid(sel), b = await mid('.ship-box:not(.is-stacked)');
      await page.mouse.move(a.x, a.y); await page.mouse.down(); for (let i = 1; i <= 8; i++) await page.mouse.move(a.x + (b.x - a.x) * i / 8, a.y + (b.y - a.y) * i / 8); await page.mouse.up();
      await page.keyboard.press('Escape');
      const bb = await page.locator('.ship-box:not(.is-stacked)').boundingBox();
      await page.mouse.click(bb.x + bb.width * 0.82, bb.y + bb.height * 0.6); await page.waitForTimeout(150);   // the box's edge closes it (the picture opens the contents)
      await handToDriver(page); await page.waitForTimeout(800);
    }
    await tap('.ship-chain'); await page.waitForFunction(() => GW.ship.cardOpen(), null, { timeout: 15000 }).catch(() => {});
    await page.keyboard.press('Escape'); await page.waitForFunction(() => GW.ship.tripState() === 'closed', null, { timeout: 10000 }).catch(() => {});
    if (o.reg !== 'gnafrica') continue;
    const lines = (await page.evaluate(() => (GW.game.s.lastShift.rows[0] || {}).log || [])).map(x => x[1]);
    if (has(lines, L.road.gnafrica)) logged = lines;
  }
  if (!logged) fail('no real Gnafrica box got a Gnafrica road line in 20 shifts');
  else {
    await tap('.ship-clip-log'); await page.waitForTimeout(200);
    await tap('.ship-log .log-row'); await page.waitForTimeout(250);
    const shown = await page.$$eval('.ship-log .log-entry', e => e.map(x => x.textContent));
    if (!L.road.gnafrica.some(l => shown.some(x => x.includes(l)))) fail('the Shipping Log does not show the Gnafrica road line');
    await both('log');
    await page.keyboard.press('Escape'); await page.keyboard.press('Escape'); await page.waitForTimeout(150);
  }
  console.log(`gnafrica (${name}): none at 2 regions; card ${mode}; seen after gnohio; book 7 / 7; road lines match the doc, ${gn}/30`);
}

// The scroll cue (3d), from the supplies tabs pass: on a 390 x 844 phone at 3 regions the Rules tab shows the fade and
// the chevron (centered on the list's bottom edge, catching no taps), scrolled to its end shows neither, scrolled back up
// shows both again; on desktop the Rules tab fits and shows neither.  The item menu shows the cue exactly while it has
// more below.  A 20-item box's contents screen on the phone shows it; a drag from under the chevron picks up the tile
// there, and a tap on a ✕ inside the faded edge takes its item out.  Screenshots: 3d-<size>-*.png.
async function cueCheck(browser, errors) {
  for (const [name, viewport, touch] of [['390x844', { width: 390, height: 844 }, true], ['1400x900', { width: 1400, height: 900 }, false]]) {
    const fail = m => errors.push(`scroll cue (${name}): ` + m);
    const ctx = await browser.newContext({ viewport, hasTouch: touch, isMobile: touch });
    const page = await ctx.newPage();
    page.on('pageerror', e => fail('page error: ' + e.message));
    const mid = async sel => { await toTab(page, sel); const b = await page.locator(sel).first().boundingBox(); return { x: b.x + b.width / 2, y: b.y + b.height / 2 }; };
    const tap = async sel => { const c = await mid(sel); await page.mouse.click(c.x, c.y); await page.waitForTimeout(100); };
    const BOX = '.ship-box:not(.is-stacked)';
    const dragPts = async (a, b) => { await page.mouse.move(a.x, a.y); await page.mouse.down();
      for (let i = 1; i <= 8; i++) await page.mouse.move(a.x + (b.x - a.x) * i / 8, a.y + (b.y - a.y) * i / 8);
      await page.mouse.up(); await page.waitForTimeout(150); };
    const shot = f => page.screenshot({ path: path.join(OUT, `3d-${name}-${f}.png`) });
    // The cue's state on a menu: has-more, the chevron shown, where it sits against the list, and what is under it.
    const cue = kind => page.evaluate(k => { const m = document.querySelector('.ship-menu-' + k), l = m.querySelector('.ship-menu-list'), c = m.querySelector('.ship-scroll-cue');
      const lr = l.getBoundingClientRect(), cr = c.getBoundingClientRect(), on = getComputedStyle(c).display !== 'none';
      const under = on ? document.elementFromPoint(cr.left + cr.width / 2, cr.top + cr.height / 2) : null;
      return { more: l.classList.contains('has-more'), on, left: l.scrollHeight - l.clientHeight - l.scrollTop, mask: getComputedStyle(l).maskImage || getComputedStyle(l).webkitMaskImage,
        dx: Math.abs((cr.left + cr.right) / 2 - (lr.left + lr.left + l.clientWidth) / 2), gap: lr.top + l.clientHeight - cr.bottom, pe: getComputedStyle(c).pointerEvents,
        anim: getComputedStyle(c).animationName, under: under ? (l.contains(under) ? 'list' : under.className.baseVal !== undefined ? under.getAttribute('class') : under.className) : null }; }, kind);
    const fine = (s, what) => {
      if (!s.more || !s.on || !/gradient/.test(s.mask)) fail(`${what}: no cue with ${s.left} px more below: ` + JSON.stringify(s));
      else { if (s.dx > 1 || s.gap < 0 || s.gap > 8) fail(`${what}: the chevron is not centered on the list's bottom edge: ` + JSON.stringify(s));
        if (s.pe !== 'none' || s.under !== 'list') fail(`${what}: the chevron catches taps: ` + JSON.stringify(s));
        if (s.anim !== 'cueBob') fail(`${what}: the chevron does not bob: ` + s.anim); }
    };
    const none = (s, what) => { if (s.more || s.on || /gradient/.test(s.mask)) fail(`${what}: a cue with ${s.left} px left: ` + JSON.stringify(s)); };
    await page.goto(URL + '?debug=1');
    await page.waitForTimeout(400);
    await page.evaluate(() => { const s = GW.game.s; GW.state.save = () => false; GW.CONFIG.shipping.tutorial.pages.forEach(p => { s.tutorial.seen[p.id] = true; }); s.regions = 3; s.shifts = 0;
      GW.CONFIG.shipping.fakes.chance = 0; GW.CONFIG.shipping.fakes.elfChance = 0; GW.CONFIG.shipping.orders.count = 1;
      GW.CONFIG.items.forEach(i => { s.items[i.id] = i.group === 'monsters' ? 0 : 900; }); });
    await page.click('[data-view="shipping"]'); await page.waitForTimeout(400);
    await page.addStyleTag({ content: '.debug-bar { display: none !important; }' });

    // The Rules tab (the first opening).
    await tap('.ship-computer');
    await page.waitForTimeout(150);
    if (await page.evaluate(() => GW.ship.supplyTab()) !== 'rules') fail('the menu did not open on Rules');
    const LIST = '.ship-menu-supplies .ship-menu-list';
    if (touch) {
      fine(await cue('supplies'), 'the Rules tab');
      await shot('rules-cue');
      const r = await page.locator(LIST).boundingBox(), x = r.x + r.width / 2, y = r.y + r.height - 30;
      const cdp = await ctx.newCDPSession(page);
      const swipe = async dy => { await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y: dy < 0 ? y : r.y + 30 }] });
        for (let i = 1; i <= 10; i++) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y: (dy < 0 ? y : r.y + 30) + dy * i / 10 }] });
        await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await page.waitForTimeout(250); };
      await swipe(-200);                                     // a finger scrolls it to its end
      none(await cue('supplies'), 'the Rules tab scrolled to its end');
      await shot('rules-end');
      await swipe(30);                                       // and back up a little
      fine(await cue('supplies'), 'the Rules tab scrolled back up');
      // A tab that fits (Stamps on a phone) shows none, and Rules shows it again from the top.
      await tap('.ship-tab[data-tab="stamps"]');
      none(await cue('supplies'), 'the Stamps tab');
      await tap('.ship-tab[data-tab="rules"]');
      fine(await cue('supplies'), 'the Rules tab after a tab switch');
    } else {
      none(await cue('supplies'), 'the desktop Rules tab');
      await shot('rules');
    }
    await page.keyboard.press('Escape');

    // The item menu: the cue shows exactly while it has more below.
    await tap('.ship-conveyor');
    { const s = await cue('items'); if (s.left > 2) fine(s, 'the item menu'); else none(s, 'the item menu'); }
    await page.$eval('.ship-menu-items .ship-menu-list', l => { l.scrollTop = l.scrollHeight; }); await page.waitForTimeout(100);
    none(await cue('items'), 'the item menu at its end');
    await page.keyboard.press('Escape');

    if (touch) {
      // A 20-item box: an order, approved, then twenty different items in.
      await tap('.ship-chain');
      await page.waitForFunction(() => GW.ship.tripState() === 'here', null, { timeout: 10000 }).catch(() => fail('the driver did not arrive'));
      await page.waitForTimeout(200);
      await stampSlip(page, 0, 'approved');
      await getBox(page);                                 // 3d.1
      await tap('.ship-conveyor');
      const twenty = await page.$$eval('.ship-menu-items .ship-tile:not(.is-off)', t => t.slice(-20).map(x => x.dataset.item));   // from the end, so the tiles near the top are not in the box
      for (const id of twenty) {
        const sel = `.ship-menu-items .ship-tile[data-item="${id}"]`;
        await page.locator(sel).first().scrollIntoViewIfNeeded();
        await dragPts(await mid(sel), await mid(BOX));
      }
      // A drag that starts under the chevron picks up the tile there (the list scrolled so a tile sits under it).
      await page.$eval('.ship-menu-items .ship-menu-list', l => { l.scrollTop = 0; }); await page.waitForTimeout(100);
      let s = await cue('items');
      if (s.on) {
        const under = await page.evaluate(() => { const l = document.querySelector('.ship-menu-items .ship-menu-list'), c = document.querySelector('.ship-menu-items .ship-scroll-cue');
          for (let y = 0; y < 120; y += 4) { l.scrollTop = y; const r = c.getBoundingClientRect(); if (getComputedStyle(c).display === 'none') return null;
            const t = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); const tile = t && t.closest('.ship-tile:not(.is-off)');
            if (tile) return { id: tile.dataset.item, x: r.left + r.width / 2, y: r.top + r.height / 2 }; } return null; });
        await page.waitForTimeout(100);
        if (!under) fail('no tile came under the item menu\'s chevron');
        else {
          const n = (await page.evaluate(() => GW.ship.bench())).items.length;
          await dragPts({ x: under.x, y: under.y }, await mid(BOX));
          const after = await page.evaluate(() => GW.ship.bench());
          if (after.items.length !== n + 1 || after.items[after.items.length - 1].item !== under.id) fail('a drag from under the chevron did not pick up ' + under.id + ': ' + JSON.stringify(after.items.slice(-2)));
        }
      }
      await page.keyboard.press('Escape');
      const count = (await page.evaluate(() => GW.ship.bench())).items.length;
      if (count < 20) fail(`only ${count} items went in the box`);
      await tap(BOX + ' .box-label .item-icon');
      if (await page.evaluate(() => GW.ship.menuKind()) !== 'contents') fail('the contents screen did not open');
      fine(await cue('contents'), `the ${count}-item contents screen`);
      await shot('contents-cue');
      // A tap on a ✕ inside the faded edge takes its item out.
      const x = await page.evaluate(() => { const l = document.querySelector('.ship-menu-contents .ship-menu-list'), xs = [...l.querySelectorAll('.contents-out')], k = 5, r = xs[k].getBoundingClientRect();
        l.scrollTop += r.top + r.height / 2 - (l.getBoundingClientRect().top + l.clientHeight - 8); return k; });
      await page.waitForTimeout(150);
      { const s2 = await cue('contents'), b = await page.locator('.ship-menu-contents .contents-out').nth(x).boundingBox(), lr = await page.locator('.ship-menu-contents .ship-menu-list').boundingBox();
        if (!s2.more) fail('the contents screen lost its cue mid-list');
        if (b.y + b.height / 2 < lr.y + lr.height - 24) fail('the ✕ is not in the faded edge');
        const name0 = await page.$$eval('.ship-menu-contents .contents-name', e => e.map(t => t.textContent));
        await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2); await page.waitForTimeout(200);
        const left = (await page.evaluate(() => GW.ship.bench())).items.length;
        if (left !== count - 1) fail(`a tap on a ✕ in the faded edge did not take its item out (${count} -> ${left})`);
        const name1 = await page.$$eval('.ship-menu-contents .contents-name', e => e.map(t => t.textContent));
        if (name1.includes(name0[x])) fail('the wrong item came out'); }
      await page.$eval('.ship-menu-contents .ship-menu-list', l => { l.scrollTop = l.scrollHeight; }); await page.waitForTimeout(100);
      none(await cue('contents'), 'the contents screen at its end');
      await page.keyboard.press('Escape');
    }
    console.log(`scroll cue (${name}): ${touch ? 'Rules shows it, hides at the end, back on scroll up; contents and drags through it ok' : 'the Rules tab fits and shows none'}`);
    await ctx.close();
  }
}

// Multi-item orders and the box contents screen (3a), on both layouts.  At 1 and 2 regions: one line per order, a
// second drop replaces the first, and a tap on the item picture closes the box.  At 3 regions: Gnafrica orders hold 2
// or 3 different lines and Gnomerica's and Gnohio's 1, no item repeats on a board; drops add in order, the same item
// twice only shakes, an unordered item goes in at its tag's smallest count, the "+N" badge counts, a tap on the
// picture opens the contents screen and a tap elsewhere closes the box, the ✕ takes an item out, and the last one out
// closes the screen.  Scoring: everything ordered 15, one missing "Missing item", none "Wrong item", an extra ✔ with
// the gray note and 14, an extra Toilet without HEAVY "No Heavy"; the shelf drops by every shipped item.  The small
// slip keeps SHIP TO 1 px above the town with 3 lines; the card fits "2 × Fire Extinguisher +2"; an old one-item
// lastShift opens in the log.  Screenshots: 3a-<layout>-*.png.
async function multiCheck(page, errors, name) {
  const fail = m => errors.push(`multi (${name}): ` + m);
  const mid = async sel => { await toTab(page, sel); const b = await page.locator(sel).first().boundingBox(); return { x: b.x + b.width / 2, y: b.y + b.height / 2 }; };
  const tap = async sel => { await toTab(page, sel); await page.locator(sel).first().scrollIntoViewIfNeeded(); const c = await mid(sel); await page.mouse.click(c.x, c.y); await page.waitForTimeout(120); };
  const dragTo = async (from, to) => {
    await toTab(page, from); await page.locator(from).first().scrollIntoViewIfNeeded();
    const a = await mid(from), b = await mid(to);
    await page.mouse.move(a.x, a.y); await page.mouse.down();
    for (let i = 1; i <= 8; i++) await page.mouse.move(a.x + (b.x - a.x) * i / 8, a.y + (b.y - a.y) * i / 8);
    await page.mouse.up(); await page.waitForTimeout(120);
  };
  const shot = f => page.screenshot({ path: path.join(OUT, `3a-${name}-${f}.png`) });
  const cdp = await page.context().newCDPSession(page);
  const zoomShot = async (sel, f) => {
    const b = await page.locator(sel).first().evaluate(el => { const r = el.getBoundingClientRect(); return { x: r.left + scrollX, y: r.top + scrollY, width: r.width, height: r.height }; });
    const pad = 6, clip = { x: Math.max(0, b.x - pad), y: Math.max(0, b.y - pad), width: b.width + 2 * pad, height: b.height + 2 * pad, scale: 4 };
    const { data } = await cdp.send('Page.captureScreenshot', { format: 'png', clip, captureBeyondViewport: true });
    fs.writeFileSync(path.join(OUT, `3a-${name}-${f}-closeup.png`), Buffer.from(data, 'base64'));
  };
  const BOX = '.ship-box:not(.is-stacked)', PIC = BOX + ' .box-label .item-icon';
  const bench = () => page.evaluate(() => GW.ship.bench());
  const items = async () => (await bench()).items.map(x => x.item + ':' + x.count).join(',');
  const kind = () => page.evaluate(() => GW.ship.menuKind());
  const openItems = async () => { if (await kind() !== 'items') await tap('.ship-conveyor'); };
  const openSupplies = async () => { if (await kind() !== 'supplies') await tap('.ship-computer'); };
  const drop = async ids => { await openItems(); for (const id of ids) await dragTo(`.ship-menu-items .ship-tile[data-item="${id}"]`, BOX); await page.keyboard.press('Escape'); };
  const supply = async sels => { await openSupplies(); for (const s of sels) await dragTo(`.supply-tile[data-supply="${s}"]`, BOX); await page.keyboard.press('Escape'); };
  // A tap on the box away from its picture: its upper right corner, on the cardboard.
  const tapBoxEdge = async () => { const b = await page.locator(BOX).boundingBox(); await page.mouse.click(b.x + b.width * 0.82, b.y + b.height * 0.6); await page.waitForTimeout(150); };
  const tapPic = async () => { const c = await mid(PIC); await page.mouse.click(c.x, c.y); await page.waitForTimeout(200); };
  const arrive = async () => {
    await tap('.ship-chain');
    await page.waitForFunction(() => GW.ship.tripState() === 'here', null, { timeout: 10000 }).catch(() => fail('the driver did not arrive'));
    await page.waitForTimeout(200);
  };
  const approve = async (i = 0) => {
    const b = await page.locator('.ship-board .ship-slip').nth(i).boundingBox(); await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2);
    await page.waitForTimeout(250);
    const btn = await page.locator('.ship-slip-view .slip-stamp-btn[data-verdict="approved"]').boundingBox(); await page.mouse.click(btn.x + btn.width / 2, btn.y + btn.height / 2);
    await page.waitForTimeout(350); await page.keyboard.press('Escape');
    await getBox(page);                                   // from 3 regions the player gets the box the order needs (3d.1)
  };
  const send = async () => { await tap('.ship-chain'); await page.waitForFunction(() => GW.ship.cardOpen(), null, { timeout: 15000 }).catch(() => fail('no report card')); };
  const closeCard = async () => { await page.keyboard.press('Escape'); await page.waitForFunction(() => GW.ship.tripState() === 'closed', null, { timeout: 10000 }).catch(() => {}); };
  const INK = `(el => { const p = document.createElement('span'); p.style.cssText = 'display:inline-block;width:0;height:0;vertical-align:baseline';
    el.appendChild(p); const base = p.getBoundingClientRect().bottom; p.remove();
    const cs = getComputedStyle(el), cx = document.createElement('canvas').getContext('2d');
    cx.font = cs.fontStyle + ' ' + cs.fontWeight + ' ' + cs.fontSize + ' ' + cs.fontFamily;
    const m = cx.measureText(el.textContent); return { top: base - m.actualBoundingBoxAscent, bottom: base + m.actualBoundingBoxDescent }; })`;
  const SHIP_MARGIN = 1;
  const slipGap = () => page.evaluate(`(() => { const ink = ${INK}; return [...document.querySelectorAll('.ship-board .ship-slip:not(.slip-note)')].map(s => {
    const a = ink(s.querySelector('.slip-ship .slip-label')), b = ink(s.querySelector('.slip-town')); return b.top - a.bottom; }); })()`);
  // Where each slip's ITEM block ends, in % of the slip's height (the bottom stripes start at 87.2).
  const itemEnd = sel => page.evaluate(q => [...document.querySelectorAll(q)].map(s => { const r = s.getBoundingClientRect(), w = s.querySelector('.slip-what').getBoundingClientRect(); return (w.bottom - r.top) / r.height * 100; }), sel);

  await page.evaluate(() => { GW.state.save = () => false; localStorage.clear(); });
  await page.goto(URL + '?debug=1');
  await page.waitForTimeout(400);
  await page.evaluate(() => { const s = GW.game.s; GW.CONFIG.shipping.tutorial.pages.forEach(p => { s.tutorial.seen[p.id] = true; }); s.regions = 1; s.stonks = 100;
    const F = GW.CONFIG.shipping.fakes; F.chance = 0; F.elfChance = 0; GW.theme.set('day'); });
  await page.click('[data-view="shipping"]');
  await page.waitForTimeout(500);
  await page.evaluate(() => { document.querySelector('.debug-bar').style.display = 'none'; });
  const real = await page.evaluate(() => GW.DESTINATIONS.places.map(p => ({ name: p.name, buys: p.buys.slice() })));
  const full = () => page.evaluate(() => { GW.CONFIG.items.forEach(i => { GW.game.s.items[i.id] = i.group === 'monsters' ? 0 : 600; }); });
  // One order a trip, from Gnafrica's places only (3 regions) or every place (1 and 2), buying `buys`, with `n` lines.
  const setup = (buys, n, gnafrica) => page.evaluate(([buys, n, gnafrica]) => { GW.CONFIG.shipping.orders.count = 1; GW.CONFIG.shipping.orders.lines.gnafrica = [n, n];
    GW.DESTINATIONS.places.forEach(p => { p.buys = gnafrica && p.region !== 'gnafrica' ? [] : buys.slice(); }); }, [buys, n, gnafrica]);
  await full();

  // ---- 1 and 2 regions: as at draft.110 ----
  for (const regs of [1, 2]) {
    await page.evaluate(([r, names]) => { GW.game.s.regions = r; GW.CONFIG.shipping.orders.count = 3; GW.DESTINATIONS.places.forEach((p, i) => { p.buys = names[i].buys.slice(); }); }, [regs, real]);
    const deal = await page.evaluate(() => { let most = 0; for (let k = 0; k < 40; k++) GW.ship.testDeal().forEach(o => { most = Math.max(most, o.lines.length); }); return most; });
    if (deal !== 1) fail(`with ${regs} region(s) an order asked for ${deal} lines`);
    if (await page.evaluate(() => GW.ship.multi())) fail(`multi-item boxes are on with ${regs} region(s)`);
    await full(); await setup(['socks', 'bucket'], 2, false);
    await arrive(); await approve();
    await drop(['socks']);
    const q = await page.evaluate(() => GW.ship.orders()[0].qty);
    await drop(['bucket']);
    if (await items() !== 'bucket:' + q) fail(`with ${regs} region(s) a second drop did not replace the first: ${await items()}`);
    if (await page.$(BOX + ' .box-badge')) fail(`with ${regs} region(s) the box shows a badge`);
    await tapPic();
    if (await page.evaluate(() => GW.ship.boxState()) !== 'closed' || await kind()) fail(`with ${regs} region(s) a tap on the picture did not close the box (${await page.evaluate(() => GW.ship.boxState())}, ${await kind()})`);
    await send(); await closeCard();
  }

  // ---- 3 regions: the deal ----
  await page.evaluate(names => { GW.game.s.regions = 3; GW.CONFIG.shipping.orders.count = 3; GW.CONFIG.shipping.orders.lines.gnafrica = [2, 3];
    GW.DESTINATIONS.places.forEach((p, i) => { p.buys = names[i].buys.slice(); }); }, real);
  await full();
  { const d = await page.evaluate(() => { const out = { bad: [], seen: {}, rep: 0, other: 0 }; for (let k = 0; k < 80; k++) { const ids = [];
      GW.ship.testDeal().forEach(o => { const n = o.lines.length, set = new Set(o.lines.map(l => l.item.id));
        if (set.size !== n) out.bad.push('repeat in an order'); if (o.lines.some(l => !(l.qty > 0))) out.bad.push('a line with no count');
        if (o.item !== o.lines[0].item || o.qty !== o.lines[0].qty) out.bad.push('item and qty are not the first line');
        if (o.place.region === 'gnafrica') { out.seen[n] = true; if (n < 2 || n > 3) out.bad.push('Gnafrica with ' + n); }
        else { out.other++; if (n !== 1) out.bad.push(o.place.region + ' with ' + n); }
        o.lines.forEach(l => ids.push(l.item.id)); });
      if (new Set(ids).size !== ids.length) out.rep++; } return out; });
    if (d.bad.length || d.rep || !d.seen[2] || !d.seen[3] || !d.other) fail('the deal: ' + JSON.stringify(d)); }
  if (!await page.evaluate(() => GW.ship.multi())) fail('multi-item boxes are off at 3 regions');

  // The board: three Gnafrica orders of 3 lines each, at the longest town.
  await page.evaluate(() => { GW.CONFIG.shipping.orders.lines.gnafrica = [3, 3]; GW.DESTINATIONS.places.forEach(p => { if (p.region !== 'gnafrica') p.buys = []; else p.name = 'Grit Spit and Fellers'; }); });
  await arrive();
  const gap = await slipGap();
  if (gap.some(g => !(g >= SHIP_MARGIN))) fail(`with a 3-line order the small slip's SHIP TO is less than ${SHIP_MARGIN} px above the town line: ` + gap.map(g => g.toFixed(2)));
  const more = await page.$$eval('.ship-board .slip-more', e => e.map(x => x.textContent));
  if (more.length !== 3 || more.some(t => t !== 'and 2 more') || await page.$$eval('.ship-board .slip-item', e => e.length) !== 3) fail('the small slips: ' + more.join('|'));
  // "and 2 more" clears the item line above it (its ink, and the picture's bottom), by at least 2 px (3a.1).
  const moreGap = await page.evaluate(`(() => { const ink = ${INK}; return [...document.querySelectorAll('.ship-board .slip-more')].map(m => {
    const line = m.previousElementSibling, pic = line.querySelector('.item-icon').getBoundingClientRect(); return ink(m).top - Math.max(ink(line).bottom, pic.bottom); }); })()`);
  if (moreGap.some(g => !(g >= 2))) fail('"and 2 more" sits less than 2 px under the item line above it: ' + moreGap.map(g => g.toFixed(2)));
  const end1 = await itemEnd('.ship-board .ship-slip');
  if (end1.some(e => e > 87.2)) fail('a small slip\'s ITEM block runs into the bottom stripes: ' + end1.map(e => e.toFixed(1)));
  await shot('board'); await zoomShot('.ship-board', 'board');
  { const b = await page.locator('.ship-board .ship-slip').first().boundingBox(); await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2); await page.waitForTimeout(400); }
  const open = await page.evaluate(() => { const s = document.querySelector('.ship-slip-view .ship-slip'); return { lines: [...s.querySelectorAll('.slip-item')].map(x => x.textContent.trim()), more: !!s.querySelector('.slip-more'), aria: s.getAttribute('aria-label'),
    cut: [...s.querySelectorAll('.slip-item')].some(x => x.scrollWidth > x.clientWidth + 1) }; });
  const want3 = await page.evaluate(() => GW.ship.orders()[0].lines.map(l => l.qty + ' × ' + l.item.name));
  const end2 = await itemEnd('.ship-slip-view .ship-slip');
  if (open.lines.length !== 3 || open.more || open.cut || open.lines.some((l, i) => !l.startsWith(want3[i])) || end2[0] > 87.2 || want3.some(w => !open.aria.includes(w.replace(' × ', ' '))))
    fail('the full size slip: ' + JSON.stringify(open) + ' ends at ' + end2[0].toFixed(1));
  await shot('slip-open');
  await page.keyboard.press('Escape');
  await send(); await closeCard();

  // 3a.1: a 3-line full size slip with the longest names an order can hold keeps each line's count and name on one
  // line; squeezed until a line cannot fit at itemFont.min, the line breaks inside the name with the count kept.
  const longest = { '': [150], soft: [500], heavy: [2] };
  const counts0 = await page.evaluate(c => { const O = GW.CONFIG.shipping.orders, keep = JSON.parse(JSON.stringify(O.counts)); Object.assign(O.counts, c);
    GW.DESTINATIONS.places.forEach(p => { p.buys = p.region === 'gnafrica' ? ['extinguisher', 'cheese', 'basket'] : []; if (p.region === 'gnafrica') p.name = 'Grit Spit and Fellers'; });
    GW.CONFIG.shipping.orders.count = 1; return keep; }, longest);
  await full();
  await arrive();
  const slipLines = () => page.evaluate(() => [...document.querySelectorAll('.ship-slip-view .slip-item')].map(x => {
    const rows = r => new Set([...r].map(c => Math.round(c.top))).size, lead = x.querySelector('.slip-lead'), first = lead.getClientRects()[0];
    const w = document.createTreeWalker(x, NodeFilter.SHOW_TEXT), rects = [];       // the rows its letters sit on
    for (let n = w.nextNode(); n; n = w.nextNode()) { const rg = document.createRange(); rg.selectNodeContents(n); rects.push(...[...rg.getClientRects()].filter(c => c.width > 0.5)); }
    return { t: x.textContent.trim(), lead: lead.textContent, leadRows: lead.getClientRects().length, leadFirst: Math.abs(first.top - Math.min(...rects.map(c => c.top))) < 1, rows: rows(rects),
      cut: x.scrollWidth > x.clientWidth + 1 }; }));
  const openFirst = async () => { const b = await page.locator('.ship-board .ship-slip').first().boundingBox(); await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2); await page.waitForTimeout(400); };
  await openFirst();
  const whole = await slipLines();
  if (whole.length !== 3 || whole.some(l => l.rows !== 1 || l.leadRows !== 1 || l.cut || !/^\d+ × \S+/.test(l.lead))) fail('the longest 3-line slip does not keep each line whole: ' + JSON.stringify(whole));
  await shot('slip-longest');
  await page.keyboard.press('Escape');
  const right0 = await page.evaluate(() => { const S = GW.CONFIG.shipping.slip, r = S.multiRight; S.multiRight = 45; return r; });
  await openFirst();
  const broken = await slipLines();
  if (broken.some(l => l.leadRows !== 1 || !l.leadFirst || l.cut) || !broken.some(l => l.rows > 1)) fail('a squeezed slip line did not break inside its name with its count kept: ' + JSON.stringify(broken));
  await page.keyboard.press('Escape');
  await page.evaluate(([c, r]) => { Object.assign(GW.CONFIG.shipping.orders.counts, c); GW.CONFIG.shipping.slip.multiRight = r; }, [counts0, right0]);
  await send(); await closeCard();

  // ---- 3 regions: packing ----
  await page.evaluate(n => { GW.DESTINATIONS.places.forEach((p, i) => { p.name = n[i].name; }); }, real);
  await setup(['salt', 'socks'], 2, true);
  await arrive(); await approve();
  const L = await page.evaluate(() => Object.fromEntries(GW.ship.orders()[0].lines.map(l => [l.item.id, l.qty])));
  await drop(['salt']);
  if (await items() !== 'salt:' + L.salt) fail('the first drop: ' + await items());
  await drop(['salt']);
  if (await items() !== 'salt:' + L.salt) fail('the same item twice changed the box: ' + await items());
  await drop(['toilet']);                                   // not on the order: Heavy's smallest count, 1
  if (await items() !== `salt:${L.salt},toilet:1`) fail('an unordered Toilet: ' + await items());
  if (await page.$eval(BOX + ' .box-badge', e => e.textContent).catch(() => '') !== '+1') fail('the badge does not read +1');
  await drop(['socks']);
  if (await items() !== `salt:${L.salt},toilet:1,socks:${L.socks}`) fail('drops did not add in order: ' + await items());
  const lab = await page.evaluate(sel => { const l = document.querySelector(sel + ' .box-label'); return { badge: (l.querySelector('.box-badge') || {}).textContent, pic: l.querySelector('.item-icon').getAttribute('aria-label') || l.querySelector('.item-icon').textContent, aria: l.getAttribute('aria-label') }; }, BOX);
  if (lab.badge !== '+2' || !/Socks.*Toilet.*Salt Shaker/.test(lab.aria)) fail('the open box with three items: ' + JSON.stringify(lab));
  // The badge covers neither the tag nor the supplies.
  await supply(['supply:peanuts', 'supply:bubble']);
  { const o = await page.evaluate(sel => { const r = q => document.querySelector(sel + ' ' + q).getBoundingClientRect(), b = r('.box-badge'), hit = x => !(x.right <= b.left || x.left >= b.right || x.bottom <= b.top || x.top >= b.bottom);
      return { tag: hit(r('.box-tag')), peanuts: hit(r('.box-in[data-supply="peanuts"]')), bubble: hit(r('.box-in[data-supply="bubble"]')) }; }, BOX);
    if (o.tag || o.peanuts || o.bubble) fail('the badge covers ' + JSON.stringify(o)); }
  await shot('box-plus2'); await zoomShot(BOX, 'box-plus2');
  await tapPic();
  if (await kind() !== 'contents') fail('a tap on the picture did not open the contents screen: ' + await kind());
  const rows = () => page.$$eval('.ship-menu-contents .contents-row .contents-name', e => e.map(x => x.textContent));
  { const r = await rows(), ends = await page.$$eval('.ship-menu-contents .contents-end', e => e.map(x => x.textContent)), sup = await page.$$eval('.ship-menu-contents .contents-supply', e => e.length);
    const head = await page.$eval('.ship-contents-head', e => e.textContent);
    if (r.join('|') !== `${L.socks} × Socks|1 × Toilet|${L.salt} × Salt Shaker` || ends.join() !== 'TOP,BOTTOM' || sup !== 2 || head !== 'In the box') fail('the contents screen: ' + JSON.stringify({ r, ends, sup, head })); }
  await shot('contents');
  // 3a.1: on the phone a 3-item box shows the heading, TOP, every row, BOTTOM, and the supplies inside the frame with
  // no scrolling, at 390 x 844 and 412 x 915; the ✕ stays 34 px and the pictures at least 30.
  const contentsFit = () => page.evaluate(() => { const el = document.querySelector('.ship-menu-contents'), list = el.querySelector('.ship-menu-list'), L = list.getBoundingClientRect(), M = el.getBoundingClientRect();
    const inList = [...list.querySelectorAll('.contents-row, .contents-end')].every(x => { const r = x.getBoundingClientRect(); return r.top >= L.top - 0.5 && r.bottom <= L.bottom + 0.5; });
    const foot = el.querySelector('.ship-contents-supplies').getBoundingClientRect(), x = el.querySelector('.contents-out').getBoundingClientRect(), pic = el.querySelector('.contents-row .item-icon').getBoundingClientRect();
    return { scroll: list.scrollHeight - list.clientHeight, inList, foot: foot.bottom <= M.bottom + 0.5, x: [Math.round(x.width), Math.round(x.height)], pic: Math.round(pic.height) }; });
  if (name === 'phone') {
    const fits = [];
    for (const [w, h] of [[390, 844], [412, 915], [360, 800]]) {
      await page.setViewportSize({ width: w, height: h }); await page.waitForTimeout(250);
      const f = await contentsFit(); fits.push(`${w}x${h} ${f.scroll} px`);
      if (w !== 360 && (f.scroll > 0 || !f.inList || !f.foot || f.x[0] < 34 || f.x[1] < 34 || f.pic < 30)) fail(`the contents screen at ${w} x ${h} does not show a 3-item box whole: ` + JSON.stringify(f));
    }
    await page.setViewportSize({ width: 390, height: 844 }); await page.waitForTimeout(250);
    console.log('multi (phone): contents screen overflow ' + fits.join(', ') + ' (360 x 800 reported only)');
    await shot('contents-3a1');
  }
  // 3a.1: a press on an ✕ that moves past the slop leaves the item in (a finger scrolls the list); a tap takes it out.
  { const before = await items(), c = await page.locator('.ship-menu-contents .contents-out').first().boundingBox(), x = c.x + c.width / 2, y = c.y + c.height / 2;
    await page.mouse.move(x, y); await page.mouse.down();
    const held = await page.$eval('.ship-menu-contents .contents-out', e => e.classList.contains('is-pressed'));
    for (let i = 1; i <= 5; i++) await page.mouse.move(x, y - i * 6);
    await page.mouse.up(); await page.waitForTimeout(150);
    if (!held || await items() !== before || await kind() !== 'contents') fail('a mouse press on an ✕ that moved away: ' + JSON.stringify({ held, items: await items() }));
    if (name === 'phone') {                                // a finger, on a list short enough to scroll
      await page.evaluate(() => { document.querySelector('.ship-menu-contents .ship-menu-list').style.maxHeight = '70px'; });
      const t = await page.locator('.ship-menu-contents .contents-out').first().boundingBox(), tx = t.x + t.width / 2, ty = t.y + t.height / 2;
      const touch = (type, yy) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x: tx, y: yy, id: 1 }] });
      await touch('touchStart', ty);
      for (let i = 1; i <= 6; i++) { await touch('touchMove', ty - i * 7); await page.waitForTimeout(16); }
      const scrolled = await page.$eval('.ship-menu-contents .ship-menu-list', e => e.scrollTop);
      await touch('touchEnd'); await page.waitForTimeout(150);
      await page.evaluate(() => { const l = document.querySelector('.ship-menu-contents .ship-menu-list'); l.style.maxHeight = ''; l.scrollTop = 0; });
      if (!(scrolled > 0) || await items() !== before) fail('a finger scroll that started on an ✕: ' + JSON.stringify({ scrolled, items: await items() }));
      await touch('touchStart', ty); await touch('touchEnd'); await page.waitForTimeout(150);   // a finger tap takes it out
      if ((await bench()).items.length !== 2) fail('a finger tap on an ✕ did not take the item out: ' + await items());
      await page.keyboard.press('Escape'); await drop(['socks']); await tapPic();
    }
    if (await items() !== before) fail('the box changed during the ✕ checks: ' + await items()); }
  await page.keyboard.press('Escape');
  if (await kind()) fail('Escape did not close the contents screen');
  // The conveyor switches menus (tapped where nothing covers it: the menu covers part of it on desktop, the box on a phone).
  await tapPic();
  { const c = await page.evaluate(() => { const el = document.querySelector('.ship-conveyor'), c = el.getBoundingClientRect();
      for (let j = 1; j < 10; j++) for (let i = 1; i < 10; i++) { const x = c.left + c.width * i / 10, y = c.top + c.height * j / 10; if (document.elementFromPoint(x, y) === el) return { x, y }; }
      return { x: c.left + c.width / 2, y: c.top + c.height / 2 }; });
    await page.mouse.click(c.x, c.y); await page.waitForTimeout(150); }
  if (await kind() !== 'items') fail('the conveyor did not switch from the contents screen: ' + await kind());
  await page.keyboard.press('Escape');
  await tapPic();
  { const c = await page.locator('.ship-menu-contents .contents-out').nth(1).boundingBox(); await page.mouse.click(c.x + c.width / 2, c.y + c.height / 2); await page.waitForTimeout(150); }
  if (await items() !== `salt:${L.salt},socks:${L.socks}` || (await rows()).length !== 2 || await kind() !== 'contents') fail('the ✕ on the Toilet: ' + await items());
  await tapBoxEdge();                                      // a tap outside the screen only closes it
  if (await kind() || await page.evaluate(() => GW.ship.boxState()) !== 'open') fail('a tap on the box with the screen open did more than close it');
  await tapBoxEdge();
  if (await page.evaluate(() => GW.ship.boxState()) !== 'closed') fail('a tap on the box away from the picture did not close it');
  await tapBoxEdge();
  if (await page.evaluate(() => GW.ship.boxState()) !== 'open') fail('a tap on the closed box did not reopen it');
  await send(); await closeCard();

  // The last one out closes the screen and leaves the box open and empty.
  await setup(['salt', 'socks'], 2, true);
  await arrive(); await approve();
  await drop(['bucket']);
  await tapPic();
  { const c = await page.locator('.ship-menu-contents .contents-out').first().boundingBox(); await page.mouse.click(c.x + c.width / 2, c.y + c.height / 2); await page.waitForTimeout(150); }
  if (await kind() || await page.evaluate(() => GW.ship.boxState()) !== 'open' || (await bench()).items.length || await page.$(BOX + ' .box-label:not([hidden])')) fail('taking the last item out: ' + JSON.stringify(await bench()) + ' ' + await kind());
  await send(); await closeCard();

  // ---- 3 regions: scoring ----
  const pts = await page.evaluate(() => GW.CONFIG.shipping.score.regions.gnafrica);
  if (pts.right !== 15 || pts.wrong !== 3) fail('Gnafrica scores ' + JSON.stringify(pts));
  const trip = async (dropIds, marks, want, wantWhy, wantCard, opts = {}) => {
    await full(); await setup(['salt', 'socks'], 2, true);
    await arrive(); await approve();
    const before = await page.evaluate(() => Object.assign({}, GW.game.s.items));
    await drop(dropIds);
    await supply(['supply:peanuts', 'supply:bubble']);    // approve() got the cooler Gnafrica's orders need (3c, 3d.1)
    await tapBoxEdge();
    await supply(marks.concat(['stamp:gnafrica']));
    const box = (await bench()).items;
    await handToDriver(page); await page.waitForTimeout(800);
    const s0 = await page.evaluate(() => GW.game.s.stonks); await send();
    const r = await page.evaluate(() => ({ stonks: GW.game.s.stonks, row: GW.game.s.lastShift.rows[0], after: GW.game.s.items }));
    const card = await page.$$eval('.ship-card .card-why', e => e.map(x => x.className.includes('card-extra') ? 'gray:' + x.textContent : x.textContent).join('|'));
    const got = r.stonks - s0;
    if (got !== want || r.row.why.join('+') !== wantWhy || card !== wantCard) fail(`dropped ${dropIds}: scored ${got} "${r.row.why.join('+')}" (card "${card}"), expected ${want} "${wantWhy}" ("${wantCard}")`);
    box.forEach(x => { if (r.after[x.item] !== before[x.item] - x.count) fail(`${x.item} went ${before[x.item]} to ${r.after[x.item]}, shipped ${x.count}`); });
    if (!r.row.lines || r.row.lines.length !== 2) fail('the saved row lost its lines: ' + JSON.stringify(r.row.lines));
    if (opts.after) await opts.after(r);
    await closeCard();
    return r;
  };
  const FRAG = 'sticker:fragile';
  await trip(['socks', 'salt'], [FRAG], 15, '', '');
  await trip(['socks'], [FRAG], -3, 'Missing item', 'Missing item', { after: async () => {
    const it = await page.$$eval('.ship-card .card-item', e => e.map(x => x.textContent));
    if (!/^\d+ × (Socks|Salt Shaker) \+1$/.test(it[0])) fail('the card\'s item line: ' + it[0]);
    await shot('card-missing'); } });
  await trip(['bucket'], [FRAG], -3, 'Wrong item', 'Wrong item');
  // The extras trip: the log built from the extras line alone, so the screenshot shows it.
  const pk = await page.evaluate(() => { const L = GW.CONFIG.shipping.log, keep = L.packing; L.packing = keep.filter(p => p.when === 'extras'); return keep; });
  await trip(['socks', 'salt', 'bucket'], [FRAG], 14, '', 'gray:Extras in the box', { after: async r => {
    if (!r.row.ok || !r.row.extras) fail('the extras row: ' + JSON.stringify(r.row));
    await shot('card-extras'); await closeCard();
    const log = await openLogRow(page, 0);
    if (!log.includes('found a surprise Bucket in the box.  They kept it.')) fail('the extras log line: ' + log);
    await shot('log-extras');
    await page.keyboard.press('Escape'); await page.keyboard.press('Escape'); await page.waitForTimeout(150);
    await tap('.ship-clip-card'); } });
  await page.evaluate(keep => { GW.CONFIG.shipping.log.packing = keep; }, pk);
  await trip(['socks', 'salt', 'toilet'], [FRAG], -3, 'No Heavy', 'No Heavy');
  await trip(['socks', 'salt', 'toilet'], [FRAG, 'sticker:heavy'], 14, '', 'gray:Extras in the box');

  // The log's lines across every item (40 logs each through the hand-off's own builder).
  { const g = await page.evaluate(() => { const pk = GW.CONFIG.shipping.log.packing, t = w => pk.find(p => p.when === w).text, pl = { name: 'Flybar', region: 'gnafrica' }, d = GW.econ.itemDef;
      const o = { place: pl, lines: [{ item: d('socks'), qty: 50 }, { item: d('salt'), qty: 200 }] }, R = GW.CONFIG.shipping.score.reasons;
      const run = (items, outside, ok, why) => { const seen = {}; for (let k = 0; k < 40; k++) GW.ship.testLog(o, { items, inside: ['peanuts', 'bubble'], outside, stamp: 'gnafrica' }, ok, why).forEach(l => { seen[l[1]] = true; }); return Object.keys(seen); };
      const ex = run([{ item: 'socks', count: 50 }, { item: 'salt', count: 200 }, { item: 'toilet', count: 1 }], ['fragile'], true, []);
      const ok = run([{ item: 'socks', count: 50 }, { item: 'salt', count: 200 }], ['fragile'], true, []);
      const miss = run([{ item: 'socks', count: 50 }], [], false, [R.missing]);
      return { surprise: ex.some(l => l === 'Flybar found a surprise Toilet in the box.  They kept it.'), bare: ex.includes(t('heavyBare')), soft: ok.includes(t('soft')),
        many: ok.includes('200 of them?  Flybar must really need Salt Shaker.'), noSurprise: ok.some(l => /surprise/.test(l)),
        end: miss.includes('Delivered to Flybar.  They opened it and looked very confused.'), okBare: ok.includes(t('heavyBare')) }; });
    if (!g.surprise || !g.bare || !g.soft || !g.many || g.noSurprise || !g.end || g.okBare) fail('the log lines: ' + JSON.stringify(g)); }

  // The report card fits the longest item line.
  { await page.evaluate(() => { const d = GW.econ.itemDef, o = { place: { name: 'Grit Spit and Fellers', region: 'gnafrica' }, lines: [{ item: d('extinguisher'), qty: 2 }, { item: d('salt'), qty: 24 }, { item: d('socks'), qty: 500 }] };
      GW.ship.testCard({ rows: [{ order: o, ok: false, why: ['Missing item', 'No Heavy'] }, { order: o, ok: true, why: [], note: 'Extras in the box', extras: true }, { order: o, ok: true, why: [] }], change: 0, tnpChange: 0 }); });
    await page.waitForTimeout(300);
    const c = await page.$$eval('.ship-card .card-line', e => e.map(x => ({ t: x.textContent, cut: x.scrollWidth > x.clientWidth + 0.5 })));
    if (!c.some(x => x.t === '2 × Fire Extinguisher +2') || c.some(x => x.cut)) fail('the card does not fit: ' + JSON.stringify(c.filter(x => x.cut)));
    await shot('card-longest');
    await page.keyboard.press('Escape'); await page.waitForTimeout(150); }

  // An old save's lastShift (one item per row, no lines) opens on both clipboards.
  await page.evaluate(() => { GW.game.s.lastShift = { tnp: false, fleet: null, sentAway: false, good: false, goodLine: null, change: 10, tnpChange: 0, unread: { card: false, log: false },
    rows: [{ town: 'Cogbottom', region: 'gnomerica', item: 'socks', qty: 50, ok: true, why: [], note: null, fake: false, log: [['08:00', 'Loaded onto the truck at the Gnomeworks dock.']] }] }; GW.ship.redraw(true); });
  { const log = await openLogRow(page, 0);
    await page.keyboard.press('Escape');
    const item = await page.$$eval('.ship-log .log-item', e => e.map(x => x.textContent).join());
    await page.keyboard.press('Escape'); await page.waitForTimeout(150);
    await tap('.ship-clip-card');
    const card = await page.$$eval('.ship-card .card-item', e => e.map(x => x.textContent).join());
    await page.keyboard.press('Escape'); await page.waitForTimeout(150);
    if (!log.includes('Loaded onto the truck') || item !== '50 × Socks' || card !== '50 × Socks') fail('the old save: ' + JSON.stringify({ log, item, card })); }

  await page.evaluate(names => { GW.DESTINATIONS.places.forEach((p, i) => { p.name = names[i].name; p.buys = names[i].buys.slice(); }); GW.CONFIG.shipping.orders.count = 3; GW.CONFIG.shipping.orders.lines.gnafrica = [2, 3]; GW.game.s.regions = 1; }, real);
  console.log(`multi (${name}): 1 and 2 regions replace and close; 3 regions deal, drops, badge, contents, ✕, scoring 15/−3/−3/14/−3, log lines, card fit, old save; slip gap ${Math.min(...gap).toFixed(2)} px, "and 2 more" gap ${Math.min(...moreGap).toFixed(2)} px, small ITEM block ends ${Math.max(...end1).toFixed(1)}%`);
}

// Box types (3c): the cooler, the box row, and "Wrong box".  With 1 and 2 regions: no box row, no box rule, the plain
// box everywhere, and no "Wrong box" (a Gnafrica-style region need never applies).  With 3: the Packing tab shows
// Plain box and Cooler above the supplies (on the phone, with no scrolling); a cooler tile dropped on an open box swaps
// it with its items in order, its supplies, and its stickers and stamps kept; a closed box shakes it off; the same type
// twice changes nothing; the next bench box comes out plain.  The cooler's face: the stamp, FRAGILE and HEAVY, both
// warning stamps, and the label inside the face with nothing overlapping, and the longest town name fits its line.
// Scoring: a Gnafrica order in the cooler 15, in a plain box "Wrong box"; a Gnomerica order in the cooler "Wrong box";
// a TNP trip as before in either box.  An old save's last shift with no box types opens in the Shipping Log and loads
// its shipped boxes as plain.  Screenshots 3c-<name>-*.
async function boxesCheck(page, errors, name) {
  const fail = m => errors.push(`boxes (${name}): ` + m);
  const mid = async sel => { await toTab(page, sel); const b = await page.locator(sel).first().boundingBox(); return { x: b.x + b.width / 2, y: b.y + b.height / 2 }; };
  const tap = async sel => { await toTab(page, sel); await page.locator(sel).first().scrollIntoViewIfNeeded(); const c = await mid(sel); await page.mouse.click(c.x, c.y); await page.waitForTimeout(120); };
  const dragTo = async (from, to) => {
    await toTab(page, from); await page.locator(from).first().scrollIntoViewIfNeeded();
    const a = await mid(from), b = await mid(to);
    await page.mouse.move(a.x, a.y); await page.mouse.down();
    for (let i = 1; i <= 8; i++) await page.mouse.move(a.x + (b.x - a.x) * i / 8, a.y + (b.y - a.y) * i / 8);
    await page.mouse.up(); await page.waitForTimeout(120);
  };
  const shot = f => page.screenshot({ path: path.join(OUT, `3c-${name}-${f}.png`) });
  const shot1 = f => page.screenshot({ path: path.join(OUT, `3d1-${name}-${f}.png`) });
  const cdp = await page.context().newCDPSession(page);
  const closeup = async (sel, scale = 4) => {
    const b = await page.locator(sel).first().evaluate(el => { const r = el.getBoundingClientRect(); return { x: r.left + scrollX, y: r.top + scrollY, width: r.width, height: r.height }; });
    const pad = 6, clip = { x: Math.max(0, b.x - pad), y: Math.max(0, b.y - pad), width: b.width + 2 * pad, height: b.height + 2 * pad, scale };
    return (await cdp.send('Page.captureScreenshot', { format: 'png', clip, captureBeyondViewport: true })).data;
  };
  const BOX = '.ship-box:not(.is-stacked)';
  const bench = () => page.evaluate(() => GW.ship.bench());
  const kind = () => page.evaluate(() => GW.ship.menuKind());
  const openItems = async () => { if (await kind() !== 'items') await tap('.ship-conveyor'); };
  const openSupplies = async () => { if (await kind() !== 'supplies') await tap('.ship-computer'); };
  const drop = async ids => { await openItems(); for (const id of ids) await dragTo(`.ship-menu-items .ship-tile[data-item="${id}"]`, BOX); await page.keyboard.press('Escape'); };
  const supply = async sels => { await openSupplies(); for (const s of sels) await dragTo(`.supply-tile[data-supply="${s}"]`, BOX); await page.keyboard.press('Escape'); };
  const tapBoxEdge = async () => { const b = await page.locator(BOX).boundingBox(); await page.mouse.click(b.x + b.width * 0.82, b.y + b.height * 0.6); await page.waitForTimeout(150); };
  const arrive = async () => {
    await tap('.ship-chain');
    await page.waitForFunction(() => GW.ship.tripState() === 'here', null, { timeout: 10000 }).catch(() => fail('the driver did not arrive'));
    await page.waitForTimeout(200);
  };
  const approve = async (i = 0) => stampSlip(page, i, 'approved');
  const send = async () => { await tap('.ship-chain'); await page.waitForFunction(() => GW.ship.cardOpen(), null, { timeout: 15000 }).catch(() => fail('no report card')); };
  const closeCard = async () => { await page.keyboard.press('Escape'); await page.waitForFunction(() => GW.ship.tripState() === 'closed', null, { timeout: 10000 }).catch(() => {}); };
  const moving = () => page.evaluate(sel => document.querySelector(sel).firstChild.getAnimations().length, BOX);
  const tiles = () => page.$$eval('.ship-menu-supplies .ship-pane-packing .supply-tile', t => t.map(x => x.dataset.supply).join());

  await page.evaluate(() => { GW.state.save = () => false; localStorage.clear(); });
  await page.goto(URL + '?debug=1');
  await page.waitForTimeout(400);
  await page.evaluate(() => { const s = GW.game.s; GW.CONFIG.shipping.tutorial.pages.forEach(p => { s.tutorial.seen[p.id] = true; }); s.regions = 1; s.stonks = 100; s.tnp = 50;
    const F = GW.CONFIG.shipping.fakes; F.chance = 0; F.elfChance = 0; GW.theme.set('day'); });
  await page.click('[data-view="shipping"]');
  await page.waitForTimeout(500);
  await page.evaluate(() => { document.querySelector('.debug-bar').style.display = 'none'; });
  const real = await page.evaluate(() => GW.DESTINATIONS.places.map(p => ({ name: p.name, buys: p.buys.slice() })));
  const full = () => page.evaluate(() => { GW.CONFIG.items.forEach(i => { GW.game.s.items[i.id] = i.group === 'monsters' ? 0 : 600; }); });
  // `n` orders a trip, from region `rid`'s places only, buying `buys`; Gnafrica orders with `lines` lines.
  const setup = (rid, buys, n = 1, lines = 1) => page.evaluate(([rid, buys, n, lines]) => { GW.CONFIG.shipping.orders.count = n; GW.CONFIG.shipping.orders.lines.gnafrica = [lines, lines];
    GW.DESTINATIONS.places.forEach(p => { p.buys = p.region === rid ? buys.slice() : []; }); }, [rid, buys, n, lines]);
  await full();

  // ---- 1 and 2 regions: as at draft.113 ----
  for (const regs of [1, 2]) {
    await page.evaluate(r => { GW.game.s.regions = r; GW.CONFIG.shipping.pack.warn.from = 99; }, regs);
    if (await page.evaluate(() => GW.ship.boxChoice() || GW.ship.boxTypes().join() !== 'plain')) fail(`with ${regs} region(s) the box types are ` + await page.evaluate(() => GW.ship.boxTypes().join()));
    await full(); await setup(regs === 1 ? 'gnomerica' : 'gnohio', ['socks']);
    await arrive(); await approve();
    if ((await bench()).box !== 'plain') fail(`with ${regs} region(s) the bench box is ` + (await bench()).box);
    await openSupplies(); await tap('.ship-tab[data-tab="packing"]');
    if (await tiles() !== 'supply:peanuts,supply:bubble' || await page.$('.ship-box-row')) fail(`with ${regs} region(s) the Packing tab holds ` + await tiles());
    await tap('.ship-tab[data-tab="rules"]');
    if (await page.$('.ship-rule-box')) fail(`with ${regs} region(s) the Rules tab shows the cooler`);
    await page.keyboard.press('Escape');
    await drop(['socks']); await supply(['supply:peanuts']); await tapBoxEdge();
    await supply([`stamp:${regs === 1 ? 'gnomerica' : 'gnohio'}`]);
    if (await page.evaluate(sel => document.querySelector(sel).dataset.box, BOX) !== 'plain') fail(`with ${regs} region(s) the box is not dressed plain`);
    await handToDriver(page); await page.waitForTimeout(700);
    const s0 = await page.evaluate(() => GW.game.s.stonks); await send();
    const r = await page.evaluate(() => ({ stonks: GW.game.s.stonks, row: GW.game.s.lastShift.rows[0], right: GW.CONFIG.shipping.score.regions[GW.game.s.lastShift.rows[0].region].right }));
    if (!r.row.ok || r.stonks - s0 !== r.right || r.row.box !== 'plain') fail(`with ${regs} region(s) a right box scored ${r.stonks - s0} ${JSON.stringify(r.row.why)} in a ${r.row.box} box`);
    await closeCard();
  }
  // 3d.1: with 1 and 2 regions the plain box still comes out on its own, for the first APPROVED order and after each
  // hand-off, and the box hint never shows.
  for (const regs of [1, 2]) {
    await page.evaluate(r => { GW.game.s.regions = r; }, regs);
    await full(); await setup(regs === 1 ? 'gnomerica' : 'gnohio', ['socks', 'salt'], 2);
    await arrive();
    if (await page.evaluate(() => GW.ship.fetchOn() || GW.ship.wantsBox())) fail(`with ${regs} region(s) getting your own box is on`);
    await approve(0); await approve(1);
    { const b = await bench(); if (b.box !== 'plain' || b.state !== 'open') fail(`with ${regs} region(s) no plain box came out on the APPROVED stamp: ` + JSON.stringify(b)); }
    if (await page.isVisible('.ship-box-tag')) fail(`with ${regs} region(s) the box hint shows`);
    await drop(['socks']); await tapBoxEdge(); await handToDriver(page); await page.waitForTimeout(800);
    { const b = await bench(); if (b.box !== 'plain' || b.state !== 'open' || b.items.length) fail(`with ${regs} region(s) no plain box came out after the hand-off: ` + JSON.stringify(b)); }
    if (await page.isVisible('.ship-box-tag')) fail(`with ${regs} region(s) the box hint shows after the hand-off`);
    await send(); await closeCard();
  }
  // A plain box at 2 regions never scores "Wrong box", whatever the order's region (only Gnafrica's need the cooler).
  { const w = await page.evaluate(() => { const R = GW.CONFIG.shipping.score.reasons, d = GW.econ.itemDef, o = { place: { name: 'Flybar', region: 'gnafrica' }, lines: [{ item: d('socks'), qty: 50 }] };
      const seen = {}; for (let k = 0; k < 30; k++) GW.ship.testLog(o, { items: [{ item: 'socks', count: 50 }], inside: ['peanuts'], outside: [], stamp: 'gnafrica', box: 'plain' }, true, []).forEach(l => { seen[l[1]] = true; });
      return { log: Object.keys(seen).some(l => /cooler|Gnafrican sun/.test(l)), need: GW.ship.needBox('gnafrica') }; });
    if (w.log || w.need !== 'plain') fail('at 2 regions a Gnafrica order still needs ' + w.need + (w.log ? ', and its log names the box' : '')); }

  // ---- 3 regions: the box row ----
  await page.evaluate(() => { GW.game.s.regions = 3; GW.CONFIG.shipping.pack.warn.from = 2; });
  if (await page.evaluate(() => GW.ship.boxTypes().join()) !== 'plain,temp' || await page.evaluate(() => GW.ship.needBox('gnafrica')) !== 'temp') fail('at 3 regions the types are ' + await page.evaluate(() => GW.ship.boxTypes().join()));
  // The longest town on a shipping label (measured in the label's own font).
  const longTown = await page.evaluate(() => { const cx = document.createElement('canvas').getContext('2d'); cx.font = 'bold 20px ' + getComputedStyle(document.body).getPropertyValue('--font');
    return GW.DESTINATIONS.places.map(p => p.name).sort((a, b) => cx.measureText(b).width - cx.measureText(a).width)[0]; });
  await full(); await setup('gnafrica', ['socks', 'salt', 'scissors', 'bucket', 'cheese', 'printer'], 2, 3);   // two 3-item orders
  await page.evaluate(t => { GW.DESTINATIONS.places.forEach(p => { if (p.region === 'gnafrica') p.name = t; }); }, longTown);
  await arrive();
  // ---- 3 regions: getting your own box (3d.1) ----
  const hint = () => page.evaluate(() => { const v = q => { const e = document.querySelector(q); return !!e && !e.hidden && getComputedStyle(e).display !== 'none'; };
    return { tag: v('.ship-box-tag'), glow: v('.ship-screen-glow'), belt: v('.ship-belt-tag'), want: GW.ship.wantsBox(), box: GW.ship.bench().box,
      text: document.querySelector('.ship-box-tag').textContent }; });
  const benchAt = () => page.evaluate(() => GW.ship.benchSpot());
  const tipBox = await page.evaluate(() => GW.CONFIG.shipping.tips.box);
  if (!await page.evaluate(() => GW.ship.fetchOn())) fail('at 3 regions getting your own box is off');
  { const h = await hint(); if (h.box || h.tag || h.glow || h.want) fail('the start of a 3-region trip: ' + JSON.stringify(h)); }
  // With no APPROVED order a box tile dropped on the bench springs back.
  await openSupplies(); await tap('.ship-tab[data-tab="packing"]');
  await dragTile(page, '.supply-tile[data-supply="box:temp"]', await benchAt());
  await page.keyboard.press('Escape');
  if ((await bench()).box) fail('a Cooler tile with no APPROVED order put a box on the bench');
  await approve(0);
  { const h = await hint(); if (h.box || !h.tag || !h.glow || h.belt || !h.want || h.text !== tipBox) fail('an APPROVED order on the empty bench: ' + JSON.stringify(h)); }
  // Where the tag sits: clear of the board, the clipboards, and the driver.
  { const g = await page.evaluate(() => { const r = q => document.querySelector(q).getBoundingClientRect(), t = r('.ship-box-tag'), room = r('#ship'),
      hit = q => [...document.querySelectorAll(q)].some(e => { const b = e.getBoundingClientRect(); return b.width && !(b.right <= t.left || b.left >= t.right || b.bottom <= t.top || b.top >= t.bottom); });
      return { at: [((t.left - room.left) / room.width * 100).toFixed(1), ((t.top - room.top) / room.height * 100).toFixed(1), ((t.right - room.left) / room.width * 100).toFixed(1), ((t.bottom - room.top) / room.height * 100).toFixed(1)],
        hits: ['.ship-board', '.ship-clip', '.ship-driver img', '.ship-computer'].filter(hit), inRoom: t.left >= room.left && t.right <= room.right && t.top >= room.top && t.bottom <= room.bottom }; });
    if (g.hits.length || !g.inRoom) fail('the box tag overlaps ' + g.hits.join() + (g.inRoom ? '' : ' or leaves the room'));
    console.log(`boxes (${name}): box tag at x ${g.at[0]} to ${g.at[2]}%, y ${g.at[1]} to ${g.at[3]}% of the room, clear of the board, clipboards, computer, and driver`); }
  await page.evaluate(() => document.documentElement.classList.add('no-hints'));
  { const h = await hint(); if (h.tag || h.glow) fail('the box hint showed with instructions off: ' + JSON.stringify(h)); }
  await page.evaluate(() => document.documentElement.classList.remove('no-hints'));
  await shot1('empty-bench');
  await approve(1);
  if ((await bench()).box) fail('a second APPROVED stamp put a box on the bench');
  // Dropped anywhere else (on the driver) the tile springs back.
  await openSupplies(); await tap('.ship-tab[data-tab="packing"]');
  await dragTile(page, '.supply-tile[data-supply="box:plain"]', await page.locator('.ship-driver img').boundingBox());
  if ((await bench()).box) fail('a Plain box tile dropped on the driver put a box on the bench');
  // The plain box tile onto the bench, with a screenshot mid-drag: an open, empty plain box for the leftmost APPROVED order.
  { const a = await page.locator('.supply-tile[data-supply="box:plain"]').boundingBox(), to = await benchAt(), x0 = a.x + a.width / 2, y0 = a.y + a.height / 2, x1 = to.x + to.width / 2, y1 = to.y + to.height / 2;
    await page.mouse.move(x0, y0); await page.mouse.down();
    for (let i = 1; i <= 6; i++) await page.mouse.move(x0 + (x1 - x0) * i / 8, y0 + (y1 - y0) * i / 8);
    await shot1('dragging-box');
    for (let i = 7; i <= 8; i++) await page.mouse.move(x0 + (x1 - x0) * i / 8, y0 + (y1 - y0) * i / 8);
    await page.mouse.up(); await page.waitForTimeout(40); }
  { const m = await moving(), b = await bench(), h = await hint(), act = await page.evaluate(() => GW.ship.activeOrder());
    if (b.box !== 'plain' || b.state !== 'open' || b.items.length || b.inside.length || act !== 0) fail('the Plain box tile on the empty bench: ' + JSON.stringify({ b, act }));
    if (!m) fail('the box did not pop in');
    if (h.tag || h.want || !h.belt) fail('with the box on the bench: ' + JSON.stringify(h)); }
  await page.keyboard.press('Escape'); await page.waitForTimeout(400);
  await shot1('box-landed');
  await openSupplies(); await tap('.ship-tab[data-tab="packing"]');
  { const t = await tiles(), names = await page.$$eval('.ship-pane-packing .box-tile .tile-name', e => e.map(x => x.textContent).join());
    if (t !== 'box:plain,box:temp,supply:peanuts,supply:bubble' || names !== 'Plain box,Cooler') fail(`the Packing tab holds ${t} (${names})`);
    const g = await page.evaluate(() => { const L = document.querySelector('.ship-menu-supplies .ship-menu-list'), lr = L.getBoundingClientRect(), rows = [...document.querySelectorAll('.ship-pane-packing .ship-menu-grid')];
      const tl = [...document.querySelectorAll('.ship-pane-packing .supply-tile')].map(x => x.getBoundingClientRect());
      return { above: rows.length === 2 && rows[0].classList.contains('ship-box-row') && rows[0].getBoundingClientRect().bottom <= rows[1].getBoundingClientRect().top + 0.5,
        scroll: L.scrollHeight - L.clientHeight, low: tl.filter(r => r.bottom > lr.bottom + 0.5).length }; });
    if (!g.above) fail('the box row does not sit above the supplies');
    if (name === 'phone' && (g.scroll > 1 || g.low)) fail(`on the phone the Packing tab scrolls (${g.scroll} px, ${g.low} tiles below)`);
    console.log(`boxes (${name}): Packing tab ${g.scroll > 1 ? 'scrolls ' + g.scroll + ' px' : 'fits with no scrolling'}`); }
  await shot('packing-tab');
  await page.keyboard.press('Escape');

  const face = (f, art) => [(art[0] + f[0] * (art[2] - art[0])) / 4, (art[1] + f[1] * (art[3] - art[1])) / 4, (art[0] + f[2] * (art[2] - art[0])) / 4, (art[1] + f[3] * (art[3] - art[1])) / 4];
  const faceCheck = (f, what) => page.evaluate(([sel, f]) => {
    const body = document.querySelector(sel + ' .box-body').getBoundingClientRect(), k = body.width / 100;
    const F = { l: body.left + f[0] * k, t: body.top + f[1] * k, r: body.left + f[2] * k, b: body.top + f[3] * k };
    const parts = [['stamp', '.box-mark'], ['FRAGILE', '.box-sticker[data-sticker="fragile"]'], ['HEAVY', '.box-sticker[data-sticker="heavy"]'],
      ['SHARP', '.box-warn[data-warn="sharp"]'], ['ELECTRONICS', '.box-warn[data-warn="electronics"]'], ['label', '.box-addr .addr-paper']].map(([n, q]) => {
      const e = document.querySelector(sel + ' ' + q); return { n, shown: !!e && !e.hidden && getComputedStyle(e).visibility !== 'hidden', r: e.getBoundingClientRect() }; });
    const out = [], tol = 0.5;
    parts.forEach(p => { if (!p.shown) out.push(p.n + ' hidden');
      if (p.r.left < F.l - tol || p.r.right > F.r + tol || p.r.top < F.t - tol || p.r.bottom > F.b + tol) out.push(p.n + ' leaves the face'); });
    const gaps = [];
    for (let i = 0; i < parts.length; i++) for (let j = i + 1; j < parts.length; j++) {
      const a = parts[i].r, b = parts[j].r, ox = Math.min(a.right, b.right) - Math.max(a.left, b.left), oy = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
      if (ox > tol && oy > tol) out.push(`${parts[i].n} overlaps ${parts[j].n} (${ox.toFixed(2)} x ${oy.toFixed(2)} px)`);
      else if (ox > -3 && oy > -3) gaps.push(`${parts[i].n}/${parts[j].n} ${Math.max(-ox, -oy).toFixed(2)}`);
    }
    const lines = [...document.querySelectorAll(sel + ' .addr-line')].map(l => { const cs = getComputedStyle(l), pad = parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight);
      return { t: l.textContent, need: l.scrollWidth - pad, room: l.clientWidth - pad }; });
    lines.forEach(l => { if (l.need > l.room + 0.5) out.push(`the label line "${l.t}" does not fit (${l.need} of ${l.room} px)`); });
    return { out, gaps, town: lines[0].t, scale: body.width };
  }, [BOX, f]);
  // ---- 3 regions: the swap keeps everything ----
  await drop(['scissors', 'salt', 'socks']);
  await supply(['supply:peanuts', 'supply:bubble']);
  await tapBoxEdge();
  await supply(['sticker:fragile', 'sticker:heavy', 'warn:sharp', 'warn:electronics', 'stamp:gnafrica']);
  const before = await bench();
  await tapBoxEdge();                                     // reopen: the marks stay with it
  // The plain box's face with everything on it (its face 3 to 97% across and 21 to 97% down the art at x 55 to 345,
  // y 53 to 346), for the side by side, then the cooler's.
  await tapBoxEdge(); await page.waitForTimeout(500);
  const plainFace = await faceCheck(face([0.03, 0.21, 0.97, 0.97], [55, 53, 345, 346]));
  if (plainFace.out.length) fail('the plain box\'s face: ' + plainFace.out.join('; '));
  const plainShot = await closeup(BOX); await tapBoxEdge();
  await supply(['box:temp']);
  const after = await bench();
  const keep = b => JSON.stringify([b.items, b.inside, b.outside, b.stamp]);
  if (after.box !== 'temp' || keep(after) !== keep(before) || after.state !== 'open') fail('the swap did not keep everything: ' + JSON.stringify({ before, after }));
  if (await page.evaluate(sel => { const e = document.querySelector(sel); return [e.dataset.box, e.querySelector('.box-open').getAttribute('src'), e.querySelector('.box-closed').getAttribute('src')].join(); }, BOX)
    !== 'temp,assets/packing/box_temp_open.webp,assets/packing/box_temp_closed.webp') fail('the swapped box does not show the cooler');
  { await page.waitForTimeout(400); const m0 = await moving(); await supply(['box:temp']); const m1 = await moving();  // the same type: nothing changes
    if (keep(await bench()) !== keep(after) || (await bench()).box !== 'temp' || m1 > m0) fail('a second Cooler on the cooler changed something'); }
  // The open cooler: the item picture and both supplies in its cavity, the "+2" badge clear of them, the picture tappable.
  { const o = await page.evaluate(sel => { const r = q => document.querySelector(sel + ' ' + q).getBoundingClientRect(), b = r('.box-badge'), hit = x => !(x.right <= b.left || x.left >= b.right || x.bottom <= b.top || x.top >= b.bottom);
      return { badge: document.querySelector(sel + ' .box-badge').textContent, tag: hit(r('.box-tag')), peanuts: hit(r('.box-in[data-supply="peanuts"]')), bubble: hit(r('.box-in[data-supply="bubble"]')) }; }, BOX);
    if (o.badge !== '+2' || o.tag || o.peanuts || o.bubble) fail('the open cooler: ' + JSON.stringify(o)); }
  await shot('open-cooler'); fs.writeFileSync(path.join(OUT, `3c-${name}-open-cooler-closeup.png`), Buffer.from(await closeup(BOX), 'base64'));
  { const c = await mid(BOX + ' .box-label .item-icon'); await page.mouse.click(c.x, c.y); await page.waitForTimeout(200);
    if (await kind() !== 'contents') fail('a tap on the cooler\'s item picture did not open the contents screen'); await page.keyboard.press('Escape'); }
  // Closed: the cooler's face (FACE['temp'], 10 to 90% across and 48 to 86% down the art at x 55 to 345, y 38 to 346
  // of its 400 px canvas) holds the stamp, FRAGILE and HEAVY, both warning stamps, and the label, none overlapping.
  await tapBoxEdge(); await page.waitForTimeout(500);
  const tempFace = await faceCheck(face([0.10, 0.48, 0.90, 0.86], [55, 38, 345, 346]));
  if (tempFace.out.length || tempFace.town !== longTown) fail('the cooler\'s face: ' + tempFace.out.join('; ') + ` (town "${tempFace.town}")`);
  console.log(`boxes (${name}): cooler ${tempFace.scale.toFixed(0)} px canvas; closest gaps (px) ${tempFace.gaps.join(', ')}; longest town "${longTown}" fits`);
  await shot('closed-cooler');
  const tempShot = await closeup(BOX);
  // Side by side: the plain box and the cooler with the same marks, and the cooler beside box face mock v0.3's.
  { const p2 = await page.context().newPage(), mock = 'data:image/png;base64,' + fs.readFileSync(path.join(ROOT, 'docs/art-style/references/box-face-mock-v0.3.png')).toString('base64');
    await p2.setViewportSize({ width: 1400, height: 560 });
    await p2.setContent(`<body style="margin:0;background:#2e2016;display:flex;gap:16px;padding:12px;align-items:flex-end;font:16px sans-serif;color:#f3dfb8">
      <figure style="margin:0"><img src="data:image/png;base64,${plainShot}" style="height:480px"><figcaption>plain (game)</figcaption></figure>
      <figure style="margin:0"><img src="data:image/png;base64,${tempShot}" style="height:480px"><figcaption>cooler (game)</figcaption></figure>
      <figure style="margin:0"><div style="width:478px;height:480px;overflow:hidden;position:relative"><img src="${mock}" style="position:absolute;left:-1076px;top:-81px;width:1582px"></div><figcaption>box face mock v0.3</figcaption></figure></body>`);
    await p2.waitForTimeout(300);
    await p2.screenshot({ path: path.join(OUT, `3c-${name}-closed-cooler-vs-plain-and-mock.png`), fullPage: true });
    await p2.close(); }
  // A closed box shakes the Cooler tile off.
  await page.waitForTimeout(400);
  { await openSupplies(); await dragTo('.supply-tile[data-supply="box:plain"]', BOX); const m = await moving(); await page.keyboard.press('Escape');
    if ((await bench()).box !== 'temp' || !m) fail('a closed box did not shake off the Plain box tile'); }
  await handToDriver(page); await page.waitForTimeout(800);
  { const st = await page.evaluate(() => [...document.querySelectorAll('.ship-box.is-stacked')].map(e => e.dataset.box).join()), pk = await page.evaluate(() => GW.ship.packed()[0]);
    if (st !== 'temp' || !pk || pk.box !== 'temp') fail('the handed-over cooler: stack ' + st + ', record ' + JSON.stringify(pk));
    const h = await hint();     // 3d.1: after the hand-off the bench stays empty, and the hint shows for the second order
    if (h.box || !h.want || !h.tag) fail('after the hand-off: ' + JSON.stringify(h)); }
  await shot('cooler-on-stack');
  // The stacked cooler beside the bench box's canvas on the same layout.
  { const g = await page.evaluate(() => ({ stack: document.querySelector('.ship-box.is-stacked .box-body').getBoundingClientRect().width, bench: GW.ship.benchSpot().width }));
    console.log(`boxes (${name}): stacked cooler canvas ${g.stack.toFixed(1)} px, bench canvas ${g.bench.toFixed(1)} px`); }
  // The second APPROVED order never got a box: "Not packed".
  await send();
  { const r = await page.evaluate(() => ({ rows: GW.game.s.lastShift.rows.map(x => ({ ok: x.ok, why: x.why, box: x.box })), np: GW.CONFIG.shipping.score.reasons.notPacked }));
    if (r.rows[1].ok || r.rows[1].why[0] !== r.np || r.rows[1].box !== null) fail('an APPROVED order with no box: ' + JSON.stringify(r)); }
  await closeCard();

  // ---- 3 regions: scoring ----
  const trip = async (rid, buys, swap, want, wantWhy, opts = {}) => {
    await full(); await setup(rid, buys, 1, buys.length);
    if (opts.elf) await page.evaluate(() => GW.ship.debugElf(true));
    await arrive(); await approve();
    if (await getBox(page, swap ? 'temp' : 'plain') !== (swap ? 'temp' : 'plain')) fail(`the ${swap ? 'Cooler' : 'Plain box'} tile put ${(await bench()).box} on the bench`);
    await drop(buys);
    await supply(['supply:peanuts']);
    await tapBoxEdge();
    await supply([`stamp:${rid}`]);
    await handToDriver(page); await page.waitForTimeout(800);
    const s0 = await page.evaluate(() => [GW.game.s.stonks, GW.game.s.tnp]); await send();
    const r = await page.evaluate(() => ({ stonks: GW.game.s.stonks, tnp: GW.game.s.tnp, row: GW.game.s.lastShift.rows[0] }));
    const card = await page.$$eval('.ship-card .card-why', e => e.map(x => x.textContent).join('|'));
    const got = r.stonks - s0[0];
    if (got !== want || r.row.why.join('+') !== wantWhy || r.row.box !== (swap ? 'temp' : 'plain')) fail(`a ${rid} order in a ${swap ? 'cooler' : 'plain box'}${opts.elf ? ' (TNP)' : ''}: scored ${got} "${r.row.why.join('+')}" (card "${card}", box ${r.row.box}), expected ${want} "${wantWhy}"`);
    if (opts.after) await opts.after(r);
    await closeCard();
  };
  await trip('gnafrica', ['socks'], true, 15, '');
  await trip('gnafrica', ['socks'], false, -3, 'Wrong box', { after: async () => {
    const why = await page.$$eval('.ship-card .card-why', e => e.map(x => x.textContent).join());
    if (why !== 'Wrong box') fail('the card reads ' + why);
    await shot('card-wrong-box'); } });
  await trip('gnomerica', ['socks'], true, -3, 'Wrong box');
  await trip('gnomerica', ['socks'], false, 10, '');
  for (const swap of [false, true]) {
    const E = await page.evaluate(() => GW.CONFIG.shipping.score.elf.shipped);
    await trip('gnafrica', ['socks'], swap, E.ours, 'Shipped to TNP', { elf: true });
  }
  // "Wrong box" comes right after Missing item, before No peanuts, and the main reason follows it.
  { const o = await page.evaluate(() => GW.CONFIG.shipping.score.order); const i = o.indexOf('wrongBox');
    if (i < 0 || o[i - 1] !== 'missing' || o[i + 1] !== 'noPeanuts') fail('the reason order: ' + o.join()); }
  // The log's two lines, each only when true (40 logs each through the hand-off's own builder).
  { const g = await page.evaluate(() => { const d = GW.econ.itemDef, R = GW.CONFIG.shipping.score.reasons, pk = GW.CONFIG.shipping.log.packing, t = w => pk.find(p => p.when === w).text;
      const run = (rid, box) => { const o = { place: { name: 'Flybar', region: rid }, lines: [{ item: d('socks'), qty: 50 }] }, seen = {};
        for (let k = 0; k < 40; k++) GW.ship.testLog(o, { items: [{ item: 'socks', count: 50 }], inside: ['peanuts'], outside: [], stamp: rid, box }, box === GW.ship.needBox(rid), box === GW.ship.needBox(rid) ? [] : [R.wrongBox]).forEach(l => { seen[l[1]] = true; });
        return Object.keys(seen); };
      const plainG = run('gnafrica', 'plain'), coolG = run('gnafrica', 'temp'), coolM = run('gnomerica', 'temp'), plainM = run('gnomerica', 'plain');
      const sun = t('boxMissing'), picnic = t('boxExtra').split('{town}').join('Flybar');
      return { sun: plainG.includes(sun), picnic: coolM.includes(picnic), none: [coolG, plainM].some(x => x.includes(sun) || x.includes(picnic)), cross: plainG.includes(picnic) || coolM.includes(sun) }; });
    if (!g.sun || !g.picnic || g.none || g.cross) fail('the Wrong box log lines: ' + JSON.stringify(g)); }

  // ---- 3 regions: the Rules tab ----
  await full(); await setup('gnafrica', ['socks']);
  await arrive();
  await openSupplies(); await tap('.ship-tab[data-tab="rules"]');
  { const r = await page.$$eval('.ship-pane-rules .ship-rule', e => e.map(x => ({ t: x.textContent, box: x.classList.contains('ship-rule-box'), src: (x.querySelector('img') || {}).getAttribute && x.querySelector('img').getAttribute('src') })));
    const last = r[r.length - 1], prev = r[r.length - 2];
    if (!last || !last.box || last.t !== 'Shipping to Gnafrica?  Use the cooler.' || last.src !== 'assets/packing/box_temp_closed.webp' || !/Sharp/.test(prev.t)) fail('the Rules tab: ' + JSON.stringify(r)); }
  { const sc = await page.$eval('.ship-menu-supplies .ship-menu-list', l => { l.scrollTop = l.scrollHeight; return l.scrollTop; });   // the cooler's line in view (a phone scrolls the Rules tab, 2i)
    console.log(`boxes (${name}): Rules tab ${sc > 0 ? 'scrolled ' + sc + ' px to its last line' : 'fits with no scrolling'}`); }
  await shot('rules-tab');
  await page.keyboard.press('Escape');
  await page.evaluate(() => { GW.ship.debugElf(false); });
  await tap('.ship-chain'); await page.waitForFunction(() => GW.ship.tripState() === 'closed' || GW.ship.cardOpen(), null, { timeout: 15000 }).catch(() => {});
  if (await page.evaluate(() => GW.ship.cardOpen())) await closeCard();

  // ---- an old save's last shift with no box types ----
  await page.evaluate(() => { GW.game.s.lastShift = { tnp: false, fleet: null, sentAway: false, good: false, goodLine: null, change: 10, tnpChange: 0, unread: { card: false, log: false },
    rows: [{ town: 'Cogbottom', region: 'gnomerica', item: 'socks', qty: 50, lines: [{ item: 'socks', qty: 50 }], ok: true, why: [], note: null, extras: false, fake: false, log: [['08:00', 'Loaded onto the truck at the Gnomeworks dock.']] }] }; GW.ship.redraw(true); });
  { const log = await openLogRow(page, 0); await page.keyboard.press('Escape'); await page.keyboard.press('Escape'); await page.waitForTimeout(150);
    if (!log.includes('Loaded onto the truck')) fail('the old save\'s log: ' + log); }
  { const raw = await page.evaluate(() => { const s = JSON.parse(JSON.stringify(GW.game.s)); s.lastShift.rows.push({ town: null, region: null, item: null, qty: 0, ok: true, why: [], note: 'TNP driver sent packing!', fake: false, log: null }); return JSON.stringify(s); });
    const p2 = await page.context().newPage();
    await p2.goto(URL);
    await p2.evaluate(([k, v]) => { GW.state.save = () => false; localStorage.setItem(k, v); }, [await page.evaluate(() => GW.CONFIG.saveKey), raw]);   // no save on the way out
    await p2.reload(); await p2.waitForTimeout(400);
    const rows = await p2.evaluate(() => GW.game.s.lastShift.rows.map(r => r.box));
    await p2.evaluate(() => { localStorage.clear(); }); await p2.close();
    if (rows.join() !== 'plain,') fail('an old save\'s rows load with box types ' + JSON.stringify(rows)); }

  await page.evaluate(names => { GW.DESTINATIONS.places.forEach((p, i) => { p.name = names[i].name; p.buys = names[i].buys.slice(); }); const P = GW.CONFIG.shipping; P.orders.count = 3; P.orders.lines.gnafrica = [2, 3]; P.pack.warn.from = 2; GW.game.s.regions = 1; }, real);
  console.log(`boxes (${name}): 1 and 2 regions plain only, a plain box on its own after each stamp and hand-off; 3 regions no box on its own, the hint, get a box (Cooler, Plain, springs back), Not packed; box row, swap keeps everything, closed shakes, same type nothing, next box plain, face fits, scoring 15/−3/−3/10/TNP x2, log lines, Rules line, old save`);
}

// The perf recorder (P3.4, js/perf.js), its own pass at 1400 x 900.  With ?debug=1 and CONFIG.debug.perf.seconds shortened
// to 2: "Record perf" counts down, a clone is dragged while it records, and a JSON file is offered with every section
// (frames, the game's own work, long tasks, pointer with the held drag, the timeline, the scene, settings, the device),
// its name and numbers in sane ranges, under 50 KB; a second tap stops early and still saves.  Without ?debug=1 there
// is no button and nothing records.
async function perfCheck(browser, errors) {
  const fail = m => errors.push('perf: ' + m);
  const ctx = await browser.newContext({ viewport: { width: 1400, height: 900 }, acceptDownloads: true });
  const page = await ctx.newPage();
  page.on('pageerror', e => fail(`page error: ${e.message}`));
  page.on('console', m => { if (m.type() === 'error') fail(`console: ${m.text()}`); });
  await page.goto(URL);
  await page.waitForTimeout(400);
  if (await page.$('.debug-perf')) fail('the Record perf button shows without ?debug=1');
  await page.waitForTimeout(300);
  if (await page.evaluate(() => GW.perf.recording() || GW.perf.last() !== null)) fail('something recorded without ?debug=1');
  await page.goto(URL + '?debug=1');
  await page.waitForTimeout(500);
  await page.evaluate(() => {
    const s = GW.game.s; s.cogs = 1e12; s.cogsSeen = 1e12;
    GW.CONFIG.shipping.tutorial.pages.forEach(p => { s.tutorial.seen[p.id] = true; });
    GW.CONFIG.producers.forEach(p => { for (let i = 0; i < 12; i++) GW.econ.buy(s, 'producer', p.id); });
    GW.CONFIG.debug.perf.seconds = 2;
  });
  await page.click('[data-view="floor"]');
  await page.waitForTimeout(800);
  await page.click('.debug-bar button:has-text("Clones")');
  await page.waitForTimeout(600);
  const btn = page.locator('.debug-perf');
  if (await btn.textContent() !== 'Record perf') fail('the button reads ' + await btn.textContent());
  const dl = page.waitForEvent('download', { timeout: 8000 });
  await btn.click();
  await page.waitForTimeout(150);
  const counting = await btn.textContent();
  if (counting !== 'Recording… 2') fail('while recording the button reads ' + counting);
  // Drag a clone while it records (whichever is on screen and not done).
  const c = await page.evaluate(() => { const el = [...document.querySelectorAll('.clone')].find(e => e.offsetWidth); if (!el) return null; const b = el.getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height / 2 }; });
  if (!c) fail('no clone to drag');
  else {
    await page.mouse.move(c.x, c.y); await page.mouse.down();
    for (let i = 0; i < 40; i++) { await page.mouse.move(c.x + i * 3, c.y - i, { steps: 1 }); await page.waitForTimeout(16); }
    await page.mouse.up();
  }
  let rep = null, name = '';
  try {
    const d = await dl;
    name = d.suggestedFilename();
    const text = fs.readFileSync(await d.path(), 'utf8');
    if (text.length > 50000) fail(`the file is ${text.length} bytes`);
    rep = JSON.parse(text);
  } catch (e) { fail('no file offered: ' + e.message); }
  await page.waitForTimeout(100);
  const ver = await page.evaluate(() => GW.VERSION);
  if (!new RegExp('^gnomeworks-perf-' + ver.replace(/\./g, '\\.') + '-\\d{8}-\\d{6}\\.json$').test(name)) fail('file name ' + name);
  if (await btn.textContent() !== 'Record perf') fail('after recording the button reads ' + await btn.textContent());
  const toast = await page.textContent('#toast');
  if (toast !== 'Perf saved: ' + name) fail('toast: ' + toast);
  if (rep) {
    for (const k of ['frames', 'gameWork', 'longTasks', 'pointer', 'timeline', 'scene', 'settings', 'device']) if (!rep[k]) fail('missing section ' + k);
    const f = rep.frames || {}, w = rep.gameWork || {}, p = rep.pointer || {}, dv = rep.device || {}, st = rep.settings || {};
    const sane = (v, lo, hi, what) => { if (typeof v !== 'number' || !(v >= lo && v <= hi)) fail(`${what} ${v} outside ${lo} to ${hi}`); };
    sane(rep.seconds, 1.8, 3.5, 'seconds');
    sane(f.count, 20, 2000, 'frames.count'); sane(f.averageFps, 5, 500, 'frames.averageFps');
    sane(f.medianGapMs, 1, 200, 'frames.medianGapMs'); sane(f.p95GapMs, f.medianGapMs, 2000, 'frames.p95GapMs'); sane(f.worstGapMs, f.p95GapMs, 5000, 'frames.worstGapMs');
    sane(f.over1_5xMedian, 0, f.count, 'frames.over1_5xMedian'); sane(f.over3xMedian, 0, f.over1_5xMedian, 'frames.over3xMedian');
    sane(w.medianMs, 0, 200, 'gameWork.medianMs'); sane(w.worstMs, w.medianMs, 5000, 'gameWork.worstMs');
    if (rep.longTasks && rep.longTasks.supported !== true) fail('Chromium supports longtask but the file says ' + JSON.stringify(rep.longTasks));
    sane(p.eventsPerSecond, 1, 1000, 'pointer.eventsPerSecond'); sane(p.held && p.held.events, 1, 1000, 'pointer.held.events');
    sane(p.held && p.held.seconds, 0.05, 3, 'pointer.held.seconds');
    const sc = rep.scene && rep.scene.samples || [];
    if (sc.length < 2) fail('scene samples ' + sc.length);
    else {
      if (sc[0].view !== 'floor') fail('scene view ' + sc[0].view);
      if (!(sc[0].clones >= 1)) fail('scene clones ' + sc[0].clones);
      if (!(sc[0].domElements > 100)) fail('scene domElements ' + sc[0].domElements);
      if (!(sc[0].gnomesOwned && sc[0].gnomesOwned.tiny >= 12)) fail('scene gnomesOwned ' + JSON.stringify(sc[0].gnomesOwned));
      if (typeof sc[0].beltItems !== 'number') fail('scene beltItems');
    }
    for (const k of ['calmMotion', 'deviceAsksReducedMotion', 'night', 'chatter']) if (typeof st[k] !== 'boolean') fail('settings.' + k + ' ' + st[k]);
    if (!st.theme || st.calmSwitch === undefined) fail('settings.theme ' + st.theme);
    if (!dv.userAgent || dv.viewport.width !== 1400 || !(dv.devicePixelRatio > 0) || dv.gameVersion !== ver) fail('device ' + JSON.stringify(dv));
    sane(dv.refreshEstimateHz, 5, 500, 'device.refreshEstimateHz');
    if (JSON.stringify(rep).includes('"cogs"') || JSON.stringify(rep).includes('stonks')) fail('save data in the file');
  }
  // A second tap stops early and still saves.
  const dl2 = page.waitForEvent('download', { timeout: 4000 });
  await page.evaluate(() => { GW.CONFIG.debug.perf.seconds = 15; });
  await btn.click(); await page.waitForTimeout(700); await btn.click();
  try { await dl2; const r = await page.evaluate(() => GW.perf.last()); if (!(r.seconds < 1.5)) fail('stop early recorded ' + r.seconds + ' s'); }
  catch (e) { fail('stopping early offered no file'); }
  if (await page.evaluate(() => GW.perf.recording())) fail('still recording after the second tap');
  await page.screenshot({ path: path.join(OUT, 'perf-toast-desktop.png') });
  await ctx.close();
  console.log(`perf: no button without ?debug=1; countdown, a clone drag recorded (${rep ? rep.pointer.held.events : '?'} held events), every section sane, ${name}; a second tap stops early`);
}

// The factory line and write-on-change (P3.6, P3.8).  A full crew (120 of each gnome) on the Shop Floor: over 20 steps
// the stop-and-go belt shows several tiers (not only rare ones), items appear only in the first slot and move one
// slot per step, holds measure CONFIG.floor.belt.holdSeconds and slides slideSeconds; with no production the belt
// holds still; under Calm nothing slides; paused, nothing moves.  A forced legendary (sent with a common behind it)
// takes the next step, and a new shelf find the sample missed jumps the line too.  The hatch pops no closer than
// CONFIG.machine.popGapSeconds apart, and a forced legendary takes its next spot.  A burst of
// flashes on one shelf row flashes it once.  The shelf counts, shop costs and owned counts, the Stats rows, and the
// header show the right numbers after buys and item drops, paused so nothing moves under the reading; a buy made
// while the Shop tab is closed shows the moment the tab opens; the gears turn again the frame The Machine shows.
async function factoryCheck(browser, errors) {
  const fail = m => errors.push('factory: ' + m);
  const ctx = await browser.newContext({ viewport: { width: 1400, height: 900 } });
  const page = await ctx.newPage();
  page.on('pageerror', e => fail(`page error: ${e.message}`));
  page.on('console', m => { if (m.type() === 'error') fail(`console: ${m.text()}`); });
  await page.goto(URL + '?debug=1');
  await page.waitForTimeout(500);
  await page.evaluate(() => {
    const s = GW.game.s; s.cogs = 1e15; s.cogsSeen = 1e15;
    GW.CONFIG.shipping.tutorial.pages.forEach(p => { s.tutorial.seen[p.id] = true; });
    GW.CONFIG.producers.forEach(p => { for (let i = 0; i < 120; i++) GW.econ.buy(s, 'producer', p.id); });
    GW.CONFIG.popup.minSeconds = GW.CONFIG.popup.maxSeconds = 1e6;   // no shiny or toast in the way
    // Watch every icon that enters the belt or pops from the hatch.
    window.__arrivals = [];
    new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(n => {
      if (n.classList && (n.classList.contains('belt-item') || n.classList.contains('pop-item'))) window.__arrivals.push({ t: document.timeline.currentTime, cls: n.className });   // the frame's clock, which the game's gap uses
    }))).observe(document.getElementById('machine'), { childList: true, subtree: true });
    // A test hook on the economy's tick: sends extra drawn items once production has made something.
    window.__inject = null;
    const tick = GW.econ.tick;
    GW.econ.tick = function (s, dt, ev) {
      tick.apply(this, arguments);
      if (window.__mute) { ev.itemsMade = 0; ev.visualItems.length = 0; ev.newItems.length = 0; }   // no production drawn
      if (window.__inject && ev.itemsMade) { window.__inject(ev); window.__inject = null; }
    };
    // Every frame, the belt's phase changes with the frame's clock and its slots.
    window.__steps = [];
    let lastPhase = null;
    const look = () => {
      const b = GW.ui.beltInfo();
      if (b.phase !== lastPhase) { window.__steps.push({ t: document.timeline.currentTime, phase: b.phase, items: b.items }); lastPhase = b.phase; }
      requestAnimationFrame(look);
    };
    requestAnimationFrame(look);
  });
  const rate = await page.evaluate(() => GW.econ.rates(GW.game.s).total / GW.econ.clicksPerItem(GW.game.s));
  if (rate < 20) fail(`only ${rate.toFixed(1)} items a second; the check wants heavy production`);
  const gap = await page.evaluate(() => GW.CONFIG.machine.popGapSeconds * 1000);
  const BC = await page.evaluate(() => GW.CONFIG.floor.belt);
  const holdMs = BC.holdSeconds * 1000, slideMs = BC.slideSeconds * 1000;
  const gapsOf = list => list.slice(1).map((a, i) => a.t - list[i].t);
  const watch = async (view, cls, label) => {
    await page.evaluate(() => { window.__arrivals = []; });
    await page.waitForTimeout(5000);
    const list = (await page.evaluate(() => window.__arrivals)).filter(a => a.cls.includes(cls));
    const g = gapsOf(list), min = g.length ? Math.min(...g) : 0;
    if (list.length < 4) fail(`${label}: only ${list.length} icons in 5 s`);
    if (min < gap - 2) fail(`${label}: two icons ${min.toFixed(0)} ms apart (gap ${gap} ms)`);
    if (list.length > 5000 / gap + 2) fail(`${label}: ${list.length} icons in 5 s`);
    return { n: list.length, min };
  };
  const forced = async (cls, label) => {
    await page.evaluate(() => {
      window.__arrivals = [];
      const C = GW.CONFIG, leg = C.items.find(i => i.tier === 'legendary'), com = C.items.find(i => i.tier === 'common');
      window.__inject = ev => { ev.visualItems.push(leg, com); window.__injectedAt = document.timeline.currentTime; };
    });
    await page.waitForTimeout(1500);
    const r = await page.evaluate(() => ({ list: window.__arrivals, at: window.__injectedAt }));
    const next = r.list.filter(a => a.cls.includes(cls) && a.t >= r.at)[0];
    if (!next || !next.cls.includes('tier-legendary')) fail(`${label}: the next icon after a forced legendary was ${next ? next.cls : 'none'}`);
    else if (next.t - r.at > (cls === 'belt-item' ? holdMs + slideMs : gap) + 50) fail(`${label}: the legendary took ${(next.t - r.at).toFixed(0)} ms`);
    return next ? Math.round(next.t - r.at) : -1;
  };
  await page.click('[data-view="floor"]');
  await page.waitForTimeout(1000);
  // 20 steps of the stop-and-go belt (P3.8).
  const belt = await (async () => {
    await page.evaluate(() => { window.__arrivals = []; window.__steps = []; });
    await page.waitForTimeout((holdMs + slideMs) * 20 + 400);
    const r = await page.evaluate(() => ({ arr: window.__arrivals.filter(a => a.cls.includes('belt-item')), steps: window.__steps }));
    const tiers = {};
    r.arr.forEach(a => { const m = a.cls.match(/tier-(\w+)/); if (m) tiers[m[1]] = (tiers[m[1]] || 0) + 1; });
    const names = Object.keys(tiers);
    if (r.arr.length < 18) fail(`belt: only ${r.arr.length} items placed over 20 steps`);
    if (names.length < 2 || names.every(n => n === 'rare')) fail(`belt: the mix over 20 steps was ${JSON.stringify(tiers)}`);
    const holds = [], slides = [];
    let bad = '';
    for (let i = 1; i < r.steps.length; i++) {
      const a = r.steps[i - 1], b = r.steps[i];
      if (a.phase === 'hold' && b.phase === 'slide') holds.push(b.t - a.t);
      if (a.phase === 'slide' && b.phase === 'idle') {
        slides.push(b.t - a.t);
        const want = a.items.map(x => x + 1).filter(x => x < BC.slots);
        if (JSON.stringify(b.items) !== JSON.stringify(want)) bad = bad || `a slide moved ${JSON.stringify(a.items)} to ${JSON.stringify(b.items)}`;
      }
      if (b.phase === 'hold') {
        const prev = a.items, now = b.items;
        if (now.length !== prev.length + 1 || now[now.length - 1] !== 0 || now.slice(0, -1).some(x => x === 0)) bad = bad || `an item was placed as ${JSON.stringify(prev)} to ${JSON.stringify(now)}`;
      }
    }
    if (bad) fail('belt: ' + bad);
    const off = (list, want) => list.filter(x => Math.abs(x - want) > 60);
    if (holds.length < 15 || off(holds, holdMs).length) fail(`belt: holds ${holds.map(x => x.toFixed(0)).join(', ')} (want ${holdMs} ms)`);
    if (slides.length < 15 || off(slides, slideMs).length) fail(`belt: slides ${slides.map(x => x.toFixed(0)).join(', ')} (want ${slideMs} ms)`);
    const avg = l => l.length ? l.reduce((x, y) => x + y, 0) / l.length : 0;
    return { n: r.arr.length, tiers, hold: avg(holds), slide: avg(slides), steps: slides.length };
  })();
  const legBelt = await forced('belt-item', 'belt');
  // The belt's look right now: every item's transform and the texture's.
  const beltLook = () => page.evaluate(() => ({
    phase: GW.ui.beltInfo().phase,
    items: [...document.querySelectorAll('#floor .belt-item')].map(e => getComputedStyle(e).transform).join('|'),
    strip: getComputedStyle(document.querySelector('#floor .belt-strip')).transform,
    stripAnims: document.querySelector('#floor .belt-strip').getAnimations().length
  }));
  // Paused mid-step: nothing moves.
  await page.evaluate(async () => {
    while (GW.ui.beltInfo().phase !== 'slide') await new Promise(r => requestAnimationFrame(r));
    // pause the first moment the slide is seen (frames run slowly under this much production)
    if (!GW.game.s.paused) document.getElementById('pauseBtn').click();
  });
  await page.waitForTimeout(100);   // the belt stops on the next frame
  const p0 = await beltLook();
  await page.waitForTimeout(1500);
  const p1 = await beltLook();
  if (p0.phase !== 'slide' || JSON.stringify(p0) !== JSON.stringify(p1)) fail(`belt: paused mid-slide, it moved (${JSON.stringify(p0)} to ${JSON.stringify(p1)}, paused ${await page.evaluate(() => GW.game.s.paused)})`);
  await page.evaluate(() => { if (GW.game.s.paused) document.getElementById('pauseBtn').click(); });
  await page.waitForTimeout(600);
  if ((await beltLook()).phase === 'slide') fail('belt: the slide did not finish after resuming');
  // No production: the belt holds still.
  await page.evaluate(() => { window.__mute = true; });
  await page.waitForTimeout((holdMs + slideMs) * 2.5);   // an item already waiting may still take one step
  const q0 = await beltLook();
  await page.waitForTimeout(2000);
  const q1 = await beltLook();
  if (q0.phase !== 'idle' || JSON.stringify(q0) !== JSON.stringify(q1)) fail(`belt: with no production it moved (${q0.phase} to ${q1.phase})`);
  await page.evaluate(() => { window.__mute = false; });
  // Under Calm nothing slides: items keep their place until the fade swap, and the texture holds still.
  const calm = await page.evaluate(async () => {
    GW.motion.set(true);
    const wait = f => new Promise(r => { const go = () => f() ? r() : requestAnimationFrame(go); go(); });
    await wait(() => GW.ui.beltInfo().phase === 'hold');
    await wait(() => GW.ui.beltInfo().phase === 'slide');
    const pos = () => [...document.querySelectorAll('#floor .belt-item')].map(e => Math.round(e.getBoundingClientRect().left));
    const strip = document.querySelector('#floor .belt-strip');
    const a = pos(), s0 = getComputedStyle(strip).transform;
    await new Promise(r => setTimeout(r, GW.CONFIG.floor.belt.slideSeconds * 1000 * 0.35));
    const b = pos(), s1 = getComputedStyle(strip).transform;
    GW.motion.set(false);
    return { moved: JSON.stringify(a) !== JSON.stringify(b), strip: s0 !== s1 || strip.getAnimations().length > 0, n: a.length };
  });
  if (calm.moved || calm.strip) fail(`belt: under Calm something slid (${JSON.stringify(calm)})`);
  // A new shelf find the sample did not draw: an unfound uncommon arrives as a new item only.
  const fresh = await page.evaluate(() => {
    const s = GW.game.s, it = GW.CONFIG.items.find(i => i.tier === 'uncommon' && !s.items[i.id] && !i.img);
    if (!it) return null;
    window.__arrivals = [];
    window.__inject = ev => { ev.newItems.push(it); window.__injectedAt = document.timeline.currentTime; };
    return it.id;
  });
  if (fresh) {
    await page.waitForTimeout(1500);
    const r = await page.evaluate(id => ({ list: window.__arrivals, at: window.__injectedAt, src: GW.CONFIG.items.find(i => i.id === id) }), fresh);
    const next = r.list.filter(a => a.t >= r.at)[0];
    if (!next || !next.cls.includes('tier-uncommon')) fail(`a new shelf find did not take the next spot (${next ? next.cls : 'none'})`);
  }
  await page.click('[data-view="machine"]');
  await page.waitForTimeout(500);
  const hatch = await watch('machine', 'pop-item', 'hatch');
  const legHatch = await forced('pop-item', 'hatch');
  // The gears were left alone on the Shop Floor and turn again the first frame The Machine shows.
  await page.click('[data-view="floor"]');
  const g0 = await page.evaluate(() => document.querySelector('#machine svg [transform^="rotate"]').getAttribute('transform'));
  await page.waitForTimeout(600);
  const g1 = await page.evaluate(() => document.querySelector('#machine svg [transform^="rotate"]').getAttribute('transform'));
  if (g0 !== g1) fail('the gears were redrawn while out of sight');
  await page.click('[data-view="machine"]');
  await page.waitForTimeout(80);
  const g2 = await page.evaluate(() => document.querySelector('#machine svg [transform^="rotate"]').getAttribute('transform'));
  if (g2 === g1) fail('the gears did not turn when The Machine came back');
  // A burst of flashes on one row flashes it once.
  const flashes = await page.evaluate(async () => {
    const id = Object.keys(GW.game.s.items).find(k => GW.game.s.items[k]);
    const tile = document.querySelector('[data-item="' + id + '"]');
    let n = 0;
    // Count each change that turns the flash on: a record's new value is the next record's old value (or the class now).
    const has = v => /(^| )flash( |$)/.test(v || '');
    const mo = new MutationObserver(ms => ms.forEach((m, i) => { const now = i + 1 < ms.length ? ms[i + 1].oldValue : tile.className; if (!has(m.oldValue) && has(now)) n++; }));
    mo.observe(tile, { attributes: true, attributeFilter: ['class'], attributeOldValue: true });
    await new Promise(r => setTimeout(r, 600));
    n = 0;
    for (let i = 0; i < 6; i++) GW.ui.flashItem(id);
    await new Promise(r => setTimeout(r, 50));
    const burst = n;
    await new Promise(r => setTimeout(r, GW.CONFIG.floor.shelfFlashSeconds * 1000 + 50));
    GW.ui.flashItem(id);
    await new Promise(r => setTimeout(r, 50));
    mo.disconnect();
    return { burst, later: n - burst };
  });
  if (flashes.burst !== 1 || flashes.later !== 1) fail(`six flashes at once flashed the row ${flashes.burst} times, one later ${flashes.later}`);
  // The numbers, read while paused so nothing moves under them.
  const numbers = async label => {
    await page.click('#pauseBtn');
    await page.waitForTimeout(400);
    const bad = await page.evaluate(() => {
      const s = GW.game.s, E = GW.econ, f = GW.util.fmt, out = [];
      const eq = (what, got, want) => { if (got !== want) out.push(`${what}: shows "${got}", wants "${want}"`); };
      eq('cogs', document.getElementById('cogs').textContent, f(s.cogs));
      eq('per second', document.getElementById('cps').textContent, f(E.rates(s).total));
      eq('items made', document.getElementById('itemsMade').textContent, f(s.itemsMade));
      document.querySelectorAll('[data-shelf] details[open] .shelf-tile:not(.unknown)').forEach(t => !t.closest('[hidden]') && eq('shelf ' + t.dataset.item, t.querySelector('.tile-count').textContent, '×' + f(s.items[t.dataset.item])));
      const found = GW.CONFIG.items.filter(i => s.items[i.id]).length;
      document.querySelectorAll('[data-shelf] .shelf-foot').forEach(e => !e.closest('[hidden]') && eq('shelf foot', e.textContent, 'Found ' + found + ' of ' + GW.CONFIG.items.length));
      if (!document.getElementById('shop').closest('[hidden]')) {
        const rows = [...document.querySelectorAll('#shop .shop-row:not(.mega-row)')];
        GW.CONFIG.producers.forEach(p => {
          const row = rows.find(r => r.querySelector('.shop-name').textContent === p.name);
          if (!row) return out.push('no shop row for ' + p.id);
          eq(p.id + ' owned', row.querySelector('.shop-owned').textContent, 'Owned ' + s.producers[p.id]);
          eq(p.id + ' cost', row.querySelector('.shop-cost').textContent, GW.CONFIG.currency.icon + ' ' + f(E.producerCost(s, p.id)));
        });
      }
      return out;
    });
    bad.slice(0, 5).forEach(m => fail(`${label}: ${m}`));
    await page.click('#pauseBtn');
  };
  await numbers('after item drops');
  // A closed group's counts wait; the click that opens it shows them right, before the group opens.
  const opened = await page.evaluate(() => {
    const s = GW.game.s, f = GW.util.fmt, det = [...document.querySelectorAll('.shelf-col [data-shelf] details:not([open])')].find(d => !d.closest('[hidden]') && d.querySelector('.shelf-tile:not(.unknown)'));
    if (!det) return null;
    det.querySelector('summary').click();
    const bad = [...det.querySelectorAll('.shelf-tile:not(.unknown)')].filter(t => t.querySelector('.tile-count').textContent !== '\u00D7' + f(s.items[t.dataset.item]));
    return { group: det.dataset.group, open: det.open, bad: bad.length };
  });
  if (!opened) fail('no closed shelf group with found items to open');
  else if (!opened.open || opened.bad) fail(`opening the ${opened.group} group showed ${opened.bad} wrong counts (open ${opened.open})`);
  await page.waitForTimeout(300);
  await numbers('with a group opened');
  await page.locator('#shop .shop-row:not(.mega-row)').first().click();
  await page.waitForTimeout(100);
  await numbers('after a buy');
  await page.click('[data-view="floor"]');
  await page.waitForTimeout(300);
  await numbers('after a view switch');
  // A closed tab catches up the moment it opens.
  await page.click('.tabs button[data-tab="stats"]');
  await page.evaluate(() => { const s = GW.game.s; for (let i = 0; i < 3; i++) GW.econ.buy(s, 'producer', 'tiny'); });
  await page.waitForTimeout(400);
  const shopNow = await page.evaluate(() => { document.querySelector('.tabs button[data-tab="shop"]').click();
    const row = [...document.querySelectorAll('#shop .shop-row')].find(r => r.querySelector('.shop-name').textContent === GW.CONFIG.producers[0].name);
    return { shows: row.querySelector('.shop-owned').textContent, wants: 'Owned ' + GW.game.s.producers.tiny }; });
  if (shopNow.shows !== shopNow.wants) fail(`the Shop tab opened showing "${shopNow.shows}", wants "${shopNow.wants}"`);
  await page.click('#pauseBtn');
  await page.waitForTimeout(300);
  const stats = await page.evaluate(() => { document.querySelector('.tabs button[data-tab="stats"]').click();
    const row = [...document.querySelectorAll('#stats tr')].find(r => r.cells[0] && r.cells[0].textContent === 'Items made');
    return { shows: row && row.cells[1].textContent, wants: GW.util.fmt(GW.game.s.itemsMade) }; });
  if (stats.shows !== stats.wants) fail(`the Stats tab opened showing items made "${stats.shows}", wants "${stats.wants}"`);
  await page.click('#pauseBtn');
  await page.click('.tabs button[data-tab="shop"]');
  await page.waitForTimeout(400);
  await numbers('back on the Shop tab');
  await ctx.close();
  // On a phone the shelf is a tab: closed, it waits; the tap that opens it shows the right group counts and footer.
  const pctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  const pp = await pctx.newPage();
  pp.on('pageerror', e => fail(`phone page error: ${e.message}`));
  await pp.goto(URL);
  await pp.waitForTimeout(500);
  await pp.evaluate(() => { const s = GW.game.s; s.cogs = 1e15; s.cogsSeen = 1e15;
    GW.CONFIG.shipping.tutorial.pages.forEach(p => { s.tutorial.seen[p.id] = true; });
    GW.CONFIG.producers.forEach(p => { for (let i = 0; i < 120; i++) GW.econ.buy(s, 'producer', p.id); }); });
  await pp.waitForTimeout(2000);
  const tab = await pp.evaluate(() => {
    document.querySelector('.tabs button[data-tab="shelf"]').click();
    const s = GW.game.s, box = document.querySelector('[data-tabpanel="shelf"] [data-shelf]'), out = [];
    const found = GW.CONFIG.items.filter(i => s.items[i.id]).length;
    if (box.closest('[hidden]')) out.push('the shelf tab did not open');
    const foot = box.querySelector('.shelf-foot').textContent;
    if (foot !== 'Found ' + found + ' of ' + GW.CONFIG.items.length) out.push('footer "' + foot + '" with ' + found + ' found');
    box.querySelectorAll('details').forEach(d => {
      const items = GW.CONFIG.items.filter(i => i.group === d.dataset.group), have = items.filter(i => s.items[i.id]).length;
      const got = d.querySelector('.shelf-gcount').textContent;
      if (got !== have + ' / ' + items.length) out.push(d.dataset.group + ' shows "' + got + '", wants ' + have + ' / ' + items.length);
    });
    return { out, found };
  });
  tab.out.slice(0, 5).forEach(m => fail('phone shelf tab: ' + m));
  if (tab.found < 10) fail(`phone: only ${tab.found} items found, the check wants a busy shelf`);
  await pctx.close();
  console.log(`factory: ${rate.toFixed(0)} items/s; belt ${belt.n} items over ${belt.steps} steps (${Object.entries(belt.tiers).map(e => e.join(' ')).join(', ')}), holds ${belt.hold.toFixed(0)} ms, slides ${belt.slide.toFixed(0)} ms, still with no production, paused, and under Calm; hatch ${hatch.n} (closest ${hatch.min.toFixed(0)} ms); `
    + `a forced legendary came next (${legBelt} ms belt, ${legHatch} ms hatch)${fresh ? ', a new find too' : ''}; one flash per burst; numbers right after drops, a group opening (${opened && opened.group}), a buy, a view and tab switch; the phone's Shelf tab right as it opens (${tab.found} found)`);
}

// The White Pages (P3.7).  Rerunning tools/whitepages.js changes no number (the file comes out the same).  Then at
// 360 x 740, 390 x 844, and 915 x 412 (touch) and 1400 x 900, with 1 region and with 10: the supplies menu still opens
// on Rules the first time, the White Pages tab is last; its page lists every place in the map's locations file but the
// region headings, alphabetical, with a letter header at each new first letter; every number is (AAA) 555-01NN with
// its region's area code and no two places share one; People reads "Coming soon."; no line overflows its row or splits a word (at
// every size); the tab row fits with no label cut off; the scroll cue shows and goes at the end; and a drag from a
// line picks nothing up.  Screenshots of the tab.
async function pagesCheck(browser, errors) {
  const { execFileSync } = require('child_process');
  const file = path.join(ROOT, 'js/whitepages.js'), before = fs.readFileSync(file, 'utf8');
  try { execFileSync(process.execPath, [path.join(ROOT, 'tools/whitepages.js')], { cwd: ROOT, stdio: 'pipe' }); }
  catch (e) { errors.push('white pages: tools/whitepages.js failed: ' + (e.stderr || e.message)); }
  if (fs.readFileSync(file, 'utf8') !== before) { errors.push('white pages: rerunning tools/whitepages.js changed js/whitepages.js'); fs.writeFileSync(file, before); }
  const src = JSON.parse(fs.readFileSync(path.join(ROOT, 'docs/lore/map/gnomadica-locations-v0.29.json'), 'utf8'));
  const expect = src.locations.concat(src.added_places || []).filter(l => l.type !== 'region').map(l => l.id).sort().join();
  for (const [name, viewport, touch, lines] of [['360x740', { width: 360, height: 740 }, true, true], ['390x844', { width: 390, height: 844 }, true, true],
    ['915x412', { width: 915, height: 412 }, true, true], ['1400x900', { width: 1400, height: 900 }, false, true]]) {
    for (const regions of [1, 10]) {
      const fail = m => errors.push(`white pages (${name}, ${regions} region${regions > 1 ? 's' : ''}): ` + m);
      const ctx = await browser.newContext({ viewport, hasTouch: touch, isMobile: touch });
      const page = await ctx.newPage();
      page.on('pageerror', e => fail('page error: ' + e.message));
      const tap = async sel => { const b = await page.locator(sel).first().boundingBox(); await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2); await page.waitForTimeout(100); };
      await page.goto(URL + '?debug=1');
      await page.waitForTimeout(400);
      await page.evaluate(r => { const s = GW.game.s; GW.state.save = () => false; GW.CONFIG.shipping.tutorial.pages.forEach(p => { s.tutorial.seen[p.id] = true; }); s.regions = r; }, regions);
      await page.click('[data-view="shipping"]'); await page.waitForTimeout(400);
      await page.addStyleTag({ content: '.debug-bar, .sideways-sign { display: none !important; }' });
      await tap('.ship-computer');
      if (await page.evaluate(() => GW.ship.supplyTab()) !== 'rules') fail('the first opening is not on Rules');
      const bar = await page.evaluate(() => { const b = document.querySelector('.ship-menu-supplies .ship-tabs'), t = [...b.children];
        return { names: t.map(x => x.textContent).join(), over: b.scrollWidth > b.clientWidth + 0.5, cut: t.filter(x => x.scrollWidth > x.clientWidth + 0.5 || x.scrollHeight > x.clientHeight + 0.5).map(x => x.textContent),
          out: t.filter(x => x.getBoundingClientRect().right > b.getBoundingClientRect().right + 0.5).map(x => x.textContent) }; });
      if (!/,White Pages$/.test(bar.names)) fail('the White Pages tab is not last: ' + bar.names);
      if (bar.over || bar.cut.length || bar.out.length) fail('the tab row does not fit: ' + JSON.stringify(bar));
      await tap('.ship-tab[data-tab="pages"]');
      if (await page.evaluate(() => GW.ship.supplyTab()) !== 'pages') { fail('a tap on White Pages did not show it'); await ctx.close(); continue; }
      const pg = await page.evaluate(() => {
        const W = GW.CONFIG.shipping.whitePages, pane = document.querySelector('.ship-pane-pages'), ls = [...pane.querySelectorAll('.ship-page-line')];
        const rows = ls.map(l => ({ id: l.dataset.place, name: l.querySelector('.ship-page-name').textContent, phone: l.querySelector('.ship-page-phone').textContent,
          region: (GW.WHITE_PAGES.places.find(p => p.id === l.dataset.place) || {}).region,
          broken: [...l.querySelectorAll('.ship-page-name, .ship-page-rname, .ship-page-phone')].some(e => { const r = document.createRange(); r.selectNodeContents(e);   // a word split across lines
            return new Set([...r.getClientRects()].map(a => Math.round(a.top))).size > e.textContent.split(' ').length; }),
          over: l.scrollWidth > l.clientWidth + 0.5 || [...l.querySelectorAll('*')].some(c => { const a = c.getBoundingClientRect(), b = l.getBoundingClientRect(); return a.width && (a.left < b.left - 0.5 || a.right > b.right + 0.5); }) }));
        let letters = true, cur = null;
        [...pane.querySelectorAll('.ship-pages-letter, .ship-page-line')].forEach(e => {
          if (e.classList.contains('ship-pages-letter')) { cur = e.textContent; return; }
          const f = e.querySelector('.ship-page-name').textContent.charAt(0).toUpperCase();
          if (cur !== (/[A-Z]/.test(f) ? f : '#')) letters = false; });
        const titles = [...pane.querySelectorAll('.ship-pages-title')].map(t => t.textContent);
        return { rows, letters, heads: pane.querySelectorAll('.ship-pages-letter').length, titles, soon: (pane.querySelector('.ship-page-soon') || {}).textContent,
          tiles: pane.querySelectorAll('.ship-tile, [data-supply]').length, codes: W.areaCodes };
      });
      if (pg.rows.map(r => r.id).sort().join() !== expect) fail(`the list (${pg.rows.length}) is not every non-region place in the locations file`);
      const sorted = pg.rows.map(r => r.name).slice().sort((a, b) => a.localeCompare(b, 'en', { sensitivity: 'base' }));
      if (pg.rows.map(r => r.name).join('|') !== sorted.join('|')) fail('the list is not alphabetical');
      if (!pg.letters) fail('a letter header does not match the names under it');
      const bad = pg.rows.filter(r => !/^\([A-Z]{3}\) 555-01\d\d$/.test(r.phone) || r.phone.slice(1, 4) !== pg.codes[r.region]);
      if (bad.length) fail('numbers not (AAA) 555-01NN with their region\'s code: ' + bad.slice(0, 5).map(r => r.name + ' ' + r.phone).join(', '));
      const dup = pg.rows.filter((r, i) => pg.rows.findIndex(x => x.phone === r.phone) !== i);
      if (dup.length) fail('shared numbers: ' + dup.map(r => r.phone).join(', '));
      if (pg.titles.join() !== 'Locations,People' || pg.soon !== 'Coming soon.') fail('the sections are not Locations, then People with "Coming soon.": ' + JSON.stringify([pg.titles, pg.soon]));
      if (pg.tiles) fail(`the page has ${pg.tiles} draggable tiles`);
      const over = pg.rows.filter(r => r.over).map(r => r.name);
      if (lines && over.length) fail('lines overflow their row: ' + over.slice(0, 5).join(', '));
      const broken = pg.rows.filter(r => r.broken).map(r => r.name);
      if (broken.length) fail('words split across lines: ' + broken.slice(0, 5).join(', '));
      // The scroll cue: there on a long page, gone at its end.
      const cue = () => page.evaluate(() => { const l = document.querySelector('.ship-menu-supplies .ship-menu-list'), c = document.querySelector('.ship-menu-supplies .ship-scroll-cue');
        return l.classList.contains('has-more') && getComputedStyle(c).display !== 'none'; });
      await page.waitForTimeout(100);
      if (!await cue()) fail('no scroll cue on the White Pages');
      if (regions === 1) await page.screenshot({ path: path.join(OUT, `p3-7-${name}-pages.png`) });
      // A drag from a line picks nothing up.
      { const a = await page.locator('.ship-page-line').first().boundingBox(), b = await page.locator('.ship-bench, .ship-room').first().boundingBox();
        await page.mouse.move(a.x + a.width / 2, a.y + a.height / 2); await page.mouse.down();
        for (let i = 1; i <= 8; i++) await page.mouse.move(a.x + a.width / 2 + (b.x + b.width / 2 - a.x - a.width / 2) * i / 8, a.y + a.height / 2 + (b.y + b.height / 2 - a.y - a.height / 2) * i / 8);
        const ghost = await page.$('.ship-ghost'); await page.mouse.up(); await page.waitForTimeout(150);
        if (ghost) fail('a drag from a line picked something up'); }
      if (await page.evaluate(() => GW.ship.menuKind()) !== 'supplies') await tap('.ship-computer');
      if (await page.evaluate(() => GW.ship.supplyTab()) !== 'pages') await tap('.ship-tab[data-tab="pages"]');
      await page.$eval('.ship-menu-supplies .ship-menu-list', l => { l.scrollTop = l.scrollHeight; l.dispatchEvent(new Event('scroll')); });
      await page.waitForTimeout(100);
      if (await cue()) fail('the scroll cue stayed at the end of the White Pages');
      if (regions === 1) await page.screenshot({ path: path.join(OUT, `p3-7-${name}-pages-end.png`) });
      await ctx.close();
    }
  }
  console.log(`white pages: the generator keeps every number; ${expect.split(',').length} places, alphabetical, numbers (AAA) 555-01NN and unique, People "Coming soon.", lines and tab row fit, scroll cue, read only; at 360, 390, 915 sideways, and 1400, with 1 region and 10`);
}

// ONLY=warn,fleet (names: rest pack polish leave fake elf tutorial region regionOrder fleet warn gnohio gnafrica unlock multi boxes calm phone
// tabs sideways lines engineer bortho pressure boiler live perf factory pages) runs just those checks after the basic run, for working on one part; a full run (no ONLY) is what
// every commit needs.  calm, phone (the 2g phone polish), sideways, tabs, lines, and engineer run as passes of their own beside the
// basic run.
const want = k => !process.env.ONLY || process.env.ONLY.split(',').includes(k);
// Phone polish (2g).  The sideways sign: at 915 x 412 on a touch screen it shows over the banner, clear of the cog
// counter, adds no height (the room's top stays put when it goes), and a tap hides it; at 412 x 915, 1280 x 800 (no
// touch), and 1024 x 768 (a touch tablet) it never shows.  Screenshots Day and Night.  The map viewer on a page
// pinch-zoomed to 1.25 first (Chrome's page scale), at 915 x 412 and 412 x 915: the map and its close button lie
// inside the visible area and a tap on the button closes it; a drag that starts on the dark area moves the map and
// keeps it open, and a tap there closes it without the room hearing it.  The tutorial book and the unlock card fit
// the visible area of a zoomed 412 x 915 page too.
async function phoneCheck(browser, errors) {
  const fail = m => errors.push('phone polish: ' + m);
  const sizes = [['915x412', { width: 915, height: 412 }, true], ['412x915', { width: 412, height: 915 }, true],
    ['1280x800', { width: 1280, height: 800 }, false], ['1024x768', { width: 1024, height: 768 }, true]];
  for (const [name, viewport, touch] of sizes) {
    const ctx = await browser.newContext({ viewport, hasTouch: touch, isMobile: touch });
    const page = await ctx.newPage();
    page.on('pageerror', e => errors.push(`phone polish ${name} page error: ${e.message}`));
    await page.goto(URL);
    await page.waitForTimeout(500);
    await page.evaluate(() => { GW.CONFIG.shipping.tutorial.pages.forEach(p => { GW.game.s.tutorial.seen[p.id] = true; }); GW.state.save = () => true; });
    await page.click('[data-view="shipping"]');
    await page.waitForTimeout(400);
    const look = () => page.evaluate(() => { const r = q => { const b = document.querySelector(q).getBoundingClientRect(); return [b.left, b.top, b.right, b.bottom]; };
      return { shown: GW.sideways.shown(), sign: r('.sideways-sign'), bar: r('.topbar'), wallet: r('.wallet'), room: r('#ship')[1], text: document.querySelector('.sideways-sign').textContent }; });
    const a = await look();
    if (name !== '915x412') {
      if (a.shown) fail(`the sideways sign shows at ${name}`);
      await ctx.close();
      continue;
    }
    const SW = await page.evaluate(() => GW.CONFIG.layout.sideways);
    if (!a.shown) { fail('the sideways sign does not show at 915 x 412'); await ctx.close(); continue; }
    if (a.text !== SW.text) fail('the sign\'s words: ' + a.text);
    if (a.sign[0] < a.bar[0] || a.sign[1] < a.bar[1] || a.sign[2] > a.bar[2] || a.sign[3] > a.bar[3]) fail('the sign is not over the banner: ' + JSON.stringify(a));
    if (a.sign[2] > a.wallet[0] && a.sign[0] < a.wallet[2] && a.sign[3] > a.wallet[1] && a.sign[1] < a.wallet[3]) fail('the sign covers the cog counter: ' + JSON.stringify(a));
    for (const t of ['day', 'night']) {
      await page.evaluate(t => GW.theme.set(t), t);
      await page.waitForTimeout(200);
      await page.screenshot({ path: path.join(OUT, `2g-sign-915x412-${t}.png`) });
    }
    await page.evaluate(() => GW.theme.set('day'));
    await page.touchscreen.tap((a.sign[0] + a.sign[2]) / 2, (a.sign[1] + a.sign[3]) / 2);
    await page.waitForTimeout(150);
    const b = await look();
    if (b.shown) fail('a tap did not hide the sign');
    if (Math.abs(b.room - a.room) > 0.5) fail(`the sign moved the room (top ${a.room} with it, ${b.room} without)`);
    await page.evaluate(() => GW.sideways.place());
    if (await page.evaluate(() => GW.sideways.shown())) fail('the sign came back in the same visit');
    await ctx.close();
  }
  // The map viewer, the book, and the card on a page zoomed before they open.
  for (const [name, viewport] of [['915x412', { width: 915, height: 412 }], ['412x915', { width: 412, height: 915 }]]) {
    const ctx = await browser.newContext({ viewport, hasTouch: true, isMobile: true });
    const page = await ctx.newPage();
    page.on('pageerror', e => errors.push(`phone polish ${name} page error: ${e.message}`));
    await page.goto(URL + '?debug=1');
    await page.waitForTimeout(500);
    await page.evaluate(() => { GW.CONFIG.shipping.tutorial.pages.forEach(p => { GW.game.s.tutorial.seen[p.id] = true; }); GW.state.save = () => true; });
    await page.click('[data-view="shipping"]');
    await page.waitForTimeout(400);
    const cdp = await ctx.newCDPSession(page);
    await cdp.send('Emulation.setPageScaleFactor', { pageScaleFactor: 1.25 });
    await page.waitForTimeout(300);
    const vv = await page.evaluate(() => visualViewport.scale);
    if (Math.abs(vv - 1.25) > 1e-3) { fail(`${name}: the page did not zoom (${vv})`); await ctx.close(); continue; }
    const inView = sel => page.evaluate(q => { const b = document.querySelector(q).getBoundingClientRect(), v = visualViewport;
      return { r: [b.left, b.top, b.right, b.bottom].map(Math.round), v: [v.offsetLeft, v.offsetTop, v.offsetLeft + v.width, v.offsetTop + v.height].map(Math.round),
        ok: b.width > 0 && b.left >= v.offsetLeft - 1 && b.top >= v.offsetTop - 1 && b.right <= v.offsetLeft + v.width + 1 && b.bottom <= v.offsetTop + v.height + 1 }; }, sel);
    const open = async () => {
      const w = await inView('.ship-wallmap');
      if (w.ok) await page.touchscreen.tap((w.r[0] + w.r[2]) / 2, (w.r[1] + w.r[3]) / 2); else await page.evaluate(() => GW.regions.openMap());
      await page.waitForFunction(() => { const i = document.querySelector('.map-pic'); return i && i.complete && i.naturalWidth > 0; }, null, { timeout: 5000 }).catch(() => {});
      await page.waitForTimeout(150);
      return page.evaluate(() => GW.regions.mapOpen());
    };
    if (!await open()) { fail(`${name}: the map did not open on a zoomed page`); await ctx.close(); continue; }
    const btn = await inView('.map-close'), pic = await inView('.map-pic');
    if (!btn.ok) fail(`${name}: the close button is off the visible area: ${JSON.stringify(btn)}`);
    if (!pic.ok) fail(`${name}: the map is off the visible area: ${JSON.stringify(pic)}`);
    if (btn.r[2] - btn.r[0] < 30) fail(`${name}: the close button shrank to ${btn.r[2] - btn.r[0]} px`);
    if (name === '915x412') await page.screenshot({ path: path.join(OUT, '2g-map-zoomed-915x412.png') });
    await page.touchscreen.tap((btn.r[0] + btn.r[2]) / 2, (btn.r[1] + btn.r[3]) / 2);
    await page.waitForTimeout(100);
    if (await page.evaluate(() => GW.regions.mapOpen())) fail(`${name}: a tap on the close button did not close the zoomed map`);
    // The dark area: the middle of the widest strip beside or below the picture.
    await open();
    const p2 = await inView('.map-pic');
    const gaps = [[p2.v[0], p2.v[1], p2.r[0], p2.v[3]], [p2.r[2], p2.v[1], p2.v[2], p2.v[3]], [p2.v[0], p2.r[3], p2.v[2], p2.v[3]], [p2.v[0], p2.v[1], p2.v[2], p2.r[1]]];
    const g = gaps.sort((x, y) => Math.min(y[2] - y[0], y[3] - y[1]) - Math.min(x[2] - x[0], x[3] - x[1]))[0];
    const dark = [(g[0] + g[2]) / 2, (g[1] + g[3]) / 2];
    if (Math.min(g[2] - g[0], g[3] - g[1]) < 12) fail(`${name}: no dark area to tap: ${JSON.stringify(p2)}`);
    const v0 = await page.evaluate(() => GW.regions.mapView());
    await page.evaluate(([x, y]) => { const st = document.querySelector('.map-stage');
      const ev = (t, x, y) => st.dispatchEvent(new PointerEvent(t, { bubbles: true, pointerId: 5, pointerType: 'touch', clientX: x, clientY: y, isPrimary: true }));
      ev('pointerdown', x, y); for (let k = 1; k <= 6; k++) ev('pointermove', x + k * 8, y + k * 8); ev('pointerup', x + 48, y + 48); }, dark);
    if (!await page.evaluate(() => GW.regions.mapOpen())) fail(`${name}: a drag that started on the dark area closed the map`);
    const trip0 = await page.evaluate(() => GW.ship.tripState());
    await page.touchscreen.tap(dark[0], dark[1]);
    await page.waitForTimeout(150);
    if (await page.evaluate(() => GW.regions.mapOpen())) fail(`${name}: a tap on the dark area did not close the map (${dark})`);
    if (await page.evaluate(() => GW.ship.tripState()) !== trip0 || await page.evaluate(() => GW.game.s.paused)) fail(`${name}: the room heard the tap that closed the map`);
    // A tap on the picture itself keeps it open.
    await open();
    const p3 = await inView('.map-pic');
    await page.touchscreen.tap((p3.r[0] + p3.r[2]) / 2, (p3.r[1] + p3.r[3]) / 2);
    await page.waitForTimeout(100);
    if (!await page.evaluate(() => GW.regions.mapOpen())) fail(`${name}: a tap on the map picture closed it`);
    await page.keyboard.press('Escape');
    if (name === '412x915') {
      // The book and the unlock card, opened on the zoomed page, fit what the player can see, buttons and all.
      await page.evaluate(() => GW.tutorial.openBook());
      await page.waitForTimeout(300);
      const bk = await inView('.tut-view:not(.reg-view) .tut-page'), got = await inView('.tut-view:not(.reg-view) .tut-got');
      if (!bk.ok || !got.ok) fail(`the book on a zoomed page: ${JSON.stringify({ bk, got })}`);
      await page.waitForTimeout(450);
      await page.touchscreen.tap((got.r[0] + got.r[2]) / 2, (got.r[1] + got.r[3]) / 2);
      if (await page.evaluate(() => GW.tutorial.isOpen())) fail('"Got it!" did not close the book on a zoomed page');
      await page.evaluate(() => [...document.querySelectorAll('.debug-bar button')].find(b => b.textContent === GW.CONFIG.shipping.regions.debug.unlock).click());
      await page.waitForTimeout(400);
      const cd = await inView('.reg-page'), cg = await inView('.reg-view .tut-got');
      if (!cd.ok || !cg.ok) fail(`the unlock card on a zoomed page: ${JSON.stringify({ cd, cg })}`);
    }
    await ctx.close();
  }
  console.log('phone polish: sideways sign, zoomed map, book, and card ok');
}

// Sideways pages (2h).  At 915 x 412 on a touch screen with no zoom, a first How to Ship page (welcome, on a fresh
// save) and Gnohio's unlock card (with its rule page) are taller than the screen: a finger swipe on the page scrolls
// it until "Got it!" (or "Next ›") is on screen, and a tap on it works.  Every page in the book and each step of the
// card can be scrolled to its button there, and a mouse wheel scrolls a page too (915 x 412 without touch).  At
// 412 x 915 (touch) and 1280 x 800 no page and no card step scrolls, and each button sits inside its page, as at
// draft.108.  Screenshots of the welcome page and the card at 915 x 412, at the top and scrolled to the button.
async function sidewaysCheck(browser, errors) {
  const fail = m => errors.push('sideways pages: ' + m);
  // The page on screen: '.tut-view:not(.reg-view) .tut-page' (a How to Ship page) or '.reg-page' (the unlock card).
  const TUT = '.tut-view:not(.reg-view) .tut-page', CARD = '.reg-page';
  const measure = (page, sel) => page.evaluate(q => {
    const p = document.querySelector(q), b = p.querySelector('.tut-got'), r = p.getBoundingClientRect(), g = b.getBoundingClientRect(), cs = getComputedStyle(p);
    const inner = [r.top + parseFloat(cs.borderTopWidth), r.bottom - parseFloat(cs.borderBottomWidth)];
    return { panel: [r.left, r.top, r.right, r.bottom], inner, btn: [g.left, g.top, g.right, g.bottom], text: b.textContent,
      scroll: p.scrollTop, room: p.scrollHeight - p.clientHeight, vh: innerHeight, vw: innerWidth,
      btnShows: g.top >= inner[0] - 1 && g.bottom <= inner[1] + 1 && g.top >= 0 && g.bottom <= innerHeight + 1 && g.height > 10 };
  }, sel);
  // A finger swipe up on the page's left edge (clear of the centered button), from 70% to 30% of its visible height.
  const swipe = async (page, cdp, sel) => {
    const m = await measure(page, sel);
    const x = m.panel[0] + 40, top = Math.max(m.inner[0], 0), bot = Math.min(m.inner[1], m.vh), y0 = top + (bot - top) * 0.7, y1 = top + (bot - top) * 0.3;
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y: y0 }] });
    for (let k = 1; k <= 8; k++) { await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y: y0 + (y1 - y0) * k / 8 }] }); await page.waitForTimeout(16); }
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await page.waitForTimeout(250);
  };
  // Swipes until the button shows (at most 8); returns the last measure.
  const swipeToButton = async (page, cdp, sel) => {
    let m = await measure(page, sel);
    for (let k = 0; k < 8 && !m.btnShows; k++) { await swipe(page, cdp, sel); m = await measure(page, sel); }
    return m;
  };
  const tapButton = async (page, m) => { await page.waitForTimeout(450); await page.touchscreen.tap((m.btn[0] + m.btn[2]) / 2, (m.btn[1] + m.btn[3]) / 2); await page.waitForTimeout(150); };
  const start = async (ctx, query, seen) => {
    const page = await ctx.newPage();
    page.on('pageerror', e => errors.push(`sideways pages page error: ${e.message}`));
    await page.goto(URL + query);
    await page.waitForTimeout(500);
    await page.evaluate(seen => { GW.state.save = () => true; const T = GW.CONFIG.shipping.tutorial, s = GW.game.s; s.tutorial = { seen: {} };
      if (seen) T.pages.forEach(p => { if (!p.region || seen === 'all') s.tutorial.seen[p.id] = true; }); }, seen);
    await page.evaluate(() => { const F = GW.CONFIG.shipping.fakes; F.chance = 0; F.elfChance = 0; });
    await page.click('[data-view="shipping"]');
    await page.waitForTimeout(400);
    return page;
  };
  // Each page of the book and each step of the card at one size: can the button be brought on screen (scrolled to
  // the end), and does anything scroll?  { id: { room, reach } }.
  const everyPage = async (page) => {
    const out = {};
    await page.evaluate(() => GW.tutorial.openBook());
    await page.waitForTimeout(200);
    for (let k = 0; k < 12 && await page.evaluate(() => GW.tutorial.isOpen()); k++) {
      const id = await page.evaluate(() => GW.tutorial.current());
      const a = await measure(page, TUT);
      await page.evaluate(q => { const p = document.querySelector(q); p.scrollTop = p.scrollHeight; }, TUT);
      const b = await measure(page, TUT);
      out[id] = { room: a.room, reach: b.btnShows, top: a.scroll };
      await page.evaluate(q => { document.querySelector(q).scrollTop = 0; }, TUT);
      if (await page.evaluate(() => { const b = document.querySelector('.tut-view:not(.reg-view) .tut-step:last-child'); return !b || b.disabled; })) break;
      await page.keyboard.press('ArrowRight');
      await page.waitForTimeout(120);
    }
    await page.keyboard.press('Escape');
    return out;
  };
  const sideways = { width: 915, height: 412 };

  // 1. A first page by touch: the welcome page on a fresh save.
  {
    const ctx = await browser.newContext({ viewport: sideways, hasTouch: true, isMobile: true });
    const page = await start(ctx, '', null);
    const cdp = await ctx.newCDPSession(page);
    if (await page.evaluate(() => GW.tutorial.current()) !== 'welcome') fail('the welcome page did not show at 915 x 412');
    else {
      const a = await measure(page, TUT);
      if (a.scroll !== 0) fail(`the welcome page did not open at its top (${a.scroll})`);
      if (a.panel[1] < -1 || a.panel[3] > a.vh + 1) fail('the welcome page is taller than the screen: ' + JSON.stringify(a.panel));
      await page.screenshot({ path: path.join(OUT, '2h-page-915x412-top.png') });
      const b = await swipeToButton(page, cdp, TUT);
      if (!b.btnShows) fail(`swipes did not bring "Got it!" on screen (scrolled ${b.scroll} of ${b.room}): ` + JSON.stringify(b));
      if (a.room > 0 && b.scroll <= 0) fail('a swipe did not scroll the welcome page');
      await page.screenshot({ path: path.join(OUT, '2h-page-915x412-button.png') });
      if (a.room <= 0) console.log('sideways pages: note, the welcome page fits 915 x 412 without scrolling');
      if (b.btnShows) {
        await tapButton(page, b);
        if (await page.evaluate(() => GW.tutorial.current()) === 'welcome') fail('a tap on "Got it!" after scrolling did not close the welcome page');
        else if (!await page.evaluate(() => GW.tutorial.hasSeen('welcome'))) fail('the welcome page closed but is not seen');
      }
      var firstRoom = a.room;
    }
    // Every page of the book can be scrolled to its button.
    await page.evaluate(() => { const s = GW.game.s; GW.CONFIG.shipping.tutorial.pages.forEach(p => { s.tutorial.seen[p.id] = true; }); });
    const all = await everyPage(page);
    const ids = Object.keys(all);
    if (ids.length !== await page.evaluate(() => GW.CONFIG.shipping.tutorial.pages.length)) fail('the book did not step through every page: ' + ids.join());
    ids.filter(id => !all[id].reach || all[id].top !== 0).forEach(id => fail(`book page ${id} at 915 x 412: ` + JSON.stringify(all[id])));
    // The book opened on a page scrolled down reopens at its top.
    await ctx.close();
    var bookRooms = ids.map(id => all[id].room);
    var welcomeRoom = firstRoom;
  }

  // 2. Gnohio's unlock card by touch, every step to its button.
  {
    const ctx = await browser.newContext({ viewport: sideways, hasTouch: true, isMobile: true });
    const page = await start(ctx, '?debug=1', 'shifts');
    const cdp = await ctx.newCDPSession(page);
    await page.evaluate(() => [...document.querySelectorAll('.debug-bar button')].find(b => b.textContent === GW.CONFIG.shipping.regions.debug.unlock).click());
    await page.waitForTimeout(500);
    const cp = await page.evaluate(() => GW.regions.cardPage());
    if (!await page.evaluate(() => GW.regions.cardOpen()) || !cp) fail('Gnohio\'s card with its rule page did not show at 915 x 412: ' + JSON.stringify(cp));
    else {
      const steps = [];
      for (let k = 0; k < 3 && await page.evaluate(() => GW.regions.cardOpen()); k++) {
        const step = (await page.evaluate(() => GW.regions.cardPage())).step;
        const a = await measure(page, CARD);
        if (a.scroll !== 0) fail(`the card's ${step} step did not open at its top (${a.scroll})`);
        if (a.panel[1] < -1 || a.panel[3] > a.vh + 1) fail(`the card's ${step} step is taller than the screen: ` + JSON.stringify(a.panel));
        if (k === 0) await page.screenshot({ path: path.join(OUT, '2h-card-915x412-top.png') });
        const b = await swipeToButton(page, cdp, CARD);
        if (!b.btnShows) { fail(`swipes did not bring "${b.text}" on the card's ${step} step on screen: ` + JSON.stringify(b)); break; }
        if (a.room > 0 && b.scroll <= 0) fail(`a swipe did not scroll the card's ${step} step`);
        if (k === 0) await page.screenshot({ path: path.join(OUT, '2h-card-915x412-button.png') });
        steps.push(`${step} ${Math.round(a.room)} px${a.room > 0 ? ' scrolled' : ''} "${b.text}"`);
        await tapButton(page, b);
        const after = await page.evaluate(() => ({ open: GW.regions.cardOpen(), p: GW.regions.cardPage() }));
        if (after.open && after.p && after.p.step === step) { fail(`a tap on "${b.text}" after scrolling did nothing on the card's ${step} step`); break; }
      }
      if (await page.evaluate(() => GW.regions.cardOpen())) fail('Gnohio\'s card is still open after its buttons');
      if (!await page.evaluate(() => GW.tutorial.hasSeen('gnohio-warn'))) fail('Gnohio\'s rule page is not seen after the card');
      var cardSteps = steps.join(', ');
    }
    await ctx.close();
  }

  // 3. A mouse wheel scrolls a page (915 x 412, no touch).
  {
    const ctx = await browser.newContext({ viewport: sideways });
    const page = await start(ctx, '', null);
    const a = await measure(page, TUT);
    if (a.room > 0) {
      await page.mouse.move(a.panel[0] + 40, (Math.max(a.inner[0], 0) + Math.min(a.inner[1], a.vh)) / 2);
      for (let k = 0; k < 6; k++) { await page.mouse.wheel(0, 120); await page.waitForTimeout(80); }
      await page.waitForTimeout(250);
      const b = await measure(page, TUT);
      if (!b.btnShows) fail('the mouse wheel did not bring "Got it!" on screen: ' + JSON.stringify(b));
      else {
        await page.waitForTimeout(450);
        await page.mouse.click((b.btn[0] + b.btn[2]) / 2, (b.btn[1] + b.btn[3]) / 2);
        await page.waitForTimeout(150);
        if (await page.evaluate(() => GW.tutorial.current()) === 'welcome') fail('a click on "Got it!" after the wheel did not close the page');
      }
    }
    await ctx.close();
  }

  // 4. Upright and desktop: nothing scrolls, every button inside its page, and the buttons work as before.
  for (const [name, viewport, touch] of [['412x915', { width: 412, height: 915 }, true], ['1280x800', { width: 1280, height: 800 }, false]]) {
    const ctx = await browser.newContext({ viewport, hasTouch: touch, isMobile: touch });
    const page = await start(ctx, '?debug=1', 'all');
    const all = await everyPage(page);
    Object.keys(all).filter(id => all[id].room > 1 || !all[id].reach).forEach(id => fail(`book page ${id} at ${name} scrolls or hides its button: ` + JSON.stringify(all[id])));
    await page.evaluate(() => { delete GW.game.s.tutorial.seen['gnohio-warn']; });
    await page.evaluate(() => [...document.querySelectorAll('.debug-bar button')].find(b => b.textContent === GW.CONFIG.shipping.regions.debug.unlock).click());
    await page.waitForTimeout(500);
    for (let k = 0; k < 3 && await page.evaluate(() => GW.regions.cardOpen()); k++) {
      const step = (await page.evaluate(() => GW.regions.cardPage() || { step: 'card' })).step;
      const m = await measure(page, CARD);
      if (m.room > 1 || !m.btnShows) { fail(`the card's ${step} step at ${name} scrolls or hides its button: ` + JSON.stringify(m)); break; }
      await page.waitForTimeout(450);
      const c = [(m.btn[0] + m.btn[2]) / 2, (m.btn[1] + m.btn[3]) / 2];
      if (touch) await page.touchscreen.tap(c[0], c[1]); else await page.mouse.click(c[0], c[1]);
      await page.waitForTimeout(150);
    }
    if (await page.evaluate(() => GW.regions.cardOpen())) fail(`Gnohio's card at ${name} did not close from its buttons`);
    await ctx.close();
  }
  console.log(`sideways pages: 915 x 412 welcome ${Math.round(welcomeRoom || 0)} px to scroll, card ${cardSteps || '?'}; book pages ${(bookRooms || []).map(Math.round).join('/')} px, all reach "Got it!"; wheel ok; 412 x 915 and 1280 x 800 unchanged`);
}

// One pass: the basic run at one size (desktop 1400 x 900, or a 390 x 844 touch phone), then that size's checks in
// `group` (3f: each size's checks run as GROUPS, side by side, each on its own page after its own basic run; the
// basic run's screenshots come from the first).
// Producer lines (P1).  The Necromancer, Cloner, and Matryoshka x2 lines, at 1400 x 900 and at 390 x 844 on touch:
// each upgrade shows at its own count of its gnome and not one gnome before; with all twelve showing, every name and
// line stays inside its row (no sideways overflow, the price column clear of the text), and the lines per name and
// per description are printed beside the Wizard's; with each line bought that gnome type clicks 16 times as fast and
// the Tiny Gnome, Warrior, and Wizard do not change.  Screenshots: lines-desktop.png, lines-phone.png.
const LINES = { tinier: ['necro_polish', 'necro_arms', 'necro_night', 'necro_crew'],
  cloner: ['clone_vat', 'clone_double', 'clone_copy', 'clone_cloner'],
  matryoshka: ['matry_more', 'matry_thin', 'matry_nest', 'matry_all'] };
async function linesCheck(browser, errors) {
  const fail = m => errors.push('producer lines: ' + m);
  for (const [name, viewport, touch] of [['desktop', { width: 1400, height: 900 }, false], ['phone', { width: 390, height: 844 }, true]]) {
    const ctx = await browser.newContext({ viewport, hasTouch: touch, isMobile: touch });
    const page = await ctx.newPage();
    page.on('pageerror', e => fail(`${name} page error: ${e.message}`));
    await page.goto(URL + '?debug=1');
    await page.waitForTimeout(400);
    await page.evaluate(() => { GW.CONFIG.shipping.tutorial.pages.forEach(p => { GW.game.s.tutorial.seen[p.id] = true; }); });
    // Unlocks: one short of each count hides it, the count shows it.  revealed is cleared each try.
    const gates = await page.evaluate(LINES => {
      const s = GW.game.s, out = [];
      Object.keys(LINES).forEach(pid => LINES[pid].forEach(id => {
        const def = GW.CONFIG.oneTime.find(u => u.id === id), n = def.unlock.count;
        const seen = c => { s.revealed = {}; s.producers[pid] = c; return GW.econ.isVisible(s, 'oneTime', def); };
        if (seen(n - 1) || !seen(n)) out.push(`${id} at ${n - 1}: ${seen(n - 1)}, at ${n}: ${seen(n)}`);
        if (!def.mult || def.mult.producer !== pid || def.mult.x !== 2 || def.unlock.producer !== pid) out.push(`${id} is not a x2 on ${pid}`);
      }));
      s.revealed = {}; Object.keys(LINES).forEach(pid => { s.producers[pid] = 0; });
      return out;
    }, LINES);
    gates.forEach(g => fail(`${name}: unlock wrong, ${g}`));
    // All twelve showing (50 of each, cogs short of every price so nothing is ready), the Wizard's line beside them.
    await page.evaluate(() => {
      const s = GW.game.s; s.cogs = 1; s.cogsSeen = 1e7;
      ['tiny', 'tinier', 'warrior', 'cloner', 'matryoshka', 'wizard'].forEach(p => { s.producers[p] = 50; });
    });
    await page.waitForTimeout(700);
    const rows = await page.evaluate(ids => [...document.querySelectorAll('#shop .shop-row')].map(r => {
      const nm = r.querySelector('.shop-name'), ds = r.querySelector('.shop-desc'), left = r.querySelector('.shop-left'), right = r.querySelector('.shop-right');
      const lines = e => { const g = document.createRange(); g.selectNodeContents(e); return new Set([...g.getClientRects()].map(b => Math.round(b.top))).size; };
      return { name: nm.textContent, mine: ids.includes(nm.textContent), wiz: /Wizards x2/.test(ds.textContent), hidden: r.hidden,
        over: [nm, ds, left].some(e => e.scrollWidth > e.clientWidth + 1) || r.scrollWidth > r.clientWidth + 1,
        clash: left.getBoundingClientRect().right > right.getBoundingClientRect().left + 1,
        nameLines: lines(nm), descLines: lines(ds) };
    }), Object.values(LINES).flat().map(id => GW_NAMES[id]));
    const mine = rows.filter(r => r.mine), wiz = rows.filter(r => r.wiz);
    if (mine.length !== 12 || mine.some(r => r.hidden)) fail(`${name}: ${mine.filter(r => !r.hidden).length} of 12 new upgrades showing at 50 owned`);
    mine.concat(wiz).filter(r => r.over || r.clash).forEach(r => fail(`${name}: "${r.name}" does not fit its row (${r.over ? 'overflow' : 'runs into the price'})`));
    const fmtRows = list => list.map(r => `${r.name} ${r.nameLines}/${r.descLines}`).join('; ');
    console.log(`lines (${name}): lines per name/description, new: ${fmtRows(mine)}`);
    console.log(`lines (${name}): Wizard: ${fmtRows(wiz)}`);
    await page.evaluate(() => { const r = [...document.querySelectorAll('#shop .shop-row')].find(x => x.querySelector('.shop-name').textContent === 'Bone Polish'); r.scrollIntoView({ block: 'start' }); });
    await page.waitForTimeout(300);
    await page.screenshot({ path: path.join(OUT, `lines-${name}.png`) });
    // x16 on each gnome type with its line, and nothing else moves.
    const mult = await page.evaluate(LINES => {
      const s = GW.game.s, keep = ['tiny', 'warrior', 'wizard'], out = [];
      s.cogs = 1e13;
      const r0 = GW.econ.rates(s);
      Object.keys(LINES).forEach(pid => {
        const before = GW.econ.rates(s);
        LINES[pid].forEach(id => { if (!GW.econ.buy(s, 'oneTime', id)) out.push(`could not buy ${id}`); });
        const after = GW.econ.rates(s);
        if (Math.abs(after[pid] / before[pid] - 16) > 1e-9) out.push(`${pid} x${(after[pid] / before[pid]).toFixed(3)}, wanted x16`);
        Object.keys(LINES).filter(o => o !== pid).forEach(o => { if (after[o] !== before[o]) out.push(`${pid}'s line moved ${o}`); });
      });
      const r1 = GW.econ.rates(s);
      keep.forEach(k => { if (r1[k] !== r0[k]) out.push(`${k} moved ${r0[k]} -> ${r1[k]}`); });
      return out;
    }, LINES);
    mult.forEach(m => fail(`${name}: ${m}`));
    await page.waitForTimeout(500);
    const left = await page.evaluate(ids => [...document.querySelectorAll('#shop .shop-row')].filter(r => !r.hidden && ids.includes(r.querySelector('.shop-name').textContent)).length,
      Object.values(LINES).flat().map(id => GW_NAMES[id]));
    if (left) fail(`${name}: ${left} bought line upgrades still in the shop`);
    await page.evaluate(() => { localStorage.clear(); });
    await ctx.close();
  }
  console.log('lines: unlock at 5/15/30/50 and not before, all twelve fit their rows beside the Wizard\'s, each line x16 on its gnome only, bought ones leave the shop');
}
const GW_NAMES = (() => { const src = fs.readFileSync(path.join(ROOT, 'js/config.js'), 'utf8'), out = {};
  Object.values(LINES).flat().forEach(id => { const m = src.match(new RegExp(`id: '${id}',\\s*name: '([^']+)'`)); out[id] = m && m[1]; });
  return out; })();

// The Gnome Engineer (P2), at 1400 x 900 and at 390 x 844 on touch, served over http so his loop takes the game's
// real path (a blob URL per showing; from disk the game falls back to the plain file, which the main passes cover).
// He hides below 12.5M cogs seen and shows at it with his name, line, price, and badge.  One bought: slot 7 shows
// him with no Help Wanted sign, his plate reads "Engineer ×1", and the loop picture is the one showing.  Back from
// The Machine the loop starts over (the part matches his rest still in pixels, and a moment 2.5 s in does not);
// paused the rest still shows, unpaused the loop again; with the Calm switch on the loop never shows and both stills
// do within a few seconds.  His four x2 upgrades show at 5/15/30/50 and not one before, and all four make Engineers
// exactly x16 with every other gnome type unchanged.  The Stats row counts his clicks, a save from before P2 loads
// with 0 Engineers, and every Shop Floor plate's text fits its plate at the longest counts (the smallest font is
// printed).  Screenshots: engineer-floor-, engineer-shop- (desktop and phone), engineer-calm-phone.png.
const ENG_LINE = ['eng_gaskets', 'eng_glass', 'eng_rag', 'eng_whistle'];
function serveRoot() {
  const http = require('http');
  const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png',
    '.svg': 'image/svg+xml', '.mp3': 'audio/mpeg', '.json': 'application/json', '.jpg': 'image/jpeg', '.woff2': 'font/woff2' };
  const srv = http.createServer((q, r) => {
    const f = path.join(ROOT, decodeURIComponent(q.url.split(/[?#]/)[0]));
    if (!f.startsWith(ROOT)) { r.writeHead(403); r.end(); return; }
    fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': types[path.extname(f)] || 'application/octet-stream' }); r.end(d); });
  });
  return new Promise(res => srv.listen(0, '127.0.0.1', () => res(srv)));
}
async function engineerCheck(browser, errors) {
  const fail = m => errors.push('engineer: ' + m);
  const srv = await serveRoot(), BASE = `http://127.0.0.1:${srv.address().port}/index.html`;
  try {
    for (const [name, viewport, touch] of [['desktop', { width: 1400, height: 900 }, false], ['phone', { width: 390, height: 844 }, true]]) {
      const ctx = await browser.newContext({ viewport, hasTouch: touch, isMobile: touch });
      const page = await ctx.newPage();
      page.on('pageerror', e => fail(`${name} page error: ${e.message}`));
      page.on('console', m => { if (m.type() === 'error') fail(`${name} console: ${m.text()}`); });
      await page.goto(BASE + '?debug=1');
      await page.waitForTimeout(500);
      await page.evaluate(() => { GW.CONFIG.shipping.tutorial.pages.forEach(p => { GW.game.s.tutorial.seen[p.id] = true; }); });
      const st = () => page.evaluate(() => {   // which of his pictures shows (opacity 1, in the part)
        const wrap = document.querySelectorAll('#floor .station')[7].querySelector('.part');
        if (!wrap) return { none: true, hiring: document.querySelectorAll('#floor .station')[7].classList.contains('hiring') };
        const on = c => { const i = wrap.querySelector(c); return !!i && getComputedStyle(i).opacity === '1'; };
        return { loop: on('.f-loop'), rest: on('.f-static'), act: on('.f-action'), src: (wrap.querySelector('.f-loop') || {}).src || '' };
      });
      const shown = o => ['loop', 'rest', 'act'].filter(k => o[k]).join('+') || 'nothing';
      const waitFor = async (fn, ms) => { const t = Date.now(); for (;;) { const o = await st(); if (fn(o)) return o; if (Date.now() - t > ms) return o; await page.waitForTimeout(25); } };

      // The shop: hidden one cog short of 12.5M seen, shown at it.
      const shop = await page.evaluate(() => {
        const s = GW.game.s, def = GW.CONFIG.producers.find(p => p.id === 'engineer'), out = {};
        s.revealed = {}; s.cogsSeen = 12499999; s.cogs = 0; out.before = GW.econ.isVisible(s, 'producer', def);
        s.revealed = {}; s.cogsSeen = 12500000; out.at = GW.econ.isVisible(s, 'producer', def);
        GW.ui.updateShop(s);
        const row = [...document.querySelectorAll('#shop .shop-row')].find(r => r.querySelector('.shop-name').textContent === 'Gnome Engineer');
        if (!row) return out;
        const ic = row.querySelector('.shop-icon');
        Object.assign(out, { hidden: row.hidden, desc: row.querySelector('.shop-desc').textContent, cost: row.querySelector('.shop-cost').textContent,
          icon: ic && ic.src.split('/').pop(), iconOk: !!ic && ic.complete && ic.naturalWidth === 192 });
        row.scrollIntoView({ block: 'center' });
        return out;
      });
      if (shop.before) fail(`${name}: in the shop below 12.5M cogs seen`);
      if (!shop.at || shop.hidden !== false) fail(`${name}: not in the shop at 12.5M cogs seen`);
      if (shop.desc !== 'Taps the gauge, turns the wheel, wipes his brow.') fail(`${name}: shop line reads "${shop.desc}"`);
      if (!/20\.0M$/.test(shop.cost || '')) fail(`${name}: price reads "${shop.cost}"`);
      if (shop.icon !== 'icon_engineer.webp' || !shop.iconOk) fail(`${name}: badge ${shop.icon} (loaded at 192: ${shop.iconOk})`);
      await page.waitForTimeout(300);

      // One bought: slot 7, no Help Wanted, his plate, the loop showing.
      await page.evaluate(() => { const s = GW.game.s; s.cogs = 2e7; GW.econ.buy(s, 'producer', 'engineer'); });
      await page.click('[data-view="floor"]');
      let o = await waitFor(x => x.loop, 3000);
      const plate = await page.evaluate(() => document.querySelectorAll('#floor .plate')[7].textContent);
      if (o.none || o.hiring) fail(`${name}: slot 7 shows ${o.hiring ? 'Help Wanted' : 'nothing'} with one Engineer`);
      if (plate !== 'Engineer ×1') fail(`${name}: plate reads "${plate}"`);
      if (shown(o) !== 'loop') fail(`${name}: on the floor ${shown(o)} shows, wanted the loop`);
      if (!/^blob:/.test(o.src)) fail(`${name}: the loop is not a blob URL over http (${o.src})`);

      // Starts over: away to The Machine and back, the part matches his rest still; 2.5 s in it does not.
      const part = page.locator('#floor .station >> nth=7').locator('.part');
      const firstSrc = o.src;
      await page.waitForTimeout(1500);
      await page.click('[data-view="machine"]');
      await page.waitForTimeout(400);
      o = await st();
      if (o.loop) fail(`${name}: the loop still shows on The Machine`);
      await page.click('[data-view="floor"]');
      o = await waitFor(x => x.loop, 3000);
      const restart = await part.screenshot();
      if (o.src === firstSrc) fail(`${name}: back on the floor the loop kept its old picture`);
      await page.waitForTimeout(2400);
      const mid = await part.screenshot();
      await page.click('#pauseBtn');
      await page.waitForTimeout(300);
      o = await st();
      if (shown(o) !== 'rest') fail(`${name}: paused ${shown(o)} shows, wanted the rest still`);
      await page.evaluate(() => { document.getElementById('pauseOverlay').style.visibility = 'hidden'; });
      const rest = await part.screenshot();
      await page.evaluate(() => { document.getElementById('pauseOverlay').style.visibility = ''; });
      const d = await page.evaluate(async shots => {
        const load = b => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.src = 'data:image/png;base64,' + b; });
        const [a, b, c] = await Promise.all(shots.map(load));
        const px = i => { const cv = document.createElement('canvas'); cv.width = c.width; cv.height = c.height; const x = cv.getContext('2d'); x.drawImage(i, 0, 0); return x.getImageData(0, 0, c.width, c.height).data; };
        const R = px(c), diff = i => { const D = px(i); let n = 0; for (let k = 0; k < D.length; k += 4) n += Math.abs(D[k] - R[k]) + Math.abs(D[k + 1] - R[k + 1]) + Math.abs(D[k + 2] - R[k + 2]); return n / (D.length / 4) / 3; };
        return { restart: diff(a), mid: diff(b) };
      }, [restart, mid, rest].map(b => b.toString('base64')));
      if (!(d.restart < 4 && d.mid > d.restart * 3)) fail(`${name}: the loop did not start over from its first frame (mean difference from the rest still: at the start ${d.restart.toFixed(2)}, 2.5 s in ${d.mid.toFixed(2)})`);
      await page.click('#resumeBtn');
      o = await waitFor(x => x.loop, 3000);
      if (shown(o) !== 'loop') fail(`${name}: unpaused ${shown(o)} shows, wanted the loop`);

      // Calm: the loop never shows, and both stills do within a few seconds.
      await page.evaluate(() => GW.motion.set(true));
      await page.waitForTimeout(150);   // the next frame takes the loop down
      const seen = new Set();
      for (let t = Date.now(); Date.now() - t < 6000;) { const x = await st(); seen.add(shown(x)); await page.waitForTimeout(60); }
      if ([...seen].some(k => k.includes('loop'))) fail(`${name}: under Calm the loop showed`);
      if (!seen.has('rest') || !seen.has('act')) fail(`${name}: under Calm only ${[...seen].join(', ')} showed in 6 s`);
      if ([...seen].some(k => k !== 'rest' && k !== 'act')) fail(`${name}: under Calm ${[...seen].join(', ')} showed (one picture at a time)`);
      if (name === 'phone') {
        await page.evaluate(() => { const s = GW.game.s; s.cogs = 1e15; s.cogsSeen = 1e15; s.mega.owned = true; GW.CONFIG.producers.forEach(p => { if (!s.producers[p.id]) GW.econ.buy(s, 'producer', p.id); }); });
        await page.waitForTimeout(800);
        o = await waitFor(x => x.act, 4000);
        await page.screenshot({ path: path.join(OUT, 'engineer-calm-phone.png') });
      }
      await page.evaluate(() => GW.motion.set(false));
      o = await waitFor(x => x.loop, 3000);
      if (shown(o) !== 'loop') fail(`${name}: Calm off, ${shown(o)} shows, wanted the loop`);

      // His line: each shows at its count and not one before; all four x16 on Engineers only.
      const gates = await page.evaluate(ids => {
        const s = GW.game.s, out = [], keep = s.producers.engineer;
        ids.forEach(id => {
          const def = GW.CONFIG.oneTime.find(u => u.id === id), n = def.unlock.count;
          const seen = c => { s.revealed = {}; s.producers.engineer = c; return GW.econ.isVisible(s, 'oneTime', def); };
          if (seen(n - 1) || !seen(n)) out.push(`${id} at ${n - 1}: ${seen(n - 1)}, at ${n}: ${seen(n)}`);
          if (!def.mult || def.mult.producer !== 'engineer' || def.mult.x !== 2 || def.unlock.producer !== 'engineer') out.push(`${id} is not a x2 on engineer`);
        });
        s.revealed = {}; s.producers.engineer = keep;
        return out;
      }, ENG_LINE);
      gates.forEach(g => fail(`${name}: unlock wrong, ${g}`));
      const mult = await page.evaluate(ids => {
        const s = GW.game.s, out = [];
        s.cogs = 1e13; s.producers.engineer = 50; s.oneTime.wiz_not_cog = true;
        const before = GW.econ.rates(s);
        ids.forEach(id => { if (!GW.econ.buy(s, 'oneTime', id)) out.push(`could not buy ${id}`); });
        const after = GW.econ.rates(s);
        if (Math.abs(after.engineer / before.engineer - 16) > 1e-9) out.push(`engineer x${(after.engineer / before.engineer).toFixed(3)}, wanted x16`);
        Object.keys(before).filter(k => k !== 'engineer' && k !== 'total').forEach(k => { if (after[k] !== before[k]) out.push(`${k} moved ${before[k]} -> ${after[k]}`); });
        return out;
      }, ENG_LINE);
      mult.forEach(m => fail(`${name}: ${m}`));

      // Stats: his clicks count, and the row shows them.
      const c0 = await page.evaluate(() => GW.game.s.clicks.engineer);
      await page.waitForTimeout(800);
      const stats = await page.evaluate(() => {
        document.querySelector('[data-tab="stats"]').click();
        const s = GW.game.s, row = [...document.querySelectorAll('#stats tr')].find(r => r.cells[0] && r.cells[0].textContent === 'Gnome Engineers');
        const prev = row && row.previousElementSibling;
        const out = { n: s.clicks.engineer, row: row ? row.cells[1].textContent : null, after: prev && prev.cells[0].textContent };
        document.querySelector('[data-tab="shop"]').click();
        return out;
      });
      if (!(stats.n > c0)) fail(`${name}: Engineer clicks did not grow (${c0} -> ${stats.n})`);
      if (!stats.row || stats.row === '0') fail(`${name}: Stats row "Gnome Engineers" reads ${stats.row}`);
      if (stats.after !== 'Gnome Wizards') fail(`${name}: the Stats row comes after "${stats.after}", wanted the Wizards`);

      // Plates: the longest each type can show fit, on this layout.
      const plates = await page.evaluate(() => {
        const s = GW.game.s, keep = JSON.parse(JSON.stringify(s.producers)), out = { bad: [], min: 99, minText: '', at: [] };
        const ids = GW.CONFIG.producers.map(p => p.id);
        s.mega.owned = true;
        [1, 55, 100, 999, 1000, 55500, 100000, 999000].forEach(n => {
          ids.forEach(id => { s.producers[id] = n; });
          GW.ui.updateFloor(s);
          let m = 99, mt = '';
          document.querySelectorAll('#floor .plate').forEach(p => {
            const r = document.createRange(); r.selectNodeContents(p);
            const need = r.getBoundingClientRect().width, room = p.getBoundingClientRect().width, px = parseFloat(getComputedStyle(p).fontSize);
            if (need > room + 0.5) out.bad.push(`"${p.textContent}" ${need.toFixed(1)} px in ${room.toFixed(1)} px`);
            if (px < out.min) { out.min = px; out.minText = p.textContent; }
            if (px < m) { m = px; mt = p.textContent; }
          });
          out.at.push(`${mt} ${m.toFixed(1)}`);
        });
        Object.assign(s.producers, keep); GW.ui.updateFloor(s);
        return out;
      });
      plates.bad.forEach(b => fail(`${name}: plate clips ${b}`));
      console.log(`engineer (${name}): smallest plate font ${plates.min.toFixed(1)} px ("${plates.minText}"); smallest per count (px): ${plates.at.join(', ')}`);

      // Screenshots: the floor with every gnome type and the Megagnome, and his shop row with his line.
      await page.evaluate(() => { const s = GW.game.s; s.mega.owned = true; GW.CONFIG.producers.forEach(p => { s.producers[p.id] = Math.max(s.producers[p.id], 12); }); s.producers.engineer = 100; });
      await page.waitForTimeout(1200);
      await page.screenshot({ path: path.join(OUT, `engineer-floor-${name}.png`) });
      await page.evaluate(ids => {
        const s = GW.game.s; ids.forEach(id => { delete s.oneTime[id]; }); s.cogs = 1e8; s.producers.engineer = 50; GW.ui.updateShop(s);
        const row = [...document.querySelectorAll('#shop .shop-row')].find(r => r.querySelector('.shop-name').textContent === 'Gnome Engineer');
        row.scrollIntoView({ block: 'start' });
      }, ENG_LINE);
      await page.click('[data-view="machine"]');
      await page.waitForTimeout(800);
      // From his shop row to the last of his line: every other row steps out of the way for the shot (a class the
      // shop's own updates leave alone), in the page's own coordinates.
      const clip = await page.evaluate(() => {
        const rows = [...document.querySelectorAll('#shop .shop-row')], mine = r => { const n = r.querySelector('.shop-name').textContent, d = r.querySelector('.shop-desc').textContent; return n === 'Gnome Engineer' || /Engineers x2/.test(d); };
        const css = document.createElement('style'); css.id = 'shotCss'; css.textContent = '#shop .shop-row.shot-out { display: none !important; }'; document.head.appendChild(css);
        rows.forEach(r => { if (!mine(r)) r.classList.add('shot-out'); });
        const own = rows.filter(r => !r.hidden && mine(r));
        own[0].scrollIntoView({ block: 'start' });
        const a = own[0].getBoundingClientRect(), b = own[own.length - 1].getBoundingClientRect();
        return { x: Math.max(0, a.left - 8) + scrollX, y: Math.max(0, a.top - 40) + scrollY, width: a.width + 16, height: b.bottom - a.top + 48 };
      });
      await page.waitForTimeout(300);
      await page.screenshot({ path: path.join(OUT, `engineer-shop-${name}.png`), clip, fullPage: true });
      await page.evaluate(() => { document.querySelectorAll('#shop .shot-out').forEach(r => r.classList.remove('shot-out')); document.getElementById('shotCss').remove(); });
      const lineRows = await page.evaluate(() => [...document.querySelectorAll('#shop .shop-row')].filter(r => !r.hidden && /Engineers x2/.test(r.querySelector('.shop-desc').textContent)).length);
      if (lineRows !== 4) fail(`${name}: ${lineRows} of his 4 upgrades in the shop at 50 owned`);

      // A save from before P2 (no engineer keys) loads with 0 Engineers and no errors.
      await page.evaluate(() => {
        const s = JSON.parse(JSON.stringify(GW.game.s));
        delete s.producers.engineer; delete s.clicks.engineer; ['eng_gaskets', 'eng_glass', 'eng_rag', 'eng_whistle'].forEach(id => delete s.oneTime[id]);
        Object.keys(s.revealed).filter(k => /engineer|eng_/.test(k)).forEach(k => delete s.revealed[k]);
        localStorage.setItem(GW.CONFIG.saveKey, JSON.stringify(s));
        window.onbeforeunload = null;
      });
      const p2 = await ctx.newPage();
      p2.on('pageerror', e => fail(`${name} old save page error: ${e.message}`));
      await p2.goto(BASE);
      await p2.waitForTimeout(600);
      const old = await p2.evaluate(() => ({ n: GW.game.s.producers.engineer, c: GW.game.s.clicks.engineer }));
      if (old.n !== 0 || old.c !== 0) fail(`${name}: a save from before P2 loads with engineer ${JSON.stringify(old)}`);
      await p2.evaluate(() => { localStorage.clear(); });
      await ctx.close();
    }
  } finally { srv.close(); }
  console.log('engineer: shop at 12.5M and not before, slot 7 and his plate, the loop shows and starts over, paused rest, Calm stills only, line at 5/15/30/50 x16 on Engineers only, Stats row, old save, plates fit');
}

// Bortho (P4), at 1400 x 900 and 390 x 844 on touch, over http like engineerCheck (his loop takes the blob path and
// his sound files decode).  He hides below 32B cogs seen and shows at it with his name, line, price, and badge.  One
// bought: slot 10 shows him, his plate reads "Bortho ×1", the loop shows and starts over from its first frame back from
// The Machine; paused the rest still, Calm only the two stills.  His key and clunk are asked for at their moments while
// the loop shows (and on the Calm beat's clock), never paused.  His x2 line shows at 5/15/30/50 and not one before, and
// gives exactly x16 on Borthos only.  The Stats row follows the Engineers', a save from before P4 loads with 0 Borthos,
// every plate fits at counts 1 to 999K.  The cabinet: its tap area (reported; 44 px on the phone, clear of other
// stations and plates), a real tap floats "It's working ok!" (44 px or taller), rattles, and puffs, makes no gear tap,
// a second tap restarts the words (one copy), and under Calm only the words.  Screenshots: bortho-floor-, bortho-cabinet-
// (desktop and phone, the area outlined on the cabinet shot), bortho-shop-desktop.png.
const BORTHO_LINE = ['bortho_oil', 'bortho_spring', 'bortho_cogs', 'bortho_key'];
async function borthoCheck(browser, errors) {
  const fail = m => errors.push('bortho: ' + m);
  const srv = await serveRoot(), BASE = `http://127.0.0.1:${srv.address().port}/index.html`;
  const sizes = [];
  try {
    for (const [name, viewport, touch] of [['desktop', { width: 1400, height: 900 }, false], ['phone', { width: 390, height: 844 }, true]]) {
      const ctx = await browser.newContext({ viewport, hasTouch: touch, isMobile: touch });
      const page = await ctx.newPage();
      page.on('pageerror', e => fail(`${name} page error: ${e.message}`));
      page.on('console', m => { if (m.type() === 'error') fail(`${name} console: ${m.text()}`); });
      await page.goto(BASE + '?debug=1');
      await page.waitForTimeout(500);
      await page.evaluate(() => { GW.CONFIG.shipping.tutorial.pages.forEach(p => { GW.game.s.tutorial.seen[p.id] = true; }); });
      const SLOT = await page.evaluate(() => GW.CONFIG.floor.stations.bortho.slot);
      if (SLOT !== 10) fail(`${name}: his slot is ${SLOT}, wanted 10`);
      const st = () => page.evaluate(slot => {
        const wrap = document.querySelectorAll('#floor .station')[slot].querySelector('.part');
        if (!wrap) return { none: true, hiring: document.querySelectorAll('#floor .station')[slot].classList.contains('hiring') };
        const on = c => { const i = wrap.querySelector(c); return !!i && getComputedStyle(i).opacity === '1'; };
        return { loop: on('.f-loop'), rest: on('.f-static'), act: on('.f-action'), src: (wrap.querySelector('.f-loop') || {}).src || '',
          img: (wrap.querySelector('.f-static') || {}).src || '', hat: !!wrap.querySelector('.f-hat') };
      }, SLOT);
      const shown = o => ['loop', 'rest', 'act'].filter(k => o[k]).join('+') || 'nothing';
      const waitFor = async (fn, ms) => { const t = Date.now(); for (;;) { const o = await st(); if (fn(o)) return o; if (Date.now() - t > ms) return o; await page.waitForTimeout(25); } };

      // The shop: hidden one cog short of 32B seen, shown at it.
      const shop = await page.evaluate(() => {
        const s = GW.game.s, def = GW.CONFIG.producers.find(p => p.id === 'bortho'), out = {};
        s.revealed = {}; s.cogsSeen = 31999999999; s.cogs = 0; out.before = GW.econ.isVisible(s, 'producer', def);
        s.revealed = {}; s.cogsSeen = 32000000000; out.at = GW.econ.isVisible(s, 'producer', def);
        GW.ui.updateShop(s);
        const row = [...document.querySelectorAll('#shop .shop-row')].find(r => r.querySelector('.shop-name').textContent === 'Bortho');
        if (!row) return out;
        const ic = row.querySelector('.shop-icon');
        Object.assign(out, { hidden: row.hidden, desc: row.querySelector('.shop-desc').textContent, cost: row.querySelector('.shop-cost').textContent,
          icon: ic && ic.src.split('/').pop(), iconOk: !!ic && ic.complete && ic.naturalWidth > 0 });
        return out;
      });
      if (shop.before) fail(`${name}: in the shop below 32B cogs seen`);
      if (!shop.at || shop.hidden !== false) fail(`${name}: not in the shop at 32B cogs seen`);
      if (shop.desc !== "Wind him up and he's Wackelwerk.") fail(`${name}: shop line reads "${shop.desc}"`);
      if (!/51\.0B$/.test(shop.cost || '')) fail(`${name}: price reads "${shop.cost}"`);
      if (shop.icon !== 'icon_bortho.webp' || !shop.iconOk) fail(`${name}: badge ${shop.icon} (loaded: ${shop.iconOk})`);
      await page.waitForTimeout(300);

      // One bought: slot 10, his plate, the loop showing, no hat.
      await page.evaluate(() => { const s = GW.game.s; s.cogs = 51e9; GW.econ.buy(s, 'producer', 'bortho'); });
      await page.click('[data-view="floor"]');
      let o = await waitFor(x => x.loop, 3000);
      const plate = await page.evaluate(slot => document.querySelectorAll('#floor .plate')[slot].textContent, SLOT);
      if (o.none || o.hiring) fail(`${name}: slot 10 shows ${o.hiring ? 'Help Wanted' : 'nothing'} with one Bortho`);
      if (plate !== 'Bortho ×1') fail(`${name}: plate reads "${plate}"`);
      if (shown(o) !== 'loop') fail(`${name}: on the floor ${shown(o)} shows, wanted the loop`);
      if (!/^blob:/.test(o.src)) fail(`${name}: the loop is not a blob URL over http (${o.src})`);
      if (!/bortho_static\.webp$/.test(o.img)) fail(`${name}: his rest still is ${o.img}`);
      if (o.hat) fail(`${name}: Bortho wears a hat`);

      // His sounds while the loop shows: a real tap first (the gear) so the browser allows sound; then count the asks.
      const asks = () => page.evaluate(() => { const a = GW.sfx.chatterCounts(); return { key: a.asks['bortho:key.mp3'] || 0, clunk: a.asks['bortho:clunk.mp3'] || 0,
        pkey: a.plays['bortho:key.mp3'] || 0, pclunk: a.plays['bortho:clunk.mp3'] || 0 }; });
      await page.click('[data-view="machine"]');
      await page.waitForTimeout(200);
      const gear = await page.evaluate(() => { const r = document.getElementById('machine').getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height * 0.45 }; });
      if (touch) await page.touchscreen.tap(gear.x, gear.y); else await page.mouse.click(gear.x, gear.y);
      await page.click('[data-view="floor"]');
      o = await waitFor(x => x.loop, 3000);
      const s0 = await asks();
      await page.waitForTimeout(3500 * 2 + 200);
      const s1 = await asks();
      if (s1.key - s0.key < 7 || s1.key - s0.key > 9) fail(`${name}: ${s1.key - s0.key} key clicks asked for in two passes, wanted 8`);
      if (s1.clunk - s0.clunk < 2 || s1.clunk - s0.clunk > 3) fail(`${name}: ${s1.clunk - s0.clunk} clunks asked for in two passes, wanted 2`);
      console.log(`bortho (${name}): sounds in two passes, asked key ${s1.key - s0.key}, clunk ${s1.clunk - s0.clunk}; played (budget and decoding) key ${s1.pkey - s0.pkey}, clunk ${s1.pclunk - s0.pclunk}`);

      // Starts over: away to The Machine and back, the part matches his rest still; 1.2 s in (the cog lift) it does not.
      const part = page.locator(`#floor .station >> nth=${SLOT}`).locator('.part');
      const firstSrc = o.src;
      await page.click('[data-view="machine"]');
      await page.waitForTimeout(400);
      o = await st();
      if (o.loop) fail(`${name}: the loop still shows on The Machine`);
      const a0 = await asks();
      await page.waitForTimeout(1200);
      const a1 = await asks();
      if (a1.key !== a0.key || a1.clunk !== a0.clunk) fail(`${name}: his sounds were asked for on The Machine`);
      await page.click('[data-view="floor"]');
      o = await waitFor(x => x.loop, 3000);
      const restart = await part.screenshot();
      if (o.src === firstSrc) fail(`${name}: back on the floor the loop kept its old picture`);
      // Most of his box is the cabinet, which never moves, so only his side of the box is compared, at four moments in
      // (the key, the lift, the toss, the arm spin); the largest counts.
      const mids = [];
      for (const wait of [450, 600, 500, 600]) { await page.waitForTimeout(wait); mids.push(await part.screenshot()); }
      await page.click('#pauseBtn');
      await page.waitForTimeout(300);
      o = await st();
      if (shown(o) !== 'rest') fail(`${name}: paused ${shown(o)} shows, wanted the rest still`);
      const p0 = await asks();
      await page.evaluate(() => { document.getElementById('pauseOverlay').style.visibility = 'hidden'; });
      const rest = await part.screenshot();
      await page.evaluate(() => { document.getElementById('pauseOverlay').style.visibility = ''; });
      const d = await page.evaluate(async shots => {
        const load = b => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.src = 'data:image/png;base64,' + b; });
        const imgs = await Promise.all(shots.map(load)), c = imgs.pop(), a = imgs.shift();
        const px = i => { const cv = document.createElement('canvas'); cv.width = c.width; cv.height = c.height; const x = cv.getContext('2d'); x.drawImage(i, 0, 0); return x.getImageData(0, 0, c.width, c.height).data; };
        // Only his side of the box (left of the cabinet, CONFIG cabinet.x), where everything moves.
        const W = c.width, cut = Math.round(W * GW.CONFIG.floor.stations.bortho.cabinet.x);
        const R = px(c), diff = i => { const D = px(i); let n = 0, m = 0; for (let k = 0; k < D.length; k += 4) { if ((k / 4) % W >= cut) continue; m++; n += Math.abs(D[k] - R[k]) + Math.abs(D[k + 1] - R[k + 1]) + Math.abs(D[k + 2] - R[k + 2]); } return n / m / 3; };
        const mids = imgs.map(diff);
        return { restart: diff(a), mid: Math.max(...mids), mids };
      }, [restart, ...mids, rest].map(b => b.toString('base64')));
      console.log(`bortho (${name}): start-over, mean difference from the rest still: at the start ${d.restart.toFixed(2)}, later ${d.mids.map(x => x.toFixed(2)).join(', ')}`);
      if (!(d.restart < 4 && d.mid > d.restart * 3)) fail(`${name}: the loop did not start over from its first frame (mean difference from the rest still: at the start ${d.restart.toFixed(2)}, later at most ${d.mid.toFixed(2)})`);
      await page.waitForTimeout(1200);
      const p1 = await asks();
      if (p1.key !== p0.key || p1.clunk !== p0.clunk) fail(`${name}: his sounds were asked for while paused`);
      await page.click('#resumeBtn');
      o = await waitFor(x => x.loop, 3000);
      if (shown(o) !== 'loop') fail(`${name}: unpaused ${shown(o)} shows, wanted the loop`);

      // Calm: the loop never shows, both stills do, and his sounds keep their moments on the Calm clock.
      await page.evaluate(() => GW.motion.set(true));
      await page.waitForTimeout(150);
      const c0 = await asks();
      const seen = new Set();
      for (let t = Date.now(); Date.now() - t < 7000;) { const x = await st(); seen.add(shown(x)); await page.waitForTimeout(60); }
      const c1 = await asks();
      if ([...seen].some(k => k.includes('loop'))) fail(`${name}: under Calm the loop showed`);
      if (!seen.has('rest') || !seen.has('act')) fail(`${name}: under Calm only ${[...seen].join(', ')} showed in 7 s`);
      if ([...seen].some(k => k !== 'rest' && k !== 'act')) fail(`${name}: under Calm ${[...seen].join(', ')} showed (one picture at a time)`);
      if (c1.key - c0.key < 7 || c1.clunk - c0.clunk < 2) fail(`${name}: under Calm ${c1.key - c0.key} key clicks and ${c1.clunk - c0.clunk} clunks in 7 s, wanted 8 and 2`);
      await page.evaluate(() => GW.motion.set(false));
      o = await waitFor(x => x.loop, 3000);
      if (shown(o) !== 'loop') fail(`${name}: Calm off, ${shown(o)} shows, wanted the loop`);

      // His line: each at its count and not one before; all four x16 on Borthos only (the Wizard aura on).
      const gates = await page.evaluate(ids => {
        const s = GW.game.s, out = [], keep = s.producers.bortho;
        ids.forEach(id => {
          const def = GW.CONFIG.oneTime.find(u => u.id === id), n = def.unlock.count;
          const seen = c => { s.revealed = {}; s.producers.bortho = c; return GW.econ.isVisible(s, 'oneTime', def); };
          if (seen(n - 1) || !seen(n)) out.push(`${id} at ${n - 1}: ${seen(n - 1)}, at ${n}: ${seen(n)}`);
          if (!def.mult || def.mult.producer !== 'bortho' || def.mult.x !== 2 || def.unlock.producer !== 'bortho') out.push(`${id} is not a x2 on bortho`);
        });
        const counts = ids.map(id => GW.CONFIG.oneTime.find(u => u.id === id).unlock.count).join('/');
        if (counts !== '5/15/30/50') out.push(`counts ${counts}`);
        s.revealed = {}; s.producers.bortho = keep;
        return out;
      }, BORTHO_LINE);
      gates.forEach(g => fail(`${name}: unlock wrong, ${g}`));
      const mult = await page.evaluate(ids => {
        const s = GW.game.s, out = [];
        s.cogs = 1e16; s.producers.bortho = 50; s.oneTime.wiz_not_cog = true;
        const before = GW.econ.rates(s);
        ids.forEach(id => { if (!GW.econ.buy(s, 'oneTime', id)) out.push(`could not buy ${id}`); });
        const after = GW.econ.rates(s);
        if (Math.abs(after.bortho / before.bortho - 16) > 1e-9) out.push(`bortho x${(after.bortho / before.bortho).toFixed(3)}, wanted x16`);
        Object.keys(before).filter(k => k !== 'bortho' && k !== 'total').forEach(k => { if (after[k] !== before[k]) out.push(`${k} moved ${before[k]} -> ${after[k]}`); });
        return out;
      }, BORTHO_LINE);
      mult.forEach(m => fail(`${name}: ${m}`));

      // Stats: his clicks count, and the row follows the Engineers'.
      const k0 = await page.evaluate(() => GW.game.s.clicks.bortho);
      await page.waitForTimeout(800);
      const stats = await page.evaluate(() => {
        document.querySelector('[data-tab="stats"]').click();
        const s = GW.game.s, row = [...document.querySelectorAll('#stats tr')].find(r => r.cells[0] && r.cells[0].textContent === 'Borthos');
        const prev = row && row.previousElementSibling;
        const out = { n: s.clicks.bortho, row: row ? row.cells[1].textContent : null, after: prev && prev.cells[0].textContent };
        document.querySelector('[data-tab="shop"]').click();
        return out;
      });
      if (!(stats.n > k0)) fail(`${name}: Bortho clicks did not grow (${k0} -> ${stats.n})`);
      if (!stats.row || stats.row === '0') fail(`${name}: Stats row "Borthos" reads ${stats.row}`);
      if (stats.after !== 'Gnome Engineers') fail(`${name}: the Stats row comes after "${stats.after}", wanted the Engineers`);

      // Plates: every plate's text inside its plate at counts 1 to 999K.
      const plates = await page.evaluate(() => {
        const s = GW.game.s, keep = JSON.parse(JSON.stringify(s.producers)), out = { bad: [], min: 99, minText: '', bortho: [] };
        const ids = GW.CONFIG.producers.map(p => p.id), slot = GW.CONFIG.floor.stations.bortho.slot;
        s.mega.owned = true;
        [1, 55, 100, 999, 1000, 55500, 100000, 999000].forEach(n => {
          ids.forEach(id => { s.producers[id] = n; });
          GW.ui.updateFloor(s);
          document.querySelectorAll('#floor .plate').forEach((p, i) => {
            const r = document.createRange(); r.selectNodeContents(p);
            const need = r.getBoundingClientRect().width, room = p.getBoundingClientRect().width, px = parseFloat(getComputedStyle(p).fontSize);
            if (need > room + 0.5) out.bad.push(`"${p.textContent}" ${need.toFixed(1)} px in ${room.toFixed(1)} px`);
            if (px < out.min) { out.min = px; out.minText = p.textContent; }
            if (i === slot) out.bortho.push(`${p.textContent} ${px.toFixed(1)}`);
          });
        });
        Object.assign(s.producers, keep); GW.ui.updateFloor(s);
        return out;
      });
      plates.bad.forEach(b => fail(`${name}: plate clips ${b}`));
      console.log(`bortho (${name}): smallest plate font ${plates.min.toFixed(1)} px ("${plates.minText}"); his plate (px): ${plates.bortho.join(', ')}`);

      // The cabinet: its area, then a real tap.
      await page.evaluate(() => { const s = GW.game.s; s.mega.owned = true; GW.CONFIG.producers.forEach(p => { s.producers[p.id] = Math.max(s.producers[p.id], 12); }); s.pressure.due = 9999; });
      await page.waitForTimeout(800);
      const geo = await page.evaluate(slot => {
        const R = e => { const r = e.getBoundingClientRect(); return { x: r.x, y: r.y, width: r.width, height: r.height }; };
        const sts = [...document.querySelectorAll('#floor .station')], a = sts[slot].querySelector('.cabinet-tap');
        return { area: a && R(a), station: R(sts[slot]), others: sts.filter((e, i) => i !== slot && e.children.length).map(R),
          plates: [...document.querySelectorAll('#floor .plate')].map(R) };
      }, SLOT);
      const hit = (a, b) => a.x < b.x + b.width - 0.5 && b.x < a.x + a.width - 0.5 && a.y < b.y + b.height - 0.5 && b.y < a.y + a.height - 0.5;
      const A = geo.area;
      if (!A) { fail(`${name}: no cabinet tap area`); await ctx.close(); continue; }
      sizes.push(`${viewport.width} x ${viewport.height}: ${A.width.toFixed(0)} x ${A.height.toFixed(0)} px (station ${geo.station.width.toFixed(0)} x ${geo.station.height.toFixed(0)})`);
      if (touch && (A.width < 43.5 || A.height < 43.5)) fail(`${name}: the cabinet area is ${A.width.toFixed(0)} x ${A.height.toFixed(0)} px, wanted 44 x 44`);
      if (A.y + A.height > geo.station.y + geo.station.height + 0.5 || A.x + A.width > geo.station.x + geo.station.width + 0.5) fail(`${name}: the cabinet area runs outside his station`);
      if (geo.others.some(x => hit(A, x))) fail(`${name}: the cabinet area covers another station`);
      if (geo.plates.some(x => hit(A, x))) fail(`${name}: the cabinet area covers a plate`);
      const tapCab = async () => { const x = A.x + A.width / 2, y = A.y + A.height / 2; if (touch) await page.touchscreen.tap(x, y); else await page.mouse.click(x, y); };
      const bd = () => page.evaluate(() => Object.assign(GW.bortho.debug(), { gearTaps: GW.game.s.stats.taps || 0,
        copies: document.querySelectorAll('.cab-words').length, h: (document.querySelector('.cab-words') || { offsetHeight: 0 }).offsetHeight,
        puffEls: document.querySelectorAll('#floor .cab-puff').length }));
      const b0 = await bd();
      await tapCab();
      await page.waitForTimeout(120);
      const b1 = await bd();
      if (!b1.words || b1.text !== "It's working ok!") fail(`${name}: a cabinet tap shows ${b1.words ? `"${b1.text}"` : 'no words'}`);
      if (b1.rattles - b0.rattles !== 1 || b1.puffs - b0.puffs !== 1 || !b1.puffEls) fail(`${name}: a cabinet tap made ${b1.rattles - b0.rattles} rattles and ${b1.puffs - b0.puffs} puffs`);
      if (b1.gearTaps !== b0.gearTaps) fail(`${name}: a cabinet tap counted as a gear tap`);
      if (touch && b1.h < 44) fail(`${name}: the words are ${b1.h} px tall, wanted 44`);
      const wb = await page.evaluate(() => { const r = document.querySelector('.cab-words').getBoundingClientRect(), f = document.getElementById('floor').getBoundingClientRect(); return { l: r.left, r: r.right, t: r.top, ft: f.top, w: innerWidth }; });
      if (wb.l < 0 || wb.r > wb.w || wb.t < wb.ft - 0.5) fail(`${name}: the words sit outside the screen or above the Shop Floor`);
      await page.evaluate(() => document.body.classList.add('boiler-debug'));
      await page.screenshot({ path: path.join(OUT, `bortho-cabinet-${name}.png`) });
      await page.evaluate(() => document.body.classList.remove('boiler-debug'));
      // A second tap 1 s in restarts the words: one copy, still up 1.2 s later (2.2 s after the first tap).
      await page.waitForTimeout(880);
      await tapCab();
      await page.waitForTimeout(1200);
      const b2 = await bd();
      if (!b2.words || b2.copies !== 1) fail(`${name}: a second tap ${b2.words ? 'stacked ' + b2.copies + ' copies' : 'did not restart the words'}`);
      await page.waitForTimeout(600);
      if ((await bd()).words) fail(`${name}: the words stayed past 1.5 s`);
      // Under Calm: the words only.
      await page.evaluate(() => GW.motion.set(true));
      await page.waitForTimeout(150);
      const b3 = await bd();
      await tapCab();
      await page.waitForTimeout(120);
      const b4 = await bd();
      if (!b4.words) fail(`${name}: under Calm a cabinet tap shows no words`);
      if (b4.rattles !== b3.rattles || b4.puffs !== b3.puffs) fail(`${name}: under Calm a cabinet tap rattled or puffed`);
      if (b4.gearTaps !== b3.gearTaps) fail(`${name}: under Calm a cabinet tap counted as a gear tap`);
      await page.evaluate(() => GW.motion.set(false));
      await page.waitForTimeout(1600);

      // Screenshots: the floor with every gnome type and the Megagnome, and (desktop) his shop row and line.
      await page.screenshot({ path: path.join(OUT, `bortho-floor-${name}.png`) });
      if (name === 'desktop') {
        await page.evaluate(ids => { const s = GW.game.s; ids.forEach(id => { delete s.oneTime[id]; }); s.cogs = 1e16; s.producers.bortho = 50; GW.ui.updateShop(s); }, BORTHO_LINE);
        await page.click('[data-view="machine"]');
        await page.waitForTimeout(500);
        const clip = await page.evaluate(() => {
          const rows = [...document.querySelectorAll('#shop .shop-row')], mine = r => { const n = r.querySelector('.shop-name').textContent, d = r.querySelector('.shop-desc').textContent; return n === 'Bortho' || /Bortho x2/.test(d); };
          const css = document.createElement('style'); css.id = 'shotCss'; css.textContent = '#shop .shop-row.shot-out { display: none !important; }'; document.head.appendChild(css);
          rows.forEach(r => { if (!mine(r)) r.classList.add('shot-out'); });
          const own = rows.filter(r => !r.hidden && mine(r));
          own[0].scrollIntoView({ block: 'start' });
          const a = own[0].getBoundingClientRect(), b = own[own.length - 1].getBoundingClientRect();
          return { x: Math.max(0, a.left - 8) + scrollX, y: Math.max(0, a.top - 40) + scrollY, width: a.width + 16, height: b.bottom - a.top + 48, n: own.length };
        });
        await page.waitForTimeout(300);
        await page.screenshot({ path: path.join(OUT, 'bortho-shop-desktop.png'), clip, fullPage: true });
        await page.evaluate(() => { document.querySelectorAll('#shop .shot-out').forEach(r => r.classList.remove('shot-out')); document.getElementById('shotCss').remove(); });
        if (clip.n !== 5) fail(`${name}: ${clip.n - 1} of his 4 upgrades in the shop at 50 owned`);
      }

      // A save from before P4 (no bortho keys) loads with 0 Borthos and no errors.
      await page.evaluate(ids => {
        const s = JSON.parse(JSON.stringify(GW.game.s));
        delete s.producers.bortho; delete s.clicks.bortho; ids.forEach(id => delete s.oneTime[id]);
        Object.keys(s.revealed).filter(k => /bortho/.test(k)).forEach(k => delete s.revealed[k]);
        localStorage.setItem(GW.CONFIG.saveKey, JSON.stringify(s));
        window.onbeforeunload = null;
      }, BORTHO_LINE);
      const p2 = await ctx.newPage();
      p2.on('pageerror', e => fail(`${name} old save page error: ${e.message}`));
      await p2.goto(BASE);
      await p2.waitForTimeout(600);
      const old = await p2.evaluate(() => ({ n: GW.game.s.producers.bortho, c: GW.game.s.clicks.bortho }));
      if (old.n !== 0 || old.c !== 0) fail(`${name}: a save from before P4 loads with bortho ${JSON.stringify(old)}`);
      await p2.evaluate(() => { localStorage.clear(); });
      await ctx.close();
    }
  } finally { srv.close(); }
  console.log('bortho: cabinet tap area ' + sizes.join('; '));
  console.log('bortho: shop at 32B and not before, slot 10 and his plate, the loop shows and starts over, paused rest, Calm stills only, key and clunk at their moments (Calm too, never paused or away), line at 5/15/30/50 x16 on Borthos only, Stats row, old save, plates fit, cabinet words, rattle, puff, no gear tap (Calm: words only)');
}

// Pressure Spike (P3), at 1400 x 900 (over http: the song decoded on the AudioContext) and 390 x 844 on touch (opened
// from disk: the song on an <audio> element): its files load with no 404; from the debug button the words float above
// the Engineer on the Shop Floor and above his badge on The Machine (each at least 44 px tall on the phone), and
// Pressure! opens the stage; the stage box, its four lanes, the targets, and the gauge sit inside the screen; a perfect
// run (keys on the chart's beat times on desktop with a pause in the middle, two-finger lane taps on the phone) vents it
// and pays the bonus; other event timers do not move while it is open; a run with no presses blows it, cogs never go
// below zero, and the blowout sound is asked for; Vent It! and the float's timeout cost nothing; the Shipping view
// holds the float (desktop); Calm motion skips it; presence (a due spike waits for a recent real tap); the shuffle bag;
// the Stats rows; an old save.  The phone run reports its worst frame.
async function pressureCheck(browser, errors) {
  const fail = m => errors.push('pressure: ' + m);
  const srv = await serveRoot(), HTTP = `http://127.0.0.1:${srv.address().port}/index.html`;
  const inside = (r, vw, vh) => r && r.x >= -1 && r.y >= -1 && r.x + r.width <= vw + 1 && r.y + r.height <= vh + 1;
  try {
    for (const [name, viewport, touch, base] of [['desktop', { width: 1400, height: 900 }, false, HTTP], ['phone', { width: 390, height: 844 }, true, URL]]) {
      const ctx = await browser.newContext({ viewport, hasTouch: touch, isMobile: touch });
      const page = await ctx.newPage();
      page.on('pageerror', e => fail(`${name} page error: ${e.message}`));
      page.on('console', m => { if (m.type() === 'error') fail(`${name} console: ${m.text()}`); });
      page.on('requestfailed', r => { const why = (r.failure() && r.failure().errorText) || '?'; if (why !== 'net::ERR_ABORTED') fail(`${name} missing file: ${r.url()} [${why}]`); });
      page.on('response', r => { if (r.status() >= 400) fail(`${name} ${r.status()}: ${r.url()}`); });
      await page.goto(base + '?debug=1');
      await page.waitForTimeout(500);
      await page.evaluate(() => { GW.CONFIG.shipping.tutorial.pages.forEach(p => { GW.game.s.tutorial.seen[p.id] = true; }); });
      const dbg = () => page.evaluate(() => GW.pressure.debug());
      const tapAt = async (x, y) => { if (touch) await page.touchscreen.tap(x, y); else await page.mouse.click(x, y); };
      const tapSel = async sel => { const b = await page.locator(sel).boundingBox(); await tapAt(b.x + b.width / 2, b.y + b.height / 2); };
      // No taps at all before the first spike (P3.1): it needs no activity.

      // Unlock: 9 Engineers keep it off, 10 set its timer (5 to 7 minutes, P3.1).
      const unlock = await page.evaluate(async () => {
        const s = GW.game.s; s.cogs = 1e12; s.cogsSeen = 1e12;
        GW.CONFIG.producers.forEach(p => { if (p.id !== 'engineer') for (let i = 0; i < 12; i++) GW.econ.buy(s, 'producer', p.id); });
        s.oneTime.wiz_wild = true;
        for (let i = 0; i < 9; i++) GW.econ.buy(s, 'producer', 'engineer');
        await new Promise(r => setTimeout(r, 300));
        const at9 = s.pressure.due;
        GW.econ.buy(s, 'producer', 'engineer');
        await new Promise(r => setTimeout(r, 300));
        return { at9, at10: s.pressure.due };
      });
      if (unlock.at9 !== null) fail(`${name}: due ${unlock.at9} with 9 Engineers`);
      if (!(unlock.at10 >= 295 && unlock.at10 <= 420)) fail(`${name}: due in ${unlock.at10} s at 10 Engineers, wanted 300 to 420`);

      // No activity needed (P3.1): with no tap at all on the page, a due spike floats, and the steam toot is asked for as
      // the words appear.
      await page.evaluate(() => { GW.game.s.pressure.due = 0; });
      await page.waitForTimeout(400);
      const noTap = await dbg();
      if (!noTap.float) fail(`${name}: a due spike did not float with no taps`);
      if (!noTap.sounds.includes('whistle')) fail(`${name}: the steam toot was not asked for when the words appeared (${noTap.sounds.join(',')})`);
      if (await page.evaluate(() => GW.game.s.stats.taps || 0)) fail(`${name}: the no-tap check tapped`);
      await tapSel('.pz-word-vent');
      await page.waitForTimeout(200);
      // A due spike waits while a tutorial page (the How to Ship book) is open, then floats once it closes.
      await page.evaluate(() => { GW.tutorial.openBook(); GW.game.s.pressure.due = 0; });
      await page.waitForTimeout(400);
      const behind = await page.evaluate(() => GW.tutorial.isOpen() && GW.pressure.floating());
      await page.locator('.tut-got').click();
      await page.waitForTimeout(400);
      const after = await page.evaluate(() => !GW.tutorial.isOpen() && GW.pressure.floating());
      if (behind || !after) fail(`${name}: with a tutorial page open the words ${behind ? 'floated' : 'waited'}, after it closed they ${after ? 'floated' : 'did not float'}`);
      await tapSel('.pz-word-vent');
      await page.waitForTimeout(200);
      console.log(`pressure (${name}): floated with no taps, toot asked for, waited behind a tutorial page`);

      // The words above the Engineer: his station on the Shop Floor, his badge on The Machine.
      const wordsAt = view => page.evaluate(v => {
        const box = q => { const e = document.querySelector(q); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.x, y: r.y, width: r.width, height: r.height }; };
        const him = v === 'floor' ? document.querySelectorAll('#floor .station')[GW.CONFIG.floor.stations.engineer.slot].getBoundingClientRect() : document.querySelector('#crew .crew-engineer').getBoundingClientRect();
        return { p: box('.pz-word-pressure'), v: box('.pz-word-vent'), him: { x: him.x, y: him.y, width: him.width, height: him.height }, shown: !document.querySelector('.pz-float').hidden };
      }, view);
      const wordsOk = (w, where) => {
        if (!w.shown) { fail(`${name} ${where}: the words are hidden`); return; }
        const bottom = Math.max(w.p.y + w.p.height, w.v.y + w.v.height), cx = w.p.x + w.p.width / 2, hx = w.him.x + w.him.width / 2;
        if (bottom > w.him.y + 2 || bottom < w.him.y - 40) fail(`${name} ${where}: the words end at ${bottom.toFixed(0)}, his top is ${w.him.y.toFixed(0)}`);
        if (Math.abs(cx - hx) > w.p.width / 2 + w.him.width / 2) fail(`${name} ${where}: the words (center ${cx.toFixed(0)}) are not over him (${hx.toFixed(0)})`);
        if (w.v.y + w.v.height / 2 < w.p.y + w.p.height) fail(`${name} ${where}: Vent It! is not under Pressure!`);
        if (touch && (w.p.height < 44 || w.v.height < 44)) fail(`${name} ${where}: words ${w.p.height.toFixed(0)} and ${w.v.height.toFixed(0)} px tall, wanted 44`);
        if (!inside(w.p, viewport.width, 1e6) || !inside(w.v, viewport.width, 1e6)) fail(`${name} ${where}: the words run off the screen's side`);
      };
      await page.click('[data-view="floor"]');
      await page.waitForTimeout(400);
      await page.click('.debug-bar button:has-text("Pressure Spike")');
      await page.waitForTimeout(500);
      const floorW = await wordsAt('floor');
      wordsOk(floorW, 'Shop Floor');
      if (name === 'phone') { await page.evaluate(() => document.querySelector('.pz-float button').scrollIntoView({ block: 'center' })); await page.waitForTimeout(200); await page.screenshot({ path: path.join(OUT, 'pressure-float-floor-phone.png') }); }
      // Vent It!: nothing gained or lost, no stage.
      const st0 = await page.evaluate(() => ({ c: GW.game.s.cogs, v: GW.game.s.stats.pressureVented || 0, b: GW.game.s.stats.pressureBlown || 0 }));
      await tapSel('.pz-word-vent');
      await page.waitForTimeout(250);
      const st1 = await page.evaluate(() => ({ c: GW.game.s.cogs, v: GW.game.s.stats.pressureVented || 0, b: GW.game.s.stats.pressureBlown || 0, stage: !!document.querySelector('.pz'), due: GW.game.s.pressure.due }));
      if (st1.stage || (await dbg()).float) fail(`${name}: Vent It! left the words or opened the stage`);
      if (st1.c < st0.c || st1.v !== st0.v || st1.b !== st0.b) fail(`${name}: Vent It! changed cogs or stats ${JSON.stringify(st0)} -> ${JSON.stringify(st1)}`);
      if (!(st1.due >= 295 && st1.due <= 420)) fail(`${name}: after Vent It! the next spike is due in ${st1.due} s`);
      // The timeout (float shortened to 2 s for the test): vents on its own, nothing lost.
      await page.evaluate(() => { GW.CONFIG.pressure.floatSeconds = 2; });
      await page.click('.debug-bar button:has-text("Pressure Spike")');
      await page.waitForTimeout(2600);
      const st2 = await page.evaluate(() => ({ c: GW.game.s.cogs, v: GW.game.s.stats.pressureVented || 0, b: GW.game.s.stats.pressureBlown || 0, toast: document.getElementById('toast').textContent }));
      if ((await dbg()).float) fail(`${name}: the words still float after their time`);
      if (st2.c < st1.c || st2.v !== st0.v || st2.b !== st0.b) fail(`${name}: the timeout changed cogs or stats`);
      if (!/vented on its own/.test(st2.toast)) fail(`${name}: the timeout's toast reads "${st2.toast}"`);
      await page.evaluate(() => { GW.CONFIG.pressure.floatSeconds = 15; });
      // The Shipping view hides the words and holds their 15 seconds.
      if (name === 'desktop') {
        await page.click('.debug-bar button:has-text("Pressure Spike")');
        await page.waitForTimeout(300);
        const l0 = (await dbg()).float.left;
        await page.click('[data-view="shipping"]');
        await page.waitForTimeout(300);
        const hid = await page.evaluate(() => document.querySelector('.pz-float').hidden);
        await page.waitForTimeout(4000);
        await page.click('[data-view="floor"]');
        await page.waitForTimeout(300);
        const f = await dbg();
        if (!hid) fail(`${name}: the words show in the Shipping view`);
        if (!f.float || Math.abs(f.float.left - l0) > 1) fail(`${name}: the Shipping view did not hold the float (${l0} s left before, ${f.float && f.float.left} after)`);
        await tapSel('.pz-word-vent');
        await page.waitForTimeout(200);
      }
      // Calm motion: the words never show; it vents on its own with a toast.
      await page.evaluate(() => GW.motion.set(true));
      await page.click('.debug-bar button:has-text("Pressure Spike")');
      await page.waitForTimeout(300);
      const calm = await page.evaluate(() => ({ f: GW.pressure.floating(), hid: !document.querySelector('.pz-float') || document.querySelector('.pz-float').hidden, toast: document.getElementById('toast').textContent }));
      if (calm.f || !calm.hid) fail(`${name}: under Calm the words showed`);
      if (calm.toast !== 'The boiler vented on its own.') fail(`${name}: under Calm the toast reads "${calm.toast}"`);
      await page.evaluate(() => { GW.game.s.pressure.due = 0; });
      await page.waitForTimeout(300);
      if (await page.evaluate(() => GW.pressure.isActive())) fail(`${name}: a due spike showed under Calm`);
      await page.evaluate(() => GW.motion.set(false));

      // The words on The Machine, over his badge; then Pressure! opens the stage.
      await page.click('[data-view="machine"]');
      await page.waitForTimeout(300);
      await page.click('.debug-bar button:has-text("Song: random")');   // song 1 for the perfect run
      await page.click('.debug-bar button:has-text("Pressure Spike")');
      await page.waitForTimeout(500);
      await page.evaluate(() => { const e = document.querySelector('.pz-float button'); e.scrollIntoView({ block: 'center' }); });
      await page.waitForTimeout(300);
      // Option B (P3.1): centered above the whole crew strip, over no badge, the Engineer's badge glowing red.
      const mw = await page.evaluate(() => {
        const r = e => { const b = e.getBoundingClientRect(); return { x: b.x, y: b.y, width: b.width, height: b.height }; };
        const eng = document.querySelector('#crew .crew-engineer');
        return { p: r(document.querySelector('.pz-word-pressure')), v: r(document.querySelector('.pz-word-vent')), crew: r(document.getElementById('crew')),
          machine: r(document.getElementById('machine')), rail: document.querySelector('.machine-col').classList.contains('rails'),
          badges: [...document.querySelectorAll('#crew .crew-group')].map(r), shown: !document.querySelector('.pz-float').hidden,
          glow: getComputedStyle(eng).boxShadow, red: GW.CONFIG.pressure.colors.pressure, vw: document.documentElement.clientWidth };
      });
      const mOk = (() => {
        if (!mw.shown) return 'the words are hidden';
        if (mw.rail) return 'the crew is in a side rail at this size (not under the machine)';
        const top = Math.min(mw.p.y, mw.v.y), bottom = Math.max(mw.p.y + mw.p.height, mw.v.y + mw.v.height);
        const cx = (Math.min(mw.p.x, mw.v.x) + Math.max(mw.p.x + mw.p.width, mw.v.x + mw.v.width)) / 2, ccx = mw.crew.x + mw.crew.width / 2;
        // At the bottom of the machine window (the Next item bar sits between it and the strip), above the strip.
        const floor = Math.min(mw.crew.y, mw.machine.y + mw.machine.height);
        if (bottom > mw.crew.y + 1 || bottom > floor + 1 || bottom < floor - 30) return `the words end at ${bottom.toFixed(0)}, the machine window's bottom is ${floor.toFixed(0)}, the crew strip's top ${mw.crew.y.toFixed(0)}`;
        if (top < mw.machine.y) return 'the words run above the machine window';
        if (Math.abs(cx - ccx) > 3) return `the words' center ${cx.toFixed(0)} is not the crew strip's ${ccx.toFixed(0)}`;
        const over = (a, b) => a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height;
        if (mw.badges.some(b => over(b, mw.p) || over(b, mw.v))) return 'the words overlap a crew badge';
        if (mw.v.y + mw.v.height / 2 < mw.p.y + mw.p.height) return 'Vent It! is not under Pressure!';
        if (touch && (mw.p.height < 44 || mw.v.height < 44)) return `words ${mw.p.height.toFixed(0)} and ${mw.v.height.toFixed(0)} px tall, wanted 44`;
        if (!inside(mw.p, mw.vw, 1e6) || !inside(mw.v, mw.vw, 1e6)) return 'the words run off the screen\'s side';
        const rgb = mw.red.match(/[0-9a-f]{2}/gi).map(h => parseInt(h, 16)).join(', ');
        if (!mw.glow.includes(`rgb(${rgb})`)) return `the Engineer's badge does not glow red (${mw.glow})`;
        return null;
      })();
      if (mOk) fail(`${name} The Machine: ${mOk}`);
      if (!(await dbg()).glow) fail(`${name}: no glow class while the words float on The Machine`);
      await page.evaluate(() => { document.getElementById('toast').className = ''; });   // the Calm toast above, out of the picture
      await page.waitForTimeout(400);
      await page.screenshot({ path: path.join(OUT, `pressure-float-machine-${name}.png`) });
      console.log(`pressure (${name}): The Machine words above the crew strip (bottom ${Math.round(Math.max(mw.p.y + mw.p.height, mw.v.y + mw.v.height))}, strip top ${Math.round(mw.crew.y)}), no badge covered, his badge glowing`);
      const timers0 = await page.evaluate(() => ({ w: GW.wild.nextIn(), c: GW.clones.nextIn() }));
      if (touch) await page.evaluate(() => { window.__ft = []; let l = performance.now(); (function f(t) { window.__ft.push(t - l); l = t; if (window.__ft.length < 4000) requestAnimationFrame(f); })(l); });
      await tapSel('.pz-word-pressure');
      await page.waitForFunction(() => { const d = GW.pressure.debug().run; return d && d.phase === 'play'; }, null, { timeout: 10000 });
      let d = await dbg();
      if (d.glow) fail(`${name}: the Engineer's badge still glows after the words went`);
      const wantClock = name === 'desktop' ? 'webaudio' : 'element';
      if (d.run.clock !== wantClock) fail(`${name}: the song clock is ${d.run.clock}, wanted ${wantClock}`);
      if (d.run.song !== 0) fail(`${name}: "Song: 1" played song ${d.run.song + 1}`);
      const geo = await page.evaluate(() => {
        const r = e => { const b = e.getBoundingClientRect(); return { x: b.x, y: b.y, width: b.width, height: b.height }; };
        return { box: r(document.querySelector('.pz-box')), lanes: [...document.querySelectorAll('.pz-lane')].map(r), targets: [...document.querySelectorAll('.pz-target')].map(r),
          gauge: r(document.querySelector('.pz-gauge')), troupe: document.querySelector('.pz-troupe').src.split('/').pop(), howto: !document.querySelector('.pz-howto').hidden };
      });
      const ratio = geo.box.width / geo.box.height, wantRatio = name === 'desktop' ? 16 / 9 : 9 / 16;
      if (Math.abs(ratio - wantRatio) > 0.01) fail(`${name}: the stage box is ${geo.box.width.toFixed(0)} x ${geo.box.height.toFixed(0)}`);
      [['the stage box', geo.box], ['the gauge', geo.gauge]].concat(geo.lanes.map((l, i) => ['lane ' + i, l]), geo.targets.map((t, i) => ['target ' + i, t]))
        .forEach(([k, r]) => { if (!inside(r, viewport.width, viewport.height)) fail(`${name}: ${k} is off the screen ${JSON.stringify(r)}`); });
      if (geo.lanes.length !== 4 || geo.targets.length !== 4) fail(`${name}: ${geo.lanes.length} lanes and ${geo.targets.length} targets`);
      if (geo.troupe !== 'troupe_1.webp') fail(`${name}: song 1 shows ${geo.troupe}`);
      if (!geo.howto) fail(`${name}: no how-to during the count-in`);

      // The perfect run: every note on its beat (keys on desktop; on the phone, lane taps with every finger of a jump at once).
      const notes = d.run.notes, groups = [];
      notes.forEach(n => { const g = groups.find(x => Math.abs(x.t - n.t) < 0.001); if (g) g.lanes.push(n.lane); else groups.push({ t: n.t, lanes: [n.lane] }); });
      groups.sort((a, b) => a.t - b.t);
      const keys = ['ArrowLeft', 'ArrowDown', 'ArrowUp', 'ArrowRight', 'a', 's', 'w', 'd'];
      const cdp = touch ? await ctx.newCDPSession(page) : null;
      const laneAt = touch ? await page.evaluate(() => [...document.querySelectorAll('.pz-lane')].map(l => { const b = l.getBoundingClientRect(); return { x: b.x + b.width / 2, y: b.y + b.height * 0.75 }; })) : null;
      let shot = false, paused = false, worst = 0, k = 0;
      for (const g of groups) {
        for (;;) { const t = await page.evaluate(() => GW.pressure.debug().run.t); if (t >= g.t - 0.012) { worst = Math.max(worst, Math.abs(t - g.t)); break; } await page.waitForTimeout(Math.max(0, (g.t - t) * 1000 - 30)); }
        if (touch) {
          const pts = g.lanes.map((l, i) => ({ x: laneAt[l].x, y: laneAt[l].y, id: i + 1 }));
          await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: pts });
          await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
        } else for (const l of g.lanes) await page.keyboard.press(keys[l + 4 * (k++ % 2)]);   // arrow keys and WASD in turn
        if (!shot && g.t > 9) { shot = true; await page.screenshot({ path: path.join(OUT, `pressure-${name}.png`) }); }
        if (name === 'desktop' && !paused && g.t > 6) {
          // Pause freezes the song and the arrows together; unpausing picks up where it stopped.
          paused = true;
          await page.keyboard.press('p');
          await page.waitForTimeout(150);
          const a = await dbg(); await page.waitForTimeout(1000); const b = await dbg();
          const card = await page.evaluate(() => !document.querySelector('.pz-paused').hidden);
          if (Math.abs(b.run.raw - a.run.raw) > 0.02) fail(`${name}: paused, the song moved ${(b.run.raw - a.run.raw).toFixed(3)} s`);
          if (!card) fail(`${name}: no Paused card on the stage`);
          const t1 = await page.evaluate(() => ({ w: GW.wild.nextIn(), c: GW.clones.nextIn() }));
          await page.keyboard.press('p');
          await page.waitForTimeout(100);
          if (await page.evaluate(() => !document.querySelector('.pz-paused').hidden)) fail(`${name}: the Paused card stayed after unpausing`);
          if (Math.abs(t1.w - timers0.w) > 1 || Math.abs(t1.c - timers0.c) > 1) fail(`${name}: other event timers moved while the stage was open (${JSON.stringify(timers0)} -> ${JSON.stringify(t1)})`);
        }
      }
      await page.waitForFunction(() => GW.pressure.debug().last, null, { timeout: 10000 });
      d = await dbg();
      const pay = await page.evaluate(() => { const s = GW.game.s; return Math.max(GW.econ.rates(s).total * 30, GW.econ.tapValue(s) * 60); });
      if (d.last.result !== 'vented') fail(`${name}: the perfect run ${d.last.result} (${d.last.hits} hits, ${d.last.misses} misses, ${d.last.strays} strays)`);
      if (d.last.hits !== notes.length || d.last.best !== notes.length) fail(`${name}: the perfect run hit ${d.last.hits} of ${notes.length}, best combo ${d.last.best}`);
      if (Math.abs(d.last.amount / pay - 1) > 0.02) fail(`${name}: the vent paid ${d.last.amount}, wanted about ${pay}`);
      if (!d.sounds.includes('vent')) fail(`${name}: the vent whistle was not asked for`);
      await page.waitForTimeout(150);
      const card = await page.evaluate(() => { const c = document.querySelector('.pz-card'); return c && !c.hidden ? c.textContent : null; });
      if (!card || !/VENTED!/.test(card)) fail(`${name}: the end card reads ${card}`);
      if (name === 'desktop') await page.screenshot({ path: path.join(OUT, 'pressure-vented-desktop.png') });
      await page.waitForFunction(() => !GW.pressure.isActive() && !document.querySelector('.pz'), null, { timeout: 6000 }).catch(() => fail(`${name}: the stage did not close after the end card`));
      const t2 = await page.evaluate(() => ({ w: GW.wild.nextIn(), c: GW.clones.nextIn() }));
      if (Math.abs(t2.w - timers0.w) > 2 || Math.abs(t2.c - timers0.c) > 2) fail(`${name}: other event timers moved during the run (${JSON.stringify(timers0)} -> ${JSON.stringify(t2)})`);
      let frames = '';
      if (touch) {
        const ft = await page.evaluate(() => window.__ft.slice(5));
        const sorted = ft.slice().sort((a, b) => a - b);
        frames = `, frames: worst ${Math.max(...ft).toFixed(1)} ms, 99th percentile ${sorted[Math.floor(sorted.length * 0.99)].toFixed(1)} ms over ${ft.length}`;
      }
      console.log(`pressure (${name}): perfect run ${d.last.hits}/${notes.length} on the ${d.last.clock} clock, polled within ${(worst * 1000).toFixed(0)} ms, vent paid ${d.last.amount}${frames}`);

      // The run with no presses: it blows; cogs never go below zero; the blowout and the misses are asked for.
      await page.evaluate(() => { GW.game.s.cogs = 10; });
      await page.click('.debug-bar button:has-text("Pressure Spike")');
      await page.waitForTimeout(300);
      await tapSel('.pz-word-pressure');
      await page.waitForFunction(() => { const d = GW.pressure.debug().run; return d && d.phase === 'play'; }, null, { timeout: 10000 });
      // The Music volume (P3.1): the slider sets the song's level, the effects volume stays, mute silences both.
      const vol = async () => { await page.waitForTimeout(250); return page.evaluate(() => ({ v: GW.pressure.debug().volume, g: { fx: GW.sfx.level() }, m: GW.sfx.musicLevel() })); };
      const setSlider = (id, v) => page.evaluate(([id, v]) => { const e = document.getElementById(id); e.value = v; e.dispatchEvent(new Event('input')); }, [id, v]);
      const v60 = await vol();
      await setSlider('musicVol', 20);
      const v20 = await vol();
      await page.evaluate(() => document.getElementById('muteBtn').click());
      const vMute = await vol();
      await page.evaluate(() => document.getElementById('muteBtn').click());
      await setSlider('musicVol', 60);
      const vBack = await vol();
      const near = (a, b) => typeof a === 'number' && Math.abs(a - b) < 0.01;
      if (!near(v60.v, 0.54)) fail(`${name}: the song plays at ${v60.v} at the default Music volume, wanted 0.54`);
      if (!near(v20.v, 0.18)) fail(`${name}: Music volume 20 left the song at ${v20.v}`);
      if (v20.g && !near(v20.g.fx, 0.54)) fail(`${name}: Music volume moved the effects volume to ${v20.g.fx}`);
      if (!near(vMute.v, 0) || (vMute.g && !near(vMute.g.fx, 0))) fail(`${name}: mute left the song at ${vMute.v} (effects ${vMute.g && vMute.g.fx})`);
      if (!near(vBack.v, 0.54)) fail(`${name}: back at 60 the song plays at ${vBack.v}`);
      console.log(`pressure (${name}): Music volume on the song: 60 -> ${v60.v.toFixed(2)}, 20 -> ${v20.v.toFixed(2)}, muted -> ${vMute.v.toFixed(2)}, effects held at ${v20.g ? v20.g.fx.toFixed(2) : 'n/a'}`);
      let low = Infinity;
      for (let i = 0; i < 200 && !(await dbg()).last; i++) { low = Math.min(low, await page.evaluate(() => GW.game.s.cogs)); await page.waitForTimeout(100); }
      d = await dbg();
      low = Math.min(low, await page.evaluate(() => GW.game.s.cogs));
      if (!d.last || d.last.result !== 'blowout') fail(`${name}: no presses ended ${d.last && d.last.result}`);
      if (low < 0) fail(`${name}: cogs went to ${low}`);
      if (!d.sounds.includes('blowout')) fail(`${name}: the blowout sound was not asked for (${d.sounds.join(',')})`);
      if (!d.sounds.includes('miss')) fail(`${name}: no miss sound was asked for`);
      if (name === 'phone') { await page.waitForTimeout(150); await page.screenshot({ path: path.join(OUT, 'pressure-blowout-phone.png') }); }
      await page.waitForFunction(() => !GW.pressure.isActive(), null, { timeout: 6000 });
      console.log(`pressure (${name}): no presses blew at ${(d.last.pressure * 100).toFixed(1)}% after ${d.last.misses} misses, took ${-d.last.amount} cogs, lowest ${low}`);

      // The shuffle bag, the Stats rows, and an old save.
      const bag = await page.evaluate(() => ({ bag: GW.game.s.pressure.bag.slice(), last: GW.game.s.pressure.last }));
      if (bag.bag.length !== 3 || bag.bag.includes(0) || bag.bag.includes(bag.last)) fail(`${name}: after songs 1 and ${bag.last + 1} the bag holds ${JSON.stringify(bag.bag)}`);
      const rows = await page.evaluate(() => {
        document.querySelector('[data-tab="stats"]').click();
        const get = n => { const r = [...document.querySelectorAll('#stats tr')].find(x => x.cells[0] && x.cells[0].textContent === n); return r ? r.cells[1].textContent : null; };
        const out = [get('Pressure Spikes vented'), get('Pressure Spikes blown'), get('Best Pressure Spike combo')];
        document.querySelector('[data-tab="shop"]').click();
        return out;
      });
      if (rows.join() !== `1,1,${notes.length}`) fail(`${name}: Stats rows read ${rows.join(', ')}`);
      await page.evaluate(() => { const s = JSON.parse(JSON.stringify(GW.game.s)); delete s.pressure; delete s.stats.pressureVented; delete s.stats.pressureBlown; delete s.stats.pressureBestCombo; localStorage.setItem(GW.CONFIG.saveKey, JSON.stringify(s)); });
      const p2 = await ctx.newPage();
      p2.on('pageerror', e => fail(`${name} old save page error: ${e.message}`));
      await p2.goto(base);
      await p2.waitForTimeout(500);
      const old = await p2.evaluate(() => JSON.stringify(GW.game.s.pressure));
      const oldMusic = await p2.evaluate(() => [GW.sfx.settings().music, GW.CONFIG.audio.music]);
      if (oldMusic[0] !== oldMusic[1]) fail(`${name}: an old save's Music volume is ${oldMusic}`);
      if (old !== '{"bag":[],"due":null,"last":-1}' && !/"due":\d/.test(old)) fail(`${name}: an old save loads with pressure ${old}`);
      if (name === 'phone') {
        // The Info tab's Music volume, under Effects volume (P3.1).
        await page.click('[data-tab="info"]');
        const order = await page.evaluate(() => { const a = document.getElementById('fxVol'), b = document.getElementById('musicVol'); b.scrollIntoView({ block: 'center' });
          return { after: !!(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING), min: b.min, max: b.max, step: b.step, value: b.value, label: b.parentNode.textContent.trim() }; });
        if (!order.after || order.min !== '0' || order.max !== '100' || order.step !== '5' || order.label !== 'Music volume') fail(`${name}: the Music volume slider is ${JSON.stringify(order)}`);
        await page.waitForTimeout(200);
        await page.screenshot({ path: path.join(OUT, 'info-music-phone.png') });
        await page.click('[data-tab="shop"]');
      }
      await p2.evaluate(() => localStorage.clear());
      await ctx.close();
    }
  } finally { srv.close(); }
  console.log('pressure: unlock at 10 (5 to 7 minutes), no taps needed, the toot, words over the Engineer (floor), above the crew strip with his badge glowing (machine), Music volume and mute, Vent It!, timeout, Shipping hold, Calm, stage inside the screen, perfect runs vent and pay, pause, timers held, no presses blow (cogs >= 0), bag, Stats, old save');
}

// Shipping goes live (P3.1, draft.122): with no address flag the Shipping view and its button show on both layouts, a
// new save gets the Packing Line's first tutorial page on entering, an old save that never shipped gets it too, and a
// save with shipping progress keeps it (no page, its regions and good shifts as they were).
// The boiler taps (P3.2, a secret).  On both layouts: the tap area over the Engineer's boiler (its size reported, a
// phone's grown toward 44 x 44 without touching another station or plate); 20 taps about 0.3 s apart with 10 Engineers
// whistle and open the stage with no words, make no cogs, and leave the gear's counts alone; 19 taps, a 1.2 s gap, and
// 1 more start nothing; 20 taps exactly 0.25 s apart (machine even) start nothing; 9 Engineers start nothing but still
// puff; under Calm nothing starts and no puff shows (the hiss stays); taps while the words float start nothing new;
// after a boiler run ends the timer is due 300 to 420 s out.  Screenshots with the area outlined (debug only).
async function boilerCheck(browser, errors) {
  const fail = m => errors.push('boiler: ' + m);
  const sizes = [];
  for (const [name, viewport, touch] of [['desktop', { width: 1400, height: 900 }, false], ['phone', { width: 390, height: 844 }, true]]) {
    const ctx = await browser.newContext({ viewport, hasTouch: touch, isMobile: touch });
    const page = await ctx.newPage();
    page.on('pageerror', e => fail(`${name} page error: ${e.message}`));
    page.on('console', m => { if (m.type() === 'error') fail(`${name} console: ${m.text()}`); });
    await page.goto(URL + '?debug=1');
    await page.waitForTimeout(500);
    await page.evaluate(() => {
      const s = GW.game.s; s.cogs = 1e12; s.cogsSeen = 1e12; s.oneTime.wiz_wild = true;
      GW.CONFIG.shipping.tutorial.pages.forEach(p => { s.tutorial.seen[p.id] = true; });
      GW.CONFIG.producers.forEach(p => { if (p.id !== 'engineer') for (let i = 0; i < 12; i++) GW.econ.buy(s, 'producer', p.id); });
      for (let i = 0; i < 9; i++) GW.econ.buy(s, 'producer', 'engineer');
    });
    await page.click('[data-view="floor"]');
    await page.waitForTimeout(600);
    const dbg = () => page.evaluate(() => GW.pressure.debug());
    const hold = () => page.evaluate(() => { GW.game.s.pressure.due = 9999; });   // no timed spike lands mid-check
    const area = () => page.evaluate(() => { const b = document.querySelector('#floor .boiler-tap'); if (!b) return null; const r = b.getBoundingClientRect(); return { x: r.x, y: r.y, width: r.width, height: r.height }; });
    const tapOnce = async () => { const a = await area(); const x = a.x + a.width / 2, y = a.y + a.height / 2; if (touch) await page.touchscreen.tap(x, y); else await page.mouse.click(x, y); };
    // Human taps: about `gap` ms apart, uneven by up to 60 ms either way.
    const taps = async (n, gap) => { for (let i = 0; i < n; i++) { if (i) await page.waitForTimeout(gap - 60 + Math.random() * 120); await tapOnce(); } };
    // Machine taps: fired on a fixed clock, not waiting for each to finish.
    const evenTaps = async (n, gap) => {
      const a = await area(), x = a.x + a.width / 2, y = a.y + a.height / 2, t0 = Date.now(), sent = [];
      for (let i = 0; i < n; i++) {
        const wait = t0 + i * gap - Date.now();
        if (wait > 0) await new Promise(r => setTimeout(r, wait));
        sent.push(touch ? page.touchscreen.tap(x, y) : page.mouse.click(x, y));
      }
      await Promise.all(sent);
    };
    const settle = () => page.waitForTimeout(250);
    // Fill the gauge at once and report whether the BLOWOUT! card's box shook (null: no card).
    const blowout = async () => {
      await page.evaluate(() => { GW.CONFIG.pressure.creepPerSecond = 50; });
      const ok = await page.waitForFunction(() => { const c = document.querySelector('.pz-card.blowout'); return c && !c.hidden; }, null, { timeout: 15000 }).then(() => true).catch(() => false);
      return ok ? page.evaluate(() => !!document.querySelector('.pz-box.pz-shake')) : null;
    };

    // The area: over the boiler in his station; on a phone grown toward 44 x 44, clear of other stations and plates.
    const geo = await page.evaluate(() => {
      const R = e => { const r = e.getBoundingClientRect(); return { x: r.x, y: r.y, width: r.width, height: r.height }; };
      const slot = GW.CONFIG.floor.stations.engineer.slot, sts = [...document.querySelectorAll('#floor .station')];
      return { area: R(document.querySelector('#floor .boiler-tap')), station: R(sts[slot]),
        others: sts.filter((e, i) => i !== slot && e.children.length).map(R), plates: [...document.querySelectorAll('#floor .plate')].map(R) };
    });
    const hit = (a, b) => a.x < b.x + b.width - 0.5 && b.x < a.x + a.width - 0.5 && a.y < b.y + b.height - 0.5 && b.y < a.y + a.height - 0.5;
    const A = geo.area;
    sizes.push(`${viewport.width} x ${viewport.height}: ${A.width.toFixed(0)} x ${A.height.toFixed(0)} px (station ${geo.station.width.toFixed(0)} x ${geo.station.height.toFixed(0)})`);
    if (touch && (A.width < 43.5 || A.height < 43.5)) fail(`${name}: the tap area is ${A.width.toFixed(0)} x ${A.height.toFixed(0)} px, wanted 44 x 44`);
    if (A.y + A.height > geo.station.y + geo.station.height + 0.5) fail(`${name}: the tap area runs below his station`);
    if (geo.others.some(o => hit(A, o))) fail(`${name}: the tap area covers another station`);
    if (geo.plates.some(p => hit(A, p))) fail(`${name}: the tap area covers a plate`);
    await page.evaluate(() => document.body.classList.add('boiler-debug'));
    await page.evaluate(() => document.querySelector('#floor .boiler-tap').scrollIntoView({ block: 'center' }));
    await page.waitForTimeout(200);
    await page.screenshot({ path: path.join(OUT, `boiler-area-${name}.png`) });
    await page.evaluate(() => document.body.classList.remove('boiler-debug'));

    // 9 Engineers: the taps puff and hiss, nothing starts, and the gear hears none of them.
    await hold();
    const g0 = await page.evaluate(() => ({ taps: GW.game.s.stats.taps || 0, cogs: GW.game.s.cogs, h: GW.sfx.hisses() }));
    let puffs = 0;
    for (let i = 0; i < 20; i++) {
      if (i) await page.waitForTimeout(240 + Math.random() * 120);
      await tapOnce();
      if (i === 0 || i === 10) puffs += await page.evaluate(() => document.querySelectorAll('#floor .boiler-puff').length ? 1 : 0);
      if (i === 10 && name === 'phone') await page.screenshot({ path: path.join(OUT, 'boiler-puff-phone.png') });
    }
    await settle();
    let d = await dbg();
    const g1 = await page.evaluate(() => ({ taps: GW.game.s.stats.taps || 0, cogs: GW.game.s.cogs, h: GW.sfx.hisses() }));
    if (d.run || d.float || d.boiler.starts) fail(`${name}: 9 Engineers started something`);
    if (puffs < 2) fail(`${name}: with 9 Engineers the taps did not puff`);
    if (g1.h - g0.h < 10) fail(`${name}: with 9 Engineers only ${g1.h - g0.h} hisses for 20 taps`);
    if (g1.taps !== g0.taps) fail(`${name}: boiler taps counted as ${g1.taps - g0.taps} gear taps`);
    await page.evaluate(() => GW.econ.buy(GW.game.s, 'producer', 'engineer'));
    await page.waitForTimeout(300);
    await hold();

    // 19 taps, a 1.2 s gap, 1 tap: nothing.
    await taps(19, 300);
    await page.waitForTimeout(1200);
    await tapOnce();
    await settle();
    d = await dbg();
    if (d.run || d.float) fail(`${name}: 19 taps, a 1.2 s gap, and 1 more started something`);
    if (d.boiler.count !== 1) fail(`${name}: after the 1.2 s gap the count is ${d.boiler.count}, wanted 1`);
    await page.waitForTimeout(1200);

    // Machine even, 0.25 s apart: nothing, and the count starts over.
    await evenTaps(20, 250);
    await settle();
    d = await dbg();
    if (d.run || d.float) fail(`${name}: 20 machine-even taps started something (spread ${d.boiler.spread})`);
    if (d.boiler.count !== 0) fail(`${name}: after machine-even taps the count is ${d.boiler.count}`);
    const robotSpread = d.boiler.spread;
    await page.waitForTimeout(1200);

    // While the words float: nothing new starts.
    await page.click('.debug-bar button:has-text("Pressure Spike")');
    await page.waitForTimeout(300);
    await taps(20, 300);
    await settle();
    d = await dbg();
    if (!d.float || d.run || d.boiler.starts) fail(`${name}: taps while the words floated ${d.run ? 'opened the stage' : !d.float ? 'took the words away' : 'counted as a start'}`);
    const vb = await page.locator('.pz-word-vent').boundingBox();
    if (touch) await page.touchscreen.tap(vb.x + vb.width / 2, vb.y + vb.height / 2); else await page.mouse.click(vb.x + vb.width / 2, vb.y + vb.height / 2);
    await page.waitForTimeout(1200);
    await hold();

    // 20 human taps about 0.3 s apart: the whistle and the stage, no words, no cogs from the taps.
    const t0 = await page.evaluate(() => ({ taps: GW.game.s.stats.taps || 0, items: GW.game.s.itemsMade }));
    await taps(20, 300);
    await page.waitForTimeout(150);
    d = await dbg();
    const t1 = await page.evaluate(() => ({ taps: GW.game.s.stats.taps || 0, stage: !!document.querySelector('.pz'), words: !!document.querySelector('.pz-float') && !document.querySelector('.pz-float').hidden }));
    if (!d.run || !t1.stage) fail(`${name}: 20 taps 0.3 s apart did not open the stage (count ${d.boiler.count}, spread ${d.boiler.spread})`);
    if (d.float || t1.words) fail(`${name}: the boiler showed the floating words`);
    if (!d.sounds.includes('whistle')) fail(`${name}: no whistle on the 20th tap (${d.sounds.join(',')})`);
    if (t1.taps !== t0.taps) fail(`${name}: the boiler run's taps counted as gear taps`);
    const humanSpread = d.boiler.spread;
    if (name === 'phone') await page.screenshot({ path: path.join(OUT, 'boiler-stage-phone.png') });
    // End it fast (the gauge climbs at once): a blowout, with the shake.  Then the timer is due 5 to 7 minutes out.
    const shook = await blowout();
    if (shook !== true) fail(`${name}: a blowout with Calm off ${shook === null ? 'never showed its card' : 'did not shake'}`);
    await page.waitForFunction(() => !GW.pressure.isActive() && !document.querySelector('.pz'), null, { timeout: 15000 }).catch(() => fail(`${name}: the boiler's stage did not close`));
    await page.evaluate(() => { GW.CONFIG.pressure.creepPerSecond = 0.015; });
    const due = await page.evaluate(() => GW.game.s.pressure.due);
    if (!(due >= 295 && due <= 420)) fail(`${name}: after the boiler run the next spike is due in ${due} s, wanted 300 to 420`);
    // No cooldown: the boiler answers again right away.
    await taps(20, 300);
    await page.waitForTimeout(150);
    d = await dbg();
    if (!d.run || d.boiler.starts !== 2) fail(`${name}: a second boiler run right after did not start (no cooldown)`);
    await page.evaluate(() => { GW.CONFIG.pressure.creepPerSecond = 50; });
    await page.waitForFunction(() => !GW.pressure.isActive(), null, { timeout: 15000 }).catch(() => fail(`${name}: the second stage did not close`));
    await page.evaluate(() => { GW.CONFIG.pressure.creepPerSecond = 0.015; });

    // Under Calm (P3.3): 20 taps open the stage the same (the hiss and the whistle, no words, no puff), a blowout does
    // not shake, and a timed spike still vents on its own with no words.
    await page.evaluate(() => GW.motion.set(true));
    await page.waitForTimeout(1200);
    await hold();
    const c0 = await page.evaluate(() => GW.sfx.hisses());
    let calmPuff = 0;
    for (let i = 0; i < 20; i++) { if (i) await page.waitForTimeout(240 + Math.random() * 120); await tapOnce(); calmPuff += await page.evaluate(() => document.querySelectorAll('#floor .boiler-puff').length); }
    await page.waitForTimeout(150);
    d = await dbg();
    const cw = await page.evaluate(() => !!document.querySelector('.pz-float') && !document.querySelector('.pz-float').hidden);
    if (!d.run || d.boiler.starts !== 3) fail(`${name}: under Calm 20 taps 0.3 s apart did not open the stage (count ${d.boiler.count}, spread ${d.boiler.spread})`);
    if (d.float || cw) fail(`${name}: under Calm the boiler showed the floating words`);
    if (calmPuff) fail(`${name}: under Calm ${calmPuff} puffs showed`);
    if (!d.sounds.includes('whistle')) fail(`${name}: under Calm no whistle on the 20th tap`);
    if (await page.evaluate(() => GW.sfx.hisses()) - c0 < 10) fail(`${name}: under Calm the hiss went quiet`);
    const calmShook = await blowout();
    if (calmShook !== false) fail(`${name}: a blowout under Calm ${calmShook === null ? 'never showed its card' : 'shook the screen'}`);
    await page.waitForFunction(() => !GW.pressure.isActive() && !document.querySelector('.pz'), null, { timeout: 15000 }).catch(() => fail(`${name}: the Calm stage did not close`));
    await page.evaluate(() => { GW.CONFIG.pressure.creepPerSecond = 0.015; });
    await page.evaluate(() => { GW.game.s.pressure.due = 0; });
    await page.waitForTimeout(600);
    d = await dbg();
    const spike = await page.evaluate(() => ({ due: GW.game.s.pressure.due, words: !!document.querySelector('.pz-float') && !document.querySelector('.pz-float').hidden,
      stage: !!document.querySelector('.pz'), toast: document.getElementById('toast').textContent, want: GW.CONFIG.pressure.words.calmToast }));
    if (d.float || d.run || spike.words || spike.stage) fail(`${name}: a timed spike under Calm ${d.run || spike.stage ? 'opened the stage' : 'showed the words'}`);
    if (!(spike.due >= 295)) fail(`${name}: a timed spike under Calm did not vent on its own (due ${spike.due})`);
    if (spike.toast !== spike.want) fail(`${name}: a timed spike under Calm showed no toast (${spike.toast})`);
    await page.evaluate(() => GW.motion.set(false));
    console.log(`boiler (${name}): area ${A.width.toFixed(0)} x ${A.height.toFixed(0)} px, 9 puff, 1.2 s gap, robot (spread ${robotSpread && robotSpread.toFixed(4)}), words up, 20 taps open the stage (spread ${humanSpread && humanSpread.toFixed(3)}), blowout shakes, timer ${Math.round(due)} s, again at once, Calm: taps open the stage, no puff, no shake, timed spike vents`);
    await ctx.close();
  }
  console.log('boiler: tap area ' + sizes.join('; '));
}

async function liveCheck(browser, errors) {
  const fail = m => errors.push('shipping live: ' + m);
  for (const [name, viewport, touch] of [['desktop', { width: 1400, height: 900 }, false], ['phone', { width: 390, height: 844 }, true]]) {
    const ctx = await browser.newContext({ viewport, hasTouch: touch, isMobile: touch });
    const page = await ctx.newPage();
    page.on('pageerror', e => fail(`${name} page error: ${e.message}`));
    await page.goto(URL);
    await page.waitForTimeout(500);
    const btn = await page.evaluate(() => { const b = document.querySelector('[data-view="shipping"]'); const r = b.getBoundingClientRect();
      return { on: GW.ship.enabled(), hidden: b.hidden, shown: !!b.offsetParent && r.width > 0, bar: !!document.querySelector('.debug-bar'), search: location.search }; });
    if (!btn.on || btn.hidden || !btn.shown) fail(`${name}: the Shipping button does not show with no flag ${JSON.stringify(btn)}`);
    if (btn.bar || btn.search) fail(`${name}: the page has a flag or a debug bar`);
    await page.screenshot({ path: path.join(OUT, `shipping-live-${name}.png`) });
    // A new save: the room opens, the welcome page shows at its moment.
    await page.click('[data-view="shipping"]');
    await page.waitForTimeout(600);
    const fresh = await page.evaluate(() => ({ view: GW.game.s.view, room: !!document.getElementById('ship').offsetParent, page: GW.tutorial.current() }));
    if (fresh.view !== 'shipping' || !fresh.room) fail(`${name}: the Shipping view did not open ${JSON.stringify(fresh)}`);
    if (fresh.page !== 'welcome') fail(`${name}: a new save's first visit shows page ${fresh.page}, wanted welcome`);
    // Old saves: one that never shipped (no tutorial field, as before 1q) and one with shipping progress.
    const loadSave = async edit => {
      const p2 = await ctx.newPage();
      p2.on('pageerror', e => fail(`${name} old save page error: ${e.message}`));
      await p2.goto(URL);
      await p2.waitForTimeout(300);
      await p2.evaluate(edit);
      await p2.reload();
      await p2.waitForTimeout(500);
      if (await p2.evaluate(() => GW.game.s.view) !== 'shipping') { await p2.click('[data-view="shipping"]'); await p2.waitForTimeout(600); }
      const out = await p2.evaluate(() => ({ page: GW.tutorial.current(), regions: GW.game.s.regions, good: GW.game.s.goodShifts, shifts: GW.game.s.shifts, view: GW.game.s.view }));
      await p2.evaluate(() => { GW.state.save = () => true; localStorage.clear(); });
      await p2.close();
      return out;
    };
    const never = await loadSave(() => { const s = JSON.parse(JSON.stringify(GW.game.s)); delete s.tutorial; s.shifts = 0; s.goodShifts = 0; s.view = 'machine';
      GW.state.save = () => true; localStorage.setItem(GW.CONFIG.saveKey, JSON.stringify(s)); });
    if (never.page !== 'welcome' || never.view !== 'shipping') fail(`${name}: an old save that never shipped shows ${never.page} in ${never.view}`);
    const had = await loadSave(() => { const s = JSON.parse(JSON.stringify(GW.game.s)); delete s.tutorial; s.shifts = 12; s.goodShifts = 7; s.goodSinceUnlock = 2; s.regions = 2; s.view = 'shipping';
      GW.state.save = () => true; localStorage.setItem(GW.CONFIG.saveKey, JSON.stringify(s)); });
    if (had.regions !== 2 || had.good !== 7 || had.shifts !== 12) fail(`${name}: an old save with shipping progress loads at ${JSON.stringify(had)}`);
    if (had.page && had.page !== 'gnohio-warn') fail(`${name}: an old save with shipping progress shows the ${had.page} page`);
    console.log(`shipping live (${name}): the button shows with no flag; new save and never-shipped save get "${fresh.page}"; a save at 2 regions keeps them${had.page ? ' (its Gnohio page shows, as since 2f)' : ''}`);
    await ctx.close();
  }
}

const GROUPS = [
  ['rest', 'pack', 'polish', 'leave', 'fake', 'elf', 'tutorial', 'region', 'regionOrder', 'fleet'],
  ['warn', 'gnohio', 'gnafrica', 'unlock'],
  ['multi', 'boxes']
];
async function mainPass(browser, errors, name, viewport, touch, group) {
  const first = group === GROUPS[0];
  const ctx = await browser.newContext({ viewport, hasTouch: touch, isMobile: touch });
  const page = await ctx.newPage();
  page.on('pageerror', e => errors.push(`${name} page error: ${e.message}`));
  page.on('console', m => { if (m.type() === 'error') errors.push(`${name} console: ${m.text()}`); });
  page.on('requestfailed', r => {
    const why = (r.failure() && r.failure().errorText) || 'unknown';
    if (why === 'net::ERR_ABORTED') return;  // the page cancelled the load (image removed before it finished); the file exists
    errors.push(`${name} missing file: ${r.url()} [${why}]`);
  });

  await page.goto(URL + '?debug=1');
  await page.waitForTimeout(500);
  // Every tutorial page seen (1q), so none covers the room in the checks below; tutorialCheck tries them.
  await page.evaluate(() => { GW.CONFIG.shipping.tutorial.pages.forEach(p => { GW.game.s.tutorial.seen[p.id] = true; }); GW.state.save(GW.game.s); });
  const box = await (await page.$('#machine')).boundingBox();
  for (let i = 0; i < 30; i++) {
    if (touch) await page.touchscreen.tap(box.x + box.width * 0.2, box.y + box.height * 0.45);
    else await page.mouse.click(box.x + box.width * 0.2, box.y + box.height * 0.45);
    await page.waitForTimeout(40);
  }
  const taps = await page.evaluate(() => GW.game.s.stats.taps);
  if (taps < 20) errors.push(`${name}: only ${taps} taps registered`);

  await page.evaluate(() => {
    const s = GW.game.s; s.cogs = 1e12; s.cogsSeen = 1e12;
    GW.CONFIG.producers.forEach(p => { for (let i = 0; i < 12; i++) GW.econ.buy(s, 'producer', p.id); });
    GW.econ.buy(s, 'oneTime', 'two_hands'); GW.econ.buy(s, 'oneTime', 'w_sword');
  });
  await page.waitForTimeout(600);
  if (first) await page.screenshot({ path: path.join(OUT, `${name}-machine.png`) });

  await page.click('[data-view="floor"]');
  await page.waitForTimeout(2500);
  if (first) await page.screenshot({ path: path.join(OUT, `${name}-floor.png`) });

  await page.evaluate(() => { GW.game.s.stats.legPity = 0; });
  await page.click('.debug-bar button:nth-child(4)');   // spawn a shiny
  await page.waitForTimeout(400);
  const shiny = await page.$('.rare-popup');
  if (!shiny) errors.push(`${name}: shiny did not appear`);
  else await shiny.click({ force: true });

  await page.evaluate(() => GW.state.save(GW.game.s));
  const before = await page.evaluate(() => GW.game.s.itemsMade);
  await page.reload();
  await page.waitForTimeout(400);
  const after = await page.evaluate(() => GW.game.s.itemsMade);
  if (after < before) errors.push(`${name}: save did not survive reload (${before} -> ${after})`);

  // Each check's time (3f), printed under the pass, so a slow check shows.
  const took = [];
  const timed = async (k, fn) => { if (!want(k) || !group.includes(k)) return; const t = Date.now(); await fn(); took.push(`${k} ${Math.round((Date.now() - t) / 1000)}`); };
  if (name === 'desktop') {
    await timed('rest', () => restCheck(page, errors));
    await timed('pack', () => packCheck(page, errors));
    await timed('polish', () => polishCheck(page, errors));
    await timed('leave', () => leaveCheck(page, errors));
    await timed('fake', () => fakeCheck(page, errors));
  }
  await timed('elf', () => elfCheck(page, errors, name));
  await timed('tutorial', () => tutorialCheck(page, errors, name));
  await timed('region', () => regionCheck(page, errors, name, touch));
  await timed('regionOrder', () => regionOrderCheck(page, errors, name));
  await timed('fleet', () => fleetCheck(page, errors, name));
  await timed('warn', () => warnCheck(page, errors, name));
  await timed('gnohio', () => gnohioCheck(page, errors, name, touch));
  await timed('gnafrica', () => gnafricaCheck(page, errors, name, touch));
  await timed('unlock', () => unlockCheck(page, errors, name, touch));
  await timed('multi', () => multiCheck(page, errors, name));
  await timed('boxes', () => boxesCheck(page, errors, name));
  if (took.length) console.log(`${name}: seconds per check: ${took.join(', ')}`);

  const version = await page.textContent('.footer');
  console.log(`${name}: ok  taps=${taps}  items=${after}  ${version.trim()}`);
  await ctx.close();
}

// The passes run at the same time (2h), each in its own browser, so a full run takes about as long as the longest
// pass.  Desktop and phone each run as three passes (3f, GROUPS above): one after another their checks took about
// 20 minutes on Beast.  Each pass keeps its own lines and problems: its lines print together under its name when it finishes, and
// the problems at the end are listed pass by pass.  SERIAL=1 runs them one after the other instead (to time them or
// to chase a flaky check).
const { AsyncLocalStorage } = require('async_hooks');
const passLog = new AsyncLocalStorage();
const rawLog = console.log.bind(console);
console.log = (...a) => { const buf = passLog.getStore(); if (buf) buf.push(a.join(' ')); else rawLog(...a); };

(async () => {
  const t0 = Date.now();
  const top = [];
  // Every CSS and JS link must carry the current version (run tools/stamp.js after bumping it).
  const ver = (fs.readFileSync(path.join(ROOT, 'js/config.js'), 'utf8').match(/GW\.VERSION\s*=\s*'([^']+)'/) || [])[1];
  const links = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8').match(/(?:src|href)="(?:css|js)\/[^"]+"/g) || [];
  links.filter(l => !l.includes('?v=' + ver + '"')).forEach(l => top.push('index.html: stale or missing version stamp on ' + l + ' (run node tools/stamp.js)'));
  const passes = [];
  GROUPS.forEach((g, i) => {
    if (process.env.ONLY && i > 0 && !g.some(want)) return;   // an ONLY run skips groups with none of its checks
    passes.push([`desktop ${i + 1}`, (b, e) => mainPass(b, e, 'desktop', { width: 1400, height: 900 }, false, g)]);
    passes.push([`phone ${i + 1}`, (b, e) => mainPass(b, e, 'phone', { width: 390, height: 844 }, true, g)]);
  });
  if (want('calm')) passes.push(['calm motion', calmCheck]);
  if (want('phone')) passes.push(['phone polish', phoneCheck]);
  if (want('sideways')) passes.push(['sideways pages', sidewaysCheck]);
  if (want('tabs')) passes.push(['supplies tabs', tabsCheck]);
  if (want('lines')) passes.push(['producer lines', linesCheck]);
  if (want('engineer')) passes.push(['engineer', engineerCheck]);
  if (want('bortho')) passes.push(['bortho', borthoCheck]);
  if (want('pressure')) passes.push(['pressure spike', pressureCheck]);
  if (want('boiler')) passes.push(['boiler taps', boilerCheck]);
  if (want('live')) passes.push(['shipping live', liveCheck]);
  if (want('perf')) passes.push(['perf recorder', perfCheck]);
  if (want('factory')) passes.push(['factory line', factoryCheck]);
  if (want('pages')) passes.push(['white pages', pagesCheck]);
  const run = ([label, fn]) => {
    const lines = [], errors = [], start = Date.now();
    return passLog.run(lines, async () => {
      let browser = null;
      try {
        browser = await chromium.launch();
        await fn(browser, errors);
      } catch (e) {
        errors.push(`${label}: the pass stopped: ${(e && e.stack) || e}`);
      } finally {
        if (browser) await browser.close().catch(() => {});
      }
      const secs = ((Date.now() - start) / 1000).toFixed(0);
      rawLog(`\n== ${label} (${secs} s${errors.length ? ', ' + errors.length + ' problem' + (errors.length > 1 ? 's' : '') : ''}) ==`);
      lines.forEach(l => rawLog(l));
      return { label, errors };
    });
  };
  let results;
  if (process.env.SERIAL) { results = []; for (const p of passes) results.push(await run(p)); }
  else results = await Promise.all(passes.map(run));
  const groups = [top.length ? ['version stamps', top] : null].concat(results.map(r => r.errors.length ? [r.label, r.errors] : null)).filter(Boolean);
  rawLog(`\nFull run ${((Date.now() - t0) / 1000).toFixed(0)} s${process.env.SERIAL ? ' (serial)' : ''}.`);
  if (groups.length) {
    rawLog('\nPROBLEMS:' + groups.map(([label, list]) => `\n[${label}]\n` + list.join('\n')).join('\n'));
    process.exit(1);
  }
  rawLog('\nAll clear.  Screenshots in tools/out/');
})();
