'use strict';
/* رهگیری: بدنهٔ واقعی هر جت از پیش به دماغه، تنه، دو بال و دم بریده می‌شود تا موقع اصابت همان جت از هم بپاشد.
   صحنهٔ سینمایی، دو ثانیهٔ آخر را از روی مسیر ضبط‌شده نشان می‌دهد؛ بقیهٔ نبرد در این مدت می‌ایستد. */
let wrecks = [], kc = null;
const rand3 = () => V.norm([rnd(-1, 1) || .1, rnd(-1, 1), rnd(-1, 1)]);
function spin(v, w, dt) { const l = V.len(w), a = l * dt; if (a < 1e-6) return v; const k = V.mul(w, 1 / l), c = Math.cos(a), s = Math.sin(a); return V.add(V.add(V.mul(v, c), V.cross(k, v), s), k, V.dot(k, v) * (1 - c)); }
function fragJet(c) {
  const v = c.body.v.concat(c.glass.v); for (const p of c.parts) if (p.kind !== 'gear') { const o = p.kind === 'door' ? p.p : [0, 0, 0], q = p.mesh.v; for (let i = 0; i < q.length; i += 9) v.push(q[i] + o[0], q[i + 1] + o[1], q[i + 2] + o[2], q[i + 3], q[i + 4], q[i + 5], q[i + 6], q[i + 7], q[i + 8]); }
  let z0 = 1e9, z1 = -1e9, hx = 0; for (let i = 0; i < v.length; i += 9) { z0 = Math.min(z0, v[i + 2]); z1 = Math.max(z1, v[i + 2]); hx = Math.max(hx, Math.abs(v[i])); }
  const L = z1 - z0, rw = hx * (hx > 14 ? .36 : .30), za = z0 + L * .31, zb = z0 + L * .74, B = { nose: [], mid: [], left: [], right: [], tail: [] }, sec = { a: [0, 0, 9, -9], b: [0, 0, 9, -9], w: [9, -9, 9, -9] };
  for (let i = 0; i < v.length; i += 27) {
    const x = (v[i] + v[i + 9] + v[i + 18]) / 3, y = (v[i + 1] + v[i + 10] + v[i + 19]) / 3, z = (v[i + 2] + v[i + 11] + v[i + 20]) / 3, j = (hash(x * 9 | 0, z * 9 | 0) - .5) * .5, k = z > zb + j ? 'tail' : Math.abs(x) > rw + j && z > za - L * .06 ? x > 0 ? 'right' : 'left' : z < za + j ? 'nose' : 'mid'; for (let q = 0; q < 27; q++) B[k].push(v[i + q]);
    for (const [s, zc] of [[sec.a, za], [sec.b, zb]]) if (Math.abs(z - zc) < 1.2 && Math.abs(x) < rw) { s[1] = Math.max(s[1], Math.abs(x)); s[2] = Math.min(s[2], y); s[3] = Math.max(s[3], y); } if (Math.abs(Math.abs(x) - rw) < 1) { const s = sec.w; s[0] = Math.min(s[0], z); s[1] = Math.max(s[1], z); s[2] = Math.min(s[2], y); s[3] = Math.max(s[3], y); }
  }
  // مقطع بریده: دیوارهٔ تاریک، قاب‌ها و لوله‌های بیرون‌زده
  const g = RNG(77), out = [], SOOT = [.045, .043, .042], cut = (m, s, z, d) => { if (s[1] < .2 || s[3] <= s[2]) return; const y = (s[2] + s[3]) / 2, rx = s[1] * .8, ry = (s[3] - s[2]) * .4, P = (a, k, q) => [Math.cos(a) * rx * k, y + Math.sin(a) * ry * k, z + q * d]; m.as(MAT.plain); for (let i = 0; i < 18; i++) { const a = i / 18 * 6.283, b = (i + 1) / 18 * 6.283; m.tri([0, y, z - .5 * d], P(a, 1, 0), P(b, 1, 0), SOOT); if (g() < .7) m.tri(P(a, 1.02, -.1), P(b, 1.02, -.1), P((a + b) / 2, .98, g.r(.25, .9)), [.20, .19, .18]); } for (let i = 0; i < 9; i++) { const a = g.r(0, 6.28), k = g.r(.2, .85), q = P(a, k, g.r(.3, 1.3)); m.as(MAT.bare).beam(P(a, k, -.5), [q[0] + g.r(-.2, .2), q[1] + g.r(-.2, .2), q[2]], g.r(.05, .13), [.34, .32, .30]); } };
  for (const k in B) {
    if (B[k].length < 270) continue; const m = new Mesh(MAT.skin), gore = new Mesh(MAT.bare); m.v = B[k]; const n = m.v.length / 9; let cg = [0, 0, 0]; for (let i = 0; i < m.v.length; i += 9) cg = [cg[0] + m.v[i] / n, cg[1] + m.v[i + 1] / n, cg[2] + m.v[i + 2] / n]; let r = 0; for (let i = 0; i < m.v.length; i += 9) r = Math.max(r, Math.hypot(m.v[i] - cg[0], m.v[i + 1] - cg[1], m.v[i + 2] - cg[2]));
    if (k === 'nose') cut(gore, sec.a, za, 1); if (k === 'mid') { cut(gore, sec.a, za, -1); cut(gore, sec.b, zb, 1); } if (k === 'tail') cut(gore, sec.b, zb, -1); if (k === 'left' || k === 'right') { const s = k === 'right' ? 1 : -1, w = sec.w; for (let i = 0; i < 9; i++) { const z = lerp(w[0], w[1], (i + .5) / 9), y = (w[2] + w[3]) / 2; gore.as(MAT.bare).beam([s * (rw + .4), y, z], [s * (rw - g.r(.1, .8)), y + g.r(-.2, .2), z + g.r(-.3, .3)], g.r(.06, .16), i % 2 ? [.34, .32, .30] : SOOT); } }
    out.push({ kind: k, mesh: upload(m), gore: gore.v.length ? upload(gore) : null, c: cg, r });
  } return out;
}
// انفجار در هوا: ابر آتش با سرعت خود جت جلو می‌رود و بعد عقب می‌ماند
function airburst(p, vel, q) {
  const at = G.mode === 'kill' ? camP : P.pos; SND.boom(V.dist(p, at) * (G.mode === 'kill' ? .3 : 1), q * 1.6, { p, slow: G.mode === 'kill' ? .82 : 1 }); G.shake = Math.max(G.shake, clamp(q / 40, .1, .7) / (1 + V.dist(p, at) / 160)); G.boom = { p: p.slice(), q: q * .8, t: G.t };
  const bv = V.mul(vel, .75), S = [.15, .14, .13];
  puff(p, V.mul(vel, .8), .11, q * 1.2, q * 2.4, [1, .95, .82], { a: 1, fire: 1, drag: .8 }); puff(p, V.mul(vel, .8), .30, q * .6, q * 13, [.85, .87, .9], { a: .20, kind: 2, drag: .6 });
  for (let i = 0; i < 58; i++) { const c = i < 24, d = rand3(), s = q * (c ? rnd(.1, .55) : rnd(.5, 1.7)); puff(V.add(p, d, q * rnd(.03, c ? .12 : .25)), V.add(V.mul(vel, rnd(.55, .85)), d, s), rnd(2.4, 6), q * rnd(.2, .34), q * rnd(.8, 1.6), S.map(x => x * rnd(.8, 1.3)), { a: .95, hot: rnd(1.05, 1.5), cool: c ? rnd(.9, 1.6) : rnd(1.6, 3), drag: 1.8, g: -1.5 }); }
  for (let i = 0; i < 5; i++) puff(p, V.add(bv, rand3(), q * rnd(1.4, 3.4)), rnd(.5, 1.5), q * .07, 1, S, { tr: q * .06, bv, g: 18, drag: .9 }); // تکه‌های سوزان با رد دود
  for (let i = 0; i < 60; i++) puff(p, V.add(V.mul(vel, rnd(.6, .9)), rand3(), q * rnd(2, 7)), rnd(.4, 1.6), rnd(.8, 1.8), 1, [1.7, rnd(.8, 1.2), .42], { a: 1, kind: 1, bv, g: 20, drag: .8 }); // جرقه
}
function addWreck(c, fr, o) {
  const x = o.ax, cg = V.mul(fr.reduce((s, f) => V.add(s, f.c), [0, 0, 0]), 1 / fr.length), heavy = fr.some(f => f.kind === 'mid'), w = { id: c.id, fr, cg, heavy, light: fr.length === 1 && (fr[0].kind === 'left' || fr[0].kind === 'right'), r: Math.max(...fr.map(f => f.r)), f: x.f, u: x.u, x: x.r, vel: o.vel, w: o.w, t: 0, fuse: o.fuse || 0, main: !!o.main, em: 0, burn: rnd(5, 9), tint: rnd(.66, .84) };
  w.pos = V.add(V.add(V.add(o.org, x.r, cg[0]), x.u, cg[1]), x.f, -cg[2]); wrecks.push(w); if (wrecks.length > 34) wrecks.shift(); return w;
}
const wreckMat = w => M4.basis(V.add(V.add(V.add(w.pos, w.x, -w.cg[0]), w.u, -w.cg[1]), w.f, w.cg[2]), w.x, w.u, w.f);
function breakUp(c, by) { // اصابت: یک تکه همان لحظه کنده می‌شود و بقیهٔ جت آتش‌گرفته می‌چرخد تا دوباره منفجر شود
  const F = W.planes[c.spec.id].frag, x = c.ax, q = c.spec.rad * 1.5, d = by && by.pos ? V.sub(by.pos, c.pos) : rand3(), side = V.dot(d, x.r), fore = V.dot(d, x.f), low = (c.agl ?? 500) < 60, id = { id: c.spec.id }; c.burst = true;
  const kind = low ? null : Math.abs(side) > Math.abs(fore) * .7 || c.spec.id === 'b2' ? side > 0 ? 'right' : 'left' : fore < 0 ? 'tail' : Math.random() < .5 ? 'nose' : 'left', off = F.filter(f => f.kind === kind), rest = F.filter(f => f.kind !== kind);
  airburst(V.add(c.pos, V.len(d) > .1 ? V.norm(d) : x.u, 3), c.vel, low ? q * 1.8 : q); shatter(c.pos, [1.3, .25, 1.3], 14, [.20, .20, .20], V.mul(c.vel, .7), 34);
  for (const f of off) addWreck(id, [f], { ax: x, org: c.pos, vel: V.add(V.add(V.mul(c.vel, .93), x.r, (kind === 'left' ? -1 : kind === 'right' ? 1 : 0) * 14), x.u, 12), w: V.add(V.mul(x.f, (kind === 'left' ? -1 : 1) * rnd(5, 8)), x.r, rnd(-4, 4)) });
  if (!low) addWreck(id, rest, { ax: x, org: c.pos, vel: V.add(c.vel.slice(), rand3(), 5), w: V.add(V.mul(x.f, (kind === 'left' ? -1 : 1) * rnd(1.8, 3.4)), x.r, rnd(-.7, .9)), fuse: rnd(.6, .85), main: true }); else splitWreck(id, rest, x, c.pos, c.vel, 16);
}
function splitWreck(id, fr, ax, org, vel, pow) { for (const f of fr) { const o = V.add(V.add(V.mul(ax.r, f.c[0]), ax.u, f.c[1]), ax.f, -f.c[2]), n = V.len(o) > .3 ? V.norm(o) : rand3(); addWreck(id, [f], { ax, org, vel: V.add(V.add(V.mul(vel, rnd(.82, 1)), n, pow * rnd(.7, 1.3)), rand3(), pow * .4), w: V.mul(rand3(), f.kind === 'mid' ? rnd(1.2, 2.6) : rnd(3, 7)), main: f.kind === 'mid' }); } }
function updateWrecks(dt) {
  for (const w of wrecks.slice()) {
    w.t += dt; if (w.rest) { if (w.t < 16 && w.heavy && Math.random() < dt * 9) puff(V.add(w.pos, [0, 1, 0]), [rnd(1, 3), rnd(6, 11), 0], rnd(3, 6), 3, 13, [.10, .095, .09], { a: .4, drag: .2 }); continue; }
    if (w.fuse && w.t > w.fuse) { wrecks.splice(wrecks.indexOf(w), 1); const ax = { f: w.f, u: w.u, r: w.x }, org = V.add(V.add(V.add(w.pos, w.x, -w.cg[0]), w.u, -w.cg[1]), w.f, w.cg[2]); airburst(w.pos, w.vel, w.r * 2.1); shatter(w.pos, [1.6, .3, 1.6], 16, [.18, .18, .18], V.mul(w.vel, .8), 44); splitWreck({ id: w.id }, w.fr, ax, org, w.vel, 24); continue; }
    const s = V.len(w.vel), k = w.light ? .0026 : w.fr.length > 1 ? .0007 : .0011; w.vel = V.add(V.mul(w.vel, 1 / (1 + k * s * dt)), [0, -GR, 0], dt); if (w.light) w.vel = V.add(w.vel, w.u, Math.sin(w.t * 5) * 9 * dt * 6); w.w = V.mul(w.w, Math.exp(-dt * .06)); w.f = V.norm(spin(w.f, w.w, dt)); w.u = spin(w.u, w.w, dt); w.u = V.norm(V.sub(w.u, V.mul(w.f, V.dot(w.u, w.f)))); w.x = V.cross(w.f, w.u); const a = w.pos; w.pos = V.add(a, w.vel, dt);
    if (w.t < w.burn && V.dist(w.pos, camP) < 9000) { // آتش و رد دود سیاه؛ بر اساس مسافت پخش می‌شود تا رد یکدست بماند
      w.em += s * dt; const st = w.light ? 2.6 : w.heavy ? 1.9 : 2.2; for (let n = 0; w.em > st && n < 9; n++) { w.em -= st * rnd(.6, 1.4); const p = V.add(V.lerp(a, w.pos, clamp(1 - w.em / Math.max(s * dt, .01), 0, 1)), rand3(), w.r * .14), z = w.heavy ? 1 : .6; puff(p, V.add(V.mul(w.vel, rnd(.3, .5)), rand3(), 3), rnd(1.8, 4.6), rnd(1.5, 2.6) * z, rnd(8, 14) * z, [.13, .121, .114], { a: rnd(.45, .75), hot: rnd(.7, 1.25), cool: rnd(9, 20), drag: 1.6, g: -1.2 }); if (n % 2 === 0) puff(V.add(p, rand3(), w.r * .1), V.add(V.mul(w.vel, rnd(.8, .98)), rand3(), 4), rnd(.12, .32), 2.6 * z, 3.4 * z, [.1, .09, .08], { a: .95, hot: 1.3, cool: 2.5, drag: .8 }); }
    }
    const y = groundAt(w.pos[0], w.pos[2]); if (w.pos[1] > y + w.r * .25) continue;
    if (onWater(w.pos[0], w.pos[2])) { splash([w.pos[0], lake.y, w.pos[2]], w.heavy ? 26 : 12); wrecks.splice(wrecks.indexOf(w), 1); continue; }
    if (w.heavy || w.fr.length > 1) { w.pos[1] = y + 2; explode(w.pos.slice(), 26); crater([w.pos[0], y, w.pos[2]], 9); fires.push({ pos: [w.pos[0], y + 2, w.pos[2]], r: 6, size: 7, t: 30 }); } else for (let i = 0; i < 6; i++) puff([w.pos[0], y + 1, w.pos[2]], [rnd(-9, 9), rnd(4, 12), rnd(-9, 9)], rnd(1.2, 2.4), 2, 9, [.60, .50, .38], { a: .45 });
    const n = groundNormal(w.pos[0], w.pos[2]); w.rest = true; w.t = 0; w.tint *= .6; w.u = V.norm(V.add(n, rand3(), .25)); w.f = V.norm(V.sub(w.f, V.mul(w.u, V.dot(w.f, w.u)))); w.x = V.cross(w.f, w.u); w.pos = [w.pos[0], y + .6, w.pos[2]];
  }
  wrecks = wrecks.filter(w => !(w.rest && w.t > 70));
}
// ---------- ضبط مسیر ----------
function record(o, p, a) { const h = o.hist ||= []; h.push({ t: G.t, p, a, v: o.vel }); if (h.length > 260) h.splice(0, 90); }
function poseAt(h, t) { let i = h.length - 1; while (i > 0 && h[i - 1].t > t) i--; const b = h[i], a = h[Math.max(i - 1, 0)], k = b.t > a.t ? clamp((t - a.t) / (b.t - a.t), 0, 1) : 1; return { p: V.lerp(a.p, b.p, k), a: b.a, v: b.v }; }
// ---------- صحنهٔ رهگیری ----------
function wantKill(c, by) { return G.kcam && !G.pilot && G.mode === 'fly' && !c.kc && c.hist && c.hist.length > 20 && (by && by.mine || c === P) && !P.dead; }
function startKill() {
  const { c, by } = G.kp; G.kp = null; if (!c.alive || G.mode !== 'fly') return; const m = by && by.hist && by.hist.length > 12 ? by : null, T = G.t; if (m) m.hist.push({ t: T, p: m.hit || c.pos, a: m.dir, v: m.vel });
  kc = { c, by, m, me: c === P, T, G0: T, t: 0, i: m ? 0 : 1, ds: 0, s: 0, hide: false, cam: [camP, camF, camU, camR, fov], span: m ? Math.min(1.9, T - m.hist[0].t, T - c.hist[0].t) : Math.min(.9, T - c.hist[0].t), a: 0 }; if (m && kc.span < .7) kc.i = 1;
  if (m) { const H = m.hist.filter(h => h.t > T - kc.span - .1); PT.list = PT.list.filter(q => !H.some(h => V.dist(h.p, q.p) < 26)); } // دود قبلی همین موشک پاک می‌شود تا رد تازه از نو کشیده شود
  kc.s = -(kc.i ? Math.min(kc.span, m ? .34 : .9) : kc.span); kc.s0 = kc.s; G.mode = 'kill'; G.hit = 0; G.flash = 0; G.shake = 0; SND.pad(kc.me ? 41 : 49, 5); SND.burst(1.3, 300, 2600, .3, 'bandpass'); tickKill(0);
}
const KD = [1.6, 1.55, 4.7], killCut = () => { if (kc && kc.t > .35) endKill(); };
function tickKill(dt) {
  if (!kc) return; const { c, m } = kc; kc.t += dt; G.flash = Math.max(0, G.flash - dt * 2.6); G.shake *= Math.exp(-dt * 3);
  if (kc.i < 2) {
    const k = clamp(kc.t / KD[kc.i], 0, 1), to = kc.i ? 0 : -.34, s = kc.i ? lerp(kc.s0, 0, 1 - Math.pow(1 - k, 1.7)) : lerp(kc.s0, to, k); kc.ds = Math.max(0, s - kc.s); kc.s = s;
    const q = poseAt(c.hist, kc.T + s); c.pos = q.p; c.ax = q.a; c.vel = q.v; wake(c, kc.ds);
    if (m) { const o = poseAt(m.hist, kc.T + s); kc.mp = o.p; kc.md = V.len(o.v) > 1 ? V.norm(o.v) : m.dir; const b = V.add(o.p, kc.md, -2.6), on = m.t + s < (MISSILE[m.type] || { burn: 0 }).burn, n = Math.max(1, Math.round(V.len(o.v) * kc.ds / 2.5)); if (kc.ds > 0) for (let i = 0; i < Math.min(n, 14); i++) puff(V.add(b, o.v, -kc.ds * i / n), [rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)], on ? 2.4 : .9, on ? 1 : .35, on ? 5 : 1.6, [.90, .89, .87], { a: on ? .5 : .22 }); if (on) puff(V.add(b, o.v, -kc.ds), V.mul(o.v, 1), .035, 1, .5, [1, .78, .42], { a: 1, fire: 1 }); }
    else if (Math.random() < dt * 26) { const p = V.add(V.add(V.add(c.pos, c.ax.f, rnd(-6, 4)), c.ax.r, rnd(-3, 3)), c.ax.u, .8); for (let i = 0; i < 5; i++) puff(p, V.add(V.mul(c.vel, .85), rand3(), 26), rnd(.1, .35), .5, .1, [1, .8, .45], { a: 1, fire: 1, g: 12 }); puff(p, V.mul(c.vel, .6), .9, .8, 4, [.2, .19, .18], { a: .5 }); }
    if (k >= 1) { kc.t = 0; kc.i++; if (kc.i === 1) { kc.s0 = kc.s; SND.burst(1.2, 240, 1800, .22, 'bandpass'); } else { const e = c.hist[c.hist.length - 1]; c.pos = e.p; c.ax = e.a; c.vel = e.v; kc.hide = true; G.flash = .75; breakUp(c, { pos: m ? kc.mp : V.add(c.pos, rand3(), 4) }); kc.base = c.pos.slice(); kc.bv = c.vel.slice(); } }
  } else {
    kc.ds = dt * (.10 + .62 * smooth(.35, 2.1, kc.t)); G.t += kc.ds; let n = Math.max(1, Math.ceil(kc.ds / .012)); for (let i = 0; i < n; i++) { updateDebris(kc.ds / n); updateWrecks(kc.ds / n); }
    const w = wrecks.filter(w => w.main && w.id === c.spec.id).pop(); kc.base = w ? V.lerp(V.add(kc.base, w.vel, kc.ds), w.pos, 1 - Math.exp(-kc.ds * 5)) : V.add(kc.base, kc.bv, kc.ds * .5); if (kc.t >= KD[2]) endKill();
  }
}
function endKill() { // برگشت به همان لحظهٔ نبرد؛ حالا سرنگونی ثبت می‌شود
  const k = kc, c = k.c; kc = null; const e = c.hist[c.hist.length - 1]; c.pos = e.p; c.ax = e.a; c.vel = e.v; G.t = k.G0; [camP, camF, camU, camR, fov] = k.cam; G.mode = 'fly'; G.shake = G.flash = 0; IN.gun = false; c.kc = 1; c.safe = 0; c.doom = 0; c.dying = true; hurtCraft(c, 1e9, k.by); if (k.me && P === c && P.dead) P.dead = k.hide ? .35 : 1.6;
}
function killCamera() {
  const { c, m } = kc, tp = c.pos, R0 = c.spec.rad * 2.6 + 8, up = [0, 1, 0]; let p, at, roll = 0; fov = .8;
  if (kc.i === 0) { const f = kc.md, r = V.norm(V.cross(f, up)), k = kc.t / KD[0]; const los = V.norm(V.sub(tp, kc.mp)); p = V.add(V.add(V.add(kc.mp, los, -lerp(13, 9.5, k)), r, lerp(2.6, 1.6, k)), up, lerp(1.9, 1.5, k)); at = V.add(kc.mp, los, 60); fov = lerp(.72, .95, k); roll = Math.sin(kc.t * 3) * .03; }
  else {
    if (!kc.off) { const f = m ? kc.md : c.ax.f; let s = V.cross(f, up); s = V.norm(V.len(s) < .1 ? c.ax.r : s); if (groundAt(tp[0] + s[0] * R0, tp[2] + s[2] * R0) > tp[1] - 4) s = V.mul(s, -1); kc.off = V.norm(V.add(V.add(V.mul(s, .92), f, m ? .5 : .75), up, .24)); }
    const live = kc.i === 2, t = live ? kc.t : 0, a = (kc.i === 1 ? kc.t / KD[1] * .22 : .22 + t * .11), q = spin(kc.off, up, a); if (!live) { p = V.add(tp, q, lerp(R0 * 1.15, R0, kc.t / KD[1])); at = m ? V.add(tp, V.mul(kc.md, -1), Math.min(V.dist(kc.mp, tp) * .3, 7)) : tp; } else { const g = groundAt(kc.base[0], kc.base[2]); p = V.add(kc.base, q, R0 * (1 + .9 * smooth(0, 3.5, t))); p[1] = Math.max(p[1], g + 7); at = kc.base; } fov = live ? lerp(.8, .92, smooth(0, 1, t)) : .8;
  }
  if (kc.hide && G.shake > .01) p = V.add(p, rand3(), G.shake * .5); const g = groundAt(p[0], p[2]) + 3; if (p[1] < g) p[1] = g; camP = p; camF = V.norm(V.sub(at, p)); const x = lookAxes(camF); camR = V.norm(V.add(V.mul(x.r, Math.cos(roll)), x.u, Math.sin(roll))); camU = V.cross(camR, camF);
}
function drawKill(w, h) {
  const b = h * .115 * Math.min(1, kc.i || !kc.m ? 1 : kc.t / .25), { c, m, me } = kc, wp = m ? WEAPONS[m.type].name : kc.by && kc.by.type ? 'موشک' : 'توپ', col = me ? C.bad : C.good; X.fillStyle = '#05070a'; X.fillRect(0, 0, w, b); X.fillRect(0, h - b, w, b); const y = h - b * .42, fs = clamp(w / 52, 16, 26);
  if (!kc.hide) {
    const q = project(c.pos, w, h); if (q.front) { const s = clamp(w * c.spec.rad * 1.1 / Math.max(V.dist(c.pos, camP), 1), 18, h * .3), e = s * .34, z = kc.i ? 1 : 1 + .5 * Math.max(0, 1 - kc.t * 3), r = s * z; X.strokeStyle = me ? C.bad : C.sand; X.lineWidth = 2; for (const i of [1, -1]) for (const j of [1, -1]) { line(q.x + i * r, q.y + j * r, q.x + i * (r - e), q.y + j * r); line(q.x + i * r, q.y + j * r, q.x + i * r, q.y + j * (r - e)); } if (m) txt(`${fa(Math.max(0, V.dist(kc.mp, c.pos)))} متر`, q.x, q.y + r + 20, 14, C.ink, 'center', 700); }
    txt(me ? `${wp} دنبال توست` : `رهگیری ${c.name} با ${wp}`, w / 2, y, fs, C.ink, 'center', 700);
  } else { X.globalAlpha = clamp(kc.t * 3, 0, 1) * clamp((KD[2] - kc.t) * 3, 0, 1); txt(me ? `${c.name} تو رهگیری شد` : `${c.name} دشمن سرنگون شد`, w / 2, y, fs * 1.15, col, 'center', 800); X.globalAlpha = 1; const k = clamp((KD[2] - kc.t) / .3, 0, 1); if (k < 1) { X.globalAlpha = 1 - k; X.fillStyle = '#05070a'; X.fillRect(0, 0, w, h); X.globalAlpha = 1; } }
  txt('رد کردن: Space یا کلیک', w - 24, b * .58, 13, C.dim, 'right', 500);
}
