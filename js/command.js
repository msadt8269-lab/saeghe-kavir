'use strict';
/* فرماندهی از پناهگاه: بازیکن هلیکوپتر را تا نقطهٔ فرود می‌برد، نیرو و تانک پیاده می‌شوند،
   بعد بین سرباز، تانک، FPV، پهپاد رزمی و خود خلبان جابه‌جا می‌شود.
   d.u واحدی است که الان دست بازیکن است: { kind, ref, yaw, pitch } و خود واحد پرچم me می‌گیرد.
   o.cmd مرحله است: خالی (منتظر پناه گرفتن)، heli (در راه)، war (نیرو پیاده شده). */
const SLING = 11, LZ_R = 150, UNITS = ['man', 'tank', 'fpv', 'uav', 'pilot', 'sf', 'sn', 'mo'], UAV_N = { us: 'MQ-9', ir: 'شاهد ۱۲۹' };
const myOp = d => ops.find(o => o.d === d), ukey = (...k) => G.pilot && G.pilot.dr ? 0 : key(...k);
const newHeli = (team, L, dist, wait, dir, rope) => { const s = [L[0] + Math.cos(dir) * dist, 0, L[2] + Math.sin(dir) * dist]; s[1] = Math.max(groundAt(s[0], s[2]), 0) + 90; return { team, pos: s, L, vel: [0, 0, 0], yaw: 0, wait, st: 'in', t: 0, rt: rnd(6), F: frameOf(0), from: s.slice(), left: SQUAD, rope, cd: 3, hp: 1 }; };
const newTank = (team, p, dir, wait, q = spotNear(p, 330, 400, dir + rnd(-.3, .3))) => ({ team, pos: q.slice(), yaw: face2(q, p), ty: face2(q, p), tp: 0, hp: 4, max: 4, v: 0, dist: 0, wait, dir, r: rnd(48, 62), cd: rnd(4, 7), k: 0, kv: 0, t: 0, B: frameOf(0), gt: 0 });

// ---------- گرفتن و رها کردن واحد ----------
function releaseU(d) { const u = d && d.u; if (!u) return; if (u.ref) u.ref.me = false; d.u = null; IN.gun = AIM.zoom = false; }
function setU(d, kind, ref) { releaseU(d); ref.me = true; d.u = { kind, ref, yaw: ref.yaw || 0, pitch: kind === 'heli' ? -.22 : -.08, t: 0, fade: 1, mv: false }; IN.gun = AIM.zoom = false; SND.beep(520, .07); SND.beep(780, .1); }
const myMen = (d, o) => o.M.filter(m => m.team === d.team && m.hp > 0 && !m.rope && !m.gone), myTanks = (d, o) => o.T.filter(k => k.team === d.team && !k.dead && k.wait <= 0);
function pickU(kind) {
  const d = G.pilot, o = myOp(d); if (d.st !== 'foot' || !o) return; if (kind === 'fpv') { if (!d.dr) myDrone(); return; }
  if (kind === 'pilot') { d.dr = null; if (o.cmd === 'heli') { o.cmd = 'war'; say('هلیکوپتر خودش تا نقطهٔ فرود می‌رود.'); } releaseU(d); return; }
  if (o.cmd !== 'war') return say(o.cmd ? 'اول هلیکوپتر را بنشان.' : 'اول به پناهگاه برو تا نیرو برسد.', 'bad'); if (o.go) return;
  const cur = d.u && d.u.ref, next = L => L[(L.indexOf(cur) + 1) % L.length];
  if (kind === 'sf') return pickSf(d, o, next); if (kind === 'sn') return pickSn(d, o, next); if (kind === 'mo') return pickMo(d, o, next); if (kind === 'man') { let L = myMen(d, o).filter(plainMan); if (!L.length) return say('هنوز سربازی روی زمین نیست.', 'bad'); const G1 = L.filter(m => m.role !== 'op' && !m.duel); if (G1.length) L = G1; const m = next(L); if (m.duel) endDuel(m.duel); d.dr = null; if (m !== cur) { setU(d, 'man', m); d.u.fp = !!d.fpv1; } m.rest = 0; }
  else if (kind === 'tank') { const L = myTanks(d, o); if (!L.length) return say(o.T.some(k => k.team === d.team && k.wait > 0) ? 'تانک هنوز پیاده نشده.' : 'تانکی باقی نمانده.', 'bad'); const k = next(L); d.dr = null; if (k !== cur) setU(d, 'tank', k); }
  else { const v = o.U.find(q => q.team === d.team); d.dr = null; if (v !== cur) { setU(d, 'uav', v); v.mn ??= 4; d.u.gp = d.pos.slice(); aimAt(d.u, v.pos, d.u.gp); } }
}
const aimAt = (u, from, p) => { const e = V.sub(p, from); u.yaw = flatYaw(e); u.pitch = Math.atan2(e[1], Math.hypot(e[0], e[2])); };
const PITCH = { man: [-1.1, 1], tank: [-.4, .45], heli: [-1, .5], uav: [-1.5, -.08] };
function unitLook(u, dx, dy) { const s = Math.min(1, fov), [a, b] = PITCH[u.kind]; u.lx = clamp((u.lx || 0) + dx * s * .5, -.16, .16); u.ly = clamp((u.ly || 0) + dy * s * .5, -.16, .16); u.yaw = wrap(u.yaw - dx * s); u.pitch = clamp(u.pitch - dy * s, a, b); u.mv = true; }
function unitKey(c) { const d = G.pilot, u = d.u; if (u.kind === 'man') manKey(c, u); else if (u.kind === 'uav' && c === 'KeyT') { d.uvis = d.uvis ? 0 : 2; SND.beep(1800, .05); say(`دید پهپاد: ${VIS_N[d.uvis]}`); } }
const unitClick = b => { const u = G.pilot.u; if (b === 0) { IN.gun = true; u.shoot = true; } else if (b === 2) AIM.zoom = true; };

