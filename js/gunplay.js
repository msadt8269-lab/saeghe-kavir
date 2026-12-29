'use strict';
/* تیراندازی سرباز: سلاح‌ها، لگد، نشانه‌روی از پشت دوربین، دید اول‌شخص، خشاب، نارنجک،
   و نیروی واکنش سریع با دوربین ۱، ۴ و ۸ برابر، دید در شب، دید حرارتی و مسافت‌یاب.
   u همان G.pilot.u است؛ u.ads از ۰ تا ۱ نشانه رفتن، u.bl باز شدن پخش تیر، u.op شمارهٔ دوربین. */
// mag خشاب، rof فاصلهٔ دو تیر، sp پخش (رادیان)، kick لگد، s بلندی خط نشانه از دسته، mz سر لوله، rl زمان خشاب، sup صداخفه‌کن
const WPN = {
  us: { name: 'M4', mag: 30, rof: .078, dmg: .42, sp: .0042, kick: .0056, s: .143, mz: .75, rl: 2.2, op: [1] },
  ir: { name: 'کلاشینکف', mag: 30, rof: .1, dmg: .5, sp: .0052, kick: .0076, s: .126, mz: .62, rl: 2.4, op: [0] },
  usmg: { name: 'M249', mag: 100, rof: .075, dmg: .42, sp: .0066, kick: .0046, s: .150, mz: .94, rl: 3.8, op: [0] },
  irmg: { name: 'PKM', mag: 100, rof: .088, dmg: .5, sp: .0066, kick: .0054, s: .150, mz: .94, rl: 3.8, op: [0] },
  ussf: { name: 'HK416', mag: 30, rof: .070, dmg: .5, sp: .0022, kick: .0037, s: .155, s1: .199, mz: .72, rl: 1.75, sup: true, op: [1, 4, 8] },
  irsf: { name: 'AK-103', mag: 30, rof: .088, dmg: .55, sp: .0024, kick: .0043, s: .155, s1: .199, mz: .72, rl: 1.85, sup: true, op: [1, 4, 8] },
};
const wpnOf = m => WPN[m.team + (m.role === 'mg' || m.role === 'sf' || m.role === 'sn' ? m.role : '')], magOf = m => wpnOf(m).mag, isSf = m => m && m.role === 'sf';
const optOf = u => { const o = wpnOf(u.ref).op; return o[(u.op || 0) % o.length]; };
const OPT_FOV = { 0: .80, 1: .74, 4: .30, 6: .20, 8: .152, 12: .102 };
const fpOn = u => !!u && u.kind === 'man' && u.ref.hp > 0 && !isMo(u.ref) && !G.pilot.dr && (u.fp || (u.ads || 0) > .55);
const scoped = u => fpOn(u) && u.ads > .86 && optOf(u) > 1 && !(u.ref.rl > 0);
// ۰ عادی، ۱ دید در شب، ۲ حرارتی
const visMode = () => { if (G.mode === 'cine') return cine && cine.list[cine.i] && cine.list[cine.i].th ? 2 : 0; if (G.story && G.story.th && !G.pilot) return 2; if (inSight()) return SGT.th && sightOf().heat ? 2 : 0; if (uavCam()) return SGT.th ? 2 : 0; const d = G.pilot, u = d && d.st === 'foot' && !d.dr && d.u; return !u || G.mode === 'menu' ? 0 : u.kind === 'uav' ? d.uvis || 0 : u.kind === 'man' && !plainMan(u.ref) && u.ref.hp > 0 ? d.vis || 0 : 0; };
const VIS_N = ['عادی', 'دید در شب', 'حرارتی'];

// ---------- صدا ----------
SND.rifle = function (W) {
  if (W.sup) { this.burst(.05, 2600, 700, .30); this.burst(.09, 420, 110, .32); this.burst(.03, 6500, 3200, .10, 'bandpass', .045); return; }
  if (W.v && this.one(W.bolt ? 5 : 6, 1.15, { duck: .75 })) return; if (W.v) { this.burst(.04, 9500, 1500, .50); this.burst(.20, 1300, 90, .60); this.burst(.30, 130, 36, .75); this.burst(1.5, 620, 60, .16, 'lowpass', .10); return; }
  const h = W.mag > 50 || W.dmg >= .5 ? .82 : 1; this.burst(.035, 9000 * h, 1800, .42); this.burst(.13, 1700 * h, 140, .46); this.burst(.16, 190 * h, 48, .60); this.burst(.55, 700, 90, .10, 'lowpass', .11); this.burst(.025, 6000, 3500, .07, 'bandpass', .05);
};
const clack = (f, v = .16, late = 0) => { SND.burst(.035, f, f * .4, v, 'bandpass', late); SND.burst(.05, f * .35, 200, v * .7, 'lowpass', late); };

