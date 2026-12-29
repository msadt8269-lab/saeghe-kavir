'use strict';
/* ابزارهای هندسهٔ رویه‌ای: عدد تصادفی با بذر، بدنهٔ نرم، سطح متحرک، سنگ، آوار و ویرانه */
function RNG(seed) { // تصادفی تکرارپذیر
  let s = (seed * 2654435761) >>> 0 || 1;
  const f = () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  f.r = (a, b) => a + (b - a) * f(); f.i = (a, b) => Math.floor(f.r(a, b + 1)); f.pick = a => a[Math.floor(f() * a.length)];
  f.shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(f() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  return f;
}
// درون‌یابی مکعبی یکنوا: از همهٔ مقطع‌ها رد می‌شود و بیرون نمی‌زند
function resample(secs, sub) {
  const n = secs.length; if (n < 3 || sub < 2) return secs;
  const h = [], out = []; for (let i = 0; i < n - 1; i++) h.push(secs[i + 1][0] - secs[i][0]);
  const tan = c => {
    const d = h.map((q, i) => (secs[i + 1][c] - secs[i][c]) / q), m = [d[0]];
    for (let i = 1; i < n - 1; i++) m.push(d[i - 1] * d[i] <= 0 ? 0 : 2 * d[i - 1] * d[i] / (d[i - 1] + d[i]));
    return m.concat(d[n - 2]);
  }, T = [0, tan(1), tan(2), tan(3)];
  for (let i = 0; i < n - 1; i++) for (let k = 0; k < sub; k++) {
    const t = k / sub, a = secs[i], b = secs[i + 1], t2 = t * t, t3 = t2 * t, s = [a[0] + h[i] * t];
    for (let c = 1; c < 4; c++) s[c] = (2 * t3 - 3 * t2 + 1) * a[c] + (t3 - 2 * t2 + t) * h[i] * T[c][i] + (3 * t2 - 2 * t3) * b[c] + (t3 - t2) * h[i] * T[c][i + 1];
    s[4] = lerp(a[4] || 2, b[4] || 2, t); out.push(s);
  }
  out.push(secs[n - 1]); return out;
}
Mesh.prototype.triN = function (a, b, c, na, nb, nc, col) {
  const k = (COLMAT.get(col) ?? this.mat) + 1; na = V.mul(na, k); nb = V.mul(nb, k); nc = V.mul(nc, k);
  this.v.push(...a, ...na, ...col, ...b, ...nb, ...col, ...c, ...nc, ...col);
};
// شبکه‌ای از نقطه‌ها با نرمال نرم؛ لبه‌های تیز (زاویهٔ زیاد) تیز می‌مانند
Mesh.prototype.grid = function (rows, col, wrap, outward) {
  const R0 = rows.length - 1, C0 = wrap ? rows[0].length : rows[0].length - 1, N = rows[0].length, F = [];
  for (let i = 0; i < R0; i++) { F.push([]); for (let j = 0; j < C0; j++) {
    const a = rows[i][j], b = rows[i][(j + 1) % N], c = rows[i + 1][(j + 1) % N], d = rows[i + 1][j];
    let n = V.cross(V.sub(c, a), V.sub(d, b)); n = V.len(n) > 1e-9 ? V.norm(n) : [0, 1, 0];
    if (outward) { const m = V.mul(V.add(V.add(a, b), V.add(c, d)), .25), o = V.sub(m, outward(i)); if (V.dot(n, o) < 0) n = V.mul(n, -1); }
    F[i].push(n);
  } }
  const corner = (i, j, own) => {
    let s = [0, 0, 0];
    for (const di of [-1, 0]) for (const dj of [-1, 0]) {
      const r = F[i + di]; if (!r) continue; let k = j + dj; if (wrap) k = (k + C0) % C0; const n = r[k]; if (n && V.dot(n, own) > .55) s = V.add(s, n);
    }
    return V.norm(s);
  };
  for (let i = 0; i < R0; i++) for (let j = 0; j < C0; j++) {
    const J = (j + 1) % N, o = F[i][j], c = typeof col === 'function' ? col(i, j) : col;
    const n1 = corner(i, j, o), n2 = corner(i, wrap ? J : j + 1, o), n3 = corner(i + 1, wrap ? J : j + 1, o), n4 = corner(i + 1, j, o);
    this.triN(rows[i][j], rows[i][J], rows[i + 1][J], n1, n2, n3, c); this.triN(rows[i][j], rows[i + 1][J], rows[i + 1][j], n1, n3, n4, c);
  }
  return this;
};
Mesh.prototype.loft = function (secs, col, { n = 26, x = 0, cap, capF, sub = 5 } = {}) {
  const S = resample(secs, sub), rows = S.map(s => Array.from({ length: n }, (_, i) => {
    const a = i / n * 6.283185, c = Math.cos(a), q = Math.sin(a), e = 2 / (s[4] || 2);
    return [x + s[2] * Math.sign(c) * Math.abs(c) ** e, s[1] + s[3] * Math.sign(q) * Math.abs(q) ** e, s[0]];
  }));
  this.grid(rows, col, true, i => [x, (S[i][1] + S[i + 1][1]) / 2, (S[i][0] + S[i + 1][0]) / 2]);
  const face = (rg, s, c) => { for (let i = 0; i < n; i++) this.tri(rg[i], rg[(i + 1) % n], [x, s[1], s[0]], c); };
  face(rows[0], S[0], capF || (typeof col === 'function' ? col(0, 0) : col)); face(rows[rows.length - 1], S[S.length - 1], cap || (typeof col === 'function' ? col(0, 0) : col));
  return this;
};
// استوانهٔ خوابیده در امتداد x (چرخ و لوله)
Mesh.prototype.rod = function (x, y, z, r, len, col, n = 12) {
  const p = (i, k) => [x + k * len / 2, y + Math.cos(i / n * 6.2832) * r, z + Math.sin(i / n * 6.2832) * r];
  for (let i = 0; i < n; i++) { this.quad(p(i, -1), p(i, 1), p(i + 1, 1), p(i + 1, -1), col); for (const k of [1, -1]) this.tri(p(i, k), p(i + 1, k), [x + k * len / 2, y, z], col); }
  return this;
};

/* هواپیما = بدنه + شیشه + قطعه‌های لولادار */
class Craft {
  constructor() { this.body = new Mesh(MAT.paint); this.glass = new Mesh(MAT.glass); this.parts = []; this.gear = []; }
  part(mesh, p, axis, kind, side) { this.parts.push({ mesh, p, axis, kind, side }); }
  wings(secs, cut, i0, i1, col, edge) { this.hinged(secs, cut, i0, i1, 'flap', col, [1, -1].map(s => [s, (a, y, z) => [a * s, y, z]]), edge); }
  fins(x0, y0, cant, secs, cut, i0, i1, col, edge) {
    const S = Math.sin(cant), C = Math.cos(cant);
    this.hinged(secs, cut, i0, i1, 'rudder', col, (x0 ? [1, -1] : [1]).map(s => [s, (a, t, z) => [s * (x0 + a * S + t * C), y0 + a * C - t * S, z]]), edge);
  }
  bay(w, y, z0, z1, col) {
    this.body.box(0, y - .015, (z0 + z1) / 2, w * 2, .02, z1 - z0, [.05, .05, .055]);
    for (const s of [1, -1]) this.part(new Mesh(MAT.skin).box(-s * w / 2, -.035, (z1 - z0) / 2, w, .03, z1 - z0, col), [s * w, y - .01, z0], [0, 0, 1], 'door', s);
  }
}
function rotAbout(p, a, t) { // چرخش حول محوری که از p می‌گذرد
  const c = Math.cos(t), s = Math.sin(t), k = 1 - c, [x, y, z] = a;
  const m = [c + x * x * k, y * x * k + z * s, z * x * k - y * s, 0, x * y * k - z * s, c + y * y * k, z * y * k + x * s, 0, x * z * k + y * s, y * z * k - x * s, c + z * z * k, 0, 0, 0, 0, 1];
  for (let i = 0; i < 3; i++) m[12 + i] = p[i] - (m[i] * p[0] + m[4 + i] * p[1] + m[8 + i] * p[2]);
  return new Float32Array(m);
}

// بیست‌وجهیِ ریز شده برای صخره و قلوه‌سنگ
const ICO = (() => {
  const g = 1.618, p = [[-1, g, 0], [1, g, 0], [-1, -g, 0], [1, -g, 0], [0, -1, g], [0, 1, g], [0, -1, -g], [0, 1, -g], [g, 0, -1], [g, 0, 1], [-g, 0, -1], [-g, 0, 1]].map(V.norm);
  const f = [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]];
  const P = p.slice(), F = [], c = {}, mid = (a, b) => { const k = a < b ? a + '_' + b : b + '_' + a; return c[k] ?? (c[k] = P.push(V.norm(V.add(P[a], P[b]))) - 1); };
  for (const [a, b, d] of f) { const x = mid(a, b), y = mid(b, d), z = mid(d, a); F.push([a, x, z], [b, y, x], [d, z, y], [x, y, z]); }
  return { lo: { P: p, F: f }, hi: { P, F } };
})();
function addRock(m, x, y, z, r, rng, col, hi) {
  const g = hi ? ICO.hi : ICO.lo, sx = rng.r(.75, 1.3), sy = rng.r(.45, 1), sz = rng.r(.75, 1.3), a = rng.r(0, 6.28), c = Math.cos(a), s = Math.sin(a);
  const cut = V.norm([rng.r(-1, 1), rng.r(-.2, 1), rng.r(-1, 1)]), lim = rng.r(.45, .8); // یک برش صاف، مثل شکست سنگ
  const p = g.P.map(q => { let k = rng.r(.8, 1.12), v = V.mul(q, k); const o = V.dot(v, cut) - lim; if (o > 0) v = V.add(v, cut, -o); v = [v[0] * sx * r, v[1] * sy * r, v[2] * sz * r]; return [x + v[0] * c - v[2] * s, y + v[1], z + v[0] * s + v[2] * c]; });
  for (const f of g.F) { if (Math.max(p[f[0]][1], p[f[1]][1], p[f[2]][1]) < y - r * .3) continue; const t = 1 + rng.r(-.07, .07); m.tri(p[f[0]], p[f[1]], p[f[2]], V.mul(col, t)); }
}

