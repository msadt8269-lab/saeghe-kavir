'use strict';
/* ابزار ساخت بدنهٔ جنگنده: مقطع با تیزی پهلو، ورودی هوای توخالی، بال با مقطع واقعی، نازل گلبرگی و وصله روی پوسته.
   همهٔ اندازه‌ها به متر و نزدیک به اندازهٔ هواپیمای واقعی‌اند. */
const SKIN = [1, 1, 1], SKIN2 = [.93, .93, .93], RADOME = [.80, .81, .83], INK = [.045, .045, .05], HOTM = [.30, .27, .25], FORM = [1.16, 1.42, .78], TITAN = [.42, .39, .36];
// درون‌یابی یکنوا روی همهٔ ستون‌ها
function spline(S, sub) {
  const n = S.length, C = S[0].length, h = [], out = []; for (let i = 0; i < n - 1; i++) h.push(S[i + 1][0] - S[i][0]);
  const T = Array.from({ length: C }, (_, c) => { if (!c) return []; const d = h.map((q, i) => (S[i + 1][c] - S[i][c]) / q), m = [d[0]]; for (let i = 1; i < n - 1; i++) m.push(d[i - 1] * d[i] <= 0 ? 0 : 2 * d[i - 1] * d[i] / (d[i - 1] + d[i])); m.push(d[n - 2]); return m; });
  for (let i = 0; i < n - 1; i++) for (let k = 0; k < sub; k++) {
    const t = k / sub, t2 = t * t, t3 = t2 * t, s = [S[i][0] + h[i] * t];
    for (let c = 1; c < C; c++) s[c] = (2 * t3 - 3 * t2 + 1) * S[i][c] + (t3 - 2 * t2 + t) * h[i] * T[c][i] + (3 * t2 - 2 * t3) * S[i + 1][c] + (t3 - t2) * h[i] * T[c][i + 1]; out.push(s);
  }
  out.push(S[n - 1]); return out;
}
// مقطع: [z, y خط کمر, نیم‌پهنا, بلندی بالا, گودی پایین, توان بالا, توان پایین]؛ توان کمتر از ۲ پهلو را تیز می‌کند
const fullSec = s => [s[0], s[1], s[2], s[3], s[4] ?? s[3], s[5] ?? 2, s[6] ?? s[5] ?? 2];
function secPoint(s, a, x = 0) { const c = Math.cos(a), q = Math.sin(a), e = 2 / (q >= 0 ? s[5] : s[6]); return [x + s[2] * Math.sign(c) * Math.abs(c) ** e, s[1] + (q >= 0 ? s[3] : s[4]) * Math.sign(q) * Math.abs(q) ** e, s[0]]; }
const capRing = (m, r, col) => { const c = V.mul(r.reduce((a, p) => V.add(a, p), [0, 0, 0]), 1 / r.length); r.forEach((p, i) => m.tri(p, r[(i + 1) % r.length], c, col)); };
Object.assign(Mesh.prototype, {
  // بدنه؛ خروجی تابعی است که نقطهٔ روی پوسته را می‌دهد
  hull(secs, col = SKIN, { x = 0, n = 44, sub = 5, cap = true, capF = true } = {}) {
    const S = spline(secs.map(fullSec), sub), ang = Array.from({ length: n }, (_, i) => i / n * 6.283185), rows = S.map(s => ang.map(a => secPoint(s, a, x)));
    this.grid(rows, typeof col === 'function' ? (i, j) => col(S[i][0], ang[j]) : col, true, i => [x, (S[i][1] + S[i + 1][1]) / 2, (S[i][0] + S[i + 1][0]) / 2]);
    const c0 = typeof col === 'function' ? SKIN : col; if (capF) capRing(this, rows[0], c0); if (cap) capRing(this, rows[rows.length - 1], c0);
    return (z, deg, off = 0) => { let i = S.findIndex(s => s[0] > z); i = i < 1 ? (i ? S.length - 1 : 1) : i; const a = S[i - 1], b = S[i], t = clamp((z - a[0]) / (b[0] - a[0]), 0, 1), s = a.map((v, k) => lerp(v, b[k], t)); s[2] += off; s[3] += off; s[4] += off; return secPoint(s, deg * Math.PI / 180, x); };
  },
  // وصله روی پوسته: شیشه، نوار نور، رنگ ضدبازتاب، دریچه
  patch(at, z0, z1, a0, a1, col, off = .012, nz = 6, na = 6, skew = 0) {
    const rows = []; for (let i = 0; i <= nz; i++) { rows.push([]); for (let j = 0; j <= na; j++) rows[i].push(at(lerp(z0, z1, i / nz) + skew * (j / na - .5), lerp(a0, a1, j / na), off)); }
    const c = at((z0 + z1) / 2, (a0 + a1) / 2, -.3); return this.grid(rows, col, false, () => c);
  },
  // ورودی هوا: پوستهٔ بیرون، لبه و کانال تاریک. rake: عقب‌رفتگی لبه نسبت به x و y
  duct(secs, col = SKIN, { x = 0, n = 36, sub = 5, rake = [0, 0], wall = .035, depth = 1.6, side = 1, saw = 0 } = {}) {
    const S = spline(secs.map(fullSec), sub), ang = Array.from({ length: n }, (_, i) => i / n * 6.283185), s0 = S[0], f = S[sub][0] - s0[0];
    const sh = p => (rake[0] * (p[0] - x) * side + rake[1] * (p[1] - s0[1])) + (saw ? Math.abs(((p[0] - x) / saw + 9.5) % 1 - .5) * saw * 1.5 : 0);
    const rows = S.map(s => ang.map(a => { const p = secPoint(s, a, x), q = secPoint(s0, a, x), k = Math.max(0, 1 - (s[0] - s0[0]) / f) ; p[2] += sh(q) * k; return p; }));
    this.grid(rows, col, true, i => [x, (S[i][1] + S[i + 1][1]) / 2, (S[i][0] + S[i + 1][0]) / 2]); capRing(this, rows[rows.length - 1], col);
    const inn = (k, dz) => ang.map((a, i) => { const s = s0.slice(); s[2] = (s[2] - wall) * k; s[3] = (s[3] - wall) * k; s[4] = (s[4] - wall) * k; const p = secPoint(s, a, x); p[2] = rows[0][i][2] * (dz ? 0 : 1) + (dz ? s0[0] + dz : 0); return p; });
    const a = inn(1, 0), b = inn(.93, depth * .5), c = inn(.8, depth); this.grid([rows[0], a], SKIN2, true); const M = this.mat; this.as(MAT.plain).grid([a, b, c], i => i ? [.03, .03, .033] : [.16, .165, .17], true); capRing(this, c, [.015, .015, .017]); this.mat = M; return this;
  },
  // بال: مقطع‌های [فاصله، y، z لبهٔ حمله، z لبهٔ فرار، ضخامت، از کسر وتر، تا کسر وتر]
  foil(secs, col, map, edge) {
    const T = c => 5 * (.2969 * Math.sqrt(c) - .126 * c - .3516 * c * c + .2843 * c ** 3 - .1036 * c ** 4), N = 9;
    const ring = s => { const c = s[3] - s[2], f = s[5] || 0, t = s[6] ?? 1, up = [], dn = []; for (let i = 0; i <= N; i++) { const k = i / N, q = f + (t - f) * (f ? k : k * k * (1.6 - .6 * k)), h = Math.max(T(q), .004 / Math.max(s[4], .01)) * s[4]; up.push(map(s[0], s[1] + h, s[2] + c * q)); if (i || f) dn.push(map(s[0], s[1] - h, s[2] + c * q)); } return up.concat(dn.reverse()); };
    const rows = secs.map(ring), mid = rows.map(r => V.mul(r.reduce((a, p) => V.add(a, p), [0, 0, 0]), 1 / r.length));
    this.grid(rows, edge ? (i, j) => j === 0 || j === rows[0].length - 1 ? edge : col : col, true, i => V.lerp(mid[i], mid[i + 1], .5)); capRing(this, rows[0], col); capRing(this, rows[rows.length - 1], col); return this;
  },
  foils(secs, col = SKIN, edge) { for (const s of [1, -1]) this.foil(secs, col, (a, y, z) => [a * s, y, z], edge); return this; },
  // استوانهٔ کوچک در امتداد z: لوله، غلاف، میله
  tube(x, y, z0, z1, r0, r1, col, n = 10) { const p = (i, k) => { const a = i / n * 6.2832, r = k ? r1 : r0; return [x + Math.cos(a) * r, y + Math.sin(a) * r, k ? z1 : z0]; }, R = [0, 1].map(k => Array.from({ length: n }, (_, i) => p(i, k))); this.grid(R, col, true, () => [x, y, (z0 + z1) / 2]); capRing(this, R[0], col); capRing(this, R[1], col); return this; },
});
Object.assign(Craft.prototype, {
  hinged(secs, cut, i0, i1, kind, col, maps, edge) {
    const fr = s => 1 - cut / (s[3] - s[2]);
    for (const [side, map] of maps) {
      const b = []; secs.forEach((s, i) => { const c = [...s.slice(0, 5), 0, fr(s)]; if (i < i0 || i > i1) b.push(s); else { if (i === i0 && i) b.push(s); b.push(c); if (i === i1 && i < secs.length - 1) b.push(s); } });
      const m0 = this.body; m0.foil(b, col, map, edge); const f = secs.slice(i0, i1 + 1).map(s => [...s.slice(0, 5), fr(s) + .035 / (s[3] - s[2]), 1]), m = new Mesh(m0.mat).foil(f, SKIN2, map);
      const hp = s => map(s[0], s[1], lerp(s[2], s[3], s[5])), a = hp(f[0]), q = hp(f[f.length - 1]); let ax = V.norm(V.sub(q, a)); if (kind === 'rudder' ? ax[1] < 0 : ax[0] < 0) ax = V.mul(ax, -1); this.part(m, a, ax, kind, side);
    }
  },
  stabs(secs, col = SKIN) { for (const s of [1, -1]) this.part(new Mesh(this.body.mat).foil(secs, col, (a, y, z) => [a * s, y, z]), [secs[0][0] * s, secs[0][1], lerp(secs[0][2], secs[0][3], .55)], [1, 0, 0], 'stab', s); },
  // نازل گرد: گلبرگ‌های بیرونی روی هم، دهانهٔ توخالی و پرهٔ توربین ته کانال
  nozzle(z0, z1, y, r0, r1, x = 0, { petals = 15, saw = 0, dark = 1 } = {}) {
    const n = petals * 4, K = 7, m = this.body, M = m.mat, ring = (z, r, amp, sw = 0) => Array.from({ length: n }, (_, i) => { const a = i / n * 6.283185, q = i % 4, R = r - (q === 0 ? amp : 0); return [x + Math.cos(a) * R, y + Math.sin(a) * R, z + (sw ? (q === 0 ? -sw : q === 2 ? sw : 0) : 0)]; });
    const rows = Array.from({ length: K + 1 }, (_, i) => { const t = i / K; return ring(lerp(z0, z1, t), lerp(r0, r1, t * t * .55 + t * .45) + Math.sin(t * 3.14) * r0 * .035, .022 * smooth(0, .25, t), saw * smooth(.8, 1, t)); }), cx = () => [x, y, (z0 + z1) / 2];
    m.as(MAT.bare).grid(rows, (i, j) => { const q = j % 4 === 0 || j % 4 === 3 ? .55 : 1, b = 1 - .35 * i / K; return i < 1 ? V.mul(TITAN, .8) : V.mul([.27 * dark, .255 * dark, .25 * dark], q * b); }, true, cx);
    const L = z1 - z0, inn = [ring(z1, r1 * .955, .012, saw), ring(z1 - L * .35, r1 * .86, .012), ring(z1 - L * .8, r1 * .80, .01), ring(z1 - L * 1.25, r1 * .9, 0)]; m.grid([rows[K], inn[0]], [.16, .15, .15], true); m.as(MAT.plain).grid(inn, i => [[.20, .17, .15], [.13, .105, .09], [.07, .055, .05]][i], true);
    const zt = z1 - L * 1.25, R = r1 * .9; for (let i = 0; i < 24; i++) { const a = i / 24 * 6.2832, b = a + .2, p = (q, r) => [x + Math.cos(q) * r, y + Math.sin(q) * r, zt]; m.quad(p(a, R * .3), p(a, R), p(b, R), p(b, R * .3), i % 2 ? [.07, .055, .05] : [.03, .025, .024]); } m.tube(x, y, zt - .1, zt + .35, R * .3, .02, [.09, .075, .07]); m.mat = M;
  },
  // نازل دوبعدی F-22: دو صفحهٔ گوه‌ای با لبهٔ هفت‌شکل
  nozzle2D(z0, z1, y, w, h, x) {
    const m = this.body, M = m.mat, c = [.26, .25, .25]; for (const s of [1, -1]) {
      const rows = [0, .25, .5, .75, 1].map(t => [-1, -.5, 0, .5, 1].map(u => [x + u * w * lerp(1, .93, t), y + s * h * lerp(1, .42, t * t), lerp(z0, z1, t) + t * (1 - Math.abs(u)) * .34])), ins = [1, .6, .2, 0].map((t, i) => [-1, -.5, 0, .5, 1].map(u => [x + u * w * .9, y + s * h * [.36, .5, .7, .7][i], lerp(z0, z1, t) + t * (1 - Math.abs(u)) * .33]));
      m.as(MAT.bare).grid(rows, (i, j) => V.mul(c, i % 2 ? .82 : 1), false, () => [x, y, (z0 + z1) / 2]); m.grid([rows[4], ins[0]], [.13, .12, .12], false); m.as(MAT.plain).grid(ins, i => [[.19, .16, .14], [.10, .085, .075], [.05, .04, .04]][i], false);
    }
    for (const u of [-1, 1]) m.as(MAT.bare).quad([x + u * w, y - h, z0], [x + u * w, y + h, z0], [x + u * w * .93, y + h * .42, z1], [x + u * w * .93, y - h * .42, z1], c); m.as(MAT.plain).box(x, y - h * .7, z0 + .02, w * 1.8, h * 1.4, .03, [.03, .025, .025]); m.mat = M;
  },
  // کاناپه: شیشه، قاب‌ها، لبه، صندلی پران، خلبان و نمایشگر سربالا. bows: جای قاب‌ها
  canopy(secs, bows, { seats = 1, sill = .3 } = {}) {
    this.glass.loft(secs, [.16, .15, .12], { n: 28, sub: 6 }); const S = resample(secs, 6), at = z => S.reduce((a, b) => Math.abs(b[0] - z) < Math.abs(a[0] - z) ? b : a), m = this.body, M = m.mat; m.as(MAT.plain);
    const arc = (z, k, a0 = 0, a1 = Math.PI, n = 18) => { const f = at(z); return Array.from({ length: n + 1 }, (_, i) => { const a = lerp(a0, a1, i / n); return [Math.cos(a) * f[2] * k, f[1] + Math.sin(a) * f[3] * k, z]; }); };
    for (const z of bows) { const w = .075; m.grid([arc(z - w, 1.012), arc(z + w, 1.012)], [.10, .105, .11]); m.grid([arc(z - w, .965), arc(z + w, .965)], [.05, .05, .055]); }
    const zs = S.slice(1, -1).map(s => s[0]); for (const s of [0, 1]) m.grid(zs.map(z => arc(z, 1.014, s ? Math.PI - .17 : -.02, s ? Math.PI + .02 : .17, 2)), [.12, .125, .13]); // لبهٔ پایین
    m.grid(zs.map(z => { const f = at(z); return [-1, -.5, 0, .5, 1].map(u => [u * f[2] * .94, f[1] + f[3] * sill * .35 * Math.abs(u) + .01, z]); }), [.05, .052, .056]);
    const z0 = secs[0][0], L = secs[secs.length - 1][0] - z0, first = at(z0 + L * .22);
    m.box(0, first[1] - .06, first[0] + .12, first[2] * 1.3, first[3] * .5, .34, [.045, .045, .05]).box(0, first[1] + first[3] * .42, first[0] + .3, .05, .07, .05, [.1, .1, .1]);
    m.as(MAT.glass).quad([-.11, first[1] + first[3] * .45, first[0] + .22], [.11, first[1] + first[3] * .45, first[0] + .22], [.11, first[1] + first[3] * .8, first[0] + .36], [-.11, first[1] + first[3] * .8, first[0] + .36], [.10, .2, .15]); m.as(MAT.plain);
    for (let k = 0; k < seats; k++) {
      const z = z0 + L * (.40 + k * .26), f = at(z), y = f[1] + Math.min(f[3] * .3, f[3] * .93 - .5), g = [.21, .24, .17];
      m.box(0, y - .55, z + .26, .44, .92, .13, [.09, .09, .1]).box(0, y + .3, z + .25, .3, .14, .17, [.13, .13, .12]).box(0, y + .43, z + .22, .2, .035, .09, [.62, .52, .08]); // صندلی و دستگیرهٔ پران
      m.loft([[z - .15, y - .3, .16, .16], [z, y - .25, .23, .26], [z + .16, y - .25, .2, .24]], g, { n: 14, sub: 3 }); m.box(0, y - .32, z - .14, .1, .32, .03, [.55, .53, .4]);
      for (const s of [1, -1]) m.tube(s * .24, y - .33, z - .3, z + .08, .055, .075, g, 8);
      m.loft([[z - .17, y + .1, .05, .06], [z - .11, y + .11, .115, .13], [z, y + .13, .145, .16], [z + .11, y + .13, .12, .135], [z + .15, y + .12, .04, .05]], [.60, .61, .59], { n: 18, sub: 3 });
      m.as(MAT.glass).loft([[z - .185, y + .13, .05, .035], [z - .14, y + .135, .12, .07], [z - .04, y + .14, .15, .07]], [.05, .05, .055], { n: 14, sub: 2 }).as(MAT.plain).box(0, y - .03, z - .2, .09, .1, .1, [.08, .09, .08]).tube(0, y - .15, z - .24, z - .12, .02, .02, [.1, .1, .1], 6); // نقاب و ماسک اکسیژن
      if (k) m.box(0, y - .5, z - .42, .5, .5, .1, [.06, .06, .065]);
    }
    m.mat = M;
  },
  navLights(x, y, z) { const m = this.body, M = m.mat; m.as(MAT.plain); for (const s of [1, -1]) m.box(s * x, y - .03, z, .05, .06, .2, s > 0 ? [.2, 1.9, .5] : [2, .25, .2]); m.mat = M; },
  // تیغهٔ آنتن، لولهٔ سنجش و تخلیه‌کنندهٔ برق ساکن
  blade(x, y, z, h, c, up = 1) { this.body.foil([[0, 0, 0, c, .035], [h, 0, c * .45, c * .95, .015]], [.55, .56, .57], (a, t, q) => [x + t, y + a * up, z + q]); },
  wicks(list) { const m = this.body, M = m.mat; m.as(MAT.plain); for (const [x, y, z] of list) for (const s of [1, -1]) m.tube(s * x, y, z - .02, z + .22, .012, .006, [.05, .05, .05], 4); m.mat = M; },
  pylon(x, y0, y1, z0, z1) { for (const s of x ? [1, -1] : [1]) this.body.foil([[0, 0, z0, z1, .13], [y0 - y1, 0, z0 + .22, z1 - .12, .11]], SKIN2, (a, t, z) => [s * x + t, y0 - a, z]); },
  rail(x, y, z0, z1) { for (const s of [1, -1]) { this.body.hull([[z0, y, .015, .02], [z0 + .25, y, .05, .07, .07, 4], [z1, y, .05, .07, .07, 4]], SKIN2, { x: s * x, n: 10, sub: 1 }); } },
  tank(x, y, z0, z1, r) { const L = z1 - z0, S = [[0, .02], [.08, .4], [.2, .78], [.36, 1], [.62, 1], [.8, .76], [.93, .36], [1, .03]].map(([t, k]) => [z0 + L * t, y, r * k, r * k]); for (const s of x ? [1, -1] : [1]) this.body.hull(S, [.95, .96, .97], { x: s * x, n: 22, sub: 3 }); },
  leg(x, y, z, len, r, twin) { // پایهٔ چرخ با کمک‌فنر، بازو، لنت و چراغ
    const m = new Mesh(MAT.bare), W = [.74, .74, .72], n = 12, col = (y0, y1, r0, c) => { const p = (i, k) => [Math.cos(i / n * 6.2832) * r0, k ? y1 : y0, Math.sin(i / n * 6.2832) * r0]; m.grid([0, 1].map(k => Array.from({ length: n }, (_, i) => p(i, k))), c, true, () => [0, (y0 + y1) / 2, 0]); };
    col(-len * .55, .1, .085, W); col(-len, -len * .5, .055, [.85, .85, .86]); m.box(0, -len * .5, .16, .05, .06, .34, W).foil([[0, 0, -.04, .04, .06], [len * .62, 0, -.04, .04, .06]], W, (a, t, q) => [t, -len * .52 + a * .8, .3 - a * .1 + q]); m.box(0, -len * .75, -.1, .04, .22, .05, W).rod(0, -len, 0, .05, r * (twin ? 2 : 1.4), W, 8);
    for (const k of twin ? [-1, 1] : [0]) { const X = k * r * .72, w = r * .62; m.as(MAT.plain).rod(X, -len, 0, r, w * .72, [.06, .06, .062], 22).rod(X, -len, 0, r * .93, w, [.075, .075, .078], 22).as(MAT.bare).rod(X, -len, 0, r * .56, w * 1.03, [.7, .7, .69], 14).rod(X, -len, 0, r * .2, w * 1.12, [.3, .3, .3], 8); }
    if (z < -1) m.as(MAT.plain).box(0, -len * .45, -.12, .14, .12, .05, [2, 1.9, 1.6]); m.as(MAT.skin).box((x ? Math.sign(x) : 1) * r * (twin ? 1.35 : .75), -len * .62, .05, .03, len * .66, r * 2, SKIN);
    this.gear.push({ mesh: m, p: [x, y, z], axis: [1, 0, 0], kind: 'gear', side: z < 0 ? -1 : 1 });
  },
});
