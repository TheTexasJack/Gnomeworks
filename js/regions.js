/* Regions (1r): the wall map in the Packing Line room, the map viewer it opens, and the card that shows when a
   region unlocks.  Every number and word is in CONFIG.shipping.regions.
   The save's `regions` = how many regions are unlocked, in the unlock order of GW.DESTINATIONS.regions (Gnomerica
   first); every save starts at 1.  The real unlock (2e, regions.liveUnlock): a good shift that brings the save's
   goodSinceUnlock (the good shifts since the last region opened, 3e) to the next region's regions.goodShiftsFor
   count opens it (Gnohio and Gnafrica have counts), and its card shows when the report card closes.  Every unlock,
   in play or from the debug bar's test button (?debug=1), restarts goodSinceUnlock at 0; the all-time goodShifts
   only counts.  The debug bar's "Reset regions" puts the Packing Line's regions back to a new player's start (3e).
   Orders, stamps, the slips, the label, and scoring follow `regions` (2a, js/shipping.js), and so do the drivers
   (2b).  The tutorial follows it only for a region's own page (2d, below).
   The wall map: Nathan's clean map in the room's upper parchment frame, built and tapped through js/shipping.js
   (wallEl, placeWall).  Night dims it like the slips (css).
   The map viewer: a pop-up on document.body with the map picture for the unlocked count (map-state-NN.webp, loaded
   only when the viewer opens).  It fits the screen at first; a pinch (phones) or the wheel (desktop) zooms, a drag
   pans, zoom stops at the picture's full size (map.maxZoom), and the map can't be dragged off screen.  The close
   button or Escape closes it.  While it is open, window-level listeners take every tap, wheel, and key, so the room
   hears nothing (the room locks page zoom on phones, so the viewer runs its own pinch).
   The unlock card: built like a tutorial page (the slip paper, --font, "Got it!" with tutorial.armMs), with Nathan's
   heading, the region's name, its close-up, and its three postcards in a slightly fanned stack.  A tap on the stack
   brings the next postcard to the top.  Only a real tap or Enter on "Got it!" closes it.
   A region with a tutorial page (2d: Gnohio's rule page, a page in CONFIG.shipping.tutorial.pages with `region`) that
   this save has not seen brings it onto its card, so the new region and its new rule arrive on one screen.  How it
   shows is card.rulePage.<layout>: 'inline' puts the page's picture, title, and words on the card under the close-up
   and the postcards; 'next' makes the card's button "Next ›", and one tap swaps the card for the page in the same
   panel.  "Got it!" then closes the card and marks the page seen (GW.tutorial.markSeen), so it joins the How to Ship
   book.  A region without a page shows its card as before.
   The progress (2e): while the next region is locked and has a count, the report card's good shift line counts up
   (goodLine) and the map viewer tags that region's gray land with the count (CONFIG.shipping.regions.tag). */
window.GW = window.GW || {};

