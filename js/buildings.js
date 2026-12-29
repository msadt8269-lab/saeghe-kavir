'use strict';
/* ساختمان‌های تأسیسات. هر نما یک پوستهٔ واقعی دارد: ستون و تیر جلوتر از شیشه‌اند، پس پنجره‌ها تورفته‌اند و سایه می‌گیرند.
   چیدمان و شکل‌ها ساختگی است و از روی هیچ محل واقعی نیست. */
const GLASS = [.10, .13, .16], DARK = [.07, .07, .08], GLOW = [1.9, 1.35, .85];
const CONC = [.62, .57, .49], CONC2 = [.52, .48, .42], ROOF = [.44, .42, .39], WARM = [1.5, 1.25, .85], STEEL = [.5, .53, .55];
// رنگ‌های نام‌دار جنس خودشان را دارند؛ بقیه جنس پیش‌فرض مش را می‌گیرند
const COLMAT = new Map([[STEEL, MAT.metal], [GLASS, MAT.glass], [WARM, MAT.glass], [ROOF, MAT.roof], [DARK, MAT.plain], [GLOW, MAT.plain], [FORM, MAT.glass]]);
const TRIM = [[.16, .30, .44], [.20, .36, .30], [.47, .20, .14], [.30, .32, .34]], PLAST = [[.80, .76, .67], [.74, .67, .55], [.76, .75, .72], [.69, .60, .47], [.82, .79, .74]], CLADC = [[.70, .72, .72], [.66, .64, .57], [.56, .62, .66], [.75, .73, .67]];
const ZINC = [.64, .66, .67], DUCT = [.71, .73, .74], YEL = [.78, .60, .10], RAIL = [.72, .58, .16], SLAB = [.60, .58, .53], YARD = [.33, .32, .31], GREY = [.50, .51, .51];
// تابع نقطه روی یکی از چهار دیوار: u افقی از وسط، y ارتفاع، o بیرون‌زدگی. ۰ جلو، ۱ پشت، ۲ راست، ۳ چپ
const wallAt = (b, s) => (u, y, o = 0) => { const X = b.w / 2 + o, Z = b.d / 2 + o; return s < 2 ? [b.x + u * (s ? -1 : 1), b.y + y, b.z + (s ? -Z : Z)] : [b.x + (s === 2 ? X : -X), b.y + y, b.z + u * (s === 2 ? -1 : 1)]; };
const onWall = (m, P, u, y, w, h, o, col) => m.quad(P(u - w / 2, y, o), P(u + w / 2, y, o), P(u + w / 2, y + h, o), P(u - w / 2, y + h, o), col);
// جعبهٔ چسبیده به دیوار؛ ends یعنی دو پهلو، caps یعنی بالا و پایین
function wallBox(m, P, u, y, w, h, o0, o1, col, ends = true, caps = true) {
  const a = u - w / 2, b = u + w / 2, t = y + h; m.quad(P(a, y, o1), P(b, y, o1), P(b, t, o1), P(a, t, o1), col);
  if (ends) { m.quad(P(b, y, o1), P(b, y, o0), P(b, t, o0), P(b, t, o1), col); m.quad(P(a, y, o0), P(a, y, o1), P(a, t, o1), P(a, t, o0), col); }
  if (caps) { m.quad(P(a, t, o1), P(b, t, o1), P(b, t, o0), P(a, t, o0), col); m.quad(P(a, y, o0), P(b, y, o0), P(b, y, o1), P(a, y, o1), col); }
}
const wallQuad = (m, b, s, u, y, w, h, o, col) => onWall(m, wallAt(b, s), u, y - b.y, w, h, o, col);
const FRAME = [.24, .25, .26], PALE = [.84, .84, .82];
// یک دیوار با پنجرهٔ تورفته. kind: punch تک‌پنجره، strip نواری، high نوار باریک بالا، blank بی‌پنجره
function facade(m, b, s, g, o) {
  const P = wallAt(b, s), L = s < 2 ? b.w : b.d, D = .42, mat = o.mat, col = o.col, H = b.h, plinth = b.y ? 0 : 1.3, seg = (u, y, w, h, ends, caps) => { if (h > .02 && w > .02) wallBox(m.as(mat), P, u, y, w, h, 0, D, col, ends, caps); };
  if (o.kind === 'blank' || H < 3.4) { seg(0, 0, L + D * 2, H, false, false); }
  else {
    const fl = o.kind === 'high' ? 1 : Math.max(1, Math.round((H - plinth) / o.fh)), fh = (H - plinth) / fl, bay = o.bay, n = Math.max(1, Math.round(L / bay)), bw = L / n;
    const ww = o.kind === 'punch' ? Math.min(bw * o.ww, bw - 1) : bw - .5, y0 = o.kind === 'high' ? H - plinth - 3.1 : fh * .3, wh = o.kind === 'high' ? 1.5 : fh * (o.kind === 'strip' ? .46 : .44); let prev = 0;
    m.as(MAT.glass); onWall(m, P, 0, 0, L, H, .05, GLASS); // شیشهٔ پشت همهٔ دهانه‌ها
    for (let f = 0; f < fl; f++) {
      const y = plinth + f * fh + y0; seg(0, prev, L + D * 2, y - prev, false, true); prev = y + wh; const fr = o.dark ? FRAME : PALE;
      for (let i = 0; i <= n; i++) { const pw = bw - ww, e = i === 0 || i === n; seg(e ? (i ? 1 : -1) * (L / 2 + D / 2 - pw / 4) : -L / 2 + i * bw, y, e ? pw / 2 + D : pw, wh, true, false); }
      for (let i = 0; i < n; i++) {
        const u = -L / 2 + (i + .5) * bw, q = g(); if (o.kind === 'punch' && q < o.gap) { seg(u, y, ww, wh, false, false); continue; } // دهانهٔ کور
        if (q > 1 - o.lit) onWall(m.as(MAT.glass), P, u, y, ww, wh, .08, WARM); m.as(MAT.paint); const k = o.kind === 'strip' ? 3 : 2;
        for (let j = 1; j < k; j++) onWall(m, P, u - ww / 2 + j * ww / k, y, .12, wh, .14, fr); onWall(m, P, u, y, ww, .12, .14, fr); if (o.kind !== 'high') onWall(m, P, u, y + wh * .7, ww, .09, .14, fr);
        if (o.kind === 'punch') { wallBox(m.as(MAT.concrete), P, u, y - .16, ww + .3, .16, D, D + .16, CONC2); if (o.ac && g() < o.ac) { wallBox(m.as(MAT.paint), P, u + ww * .2, y - 1.15, 1.05, .8, D, D + .5, PALE); onWall(m.as(MAT.plain), P, u + ww * .2, y - 1.05, .62, .6, D + .52, [.2, .21, .22]); } }
      }
    }
    seg(0, prev, L + D * 2, H - prev, false, true);
    if (o.band) for (let f = 1; f < fl; f++) wallBox(m.as(MAT.concrete), P, 0, plinth + f * fh - .15, L + D * 2, .3, D, D + .1, V.mul(col, .82), false);
  }
  if (plinth) wallBox(m.as(MAT.concrete), P, 0, 0, L + D * 2 + .3, plinth, D, D + .15, CONC2, false);
  if (o.pil) for (let i = 0, n = Math.max(1, Math.round(L / o.pil)); i <= n; i++) wallBox(m.as(mat === MAT.clad ? MAT.paint : MAT.concrete), P, clamp(-L / 2 + i * L / n, -L / 2 + .3, L / 2 - .3), 0, .6, H, D, D + .32, mat === MAT.clad ? V.mul(col, .8) : V.mul(col, .9), true, false);
  if (o.trim) wallBox(m.as(MAT.paint), P, 0, H - .9, L + D * 2 + .3, .9, D, D + .15, o.trim, false);
  for (let i = 0, n = Math.max(1, Math.round(L / 22)); i < n; i++) wallBox(m.as(MAT.paint), P, -L / 2 + (i + .5) * L / n + 2.95, 0, .16, H - .2, D + .05, D + .22, GREY, true, false); // ناودان
}
// حجم کامل با چهار نما و بام تخت و دست‌انداز
function block(m, b, g, o = {}) {
  const was = m.mat, ind = g() < .5; o = { mat: MAT.plaster, col: g.pick(PLAST), kind: 'punch', fh: 4.4, bay: 5.2, ww: .5, gap: .14, lit: .3, ac: .16, dark: g() < .5, parapet: true, ...o }; if (o.kind === 'clad') Object.assign(o, { mat: MAT.clad, kind: ind ? 'high' : 'blank', col: g.pick(CLADC), trim: o.trim || g.pick(TRIM), bay: 6 });
  if (o.win !== undefined) o.gap = 1 - o.win; const D = .42, W1 = b.w + D * 2, D1 = b.d + D * 2, T = b.y + b.h;
  for (let s = 0; s < 4; s++) facade(m, b, s, g, o.sides && o.sides[s] ? { ...o, kind: o.sides[s] } : o);
  if (o.roof !== false) m.quad([b.x - W1 / 2, T, b.z + D1 / 2], [b.x + W1 / 2, T, b.z + D1 / 2], [b.x + W1 / 2, T, b.z - D1 / 2], [b.x - W1 / 2, T, b.z - D1 / 2], ROOF);
  if (o.parapet) { m.as(MAT.concrete); const c = V.mul(o.trim || o.col, .9); for (const s of [1, -1]) { m.box(b.x, T, b.z + s * (D1 / 2 - .2), W1, 1, .4, c); m.box(b.x + s * (W1 / 2 - .2), T, b.z, .4, 1, D1 - .8, c); m.as(MAT.paint).box(b.x, T + 1, b.z + s * (D1 / 2 - .2), W1 + .12, .1, .55, ZINC).box(b.x + s * (W1 / 2 - .2), T + 1, b.z, .55, .1, D1 - 1, ZINC).as(MAT.concrete); } }
  m.as(was); return m;
}
const fan = (m, x, y, z, r, h = .5) => { m.as(MAT.paint).cyl(x, y, z, r, h, GREY, r, 14).as(MAT.plain).cyl(x, y + h, z, r * .86, .02, [.05, .05, .055], r * .86, 14); for (let i = 0; i < 4; i++) { const a = i * 1.571 + x; m.quad([x, y + h + .05, z], [x + Math.cos(a) * r * .82, y + h + .05, z + Math.sin(a) * r * .82], [x + Math.cos(a - .5) * r * .82, y + h + .05, z + Math.sin(a - .5) * r * .82], [x, y + h + .05, z], [.34, .35, .36]); } };
const rail = (m, a, b, h = 1.1) => { m.as(MAT.paint); const l = V.dist(a, b), n = Math.max(1, Math.round(l / 2.4)), up = k => p => [p[0], p[1] + k, p[2]]; for (const k of [h, h * .55]) m.beam(up(k)(a), up(k)(b), .06, RAIL); for (let i = 0; i <= n; i++) { const p = V.lerp(a, b, i / n); m.beam(p, up(h)(p), .06, RAIL); } };
function ladder(m, P, u, h, o = .5) { // نردبان با حفاظ
  m.as(MAT.bare); for (const k of [-.28, .28]) wallBox(m, P, u + k, .6, .07, h + .6, o + .2, o + .28, STEEL, true, false); for (let y = 1; y < h; y += .7) onWall(m, P, u, y, .56, .06, o + .26, STEEL);
  for (let y = 3; y < h; y += 1.6) for (const [a, b, p, q] of [[-.4, .25, -.4, 1], [-.4, 1, .4, 1], [.4, 1, .4, .25]]) m.beam(P(u + a, y, o + b), P(u + p, y, o + q), .05, STEEL);
}
function stairs(m, P, u, h, o = .45) { // پلهٔ فرار فلزی زیگزاگ
  const n = Math.max(1, Math.round(h / 3.6)), H = h / n; m.as(MAT.bare); for (const k of [-3.2, 3.2]) for (const q of [.1, 1.7]) m.beam(P(u + k, 0, o + q), P(u + k, h + 1, o + q), .14, STEEL);
  for (let i = 0; i < n; i++) { const s = i % 2 ? -1 : 1, a = -s * 2.1, b = s * 2.1; for (const q of [.2, 1.6]) m.beam(P(u + a, i * H, o + q), P(u + b, (i + 1) * H, o + q), .16, STEEL).beam(P(u + a, i * H + 1, o + q), P(u + b, (i + 1) * H + 1, o + q), .05, RAIL); for (let k = 1; k < 9; k++) wallBox(m, P, u + lerp(a, b, k / 9), i * H + k / 9 * H - .04, .42, .06, o + .2, o + 1.6, STEEL, false); wallBox(m, P, u + s * 2.65, (i + 1) * H - .1, 1.2, .12, o, o + 1.8, STEEL); m.beam(P(u + s * 3.2, (i + 1) * H + 1, o + .1), P(u + s * 3.2, (i + 1) * H + 1, o + 1.7), .05, RAIL); }
}
// تجهیزات بام: هواساز، کانال، کولر آبی، مخزن، نورگیر، خرپشته، دیش و لوله
function roofKit(m, b, g, n, stair = b.w * b.d > 500) {
  const was = m.mat, y = b.y + b.h, used = [], spot = (w, d) => { for (let i = 0; i < 16; i++) { const x = b.x + g.r(-.5, .5) * (b.w - w - 3), z = b.z + g.r(-.5, .5) * (b.d - d - 3); if (b.w < w + 4 || b.d < d + 4 || used.some(q => Math.abs(q[0] - x) < (q[2] + w) / 2 + .8 && Math.abs(q[1] - z) < (q[3] + d) / 2 + .8)) continue; used.push([x, z, w, d]); return [x, z]; } };
  if (stair) { const q = spot(5, 4); if (q) { m.as(MAT.plaster).box(q[0], y, q[1], 5, 3, 4, [.76, .73, .66], ROOF).as(MAT.paint).box(q[0], y, q[1] + 2.02, 1.1, 2.2, .1, GREY).box(q[0], y + 3, q[1], 5.4, .16, 4.4, ZINC); } }
  for (let i = 0; i < n; i++) {
    const t = g();
    if (t < .32) { // هواساز با کانال
      const L = g.r(4.5, 7.5), q = spot(L + 5, 4.5); if (!q) continue; const [x, z] = q; m.as(MAT.paint).box(x, y + .35, z, L, 2.1, 2.4, DUCT).box(x, y + 2.45, z, L + .1, .1, 2.5, GREY); for (const k of [-1, 1]) m.box(x + k * L * .4, y, z, .2, .35, 2.4, GREY);
      m.as(MAT.plain); for (let k = 0; k < 6; k++) m.box(x - L * .22, y + .7 + k * .26, z + 1.21, L * .4, .09, .06, [.24, .25, .26]); m.as(MAT.paint).box(x + L * .3, y + .55, z + 1.22, .9, 1.6, .05, GREY); fan(m, x - L * .25, y + 2.5, z, .85); if (L > 6) fan(m, x + L * .2, y + 2.5, z, .85);
      m.as(MAT.paint).box(x + L / 2 + 1.2, y + 1, z, 2.4, .9, 1, DUCT).box(x + L / 2 + 2.1, y, z, 1, 1.9, 1, DUCT);
    } else if (t < .54) { const q = spot(3, 3); if (!q) continue; const [x, z] = q, c = g.pick([[.72, .69, .58], [.55, .62, .66]]); m.as(MAT.bare); for (const a of [-.55, .55]) for (const k of [-.55, .55]) m.box(x + a, y, z + k, .07, .6, .07, STEEL); m.as(MAT.paint).box(x, y + .6, z, 1.3, 1.15, 1.3, c).box(x, y + 1.75, z, 1.4, .08, 1.4, c); m.as(MAT.plain); for (const k of [1, -1]) for (let j = 0; j < 4; j++) m.box(x, y + .8 + j * .22, z + k * .66, 1, .08, .04, [.30, .28, .23]); m.as(MAT.paint).box(x + 1.1, y + .75, z, 1, .55, .55, DUCT).box(x + 1.5, y, z, .55, 1.2, .55, DUCT); } // کولر آبی
    else if (t < .66) { const q = spot(5, 3.4); if (!q) continue; const [x, z] = q; m.as(MAT.bare); for (const k of [-1.2, 1.2]) for (const j of [-.7, .7]) m.box(x + k, y, z + j, .1, 1, .1, STEEL); m.as(MAT.paint).rod(x, y + 1.75, z, .85, 3.2, g.pick([[.80, .80, .78], [.30, .44, .56]]), 14).beam([x + 1.4, y, z + .9], [x + 1.4, y + 1.2, z + .9], .09, GREY); } // مخزن آب
    else if (t < .78) { const k = g.i(3, 5), q = spot(k * 2.6, 2.6); if (!q) continue; for (let j = 0; j < k; j++) { const x = q[0] + (j - (k - 1) / 2) * 2.6; m.as(MAT.paint).box(x, y, q[1], 1.9, .45, 1.9, GREY); m.as(MAT.glass); for (const s of [1, -1]) { m.quad([x - .85, y + .45, q[1] + s * .85], [x + .85, y + .45, q[1] + s * .85], [x + .85, y + .95, q[1]], [x - .85, y + .95, q[1]], [.36, .42, .44]); m.tri([x + s * .85, y + .45, q[1] + .85], [x + s * .85, y + .45, q[1] - .85], [x + s * .85, y + .95, q[1]], [.36, .42, .44]); } } } // نورگیر
    else if (t < .90) { const k = g.i(2, 4), q = spot(k * 2.4, 2.6); if (!q) continue; for (let j = 0; j < k; j++) { const x = q[0] + (j - (k - 1) / 2) * 2.4, h = g.r(1, 2.2); m.as(MAT.paint).cyl(x, y, q[1], .5, h, ZINC, .5, 10).cyl(x, y + h, q[1], .85, .4, GREY, .25, 10); } } // هواکش
    else { const q = spot(3, 3); if (!q) continue; const [x, z] = q, H = g.r(5, 11); m.as(MAT.bare); for (let k = 0; k < 3; k++) m.beam([x + Math.cos(k * 2.1) * .5, y, z + Math.sin(k * 2.1) * .5], [x, y + H, z], .09, STEEL); for (const k of [.5, .7, .86]) m.box(x, y + H * k, z, 1.8 * (1.2 - k), .06, .06, STEEL); m.box(x, y + H, z, .25, .25, .25, [2, .3, .25]); m.as(MAT.paint).loft([[z - .35, y + 2.4, .1, .1], [z - .2, y + 2.4, .55, .55], [z, y + 2.4, .75, .75]], PALE, { n: 12, sub: 1, x: x + .9 }); }
  }
  if (b.w > 24 && b.d > 14) { const z = b.z + b.d * .5 - 2.2; m.as(MAT.paint); for (let k = 0; k < 2; k++) m.box(b.x, y + .4, z - k * .4, b.w * .8, .2, .2, [[.62, .60, .56], [.52, .30, .24]][k]); for (let i = -2; i <= 2; i++) m.box(b.x + i * b.w * .18, y, z - .2, .3, .4, 1, CONC2); } // لولهٔ روی بام
  m.as(was); return m;
}
// در کرکره‌ای بزرگ با سایه‌بان، حفاظ زرد و سکوی بارگیری؛ یا در آدم‌رو با پله و سایه‌بان
function rollDoor(m, P, u, w, h, col, o = .45) {
  m.as(MAT.concrete); for (const k of [-1, 1]) wallBox(m, P, u + k * (w / 2 + .3), 0, .6, h + .5, o - .1, o + .35, CONC2, true, false); wallBox(m, P, u, h, w + 1.2, .8, o - .1, o + .4, CONC2);
  onWall(m.as(MAT.paint), P, u, .5, w, h - .5, o + .04, col); for (let y = 1; y < h; y += .5) onWall(m, P, u, y, w, .07, o + .07, V.mul(col, .62)); wallBox(m, P, u, .5, w, .3, o + .04, o + .12, DARK, false); onWall(m, P, u + w * .3, .7, 1, 2.1, o + .1, V.mul(col, .75));
  wallBox(m.as(MAT.paint), P, u, h + 1.1, w + 2, .18, o, o + 2.4, ZINC); for (const k of [-1, 1]) { m.as(MAT.bare).beam(P(u + k * w * .45, h + 2.6, o + .1), P(u + k * w * .45, h + 1.2, o + 2.3), .08, STEEL); for (const q of [0, 1.1]) wallBox(m.as(MAT.paint), P, u + k * (w / 2 + .9), 0, .28, 1.7, o + .7 + q, o + .98 + q, YEL); }
  wallBox(m.as(MAT.plain), P, u, h + .3, .7, .28, o + .4, o + .6, WARM);
}
function sideDoor(m, P, u, o = .45) {
  wallBox(m.as(MAT.concrete), P, u, 0, 3, 1.15, o, o + 1.7, CONC2); for (let i = 1; i < 4; i++) wallBox(m, P, u, 0, 2.2, 1.15 - i * .28, o + 1.7 + (i - 1) * .35, o + 1.7 + i * .35, CONC2);
  wallBox(m.as(MAT.paint), P, u, 1.15, 1.7, 2.5, o - .05, o + .1, FRAME); onWall(m, P, u, 1.2, 1.4, 2.25, o + .13, GREY); onWall(m.as(MAT.glass), P, u + .3, 2.3, .4, .8, o + .16, GLASS); wallBox(m.as(MAT.paint), P, u, 3.9, 2.8, .14, o, o + 1.7, ZINC); wallBox(m.as(MAT.plain), P, u, 3.72, .5, .14, o + .2, o + .5, WARM);
  for (const k of [-1, 1]) m.as(MAT.paint).beam(P(u + k * 1.35, 2.2, o + 1.6), P(u + k * 1.35, 1.1, o + 2.7), .06, RAIL).beam(P(u + k * 1.35, 2.2, o + 1.6), P(u + k * 1.35, 2.2, o), .06, RAIL).beam(P(u + k * 1.35, 1.1, o + 1.6), P(u + k * 1.35, 2.2, o + 1.6), .06, RAIL);
}
function doorSet(m, b, g, big) {
  const P = wallAt(b, 0), was = m.mat; if (big) { const n = Math.max(1, Math.round(b.w / 40)), h = Math.min(b.h * .72, 7), c = g.pick([[.36, .46, .52], [.56, .57, .55], [.42, .30, .22]]); for (let i = 0; i < n; i++) rollDoor(m, P, (i + .5) / n * b.w - b.w / 2, Math.min(8, b.w * .3), h, c); if (b.w > 26) sideDoor(m, P, b.w / 2 - 4); } else sideDoor(m, P, g.r(-.25, .25) * b.w);
  m.as(was); return m;
}
// پیاده‌روی بتنی دور ساختمان و محوطهٔ آسفالت جلو
function apron(m, b, yard = 9, side = 2.4) {
  const was = m.mat, q = (x0, x1, z0, z1, y, c) => m.quad([x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0], c), X = b.w / 2 + side, Z = b.d / 2; m.as(MAT.concrete); q(b.x - X, b.x + X, b.z - Z - side, b.z + Z + side, .94, SLAB); if (yard) { m.as(MAT.asphalt); q(b.x - X, b.x + X, b.z + Z + side, b.z + Z + side + yard, .9, YARD); } m.as(was); return m;
}
const pipeRow = (m, a, b, r, col, sup = 0) => { m.as(MAT.paint).beam(a, b, r * 2, col); if (sup) { const n = Math.max(1, Math.round(V.dist(a, b) / sup)); for (let i = 0; i <= n; i++) { const p = V.lerp(a, b, i / n); m.as(MAT.bare).box(p[0], 0, p[2], .25, p[1], .25, STEEL); } } return m; };
// بدنهٔ گرد نرم (مخزن، دودکش، سیلو) از حلقه‌های [ارتفاع، شعاع]
const tube = (m, x, z, rows, col, n = 26) => m.grid(rows.map(([y, r]) => Array.from({ length: n }, (_, i) => [x + Math.cos(i / n * 6.2832) * r, y, z + Math.sin(i / n * 6.2832) * r])), col, true, i => [x, (rows[i][0] + rows[i + 1][0]) / 2 - (Math.abs(rows[i][0] - rows[i + 1][0]) < .1 ? 5 : 0), z]);
const ringRail = (m, x, y, z, r, n = 14) => { for (let i = 0; i < n; i++) { const p = k => [x + Math.cos(k / n * 6.2832) * r, y, z + Math.sin(k / n * 6.2832) * r], a = p(i), b = p(i + 1), u = (q, h) => [q[0], q[1] + h, q[2]]; m.as(MAT.paint).beam(u(a, 1.1), u(b, 1.1), .07, RAIL).beam(u(a, .55), u(b, .55), .05, RAIL).beam(a, u(a, 1.1), .06, RAIL); } };
function stack(m, x, z, h, r) { // دودکش فلزی با سکوی بازدید
  m.as(MAT.concrete).box(x, 0, z, r * 3.2, 1.6, r * 3.2, CONC2); tube(m.as(MAT.paint), x, z, [[1.6, r * 1.25], [h * .12, r], [h * .8, r * .9], [h * .8001, r * .92]], [.66, .66, .64], 20); for (let i = 0; i < 4; i++) tube(m, x, z, [[h * (.8 + i * .05), r * .9], [h * (.85 + i * .05), r * .89]], i % 2 ? PALE : [.62, .16, .11], 20); tube(m.as(MAT.plain), x, z, [[h, r * .89], [h - .02, r * .74], [h - 2, r * .72]], [.06, .055, .05], 20);
  for (const k of [.42, .78]) { const R = r + 1.2, y = h * k; tube(m.as(MAT.bare), x, z, [[y - .12, r * .95], [y - .12, R], [y, R], [y, r * .95]], STEEL, 14); ringRail(m, x, y, z, R - .1, 10); } for (let k = 0; k < h - 3; k += 1.4) m.as(MAT.bare).box(x, 2 + k, z + r * 1.12, .5, .06, .3, STEEL); for (const s of [-.28, .28]) m.box(x + s, 1.6, z + r * 1.15 + .1, .07, h - 3, .07, STEEL); m.box(x + r, h, z, .3, .3, .3, [2, .3, .25]);
}
const STYLES = {
  saw(w, h, d, g) { // کارگاه با بام دندانه‌ای: شیشهٔ رو به شمال و ورق روی شیب
    const m = new Mesh(MAT.plaster), H = h * .68, b = { x: 0, y: 0, z: 0, w, h: H, d }, n = Math.max(4, Math.round(w / 13)), s = w / n, trim = g.pick(TRIM), col = g.pick(CLADC), D = d / 2 + .42; apron(m, b, 9); block(m, b, g, { kind: 'clad', trim, parapet: false, roof: false });
    for (let i = 0; i < n; i++) {
      const x = -w / 2 + i * s, x2 = x + s, l = .7; m.as(MAT.clad).quad([x, h, D], [x2, H, D], [x2, H, -D], [x, h, -D], ZINC); m.quad([x, H + l, D], [x, H, D], [x, H, -D], [x, H + l, -D], col); m.quad([x, H + l, -D], [x, h - .3, -D], [x, h - .3, D], [x, H + l, D], g() < .3 ? WARM : GLASS); m.as(MAT.paint);
      for (let k = 0, q = Math.round(d / 3.2); k <= q; k++) m.quad([x - .08, H + l, -D + k * d / q + .07], [x - .08, H + l, -D + k * d / q - .07], [x - .08, h - .3, -D + k * d / q - .07], [x - .08, h - .3, -D + k * d / q + .07], PALE); m.box(x, h - .3, 0, .5, .35, D * 2 + .5, trim).box(x - .3, H, 0, .5, .3, D * 2, GREY);
      m.as(MAT.clad).tri([x, H, D], [x2, H, D], [x, h, D], col); m.tri([x2, H, -D], [x, H, -D], [x, h, -D], col); if (i % 2) for (const k of [-.25, .25]) m.as(MAT.paint).cyl(x + s * .5, lerp(h, H, .5) - .1, k * d, .55, 1.1, ZINC, .55, 10).cyl(x + s * .5, lerp(h, H, .5) + 1, k * d, .9, .4, GREY, .25, 10);
    }
    doorSet(m, b, g, true); const e = { x: w / 2 - Math.min(14, w * .22), y: 0, z: d / 2 + 5, w: Math.min(24, w * .36), h: Math.max(4.6, h * .36), d: 9 }; block(m, e, g, { ac: .3 }); roofKit(m, e, g, 2, false); ladder(m, wallAt(b, 3), d * .3, H); return m;
  },
  office(w, h, d, g) { // ساختمان کنترل: پایهٔ پهن، بدنهٔ شیشه‌نواری و برج پله
    const m = new Mesh(MAT.plaster), a = { x: 0, y: 0, z: 0, w, h: h * .3, d }, b = { x: -w * .06, y: h * .3, z: -d * .06, w: w * .74, h: h * .52, d: d * .5 }, t = { x: w * .36, y: 0, z: -d * .06, w: w * .13, h, d: d * .34 }, c = { x: -w * .2, y: h * .82, z: -d * .06, w: w * .26, h: h * .18, d: d * .28 }, col = [.80, .78, .73];
    apron(m, a, 12, 4); block(m, a, g, { col: [.70, .64, .54], fh: 5, lit: .35, ac: 0 }); block(m, b, g, { kind: 'strip', col, dark: true, bay: 6.4, fh: 4.3, lit: .3 }); block(m, t, g, { kind: 'blank', col: [.56, .50, .43] }); block(m, c, g, { kind: 'strip', col, dark: true, fh: 5, lit: .5 });
    for (let k = 0; k < 4; k++) { const P = wallAt(t, 0); onWall(m.as(MAT.glass), P, 0, 3 + k * h * .23, t.w * .3, h * .17, .5, k % 2 ? WARM : GLASS); } m.as(MAT.paint); for (const s of [0, 1]) { const P = wallAt(b, s); for (let i = 0, n = Math.round(b.w / 3.2); i <= n; i++) wallBox(m, P, -b.w / 2 + i * b.w / n, .6, .16, b.h - 1, .42, 1.05, PALE, true, false); } // تیغه‌های آفتاب‌گیر
    roofKit(m, { ...a, z: d * .36, d: d * .22 }, g, 6, false); roofKit(m, { ...b, x: b.x + b.w * .24, w: b.w * .48 }, g, 5, false); stairs(m, wallAt(a, 3), 0, a.h);
    const P = wallAt(a, 0); wallBox(m.as(MAT.paint), P, 0, 4.4, 16, .5, .4, 6.5, PALE); wallBox(m, P, 0, 4.35, 16.2, .3, 6.4, 6.6, TRIM[0]); for (const k of [-7, -2.4, 2.4, 7]) m.as(MAT.concrete).cyl(k, 0, d / 2 + 5.8, .32, 4.4, CONC, .32, 12); onWall(m.as(MAT.glass), P, 0, 1.1, 9, 3.1, .5, WARM); m.as(MAT.paint); for (let i = -3; i <= 3; i++) onWall(m, P, i * 1.5, 1.1, .12, 3.1, .56, FRAME); for (let i = 0; i < 3; i++) wallBox(m.as(MAT.concrete), P, 0, 0, 12 + i, 1.4 - i * .2, .42, 3 + i * .5, CONC2);
    const x = c.x, y = h, z = c.z; m.as(MAT.bare); for (let k = 0; k < 4; k++) { const A = q => [x + (k & 1 ? 1 : -1) * q, 0, z + (k & 2 ? 1 : -1) * q], p = A(1.1), q = A(.3); m.beam([p[0], y, p[2]], [q[0], y + 16, q[2]], .14, k % 2 ? STEEL : [.62, .16, .11]); } for (let i = 1; i < 9; i++) { const r = 1.1 - i * .09; m.box(x, y + i * 1.8, z, r * 2, .08, .08, STEEL).box(x, y + i * 1.8, z, .08, .08, r * 2, STEEL).beam([x - r, y + i * 1.8, z - r], [x + r, y + i * 1.8 + 1.7, z - r], .06, STEEL); } m.box(x, y + 16, z, .5, .5, .5, [2, .3, .25]);
    m.as(MAT.paint); for (const [q, r] of [[5, 1.9], [9.5, 1.3]]) m.cyl(x + q, y + 1, z, .18, 1.6, STEEL, .18, 8).loft([[z - .1, y + 3.1, .15, .15], [z + .35, y + 3.1, r * .75, r * .75], [z + .9, y + 3.1, r, r]], PALE, { n: 18, sub: 2, x: x + q, cap: [.60, .61, .60] }); return m;
  },
  vault(w, h, d, g) { // سولهٔ قوسی با نوار نورگیر و هواکش سراسری
    const m = new Mesh(MAT.plaster), H = h * .5, b = { x: 0, y: 0, z: 0, w, h: H, d }, trim = g.pick(TRIM), rc = g.pick([[.66, .68, .68], [.60, .64, .66], [.70, .68, .62]]), N = 16, W1 = w / 2 + .9; apron(m, b, 9); block(m, b, g, { kind: g() < .6 ? 'clad' : 'high', trim, parapet: false, roof: false, pil: w > 60 ? 9 : 0 });
    const pt = (x, i, r = 0) => { const a = i / N * Math.PI, R0 = d / 2 + .9; return [x, H + Math.sin(a) * (h - H + r), Math.cos(a) * (R0 + r)]; }, bays = Math.max(3, Math.round(w / 9)); for (let k = 0; k < bays; k++) { const x0 = -W1 + k * W1 * 2 / bays, x1 = x0 + W1 * 2 / bays, sky = k % 3 === 1; for (let i = 0; i < N; i++) { m.as(MAT.clad); const gl = sky && (i === 4 || i === 5 || i === 10 || i === 11), xs = gl ? [x0, x0 + (x1 - x0) * .3, x0 + (x1 - x0) * .7, x1] : [x0, x1]; for (let j = 0; j < xs.length - 1; j++) m.as(gl && j === 1 ? MAT.glass : MAT.clad).quad(pt(xs[j], i), pt(xs[j + 1], i), pt(xs[j + 1], i + 1), pt(xs[j], i + 1), gl && j === 1 ? [.42, .47, .47] : rc); if (k) m.as(MAT.paint).quad(pt(x0 - .14, i, .1), pt(x0 + .14, i, .1), pt(x0 + .14, i + 1, .1), pt(x0 - .14, i + 1, .1), V.mul(rc, .75)); } }
    for (const s of [-1, 1]) { const x = s * (w / 2 + .42); for (let i = 0; i < N; i++) { const a = pt(x, i), c = pt(x, i + 1), o = [x, H, 0]; s > 0 ? m.as(MAT.clad).tri(c, o, a, rc) : m.as(MAT.clad).tri(a, o, c, rc); const e = pt(s * W1, i, .06), f = pt(s * W1, i + 1, .06), e2 = pt(s * W1, i, -.8), f2 = pt(s * W1, i + 1, -.8); s > 0 ? m.as(MAT.paint).quad(e2, e, f, f2, trim) : m.as(MAT.paint).quad(e, e2, f2, f, trim); } const P = wallAt(b, s > 0 ? 2 : 3); for (let j = 0; j < 5; j++) onWall(m.as(MAT.plain), P, 0, H + (h - H) * .35 + j * .4, Math.min(5, d * .2), .22, .5, [.17, .18, .19]); }
    m.as(MAT.paint).box(0, h - .2, 0, w * .86, 1, 1.6, GREY).box(0, h + .8, 0, w * .86, .14, 2.5, ZINC); doorSet(m, b, g, true); if (d > 24) { rollDoor(m, wallAt(b, 2), 0, Math.min(9, d * .25), Math.min(H * .8, 7), [.36, .46, .52]); const e = { x: -w / 2 - 3.4, y: 0, z: -d * .15, w: 6, h: Math.min(4.4, H * .8), d: d * .4 }; if (w > 60) { block(m, e, g, { ac: .3 }); roofKit(m, e, g, 1, false); } } return m;
  },
  ell(w, h, d, g) { // آزمایشگاه یا اداری با پلان L، برج پله و دودکش هود
    const m = new Mesh(MAT.plaster), a = { x: 0, y: 0, z: -d * .25, w, h: h * .72, d: d * .5 }, b = { x: -w * .3, y: 0, z: d * .24, w: w * .4, h: h * .5, d: d * .5 }, t = { x: w * .5 - 6, y: 0, z: -d * .25, w: 11, h, d: d * .5 + 2 }, col = g.pick(PLAST), kind = g() < .5 ? 'strip' : 'punch';
    apron(m, { x: 0, z: 0, w, d }, 8); block(m, a, g, { col, kind, band: kind === 'punch' }); block(m, b, g, { col: V.mul(col, .92) }); block(m, t, g, { kind: 'blank', col: V.mul(col, .74) }); for (let k = 0; k < 3; k++) onWall(m.as(MAT.glass), wallAt(t, 0), 0, 3 + k * h * .3, 3, h * .2, .5, k ? GLASS : WARM);
    roofKit(m, a, g, 9); roofKit(m, b, g, 5, false); doorSet(m, b, g); stairs(m, wallAt(a, 3), 0, a.h); for (let i = 0; i < 5; i++) m.as(MAT.paint).cyl(-w * .1 + i * 2.2, a.h, -d * .4, .4, 5 + (i % 2), DUCT, .4, 10); return m;
  },
  silo(w, h, d, g) { // سیلوی فلزی موج‌دار با آسانسور و تسمه‌نقاله
    const m = new Mesh(MAT.concrete).box(0, 0, 0, w, 1.2, d, CONC2), n = Math.max(3, Math.round(w / 17)), s = w / n, r = Math.min(s * .44, d * .4);
    for (let i = 0; i < n; i++) { const x = -w / 2 + (i + .5) * s, rows = [[1.2, r]]; for (let k = 1; k <= 12; k++) { const y = 1.2 + h * .72 * k / 12; rows.push([y - .3, r], [y - .15, r + .14], [y, r]); } tube(m.as(MAT.paint), x, 0, rows, [.70, .71, .70], 28); tube(m.as(MAT.clad), x, 0, [[1.2 + h * .72, r + .3], [1.2 + h * .85, 1.4], [1.3 + h * .85, .2]], ZINC, 28); ringRail(m, x, 1.3 + h * .72, 0, r + .1, 16); for (const k of [-.28, .28]) m.as(MAT.bare).box(x + k, 1.2, r + .35, .07, h * .72, .07, STEEL); for (let y = 2; y < h * .72; y += .8) m.box(x, y, r + .35, .56, .06, .06, STEEL); m.as(MAT.paint).box(x, 1.2, r + .1, 2.2, 2.6, .5, GREY); }
    const y = h * .9; m.as(MAT.bare); for (const z of [-1.4, 1.4]) for (const q of [0, 2.4]) m.beam([-w * .47, y + q, z], [w * .47, y + q, z], .2, STEEL); for (let i = 0; i < w / 3; i++) for (const z of [-1.4, 1.4]) m.beam([-w * .47 + i * 3, y + (i % 2) * 2.4, z], [-w * .47 + Math.min(i * 3 + 3, w * .94), y + (1 - i % 2) * 2.4, z], .1, STEEL); m.as(MAT.clad).box(0, y + 1, 0, w * .92, 1.5, 2, [.66, .64, .57]);
    const T = { x: w / 2 - 2.6, y: 0, z: -d / 2 + 2.6, w: 5, h, d: 5 }; block(m, T, g, { kind: 'clad', trim: TRIM[0] }); m.as(MAT.clad); const A = [w / 2 + 2, 1, 6], B = [w / 2 - 3, y, 0]; m.beam(A, B, 1.6, [.60, .58, .52]); return m;
  },
  shed(w, h, d, g) { // ساختمان خدماتی ساده: بام تخت یا شیروانی
    const m = new Mesh(MAT.plaster), b = { x: 0, y: 0, z: 0, w, h, d }, t = g(); apron(m, b, 5);
    if (t < .45) { block(m, b, g, { band: h > 8 && g() < .5, kind: g() < .25 ? 'strip' : 'punch' }); roofKit(m, b, g, Math.round(2 + w * d / 220)); doorSet(m, b, g); if (h > 8) (g() < .5 ? stairs : ladder)(m, wallAt(b, 2), 0, h); }
    else if (t < .65) { block(m, b, g, { mat: MAT.concrete, col: CONC, kind: 'high', pil: 6, trim: null }); roofKit(m, b, g, Math.round(2 + w * d / 260)); doorSet(m, b, g, true); ladder(m, wallAt(b, 3), 0, h); }
    else { // شیروانی فلزی
      const H = h * .74, q = { ...b, h: H }, trim = g.pick(TRIM), X = w / 2 + .9, Z = d / 2 + 1, rc = g.pick([[.66, .68, .68], [.30, .42, .50], [.52, .30, .24], [.62, .61, .55]]); block(m, q, g, { kind: 'clad', trim, parapet: false, roof: false }); m.as(MAT.clad); for (const s of [1, -1]) { m.quad([-s * X, H - .1, s * Z], [s * X, H - .1, s * Z], [s * X, h, 0], [-s * X, h, 0], rc); const x = s * (w / 2 + .42), a = [x, H, s * (d / 2 + .42)], c = [x, H, -s * (d / 2 + .42)]; m.tri(a, c, [x, h - .15, 0], CLADC[1]); m.as(MAT.paint).box(0, H - .35, s * (Z + .1), X * 2, .3, .35, GREY).as(MAT.clad); }
      m.as(MAT.paint).box(0, h - .1, 0, X * 2, .22, .8, V.mul(rc, .8)); for (let i = 0, n = Math.max(2, Math.round(w / 9)); i < n; i++) { const x = -w / 2 + (i + .5) * w / n; m.cyl(x, h - .2, 0, .6, 1.2, ZINC, .6, 10).cyl(x, h + 1, 0, 1, .45, GREY, .25, 10); } doorSet(m, q, g, true);
    } return m;
  },
};
// مدل‌های ثابت سایت
const FACILITY = {
  power() { // نیروگاه گازی: سالن توربین، دو دیگ بازیاب، ورودی هوا، دودکش‌ها و پست برق
    const g = RNG(21), m = new Mesh(MAT.plaster), hall = { x: 0, y: 0, z: -15, w: 50, h: 19, d: 22 }; m.as(MAT.concrete).box(0, 0, 0, 56, .95, 62, SLAB); block(m, hall, g, { kind: 'clad', trim: TRIM[0], pil: 8, col: CLADC[0] }); roofKit(m, hall, g, 7); rollDoor(m, wallAt(hall, 0), 0, 8, 7, [.36, .46, .52]); ladder(m, wallAt(hall, 2), 6, 19);
    m.as(MAT.paint).box(0, 19, -15, 38, 1.6, 4, GREY).box(0, 20.6, -15, 39, .2, 5.4, ZINC);
    for (const x of [-16, 16]) { const c = { x, y: 0, z: 6, w: 9, h: 14, d: 14 }; block(m, c, g, { kind: 'blank', mat: MAT.clad, col: [.62, .63, .61], trim: TRIM[3], pil: 3.4, parapet: false }); for (const y of [5, 10]) { for (const s of [1, -1]) { m.as(MAT.bare).box(x + s * 5.6, y, 6, 1.6, .15, 15, STEEL); rail(m, [x + s * 6.3, y + .1, -1.4], [x + s * 6.3, y + .1, 13.4]); } } m.as(MAT.paint).box(x, 14, 3, 3, 2, 8, DUCT); for (let i = 0; i < 3; i++) m.rod(x, 15.4, 1 + i * 4, 1, 7, [.68, .68, .66], 14); stack(m, x, 18.5, 38, 2.1); m.as(MAT.clad).box(x, 3, 14.6, 5, 6, 5, [.62, .63, .61]); m.as(MAT.paint).box(x, 11, -2.6, 8, 7.4, 4.4, DUCT).as(MAT.plain); for (let i = 0; i < 9; i++) m.box(x, 11.5 + i * .75, -.35, 7.4, .28, .16, [.22, .23, .24]); stairs(m, wallAt(c, 0), 0, 10); }
    for (let i = 0; i < 3; i++) { const x = -7 + i * 7, z = 24; m.as(MAT.concrete).box(x, 0, z, 6, 1.4, 6.4, CONC2).as(MAT.paint).box(x, 1.4, z, 3.4, 3.2, 3.4, [.46, .50, .49]); for (const s of [1, -1]) for (let k = 0; k < 7; k++) m.box(x - 1.5 + k * .5, 1.7, z + s * 2.2, .14, 2.6, .8, [.40, .44, .43]); m.rod(x, 5.6, z - 1, .5, 3, [.46, .50, .49], 12); for (const k of [-1, 0, 1]) { m.as(MAT.glass); for (let j = 0; j < 5; j++) m.cyl(x + k, 4.6 + j * .35, z + .6, .28, .18, [.34, .18, .12], .16, 8); m.as(MAT.bare).cyl(x + k, 6.3, z + .6, .06, .8, STEEL, .06, 6).beam([x + k, 7.1, z + .6], [x + k, 10.5, 29], .06, STEEL); } if (i) m.as(MAT.concrete).box(x - 3.5, 0, z, .4, 6, 7, CONC); }
    m.as(MAT.bare); for (const x of [-12, 12]) m.beam([x, 0, 29], [x, 13, 29], .4, STEEL).beam([x - 1.4, 0, 29], [x, 12, 29], .2, STEEL); m.beam([-12, 11, 29], [12, 11, 29], .5, STEEL).beam([-12, 12.6, 29], [12, 12.6, 29], .3, STEEL); for (let i = 0; i < 12; i++) m.beam([-12 + i * 2, 11 + (i % 2) * 1.6, 29], [-10 + i * 2, 11 + (1 - i % 2) * 1.6, 29], .14, STEEL);
    for (const y of [6, 7]) pipeRow(m, [-23, y, -3], [23, y, -3], .4, y > 6 ? [.62, .60, .56] : [.58, .44, .32]); m.as(MAT.paint).cyl(24, 0, 22, 2.8, 7, PALE, 2.8, 20).cyl(24, 7, 22, 2.8, .9, PALE, .3, 20).cyl(-24, 0, 22, 2.8, 7, PALE, 2.8, 20).cyl(-24, 7, 22, 2.8, .9, PALE, .3, 20); return m;
  },
  tanks() { // مخازن با حلقه‌های جوش، پلهٔ مارپیچ، نرده و دیوارهٔ مهار نشت
    const m = new Mesh(MAT.concrete).box(0, 0, 0, 74, 1, 46, SLAB); for (const s of [1, -1]) m.box(0, 0, s * 22.8, 74, 2.6, .6, CONC).box(s * 36.7, 0, 0, .6, 2.6, 46, CONC); for (const x of [-12, 12]) m.box(x, 0, 0, .5, 2.2, 45, CONC);
    [-24, 0, 24].forEach((x, i) => [-11, 11].forEach((z, j) => { const c = i === 1 && j ? [.60, .62, .60] : [.80, .79, .75], R1 = 8.5, rows = [[1, R1]]; for (let k = 1; k <= 6; k++) rows.push([1 + k * 2.1 - .1, R1], [1 + k * 2.1 - .05, R1 + .07], [1 + k * 2.1, R1]); tube(m.as(MAT.paint), x, z, rows, (q, a) => V.mul(c, .94 + ((q >> 1) * 7 + (a >> 2) * 5) % 4 * .02), 36); tube(m, x, z, [[13.6, 8.75], [13.75, 8.75], [15.3, 1], [15.4, .05]], V.mul(c, .95), 36); ringRail(m, x, 13.8, z, 8.5, 24); m.as(MAT.paint).cyl(x + 2, 14.8, z, .4, 1, GREY, .4, 8).cyl(x - 2.5, 14.6, z + 1.5, .5, .8, GREY, .5, 8);
      const S0 = 26, p = (k, r, dy = 0) => { const a = (k / S0 * 2.7 + (j ? .3 : 3.4)); return [x + Math.cos(a) * r, 1 + k / S0 * 12.7 + dy, z + Math.sin(a) * r]; }; for (let k = 0; k < S0; k++) { m.as(MAT.bare).quad(p(k, 8.6), p(k, 9.5), p(k + 1, 9.5, -.49), p(k + 1, 8.6, -.49), STEEL); m.as(MAT.paint).beam(p(k, 9.5, 1), p(k + 1, 9.5, 1), .07, RAIL); if (k % 3 === 0) m.beam(p(k, 9.5), p(k, 9.5, 1), .06, RAIL); m.as(MAT.bare).beam(p(k, 9.5, -.1), p(k + 1, 9.5, -.1), .14, STEEL); }
      pipeRow(m, [x, 2, z - Math.sign(z) * 8.4], [x, 2, Math.sign(z) * .9], .35, [.62, .60, .56]); m.as(MAT.paint).box(x, 1.5, Math.sign(z) * 1.6, 1.1, 1.1, .9, [.62, .16, .11]); }));
    for (let k = 0; k < 3; k++) pipeRow(m, [-34, 2 + k * .1, -.7 + k * .7], [34, 2 + k * .1, -.7 + k * .7], .24, [[.62, .60, .56], [.55, .42, .32], [.50, .55, .57]][k], k ? 0 : 9); for (const x of [-12, 12]) { m.as(MAT.bare).box(x, 3.2, 0, 1.2, .12, 6, STEEL); rail(m, [x - .6, 3.3, -3], [x - .6, 3.3, 3]); rail(m, [x + .6, 3.3, -3], [x + .6, 3.3, 3]); }
    const e = { x: 32, y: 0, z: 0, w: 7, h: 4.4, d: 9 }; block(m, e, RNG(5), { ac: 0 }); m.as(MAT.paint).box(-32, 0, 0, 3, 2.6, 3, [.62, .16, .11]); return m;
  },
  cooling() { // برج خنک‌کن مکنده: حوض، دریچهٔ هوا، سکوی پروانه و لولهٔ پخش آب
    const m = new Mesh(MAT.concrete).box(0, 0, 0, 72, 1.8, 26, CONC2), n = 5, s = 14; m.as(MAT.clad).box(0, 5.2, 0, 69, 3.8, 21, [.60, .62, .58], ROOF); m.as(MAT.plain).box(0, 1.8, 0, 66, 3.4, 18, [.07, .075, .08]); m.as(MAT.paint);
    for (const k of [1, -1]) { for (let i = 0; i < 6; i++) m.quad([-34.4 * k, 2 + i * .55, k * 10.9], [34.4 * k, 2 + i * .55, k * 10.9], [34.4 * k, 2.4 + i * .55, k * 9.9], [-34.4 * k, 2.4 + i * .55, k * 9.9], [.58, .60, .56]); for (let i = 0; i <= n * 2; i++) m.as(MAT.concrete).box(-34.2 + i * 6.84, 1.8, k * 10.7, .5, 3.5, .7, CONC).as(MAT.paint); }
    for (let i = 0; i < n; i++) { const x = -28 + i * s; tube(m.as(MAT.paint), x, 0, [[9, 5.6], [10.2, 5], [12.4, 4.9], [14, 5.3]], [.72, .73, .70], 30); tube(m.as(MAT.plain), x, 0, [[14, 5.3], [14, 5.1], [12.4, 4.7], [10.5, 4.75], [10.4, .02]], [.10, .105, .11], 30); for (let k = 0; k < 6; k++) { const a = k * 1.0472 + i, c = Math.cos(a), q = Math.sin(a), P = (r, w, y) => [x + c * r - q * w, y, q * r + c * w]; m.as(MAT.paint).quad(P(.8, .45, 12.1), P(4.6, .35, 12.05), P(4.6, -.35, 12.3), P(.8, -.45, 12.5), [.56, .57, .56]); } m.cyl(x, 11.6, 0, .9, 1, GREY, .7, 12); m.as(MAT.bare).rod(x + 3.6, 11.7, 0, .14, 5, STEEL, 8).as(MAT.paint).box(x + 6.6, 9, 0, 1.4, 1.2, 1, [.24, .38, .50]); pipeRow(m, [x, 9.9, 8.6], [x, 1.8, 12.2], .45, [.36, .48, .54]); }
    pipeRow(m, [-34, 1.7, 12.3], [34, 1.7, 12.3], .6, [.36, .48, .54]); for (const k of [1, -1]) { rail(m, [-34.4, 9, k * 10.4], [34.4, 9, k * 10.4]); rail(m, [k * 34.4, 9, -10.4], [k * 34.4, 9, 10.4]); } stairs(m, wallAt({ x: 0, y: 0, z: 0, w: 69, h: 9, d: 21 }, 2), 0, 9, .1); return m;
  },
  hall(X2 = 190, Z2 = 150) { // تالار زیرزمینی: از بالا فقط خاکریز، ورودی و هواکش دیده می‌شود
    const g = RNG(9), m = new Mesh(MAT.ground), X = X2 / 2, Z = Z2 / 2, h = 7, NX = 26, NZ = 22, hh = (x, z) => { const e = Math.min(X - Math.abs(x), Z - Math.abs(z)), t = clamp(e / 19, 0, 1); return h * t * t * (3 - 2 * t) * (.94 + .12 * vnoise(x * .06 + 9, z * .06)) + (e > 0 ? (vnoise(x * .15, z * .15) - .5) * .5 * t : 0); };
    m.grid(Array.from({ length: NZ + 1 }, (_, j) => Array.from({ length: NX + 1 }, (_, i) => { const x = -X + i * X2 / NX, z = Z - j * Z2 / NZ; return [x, z > Z - 24 && Math.abs(x) < 11 ? Math.min(hh(x, z), 0) : hh(x, z), z]; })), [.64, .52, .38]);
    m.as(MAT.concrete).box(0, 0, Z - 22, 26, 10, 14, CONC, ROOF).box(0, 10, Z - 15.4, 27, 1.1, 1.4, CONC2); const P = wallAt({ x: 0, y: 0, z: Z - 22, w: 26, h: 10, d: 14 }, 0); for (const s of [1, -1]) { m.quad(...(s > 0 ? [[13, 0, Z - 15], [13, 0, Z + 1], [13, 1.4, Z + 1], [13, 10, Z - 15]] : [[-13, 0, Z + 1], [-13, 0, Z - 15], [-13, 10, Z - 15], [-13, 1.4, Z + 1]]), CONC); m.quad(...(s > 0 ? [[12.2, 0, Z + 1], [12.2, 0, Z - 15], [12.2, 10, Z - 15], [12.2, 1.4, Z + 1]] : [[-12.2, 0, Z - 15], [-12.2, 0, Z + 1], [-12.2, 1.4, Z + 1], [-12.2, 10, Z - 15]]), CONC); m.quad([s * 12.6 - .4, 10, Z - 15], [s * 12.6 - .4, 1.4, Z + 1], [s * 12.6 + .4, 1.4, Z + 1], [s * 12.6 + .4, 10, Z - 15], CONC2); }
    m.quad([-12.2, .95, Z + 6], [12.2, .95, Z + 6], [12.2, .6, Z - 15], [-12.2, .6, Z - 15], SLAB); for (const s of [1, -1]) { wallBox(m.as(MAT.paint), P, s * 3.6, .6, 7, 7, 0, .5, [.38, .42, .40]); for (let i = 0; i < 4; i++) wallBox(m, P, s * 3.6, 1.2 + i * 1.7, 6.8, .35, .5, .75, [.30, .33, .32]); wallBox(m, P, s * 7.6, 1, .7, 6.2, 0, .9, STEEL); for (const q of [6, 10]) m.box(s * 10.8, 0, Z - q, .4, 1.5, .4, YEL); } wallBox(m.as(MAT.concrete), P, 0, 7.9, 17, .7, 0, 2.6, CONC2); wallBox(m.as(MAT.plain), P, 0, 7.6, 3, .25, .6, 1.2, WARM);
    for (const a of [-.55, -.21, .21, .55].map(q => q * X)) for (const b of [-.43, .30].map(q => q * Z)) { const y = hh(a, b) - .4; m.as(MAT.concrete).box(a, y, b, 7, 3, 7, CONC, ROOF); m.as(MAT.plain); for (const s of [1, -1]) for (let i = 0; i < 4; i++) m.box(a, y + 1 + i * .42, b + s * 3.51, 5, .18, .08, [.16, .17, .18]).box(a + s * 3.51, y + 1 + i * .42, b, .08, .18, 5, [.16, .17, .18]); tube(m.as(MAT.paint), a, b, [[y + 3, .9], [y + 4.6, .9], [y + 4.6, 1.7], [y + 5.2, 1.6], [y + 5.7, .1]], ZINC, 16); }
    const e = { x: X * .42, y: 0, z: Z - 9, w: 13, h: 4.6, d: 8 }; block(m, e, g, { ac: 0, gap: .5 }); roofKit(m, e, g, 2, false); sideDoor(m, wallAt(e, 0), 0); return m;
  },
};
// دیوار پیرامونی: قاب‌های بتنی پیش‌ساخته، سیم خاردار، برج دیده‌بانی و دروازه
function siteWall(L) {
  const m = new Mesh(MAT.concrete), X = L.w / 2, Z = L.d / 2, c = [.68, .63, .54];
  const run = (x0, z0, x1, z1) => { const l = Math.hypot(x1 - x0, z1 - z0), al = z0 === z1, n = Math.round(l / 8), B = (t, y, w, h, d, col) => m.box(lerp(x0, x1, t), y, lerp(z0, z1, t), al ? w : d, h, al ? d : w, col); B(.5, 0, l, 5, .5, c); B(.5, 5, l, .3, .8, CONC2); B(.5, 0, l, .9, .9, CONC2); for (let i = 0; i <= n; i++) { B(i / n, 0, .7, 5.5, .9, V.mul(c, .88)); const x = lerp(x0, x1, i / n), z = lerp(z0, z1, i / n), o = al ? [0, Math.sign(z0) * .8] : [Math.sign(x0) * .8, 0]; m.as(MAT.bare).beam([x, 5.3, z], [x + o[0], 6.7, z + o[1]], .12, STEEL).as(MAT.concrete); } for (let k = 1; k < 4; k++) { const q = k / 3 * .8 * (al ? Math.sign(z0) : Math.sign(x0)), y = 5.3 + k / 3 * 1.4; m.as(MAT.bare).beam(al ? [x0, y, z0 + q] : [x0 + q, y, z0], al ? [x1, y, z1 + q] : [x1 + q, y, z1], .06, STEEL).as(MAT.concrete); } };
  run(-X, -Z, X, -Z); for (const k of [1, -1]) { run(k * X, -Z, k * X, Z); run(k * 30, Z, k * X, Z); }
  const tower = (x, z) => { m.as(MAT.concrete).box(x, 0, z, 5, 11, 5, V.mul(c, .95)).box(x, 11, z, 7.4, .5, 7.4, CONC2).box(x, 11.5, z, 5.6, 1.1, 5.6, c).as(MAT.glass).box(x, 12.6, z, 5.2, 1.6, 5.2, GLASS).as(MAT.paint); for (const a of [-1, 1]) for (const b of [-1, 1]) m.box(x + a * 2.6, 12.6, z + b * 2.6, .4, 1.6, .4, PALE); for (const a of [-.9, .9]) m.box(x + a, 12.6, z, .14, 1.6, 5.3, FRAME).box(x, 12.6, z + a, 5.3, 1.6, .14, FRAME); m.box(x, 14.2, z, 7, .35, 7, ZINC); for (const a of [-1, 1]) { rail(m, [x - 3.6, 11.5, z + a * 3.6], [x + 3.6, 11.5, z + a * 3.6]); rail(m, [x + a * 3.6, 11.5, z - 3.6], [x + a * 3.6, 11.5, z + 3.6]); } m.box(x, 14.5, z, .9, .7, .6, FRAME).box(x, 14.6, z + .32, .7, .5, .06, [2.2, 2, 1.5]); ladder(m, wallAt({ x, y: 0, z, w: 5, h: 11, d: 5 }, z > 0 ? 1 : 0), 0, 11, 0); };
  for (const k of [1, -1]) for (let z = -Z; z <= Z + 1; z += L.d / 4) tower(k * X, z); // دروازه با دو اتاق نگهبانی، سایه‌بان و راه‌بند
  const g = RNG(4); for (const k of [1, -1]) { const b = { x: k * 23, y: 0, z: Z, w: 13, h: 8, d: 12 }; block(m, b, g, { col: PLAST[0], ac: .2 }); roofKit(m, b, g, 3, false); sideDoor(m, wallAt(b, k > 0 ? 3 : 2), 0); for (const z of [-4, 4]) m.as(MAT.paint).cyl(k * 14, 0, Z + z, .4, 8.6, PALE, .4, 12); m.box(k * 7, 1.9, Z + 5, 12, .22, .16, PALE); for (let i = 0; i < 6; i++) m.box(k * (2 + i * 2), 1.89, Z + 5, 1, .24, .18, [.72, .14, .10]); m.box(k * 13.6, 0, Z + 5, .9, 1.9, .9, YEL); m.as(MAT.concrete); for (let i = 0; i < 3; i++) m.box(k * 12, 1, Z + 14 + i * 9, .8, 1.1, 5, CONC); }
  m.as(MAT.paint).box(0, 8.6, Z, 32, 1, 12, PALE).box(0, 8.7, Z + 6.1, 32.2, .8, .2, TRIM[0]); for (const x of [-9, 0, 9]) m.as(MAT.plain).box(x, 8.45, Z, 2.4, .16, .6, WARM); return m;
}
