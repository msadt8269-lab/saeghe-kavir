'use strict';
/* رندر، دوربین، ورودی و منو */
const $ = id => document.getElementById(id);
// رنگ آسمان و نور از شبیه‌سازی جو می‌آید؛ اینجا فقط جای خورشید، توان نور و غبار هوا تعیین می‌شود
const TIMES = {
  dawn: { sun: V.norm([-.86, .24, .42]), power: 2.2, tint: [1, .97, .95], haze: 3.6, floor: .012, night: 0, glow: .4 },
  day: { sun: V.norm([-.5, .85, .4]), power: 1.5, tint: [1, .985, .95], haze: 3, floor: 0, night: 0, glow: .025 },
  dusk: { sun: V.norm([-.62, .1, -.78]), power: 3.1, tint: [.96, 1, 1.1], haze: 2.6, floor: .034, night: 0, glow: 1 },
  night: { sun: V.norm([.5, .6, .45]), power: .34, tint: [.62, .82, 1.15], haze: 1.4, floor: .026, night: 1, glow: 2.4 }, // نور ماه
};
const AERIAL = 1.55; // نقشه کوچک‌تر از دنیای واقعی است، پس هوا کمی غلیظ‌تر حساب می‌شود
let camP = [0, 900, 9100], camF = [0, 0, -1], camU = [0, 1, 0], camR = [1, 0, 0], fov = 1.1, menuT = 0;
const RESO = { hd: 1080, qhd: 1440, uhd: 2160 };
let RES = 1, W0 = 0, H0 = 0, aspect = 1;
function resize() {
  const d = Math.min(devicePixelRatio || 1, 2); W0 = innerWidth; H0 = innerHeight; aspect = W0 / H0;
  // وضوح ثابت (۱۰۸۰، ۲K، ۴K) به اندازهٔ پنجره کاری ندارد: تصویر با همان تعداد خط ساخته و در پنجره جا داده می‌شود
  const fix = RESO[G.res], lim = R.r ? R.r.capabilities.maxTextureSize : 4096, k = fix ? Math.min(fix / Math.min(H0, W0), lim / Math.max(W0, H0)) : Math.min(d, 2) * RES; if (R.r) R.r.setSize(Math.round(W0 * k), Math.round(H0 * k), false); hud.width = W0 * d; hud.height = H0 * d; X.setTransform(d, 0, 0, d, 0, 0);
}
function camera(dt) {
  shakeOff = [0, 0, 0];
  if (G.mode === 'menu') { // نمایش هواپیما کنار پنل
    menuT += dt;
    if (P.unit) { const a = menuT * .16 + 2.4, r = P.spec.cam * 1.5; camP = V.add(P.pos, polar(a, r, 8 + Math.sin(menuT * .2) * 3)); camF = V.norm(V.sub(V.add(P.pos, [0, -1, 0]), camP)); const x = lookAxes(camF); camR = x.r; camU = x.u; fov = .85; if (W0 > 800) camP = V.add(camP, camR, r * .3); return; }
    P.pos = [900, 620, 5200]; P.ax = axes(.35, .04, Math.sin(menuT * .5) * .12); P.thr = .8; P.rollIn = Math.sin(menuT * 1.3) * .8; P.pitchIn = Math.sin(menuT * .9) * .7; P.yawIn = Math.sin(menuT * .7); P.gear = clamp(Math.sin(menuT * .35) * 3 - .6, 0, 1); P.bay = clamp(Math.sin(menuT * .35 + 3.1) * 3 - .5, 0, 1); // نمایش قطعه‌های متحرک
    const a = Math.sin(menuT * .13) * .8 - .9, r = plane().cam * (plane().heavy ? 1 : .8) * Math.max(1, 1.5 / aspect), dir = [Math.sin(a), .3 + Math.sin(menuT * .21) * .12, Math.cos(a)];
    camF = V.norm(V.mul(dir, -1)); const x = lookAxes(camF); camR = x.r; camU = x.u; fov = .85;
    camP = V.add(V.add(P.pos, dir, r), camR, W0 > 800 ? r * .2 : 0); return;
  }
  if (G.mode === 'cine') return cineCamera(); if (G.mode === 'kill' && kc) return killCamera(); if (G.pilot) return pilotCamera(); if (G.story && G.story.pod && !P.dead) return podCamera();
  const p = plane(), k = 1 - Math.exp(-dt * 6.5), cockpit = G.cam === 1;
  if (P.dead) { camP = V.add(camP, camF, dt * 12); }
  else if (inCab()) cabCamera(dt);
  else if (inSight()) sightCamera(dt);
  else if (P.unit) { const lp = P.pitch - Math.min(AIM.zoom ? 0 : .34, Math.max(0, P.pitch - .06)); camF = V.norm(V.lerp(camF, axes(P.yaw, lp).f, 1 - Math.exp(-dt * 12))); camU = [0, 1, 0]; const f = V.norm([camF[0], 0, camF[2]]), rg = V.cross(f, camU); camP = cockpit ? V.add(V.add(P.pos, f, 5), camU, 5) : V.add(V.add(V.add(P.pos, f, -p.cam * 1.05), rg, p.cam * (['s300', 'bavar'].includes(P.unit.v) ? .36 : .2)), camU, (['s300', 'bavar'].includes(P.unit.v) ? 2 : -1) - camF[1] * 6); }
  else if (AIM.free && AIM.look && !tracking()) orbitCamera(p, dt, cockpit);
  else if (cockpit && mouseAim()) aimCamera(p, dt, true);
  else if (cockpit) { camF = P.ax.f; camU = P.ax.u; camP = V.add(V.add(P.pos, P.ax.f, noseZ(p.id)), P.ax.u, p.uav ? -.5 : 1.2); }
  else if (G.cam === 2) { const t = P.target ? P.target.pos : [0, 0, 0]; camF = V.norm(V.sub(t, P.pos)); camU = [0, 1, 0]; camP = V.add(V.add(P.pos, camF, -p.cam * 1.5), camU, p.cam * .45); } // نگاه به هدف
  else if (mouseAim()) aimCamera(p, dt, false);
  else {
    // موقع بمباران دوربین کمی پایین‌تر را نشان می‌دهد
    camF = V.norm(V.lerp(camF, WEAPONS[P.weapon].fall ? V.norm(V.add(P.ax.f, P.ax.u, -.3)) : P.ax.f, k)); camU = V.norm(V.lerp(camU, V.norm(V.lerp([0, 1, 0], P.ax.u, easyCtl() ? .22 : .55)), k));
    camP = V.add(V.add(P.pos, camF, -p.cam * (1 + (P.speed / p.vmax - .7) * .25)), camU, p.cam * .28);
  }
  camR = V.norm(V.cross(camF, camU)); camU = V.cross(camR, camF);
  fov = lerp(fov, inSight() ? sightFov() : (inCab() ? 2 * Math.atan(1 / clamp(aspect, 1, 2)) : P.unit ? .95 : (cockpit ? 1.2 : 1.02) + P.speed / 380 * .16) * (AIM.zoom ? inCab() ? .62 : .42 : 1), AIM.zoom ? .16 : .08);
  if (G.shake > .01 && G.mode !== 'fly') { shakeOff = V.mul([rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)], G.shake * (cockpit ? .3 : 1.1)); camP = V.add(camP, shakeOff); }
  const g = groundAt(camP[0], camP[2]) + 3; if (camP[1] < g) camP[1] = g;
}
// همهٔ قطعه‌های هواپیما با زاویهٔ فعلی‌شان
const inCockpit = () => G.cam === 1 && (G.mode === 'fly' || G.mode === 'pause') && !P.unit && !G.pilot;
function craftParts(mat, P, full) {
  const id = P.spec.id, c = W.planes[id], L = [[c.body, mat]]; if (!full) return L; const r = P.rollIn || 0, q = P.pitchIn || 0, y = P.yawIn || 0, at = (p, t) => L.push([p.mesh, M4.mul(mat, M4.mul(rotAbout(p.p, p.axis, t), p.kind === 'gear' || p.kind === 'door' ? M4.basis(p.p, [1, 0, 0], [0, 1, 0], [0, 0, -1]) : IDENT))]);
  for (const p of c.parts) {
    if (p.kind === 'flap') at(p, clamp((P.fl || 0) * .55 -p.side * r * .4 - (['b2', 'm2000', 'typ', 'j10'].includes(id) ? q * .3 : 0) + P.gear * .4, -.6, .7));
    else if (p.kind === 'sweep') at(p, -p.side * smooth(.45, 1, G.mode === 'menu' ? .5 + .5 * Math.sin(menuT * .4) : P.mach ?? P.speed / 330) * .84);
    else if (p.kind === 'prop') at(p, waterT * 38); else if (p.kind === 'canard') at(p, q * .3); else if (p.kind === 'stab') at(p, -q * .32 - p.side * r * .1); else if (p.kind === 'rudder') at(p, y * .38);
    else at(p, p.side * smooth(0, .5, P.bay) * smooth(0, .15, P.bay) * -1.6);
  }
  if (P.gear > .01) for (const g of c.gear) at(g, g.side * (1 - smooth(0, 1, P.gear)) * 1.65);
  storeParts(id, P.load, mat, L);
  return L;
}
// انفجار تازه و نزدیک، زمین و جت‌ها را یک لحظه روشن می‌کند
function boomLight() { if (G.story && G.story.beam && !cine) return G.story.beam; const cb = cine && cine.list[cine.i]; if (cb && cb.beam) return cb.beam; const L = cine && cine.list[cine.i] && cine.list[cine.i].lamp; if (L) return [...roomP(L[0], L[1], L[2]), L[3]]; const b = G.boom, t = b ? G.t - b.t : 9; if (!b || t < 0 || t > .9 || V.dist(b.p, camP) > 6000) { const m = G.mz; if (m && G.t >= m.t && G.t - m.t < .06) return [...m.p, 9 * m.k * m.k]; let f = null, fd = 140; for (const o of ops) for (const k of o.T) if (k.dead && k.dt < 70) { const l = V.dist(k.pos, camP); if (l < fd) { fd = l; f = k; } } return f ? [f.pos[0], f.pos[1] + 2.8, f.pos[2], (30 + 7 * Math.sin(G.t * 17) + 5 * Math.sin(G.t * 29 + 1)) * (1 - f.dt / 75)] : PLM.light; } // برق تفنگ و آتش تانک سوخته هم اطراف را روشن می‌کنند
  return [b.p[0], b.p[1] + b.q * .7, b.p[2], b.q * b.q * 14 * Math.exp(-t * 5.5)]; }
