'use strict';
/* زمین، چیدمان خیالی تأسیسات و پدافند. هر بذر یک نقشهٔ متفاوت می‌سازد؛ بذر ۰ نقشهٔ ثابت است. */
const WORLD = 14000, CELL = 100, GN = WORLD * 2 / CELL, ROW = GN + 1;
const hash = (x, y) => { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
function vnoise(x, y) {
  const i = Math.floor(x), j = Math.floor(y), f = smooth(0, 1, x - i), g = smooth(0, 1, y - j);
  return lerp(lerp(hash(i, j), hash(i + 1, j), f), lerp(hash(i, j + 1), hash(i + 1, j + 1), f), g);
}
const fbm = (x, y, n) => { let s = 0, a = .5; for (let i = 0; i < n; i++) { s += a * vnoise(x, y); a *= .5; x = x * 2.03 + 17; y = y * 2.03 + 31; } return s; };
const HM = new Float32Array(ROW * ROW);
const bedAt = (x, z) => triAt(x, z); // همان مثلثی که کشیده می‌شود
// سطحی که جسم به آن می‌خورد: زمین یا آب
const groundAt = (x, z) => SEA ? onDeck(x, z) ? DECK : SEA.isle ? Math.max(0, isleH(x, z)) : 0 : onWater(x, z) ? lake.y : bedAt(x, z) + paveOff(x, z);
function groundNormal(x, z) { const e = 30; return V.norm([groundAt(x - e, z) - groundAt(x + e, z), e * 2, groundAt(x, z - e) - groundAt(x, z + e)]); }
const W = { meshes: {}, planes: {}, targets: [], own: [] };

function buildHeights(seed) {
  lake = null; HG = COARSE;
  const g = RNG(seed + 7), o = seed ? g.r(20, 900) : 0, dir = seed ? g.r(Math.PI * 1.08, Math.PI * 1.92) : 3.58, dx = Math.cos(dir), dz = Math.sin(dir); // کوه هیچ‌وقت سمت جنوب (مسیر ورود) نیست
  const wadi = seed ? g.r(2300, 4200) * (g() < .5 ? 1 : -1) : 3000, wph = g.r(0, 6), wind = g.r(-.5, .5), cw = Math.cos(wind), sw = Math.sin(wind);
  const H = HM;
  for (let j = 0; j < ROW; j++) for (let i = 0; i < ROW; i++) {
    const x = i * CELL - WORLD, z = j * CELL - WORLD, d = Math.hypot(x, z);
    const wx = x + (fbm(x / 2600 + o, z / 2600, 3) - .45) * 1900, wz = z + (fbm(x / 2600 + 50, z / 2600 + o, 3) - .45) * 1900; // پیچاندن دامنه
    let n = 0, a = .5, f = 1 / 2700, w = 1;
    for (let k = 0; k < 6; k++) { let r = 1 - Math.abs(vnoise(wx * f + 31 * k + o, wz * f + 17) * 2 - 1); r *= r; n += a * r * w; w = clamp(r * 1.6, 0, 1); a *= .5; f *= 2.05; } // نویز یال‌دار
    const range = smooth(-600, 8200, wx * dx + wz * dz), rim = smooth(10800, 14000, d), plain = 1 - smooth(.05, .35, range);
    let h = n * 90 + Math.min(n, .62 + (n - .62) * .45) * (range * 1650 + rim * 560) * (.45 + .55 * smooth(.1, .5, n)) + fbm(x / 700 + o, z / 700, 3) * 45;
    const dm = plain * smooth(.42, .6, fbm(x / 3400 + 9 + o, z / 3400, 2)), t0 = (x * cw + z * sw) / 620 + fbm(x / 900, z / 900 + o, 2) * 2.4, t = t0 - Math.floor(t0); // تپه‌های شنی: شیب ملایم رو به باد، تند پشت به باد
    h += dm * 44 * (t < .68 ? smooth(0, .68, t) : 1 - smooth(.68, 1, t));
    const wc = wadi + Math.sin(z / 1700 + wph) * 700 + Math.sin(z / 620 + wph * 2) * 190, q = Math.abs(x - wc); h -= plain * 34 * (1 - smooth(60, 330, q)); // مسیل خشک
    H[j * ROW + i] = h;
  }
  erode(H, g, 52000);
  for (let j = 0; j < ROW; j++) for (let i = 0; i < ROW; i++) {
    const x = i * CELL - WORLD, z = j * CELL - WORLD; H[j * ROW + i] = Math.max(0, H[j * ROW + i]) * smooth(1720, 3500, Math.hypot(x, z));
  }
  const src = H.slice(); // بستر بزرگراه را صاف می‌کند
  for (let j = 0; j < ROW; j++) { const z = j * CELL - WORLD; if (z < 700) continue; let s = 0, c = 0; for (let k = -5; k <= 5; k++) { const J = clamp(j + k, 0, GN); s += src[J * ROW + GN / 2]; c++; } for (let i = -4; i <= 4; i++) { const k = j * ROW + GN / 2 + i; H[k] = lerp(s / c, H[k], smooth(1, 4, Math.abs(i))); } }
  LND = null; carveLake(seed, wadi); carveLands(seed, dx); findSites(seed); refineHeights(seed);
}
// فرسایش آبی: قطره‌ها از شیب پایین می‌روند، خاک را می‌کَنند و جای کم‌شیب می‌گذارند
function erode(H, g, drops) {
  for (let k = 0; k < drops; k++) {
    let x = g() * (GN - 2) + 1, y = g() * (GN - 2) + 1, dx = 0, dy = 0, v = 1, w = 1, s = 0;
    for (let t = 0; t < 36; t++) {
      const i = x | 0, j = y | 0, f = x - i, q = y - j, n = j * ROW + i, a = H[n], b = H[n + 1], c = H[n + ROW], d = H[n + ROW + 1];
      const gx = (b - a) * (1 - q) + (d - c) * q, gy = (c - a) * (1 - f) + (d - b) * f, h = a * (1 - f) * (1 - q) + b * f * (1 - q) + c * (1 - f) * q + d * f * q;
      dx = dx * .25 - gx * .75; dy = dy * .25 - gy * .75; const l = Math.hypot(dx, dy); if (l < 1e-4) break; dx /= l; dy /= l; x += dx; y += dy;
      if (x < 1 || y < 1 || x >= GN - 1 || y >= GN - 1) break;
      const I = x | 0, J = y | 0, F = x - I, Q = y - J, m = J * ROW + I, h2 = H[m] * (1 - F) * (1 - Q) + H[m + 1] * F * (1 - Q) + H[m + ROW] * (1 - F) * Q + H[m + ROW + 1] * F * Q, dh = h2 - h;
      const cap = Math.max(-dh / CELL, .01) * v * w * 26; let e;
      if (dh > 0) e = -Math.min(dh, s); else if (s > cap) e = -(s - cap) * .3; else e = Math.min((cap - s) * .3, -dh);
      s += e; H[n] -= e * (1 - f) * (1 - q); H[n + 1] -= e * f * (1 - q); H[n + ROW] -= e * (1 - f) * q; H[n + ROW + 1] -= e * f * q;
      v = Math.sqrt(Math.max(0, v * v - dh * .04)); w *= .97;
    }
  }
  const c = H.slice(); for (let j = 1; j < GN; j++) for (let i = 1; i < GN; i++) { const n = j * ROW + i; H[n] = c[n] * .6 + (c[n - 1] + c[n + 1] + c[n - ROW] + c[n + ROW]) * .1; }
}

// نقشهٔ ثابت. چیدمان ساختگی است و نقشهٔ واقعی هیچ محلی نیست.
const FIXED = {
  w: 1720, d: 1420, rx: [-560, 0, 560], rz: [-420, 0, 420],
  list: [
    ['bld', 'کارگاه مونتاژ', -300, -210, 150, 24, 80, 'saw'], ['bld', 'ساختمان کنترل', 270, -215, 90, 34, 60, 'office'], ['bld', 'انبار تجهیزات', -700, 210, 130, 22, 80, 'vault'],
    ['bld', 'نیروگاه برق', 700, -215, 54, 30, 60, 'power'], ['bld', 'مخازن سوخت', 700, 215, 74, 16, 46, 'tanks'], ['bld', 'واحد خنک‌کننده', -700, -215, 72, 14, 26, 'cooling'],
    ['hall', 'تالار زیرزمینی ۱', -280, 210, 190, 9, 150, 'hall'], ['hall', 'تالار زیرزمینی ۲', 280, 210, 190, 9, 150, 'hall'],
    ['radar', 'رادار شرقی', 1350, 500], ['radar', 'رادار غربی', -1350, 450], ['radar', 'رادار شمالی', 150, -1250],
    ['sam', 'پدافند موشکی', 1050, 1150], ['sam', 'پدافند موشکی', -1100, 1100], ['sam', 'پدافند موشکی', 1250, -950], ['sam', 'پدافند موشکی', -1200, -950], ['sam', 'پدافند موشکی', 230, 1500], ['sam', 'پدافند موشکی', 1500, -250],
    ['aaa', 'توپ ضدهوایی', 75, 830], ['aaa', 'توپ ضدهوایی', 960, 60], ['aaa', 'توپ ضدهوایی', -960, 0], ['aaa', 'توپ ضدهوایی', 420, -830], ['aaa', 'توپ ضدهوایی', -420, -830], ['aaa', 'توپ ضدهوایی', -560, 830],
  ],
};
const DIM = { radar: [15, 13, 12], sam: [14, 6, 14], aaa: [9, 5, 9] };
const POOL = [['کارگاه مونتاژ', 'saw', 150, 24, 80], ['ساختمان کنترل', 'office', 92, 34, 60], ['انبار تجهیزات', 'vault', 130, 22, 80], ['نیروگاه برق', 'power', 54, 30, 60], ['مخازن سوخت', 'tanks', 74, 16, 46],
  ['واحد خنک‌کننده', 'cooling', 72, 14, 26], ['آزمایشگاه', 'ell', 100, 26, 84], ['سیلوهای مواد', 'silo', 96, 34, 34], ['سولهٔ تعمیرات', 'vault', 104, 26, 66], ['ساختمان اداری', 'ell', 84, 32, 70]];
function randomLayout(seed) {
  const g = RNG(seed), nx = g.i(3, 5), nz = nx > 3 ? 3 : 4, cw = nx > 4 ? 350 : nx > 3 ? 400 : 440, cd = nz > 3 ? 330 : 380, w = nx * cw + 60, d = nz * cd + 60, cells = [];
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) cells.push([(i - (nx - 1) / 2) * cw, (j - (nz - 1) / 2) * cd]);
  const c = g.shuffle(cells), list = [], j = q => g.r(-q, q);
  for (let i = 0; i < 2; i++) { const p = c.pop(); list.push(['hall', `تالار زیرزمینی ${i ? '۲' : '۱'}`, p[0] + j(25), p[1] + j(20), g.r(170, 205), 9, g.r(135, 165), 'hall']); }
  for (const [name, st, W0, H, D] of g.shuffle(POOL).slice(0, 6)) { const p = c.pop(), k = ['power', 'tanks', 'cooling'].includes(st) ? 1 : g.r(.88, 1.2); list.push(['bld', name, p[0] + j(50), p[1] + j(45), W0 * k, H * (k > 1 ? g.r(1, 1.2) : 1), D * k, st]); }
  const a0 = g.r(0, 6.28), names = ['رادار نخست', 'رادار دوم', 'رادار سوم'];
  for (let i = 0; i < 3; i++) { const a = a0 + i * 2.094 + j(.35), r = g.r(1330, 1500); list.push(['radar', names[i], Math.cos(a) * r, Math.sin(a) * r]); }
  for (let i = 0; i < 6; i++) { const a = a0 + .52 + i * 1.0472 + j(.15), r = g.r(1420, 1620); list.push(['sam', 'پدافند موشکی', Math.cos(a) * r, Math.sin(a) * r]); }
  for (let i = 0; i < 6; i++) { const a = a0 + i * 1.0472 + j(.22), k = 1 / Math.max(Math.abs(Math.cos(a)) / (w / 2 + 75), Math.abs(Math.sin(a)) / (d / 2 + 75)); list.push(['aaa', 'توپ ضدهوایی', Math.sin(a) > 0 && Math.abs(Math.cos(a) * k) < 60 ? 75 : Math.cos(a) * k, Math.sin(a) * k]); }
  // سایت‌های بیرونی باید از هم و از دیوار فاصله داشته باشند
  const out = list.filter(t => t[0] !== 'bld' && t[0] !== 'hall');
  for (let n = 0; n < 60; n++) for (const p of out) { for (const q of out) if (p !== q) { const e = Math.hypot(p[2] - q[2], p[3] - q[3]) || 1; if (e < 170) { p[2] += (p[2] - q[2]) / e * 20; p[3] += (p[3] - q[3]) / e * 20; } } if (Math.abs(p[2]) < w / 2 + 50 && Math.abs(p[3]) < d / 2 + 50) { p[2] *= 1.05; p[3] *= 1.05; } if (Math.abs(p[2]) < 40 && p[3] > 0) p[2] += 20; const r = Math.hypot(p[2], p[3]); if (r > 1650) { p[2] *= 1650 / r; p[3] *= 1650 / r; } }
  const mid = (n, s) => Array.from({ length: n - 1 }, (_, i) => (i + 1 - n / 2) * s);
  return { w, d, rx: mid(nx, cw), rz: mid(nz, cd), list };
}

