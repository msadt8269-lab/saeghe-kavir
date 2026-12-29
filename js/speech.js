'use strict';
/* گویندهٔ فارسی بازی: ویندوز صدای فارسی ندارد، پس صدا همین‌جا از واج‌ها ساخته می‌شود (منبع حنجره + سازندها + نویز).
   نشانه‌ها: a=اَ  A=آ  e  o  i  u  S=ش  Z=ژ  c=چ  j=ج  x=خ  q=ق/غ  '=همزه و ع، :=کشیدن حرف قبل. فاصله مرز کلمه، ویرگول مکث، ؟ لحن پرسشی. */
// [F1, F2, F3, واک, دمش, سایش, بسامد سایش, پهنا, میلی‌ثانیه]
const PHON = {
  a: [690, 1620, 2450, 1, 0, 0, 0, 0, 92], A: [610, 980, 2500, 1, 0, 0, 0, 0, 142], e: [470, 1880, 2550, .95, 0, 0, 0, 0, 84], o: [450, 880, 2400, .95, 0, 0, 0, 0, 86], i: [285, 2230, 2980, .9, 0, 0, 0, 0, 118], u: [315, 830, 2300, .9, 0, 0, 0, 0, 120],
  m: [270, 1000, 2150, .42, 0, 0, 0, 0, 68], n: [280, 1650, 2550, .42, 0, 0, 0, 0, 62], l: [340, 1250, 2700, .55, 0, 0, 0, 0, 58], r: [430, 1380, 1950, .42, 0, 0, 0, 0, 38], y: [280, 2230, 3000, .6, 0, 0, 0, 0, 56],
  v: [290, 1050, 2200, .42, 0, .05, 3200, 3000, 56], z: [280, 1650, 2550, .32, 0, .30, 4600, 1300, 74], Z: [280, 1800, 2400, .32, 0, .34, 2600, 800, 78], s: [320, 1650, 2550, 0, 0, .55, 4700, 1500, 98], S: [320, 1800, 2400, 0, 0, .75, 2650, 900, 104], f: [330, 1050, 2200, 0, 0, .20, 3300, 4000, 88], x: [480, 1250, 2300, 0, .12, .42, 1450, 550, 88], h: [0, 0, 0, .15, .5, 0, 0, 0, 56],
};
// انفجاری‌ها: سازندهای محل تولید، واکدار بودن، بسامد و زور انفجار، دمش بعد از آن، میلی‌ثانیهٔ بست
const STOPS = { b: [250, 850, 2150, 1, 900, .30, 0, 58], d: [270, 1720, 2650, 1, 3300, .38, 0, 52], g: [270, 2050, 2450, 1, 2000, .40, 0, 54], q: [380, 1150, 2350, 1, 1250, .36, 10, 56], p: [260, 850, 2150, 0, 1000, .40, 34, 66], t: [280, 1750, 2650, 0, 3700, .60, 36, 60], k: [280, 1950, 2450, 0, 1900, .60, 40, 60], j: [270, 1850, 2450, 1, 2600, .40, 0, 46], c: [280, 1850, 2450, 0, 2650, .70, 0, 54], "'": [500, 1500, 2500, 1, 0, 0, 0, 26] };
function speakFa(text, { f0 = 118, size = 1, rate = 1, seed = 1, urge = 0, shout = 0 } = {}, sr = 16000) {
  const hop = sr * .005 | 0, T = [], isV = c => !!c && 'aAeoiu'.includes(c), phrases = text.replace(/[.!]/g, '').split(/\s*[,،]\s*/).filter(Boolean); let rnd1 = seed * 7919 + 13 | 0; const rn = () => ((rnd1 = Math.imul(rnd1, 1103515245) + 12345 | 0) >>> 16 & 32767) / 32768;
  const put = (f, av, ah, af, ff, fb, ms, p) => { for (let n = Math.max(1, Math.round(ms / rate / 5)), i = 0; i < n; i++) T.push({ f, av, ah, af, ff, fb, p }); };
  phrases.forEach((ph, pi) => { const ask = ph.includes('?'), words = ph.replace('?', '').trim().split(/\s+/), nv = [...ph].filter(isV).length || 1; let vi = 0;
    words.forEach((w, wi) => { const vs = [...w].map((c, i) => isV(c) ? i : -1).filter(i => i >= 0), last = vs[vs.length - 1];
      [...w].forEach((c, i) => { const end = wi === words.length - 1 && i >= last, k = vi / nv, stress = i === last && w.length > 2, p0 = (1.13 - .26 * k) * (stress ? 1.13 : 1) * (end ? ask ? 1.28 : pi === phrases.length - 1 ? .82 + shout * .24 : 1.05 : 1), p = 1 + (p0 - 1) * (1 + shout * .7);
        if (isV(c)) vi++; const next = PHON[w[i + 1]] || PHON[(words[wi + 1] || '')[0]], prev = PHON[w[i - 1]];
        if (STOPS[c]) { const s = STOPS[c], f = s.slice(0, 3), after = isV(w[i + 1] || ''); put(f, s[3] ? .16 : 0, 0, 0, 0, 0, s[7], p); if (s[4]) put(f, s[3] ? .3 : 0, 0, s[5], s[4], s[4] * .45, 11, p); if (c === 'j' || c === 'c') put(f, s[3] ? .25 : 0, 0, s[5] * .85, s[4], 850, c === 'j' ? 42 : 62, p); else if (s[6] && (after || i === w.length - 1)) put(after ? next.slice(0, 3).map((v, q) => (v + f[q]) / 2) : f, 0, .42, .06, s[4], 1500, s[6], p); return; }
        const q = PHON[c]; if (!q) return; const f = c === 'h' ? ((next && next[0] ? next : prev && prev[0] ? prev : PHON.e).slice(0, 3)) : q.slice(0, 3), twin = w[i + 1] === c ? .9 : 1;
        put(f, q[3], q[4], q[5], q[6], q[7], q[8] * twin * (w[i + 1] === ':' ? 2.6 : 1) * (stress ? 1.14 : 1) * (end ? 1.25 : 1) * (isV(c) && vs.length > 3 ? .92 : 1), p); }); });
    if (pi < phrases.length - 1) put(T.length ? T[T.length - 1].f : [500, 1500, 2500], 0, 0, 0, 0, 0, 130, 1); });
  put([500, 1500, 2500], 0, 0, 0, 0, 0, 60, .8); const N = T.length; if (N < 3) return new Float32Array(sr * .1);
  const soft = (get, r) => { const o = new Float32Array(N); for (let i = 0; i < N; i++) { let s = 0, w = 0; for (let j = -r; j <= r; j++) { const q = r + 1 - Math.abs(j), t = T[Math.min(N - 1, Math.max(0, i + j))]; s += get(t) * q; w += q; } o[i] = s / w; } return o; };
  const F = [0, 1, 2].map(k => soft(t => t.f[k] * size * (k ? 1 : 1 + shout * .14), 5)), AV = soft(t => t.av, 2), AH = soft(t => t.ah, 2), AF = soft(t => t.af, 1), P0 = soft(t => t.p, 9), n = N * hop, out = new Float32Array(n), R = Array.from({ length: 6 }, () => [0, 0, 0, 0, 0]), pi2 = 2 * Math.PI / sr;
  const set = (r, f, b) => { const c = -Math.exp(-pi2 * b), q = 2 * Math.exp(-pi2 * b / 2) * Math.cos(pi2 * Math.min(f, sr * .47)); r[0] = 1 - q - c; r[1] = q; r[2] = c; }, run = (r, x) => { const y = r[0] * x + r[1] * r[3] + r[2] * r[4]; r[4] = r[3]; r[3] = y; return y; };
  set(R[3], 3450 * size, 260); set(R[4], 4300 * size, 320); let ph = 0, jit = 1, tilt = 0, ff = 0, m = 0, shape = 1, amp = 1;
  for (let i = 0; i < n; i++) {
    const k = i / hop | 0, k2 = Math.min(N - 1, k + 1), u = (i % hop) / hop, L = a => a[k] + (a[k2] - a[k]) * u;
    if (i % 16 === 0) { const v = L(AV), nas = v < .5 ? 1.7 : 1; set(R[0], L(F[0]), 75 * nas); set(R[1], L(F[1]), 105 * nas); set(R[2], L(F[2]), 160); const t = T[k]; if (t.ff) { set(R[5], t.ff, t.fb); ff = Math.max(.02, 1 - Math.exp(-pi2 * t.fb)) / Math.max(.05, R[5][0]) * 1.1; } }
    const hz = f0 * L(P0) * (1 + urge * .22 + shout * .34) * jit; ph += hz / sr; if (ph >= 1) { ph -= 1; jit = 1 + (rn() - .5) * .022; amp = 1 + (rn() - .5) * .09; } const o = ph / .62, g = o < 1 ? (2 * o - 3 * o * o) * amp : 0; tilt += (g - tilt) * (.85 + shout * .13); const w = rn() * 2 - 1;
    let x = tilt * L(AV) + w * L(AH) * .30 + (o < 1 ? w * .025 * L(AV) : 0); for (let j = 0; j < 5; j++) x = run(R[j], x); const fr = run(R[5], w) * ff * L(AF) * .62; const y = x + fr; out[i] = y; m = Math.max(m, Math.abs(y));
  }
  for (let i = 0; i < n; i++) out[i] = Math.tanh(out[i] / (m || 1) * 1.25) * .93; return out;
}
// تکبیر جمعی: چند گلوی متفاوت که کمی جلو و عقب از هم می‌گویند
const CHOR = {};
function chorusFa(text, sr = 16000) {
  if (CHOR[text]) return CHOR[text]; const V6 = [[104, .95, 0], [118, 1, .035], [131, 1.03, .06], [96, .93, .085], [142, 1.06, .02], [124, .98, .11], [111, 1.01, .07]].map(([f0, size, d], i) => [speakFa(text, { f0, size, rate: .97 + i * .012, seed: 40 + i, shout: 1 }, sr), d * sr | 0]), n = Math.max(...V6.map(q => q[0].length + q[1])) + sr * .5 | 0, out = new Float32Array(n); let m = 0;
  V6.forEach(([a, d], k) => { const v = k < 2 ? 1 : .72; for (let i = 0; i < a.length; i++) out[i + d] += a[i] * v; }); for (const [d, v] of [[.061, .30], [.103, .22], [.167, .15]]) for (let i = n - 1, q = d * sr | 0; i >= q; i--) out[i] += out[i - q] * v; for (const x of out) m = Math.max(m, Math.abs(x)); for (let i = 0; i < n; i++) out[i] = Math.tanh(out[i] / (m || 1) * 1.7) * .95; return CHOR[text] = out;
}
// پیش‌ساخت تکبیرها در منو تا وسط بازی مکث نیفتد
['allA:ho akba:r, allA:ho akba:r', 'allA:ho akba:r'].forEach((s, i) => setTimeout(() => chorusFa(s), 3000 + i * 1500));