function render() { if (R.r) inside(renderFrame); }
function renderFrame() {
  const gl = R.gl, T = buildAtmosphere(TIMES[G.time] || TIMES.dawn), vis = visMode(), gn = vis === 1 && T.night ? 5 : 1, air = u => { u.uSky = T.lut; u.uSun = T.sun; u.uSunC = gn > 1 ? V.mul(T.sunL, gn) : T.sunL; u.uAmb = gn > 1 ? V.mul(T.ambL, gn * 1.4) : G.pilot && !kc && !T.night ? V.mul(T.ambL, 1.75) : T.ambL; u.uBR = T.bRv; u.uBM = T.bMv; u.uAer = AERIAL; shadowUniforms(u); };
  const nearZ = G.pilot && !kc ? .16 : cine && cine.near ? .3 : inCockpit() ? 2.5 : 5, folk = G.mode === 'cine' ? cineFolk() : G.mode === 'menu' || kc ? [] : peopleList();
  const proj = M4.persp(fov, aspect, nearZ, 32000); R.vp = M4.mul(proj, M4.view(camP, camR, camU, camF)); beginBlur(proj); syncScene(proj, T);
  const own = inSight() ? P.unit : null, list = W.targets.filter(t => t !== own && (!adOf(t) || t.v === 'gun')).map(t => {
    const p = [t.pos[0], t.base || 0, t.pos[2]];
    const y = t.alive && (t.kind === 'sam' || t.kind === 'aaa') ? axes(t.yaw, 0) : null;
    return [t.alive ? t.mesh : t.ruin, y ? M4.basis(p, y.r, y.u, y.f) : M4.basis(p, [1, 0, 0], [0, 1, 0], [0, 0, -1]), t.alive && t.hp < t.max * .6 ? [.72, .67, .63] : t.alive ? [1, 1, 1] : [.8, .77, .74]];
  });
  for (const t of W.targets) if (t !== own && adOf(t) && t.v !== 'gun') for (const q of adParts(t)) list.push(q);
  for (const t of W.targets) if (t.alive && t.kind === 'radar') { const a = axes(t.spin, 0); list.push([W.meshes.dish, M4.basis([t.pos[0], (t.base || 0) + 14, t.pos[2]], a.r, a.u, a.f), [1, 1, 1]]); }
  if (G.story || cine) sceneProps(list); // ناو، اتاق‌ها و هر چیز ساکن داستان
  for (const q of debris) { const a = axes(q.a[0], q.a[1], q.a[2]); list.push([W.chunks[q.m], M4.basis(q.p, a.r, a.u, a.f, ...q.h), q.c]); }
  // همهٔ جت‌ها؛ آن‌ها که دورند بدون قطعه‌های ریز کشیده می‌شوند
  const jets = (G.mode === 'menu' ? P.unit ? [] : [P] : kc ? kc.hide ? [] : [kc.c] : crafts).map(c => { const l = V.dist(c.pos, camP); const mat = M4.basis(c.pos, c.ax.r, c.ax.u, c.ax.f); return { c, l, dl: moved(c, mat), parts: craftParts(mat, c, l < 1400) }; }), shown = jets.filter(j => !(j.c === P && inCockpit()) && !(G.pilot && G.pilot.c === j.c && G.pilot.st === 'pull'));
  const shotsV = kc ? kc.m && !kc.hide && kc.mp ? [{ type: kc.m.type, pos: kc.mp, dir: kc.md, mine: true, pp: kc.pp, k: kc }] : [] : shots, ruins = wrecks.filter(w => V.dist(w.pos, camP) < 9000).map(w => ({ w, mat: wreckMat(w) }));
  // هر چه سایه می‌اندازد
  const casters = SEA ? [] : [[W.wall, IDENT, [0, 0, 0], 1700]]; for (const [m, mat, , r] of list) casters.push([m, mat, [mat[12], mat[13], mat[14]], r || 130]);
  for (const { c, l, parts } of jets) if (l < 6000) for (const [m, mat] of parts) casters.push([m, mat, c.pos, c.spec.rad * 2]);
  for (const { w, mat } of ruins) for (const f of w.fr) casters.push([f.mesh, mat, w.pos, w.r * 1.5]);
  for (const q of folk) if (!q.a && !q.ns && V.dist(q.p, camP) < (q.r > 3 ? 700 : 130)) casters.push([q.m, q.mat, q.p, q.r]);
  for (const m of shotsV) { const a = lookAxes(m.dir); casters.push([W.meshes[m.type], M4.basis(m.pos, a.r, a.u, a.f, m.mine ? 1 : 1.2), m.pos, 8]); }
  if (!SEA) updateTraffic(); for (const j of W.jets) if (V.dist(j.pos, camP) < 2300) for (const [m, mat] of j.parts) casters.push([m, mat, j.pos, 14]);
  if (!SEA) for (const r of W.rotors) { r.t += BLR.dt * 1.3; r.m = M4.mul(M4.basis(r.p, [Math.cos(.5), 0, -Math.sin(.5)], [0, 1, 0], [-Math.sin(.5), 0, -Math.cos(.5)]), M4.basis([0, 0, 0], [Math.cos(r.t), Math.sin(r.t), 0], [-Math.sin(r.t), Math.cos(r.t), 0], [0, 0, -1])); casters.push([W.rotor, r.m, r.p, 38]); }
  drawShadows(T, nearZ, casters); const fl = VOL.fl = boomLight();
  const setup = u => { u.uVP = R.vp; u.uCam = camP; air(u); u.uGlow = G.dark ? .02 : T.glow; u.uFoot = G.pilot ? 1 : 0; u.uFl = fl; u.uSite = [W.layout.w / 2, W.layout.d / 2]; u.uCl = cloudParams(); u.uPanel = 0; u.uAlpha = 1; u.uHeat = vis === 2 ? -1 : 0; u.uVil = W.fields; u.uFarI = 1e9; u.uWind = waterT % 1000; };
  drawMirror(proj, air, T, list, [...jets.map(j => ({ id: j.c.spec.id, l: j.l, parts: j.parts })), ...W.jets.map(j => ({ id: j.id, l: V.dist(j.pos, camP), parts: j.parts, sea: 1 }))], setup);
  collectPlumes(shown, T);
  cloudTargets(gl.canvas.width, gl.canvas.height); postTargets(gl.canvas.width, gl.canvas.height); target(CLD.sc); wipe(false, true);
  let u = use(R.skyP);
  u.uR = camR; u.uU = camU; u.uF = camF; air(u); u.uCamY = camP[1];
  u.uT = [Math.tan(fov / 2) * aspect, Math.tan(fov / 2)]; u.uNight = T.night; depth(true, false); draw(R.quad); depth(true);

  u = use(R.main); setup(u); u.uRfK = MIR.uk; u.uRf = MIR.on ? MIR.t.texture : null;
  // زمین گران‌ترین سطح است، پس بعد از ساختمان‌ها و درخت‌ها کشیده می‌شود تا پشت آن‌ها رنگ نشود
  if (!SEA) { drawCells(W.scatter, W.cells, 9000); draw(W.wall); drawCells(W.sheds, W.shedCells, 30000); drawInst(inView); drawCells(W.wires, W.wireCells, 1700); for (const r of W.rotors) if (inView(r.p, 38, 14000)) draw(W.rotor, r.m); }
  const land = () => { if (!SEA) drawGround(32000);
  poly(0, 0); const foot = G.pilot && !kc; if (!SEA) drawPave(foot); poly(-5, -24); for (const c of craters) { let m = c.mat; if (foot) { m = m.slice(); m[13] -= .74; } draw(W.craters[c.m], m); } if (!kc) drawTracks(); poly(); }, wet = SEA || !lake || inView([lake.x, lake.y, lake.z], Math.max(lake.rx, lake.rz) * 1.4, 1e5); // آب نیمه‌شفاف است و زمینِ زیرش باید قبلش باشد
  if (wet) { land(); drawWater(air); }
  // فهرست‌ها گروه‌گروه: جت‌های هم‌رنگ با هم، آدم‌ها با هم
  const B = batch('main'), SK = new Map(), skin = (id, hot) => { const k = id + hot; return (SK.get(k) || SK.set(k, { id, hot, L: [] }).get(k)).L; }, tn = L => L.map(q => [q[0], q[1]]);
  for (const j of W.jets) if (inView(j.pos, 14, 6000)) { skin(j.id, 0).push(...tn(V.dist(j.pos, camP) < 1500 ? j.parts : j.parts.slice(0, 1))); }


  for (const { c, l, parts, dl } of shown) {
    if (l < 4000) for (const [m, mat] of parts) movers.push([m, mat, dl]);
    skin(c.spec.id, vis === 2 ? 1 : 0).push(...tn(parts));
  }
  for (const { w, mat } of ruins) { const dl = moved(w, mat); const K = skin(w.id, 0); for (const f of w.fr) { K.push([f.mesh, mat, [w.tint, w.tint * .95, w.tint * .9]]); if (f.gore && w.fr.length === 1) K.push([f.gore, mat]); movers.push([f.mesh, mat, dl]); } }
  if (site && site.m && !kc) list.push([site.m, IDENT], [site.c, IDENT]); const men = new Map();
  for (const q of folk) { if (q.a || q.so) continue; const h = vis !== 2 ? 0 : q.m.k ? .95 : q.r > 2 && q.r < 20 && !q.cold ? .62 : -1; (men.get(h) || men.set(h, []).get(h)).push([q.m, q.mat, q.tint]); movers.push([q.m, q.mat, moved(q.o, q.mat)]); }
  for (const m of shotsV) { const a = lookAxes(m.dir); const mat = M4.basis(m.pos, a.r, a.u, a.f, m.mine ? 1 : 1.2), o = m.pp || m.pos; m.pp = m.pos; if (m.k) m.k.pp = m.pos; list.push([W.meshes[m.type], mat]); const dl = IDENT.slice(); for (let i = 0; i < 3; i++) dl[12 + i] = o[i] - m.pos[i]; movers.push([W.meshes[m.type], mat, dl]); }
  if (!kc) for (const b of bullets) { const a = lookAxes(V.norm(b.vel)); list.push([b.team === 'us' ? W.meshes.tracer : W.meshes.tracerE, M4.basis(b.pos, a.r, a.u, a.f)]); }
  const L0 = B.add(list); for (const s of SK.values()) s.L = B.add(s.L); for (const [h, l] of men) men.set(h, B.add(l)); B.end();
  B.go(L0); for (const s of SK.values()) { skinUniforms(s.id); if (s.hot) u.uHeat = .85; B.go(s.L); if (s.hot) u.uHeat = -1; }
  for (const [h, l] of men) { if (vis === 2) u.uHeat = h; B.go(l); } if (vis === 2) u.uHeat = -1; if (!wet) land();
  if (G.mode === 'fly' || G.mode === 'pause') draw(W.meshes.ring, M4.basis(G.ring, [1, 0, 0], [0, 1, 0], [0, 0, -1]), G.ringCd ? [.35, .35, .35] : [1, 1, 1]);
  if (G.mode === 'fly' || G.mode === 'pause') drawGates();
  blend('alpha'); u.uAlpha = .34; for (const q of folk) if (q.a) { draw(q.m, q.mat); movers.push([q.m, q.mat, moved(q.o, q.mat)]); } for (const { c, l, parts, dl } of shown) { const g = W.planes[c.spec.id].glass; if (g && l < 1400 && !(c === P && G.pilot)) { draw(g, parts[0][1]); movers.push([g, parts[0][1], dl]); } } u.uAlpha = 1; blend();
  lampPools(); const pts = near => drawParticles(R.vp, gl.canvas.height / (2 * Math.tan(fov / 2)), T.partL, camP, T.horD, .00006, near); pts(0); R.nearPt = pts;
  finishFrame(air, nearZ); finalPass(T, vis); if (inCab()) cabRender(T); else if (inSight()) sightRender(T);
}
let last = 0;
function frame(now) {
  requestAnimationFrame(frame); // اول ثبت می‌شود تا خطای یک فریم بازی را نگه ندارد
  const dt = Math.min((now - last) / 1000 || 0, .05); last = now; BLR.dt = dt; cloudBudget(dt);
  if (G.mode === 'fly') { const n = Math.ceil(dt / .017); for (let i = 0; i < n && G.mode === 'fly'; i++) update(dt / n); }
  if (G.mode === 'cine') for (let i = 0, n = Math.ceil(dt / .017); i < n && cine; i++) tickCine(dt / n);
  if (G.mode === 'kill') tickKill(dt);
  if (G.mode !== 'pause') { const ds = kc ? kc.ds : dt; waterT += ds; if (G.mode === 'end') G.shake = 0; camera(dt); updateParticles(ds); }
  SND.engine(G.mode === 'fly' && !P.dead && !P.unit || G.mode === 'cine' && crafts.length > 0, P.thr, P.speed, dt);
  render(); drawHud(W0, H0); $('flash').style.opacity = (G.flash || 0) * .55;
}

