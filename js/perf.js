/* The perf recorder (P3.4): a debug-only tool.  With ?debug=1 the debug bar's "Record perf" records
   CONFIG.debug.perf.seconds of how smoothly the game runs and downloads the numbers as a JSON file, for diagnosis.
   Nothing here records, observes, or listens until the button is tapped.  main.js hands its frame loop to wrap()
   only with ?debug=1; while not recording the wrap only checks one flag and calls the loop.
   Every number lives in CONFIG.debug.perf. */
var GW = window.GW || {};

GW.perf = (function () {
  var rec = null, timer = null, last = null;

  function P() { return GW.CONFIG.debug.perf; }
  function now() { return performance.now(); }

  // ---------- small statistics ----------
  function sorted(a) { return a.slice().sort(function (x, y) { return x - y; }); }
  function pct(s, q) { return s.length ? s[Math.min(s.length - 1, Math.floor(q * s.length))] : null; }
  function r2(v) { return v === null || v === undefined || !isFinite(v) ? null : Math.round(v * 100) / 100; }
  function sum(a) { var t = 0; for (var i = 0; i < a.length; i++) t += a[i]; return t; }

  // ---------- the frame wrap ----------
  // main.js: requestAnimationFrame(tick) where tick = GW.perf.wrap(frame).  Off: one flag check, then the loop as before.
  function wrap(fn) {
    return function (t) {
      if (!rec) return fn(t);
      var a = now();
      fn(t);
      var work = now() - a;
      if (rec) onFrame(t, work);
    };
  }

  function holding() { var f = document.getElementById('floor'); return !!(f && f.classList.contains('dragging-clone')); }

  function onFrame(t, work) {
    var held = holding();
    if (rec.lastT !== null) {
      var gap = t - rec.lastT, sec = Math.floor((t - rec.t0) / 1000);
      rec.gaps.push(gap);
      rec.gapAt.push(t - rec.t0);
      if (held) rec.heldMs += gap;
      var b = bucket(sec);
      b.frames++; if (gap > b.worst) b.worst = gap;
      if (held) b.held = true;
    }
    rec.lastT = t;
    rec.work.push(work);
  }

  function bucket(sec) {
    while (rec.timeline.length <= sec) rec.timeline.push({ frames: 0, worst: 0, pointer: 0, held: false });
    return rec.timeline[sec];
  }

  // ---------- pointer ----------
  function onMove(e) {
    if (!rec) return;
    var held = holding(), ts = e.timeStamp;
    rec.moves++;
    if (e.getCoalescedEvents) { try { rec.coalesced += e.getCoalescedEvents().length; } catch (x) { /* not supported */ } }
    if (rec.lastMove !== null) rec.moveGaps.push(ts - rec.lastMove);
    rec.lastMove = ts;
    if (held) {
      rec.heldMoves++;
      if (rec.lastHeldMove !== null) rec.heldGaps.push(ts - rec.lastHeldMove);
      rec.lastHeldMove = ts;
    } else rec.lastHeldMove = null;
    bucket(Math.max(0, Math.floor((now() - rec.t0) / 1000))).pointer++;
  }

  // ---------- the scene, once a second ----------
  function sample() {
    var s = GW.game.s, owned = {};
    Object.keys(s.producers).forEach(function (k) { owned[k] = s.producers[k]; });
    rec.scene.push({
      second: Math.round((now() - rec.t0) / 1000),
      view: s.view,
      paused: !!s.paused,
      beltItems: document.querySelectorAll('#floor .belt-item').length,
      clones: document.querySelectorAll('.clone').length,
      cloneHeld: holding(),
      gnomesOwned: owned,
      domElements: document.getElementsByTagName('*').length
    });
  }

  // ---------- start, stop ----------
  function start(btn) {
    if (rec) return;
    rec = { t0: now(), started: new Date(), lastT: null, gaps: [], gapAt: [], work: [], heldMs: 0, timeline: [],
      moves: 0, coalesced: 0, moveGaps: [], lastMove: null, heldMoves: 0, heldGaps: [], lastHeldMove: null,
      scene: [], longtasks: null, observer: null, btn: btn };
    var types = (window.PerformanceObserver && PerformanceObserver.supportedEntryTypes) || [];
    if (types.indexOf('longtask') >= 0) {
      rec.longtasks = [];
      try {
        rec.observer = new PerformanceObserver(function (list) {
          list.getEntries().forEach(function (en) { if (rec) rec.longtasks.push(en.duration); });
        });
        rec.observer.observe({ type: 'longtask' });
      } catch (x) { rec.longtasks = null; rec.observer = null; }
    }
    document.addEventListener('pointermove', onMove, { capture: true, passive: true });
    sample();
    label();
    timer = setInterval(function () {
      if (!rec) return;
      if (now() - rec.t0 >= P().seconds * 1000) { stop(); return; }
      sample();
      label();
    }, 1000);
    setTimeout(function () { if (rec && now() - rec.t0 >= P().seconds * 1000 - 5) stop(); }, P().seconds * 1000);
  }

  function label() {
    if (!rec || !rec.btn) return;
    var left = Math.max(0, Math.ceil(P().seconds - (now() - rec.t0) / 1000));
    rec.btn.textContent = P().recording.replace('{n}', left);
  }

  function stop() {
    if (!rec) return;
    var r = rec;
    clearInterval(timer); timer = null;
    document.removeEventListener('pointermove', onMove, { capture: true });
    if (r.observer) { try { r.longtasks = r.longtasks.concat(r.observer.takeRecords().map(function (e) { return e.duration; })); } catch (x) {} r.observer.disconnect(); }
    rec = null;
    if (r.btn) r.btn.textContent = P().label;
    last = build(r);
    save(last);
  }

  function toggle(btn) { if (rec) stop(); else start(btn); }

  // ---------- the report ----------
  function build(r) {
    var secs = (now() - r.t0) / 1000, g = sorted(r.gaps), w = sorted(r.work), med = pct(g, 0.5);
    var gn = function (k) { return r.gaps.filter(function (x) { return med && x > med * k; }).length; };
    // Refresh estimate: the median gap of frames in the first second that had no pointer movement (all of the first second if too few).
    var first = [], idle = [];
    r.gaps.forEach(function (x, i) { if (r.gapAt[i] <= 1000) { first.push(x); if (!r.timeline[0] || !r.timeline[0].pointer) idle.push(x); } });
    var ref = idle.length >= P().refreshMinFrames ? idle : first, refMed = pct(sorted(ref), 0.5);
    var lt = r.longtasks;
    var heldSecs = r.heldMs / 1000;
    var s = GW.game.s;
    return {
      about: 'Gnomeworks perf recording.  Times are in milliseconds (ms) unless the name says otherwise.  No save data is included.',
      version: GW.VERSION,
      recorded: r.started.toISOString(),
      seconds: r2(secs),
      frames: {
        about: 'Each gap is the time between two screen updates (requestAnimationFrame).  At 60 fps a smooth gap is about 16.7 ms.  A dropped frame is a gap longer than 1.5 or 3 times the median gap.',
        count: r.gaps.length,
        averageFps: r2(r.gaps.length / (sum(r.gaps) / 1000 || 1)),
        medianGapMs: r2(med),
        p95GapMs: r2(pct(g, 0.95)),
        worstGapMs: r2(g.length ? g[g.length - 1] : null),
        over1_5xMedian: gn(1.5),
        over3xMedian: gn(3)
      },
      gameWork: {
        about: 'Time spent inside the game\'s own main loop (frame in js/main.js) each screen update.  The browser\'s own layout and painting come after and are not counted here.',
        frames: r.work.length,
        medianMs: r2(pct(w, 0.5)),
        p95Ms: r2(pct(w, 0.95)),
        worstMs: r2(w.length ? w[w.length - 1] : null)
      },
      longTasks: lt === null ? { about: 'Main thread tasks of 50 ms or more.', supported: false, note: 'not supported' } : {
        about: 'Main thread tasks of 50 ms or more (PerformanceObserver longtask).  Each one freezes the page for its length.',
        supported: true,
        count: lt.length,
        totalMs: r2(sum(lt)),
        longestMs: r2(lt.length ? Math.max.apply(null, lt) : 0)
      },
      pointer: {
        about: 'Mouse or finger movement events (pointermove) anywhere on the page.  "Held" means while a clone is being dragged.  Coalesced counts the movements the browser bundled into those events.',
        eventsPerSecond: r2(r.moves / (secs || 1)),
        medianGapMs: r2(pct(sorted(r.moveGaps), 0.5)),
        coalescedPerSecond: r2(r.coalesced / (secs || 1)),
        held: {
          seconds: r2(heldSecs),
          events: r.heldMoves,
          eventsPerSecond: heldSecs > 0 ? r2(r.heldMoves / heldSecs) : null,
          medianGapMs: r2(pct(sorted(r.heldGaps), 0.5))
        }
      },
      timeline: {
        about: 'One line per second: screen updates in that second, the worst gap, pointer events, and whether a clone was held.',
        perSecond: r.timeline.map(function (b, i) { return { second: i, frames: b.frames, worstGapMs: r2(b.worst), pointerEvents: b.pointer, cloneHeld: b.held }; })
      },
      scene: {
        about: 'Sampled once a second: the view, belt items and clones on screen, gnomes owned by type, and the number of page elements.',
        samples: r.scene
      },
      settings: {
        calmMotion: GW.calm(),
        calmSwitch: GW.motion.setting(),
        deviceAsksReducedMotion: GW.motion.deviceCalm(),
        theme: GW.theme.setting(),
        night: GW.theme.isNight(),
        chatter: !!s.audio.chatter
      },
      device: {
        userAgent: navigator.userAgent,
        screen: { width: screen.width, height: screen.height },
        viewport: { width: window.innerWidth, height: window.innerHeight },
        devicePixelRatio: window.devicePixelRatio,
        refreshEstimateHz: refMed ? r2(1000 / refMed) : null,
        refreshEstimateNote: 'From the median gap in the first second' + (ref === idle ? ', frames with no pointer movement.' : ' (the pointer moved, so all frames).'),
        hardwareConcurrency: navigator.hardwareConcurrency || null,
        gameVersion: GW.VERSION
      }
    };
  }

  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function fileName(d) {
    return 'gnomeworks-perf-' + GW.VERSION + '-' + d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate()) + '-' +
      pad(d.getHours()) + pad(d.getMinutes()) + pad(d.getSeconds()) + '.json';
  }

  function save(report) {
    var name = fileName(new Date()), text = JSON.stringify(report, null, 2);
    var url = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
    report._file = name;
    var a = document.createElement('a'), ok = false;
    if ('download' in a) {
      try { a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove(); ok = true; } catch (x) { ok = false; }
    }
    if (!ok) window.open(url, '_blank');   // a blocked download: show the JSON in a new tab instead
    setTimeout(function () { URL.revokeObjectURL(url); }, P().revokeMs);
    GW.ui.toast(P().saved.replace('{file}', name));
  }

  return { wrap: wrap, toggle: toggle, recording: function () { return !!rec; }, last: function () { return last; } };
})();
