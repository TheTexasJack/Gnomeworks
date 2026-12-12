// Builds js/whitepages.js (GW.WHITE_PAGES, the computer's White Pages tab, P3.7) from the map's locations file:
// every entry in `locations` and `added_places` except the region headings (type "region").  Each place gets a
// made-up number in the range set aside for fiction, (AAA) 555-0100 to 555-0199, behind its region's area code
// (CONFIG.shipping.whitePages).  A number never changes once given: every number already in js/whitepages.js is kept,
// a place that leaves the map keeps its number under `retired` (never handed out again; it gets it back if it
// returns), and a new place gets the next free number in its region, starting from a hash of its id so the list
// never runs in order.  Stops with an error if a region runs out of numbers.
// Run from the repo root after a map update:  node tools/whitepages.js
const fs = require('fs');
const path = require('path');
global.window = global; global.GW = {};
require('../js/config.js');
const W = GW.CONFIG.shipping.whitePages;

const ROOT = path.resolve(__dirname, '..');
const SRC = 'docs/lore/map/gnomadica-locations-v0.29.json';
const OUT = 'js/whitepages.js';
const UNNAMED = /\(name open\)/i;          // a place the map has not named yet ("Gnomerica 1 (name open)")

const regionId = name => name.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');
const pad = n => String(n).padStart(4, '0');
const phoneOf = (code, n) => '(' + code + ') ' + W.exchange + '-' + pad(n);
// FNV-1a, so the same id always starts its search at the same number.
const hash = s => { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619) >>> 0; } return h; };

function fail(msg) { console.error('tools/whitepages.js: ' + msg); process.exit(1); }

// The numbers already given (the file this tool wrote last time), by place id.
const given = {};
const outPath = path.join(ROOT, OUT);
if (fs.existsSync(outPath)) {
  global.GW = {};
  require(outPath);
  const old = GW.WHITE_PAGES || {};
  (old.places || []).concat(old.retired || []).forEach(p => { given[p.id] = p.phone; });
}

const src = JSON.parse(fs.readFileSync(path.join(ROOT, SRC), 'utf8'));
const regionName = {};
(src.locations.concat(src.added_places || [])).filter(l => l.type === 'region').forEach(l => { regionName[regionId(l.region)] = l.region; });
const places = [];
const seen = {};
src.locations.concat(src.added_places || []).forEach(loc => {
  if (loc.type === 'region') return;
  if (seen[loc.id]) fail('two places share the id "' + loc.id + '"');
  seen[loc.id] = true;
  const region = regionId(loc.region);
  if (!W.areaCodes[region]) fail('no area code for region "' + loc.region + '" (' + loc.name + '); add one to CONFIG.shipping.whitePages.areaCodes');
  const unnamed = UNNAMED.test(loc.name);
  const name = unnamed ? W.unnamed.replace('{region}', region === W.chart.id ? W.chart.name : loc.region) : loc.name;
  places.push({ id: loc.id, name, region, type: loc.type, unnamed });
});

// Keep every number already given; a number whose area code no longer matches (the place moved region) is retired.
const taken = {};                          // phone -> id
Object.keys(given).forEach(id => { if (taken[given[id]]) fail('two places share ' + given[id] + ' in ' + OUT); taken[given[id]] = id; });
const moved = [], added = [];
places.forEach(p => {
  const code = W.areaCodes[p.region], old = given[p.id];
  if (old && old.indexOf('(' + code + ')') === 0) { p.phone = old; return; }
  if (old) moved.push(p.name + ': ' + old);
  const span = W.last - W.first + 1, start = hash(p.id) % span;
  for (let i = 0; i < span; i++) {
    const phone = phoneOf(code, W.first + (start + i) % span);
    if (!taken[phone]) { p.phone = phone; taken[phone] = p.id; added.push(p.name + ' ' + phone); return; }
  }
  fail('region ' + p.region + ' (' + code + ') has run out of numbers: every one from ' + W.exchange + '-' + pad(W.first) + ' to ' + pad(W.last) + ' is taken');
});
const onMap = {};
places.forEach(p => { onMap[p.id] = p.phone; });
// Retired: every number given before that no place on the map holds now.
const retired = Object.keys(taken).filter(phone => onMap[taken[phone]] !== phone).map(phone => ({ id: taken[phone], phone }))
  .sort((a, b) => a.phone < b.phone ? -1 : 1);

places.sort((a, b) => a.name.localeCompare(b.name, 'en', { sensitivity: 'base' }) || (a.phone < b.phone ? -1 : 1));
const q = JSON.stringify;
const out = [];
out.push('/* GENERATED FILE: do not edit.  Rerun  node tools/whitepages.js  instead.');
out.push('   Source: ' + SRC + ' (map version ' + src.version + ') and CONFIG.shipping.whitePages in js/config.js.');
out.push('   places: every place on the map but the region headings, alphabetical; region = its region\'s id (gnomadica =');
out.push('   the whole chart); phone = its made-up number, kept forever once given.  unnamed = the map has no name for it yet.');
out.push('   retired: numbers once given to a place no longer on the map, never handed out again. */');
out.push('window.GW = window.GW || {};');
out.push('');
out.push('GW.WHITE_PAGES = {');
out.push('  source: ' + q(SRC) + ',');
out.push('  version: ' + q(String(src.version)) + ',');
out.push('  places: [');
places.forEach((p, i) => out.push('    { id: ' + q(p.id) + ', name: ' + q(p.name) + ', region: ' + q(p.region) + ', type: ' + q(p.type) +
  ', phone: ' + q(p.phone) + (p.unnamed ? ', unnamed: true' : '') + ' }' + (i < places.length - 1 ? ',' : '')));
out.push('  ],');
out.push('  retired: [' + retired.map(r => '\n    { id: ' + q(r.id) + ', phone: ' + q(r.phone) + ' }').join(',') + (retired.length ? '\n  ' : '') + ']');
out.push('};');
out.push('');
fs.writeFileSync(outPath, out.join('\n'));

// The report.
console.log('Wrote ' + OUT + ' from ' + SRC + ': ' + places.length + ' places (' + places.filter(p => p.unnamed).length + ' not named yet).');
console.log('\nPlaces per area code:');
Object.keys(W.areaCodes).forEach(r => {
  const n = places.filter(p => p.region === r).length;
  console.log('  (' + W.areaCodes[r] + ') ' + (regionName[r] || r) + ': ' + n + ', ' + (W.last - W.first + 1 - n) + ' numbers left');
});
console.log('\nNew numbers: ' + (added.length ? added.length : 'none'));
if (added.length && added.length <= 20) added.forEach(a => console.log('  ' + a));
if (moved.length) console.log('\nMoved region, old number retired: ' + moved.join('; '));
if (retired.length) console.log('\nRetired numbers: ' + retired.map(r => r.id + ' ' + r.phone).join(', '));
