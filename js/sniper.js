'use strict';
/* تک‌تیرانداز: در هر گروه هشت‌نفره یکی. M24 گلنگدنی برای آمریکا، SVD نیمه‌خودکار برای ایران.
   گلولهٔ بازیکن واقعاً پرواز می‌کند و افت دارد؛ نقطهٔ قرمز دوربین محل برخورد را در فاصلهٔ اندازه‌گیری‌شده نشان می‌دهد.
   v سرعت دهانه، bolt گلنگدن دستی، vk کند شدن در هر ثانیه. */
WPN.ussn = { name: 'M24', mag: 5, rof: 1.22, dmg: 1.7, sp: .012, kick: .014, imp: 1, s: .155, mz: .92, rl: 2.9, op: [6, 12], v: 850, vk: .55, bolt: true };
WPN.irsn = { name: 'SVD', mag: 10, rof: .42, dmg: 1.15, sp: .011, kick: .010, imp: .72, s: .155, mz: .86, rl: 2.5, op: [4, 8], v: 830, vk: .6 };
const isSn = m => m && m.role === 'sn', plainMan = m => !isSf(m) && !isSn(m) && !isMo(m), mySn = (d, o) => myMen(d, o).filter(isSn), manKind = m => isSf(m) ? 'sf' : isSn(m) ? 'sn' : isMo(m) ? 'mo' : 'man', layFlat = m => m.role === 'mg' || m.role === 'sn';
function pickSn(d, o, next) {
  const L = mySn(d, o); if (!L.length) return say('تک‌تیراندازی روی زمین نیست. با نیروی کمکی بعدی یکی می‌رسد.', 'bad'); const m = next(L); if (m.duel) endDuel(m.duel); d.dr = null; m.rest = 0;
  if (!(d.u && d.u.ref === m)) { setU(d, 'man', m); d.u.fp = !!d.fpv1; if (!d.snTold) { d.snTold = true; say('C: دراز کشیدن   |   کلیک راست: دوربین   |   Shift: حبس نفس', 'good'); } }
}
// ---------- گلوله ----------
let slugs = [];
const WIND = [0, 0, 0]; // باد آرام عوض می‌شود؛ روی گلوله اثر دارد
function windNow() { const a = Math.sin(G.t * .013) * 1.6 + Math.sin(G.t * .031 + 2) * .7, v = 3.2 + 2.2 * Math.sin(G.t * .047 + 1) + .5 * Math.sin(G.t * .6); WIND[0] = Math.cos(a) * v; WIND[2] = Math.sin(a) * v; return WIND; }
// لگد دوربین مثل فنر: می‌پرد، تصویر تاریک می‌شود و به همان نقطه برمی‌گردد
function scopeKick(u, m, W, op) { const k = W.imp * (m.low ? .55 : 1) * (u.ads > .6 ? op > 6 ? .55 : .9 : .7); u.vy = (u.vy || 0) + 1.05 * k; u.vx = (u.vx || 0) + rnd(-.32, .42) * k; G.shake = Math.max(G.shake, .22 * W.imp); }
function scopeSpring(u, dt) { const n = Math.max(1, Math.ceil(dt / .008)), h = dt / n; for (let i = 0; i < n; i++) { u.vy = (u.vy || 0) + (-105 * (u.sy || 0) - 15.5 * (u.vy || 0)) * h; u.vx = (u.vx || 0) + (-105 * (u.sx || 0) - 13 * (u.vx || 0)) * h; u.sy = (u.sy || 0) + u.vy * h; u.sx = (u.sx || 0) + u.vx * h; } }
// نقطهٔ برخورد: بعد از چند لحظه نشانه گرفتن، افت و باد را حساب می‌کند
function drawHold(cx, cy, R, u, W, px) {
  const w = windNow(), cr = V.dot(w, camR), l = u.rg; if (l > 20) { const D = dropAt(W, l), y = Math.atan(-D.y / l), x = Math.atan(cr * Math.max(0, D.t - l / W.v) / l); u.hy = lerp(u.hy ?? y * .4, y, .10); u.hx = lerp(u.hx ?? 0, x, .10); const X1 = cx + px(u.hx), Y1 = cy + px(u.hy), ok = Math.abs(u.hy - y) < .0002; X.globalAlpha = ok ? 1 : .55; X.lineWidth = 2; line(X1 - 12, Y1, X1 - 5, Y1); line(X1 + 5, Y1, X1 + 12, Y1); X.beginPath(); X.arc(X1, Y1, 2.6, 0, 6.3); X.fill(); X.globalAlpha = 1; }
  const y = cy - R * .60, k = clamp(cr / 6, -1, 1) * 34; X.lineWidth = 2; X.strokeStyle = X.fillStyle = '#ff6a50'; line(cx, y, cx + k, y); if (Math.abs(k) > 5) { const s = Math.sign(k); line(cx + k - s * 7, y - 5, cx + k, y, cx + k - s * 7, y + 5); } txt(`باد ${fa(Math.abs(cr))} متر بر ثانیه`, cx, y - 12, 13, '#ff6a50', 'center', 600);
}
function dropAt(W, l) { let x = 0, y = 0, t = 0, v = W.v, vy = 0; while (x < l && t < 3) { v *= 1 - W.vk * .01; vy -= 9.8 * .01; x += v * .01; y += vy * .01; t += .01; } return { y, t }; }
function sniperFire(m, u, W, g, f) { slugs.push({ p: camP.slice(), v: V.mul(f, W.v), W, team: m.team, m, t: 0, from: m.pos.slice(), first: true }); flash(g, f, fpOn(u) ? .8 : 1.3); SND.rifle(W); m.bt = W.bolt ? W.rof : 0; m.bs = false; const y = grd(m.pos) + .1; for (let i = 0; i < 5; i++) puff(V.add([m.pos[0], y, m.pos[2]], f, 1.2), [rnd(-2, 2), rnd(.3, 1), rnd(-2, 2)], rnd(.6, 1.1), .1, 1.1, [.66, .56, .43], { a: m.low ? .35 : .12, drag: 2 }); }
function slugStep(dt) {
  const wd = windNow(); for (const s of slugs) { s.t += dt; if (s.fake) { fakeStep(s, dt); continue; } s.v = V.add(V.mul(s.v, 1 - s.W.vk * dt), wd, s.W.vk * dt); s.v[1] -= 9.8 * dt; const l = V.len(s.v) * dt, f = V.norm(s.v), q = rayHit(s.p, f, s.first ? .45 : 0, l, s.team); s.first = false; if (V.dist(s.p, camP) > 25) for (let i = 0; i < 3; i++) puff(V.add(s.p, f, l * i / 3), [wd[0] * .3, .15, wd[2] * .3], .55, .04, .34, [.92, .92, .92], { a: .12 });
    if (q.kind === 'sky') { s.p = V.add(s.p, f, l); if (s.t > 2.6) s.gone = true; continue; } s.gone = true; hitFx(q, f); const u = G.pilot && G.pilot.u; if (u) { bulletHit(q, s.W.dmg * (s.pen ? .6 : 1), s.team, s.from); if (q.kind === 'man') { SND.one(10, .5 / (1 + V.dist(q.p, camP) / 300), { late: V.dist(q.p, camP) / 340 }); if (!s.pen) { s.pen = true; s.gone = false; s.p = V.add(q.p, f, .9); s.v = V.mul(s.v, .62); } } if (q.kind === 'man' && q.ref.hp <= 0) { const k = V.dist(q.p, s.from); say(`${q.head ? 'تیر به سر' : 'هدف افتاد'}؛ ${fa(k)} متر`, 'good'); if (q.head) award(30, true, 'تیر به سر'); } } }
  slugs = slugs.filter(s => !s.gone);
}
// گلولهٔ تک‌تیراندازهای دیگر: نتیجه از پیش معلوم است، ولی گلوله واقعاً می‌رسد و صدایش کنار گوش ترق می‌کند
function fakeStep(s, dt) {
  const a = s.p, l = s.W.v * dt, e = V.sub(s.aim, a), d = V.len(e), f = V.mul(e, 1 / Math.max(d, .01)), b = V.add(a, f, Math.min(l, d)), c = V.sub(camP, a), t = clamp(V.dot(c, f), 0, Math.min(l, d)), q = V.add(a, f, t), m = V.dist(q, camP); if (near2(a) > 20 && near2(a) < 500) for (let i = 0; i < 2; i++) puff(V.add(a, f, l * i / 2), [0, .15, 0], .4, .04, .26, [.92, .92, .92], { a: .10 });
  if (!s.cr && m < 9 && t > 0 && V.dist(s.from, camP) > 25) { s.cr = true; SND.one(8, .9 / (1 + m / 3), { side: SND.sideOf(q) }); } s.p = b; if (d > l) return; s.gone = true; if (s.foe) wound(s.foe, s.from); else puff(s.aim, [0, 2.2, 0], .7, .12, 1.1, [.66, .56, .43], { a: .4 });
}
// ---------- گلنگدن ----------
function boltStep(m, dt) { if (!(m.bt > 0)) return; const W = wpnOf(m), q0 = 1 - m.bt / W.rof; m.bt = Math.max(0, m.bt - dt); const q = 1 - m.bt / W.rof, on = t => q0 < t && q >= t, v = m.me ? .2 : .08 / (1 + near2(m.pos) / 6); if (v < .02) return; if (m.me && G.pilot.u && (on(.30) || on(.66))) { G.pilot.u.vy = (G.pilot.u.vy || 0) - .06; G.pilot.u.vx = (G.pilot.u.vx || 0) + (on(.30) ? .07 : -.07); } if (on(.30)) clack(3400, v); if (on(.46)) { clack(2100, v * 1.2); if (m.ej) dropBit('shell', m.ej.p, V.add(V.mul(m.ej.r, rnd(1.4, 2)), m.ej.u, rnd(1, 1.6)), 9); } if (on(.66)) clack(2700, v * 1.2); if (on(.78)) clack(3900, v); }
function boltP(P, q) { // دست راست از دسته به گلنگدن می‌رود، عقب می‌کشد و جلو می‌برد
  const k = smooth(.14, .26, q) * (1 - smooth(.82, .96, q)), b = smooth(.32, .46, q) * (1 - smooth(.54, .68, q)), up = smooth(.24, .32, q) * (1 - smooth(.68, .78, q)); P[25] = 1 - k; P[27] = P[19] + .055 + .01 * up; P[28] = P[20] + .035 + .045 * up; P[29] = P[21] + .02 + .085 * b; P[24] -= .10 * k; P[23] += .012 * b; P[21] += .008 * b; return P;
}
// ---------- تیر خلبان خودکار ----------
function sniperShot(m, foe, fd, own, o) {
  if (m.aimO !== foe) { m.aimO = foe; m.cd = Math.max(m.cd, rnd(1.6, 2.8)); return; } if (m.cd > 0) { if (m.cd < 1.1 && foe.me && !m.gl) { m.gl = true; const p = V.add(m.pos, [0, .55, 0]); puff(V.add(p, V.norm(V.sub(camP, p)), .5), [0, 0, 0], .30, .5, .1, [2, 2, 1.8], { a: 1, fire: 1 }); } return; } // برق عدسی، لحظه‌ای قبل از تیر
  m.gl = false; m.rc = 1; m.cd = rnd(3.4, 5.6); m.bt = wpnOf(m).bolt ? wpnOf(m).rof : 0; if ((m.mag = (m.mag ?? magOf(m)) - 1) <= 0) reloadNow(m); const F = dirY(m.yaw), g = m.mz && o.t - m.mt < .1 ? m.mz : V.add(V.add(m.pos, F, 1), [0, .33, 0]), hit = Math.random() < clamp(.62 - fd * .0011, .25, .55) * (own ? 1.1 : .8) * (foe.run ? .55 : 1), aim = V.add(V.add(foe.pos, [0, 1.1, 0]), rand3(), hit ? .1 : rnd(.5, 1.1)); flash(g, V.norm(V.sub(aim, g)), 1.5); SND.snipe(g, wpnOf(m)); slugs.push({ fake: true, p: g.slice(), from: g.slice(), aim, foe: hit ? foe : null, W: wpnOf(m), t: 0 });
}
function sniperSpot(m, d, own) { // عقب‌تر از بقیه، با دید باز
  if (m.nest && V.dist(m.nestD, d.pos) < 25) return m.nest; const L = m.h ? m.h.L : m.pos, u = V.norm([L[0] - d.pos[0], 0, L[2] - d.pos[2]]); let best = m.pos, bs = -1e9;
  for (let i = 0; i < 14; i++) { const a = own ? i / 14 * 6.283 : rnd(-1, 1), r = own ? 20 + i % 3 * 6 : flat(L, d.pos) * rnd(.75, 1.05), c = Math.cos(a), s = Math.sin(a), p = [d.pos[0] + (u[0] * c - u[2] * s) * r, 0, d.pos[2] + (u[2] * c + u[0] * s) * r]; if (filled(p[0], p[2]) || onWater(p[0], p[2])) continue; const e = [p[0], grd(p) + .6, p[2]]; let k = grd(p) * .25 - flat(p, m.pos) * .02; for (let j = 0; j < 6; j++) { const b = j * 1.047, t = [p[0] + Math.cos(b) * 70, 0, p[2] + Math.sin(b) * 70]; t[1] = grd(t) + 1.2; if (sight(e, t)) k += 1; } if (k > bs) { bs = k; best = p; } }
  m.nestD = d.pos.slice(); return m.nest = best;
}
// ---------- تفنگ‌ها ----------
function sniperGun(m, kind, hi, { b, t, grip, D, E }) {
  const us = kind === 'm24', G1 = [.27, .28, .20], WD = [.33, .16, .075], C = us ? G1 : WD, P = us ? MAT.plain : MAT.paint, st = (S, c) => loft(m, S.map(([z, y, a, q]) => ({ c: [0, y, -z], a: [a, 0, 0], b: [0, q, 0], e: .72 })), c, hi ? 16 : 7);
  if (us) { m.as(P); st([[-.30, .020, .019, .062], [-.292, .020, .021, .066], [-.20, .030, .021, .056], [-.10, .036, .020, .036], [-.05, .040, .021, .028], [.02, .046, .023, .026], [.20, .046, .024, .026], [.40, .050, .022, .022], [.47, .054, .018, .014]], C); st([[-.27, .098, .014, .010], [-.25, .100, .018, .016], [-.13, .100, .018, .016], [-.115, .098, .013, .010]], [.22, .23, .17]); m.as(MAT.rubber || MAT.plain); b(-.318, -.300, .084, .040, .128, [.05, .05, .05]); }
  else { m.as(P); m.beam([0, .070, .075], [0, .052, .285], .030, WD); m.beam([0, -.050, .070], [0, -.052, .285], .028, WD); m.beam([0, .066, .288], [0, -.066, .288], .032, [.12, .07, .04]); m.beam([0, .070, .06], [0, .062, .02], .030, WD); st([[-.20, .094, .013, .012], [-.12, .098, .016, .017], [-.08, .096, .013, .012]], [.13, .12, .10]); st([[.215, .068, .019, .026], [.23, .068, .023, .031], [.42, .070, .021, .027], [.44, .070, .016, .020]], WD); if (hi) for (const x of [-1, 1]) for (let i = 0; i < 5; i++) b(.255 + i * .034, .275 + i * .034, .080, .003, .012, E, x * .0225); }
  grip(us ? C : [.10, .08, .06]); m.as(MAT.metal);
  if (us) { t(-.10, .16, .080, .0165, D, 16); t(.15, .92, .080, .0125, E, 14, 0, .0095); t(.885, .92, .080, .0115, E); m.beam([.014, .078, .030], [.046, .062, .034], .009, E); if (hi) ball(m, [.050, .058, .035], .011, .011, .011, E, 8); }
  else { b(-.06, .215, .098, .034, .058, D); t(.21, .72, .078, .0095, E); t(.44, .60, .098, .006, E); m.beam([0, .078, -.60], [0, .112, -.60], .010, E); t(.72, .86, .078, .0125, E); if (hi) for (let i = 0; i < 4; i++) b(.745 + i * .027, .757 + i * .027, .090, .026, .012, [.01, .01, .01]); m.beam([.018, .080, -.05], [.040, .082, -.05], .007, E); }
  // دوپایه
  m.as(MAT.metal); b(.40, .425, .040, .034, .018, E); for (const x of [-1, 1]) { m.beam([x * .014, .030, -.415], [x * .115, -.200, -.46], .010, E); m.beam([x * .115, -.195, -.46], [x * .122, -.212, -.462], .018, [.05, .05, .05]); }
  // دوربین بلند
  const y = .155, z0 = us ? -.075 : -.06, z1 = us ? .30 : .235, U = us ? [.07, .07, .072] : [.09, .09, .085]; m.as(MAT.plain); t(z0, z0 + .07, y, .0215, U, 18); t(z0 + .07, z0 + .095, y, .0215, U, 18, 0, .0150); t(z0 + .09, z1 - .13, y, .0150, U, 18); t(z1 - .13, z1 - .09, y, .0150, U, 18, 0, us ? .0275 : .022); t(z1 - .09, z1, y, us ? .0275 : .022, U, 18); for (const z of [.035, .125]) { b(z, z + .018, .140, .024, .040, E); t(z - .001, z + .019, y, .0195, E, 14); } m.cyl(0, y + .014, -.085, .012, .020, E, .0105, 12); m.beam([.014, y, -.085], [.036, y, -.085], .020, E);
  m.as(MAT.glass); t(z1 - .002, z1 + .001, y, us ? .0245 : .0195, [.12, .07, .20], 18); t(z0 - .0015, z0 + .002, y, .0175, [.05, .08, .09], 18); m.as(MAT.plain);
}
// ---------- لباس استتار ----------
const RAG = [[.66, .56, .38], [.54, .46, .29], [.74, .66, .47], [.44, .42, .24], [.60, .52, .36]];
function rag(m, a, d, l, i, w = .013) { // نوار باریک پارچه که رو به پایین آویزان است
  const h = k => hash(i * 7 + k, i * 3 + k * 11) - .5, n = V.norm(V.add(d, [h(1), h(2), h(3)], .9)), b = V.add(V.add(a, d, l * .34), [h(4), h(5), h(6)], .03), c = V.add(b, V.norm([d[0] * .5 + h(7) * .8, -.9 + h(8) * .5, d[2] * .5 + h(9) * .8]), l * .75), k = V.mul(RAG[i % 5], .75 + .5 * hash(i, 9)), s = V.mul(V.norm(V.cross(V.sub(c, a), n)), w);
  const tri = (p, q, r) => V.dot(V.cross(V.sub(q, p), V.sub(r, p)), V.add(d, [0, .4, 0])) > 0 ? m.tri(p, q, r, k) : m.tri(p, r, q, k), A = [V.add(a, s, -.6), V.add(a, s, .6)], B = [V.add(b, s, -1), V.add(b, s)]; tri(A[0], A[1], B[1]); tri(A[0], B[1], B[0]); tri(B[0], B[1], V.add(c, s, h(10)));
}
function ghillieBody(m, hi) { // روی سینه و پشت؛ وقتی دراز می‌کشد مثل یک بوته است
  m.bone(1); m.as(MAT.cloth); const n = hi ? 520 : 130; for (let i = 0; i < n; i++) { const a = hash(i, 1) * 6.283, y = .06 + .42 * hash(i, 2), s = Math.sin(a), c = Math.cos(a), back = Math.max(0, c); if (c < -.75 && y < .34) continue; rag(m, [s * (.19 + .02 * back), y, c * (.15 + .11 * back)], [s * .7, .25, c * .7], .10 + .08 * hash(i, 3), i, hi ? .012 : .024); }
}
function ghillieHood(m, Y, Z, hi) { m.as(MAT.cloth); ball(m, [0, Y + .024, Z + .014], .112, .118, .130, [.44, .38, .25], hi ? 24 : 12, .15, 1); loft(m, [[-.13, .125, .110], [-.05, .108, .095], [.04, .110, .100]].map(([y, a, b]) => ({ c: [0, Y + y, Z + .055], a: [a, 0, 0], b: [0, 0, b] })), [.40, .35, .23], hi ? 20 : 10, false); const n = hi ? 380 : 90; for (let i = 0; i < n; i++) { const a = hash(i, 21) * 6.283, e = Math.asin(.12 + .88 * hash(i, 22)), s = Math.sin(a) * Math.cos(e), c = Math.cos(a) * Math.cos(e), v = Math.sin(e); if (c < -.45 && v < .55) continue; rag(m, [s * .112, Y + .024 + v * .112, Z + .014 + c * .128], [s * .6, v * .5, c * .6], c < -.3 ? .05 : .08 + .06 * hash(i, 23), i + 3, hi ? .010 : .020); } }
function ghillieLimb(m, len, r, n, id) { m.as(MAT.cloth); for (let i = 0; i < n * 3; i++) { const a = hash(i, id) * 6.283, y = -.02 - len * hash(i, id + 1); rag(m, [Math.sin(a) * r, y, Math.cos(a) * r], [Math.sin(a) * .6, 0, Math.cos(a) * .6], .07 + .05 * hash(i, id + 2), i + id, m.hi ? .011 : .022); } }