// ---------- پوکه، خشاب افتاده و نارنجک ----------
let litter = [], nades = [];
function dropBit(kind, p, v, life) { if (litter.length > 46) litter.shift(); litter.push({ kind, p: p.slice(), v, t: 0, life, w: [rnd(-14, 14), rnd(-9, 9), rnd(-14, 14)], B: frameOf(rnd(6)) }); }
function gunTick(dt) {
  slugStep(dt); mortStep(dt);
  for (const q of litter) { q.t += dt; if (q.rest) continue; q.v[1] -= 9.8 * dt; q.p = V.add(q.p, q.v, dt); const s = q.kind === 'mag' ? .35 : 1; q.B = { f: V.norm(spin(q.B.f, V.mul(q.w, s), dt)), u: V.norm(spin(q.B.u, V.mul(q.w, s), dt)), r: V.norm(spin(q.B.r, V.mul(q.w, s), dt)) }; const g = grd(q.p) + .012; if (q.p[1] < g) { q.p[1] = g; if (q.v[1] < -1.2) { q.v = [q.v[0] * .45, -q.v[1] * .28, q.v[2] * .45]; if (near2(q.p) < 6 && q.kind === 'shell') SND.burst(.03, 7200, 4300, .025, 'bandpass'); } else q.rest = true; } }
  litter = litter.filter(q => q.t < q.life);
  for (const n of nades) {
    n.t -= dt; n.v[1] -= 9.8 * dt; const a = n.p, b = V.add(a, n.v, dt); n.B = { f: V.norm(spin(n.B.f, n.w, dt)), u: V.norm(spin(n.B.u, n.w, dt)), r: V.norm(spin(n.B.r, n.w, dt)) };
    if (solidAt(b)) { const up = !solidAt([a[0], b[1], a[2]]); if (V.len(n.v) > 2) SND.burst(.04, 1800, 600, .12 / (1 + near2(a) / 12)); if (up) { n.v = [-n.v[0] * .35, n.v[1] * .7, -n.v[2] * .35]; } else { n.v = [n.v[0] * .55, Math.abs(n.v[1]) * .32, n.v[2] * .55]; n.w = V.mul(n.w, .6); } n.p = [a[0], Math.max(a[1], grd(a) + .04), a[2]]; } else n.p = b;
    if (n.t > 0) continue; n.gone = true; if (n.flash) flashBang(n); else { explode(V.add(n.p, [0, .25, 0]), 5.5); blastMen(n.p, n.ai ? 4.6 : 6.2, n.ai ? null : n.team); if (!n.ai) hitVeh(n.p, 3.2, .7, n.team); crater(n.p, 1.1); }
  } nades = nades.filter(n => !n.gone);
}
function flashBang(n) { // دشمن‌های نزدیک چند ثانیه گیج می‌شوند
  const p = V.add(n.p, [0, .4, 0]); G.boom = { p, q: 9, t: G.t }; puff(p, [0, 0, 0], .16, 1.5, 9, [2, 2, 2], { a: 1, fire: 1 }); for (let i = 0; i < 8; i++) puff(p, [rnd(-4, 4), rnd(1, 4), rnd(-4, 4)], rnd(1, 2), .3, 2.4, [.85, .85, .85], { a: .4 }); SND.boom(near2(p), 7, { p });
  let k = 0; for (const o of ops) for (const m of o.M) if (m.team !== n.team && m.hp > 0 && !m.rope && V.dist(m.pos, p) < 13 && sight(p, V.add(m.pos, [0, 1.3, 0]))) { if (m.duel) endDuel(m.duel); m.stun = rnd(4, 6); k++; } const l = V.dist(p, camP); if (l < 14 && V.dot(V.norm(V.sub(p, camP)), camF) > .2) G.flash = Math.max(G.flash || 0, 1.5 * (1 - l / 14)); if (k) say(`${fa(k)} سرباز دشمن گیج شد.`, 'good');
}
function tossNow(m, u) { const F = axes(u.yaw, clamp(u.pitch + .16, -1, 1.2)).f, R = frameOf(u.yaw).r; nades.push({ p: V.add(V.add(m.pos, [0, m.low ? 1.15 : 1.65, 0]), R, .18), v: V.add(V.mul(F, 16.5), m.vel || [0, 0, 0], .6), t: m.tk === 'flash' ? 1.7 : 2.7, team: m.team, flash: m.tk === 'flash', w: [rnd(-9, 9), rnd(-9, 9), rnd(-9, 9)], B: frameOf(0) }); }