// ---------- شروع عملیات ----------
function startLift(d, o, mine) { // هلیکوپتر نفربر جلو، دو هلیکوپتر سنگین پشت سرش هر کدام با یک تانک
  const h = o.H.find(h => h.team === d.team), p = d.pos; if (!h) return; const L = h.L, a = Math.atan2(h.from[2] - L[2], h.from[0] - L[0]), D = mine ? o.far || 1050 : 1900, u = [Math.cos(a), 0, Math.sin(a)], put = (q, dist, side) => { q.pos = [L[0] + u[0] * dist - u[2] * side, 0, L[2] + u[2] * dist + u[0] * side]; q.pos[1] = grd(q.pos) + 75; q.yaw = face2(q.pos, L); q.vel = V.mul(dirY(q.yaw), 42); q.F = frameOf(q.yaw); };
  put(h, D, 0); h.wait = 0; h.t = 0; o.C = [];
  for (const s of [-1, 1]) { const S = spotNear(p, 62, 85, a + s * .9, L), c = newHeli(d.team, S, 1900, 0, a); put(c, D + 110, s * 60); c.left = 0; c.big = 1.45; const k = newTank(d.team, p, a + s * .9, 1e9, S); k.hp = k.max = 5; k.air = true; c.k = k; o.C.push(c); o.T.push(k); }
  if (mine) { o.cmd = 'heli'; setU(d, 'heli', h); say('هدایت هلیکوپتر با توست. آن را به دود سبز برسان و بنشان.', 'good'); } else { o.cmd = 'war'; say('نیروی خودی با هلیکوپتر در راه است.'); }
}
function carry(h, o, dt) { // تانک آویزان
  const k = h.k; if (!k) return; const p = V.add(V.add(h.pos, h.vel, -.045), [0, -SLING, 0]), g = grd(p); if (p[1] < g) p[1] = g; k.pos = p; k.yaw = k.ty = h.yaw; k.B = frameOf(h.yaw, (h.pit || 0) * .5, (h.rl || 0) * .5);
  const drop = () => { k.wait = 0; k.air = false; h.k = null; k.pos[1] = grd(k.pos); }; if (h.dead) { drop(); return hitTank(k, 99); }
  if (h.st === 'in' && flat(h.pos, h.L) < 5 && h.pos[1] - SLING - h.L[1] < .5) { drop(); h.st = 'out'; h.t = 0; h.vel = [0, 0, 0]; for (let i = 0; i < 14; i++) puff(k.pos, [rnd(-6, 6), rnd(.5, 2), rnd(-6, 6)], rnd(1.2, 2.4), .8, 5, [.68, .57, .43], { a: .4, drag: 1 }); if (o.d.me && G.pilot) say('تانک روی زمین است.  2: هدایت تانک', 'good'); }
}
// هر گام، تا وقتی بازیکن واحدی غیر از خلبان را در دست دارد
function unitStep(d, dt) {
  const u = d.u, o = myOp(d), r = u.ref; d.pos[1] = grd(d.pos) + .95; d.crouch = 1; u.t += dt; u.fade = Math.max(0, u.fade - dt * 1.7); u.hit = Math.max(0, (u.hit || 0) - dt); if (!o || o.go) return releaseU(d);
  if (u.kind === 'heli') {
    if (r.dead ? r.dt > 2.8 || r.gone : !o.H.includes(r)) { releaseU(d); o.cmd = 'war'; o.H.unshift(newHeli(d.team, r.L, 1900, 10, Math.atan2(r.from[2] - r.L[2], r.from[0] - r.L[0]))); return say('هلیکوپتر سقوط کرد. یکی دیگر خودش می‌آید؛ در پناه بمان.', 'bad'); }
    if (r.down && r.t > 5.4) { pickU('man'); if (d.u && d.u.kind === 'man') say('هدایت سرباز با توست. با ۱ تا ۸ جابه‌جا شو.', 'good'); }
  } else if (u.kind === 'man' ? r.hp <= 0 : u.kind === 'tank' && r.dead) { if ((u.end = (u.end || 0) + dt) > 1.9) { const K = u.kind === 'man' ? manKind(r) : '', sp = { sf: mySf, sn: mySn, mo: myMo }[K], n = sp ? sp(d, o) : [], k = n.length ? K : u.kind; releaseU(d); const left = n.length ? n : k === 'man' ? myMen(d, o).filter(plainMan) : myTanks(d, o); say(k !== 'tank' ? 'سربازت افتاد.' : 'تانکت نابود شد.', 'bad'); if (left.length) pickU(k); } }
  else if (u.kind === 'man' && !o.M.includes(r)) releaseU(d);
}
function opWatch(o) { // کارهایی که به نوبت در عملیات خلبان بازیکن رخ می‌دهد
  const d = o.d, foe = FOE[d.team]; if (!o.cmd && d.st === 'foot') { if (d.hidden && !d.dr && d.t > 1) { if ((o.hid = (o.hid || 0) + 1) > 50) startLift(d, o, true); } else o.hid = 0; if (!o.cmd && o.t > (site && site.hide.length ? 100 : 12)) startLift(d, o, !(site && site.hide.length) && !d.dr); }
  if (o.cmd === 'heli') { const h = o.H.find(h => h.team === d.team); if (h && !h.down && near2(h.L) < 1600 && Math.random() < .28) puff(V.add(h.L, [0, .3, 0]), [rnd(.5, 2), rnd(3, 5), rnd(-.6, .6)], rnd(5, 8), .9, 8, [.12, .55, .18], { a: .55, drag: .25 }); }
  if (o.cmd === 'war' && !o.go && (o.wv ??= D().n + 1) > 0 && !o.H.some(h => h.team === foe && !h.dead && h.left > 0) && o.M.filter(m => m.team === foe && m.hp > 0).length < 3) { // نیروی کمکی دشمن؛ تعدادش به سختی بازی بستگی دارد
    o.wv--; for (const h of o.H) if (h.team === foe && h.st === 'orbit') { h.st = 'out'; h.t = 0; } const a = rnd(6.28), L = spotNear(d.pos, 85, 115, a, d.pos); const eh = newHeli(foe, L, 1900, 5, a, true); if (!o.wv && D().n > 1) { eh.sf = true; eh.left = 5; } o.H.push(eh); if (o.T.filter(k => k.team === foe && !k.dead).length < 2) o.T.push(newTank(foe, d.pos, a + .5, 20)); say(!o.wv && D().n > 1 ? 'نیروی واکنش سریع دشمن می‌آید!' : `${UNIT[foe]} نیروی کمکی می‌فرستد.`, 'bad'); }
  if (o.cmd === 'war' && !o.go && !o.clear && (o.rv ??= 2) > 0 && !o.H.some(h => h.team === d.team && !h.dead && h.left > 0) && myMen(d, o).length < 3) { // نیروی کمکی خودی، با طناب
    o.rv--; for (const h of o.H) if (h.team === d.team && h.st === 'orbit') { h.st = 'out'; h.t = 0; } const a = rnd(6.28); o.H.push(newHeli(d.team, spotNear(d.pos, 50, 70, a, d.pos), 1900, 3, a, true)); say(`${UNIT[d.team]} نیروی کمکی می‌فرستد.`, 'good'); }
  if (o.cmd === 'war' && !d.moHint && !(d.u && isMo(d.u.ref)) && myMo(d, o).length && foeHelis(o, d.team).some(h => flat(h.pos, d.pos) < 320)) { d.moHint = true; say('هلیکوپتر دشمن بالای سر است.  8: با خمپاره بزنش', 'bad'); }
  if (o.cmd === 'war' && !o.clear && !o.go && !o.H.some(h => h.team === foe && !h.dead && h.left > 0) && !o.M.some(m => m.team === foe && m.hp > 0) && !o.T.some(k => k.team === foe && !k.dead)) { o.clear = true; award(300, true, 'منطقه پاک شد'); say('با ۵ به خلبان برگرد و سوار هلیکوپتر شو.', 'good'); }
}

