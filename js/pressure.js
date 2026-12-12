/* Pressure Spike (P3): the Engineer's 16 second arrow lane mini-game.
   Every 5 to 7 minutes of running game, from 10 Engineers owned, with no taps needed (P3.1), a steam whistle toots and a
   red "Pressure!" and a smaller yellow "Vent It!" float for 15 seconds: above the Engineer's station on the Shop Floor;
   on The Machine centered above the whole crew strip, with his crew badge glowing red (P3.1, option B).  Pressure! opens the stage over the whole screen: a 2 second count-in, 16
   seconds of arrows rising up four lanes over one of five bands, then VENTED! (a bonus) or BLOWOUT! (a small loss).
   Vent It!, or 15 seconds with neither tapped, vents it with nothing gained or lost; under Calm motion it always vents
   on its own.  A second way in (P3.2, a secret): 20 quick taps in a row on his boiler on the Shop Floor whistle and open
   the stage, skipping the words (see "the boiler taps" below).  Every other event waits while the words or the stage are up (main.js shifts their timers); production
   keeps running.  Real hands only.  Tuning lives in GW.CONFIG.pressure; the charts in GW.PRESSURE_CHARTS (generated).

   The song clock: where the page can fetch (the live site), the song is decoded on GW.sfx's AudioContext and played
   through its fxBus, and every tap is judged on that context's clock.  Opened from disk, or if the song is not decoded
   in time, an <audio> element plays it and its currentTime is the clock.  If neither can play, a silent clock keeps
   the game going.  The Rhythm timing setting (Info tab) shifts the arrows and the judging by its delay. */
window.GW = window.GW || {};

