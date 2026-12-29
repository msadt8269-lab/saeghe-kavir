'use strict';
/* زمین ریز. شکل کلی نقشه (کوه، فرسایش، دره، دریاچه) روی شبکهٔ ۱۰۰ متری ساخته می‌شود؛ اینجا همان شکل با خم نرم به شبکهٔ ۵۰ متری می‌رود
   و روی دامنه‌ها یال و آبکند ریز اضافه می‌شود. کف دشت، جاده و سایت‌ها دست نمی‌خورند. HG شبکه‌ای است که هم کشیده و هم زیر پا حس می‌شود. */
const FN = GN * 2, FROW = FN + 1, HF = new Float32Array(FROW * FROW), COARSE = { a: HM, n: GN, c: CELL }, FINE = { a: HF, n: FN, c: CELL / 2 };
let HG = COARSE;
function refineHeights(seed) {
  const cr = (a, b, c, d) => (9 * (b + c) - a - d) / 16, at = (i, j) => HM[clamp(j, 0, GN) * ROW + clamp(i, 0, GN)], o = seed % 91;
  for (let j = 0; j < ROW; j++) for (let i = 0; i < ROW; i++) HF[j * 2 * FROW + i * 2] = HM[j * ROW + i];
  // کنار جاده میانگین ساده کافی است تا آسفالت از زمین بیرون نزند یا فرو نرود
  const mid = (i, j, di, dj) => { const b = at(i, j), c = at(i + di, j + dj), x = i * CELL - WORLD, z = j * CELL - WORLD; if (Math.abs(x) < 650 && z > 400) return (b + c) / 2; const v = cr(at(i - di, j - dj), b, c, at(i + 2 * di, j + 2 * dj)), l = Math.min(b, c), h = Math.max(b, c), m = (h - l) * .12; return clamp(v, l - m, h + m); };
  for (let j = 0; j < ROW; j++) for (let i = 0; i < GN; i++) HF[j * 2 * FROW + i * 2 + 1] = mid(i, j, 1, 0);
  for (let j = 0; j < GN; j++) for (let i = 0; i < ROW; i++) HF[(j * 2 + 1) * FROW + i * 2] = mid(i, j, 0, 1);
  for (let j = 0; j < GN; j++) for (let i = 0; i < GN; i++) { const k = (j * 2 + 1) * FROW + i * 2 + 1; HF[k] = (HF[k - 1] + HF[k + 1] + HF[k - FROW] + HF[k + FROW]) / 4; }
  const c = CELL / 2, add = new Float32Array(FROW * FROW), rg = (x, z) => { const r = 1 - Math.abs(vnoise(x, z) * 2 - 1); return r * r; };
  for (let j = 1; j < FN; j++) for (let i = 1; i < FN; i++) {
    const k = j * FROW + i, sl = Math.hypot(HF[k + 1] - HF[k - 1], HF[k + FROW] - HF[k - FROW]) / (2 * c); if (sl < .16) continue;
    const x = i * c - WORLD, z = j * c - WORLD, w = smooth(.16, .62, sl) * smooth(1900, 2700, Math.hypot(x, z)); if (w <= 0) continue;
    const q = vnoise(x / 900 + o, z / 900) * 2.2; add[k] = w * ((rg(x / 330 + q, z / 330 + o) - .42) * 27 + (rg(x / 150 + 7, z / 150 + q) - .42) * 11);
  }
  for (let k = 0; k < add.length; k++) if (add[k]) HF[k] = Math.max(lake && HF[k] < lake.y + 6 ? HF[k] : 0, HF[k] + add[k]);
  HG = FINE;
}
// هندسهٔ زمین: رأس‌ها مشترک‌اند و مثلث‌ها کاشی‌کاشی چیده می‌شوند تا کاشی‌های بیرون از دید کشیده نشوند
function buildTerrain(pal) {
  const c = CELL / 2, v = new Float32Array(FROW * FROW * 9), K = new Float32Array(ROW * ROW * 3); let o = 0;
  for (let j = 0; j < ROW; j++) for (let i = 0; i < ROW; i++) { const x = i * CELL - WORLD, z = j * CELL - WORLD, k = (j * ROW + i) * 3; K[k] = smooth(1.34, .97, landR(LND.red, x, z, .42)); K[k + 1] = kalK(x, z) * .9; K[k + 2] = saltK(x, z); }
  const L3 = [[.60, .395, .275], [.70, .485, .345], [.84, .84, .83]], M = MAT.ground + 1, [p0, p1] = pal;
  for (let j = 0; j < FROW; j++) for (let i = 0; i < FROW; i++) {
    const k = j * FROW + i, h = HF[k], nx = HF[i ? k - 1 : k] - HF[i < FN ? k + 1 : k], nz = HF[j ? k - FROW : k] - HF[j < FN ? k + FROW : k], l = Math.hypot(nx, c * 2, nz), ny = c * 2 / l;
    v[o] = i * c - WORLD; v[o + 1] = h; v[o + 2] = j * c - WORLD; v[o + 3] = nx / l * M; v[o + 4] = ny * M; v[o + 5] = nz / l * M;
    const s = smooth(.95, .74, ny), t = smooth(350, 1500, h) * .55, a = (j >> 1) * ROW + (i >> 1), b = a + (i & 1), d = a + (j & 1) * ROW, e = b + (j & 1) * ROW, r = hash(i, j) * .05, z = [.55, .52, .49];
    for (let q = 0; q < 3; q++) { let g = lerp(lerp(p0[q], p1[q], s), z[q], t); for (let m = 0; m < 3; m++) { const w = (K[a * 3 + m] + K[b * 3 + m] + K[d * 3 + m] + K[e * 3 + m]) / 4; if (w > 0) g = lerp(g, L3[m][q], w); } v[o + 6 + q] = g + r; }
    o += 9;
  }
  const T = 40, I = new Uint32Array(FN * FN * 9), cells = []; let n = 0; const tri = (a, b, c) => { I[n++] = a; I[n++] = b; I[n++] = c; };
  for (let J = 0; J < FN; J += T) for (let II = 0; II < FN; II += T) {
    const a = n; let lo = 1e9, hi = -1e9; for (let j = J; j < J + T; j++) for (let i = II; i < II + T; i++) { const k = j * FROW + i; I[n++] = k; I[n++] = k + FROW; I[n++] = k + FROW + 1; I[n++] = k; I[n++] = k + FROW + 1; I[n++] = k + 1; lo = Math.min(lo, HF[k]); hi = Math.max(hi, HF[k]); }
    // نسخهٔ سادهٔ همین کاشی برای دور: خانه‌ها دو برابر می‌شوند ولی لبه‌ها ریز می‌مانند تا کنار کاشی ریز درز نیفتد
    const b = n; for (let j = J; j < J + T; j += 2) for (let i = II; i < II + T; i += 2) {
      const k = j * FROW + i, d = k + 2 * FROW, L = i === II, Rt = i === II + T - 2, U = j === J, D = j === J + T - 2; if (!(L || Rt || U || D)) { tri(k, d, d + 2); tri(k, d + 2, k + 2); continue; }
      const m = k + FROW + 1, r = [k]; if (L) r.push(k + FROW); r.push(d); if (D) r.push(d + 1); r.push(d + 2); if (Rt) r.push(k + FROW + 2); r.push(k + 2); if (U) r.push(k + 1); for (let q = 0; q < r.length; q++) tri(m, r[q], r[(q + 1) % r.length]);
    }
    cells.push({ a, n: b - a, a2: b, n2: n - b, p: [(II + T / 2) * c - WORLD, (lo + hi) / 2, (J + T / 2) * c - WORLD], r: Math.hypot(T * c * .7072, (hi - lo) / 2) + 60 });
  }
  W.ground = cells; return [v, I.slice(0, n)];
}
// نزدیک‌ها اول: تپهٔ جلویی، زمین پشتش را پیش از رنگ شدن حذف می‌کند
function drawGround(far, fine = 4200) { const L = W.ground.filter(c => inView(c.p, c.r, far)); for (const c of L) c.d = V.dist(c.p, camP) - c.r; L.sort((a, b) => a.d - b.d); for (const c of L) V.dist(c.p, camP) - c.r < fine ? draw(W.terrain, IDENT, TINT1, c.a, c.n) : draw(W.terrain, IDENT, TINT1, c.a2, c.n2); }