// شکستن یک جعبه با برش‌های پیاپی به تکه‌های نامساوی
function fracture(half, count, rng) {
  const L = [{ c: [0, 0, 0], h: half.slice() }];
  while (L.length < count) {
    let b = 0; L.forEach((q, i) => { if (q.h[0] * q.h[1] * q.h[2] > L[b].h[0] * L[b].h[1] * L[b].h[2]) b = i; });
    const q = L.splice(b, 1)[0], a = q.h.indexOf(Math.max(...q.h)), t = rng.r(.3, .7);
    const A = { c: q.c.slice(), h: q.h.slice() }, B = { c: q.c.slice(), h: q.h.slice() };
    A.h[a] = q.h[a] * t; B.h[a] = q.h[a] * (1 - t); A.c[a] = q.c[a] - q.h[a] * (1 - t); B.c[a] = q.c[a] + q.h[a] * t; L.push(A, B);
  }
  return L;
}
function buildChunk(rng) {
  const p = (i, j, k) => [i * rng.r(.7, 1), j * rng.r(.7, 1), k * rng.r(.7, 1)], c = [];
  for (const i of [-1, 1]) for (const j of [-1, 1]) for (const k of [-1, 1]) c.push(p(i, j, k));
  const m = new Mesh(), W1 = [1, 1, 1], q = (a, b, d, e, t) => { m.tri(c[a], c[b], c[d], V.mul(W1, t)); m.tri(c[a], c[d], c[e], V.mul(W1, t)); };
  q(0, 1, 3, 2, .85); q(5, 4, 6, 7, .85); q(4, 5, 1, 0, .7); q(2, 3, 7, 6, 1); q(4, 0, 2, 6, .9); q(1, 5, 7, 3, .9); return m;
}
// ویرانه: دیوارهای شکستهٔ دندانه‌ای، دال‌های کج، میلگرد و نخاله
function buildRuin(w, h, d, rng) {
  const m = new Mesh(), cc = () => V.mul([.50, .46, .40], rng.r(.6, 1.05)), burn = [.13, .12, .11];
  m.quad([-w * .54, .9, d * .56], [w * .54, .9, d * .56], [w * .54, .9, -d * .56], [-w * .54, .9, -d * .56], [.2, .18, .16]);
  for (const [ax, L, off] of [[0, w, d / 2], [0, w, -d / 2], [1, d, w / 2], [1, d, -w / 2]]) {
    let y = rng.r(.2, .7) * h; const N = Math.max(4, Math.round(L / 4.5)), s = L / N;
    for (let i = 0; i < N; i++) {
      y = clamp(y + rng.r(-.3, .3) * h, 0, h * .85); if (rng() < .14) y = 0; if (y < 1) continue;
      const u = -L / 2 + (i + .5) * s, c = cc(), y2 = Math.max(.5, y + rng.r(-.25, .25) * h), t = .55;
      const P = (e, up, q) => ax ? [off + q * t, up, u + e * s / 2] : [u + e * s / 2, up, off + q * t];
      for (const q of [1, -1]) m.quad(P(-1, 0, q), P(1, 0, q), P(1, y2, q), P(-1, y, q), c);
      m.quad(P(-1, y, 1), P(1, y2, 1), P(1, y2, -1), P(-1, y, -1), burn); m.quad(P(-1, 0, 1), P(-1, 0, -1), P(-1, y, -1), P(-1, y, 1), c); m.quad(P(1, 0, 1), P(1, 0, -1), P(1, y2, -1), P(1, y2, 1), c);
    }
  }
  for (let i = 0, N = 7 + w * d / 500; i < N; i++) { // دال‌های افتاده
    const x = rng.r(-.42, .42) * w, z = rng.r(-.42, .42) * d, a = rng.r(6, 13), b = rng.r(5, 9), t = rng.r(-.5, .5), k = rng.r(-.4, .4), y = rng.r(1.5, h * .35), c = cc();
    const P = (i, j, u) => [x + i * a / 2, Math.max(.5, y + i * t * a / 2 + j * k * b / 2 + u), z + j * b / 2];
    m.quad(P(-1, 1, .5), P(1, 1, .5), P(1, -1, .5), P(-1, -1, .5), c); m.quad(P(-1, 1, 0), P(1, 1, 0), P(1, 1, .5), P(-1, 1, .5), burn); m.quad(P(1, 1, 0), P(1, -1, 0), P(1, -1, .5), P(1, 1, .5), burn);
    m.quad(P(-1, 1, 0), P(-1, -1, 0), P(-1, -1, .5), P(-1, 1, .5), burn); m.quad(P(-1, -1, 0), P(1, -1, 0), P(1, -1, .5), P(-1, -1, .5), burn);
  }
  for (let i = 0, N = 16 + w * d / 260; i < N; i++) { const r = rng.r(1, 4.2); addRock(m, rng.r(-.55, .55) * w, r * .2, rng.r(-.6, .6) * d, r, rng, cc()); }
  for (let i = 0; i < 9; i++) { const x = rng.r(-.45, .45) * w, z = rng.r(-.45, .45) * d, H = rng.r(.3, .85) * h; m.box(x, 0, z, 1.1, H, 1.1, cc()); for (const k of [-.3, .3]) m.box(x + k, H, z - k, .13, rng.r(1, 3), .13, [.3, .17, .1]); }
  return m;
}
// تالار فروریخته: خاکریز با چالهٔ میانی
function buildSink(w, d, h, rng) {
  const N = 22, s = rng.r(0, 99), rows = [];
  for (let i = 0; i <= N; i++) { rows.push([]); for (let j = 0; j <= N; j++) {
    const u = j / N * 2 - 1, v = i / N * 2 - 1, e = Math.min(1, (1 - Math.max(Math.abs(u), Math.abs(v))) * 5), r = Math.hypot(u * 1.1, v * 1.1) + (vnoise(u * 3 + s, v * 3) - .5) * .35;
    rows[i].push([u * w / 2, .7 + e * h * (smooth(.25, .75, r) * 1.15 + (vnoise(j * .8 + s, i * .8) - .5) * .4), v * d / 2]);
  } }
  const m = new Mesh(MAT.ground).grid(rows, (i, j) => { const y = rows[i][j][1] / h; return V.lerp([.17, .14, .12], [.56, .44, .32], smooth(.1, .9, y)); });
  m.as(MAT.rock); for (let i = 0; i < 46; i++) { const r = rng.r(1, 5), a = rng.r(0, 6.28), q = Math.sqrt(rng()) * .8; addRock(m, Math.cos(a) * q * w / 2, 1.5, Math.sin(a) * q * d / 2, r, rng, V.mul([.5, .45, .38], rng.r(.6, 1))); }
  m.as(MAT.concrete); for (let i = 0; i < 12; i++) { const x = rng.r(-.3, .3) * w, z = rng.r(-.3, .3) * d; m.wing([[0, 0, -.5, .5, .7], [rng.r(8, 17), 0, -.5, .5, .7]], [.33, .27, .24], (a, y, q) => [x + a * .75, a * .55 + y, z + q + a * .3]); }
  return m;
}
function buildCrater(rng) { // شعاع لبه برابر ۱
  const rows = [], pr = [[0, .015], [.45, .03], [.78, .1], [1, .2], [1.25, .09], [1.7, .012]], N = 20, k = Array.from({ length: N }, () => rng.r(.8, 1.2));
  for (const [r, y] of pr) rows.push(k.map((q, i) => [Math.cos(i / N * 6.2832) * r * (r ? q : 0), y * q, Math.sin(i / N * 6.2832) * r * q]));
  return new Mesh(MAT.ground).grid(rows, i => [[.10, .09, .08], [.14, .12, .1], [.24, .19, .15], [.45, .35, .26], [.62, .49, .36]][i], true);
}