// ---------- پرتو نشانه: اول به چه می‌خورد ----------
function solidAt(p) { const g = grd(p); if (p[1] < g) return true; if (p[1] < g + 3 && filled(p[0], p[2]) && !boxesAt(p[0], p[2]).length) return true; return boxesAt(p[0], p[2]).some(b => Math.abs(b[0] - p[0]) < b[2] && Math.abs(b[1] - p[2]) < b[3] && p[1] < b[4]); }
function rayHit(a, f, t0, max, team) {
  let best = max, hit = null; const ball = (c, r, kind, ref, head) => { const e = V.sub(c, a), t = V.dot(e, f); if (t < t0 || t > best) return; const q = V.dot(e, e) - t * t; if (q < r * r) { best = t; hit = { kind, ref, head }; } };
  for (const o of ops) {
    for (const m of o.M) if (m.team !== team && m.hp > 0) for (const [y, r] of m.clip === 'prone' ? [[.25, .5]] : m.clip === 'hide' ? [[.86, .24], [.5, .42]] : m.clip === 'kneel' || m.clip === 'ops' ? [[1.15, .24], [.75, .38], [.3, .38]] : [[1.62, .24], [1.15, .4], [.5, .38]]) ball(V.add(m.pos, [0, y, 0]), r, 'man', m, r < .3);
    for (const k of o.T) if (k.team !== team && !k.dead && k.wait <= 0) ball(V.add(k.pos, [0, 1.3, 0]), 2.2, 'tank', k);
    for (const h of o.H) if (h.team !== team && !h.dead && h.wait <= 0) ball(V.add(h.pos, [0, 1.6, 0]), 2.8, 'heli', h);
    for (const q of o.F) if (q.team !== team && !q.ms) ball(q.pos, .7, 'fpv', q);
  }
  for (let t = t0, s; t < best; t += s) { s = .6 + t * .012; if (solidAt(V.add(a, f, t))) { let x = Math.max(t0, t - s), y = t; for (let i = 0; i < 6; i++) { const m = (x + y) / 2; solidAt(V.add(a, f, m)) ? y = m : x = m; } best = x; hit = { kind: 'ground' }; break; } }
  return { ...(hit || { kind: 'sky' }), t: best, p: V.add(a, f, best) };
}
function bulletHit(q, dmg, team, from) { // تیر تفنگ و مسلسل بازیکن
  const u = G.pilot.u; if (q.kind === 'man') { const m = q.ref; u.hit = .16; m.wd = (m.wd || 0) + (q.head ? isSf(m) ? .7 : 1 : dmg * (isSf(m) ? .62 : 1)); m.flin = 1; m.fs = Math.random() < .5 ? 1 : -1; if (m.wd >= 1) { u.kill = .32; slay(m, from); award(60, true, 'سرباز دشمن زده شد'); } }
  else if (q.kind === 'fpv') { q.ref.drop = true; u.hit = .16; award(80, true, 'FPV دشمن افتاد'); } else if (q.kind === 'heli') { u.hit = .16; if ((q.ref.wd = (q.ref.wd || 0) + dmg * .035) >= 1) hitHeli(q.ref, team); }
}
function hitVeh(p, r, n, mine) { for (const o of ops) { for (const t of o.T) if (t.team !== mine && !t.dead && t.wait <= 0 && V.dist(V.add(t.pos, [0, 1, 0]), p) < r) hitTank(t, n, mine); for (const h of o.H) if (h.team !== mine && !h.dead && h.wait <= 0 && V.dist(V.add(h.pos, [0, 1.6, 0]), p) < r) hitHeli(h, mine); } }