// ---------- نیروی واکنش سریع ----------
const mySf = (d, o) => myMen(d, o).filter(isSf), sfOnWay = (d, o) => o.H.some(h => h.team === d.team && h.sf && !h.dead && h.left > 0);
function callSf(d, o) {
  o.sfn ??= 2; if (sfOnWay(d, o)) return say('نیروی واکنش سریع در راه است.'); if (o.sfn <= 0) return say('نیروی واکنش سریع دیگری در دسترس نیست.', 'bad'); o.sfn--;
  for (const h of o.H) if (h.team === d.team && h.st === 'orbit') { h.st = 'out'; h.t = 0; } const at = d.u && d.u.ref && d.u.kind !== 'uav' ? d.u.ref.pos : d.pos, a = rnd(6.28), c = flat(at, d.pos) < 160 ? at : d.pos, h = newHeli(d.team, spotNear(c, 16, 34, a, c), 950, 0, a, true); h.sf = true; h.left = 6; o.H.push(h); say('نیروی واکنش سریع راه افتاد؛ با طناب کنارت پیاده می‌شود.', 'good'); SND.beep(660, .08); SND.beep(990, .12, .12);
}
function pickSf(d, o, next) { const L = mySf(d, o); if (!L.length) return callSf(d, o); const m = next(L); if (m.duel) endDuel(m.duel); d.dr = null; if (!(d.u && d.u.ref === m)) { setU(d, 'man', m); d.u.fp = !!d.fpv1; if (!d.sfTold) { d.sfTold = true; say('Q: بزرگ‌نمایی دوربین   |   T: دید در شب و حرارتی   |   E: نارنجک گیج‌کننده', 'good'); } } m.rest = 0; }

