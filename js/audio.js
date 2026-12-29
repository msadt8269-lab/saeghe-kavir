'use strict';
/* همهٔ صداها همان لحظه با WebAudio ساخته می‌شوند */
// شکل موج انفجار، لایه‌لایه: ترق تیز موج ضربه، تنهٔ غرّش، کوبش بم، غلتیدن صدا، پژواک کوه‌ها و ریختن آوار
function* blastWave(far, seed, sr = 32000) {
  const g = RNG(seed), n = sr * (far ? 7.5 : 5) | 0, ch = [new Float32Array(n), new Float32Array(n)], tw = 6.283 / sr, hits = [[0, 1]]; // hits: چند موج که پشت سر هم می‌رسند
  if (far) for (let i = 0, t = 0; i < 5; i++) hits.push([t += g.r(.07, .42), g.r(.3, .85)]); else hits.push([g.r(.018, .05), .45]);
  const gust = []; for (let i = 0; i < 60; i++) gust.push(g.r(.35, 1)); const nap = t => { const x = t * 7, i = Math.floor(x), f = x - i; return lerp(gust[i % 60], gust[(i + 1) % 60], f * f * (3 - 2 * f)); };
  for (let k = 0; k < 2; k++) {
    const d = ch[k]; let l1 = 0, l2 = 0, b = 0, hp = 0, ph = 0;
    for (let i = 0; i < n; i++) {
      if (i % 2000 === 0) yield; const t = i / sr, w = g() * 2 - 1; let body = 0, crack = 0, sub = 0;
      for (const [t0, v] of hits) { const u = t - t0; if (u < 0) continue; body += v * Math.exp(-u / (far ? .5 : .15)) * Math.min(1, u * (far ? 45 : 900)); if (!far) crack += v * (u < .0045 ? 1.5 * (1 - u / .0022) : 0) + v * w * Math.exp(-u / .011) * 1.1; sub += v * Math.exp(-u / (far ? .6 : .26)) * Math.min(1, u * 60); }
      const fc = far ? 90 + 420 * Math.exp(-t / .5) : 130 + 5200 * Math.exp(-t / .055) + 900 * Math.exp(-t / .35), c1 = 1 - Math.exp(-tw * fc); l1 += (w - l1) * c1; l2 += (l1 - l2) * c1; // نویز با فیلتری که بسته می‌شود
      b += (w - b) * .006; ph += tw * (far ? 30 + 16 * Math.exp(-t / .5) : 31 + 75 * Math.exp(-t / .07));
      const roll = b * (far ? 7 : 5) * nap(t + k * .11) * Math.exp(-t / (far ? 2.1 : 1.15)) * Math.min(1, t * 9), x = crack * 1.15 + l2 * Math.sqrt(3000 / fc) * body * (far ? .8 : 1.05) + Math.sin(ph) * sub * (far ? .30 : .42) + roll;
      hp += (x - hp) * .0035; d[i] = Math.tanh((x - hp) * 1.15); // اشباع نرم، مثل ضبط واقعی
    }
    if (!far) for (let i = 0; i < 46; i++) { const at = (.25 + 2.6 * g() ** 1.6) * sr | 0, m = g.r(.004, .03) * sr | 0, v = .16 * g() ** 2 * Math.exp(-at / sr / 1.4), f = tw * g.r(500, 3800); let q = 0; for (let j = 0; j < m * 4 && at + j < n; j++) { q += (g() * 2 - 1 - q) * .5; d[at + j] += v * Math.exp(-j / m) * (q + .5 * Math.sin(f * j)) * (k ? g.r(.5, 1) : 1); } } // خرده‌آوار
    const taps = far ? [[.9, .30], [1.7, .22], [2.9, .13]] : [[.19, .16], [.46, .20], [.83, .15], [1.45, .11], [2.2, .07]]; // پژواک؛ هر بار خفه‌تر
    for (const [j, [t, v]] of taps.entries()) { yield; const o = (t * (k ? 1.07 : 1) * sr) | 0, c = 1 - Math.exp(-tw * (1100 / (1 + j * .7))), src = d.slice(0, n - o); let y = 0;  for (let i = 0; i < src.length; i++) { y += (src[i] - y) * c; d[i + o] += y * v; } }
  }
  let m = 0; for (const d of ch) for (let i = 0; i < n; i++) m = Math.max(m, Math.abs(d[i])); for (const d of ch) for (let i = 0; i < n; i++) d[i] *= .95 / m * Math.min(1, (n - i) / (sr * .6)); return ch;
}
// حلقه‌های صدای موتور. ۲: غرّش اگزوز (نویز بم و میانی با تلاطم)، ۳: ترق‌ترق پس‌سوز (موج‌های تیز و نامنظم)، ۴: هیس ورودی هوا و باد
function* jetLoop(kind, seed, sr = 32000) {
  const g = RNG(seed), L = sr * 5, X = sr * .6 | 0, n = L + X, out = [], tw = 6.283 / sr, LP = f => 1 - Math.exp(-tw * f);
  for (let k = 0; k < 2; k++) {
    const d = new Float32Array(n); let a1 = 0, a2 = 0, b1 = 0, b2 = 0, m1 = 0, h = 0, tur = 0, t2 = 0, next = 0, amp = 0, len = 1, at = 0; const cA = LP(85), cB = LP(330), cC = LP(1500), cT = LP(7), cU = LP(28);
    for (let i = 0; i < n; i++) {
      if (i % 4000 === 0) yield; const w = g() * 2 - 1; tur += (g() * 2 - 1 - tur) * cT; t2 += (g() * 2 - 1 - t2) * cU; let x;
      if (kind === 2) { a1 += (w - a1) * cA; a2 += (a1 - a2) * cA; b1 += (w - b1) * cB; b2 += (b1 - b2) * cB; m1 += (w - m1) * cC; x = a2 * 9 * (1 + tur * 16) + b2 * 3.4 * (1 + t2 * 7) + (m1 - b1) * .5; }
      else if (kind === 3) { if (i >= next) { at = i; amp = .25 + .75 * g() ** 2.2; len = sr * g.r(.0011, .0052); next = i + sr * (-Math.log(1 - g() * .98)) * .0105 * (1 + tur * 5); } const u = (i - at) / len; m1 += (w - m1) * cC; x = amp * (u < .07 ? u / .07 : u < 1 ? 1 - 1.55 * u : -.55 * Math.exp(-(u - 1) * 2.4)) * (1 + m1 * .9) + m1 * .16; } // جبههٔ تند و دنبالهٔ کند، همان چیزی که گوش «ترق» می‌شنود
      else { m1 += (w - m1) * cC; h += (w - m1 - h) * LP(7000); x = h * .5 * (1 + t2 * 3) + m1 * .5 * (1 + tur * 9); }
      d[i] = x;
    }
    let dc = 0; for (let i = 0; i < n; i++) { dc += (d[i] - dc) * .0025; d[i] -= dc; } const o = new Float32Array(L); for (let i = 0; i < L; i++) { const f = i / X; o[i] = i < X ? d[i] * Math.sqrt(f) + d[L + i] * Math.sqrt(1 - f) : d[i]; } out.push(o); // سر و ته حلقه در هم محو می‌شوند
  }
  let q = 0; for (const o of out) for (const v of o) q += v * v; q = Math.sqrt(q / (2 * L)); for (const o of out) for (let i = 0; i < L; i++) o[i] = Math.tanh(o[i] / q * .22 * 1.2) / 1.2; return out;
}
// صدای یک تیر. ۵: M24، ۶: SVD، ۷: همان تیر از دور، ۸: ترق گلولهٔ مافوق‌صوت که از کنار گوش رد می‌شود، ۹: شلیک خمپاره، ۱۰: برخورد به بدن
function* shotWave(kind, seed, sr = 32000) {
  const g = RNG(seed), Q = { 5: [2.7, .0021, .060, 46, .62], 6: [2.4, .0016, .046, 58, .50], 7: [3.4, 0, .17, 40, .9], 8: [.45, .0007, .010, 0, .10], 9: [1.7, .0032, .075, 62, .35], 10: [.28, 0, .020, 90, 0] }[kind], n = sr * Q[0] | 0, tw = 6.283 / sr, ch = [], LP = f => 1 - Math.exp(-tw * f), gust = Array.from({ length: 40 }, () => g.r(.3, 1));
  for (let k = 0; k < 2; k++) {
    const d = new Float32Array(n); let a = 0, b = 0, h = 0, r = 0, r2 = 0, ph = 0, o = 0; const wave = u => u < 0 || u > .02 || !Q[1] ? 0 : (1 - u / Q[1]) * Math.exp(-u / Q[1] * .9) * Math.min(1, u * 9000);
    for (let i = 0; i < n; i++) {
      if (i % 3000 === 0) yield; const t = i / sr, w = g() * 2 - 1, far = kind === 7, fc = far ? 240 + 900 * Math.exp(-t / .09) : kind === 9 ? 260 + 1900 * Math.exp(-t / .04) : 320 + 7600 * Math.exp(-t / .022) + 1300 * Math.exp(-t / .12), c = LP(fc);
      a += (w - a) * c; b += (a - b) * c; const at = far ? Math.min(1, t * 160) : Math.min(1, t * 3000), body = b * Math.sqrt(2600 / fc) * Math.exp(-t / Q[2]) * at, hiss = kind === 7 || kind === 10 ? 0 : (w - a) * Math.exp(-t / (kind === 8 ? .004 : .009)) * .9;
      ph += tw * (Q[3] + Q[3] * 1.9 * Math.exp(-t / .022)); const sub = Q[3] ? Math.sin(ph) * Math.exp(-t / (kind === 9 ? .13 : far ? .16 : .075)) * Math.min(1, t * 500) : 0;
      r += (w - r) * LP(1100 * Math.exp(-t / .7) + 160); r2 += (r - r2) * LP(900); const x7 = t * 9 + k * .3, gi = x7 | 0, gf = x7 - gi, nap = lerp(gust[gi % 40], gust[(gi + 1) % 40], gf), tail = r2 * 2.6 * nap * Math.min(1, t * 14) * Math.exp(-t / Q[4] || 0) * (Q[4] ? .30 : 0);
      let x = wave(t) * 2.4 + wave(t - .0037 - k * .0006) * 1.1 + hiss + body * (kind === 8 ? .6 : 1.9) + sub * (kind === 9 ? 1.5 : kind === 10 ? 1.1 : .95) + tail; if (kind === 9) x += Math.sin(t * 6.283 * 412) * Math.exp(-t / .055) * .30 + Math.sin(t * 6.283 * 655) * Math.exp(-t / .03) * .16; // زنگ لوله
      if (kind === 6) for (const [q, f, v] of [[.034, 3100, .13], [.036, 4700, .08], [.082, 2500, .15], [.084, 5200, .06]]) if (t > q) x += v * Math.sin((t - q) * 6.283 * f) * Math.exp(-(t - q) / .009); // گلنگدن که عقب و جلو می‌رود
      o += (x - o) * .004; d[i] = Math.tanh((x - o) * (kind === 7 ? 1.5 : 1.25));
    }
    if (kind < 8 || kind === 9) for (const [j, [t, v]] of (kind === 7 ? [[.21, .5], [.52, .34], [.95, .24], [1.6, .15]] : [[.11, .15], [.29, .24], [.58, .19], [1.02, .13], [1.65, .08]]).entries()) { yield; const q = t * (k ? 1.09 : 1) * sr | 0, c = LP(1700 / (1 + j * .6)), src = d.slice(0, Math.max(0, n - q)); let y = 0, y2 = 0; for (let i = 0; i < src.length; i++) { y += (src[i] - y) * c; y2 += (y - y2) * c; d[i + q] += y2 * v * (kind === 9 ? .5 : 1) * 1.5; } } // پژواک کوه
    ch.push(d);
  }
  let m = 0; for (const d of ch) for (const v of d) m = Math.max(m, Math.abs(v)); for (const d of ch) for (let i = 0; i < n; i++) d[i] *= .95 / m * Math.min(1, (n - i) / (sr * .05 * Q[0])); return ch;
}
// زیر و بمی کمپرسور، غرّش، ترق پس‌سوز، تعداد موتور. B-2 موتورهای پنهان و بی‌پس‌سوز دارد
const ENG = { f16: [1, 1, 1], f22: [.92, 1.12, 1.1], f35: [.84, 1.15, 1.15], b2: [.7, .62, 0], f15: [1.04, 1.1, 1.05], f18: [1.16, 1, 1], f14: [.86, 1.08, 1], mig29: [1.12, 1.08, 1.15], su35: [.95, 1.14, 1.15], mirage: [1.22, .92, .85], f4: [1.34, 1.05, .95], f5: [1.5, .8, .75], m2000: [1.1, .95, .95], a10: [1.42, .62, 0], f117: [1.1, .6, 0], b1: [.78, 1.28, 1.25] };
const SND = {
  blasts: { near: [], far: [] }, jet: {}, n1: .6, ab: 0, own: null, oth: null, live: 0,
  bakeBlasts() { // تکه‌تکه ساخته می‌شود تا بازی گیر نکند
    const jobs = [[2, 31], [3, 32], [4, 33], [0, 11], [5, 41], [6, 42], [7, 43], [8, 44], [9, 45], [10, 46], [1, 21], [0, 12], [1, 22], [0, 13]], go = () => { const e = performance.now() + 5; let r; it ||= jobs[0][0] > 4 ? shotWave(...jobs[0]) : jobs[0][0] > 1 ? jetLoop(...jobs[0]) : blastWave(...jobs[0]); do r = it.next(); while (!r.done && performance.now() < e); if (!r.done) return void setTimeout(go, 8); const j = jobs.shift(), w = r.value, b = this.c.createBuffer(2, w[0].length, 32000); w.forEach((d, i) => b.copyToChannel(d, i)); if (j[0] > 1) { this.jet[j[0]] = b; if (j[0] === 4) { this.own = this.voice(this.duck, 1); this.oth = this.voice(this.duck, 0); } } else this.blasts[j[0] ? 'far' : 'near'].push(b); it = null; if (jobs.length) setTimeout(go, 8); }; let it = null; setTimeout(go, 30);
  },
  blastBus(c) { const g = this.bb = c.createGain(), l = c.createDynamicsCompressor(); l.threshold.value = -7; l.knee.value = 5; l.ratio.value = 14; l.attack.value = .001; l.release.value = .22; g.gain.value = this.muted ? 0 : .8; g.connect(l); l.connect(c.destination); },
  muted: false,
  init() {
    if (this.c) { this.c.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    const c = this.c = new AC(); this.out = c.createGain(); this.out.gain.value = this.muted ? 0 : .6;
    const lim = c.createDynamicsCompressor(); this.out.connect(lim); lim.connect(c.destination);
    this.blastBus(c); this.bakeBlasts(); this.duck = c.createGain(); this.duck.connect(this.out);
    const b = this.noise = c.createBuffer(1, c.sampleRate * 2, c.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  },
  mute() { this.muted = !this.muted; if (this.c) { this.out.gain.value = this.muted ? 0 : .6; this.bb.gain.value = this.muted ? 0 : .8; } return this.muted; },
  // یک موتور: غرّش و پس‌سوز و هیس از حلقه‌ها، زوزهٔ کمپرسور از چند موج نزدیک به هم
  voice(to, own) {
    const c = this.c, v = { g: c.createGain(), lp: c.createBiquadFilter(), pan: c.createStereoPanner(), l: [], o: [] }; v.g.gain.value = 0; v.lp.type = 'lowpass'; v.lp.Q.value = .2; v.lp.frequency.value = 9000; v.g.connect(v.lp).connect(v.pan).connect(to);
    for (const k of [2, 3, 4]) { const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = this.jet[k]; s.loop = true; f.type = k === 4 ? 'highpass' : 'lowpass'; f.frequency.value = k === 4 ? 500 : 2000; f.Q.value = .4; g.gain.value = 0; s.connect(f).connect(g).connect(v.g); s.start(0, Math.random() * 4); v.l.push({ s, f, g }); }
    const w = v.w = c.createGain(), bf = c.createBiquadFilter(); w.gain.value = 0; bf.type = 'lowpass'; bf.frequency.value = 5200; w.connect(bf).connect(v.g); for (const [m, a] of own ? [[1, .5], [1.006, .42], [1.52, .2], [2.01, .22], [2.72, .1]] : [[1, .5], [1.008, .4], [2.02, .2]]) { const o = c.createOscillator(), g = c.createGain(); o.type = 'sine'; o.frequency.value = 900 * m; g.gain.value = a; o.connect(g).connect(w); o.start(); v.o.push([o, m]); }
    const j = c.createBufferSource(), jg = c.createGain(), jf = c.createBiquadFilter(); j.buffer = this.jet[4]; j.loop = true; jf.type = 'lowpass'; jf.frequency.value = 9; jg.gain.value = 700; j.connect(jf).connect(jg); for (const [o] of v.o) jg.connect(o.detune); j.start(); return v; // لرزش ریز دور موتور
  },
  // n1: دور موتور ۰..۱، ab: پس‌سوز، q: فشار باد، buf: لرزش جریان در مانور، back: ۱ پشت جت، dop: دوپلر
  play(v, id, vol, { n1, ab, q = 0, buf = 0, back = .7, dop = 1, cut = 9000, side = 0 }) {
    const t = this.c.currentTime, [pt, ro, cr] = ENG[id] || ENG.f16, s = (p, x, k = .07) => p.setTargetAtTime(x, t, k), [R, C, H] = v.l;
    s(v.g.gain, vol, .1); if (vol < .003) return; s(v.lp.frequency, cut); s(v.pan.pan, side);
    s(R.g.gain, ro * (.10 + .62 * n1 * n1 + .34 * ab) * (.55 + .45 * back)); s(R.f.frequency, (260 + 2100 * n1 * n1 + 1500 * ab) * dop); s(R.s.playbackRate, (.72 + .30 * n1 + .06 * ab) * dop);
    s(C.g.gain, cr * ab * (.25 + .5 * back)); s(C.f.frequency, (1500 + 2600 * back) * dop); s(C.s.playbackRate, (.9 + .12 * ab) * dop);
    s(H.g.gain, .05 * n1 * (1.5 - back) + .30 * q + .45 * buf); s(H.f.frequency, 900 - 720 * Math.min(1, buf * 1.6 + q * .35)); s(H.s.playbackRate, (.75 + .4 * q) * dop);
    s(v.w.gain, (.018 + .036 * n1) * (1.35 - back) * (1 - .55 * ab)); for (const [o, m] of v.o) s(o.frequency, (420 + 1950 * n1 * n1) * pt * m * dop);
  },
  shot(dist, p) { const v = .5 / (1 + dist / 55); if (v < .012) return; const l = Math.min(dist / 340, 3); this.burst(.05, 7000 / (1 + dist / 160), 900, v, 'lowpass', l); this.burst(.22, 1500 / (1 + dist / 300), 120, v * .7, 'lowpass', l); if (dist > 60) this.burst(.5, 600, 90, v * .4, 'lowpass', l + .16); },
  // موتور تانک و وزوز FPV: نزدیک‌ترین هر کدام
  drones(t) {
    const c = this.c; if (!this.dn) { const mk = (fs, type, f0, q) => { const f = c.createBiquadFilter(), g = c.createGain(), O = fs.map(h => { const o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.value = h; o.connect(f); o.start(); return o; }); f.type = type; f.frequency.value = f0; f.Q.value = q; g.gain.value = 0; f.connect(g).connect(this.duck); return { f, g, O, fs }; }; const T = mk([31, 31.7, 46.8], 'lowpass', 150, .7), n = c.createBufferSource(); n.buffer = this.jet[2]; n.loop = true; const nf = c.createBiquadFilter(), ng = c.createGain(); nf.type = 'lowpass'; nf.frequency.value = 420; ng.gain.value = .5; n.connect(nf).connect(ng).connect(T.g); n.start(); this.dn = { T, F: mk([212, 219, 236, 251], 'bandpass', 900, .5) }; }
    let tb = 1e9, tk = null, fb = 1e9, fp = null; const d = G.pilot; if (G.mode === 'fly') { for (const o of ops) { for (const k of o.T) if (!k.dead && k.wait <= 0) { const l = V.dist(k.pos, camP); if (l < tb) { tb = l; tk = k; } } for (const f of o.F) if (!f.ms && !f.drop) { const l = V.dist(f.pos, camP); if (l < fb) { fb = l; fp = f; } } } if (d && d.dr) { fb = 3; fp = d.dr; } }
    const S = (n, v, k, cut) => { n.g.gain.setTargetAtTime(v, t, .07); n.O.forEach((o, i) => o.frequency.setTargetAtTime(n.fs[i] * k, t, .06)); n.f.frequency.setTargetAtTime(cut, t, .08); }; S(this.dn.T, tk ? .55 / (1 + (tb / 28) ** 1.4) : 0, tk ? 1 + tk.v * .07 : 1, 130 + 700 / (1 + tb / 30)); const fv = fp ? V.len(fp.vel) : 0; S(this.dn.F, fp ? .17 / (1 + (fb / 11) ** 1.3) : 0, 1 + fv * .016 + .05 * Math.sin(t * 9), 700 + 1500 / (1 + fb / 25));
  },
  // صدای پره‌های هلیکوپتر: نویز بم که با هر پره تپش می‌گیرد
  chop() {
    const c = this.c; this.drones(c.currentTime); if (!this.ch) { const s = c.createBufferSource(), f = c.createBiquadFilter(), a = c.createGain(), o = c.createOscillator(), sh = c.createWaveShaper(), g = c.createGain(); s.buffer = this.jet[2]; s.loop = true; f.type = 'lowpass'; f.frequency.value = 500; a.gain.value = .18; o.type = 'sine'; o.frequency.value = 17; const k = new Float32Array(257); for (let i = 0; i < 257; i++) k[i] = Math.max(0, (i - 128) / 128) ** 5 * 1.9; sh.curve = k; o.connect(sh).connect(a.gain); g.gain.value = 0; s.connect(f).connect(a).connect(g).connect(this.duck); s.start(); o.start(); this.ch = { f, g, o }; }
    let b = 1e9, q = null; if (G.mode === 'fly') for (const p of ops) for (const h of p.C ? p.H.concat(p.C) : p.H) if (h.wait <= 0) { const l = V.dist(h.pos, camP); if (l < b) { b = l; q = h; } } const t = c.currentTime; this.ch.g.gain.setTargetAtTime(q ? 1.3 / (1 + (b / 75) ** 1.35) : 0, t, .12); if (q) { this.ch.f.frequency.setTargetAtTime(Math.max(130, 1500 / (1 + b / 130)), t, .1); this.ch.o.frequency.setTargetAtTime(q.team === 'us' ? 17.2 : 15.9, t, .2); }
  },
  engine(on, thr, spd, dt = .016) {
    if (!this.c || !this.own) return; this.chop(); if (G.pilot) { const d = G.pilot, s = V.len(d.vel), q = d.st === 'foot' || d.st === 'land' ? .05 : clamp((s / 170) ** 1.3, .05, 1.5); this.play(this.own, 'f16', G.mode !== 'fly' ? 0 : d.st === 'pull' && !d.can ? .3 : .42, { n1: d.st === 'pull' ? .6 : 0, ab: 0, q, buf: clamp(s / 260, 0, .8), back: .5, cut: 7000 }); return this.play(this.oth, 'f16', 0, { n1: .5, ab: 0 }); } const cine = G.mode === 'cine', id = P.spec.id, sp = P.fuel <= 0 ? 0 : P.spool ?? thr, ab1 = on && id !== 'b2' ? clamp((sp - .8) / .2, 0, 1) : 0, want = P.fuel <= 0 ? .08 : .30 + .70 * Math.min(1, sp / .8); // همان دور موتوری که شعله را می‌سازد
    if (id !== this.eid) { this.eid = id; this.n1 = want; this.ab = ab1; } this.n1 += (want - this.n1) * (1 - Math.exp(-dt * 6)); if (ab1 > .05 && this.ab < .02 && on) this.burst(.5, 700, 60, .30); this.ab += (ab1 - this.ab) * (1 - Math.exp(-dt * 5)); // پس‌سوز با یک کوبش روشن می‌شود
    const x = P.ax, inside = inCockpit(), rel = x && V.sub(camP, P.pos), d = x ? V.len(rel) : 1, back = x && !inside ? clamp(.5 - V.dot(rel, x.f) / Math.max(d, 1) * .5, 0, 1) : .55, q = clamp((spd / 340) ** 2, 0, 1.6), buf = clamp(((P.n || 1) - 4) / 6, 0, 1) + clamp(((P.aoa || 0) - .24) * 3, 0, .6);
    const far = cine ? clamp(60 / Math.max(d, 40), 0, 1) : 1; this.play(this.own, id, on ? (inside ? .34 : .46) * far : 0, { n1: this.n1, ab: this.ab, q: cine ? 0 : q * (inside ? .75 : .5), buf: cine ? 0 : Math.min(1, buf) * .8, back, cut: inside ? 1500 + 900 * this.n1 : 11000 });
    // نزدیک‌ترین جت دیگر: با دوپلر و جهت رد می‌شود
    let best = null, bd = 1800; if (G.mode === 'fly' || kc && !kc.hide) for (const c of kc ? [kc.c] : crafts) { if (c === P && !kc || !c.alive || c.unit || !c.ax || !c.vel) continue; const l = V.dist(c.pos, camP); if (l < bd) { bd = l; best = c; } }
    if (!best) return this.play(this.oth, 'f16', 0, { n1: .5, ab: 0 }); const r = V.sub(camP, best.pos), u = V.mul(r, 1 / Math.max(bd, 1)), mine = kc ? [0, 0, 0] : P.vel || [0, 0, 0], tr = best.spool ?? best.thr ?? .8, dop = clamp((340 - V.dot(mine, u) * .8) / Math.max(120, 340 - V.dot(best.vel, u) * .8), .55, 1.9) * (kc ? .72 : 1), sw = this.last === best ? 1 : 0; this.last = best;
    this.play(this.oth, best.spec.id, sw * .62 / (1 + (bd / 110) ** 1.25) * (1 - smooth(1300, 1800, bd)), { n1: .3 + .7 * Math.min(1, tr / .8), ab: tr > .8 && AERO[best.spec.id].wet > AERO[best.spec.id].dry ? (tr - .8) / .2 : 0, q: .25, back: clamp(.5 - V.dot(u, best.ax.f) * .5, 0, 1), dop, cut: Math.max(350, 12000 / (1 + bd / 170)) * (inside ? .4 : 1), side: clamp(-V.dot(u, camR), -1, 1) * .8 });
  },
  burst(dur, f0, f1, vol, type = 'lowpass', late = 0) {
    if (!this.c || vol < .01) return; const c = this.c, t = c.currentTime + late, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    s.buffer = this.noise; f.type = type; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + dur);
    s.connect(f).connect(g).connect(this.out); s.start(t, Math.random()); s.stop(t + dur);
  },
  beep(freq, dur = .07, vol = .12, type = 'square') {
    if (!this.c) return; const c = this.c, t = c.currentTime, o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.value = freq; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + dur);
    o.connect(g).connect(this.out); o.start(t); o.stop(t + dur);
  },
  // صدا با سرعت صوت می‌رسد؛ هوا اول زیرها را می‌خورد، پس از دور فقط غرّش بم می‌ماند. o: جای انفجار، زیر آب، حرکت آهسته
  boom(dist, size, o = {}) {
    const c = this.c; if (!c) return; if (!this.blasts.near.length || !this.blasts.far.length) return this.burst(1.4, 900, 40, .6 / (1 + dist / 700), 'lowpass', Math.min(dist / 340, 12));
    const vol = clamp(Math.sqrt(size / 34), .42, 1.35) / (1 + Math.pow(dist / 460, 1.15)); if (vol < .012 || this.live > (vol > .3 ? 26 : 14)) return; const t = c.currentTime + Math.min(dist / 340, 14), k = smooth(350, 1700, dist);
    const cut = Math.max(170, 15000 / (1 + Math.pow(dist / 260, 1.35))) * (o.wet ? .22 : 1), inside = inCockpit() ? 2600 : 2e4, side = o.p ? clamp(V.dot(V.norm(V.sub(o.p, camP)), camR), -1, 1) * .7 : 0;
    const f = c.createBiquadFilter(), pan = c.createStereoPanner(); f.type = 'lowpass'; f.frequency.value = Math.min(cut, inside); f.Q.value = .3; pan.pan.value = side; f.connect(pan).connect(this.bb);
    for (const [list, v] of [[this.blasts.near, Math.cos(k * 1.571)], [this.blasts.far, Math.sin(k * 1.571) * 1.25]]) { if (v < .05) continue; const s = c.createBufferSource(), g = c.createGain(); s.buffer = list[Math.random() * list.length | 0]; s.playbackRate.value = clamp(1.28 - size / 95, .68, 1.18) * rnd(.93, 1.07) * (o.slow || 1); g.gain.value = v * vol; s.connect(g).connect(f); this.live++; s.onended = () => this.live--; s.start(t); }
    if (vol > .3 && this.duck) { const q = this.duck.gain; q.setTargetAtTime(1 - Math.min(.7, vol * .6), t, .012); q.setTargetAtTime(1, t + .22, .5); } // گوش چند لحظه موتور را گم می‌کند
  },
  // یک نمونهٔ آماده. vol بلندی، cut بریدن زیرها، late تأخیر، side جهت
  one(k, vol, { cut = 2e4, late = 0, side = 0, rate = 1, duck = 0 } = {}) {
    const c = this.c; if (!c || !this.jet[k] || vol < .01) return false; const t = c.currentTime + late, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(), p = c.createStereoPanner(); s.buffer = this.jet[k]; s.playbackRate.value = rate * rnd(.975, 1.025); f.type = 'lowpass'; f.frequency.value = cut; f.Q.value = .2; g.gain.value = vol; p.pan.value = side; s.connect(f).connect(g).connect(p).connect(this.bb); s.start(t);
    if (duck && this.duck) { const q = this.duck.gain; q.setTargetAtTime(1 - duck, t, .008); q.setTargetAtTime(1, t + .16, .45); } return true;
  },
  sideOf: p => clamp(V.dot(V.norm(V.sub(p, camP)), camR), -1, 1) * .75,
  snipe(p, W) { const l = near2(p), k = smooth(60, 420, l), v = 1 / (1 + (l / 260) ** 1.2), o = { late: Math.min(l / 340, 4), side: this.sideOf(p), cut: Math.max(500, 17000 / (1 + (l / 130) ** 1.3)) }; this.one(W.bolt ? 5 : 6, v * Math.cos(k * 1.571) * .8, o) | this.one(7, v * Math.sin(k * 1.571) * .95, o) || this.shot(l, p); },
  pad(f, d) { // نت بم و کشیده برای کات‌سین
    if (!this.c) return; const c = this.c, t = c.currentTime, g = c.createGain(), lp = c.createBiquadFilter(); lp.frequency.value = 420; g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(.11, t + d * .35); g.gain.linearRampToValueAtTime(.0001, t + d + .8); lp.connect(g).connect(this.out);
    for (const k of [1, 1.5, 2.005, 2.4]) { const o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f * k; o.connect(lp); o.start(t); o.stop(t + d + .9); }
  },
  gun() { this.burst(.07, 2600, 500, .2); }, launch() { this.burst(.9, 500, 3200, .28, 'bandpass'); },
};
