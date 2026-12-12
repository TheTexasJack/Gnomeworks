/* Wires it all together: input, the game loop, popups, saving. */
window.GW = window.GW || {};

(function () {
  var C = GW.CONFIG, U = GW.util, E = GW.econ, UI = GW.ui, G = GW.gears;
  var loaded = GW.state.load();
  var s = loaded.state;
  GW.game = { s: s };
  // The shipping view shows only while CONFIG.shipping.enabled: a saved 'shipping' view falls back to the Machine.
  function viewOn(v) { return C.views.indexOf(v) >= 0 && (v !== 'shipping' || GW.ship.enabled()); }
  if (!viewOn(s.view)) s.view = 'machine';
  // The factory rests in the Shipping view (docs/EVENTS.md).  This is the one rule every producer, event,
  // and pop-up checks, so nothing new can miss it.  Resting time counts as time away: restCheck() pays it
  // once on leaving through E.offline(), and GW.state.save() folds any unpaid seconds into savedAt.
  function resting() { return s.view === 'shipping'; }
  var restSince = null;   // Date.now() when the current unpaused rest began
  function restOwed() { return restSince === null ? 0 : Math.max(0, (Date.now() - restSince) / 1000); }
  GW.game.resting = resting;
  GW.game.restOwed = restOwed;

  // ---------- startup ----------
  G.build(document.getElementById('gearSvg'));
  var SFX = GW.sfx;
  SFX.load(s.audio);
  UI.init(s, function (kind, id) {
    if (E.buy(s, kind, id)) { SFX.buy(); UI.updateShop(s); UI.updateCrew(s); UI.updateHeader(s); }
    else SFX.nope();
  });
  GW.mega.buildRow();
  // Browsers only allow sound after a real tap or key press.
  ['pointerdown', 'keydown'].forEach(function (ev) {
    document.addEventListener(ev, function (e) { if (e.isTrusted) SFX.unlock(); }, true);
  });

  if (loaded.note === 'newseason') UI.toast('A new season has begun!  Fresh gears, fresh gnomes.');
  if (loaded.note === 'nostorage') UI.toast('Your browser is blocking saves, so progress will not be kept.', 'warn');
  if (loaded.note === 'loaded' && !s.paused) {
    var away = (Date.now() - s.savedAt) / 1000;
    var off = E.offline(s, away);
    if (off) {
      UI.toast('Welcome back!  Your gnomes made ' + C.currency.icon + ' ' + U.fmt(off.cogs) + ' and ' + U.fmt(off.items) + ' items while you were away.');
      UI.buildShelf(s);
    }
  }

  // ---------- tapping ----------
  var machine = document.getElementById('machine');
  var bucket = C.tap.maxTapsPerSecond, lastRefill = performance.now(), lastHumanTap = -Infinity;

  function allowTap() {
    var now = performance.now();
    bucket = Math.min(C.tap.maxTapsPerSecond, bucket + (now - lastRefill) / 1000 * C.tap.maxTapsPerSecond);
    lastRefill = now;
    if (bucket < 1) return false;
    bucket -= 1;
    return true;
  }

  // Auto clicker check (see tap.robot in config).  Every real gear tap is timed, even ones over the cap.
  // When caught, a strike sign hangs on the machine until the timing gets uneven or the gear rests.
  var R = C.tap.robot, tapTimes = [], robot = false, restTimer = null;
  var strikeSign = U.el('div', 'strike-sign');
  strikeSign.setAttribute('role', 'status');
  machine.appendChild(strikeSign);
  function setRobot(on) {
    if (on === robot) return;
    robot = on;
    if (on) {
      strikeSign.innerHTML = '<b>🪧 ON STRIKE 🪧</b><span></span>';
      strikeSign.lastChild.textContent = R.lines[Math.floor(Math.random() * R.lines.length)];
      strikeSign.classList.add('on');
      SFX.hehe();
      machine.classList.remove('robot-jam'); void machine.offsetWidth; machine.classList.add('robot-jam');
      s.stats.robotsCaught = (s.stats.robotsCaught || 0) + 1;
    } else {
      strikeSign.classList.remove('on');
      tapTimes = [];
    }
  }
  function isRobot(t) {
    tapTimes.push(t);
    if (tapTimes.length > R.window + 1) tapTimes.shift();
    if (tapTimes.length === R.window + 1) {
      // Spread = the typical distance from the middle gap, as a share of it (median based, so one
      // browser stutter can't make a clicker look human).
      var gaps = [], i;
      for (i = 1; i < tapTimes.length; i++) gaps.push(tapTimes[i] - tapTimes[i - 1]);
      var mid = U.median(gaps), mean = mid;
      var spread = mid > 0 ? U.median(gaps.map(function (g) { return Math.abs(g - mid); })) / mid : 0;
      if (!robot && 1000 / mean >= R.minRate && spread < R.maxSpread) setRobot(true);
      else if (robot && spread > R.humanSpread) setRobot(false);
    }
    if (robot) { clearTimeout(restTimer); restTimer = setTimeout(function () { setRobot(false); }, R.restSeconds * 1000); }
    return robot;
  }

  // Taking a Break (see tap.break in config): a banana and a cup of cocoa after a minute of nonstop tapping.
  var BK = C.tap.break, workStart = 0, lastWorkTap = -Infinity, onBreak = false, breakEnds = 0, breakTick = null;
  var breakSign = U.el('div', 'strike-sign break-sign');
  breakSign.setAttribute('role', 'status');
  breakSign.innerHTML = '<b>☕ TAKING A BREAK 🍌</b><span>The gnomes are enjoying a banana and a cup of cocoa.</span><i></i>';
  machine.appendChild(breakSign);
  function breakCountdown() {
    var left = Math.ceil((breakEnds - performance.now()) / 1000);
    if (left <= 0) {
      onBreak = false; clearInterval(breakTick);
      breakSign.classList.remove('on');
      lastWorkTap = -Infinity;
      return;
    }
    breakSign.lastChild.textContent = 'Back to work in ' + left + '…';
  }
  function takingBreak(t) {
    if (onBreak) { breakEnds = t + BK.seconds * 1000; breakCountdown(); return true; }   // no tapping on break!
    if (t - lastWorkTap > BK.pauseSeconds * 1000) workStart = t;
    lastWorkTap = t;
    if (t - workStart < BK.workSeconds * 1000) return false;
    onBreak = true;
    breakEnds = t + BK.seconds * 1000;
    breakCountdown();
    breakSign.classList.add('on');
    s.stats.breaks = (s.stats.breaks || 0) + 1;
    clearInterval(breakTick); breakTick = setInterval(breakCountdown, 250);
    return true;
  }

  function doTap(xPct, yPct) {
    if (s.paused) return;
    var ev = E.newEvents();
    var v = E.tap(s, ev);
    lastHumanTap = performance.now();
    G.bumpDrive();
    SFX.tap();
    UI.floatText(xPct, yPct, '+' + U.fmt(v));
    handleEvents(ev);
  }

  machine.addEventListener('pointerdown', function (e) {
    if (!e.isTrusted || e.button > 0) return;     // scripted or right clicks do nothing
    if (s.view === 'shipping') return;            // the shipping room doesn't crank the machine
    if (e.target.closest('.rare-popup, .wild-target, .clone, .clone-alert, .hunt')) return;
    e.preventDefault();
    var now = performance.now();
    if (isRobot(now) || takingBreak(now) || !allowTap()) return;
    var box = machine.getBoundingClientRect();
    doTap((e.clientX - box.left) / box.width * 100, (e.clientY - box.top) / box.height * 100 - 6);
  });
  machine.addEventListener('keydown', function (e) {
    if (!e.isTrusted || e.repeat || s.view === 'shipping') return;
    if (e.key !== ' ' && e.key !== 'Enter') return;
    e.preventDefault();
    var now = performance.now();
    if (isRobot(now) || takingBreak(now) || !allowTap()) return;
    var c = G.driveCenter();
    doTap(c.x, c.y - 10);
  });
  machine.addEventListener('contextmenu', function (e) { e.preventDefault(); });

  // ---------- item events ----------
  // The factory line (P3.6, P3.8): one item waits for the next spot on the belt (or the hatch); a newer one takes its
  // place unless the waiting one outranks it.  Common, uncommon, and rare are all ordinary (P3.8), so the belt shows
  // the full mix; super rares, legendaries, and new shelf finds outrank them and take the next spot.  The belt takes
  // an item whenever its first slot is free (UI.beltReady, the stop-and-go belt); the hatch pops one at most every
  // popGapSeconds.  Items not drawn still count (they were added in the economy already); they only join the
  // "+N items" float.  Nothing here touches the math.
  var line = { waiting: null, rank: -1, nextAt: 0 }, extraItems = 0, shelfDirty = false;
  var TIER_RANK = { common: 0, uncommon: 0, rare: 0, superrare: 3, legendary: 4 };

  function lineRank(it, isNew) {
    var r = TIER_RANK[it.tier] || 0;
    return isNew ? Math.max(r, 3) + 0.5 : r;   // a new find jumps ordinary items and ties go its way
  }
  function lineOffer(it, isNew) {
    var r = lineRank(it, isNew);
    if (line.waiting && r < line.rank) { extraItems += 1; return; }   // a higher rank waiting is never replaced
    if (line.waiting) extraItems += 1;
    line.waiting = it; line.rank = r;
  }

  function handleEvents(ev) {
    if (!ev.itemsMade) return;
    shelfDirty = true;
    var fresh = {};
    ev.newItems.forEach(function (it) { fresh[it.id] = true; });
    ev.visualItems.forEach(function (it) { lineOffer(it, fresh[it.id]); if (fresh[it.id]) fresh[it.id] = 'shown'; });
    ev.newItems.forEach(function (it) { if (fresh[it.id] === true) { lineOffer(it, true); extraItems -= 1; } });   // a find the sample missed: shown, not counted twice
    extraItems += Math.max(0, ev.itemsMade - ev.visualItems.length);
    ev.newItems.forEach(function (it) { UI.toast('New item for the shelf: ' + it.name + '!', 'new'); });
  }

  function drainPops(now) {
    if (!line.waiting) return;
    if (s.view === 'floor') { if (!UI.beltReady()) return; }   // the belt's first slot is free during a hold
    else if (now < line.nextAt) return;
    var it = line.waiting;
    line.waiting = null; line.rank = -1;
    if (s.view !== 'floor') line.nextAt = now + C.machine.popGapSeconds * 1000;
    UI.popItem(it); SFX.drop(it.tier, s.view === 'floor');
  }

  // ---------- rare popups ----------
  var popup = null, nextPopupAt = performance.now() + U.rand(C.popup.minSeconds, C.popup.maxSeconds) * 1000;

  function spawnPopup() {
    var slot = document.getElementById('rareSlot');
    var b = U.el('button', 'rare-popup');
    b.type = 'button';
    b.setAttribute('aria-label', 'Something shiny!  Tap to grab it.');
    b.textContent = '✨';
    var left = Math.random() < 0.5;
    b.style.left = left ? '3%' : '';
    b.style.right = left ? '' : '3%';
    b.style.top = U.rand(12, 60).toFixed(0) + '%';
    b.addEventListener('pointerdown', function (e) {
      e.stopPropagation();
      if (!e.isTrusted) return;               // only a real person can claim it
      e.preventDefault();
      claim(b);
    });
    b.addEventListener('keydown', function (e) {
      if (!e.isTrusted || (e.key !== ' ' && e.key !== 'Enter')) return;
      e.preventDefault(); claim(b);
    });
    slot.appendChild(b);
    s.stats.popupsSeen += 1;
    SFX.shiny(isHot(performance.now()));
    popup = { el: b, expires: performance.now() + C.popup.lifetimeSeconds * 1000 };
    var flash = document.getElementById('edgeFlash');
    flash.classList.remove('on'); void flash.offsetWidth; flash.classList.add('on');
  }

  function claim(b) {
    if (!popup || popup.el !== b) return;
    var res = E.claimPopup(s, isHot(performance.now()));
    b.classList.add('claimed');
    setTimeout(function () { b.remove(); }, 400);
    popup = null;
    if (res.type === 'legendary') SFX.legendary(); else if (res.type === 'superrare') SFX.superRare(); else SFX.sprocket();
    if (res.type === 'superrare' || res.type === 'legendary') {
      var label = res.type === 'legendary' ? 'LEGENDARY!  ' : 'SUPER RARE!  ';
      UI.toast((res.isNew ? label : 'Another one!  ') + res.item.name + ' goes on the shelf!', res.type === 'legendary' ? 'legendary' : 'super');
      UI.buildShelf(s); UI.flashItem(res.item.id);
    } else {
      UI.toast('Lucky Sprocket!  +' + C.currency.icon + ' ' + U.fmt(res.cogs), 'lucky');
    }
    UI.updateHeader(s);
  }

  function updatePopups(now) {
    if (popup && now > popup.expires) {
      var gone = popup.el; gone.classList.add('fade'); setTimeout(function () { gone.remove(); }, 500);
      popup = null;
    }
    if (!popup && now >= nextPopupAt) {
      if (!document.hidden) {
        spawnPopup();
        nextPopupAt = now + U.rand(C.popup.minSeconds, C.popup.maxSeconds) * 1000;
      } else {
        nextPopupAt = now + 5000;
      }
    }
    if (popup) popup.el.classList.toggle('hot', isHot(now));
  }

  function isHot(now) { return now - lastHumanTap < C.tap.activeWindowSeconds * 1000; }

  // ---------- main loop ----------
  var last = performance.now(), slowTimer = 0, saveTimer = 0;
  var lastItems = s.itemsMade, lastAngle = s.bigAngle, pending = 0, display = s.bigAngle;

  function frame(now) {
    var dt = (now - last) / 1000;
    last = now;
    if (s.paused || resting()) {
      // Frozen (paused) or resting (Shipping view): push timers forward so nothing expires, spawns, or
      // comes due.  No economy or event ticks; resting time is paid on leaving (restCheck).
      if (popup) popup.expires += dt * 1000;
      nextPopupAt += dt * 1000;
      GW.wild.shift(dt * 1000);
      GW.clones.shift(dt * 1000);
      GW.pressure.shift(dt * 1000);
      if (!s.paused && dt <= 5) s.stats.playSeconds += dt;   // packing is still playing
    } else if (dt > 5) {
      // Tab was asleep.  Catch up quietly instead of dumping thousands of pops.
      var off = E.offline(s, dt);
      if (off && off.items) shelfDirty = true;
    } else if (dt > 0) {
      var ev = E.newEvents();
      E.tick(s, dt, ev);
      handleEvents(ev);
      // Pressure Spike (P3): while its words float or its stage is open, every other event waits (their timers shift).
      GW.pressure.tick(now, dt, s);
      if (GW.pressure.holds()) { GW.wild.shift(dt * 1000); GW.clones.shift(dt * 1000); }
      else { GW.wild.tick(now, s); GW.clones.tick(now, dt, s); }
      GW.hunt.tick(Math.min(dt, 0.1));
    }

    // Big gear display chases the logical angle, capped so it never blurs into nothing.
    pending += (s.itemsMade - lastItems) * 360 + (s.bigAngle - lastAngle);
    lastItems = s.itemsMade; lastAngle = s.bigAngle;
    if (pending > 720) pending = 360 + (pending % 360);
    var step = Math.min(pending, Math.max(pending * Math.min(1, dt * 14), 0), C.machine.maxVisualDegPerSec * Math.min(dt, 0.1));
    pending -= step; display = (display + step) % 360;
    if (s.view !== 'floor') G.update(display);   // the gears are out of sight on the Shop Floor; the first frame back draws them (P3.6)

    if (resting()) { line.waiting = null; line.rank = -1; extraItems = 0; }   // pops left over from before the room are dropped (the items are already on the shelf)
    else {
      drainPops(now);
      if (extraItems >= 1 && Math.random() < dt * 2) {
        var m = s.view === 'floor' ? { x: 92, y: 104 } : G.hatchMouth();
        UI.floatText(m.x - 8, m.y - 14, '+' + U.fmt(extraItems) + ' items', 'items');
        extraItems = 0;
      }
      if (GW.pressure.holds() && !s.paused) { if (popup) popup.expires += dt * 1000; nextPopupAt += dt * 1000; }
      else updatePopups(now);
    }
    UI.animateFloor(now, s);
    UI.updateHeader(s);

    slowTimer += dt;
    if (slowTimer > 0.25) {
      slowTimer = 0;
      UI.updateShop(s); UI.updateCrew(s); UI.updateStats(s); GW.mega.update(s);
      if (shelfDirty) { UI.buildShelf(s); shelfDirty = false; }
    }
    saveTimer += dt;
    E.capAll(s);
    if (saveTimer > C.autosaveSeconds) { saveTimer = 0; GW.state.save(s); }
    requestAnimationFrame(tick);
  }
  // The perf recorder (P3.4) wraps the loop only with ?debug=1; it measures and changes nothing.
  var tick = /[?&]debug=1/.test(window.location.search) ? GW.perf.wrap(frame) : frame;
  requestAnimationFrame(tick);

  // ---------- clipboard: border-image sizes follow the panel width ----------
  U.$all('.side-col, .shelf-col').forEach(function (col) {
    function fitClipboard() { if (col.offsetWidth) col.style.setProperty('--cb', (col.offsetWidth / 844).toFixed(4)); }
    if (window.ResizeObserver) new ResizeObserver(fitClipboard).observe(col);
    fitClipboard();
  });

  // ---------- side rails: on wide screens the progress gauge and crew stand beside the machine ----------
  var machineCol = document.querySelector('.machine-col');
  var landQuery = window.matchMedia(C.layout.landscapeQuery);
  function fitRails() {
    var colW = machineCol.clientWidth;
    var chrome = landQuery.matches ? C.layout.landscapeChrome : C.layout.machineChrome;
    var machW = s.view === 'floor' || s.view === 'shipping' ? colW : Math.min(colW, window.innerHeight - chrome);
    machineCol.classList.toggle('rails', (colW - machW) / 2 >= C.layout.railMinWidth);
  }
  window.addEventListener('resize', fitRails);

  // ---------- the sideways sign (2g): phones held sideways get a small construction sign over the banner ----------
  // Positioned over the banner's art (no height added), in the gap between the title and the cog counter.  A tap
  // hides it until the next visit.
  (function () {
    var SW = C.layout.sideways, bar = document.querySelector('.topbar');
    var query = window.matchMedia('(orientation: landscape) and (max-height: ' + SW.maxHeight + 'px) and (pointer: coarse)');
    var sign = U.el('button', 'sideways-sign'), gone = false;
    sign.type = 'button';
    sign.hidden = true;
    sign.title = SW.hide;
    sign.appendChild(U.el('span', 'sideways-words', SW.text));
    sign.style.setProperty('--sign-night', C.shipping.slip.nightBrightness);   // Night dims it like the slips
    bar.appendChild(sign);
    function place() {
      sign.hidden = gone || !query.matches;
      if (sign.hidden) return;
      var b = bar.getBoundingClientRect(), t = bar.querySelector('.title').getBoundingClientRect(), w = bar.querySelector('.wallet').getBoundingClientRect();
      // The counter's left edge, or the banner's right edge where the counter sits below the banner (narrow phones).
      var end = w.top < b.bottom && w.left > t.right ? w.left : b.right - bar.clientLeft;
      var room = end - t.right - 2 * SW.gap, width = Math.max(0, Math.min(SW.maxWidth, room));
      sign.style.width = width + 'px';
      sign.style.left = (t.right - b.left + SW.gap + (room - width) / 2) + 'px';
      // The words shrink (to minFont at the least) until the sign fits inside the banner.
      for (var f = SW.font; ; f -= 0.5) {
        sign.style.fontSize = f + 'px';
        if (f <= SW.minFont || sign.offsetHeight <= bar.clientHeight - 2 * SW.edge) break;
      }
    }
    sign.addEventListener('click', function () { gone = true; SFX.click(); place(); });
    query.addEventListener('change', place);
    window.addEventListener('resize', place);
    if (window.ResizeObserver) new ResizeObserver(place).observe(bar.querySelector('.wallet'));   // the counter widens as cogs grow
    place();
    GW.sideways = { shown: function () { return !sign.hidden; }, place: place };
  })();

  // ---------- resting: start counting on entering the room, pay once on leaving it (or on pausing in it) ----------
  function restCheck() {
    var want = resting() && !s.paused;
    if (want && restSince === null) restSince = Date.now();
    else if (!want && restSince !== null) {
      var off = E.offline(s, restOwed());
      restSince = null;
      if (off && off.items) shelfDirty = true;
      GW.state.save(s);
    }
  }

  // ---------- view toggle: The Machine / Shop Floor / Shipping ----------
  var LABELS = {
    machine: 'The machine.  Tap to turn the little gear.',
    floor: 'The Shop Floor.  Tap anywhere to crank the machine.',
    shipping: 'The shipping room.  Pull the chain to open or close the door.'
  };
  function goView(v) { s.view = v; SFX.click(); applyView(); UI.updateFloor(s); }
  function applyView() {
    var floor = s.view === 'floor';
    machine.classList.toggle('floor-mode', floor);
    machine.classList.toggle('ship-mode', s.view === 'shipping');
    if (GW.ship.enabled()) GW.ship.setActive(s.view === 'shipping');
    document.body.classList.toggle('resting', resting());   // hides anything frozen mid-event (css)
    if (resting()) document.getElementById('toast').className = '';   // a factory message already showing goes too
    restCheck();
    U.$all('.view-toggle button').forEach(function (b) {
      var on = b.dataset.view === s.view;
      b.classList.toggle('active', on); b.setAttribute('aria-pressed', on ? 'true' : 'false');
      b.classList.remove('is-waiting');
    });
    fitRails();
    machine.setAttribute('aria-label', LABELS[s.view]);
  }
  function lightWait(btn) {
    U.$all('.view-toggle button').forEach(function (b) { b.classList.toggle('is-waiting', b === btn); });
  }
  U.$all('.view-toggle button').forEach(function (b) {
    if (!viewOn(b.dataset.view)) return;
    b.hidden = false;
    b.addEventListener('click', function () {
      var v = b.dataset.view;
      // Leaving the shipping room mid-trip asks first, and a scored shift shows its report card before the switch (1f).
      if (s.view === 'shipping' && GW.ship.enabled()) {
        if (v === 'shipping') { GW.ship.stay(); lightWait(null); return; }
        // A leave waiting for the report card keeps the tapped button lit in its pressed style (1k).
        if (GW.ship.holdLeave(function () { goView(v); }, function () { lightWait(b); })) return;
      }
      goView(v);
    });
  });
  applyView();

  // ---------- secret game report (Info tab: tap the bolt 10 times) ----------
  var secretCount = 0;
  document.getElementById('secretGear').addEventListener('click', function () {
    secretCount += 1;
    if (secretCount < C.secretTaps) return;
    var box = document.getElementById('exportBox');
    if (box.hidden) { box.hidden = false; SFX.click(); UI.toast('🔩 Secret found: the game report.'); }
  });
  function gameReport() {
    var r = E.rates(s), found = {}, totals = {}, now = new Date();
    C.items.forEach(function (it) {
      var g = it.group || it.tier;
      totals[g] = (totals[g] || 0) + 1;
      if ((s.items[it.id] || 0) > 0) found[g] = (found[g] || 0) + 1;
    });
    var collection = {};
    Object.keys(totals).forEach(function (g) { collection[g] = (found[g] || 0) + ' / ' + totals[g]; });
    return {
      report: 'Gnomeworks game report',
      version: GW.VERSION,
      exportedAt: now.toISOString(),
      localTime: now.toString(),
      device: {
        userAgent: navigator.userAgent,
        screen: screen.width + 'x' + screen.height, viewport: window.innerWidth + 'x' + window.innerHeight,
        pixelRatio: window.devicePixelRatio, touch: navigator.maxTouchPoints > 0,
        reducedMotion: GW.motion.deviceCalm(), calmMotion: GW.motion.setting(), calm: GW.calm(),
        theme: document.documentElement.dataset.theme || null
      },
      summary: {
        cogs: s.cogs, cogsSeen: s.cogsSeen, clicksPerSecond: r.total, clicksPerSecondBySource: r,
        tapValue: E.tapValue(s), clicksPerItem: E.clicksPerItem(s), itemsMade: s.itemsMade,
        playHours: +((s.stats.playSeconds || 0) / 3600).toFixed(2),
        producers: s.producers, upgrades: s.leveled, oneTimeUpgrades: Object.keys(s.oneTime || {}).filter(function (k) { return s.oneTime[k]; }),
        collection: collection, megagnome: s.mega, stats: s.stats
      },
      events: {
        view: s.view, paused: !!s.paused,
        wildMagic: { active: GW.wild.isActive(), nextInSeconds: GW.wild.nextIn() },
        cloneAttack: { active: GW.clones.isActive(), nextInSeconds: GW.clones.nextIn() },
        pressureSpike: { active: GW.pressure.isActive(), nextInSeconds: GW.pressure.nextIn() },
        shiny: { showing: !!popup, nextInSeconds: Math.round((nextPopupAt - performance.now()) / 1000) },
        antiClicker: { onStrike: robot, takingBreak: onBreak }
      },
      save: s
    };
  }
  document.getElementById('exportBtn').addEventListener('click', function () {
    var text = JSON.stringify(gameReport(), null, 2);
    var name = 'gnomeworks-report-' + GW.VERSION + '-' + new Date().toISOString().slice(0, 16).replace(/[:T]/g, '-') + '.json';
    var a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
    a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 5000);
    var done = function (copied) { UI.toast(copied ? 'Report saved and copied.  Send it to Nathan!' : 'Report saved as ' + name + '.'); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { done(true); }, function () { done(false); });
    else done(false);
  });

  // Swipe between views on touch screens (see views and swipe in config).
  var swipe = null;
  machine.addEventListener('pointerdown', function (e) {
    // No swipe in the shipping room: packing is all dragging, so the view buttons are the way out.
    swipe = (e.pointerType === 'touch' && e.isPrimary && s.view !== 'shipping' && !e.target.closest('.rare-popup, .wild-target, .clone, .clone-alert, .hunt'))
      ? { x: e.clientX, y: e.clientY, t: performance.now() } : null;
  }, true);
  machine.addEventListener('pointerup', function (e) {
    if (!swipe || !e.isPrimary) return;
    var dx = e.clientX - swipe.x, dy = e.clientY - swipe.y, quick = performance.now() - swipe.t <= C.swipe.maxMilliseconds;
    swipe = null;
    if (!quick || Math.abs(dx) < C.swipe.minPixels || Math.abs(dx) < Math.abs(dy) * 1.5) return;
    var views = C.views.filter(viewOn), i = views.indexOf(s.view), next = views[i + (dx < 0 ? 1 : -1)];
    if (!next) return;
    s.view = next; SFX.click(); applyView(); UI.updateFloor(s);
  }, true);
  machine.addEventListener('pointercancel', function () { swipe = null; }, true);
  var cloneAlert = document.getElementById('cloneAlert');
  cloneAlert.addEventListener('pointerdown', function (e) { e.stopPropagation(); });
  cloneAlert.addEventListener('click', function () { s.view = 'floor'; SFX.click(); applyView(); UI.updateFloor(s); });

  // ---------- TAP label: fades out after a minute, the ring keeps pulsing ----------
  if (C.tap.labelFadeSeconds > 0) {
    setTimeout(function () { document.body.classList.add('tap-hint-done'); }, C.tap.labelFadeSeconds * 1000);
  }

  // ---------- sound settings ----------
  var muteBtn = document.getElementById('muteBtn');
  var fxSlider = document.getElementById('fxVol'), musicSlider = document.getElementById('musicVol'), chatterBox = document.getElementById('chatterOn');
  function applyAudioUI() {
    var a = SFX.settings();
    muteBtn.innerHTML = a.muted ? U.ICONS.mute : U.ICONS.sound;
    muteBtn.setAttribute('aria-label', a.muted ? 'Sound is off.  Turn sound on.' : 'Sound is on.  Turn sound off.');
    muteBtn.setAttribute('aria-pressed', a.muted ? 'true' : 'false');
    fxSlider.value = Math.round(a.fx * 100);
    musicSlider.value = Math.round(a.music * 100);
    chatterBox.checked = a.chatter;
    s.audio = { fx: a.fx, music: a.music, chatter: a.chatter, muted: a.muted };
  }
  muteBtn.addEventListener('click', function () { SFX.set('muted', !SFX.settings().muted); applyAudioUI(); SFX.click(); });
  fxSlider.addEventListener('input', function () { SFX.set('fx', fxSlider.value / 100); applyAudioUI(); });
  fxSlider.addEventListener('change', function () { SFX.buy(); });
  musicSlider.addEventListener('input', function () { SFX.set('music', musicSlider.value / 100); applyAudioUI(); });
  chatterBox.addEventListener('change', function () { SFX.set('chatter', chatterBox.checked); applyAudioUI(); });
  applyAudioUI();

  // ---------- theme ----------
  var themeSel = document.getElementById('themeSel');
  themeSel.value = GW.theme.setting();
  themeSel.addEventListener('change', function () { GW.theme.set(themeSel.value); SFX.click(); });
  GW.theme.apply();
  var hintsOn = document.getElementById('hintsOn');
  function applyHints(on) { document.documentElement.classList.toggle('no-hints', !on); }
  var hintsPref = true; try { hintsPref = localStorage.getItem('gnomeworks.hints') !== 'off'; } catch (e) {}
  hintsOn.checked = hintsPref; applyHints(hintsPref);
  // While the Packing Line shows, the label covers the room's tips too (they follow this setting, 1g).
  if (GW.ship.enabled()) document.getElementById('hintsLabel').textContent = C.shipping.tips.setting;
  hintsOn.addEventListener('change', function () {
    try { localStorage.setItem('gnomeworks.hints', hintsOn.checked ? 'on' : 'off'); } catch (e) {}
    applyHints(hintsOn.checked); SFX.click();
  });

  // ---------- calm motion (js/motion.js): the device setting locks the switch on ----------
  var calmOn = document.getElementById('calmOn');
  document.getElementById('calmLabel').textContent = C.motion.label;
  function applyCalmUI() {
    var dev = GW.motion.deviceCalm();
    calmOn.checked = GW.calm(); calmOn.disabled = dev;
  }
  calmOn.addEventListener('change', function () { GW.motion.set(calmOn.checked); SFX.click(); });
  GW.motion.onChange(applyCalmUI);
  applyCalmUI();

  // ---------- pause ----------
  var pauseBtn = document.getElementById('pauseBtn');
  function applyPause() {
    document.body.classList.toggle('paused', !!s.paused);
    pauseBtn.innerHTML = s.paused ? U.ICONS.play : U.ICONS.pause;
    pauseBtn.setAttribute('aria-label', s.paused ? 'Resume' : 'Pause');
    pauseBtn.title = s.paused ? 'Resume (P)' : 'Pause (P)';
    pauseBtn.classList.toggle('go', !!s.paused);
    pauseBtn.setAttribute('aria-pressed', s.paused ? 'true' : 'false');
    document.getElementById('pauseOverlay').hidden = !s.paused;
  }
  function togglePause() {
    s.paused = !s.paused;
    restCheck();
    applyPause();
    SFX.pause(s.paused);
    GW.state.save(s);
  }
  GW.game.togglePause = togglePause;   // the Pressure Spike stage has its own pause button
  pauseBtn.addEventListener('click', togglePause);
  document.getElementById('resumeBtn').addEventListener('click', function (e) { e.stopPropagation(); togglePause(); });
  document.getElementById('pauseOverlay').addEventListener('pointerdown', function (e) { e.stopPropagation(); });
  document.addEventListener('keydown', function (e) {
    if ((e.key === 'p' || e.key === 'P') && !e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey) togglePause();
  });
  applyPause();

  // ---------- saving ----------
  document.addEventListener('visibilitychange', function () { if (document.hidden) GW.state.save(s); });
  window.addEventListener('pagehide', function () { GW.state.save(s); });

  // ---------- player reset (their own browser save only) ----------
  document.getElementById('resetBtn').addEventListener('click', function () {
    if (!window.confirm('Reset YOUR Gnomeworks progress in this browser?')) return;
    if (!window.confirm('Really?  Every gnome, cog, and sock will be gone.')) return;
    GW.state.wipe();
    GW.state.save = function () { return false; }; // stop the autosave from writing the old game back
    window.location.reload();
  });

  // ---------- testing helpers: add ?debug=1 to the address ----------
  if (/[?&]debug=1/.test(window.location.search)) {
    var bar = U.el('div', 'debug-bar');
    [['+1K', 1e3], ['+1M', 1e6], ['+1B', 1e9]].forEach(function (b) {
      var btn = U.el('button', '', b[0]);
      btn.addEventListener('click', function () { s.cogs += b[1]; s.cogsSeen += b[1]; });
      bar.appendChild(btn);
    });
    var pop = U.el('button', '', 'Popup');
    pop.addEventListener('click', function () { lastHumanTap = performance.now(); nextPopupAt = 0; });
    bar.appendChild(pop);
    ['spin', 'whoosh', 'storm'].forEach(function (st) {
      var w = U.el('button', '', 'Wild: ' + st);
      w.addEventListener('click', function () { GW.wild.start(s, st); });
      bar.appendChild(w);
    });
    var mg = U.el('button', '', 'Mega');
    mg.addEventListener('click', function () { s.mega.owned = true; s.mega.nextHunt = 0; UI.updateCrew(s); UI.rebuildFloor(); });
    bar.appendChild(mg);
    var cl = U.el('button', '', 'Clones');
    cl.addEventListener('click', function () { GW.clones.trigger(s); });
    bar.appendChild(cl);
    // Pressure Spike (P3): the floating words now, and which song plays next.
    var pz = U.el('button', '', 'Pressure Spike');
    pz.addEventListener('click', function () { GW.pressure.debugStart(); });
    bar.appendChild(pz);
    var pzSong = U.el('button', 'debug-song', 'Song: random'), pzNext = null;
    pzSong.addEventListener('click', function () {
      pzNext = pzNext === null ? 0 : pzNext + 1 < C.pressure.songs.length ? pzNext + 1 : null;
      GW.pressure.debugSong(pzNext);
      pzSong.textContent = 'Song: ' + (pzNext === null ? 'random' : pzNext + 1);
    });
    bar.appendChild(pzSong);
    setInterval(function () { pzNext = GW.pressure.debug().next; pzSong.textContent = 'Song: ' + (pzNext === null ? 'random' : pzNext + 1); }, 500);
    var hour = U.el('button', '', '+1 hour');
    hour.addEventListener('click', function () { E.offline(s, 3600); shelfDirty = true; });
    bar.appendChild(hour);
    // Regions (1r): the unlock card's test buttons.
    var RD = C.shipping.regions.debug;
    var ru = U.el('button', '', RD.unlock);
    ru.addEventListener('click', function () { GW.regions.testUnlock(); });
    bar.appendChild(ru);
    var rr = U.el('button', '', RD.reset);
    rr.addEventListener('click', function () { GW.regions.testReset(); });
    bar.appendChild(rr);
    // The fleet (2b): which region's truck comes, and the elf on the next trip.
    var FD = C.shipping.fleetDebug;
    var nt = U.el('button', 'debug-fleet', '');
    function ntLabel() {
      var id = GW.ship.debugFleet(), reg = id && GW.DESTINATIONS.regions.filter(function (r) { return r.id === id; })[0];
      nt.textContent = FD.next.replace('{region}', reg ? reg.name : FD.random);
    }
    nt.addEventListener('click', function () { GW.ship.debugNextFleet(); ntLabel(); });
    ntLabel();
    bar.appendChild(nt);
    var ne = U.el('button', 'debug-elf', FD.elf);
    ne.addEventListener('click', function () { ne.textContent = GW.ship.debugElf(!GW.ship.debugElf()) ? FD.elfOn : FD.elf; });
    // The label follows the setting: back to "Next: elf" once a trip has used it, "Random" if its region is locked again.
    setInterval(function () { ne.textContent = GW.ship.debugElf() ? FD.elfOn : FD.elf; ntLabel(); }, 500);
    bar.appendChild(ne);
    // The perf recorder (P3.4): a tap records CONFIG.debug.perf.seconds and downloads the numbers; a second tap stops early.
    var pf = U.el('button', 'debug-perf', C.debug.perf.label);
    pf.addEventListener('click', function () { GW.perf.toggle(pf); });
    bar.appendChild(pf);
    bar.appendChild(U.el('span', '', 'DEBUG'));
    document.body.appendChild(bar);
    // Toasts sit above the bar (P3.5): --debug-bar-h is how far the bar's top is from the bottom of the window.
    var barLift = function () { document.documentElement.style.setProperty('--debug-bar-h', Math.max(0, window.innerHeight - bar.getBoundingClientRect().top) + 'px'); };
    barLift();
    if (window.ResizeObserver) new ResizeObserver(barLift).observe(bar);
    window.addEventListener('resize', barLift);
  }
})();
