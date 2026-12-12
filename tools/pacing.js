// Pacing table (P1, extended in P2 and P4): a simple greedy buyer, from a new save to the last upgrade: Bortho's
// Perpetual Key when Bortho exists, else the Engineer's Steam Whistle.
// Reads every number from js/config.js and the real math from js/economy.js, so it follows the game.
//
// Run from the repo root:  node tools/pacing.js            (before and after Bortho, side by side)
//                          TAPS=1 node tools/pacing.js     (taps per second, above 0: a new save earns only by tapping; default 3)
//
// The buyer: taps the machine TAPS times a second the whole way.  At each step it looks at everything the shop shows
// that adds clicks per second (gnomes, Brass Knuckles, Faster Gears, Auto Poker, the x2 lines, the Wizard aura, Rally
// Cry, Warrior weapons) and picks the one with the smallest (time to afford + time to pay itself back).  It waits for
// that, buys it, and looks again.  It counts cogs from gnomes and taps only: items off the big gear, shinies, Wild
// Magic, the Megagnome, and the Packing Line are left out, so real players get there somewhat sooner.
// "Before" is the same config with Bortho and his x2 line taken out (P4; P2's run took out the Engineer, P1's the
// Necromancer, Cloner, and Matryoshka lines: their tables are in those work orders' Results).  Shares count the
// Wizard's aura, as the game does.  It changes nothing in the game.
const path = require('path');
const fs = require('fs');
const vm = require('vm');

const ROOT = path.resolve(__dirname, '..');
const TAPS = process.env.TAPS == null ? 3 : Number(process.env.TAPS);
const NEW = 'bortho', PREV = 'engineer';

function load(withNew) {
  const ctx = { console, Math, Date, JSON };
  ctx.window = ctx;
  vm.createContext(ctx);
  ['js/util.js', 'js/config.js', 'js/economy.js', 'js/state.js'].forEach(f =>
    vm.runInContext(fs.readFileSync(path.join(ROOT, f), 'utf8'), ctx, { filename: f }));
  const C = ctx.GW.CONFIG;
  if (!withNew) {
    C.producers = C.producers.filter(p => p.id !== NEW);
    C.oneTime = C.oneTime.filter(u => !(u.mult && u.mult.producer === NEW));
  }
  return ctx.GW;
}

function run(GW) {
  const C = GW.CONFIG, E = GW.econ, s = GW.state.fresh();
  const income = st => E.rates(st).total + TAPS * E.tapValue(st);
  const copy = st => JSON.parse(JSON.stringify(st));
  // Everything worth buying for clicks per second: [kind, def, cost, apply].
  const options = () => {
    const out = [];
    C.producers.forEach(p => { if (E.isVisible(s, 'producer', p)) out.push(['producer', p.id, E.producerCost(s, p.id)]); });
    C.leveled.filter(u => u.id !== 'ratio').forEach(u => {
      if (E.isVisible(s, 'leveled', u) && s.leveled[u.id] < u.maxLevel) out.push(['leveled', u.id, E.leveledCost(s, u.id)]);
    });
    C.oneTime.filter(u => u.id !== 'wiz_wild').forEach(u => {
      if (!s.oneTime[u.id] && E.isVisible(s, 'oneTime', u)) out.push(['oneTime', u.id, u.cost]);
    });
    return out;
  };
  const gain = (kind, id) => { const t = copy(s), now = income(s); t.cogs = 1e300; E.buy(t, kind, id); return income(t) - now; };
  const unlockAt = () => {
    let next = Infinity;
    [C.producers, C.leveled, C.oneTime].forEach(list => list.forEach(d => {
      const n = d.unlock && d.unlock.cogsSeen;
      if (n != null && n > s.cogsSeen && n < next) next = n;
    }));
    return next;
  };
  const shares = st => {
    const r = E.rates(st), t = r.total, o = {};
    Object.keys(names).forEach(k => { o[k] = ((r[k] || 0) + (k === 'warrior' ? r.stick : 0)) / t; });
    return o;
  };
  const newDef = C.producers.find(p => p.id === NEW);
  const last = newDef ? 'bortho_key' : 'eng_whistle';
  let time = 0, unlocked = null;
  const marks = {}, at = {}, atNew = {}, ups = {};
  const seenMark = () => { if (newDef && unlocked == null && s.cogsSeen >= newDef.unlock.cogsSeen) unlocked = time; };
  for (let guard = 0; guard < 400000 && !s.oneTime[last]; guard++) {
    const inc = income(s);
    let best = null;
    options().forEach(([kind, id, cost]) => {
      const g = gain(kind, id);
      if (!(g > 0)) return;
      const score = Math.max(0, cost - s.cogs) / inc + cost / g;
      if (!best || score < best.score) best = { kind, id, cost, score };
    });
    if (!best) {   // an empty shop (a new save): tap until the next entry shows
      const w = (unlockAt() - s.cogsSeen) / inc;
      if (!isFinite(w)) throw new Error('nothing to buy at ' + time + ' s');
      time += w; s.cogs += w * inc; s.cogsSeen += w * inc;
      seenMark();
      continue;
    }
    // Wait for it, but stop early when a new shop entry would show, and look again.
    let wait = Math.max(0, best.cost - s.cogs) / inc;
    const seen = unlockAt();
    if (seen - s.cogsSeen < wait * inc) wait = (seen - s.cogsSeen) / inc;
    time += wait; s.cogs += wait * inc; s.cogsSeen += wait * inc;
    seenMark();
    if (s.cogs + 1e-6 * best.cost < best.cost) continue;
    s.cogs = Math.max(s.cogs, best.cost);
    E.buy(s, best.kind, best.id);
    if (best.kind === 'oneTime') ups[best.id] = time;
    if (best.kind === 'producer') {
      if (s.producers[best.id] === 1 && marks[best.id] == null) { marks[best.id] = time; if (best.id === NEW) marks.prevOwned = s.producers[PREV]; }
      if (best.id === 'wizard' && [10, 25, 50].includes(s.producers.wizard)) at[s.producers.wizard] = shares(s);
      if (best.id === NEW && [10, 25, 50].includes(s.producers[NEW])) atNew[s.producers[NEW]] = shares(s);
    }
  }
  atNew.end = shares(s);
  return { marks, at, atNew, ups, end: time, last, s, unlocked };
}

