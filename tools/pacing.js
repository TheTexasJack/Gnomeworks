// Pacing table (P1): a simple greedy buyer, from a new save to the Wizard's last upgrade (Perpetual Pirouette).
// Reads every number from js/config.js and the real math from js/economy.js, so it follows the game.
//
// Run from the repo root:  node tools/pacing.js            (before and after the P1 lines, side by side)
//                          TAPS=1 node tools/pacing.js     (taps per second, above 0: a new save earns only by tapping; default 3)
//
// The buyer: taps the machine TAPS times a second the whole way.  At each step it looks at everything the shop shows
// that adds clicks per second (gnomes, Brass Knuckles, Faster Gears, Auto Poker, the x2 lines, the Wizard aura, Rally
// Cry, Warrior weapons) and picks the one with the smallest (time to afford + time to pay itself back).  It waits for
// that, buys it, and looks again.  It counts cogs from gnomes and taps only: items off the big gear, shinies, Wild
// Magic, the Megagnome, and the Packing Line are left out, so real players get there somewhat sooner.
// "Before" is the same config with the Necromancer, Cloner, and Matryoshka lines taken out.
// It changes nothing in the game.
const path = require('path');
const fs = require('fs');
const vm = require('vm');

const ROOT = path.resolve(__dirname, '..');
const TAPS = process.env.TAPS == null ? 3 : Number(process.env.TAPS);
const P1 = ['tinier', 'cloner', 'matryoshka'];

function load(withP1) {
  const ctx = { console, Math, Date, JSON };
  ctx.window = ctx;
  vm.createContext(ctx);
  ['js/util.js', 'js/config.js', 'js/economy.js', 'js/state.js'].forEach(f =>
    vm.runInContext(fs.readFileSync(path.join(ROOT, f), 'utf8'), ctx, { filename: f }));
  const C = ctx.GW.CONFIG;
  if (!withP1) C.oneTime = C.oneTime.filter(u => !(u.mult && P1.includes(u.mult.producer)));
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
    ['tiny', 'tinier', 'warrior', 'cloner', 'matryoshka', 'wizard'].forEach(k => { o[k] = (r[k] + (k === 'warrior' ? r.stick : 0)) / t; });
    return o;
  };
  let time = 0;
  const marks = {}, at = {};
  for (let guard = 0; guard < 200000 && !s.oneTime.wiz_pirouette; guard++) {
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
      continue;
    }
    // Wait for it, but stop early when a new shop entry would show, and look again.
    let wait = Math.max(0, best.cost - s.cogs) / inc;
    const seen = unlockAt();
    if (seen - s.cogsSeen < wait * inc) wait = (seen - s.cogsSeen) / inc;
    time += wait; s.cogs += wait * inc; s.cogsSeen += wait * inc;
    if (s.cogs + 1e-6 * best.cost < best.cost) continue;
    s.cogs = Math.max(s.cogs, best.cost);
    E.buy(s, best.kind, best.id);
    if (best.kind === 'producer') {
      if (s.producers[best.id] === 1 && marks[best.id] == null) marks[best.id] = time;
      if (best.id === 'wizard' && [10, 25, 50].includes(s.producers.wizard)) at[s.producers.wizard] = shares(s);
    }
  }
  return { marks, at, end: time, s };
}

const hms = t => { if (t == null) return '-'; const h = Math.floor(t / 3600), m = Math.round((t % 3600) / 60); return h ? `${h} h ${String(m).padStart(2, '0')} m` : `${m} m`; };
const pct = v => v == null ? '-' : (v * 100).toFixed(1) + '%';
const before = run(load(false)), after = run(load(true));
const names = { tiny: 'Tiny Gnome', tinier: 'Necromancer', warrior: 'Warrior', cloner: 'Cloner', matryoshka: 'Matryoshka', wizard: 'Wizard' };

console.log(`Greedy buyer, ${TAPS} taps a second, gnome and tap cogs only.\n`);
console.log('| Time to | Before | After |\n|---|---|---|');
[['cloner', 'First Cloner'], ['matryoshka', 'First Matryoshka'], ['wizard', 'First Wizard']].forEach(([k, label]) =>
  console.log(`| ${label} | ${hms(before.marks[k])} | ${hms(after.marks[k])} |`));
console.log(`| Perpetual Pirouette (the end) | ${hms(before.end)} | ${hms(after.end)} |`);
[10, 25, 50].forEach(n => {
  console.log(`\nShare of gnome output at ${n} Wizards\n\n| Gnome | Before | After |\n|---|---|---|`);
  Object.keys(names).forEach(k => console.log(`| ${names[k]} | ${pct(before.at[n] && before.at[n][k])} | ${pct(after.at[n] && after.at[n][k])} |`));
});
console.log('\nOwned at the end (before / after): ' + Object.keys(names).map(k => `${names[k]} ${before.s.producers[k]} / ${after.s.producers[k]}`).join(', '));