// ---------- کلیدهای سرباز ----------
function manKey(c, u) {
  const m = u.ref, d = G.pilot, sf = isSf(m); if (m.hp <= 0) return;
  if (isMo(m) && !['Space', 'KeyT'].includes(c)) return; if (c === 'Space') u.jump = true;
  else if (c === 'KeyR') reloadNow(m);
  else if (c === 'KeyF') { d.fpv1 = u.fp = !u.fp; }
  else if (c === 'KeyB' && isSn(m)) say('این تفنگ فقط تک‌تیر می‌زند.');
  else if (c === 'KeyB') { u.semi = !u.semi; clack(3200, .1); say(u.semi ? 'تک‌تیر' : 'رگبار'); }
  else if (c === 'KeyG' || c === 'KeyE') { if (m.tq > 0 || m.rl > 0 || m.role === 'op') return; const fl = c === 'KeyE'; if (fl && !sf) return say('نارنجک گیج‌کننده فقط دست نیروی واکنش سریع است.', 'bad'); const k = fl ? 'fb' : 'fr'; m[k] ??= sf ? 3 : 2; if (!m[k]) return say('نارنجکی نمانده.', 'bad'); m[k]--; m.tk = fl ? 'flash' : 'frag'; m.tq = .001; m.td = false; clack(4200, .1); }
  else if (c === 'KeyQ') { if (plainMan(m)) return say('دوربین چندبرابر فقط روی اسلحهٔ تک‌تیرانداز و واکنش سریع است.', 'bad'); u.op = ((u.op || 0) + 1) % wpnOf(m).op.length; clack(5200, .07); const o = optOf(u); say(o > 1 ? `دوربین ${fa(o)} برابر` : 'نشانهٔ نقطه‌قرمز'); }
  else if (c === 'KeyT') { if (plainMan(m)) return say('دید در شب و حرارتی فقط مال تک‌تیرانداز، واکنش سریع و پهپاد است.', 'bad'); d.vis = ((d.vis || 0) + 1) % 3; SND.beep(d.vis ? 2400 : 1200, .05); say(`دید: ${VIS_N[d.vis]}`); }
}
function reloadNow(m) { if (isMo(m)) return; m.mag ??= magOf(m); if (m.rl > 0 || m.tq > 0 || m.mag >= magOf(m) || m.role === 'op') return; m.rlT = m.rl = wpnOf(m).rl * (m.mag ? .86 : 1); m.md = false; }
// گام‌های خشاب عوض کردن: صدا و افتادن خشاب خالی
function reloadStep(m, dt) {
  boltStep(m, dt);
  if (!(m.rl > 0)) return; const q0 = 1 - m.rl / m.rlT; m.rl -= dt; const q = 1 - Math.max(0, m.rl) / m.rlT, on = t => q0 < t && q >= t, v = m.me ? .2 : .1 / (1 + near2(m.pos) / 6);
  if (v > .02) { if (on(.20)) clack(2400, v); if (on(.58)) clack(1700, v * 1.3); if (on(.76)) { clack(3000, v * 1.2); clack(2200, v, .07); } }
  if (on(.30) && !m.md) { m.md = true; if (m.ej && near2(m.pos) < 40 && m.role !== 'mg' && m.role !== 'sn') dropBit(m.team === 'us' ? 'magus' : 'magir', V.add(m.ej.p, [0, -.16, 0]), V.add(m.vel && m.me ? m.vel : [0, 0, 0], [rnd(-.3, .3), -.4, rnd(-.3, .3)]), 14); }
  if (m.rl <= 0) { m.rl = 0; m.mag = magOf(m); }
}
// ---------- سرباز در دست بازیکن ----------
function manMe(m, o, dt) {
  const d = G.pilot, u = d.u, W = wpnOf(m), ey = V.add(m.pos, [0, m.low ? layFlat(m) ? .6 : 1.16 : 1.6, 0]), lk = axes(u.yaw, u.pitch).f, wall = solidAt(V.add(ey, lk, .5)) || solidAt(V.add(ey, lk, .95)); u.wl = lerp(u.wl || 0, wall ? 1 : 0, 1 - Math.exp(-dt * 10)); // دیوار جلوی لوله: اسلحه بالا می‌آید
  const mg = layFlat(m), op = optOf(u), z = ukey('KeyW', 'ArrowUp') - ukey('KeyS', 'ArrowDown'), x = ukey('KeyD', 'ArrowRight') - ukey('KeyA', 'ArrowLeft'), low = m.low = !!ukey('KeyC', 'ControlLeft'), busy = m.rl > 0 || m.tq > 0, zoom = AIM.zoom && !busy && !d.dr && !wall, l = Math.hypot(x, z), shift = ukey('ShiftLeft', 'ShiftRight');
  u.trig = Math.max(0, (u.trig || 0) - dt); if (u.shoot) { u.trig = .16; u.shoot = false; } const pull = !d.dr && !busy && (u.semi || W.v ? u.trig > 0 : IN.gun || u.trig > 0), run = shift && !pull && !low && !zoom && l > 0 && z >= 0 && !(m.tq > 0);
  m.vit = Math.min(1, (m.vit ?? 1) + dt * .06); m.mag ??= W.mag; m.fire = false; const F = dirY(u.yaw), R = [-F[2], 0, F[0]], wet = onWater(m.pos[0], m.pos[2]), sp = !l ? 0 : wet ? 1.5 : low ? 1.5 : run ? 5.9 : zoom ? op > 1 ? 1.2 : 1.9 : pull ? 2.3 : 3.4, v = l ? V.add(V.mul(F, z / l * sp), R, x / l * sp) : [0, 0, 0]; m.vel = V.lerp(m.vel || [0, 0, 0], v, 1 - Math.exp(-dt * 10));
  const p = m.pos, n = V.add(p, m.vel, dt); if (grd(n) - grd(p) > V.dist(n, p) * 1.3 + .02) { n[0] = p[0]; n[2] = p[2]; } if (filled(n[0], n[2]) && !filled(p[0], p[2])) { if (!filled(n[0], p[2])) n[2] = p[2]; else if (!filled(p[0], n[2])) n[0] = p[0]; else { n[0] = p[0]; n[2] = p[2]; } } pushOut(n, .32);
  for (const k of o.T) if (k.wait <= 0) { const e = [n[0] - k.pos[0], n[2] - k.pos[2]], q = Math.hypot(e[0], e[1]); if (q < 2.9 && q > .05) { n[0] = k.pos[0] + e[0] / q * 2.9; n[2] = k.pos[2] + e[1] / q * 2.9; } }
  for (const h of o.H) if (h.down) { const q = [n[0] - h.pos[0], n[2] - h.pos[2]], a = q[0] * h.F.f[0] + q[1] * h.F.f[2], b = q[0] * h.F.r[0] + q[1] * h.F.r[2]; if (Math.abs(b) < 1.5 && a < 4.8 && a > -8) { const s = Math.sign(b || 1) * (1.5 - Math.abs(b)); n[0] += h.F.r[0] * s; n[2] += h.F.r[2] * s; } }
  if (u.jump && !m.hop && !wet) { m.vy = 3.6; m.hop = .01; } u.jump = false; m.hop = Math.max(0, (m.hop || 0) + (m.vy || 0) * dt); m.vy = m.hop > 0 ? (m.vy || 0) - 9.8 * dt : 0;
  const st = flat(n, p), mv = l > 0 && st > .2 * dt; m.pos = [n[0], grd(n) + m.hop, n[2]]; m.ph += st * 6.2832 / (run ? RUN : low ? 1.1 : WALK); m.yaw = turn(m.yaw, run && mv ? flatYaw(m.vel) : u.yaw, dt * 12); m.pitch = clamp(u.pitch, -.7, .7); m.run = mv; m.sp = st / Math.max(dt, .001);
  const e = 1 - Math.exp(-dt * 9); m.sx = lerp(m.sx || 0, mv ? x / l : 0, e); m.sz = lerp(m.sz ?? 1, mv ? z / l : 1, e);
  u.ads = clamp((u.ads || 0) + (zoom ? dt / (isSf(m) ? .16 : .22) : -dt / .16), 0, 1); u.rn = lerp(u.rn || 0, run && mv ? 1 : 0, 1 - Math.exp(-dt * 9)); u.mvk = lerp(u.mvk || 0, mv ? 1 : 0, e); u.lx = (u.lx || 0) * Math.exp(-dt * 11); u.ly = (u.ly || 0) * Math.exp(-dt * 11);
  // نفس حبس کردن با Shift وقتی از پشت دوربین نگاه می‌کنی
  const br = zoom && op > 1 && shift && !mv && !u.gasp; u.br = clamp((u.br ?? 1) + (br ? -dt / 5 : dt / 4), 0, 1); if (!u.br) u.gasp = true; else if (u.br > .4) u.gasp = false; u.hold = lerp(u.hold || 0, br ? 1 : 0, 1 - Math.exp(-dt * 7));
  const sw = zoom ? (op > 1 ? .0026 : .0016) * (low ? W.v ? .28 : .5 : 1) * (1 + 2.2 * u.mvk) * (1 - .93 * u.hold) * (u.gasp ? 1.8 : 1) : 0; u.sw = lerp(u.sw || 0, sw, e);
  if (m.tq > 0) { m.tq += dt / .95; if (m.tq > .52 && !m.td) { m.td = true; tossNow(m, u); SND.burst(.12, 900, 300, .1); } if (m.tq >= 1) m.tq = 0; }
  m.clip = m.tq > 0 ? 'toss' : m.rl > 0 ? 'reload' : mv ? run ? 'run' : low ? 'cmarch' : 'march' : low ? mg ? 'prone' : 'kneel' : 'aim'; u.ft = (u.ft || 0) + st; if (u.ft > (run ? 1.3 : .8)) { u.ft = 0; SND.burst(.06, 1500, 260, run ? .11 : low ? .03 : .06); }
  if (isMo(m)) return mortMe(m, o, u, dt, mv, run); reloadStep(m, dt); if (!m.mag && !(m.rl > 0) && !(m.tq > 0)) { clack(3800, .12); reloadNow(m); }
  // لگد: لوله بالا می‌پرد و وقتی دست از ماشه برداری بیشترش برمی‌گردد
  if (W.v) scopeSpring(u, dt); else u.sy = u.sx = 0; u.bl = (u.bl || 0) * Math.exp(-dt * 6.5); if (!pull) { u.n = 0; const b = (u.kp || 0) * (1 - Math.exp(-dt * 7)); u.pitch -= b * .75; u.kp = (u.kp || 0) - b; }
  if (!pull || run || m.mag <= 0 || m.role === 'op' || u.rn > .5 || u.wl > .5) return; m.fire = true; if (m.cd > 0) return;
  m.cd = W.rof; u.trig = 0; if (m.bt > 0) return; m.mag--; m.rc = 1; u.n = (u.n || 0) + 1; const still = (low ? .62 : 1) * (u.ads > .6 ? W.v ? .012 : op > 1 ? .10 : .28 : 1), s = (W.sp * (1 + 1.6 * u.mvk) + u.bl) * still, f = V.norm(V.add(camF, rand3(), Math.sqrt(Math.random()) * s)), q = W.v ? null : rayHit(camP, f, fpOn(u) ? .45 : 2.8, W.sup ? 620 : 480, m.team); u.bl = Math.min(.016, u.bl + W.sp * .42);
  const g = m.mz && o.t - m.mt < .15 ? m.mz : V.add(V.add(m.pos, dirY(m.yaw), .85), [0, low ? 1.02 : 1.5, 0]); if (W.v) { sniperFire(m, u, W, g, f); scopeKick(u, m, W, op); } else { shotFx(g, q, W, u); bulletHit(q, W.dmg, m.team, m.pos); }
  const k = W.kick * (low ? .72 : 1) * (u.ads > .6 && op > 1 ? .55 : 1) * (u.n < 4 ? 1.15 : .8), up = Math.min(u.pitch + k, 1) - u.pitch; u.pitch += up; u.kp = Math.min(.12, (u.kp || 0) + up); u.yaw += (Math.sin(u.n * .55 + m.i) * .55 + rnd(-.45, .45)) * k * .6; u.kz = 1;
  if (m.ej && !W.bolt) dropBit('shell', m.ej.p, V.add(V.add(V.add(V.mul(m.ej.r, rnd(1.9, 2.8)), m.ej.u, rnd(1.1, 1.9)), m.ej.f, rnd(-.6, .1)), m.vel || [0, 0, 0]), 7);
}
function shotFx(g, q, W, u) { // آتش لوله، رد تیر و گرد و خاک محل برخورد
  const l = V.dist(g, q.p), a = V.norm(V.sub(q.p, g)); if (W.sup) { G.mz = null; puff(g, V.mul(a, 1.6), .5, .05, .5, [.8, .8, .8], { a: .16 }); } else flash(g, a, fpOn(u) ? .62 : 1);
  if (l > 6 && (W.sup ? u.n % 5 === 0 : u.n % 3 === 1)) puff(V.add(g, a, 2), V.mul(a, 430), Math.min(.4, l / 430), W.sup ? .4 : .65, 1, [1.8, 1.1, .4], { a: 1, kind: 1, drag: 0 }); SND.rifle(W); hitFx(q, a);
}
function hitFx(q, a) { // گرد و خاک یا جرقه در محل برخورد
  if (q.kind === 'ground') { const nb = V.add(V.mul(a, -1.4), [0, 1.6, 0]); for (let i = 0; i < 3; i++) puff(q.p, V.add(nb, rand3(), 1), rnd(.5, 1), .07, rnd(.5, 1.1), [.66, .56, .43], { a: .45, drag: 2 }); if (Math.random() < .4) puff(q.p, V.add(nb, rand3(), 4), .16, .05, .02, [1.6, 1, .4], { a: 1, fire: 1 }); }
  else if (q.kind === 'tank' || q.kind === 'heli' || q.kind === 'fpv') for (let i = 0; i < 5; i++) puff(q.p, V.add(V.mul(a, -4), rand3(), 6), rnd(.08, .2), .06, .02, [1.8, 1.2, .5], { a: 1, fire: 1, g: 9 }); else if (q.kind === 'man') for (let i = 0; i < 3; i++) puff(q.p, V.add(V.mul(a, rnd(-1, 2)), rand3(), .7), rnd(.25, .5), .05, .32, [.42, .34, .28], { a: .4 });
}
// ---------- دست و اسلحه از چشم سرباز ----------
const EYE = [.70, .14];
function vmPose(u, m) {
  const W = wpnOf(m), P = P0.slice(), a = smooth(0, 1, u.ads || 0), op = optOf(u), s = W.s1 && op <= 1 ? W.s1 : W.s, rc = m.rc || 0, t = o => Math.sin(G.t * o), b = m.ph || 0, w = (u.mvk || 0) * (1 - .8 * a), rn = u.rn || 0, up = 1 - smooth(0, .45, u.t);
  for (let i = 0; i < 11; i++) P[i] = 0; P[36] = 0; const h = [.118 + .010 * Math.sin(b) * w, EYE[0] - s - .088 + .012 * Math.abs(Math.cos(b)) * w + .0016 * t(1.6), -.235 + .02 * rn], A = [0, EYE[0] - s + .0005 * t(1.6), -.150];
  for (let i = 0; i < 3; i++) P[19 + i] = lerp(h[i], A[i], a); P[19] += (u.lx || 0) * (.35 - .28 * a); P[20] += (u.ly || 0) * (.30 - .24 * a) - .16 * up; P[21] += (.034 - .008 * a) * rc; P[20] -= .004 * rc * (1 - a);
  P[22] = (u.lx || 0) * (.9 - .8 * a) + .85 * rn * (1 - a) + .035 * (1 - a); P[23] = .010 * rc + .022 * rc * (1 - a) - (u.ly || 0) * (.6 - .55 * a) - .34 * rn - .5 * up; P[24] = -.05 * (1 - a) + (u.lx || 0) * .8 * (1 - a) + .25 * rn; P[20] -= .07 * rn; P[37] = layFlat(m) ? .27 : .235;
  const wl = (u.wl || 0) * (1 - a); P[23] += .95 * wl; P[21] += .10 * wl; P[20] -= .05 * wl; P[22] += .25 * wl;
  if (m.bt > 0) boltP(P, 1 - m.bt / W.rof);
  if (m.rl > 0) { reloadP(P, 1 - m.rl / m.rlT); P[20] += .035 * smooth(0, .15, 1 - m.rl / m.rlT) * smooth(0, .15, m.rl / m.rlT); }
  if (m.tq > 0) { const q = m.tq, k = smooth(0, .15, q) * (1 - smooth(.8, 1, q)); P[20] -= .13 * k; P[23] -= .45 * k; P[22] -= .3 * k; P[26] = 1 - k; const T = q < .4 ? V.lerp([-.22, .42, -.30], [-.34, .78, .02], smooth(.1, .4, q)) : V.lerp([-.34, .78, .02], [-.10, .62, -.50], smooth(.42, .62, q)); P[30] = T[0]; P[31] = T[1]; P[32] = T[2] + .2 * smooth(.7, 1, q); }
  return P;
}
const boneAt = (M, b, i, a) => { const j = i * 16, c = [0, 1, 2].map(k => b[j + k] * a[0] + b[j + 4 + k] * a[1] + b[j + 8 + k] * a[2] + b[j + 12 + k]); return [0, 1, 2].map(k => M[k] * c[0] + M[4 + k] * c[1] + M[8 + k] * c[2] + M[12 + k]); };
function gunPoints(m, q, o) { const W = wpnOf(m), b = q.mat.B, M = q.mat; if (!W) return; m.mz = boneAt(M, b, 15, [0, .075, -W.mz]); m.mt = o.t; if (near2(m.pos) < 40) { const e = boneAt(M, b, 15, [.03, .055, -.07]), z = boneAt(M, b, 15, [1.03, .055, -.07]), y = boneAt(M, b, 15, [.03, 1.055, -.07]), f = boneAt(M, b, 15, [.03, .055, -1.07]); m.ej = { p: e, r: V.sub(z, e), u: V.sub(y, e), f: V.sub(f, e) }; } }
function drawFp(put, m, o) { const u = G.pilot.u; if (scoped(u)) { m.mz = V.add(V.add(camP, camF, .75), camU, -.10); m.mt = o.t; m.ej = { p: V.add(V.add(camP, camR, .1), camU, -.1), r: camR, u: camU, f: camF }; return; } const B = { r: camR, u: camU, f: camF }, q = put(m, 'vm', TW[m.team + (m.role || '') + 'vm'][0], V.add(V.add(camP, camU, -EYE[0]), camF, EYE[1]), B, 1); if (!q) return; q.ns = true; q.mat.B = solve(vmPose(u, m)); gunPoints(m, q, o); }
function drawLitter(put) { for (const q of litter) if (near2(q.p) < 25) put(q, 'l', MEN[q.kind], q.p, q.B, .1); for (const n of nades) if (near2(n.p) < 120) put(n, 'n', n.flash ? MEN.flashb : MEN.frag, n.p, n.B, .1); }
function buildShell() { const m = new Mesh(MAT.metal); m.cyl(0, -.022, 0, .0048, .036, [.80, .58, .20], .0048, 7); m.cyl(0, .014, 0, .0048, .008, [.80, .58, .20], .0030, 7); return m; }
function buildNade(fl) { const m = new Mesh(MAT.metal); if (fl) { m.cyl(0, -.055, 0, .022, .11, [.30, .32, .33], .022, 10); m.cyl(0, .055, 0, .013, .022, [.55, .5, .3], .013, 8); } else { ball(m, [0, 0, 0], .031, .036, .031, [.20, .24, .13], 12); m.cyl(0, .032, 0, .012, .02, [.45, .42, .3], .012, 8); } m.beam([.012, .055, 0], [.034, .0, 0], .007, [.5, .48, .4]); return m; }
const buildMagProp = kind => { const m = new Mesh(MAT.plain); gunMag(m, kind); for (let i = 0; i < m.v.length; i += 9) { m.v[i + 1] += .07; m.v[i + 2] += .115; } return m; };

