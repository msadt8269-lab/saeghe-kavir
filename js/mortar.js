'use strict';
/* خمپاره‌زن: در هر گروه یکی. دو جور می‌زند:
   مستقیم، رو به هلیکوپتر، با گلوله‌ای که نزدیک هدف خودش منفجر می‌شود؛ و قوسی، روی نقطه‌ای از زمین.
   m.ms گلولهٔ باقی‌مانده، m.md2 زمان آماده شدن گلولهٔ بعدی، m.dep از ۰ (روی دوش) تا ۱ (روی زمین)، m.el زاویهٔ لوله. */
const MORT = { v: 125, rl: 2.5, mag: 10, tube: 1.25, near: 8, kill: 5.5, arc: .87 };
const isMo = m => !!m && m.role === 'mo', myMo = (d, o) => myMen(d, o).filter(isMo);
let bombs = [];
function pickMo(d, o, next) {
  const L = myMo(d, o); if (!L.length) return say('خمپاره‌زنی روی زمین نیست. با نیروی کمکی بعدی یکی می‌رسد.', 'bad'); const m = next(L); d.dr = null; m.rest = 0;
  if (!(d.u && d.u.ref === m)) { setU(d, 'man', m); d.u.pitch = .2; if (!d.moTold) { d.moTold = true; say('نشانه را روی دایرهٔ جلوی هلیکوپتر بگذار و کلیک کن. رو به زمین، گلوله قوسی می‌رود.', 'good'); } }
}
const mortBase = m => { const F = dirY(m.yaw), R = [-F[2], 0, F[0]], p = V.add(V.add(m.pos, R, .40), F, -.25); p[1] = grd(p) + .05; return p; }, mortDir = m => axes(m.yaw, m.el ?? .9).f, mortTip = m => V.add(mortBase(m), mortDir(m), MORT.tube);
// کجا باید نشانه رفت تا گلوله به هلیکوپتر در حال حرکت برسد
function heliLead(p, h) { const c = V.add(h.pos, [0, 1.6, 0]), a = h.ac || [0, 0, 0]; let t = V.dist(c, p) / MORT.v, q = c; for (let i = 0; i < 6; i++) { q = V.add(V.add(V.add(c, h.vel, t), a, .5 * t * t), [0, 4.9 * t * t, 0]); t = V.dist(q, p) / MORT.v; } return { q, t }; }
function arcTo(p, q, th = MORT.arc) { const dx = q[0] - p[0], dz = q[2] - p[2], R = Math.max(Math.hypot(dx, dz), 1), y = q[1] - p[1], c = Math.cos(th), s = Math.sin(th), k = R * s / c - y; if (k <= .5) return th < 1.3 ? arcTo(p, q, th + .12) : null; const v = Math.sqrt(9.8 * R * R / (2 * c * c * k)); return { v: [dx / R * v * c, v * s, dz / R * v * c], t: R / (v * c), R }; }
const foeHelis = (o, team) => o.H.concat(o.C || []).filter(h => h.team !== team && !h.dead && h.wait <= 0 && !h.down);
function mortFire(m, v, mine) { // گلوله از دهانه بیرون می‌آید
  const g = mortTip(m), f = V.norm(v); bombs.push({ p: g, v, t: 0, team: m.team, mine: mine ? m.team : null }); m.md2 = MORT.rl; m.rc = 1; flash(g, f, 2.4); for (let i = 0; i < 9; i++) puff(g, V.add(V.mul(f, rnd(2, 13)), rand3(), 1.4), rnd(.8, 1.9), .22, 1.8, [.80, .79, .76], { a: .34, drag: 2 }); const b = mortBase(m); for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283; puff(b, [Math.cos(a) * 4, .8, Math.sin(a) * 4], rnd(.6, 1.2), .2, 1.6, [.68, .57, .43], { a: .32, drag: 2.4 }); }
  const l = near2(g); SND.one(9, 1.1 / (1 + (l / 120) ** 1.2), { late: Math.min(l / 340, 3), cut: Math.max(400, 15000 / (1 + l / 60)), side: SND.sideOf(g), duck: l < 6 ? .5 : 0 }) || SND.boom(l, 4, { p: g }); if (l < 8) G.shake = Math.max(G.shake, .35);
}
function bombBurst(s, air, h) {
  s.gone = true; const p = s.p; if (!air) { const q = [p[0], Math.max(p[1], grd(p) + .3), p[2]]; explode(q, 9); blastMen(q, 6, s.mine); crater(q, 2.2); for (const o of ops) for (const k of o.T) if (k.team !== s.team && !k.dead && k.wait <= 0 && V.dist(V.add(k.pos, [0, 1, 0]), q) < 4) hitTank(k, 1.4, s.mine); for (const o of ops) for (const e of o.H) if (e.team !== s.team && !e.dead && e.wait <= 0 && V.dist(e.pos, q) < 7) heliHurt(e, .6, s); return; }
  airburst(p, V.mul(s.v, .15), 5); if (h) heliHurt(h, V.dist(p, V.add(h.pos, [0, 1.6, 0])) < MORT.kill ? 1 : .5, s);
}
function heliHurt(h, n, s) { h.hp -= h.me ? n * .4 : n; const u = G.pilot && G.pilot.u; if (s.mine && u) u.hit = .25; if (h.me) { G.hit = 1; G.shake = 1; say('خمپاره نزدیک هلیکوپترت منفجر شد!', 'bad'); } if (h.hp <= .02) { if (s.mine && u) u.kill = .5; hitHeli(h, s.mine || undefined); } else { h.smk = true; if (s.mine) say('هلیکوپتر آسیب دید. یکی دیگر بزن.', 'good'); } }
function mortStep(dt) {
  for (const o of ops) for (const h of o.H) { const v = h.vel; if (h.lv && dt > .001) h.ac = V.lerp(h.ac || [0, 0, 0], V.mul(V.sub(v, h.lv), 1 / dt), 1 - Math.exp(-dt * 4)); h.lv = v.slice(); if (h.smk && !h.dead && Math.random() < dt * 14) puff(V.add(h.pos, [0, 2.4, 0]), [rnd(-1, 1), 2, rnd(-1, 1)], rnd(1.4, 2.4), .7, 3.6, [.14, .14, .14], { a: .6 }); }
  for (const s of bombs) {
    s.t += dt; const a = s.p, b = V.add(a, s.v, dt); s.v = [s.v[0], s.v[1] - 9.8 * dt, s.v[2]]; s.p = b; if (near2(b) < 700) puff(b, [0, .3, 0], .7, .10, .7, [.85, .84, .82], { a: .22 }); if (near2(b) < 900) puff(b, V.mul(s.v, .9), .05, .30, .12, [1.8, 1.0, .4], { a: 1, fire: 1 });
    if (!s.wh && s.v[1] < -9 && near2(b) < 90 && s.t > 1) { s.wh = true; SND.whistle(b); }
    if (s.t > .22) for (const o of ops) { for (const h of foeHelis(o, s.team)) if (segDist(a, b, V.add(h.pos, [0, 1.6, 0])) < (h.me ? 5 : MORT.near)) { s.p = V.add(a, V.norm(s.v), clamp(V.dot(V.sub(V.add(h.pos, [0, 1.6, 0]), a), V.norm(s.v)), 0, V.dist(a, b))); bombBurst(s, true, h); break; } if (s.gone) break; }
    if (!s.gone && solidAt(b)) bombBurst(s); else if (!s.gone && s.t > (s.air ? 5.5 : 25)) bombBurst(s, true);
  } bombs = bombs.filter(s => !s.gone);
}
SND.whistle = function (p) { const c = this.c; if (!c) return; const t = c.currentTime, o = c.createOscillator(), g = c.createGain(), q = c.createStereoPanner(), v = .10 / (1 + near2(p) / 40); o.type = 'sine'; o.frequency.setValueAtTime(2300, t); o.frequency.exponentialRampToValueAtTime(950, t + 1.1); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + .5); g.gain.linearRampToValueAtTime(.0001, t + 1.15); q.pan.value = this.sideOf(p); o.connect(g).connect(q).connect(this.out); o.start(t); o.stop(t + 1.2); };
// گذاشتن و برداشتن لوله
function mortSet(m, moving, dt) { m.dep = clamp((m.dep || 0) + (moving ? -dt / .35 : dt / .7), 0, 1); const r0 = m.md2 ?? 1; if (m.dep >= 1 && r0 > 0 && (m.ms ?? MORT.mag) > 0) { m.md2 = Math.max(0, r0 - dt); if (r0 > .5 && m.md2 <= .5) clack(1500, m.me ? .16 : .06 / (1 + near2(m.pos) / 6)); } m.sup = (m.sup || 0) + dt; if (m.sup > 11) { m.sup = 0; m.ms = Math.min(MORT.mag, (m.ms ?? MORT.mag) + 1); } }
function mortMe(m, o, u, dt, mv, run) { // خمپاره در دست بازیکن
  mortSet(m, mv, dt); m.fire = false; if (mv || m.dep < .4) { m.clip = mv ? run ? 'jog' : 'walk' : 'idle'; m.low = false; if (mv) return u.mo = null; } else { m.clip = 'mort'; m.low = true; }
  const p = mortTip(m), H = foeHelis(o, m.team).filter(h => V.dist(h.pos, p) < 520).map(h => { const L = heliLead(p, h), e = V.norm(V.sub(L.q, camP)); return { h, ...L, a: Math.acos(clamp(V.dot(e, camF), -1, 1)) }; }).sort((a, b) => a.a - b.a), T = H[0], q = rayHit(camP, camF, 3.5, 420, m.team); let v, S = null, dir = true;
  if (T && T.a < .10 || q.kind === 'sky' || q.kind === 'heli') { const c = V.add(camP, camF, T && T.a < .3 ? V.dist(T.q, camP) : 260); v = V.mul(V.norm(V.sub(c, p)), MORT.v); } else { dir = false; S = arcTo(p, q.p); v = S && S.v; }
  u.mo = { H, T, dir, S, hit: q.p, near: S && S.R < 22, on: !!(T && dir && T.a < .02) }; if (!v) return; const e = Math.asin(clamp(v[1] / V.len(v), -1, 1)); m.el = lerp(m.el ?? .9, Math.max(e, .06), 1 - Math.exp(-dt * 12));
  if (!(u.trig > 0) || m.dep < 1 || m.md2 > 0) return; u.trig = 0; m.ms ??= MORT.mag; if (!m.ms) return say('گلوله نداری؛ چند ثانیه صبر کن.', 'bad'); if (u.mo.near) return say('خیلی نزدیک است. دورتر را نشانه بگیر.', 'bad'); m.ms--; m.el = Math.max(e, .06); mortFire(m, v, true); bombs[bombs.length - 1].air = dir; u.kz = 1;
}
function mortAi(m, o, dt, l) { // خمپاره‌زن خودکار: اول هلیکوپتر، بعد نفر و تانک
  const mv = m.run; mortSet(m, mv, dt); m.fire = false; if (mv) { m.clip = 'jog'; return; } m.clip = m.dep < .4 ? 'idle' : 'mort'; if (m.dep < 1 || m.md2 > 0 || o.go) return; m.fcd -= dt; const p = mortTip(m);
  if (m.fcd <= 0 && !m.shot) { const h = foeHelis(o, m.team).filter(h => V.dist(h.pos, p) < 330 && (!h.big || Math.random() < .3))[0]; if (h && Math.random() < .75) { const L = heliLead(p, h), e = V.dist(L.q, p) * (h.me ? .06 : .034); m.shot = { v: V.mul(V.norm(V.sub(V.add(L.q, rand3(), e), p)), MORT.v), air: true, t: .15 }; } else { const T = preyOf(m.team, o, 20); if (!T || flat(T.pos, m.pos) < 25 || o.M.some(q => q.team === m.team && q.hp > 0 && flat(q.pos, T.pos) < 11)) { m.fcd = 2; return; } const S = arcTo(p, V.add(T.pos, [rnd(-7, 7), 0, rnd(-7, 7)])); if (!S) { m.fcd = 3; return; } m.shot = { v: S.v, t: .7 }; } m.fcd = rnd(9, 16); }
  const s = m.shot; if (!s) return; m.yaw = turn(m.yaw, flatYaw(s.v), dt * 6); m.el = lerp(m.el ?? .9, Math.max(.06, Math.asin(s.v[1] / V.len(s.v))), 1 - Math.exp(-dt * 8)); if ((s.t -= dt) > 0 || Math.abs(wrap(m.yaw - flatYaw(s.v))) > .06) return; m.shot = null; mortFire(m, s.v); bombs[bombs.length - 1].air = s.air;
}
// ---------- حرکت بدن ----------
// گلوله: از جیب کنار پا تا دهانهٔ لوله. q از ۰ تا ۱
const mortHand = (m, q) => { const e = m.el ?? .9, T = [.42, .05 + Math.sin(e) * (MORT.tube + .14) - .50, .32 - Math.cos(e) * (MORT.tube + .14)], A = [.30, -.06, -.02]; return V.lerp(A, [Math.min(T[0], .42), T[1], Math.max(T[2], -.78)], smooth(.35, .85, q)); };
CL.mort = o => { const q = 1 - (o.md2 ?? 0) / MORT.rl, r = o.rc || 0, h = mortHand(o, q), duck = (1 - smooth(.0, .22, q)) * (o.md2 > 0 ? 1 : 0), e = o.el ?? .9, low = 1 - smooth(.3, .9, e), hr = V.lerp(h, [.16, .30, -.16], duck), hl = V.lerp([.20, .05 + Math.sin(e) * .62 - .50, .33 - Math.cos(e) * .62], [-.06, .36, -.14], duck); return pz({ hip: [.0, .50 - .05 * duck, .06], pel: [0, -.12, 0], ch: [-.20 - .30 * duck - .16 * low, -.16, 0], head: [-.16 + .1 * Math.sin(o.at * .9), -.05 - .25 * duck + .12 * low], grip: [0, 0], back: 1, hr, hl, fr: [.12, .12, .50, -1.25], fl: [-.18, .09, -.30, 0], kn: [.1, -.35] }); };
// ---------- مدل ----------
function buildMortTube() { // لوله رو به ‎-Z، ته لوله در مبدأ
  const m = new Mesh(MAT.metal), G1 = [.20, .22, .17], K = [.10, .10, .10], L = MORT.tube, ring = (z, r, c) => ({ z, r, c }), S = (a, c) => loft(m, a.map(([z, r]) => ({ c: [0, 0, -z], a: [r, 0, 0], b: [0, r, 0] })), c, 18); S([[-.06, .018], [-.045, .034], [-.01, .036], [0, .050], [.02, .056]], K); S([[.02, .056], [.40, .056], [.41, .053], [L - .06, .051], [L - .05, .060], [L, .060]], G1); for (let i = 0; i < 9; i++) S([[.06 + i * .036, .0575], [.066 + i * .036, .066], [.078 + i * .036, .066], [.084 + i * .036, .0575]], K);
  loft(m, [[L - .001, .052], [L - .14, .050]].map(([z, r]) => ({ c: [0, 0, -z], a: [-r, 0, 0], b: [0, r, 0] })), [.02, .02, .02], 16, false); S([[.72, .062], [.725, .074], [.785, .074], [.79, .062]], K); m.as(MAT.paint).box(-.10, .0, -.755, .09, .09, .10, G1).box(-.13, .07, -.755, .045, .075, .14, K); m.as(MAT.glass).box(-.13, .085, -.827, .03, .04, .004, [.12, .16, .3]); return m;
}
function buildMortPlate() { const m = new Mesh(MAT.metal), K = [.17, .18, .14]; m.cyl(0, -.05, 0, .25, .035, K, .23, 20); for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283; m.beam([Math.cos(a) * .05, 0, Math.sin(a) * .05], [Math.cos(a) * .22, -.012, Math.sin(a) * .22], .022, K); } m.cyl(0, -.015, 0, .06, .035, [.10, .10, .10], .045, 14); return m; }
function buildMortLegs() { // از قلاب لوله (مبدأ) تا زمین؛ بلندی ۱ متر و هنگام کشیدن کشیده می‌شود
  const m = new Mesh(MAT.metal), K = [.12, .125, .10]; for (const s of [-1, 1]) { m.beam([s * .03, -.06, 0], [s * .30, -.96, -.10], .030, K); m.beam([s * .30, -.94, -.10], [s * .31, -1, -.10], .055, K); } m.beam([-.17, -.50, -.05], [.17, -.50, -.05], .016, K); m.beam([-.10, -.06, 0], [.10, -.06, 0], .035, K); m.beam([.10, -.06, 0], [.17, -.06, 0], .018, [.4, .38, .3]); return m;
}
function buildBomb() { const m = new Mesh(MAT.paint), O = [.24, .27, .16], S = (a, c) => loft(m, a.map(([z, r]) => ({ c: [0, 0, -z], a: [r, 0, 0], b: [0, r, 0] })), c, 14); S([[.20, .006], [.185, .014], [.15, .020], [.145, .024]], [.75, .62, .22]); S([[.145, .024], [.10, .038], [.04, .045], [-.02, .044], [-.09, .028], [-.13, .016]], O); m.as(MAT.metal); S([[-.12, .016], [-.21, .016]], [.3, .3, .28]); for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283; m.beam([Math.cos(a) * .024, Math.sin(a) * .024, .15], [Math.cos(a) * .034, Math.sin(a) * .034, .21], .016, [.3, .3, .28]); } return m; }
function drawMort(put, m) { // لوله، صفحه، دوپایه و گلولهٔ دست
  if (near2(m.pos) > 700 || m.hp <= 0 && !m.lay) { if (m.hp > 0) return; m.lay = { p: V.add([m.pos[0], grd(m.pos) + .08, m.pos[2]], dirY(m.yaw + 1), .8), y: rnd(6) }; } if (m.hp <= 0) return put(m, 'mt', MEN.mtube, m.lay.p, frameOf(m.lay.y), 1);
  const k = smooth(0, 1, m.dep || 0), F = frameOf(m.yaw), b = mortBase(m), D = axes(m.yaw, m.el ?? .9), run = m.clip === 'jog' ? .05 * Math.abs(Math.sin(m.ph)) : 0, C1 = V.add(V.add(V.add(m.pos, [0, 1.46 + run, 0]), F.r, .20), F.f, -.55), Q = axes(m.yaw + .06, .10); if (m.rope) return;
  const rec = .05 * (m.rc || 0), f = V.norm(V.lerp(Q.f, D.f, k)), r = V.norm(V.cross(f, [0, 1, 0])), B = { f, r, u: V.cross(r, f) }, p = V.add(V.lerp(C1, b, k), f, -rec); put(m, 'mt', MEN.mtube, p, B, 1.5); if (k < .6) return; put(m, 'mp', MEN.mplate, [b[0], grd(b) + .055, b[2]], F, 1); const c = V.add(p, f, .755), h = Math.max(.12, c[1] - grd(c)); put(m, 'ml', MEN.mlegs, c, F, 1, 1, h);
  const q = 1 - (m.md2 ?? 0) / MORT.rl; if (k > .95 && q > .33 && (m.ms ?? 1) > 0) { const a = mortHand(m, q), w = V.add(V.add(V.add(m.pos, F.r, a[0]), [0, .50 + a[1], 0]), F.f, -a[2]), z = smooth(.7, .95, q), at = V.lerp(w, V.add(mortTip(m), D.f, .10), z), n = V.norm(V.lerp([0, 1, 0], V.mul(D.f, -1), z)), rr = V.norm(V.cross(n, F.r)); put(m, 'mb', MEN.bomb, at, { f: V.mul(n, z > .5 ? -1 : 1), r: rr, u: V.cross(rr, n) }, .5); }
}
function drawBombs(put) { for (const s of bombs) if (near2(s.p) < 600) put(s, 'b', MEN.bomb, s.p, lookAxes(V.norm(s.v)), 1, 1.7); }
// ---------- نمایشگر ----------
function drawMortAim(w, h, u, r) {
  const cx = w / 2, cy = h / 2, M = u.mo, rdy = r.dep >= 1 && !(r.md2 > 0) && (r.ms ?? MORT.mag) > 0, c = rdy ? C.ink : C.dim; X.strokeStyle = c; X.lineWidth = 2; X.beginPath(); X.arc(cx, cy, 4, 0, 6.3); X.stroke(); for (const s of [-1, 1]) line(cx + s * 12, cy, cx + s * 30, cy);
  if (r.md2 > 0 && r.dep >= 1) { X.strokeStyle = C.sand; X.lineWidth = 3; X.beginPath(); X.arc(cx, cy, 38, -1.57, -1.57 + 6.283 * (1 - r.md2 / MORT.rl)); X.stroke(); } if (!M) return; if (r.dep < 1) return txt('در حال گذاشتن خمپاره…', cx, cy + 62, 15, C.sand);
  for (const T of M.H) { const q = project(T.q, w, h), a = project(V.add(T.h.pos, [0, 1.6, 0]), w, h); if (!q.front || !a.front) continue; const on = T === M.T && M.on; X.strokeStyle = on ? C.good : C.bad; X.lineWidth = 1.5; X.globalAlpha = .6; line(a.x, a.y, q.x, q.y); X.globalAlpha = 1; X.lineWidth = 2.5; X.beginPath(); X.arc(q.x, q.y, 13, 0, 6.3); X.stroke(); X.fillStyle = X.strokeStyle; X.fillRect(q.x - 1.5, q.y - 1.5, 3, 3); if (on && rdy) txt('شلیک کن', q.x, q.y - 24, 18, C.good, 'center', 800); }
  if (!M.dir && M.S) { const col = M.near ? C.bad : C.sand; X.strokeStyle = col; X.lineWidth = 2; const n = 28; X.beginPath(); let st = false; for (let i = 0; i <= n; i++) { const a = i / n * 6.283, p = [M.hit[0] + Math.cos(a) * 6, 0, M.hit[2] + Math.sin(a) * 6]; p[1] = grd(p) + .15; const q = project(p, w, h); if (!q.front) { st = false; continue; } st ? X.lineTo(q.x, q.y) : X.moveTo(q.x, q.y); st = true; } X.stroke(); txt(M.near ? 'خیلی نزدیک' : `${fa(M.S.R)} متر، ${fa(M.S.t)} ثانیه`, cx, cy + 62, 15, col); }
  else if (!M.H.length) txt('هلیکوپتری در برد نیست؛ زمین را هم می‌توانی بزنی', cx, cy + 62, 14, C.dim);
}
const mortInfo = r => `گلوله ${fa(r.ms ?? MORT.mag)} از ${fa(MORT.mag)}   |   ${r.dep < 1 ? 'برای شلیک بایست' : r.md2 > 0 ? 'در حال آماده کردن' : 'آماده'}`;
