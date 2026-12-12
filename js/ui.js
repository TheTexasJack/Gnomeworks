/* Everything the player sees outside the gears: shop, shelf, stats, crew, effects. */
window.GW = window.GW || {};

GW.ui = (function () {
  var C = GW.CONFIG, U = GW.util, E = GW.econ;
  var fmt = U.fmt, el = U.el, $ = U.$, $all = U.$all;
  var shopRows = [];   // { kind, def, row, costEl, ownedEl }
  var onBuy = null;

  // ---------- write only on change (P3.6) ----------
  // Every per-frame or per-quarter-second update goes through these.  Each element keeps the last value written
  // beside it (an expando, _gw), and the page is touched only when the new value differs, so an unchanged number
  // costs no style or layout work.  Code that writes these elements another way must not, or must clear _gw.
  function memo(e) { return e._gw || (e._gw = {}); }
  function setText(e, v) { var m = memo(e); if (m.text !== v) { m.text = v; e.textContent = v; } }
  function setHidden(e, v) { var m = memo(e); if (m.hidden !== v) { m.hidden = v; e.hidden = v; } }
  function setStyle(e, prop, v) { var m = memo(e), k = 's:' + prop; if (m[k] !== v) { m[k] = v; if (prop.charAt(0) === '-') e.style.setProperty(prop, v); else e.style[prop] = v; } }
  function setProp(e, prop, v) { var m = memo(e), k = 'p:' + prop; if (m[k] !== v) { m[k] = v; e[prop] = v; } }
  // classList.toggle with a force already leaves the page alone when nothing changes, so classes need no memo.

  // ---------- hats ----------
  function currentHat() {
    var q = /[?&]hat=([a-z_]+)/.exec(window.location.search);
    if (q) {
      var all = [C.hats.default].concat(Object.keys(C.hats.byMonth).map(function (k) { return C.hats.byMonth[k]; }));
      var found = all.filter(function (h) { return h.id === q[1]; })[0];
      if (found) return found;
    }
    return C.hats.byMonth[new Date().getMonth() + 1] || C.hats.default;
  }

  // Placeholder gnome drawn in SVG.  Real art replaces this later.
  function gnomeSVG(kind, hat) {
    var weapon = '';
    if (kind === 'warrior') {
      var w = E.weapon(GW.game.s);
      var icon = { 3: '🗡️', 4: '⚔️', 5: '🔨', 6: '🪄', 7: '🔱', 8: '🧙' }[w.value] || '🗡️';
      weapon = '<text x="46" y="44" font-size="22" class="weapon">' + icon + '</text>';
    }
    var trim = hat.trim ? '<text x="22" y="16" font-size="11" text-anchor="middle">' + hat.trim + '</text>' : '';
    return '<svg viewBox="0 0 64 72" class="gnome-svg" aria-hidden="true">' +
      '<ellipse cx="32" cy="68" rx="16" ry="3" fill="#000" opacity=".35"/>' +
      '<rect x="18" y="44" width="28" height="22" rx="9" fill="' + (kind === 'warrior' ? '#5b6b7a' : '#2f6b3a') + '"/>' +
      '<circle cx="32" cy="38" r="11" fill="#f2c9a0"/>' +
      '<path d="M21 40 Q32 64 43 40 Q32 48 21 40Z" fill="#eee"/>' +
      '<circle cx="32" cy="41" r="3" fill="#e08a7a"/>' +
      '<circle cx="28" cy="35" r="1.5" fill="#222"/><circle cx="36" cy="35" r="1.5" fill="#222"/>' +
      '<path d="M19 31 L32 2 L45 31 Z" fill="' + hat.color + '" stroke="rgba(0,0,0,.35)" stroke-width="1"/>' +
      '<rect x="18" y="29" width="28" height="4" rx="2" fill="rgba(255,255,255,.35)"/>' +
      trim + weapon + '</svg>';
  }

  // ---------- items ----------
  function emojiFile(e) {
    var cps = Array.from(e).map(function (c) { return c.codePointAt(0).toString(16); });
    if (cps.indexOf('200d') < 0) cps = cps.filter(function (c) { return c !== 'fe0f'; });
    return 'assets/emoji/' + cps.join('-') + '.svg';
  }

  function itemIcon(item, big) {
    var wrap = el('span', 'item-icon' + (big ? ' big' : '') + (item.tint ? ' tint-' + item.tint : '') + (item.pixel ? ' pixel' : ''));
    var src = item.img || (item.emoji ? emojiFile(item.emoji) : null);
    if (src) {
      var img = el('img'); img.src = src; img.alt = item.name; img.draggable = false;
      img.onerror = function () { wrap.textContent = item.emoji || '?'; }; // fall back to the device emoji
      wrap.appendChild(img);
    } else {
      wrap.textContent = item.emoji || '?';
    }
    return wrap;
  }

  // ---------- shop ----------
  var shopHeads = [], shopBox = null;
  function buildShop(container) {
    shopBox = container;
    container.innerHTML = '';
    shopHeads = [];
    var sections = [
      { title: 'Gnomes', kind: 'producer', list: C.producers },
      { title: 'Upgrades', kind: 'leveled', list: C.leveled },
      { title: 'Inventions & Weapons', kind: 'oneTime', list: C.oneTime }
    ];
    sections.forEach(function (sec) {
      var h = el('h3', 'shop-head', sec.title);
      container.appendChild(h); shopHeads.push(h);
      sec.list.forEach(function (def) {
        var row = el('button', 'shop-row');
        row.type = 'button';
        if (def.icon) {
          var ic = el('img', 'shop-icon'); ic.src = 'assets/icons/' + def.icon + '.webp'; ic.alt = ''; ic.draggable = false;
          row.appendChild(ic);
        }
        var left = el('div', 'shop-left');
        left.appendChild(el('div', 'shop-name', def.name));
        left.appendChild(el('div', 'shop-desc', def.desc));
        var right = el('div', 'shop-right');
        var costEl = el('div', 'shop-cost');
        var ownedEl = el('div', 'shop-owned');
        var meter = el('div', 'shop-meter'); var fill = el('i'); meter.appendChild(fill);
        right.appendChild(costEl); right.appendChild(ownedEl); right.appendChild(meter);
        row.appendChild(left); row.appendChild(right);
        row.addEventListener('click', function () { if (onBuy) onBuy(sec.kind, def.id); });
        container.appendChild(row);
        shopRows.push({ kind: sec.kind, def: def, row: row, costEl: costEl, ownedEl: ownedEl, head: h, fill: fill });
      });
    });
  }

  function updateShop(s) {
    if (shopBox && shopBox.closest('[hidden]')) return;   // a closed tab waits; the tab's click brings it up to date (P3.6)
    var headsVisible = {};
    shopRows.forEach(function (r) {
      var vis = E.isVisible(s, r.kind, r.def), cost, owned = '', done = false;
      if (r.kind === 'producer') { cost = E.producerCost(s, r.def.id); owned = 'Owned ' + s.producers[r.def.id]; }
      else if (r.kind === 'leveled') {
        done = s.leveled[r.def.id] >= r.def.maxLevel;
        cost = E.leveledCost(s, r.def.id); owned = 'Lv ' + s.leveled[r.def.id] + (done ? ' (max)' : '');
      } else { done = !!s.oneTime[r.def.id]; cost = r.def.cost; owned = done ? 'Owned' : ''; }
      if (r.kind === 'oneTime' && done) vis = false; // owned inventions leave the shop
      setHidden(r.row, !vis);
      if (vis) headsVisible[r.head.textContent] = r.head;
      setText(r.costEl, done ? '✔' : C.currency.icon + ' ' + fmt(cost));
      setText(r.ownedEl, owned);
      r.row.classList.toggle('done', done);
      var cant = !done && s.cogs < cost;
      r.row.classList.toggle('cant', cant);
      r.row.classList.toggle('ready', !done && !cant);
      setStyle(r.fill, 'width', (done ? 100 : Math.min(100, s.cogs / cost * 100)).toFixed(1) + '%');
      setProp(r.row, 'disabled', done);
    });
    shopHeads.forEach(function (h) { setHidden(h, !headsVisible[h.textContent]); });
  }

  // ---------- shelf ----------
  // Built once, then updated in place so open groups stay open while items roll in.
  var shelves = [];          // one per [data-shelf] container
  var openGroups = {};       // group id -> true, shared by both shelves
  var tierOrder = ['legendary', 'superrare', 'rare', 'uncommon', 'common'];

  function groupItems(gid) {
    var list = C.items.filter(function (i) { return i.group === gid; });
    var g = C.groups.filter(function (x) { return x.id === gid; })[0];
    if (g && g.layout === 'families') return list; // config order
    return list.sort(function (a, b) { return tierOrder.indexOf(a.tier) - tierOrder.indexOf(b.tier); });
  }

  function makeShelf(box) {
    box.innerHTML = '';
    var sh = { box: box, groups: {}, tiles: {}, foot: null };
    C.groups.forEach(function (g) {
      var items = groupItems(g.id);
      if (!items.length) return;
      var det = el('details', 'shelf-group');
      det.dataset.group = g.id;
      var sum = el('summary', 'shelf-sum');
      var name = el('span', 'shelf-gname', g.name);
      var newPill = el('span', 'new-pill', 'NEW');
      var count = el('span', 'shelf-gcount');
      sum.appendChild(name); sum.appendChild(newPill); sum.appendChild(count);
      det.appendChild(sum);
      var grid = el('div', 'shelf-grid' + (g.layout === 'families' ? ' families' : ''));
      var slots = items;
      if (g.layout === 'families') {
        // One row per family, one column per variant.  Missing variants leave a gap.
        slots = [];
        var famOrder = [];
        items.forEach(function (i) { if (famOrder.indexOf(i.family) < 0) famOrder.push(i.family); });
        famOrder.forEach(function (f) {
          g.variants.forEach(function (v) {
            slots.push(items.filter(function (i) { return i.family === f && i.variant === v; })[0] || null);
          });
        });
      }
      slots.forEach(function (item) {
        if (!item) { grid.appendChild(el('div', 'shelf-gap')); return; }
        var tile = el('div', 'shelf-tile unknown');
        tile.dataset.item = item.id;
        tile.style.borderColor = C.tiers[item.tier].color;
        tile.title = '???';
        var icon = el('span', 'item-icon', '?');
        var nm = el('div', 'tile-name', '???');
        var ct = el('div', 'tile-count');
        var badge = el('span', 'tile-new', 'NEW');
        tile.appendChild(badge); tile.appendChild(icon); tile.appendChild(nm); tile.appendChild(ct);
        grid.appendChild(tile);
        sh.tiles[item.id] = { tile: tile, icon: icon, name: nm, count: ct, known: false, item: item };
      });
      det.appendChild(grid);
      sum.addEventListener('click', function () { shelves.forEach(function (o) { if (o.groups[g.id]) groupCounts(o, g.id, GW.game.s); }); });
      det.addEventListener('toggle', function () {
        if (det.open) shelves.forEach(function (o) { if (o.groups[g.id]) groupCounts(o, g.id, GW.game.s); });
        openGroups[g.id] = det.open;
        shelves.forEach(function (o) { var d = o.groups[g.id]; if (d && d.det !== det && d.det.open !== det.open) d.det.open = det.open; });
        if (det.open) setTimeout(function () { markSeen(g.id); }, 2500);
      });
      box.appendChild(det);
      sh.groups[g.id] = { det: det, count: count, newPill: newPill, items: items };
    });
    sh.foot = el('div', 'shelf-foot');
    box.appendChild(sh.foot);
    return sh;
  }

  function markSeen(gid) {
    var s = GW.game.s, changed = false;
    groupItems(gid).forEach(function (i) { if (s.items[i.id] && !s.seen[i.id]) { s.seen[i.id] = true; changed = true; } });
    if (changed) updateShelf(s);
  }

  // A shelf in a closed tab, and the counts inside a closed group, wait until they show (P3.6): the Shelf tab's click,
  // and a group's summary click (before it opens), bring them up to date.
  function groupCounts(sh, gid, s) {
    sh.groups[gid].items.forEach(function (item) {
      var n = s.items[item.id] || 0;
      if (n) setText(sh.tiles[item.id].count, '\u00D7' + fmt(n));
    });
  }

  function updateShelf(s) {
    s.seen = s.seen || {};
    shelves.forEach(function (sh) {
      if (sh.box.closest('[hidden]')) return;
      var found = 0;
      Object.keys(sh.groups).forEach(function (gid) {
        var g = sh.groups[gid], have = 0, fresh = false;
        if (openGroups[gid] !== undefined && g.det.open !== openGroups[gid]) g.det.open = openGroups[gid];
        var open = g.det.open;
        g.items.forEach(function (item) {
          var n = s.items[item.id] || 0, t = sh.tiles[item.id];
          if (n) {
            have++;
            if (!t.known) {
              t.known = true;
              t.tile.classList.remove('unknown');
              t.tile.title = item.name + ' (' + C.tiers[item.tier].label + ')';
              var ic = itemIcon(item); t.tile.replaceChild(ic, t.icon); t.icon = ic;
              t.name.textContent = item.name;
            }
            if (open) setText(t.count, '\u00D7' + fmt(n));
            var isNew = !s.seen[item.id];
            t.tile.classList.toggle('is-new', isNew);
            if (isNew) fresh = true;
          }
        });
        found += have;
        setText(g.count, have + ' / ' + g.items.length);
        setHidden(g.newPill, !fresh);
        g.det.classList.toggle('complete', have === g.items.length);
      });
      setText(sh.foot, 'Found ' + found + ' of ' + C.items.length);
    });
  }

  function buildShelf(s) {
    if (!shelves.length) shelves = $all('[data-shelf]').map(makeShelf);
    updateShelf(s);
  }

  // Each row flashes at most once per CONFIG.floor.shelfFlashSeconds, however many of that item land (P3.6).
  var lastFlash = {};
  function flashShelf(itemId) {
    var now = performance.now();
    if (now - (lastFlash[itemId] || -1e9) < C.floor.shelfFlashSeconds * 1000) return;
    lastFlash[itemId] = now;
    shelves.forEach(function (sh) {
      var t = sh.tiles[itemId] && sh.tiles[itemId].tile;
      if (t) { t.classList.remove('flash'); void t.offsetWidth; t.classList.add('flash'); }
    });
  }

  // ---------- stats ----------
  function updateStats(s) {
    var box = $('#stats');
    if (!box || box.closest('[hidden]')) return;
    var r = E.rates(s), w = E.weapon(s);
    var totalClicks = 0;
    GW.state.SOURCES.forEach(function (k) { totalClicks += s.clicks[k] || 0; });
    var supers = C.items.filter(function (i) { return i.tier === 'superrare' || i.tier === 'legendary'; })
      .reduce(function (a, i) { return a + (s.items[i.id] || 0); }, 0);
    var rows = [
      ['Clicks by who clicked it', null],
      ['You (' + fmt(s.stats.taps) + ' taps)', s.clicks.tap],
      ['Tiny Gnomes', s.clicks.tiny],
      ['Skeleton Crew (Necromancers)', s.clicks.tinier],
      ['Warrior Gnomes', s.clicks.warrior],
      ['Gnome on a Stick', s.clicks.stick],
      ['Gnome Cloners', s.clicks.cloner || 0],
      ['Matryoshka Gnomes', s.clicks.matryoshka || 0],
      ['Gnome Wizards', s.clicks.wizard || 0],
      ['Gnome Engineers', s.clicks.engineer || 0],
      ['Borthos', s.clicks.bortho || 0],
      ['Total clicks', totalClicks],
      ['The machine', null],
      ['Items made', s.itemsMade],
      ['Clicks per item', E.clicksPerItem(s)],
      ['Super rares and legendaries', supers],
      ['Lucky Sprockets', s.stats.sprockets],
      ['Events', null],
      ['Wild Magic spells', s.stats.wildEvents || 0],
      ['Spells fully broken', s.stats.wildCleared || 0],
      ['Clones splooshed', s.stats.clonesSplooshed || 0],
      ['Clones that got away', s.stats.clonesEscaped || 0],
      ['Megagnome helps', s.stats.megaHelps || 0],
      ['Hunts', s.mega ? s.mega.hunts : 0],
      ['Hunt kills', s.mega ? s.mega.kills : 0],
      ['Banana Monsters beaten', s.mega ? s.mega.bossKills : 0],
      ['Pressure Spikes vented', s.stats.pressureVented || 0],
      ['Pressure Spikes blown', s.stats.pressureBlown || 0],
      ['Best Pressure Spike combo', s.stats.pressureBestCombo || 0],
      ['Cogs', null],
      ['Lifetime cogs', s.cogsSeen],
      ['From items', s.bonusCogs.items],
      ['From Lucky Sprockets', s.bonusCogs.sprockets],
      ['Gnome clicks per second', r.total],
      ['Best per second', s.stats.bestCps],
      ['Your tap hits for', E.tapValue(s)],
      ['Warrior weapon', w.name + ' (' + w.value + (w.stick ? ' +1' : '') + ')'],
      ['Time played', U.fmtTime(s.stats.playSeconds)]
    ];
    // The table is built once (the rows never change in number or order); after that only changed cells are written (P3.6).
    if (!statCells || statCells.box !== box || statCells.cells.length !== rows.length) {
      var table = el('table', 'stats-table'), cells = [];
      rows.forEach(function (row) {
        var tr = el('tr');
        if (row[1] === null) { tr.className = 'stats-sec'; var th = el('th'); th.colSpan = 2; tr.appendChild(th); cells.push([th, null]); }
        else { var a = el('td'), b = el('td'); tr.appendChild(a); tr.appendChild(b); cells.push([a, b]); }
        table.appendChild(tr);
      });
      box.innerHTML = '';
      box.appendChild(table);
      statCells = { box: box, cells: cells };
    }
    rows.forEach(function (row, i) {
      var c = statCells.cells[i];
      setText(c[0], row[0]);
      if (c[1]) setText(c[1], typeof row[1] === 'number' ? fmt(row[1]) : String(row[1]));
    });
  }
  var statCells = null;

  // ---------- crew strip under the machine + the Shop Floor ----------
  var F = C.floor;
  function crewImg(name) { return 'assets/crew/' + name + '.webp'; }

  // Which picture a station part shows right now (upgrades and count stages can swap it).
  function partImg(s, pid, part) {
    var img = part.img, h = part.h;
    if (part.upgrade) Object.keys(part.upgrade).forEach(function (u) { if (s.oneTime[u]) img = part.upgrade[u]; });
    if (part.stages) {
      for (var i = 0; i < part.stages.length; i++) {
        if ((s.producers[pid] || 0) >= part.stages[i][0]) { img = part.stages[i][1]; h = part.stages[i][2] || h; break; }
      }
    }
    return { img: img, h: h };
  }

  function stationSig(s) {
    return E.weapon(s).value + '#' + (s.mega ? s.mega.food : 0) + '#' + Object.keys(F.stations).map(function (pid) {
      return pid + ':' + countFor(s, pid) + ':' + F.stations[pid].parts.map(function (p) { return partImg(s, pid, p).img; }).join(',');
    }).join('|');
  }

  function countFor(s, pid) { return pid === 'mega' ? (s.mega && s.mega.owned ? 1 : 0) : (s.producers[pid] || 0); }
  var crewSig = '', floorSig = '', floorBuilt = false, slotEls = [];
  function updateCrew(s) {
    var sig = stationSig(s);
    if (sig === crewSig) return;
    crewSig = sig;
    var box = $('#crew');
    box.innerHTML = '';
    C.producers.forEach(function (p) {
      var n = s.producers[p.id], st = F.stations[p.id];
      if (!n || !st) return;
      var group = el('div', 'crew-group crew-' + p.id);
      var im = el('img', 'crew-thumb'); im.alt = p.name;
      im.src = p.icon ? 'assets/icons/' + p.icon + '.webp' : crewImg(partImg(s, p.id, st.parts[0]).img);
      group.appendChild(im);
      group.title = p.name + ' \u00D7' + fmt(n);
      var cnt = el('span', 'crew-count');
      cnt.appendChild(el('span', 'crew-name', p.name + ' '));
      cnt.appendChild(document.createTextNode('\u00D7' + fmt(n)));
      group.appendChild(cnt);
      box.appendChild(group);
    });
    if (s.mega && s.mega.owned) {
      var mg = el('div', 'crew-group crew-mega');
      mg.title = 'The Megagnome: ' + s.mega.food + ' of ' + C.mega.maxFood + ' food';
      var mi = el('img', 'crew-thumb'); mi.alt = 'Megagnome'; mi.src = 'assets/icons/icon_mega.webp';
      mg.appendChild(mi);
      var mc = el('span', 'crew-count');
      mc.appendChild(el('span', 'crew-name', 'Megagnome '));
      mc.appendChild(document.createTextNode('\uD83C\uDF56' + s.mega.food + '/' + C.mega.maxFood));
      mg.appendChild(mc);
      box.appendChild(mg);
    }
    if (!box.children.length) box.appendChild(el('div', 'crew-empty', 'No gnomes yet.  Tap the little gear!'));
    updateFloor(s);
  }

  var tallQuery = window.matchMedia('(max-width: 720px)');
  function layout() { return F.layouts[tallQuery.matches ? 'tall' : 'wide']; }

  function buildFloor() {
    var floor = $('#floor');
    floor.innerHTML = '';
    slotEls = [];
    var L = layout();
    floor.style.backgroundImage = "url('" + GW.theme.img(L.bg) + "')";
    $('#machine').style.setProperty('--floor-aspect', L.aspect);
    var wh = L.aspect.split('/');
    $('#machine').style.setProperty('--floor-ratio', (parseFloat(wh[0]) / parseFloat(wh[1])).toFixed(4));
    var belt = el('div', 'belt');
    belt.style.left = L.belt.left + '%'; belt.style.width = L.belt.width + '%';
    belt.style.top = L.belt.top + '%'; belt.style.height = L.belt.height + '%';
    beltReset();
    var strip = el('div', 'belt-strip');   // the texture, moving on transform (P3.5), one slot per step (P3.8)
    var reach = L.belt.width / F.belt.slots + F.belt.tile;   // room for one slot's slide from any stripe offset
    strip.style.left = (-reach) + 'cqw'; strip.style.width = 'calc(100% + ' + reach + 'cqw)';
    belt.appendChild(strip);
    floor.appendChild(belt);
    BT.strip = strip; BT.tex = 0;
    floor.style.setProperty('--ride-top', L.belt.ride + '%');
    floor.style.setProperty('--ride-from', L.belt.left + '%');
    L.slots.forEach(function (xy) {
      var st = el('div', 'station'); st.style.left = xy[0] + '%'; st.style.bottom = (100 - xy[1]) + '%';
      var plate = el('div', 'plate', '???'); plate.style.left = xy[0] + '%'; plate.style.top = (xy[1] + L.plateDrop) + '%';
      plate.style.width = L.plateW + 'cqw'; plate.style.fontSize = L.plateFont + 'cqw';
      floor.appendChild(st); floor.appendChild(plate);
      slotEls.push({ st: st, plate: plate });
    });
    floor.appendChild(el('div', 'belt-items'));
    floorBuilt = true;
    floorSig = '';
  }
  tallQuery.addEventListener('change', function () { buildFloor(); updateFloor(GW.game.s); });

  function updateFloor(s) {
    if (!floorBuilt) buildFloor();
    var sig = stationSig(s);
    if (sig === floorSig) return;
    floorSig = sig;
    var used = {};
    Object.keys(F.stations).forEach(function (pid) {
      var cfg = F.stations[pid], slot = slotEls[cfg.slot], n = countFor(s, pid);
      used[cfg.slot] = true;
      slot.st.innerHTML = '';
      delete anims[pid];
      if (!n) { if (loops[pid]) { loopOff(loops[pid]); delete loops[pid]; } helpWanted(slot); return; }
      slot.st.className = 'station';
      var parts = [];
      cfg.parts.forEach(function (part) {
        var pi = partImg(s, pid, part);
        var wrap = el('span', 'part');
        wrap.style.height = (pi.h * layout().scale) + 'cqh';
        if (part.z) wrap.style.zIndex = part.z;
        if (part.anim === 'spin') wrap.classList.add('part-spin');
        if (part.cls) wrap.classList.add(part.cls);
        if (part.overlap) wrap.style.marginRight = -(part.overlap * (layout().scale < 1 ? 0.9 : 1)) + 'cqw';
        var im = el('img', 'f-static'); im.src = crewImg(pi.img); im.alt = ''; im.draggable = false;
        wrap.appendChild(im);
        var act = actionFor(pi.img);
        if (act) {
          var ai = el('img', 'f-action'); ai.src = crewImg(act); ai.alt = ''; ai.draggable = false;
          if (part.actionDx) ai.style.transform = 'translateX(' + part.actionDx + '%)';
          wrap.appendChild(ai);
        }
        addHat(wrap, pi.img, act, part.actionDx || 0);
        if (part.weapon) addWeapon(wrap, s);
        if (part.fx) {
          var fxi = el('img', 'f-swirl'); fxi.src = crewImg(part.fx); fxi.alt = ''; fxi.draggable = false;
          wrap.insertBefore(fxi, wrap.firstChild);
        }
        if (part.anim === 'loop') loopPart(pid, wrap, part.loop);
        if (part.anim === 'hit') {
          var sl = el('img', 'f-slash'); sl.src = crewImg('slash'); sl.alt = ''; sl.draggable = false;
          wrap.appendChild(sl);
        }
        slot.st.appendChild(wrap);
        parts.push({ el: wrap, anim: part.anim || 'boing', hasAction: !!act });
      });
      // The boiler's invisible tap area (P3.2, js/pressure.js listens for it; sized in css from CONFIG.pressure.boiler).
      if (pid === 'engineer') { var bt = el('div', 'boiler-tap'); bt.setAttribute('aria-hidden', 'true'); slot.st.appendChild(bt); }
      // Bortho's cabinet tap area (P4, js/bortho.js listens for it; sized in css from CONFIG.floor.stations.bortho.cabinet).
      if (cfg.cabinet) { var ct = el('div', 'cabinet-tap'); ct.setAttribute('aria-hidden', 'true'); slot.st.appendChild(ct); }
      anims[pid] = { parts: parts, next: performance.now() + Math.random() * 800 };
      slot.plate.textContent = pid === 'mega' ? cfg.label : cfg.label + ' \u00D7' + fmt(n);
      slot.plate.classList.remove('locked');
    });
    slotEls.forEach(function (slot, i) { if (!used[i]) helpWanted(slot); });
    fitPlates();
  }

  // ---------- plates shrink to fit (P2) ----------
  // A plate whose text is wider than plateFit of the plate makes its text smaller until it fits; a plate that fits
  // keeps the layout's plateFont.  Sizes stay in cqw, so a fit holds as the floor grows or shrinks.  The floor is
  // hidden outside the Shop Floor view, so a fit that cannot measure waits for the floor to show (syncLoops), and the
  // page's fonts arriving late fit again.
  var platesDirty = false;
  function fitPlates() {
    var L = layout();
    platesDirty = false;
    slotEls.forEach(function (slot) {
      var p = slot.plate;
      p.style.fontSize = L.plateFont + 'cqw';
      var room = p.getBoundingClientRect().width * F.plateFit;
      if (!(room > 0)) { platesDirty = true; return; }
      var r = document.createRange(); r.selectNodeContents(p);
      var need = r.getBoundingClientRect().width;
      if (need > room) p.style.fontSize = (L.plateFont * room / need) + 'cqw';
    });
  }
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { platesDirty = true; });

  // ---------- loop parts (P2, the Engineer) ----------
  // A loop part shows exactly one of three pictures: its loop (an animated WebP), its rest still (f-static), or its
  // action still (f-action).  On the Shop Floor, not paused, Calm off: the loop, started over from its first frame
  // each time it shows again.  Paused or away from the Shop Floor: the rest still.  Calm: the rest still, swapping to
  // the action still on the crew's Calm beat (playPart).  The picture's own frames fix the loop's length, so nothing
  // ties it to the gnome count.  Each showing is a new blob URL of the one downloaded copy: the one way found that
  // restarts an animated picture from its first frame every time (Chromium, 2026-12-11: a new element or a changed
  // #fragment on the same address picked up mid-loop).  Opened from disk (no fetch), it falls back to the file itself.
  // Its sounds (loopCues) play at their moments into each pass: the hiss (sfx chatter) at CONFIG.floor.loop[name].hissAt,
  // and each of its `sounds` files (P4, Bortho) at its `at`, all through the chatter switch and budget.  Under Calm they
  // keep the same moments on a clock that starts when Calm shows him.
  var loops = {}, loopBlobs = {}, loopSeq = 0;
  // A loop's cues, sorted by time: { at, file } (file null for the hiss).
  function loopCues(T) {
    var cues = (T.sounds || []).map(function (c) { return { at: c.at, file: c.file }; });
    if (T.hissAt != null) cues.push({ at: T.hissAt, file: null });
    return cues.sort(function (a, b) { return a.at - b.at; });
  }
  function cueStart(lp, t0) { lp.t0 = t0; lp.cue = 0; }
  function loopBlob(name) {
    if (!loopBlobs[name]) {
      loopBlobs[name] = window.fetch && location.protocol !== 'file:' ? fetch(crewImg(name)).then(function (r) { if (!r.ok) throw new Error(r.status); return r.blob(); })
        .catch(function () { return null; }) : Promise.resolve(null);
    }
    return loopBlobs[name];
  }
  function loopPart(pid, wrap, name) {
    var lp = loops[pid];
    if (!lp || lp.name !== name) {
      if (lp) loopOff(lp);
      lp = loops[pid] = { name: name, mode: 'off', img: null, url: null, seq: 0, t0: null, cue: 0, cues: loopCues(F.loop[name]) };
    }
    lp.wrap = wrap;
    if (lp.img) { wrap.appendChild(lp.img); wrap.classList.add('looping'); }   // a rebuilt station keeps the running loop
    loopBlob(name);
  }
  function loopOn(lp) {
    var seq = lp.seq = ++loopSeq;
    loopBlob(lp.name).then(function (blob) {
      if (lp.seq !== seq) return;
      var url = blob ? URL.createObjectURL(blob) : null;
      var im = el('img', 'f-loop'); im.alt = ''; im.draggable = false;
      im.src = url || crewImg(lp.name) + '#' + seq;
      var show = function () {
        if (lp.seq !== seq) { if (url) URL.revokeObjectURL(url); return; }
        lp.img = im; lp.url = url;
        lp.wrap.appendChild(im); lp.wrap.classList.add('looping');
        cueStart(lp, performance.now());
      };
      if (im.decode) im.decode().then(show, show); else show();
    });
  }
  function loopOff(lp) {
    lp.seq = ++loopSeq;
    if (lp.img) lp.img.remove();
    if (lp.url) URL.revokeObjectURL(lp.url);
    lp.img = lp.url = null;
    if (lp.wrap) lp.wrap.classList.remove('looping');
  }
  function syncLoops(now, s) {
    // GW.calm() only on the floor: reading the device's reduced-motion query every frame on every view kept Chrome
    // from ever sending its change event, so the device lock never let go (calmCheck, found in P2).
    var on = s.view === 'floor' && !s.paused, calm = on && GW.calm();
    if (platesDirty && s.view === 'floor') fitPlates();
    Object.keys(loops).forEach(function (pid) {
      var lp = loops[pid], T = F.loop[lp.name], want = !on ? 'off' : calm ? 'calm' : 'loop';
      if (want !== lp.mode) {
        lp.mode = want;
        loopOff(lp);
        lp.t0 = want === 'calm' ? now : null;   // the loop's clock starts when its picture shows (loopOn)
        lp.cue = 0;
        if (want === 'loop') loopOn(lp);
      }
      if (lp.t0 == null || !lp.cues.length) return;
      // Play every cue that is due; one more than a pass late (a hidden tab) is skipped, and the clock catches up.
      if (now - lp.t0 > T.ms * 2) { lp.t0 += Math.floor((now - lp.t0) / T.ms) * T.ms - T.ms; lp.cue = 0; }
      while (now >= lp.t0 + lp.cues[lp.cue].at) {
        var c = lp.cues[lp.cue];
        if (now - (lp.t0 + c.at) < T.ms) GW.sfx.chatter(pid, c.file && { file: c.file, vol: T.soundVolume });
        lp.cue += 1;
        if (lp.cue >= lp.cues.length) { lp.cue = 0; lp.t0 += T.ms; }
      }
    });
  }

  function actionFor(img) {
    if (/_static$/.test(img)) return img.replace(/_static$/, '_action');
    return { matry_closed: 'matry_open' }[img] || null;
  }

  function addHat(wrap, img, act, dx) {
    var spots = C.hats.spots, sp = spots[img];
    if (!sp) return;
    var sa = (act && spots[act]) || sp;
    var hat = currentHat();
    var im = el('img', 'f-hat'); im.src = 'assets/hats/hat_' + hat.id + '.webp'; im.alt = ''; im.draggable = false;
    im.style.setProperty('--hx', sp[0] + '%'); im.style.setProperty('--hy', sp[1] + '%'); im.style.setProperty('--hw', sp[2] + '%');
    im.style.setProperty('--hxa', (sa[0] + dx) + '%'); im.style.setProperty('--hya', sa[1] + '%'); im.style.setProperty('--hwa', sa[2] + '%');
    wrap.appendChild(im);
  }

  function addWeapon(wrap, s) {
    var W = F.weapons, w = W.byValue[E.weapon(s).value];
    if (!w) return;
    var im = el('img', 'f-weapon'); im.src = crewImg(w.img); im.alt = ''; im.draggable = false;
    // Width as a share of the warrior picture's width (picture is 486 x 560).
    im.style.width = (w.len * 560 / 486 * 100) + '%';
    im.style.setProperty('--grip', W.grip + '%');
    im.style.setProperty('--fx', W.fist[0] + '%'); im.style.setProperty('--fy', W.fist[1] + '%');
    im.style.setProperty('--fxa', W.fistAct[0] + '%'); im.style.setProperty('--fya', W.fistAct[1] + '%');
    im.style.setProperty('--rot', W.rot + 'deg'); im.style.setProperty('--rota', W.rotAct + 'deg');
    wrap.appendChild(im);
  }

  // ---------- squish and boing ----------
  var anims = {};
  function animateFloor(now, s) {
    syncLoops(now, s);
    beltTick(now, s);
    if (s.view !== 'floor' || s.paused) return;
    var calm = GW.calm();   // calm motion (device or Info tab switch): frame swaps only, slower, no squash
    var r = E.rates(s), A = F.anim;
    Object.keys(anims).forEach(function (pid) {
      var a = anims[pid];
      if (!a.parts.length || now < a.next) return;
      if (pid === 'mega') {
        a.next = now + A.megaEvery * 1000 * (0.85 + Math.random() * 0.3);
        a.parts.forEach(function (p) { playPart(p, A.megaJiggle * 1000, calm); });
        return;
      }
      var rate = pid === 'warrior' ? (s.producers.warrior || 0) * E.producerDef('warrior').swipesPerSec : (r[pid] || 0);
      var period = Math.max(A.fastest, Math.min(A.slowest, A.slowest / (1 + Math.log10(1 + rate))));
      if (calm) period = Math.max(period, 1.4);
      a.next = now + period * 1000 * (0.85 + Math.random() * 0.3);
      var d = Math.min(A.boing, period * 0.85) * 1000;
      a.parts.forEach(function (p) { playPart(p, d, calm); });
      if (!loops[pid]) setTimeout(function () { GW.sfx.chatter(pid); }, d * 0.36);   // a loop part hisses on its own beat (syncLoops)
    });
  }

  function playPart(p, d, calm) {
    var e = p.el;
    if (p.anim === 'none' || (p.anim === 'loop' && !calm)) return;   // a loop part moves only in its picture
    if (calm) {
      // Gentle version: swap to the action pose and back, nothing moves or shakes.
      if (p.hasAction || p.anim === 'hit' || e.querySelector('.f-weapon')) {
        setTimeout(function () { e.classList.add('act'); }, d * 0.36);
        setTimeout(function () { e.classList.remove('act'); }, d * 1.6);
      }
      return;
    }
    if (p.anim === 'jiggle') {
      // Megagnome: a soft belly jiggle while he stands around.  Skipped mid-chomp and when motion is reduced.
      var im = e.querySelector('.f-static');
      if (calm || (im && im.src.indexOf('mega_idle') < 0)) return;
      e.animate([
        { transform: 'scale(1, 1)' },
        { transform: 'scale(1.045, 0.955)', offset: 0.25 },
        { transform: 'scale(0.975, 1.03)', offset: 0.5 },
        { transform: 'scale(1.015, 0.99)', offset: 0.75 },
        { transform: 'scale(1, 1)' }
      ], { duration: d, easing: 'ease-in-out' });
      return;
    }
    if (p.anim === 'spin') {
      // Wizard: flips to the upside-down pose and spins in place, swirl flaring behind him.
      var turns = d > 450 ? 1 : 2;
      setTimeout(function () {
        e.classList.add('act', 'spinning');
        e.animate([{ transform: 'rotate(0deg) scale(1)' }, { transform: 'rotate(' + (180 * turns) + 'deg) scale(.92)' }, { transform: 'rotate(' + (360 * turns) + 'deg) scale(1)' }],
          { duration: d * 1.1, easing: 'ease-in-out' });
        setTimeout(function () { e.classList.remove('act', 'spinning'); }, d * 1.1);
      }, d * 0.2);
      return;
    }
    if (p.anim === 'hit') {
      setTimeout(function () {
        e.classList.add('act');
        e.animate([{ transform: 'rotate(0)' }, { transform: 'rotate(7deg)' }, { transform: 'rotate(-4deg)' }, { transform: 'rotate(0)' }],
          { duration: d * 0.9, easing: 'ease-out' });
        setTimeout(function () { e.classList.remove('act'); }, d * 0.6);
      }, d * 0.38);
      return;
    }
    e.animate([
      { transform: 'scale(1, 1)' },
      { transform: 'scale(1.12, 0.86)', offset: 0.3 },
      { transform: 'scale(0.92, 1.12)', offset: 0.45 },
      { transform: 'scale(1.04, 0.97)', offset: 0.7 },
      { transform: 'scale(1, 1)' }
    ], { duration: d, easing: 'ease-in-out' });
    if (p.hasAction || e.querySelector('.f-weapon')) {
      setTimeout(function () { e.classList.add('act'); }, d * 0.36);
      setTimeout(function () { e.classList.remove('act'); }, d * 1.05);
    }
  }

  function helpWanted(slot) {
    slot.st.className = 'station hiring';
    slot.st.innerHTML = '';
    var im = el('img'); im.src = GW.theme.img(crewImg('help_wanted')); im.alt = 'Help wanted'; im.draggable = false; im.style.height = (15 * layout().scale) + 'cqh';
    slot.st.appendChild(im);
    slot.plate.textContent = '???';
    slot.plate.classList.add('locked');
  }

  // ---------- the stop-and-go belt (P3.8) ----------
  // CONFIG.floor.belt.slots slots along the belt.  An item appears in the first slot (a quick fade in), the belt
  // holds holdSeconds, then every item and the texture slide one slot right in slideSeconds; the item in the last
  // slot fades out as it slides off.  With the first slot free and nothing waiting the belt stays still (idle).
  // Under Calm motion nothing slides: items fade out and back in one slot along, and the texture holds still.
  // The belt keeps its own clock, which stops while paused (its animations pause with it).  Everything moves on
  // transform and opacity (Web Animations), so nothing changes layout during a slide.  Off the Shop Floor the belt
  // is cleared.
  var BT = { items: [], phase: 'idle', clock: 0, end: 0, last: null, anims: [], held: false, strip: null, tex: 0 };
  function beltStep() { return layout().belt.width / F.belt.slots; }
  function beltTf(i) { return 'translateX(' + ((i + 0.5) * beltStep()).toFixed(3) + 'cqw) translate(-50%, -85%)'; }
  function stripTf(x) { return 'translateX(' + x.toFixed(3) + 'cqw)'; }
  function beltAnim(e, frames, ms, opts) {
    var a = e.animate(frames, Object.assign({ duration: ms, fill: 'forwards' }, opts || {}));
    if (BT.held) a.pause();
    BT.anims.push(a);
    return a;
  }
  function beltReset() {
    BT.anims.forEach(function (a) { a.cancel(); });
    BT.items.forEach(function (it) { it.el.remove(); });
    BT.anims = []; BT.items = []; BT.phase = 'idle'; BT.held = false;
  }
  function beltReady() {
    return GW.game.s.view === 'floor' && !GW.game.s.paused && BT.phase === 'idle' && !!$('#floor .belt-items');
  }
  function beltItem(item) {
    var box = $('#floor .belt-items');
    if (!box) return;
    var p = el('div', 'belt-item tier-' + item.tier);
    p.appendChild(itemIcon(item));
    p.style.transform = beltTf(0);
    box.appendChild(p);
    BT.items.push({ el: p, i: 0 });
    beltAnim(p, [{ opacity: 0 }, { opacity: 1 }], F.belt.fadeSeconds * 1000, { fill: 'none' });
    BT.phase = 'hold'; BT.end = BT.clock + F.belt.holdSeconds * 1000;
  }
  function beltSlide() {
    var ms = F.belt.slideSeconds * 1000, calm = GW.calm(), last = F.belt.slots - 1;
    BT.anims = [];
    BT.items.forEach(function (it) {
      var a = beltTf(it.i), b = beltTf(it.i + 1), off = it.i >= last;
      if (calm) beltAnim(it.el, off ? [{ opacity: 1 }, { opacity: 0 }]
        : [{ opacity: 1, transform: a }, { opacity: 0, transform: a, offset: 0.5 }, { opacity: 0, transform: b, offset: 0.5 }, { opacity: 1, transform: b }], ms);
      else beltAnim(it.el, off ? [{ transform: a, opacity: 1 }, { transform: b, opacity: 0 }] : [{ transform: a }, { transform: b }], ms, { easing: 'ease-in-out' });
    });
    if (!calm && BT.strip) {
      var to = BT.tex + beltStep();
      beltAnim(BT.strip, [{ transform: stripTf(BT.tex) }, { transform: stripTf(to) }], ms, { easing: 'ease-in-out' });
      BT.tex = to % F.belt.tile;   // the stripes repeat every tile, so the wrap is invisible
    }
    BT.phase = 'slide'; BT.end = BT.clock + ms;
  }
  function beltSettle() {
    BT.items = BT.items.filter(function (it) {
      it.i += 1;
      if (it.i >= F.belt.slots) { it.el.remove(); return false; }
      it.el.style.transform = beltTf(it.i);
      return true;
    });
    if (BT.strip) BT.strip.style.transform = stripTf(BT.tex);
    BT.anims.forEach(function (a) { a.cancel(); });
    BT.anims = [];
    BT.phase = 'idle';
  }
  function beltInfo() {   // for the smoke test
    return { phase: BT.phase, clock: BT.clock, items: BT.items.map(function (it) { return it.i; }), tex: BT.tex, anims: BT.anims.length };
  }
  function beltTick(now, s) {
    if (s.view !== 'floor') { if (BT.items.length || BT.phase !== 'idle') beltReset(); BT.last = null; return; }
    var hold = !!s.paused;
    if (hold !== BT.held) { BT.held = hold; BT.anims.forEach(function (a) { if (hold) a.pause(); else a.play(); }); }
    var dt = BT.last === null ? 0 : Math.max(0, Math.min(now - BT.last, 250));
    BT.last = now;
    if (hold) return;
    BT.clock += dt;
    if (BT.phase === 'hold' && BT.clock >= BT.end) beltSlide();
    else if (BT.phase === 'slide' && BT.clock >= BT.end) beltSettle();
  }

  // ---------- effects ----------
  var fx;
  function floatText(xPct, yPct, text, cls) {
    var t = el('div', 'float-text ' + (cls || ''), text);
    t.style.left = (xPct + U.rand(-4, 4)) + '%';
    t.style.top = (yPct + U.rand(-3, 3)) + '%';
    fx.appendChild(t);
    setTimeout(function () { t.remove(); }, 1000);
  }

  function popItem(item) {
    flashShelf(item.id);
    if (GW.game.s.view === 'floor') { beltItem(item); return; }
    if (GW.game.s.view === 'shipping') return;    // no hatch in the shipping room; the shelf still flashes
    var m = GW.gears.hatchMouth();
    var p = el('div', 'pop-item tier-' + item.tier);
    p.appendChild(itemIcon(item, true));
    p.style.left = m.x + '%'; p.style.top = m.y + '%';
    p.style.setProperty('--dx', U.rand(-160, -40).toFixed(0) + 'px');
    p.style.setProperty('--rot', U.rand(-200, 200).toFixed(0) + 'deg');
    fx.appendChild(p);
    GW.gears.openFlap();
    setTimeout(function () { p.remove(); }, 1300);
  }

  var tickerOn = null;
  var toastTimer;
  function toast(msg, cls) {
    var t = $('#toast');
    t.textContent = msg;
    t.className = 'show ' + (cls || '');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.className = ''; }, 3500);
  }

  // ---------- header ----------
  function updateHeader(s) {
    if (!head) head = { cogs: $('#cogs'), cps: $('#cps'), bar: $('#nextBar'), made: $('#itemsMade') };
    setText(head.cogs, fmt(s.cogs));
    setText(head.cps, fmt(E.rates(s).total));
    // Next-item bar: a real fill while items come slowly; once they come faster than the eye can
    // follow, it becomes a steady ticker (a CSS animation, no per-frame work).
    var bar = head.bar, fast = E.rates(s).total / E.clicksPerItem(s) > C.machine.tickerItemsPerSec;
    if (fast !== tickerOn) { tickerOn = fast; bar.parentNode.classList.toggle('ticker', fast); }
    if (!fast) setStyle(bar, '--p', (s.bigAngle / 360 * 100).toFixed(1) + '%');
    setText(head.made, fmt(s.itemsMade));
  }
  var head = null;

  // ---------- tabs ----------
  function initTabs() {
    $all('.tabs button').forEach(function (b) {
      b.addEventListener('click', function () {
        $all('.tabs button').forEach(function (x) { x.classList.toggle('active', x === b); });
        $all('[data-tabpanel]').forEach(function (p) { p.hidden = p.dataset.tabpanel !== b.dataset.tab; });
        if (b.dataset.tab === 'stats') updateStats(GW.game.s);
        if (b.dataset.tab === 'shop') { updateShop(GW.game.s); GW.mega.update(GW.game.s); }
        if (b.dataset.tab === 'shelf') updateShelf(GW.game.s);
        GW.sfx.click();
      });
    });
  }

  function init(s, buyHandler) {
    onBuy = buyHandler;
    fx = $('#fx');
    $all('[data-version]').forEach(function (e) { e.textContent = 'v' + GW.VERSION; });
    var b = C.branding || {}, made = $('#madeFor');
    if (made && b.shopName) {
      made.textContent = ' \u00B7 made for ';
      if (b.logo) { var lg = el('img', 'shop-logo'); lg.src = b.logo; lg.alt = b.shopName; made.appendChild(lg); }
      else made.appendChild(document.createTextNode(b.shopName));
    }
    buildShop($('#shop'));
    buildShelf(s);
    initTabs();
    updateShop(s); updateCrew(s); updateHeader(s);
    var mn = $('#motionNote');
    if (mn) {
      var sync = function () { mn.textContent = GW.motion.deviceCalm() ? C.motion.deviceNote : ''; };
      sync(); GW.motion.onChange(sync);
    }
    var hn = $('#hatNote');
    if (hn) hn.textContent = 'This month the gnomes are wearing: ' + currentHat().name + '.';
  }

  return {
    init: init, updateShop: updateShop, updateFloor: updateFloor, animateFloor: animateFloor, updateStats: updateStats, updateCrew: updateCrew, updateHeader: updateHeader,
    floorLayout: layout,
    rebuildFloor: function () { buildFloor(); updateFloor(GW.game.s); },
    buildShelf: buildShelf, flashItem: flashShelf, setText: setText, setHidden: setHidden, setStyle: setStyle, floatText: floatText, popItem: popItem, beltReady: beltReady, beltInfo: beltInfo, toast: toast, itemIcon: itemIcon
  };
})();
