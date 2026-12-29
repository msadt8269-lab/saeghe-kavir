'use strict';
/* چهره از نزدیک: صورت از نو تراشیده می‌شود (حدقه، پلک، بینی، لب، گونه، چانه)، کرهٔ چشم با عنبیهٔ گرد،
   ابرو و سبیل و ریش و موی سر از تارهای جدا، کلاه‌خود با لبهٔ درست و کلاه خلبان با نقاب.
   فقط برای مدل نزدیک؛ مدل دور همان buildHead سادهٔ body.js است. */
Object.assign(MAT, { eye: 22, hair: 23 });
const EYEB = { x: .0312, y: .0092, z: -.0582, r: .0135 };
// برش جمجمه در ارتفاع y
function skullCut(y, S = SKR) { let i = 0; while (i < S.length - 2 && S[i + 1][0] < y) i++; const A = S[i], B = S[i + 1], t = clamp((y - A[0]) / (B[0] - A[0]), 0, 1); return A.map((v, k) => lerp(v, B[k], t)); }
// برآمدگی صورت نسبت به جمجمه؛ مثبت یعنی جلوتر
function faceBump(x, y, f, cov) {
  const X = Math.abs(x), nw = f.nose || 1, nx = f.nosew || 1, lip = f.lip || 1, br = f.brow || 1, ck = f.cheek || 1, age = f.age || 0; let e = 0;
  e += .0050 * br * gs(y - .0270, .0070) * smooth(.060, .020, X) - .0020 * gs(x, .008) * gs(y - .017, .006); // ابرو و ریشهٔ بینی
  e -= .0078 * gs(X - .0300, .0170) * gs(y - .0095, .0105) + .0040 * gs(X - .0150, .0055) * gs(y - .0125, .0075); // حدقه
  const t = clamp((.020 - y) / .050, 0, 1), on = smooth(.028, .012, y) * smooth(-.0415, -.0350, y), w = lerp(.0052, .0068, t) * nx;
  e += (on * lerp(.0055, .0205, t ** 1.25) * nw * gs(x, w) + .0036 * nw * gs(x, .0068) * gs(y + .0275, .0062) + (f.hump || 0) * .0022 * gs(x, .005) * gs(y - .002, .008)) * cov; // تیغه و نوک
  e += (.0082 * nw * gs(X - .0128 * nx, .0042) * gs(y + .0318, .0050) - .0048 * gs(X - .0066, .0026) * gs(y + .0386, .0020) - .0022 * gs(X - .0185 * nx, .0024) * gs(y + .0315, .0060)) * cov; // پره و سوراخ بینی
  e += .0036 * gs(X, .023) * gs(y + .056, .017) - .0013 * gs(x, .0024) * gs(y + .0470, .0045) * cov + .0008 * gs(X - .0045, .0018) * gs(y + .0470, .0045) * cov; // برآمدگی دندان‌ها و شیار بالای لب
  const cu = -.0016 * gs(X, .0035) + .0020 * smooth(.010, .026, X); // کمان لب
  e += (.0036 * lip * gs(y + .0538 + cu * .8, .0030) * smooth(.0260, .008, X) + .0052 * lip * gs(y + .0652, .0044) * smooth(.0220, .006, X) - .0044 * gs(y + .0588 + cu * .35, .0011) * smooth(.0275, .0215, X) - .0022 * gs(X - .0265, .0032) * gs(y + .0585, .0040) - .0032 * gs(X, .015) * gs(y + .0755, .0040)) * cov;
  e += .0058 * (f.chin || 1) * gs(X, .0150) * gs(y + .0935, .0110) - (f.cleft ? .0016 * gs(x, .002) * gs(y + .092, .007) : 0); // چانه
  e += .0046 * ck * gs(X - .0490, .0125) * gs(y + .0085, .0105) - .0046 * gs(X - .0465, .0120) * gs(y + .0440, .0150) + .0024 * gs(X - .0560, .0100) * gs(y + .0680, .0110); // گونه، گودی زیرش و فک
  e -= (.0015 + .0010 * age) * gs(X - (.0165 + clamp(-.030 - y, 0, .040) * .42), .0026) * smooth(-.028, -.036, y) * smooth(-.066, -.054, y) * cov; // خط خنده
  e -= (.0008 + .0010 * age) * gs(y + .0068 + .10 * Math.abs(X - .030), .0018) * gs(X - .029, .012); // پف زیر چشم
  if (age) for (const q of [.044, .053, .062]) e -= .0009 * age * gs(y - q - .0015 * Math.sin(X * 90), .0014) * smooth(.045, .025, X);
  e -= .0020 * gs(X - .064, .012) * gs(y - .035, .020); return e; // شقیقه
}
function sculptHead(m, skin, f) {
  const live = m.live, c = [0, .140, -.014], jaw = f.jaw || 1, brd = f.beard || 0, wrap = f.bala || f.mask, cov = wrap ? .45 : 1, nj = live ? 132 : wrap ? 72 : 96, d0 = live ? .0015 : wrap ? .0028 : .0021, S = spline(SKULL, 8), Y = [], long = f.long || 1;
  for (let y = -.1145; y < .1180;) { Y.push(y); y += y > -.080 && y < .036 ? d0 : .0036; } Y.push(.1180);
  const jwOf = y => lerp(1, jaw, smooth(-.03, -.07, y)), eyeR = (x, y) => Math.hypot((Math.abs(x) - EYEB.x) / .0225, (y - EYEB.y) / (y > EYEB.y ? .0135 : .0120));
  // نقطه‌ای روی پوست در زاویهٔ a؛ sink برای پنهان کردن پوست زیر پلک‌ها
  const at = (a, y, sink) => { const h = skullCut(y, S), sn = Math.sin(a), dz = -Math.cos(a), x = sn * h[1] * jwOf(y), z = h[4] + (dz < 0 ? dz * (h[2] + h[4]) : dz * (h[3] - h[4])), fr = smooth(.12, .62, -dz); let e = fr > 0 ? faceBump(x, y, f, cov) * fr : 0; if (wrap) e += .0028 * (f.bala ? 1 : smooth(-.010, -.016, y)); e += brd * .0022 * smooth(-.030, -.055, y - Math.abs(x) * .25) * smooth(.45, -.1, dz); if (sink && fr > 0) e -= .0085 * smooth(.90, .66, eyeR(x, y)); return [x + sn * e * .55, c[1] + y * (y < 0 ? long : 1) - smooth(-.10, -.114, y) * e * .8, c[2] + z + (fr > 0 ? -e : dz * e)]; };
  const on = (x, y, lift = 0) => { const h = skullCut(y, S), p = at(Math.asin(clamp(x / (h[1] * jwOf(y)), -.99, .99)), y); p[2] -= lift; return p; };
  const hair = f.hair || [.06, .045, .035], cl = f.cloth || [.05, .05, .053], grey = f.grey || 0, hc = () => grey && Math.random() < grey ? [.36, .35, .34] : V.mul(hair, rnd(.75, 1.45)), brow = y => .0282 + (f.arch || 0) * .002;
  const tone = (x, y, z, i, j) => { // رنگ پوست در هر نقطه
    const X = Math.abs(x), front = smooth(.01, -.045, z), h = hash(i * 3 + 1, j * 5 + 2); let k = skin.slice(); const mx = (q, w) => { k = V.lerp(k, q, clamp(w, 0, 1)); }, red = [skin[0] * 1.02, skin[1] * .84, skin[2] * .78];
    mx(red, front * (.42 * gs(X - .042, .015) * gs(y + .020, .013) + .55 * gs(x, .010) * gs(y + .030, .009) + .25 * gs(X, .012) * gs(y + .092, .010))); mx([skin[0] * 1.03, skin[1] * 1.02, skin[2] * .97], .5 * smooth(.035, .055, y)); mx([skin[0] * .80, skin[1] * .70, skin[2] * .70], front * (.55 * gs(X - .030, .015) * gs(y - .006, .009) + .35 * gs(X - .016, .005) * gs(y - .010, .007)));
    const cu = -.0016 * gs(X, .0035) + .0020 * smooth(.010, .026, X), lp = [skin[0] * .82, skin[1] * .60, skin[2] * .58]; mx(lp, front * .85 * smooth(.0275, .021, X) * (gs(y + .0545 + cu, .0032) + gs(y + .0645, .0046))); mx(V.mul(skin, .30), front * smooth(.0275, .021, X) * gs(y + .0588 + cu * .35, .0010)); mx(V.mul(skin, .22), front * .9 * gs(X - .0066, .0025) * gs(y + .0388, .0019)); mx(V.mul(skin, .62), smooth(-.098, -.112, y) * .8 + .35 * front * gs(X, .014) * gs(y + .0755, .0035));
    const st = Math.max(brd * .92, f.stub ?? .22) * smooth(-.026, -.047, y - X * .30) * smooth(.045, .0, z) * (1 - .96 * gs(x, .022) * gs(y + .0595, .0085)), mu = Math.max(brd, f.mus || 0, (f.stub ?? .22) * .8) * gs(y + .0455, .0050) * smooth(.031, .023, X) * front; mx(V.lerp(hair, skin, .22), st * (.86 + .14 * h)); mx(V.lerp(hair, skin, .22), mu * (.74 + .22 * h));
    mx(V.lerp(hair, skin, .35), front * .75 * smooth(.010, .015, X) * smooth(.054, .044, X) * gs(y - brow(y) + Math.max(0, X - .036) * .36, .0030)); if (!live || f.hat) mx(hair, smooth(.058, .078, y - z * .3) * .96); else mx(hair, smooth(.066, .080, y + z * .3 - .008) * .96); mx(hair, smooth(.015, .045, z) * smooth(-.055, -.02, y) * .93);
    if (f.scar) mx([.86, .60, .54], .8 * gs(x + .0335 + (y - .030) * .30, .0013) * smooth(.013, .018, y) * smooth(.054, .046, y)); if (f.freck) mx([.52, .27, .15], .62 * smooth(1 - .17 * f.freck, 1, h) * front * gs(y + .006, .020) * gs(X - .026, .026));
    if (f.dirt) { const q = Math.sin(x * 130 + y * 70 + 1) * Math.sin(y * 150 - x * 60) * .5 + .5; mx([.36, .27, .19], f.dirt * .55 * smooth(.45, .95, q)); if (f.dirt > .5) mx([.30, .055, .04], .8 * gs(x + .024 + (y - .045) * .35, .0016) * smooth(.030, .034, y) * smooth(.062, .056, y)); }
    const slit = f.bala ? 1 - front * smooth(.0255, .0225, Math.abs(y - .0105)) * smooth(.066, .060, X) : f.mask ? smooth(-.009, -.013, y + .004 * smooth(0, .02, X)) : 0; if (slit > 0) { const cc = V.mul(cl, .9 + .2 * h); k = slit > .5 ? cc : V.lerp(k, cc, slit); } return k; };
  const memo = C => { const M = {}; return (i, j, p) => M[i * 512 + j] ||= C(i, j, p); }, rel = p => [p[0], p[1] - c[1], p[2] - c[2]], put = (P, C, fl) => sheet(m, P, memo(C), fl);
  m.as(MAT.flesh); put(Y.map(y => Array.from({ length: nj + 1 }, (_, j) => { const s = j / nj * 2 - 1; return at(3.14159 * (.44 * s + .56 * s * s * s), y, 1); })), (i, j, p) => { const q = rel(p); return tone(q[0], Y[i], q[2], i, j); });
  if (live) m.bone(2);
  // ---------- چشم ----------
  const E = EYEB, ne = live ? 40 : 24, eo = f.eye || 1, hw = .0125, hT = .0052 * eo, hB = .0037 * eo;
  for (const s of [-1, 1]) {
    const o = [s * E.x, c[1] + E.y, c[2] + E.z], ball2 = (x, y, r) => o[2] - Math.sqrt(Math.max(0, r * r - (x - o[0]) ** 2 - (y - o[1]) ** 2)), gz = s * -.012;
    m.as(MAT.eye); const ri = f.iris || [.16, .09, .05], RR = [0, .0021, .0023, .0040, .0055, .0060, .0072, .0095, .0118, .0133]; // حلقه‌های مردمک، عنبیه و سفیدی
    put(RR.map(r => Array.from({ length: ne + 1 }, (_, i) => { const t = -i / ne * 6.28319, x = o[0] + Math.cos(t) * r + gz * .02, y = o[1] + Math.sin(t) * r; return [x, y, ball2(x, y, E.r) - (r < .006 ? .0007 * (1 - (r / .006) ** 2) : 0)]; })), (i, j, p) => { const dy = p[1] - o[1], dx = Math.abs(p[0] - o[0]) / .0125, ao = (1 - .55 * smooth(.0010, .0052, dy)) * (1 - .45 * smooth(.55, 1, dx)); if (i < 2) return [.006, .006, .007]; if (i < 5) return V.mul(ri, (i === 4 ? .75 : 1.25) * (.8 + .4 * hash(j, 3)) * (dy > .002 ? .6 : 1)); if (i === 5) return V.mul(ri, .30); return V.mul([.66, .58 - .10 * smooth(.6, 1, dx), .54 - .12 * smooth(.6, 1, dx)], ao); }, false);
    // پلک‌ها: حلقه‌ای از لبهٔ چشم تا پوست اطراف
    m.as(MAT.flesh); const N = live ? 48 : 28, K = [-.10, 0, .06, .14, .24, .36, .48, .60, .74, .88, 1]; const lid = K.map(r => Array.from({ length: N + 1 }, (_, i) => {
      const t = -i / N * 6.28319, ct = Math.cos(t), sn = Math.sin(t), up = sn > 0, q = Math.max(0, r), ex = hw * ct, ey = (up ? hT * Math.abs(sn) ** 1.10 : -hB * Math.abs(sn) ** 1.25) + .0009 * ct * s - (up ? .0004 * ct * s : 0), Ex = .0225 * ct, Ey = (up ? .0135 : -.0120) * Math.abs(sn), k = r < 0 ? 1 + r : 1, x = o[0] + lerp(ex, Ex, q) * k, y = o[1] + lerp(ey, Ey, q) * k;
      const zb = ball2(x, y, E.r + (r < 0 ? .0002 : .0017)), h = smooth(.10, .85, q); if (h === 0) return [x, y, zb]; const w = on(x, y - c[1], .0003 * h); let z = lerp(Math.min(zb, w[2] + .004), w[2], h); z += (up ? .0013 * gs(q - .42, .085) : .0007 * gs(q - .55, .12)) * (1 - ct * ct * .5); return [lerp(x, w[0], h), y, z]; }));
    put(lid, (i, j, p) => { const q = rel(p), t = -j / N * 6.28319, up = Math.sin(t) > 0, k = tone(q[0], q[1], q[2], i + 200, j), r = K[i]; if (r <= 0) return V.mul(k, up ? .16 : .52); if (r < .1) return V.lerp(V.mul(k, up ? .38 : .80), [k[0], k[1] * .8, k[2] * .8], .4); return V.mul(k, up ? 1 - .34 * gs(r - .42, .08) : 1 - .10 * gs(r - .55, .15)); }, false);
    if (live) { m.bone(15); const G = 12, U = []; for (let i = 0; i <= G; i++) U.push(Array.from({ length: G + 1 }, (_, j) => { const p = lerp(.56, 1.9, i / G), q = (j / G - .5) * 2.7, w = Math.cos(q * .5), n = [Math.sin(q) * Math.cos(p * w), Math.sin(p * w), -Math.cos(q) * Math.cos(p * w)]; return V.add(o, n, E.r + .0010); })); sheet(m, U, i => V.mul(skin, i === 0 ? .16 : .74)); m.bone(2); }
    m.as(MAT.hair); // مژه و ابرو
    for (let i = 0; i < (live ? 30 : 0); i++) { const t = lerp(.12, 3.0, i / 29), x = o[0] + hw * Math.cos(t), y = o[1] + hT * Math.sin(t) ** 1.1, z = ball2(x, y, E.r + .0016); strand(m, [[x, y, z], [x + Math.cos(t) * .0014, y + .0006, z - .0030], [x + Math.cos(t) * .0026, y + .0024, z - .0048]], .0004, [.02, .017, .015], [0, .5, -1]); }
    const nb = live ? 300 : wrap && f.bala ? 70 : 170; for (let i = 0; i < nb; i++) { const u = Math.random(), X = lerp(.0110, .0500, u), th = lerp(.0042, .0016, u) * (f.thick || 1), y = brow() - Math.max(0, X - .036) * .36 + rnd(-1, 1) * th, L = rnd(.0055, .0085), up = lerp(.85, -.30, smooth(0, .6, u)) + rnd(-.15, .15), x2 = X + L * Math.cos(up), y2 = y + L * Math.sin(up) * .7; strand(m, [on(s * X, y, .0002), on(s * lerp(X, x2, .5), lerp(y, y2, .55), .0011), on(s * x2, y2, .0004)], .0004, hc(), [s * X * 6, .3, -1]); }
  }
  // ---------- سبیل و ریش ----------
  m.as(MAT.hair); if (!wrap) {
    const mus = Math.max(f.mus || 0, brd * .85), sm = .0275; if (mus > .3) for (let i = 0, n = (live ? 900 : 420) * mus; i < n; i++) { const s = Math.random() < .5 ? -1 : 1, u = Math.random(), X = .0012 + u * (sm - .001), y = -.0418 - u * .0045 - Math.random() * .0055, L = rnd(.005, .0085), a = lerp(1.35, .55, u) + rnd(-.2, .2), x2 = X + L * Math.cos(a), y2 = Math.max(y - L * Math.sin(a), -.0572 - u * .003); strand(m, [on(s * X, y, .0002), on(s * lerp(X, x2, .5), lerp(y, y2, .5), .0022), on(s * x2, y2, .0014)], .0004, hc(), [s * X * 8, 0, -1]); }
    if (brd > .3) for (let i = 0, n = (live ? 6500 : 2600) * brd; i < n; i++) { const a = rnd(-1.75, 1.75), y = rnd(-.110, -.024), h = skullCut(y, S), x = Math.sin(a) * h[1], X = Math.abs(x), z = -Math.cos(a) * .08; if (Math.random() > smooth(-.026, -.050, y - X * .30) || Math.hypot(x / .0245, (y + .0600) / .0095) < 1) continue; if (live) m.bone(2, 16, jawW); const L = rnd(.004, .0085) * (.6 + brd * .5), p = at(a, y), q = at(a, Math.max(-.1144, y - L * .6)), o1 = V.norm([Math.sin(a), -.35, -Math.cos(a)]); strand(m, [p, V.add(V.lerp(p, q, .6), o1, L * .20), V.add(q, o1, L * .22)], .00030, hc(), o1); }
    if (live) m.bone(2);
  }
  if (!f.bala) for (const s of [-1, 1]) { // گوش
    m.as(MAT.flesh); const ea = (a, r) => [0, c[1] - .004 + Math.sin(a) * .031 * r + (Math.sin(a) > 0 ? .002 : 0), c[2] + .016 + Math.cos(a) * .0175 * r * (Math.sin(a) < 0 ? .72 : 1) + Math.sin(a) * .005], n = 26, R1 = [[.98, .45], [1.04, .85], [1.0, 1.08], [.90, 1.10], [.80, .92], [.70, .70], [.56, .72], [.42, .46], [.10, .34]], G = R1.map(([r, o]) => Array.from({ length: n + 1 }, (_, i) => { const p = ea(i / n * 6.28319 * s, r); p[0] = s * (.0655 + .0112 * o * (1 + .25 * Math.cos(i / n * 6.28319))); return p; }));
    put(G, i => { const k = [.80, .96, 1.02, 1.0, .82, .66, .74, .56, .40][i]; return [skin[0] * k * 1.02, skin[1] * k * .90, skin[2] * k * .86]; }, false); }
  m.as(MAT.flesh); const nk = f.bala || f.mask ? cl : V.mul(skin, .94), rg = (y, a, b, z) => ({ c: [0, y, z], a: [a, 0, 0], b: [0, 0, b] }); loft(m, [rg(-.070, .080, .066, .016), rg(-.030, .064, .060, .014), rg(.01, .0585, .057, .011), rg(.05, .0555, .054, .008), rg(.092, .054, .051, .006), rg(.135, .050, .050, .013)], nk, 28, false);
  if (!f.bala && !f.mask) { ball(m, [0, .052, -.050], .010, .014, .009, nk, 14); for (const s of [-1, 1]) limb(m, [s * .050, .105, .012], [s * .014, -.022, -.040], .0085, .0065, nk, 9); } // سیب گلو و ماهیچهٔ گردن
  return c;
}
{ const H_ = buildHead; buildHead = (m, skin, f, hi) => hi ? sculptHead(m, skin, f) : H_(m, skin, f, hi); }
// یک تار: نوار باریک رو به بیرون که نوکش تیز می‌شود
function strand(m, p, w, col, out) {
  const M = m.mat + 1, d = V.norm(V.sub(p[2], p[0])), o = V.norm(out), s = V.norm(V.cross(d, o)), n = V.mul(V.norm(V.add(o, s, rnd(-.5, .5))), M), a = [V.add(p[0], s, w), V.add(p[0], s, -w)], b = [V.add(p[1], s, w * .85), V.add(p[1], s, -w * .85)], t = p[2], c0 = V.mul(col, .7), v = (q, c) => m.v.push(q[0], q[1], q[2], n[0], n[1], n[2], c[0], c[1], c[2]);
  const T = (x, y, z, i, j, k) => { v(x, i); v(y, j); v(z, k); }; T(a[0], b[0], b[1], c0, col, col); T(a[0], b[1], a[1], c0, col, c0); T(b[0], t, b[1], col, col, col);
}
// موی سر: زیرلایهٔ تیره و چند هزار تار رویش
{ const D_ = hairDo; hairDo = (m, Y, Z, f, hi) => {
  if (!hi) return D_(m, Y, Z, f, hi); const cut = { vol: .010, quiff: .012, side: .4, top: .1178, ...f.cut }, h = f.hair || [.04, .03, .025], line = hairLine, thin = cut.top < .1; D_(m, Y, Z, { ...f, hair: V.mul(h, .75), cut: { ...cut, vol: cut.vol * .55, quiff: cut.quiff * .35 } }, hi);
  m.as(MAT.hair); const at = (a, t, lift) => { const y0 = line(a), y = lerp(Math.min(y0, cut.top), cut.top, Math.sin(clamp(t, 0, 1) * 1.5708)), p = skullAt(a, y), n = V.norm(V.sub(p, [0, .012, .014])), top = smooth(.02, .085, y), front = smooth(1.1, .1, Math.abs(a)), q = V.add(p, n, lift(top, front)); return [[q[0], q[1] + Y, q[2] + Z], n]; };
  for (let i = 0; i < (thin ? 3600 : 11500); i++) { const a = rnd(-3.14159, 3.14159), edge = Math.random() < .28, t = edge ? rnd(-.02, .07) : Math.random() ** .8 * .97, sd = cut.side, L = thin ? .10 : rnd(.16, .30), lk = Math.sin(a * 21 + t * 7) * .5 + Math.random() * .5, up = (tp, fr) => .0005 + (thin ? 0 : cut.vol * .5 * tp + cut.quiff * .5 * fr * tp * smooth(1, .5, t)) * smooth(0, .12, t), mid = (tp, fr) => up(tp, fr) + .0018 + (cut.vol * .55 * tp + cut.quiff * .75 * fr * tp) * (.6 + .5 * lk) * smooth(1, .55, t), end = (tp, fr) => up(tp, fr) + .0006 + cut.vol * .45 * tp * lk * smooth(1, .5, t);
    const side = Math.abs(a) > 1.1, da = side ? -Math.sign(a) * -.05 : sd * .22, [p, n] = at(a, Math.max(0, t), up), [q] = at(a + da * .5, t + L * (side ? .30 : .5), mid), [r] = at(a + da, t + L * (side ? .5 : 1), end), g = f.grey && Math.random() < f.grey ? [.40, .39, .38] : V.mul(h, rnd(.7, 1.7)); side ? strand(m, [q, V.lerp(q, p, .5), V.add(p, [0, -.004, 0])], .00034, g, n) : strand(m, [p, q, r], .00036, g, n); }
}; }
const HLN = [[0, .074], [.35, .078], [.70, .074], [.95, .050], [1.12, .012], [1.28, -.006], [1.42, .012], [1.60, .036], [1.90, .020], [2.15, -.030], [2.6, -.058], [3.15, -.062]];
function hairLine(a) { const x = Math.abs(a); let i = 0; while (i < HLN.length - 2 && HLN[i + 1][0] < x) i++; return lerp(HLN[i][1], HLN[i + 1][1], smooth(HLN[i][0], HLN[i + 1][0], x)); }
/* پوستهٔ کلاه‌خود: E ارتفاع لبه در زاویهٔ a (صفر = جلو)، R نیم‌قطرها. لبه ضخامت دارد و داخلش تیره است. */
function shell(m, Y, Z, R, E, col, o = {}) {
  const N = m.hi ? 64 : 20, H = m.hi ? 18 : 7, top = R[1], P = [], pt = (a, y, g = 0) => { const k = y > 0 ? Math.sqrt(Math.max(.0004, 1 - (y / top) ** 2)) : 1 - (o.tuck || 0) * -y, b = (o.ear || 0) * gs(Math.abs(a) - 1.55, .42) * gs(y - .000, .045) + (o.lip || 0) * smooth(E(a) + .014, E(a), y); return [Math.sin(a) * (R[0] * k + b + g), Y + y, Z - Math.cos(a) * (R[2] * k + b + g)]; };
  for (const [g, up] of [[-.012, .004], [-.010, -.001], [-.002, -.003]]) P.push(Array.from({ length: N + 1 }, (_, j) => { const a = (j / N * 2 - 1) * 3.14159; return pt(a, E(a) + up, g); })); for (let i = 0; i <= H; i++) P.push(Array.from({ length: N + 1 }, (_, j) => { const a = (j / N * 2 - 1) * 3.14159, e = E(a); return pt(a, lerp(e, top, Math.sin(i / H * 1.5708))); }));
  sheet(m, P, i => i < 2 ? [.04, .04, .04] : i < 4 ? V.mul(o.rim || col, .75) : col);
}
// عینک آفتابی: دو شیشهٔ خمیده با قاب
function shades(m, Y, Z) {
  const pt = (x, y, g = 0) => [x, Y + y, Z - .0995 - g + x * x * 6.4], O = (s, t, k) => { const c = Math.cos(t), q = Math.sin(t), w = .0245 * k, h = (q > 0 ? .0150 : .0195) * k; return [s * (.0325 + (q < 0 ? .0015 * q : 0)) + w * Math.sign(c) * Math.abs(c) ** .75, .0075 + h * Math.sign(q) * Math.abs(q) ** .85]; };
  for (const s of [-1, 1]) { m.as(MAT.glass); sheet(m, [0, .35, .7, 1].map(k => Array.from({ length: 29 }, (_, i) => { const [x, y] = O(s, -i / 28 * 6.28319, k); return pt(x, y, .0012 * (1 - k * k)); })), () => [.035, .032, .028]); m.as(MAT.metal); for (let i = 0; i < 24; i++) m.beam(pt(...O(s, i / 24 * 6.28319, 1.02)), pt(...O(s, (i + 1) / 24 * 6.28319, 1.02)), .0018, [.16, .15, .13]); m.beam(pt(s * .056, .014), [s * .0735, Y + .012, Z - .062], .0026, [.16, .15, .13]); m.beam([s * .0735, Y + .012, Z - .062], [s * .0775, Y + .008, Z + .018], .0026, [.06, .06, .06]); }
  m.beam(pt(-.0095, .013), pt(.0095, .013), .0020, [.16, .15, .13]); m.beam(pt(-.012, .020), pt(.012, .020), .0018, [.16, .15, .13]);
}
// کلاه خلبان؛ open: نقاب بالا و ماسک آویزان (خلبان روی زمین)
function pilotHat(m, Y, Z, K, hi, open) {
  const n = hi ? 24 : 9, E = a => { const x = Math.abs(a); return lerp(.044, -.074, smooth(.62, 1.02, x)) + .012 * smooth(1.9, 2.9, x); }; m.as(MAT.paint); shell(m, Y, Z + .012, [.112, .136, .132], E, K.hat, { ear: .016, tuck: 1.1, rim: [.06, .06, .06] });
  const vis = (y0, y1, g, col, mat, w = 1.02) => { m.as(mat); const A = hi ? 30 : 10; sheet(m, Array.from({ length: 9 }, (_, i) => Array.from({ length: A + 1 }, (_, j) => { const u = j / A * 2 - 1, a = u * w, y = lerp(y0 + .016 * u * u * (y0 < 0 ? 1 : 0), y1, i / 8), k = y > 0 ? Math.sqrt(1 - (y / .150) ** 2) : 1, q = 1, g1 = g + .0085 * smooth(.62, 1, Math.abs(u)); return [Math.sin(a) * (.112 * k + g1), Y + y, Z + .012 - Math.cos(a) * (.132 * k + g1) * q]; })), () => col); };
  if (open) { vis(.040, .092, .0065, [.03, .03, .032], MAT.glass); vis(.084, .100, .0085, V.mul(K.hat, .8), MAT.paint); } else { vis(-.022, .062, .0045, [.030, .026, .022], MAT.glass); vis(.052, .098, .0080, V.mul(K.hat, .85), MAT.paint); }
  m.as(MAT.nylon); const k = [.09, .10, .09]; if (open) { limb(m, [.072, Y - .075, Z - .060], [.040, Y - .125, Z - .100], .034, .026, k, n); limb(m, [.045, Y - .125, Z - .095], [.075, Y - .26, Z - .10], .015, .015, [.13, .14, .13], hi ? 12 : 6); } else { loft(m, [[-.018, .024, .018, -.108], [-.034, .038, .030, -.100], [-.062, .046, .038, -.090], [-.090, .040, .034, -.080], [-.104, .024, .020, -.074]].map(([y, a, b, z]) => ({ c: [0, Y + y, Z + z], a: [a, 0, 0], b: [0, 0, b], e: .85 })), k, n); limb(m, [0, Y - .070, Z - .118], [0, Y - .082, Z - .142], .020, .016, [.05, .05, .05], n); limb(m, [0, Y - .092, Z - .125], [.05, Y - .24, Z - .115], .015, .015, [.13, .14, .13], hi ? 12 : 6); for (const x of [-1, 1]) m.beam([x * .040, Y - .055, Z - .090], [x * .104, Y - .030, Z - .030], .014, [.07, .07, .07]); }
  m.as(MAT.nylon); for (const x of [-1, 1]) m.beam([x * .090, Y - .068, Z - .020], [x * .040, Y - .114, Z - .050], .012, [.08, .08, .08]); m.beam([-.040, Y - .114, Z - .050], [.040, Y - .114, Z - .050], .014, [.08, .08, .08]);
}
