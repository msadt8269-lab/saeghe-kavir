'use strict';
/* نبرد زمینی واقعی‌تر: سربازها پشت کیسه‌شن و سنگ پناه می‌گیرند، سر بیرون می‌آورند و رگبار می‌زنند، زیر آتش می‌خوابند،
   نارنجک می‌اندازند، با هر تیر تکان می‌خورند و با دو تیر می‌افتند. شلیک بازیکن هم لگد دوربین، دود لوله و جهت ضربه دارد. */
// ---------- حالت‌های تازهٔ بدن ----------
Object.assign(CL, {
  hide: o => { const b = Math.sin(o.at * 2.4); return pz({ hip: [.02, .41, .12], pel: [-.06, -.20, 0], ch: [-.46 - .015 * b, .08, .04], head: [.35 * Math.sin(o.at * .9 + (o.i || 0)), -.02], fr: [.16, .12, .46, -1.25], fl: [-.17, .09, -.22, 0], gun: [.05, .22, -.23], ga: [.62, .55, .2], kn: [.35, -.35] }); },
  // زانو خالی می‌کند، می‌نشیند و به جلو می‌افتد
  fallK: o => keys(o.q, [[0, o.fp || pz({}, STR)], [.20, pz({ hip: [.02, .70, .04], pel: [.05, .1, 0], ch: [-.35, .15, .1], head: [.2, -.4], grip: [1, 0], hl: [-.04, .22, -.17], gun: [.10, .10, -.24], ga: [.8, -.6, .4], fr: [.15, .10, .26, -.7], fl: [-.15, .09, -.08, .1] })], [.42, pz({ hip: [.02, .47, .06], pel: [.04, .1, .04], ch: [-.42, .1, .12], head: [.3, -.75], grip: [0, 0], hr: [.24, -.02, -.12], hl: [-.03, .16, -.17], gun: [.30, -.20, -.22], ga: [1.2, -.9, .8], fr: [.13, .10, .48, -1.3], fl: [-.14, .10, .46, -1.3] })], [.56, pz({ hip: [.03, .45, .05], pel: [-.05, .15, .10], ch: [-.52, .15, .20], head: [.4, -.9], grip: [0, 0], hr: [.26, -.05, -.10], hl: [-.05, .10, -.18], gun: [.34, -.24, -.20], ga: [1.2, -.9, .9], fr: [.13, .10, .48, -1.3], fl: [-.14, .10, .46, -1.3] })], [.82, pz({ hip: [.04, .16, -.18], pel: [-1.38, .1, .20], ch: [-.10, .15, .10], head: [.9, -1.2], grip: [0, 0], hr: [.34, .30, -.08], hl: [-.30, .22, -.14], gun: [.44, .32, -.08], ga: [1.2, 0, 1.4], fr: [.18, .10, .56, -.6], fl: [-.18, .10, .50, -.5], kn: [.5, -1] })], [1, pz({ hip: [.04, .13, -.20], pel: [-1.52, .1, .14], ch: [0, .12, .06], head: [1.1, -1.4], grip: [0, 0], hr: [.36, .34, -.07], hl: [-.30, .16, -.12], gun: [.46, .36, -.07], ga: [1.2, 0, 1.5], fr: [.20, .09, .62, -.2], fl: [-.20, .10, .52, -.2], kn: [.5, -1.2] })]]),
  // تیر به شانه: می‌چرخد و به پشت می‌افتد
  fallS: o => keys(o.q, [[0, o.fp || pz({}, STR)], [.16, pz({ hip: [-.04, .84, .08], pel: [.05, .55, .05], ch: [.12, .75, .10], head: [-.5, .2], grip: [1, 0], hl: [-.50, .50, .10], gun: [.12, .24, -.22], ga: [1.0, .1, .3], fr: [.17, .09, .30, 0], fl: [-.16, .09, -.14, 0] })], [.42, pz({ hip: [-.08, .55, .24], pel: [.45, 1.0, .10], ch: [.18, .5, .12], head: [-.4, .5], grip: [0, 0], hr: [.48, .30, -.12], hl: [-.55, .48, .12], gun: [.44, .02, -.16], ga: [1.5, -.2, .9], fr: [.18, .09, .02, .2], fl: [-.24, .10, -.12, 0] })], [.72, pz({ hip: [-.10, .15, .46], pel: [1.40, 1.0, .10], ch: [.05, .2, .05], head: [-.6, 1.2], grip: [0, 0], hr: [.52, .28, .05], hl: [-.50, .62, .06], gun: [.52, .0, .06], ga: [1.6, 0, 1.5], fr: [.42, .24, -.10, -.6], fl: [.24, .12, -.30, -.6], kn: [.8, .2] })], [1, pz({ hip: [-.10, .12, .47], pel: [1.52, 1.0, .08], ch: [.02, .15, .05], head: [-.7, 1.4], grip: [0, 0], hr: [.52, .26, .08], hl: [-.50, .62, .08], gun: [.52, .0, .08], ga: [1.6, 0, 1.5], fr: [.48, .12, -.14, -.7], fl: [.26, .10, -.34, -.7], kn: [1, .1] })]]),
});
function dieClip(m, front) { m.sl = m.clip === 'run' ? (m.sp || 0) * .8 : 0; const r = Math.random(); if (m.clip === 'run') { m.dq = .95; return 'fallF'; } if (m.duel) { m.dq = 1.15; return front ? 'fallF' : 'fallB'; } m.dq = r < .38 ? 1.75 : r < .66 ? 1.25 : 1.1; return r < .38 ? 'fallK' : r < .66 ? 'fallS' : front ? 'fallF' : 'fallB'; }
function deadStep(m, dt) { // تنهٔ در حال افتادن کمی می‌لغزد و هنگام رسیدن به زمین گرد و خاک می‌کند
  if (m.sl > .05) { m.pos = V.add(m.pos, dirY(m.yaw), m.sl * dt); pushOut(m.pos, .3); m.sl *= Math.exp(-dt * 3.4); }
  if (m.q > .7 && !m.thud) { m.thud = true; const l = near2(m.pos); if (l < 90) { for (let i = 0; i < 5; i++) puff([m.pos[0] + rnd(-.6, .6), grd(m.pos) + .08, m.pos[2] + rnd(-.6, .6)], [rnd(-1, 1), rnd(.2, .7), rnd(-1, 1)], rnd(.8, 1.5), .2, 1.3, [.66, .56, .43], { a: .3, drag: 2 }); SND.burst(.13, 420, 70, .35 / (1 + l / 8)); clack(1900, .10 / (1 + l / 8), .08); } }
}
// ---------- زیر آتش ----------
function suppress(a, b, team) { // تیری که از کنار دشمن می‌گذرد سرش را پایین می‌آورد
  const e = V.sub(b, a), l = V.len(e) || 1, f = V.mul(e, 1 / l); for (const o of ops) for (const m of o.M) if (m.team !== team && m.hp > 0 && !m.me) { const c = V.sub(V.add(m.pos, [0, 1.1, 0]), a), t = V.dot(c, f); if (t < 2 || t > l + 1.5) continue; const q = V.dot(c, c) - t * t; if (q < 3.2) m.sup = Math.min(1.6, (m.sup || 0) + .30); }
}
function whizz(u, from) { // تیر از کنار گوش سرباز بازیکن
  u.su = Math.min(1, (u.su || 0) + .20); SND.burst(.035, 7500, 2600, .22, 'bandpass'); SND.burst(.12, 2600, 700, .06, 'bandpass', .03); G.shake = Math.max(G.shake, .22); u.hd = { y: flatYaw(V.sub(from, u.ref.pos)), t: Math.max(.5, u.hd ? u.hd.t : 0), k: .4 };
}
function hitMan(m, dmg, from) { if (m.me) return slay(m, from); if (m.hp <= 0) return; m.wd = (m.wd || 0) + dmg * (isSf(m) ? .5 : 1); m.flin = 1; m.fs = Math.random() < .5 ? 1 : -1; m.sup = Math.min(1.6, (m.sup || 0) + .5); bodyPuff(V.add(m.pos, [0, m.low ? .8 : 1.2, 0]), V.norm(V.sub(m.pos, from))); if (m.wd >= 1) slay(m, from); }
function bodyPuff(p, a) { if (near2(p) > 120) return; for (let i = 0; i < 3; i++) puff(p, V.add(V.mul(a, rnd(0, 2.2)), rand3(), .6), rnd(.22, .45), .04, rnd(.22, .40), i ? [.44, .36, .28] : [.30, .09, .07], { a: .42, drag: 2.5 }); }
// موج انفجار دور: نمی‌کشد، زخمی و گیج می‌کند
function dazed(m, p) { if (m.duel) endDuel(m.duel); m.stun = Math.max(m.stun || 0, rnd(1.6, 3)); m.sup = 1.6; m.tq = 0; hitMan(m, .45, p); }
// ---------- پناه ----------
const lowBox = b => { const h = b[4] - groundAt(b[0], b[1]); return h > .7 && h < 1.55; };
function findCover(m, foe, to, o) {
  if (!site) return null; let best = null, bs = flat(m.pos, to) * .45 + 22; for (const b of site.box) { if (Math.hypot(b[0] - m.pos[0], b[1] - m.pos[2]) > 26 || !lowBox(b)) continue; const n = V.norm([b[0] - foe.pos[0], 0, b[1] - foe.pos[2]]); if (Math.hypot(b[0] - foe.pos[0], b[1] - foe.pos[2]) < 8) continue; const e = Math.min(b[2] / Math.max(.01, Math.abs(n[0])), b[3] / Math.max(.01, Math.abs(n[2]))) + .55;
    for (const s of [0, -.9, .9]) { const p = [b[0] + n[0] * e - n[2] * s, 0, b[1] + n[2] * e + n[0] * s]; if (filled(p[0], p[2]) || o.M.some(q => q !== m && q.hp > 0 && (q.cv ? flat(q.cv, p) : flat(q.pos, p)) < .85)) continue; const c = flat(m.pos, p) + .45 * flat(p, to); if (c < bs) { bs = c; best = p; } } } return best;
}
function aiCover(m, foe, fd, to, o, dt, leave) {
  m.hide = false; if (leave || !foe || m.role && !isSf(m) || fd < 8 || !to) { m.cv = null; return null; }
  if (m.cv && (m.ct -= dt) <= 0) { m.cv = null; m.cw = rnd(2.5, 5); } if (!m.cv && (m.cw = (m.cw ?? rnd(1)) - dt) <= 0) { m.cw = 2; m.cv = findCover(m, foe, to, o); if (m.cv) { m.ct = rnd(7, 12) + flat(m.pos, m.cv) / 4.5; m.pk = rnd(.3, .9); m.up = false; } }
  if (!m.cv) return null; if (flat(m.pos, m.cv) < .55) { if ((m.pk -= dt) <= 0) { m.up = !m.up; m.pk = m.up ? rnd(1.5, 2.9) : rnd(.7, 1.7) + (m.sup || 0) * .8; } if (m.sup > 1.1) m.up = false; m.hide = !m.up || m.rl > 0; } return m.cv;
}
// ---------- نارنجک دشمن و خودی ----------
function aiNade(m, foe, fd, o) {
  if (m.role && !isSf(m) || fd < 13 || fd > 30 || o.nt > o.t || m.nf === 0 || flat(foe.pos, o.d.pos) < 10 || m.rl > 0) return false; const st = foe.fp0 && flat(foe.pos, foe.fp0) < 1.6; if (!st) { foe.fp0 = foe.pos.slice(); foe.fp1 = o.t; return false; } if (o.t - foe.fp1 < 3.5) return false;
  if (o.M.some(q => q.team === m.team && q.hp > 0 && flat(q.pos, foe.pos) < 8)) return false; m.nf = 0; o.nt = o.t + rnd(12, 20); m.tq = .001; m.td = false; m.tk = 'frag'; m.nto = foe.pos.slice(); return true;
}
function aiToss(m, dt) {
  m.fire = m.run = false; m.hide = false; m.clip = 'toss'; m.pos[1] = grd(m.pos); m.yaw = turn(m.yaw, face2(m.pos, m.nto), dt * 7); m.tq += dt / .95;
  if (m.tq > .52 && !m.td) { m.td = true; const p = V.add(V.add(m.pos, [0, 1.65, 0]), frameOf(m.yaw).r, .18), T = V.add(m.nto, [rnd(-1.8, 1.8), 0, rnd(-1.8, 1.8)]), l = flat(p, T), t = .75 + l * .028, e = V.sub(T, p); nades.push({ p, v: [e[0] / t, (e[1] + 4.9 * t * t) / t, e[2] / t], t: t + 1.5, team: m.team, ai: true, w: [rnd(-9, 9), rnd(-9, 9), rnd(-9, 9)], B: frameOf(0) }); const u = G.pilot && G.pilot.u; if (u && u.kind === 'man' && u.ref.team !== m.team && flat(u.ref.pos, T) < 9) say('نارنجک! فاصله بگیر.', 'bad'); } if (m.tq >= 1) m.tq = 0;
}
// ---------- تیراندازی سربازهای کامپیوتر ----------
function aiShoot(m, foe, fd, own, o, dt) {
  const mg = m.role === 'mg', sf = isSf(m), W = wpnOf(m); if (m.foe !== foe) { m.foe = foe; m.aimT = sf ? .25 : rnd(.4, .95); m.br = 0; } if ((m.aimT = (m.aimT || 0) - dt) > 0) return; if (m.cd > 0) return; if (aiNade(m, foe, fd, o)) return;
  if (!(m.br > 0)) { m.br = mg ? 9 + (Math.random() * 8 | 0) : fd > 75 ? 1 + (Math.random() * 2 | 0) : fd > 32 ? 3 : 4 + (Math.random() * 4 | 0); m.bn = m.br; } m.br--; m.rc = 1; m.sn = (m.sn || 0) + 1; if ((m.mag = (m.mag ?? magOf(m)) - 1) <= 0) reloadNow(m);
  if (m.ej && near2(m.pos) < 25) dropBit('shell', m.ej.p, V.add(V.mul(m.ej.r, rnd(1.8, 2.8)), m.ej.u, rnd(1, 1.8)), 5); m.cd = m.br > 0 ? W.rof * rnd(.95, 1.15) : mg ? rnd(.7, 1.6) : (fd > 75 ? rnd(.5, 1.2) : rnd(.7, 1.7)) + (m.sup || 0) * .5;
  const F = dirY(m.yaw), g = m.mz && o.t - m.mt < .1 ? m.mz : V.add(V.add(m.pos, F, .95), [0, mg ? .33 : m.low ? 1.08 : 1.5, 0]); let p = mg ? .011 : clamp(.10 - fd * .0006, .02, .10) * (own ? .95 : lvl(.65, .85, 1)) * (sf ? 1.8 : 1) * (foe.me ? .75 : 1.5) / m.bn; if (foe.hide) p *= .12; else if (foe.clip === 'prone') p *= .55; else if (foe.run) p *= .75; p *= 1 - .5 * Math.min(1, m.sup || 0); // زیر آتش دقتش کم می‌شود
  const c = V.add(foe.pos, [0, foe.hide ? .7 : foe.low ? .9 : 1.15, 0]), hit = Math.random() < p, k = mg ? 1.25 : sf ? .5 : 1; let aim = c;
  if (!hit) { const s = rand3(), d = V.norm(V.sub(c, g)); aim = V.add(V.add(c, s, rnd(.5, .7 + fd * (mg ? .03 : .018))), d, rnd(0, 6)); const y = grd(aim) + .03; if (aim[1] < y || Math.random() < .5) aim[1] = y; foe.sup = Math.min(1.6, (foe.sup || 0) + (mg ? .10 : .13)); const u = G.pilot && G.pilot.u; if (foe.me && u && u.ref === foe && Math.random() < .5) whizz(u, m.pos); }
  if (m.sn % 3 === 0 || mg && m.sn % 2) tracer(g, aim, k); else { const l = near2(g); if (l < 1200) { flash(g, V.norm(V.sub(aim, g)), k); SND.shot(l, g); } } if (!hit && near2(aim) < 140) dirtHit(aim, V.norm(V.sub(aim, g))); if (hit) hitMan(foe, W.dmg, m.pos);
}
function dirtHit(p, a) { // ستون باریک خاک و چند سنگ‌ریزه
  const w = p[1] > grd(p) + .22, c = w ? [.72, .62, .50] : [.62, .51, .38]; puff(p, V.add(V.mul(a, -.6), [rnd(-.4, .4), rnd(1.6, 3.2), rnd(-.4, .4)]), rnd(.5, .9), .05, rnd(.4, .75), c, { a: .55, drag: 2.4, g: 3 }); puff(p, V.add(V.mul(a, -1.2), [rnd(-.7, .7), rnd(.4, 1.2), rnd(-.7, .7)]), rnd(1, 1.9), .10, rnd(.9, 1.6), c, { a: .26, drag: 2 }); for (let i = 0; i < 3; i++) puff(p, V.add(V.mul(a, rnd(-3, 0)), [rnd(-2, 2), rnd(2, 5), rnd(-2, 2)]), rnd(.35, .6), .018, .012, V.mul(c, .5), { a: 1, drag: .4, g: 11 });
}
{ const H_ = hitFx; hitFx = (q, a) => { if (q.kind === 'ground') dirtHit(q.p, a); else if (q.kind === 'man') bodyPuff(q.p, a); else H_(q, a); }; }
{ const S_ = shotFx; shotFx = (g, q, W, u) => { S_(g, q, W, u); suppress(g, q.p, u.ref.team); const a = V.norm(V.sub(q.p, g)); if (!W.sup) puff(V.add(g, a, .25), V.add(V.mul(a, 2.2), [rnd(-.3, .3), .5, rnd(-.3, .3)]), rnd(.5, .9), .05, rnd(.35, .6), [.74, .72, .68], { a: .13, drag: 2.4 }); if (u.ref.low && g[1] - grd(g) < .8) for (let i = 0; i < 2; i++) puff([g[0] + a[0] * .6, grd(g) + .05, g[2] + a[2] * .6], [a[0] * 2 + rnd(-1.2, 1.2), .5, a[2] * 2 + rnd(-1.2, 1.2)], .8, .1, .9, [.66, .56, .43], { a: .22, drag: 2.5 }); u.kz = 1; u.kr = (Math.random() < .5 ? -1 : 1) * rnd(.4, 1); }; }
{ const B_h = bulletHit; bulletHit = (q, dmg, team, from) => { const u = G.pilot && G.pilot.u; B_h(q, dmg, team, from); if (q.kind !== 'man' || !u) return; q.ref.sup = Math.min(1.6, (q.ref.sup || 0) + .6); SND.burst(.05, q.head ? 2600 : 900, q.head ? 900 : 180, q.head ? .30 : .20); if (q.head) u.hs = .6; }; }
{ const S_ = slay; slay = (m, from) => { const u = G.pilot && G.pilot.u; if (m.me && from && u && u.ref === m) { u.hd = { y: flatYaw(V.sub(from, m.pos)), t: 1.3, k: 1 }; u.su = Math.min(1, (u.su || 0) + .4); G.shake = Math.max(G.shake, .6); SND.burst(.09, 700, 120, .45); } S_(m, from); }; }
// ---------- دوربین و نمایشگر بازیکن ----------
{ const C_ = manCamera; manCamera = (u, r, B, back) => { const q = C_(u, r, B, back), dt = BLR.dt || .016; u.kz = (u.kz || 0) * Math.exp(-dt * 15); u.su = Math.max(0, (u.su || 0) - dt * .32); if (u.kz > .01 && !wpnOf(r)?.v) { const z = AIM.zoom ? .45 : 1, R = V.norm(V.cross(q[0], [0, 1, 0])); q[0] = V.norm(V.add(V.add(q[0], [0, 1, 0], .0052 * u.kz * z), R, .0030 * u.kz * (u.kr || 0) * z)); q[1] *= 1 - .014 * u.kz * z; } return q; }; }
{ const D_ = drawManAim; drawManAim = (w, h, u, r) => {
  const cx = w / 2, cy = h / 2, dt = BLR.dt || .016; if (u.su > .02) { const g = X.createRadialGradient(cx, cy, h * .30, cx, cy, w * .62); g.addColorStop(0, 'rgba(8,7,5,0)'); g.addColorStop(1, `rgba(8,7,5,${(.62 * u.su).toFixed(2)})`); X.fillStyle = g; X.fillRect(0, 0, w, h); } D_(w, h, u, r);
  if (u.hd && (u.hd.t -= dt) > 0) { const a = -wrap(u.hd.y - u.yaw) - Math.PI / 2, R = Math.min(w, h) * .20, k = u.hd.k; X.strokeStyle = `rgba(${k > .5 ? '232,72,52' : '240,214,170'},${(Math.min(1, u.hd.t * 1.4) * (k > .5 ? .9 : .5)).toFixed(2)})`; X.lineWidth = k > .5 ? 7 : 4; X.beginPath(); X.arc(cx, cy, R, a - .26, a + .26); X.stroke(); }
  if (u.hs > 0) { u.hs -= dt; txt('تیر به سر', cx, cy - 34, 15, C.bad, 'center', 800); }
}; }
// ---------- صحنه: سنگر، سنگ و لاشهٔ جت ----------
{ const M_ = makeSite; makeSite = (x0, z0) => {
  const S = M_(x0, z0), g = RNG((x0 * 7 + z0 * 5 | 0) & 0xffff), m = new Mesh(MAT.mud), free = (x, z, r) => !onWater(x, z) && clearAt(x, z, r) && groundNormal(x, z)[1] > .93 && !S.box.some(b => Math.hypot(b[0] - x, b[1] - z) < r + 2.5) && !S.hide.some(b => Math.hypot(b.x - x, b.z - z) < r + 5);
  const bag = (p, y, c) => { const S1 = [], n = 9, H = [[-.29, .35], [-.24, .85], [-.10, 1], [.10, 1], [.24, .85], [.29, .35]], d = dirY(y), r = [-d[2], 0, d[0]]; for (const [t, k] of H) S1.push({ c: V.add(p, r, t), a: V.mul(d, .185 * k), b: [0, .098 * k, 0], e: .8 }); loft(m, S1, c, n); };
  let n = 0; for (let i = 0; i < 90 && n < 9; i++) { const a = i * 2.39996 + g.r(-.3, .3), d = g.r(13, 62), x = x0 + Math.cos(a) * d, z = z0 + Math.sin(a) * d; if (!free(x, z, 2.2)) continue; const y = Math.abs(Math.sin(a)) > .7 ? 0 : Math.PI / 2, L = 5 + g.i(0, 2), ux = y ? 0 : 1, C1 = [.60, .51, .37]; // دیوار کیسه‌شن، موازی محورها تا جعبهٔ برخورد درست باشد
    for (let q = 0; q < 6; q++) for (let k = 0; k < L; k++) { if (q === 5 && g() < .35) continue; const t = (k - (L - 1) / 2 + (q % 2 ? .25 : -.05)) * .55, X = x + (ux ? t : 0) + g.r(-.03, .03), Z = z + (ux ? 0 : t) + g.r(-.03, .03); bag([X, groundAt(X, Z) + .07 + q * .172, Z], y + g.r(-.09, .09), V.mul(C1, g.r(.80, 1.08))); if (q < 2) { const w = .30, X2 = X + (ux ? 0 : w), Z2 = Z + (ux ? w : 0); bag([X2, groundAt(X2, Z2) + .07 + q * .172, Z2], y + g.r(-.09, .09), V.mul(C1, g.r(.76, 1.02))); } }
    S.box.push([x, z, ux ? L * .275 + .1 : .20, ux ? .20 : L * .275 + .1, groundAt(x, z) + 1.06]); n++; }
  for (let i = 0, k = 0; i < 90 && k < 12; i++) { const a = i * 2.39996 + 1.1, d = g.r(16, 80), x = x0 + Math.cos(a) * d, z = z0 + Math.sin(a) * d; if (!free(x, z, 2)) continue; const r = g.r(.85, 1.25); m.as(MAT.rock); addRock(m, x, groundAt(x, z) + r * .12, z, r, g, V.mul([.60, .51, .41], g.r(.85, 1.1)), true); S.box.push([x, z, r * .75, r * .75, groundAt(x, z) + r * 1.02]); k++; }
  if (G.story && G.story.m && G.story.m.foot || cine) for (let i = 0; i < 60; i++) { const a = i * 2.39996 + .6, d = 58 + i * .5, x = x0 + Math.cos(a) * d, z = z0 + Math.sin(a) * d; if (!free(x, z, 9)) continue; const y = a, B = frameOf(y, -.10, .22), q = [x, groundAt(x, z) + 1.0, z]; S.wr = { p: q, B, id: ['tomcat', 'f14', 'm29', 'phantom'].find(k => W.planes[k]) || IRAN[0].id }; S.box.push([x, z, 2.6, 2.6, q[1] + 1.3]); crater(q, 3.6); break; }
  S.x2 = upload(m); return S;
}; }
{ const D_ = dropSite; dropSite = () => { freeMesh(site.x2); D_(); }; }
{ const P_ = peopleList; peopleList = () => { const L = P_(); if (site && site.x2) { const o = site.mv ||= {}; L.push({ m: site.x2, mat: M4.basis([0, 0, 0], [1, 0, 0], [0, 1, 0], [0, 0, -1]), p: [site.x, groundAt(site.x, site.z), site.z], r: 85, o: o.b ||= {} }); const w = site.wr; if (w) L.push({ m: W.planes[w.id].body, mat: M4.basis(w.p, w.B.r, w.B.u, w.B.f), p: w.p, r: 10, o: o.w ||= {}, tint: [.95, .82, .70] }); } return L; }; }
// دود لاشه، غبار کم‌ارتفاع باد و خاکستر
function siteAir(dt) {
  if (!site || near2([site.x, groundAt(site.x, site.z), site.z]) > 900) return; const w = site.wr; if (w) { if (Math.random() < dt * 7) puff(V.add(w.p, [rnd(-2, 2), 1.2, rnd(-2, 2)]), [rnd(1.2, 2.6), rnd(3, 5), rnd(-.4, .8)], rnd(9, 15), 1.2, rnd(9, 15), [.075, .070, .068], { a: .62, drag: .12, hot: .5, cool: 9 }); if (Math.random() < dt * 16) puff(V.add(w.p, [rnd(-1.6, 1.6), rnd(.2, 1), rnd(-1.6, 1.6)]), [rnd(-.2, .7), rnd(1.4, 3), rnd(-.3, .3)], rnd(.35, .8), rnd(.4, .8), .15, [1.9, .85, .26], { a: .95, fire: 1 }); if (Math.random() < dt * 3) puff(V.add(w.p, [rnd(-1, 1), 1.5, rnd(-1, 1)]), [rnd(.5, 3), rnd(3, 6), rnd(-1, 1)], rnd(1.5, 3), .035, .02, [1.8, .8, .25], { a: 1, fire: 1, drag: .3 }); }
  if (Math.random() < dt * 5) { const a = rnd(6.28), r = rnd(6, 55), x = camP[0] + Math.cos(a) * r, z = camP[2] + Math.sin(a) * r; if (!onWater(x, z)) puff([x, groundAt(x, z) + .3, z], [rnd(2.5, 5), rnd(.05, .35), rnd(-.5, 1.2)], rnd(3, 6), 1.2, rnd(4, 8), [.70, .59, .45], { a: .10, drag: .10 }); }
}
{ const U_ = updateOps; updateOps = dt => { U_(dt); if (ops.length) siteAir(dt); }; }
