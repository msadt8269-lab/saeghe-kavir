'use strict';
/* دریای باز: نقشهٔ دوم بازی. خشکی کنار گذاشته می‌شود (نه پاک)، یک صفحهٔ آب بزرگ و ناو «کالدر بی» جایش می‌آید و بعد از مرحله همه‌چیز برمی‌گردد.
   ناو رو به شمال (منفی Z) است: u به راست، v به جلو، پس نقطهٔ جهان [u, y, -v] است. */
const DECK = 20, HULL = [[-26, -166], [26, -166], [30, -150], [37, -100], [38, 40], [34, 84], [24, 122], [19, 160], [14, 166], [-14, 166], [-19, 160], [-20, 122], [-34, 92], [-46, 72], [-46, 18], [-41, -10], [-39, -90], [-31, -120]];
const inDeck = (u, v) => { let c = false; for (let i = 0, j = HULL.length - 1; i < HULL.length; j = i++) { const a = HULL[i], b = HULL[j]; if (a[1] > v !== b[1] > v && u < (b[0] - a[0]) * (v - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
function onDeck(x, z) { return x > -47 && x < 39 && z > -167 && z < 167 && inDeck(x, -z); }
const deckP = (u, v, h = 0) => [u, DECK + h, -v];
// باند زاویه‌دار: a فاصله از پاشنه در طول باند، b فاصله از خط وسط
const STRIP = { s: [4, -162], d: [-.1564, .9877], L: 225, w: 13, yaw: .157, wires: [46, 58, 70, 82] };
const stripP = (a, b = 0, h = 0) => { const { s, d } = STRIP; return deckP(s[0] + d[0] * a + d[1] * b, s[1] + d[1] * a - d[0] * b, h); }, stripUV = p => { const { s, d } = STRIP, u = p[0] - s[0], v = -p[2] - s[1]; return [u * d[0] + v * d[1], u * d[1] - v * d[0]]; };
const CAT = { u: 11, v0: 62, v1: 160 }, ISLE = { u0: 25, u1: 37, v0: -34, v1: 8, top: 47 };
function buildShip() {
  const m = new Mesh(MAT.deck), G1 = [.265, .305, .345], G2 = [.215, .25, .285], DK = [.30, .31, .325], WHT = [.80, .80, .76], YL = [.80, .58, .10], RD = [.55, .08, .06], y = DECK;
  const flat4 = (a, b, c, d, col) => { const n = V.cross(V.sub(b, a), V.sub(c, a)); n[1] >= 0 ? m.quad(a, b, c, d, col) : m.quad(d, c, b, a, col); }, out4 = (a, b, c, d, col, o) => V.dot(V.cross(V.sub(b, a), V.sub(c, a)), o) >= 0 ? m.quad(a, b, c, d, col) : m.quad(d, c, b, a, col);
  for (let v = -166; v < 166; v += 8) for (let u = -48; u < 40; u += 8) { // عرشه خانه‌خانه تا رنگش یکدست نباشد
    const q = [[u, v], [u + 8, v], [u + 8, v + 8], [u, v + 8]]; if (q.every(p => inDeck(...p))) { const k = .88 + .24 * hash(u + 99, v + 300); flat4(...q.map(p => [p[0], y, -p[1]]), V.mul(DK, k)); }
  }
  for (let i = 0; i < HULL.length; i++) { const a = HULL[i], b = HULL[(i + 1) % HULL.length], c = [0, 0]; const A = [a[0], y - .06, -a[1]], B = [b[0], y - .06, -b[1]], O = [c[0], y - .06, -clamp((a[1] + b[1]) / 2, -140, 140)]; const n = V.cross(V.sub(B, A), V.sub(O, A)); n[1] >= 0 ? m.tri(A, B, O, DK) : m.tri(B, A, O, DK); }
  for (let v = -140; v < 140; v += 20) { const e = [0, y - .07, -v], w = 14; flat4([-w, y - .07, -v], [w, y - .07, -v], [w, y - .07, -v - 20], [-w, y - .07, -v - 20], DK); }
  // بدنه: لبهٔ عرشه، برگشت به تو، و پایین تا زیر آب
  m.as(MAT.steel); const hw = v => 20 * (v > 40 ? Math.sqrt(Math.max(.02, 1 - ((v - 40) / 128) ** 2)) : 1) * (v < -140 ? .92 : 1), fine = []; for (let i = 0; i < HULL.length; i++) { const a = HULL[i], b = HULL[(i + 1) % HULL.length], n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 12)); for (let k = 0; k < n; k++) fine.push([lerp(a[0], b[0], k / n), lerp(a[1], b[1], k / n)]); }
  const ring = (y1, k, kv) => fine.map(([u, v]) => { const V1 = v * kv, side = Math.abs(v) > 164 ? u / 26 : Math.sign(u); return [lerp(u, clamp(side, -1, 1) * hw(V1), k), y1, -V1]; }), RG = [ring(y, 0, 1), ring(y - 2.6, 0, 1), ring(y - 6.5, .8, .985), ring(y - 8, 1, .98), ring(1.2, 1.0, .955), ring(-4, 1.0, .945)];
  for (let r = 0; r < RG.length - 1; r++) for (let i = 0; i < fine.length; i++) { const j = (i + 1) % fine.length, a = RG[r][i], b = RG[r][j], c = RG[r + 1][j], d = RG[r + 1][i], o = [a[0] + b[0], r === 1 || r === 2 ? -18 : 0, Math.abs(a[2]) > 120 ? (a[2] + b[2]) * .5 : 0]; out4(a, b, c, d, r === 4 ? [.16, .07, .06] : r === 1 ? G2 : V.mul(G1, .92 + .12 * hash(i, r)), o); }
  m.as(MAT.plain); for (const [u, v, w] of [[38, -60, 26], [38, 24, 26], [37.4, -120, 22]]) m.box(u - .6, 6, -v, 1.8, 9, w, [.05, .055, .06]); for (const v of [-20, 40]) m.box(-20.2, 6.5, -v, .8, 6, 20, [.05, .055, .06]); // درِ آشیانه‌ها
  // خط‌کشی، سیم‌ها و منجنیق
  m.as(MAT.deck); const st = (a0, a1, b0, b1, c, h = .05) => flat4(stripP(a0, b0, h), stripP(a0, b1, h), stripP(a1, b1, h), stripP(a1, b0, h), c), rc = (u0, u1, v0, v1, c, h = .05) => flat4(deckP(u0, v0, h), deckP(u1, v0, h), deckP(u1, v1, h), deckP(u0, v1, h), c);
  st(2, 222, -13, -12.3, WHT); st(2, 222, 12.3, 13, WHT); for (let a = 6; a < 220; a += 14) st(a, a + 9, -.45, .45, YL); st(0, 3, -13, 13, WHT); for (let i = 0; i < 9; i++) st(.2, 2.8, -12 + i * 2.8, -10.6 + i * 2.8, RD, .07);
  for (const u of [CAT.u, -9]) { rc(u - .55, u + .55, CAT.v0 - 4, CAT.v1 + 3, [.045, .045, .05]); rc(u - .1, u + .1, CAT.v0 - 4, CAT.v1 + 3, [.01, .01, .01], .07); for (const s of [-1, 1]) rc(u + s * 1.5 - .12, u + s * 1.5 + .12, CAT.v0, CAT.v1, WHT); }
  for (let v = -150; v < 60; v += 12) rc(19.6, 20, v, v + 7, RD); for (const v of [-108, -72, 20]) for (const s of [0, 1]) { rc(24, 37, v + s * 24, v + s * 24 + .35, [.35, .33, .12]); }
  m.as(MAT.steel); for (const a of STRIP.wires) { m.beam(stripP(a, -14.5, .14), stripP(a, 14.5, .14), .09, [.32, .31, .29]); for (const s of [-1, 1]) m.box(...stripP(a, s * 15, 0), .9, .35, .9, STEEL); }
  { const J = CAT.v0 - 15; m.as(MAT.steel); for (const u of [CAT.u, -9]) { const a = deckP(u - 5, J, .1), b = deckP(u + 5, J, .1), c = deckP(u + 5, J - 3, 3.3), d = deckP(u - 5, J - 3, 3.3); m.quad(a, b, c, d, [.36, .34, .31]); m.quad(d, c, b, a, [.24, .24, .24]); for (const s of [-3.5, 0, 3.5]) m.beam(deckP(u + s, J - 4.4, 0), deckP(u + s, J - 2.6, 2.8), .24, STEEL); } } // سپر آتش موتور
  // شمارهٔ دماغه: ۴۱
  { const S = [[-14, 128, [[0, 0, .9, 5]]]], bar = (u, v, w, l) => rc(u, u + w, v, v + l, WHT, .06); bar(-6, 144, 1.1, 10); bar(-10, 148, 5.1, 1.1); bar(-10, 148, 1.1, 6); bar(-2, 144, 1.1, 10); }
  // برج: پلکانی با پنجره، دکل و رادار
  m.as(MAT.steel); const I = ISLE, cu = (I.u0 + I.u1) / 2, cv = (I.v0 + I.v1) / 2, bx = (u0, u1, v0, v1, y0, y1, c = G1) => m.box((u0 + u1) / 2, y + y0, -(v0 + v1) / 2, u1 - u0, y1 - y0, v1 - v0, c), win = (u0, u1, v0, v1, y0, y1) => { m.as(MAT.glass); bx(u0, u1, v0, v1, y0, y1, [.05, .08, .10]); m.as(MAT.steel); };
  bx(I.u0, I.u1, I.v0, I.v1, 0, 11); bx(I.u0 - .6, I.u1 + .4, I.v0 + 2, I.v1 - 1, 11, 11.5, G2); bx(I.u0 + 1, I.u1 - 1, I.v0 + 4, I.v1 - 3, 11.5, 15.5); bx(I.u0 - 1.6, I.u1, I.v0 + 8, I.v1 - 2, 15.5, 16, G2); bx(I.u0 + .4, I.u1 - 1, I.v0 + 12, I.v1 - 4, 16, 20); win(I.u0 + .25, I.u1 - .85, I.v0 + 11.8, I.v1 - 3.8, 17.4, 19); bx(I.u0 - .4, I.u1 - .4, I.v0 + 11, I.v1 - 3, 20, 20.5, G2); bx(I.u0 + 2, I.u1 - 3, I.v0 + 14, I.v1 - 10, 20.5, 24); win(I.u0 + 1.85, I.u1 - 2.85, I.v0 + 13.8, I.v1 - 9.8, 21.6, 23.2); bx(I.u0 + 1.4, I.u1 - 2.4, I.v0 + 13, I.v1 - 9, 24, 24.4, G2);
  for (let i = 0; i < 9; i++) { win(I.u0 - .05, I.u0 + .1, I.v0 + 3 + i * 4.3, I.v0 + 3.9 + i * 4.3, 7.4, 8.4); m.box(I.u0 - .15, y, -(I.v0 + 5 + i * 4.3), .3, i % 3 ? 2.2 : 0.01, .9, G2); }
  { const u = cu + 1, v = I.v0 + 17; m.as(MAT.steel); for (const [a, b] of [[-1.6, -1.6], [1.6, -1.6], [0, 1.8]]) m.beam(deckP(u + a, v + b, 24.4), deckP(u, v, 41), .34, STEEL); for (const h of [28, 32, 36]) m.box(u, y + h, -v, 6.4 - (h - 28) * .3, .3, .3, STEEL).box(u, y + h, -v, .3, .3, 5, STEEL); m.box(u, y + 41, -v, .5, 6, .5, STEEL); m.as(MAT.steel); m.cyl(u, y + 37.5, -v - 2.2, .9, 1.6, [.78, .79, .78]); m.cyl(cu - 1, y + 24.4, -(I.v1 - 14), 1.7, 2.6, [.76, .77, .76], 1.2); m.box(cu + 1, y + 15.5, -(I.v0 + 7), 6, 7, 1, G2); }
  { const f = I.u0 - .04, d = (z, y0, h, w) => m.box(f, y + y0, -z, .1, h, w, WHT); m.as(MAT.steel); d(-19, 2.4, 4, .7); d(-17.6, 4.2, .7, 3.4); d(-16.2, 4.2, 2.2, .7); d(-22.6, 2.4, 4, .7); } // شماره روی برج
  m.as(MAT.steel); { const a = I.u0 - 4.6, v0 = -14, v1 = -2; m.box((a + I.u0) / 2, y + 11.2, -(v0 + v1) / 2, 4.6, .3, v1 - v0, G2); for (const h of [.55, 1.1]) { m.beam(deckP(a, v0, 11.5 + h), deckP(a, v1, 11.5 + h), .06, STEEL); for (const v of [v0, v1]) m.beam(deckP(a, v, 11.5 + h), deckP(I.u0, v, 11.5 + h), .06, STEEL); } for (let v = v0; v <= v1; v += 2) m.beam(deckP(a, v, 11.4), deckP(a, v, 12.6), .07, STEEL); } // ایوان پل فرماندهی
  // تجهیزات عرشه: تراکتور، گاری بمب، جعبه‌ها
  const g = RNG(41); m.as(MAT.steel); for (const [u, v] of [[22, -52], [23, 16], [22.5, -96], [-28, -96]]) { m.box(u, y + .35, -v, 1.7, .8, 3.2, YL).box(u, y + 1.15, -v + .6, 1.3, .5, 1, [.2, .2, .2]); m.as(MAT.plain); for (const s of [-1, 1]) for (const w of [-1, 1]) m.box(u + s * .8, y, -v + w * 1.05, .35, .7, .7, [.03, .03, .03]); m.as(MAT.steel); }
  for (let i = 0; i < 12; i++) m.box(34 + g.r(-1.2, 1.2), y, -(18 + i * 4.6), g.r(1, 2), g.r(.7, 1.5), g.r(1.2, 2.4), i % 3 ? G2 : [.42, .40, .30]);
  { const [x, , z] = stripP(100, -23.5); m.as(MAT.steel).box(x, y + .4, z, 1.4, 3.4, 5.4, STEEL); m.as(MAT.glass); for (let i = 0; i < 5; i++) m.box(x + .1, y + .9 + i * .52, z + 2.75, .7, .4, .12, i === 2 ? [2.4, 1.7, .5] : [.4, .28, .1]); for (const s of [-1, 1]) for (let k = 0; k < 4; k++) m.box(x + s * (1 + k * .55), y + 1.95, z + 2.75, .4, .35, .12, [.2, 1.5, .4]); } // چراغ فرود
  return m;
}
// صفحهٔ آب: خانه‌های ریز دور ناو و درشت تا افق
function buildSeaMesh() {
  const L = []; let x = 0, s = 24; while (x < 1300) { L.push(x); x += s; } while (x < 33000) { L.push(x); s *= 1.19; x += s; } L.push(34000); const A = [...L.slice(1).reverse().map(v => -v), ...L], n = A.length, o = new Float32Array((n - 1) * (n - 1) * 54); let k = 0;
  const put = (i, j) => { o[k++] = A[i]; o[k++] = 0; o[k++] = A[j]; o[k++] = 0; o[k++] = 1; o[k++] = 0; o[k++] = 60; k += 2; }; for (let j = 0; j < n - 1; j++) for (let i = 0; i < n - 1; i++) { put(i, j); put(i, j + 1); put(i + 1, j + 1); put(i, j); put(i + 1, j + 1); put(i + 1, j); } return o;
}
const PARKED = [['f18', 30, 62, 2.5], ['f18', 30.5, 80, 2.4], ['f35', 28, 98, 2.3], ['f18', -29, -140, 1.0], ['f18', -31, -118, 1.0], ['f18', 31, -58, -2.3], ['f18', 31, -78, -2.3], ['f35', 30.5, -98, -2.3], ['f18', 25, -124, -2.2]];
function seaOn() {
  if (SEA) return; W.meshes.ship ||= upload(buildShip()); W.meshes.sea ||= upload(buildSeaMesh());
  const s = { hm: HM.slice(), lake, water: W.water, jets: W.jets }; HM.fill(-60); HG = COARSE; SEA = s; lake = { x: 0, z: 0, rx: 1e6, rz: 1e6, y: 0, ph: 0 }; W.water = W.meshes.sea; ripples = []; craters = [];
  W.jets = PARKED.map(([id, u, v, yaw]) => { const a = axes(yaw, 0), spec = byId(id, PLANES), p = deckP(u, v, GEARH), mat = M4.basis(p, a.r, a.u, a.f); return { id, pos: p, spec, mat, parts: craftParts(mat, { spec, gear: 1, bay: 0, load: {}, mach: 0 }, true) }; }); resetTargets();
}
function seaOff() { if (!SEA) return; const s = SEA; SEA = null; HM.set(s.hm); HG = FINE; lake = s.lake; W.water = s.water; W.jets = s.jets; ripples = []; fires = []; resetTargets(); }
const GEARH = 2.55; // بلندی مرکز F/A-18 از زمین وقتی روی چرخ ایستاده
{ const R_ = resetTargets; resetTargets = () => { if (SEA) W.targets = []; else R_(); }; }
// ---------- چیزهای ساکن صحنه ----------
const ROOMS = {}, ROOMAT = [-9000, 3200, -9000]; // اتاق‌های کات‌سین دور از نقشه
function sceneProps(list) {
  if (SEA) { list.push([W.meshes.ship, IDENT, [1, 1, 1], 190]); const a = axes(waterT * 1.1, 0); list.push([W.meshes.dish, M4.basis(deckP(ISLE.u0 + 7, ISLE.v0 + 17, 32.5), a.r, a.u, a.f), [1, 1, 1], 12]); if (Math.random() < .5) seaFoam(); }
  const s = cine && cine.list[cine.i]; if (s && s.room) list.push([roomMesh(s.room), M4.basis(ROOMAT, [1, 0, 0], [0, 1, 0], [0, 0, -1]), [1, 1, 1], 30]);
}
const roomMesh = k => ROOMS[k] ||= upload(ROOMB[k]()), roomP = (x, y, z) => [ROOMAT[0] + x, ROOMAT[1] + y, ROOMAT[2] + z];
function seaFoam() { if (V.dist(camP, [0, 0, 0]) > 2600) return; const s = Math.random() < .5 ? -1 : 1, b = Math.random() < .5; b ? puff([s * rnd(3, 7), 1, -158 + rnd(8)], [s * rnd(4, 9), rnd(1, 4), rnd(6, 14)], rnd(1.5, 3), 2, 9, [.86, .90, .92], { a: .5, g: 6, drag: .5 }) : puff([rnd(-16, 16), .6, 160 + rnd(12)], [rnd(-2, 2), rnd(.2, 1), rnd(8, 16)], rnd(5, 9), 4, 16, [.84, .89, .91], { a: .3, drag: .25 }); }
// ---------- منجنیق و فرود روی ناو ----------
// s.cat: 0 روی منجنیق، 1 در حال پرتاب، 2 از عرشه جدا شد
function catStart(s) {
  putMe(deckP(CAT.u, CAT.v0, GEARH), 0, 0, P.load); P.thr = P.spool = .35; P.rth = .35; P.gear = 1; P.gearDown = true; P.flap = P.fl = 1; s.cat = 0; s.cx = 0; s.cv = 0; s.land = true; s.hold = 1;
  P.rail = (c, dt, k) => {
    if (s.cat === 0) { if (k.want === undefined) c.thr = clamp(c.thr + k.thr * dt * .8, 0, 1); c.rth = c.thr; c.spool = lerp(c.spool, c.thr, 1 - Math.exp(-dt * 3)); c.speed = 0; c.vel = [0, 0, 0]; c.agl = GEARH; G.shake = Math.max(G.shake, c.thr > .8 ? .12 : .03); if (Math.random() < dt * 22) puff(deckP(CAT.u + rnd(-.6, .6), CAT.v0 + rnd(-2, 30), .1), [rnd(-1, 1), rnd(.5, 2), rnd(1, 4)], rnd(1.4, 3), .8, 5, [.9, .92, .93], { a: .32 }); if ((IN.keys.has('Space') || IN.keys.has('Enter') || s.go) && c.thr > .92) { s.cat = 1; c.rth = 1; SND.burst(.9, 700, 90, .7); G.shake = 1; } return null; }
    s.cv += 34 * dt; s.cx += s.cv * dt; const v = CAT.v0 + s.cx; G.shake = Math.max(G.shake, .5); if (Math.random() < dt * 60) puff(deckP(CAT.u, v - 6, .2), [rnd(-3, 3), rnd(1, 3), rnd(2, 8)], rnd(1.5, 3), 1, 7, [.9, .92, .93], { a: .4 });
    if (v > CAT.v1 + 5) { s.cat = 2; s.ct = G.t; deckOff(c, s.cv, 0); return null; } return deckP(CAT.u, v, GEARH);
  };
}
function deckOff(c, v, yaw) { // از عرشه رها شد: از اینجا فیزیک پرواز کار می‌کند
  c.rail = null; c.yaw = yaw; c.pitch = .09; c.bank = 0; c.w = null; c.speed = v; c.ax = axes(yaw, .09); c.vel = V.mul(c.ax.f, v); c.thr = c.spool = 1; c.n = 1; c.nv = 0; c.safe = 3; const s = G.story; s.hold = 0; setAim(axes(yaw, .16).f);
}
function deckGates(s) { s.gates = [3300, 2300, 1400, 700].map((d, i) => ({ p: glideP(d), r: [230, 170, 120, 85][i], yaw: STRIP.yaw })); s.gi = 0; }
const TOUCH = 56, glideP = d => { const p = stripP(TOUCH - d); p[1] = DECK + GEARH + d * .07; return p; };
// برمی‌گرداند: '' ادامه، 'trap' سیم گرفت، 'bolt' رد شد
function deckLanding(s, dt) {
  const [a, b] = stripUV(P.pos), d = TOUCH - a, h = P.pos[1] - DECK, want = GEARH + d * .07, al = Math.abs(wrap(P.yaw - STRIP.yaw)), g = gateStep(s); if (g < 0) s.gi++;
  if (d > 300) while (s.gi < s.gates.length && d < [3300, 2300, 1400, 700][s.gi] - 80) s.gi++; else s.gi = s.gates.length;
  const near = d < 3600 && d > -60 && Math.abs(b) < 420 && al < .8 && h < 420; if (near && !s.appr) { s.appr = 1; P.gearDown = true; P.flap = 1; SND.burst(.5, 260, 60, .4); } if (!near && s.appr && !P.rail && (d < -200 || d > 4200 || al > 1.4)) { s.appr = 0; s.land = false; P.gearDown = false; P.flap = 0; }
  s.land = s.appr && d < 1500; s.auto = s.appr ? k => k.thr ? undefined : 76 : null; s.ball = s.appr && d > 0 ? { v: clamp(Math.atan2(h - want, Math.max(d, 60)) / .022, -1, 1), b, d } : null; if (P.rail) return '';
  s.gerr = s.appr && d > 0 ? want - h : null;
  const sink = -P.vel[1], S0 = lvl(11, 9, 7.5);
  if (onDeck(P.pos[0], P.pos[2]) && h < GEARH + .55) {
    if (Math.abs(b) > lvl(13, 11, 9) || a < 2 || a > STRIP.L) { kill(P, 'بیرون از باند به عرشه خوردی'); return ''; } if (sink > S0) { kill(P, 'محکم به عرشه خوردی'); return ''; } if (al > .36 || Math.abs(P.bank) > .5) { kill(P, 'کج به عرشه خوردی'); return ''; }
    SND.burst(.5, 900, 120, .5); for (let i = 0; i < 12; i++) puff(V.add(P.pos, [rnd(-3, 3), -2.2, rnd(-3, 3)]), V.add(V.mul(P.vel, .2), rand3(), 4), rnd(.8, 1.6), 1, 5, [.8, .8, .78], { a: .4, drag: 1.5 }); let q = a, w = b, v = P.speed; const wire = STRIP.wires.findIndex(x => a < x + 3), H0 = h;
    if (wire >= 0) { s.trap = { wire: wire + 1, sink: Math.max(0, sink), b: Math.abs(b) }; s.rolled = 1; s.ball = null; s.auto = null; G.shake = 1; SND.burst(.8, 500, 60, .6); let v0 = v, hh = H0; const dec = v * v / 2 / 88; P.rail = (c, dt) => { c.rth = 0; v = Math.max(0, v - dec * dt); q += v * dt; w = lerp(w, w * .9, dt); hh = lerp(hh, GEARH, 1 - Math.exp(-dt * 9)); s.rv = v; return stripP(q, w, hh); }; return 'trap'; }
    s.ball = null; P.rail = (c, dt) => { c.rth = 1; v = Math.min(86, v + 11 * dt); q += v * dt; if (q > STRIP.L + 8) { deckOff(c, Math.max(v, 74), STRIP.yaw); s.appr = 0; s.land = false; s.auto = null; c.gearDown = false; c.flap = 0; return null; } return stripP(q, w, GEARH); }; return 'bolt';
  }
  if (s.appr && d < -(STRIP.L - TOUCH) - 20 && h > 0) { s.appr = 0; s.land = false; s.auto = null; P.gearDown = false; P.flap = 0; return 'bolt'; } return '';
}
{ const F_ = fly; fly = (c, k, dt) => { const s = G.story; let brk = 0; if (c === P && s && s.appr && k.dir && G.mode === 'fly' && !c.rail) { const d = k.dir, e = d[1] + (s.gerr == null ? 0 : clamp(s.gerr * .0014, -.03, .03) * lvl(1, .7, .35)); s.al = clamp((s.al ?? c.aoa ?? 0) + (e - c.vel[1] / c.speed) * dt * .8, -.05, .32); k = { ...k, dir: V.norm([d[0], e + s.al, d[2]]) }; } /* کمک فرود: مسیر جت همان جایی می‌رود که نشانه نشان می‌دهد */ if (c === P && s && s.auto && G.mode === 'fly' && !c.rail) { const w = s.auto(k); if (w !== undefined) { k = { ...k, want: w }; if (c.speed > w + 1) brk = Math.min(c.speed - w, 12 * dt); } } F_(c, k, dt); if (brk && c.speed > 60) { const f = 1 - brk / c.speed; c.vel = V.mul(c.vel, f); c.speed *= f; } }; } // ترمز هوایی کمک‌خلبان
// گوی فرود: گوی وسط یعنی زاویه درست است
function ballHud(w, h) {
  const s = G.story, q = s && s.ball; if (!q || G.mode !== 'fly' || P.dead) return; const x = w / 2 - 190, y = h * .46, H = 74, c = Math.abs(q.v) < .3 ? C.good : Math.abs(q.v) < .7 ? C.sand : C.bad; box(x - 13, y - H - 12, 26, H * 2 + 24, 'rgba(8,12,16,.55)', 5); X.fillStyle = C.good; for (const e of [-1, 1]) X.fillRect(x + e * 27 - 9, y - 1.5, 18, 3); X.beginPath(); X.fillStyle = c; X.arc(x, y - q.v * H, 8, 0, 7); X.fill();
  txt(q.v > .4 ? 'بالایی' : q.v < -.4 ? 'پایینی' : 'زاویه خوب است', x, y + H + 32, 14, c, 'center', 800); if (Math.abs(q.b) > 7) txt(q.b > 0 ? 'کمی به چپ' : 'کمی به راست', x, y + H + 52, 14, C.sand, 'center', 700); const p = stripP(TOUCH), t = project(p, w, h); if (t.front) { X.strokeStyle = C.good; X.lineWidth = 2; X.beginPath(); X.arc(t.x, t.y, 12, 0, 7); X.stroke(); }
}
{ const H_ = drawHud; drawHud = (w, h) => { H_(w, h); ballHud(w, h); }; }
// ---------- تانکر سوخت‌رسان ----------
const SLOT = [0, -8.6, -52]; // جای گیرنده نسبت به تانکر: راست، بالا، جلو
function buildTanker() { const k = buildCargo(), m = k.body; m.as(MAT.plain); const A = [0, -1.2, 12], B = [0, -7.2, 41]; let p = A; for (let i = 1; i <= 14; i++) { const t = i / 14, q = [0, lerp(A[1], B[1], t) - 1.4 * Math.sin(t * 3.1416), lerp(A[2], B[2], t)]; m.beam(p, q, .13, [.06, .06, .065]); p = q; } m.cyl(0, 0, 0, .001, .001, [0, 0, 0]); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283, b = (i + 1) / 12 * 6.283, P1 = (t, r, z) => [Math.cos(t) * r, B[1] + Math.sin(t) * r, z]; m.quad(P1(a, .16, 41), P1(b, .16, 41), P1(b, .55, 42.2), P1(a, .55, 42.2), i % 2 ? [.85, .84, .80] : [.75, .20, .06]); m.quad(P1(a, .55, 42.2), P1(b, .55, 42.2), P1(b, .16, 41), P1(a, .16, 41), [.5, .5, .5]); } return k; }
const TANK = { ...CARGO, id: 'tank', name: 'تانکر', nick: 'سوخت‌رسان', build: buildTanker, vmax: 175 }; EXTRA.push(TANK); for (const T of [AERO, RCS, RADAR, ENG]) T.tank = T.qas; CAMO.tank = 7; CALL.tank = ['Texaco']; TNAME.tank = 'tanker'; LOADOUT.tank = [{}];
const slotOf = t => V.add(V.add(t.pos, t.ax.u, SLOT[1]), t.ax.f, SLOT[2]);