// ---------- دوربین چشم سرباز ----------
function manCamera(u, r, B, back) {
  const low = r.hp <= 0 ? .8 : r.clip === 'prone' ? .55 : r.low ? r.run ? 1.30 : 1.16 : 1.62; u.h = lerp(u.h ?? low, low, .15); const a = u.ads || 0; let F = B.f;
  if (fpOn(u)) {
    const op = optOf(u), s = u.sw || 0, w = (u.mvk || 0) * (1 - .75 * a), b = r.ph || 0; F = axes(u.yaw - (u.sx || 0) + s * (Math.sin(G.t * .9) + .5 * Math.sin(G.t * 2.3 + 1)) + .0025 * Math.sin(b) * w, u.pitch + (u.sy || 0) + s * (Math.sin(G.t * 1.15 + 2) * .8 + .4 * Math.sin(G.t * 2.9))).f; camP = V.add(V.add(r.pos, [0, u.h + .022 * Math.cos(2 * b) * w, 0]), dirY(u.yaw), solidAt(V.add(V.add(r.pos, [0, u.h, 0]), F, .3)) ? 0 : .08);
    return [F, a > .55 ? OPT_FOV[op] : lerp(1.16, 1.24, u.rn || 0), a > .55 && op > 1];
  }
  if (isMo(r)) { const c = V.add(V.add(r.pos, [0, u.h + .55, 0]), B.r, -.55); camP = back(c, 3.1); return [F, lerp(1.12, .62, a), false]; } u.bk = lerp(u.bk ?? 2.5, lerp(2.5, .5, smooth(0, .55, a)), .3); let c = V.add(r.pos, [0, u.h, 0]); const s = V.add(c, B.r, .5 * (1 - a)); if (!solidAt(s)) c = s; camP = back(c, u.bk); return [F, lerp(1.12, .9, a), false];
}