GW.pressure = (function () {
  var C = GW.CONFIG, U = GW.util, E = GW.econ, P = C.pressure, K = P.layout, COL = P.colors, W = P.words;
  var float = null;        // the floating words while up: { ends, song, held }
  var run = null;          // the stage while open
  var debugSong = null, sounds = [];
  var ROT = [-90, 180, 0, 90];   // left, down, up, right: the arrow and target pictures point up
  document.documentElement.style.setProperty('--pz-red', COL.pressure);   // the Engineer's badge glow (css)

  // ---------- save ----------
  function save(s) {
    if (!s.pressure || typeof s.pressure !== 'object') s.pressure = {};
    var p = s.pressure;
    if (!Array.isArray(p.bag)) p.bag = [];
    p.bag = p.bag.filter(function (i) { return i >= 0 && i < P.songs.length; });
    if (typeof p.due !== 'number' || !isFinite(p.due)) p.due = null;
    if (typeof p.last !== 'number') p.last = -1;
    return p;
  }
  function interval() { return U.rand(P.minSeconds, P.maxSeconds); }
  function unlocked(s) { return (s.producers.engineer || 0) >= P.unlockEngineers; }

  // ---------- the shuffle bag: none repeats until all five have played ----------
  function peekSong(s) {
    var p = save(s);
    if (debugSong !== null) return debugSong;
    if (!p.bag.length) p.bag = P.songs.map(function (x, i) { return i; });
    var pool = p.bag.length > 1 ? p.bag.filter(function (i) { return i !== p.last; }) : p.bag;
    return pool[Math.floor(Math.random() * pool.length)];
  }
  function playSong(s, i) {
    var p = save(s);
    if (!p.bag.length) p.bag = P.songs.map(function (x, k) { return k; });
    p.bag = p.bag.filter(function (x) { return x !== i; });
    p.last = i;
    debugSong = null;
  }

  // ---------- when a due spike may show: no taps needed (P3.1), only nothing else open ----------
  function othersBusy() {
    return GW.wild.isActive() || GW.clones.isActive() || GW.hunt.isOpen() ||
      (GW.tutorial && GW.tutorial.isOpen && GW.tutorial.isOpen()) || (GW.regions && GW.regions.isOpen && GW.regions.isOpen());
  }
  function clear(s) {
    return (s.view === 'machine' || s.view === 'floor') && !s.paused && !GW.game.resting() && !othersBusy() && !document.hidden;
  }

  // ---------- reward: seconds of production (like Wild Magic's) ----------
  function production(s, secs) { return Math.max(E.rates(s).total * secs, E.tapValue(s) * secs * 2); }

  // ---------- sounds ----------
  function prefetch(song) {
    if (!GW.sfx.canFetch()) return;
    [P.songs[song].file, P.sounds.vent, P.sounds.blowout].concat(P.sounds.miss).forEach(function (u) { GW.sfx.loadBuffer(u).catch(function () {}); });
  }
  function sound(name, url, vol) { sounds.push(name); GW.sfx.oneShot(url, vol); }

  // ---------- the floating words ----------
  var words = null;
  function buildWords() {
    words = U.el('div', 'pz-float');
    words.hidden = true;
    var a = U.el('button', 'pz-word-pressure', W.pressure), b = U.el('button', 'pz-word-vent', W.vent);
    a.type = b.type = 'button';
    a.style.setProperty('--pz-c', COL.pressure); b.style.setProperty('--pz-c', COL.vent);
    a.style.minHeight = b.style.minHeight = P.words.minHeight + 'px';
    a.addEventListener('click', function (e) { if (e.isTrusted && float && !float.held) openStage(); });
    b.addEventListener('click', function (e) { if (e.isTrusted && float && !float.held) ventQuiet(W.skipToast); });
    words.addEventListener('pointerdown', function (e) { e.stopPropagation(); });
    words.appendChild(a); words.appendChild(b);
    document.body.appendChild(words);
  }
  // Where the words sit: over the Engineer's station (slot 7) on the Shop Floor; on The Machine, centered above the whole
  // crew strip at the bottom of the machine window (P3.1, option B).  When the crew stands in a side rail (wide
  // screens), the strip is not under the machine, so the words sit at the bottom of the machine window, centered on it.
  function anchor(s) {
    var m = document.getElementById('machine').getBoundingClientRect();
    if (s.view === 'floor') {
      var st = document.querySelectorAll('#floor .station')[C.floor.stations.engineer.slot];
      var r = st && st.getBoundingClientRect();
      if (r && (r.width || r.height)) return { x: r.left + r.width / 2, top: r.top };
      return { x: m.left + m.width / 2, top: m.top + m.height * 0.3 };
    }
    var crew = document.getElementById('crew'), c = crew && crew.getBoundingClientRect();
    var rail = crew && crew.parentNode.classList.contains('rails');
    if (c && c.width && !rail) return { x: c.left + c.width / 2, top: Math.min(c.top, m.bottom) };
    return { x: m.left + m.width / 2, top: m.bottom };
  }
  // The Engineer's crew badge glows red while the words float on The Machine (css: body.pz-glow .crew-engineer).
  function glow(on) { document.body.classList.toggle('pz-glow', !!on); }
  function placeWords(s) {
    var a = anchor(s), w = words.offsetWidth, h = words.offsetHeight;
    var edge = 4 + w * 0.06;   // room for the pulse (scale 1.1) at the screen's edges
    var x = Math.max(edge, Math.min(document.documentElement.clientWidth - w - edge, a.x - w / 2));
    words.style.left = (x + window.scrollX) + 'px';
    words.style.top = (a.top - h - P.words.gap + window.scrollY) + 'px';
  }
  function showFloat(s, now) {
    if (float || run) return;
    if (!words) buildWords();
    var song = peekSong(s);
    float = { ends: now + P.floatSeconds * 1000, song: song, held: false };
    sounds = [];
    prefetch(song);
    words.hidden = false;
    placeWords(s);
    glow(s.view === 'machine');
    sound('whistle', P.sounds.whistle, P.sounds.whistleVolume);   // the steam toot (P3.1); a browser plays nothing before the first tap
  }
  function hideFloat() { float = null; if (words) words.hidden = true; glow(false); }
  function ventQuiet(msg) {
    var s = GW.game.s;
    hideFloat();
    save(s).due = interval();
    if (msg) GW.ui.toast(msg, '');
  }

  // ---------- the stage ----------
  function arrowSvg(lane) {
    return '<svg viewBox="0 0 100 100" aria-hidden="true" style="color:' + COL.lanes[lane] + '">' +
      '<polygon points="50,8 92,52 66,52 66,92 34,92 34,52 8,52" fill="currentColor" filter="url(#pzGlow)"/>' +
      '<polygon points="50,8 92,52 66,52 66,92 34,92 34,52 8,52" fill="#c48e28" stroke="#46280e" stroke-width="4" stroke-linejoin="round"/>' +
      '<polygon points="50.0,18.9 81.1,51.5 61.8,51.5 61.8,81.1 38.2,81.1 38.2,51.5 18.9,51.5" fill="currentColor"/>' +
      '<circle cx="46" cy="34" r="4" fill="#fff0be" fill-opacity="0.8"/></svg>';
  }
  function needleSvg() {
    var N = P.needle, c = N.image / 2, f = N.glass * N.forward, b = N.glass * N.back;
    return '<svg class="pz-needle" viewBox="0 0 ' + N.image + ' ' + N.image + '" aria-hidden="true"><g>' +
      '<polygon points="' + c + ',' + (c - f) + ' ' + (c + N.halfWidth) + ',' + (c + b) + ' ' + (c - N.halfWidth) + ',' + (c + b) + '" fill="' + COL.needle + '"/>' +
      '<circle cx="' + c + '" cy="' + c + '" r="' + N.hubOuter + '" fill="' + COL.hubDark + '"/>' +
      '<circle cx="' + c + '" cy="' + c + '" r="' + N.hubInner + '" fill="' + COL.hub + '"/></g></svg>';
  }
  function delay() {
    var D = P.delay, v = 0;
    try { v = parseFloat(localStorage.getItem(D.key)) || 0; } catch (e) {}
    return Math.max(D.min, Math.min(D.max, v));
  }
  function setDelay(v) { try { localStorage.setItem(P.delay.key, String(v)); } catch (e) {} }

  // From the words (Pressure!): their song.  From the boiler taps (P3.2): the song it picked, with no words up.
  function openStage(fromBoiler) {
    var s = GW.game.s;
    if (run || s.paused || GW.game.resting() || (!float && fromBoiler === undefined)) return;
    var song = fromBoiler === undefined ? float.song : fromBoiler, def = P.songs[song], chart = GW.PRESSURE_CHARTS[def.chart];
    hideFloat();
    playSong(s, song);
    last = null;
    GW.sfx.unlock();
    var spb = 60 / chart.bpm, arrows = [];
    chart.notes.forEach(function (n) {
      n.lanes.forEach(function (lane) { arrows.push({ lane: lane, t: chart.firstBeat + n.beat * spb, done: false, el: null }); });
    });
    var lastBeat = chart.firstBeat + (chart.beats - 1) * spb;
    arrows.forEach(function (a) { lastBeat = Math.max(lastBeat, a.t); });
    var el = U.el('div', 'pz');
    el.style.background = COL.wall;
    el.innerHTML =
      '<svg class="pz-defs" aria-hidden="true"><defs><filter id="pzGlow" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="6"/></filter></defs></svg>' +
      '<div class="pz-box" role="application" aria-label="Pressure Spike.  Tap the arrows when they reach the top.">' +
        '<img class="pz-troupe" alt="" draggable="false">' +
        '<div class="pz-plaque"></div>' +
        '<div class="pz-lanes"></div>' +
        '<div class="pz-arrows"></div>' +
        '<div class="pz-hitword"></div>' +
        '<div class="pz-gauge"><img alt="" draggable="false">' + needleSvg() + '</div>' +
        '<div class="pz-howto"><b></b><span></span></div>' +
        '<div class="pz-loading" hidden></div>' +
        '<button type="button" class="pz-pause" aria-label="Pause">II</button>' +
        '<div class="pz-paused" hidden><div class="pz-paused-card"><b></b><button type="button" class="btn active"></button></div></div>' +
        '<div class="pz-card" hidden><b></b><span></span></div>' +
      '</div>';
    document.body.appendChild(el);
    document.body.classList.add('pz-open');
    var box = el.querySelector('.pz-box');
    box.querySelector('.pz-troupe').src = def.troupe;
    box.querySelector('.pz-gauge img').src = P.art.gauge;
    box.querySelector('.pz-plaque').textContent = W.plaque;
    box.querySelector('.pz-howto b').textContent = W.howto;
    box.querySelector('.pz-howto span').textContent = window.matchMedia('(pointer: fine)').matches ? W.howtoKeys : '';
    box.querySelector('.pz-loading').textContent = W.loading;
    box.querySelector('.pz-paused b').textContent = W.paused;
    box.querySelector('.pz-paused button').textContent = '▶ ' + W.resume;
    box.querySelector('.pz-paused button').addEventListener('click', function () { if (s.paused) GW.game.togglePause(); });
    box.querySelector('.pz-pause').addEventListener('click', function () { if (!s.paused) GW.game.togglePause(); });
    var lanesEl = box.querySelector('.pz-lanes'), lanes = [], targets = [];
    for (var i = 0; i < 4; i++) {
      var ln = U.el('div', 'pz-lane'); ln.dataset.lane = i;
      ln.style.background = COL.laneFill; ln.style.borderColor = COL.laneBorder;
      lanesEl.appendChild(ln); lanes.push(ln);
      var tg = U.el('img', 'pz-target'); tg.src = P.art.target; tg.alt = ''; tg.draggable = false;
      box.appendChild(tg); targets.push(tg);
      (function (lane) {
        ln.addEventListener('pointerdown', function (e) {
          e.preventDefault(); e.stopPropagation();
          if (!e.isTrusted) return;
          press(lane, e.timeStamp);
        });
      })(i);
    }
    el.addEventListener('pointerdown', function (e) { e.stopPropagation(); });
    el.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    run = { s: s, el: el, box: box, song: song, def: def, chart: chart, arrows: arrows, lanes: lanes, targets: targets,
      lastBeat: lastBeat, decideAt: lastBeat + P.goodWindow, pressure: P.start, creptTo: chart.firstBeat,
      combo: 0, best: 0, hits: 0, misses: 0, strays: 0, missN: 0, phase: 'loading', clock: null, endAt: 0, result: null,
      loadUntil: performance.now() + P.loadWaitSeconds * 1000, layout: null, W: 0, H: 0, hitwordUntil: 0, frames: [] };
    layout();
    gauge();
    startSong();
  }

  // The stage box keeps its shape (16:9 wider than tall, else 9:16), as large as fits, centered.
  function layout() {
    if (!run) return;
    var vw = document.documentElement.clientWidth, vh = window.innerHeight;
    var name = vw >= vh ? 'wide' : 'tall', L = K[name];
    var w = Math.min(vw, vh * L.aspect), h = w / L.aspect;
    run.W = w; run.H = h; run.layout = name;
    var b = run.box;
    b.style.width = w + 'px'; b.style.height = h + 'px';
    b.style.backgroundImage = "url('" + (name === 'wide' ? P.art.stageWide : P.art.stageTall) + "')";
    var tr = b.querySelector('.pz-troupe');
    tr.style.width = (L.troupeW * 100) + '%'; tr.style.bottom = ((1 - L.feetY) * 100) + '%';
    var pl = b.querySelector('.pz-plaque');
    pl.hidden = !L.plaque;
    if (L.plaque) { pl.style.left = (L.plaque.x * 100) + '%'; pl.style.top = (L.plaque.y * 100) + '%'; pl.style.fontSize = (L.plaque.size * h) + 'px'; pl.style.color = COL.plaque; }
    var tw = L.lanesW, gap = tw * K.gap, lw = (tw - 3 * gap) / 4, x0 = (1 - tw) / 2;
    run.laneX = []; run.size = lw * K.arrow * w;
    run.lanes.forEach(function (ln, i) {
      var x = x0 + i * (lw + gap);
      ln.style.left = (x * 100) + '%'; ln.style.width = (lw * 100) + '%'; ln.style.top = (L.lanesTop * 100) + '%';
      ln.style.borderRadius = (lw * w * K.laneRadius) + 'px';
      run.laneX.push(x + lw / 2);
      var tg = run.targets[i];
      tg.style.left = ((x + lw / 2) * 100) + '%'; tg.style.top = (L.targetY * 100) + '%';
      tg.style.width = tg.style.height = run.size + 'px';
      tg.style.transform = 'translate(-50%, -50%) rotate(' + ROT[i] + 'deg)';
    });
    run.arrows.forEach(function (a) { if (a.el) { a.el.style.left = (run.laneX[a.lane] * 100) + '%'; a.el.style.width = a.el.style.height = run.size + 'px'; } });
    var g = b.querySelector('.pz-gauge');
    g.style.left = (L.gauge.x * 100) + '%'; g.style.top = (L.gauge.y * 100) + '%'; g.style.width = (L.gauge.w * 100) + '%';
    var hw = b.querySelector('.pz-hitword');
    hw.style.top = (L.targetY * h + run.size * K.wordY) + 'px'; hw.style.fontSize = (run.size * K.wordSize) + 'px'; hw.style.color = COL.word;
    b.querySelector('.pz-howto').style.top = (K.howtoY * 100) + '%';
  }
  window.addEventListener('resize', layout);

  // ---------- the song clock ----------
  function webClock(buf) {
    var ctx = GW.sfx.clock(), src = null, startCtx = 0, offset = 0, paused = false;
    function ctxNow() {
      if (ctx.getOutputTimestamp) {
        var ts = ctx.getOutputTimestamp();
        if (ts && ts.contextTime > 0 && ts.performanceTime > 0) return ts.contextTime + (performance.now() - ts.performanceTime) / 1000;
      }
      return ctx.currentTime - (ctx.outputLatency || 0);
    }
    function begin() { startCtx = ctx.currentTime + 0.05; src = GW.sfx.play(buf, startCtx, offset, P.sounds.songVolume, true); }   // the Music volume
    begin();
    return { mode: 'webaudio',
      now: function () { return paused ? offset : offset + Math.max(0, ctxNow() - startCtx); },
      pause: function () { if (paused) return; offset = this.now(); paused = true; try { src.stop(); } catch (e) {} },
      resume: function () { if (!paused) return; paused = false; begin(); },
      stop: function () { paused = true; try { src.stop(); } catch (e) {} },
      paused: function () { return paused; } };
  }
  function elementClock(url, onFail) {
    var a = new Audio(url), lastCt = 0, lastPerf = performance.now(), playing = true, failed = false;
    a.volume = Math.min(1, GW.sfx.musicLevel() * P.sounds.songVolume);   // the Music volume (P3.1)
    var p = a.play();
    if (p && p.catch) p.catch(function () { failed = true; onFail(); });
    a.addEventListener('error', function () { if (!failed) { failed = true; onFail(); } });
    return { mode: 'element', audio: a,
      now: function () {
        var ct = a.currentTime, t = performance.now();
        if (ct !== lastCt) { lastCt = ct; lastPerf = t; }
        return lastCt + (playing && !a.paused ? Math.min(0.3, (t - lastPerf) / 1000) : 0);
      },
      pause: function () { playing = false; a.pause(); },
      resume: function () { playing = true; lastPerf = performance.now(); var q = a.play(); if (q && q.catch) q.catch(function () {}); },
      stop: function () { playing = false; a.pause(); },
      tick: function () { a.volume = Math.min(1, GW.sfx.musicLevel() * P.sounds.songVolume); },
      paused: function () { return !playing; } };
  }
  function silentClock(from) {
    var off = from || 0, start = performance.now(), paused = false;
    return { mode: 'silent',
      now: function () { return paused ? off : off + (performance.now() - start) / 1000; },
      pause: function () { if (paused) return; off = this.now(); paused = true; },
      resume: function () { if (!paused) return; paused = false; start = performance.now(); },
      stop: function () { this.pause(); },
      paused: function () { return paused; } };
  }
  // The <audio> element could not play: the arrows go on in silence from where the song was.
  function toSilent() {
    if (!run || !run.clock || run.clock.mode === 'silent') return;
    var t = run.clock.now(), was = run.clock.paused();
    run.clock.stop();
    run.clock = silentClock(t);
    if (was) run.clock.pause();
  }
  function startSong() {
    var url = run.def.file, buf = GW.sfx.decoded(url);
    if (buf && GW.sfx.clock()) { go(webClock(buf)); return; }
    if (GW.sfx.canFetch() && GW.sfx.clock()) {
      // Still decoding (it began when the words came up): wait for it, then play.  Too slow, and an <audio> element plays it.
      run.box.querySelector('.pz-loading').hidden = false;
      var r = run;
      GW.sfx.loadBuffer(url).then(function (b) { if (run === r && r.phase === 'loading') go(webClock(b)); },
        function () { if (run === r && r.phase === 'loading') go(elementClock(url, toSilent)); });
      return;
    }
    go(elementClock(url, toSilent));
  }
  function go(clock) {
    run.clock = clock;
    run.phase = 'play';
    run.box.querySelector('.pz-loading').hidden = true;
    if (run.s.paused) clock.pause();
  }
  function songTime() { return run && run.clock ? run.clock.now() - delay() / 1000 : 0; }

  // ---------- input ----------
  function press(lane, stamp) {
    if (!run || run.phase !== 'play' || run.s.paused || run.clock.paused()) return;
    var t = songTime() - Math.max(0, performance.now() - (stamp || performance.now())) / 1000;
    var best = null, bd = Infinity;
    run.arrows.forEach(function (a) {
      if (a.done || a.lane !== lane) return;
      var d = Math.abs(a.t - t);
      if (d < bd) { bd = d; best = a; }
    });
    if (best && bd <= P.goodWindow) {
      var perfect = bd <= P.perfectWindow;
      best.done = true; best.hit = perfect ? 'perfect' : 'good';
      run.pressure = Math.max(P.min, run.pressure - (perfect ? P.perfectDrop : P.goodDrop));
      run.combo += 1; run.best = Math.max(run.best, run.combo); run.hits += 1;
      if (best.el) { best.el.remove(); best.el = null; }
      flash(lane); puff(lane);
      hitWord((perfect ? W.perfect : W.good) + (run.combo > 1 ? '  x' + run.combo : ''));
    } else {
      run.strays += 1;
      run.pressure = Math.min(P.max, run.pressure + P.strayRise);   // mashing every lane does not win
    }
    gauge();
  }
  function onKey(e) {
    if (!run) return;
    if (e.key === ' ' || e.key in P.keys || /^Arrow/.test(e.key)) { e.preventDefault(); e.stopPropagation(); }
    if (!e.isTrusted || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key in P.keys) press(P.keys[e.key], e.timeStamp);
  }
  window.addEventListener('keydown', onKey, true);
  document.addEventListener('visibilitychange', function () {
    if (document.hidden && run && run.phase === 'play' && !run.s.paused) GW.game.togglePause();   // never play on unseen
  });

  // ---------- effects ----------
  function flash(lane) {
    var t = run.targets[lane];
    t.classList.remove('flash'); void t.offsetWidth; t.classList.add('flash');
    t.style.animationDuration = P.hit.flashSeconds + 's';
  }
  function puff(lane, dark) {
    var L = K[run.layout], im = U.el('img', 'pz-puff' + (dark ? ' dark' : ''));
    im.src = P.art.puff; im.alt = '';
    var size = dark ? run.box.querySelector('.pz-gauge').offsetWidth * 1.3 : run.size * 1.1;
    im.style.width = size + 'px';
    if (dark) { im.style.left = (L.gauge.x * 100) + '%'; im.style.top = (L.gauge.y * 100) + '%'; }
    else { im.style.left = (run.laneX[lane] * 100) + '%'; im.style.top = (L.targetY * 100) + '%'; }
    run.box.appendChild(im);
    var secs = dark ? P.shakeSeconds * 3 : P.hit.puffSeconds;
    im.animate([{ transform: 'translate(-50%, -60%) scale(.7)', opacity: 0.95 }, { transform: 'translate(-50%, -110%) scale(1.15)', opacity: 0 }],
      { duration: secs * 1000, easing: 'ease-out', fill: 'forwards' });
    setTimeout(function () { im.remove(); }, secs * 1000 + 50);
  }
  function hitWord(text) {
    var w = run.box.querySelector('.pz-hitword');
    w.textContent = text; w.hidden = false;
    run.hitwordUntil = performance.now() + P.hit.wordSeconds * 1000;
  }
  function gauge() {
    if (!run) return;
    var N = P.needle, deg = N.fromDeg + N.spanDeg * Math.max(0, Math.min(1, run.pressure));
    run.box.querySelector('.pz-needle g').setAttribute('transform', 'rotate(' + deg.toFixed(2) + ' ' + N.image / 2 + ' ' + N.image / 2 + ')');
  }

  // ---------- every frame on the stage ----------
  function stageFrame(now) {
    if (run.phase === 'loading') {
      if (now >= run.loadUntil) { run.phase = 'play'; go(elementClock(run.def.file, toSilent)); }
      return;
    }
    if (run.phase === 'end') {
      if (now >= run.endAt) closeStage();
      return;
    }
    if (run.clock.tick) run.clock.tick();
    var t = songTime(), L = K[run.layout], H = run.H, tY = L.targetY * H, from = H + run.size / 2;
    run.box.querySelector('.pz-howto').hidden = t >= run.chart.firstBeat;
    // The gauge creeps up while the arrows run.
    var upTo = Math.min(t, run.decideAt);
    if (upTo > run.creptTo) { run.pressure = Math.min(P.max, run.pressure + (upTo - run.creptTo) * P.creepPerSecond); run.creptTo = upTo; }
    var layer = run.box.querySelector('.pz-arrows');
    run.arrows.forEach(function (a) {
      if (a.done) return;
      if (t > a.t + P.goodWindow) {   // passed its window with no tap: Clank!
        a.done = true; a.hit = 'miss';
        run.pressure = Math.min(P.max, run.pressure + P.missRise);
        run.combo = 0; run.misses += 1;
        sound('miss', P.sounds.miss[run.missN++ % P.sounds.miss.length], P.sounds.missVolume);
        hitWord(W.miss);
        if (a.el) { var gone = a.el; a.el = null; gone.classList.add('pz-gone'); setTimeout(function () { gone.remove(); }, 200); }
        return;
      }
      var lead = a.t - t;
      if (lead > P.travelSeconds) return;
      if (!a.el) {
        a.el = U.el('div', 'pz-arrow'); a.el.innerHTML = arrowSvg(a.lane);
        a.el.style.left = (run.laneX[a.lane] * 100) + '%'; a.el.style.width = a.el.style.height = run.size + 'px';
        layer.appendChild(a.el);
      }
      var y = tY + (from - tY) * lead / P.travelSeconds;
      a.el.style.transform = 'translate(-50%, -50%) translateY(' + y.toFixed(1) + 'px) rotate(' + ROT[a.lane] + 'deg)';
    });
    if (run.hitwordUntil && now >= run.hitwordUntil) { run.box.querySelector('.pz-hitword').hidden = true; run.hitwordUntil = 0; }
    gauge();
    if (run.pressure >= P.max) finish(false);
    else if (t >= run.decideAt) finish(run.pressure < P.redLine);
  }

  function finish(vented) {
    var s = run.s, amt;
    run.phase = 'end'; run.result = vented ? 'vented' : 'blowout';
    run.endAt = performance.now() + P.endCardSeconds * 1000;
    run.arrows.forEach(function (a) { if (a.el) { a.el.remove(); a.el = null; } });
    var card = run.box.querySelector('.pz-card');
    if (vented) {
      amt = production(s, P.ventSeconds);
      s.cogs += amt; s.cogsSeen += amt;
      s.stats.pressureVented = (s.stats.pressureVented || 0) + 1;
      sound('vent', P.sounds.vent, P.sounds.ventVolume);
      card.querySelector('b').textContent = W.vented;
      card.querySelector('span').textContent = W.ventCard.replace('{amt}', C.currency.icon + ' ' + U.fmt(amt));
    } else {
      run.clock.stop();
      amt = Math.min(s.cogs, production(s, P.blowoutSeconds));
      s.cogs = Math.max(0, s.cogs - amt);
      s.stats.pressureBlown = (s.stats.pressureBlown || 0) + 1;
      sound('blowout', P.sounds.blowout, P.sounds.blowoutVolume);
      card.querySelector('b').textContent = W.blowout;
      card.querySelector('span').textContent = amt > 0 ? W.blowCard.replace('{amt}', C.currency.icon + ' ' + U.fmt(amt)) : W.blowCardNone;
      if (!GW.calm()) {   // no shake under Calm (P3.3); the card, the sound, and the dark puff stay
        run.box.classList.add('pz-shake');
        run.box.style.animationDuration = P.shakeSeconds + 's';
      }
      puff(0, true);
    }
    run.amount = vented ? amt : -amt;
    s.stats.pressureBestCombo = Math.max(s.stats.pressureBestCombo || 0, run.best);
    card.className = 'pz-card ' + run.result;
    card.hidden = false;
    run.box.querySelector('.pz-hitword').hidden = true;
    GW.ui.updateHeader(s);
    last = { result: run.result, amount: run.amount, hits: run.hits, misses: run.misses, strays: run.strays, best: run.best,
      pressure: run.pressure, song: run.song, clock: run.clock.mode };
  }
  var last = null;
  function closeStage() {
    var r = run; run = null;
    if (r.clock && r.result === 'vented') { /* the song rings out on its own; an element is stopped with the stage */ if (r.clock.mode === 'element') setTimeout(function () { r.clock.stop(); }, 1500); }
    else if (r.clock) r.clock.stop();
    r.el.classList.add('closing');
    setTimeout(function () { r.el.remove(); }, 250);
    document.body.classList.remove('pz-open');
    save(r.s).due = interval();
    GW.state.save(r.s);
  }

  // ---------- the boiler taps (P3.2, a secret) ----------
  // 20 real taps in a row on the Engineer's boiler on the Shop Floor (each at most 1 second after the last) play the
  // whistle and open the stage, skipping the words: the same songs from the same bag, the same chart, gauge, and
  // payouts, and the timer starts over when it ends (closeStage).  It answers only when a due spike could show (10
  // Engineers, nothing paused, resting, floating, playing, or open); otherwise the taps only puff and hiss.  Taps too
  // even to be a person (the gear's spread math over the count's gaps) start the count over.  Boiler taps are their
  // own: no cogs, and the gear's cap, robot check, and Taking a Break never see them (stopped here, before main.js).
  // Calm motion (P3.3, Nathan): the taps count and open the stage the same, with no puff; timed spikes still vent on
  // their own under Calm, so the taps are the only way in.  No cooldown (Nathan).
  var B = P.boiler, boiler = { times: [], song: null, hissAt: -Infinity, starts: 0, spread: null };
  (function () {
    var st = document.documentElement.style;
    st.setProperty('--boiler-x', B.area.x); st.setProperty('--boiler-y', B.area.y);
    st.setProperty('--boiler-w', B.area.w); st.setProperty('--boiler-h', B.area.h);
    var coarse = window.matchMedia('(pointer: coarse)');
    function min() { st.setProperty('--boiler-min', (coarse.matches ? B.minPx : 0) + 'px'); }
    min();
    if (coarse.addEventListener) coarse.addEventListener('change', min);
  })();
  function boilerPuff(station) {
    var F = B.puff, im = U.el('img', 'boiler-puff');
    im.src = P.art.puff; im.alt = ''; im.draggable = false;
    im.style.left = (F.x * 100) + '%'; im.style.top = (F.y * 100) + '%'; im.style.width = (F.size * 100) + '%';
    station.appendChild(im);
    var rise = -(F.rise * station.offsetHeight);
    im.animate([{ transform: 'translate(-50%, -80%) scale(.6)', opacity: 0.9 },
      { transform: 'translate(-50%, calc(-80% + ' + rise.toFixed(1) + 'px)) scale(1.15)', opacity: 0 }],
      { duration: F.seconds * 1000, easing: 'ease-out', fill: 'forwards' });
    setTimeout(function () { im.remove(); }, F.seconds * 1000 + 50);
  }
  function tooEven(times) {
    var gaps = [];
    for (var i = 1; i < times.length; i++) gaps.push(times[i] - times[i - 1]);
    var mid = U.median(gaps);
    var spread = mid > 0 ? U.median(gaps.map(function (g) { return Math.abs(g - mid); })) / mid : 0;
    boiler.spread = spread;
    return spread < C.tap.robot.maxSpread;
  }
  function boilerTap(e) {
    var area = e.target.closest && e.target.closest('.boiler-tap');
    if (!area) return;
    e.stopPropagation();   // never a gear tap
    if (!e.isTrusted || e.button > 0) return;
    e.preventDefault();
    var s = GW.game.s, now = performance.now();
    if (s.paused || GW.game.resting() || s.view !== 'floor') return;
    if (now - boiler.hissAt >= B.hissGapSeconds * 1000) { boiler.hissAt = now; GW.sfx.hiss(); }
    if (!GW.calm()) boilerPuff(area.parentNode);   // under Calm the taps still count (P3.3), with no puff
    if (!unlocked(s) || float || run || !clear(s)) { boiler.times = []; return; }
    var t = boiler.times;
    if (t.length && now - t[t.length - 1] > B.gapSeconds * 1000) t.length = 0;
    t.push(now);
    if (t.length === 1) { boiler.song = peekSong(s); prefetch(boiler.song); }   // a head start on decoding the song
    if (t.length < B.taps) return;
    boiler.times = [];
    if (tooEven(t)) return;   // a robot: the boiler simply does not answer
    var song = boiler.song === null ? peekSong(s) : boiler.song;
    boiler.song = null;
    boiler.starts += 1;
    sounds = [];
    sound('whistle', P.sounds.whistle, P.sounds.whistleVolume);
    openStage(song);
  }
  (function () {
    var floor = document.getElementById('floor');
    if (floor) floor.addEventListener('pointerdown', boilerTap);
  })();

  // ---------- main.js hooks ----------
  // Called every frame while the game runs (not paused, not resting).
  function tick(now, dt, s) {
    var p = save(s);
    if (run) {
      if (run.clock && run.clock.paused() && run.phase === 'play') run.clock.resume();
      run.box.querySelector('.pz-paused').hidden = true;
      stageFrame(now);
      return;
    }
    if (float) {
      if (GW.calm()) { ventQuiet(W.calmToast); return; }
      var hold = GW.hunt.isOpen() || (s.view !== 'machine' && s.view !== 'floor');
      float.held = hold;
      words.hidden = hold;
      glow(!hold && s.view === 'machine');
      if (hold) { float.ends += dt * 1000; return; }
      placeWords(s);
      if (now >= float.ends) ventQuiet(W.ignoredToast);
      return;
    }
    if (!unlocked(s)) { p.due = null; return; }
    if (p.due === null) { p.due = interval(); return; }
    if (p.due > 0) { p.due = Math.max(0, p.due - dt); return; }
    // Due: it shows with no taps needed (P3.1), waiting only while another event, the hunt, an unlock card, or a tutorial
    // page is open; it never stacks.
    if (!clear(s)) return;
    if (GW.calm()) { ventQuiet(W.calmToast); return; }
    showFloat(s, now);
  }
  // Called while paused or resting: nothing expires.
  function shift(ms) {
    if (float) { float.ends += ms; if (words) words.hidden = true; float.held = true; glow(false); }
    if (run) {
      if (run.phase === 'play' && run.clock && !run.clock.paused()) run.clock.pause();
      if (run.phase === 'end') run.endAt += ms;
      if (run.phase === 'loading') run.loadUntil += ms;
      run.box.querySelector('.pz-paused').hidden = !run.s.paused;
    }
  }

  // ---------- the Info tab's Rhythm timing ----------
  (function () {
    var D = P.delay, input = document.getElementById('rhythmDelay'), out = document.getElementById('rhythmDelayVal');
    if (!input) return;
    document.getElementById('rhythmLabel').textContent = D.label;
    document.getElementById('rhythmNote').textContent = D.note;
    input.min = D.min; input.max = D.max; input.step = D.step; input.value = delay();
    function show() { var v = +input.value; out.textContent = (v > 0 ? '+' : '') + v + ' ms'; }
    input.addEventListener('input', function () { setDelay(+input.value); show(); });
    show();
  })();

  return {
    tick: tick, shift: shift,
    // Other events wait while this is true (main.js shifts their timers instead of ticking them).
    holds: function () { return !!(float || run); },
    isActive: function () { return !!(float || run); },
    floating: function () { return !!float; }, stageOpen: function () { return !!run; },
    nextIn: function () { var p = save(GW.game.s); return p.due === null ? null : Math.round(p.due); },
    // Debug (?debug=1): the words now, skipping the timer and the unlock.  song(i): the next song (null = bag).
    debugStart: function () { var s = GW.game.s; if (float || run || s.paused || GW.game.resting()) return; if (GW.calm()) { ventQuiet(W.calmToast); return; } showFloat(s, performance.now()); },
    debugSong: function (i) { debugSong = i === null || i === undefined ? null : i; return debugSong; },
    // For the smoke test.
    debug: function () {
      return { float: float ? { left: Math.round((float.ends - performance.now()) / 1000), song: float.song, held: float.held } : null,
        glow: document.body.classList.contains('pz-glow'),
        volume: run && run.clock ? (run.clock.mode === 'element' ? run.clock.audio.volume : (GW.sfx.gains() || {}).music) : null,
        run: run ? { phase: run.phase, t: run.clock ? songTime() : null, raw: run.clock ? run.clock.now() : null, clock: run.clock ? run.clock.mode : null,
          pressure: run.pressure, hits: run.hits, misses: run.misses, strays: run.strays, combo: run.combo, song: run.song, layout: run.layout,
          notes: run.arrows.map(function (a) { return { lane: a.lane, t: a.t }; }) } : null,
        last: last, sounds: sounds.slice(), delay: delay(), next: debugSong,
        boiler: { count: boiler.times.length, starts: boiler.starts, spread: boiler.spread, hisses: GW.sfx.hisses() } };
    }
  };
})();