function show(id) { AIM.wait = false; for (const s of ['menu', 'story', 'pause', 'end']) $(s).hidden = s !== id; document.body.style.cursor = id || G.ctl !== 'aim' ? '' : 'none'; lockMouse(!id); }
function begin() {
  goFull();
  SND.init(); IN.keys.clear(); document.activeElement.blur(); const seed = G.map === 'random' ? 1 + (Math.random() * 99998 | 0) : 0;
  const go = () => { startMission(sel); show(null); if (seed) say(`نقشهٔ شمارهٔ ${fa(seed)}`); if (G.cut) { const list = G.side === 'us' ? introUS() : introIR(); playCine(list, () => { for (const t of W.targets) t.yaw = 0; PT.list = []; deploy(sel); G.mode = 'fly'; last = performance.now(); }); } };
  if (seed === W.seed) return go();
  $('load').hidden = false; setTimeout(() => { buildWorld(seed); resetTargets(); $('load').hidden = true; last = performance.now(); go(); }, 60);
}
function toMenu() { const st = storyOff(); if (st) setSide(); G.mode = 'menu'; G.flash = 0; cine = null; resetTargets(); fires = []; shots = []; bullets = []; crafts = []; selectPlane(sel); flares = []; debris = []; wrecks = []; resetPeople(); kc = null; craters = []; PT.list = []; if (st) storyMenu(); else show('menu'); }
function pause(from) { G.back = from || 'fly'; G.mode = from === 'menu' ? 'menu' : 'pause'; for (const s of ['us', 'ir']) $('plan-' + s).hidden = !!G.story || s !== G.side; $('pauseTitle').textContent = from === 'menu' ? 'راهنمای کلیدها' : G.story ? `توقف: ${G.story.m.title}` : 'توقف'; $('resume').textContent = from === 'menu' ? 'فهمیدم' : 'ادامه'; $('quit').hidden = from === 'menu'; $('quit').textContent = G.story ? 'فهرست داستان' : 'منوی اصلی'; helpRows(); show('pause'); IN.gun = false; IN.keys.clear(); $('resume').focus(); }
function resume() { if (G.back === 'menu') { show('menu'); return; } goFull(); G.mode = 'fly'; show(null); document.activeElement.blur(); }
function showEnd() {
  $('redo').hidden = true; $('back').textContent = G.story ? 'فهرست داستان' : 'منوی اصلی'; if (G.story) return storyEnd(); $('again').textContent = 'پرواز دوباره';
  $('endTitle').textContent = G.win ? 'مأموریت انجام شد' : 'مأموریت ناموفق بود'; $('endTitle').style.color = G.win ? 'var(--good)' : 'var(--bad)'; $('endWhy').textContent = G.why;
  const us = G.side === 'us', done = objectives().filter(t => !t.alive).length, rows = [['زمان', `${fa(G.t / 60 | 0)} دقیقه و ${fa(G.t % 60 | 0)} ثانیه`], us ? ['هدف‌های نابودشده', `${fa(done)} از ۸`] : ['تأسیسات سالم', `${fa(8 - done)} از ۸`], ['جت دشمن سرنگون‌شده', fa(G.stats.kills)], ['واحد ازدست‌رفته', fa(G.stats.lost)], ['پاداش پایان', fa(G.bonus)], ['بهترین امتیاز', fa(G.best)], ['امتیاز', fa(G.score)]];
  $('endStats').replaceChildren(...rows.map(([a, b]) => { const d = document.createElement('div'), t = document.createElement('dt'), v = document.createElement('dd'); t.textContent = a; v.textContent = b; d.append(t, v); return d; })); show('end'); $('again').focus();
}
// داستان: فهرست مرحله‌ها و صفحهٔ نتیجه
const PARTS = { ir: [['فصل اول: شاهین‌ها', 0], ['فصل دوم: شب کویر', 3], ['فصل سوم: سپیده', 6]], us: [['پرندهٔ هرون', 0]] }, LEADS = { ir: 'تو «شاهین» هستی، خلبان تازهٔ F-14. عقاب دوستت است، توفان رقیبت، و استاد هیچ‌وقت راضی نیست.', us: 'تو «کبرا» هستی، سردستهٔ اسکادران هرون روی ناو «کالدر بی». پوگو زیاد حرف می‌زند، لالایی همه‌چیز را می‌بیند، و سندان به نمایش نمره نمی‌دهد.' };
function setCamp(c) { CAMP = c; try { localStorage.setItem('kavir-camp', c); } catch { } storyMenu(); }
function storyMenu() {
  $('taleLead').textContent = LEADS[CAMP]; for (const b of $('camp').children) { b.setAttribute('aria-pressed', b.dataset.camp === CAMP); b.onclick = () => setCamp(b.dataset.camp); }
  $('chapters').replaceChildren(...tales().flatMap((m, i) => { const q = PARTS[CAMP].find(p => p[1] === i); if (!q) return [chapBtn(m, i)]; const h = document.createElement('h3'); h.className = 'part'; h.textContent = q[0]; return [h, chapBtn(m, i)]; })); show('story'); const L = [...$('chapters').querySelectorAll('button:not(:disabled)')]; (L.find((b, i) => !starsOf(i)) || L[0]).focus();
}
const chapBtn = ((m, i) => { const b = document.createElement('button'), open = storyOpen(i), n = starsOf(i), add = (t, c, x) => { const e = document.createElement(t); e.className = c; e.textContent = x; return e; }, d = add('div', 'what', ''); d.append(add('strong', '', m.title), add('span', '', open ? m.brief : `اول مرحلهٔ ${fa(i)} را تمام کن.`)); b.className = 'chap'; b.disabled = !open; b.append(add('b', 'num', fa(i + 1)), d, add('i', 'stars', open ? n ? starText(n) : 'تازه' : 'قفل')); if (n) b.lastChild.setAttribute('aria-label', `${fa(n)} ستاره از ۳`); b.onclick = () => storyStart(i); return b; });
function storyEnd() {
  const s = G.story, more = G.win && s.i + 1 < tales().length; s.next = more ? s.i + 1 : s.i; $('endTitle').textContent = G.win ? `${s.m.title}  ${starText(s.stars)}` : `${s.m.title}: نشد`; $('endTitle').style.color = G.win ? 'var(--good)' : 'var(--bad)'; $('endWhy').textContent = CAMP === 'us' ? G.why : G.win && s.i === STORY.length - 1 ? `${G.why} داستان تمام شد.` : G.win && s.i % 3 === 2 ? `${G.why} فصل ${['اول', 'دوم'][s.i / 3 | 0]} تمام شد.` : G.why;
  const rows = [['زمان', `${fa(G.t / 60 | 0)} دقیقه و ${fa(G.t % 60 | 0)} ثانیه`], ...s.m.rows(s), ['بهترین نتیجهٔ تو', starsOf(s.i) ? starText(starsOf(s.i)) : 'هنوز هیچ']]; $('endStats').replaceChildren(...rows.map(([a, b]) => { const d = document.createElement('div'), t = document.createElement('dt'), v = document.createElement('dd'); t.textContent = a; v.textContent = b; d.append(t, v); return d; }));
  $('again').textContent = more ? `مرحلهٔ بعد: ${tales()[s.i + 1].title}` : 'دوباره'; $('redo').hidden = !more; show('end'); $('again').focus();
}
let sel = 0;
function selectPlane(i) {
  sel = i; const p = roster()[i]; P = p.ground ? seat(p) : newCraft(p, G.side, [900, 620, 5200], .35); [...$('planes').children].forEach((b, k) => b.setAttribute('aria-checked', k === i));
  $('info').innerHTML = `<h3>${p.nick}</h3><p>${p.tip}</p>` + (p.ground ? '' : `<p class="arms">${loadText(p)}</p>`) + BARS[G.side].map((n, k) => `<div class="bar"><span>${n}</span><i><b style="width:${p.bars[k]}%"></b></i></div>`).join('');
}
function setSide() { // فهرست واحدها و متن‌ها با تیم عوض می‌شوند
  const us = G.side === 'us'; $('planes').className = 'nine'; $('planes').replaceChildren(...roster().map((p, i) => { const b = document.createElement('button'); b.textContent = p.name; b.setAttribute('role', 'radio'); b.hidden = !!p.uav !== !!G.page; b.onclick = () => selectPlane(i); return b; }));
  $('lead').textContent = us ? 'با دوازده جت و پنج پهپاد رزمی به تأسیسات نطنز حمله کن. هر لحظه می‌توانی هدایت یکی دیگر را بگیری.' : 'از تأسیسات نطنز دفاع کن. با رهگیر یا پهپاد بلند شو یا پشت پدافند بنشین و موج‌های حمله را بزن.';
  $('start').textContent = us ? 'شروع حمله' : 'شروع دفاع'; $('gJets').textContent = us ? 'جنگنده‌ها' : 'جنگنده و پدافند'; if (G.mode === 'menu') selectPlane(groupOf()[0]);
}
function saveOpts() { try { const q = G.story ? G.story.keep : G; localStorage.setItem('kavir-opts', JSON.stringify({ time: q.time, diff: G.diff, ctl: G.ctl, sens: G.sens, invert: G.invert, map: q.map, clouds: G.clouds, side: q.side, cut: G.cut, kcam: G.kcam, blur: G.blur, radio: G.radio, look: G.look, res: G.res })); } catch { } }
function helpRows() { document.querySelectorAll('[data-c]').forEach(e => e.hidden = !e.dataset.c.includes(G.ctl)); }
function setupUI() {
  try { Object.assign(G, JSON.parse(localStorage.getItem('kavir-opts') || '{}')); } catch { }
  if (!['aim', 'keys', 'real'].includes(G.ctl)) G.ctl = 'aim'; if (!TEAM[G.side]) G.side = 'us'; setSide();
  document.querySelectorAll('.seg').forEach(s => {
    const k = s.dataset.key, sync = () => [...s.children].forEach(b => b.setAttribute('aria-pressed', b.dataset.v === String(G[k])));
    s.onclick = e => { const v = e.target.dataset.v; if (!v) return; G[k] = v === 'true' ? true : v === 'false' ? false : v; document.querySelectorAll(`.seg[data-key=${k}]`).forEach(q => [...q.children].forEach(b => b.setAttribute('aria-pressed', b.dataset.v === String(G[k])))); if (k === 'ctl') { helpRows(); if (P) setAim(P.ax.f); } if (k === 'side' || k === 'page') setSide(); if (k === 'res') { RES = 1; CLD.div = 2; CLD.up = 0; resize(); } saveOpts(); }; sync();
  });
  $('start').onclick = begin; $('again').onclick = () => G.story ? storyStart(G.story.next) : begin(); $('redo').onclick = () => storyStart(G.story.i); $('tale').onclick = storyMenu; $('taleBack').onclick = () => { show('menu'); $('start').focus(); }; $('back').onclick = $('quit').onclick = toMenu; $('help').onclick = () => pause('menu'); $('resume').onclick = resume;
  addEventListener('keydown', e => {
    if (G.mode !== 'fly' && (e.ctrlKey || e.metaKey || e.altKey)) return; if (e.metaKey || e.altKey && e.code === 'F4') return;
    if (G.mode === 'cine') { if (/^(Space|Enter|Escape)$/.test(e.code)) { e.preventDefault(); if (!e.repeat) endCine(); } return; }
    if (G.mode === 'kill') { if (/^(Space|Enter|Escape)$/.test(e.code)) { e.preventDefault(); if (!e.repeat) killCut(); } return; }
    if (e.code === 'Escape' && !$('story').hidden) return show('menu'); if (e.code === 'Escape' || e.code === 'KeyP') { if (e.repeat) return; if (G.mode === 'fly') pause(); else if (!$('pause').hidden) resume(); return; }
    if (e.code === 'KeyN' && !e.repeat) { const m = SND.mute(); if (G.mode === 'fly') say(m ? 'صدا قطع شد.' : 'صدا وصل شد.'); }
    if (G.mode !== 'fly') return;
    if (!/^F\d/.test(e.code)) e.preventDefault();
    IN.keys.add(e.code); if (e.repeat) return;
    if (G.pilot) return pilotKey(e.code);
    const d = /^(?:Digit|Numpad)([1-9])$/.exec(e.code); if (d) return capsHeld() ? cycleWeapon(0, d[1] - 1) : switchPlane(unitAt(d[1] - 1));
    if (G.ctl === 'aim' && e.code === 'Space') return fire();
    ({ Minus: () => sensitivity(-.1), Equal: () => sensitivity(.1), KeyF: () => G.ctl === 'aim' ? flaps() : fire(), KeyJ: eject, KeyK: flaps, KeyH: airbrake, Enter: fire, KeyR: () => cycleWeapon(), CapsLock: () => cycleWeapon(), KeyX: lockTarget, KeyL: scopeRange, KeyY: radarMode, KeyU: radarPick, KeyO: askSupport, Digit0: () => switchPlane(unitAt(9)), Numpad0: () => switchPlane(unitAt(9)), Tab: flipGroup, Backquote: extraUnit, KeyB: () => dropFlares(), KeyC: () => lookKey(true), KeyZ: () => { if (G.ctl === 'aim') AIM.zoom = true; }, AltLeft: () => { AIM.track = true; }, KeyT: () => sightHeat() || toggleOrder(), KeyM: () => { G.big = !G.big; }, KeyG: () => { if (P.unit) return; P.gearDown = !P.gearDown; say(P.gearDown ? 'چرخ‌ها باز شد. سرعت کم می‌شود.' : 'چرخ‌ها بسته شد.'); }, KeyV: () => { if (cabOf() || sightOf()) return cabView(); if (P.unit) return; G.cam = (G.cam + 1) % 3; say(['دوربین پشت هواپیما', 'دوربین دماغه', 'دوربین هدف'][G.cam]); } })[e.code]?.();
  });
  addEventListener('keyup', e => { IN.keys.delete(e.code); if (e.code === 'AltLeft') { AIM.track = false; e.preventDefault(); } if (e.code === 'KeyC') lookKey(false); if (e.code === 'KeyZ') AIM.zoom = false; });
  addEventListener('beforeunload', e => { if (G.mode === 'fly') e.preventDefault(); }); // اگر Ctrl+W پنجره را ببندد، اول می‌پرسد
  addEventListener('blur', () => { IN.keys.clear(); IN.gun = AIM.track = false; if (G.mode === 'kill') endKill(); if (G.mode === 'fly') pause(); });
  addEventListener('mousemove', onMouseMove); document.addEventListener('pointerlockchange', onLockChange); document.addEventListener('fullscreenchange', () => { if (document.fullscreenElement && (G.mode === 'fly' || G.mode === 'cine')) setTimeout(() => { if (G.mode === 'fly' || G.mode === 'cine') lockMouse(true); }, 150); }); addEventListener('wheel', e => { if (G.mode === 'fly' && P && !P.dead && !G.pilot && capsHeld()) return cycleWeapon(Math.sign(e.deltaY)); if (G.mode === 'fly' && AIM.free && AIM.look && !inCab()) return void (AIM.look.z = clamp(AIM.look.z * (1 + Math.sign(e.deltaY) * .1), .5, 2.2)); if (G.mode === 'fly' && P && !P.unit && !P.dead) P.thr = clamp(P.thr - Math.sign(e.deltaY) * .05, 0, 1); }, { passive: true });
  $('gl').addEventListener('mousedown', onMouseDown);
  addEventListener('mouseup', onMouseUp); addEventListener('contextmenu', e => e.preventDefault()); addEventListener('resize', resize);
}
hud = $('hud'); X = hud.getContext('2d');
if (!initGL($('gl'))) document.body.innerHTML = '<p style="padding:40px;font-size:20px">مرورگر شما WebGL 2 ندارد یا خاموش است. بازی را در Chrome، Edge یا Firefox به‌روز باز کن.</p>';
else { resize(); buildWorld(); resetTargets(); setupUI(); resize(); show('menu'); requestAnimationFrame(frame); }
