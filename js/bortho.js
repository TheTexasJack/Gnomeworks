/* Bortho's cabinet (P4): the tall clockwork cabinet behind him in his station on the Shop Floor answers a real tap.
   The station rattles, a small puff rises from the funnel, and "It's working ok!" floats above the station in the
   Pressure words' style for a moment (a tap while they float starts them over, never a second copy).  Under Calm motion
   only the words show.  A cabinet tap is its own: it never turns the gear, and the gear's cap, robot check, and Taking
   a Break never see it (stopped here, before main.js).  After 1.0 the cabinet becomes the door to his cog match; for
   now the words promise it works.  Every number is in CONFIG.floor.stations.bortho.cabinet. */
window.GW = window.GW || {};

GW.bortho = (function () {
  var C = GW.CONFIG, U = GW.util, ST = C.floor.stations.bortho, K = ST.cabinet;
  var words = null, wordAnim = null, hideAt = 0, raf = 0, taps = 0, puffs = 0, rattles = 0;

  // The tap area's size in css (like the boiler's): shares of the station box, grown toward minPx on touch screens.
  (function () {
    var st = document.documentElement.style;
    st.setProperty('--cab-x', K.x); st.setProperty('--cab-y', K.y);
    st.setProperty('--cab-w', K.w); st.setProperty('--cab-h', K.h);
    var coarse = window.matchMedia('(pointer: coarse)');
    function min() { st.setProperty('--cab-min', (coarse.matches ? K.minPx : 0) + 'px'); }
    min();
    if (coarse.addEventListener) coarse.addEventListener('change', min);
  })();

  function station() { return document.querySelectorAll('#floor .station')[ST.slot]; }

  function buildWords() {
    words = U.el('div', 'cab-words', K.words);
    words.hidden = true;
    words.setAttribute('aria-live', 'polite');
    words.style.setProperty('--cab-c', K.color);
    words.style.minHeight = K.minHeight + 'px';
    document.body.appendChild(words);
  }
  // Above the station, centered on it, kept inside the screen's edges and below the Shop Floor's top edge (his slot is
  // on the top row, so on desktop the words would otherwise sit on the view buttons).
  function placeWords() {
    var st = station(), r = st && st.getBoundingClientRect();
    if (!r || !(r.width || r.height)) return false;
    var fl = document.getElementById('floor').getBoundingClientRect();
    var w = words.offsetWidth, h = words.offsetHeight, edge = 4;
    var x = Math.max(edge, Math.min(document.documentElement.clientWidth - w - edge, r.left + r.width / 2 - w / 2));
    words.style.left = (x + window.scrollX) + 'px';
    words.style.top = (Math.max(fl.top + K.gap, r.top - h - K.gap) + window.scrollY) + 'px';
    return true;
  }
  function hideWords() {
    hideAt = 0;
    if (wordAnim) { wordAnim.cancel(); wordAnim = null; }
    if (words) words.hidden = true;
    if (raf) { cancelAnimationFrame(raf); raf = 0; }
  }
  // While the words float: follow the station, and go away early if the player leaves the Shop Floor or pauses.
  function tick() {
    raf = 0;
    if (!hideAt) return;
    var s = GW.game.s;
    if (performance.now() >= hideAt || s.view !== 'floor' || s.paused || !placeWords()) { hideWords(); return; }
    raf = requestAnimationFrame(tick);
  }
  function showWords() {
    if (!words) buildWords();
    if (wordAnim) wordAnim.cancel();
    words.hidden = false;
    if (!placeWords()) { hideWords(); return; }
    var ms = K.wordSeconds * 1000;
    hideAt = performance.now() + ms;
    // A gentle rise and fade; under Calm only the fade.
    var rise = GW.calm() ? 0 : -K.minHeight * 0.4;
    wordAnim = words.animate([
      { opacity: 0, transform: 'translateY(0)' },
      { opacity: 1, transform: 'translateY(' + (rise * 0.3).toFixed(1) + 'px)', offset: 0.1 },
      { opacity: 1, transform: 'translateY(' + (rise * 0.8).toFixed(1) + 'px)', offset: 0.75 },
      { opacity: 0, transform: 'translateY(' + rise.toFixed(1) + 'px)' }
    ], { duration: ms, easing: 'linear', fill: 'forwards' });
    if (!raf) raf = requestAnimationFrame(tick);
  }

  // A quick jiggle of a few px, on transform (the station's own translateX(-50%) kept).
  function rattle(st) {
    rattles += 1;
    var p = K.rattlePx, f = function (dx) { return { transform: 'translateX(calc(-50% + ' + dx + 'px))' }; };
    st.animate([f(0), f(p), f(-p), f(p * 0.66), f(-p * 0.66), f(p * 0.33), f(0)],
      { duration: K.rattleSeconds * 1000, easing: 'linear' });
  }
  // puff.webp rising from the funnel's mouth, like the boiler's puff.
  function puff(st) {
    puffs += 1;
    var F = K.puff, im = U.el('img', 'cab-puff');
    im.src = C.pressure.art.puff; im.alt = ''; im.draggable = false;
    im.style.left = (F.x * 100) + '%'; im.style.top = (F.y * 100) + '%'; im.style.width = (F.size * 100) + '%';
    st.appendChild(im);
    var rise = -(F.rise * st.offsetHeight);
    im.animate([{ transform: 'translate(-50%, -80%) scale(.6)', opacity: 0.9 },
      { transform: 'translate(-50%, calc(-80% + ' + rise.toFixed(1) + 'px)) scale(1.15)', opacity: 0 }],
      { duration: F.seconds * 1000, easing: 'ease-out', fill: 'forwards' });
    setTimeout(function () { im.remove(); }, F.seconds * 1000 + 50);
  }

  function cabinetTap(e) {
    var area = e.target.closest && e.target.closest('.cabinet-tap');
    if (!area) return;
    e.stopPropagation();   // never a gear tap
    if (!e.isTrusted || e.button > 0) return;   // real taps only
    e.preventDefault();
    var s = GW.game.s;
    if (s.paused || GW.game.resting() || s.view !== 'floor') return;
    taps += 1;
    var st = area.parentNode;
    if (!GW.calm()) { rattle(st); puff(st); }
    showWords();
  }
  (function () {
    var floor = document.getElementById('floor');
    if (floor) floor.addEventListener('pointerdown', cabinetTap);
  })();

  return {
    // For the smoke test: taps answered, rattles and puffs made, and whether the words are up.
    debug: function () { return { taps: taps, rattles: rattles, puffs: puffs, words: !!(words && !words.hidden), text: words ? words.textContent : '' }; }
  };
})();