GW.regions = (function () {
  var C = GW.CONFIG, P = C.shipping, R = P.regions, U = GW.util;
  var tallQuery = window.matchMedia(P.tallQuery);
  // the viewer
  var vEl = null, vStage, vPic, vClose, vTag, vTagAt = null, vOpen = false, vs = { s: 1, x: 0, y: 0, fit: 1 }, pts = {}, gesture = null, loadedSrc = '';
  // vFit keeps the viewer on the visible area of a zoomed page (2g); tapAt = a press that may be a tap on the dark
  // area (2g: { x, y, t }, null once it moves too far or a second finger joins); eatUntil = after a pointer closes
  // the viewer, the rest of that press (its pointerup and click) stays off the room until this time.
  var vFit = null, tapAt = null, eatUntil = 0;
  // the card
  var cEl = null, cPanel, cName, cClose, cPics, cStack, cGot, cOpen = false, cShownAt = 0, cRegion = 0, cards = [], turning = false;
  var cFit = null;
  var cThen = null;   // runs once the card closes (2e: a leave that waited for the report card)
  // the card's tutorial page (2d): the section, its parts, the page on the card (null without one), and the step
  // ('card', or 'page' once "Next ›" was pressed in the 'next' mode)
  var cRule, cRuleTitle, cRulePic, cRuleText, cPage = null, cMode = 'inline', cStep = 'card';

  function save() { return GW.game.s; }
  // How many regions are unlocked: 1 to regions.max.
  function count() {
    var n = Math.floor(+save().regions || 1);
    return Math.max(1, Math.min(R.max, n));
  }
  function regionDef(n) { return GW.DESTINATIONS.regions[n - 1]; }
  function statePic(n) { return R.map.state.replace('{n}', (n < 10 ? '0' : '') + n); }
  function postcardPic(name) { return R.postcardPath.replace('{name}', name); }

  // ---------- the wall map (the room builds it; placed from shipping's redraw) ----------
  function wallEl() {
    var el = U.el('div', 'ship-wallmap');
    el.setAttribute('role', 'button');
    el.setAttribute('aria-label', R.wall.label);
    var i = U.el('img', 'ship-wallmap-art'); i.alt = ''; i.draggable = false; i.src = R.wall.img;
    el.appendChild(i);
    return el;
  }
  // Fits the map inside the frame's parchment with `inset` (% of the frame's height) showing all around, centered.
  // Returns [x, y, w, h] in % of the room, for the Result and the tests.
  function placeWall(el, tall, roomRatio) {
    var f = R.wall.frame[tall ? 'tall' : 'wide'];
    var fw = f[2] / 100 * roomRatio, fh = f[3] / 100, gap = R.wall.inset / 100 * fh;   // in room heights
    var iw = fw - 2 * gap, ih = fh - 2 * gap, a = R.wall.aspect;
    var mh = Math.min(ih, iw / a), mw = mh * a;
    var cx = f[0] / 100 * roomRatio + fw / 2, cy = f[1] / 100 + fh / 2;
    var r = [(cx - mw / 2) / roomRatio * 100, (cy - mh / 2) * 100, mw / roomRatio * 100, mh * 100];
    el.style.left = r[0] + '%'; el.style.top = r[1] + '%'; el.style.width = r[2] + '%'; el.style.height = r[3] + '%';
    return r;
  }

  // ---------- the map viewer ----------
  function buildViewer() {
    vEl = U.el('div', 'map-view');
    vEl.hidden = true;
    vEl.setAttribute('role', 'dialog');
    vEl.setAttribute('aria-modal', 'true');
    vEl.setAttribute('aria-label', R.map.label);
    vEl.style.setProperty('--map-night', P.slip.nightBrightness);   // Night dims the map like the slips
    vStage = U.el('div', 'map-stage');
    vPic = U.el('img', 'map-pic');
    vPic.alt = R.map.label; vPic.draggable = false;
    vPic.width = R.map.size[0]; vPic.height = R.map.size[1];
    vStage.appendChild(vPic);
    vTag = U.el('div', 'map-tag');               // the progress tag (2e), placed by apply()
    vTag.hidden = true;
    vStage.appendChild(vTag);
    vEl.appendChild(vStage);
    vClose = U.el('button', 'map-close', '✕');
    vClose.type = 'button';
    vClose.setAttribute('aria-label', R.map.close);
    vClose.title = R.map.close;
    vEl.appendChild(vClose);
    document.body.appendChild(vEl);
    vFit = U.screenPanel(vEl, function () { if (vOpen) refit(false); });

    // Caught first, on the window, so nothing under the viewer hears a tap, a wheel, or a key while it is open.
    // Spots are in the viewer's own pixels (vFit.local), so a zoomed page's viewer works the same.
    window.addEventListener('pointerdown', function (e) {
      if (!vOpen) return;
      e.stopPropagation(); e.preventDefault();
      if (e.target === vClose || (e.target.closest && e.target.closest('.map-close'))) { if (e.button <= 0) closeByPointer(); return; }
      if (e.button > 0) return;
      try { vStage.setPointerCapture(e.pointerId); } catch (err) {}
      var at = vFit.local(e);
      tapAt = Object.keys(pts).length ? null : { x: at.x, y: at.y, t: performance.now() };
      pts[e.pointerId] = at;
      startGesture();
    }, true);
    window.addEventListener('pointermove', function (e) {
      if (!vOpen) return;
      e.stopPropagation();
      if (!pts[e.pointerId]) return;
      e.preventDefault();
      var at = pts[e.pointerId] = vFit.local(e);
      if (tapAt && Math.hypot(at.x - tapAt.x, at.y - tapAt.y) > R.map.tap.move) tapAt = null;
      moveGesture();
    }, true);
    ['pointerup', 'pointercancel'].forEach(function (t) {
      window.addEventListener(t, function (e) {
        if (!vOpen) { if (performance.now() < eatUntil) e.stopPropagation(); return; }
        e.stopPropagation();
        if (!pts[e.pointerId]) return;
        delete pts[e.pointerId];
        // The safety net (2g): a tap (little movement, short press, one finger) on the dark area closes the viewer.
        var tap = t === 'pointerup' && tapAt && !Object.keys(pts).length && performance.now() - tapAt.t <= R.map.tap.ms && offMap(tapAt);
        tapAt = null;
        if (tap) { closeByPointer(); return; }
        startGesture();                                   // a pinch that loses a finger carries on as a drag
      }, true);
    });
    ['click', 'touchstart', 'touchmove', 'touchend', 'mousedown', 'mouseup', 'dblclick', 'contextmenu'].forEach(function (t) {
      window.addEventListener(t, function (e) {
        if (!vOpen) {
          if (performance.now() >= eatUntil) return;
          e.stopPropagation();
          if (e.cancelable && t !== 'touchstart' && t !== 'touchend') e.preventDefault();
          if (t === 'click') eatUntil = 0;                // the press that closed the viewer is over
          return;
        }
        e.stopPropagation();
        if (e.cancelable && t !== 'touchstart' && t !== 'touchend') e.preventDefault();
      }, { capture: true, passive: false });
    });
    ['gesturestart', 'gesturechange'].forEach(function (t) {   // Safari's own pinch
      window.addEventListener(t, function (e) { if (vOpen) e.preventDefault(); }, { capture: true, passive: false });
    });
    window.addEventListener('wheel', function (e) {
      if (!vOpen) return;
      e.stopPropagation(); e.preventDefault();
      var dy = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? 400 : 1);
      if (!dy) return;
      var at = vFit.local(e);
      zoomAt(at.x, at.y, vs.s * Math.pow(R.map.wheelStep, -dy / 100));
    }, { capture: true, passive: false });
    window.addEventListener('keydown', function (e) {
      if (!vOpen) return;
      if (e.key === 'Tab') { e.preventDefault(); vClose.focus({ preventScroll: true }); return; }
      e.stopPropagation(); e.preventDefault();
      if (e.key === 'Escape' || ((e.key === 'Enter' || e.key === ' ') && document.activeElement === vClose)) closeMap();
    }, true);
    window.addEventListener('resize', function () { if (vOpen) refit(false); });
  }

  // Whether a spot in the viewer is off the map picture (on the dark area around it).
  function offMap(at) {
    var w = R.map.size[0] * vs.s, h = R.map.size[1] * vs.s;
    return at.x < vs.x || at.y < vs.y || at.x > vs.x + w || at.y > vs.y + h;
  }
  function screenSize() { return { w: vEl.clientWidth || window.innerWidth, h: vEl.clientHeight || window.innerHeight }; }
  function maxScale() { return Math.max(vs.fit, R.map.maxZoom); }
  // fresh = back to the whole map, fitted; otherwise the zoom holds (as far as the new screen allows).
  function refit(fresh) {
    var sz = screenSize(), m = R.map.margin, W = R.map.size[0], H = R.map.size[1];
    vs.fit = Math.min((sz.w - 2 * m) / W, (sz.h - 2 * m) / H);
    if (fresh || vs.s < vs.fit) vs.s = vs.fit;
    vs.s = Math.min(vs.s, maxScale());
    if (fresh) { vs.x = (sz.w - W * vs.s) / 2; vs.y = (sz.h - H * vs.s) / 2; }
    apply();
  }
  // Keeps the map on screen: smaller than the screen it stays centered, bigger it can't leave a gap at an edge.
  function clamp() {
    var sz = screenSize(), w = R.map.size[0] * vs.s, h = R.map.size[1] * vs.s;
    vs.x = w <= sz.w ? (sz.w - w) / 2 : Math.min(0, Math.max(sz.w - w, vs.x));
    vs.y = h <= sz.h ? (sz.h - h) / 2 : Math.min(0, Math.max(sz.h - h, vs.y));
  }
  function apply() {
    clamp();
    vPic.style.transform = 'translate(' + vs.x + 'px, ' + vs.y + 'px) scale(' + vs.s + ')';
    if (vTagAt) {                                // the tag rides on its spot at its own size, so it stays readable
      vTag.style.left = (vs.x + vTagAt[0] / 100 * R.map.size[0] * vs.s) + 'px';
      vTag.style.top = (vs.y + vTagAt[1] / 100 * R.map.size[1] * vs.s) + 'px';
    }
  }
  // Zooms to scale s, keeping the picture's point under (cx, cy) where it is.
  function zoomAt(cx, cy, s) {
    s = Math.max(vs.fit, Math.min(maxScale(), s));
    var k = s / vs.s;
    vs.x = cx - (cx - vs.x) * k; vs.y = cy - (cy - vs.y) * k; vs.s = s;
    apply();
  }
  function fingers() { return Object.keys(pts).map(function (k) { return pts[k]; }); }
  // One finger (or the mouse) drags; two pinch.  Each change in the fingers starts a new gesture from where things are.
  function startGesture() {
    var f = fingers();
    if (!f.length) { gesture = null; return; }
    if (f.length === 1) { gesture = { kind: 'drag', x0: f[0].x, y0: f[0].y, vx: vs.x, vy: vs.y }; return; }
    var mid = { x: (f[0].x + f[1].x) / 2, y: (f[0].y + f[1].y) / 2 };
    gesture = { kind: 'pinch', d0: Math.max(1, Math.hypot(f[0].x - f[1].x, f[0].y - f[1].y)), s0: vs.s,
      px: (mid.x - vs.x) / vs.s, py: (mid.y - vs.y) / vs.s };   // the picture's point under the fingers
  }
  function moveGesture() {
    var f = fingers();
    if (!gesture) return;
    if (gesture.kind === 'drag' && f.length === 1) {
      vs.x = gesture.vx + f[0].x - gesture.x0; vs.y = gesture.vy + f[0].y - gesture.y0;
      apply();
    } else if (gesture.kind === 'pinch' && f.length >= 2) {
      var d = Math.hypot(f[0].x - f[1].x, f[0].y - f[1].y), mid = { x: (f[0].x + f[1].x) / 2, y: (f[0].y + f[1].y) / 2 };
      vs.s = Math.max(vs.fit, Math.min(maxScale(), gesture.s0 * d / gesture.d0));
      vs.x = mid.x - gesture.px * vs.s; vs.y = mid.y - gesture.py * vs.s;
      apply();
    }
  }

  function openMap() {
    if (vOpen || cOpen) return;
    if (!vEl) buildViewer();
    var src = statePic(count());
    if (loadedSrc !== src) { vEl.classList.add('is-loading'); vPic.onload = function () { vEl.classList.remove('is-loading'); }; vPic.src = src; loadedSrc = src; }
    var p = next(), at = p && R.tag.at[p.id];
    vTagAt = at || null;
    vTag.style.fontSize = (tallQuery.matches ? R.tag.phoneFont : R.tag.font) + 'px';   // smaller on a phone (3f)
    vTag.hidden = !at;
    vTag.textContent = at ? fill(R.tag.text, p) : '';
    pts = {}; gesture = null; tapAt = null; eatUntil = 0;
    vEl.hidden = false;
    vOpen = true;
    vFit.start();
    refit(true);
    vClose.focus({ preventScroll: true });
    GW.sfx.click();
  }
  function closeMap() {
    if (!vOpen) return;
    vOpen = false; pts = {}; gesture = null; tapAt = null;
    vEl.hidden = true;
    vFit.stop();
    GW.sfx.click();
  }
  // Closed by a press (the close button or a tap on the dark area): the rest of that press stays off the room.
  function closeByPointer() { eatUntil = performance.now() + R.map.tap.eatMs; closeMap(); }

  // ---------- the unlock card ----------
  function buildCard() {
    cEl = U.el('div', 'tut-view reg-view');
    cEl.hidden = true;
    cEl.style.setProperty('--tut-night', P.slip.nightBrightness);
    cPanel = U.el('div', 'tut-page reg-page');
    cPanel.setAttribute('role', 'dialog');
    cPanel.setAttribute('aria-modal', 'true');
    cPanel.style.borderImageSource = 'url("' + P.slip.paper + '")';
    cPanel.style.borderImageSlice = P.leave.slice + ' fill';
    var body = U.el('div', 'tut-body reg-body');
    body.appendChild(U.el('i', 'tut-stripes'));
    body.appendChild(U.el('div', 'tut-title reg-title', R.card.heading));
    cName = U.el('div', 'reg-name');
    body.appendChild(cName);
    cPics = U.el('div', 'reg-pics');
    cClose = U.el('img', 'reg-closeup');
    cClose.draggable = false;
    cClose.width = R.card.closeup[0]; cClose.height = R.card.closeup[1];
    cPics.appendChild(cClose);
    cStack = U.el('div', 'reg-stack');
    cStack.style.setProperty('--turn-ms', R.card.stack.turnMs + 'ms');
    cPics.appendChild(cStack);
    body.appendChild(cPics);
    cRule = U.el('div', 'reg-rule');
    cRule.hidden = true;
    cRulePic = U.el('img', 'tut-pic reg-rule-pic');
    cRulePic.draggable = false;
    cRulePic.width = P.tutorial.pic[0]; cRulePic.height = P.tutorial.pic[1];
    cRulePic.style.aspectRatio = P.tutorial.pic[0] + ' / ' + P.tutorial.pic[1];
    var ruleWords = U.el('div', 'reg-rule-words');
    cRuleTitle = U.el('div', 'tut-title reg-rule-title');
    cRuleText = U.el('div', 'tut-text reg-rule-text');
    ruleWords.appendChild(cRuleTitle); ruleWords.appendChild(cRuleText);
    cRule.appendChild(cRulePic); cRule.appendChild(ruleWords);
    body.appendChild(cRule);
    cGot = U.el('button', 'tut-btn tut-got', P.tutorial.gotIt);
    cGot.type = 'button';
    body.appendChild(cGot);
    cPanel.appendChild(body);
    cEl.appendChild(cPanel);
    document.body.appendChild(cEl);
    cFit = U.screenPanel(cEl);                     // on what the player can see, even on a pinch-zoomed page (2g)
    // As the tutorial does: caught first on the window, so nothing under the card hears a tap or a key.
    window.addEventListener('pointerdown', function (e) {
      if (!cOpen) return;
      e.stopPropagation(); e.preventDefault();
      if (e.button > 0) return;
      if (e.target.closest && e.target.closest('.tut-got') === cGot) { if (e.isTrusted) press(); }
      else if (e.target.closest && e.target.closest('.reg-stack') === cStack) turn();
    }, true);
    ['pointerup', 'click', 'touchstart', 'touchend', 'mousedown', 'mouseup', 'dblclick', 'contextmenu'].forEach(function (t) {
      window.addEventListener(t, function (e) {
        if (!cOpen) return;
        e.stopPropagation();
        if (t !== 'touchstart' && t !== 'touchend' && e.cancelable) e.preventDefault();
      }, true);
    });
    window.addEventListener('keydown', function (e) {
      if (!cOpen) return;
      if (e.key === 'Tab') return;
      e.stopPropagation(); e.preventDefault();
      if (!e.isTrusted || e.repeat) return;
      if (e.key === 'Enter') press();
    }, true);
    tallQuery.addEventListener('change', sizeCard);
  }
  function sizeCard() {
    if (!cEl) return;
    var k = tallQuery.matches ? 'tall' : 'wide';
    cEl.style.setProperty('--tut-w', 'min(' + R.card.vw + 'vw, ' + R.card.width[k] + 'px)');
    cEl.classList.toggle('is-wide', k === 'wide');
    // A layout change while the card shows its page keeps the step; on the card's first step it follows the layout.
    if (cOpen && cPage && cStep === 'card') { cMode = R.card.rulePage[k]; drawStep(); }
  }
  // Shows the card's step: the card (with its page inline, or "Next ›"), or its page alone (the 'next' mode).
  function drawStep() {
    var onPage = !!cPage && cMode === 'next' && cStep === 'page';
    cPanel.classList.toggle('is-page', onPage);
    cPanel.dataset.step = cPage ? cStep : 'card';
    cRule.hidden = !cPage || (cMode === 'next' && cStep === 'card');
    cGot.textContent = cPage && cMode === 'next' && cStep === 'card' ? P.tutorial.next : P.tutorial.gotIt;
    cPanel.setAttribute('aria-label', onPage ? cPage.title : R.card.heading + ' ' + regionDef(cRegion).name);
    cPanel.scrollTop = 0;                          // a card too tall for a sideways phone scrolls; each step opens at its top (2h)
  }
  // The stack: postcards in DOM order bottom to top; each takes the tilt of its place.
  function tiltStack() {
    var t = R.card.stack.tilts;
    cards.forEach(function (el, k) { el.style.setProperty('--tilt', t[k % t.length] + 'deg'); });
  }
  // A tap brings the next postcard to the top: the top one slides off and tucks in at the bottom.
  function turn() {
    if (turning || cards.length < 2) return;
    var top = cards[cards.length - 1];
    function done() {
      cards.pop(); cards.unshift(top);
      cStack.insertBefore(top, cStack.firstChild);
      top.classList.remove('is-turning');
      tiltStack();
      turning = false;
    }
    GW.sfx.click();
    if (GW.calm()) { done(); return; }
    turning = true;
    top.classList.add('is-turning');
    setTimeout(done, R.card.stack.turnMs);
  }
  // then (optional) runs once the card closes.
  function showCard(n, then) {
    var def = regionDef(n), cfg = R.list[n - 1];
    if (!def || !cfg) { if (then) then(); return; }
    cThen = then || null;
    if (vOpen) closeMap();
    if (!cEl) buildCard();
    sizeCard();
    cRegion = n;
    cName.textContent = def.name;
    cName.style.setProperty('--region', def.color);
    cPanel.dataset.region = def.id;
    // The region's tutorial page (2d), unless this save has seen it.
    var pg = GW.tutorial.regionPage(def.id);
    cPage = pg && !GW.tutorial.hasSeen(pg.id) ? pg : null;
    cMode = R.card.rulePage[tallQuery.matches ? 'tall' : 'wide'];
    cStep = 'card';
    if (cPage) {
      cRuleTitle.textContent = cPage.title; cRuleText.textContent = cPage.text;
      cRulePic.src = cPage.pic; cRulePic.alt = cPage.alt;
      cPanel.dataset.page = cPage.id;
    } else delete cPanel.dataset.page;
    drawStep();
    cClose.src = cfg.closeup; cClose.alt = def.name;
    cStack.textContent = ''; cards = []; turning = false;
    cfg.postcards.forEach(function (name) {
      var el = U.el('div', 'reg-card');
      var i = U.el('img', ''); i.alt = ''; i.draggable = false; i.src = postcardPic(name);
      el.dataset.card = name;
      el.appendChild(i);
      cStack.appendChild(el);
      cards.push(el);
    });
    tiltStack();
    cEl.hidden = false;
    cFit.start();
    cPanel.scrollTop = 0;
    cOpen = true;
    cShownAt = performance.now();
    cGot.focus({ preventScroll: true });
  }
  // "Got it!": the same 400 ms guard as the tutorial's pages.  In the 'next' mode the first press ("Next ›") shows
  // the page, with the guard again; "Got it!" closes the card and marks its page seen.
  function press() {
    if (performance.now() - cShownAt < P.tutorial.armMs) return;
    GW.sfx.click();
    if (cPage && cMode === 'next' && cStep === 'card') {
      cStep = 'page'; drawStep();
      cShownAt = performance.now();
      cGot.focus({ preventScroll: true });
      return;
    }
    if (cPage) GW.tutorial.markSeen(cPage.id);
    cOpen = false; cRegion = 0; cPage = null;
    cEl.hidden = true; cFit.stop();
    var go = cThen; cThen = null;
    if (go) go();
  }

  // ---------- unlocking (2e) ----------
  // The good shifts since the last region opened (3e); every region's progress reads it.
  function goodCount() { return Math.max(0, Math.floor(+save().goodSinceUnlock || 0)); }
  // The next locked region while it has a count: { n, id, name, have (never past need), need }; null when the real
  // unlock is off, every region is open, or the next region has no count yet.
  function next() {
    if (!R.liveUnlock) return null;
    var n = count() + 1, def = n <= R.max && regionDef(n), need = def && R.goodShiftsFor[def.id];
    if (!(need > 0)) return null;
    return { n: n, id: def.id, name: def.name, have: Math.min(goodCount(), need), need: need };
  }
  function fill(t, p) { return t.replace('{have}', p.have).replace('{need}', p.need).replace('{region}', p.name); }
  // The report card's good shift line for the shift just counted (asked before afterGoodShift, so the shift that
  // opens a region reads "5 of 5").
  function goodLine() { var p = next(); return p ? fill(P.card.good.progress, p) : P.card.good.text; }
  // Called after each good shift is counted (shipping.js applyShift, which saves).  At the next region's count it
  // opens, and its card waits in the save's regionCard for the report card to close.  Only a good shift gets here,
  // so a save loaded past the count opens on its next good shift, never on load.
  function afterGoodShift() {
    var p = next();
    if (!p || goodCount() < p.need) return false;
    save().regions = p.n;
    save().regionCard = p.n;
    save().goodSinceUnlock = 0;                  // the count restarts at each unlock (3e)
    return true;
  }
  // The card a good shift opened, if it has not shown yet; then (optional) runs once it closes.  false = none.
  function showPending(then) {
    var n = Math.floor(+save().regionCard || 0);
    if (!n) return false;
    save().regionCard = 0;
    GW.state.save(save());
    showCard(Math.min(n, count()), then);
    return true;
  }
  // The debug bar's test button: one more region (up to max), saved, and its card shows.
  function testUnlock() {
    var n = count();
    if (n >= R.max) return false;
    save().regions = n + 1;
    save().regionCard = 0;
    save().goodSinceUnlock = 0;                  // like a real unlock (3e)
    GW.state.save(save());
    showCard(n + 1);
    return true;
  }
  // "Reset regions" (3e, Nathan 2026-12-10: "It needs to be a full reset."): the regions back to a new player's
  // start, so the unlocks can be tested from the beginning.  1 region, both good shift counts at 0, no card waiting,
  // and every region's rule page unseen (it shows again on its card).  The factory, Stonks, TNP, the shift count,
  // the first five tutorial pages, and the settings stay; the Info tab's Reset wipes everything.
  function testReset() {
    var seen = (save().tutorial || {}).seen;
    save().regions = 1;
    save().regionCard = 0;
    save().goodShifts = 0;
    save().goodSinceUnlock = 0;
    if (seen) P.tutorial.pages.forEach(function (pg) { if (pg.region) delete seen[pg.id]; });
    GW.state.save(save());
    if (cOpen) { cOpen = false; cEl.hidden = true; cFit.stop(); cThen = null; }
    return true;
  }

  return {
    count: count, wallEl: wallEl, placeWall: placeWall, openMap: openMap, closeMap: closeMap,
    afterGoodShift: afterGoodShift, goodLine: goodLine, showPending: showPending, testUnlock: testUnlock, testReset: testReset,
    // The next region's progress (2e), or null; and the map viewer's tag text ('' when it has none), for tests.
    progress: next,
    mapTag: function () { return vOpen && vTag && !vTag.hidden ? vTag.textContent : ''; },
    isOpen: function () { return vOpen || cOpen; },
    // For tests and screenshots.
    mapOpen: function () { return vOpen; },
    mapSrc: function () { return vPic ? vPic.getAttribute('src') : null; },
    mapView: function () { return { s: vs.s, x: vs.x, y: vs.y, fit: vs.fit, max: vEl ? maxScale() : null }; },
    mapZoom: function (cx, cy, s) { if (vOpen) zoomAt(cx, cy, s); },
    cardOpen: function () { return cOpen; },
    cardRegion: function () { return cRegion ? regionDef(cRegion).id : null; },
    // The card's tutorial page (2d): its id (null without one), how it shows ('inline' or 'next'), and the step.
    cardPage: function () { return cOpen && cPage ? { id: cPage.id, mode: cMode, step: cStep } : null; },
    stackOrder: function () { return cards.map(function (el) { return el.dataset.card; }); },
    showCard: showCard
  };
})();