const hms = t => { if (t == null) return '-'; const h = Math.floor(t / 3600), m = Math.round((t % 3600) / 60); return h ? `${h} h ${String(m).padStart(2, '0')} m` : `${m} m`; };
const pct = v => v == null ? '-' : (v * 100).toFixed(1) + '%';
const names = { tiny: 'Tiny Gnome', tinier: 'Necromancer', warrior: 'Warrior', cloner: 'Cloner', matryoshka: 'Matryoshka', wizard: 'Wizard', engineer: 'Engineer', bortho: 'Bortho' };
const t0 = Date.now();
const before = run(load(false)), after = run(load(true));
const simSecs = ((Date.now() - t0) / 1000).toFixed(1);
const endName = r => r.last === 'bortho_key' ? 'Perpetual Key' : 'Steam Whistle';

console.log(`Greedy buyer, ${TAPS} taps a second, gnome and tap cogs only.  Before: no Bortho.  After: the game as it is.\n`);
console.log('| Time to | Before | After |\n|---|---|---|');
[['cloner', 'First Cloner'], ['matryoshka', 'First Matryoshka'], ['wizard', 'First Wizard'], [PREV, 'First Engineer']].forEach(([k, label]) =>
  console.log(`| ${label} | ${hms(before.marks[k])} | ${hms(after.marks[k])} |`));
[['eng_gaskets', 'Fresh Gaskets (5)'], ['eng_glass', 'Clean Glass (15)'], ['eng_rag', 'Lucky Rag (30)'], ['eng_whistle', 'Steam Whistle (50)'], ['wiz_pirouette', 'Perpetual Pirouette']].forEach(([k, label]) =>
  console.log(`| ${label} | ${hms(before.ups[k])} | ${hms(after.ups[k])} |`));
console.log(`| Bortho unlocks (32B seen) | - | ${hms(after.unlocked)} |`);
console.log(`| First Bortho | - | ${hms(after.marks[NEW])} |`);
[['bortho_oil', 'Fresh Oil (5)'], ['bortho_spring', 'Tighter Spring (15)'], ['bortho_cogs', 'Spare Cogs (30)'], ['bortho_key', 'Perpetual Key (50)']].forEach(([k, label]) =>
  console.log(`| ${label} | - | ${hms(after.ups[k])} |`));
console.log(`| The end | ${hms(before.end)} (${endName(before)}) | ${hms(after.end)} (${endName(after)}) |`);
console.log(`\nFirst Engineer to Bortho's unlock: ${hms(after.unlocked - after.marks[PREV])}; to the first Bortho: ${hms(after.marks[NEW] - after.marks[PREV])}.  Engineers owned at the first Bortho: ${after.marks.prevOwned}.`);
const table = (title, A, B, n) => {
  console.log(`\nShare of gnome output at ${n === 'end' ? 'the end' : n + ' ' + title}, the Wizard's aura counted\n\n| Gnome | Before | After |\n|---|---|---|`);
  Object.keys(names).forEach(k => console.log(`| ${names[k]} | ${pct(A[n] && A[n][k])} | ${pct(B[n] && B[n][k])} |`));
};
[10, 25, 50].forEach(n => table('Wizards', before.at, after.at, n));
[10, 50].forEach(n => table('Borthos', before.atNew, after.atNew, n));
table('', before.atNew, after.atNew, 'end');
console.log(`\n(The simulation took ${simSecs} s.)`);
console.log('\nOwned at the end (before / after): ' + Object.keys(names).map(k => `${names[k]} ${before.s.producers[k] || 0} / ${after.s.producers[k]}`).join(', '));