// ---------- هلیکوپتر ----------
function myHeli(h, o, dt) {
  const d = G.pilot, z = ukey('KeyW', 'ArrowUp') - ukey('KeyS', 'ArrowDown'), x = ukey('KeyD', 'ArrowRight') - ukey('KeyA', 'ArrowLeft'), up = ukey('Space') - ukey('KeyC', 'ControlLeft'); h.yaw = turn(h.yaw, d.u.yaw, dt * 1.1);
  const F = dirY(h.yaw), R = [-F[2], 0, F[0]], g = grd(h.pos), ag = h.pos[1] - g, hs = Math.hypot(h.vel[0], h.vel[2]), w = V.add(V.mul(F, z < 0 ? -20 : z * (ukey('ShiftLeft', 'ShiftRight') ? 68 : 46)), R, x * 22); let vy = up > 0 ? 10 : up < 0 ? -Math.min(11, 1.4 + ag * .25) : 0; if (ag > 260) vy = Math.min(vy, -2);
  if (hs > 14 && up >= 0) { const q = V.add(h.pos, h.vel, 2.4), need = Math.max(grd(q), grd(V.lerp(h.pos, q, .5)), g) + 16 - h.pos[1]; if (need > 0) vy = Math.max(vy, Math.min(14, need * 1.4)); } // کمک‌خلبان نمی‌گذارد به تپه بخوری
  const a = [w[0] - h.vel[0], 0, w[2] - h.vel[2]], al = V.len(a), mx = 13 * dt, dv = al > mx ? V.mul(a, mx / al) : a; h.vel = V.add(h.vel, dv); h.vel[1] = lerp(h.vel[1], vy, 1 - Math.exp(-dt * 3)); const old = h.pos; h.pos = V.add(h.pos, h.vel, dt);
  const acc = V.mul(dv, 1 / Math.max(dt, .001)); h.pit = lerp(h.pit || 0, clamp(-V.dot(acc, F) * .024 - V.dot(h.vel, F) * .0022, -.32, .28), 1 - Math.exp(-dt * 2)); h.rl = lerp(h.rl || 0, clamp(V.dot(acc, R) * .025 + V.dot(h.vel, R) * .006, -.3, .3), 1 - Math.exp(-dt * 2));
  const bump = () => { h.hp -= .34; h.vel = [-h.vel[0] * .3, 6, -h.vel[2] * .3]; h.pos = V.add(old, [0, .4, 0]); G.shake = 1; G.hit = 1; SND.burst(.35, 900, 90, .6); if (h.hp <= 0) hitHeli(h); else say('ضربه خوردی! آرام‌تر.', 'bad'); }, g2 = grd(h.pos);
  if (h.pos[1] > g2 + .3 && solidAt(V.add(h.pos, [0, .3, 0]))) return bump();
  if (h.pos[1] <= g2 + .06) {
    if (hs > 7.5) return bump(); const far = flat(h.pos, d.pos) > LZ_R, bad = onWater(h.pos[0], h.pos[2]) || groundNormal(h.pos[0], h.pos[2])[1] < .9 || !clearAt(h.pos[0], h.pos[2], 4);
    if (far || bad) { h.pos[1] = g2 + .1; h.vel[1] = 4; if (!(h.nag > o.t)) { h.nag = o.t + 3; say(far ? 'از خلبان دوری. نزدیک دود سبز بنشین.' : 'اینجا جای فرود نیست.', 'bad'); } return; }
    h.pos[1] = g2; h.L = h.pos.slice(); h.vel = [0, 0, 0]; h.down = true; h.t = 0; o.cmd = 'war'; d.nd = (d.nd ?? 3) + 3; SND.burst(.25, 300, 60, .4); say('نشستی. نیروها پیاده می‌شوند.', 'good'); return;
  }
  if ((h.fl = (h.fl ?? 1) - dt) <= 0) { h.fl = rnd(.08, .6); const m = o.M.find(m => m.team !== h.team && aliveM(m) && !m.duel && flat(m.pos, h.pos) < 280); if (m) { tracer(V.add(m.pos, [0, 1.45, 0]), V.add(V.add(h.pos, [0, 1.6, 0]), rand3(), 3)); if (Math.random() < .10) { h.hp -= .05; G.hit = 1; if (h.hp <= 0) hitHeli(h); } } }
}
// ---------- سرباز ----------
// تیراندازی و حرکت سرباز در gunplay.js است
// ---------- تانک ----------
function tankDrive(k, dt) { // سرعت خواسته‌شده؛ چرخش بدنه همین‌جا انجام می‌شود
  const z = ukey('KeyW', 'ArrowUp') - ukey('KeyS', 'ArrowDown'), x = ukey('KeyD', 'ArrowRight') - ukey('KeyA', 'ArrowLeft'), F = dirY(k.yaw), s = z < 0 ? -1 : 1; k.yaw = wrap(k.yaw - x * dt * .75 * (z < 0 ? -1 : 1)); if (!z) return 0;
  for (const e of [-1.6, 0, 1.6]) { const p = [k.pos[0] + F[0] * 5 * s + F[2] * e, 0, k.pos[2] + F[2] * 5 * s - F[0] * e]; if (filled(p[0], p[2]) || onWater(p[0], p[2])) return 0; } return z > 0 ? 13 : -5;
}
function tankMe(k, o, g, dt) {
  const d = G.pilot, u = d.u, q = rayHit(camP, camF, AIM.zoom ? 6 : 13, 1300, k.team), w = V.sub(q.p, g.p); k.ty = turn(k.ty, flatYaw(w), dt * 1.15); k.tp = lerp(k.tp, clamp(Math.atan2(w[1], Math.hypot(w[0], w[2])) - Math.asin(clamp(k.B.f[1], -1, 1)) * Math.cos(k.ty - k.yaw), -.14, .35), 1 - Math.exp(-dt * 5));
  const b = rayHit(g.mz, g.B.f, 0, 1300, k.team); u.bore = b.p; const err = Math.abs(wrap(flatYaw(w) - k.ty));
  if ((u.shoot || IN.gun) && !d.dr && k.cd <= 0) { k.cd = 4.2; k.rec = 1; k.kv += .55 * Math.cos(k.ty - k.yaw); o.S.push({ t: b.t / 850, p: b.p, tk: b.kind === 'tank' ? b.ref : null, hh: b.kind === 'heli' ? b.ref : null, q: 7, mine: k.team, air: b.kind === 'sky' }); muzzle(g, g.B.f, Math.max(b.t, 5), near2(k.pos)); } u.shoot = false;
  if (ukey('Space') && (k.mc = (k.mc || 0) - dt) <= 0) { k.mc = .085; const f = V.norm(V.add(camF, rand3(), rnd(.006))), h = err < .2 ? rayHit(camP, f, AIM.zoom ? 6 : 13, 700, k.team) : b, m = at3(g.r, g.T, .3, .5, -1.6); tracer(m, h.p, 1.2); bulletHit(h, .5, k.team, k.pos); }
  const F = dirY(k.yaw); for (const m of o.M) if (m.hp > 0 && !m.rope) { const e = V.sub(m.pos, k.pos), a = e[0] * F[0] + e[2] * F[2], s = e[0] * -F[2] + e[2] * F[0]; if (Math.abs(a) > 4 || Math.abs(s) > 2) continue; if (m.team !== k.team && Math.abs(k.v) > 2.5) { slay(m, k.pos); award(60, true, 'سرباز دشمن زیر تانک رفت'); } else { const j = Math.sign(s || 1) * dt * 7; m.pos[0] += -F[2] * j; m.pos[2] += F[0] * j; } }
}
// ---------- پهپاد رزمی ----------
function uavMe(v, o, dt) {
  const d = G.pilot, u = d.u, z = ukey('KeyW', 'ArrowUp') - ukey('KeyS', 'ArrowDown'), x = ukey('KeyD', 'ArrowRight') - ukey('KeyA', 'ArrowLeft'), F = dirY(u.yaw), R = [-F[2], 0, F[0]]; if (x || z) { const c = V.add(V.add(v.c, F, z * 45 * dt), R, x * 45 * dt); if (flat(c, d.pos) < 420) v.c = c; }
  if (u.mv || !u.gp) { u.gp = rayHit(v.pos, axes(u.yaw, u.pitch).f, 4, 1800, v.team).p; u.mv = false; } else { aimAt(u, v.pos, u.gp); u.pitch = clamp(u.pitch, ...PITCH.uav); }
  v.pt ||= { pos: u.gp.slice(), hp: 1 }; v.pt.pos = u.gp.slice(); v.mc = Math.max(0, (v.mc || 0) - dt); if (v.mn < 4) { v.rl = (v.rl || 0) + dt; if (v.rl > 28) { v.rl = 0; v.mn++; } }
  if (u.shoot && !d.dr) { if (!v.mn) say('موشک نداری؛ چند ثانیه صبر کن.', 'bad'); else if (v.mc <= 0) { v.mn--; v.mc = 2.5; o.F.push({ ms: true, mine: v.team, team: v.team, T: v.pt, pos: V.add(v.pos, v.B.u, -1.6), vel: V.mul(axes(u.yaw, u.pitch).f, 50), t: 0, B: v.B }); SND.boom(20, 5, { p: v.pos }); say('موشک رها شد. نشانه را روی هدف نگه دار.'); } } u.shoot = false;
}
// ---------- دوربین ----------
function hullAt(p) { for (const o of ops) { for (const h of o.H) if (h.down) { const e = V.sub(p, h.pos), a = V.dot(e, h.F.f); if (Math.abs(V.dot(e, h.F.r)) < 1.7 && a < 5.5 && a > -10 && e[1] < 3.6) return true; } for (const k of o.T) if (k.wait <= 0) { const e = V.sub(p, k.pos); if (Math.hypot(e[0], e[2]) < 3 && e[1] < 2.8) return true; } } return false; }
function unitCamera(d) {
  const u = d.u, r = u.ref, B = axes(u.yaw, u.pitch), z = AIM.zoom; let F = B.f, want = 1.1;
  const back = (c, l, lift = .25) => { let t = 0; while (t < l) { const n = Math.min(l, t + .35), p = V.add(c, F, -n); if (solidAt(V.add(p, [0, -lift, 0])) || u.kind === 'man' && hullAt(p)) break; t = n; if (n >= l) break; } return V.add(c, F, -t); };
  let snap = false; if (u.kind === 'man') { const q = manCamera(u, r, B, back); F = q[0]; want = q[1]; snap = q[2]; }
  else if (u.kind === 'tank') { if (z && !r.dead) { const g = tankGun(r); camP = V.add(V.add(g.r, g.T.u, 1.25), F, 1.2); want = .34; } else { camP = back(V.add(r.pos, [0, 3.7, 0]), 10.5, .6); want = 1.02; } }
  else if (u.kind === 'heli') { camP = back(V.add(r.pos, [0, 4.2, 0]), 21, 1); want = z ? .7 : 1.12; }
  else { camP = V.add(r.pos, r.B.u, -1.7); want = z ? .13 : .5; }
  const g = grd(camP) + .3; if (camP[1] < g) camP[1] = g; if (G.shake > .02) F = V.norm(V.add(F, rand3(), G.shake * .012)); camF = F; camR = V.norm(V.cross(F, [0, 1, 0])); camU = V.cross(camR, camF); fov = snap || Math.abs(fov - want) > .9 ? want : lerp(fov, want, .2);
}
// ---------- نمایشگر ----------
const U_HELP = { heli: 'ماوس: جهت   |   W S A D: حرکت   |   Space: بالا   |   C: پایین و فرود   |   Shift: تندتر   |   5: بسپار به خلبانش', man: 'کلیک: شلیک   |   کلیک راست: نشانه   |   R: خشاب   |   G: نارنجک   |   F: اول‌شخص   |   B: تک‌تیر/رگبار   |   C: نشستن   |   Shift: دویدن', sf: 'کلیک راست: نشانه   |   Q: بزرگ‌نمایی   |   T: دید در شب/حرارتی   |   E: گیج‌کننده   |   G: نارنجک   |   F: اول‌شخص   |   R: خشاب   |   6: نفر بعدی', sn: 'کلیک راست: دوربین   |   Q: بزرگ‌نمایی   |   Shift: حبس نفس   |   C: دراز کشیدن   |   T: دید در شب/حرارتی   |   R: خشاب   |   7: نفر بعدی', mo: 'کلیک: شلیک   |   کلیک راست: زوم   |   W S A D: جابه‌جایی   |   T: دید در شب/حرارتی   |   8: نفر بعدی', tank: 'کلیک: توپ   |   Space: مسلسل   |   کلیک راست: دوربین نشانه   |   W S A D: حرکت   |   2: تانک بعدی', uav: 'ماوس: نشانه   |   کلیک: موشک   |   کلیک راست: زوم   |   T: حرارتی   |   W S A D: جابه‌جا کردن مدار' };
function unitBar(d, o, w, y) { // هشت خانهٔ کلیدها
  const v = o.U.find(q => q.team === d.team), cur = d.dr ? 'fpv' : d.u ? d.u.kind === 'man' ? manKind(d.u.ref) : d.u.kind : 'pilot', sfn = mySf(d, o).length, N = { sf: [sfn ? 'واکنش سریع' : sfOnWay(d, o) ? 'در راه' : 'فراخوان ویژه', sfn || (o.sfn ?? 2)], man: ['سرباز', myMen(d, o).filter(plainMan).length], sn: ['تک‌تیرانداز', mySn(d, o).length], mo: ['خمپاره', myMo(d, o).length], tank: ['تانک', myTanks(d, o).length], fpv: ['FPV', d.nd ?? 3], uav: ['پهپاد', v ? v.mn ?? 4 : 0], pilot: [G.story ? 'عقاب' : 'خلبان', ''] }, W1 = Math.min(132, (w - 40) / 8), x0 = w / 2 + W1 * 4;
  UNITS.forEach((k, i) => { const x = x0 - W1 * (i + 1), on = k === cur, [t, n] = N[k], none = n === 0; box(x + 3, y, W1 - 6, 32, on ? 'rgba(240,180,92,.92)' : C.bg, 6); const c = on ? '#171f2c' : none ? 'rgba(243,237,225,.4)' : C.ink; if (on) { X.font = `700 14px ${FONT}`; X.textAlign = 'center'; X.direction = 'rtl'; X.fillStyle = c; X.fillText(`${fa(i + 1)}  ${t} ${n === '' ? '' : `(${fa(n)})`}`, x + W1 / 2, y + 21); } else txt(`${fa(i + 1)}  ${t} ${n === '' ? '' : `(${fa(n)})`}`, x + W1 / 2, y + 21, 14, c, 'center', 600); });
}
function drawUnit(w, h) {
  const d = G.pilot, u = d.u, r = u.ref, o = myOp(d); if (!o) return; const cx = w / 2, cy = h / 2;
  const mark = (p, t, c, edge) => { const q = project(p, w, h); if (!q.front || !edge && (q.x < 0 || q.x > w || q.y < 0 || q.y > h)) return; const x = clamp(q.x, 60, w - 60), y = clamp(q.y, 90, h - 150); X.strokeStyle = c; X.lineWidth = 2; X.beginPath(); X.moveTo(x, y - 6); X.lineTo(x + 6, y); X.lineTo(x, y + 6); X.lineTo(x - 6, y); X.closePath(); X.stroke(); if (t) txt(`${t}  ${fa(V.dist(p, u.kind === 'uav' ? r.pos : r.pos))} متر`, x, y - 14, 13, c, 'center', 600); };
  const sq = (p, s, t, c) => { const a = project(p, w, h); if (!a.front) return; const e = clamp(s * h / (2 * Math.tan(fov / 2) * V.dist(p, camP)), 6, 160); X.strokeStyle = c; X.lineWidth = 1.6; X.strokeRect(a.x - e, a.y - e, e * 2, e * 2); if (t) txt(t, a.x, a.y - e - 7, 13, c, 'center', 700); };
  if (u.kind === 'uav') { const v = X.createRadialGradient(cx, cy, h * .4, cx, cy, w * .65); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.6)'); X.fillStyle = v; X.fillRect(0, 0, w, h); }
  for (const m of o.M) if (m.hp > 0 && m !== r) { const e = m.team !== d.team; if (u.kind === 'uav') sq(V.add(m.pos, [0, .9, 0]), 1, '', e ? C.bad : C.good); else if (e && u.kind !== 'heli' && !scoped(u) && flat(m.pos, r.pos) < 170) mark(V.add(m.pos, [0, 2.3, 0]), '', C.bad); }
  for (const k of o.T) if (!k.dead && k.wait <= 0 && k !== r) { const e = k.team !== d.team; u.kind === 'uav' ? sq(V.add(k.pos, [0, 1.2, 0]), 2.8, e ? 'تانک دشمن' : 'تانک خودی', e ? C.bad : C.good) : mark(V.add(k.pos, [0, 4, 0]), e ? 'تانک دشمن' : 'تانک خودی', e ? C.bad : C.good); }
  for (const e of o.H) if (e.team !== d.team && !e.dead && e.wait <= 0) mark(V.add(e.pos, [0, 5, 0]), 'هلیکوپتر دشمن', C.bad); if (!(G.story && G.story.you === '')) mark(V.add(d.pos, [0, 1.8, 0]), G.story ? G.story.you || 'عقاب' : 'خلبان', C.sand, u.kind !== 'uav');
  let name = '', hp = null, info = '', big = ''; X.strokeStyle = C.ink; X.lineWidth = 2;
  if (u.kind === 'heli') { name = `هلیکوپتر ${UNIT[d.team]}`; hp = r.hp; const ag = r.pos[1] - grd(r.pos), l = flat(r.pos, r.L); info = `ارتفاع ${fa(ag)} متر   |   سرعت ${fa(Math.hypot(r.vel[0], r.vel[2]) * 3.6)} کیلومتر`; if (!r.down && !r.dead) { mark(V.add(r.L, [0, 2, 0]), 'نقطهٔ فرود', C.good, true); big = l > 130 ? 'به طرف دود سبز برو' : Math.hypot(r.vel[0], r.vel[2]) > 7 ? 'سرعت را کم کن' : 'C را نگه دار تا بنشیند'; } else if (r.down) big = 'نیروها پیاده می‌شوند'; }
  else if (u.kind === 'man') { name = r.nm ? r.nm : r.role === 'mg' ? 'مسلسلچی' : isSf(r) ? 'واکنش سریع' : isSn(r) ? 'تک‌تیرانداز' : isMo(r) ? 'خمپاره‌زن' : 'سرباز'; hp = Math.max(0, r.vit ?? 1); info = r.rl > 0 ? 'در حال عوض کردن خشاب' : manInfo(u, r); if (r.hp > 0) drawManAim(w, h, u, r); else big = 'سربازت افتاد'; }
  else if (u.kind === 'tank') { name = d.team === 'us' ? 'آبرامز' : 'کرار'; hp = clamp(r.hp / (r.max || 4), 0, 1); info = r.cd > 0 ? `پر کردن توپ: ${fa(Math.ceil(r.cd))} ثانیه` : 'توپ آماده است'; if (!r.dead) { X.beginPath(); X.arc(cx, cy, 13, 0, 6.3); X.stroke(); if (u.bore) { const q = project(u.bore, w, h); if (q.front) { X.strokeStyle = r.cd > 0 ? C.bad : C.good; line(q.x - 9, q.y, q.x + 9, q.y); line(q.x, q.y - 9, q.x, q.y + 9); } } } else big = 'تانکت نابود شد'; }
  else { name = UAV_N[d.team]; info = `موشک ${fa(r.mn)}   |   فاصله ${fa(V.dist(r.pos, u.gp || r.pos))} متر`; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) line(cx + a * 12, cy + b * 12, cx + a * 44, cy + b * 44); X.strokeRect(cx - 3, cy - 3, 6, 6); }
  u.kill = Math.max(0, (u.kill || 0) - BLR.dt); if (u.hit > 0 || u.kill > 0) { X.strokeStyle = u.kill > 0 ? C.bad : C.ink; X.lineWidth = 2.5; for (const [a, b] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) line(cx + a * 7, cy + b * 7, cx + a * 15, cy + b * 15); }
  if (hp !== null && (hp < .98 || G.hit > 0)) { const k = Math.min(1, (1 - hp) * .75 + (G.hit || 0) * .25), g = X.createRadialGradient(cx, cy, h * .32, cx, cy, w * .6); g.addColorStop(0, 'rgba(120,0,0,0)'); g.addColorStop(1, `rgba(120,0,0,${(.7 * k).toFixed(2)})`); X.fillStyle = g; X.fillRect(0, 0, w, h); }
  if (big) txt(big, cx, h - 150, 22, C.ink, 'center', 800); txt(`${name}   |   ${info}`, cx, h - 116, 16, C.ink, 'center', 700); if (hp !== null) { box(cx - 90, h - 107, 180, 6, 'rgba(14,18,25,.7)', 3); box(cx - 90, h - 107, Math.max(3, 180 * hp), 6, hp < .35 ? C.bad : C.good, 3); }
  if (o.cmd === 'war') unitBar(d, o, w, h - 92); txt(U_HELP[u.kind === 'man' ? manKind(r) : u.kind].replace(r.nm ? /   \|   6: .*/ : '~', ''), cx, h - 38, 13, C.ink, 'center', 500); if (!G.story) txt('Enter: رد کردن و نشستن در جت بعدی', cx, h - 16, 12, C.dim, 'center', 500);
  if (d.hp < .98) txt(`${G.story ? 'عقاب' : 'خلبان'} زیر آتش است! سلامت ${fa(d.hp * 100)}٪`, cx, 120, 17, C.bad, 'center', 700);
  if (u.fade > 0) { X.globalAlpha = smooth(0, 1, u.fade); X.fillStyle = '#05070a'; X.fillRect(0, 0, w, h); X.globalAlpha = 1; }
  let y = 34; for (const m of G.msgs.slice(-3)) { X.globalAlpha = Math.min(1, m.t); txt(m.text, cx, y, 17, m.kind === 'bad' ? C.bad : m.kind === 'good' ? C.good : C.ink, 'center', 600); y += 25; } X.globalAlpha = 1;
}