// ---------- نمایشگر ----------
function drawManAim(w, h, u, r) {
  if (isMo(r)) return drawMortAim(w, h, u, r); const cx = w / 2, cy = h / 2, W = wpnOf(r), op = optOf(u), a = u.ads || 0, px = t => Math.tan(t) / Math.tan(fov / 2) * h / 2;
  if (scoped(u)) {
    if (!(u.rgT > G.t) || u.rgT > G.t + 1) { u.rgT = G.t + .15; const q = rayHit(camP, camF, .5, 900, r.team); u.rg = q.kind === 'sky' ? 0 : q.t; }
    const R0 = Math.min(h * .47, w * .47), v = visMode(), ox = cx + px(u.sx || 0) * .55, oy = cy + px(u.sy || 0) * .55, R = R0; X.save(); X.fillStyle = '#020304'; X.beginPath(); X.rect(0, 0, w, h); X.arc(ox, oy, R, 0, 6.2832, true); X.fill('evenodd'); const g = X.createRadialGradient(ox, oy, R * (.78 - .22 * Math.min(1, Math.abs(u.sy || 0) * 40)), ox, oy, R * 1.005); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(.75, 'rgba(0,0,0,.28)'); g.addColorStop(1, 'rgba(0,0,0,.97)'); X.fillStyle = g; X.beginPath(); X.arc(ox, oy, R, 0, 6.2832); X.fill();
    const c = v === 2 ? '#ff4a3a' : v ? '#0b1a10' : '#080a0b', mil = px(.001) * (op > 4 ? 1 : 2.5); X.strokeStyle = X.fillStyle = c; X.lineWidth = 1.3; line(cx - R, cy, cx - 9, cy); line(cx + 9, cy, cx + R, cy); line(cx, cy + 9, cx, cy + R); line(cx, cy - R, cx, cy - 9); X.lineWidth = 5; line(cx - R, cy, cx - R * .55, cy); line(cx + R * .55, cy, cx + R, cy); line(cx, cy + R * .6, cx, cy + R);
    X.lineWidth = 1.3; for (let i = 1; i < 8; i++) { const e = i * mil * 2, L = i % 2 ? 5 : 9; if (e > R * .54) break; line(cx + e, cy - L, cx + e, cy + L); line(cx - e, cy - L, cx - e, cy + L); line(cx - L, cy + e, cx + L, cy + e); }
    X.strokeStyle = X.fillStyle = 'rgba(255,50,36,.95)'; X.beginPath(); X.arc(cx, cy, 2.2, 0, 6.3); X.fill(); X.lineWidth = 1.6; X.beginPath(); X.arc(cx, cy, 15, .5, 2.64); X.stroke(); X.beginPath(); X.arc(cx, cy, 15, 3.64, 5.78); X.stroke(); if (W.v) drawHold(cx, cy, R, u, W, px); X.restore();
    txt(u.rg ? `${fa(u.rg)} متر` : '---', cx + R * .42, cy + R * .5, 17, '#ff6a50', 'center', 700); txt(`${fa(op)}×`, cx - R * .42, cy + R * .5, 17, '#ff6a50', 'center', 700, true); const bw = 90; box(cx - bw / 2, cy + R * .50, bw, 4, 'rgba(0,0,0,.5)', 2); box(cx - bw / 2, cy + R * .50, Math.max(1, bw * (u.br ?? 1)), 4, u.gasp ? C.bad : C.ink, 2); txt(r.bt > 0 ? 'گلنگدن…' : 'Shift: حبس نفس', cx, cy + R * .50 + 18, 12, C.ink, 'center', 500); return;
  }
  if (r.rl > 0) { const q = 1 - r.rl / r.rlT; X.strokeStyle = 'rgba(10,12,16,.55)'; X.lineWidth = 5; X.beginPath(); X.arc(cx, cy, 17, 0, 6.2832); X.stroke(); X.strokeStyle = C.ink; X.lineWidth = 3; X.beginPath(); X.arc(cx, cy, 17, -1.57, -1.57 + 6.2832 * q); X.stroke(); return; }
  if (fpOn(u) && a > .55) { if (op === 1) { const g = X.createRadialGradient(cx, cy, 0, cx, cy, 7); g.addColorStop(0, 'rgba(255,70,50,1)'); g.addColorStop(.35, 'rgba(255,40,30,.95)'); g.addColorStop(1, 'rgba(255,30,20,0)'); X.fillStyle = g; X.beginPath(); X.arc(cx, cy, 7, 0, 6.3); X.fill(); } return; }
  X.globalAlpha = 1 - smooth(0, .5, a) * .7 - .6 * (u.rn || 0); X.strokeStyle = C.ink; X.lineWidth = 2; const s = 5 + px((W.sp * (1 + 1.6 * (u.mvk || 0)) + (u.bl || 0)) * (r.low ? .62 : 1)); for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) line(cx + i * s, cy + j * s, cx + i * (s + 8), cy + j * (s + 8)); X.globalAlpha = 1;
}
function manInfo(u, r) { if (isMo(r)) return mortInfo(r); const W = wpnOf(r), sf = isSf(r), n = r.mag ?? W.mag, op = optOf(u); return [`\u2068${W.name}\u2069 تیر ${fa(n)} از ${fa(W.mag)}`, u.semi || W.v ? 'تک‌تیر' : 'رگبار', `نارنجک ${fa(r.fr ?? (sf ? 3 : 2))}`, ...(sf ? [`گیج‌کننده ${fa(r.fb ?? 3)}`, op > 1 ? `دوربین ${fa(op)}×` : 'نقطه‌قرمز', `دید ${VIS_N[visMode()]}`] : W.v ? [`دوربین ${fa(op)}×`, `دید ${VIS_N[visMode()]}`] : [])].join('   |   '); }