function uploadStatic() { // چیزهایی که به نقشه وابسته نیستند
  for (const k in MODELS) W.meshes[k] = upload(MODELS[k]());
  W.meshes.samL = W.meshes.samM = upload(buildMissile([.85, .82, .74], 7, .32));
  buildDefence(); uploadArms(); const g = RNG(5); W.chunks = [0, 1, 2, 3].map(() => upload(buildChunk(g))); W.craters = [0, 1, 2].map(() => upload(buildCrater(g)));
  uploadProps(); uploadPeople(); for (const p of [...PLANES, ...IRAN, ...EXTRA]) if (p.build) { const c = p.build(); W.planes[p.id] = { frag: fragJet(c), pit: pitOf(c), ...packDecals(c.decals), body: upload(c.body), glass: c.glass.v.length ? upload(c.glass) : null, parts: c.parts.map(q => ({ ...q, mesh: upload(q.mesh) })), gear: c.gear.map(q => ({ ...q, mesh: upload(q.mesh) })) }; }
}
function buildWorld(seed = 0) {
  if (!W.meshes.ring) uploadStatic();
  for (const m of W.own) freeMesh(m);
  W.own = []; const keep = m => { m = upload(m); W.own.push(m); return m; }, g = RNG(seed + 11), L = W.layout = seed ? randomLayout(seed) : FIXED; W.seed = seed;
  buildHeights(seed);

  const pal = [[[.70, .605, .475], [.475, .415, .36]], [[.71, .575, .45], [.48, .375, .32]], [[.70, .63, .51], [.45, .41, .37]]][seed ? g.i(0, 2) : 0];
  W.terrain = upload(...buildTerrain(pal)); W.own.push(W.terrain); W.water = keep(buildLake());

  // صخره‌ها خوشه‌ای و بیشتر پای شیب‌ها، بوته‌ها در دشت
  const s = new Mesh(MAT.rock), rockC = pal[1].map(c => c * 1.12);
  for (let i = 0; i < 620; i++) {
    const a = g.r(0, 6.283), d = 1750 + Math.sqrt(g()) * 8800, X = Math.cos(a) * d, Z = Math.sin(a) * d, steep = 1 - (HG = COARSE, groundNormal(X, Z)[1]); HG = FINE; if (steep < .02 && g() < .72 || saltK(X, Z) > .1) continue;
    for (let k = 0, n = g.i(1, 5); k < n; k++) { const x = X + g.r(-45, 45), z = Z + g.r(-45, 45), r = k ? g.r(1.5, 5) : g.r(4, steep > .06 ? 19 : 9); if (!onWater(x, z) && Math.abs(x) > 30) addRock(s, x, groundAt(x, z) + r * .1, z, r, g, V.mul(redK(x, z) + kalK(x, z) > .5 ? [.60, .33, .21] : rockC, g.r(.85, 1.15)), r > 5); }
  }
  const sc = cellSort(s); W.scatter = keep(sc.data); W.cells = sc.cells;

  const rd = new Mesh(MAT.ground), asph = [.36, .34, .32], strip = (x, z, w, d, c = asph, y = 1.5) => rd.quad([x - w / 2, y, z + d / 2], [x + w / 2, y, z + d / 2], [x + w / 2, y, z - d / 2], [x - w / 2, y, z - d / 2], c);
  strip(0, 0, L.w, L.d, [.64, .565, .455], .5); rd.as(MAT.asphalt); for (const x of L.rx) strip(x, 0, 18, L.d - 40); for (const z of L.rz) strip(0, z, L.w - 40, 18, asph, 1.7);
  for (let z = L.d / 2 - 20; z < 11500; z += 50) {
    const a = Math.max(bedAt(0, z), 0) + 1.8, b = Math.max(bedAt(0, z + 50), 0) + 1.8; rd.quad([-9, a, z], [9, a, z], [9, b, z + 50], [-9, b, z + 50], asph);
    rd.quad([-.4, a + .15, z], [.4, a + .15, z], [.4, lerp(a, b, .4) + .15, z + 20], [-.4, lerp(a, b, .4) + .15, z + 20], [.85, .8, .65]);
  }
  W.roads = keep(faceUp(rd)); W.lowV = lowPave(rd.v, true);

  const wl = siteWall(L), X = L.w / 2, Z = L.d / 2;
  for (const z of L.rz.concat(L.rz.length % 2 ? [] : [0])) for (let x = -X + 60; x < X - 20; x += 110) wl.box(x, 0, z + 13, .5, 11, .5, STEEL).box(x, 11, z + 11, 1, .5, 4, [2, 1.7, 1.1]);
  W.wall = keep(wl);

  // ساختمان‌های اصلی و ویرانهٔ هر کدام از پیش ساخته می‌شوند تا وسط بازی مکث نیفتد
  W.mesh = L.list.map(([kind, , , , w, h, d, st], i) => {
    const q = RNG(seed * 31 + i + 3), [a, b, c] = DIM[kind] || [w, h, d];
    if (kind === 'hall') return { m: keep(MODELS.hall(w, d)), ruin: keep(buildSink(w, d, 8, q)) };
    return { m: STYLES[st] ? keep(STYLES[st](w, h, d, q)) : W.meshes[st || kind], ruin: keep(buildRuin(a, b, c, q)) };
  });

  // ساختمان‌های فرعی، درخت، کامیون و خط لوله در جاهای خالی
  const m = new Mesh(), used = L.list.filter(t => t[4]).map(t => [t[2], t[3], t[4] / 2 + 14, t[6] / 2 + 14]);
  const free = (x, z, w, d) => Math.abs(x) + w / 2 < X - 14 && Math.abs(z) + d / 2 < Z - 14 && !L.rx.some(q => Math.abs(q - x) < w / 2 + 16) && !L.rz.some(q => Math.abs(q - z) < d / 2 + 20) && !used.some(u => Math.abs(u[0] - x) < u[2] + w / 2 && Math.abs(u[1] - z) < u[3] + d / 2);
  const shift = (sub, x, z, a = 0) => { const c = Math.cos(a), s = Math.sin(a); for (let i = 0; i < sub.v.length; i += 9) { const v = sub.v; m.v.push(v[i] * c + v[i + 2] * s + x, v[i + 1], -v[i] * s + v[i + 2] * c + z, v[i + 3] * c + v[i + 5] * s, v[i + 4], -v[i + 3] * s + v[i + 5] * c, v[i + 6], v[i + 7], v[i + 8]); } };
  for (let i = 0, n = 0; i < 2600 && n < 84; i++) {
    const w = g.r(18, 48), h = g.r(6, 14), d = g.r(14, 34), x = g.r(-X, X), z = g.r(-Z, Z); if (!free(x, z, w, d)) continue; n++; used.push([x, z, w / 2 + 9, d / 2 + 9]);
    const t = g(); shift(STYLES[t < .2 ? 'vault' : t < .32 ? 'saw' : 'shed'](w, h, d, g), x, z);
  }
  m.as(MAT.paint); const pipe = (a, b) => { // خط لولهٔ پایه‌دار با مسیر L شکل
    const go = (x0, z0, x1, z1) => { const l = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(l / 18)), al = Math.abs(x1 - x0) > Math.abs(z1 - z0); if (l < 8) return; for (let k = 0; k < 3; k++) { const c = [[.62, .60, .56], [.55, .42, .32], [.50, .55, .57]][k]; al ? m.box((x0 + x1) / 2, 7.2, z0 + k * 1.3, l, .9, .9, c) : m.box(x0 + k * 1.3, 7.2, (z0 + z1) / 2, .9, .9, l, c); } for (let i = 0; i <= n; i++) { const x = lerp(x0, x1, i / n), z = lerp(z0, z1, i / n); m.box(x, 0, z, .6, 7.2, .6, STEEL).box(x + (al ? 0 : 1.3), 6.6, z + (al ? 1.3 : 0), al ? .5 : 4, .6, al ? 4 : .5, STEEL); } };
    go(a[2], a[3], b[2], a[3]); go(b[2], a[3], b[2], b[3]);
  };
  const B = L.list.filter(t => t[0] === 'bld'); for (let i = 0; i < 3; i++) pipe(B[i], B[i + 3]);
  const sh = cellSort(m, 360); W.sheds = keep(sh.data); W.shedData = sh.data; SOLID.key = ''; W.shedCells = sh.cells; populate(L, seed, free, used, X, Z, keep);
}
const HP = { bld: 160, hall: 200, radar: 100, sam: 105, aaa: 75 }, PTS = { bld: 500, hall: 2000, radar: 400, sam: 300, aaa: 150, air: 400 };
function resetTargets() {
  W.targets = W.layout.list.map(([kind, name, x, z, w, h, d], i) => {
    const D = DIM[kind] || [w, h, d];
    return { kind, name, pos: [x, D[1] / 2, z], half: V.mul(D, .5), hp: HP[kind], max: HP[kind], mesh: W.mesh[i].m, ruin: W.mesh[i].ruin, alive: true, cd: rnd(3, 7), lock: 0, spin: rnd(6), yaw: 0, vel: [0, 0, 0] };
  }); adInit(W.targets);
}
