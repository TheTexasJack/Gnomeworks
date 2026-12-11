// Engineer hiss test v0.1 (Claudia, 2026-12-11), cloud only.  Run from the repo root:  NODE_PATH=$(npm root -g) node tools/mocks/sound/hiss_test.js [out.wav]
// Parked with the after-1.0 sound band (DESIGNS.md, "The sound band").  Nathan heard it as an mp3 on 2026-12-11.
// Renders Engineer hiss test v0.1: a busy Shop Floor three times over (same crew sounds each time), with the hiss as
// built, then draft A, then draft B.  The crew sounds and the hiss use sfx.js's own tone() and noise() code, the same
// compressor and the same fx level (0.6), on an OfflineAudioContext.
const fs = require('fs'); const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage();
  const b64 = await p.evaluate(async () => {
    const SR = 44100, LEN = 21, ctx = new OfflineAudioContext(1, SR * LEN, SR);
    const master = ctx.createDynamicsCompressor(); master.threshold.value = -14; master.ratio.value = 6; master.connect(ctx.destination);
    const fxBus = ctx.createGain(); fxBus.gain.value = 0.6 * 0.9; fxBus.connect(master);
    const len = SR * 0.5, noiseBuf = ctx.createBuffer(1, len, SR); const d = noiseBuf.getChannelData(0);
    let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < len; i++) d[i] = rnd() * 2 - 1;
    const vary = f => f * (0.96 + rnd() * 0.08);
    let base = 0;
    function tone(o) {   // sfx.js tone(), with t from the render's clock
      const t = base + (o.at || 0); const osc = ctx.createOscillator(), g = ctx.createGain();
      osc.type = o.type || 'sine'; osc.frequency.setValueAtTime(o.f, t);
      if (o.to) osc.frequency.exponentialRampToValueAtTime(o.to, t + (o.glide || o.dur));
      const peak = o.vol || 0.2, atk = o.atk || 0.004;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + atk); g.gain.exponentialRampToValueAtTime(0.0001, t + o.dur);
      let node = osc; if (o.lp) { const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = o.lp; osc.connect(f); node = f; }
      node.connect(g); g.connect(fxBus); osc.start(t); osc.stop(t + o.dur + 0.05);
    }
    function noise(o) {  // sfx.js noise()
      const t = base + (o.at || 0); const src = ctx.createBufferSource(); src.buffer = noiseBuf; if (o.loop) src.loop = true;
      const f = ctx.createBiquadFilter(); f.type = o.filter || 'bandpass'; f.frequency.setValueAtTime(o.f, t); f.Q.value = o.q || 1;
      if (o.to) f.frequency.exponentialRampToValueAtTime(o.to, t + o.dur);
      const g = ctx.createGain(), peak = o.vol || 0.2;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + (o.atk || 0.003)); g.gain.exponentialRampToValueAtTime(0.0001, t + o.dur);
      src.connect(f); f.connect(g); g.connect(fxBus); src.start(t, rnd() * 0.3); src.stop(t + o.dur + 0.05);
    }
    const q = 0.55;
    const crew = {   // sfx.js chatter() cases
      tiny: () => tone({ f: vary(500), to: 760, dur: 0.12, vol: 0.06 * q, type: 'triangle' }),
      tinier: () => { for (let i = 0; i < 3; i++) noise({ f: vary(3200), q: 6, dur: 0.025, vol: 0.12 * q, at: i * 0.05 }); noise({ f: 900, to: 300, q: 2, dur: 0.3, vol: 0.05 * q, at: 0.02 }); },
      warrior: () => { tone({ f: vary(120), to: 60, dur: 0.14, vol: 0.2 * q, type: 'triangle' }); noise({ f: 700, q: 1, dur: 0.08, vol: 0.14 * q }); },
      cloner: () => { tone({ f: vary(300), to: 700, glide: 0.08, dur: 0.14, vol: 0.09 * q }); tone({ f: vary(420), to: 900, glide: 0.06, dur: 0.1, vol: 0.06 * q, at: 0.09 }); },
      wizard: () => { noise({ f: 600, to: 2400, q: 3, dur: 0.32, vol: 0.09 * q }); tone({ f: vary(660), to: 990, glide: 0.25, dur: 0.3, vol: 0.05 * q, type: 'sine', at: 0.05 }); },
      matryoshka: () => { noise({ f: 1400, q: 2, dur: 0.025, vol: 0.2 * q }); tone({ f: vary(420), to: 220, dur: 0.1, vol: 0.12 * q }); }
    };
    const hiss = {
      built: () => { noise({ f: vary(5200), to: 3400, q: 0.8, dur: 0.34, vol: 0.06 * q, atk: 0.05, loop: true }); noise({ f: 9000, filter: 'highpass', q: 0.5, dur: 0.22, vol: 0.025 * q, atk: 0.03, loop: true }); },
      A: () => { noise({ f: vary(3000), to: 1800, q: 0.6, dur: 0.5, vol: 0.16 * q, atk: 0.02, loop: true }); noise({ f: 6000, filter: 'highpass', q: 0.5, dur: 0.4, vol: 0.07 * q, atk: 0.02, loop: true }); },
      B: () => { noise({ f: vary(2600), to: 1500, q: 0.6, dur: 0.6, vol: 0.24 * q, atk: 0.015, loop: true }); noise({ f: 5500, filter: 'highpass', q: 0.5, dur: 0.5, vol: 0.1 * q, atk: 0.015, loop: true }); }
    };
    // one busy floor: about 2 crew sounds a second (the chatter budget), the same picks in every section
    const names = Object.keys(crew), picks = [];
    let s2 = 11; const r2 = () => (s2 = (s2 * 16807) % 2147483647) / 2147483647;
    for (let t = 0.1; t < 6; t += 0.35 + r2() * 0.3) picks.push([t, names[Math.floor(r2() * names.length)]]);
    [['built', 0], ['A', 7], ['B', 14]].forEach(([h, start]) => {
      picks.forEach(([t, n]) => { base = start + t; crew[n](); });
      [1.5, 4.5].forEach(t => { base = start + t; hiss[h](); });
    });
    const buf = await ctx.startRendering(), ch = buf.getChannelData(0);
    const wav = new DataView(new ArrayBuffer(44 + ch.length * 2)), w = (o, s) => [...s].forEach((c, i) => wav.setUint8(o + i, c.charCodeAt(0)));
    w(0, 'RIFF'); wav.setUint32(4, 36 + ch.length * 2, true); w(8, 'WAVE'); w(12, 'fmt '); wav.setUint32(16, 16, true); wav.setUint16(20, 1, true);
    wav.setUint16(22, 1, true); wav.setUint32(24, SR, true); wav.setUint32(28, SR * 2, true); wav.setUint16(32, 2, true); wav.setUint16(34, 16, true);
    w(36, 'data'); wav.setUint32(40, ch.length * 2, true);
    for (let i = 0; i < ch.length; i++) wav.setInt16(44 + i * 2, Math.max(-1, Math.min(1, ch[i])) * 32767, true);
    let s = ''; const u = new Uint8Array(wav.buffer); for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000));
    return btoa(s);
  });
  fs.writeFileSync(process.argv[2] || 'tools/out/engineer-hiss-test-v0.1.wav', Buffer.from(b64, 'base64')); await b.close();
})();
