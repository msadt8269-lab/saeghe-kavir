'use strict';
/* پدافندها: شانزده نوع، هر کدام با مدل، موشک یا توپ، برد و سرعت خودش. خودروها بعد از شلیک جا عوض می‌کنند.
   t.v نوع، t.hy جهت بدنه، t.yaw جهت برجک، t.el بالا رفتن لوله یا پرتابگر، t.v0 سرعت، t.dep آماده بودن برای شلیک (۰ تا ۱)، t.gy ارتفاع زمین.
   run: در حرکت هم می‌زند. dt: ثانیهٔ لازم برای برپا شدن. */
const AD = {
  s300: { kind: 'sam', name: 'اس-۳۰۰', d: 'دوربرد', hp: 110, mis: 'samX', mag: 4, rl: 16, prl: 12, lock: 3, max: 10500, spd: 9, dt: 3.2, ring: [0, 2.1, 6], up: 1.35 },
  buk: { kind: 'sam', name: 'سوم خرداد', d: 'میان‌برد', hp: 105, mis: 'samL', mag: 3, rl: 11, prl: 8, lock: 2.6, max: 9300, spd: 12, dt: 2, ring: [0, 1.75, .4], arm: [0, 1.15, 1.0] },
  bavar: { kind: 'sam', name: 'باور-۳۷۳', d: 'دوربرد', hp: 120, mis: 'samB', mag: 4, rl: 15, prl: 11, lock: 2.8, max: 11000, spd: 10, dt: 3.4, ring: [0, 2.15, 6.2], up: 1.35 },
  s200: { kind: 'sam', name: 'اس-۲۰۰', d: 'خیلی دوربرد، ثابت', hp: 120, mis: 'samV', mag: 2, rl: 20, prl: 15, lock: 3.2, max: 13000, spd: 0, ring: [0, .85, 0], arm: [0, 1.75, .9], up: .8 },
  hawk: { kind: 'sam', name: 'هاوک', d: 'میان‌برد، ثابت', hp: 85, mis: 'samH', mag: 3, rl: 10, prl: 7, lock: 2.4, max: 8600, spd: 0, ring: [0, 1.2, 0], arm: [0, 1.0, 0] },
  dey: { kind: 'sam', name: '۹ دی', d: 'کوتاه‌برد سریع', hp: 80, mis: 'samD', mag: 4, rl: 8, prl: 6, lock: 1.8, max: 7200, spd: 18, dt: 1, ring: [0, 1.63, 2.2], arm: [0, .75, .6] },
  tor: { kind: 'sam', name: 'تور', d: 'کوتاه‌برد', hp: 100, mis: 'samS', mag: 8, rl: 7, prl: 5, lock: 1.6, max: 6200, spd: 14, dt: .8, run: true, ring: [0, 1.75, .3], up: 1.1 },
  heat: { kind: 'sam', name: 'پدافند حرارتی', d: 'حرارتی', hp: 70, mis: 'samI', mag: 6, rl: 9, prl: 5, lock: 1.5, max: 4300, spd: 18, dt: .7, run: true, ring: [0, 1.75, 1.5], arm: [0, .85, 0] },
  gun: { kind: 'aaa', name: 'توپ دولول', d: 'ثابت', hp: 75, gun: 'aaa', r: 2900, iv: .1, dmg: 8, sp: .0155, spd: 0, h: 3.1 },
  shilka: { kind: 'aaa', name: 'شیلکا', d: 'توپ چهارلول', hp: 95, gun: 'zsu', r: 2300, iv: .06, dmg: 5, sp: .017, spd: 14, run: true, ring: [0, 1.65, .1], arm: [0, .55, -1.0], h: 2.4 },
  pants: { kind: 'aaa', name: 'پانتسیر', d: 'توپ و موشک', hp: 90, gun: 'pan', r: 2900, iv: .08, dmg: 6, sp: .014, mis: 'samS', mag: 6, rl: 10, prl: 7, lock: 1.8, max: 5600, spd: 17, dt: .6, run: true, ring: [0, 2.05, 2.2], arm: [0, 1.0, 0], h: 3.2 },
  tung: { kind: 'aaa', name: 'تونگوسکا', d: 'توپ و موشک', hp: 110, gun: 'tun', r: 2700, iv: .07, dmg: 6, sp: .015, mis: 'samS', mag: 4, rl: 11, prl: 8, lock: 2, max: 5000, spd: 13, dt: .8, run: true, ring: [0, 1.75, .2], arm: [0, .75, -.1], h: 2.6 },
  mesbah: { kind: 'aaa', name: 'مصباح', d: 'توپ هشت‌لول', hp: 75, gun: 'mes', r: 2200, iv: .045, dmg: 4, sp: .022, spd: 17, run: true, ring: [0, 1.63, 2.2], arm: [0, .85, 0], h: 2.6 },
  z57: { kind: 'aaa', name: 'توپ ۵۷', d: 'توپ سنگین دوربرد', hp: 100, gun: 'z57', r: 3500, iv: .3, dmg: 22, sp: .0125, spd: 12, run: true, ring: [0, 1.52, .1], arm: [0, .75, -.5], h: 2.4 },
};
const adMix = a => a.map(v => [Math.random(), v]).sort((p, q) => p[0] - q[0]).map(p => p[1]);
function adSet() { const L = adMix(['s300', 'bavar', 's200']), M = adMix(['buk', 'hawk', 'dey']); return { sam: adMix(['k15', 'thq', L[0], M[0], 'tor', 'heat']), aaa: adMix(['gun', 'shilka', 'pants', 'tung', 'mesbah', 'z57']) }; } // هر مأموریت ترکیب تازه
Object.assign(WEAPONS, {
  samX: { name: 'موشک دوربرد', guid: 'sarh', cone: 1.2, lock: 2.2, kinds: ['air'], long: true }, samL: { ...WEAPONS.samL, name: 'موشک میان‌برد' },
  samB: { name: 'صیاد-۴', guid: 'sarh', cone: 1.2, lock: 2, kinds: ['air'], long: true }, samV: { name: 'موشک سنگین', guid: 'sarh', cone: 1, lock: 2.6, kinds: ['air'], long: true },
  samH: { name: 'موشک هاوک', guid: 'sarh', cone: .8, lock: 1.6, kinds: ['air'] }, samD: { name: 'موشک ۹ دی', guid: 'sarh', cone: .9, lock: 1.2, kinds: ['air'] },
  samS: { name: 'موشک کوتاه‌برد', guid: 'sarh', cone: .9, lock: 1, kinds: ['air'] }, samI: { name: 'موشک حرارتی', guid: 'ir', cone: .7, lock: .8, kinds: ['air'], seek: .85, fl: 1.1 },
});
Object.assign(MISSILE, {
  samX: { m: 330, mp: 150, burn: 6, isp: 248, d: .30, cd: .34, n: 27, R: 14, dmg: 150, tvc: 16, gl: 4.4 }, samS: { m: 75, mp: 30, burn: 2.6, isp: 236, d: .15, cd: .40, n: 37, R: 9, dmg: 90, tvc: 18, gl: 3.2 },
  samB: { m: 370, mp: 170, burn: 6.5, isp: 250, d: .30, cd: .34, n: 28, R: 14, dmg: 150, tvc: 16, gl: 4 }, samV: { m: 760, mp: 390, burn: 8, isp: 250, d: .44, cd: .34, n: 16, R: 26, dmg: 220, tvc: 13, gl: 6 }, // اس-۲۰۰: برد و انفجار بزرگ، پیچ کم
  samH: { m: 150, mp: 62, burn: 4, isp: 240, d: .2, cd: .4, n: 27, R: 12, dmg: 115, tvc: 14, gl: 4 }, samD: { m: 95, mp: 40, burn: 2.6, isp: 240, d: .15, cd: .4, n: 38, R: 9, dmg: 95, tvc: 18, gl: 3 },
  samI: { m: 42, mp: 16, burn: 2.6, isp: 235, d: .115, cd: .46, n: 34, R: 6, dmg: 80, tvc: 9, gl: 1.3 },
});
Object.assign(GUNS, { zsu: { v: 970, k: 4.6e-4, rps: 56, dmg: 5, reach: 2300 }, pan: { v: 980, k: 3.4e-4, rps: 40, dmg: 7, reach: 3000 }, tun: { v: 960, k: 3.8e-4, rps: 48, dmg: 6, reach: 2800 }, mes: { v: 970, k: 4.6e-4, rps: 80, dmg: 4, reach: 2200 }, z57: { v: 1020, k: 2e-4, rps: 5, dmg: 34, reach: 3700 } });
const adOf = t => AD[t.v], mast = t => t.spec ? [t.pos[0], t.pos[1], t.pos[2]] : [t.pos[0], (t.gy || 0) + 14, t.pos[2]], groundSam = m => !m.by.spec && m.team === 'ir';
function adInit(L) { // نوع هر سایت و جای اولش
  const n = { sam: 0, aaa: 0 }, SET = adSet(); for (const t of L) { t.gy = 0; const S = SET[t.kind]; if (!S) continue; t.v = S[n[t.kind]++ % S.length]; const A = adOf(t); t.name = A.name; t.hp = t.max = A.hp; t.hy = t.yaw = Math.atan2(t.pos[0], t.pos[2]) + Math.PI; t.el = .3; t.v0 = 0; t.dist = 0; t.dep = 1; t.home = [t.pos[0], 0, t.pos[2]]; t.mvT = rnd(18, 60); t.B = frameOf(t.hy); t.net = A.spd ? adNet(t) : null; adPose(t, 1); }
}
// ---------- راه رفتن ----------
const nearObst = (x, z, R) => (W.obst || []).filter(o => Math.abs(o[0] - x) < R + o[2] && Math.abs(o[1] - z) < R + o[2]);
const outWall = (x, z) => Math.max(Math.abs(x) - W.layout.w / 2, Math.abs(z) - W.layout.d / 2);
function adNet(t) { // چند جای دیگر که از دهانهٔ خاکریز با خط صاف به آن‌ها راه هست
  const key = t.kind + t.home[0] + ',' + t.home[2]; W.adNet ||= {}; if (W.adNet[key]) return W.adNet[key]; const g = RNG(Math.abs(t.home[0] * 7 + t.home[2] | 0) + 5), a = 1.963, sam = t.kind === 'sam', r = sam ? 52 : 27, O = nearObst(t.home[0], t.home[2], 340), out = []; let gate;
  const free = (x, z, m) => !O.some(o => Math.hypot(o[0] - x, o[1] - z) < o[2] + m) && !onWater(x, z) && outWall(x, z) > 7 && groundNormal(x, z)[1] > .93 && !W.layout.list.some(q => !q[4] && (q[2] !== t.home[0] || q[3] !== t.home[2]) && Math.hypot(q[2] - x, q[3] - z) < 55);
  const road = (p, q) => { const l = flat(p, q), n = Math.ceil(l / 3); for (let i = 1; i <= n; i++) if (!free(lerp(p[0], q[0], i / n), lerp(p[2], q[2], i / n), i === n ? 6 : 4)) return false; return true; };
  for (const [da, dr] of [[0, 0], [0, -7], [.12, -4], [-.12, -4], [.2, 0], [-.2, 0], [.12, 7], [-.12, 7]]) if (!out.length && (gate = [t.home[0] + Math.cos(a + da) * (r + dr), 0, t.home[2] + Math.sin(a + da) * (r + dr)]) && free(gate[0], gate[2], 3)) for (let i = 0; i < 90 && out.length < 4; i++) { const b = g.r(0, 6.283), d = sam ? g.r(60, 230) : g.r(35, 170), p = [gate[0] + Math.cos(b) * d, 0, gate[2] + Math.sin(b) * d]; if (flat(p, t.home) < r + 12 || out.some(q => flat(q, p) < 45) || !road(gate, p)) continue; out.push(p); }
  return W.adNet[key] = { gate, out };
}
function adGo(t) { const N = t.net; if (!N || !N.out.length || t.path) return false; const cur = t.spot || t.home, L = N.out.concat([t.home]).filter(p => p !== cur && flat(p, cur) > 8), to = L[Math.random() * L.length | 0]; if (!to) return false; t.path = [N.gate, to]; t.spot = to; return true; }
function adPose(t, dt) { // ارتفاع و شیب خودرو
  const F = dirY(t.hy), R = [-F[2], 0, F[0]], h = (a, b) => Math.max(groundAt(t.pos[0] + F[0] * a + R[0] * b, t.pos[2] + F[2] * a + R[2] * b), 0), hf = (h(3, 1.3) + h(3, -1.3)) / 2, hb = (h(-3, 1.3) + h(-3, -1.3)) / 2, sd = (h(0, 1.4) - h(0, -1.4)), f = V.norm([F[0] * 6, hf - hb, F[2] * 6]), r = V.norm([R[0] * 2.8, sd, R[2] * 2.8]), e = 1 - Math.exp(-dt * 7); t.B.f = V.norm(V.lerp(t.B.f, f, e)); t.B.r = V.norm(V.lerp(t.B.r, r, e)); t.B.u = V.norm(V.cross(t.B.r, t.B.f)); t.B.r = V.cross(t.B.f, t.B.u); const y = (hf + hb) / 2; t.gy = dt >= 1 ? y : lerp(t.gy, y, 1 - Math.exp(-dt * 9)); t.pos[1] = t.gy + t.half[1];
}
function adMove(t, dt) { // خودکار: پیمودن مسیر
  const A = adOf(t); if (!A.spd) return; let v = 0; if (t.path) { const p = t.path[0], d = flat(p, t.pos), e = wrap(face2(t.pos, p) - t.hy), last = t.path.length === 1; t.hy = wrap(t.hy + clamp(e, -.9 * dt, .9 * dt)); v = A.spd * clamp(1.2 - Math.abs(e) * 1.6, .10, 1) * (last ? clamp(d / 16, .12, 1) : 1); if (d < (last ? 2 : 7)) { t.path.shift(); if (!t.path.length) { t.path = null; v = 0; t.mvT = rnd(35, 80); } } }
  adRoll(t, v, dt);
}
function adRoll(t, v, dt) { // شتاب، گرد و خاک، و زمان برپا شدن
  const A = adOf(t); t.v0 += clamp(v - t.v0, -9 * dt, 4.5 * dt); if (!v && Math.abs(t.v0) < .15) t.v0 = 0; const F = dirY(t.hy), go = Math.abs(t.v0) > .3; t.vel = V.mul(F, t.v0); if (t.v0) { t.pos[0] += t.vel[0] * dt; t.pos[2] += t.vel[2] * dt; t.dist += t.v0 * dt; adPose(t, dt); } t.dep = clamp(t.dep + (go ? -dt / 1.2 : dt / (A.dt || .5)), 0, 1);
  if (go && near2(t.pos) < 3500 && Math.random() < dt * Math.abs(t.v0) * 1.6) puff(V.add(V.add(t.pos, F, -4 * Math.sign(t.v0)), [rnd(-1.6, 1.6), .5 - t.half[1], rnd(-1.6, 1.6)]), [rnd(-1, 1), rnd(.6, 1.8), rnd(-1, 1)], rnd(2, 4.5), 1, 6.5, [.68, .57, .43], { a: .34 });
}
function adDrive(t, dt) { // رانندگی بازیکن
  const A = adOf(t), k = IN.keys, on = c => k.has(c) ? 1 : 0, z = on('KeyW') - on('KeyS'), x = on('KeyD') - on('KeyA'); if (!A.spd) { if ((z || x) && !(G.t < (t.nag || 0))) { t.nag = G.t + 6; say(`${A.name} ثابت است. با ${A.kind === 'sam' ? '۸' : '۹'} پدافند بعدی را بگیر.`, 'bad'); } return; }
  t.path = null; t.hy = wrap(t.hy - x * dt * .85 * (z < 0 ? -1 : 1) * (z || Math.abs(t.v0) > .5 ? 1 : .6)); let v = z > 0 ? A.spd : z < 0 ? -5 : 0; const s = z < 0 ? -1 : 1, F = dirY(t.hy);
  if (v || t.v0) { if (!t.ob || flat(t.obp, t.pos) > 25) { t.obp = t.pos.slice(); t.ob = nearObst(t.pos[0], t.pos[2], 45); solids(t.pos[0], t.pos[2]); } const d = t.v0 ? Math.sign(t.v0) : s, stop = [0, -1.6, 1.6].some(e => { const q = [t.pos[0] + F[0] * 6 * d - F[2] * e, 0, t.pos[2] + F[2] * 6 * d + F[0] * e], o0 = outWall(t.pos[0], t.pos[2]) > 0, o1 = outWall(q[0], q[2]) > 0; return onWater(q[0], q[2]) || o0 !== o1 || Math.hypot(q[0], q[2]) > 2500 || SOLID.s.has(Math.floor(q[0] / 2) * 65536 + Math.floor(q[2] / 2)) || t.ob.some(o => { const l = Math.hypot(o[0] - q[0], o[1] - q[2]); return l < o[2] * .8 && l < Math.hypot(o[0] - t.pos[0], o[1] - t.pos[2]); }) || W.targets.some(w => w !== t && Math.abs(w.pos[0] - q[0]) < w.half[0] + 1 && Math.abs(w.pos[2] - q[2]) < w.half[2] + 1); }); if (stop) { v = 0; t.v0 = 0; } }
  adRoll(t, v, dt); t.spot = null; t.free = true;
}
// ---------- نبرد ----------
function updateDefence(dt) { // سایت‌هایی که بازیکن پشتشان نیست خودکار کار می‌کنند
  const foes = crafts.filter(c => c.team === 'us' && c.safe <= 0), us = G.side === 'us', busy = shots.filter(m => groundSam(m) && !m.fooled).length, max = us ? D().n + 2 : 2; G.seen = 0; let fired = false;
  for (const t of W.targets) {
    if (!t.alive) continue; t.spin += dt * 1.1; if (t === P.unit && !P.dead) { t.ill = P.inEnv && WEAPONS[P.weapon].guid === 'sarh' ? P.target : null; continue; } const A = adOf(t); if (!A) continue;
    const fly1 = A.mis && shots.find(m => m.by === t && !m.fooled && m.target && m.target.alive); t.mvT -= dt; if (!t.path && !t.free && t.mvT < 0 && !(fly1 && !A.run)) { t.mvT = rnd(12, 25); adGo(t); } adMove(t, dt); const mv = Math.abs(t.v0) > .3; let want = null;
    if (A.mis) {
      t.mag = t.mag ?? A.mag; if (t.mag < A.mag) { t.rl = (t.rl || 0) + dt; if (t.rl > A.rl) { t.rl = 0; t.mag++; } }
      const from = mast(t), ir = WEAPONS[A.mis].guid === 'ir'; t.cd -= dt; t.chk = (t.chk || 0) - dt;
      if (t.chk <= 0) { // انتخاب هدف: تا موشکی در راه است چراغ رادار روی همان هدف می‌ماند
        t.chk = .15; let foe = null, bs = 1e9; for (const c of fly1 ? [fly1.target] : foes) { const l = V.dist(c.pos, from); if (l < 14000 && (ir ? l < irRange(c, from) * .85 : radarSnr(samRd(), from, c) > 0) && l * (c === t.lockOn ? .7 : 1) < bs && clearLine(from, c.pos)) { bs = l; foe = c; } }
        if (foe) { if (foe !== t.lockOn) t.lock = 0; t.lockOn = foe; t.lostT = 0; } else { t.lostT = (t.lostT || 0) + .15; if (t.lostT > D().mem) { t.lockOn = null; t.lock = 0; } }
      }
      const foe = t.lockOn && t.lockOn.alive ? t.lockOn : null; if (!foe) { t.ill = null; t.lock = 0; } else {
        const cue = ir || G.t - (foe.cue ?? -99) < 5; t.lock = Math.min(A.lock + .4, t.lock + dt * (cue ? .84 : .43) * (us ? D().see : 1)); t.ill = ir ? null : foe; if (foe === P && !ir) G.seen = Math.max(G.seen, t.lock / A.lock); want = foe.pos; // بدون رادار جست‌وجو قفل دو برابر طول می‌کشد
        const l = V.dist(foe.pos, from), z = dlz({ pos: from, speed: 40, vel: [0, 0, 0] }, foe, A.mis);
        if (!fired && t.lock >= A.lock && t.cd <= 0 && t.mag >= 1 && t.dep >= 1 && (A.run || !mv) && !(fly1 && !(t.rip > 0 && fly1.t > 2.2)) && busy < max && aimedAt(foe, 'ir') < (foe === P ? D().n : 1) && z && l <= Math.min(A.max, lerp(z.ne, z.max, .75)) && l >= z.min) {
          t.mag--; t.rip = fly1 ? 0 : us && foe === P && Math.random() < [0, 0, .4, .7][D().n] ? 1 : 0; t.cd = t.rip ? 2.3 : us ? rnd(8, 12.5) : rnd(12.5, 18); const d = V.sub(foe.pos, from), k = A.up || .25, p0 = [t.pos[0], t.gy + 6, t.pos[2]]; launch(t, 'ir', A.mis, foe, p0, V.norm([d[0], Math.max(d[1], l * .25) + l * k, d[2]]), V.mul(V.norm([d[0], l * (.35 + k), d[2]]), 40)); adBlast(t); fired = true;
          if (l < 4000 || V.dist(from, P.pos) < 4000) SND.launch(); warnLaunch(foe, WEAPONS[A.mis]); if (ir && foe === P && us && D().n < 3 && !MAWS(P)) say('از زمین موشک حرارتی زدند! فلر بریز', 'bad'); if (!t.free && !t.rip && Math.random() < .5) t.mvT = Math.min(t.mvT, A.run ? 2 : rnd(9, 15)); // بزن و جا عوض کن
        }
      }
    }
    if (A.gun) {
      const from = [t.pos[0], t.gy + A.h + 1, t.pos[2]], g = GUNS[A.gun]; if (!A.mis) t.cd -= dt; else t.gcd = (t.gcd ?? 2) - dt; let foe = null, bs = A.r; for (const c of foes) { const l = V.dist(c.pos, from); if (l < bs) { bs = l; foe = c; } } const q = A.mis ? 'gcd' : 'cd';
      if (foe) { want = foe.pos; if (t[q] < 0 && clearLine(from, foe.pos)) { if (t[q] < -1.4) t[q] = rnd(1.4, 2.8); t.shot = (t.shot || 0) - dt; if (t.shot <= 0) { t.shot = A.iv; const aim = V.norm(V.sub(leadPoint(from, [0, 0, 0], foe, g), from)); t.side = -(t.side || 1); bullets.push({ team: 'ir', dmg: A.dmg, k: g.k, pos: V.add(V.add(from, aim, 3), V.norm([aim[2], 0, -aim[0]]), t.side * .8), vel: V.mul(V.norm(V.add(aim, [rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)], A.sp * (mv ? 1.5 : 1))), g.v), t: 0, life: 4 }); if (near2(from) < 2500) puff(V.add(from, aim, 4.5), V.mul(aim, 6), .06, .8, .3, [1, .75, .35], { a: 1, fire: 1 }); } } }
    }
    adAim(t, want, dt);
  }
}
function adAim(t, p, dt) { let y = t.hy, e = .12; if (p) { y = Math.atan2(t.pos[0] - p[0], t.pos[2] - p[2]); e = Math.atan2(p[1] - t.gy - 3, Math.hypot(p[0] - t.pos[0], p[2] - t.pos[2])); } else if (t.v === 'gun') y = t.yaw; t.yaw = wrap(t.yaw + clamp(wrap(y - t.yaw), -(t.kind === 'sam' ? 1.2 : 2.2) * dt, (t.kind === 'sam' ? 1.2 : 2.2) * dt)); t.el = lerp(t.el, clamp(e, 0, 1.4), 1 - Math.exp(-dt * 3)); }
function adBlast(t) { const p = [t.pos[0], t.gy + .5, t.pos[2]]; if (near2(p) > 6000) return; for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283; puff(V.add(p, [Math.cos(a) * 2.5, .3, Math.sin(a) * 2.5]), [Math.cos(a) * rnd(6, 13), rnd(1, 4), Math.sin(a) * rnd(6, 13)], rnd(2, 4.5), 1.6, 8, [.80, .76, .68], { a: .45, drag: 1.1 }); } }
// ---------- کشیدن ----------
function adParts(t) { // بدنه، برجک، پرتابگر، موشک‌های آماده و بشقاب
  const A = adOf(t), M = W.ad[t.v], dead = !t.alive, p = [t.pos[0], t.gy, t.pos[2]], B = t.B, tint = dead ? [.17, .16, .15] : t.hp < t.max * .6 ? [.72, .67, .63] : [1, 1, 1], L = [[M.h, M4.basis(p, B.r, B.u, B.f), tint]], far = V.dist(p, camP) > 7000; if (far) return L;
  const a = wrap(t.yaw - t.hy) * (M.fix ? 0 : 1) + (dead ? .5 : 0), c = Math.cos(a), s = Math.sin(a), T = { u: B.u, f: V.norm(V.add(V.mul(B.f, c), B.r, -s)), r: V.norm(V.add(V.mul(B.r, c), B.f, s)) }, R = at3(p, B, ...A.ring); if (dead) R[1] -= .25; if (M.t) L.push([M.t, M4.basis(R, T.r, T.u, T.f), tint]); const el = dead ? .05 : M.fix ? lerp(.02, 1.50, smooth(0, 1, t.dep)) : M.vert ? 0 : lerp(.1, clamp(t.el, M.lo ?? 0, 1.35), t.dep), ce = Math.cos(el), se = Math.sin(el), Q = { r: T.r, f: V.add(V.mul(T.f, ce), T.u, se), u: V.add(V.mul(T.u, ce), T.f, -se) }, K = at3(R, T, ...(A.arm || [0, 0, 0]));
  if (M.a) L.push([M.a, M4.basis(K, Q.r, Q.u, Q.f), tint]); const n = P.unit === t && !P.dead ? P.load[A.mis] : t.mag ?? A.mag; if (M.rail && !dead) M.rail.slice(0, Math.floor(n || 0)).forEach(q => L.push([W.meshes[A.mis], M4.basis(at3(K, Q, ...q), Q.r, Q.u, Q.f, .72), tint])); if (M.d && !dead) { const w = axes(t.spin * 2.4, 0); L.push([M.d, M4.basis(M.fixD ? at3(p, B, ...M.fixD) : at3(R, T, ...M.dp), w.r, w.u, w.f), tint]); } return L;
}
const AD_C = [.43, .42, .29], AD_C2 = [.34, .35, .235], AD_S = [.60, .53, .38], AD_S2 = [.50, .44, .31];
function adTrack(m, L, X, c, c2, H = 1.7) { // شنی‌دار: زنجیر، چرخ‌ها، بدنه
  const K = [.10, .095, .09], n = Math.round(L / 1.15), zs = Array.from({ length: n }, (_, i) => lerp(-L / 2 + .9, L / 2 - .9, i / (n - 1))); for (const s of [1, -1]) { m.as(MAT.plain); const x = s * (X - .26); m.box(x, .02, 0, .5, .1, L - 1.6, K).box(x, .92, 0, .5, .09, L - .7, K); for (const z of [-1, 1]) m.beam([x, .97, z * (L / 2 - .35)], [x, .62, z * (L / 2 - .02)], .30, K).beam([x, .62, z * (L / 2 - .02)], [x, .1, z * (L / 2 - .85)], .30, K); for (const z of zs) m.rod(x, .40, z, .36, .42, [.07, .07, .07], 14).as(MAT.paint).rod(x + s * .02, .40, z, .24, .45, c2, 12).as(MAT.plain); for (const z of [-1, 1]) m.as(MAT.metal).rod(x, .62, z * (L / 2 - .32), .28, .44, [.2, .19, .17], 12).as(MAT.plain); }
  m.as(MAT.paint); const S = (z, y0, y1, w) => ({ c: [0, (y0 + y1) / 2, z], a: [w, 0, 0], b: [0, (y1 - y0) / 2, 0], e: .22 }), h = L / 2; loft(m, [S(-h - .15, .75, 1.0, X - .55), S(-h + .9, .5, H - .15, X - .5), S(-h + 1.5, .45, H, X - .5), S(h - .3, .45, H, X - .5), S(h, .6, H - .1, X - .5)], c, 20); for (const s of [1, -1]) { m.box(s * (X - .26), 1.02, 0, .56, .07, L - .2, c2); m.box(s * (X - .3), 1.09, h - 1.6, .4, .34, 1.5, c).box(s * (X - .3), 1.09, -.2, .4, .28, 1.1, c2); m.box(s * (X - .6), .95, -h + .02, .22, .18, .1, HEAD); } m.as(MAT.plain); for (let i = 0; i < 6; i++) m.box(0, H + .005, h - .7 - i * .14, X * 1.1, .02, .06, K); return m.as(MAT.paint);
}
function adTruck(m, L, ax, c, c2, X = 1.45) { // کامیون نظامی: کابین، شاسی، چرخ‌ها
  const f = -L / 2; m.as(MAT.paint).box(0, .95, .3, 1.5, .4, L - 1, c2).box(0, 1.35, 1.6, X * 2, .28, L - 3.6, c); loft(m, [[f, .8, .55, X - .15], [f + .25, 1.3, 1.0, X], [f + 2.4, 1.38, 1.1, X], [f + 2.7, 1.3, .98, X - .05]].map(([z, y, h, w]) => ({ c: [0, y + .55, z], a: [w, 0, 0], b: [0, h, 0], e: .3 })), c, 24); m.as(MAT.glass).box(0, 1.98, f + .10, X * 1.66, .62, .16, [.06, .08, .09]); for (const s of [1, -1]) m.box(s * (X + .005), 1.98, f + 1.2, .05, .58, 1.2, [.06, .08, .09]).as(MAT.paint).box(s * (X - .3), 1.0, f - .02, .34, .2, .1, HEAD).box(s * (X - .15), .72, 1.1, .5, .6, 1.8, c2).as(MAT.glass); m.as(MAT.paint).box(0, .7, f + .05, X * 1.9, .3, .3, c2); wheels(m, [-X + .22, X - .22], ax, .62, .44); return m.as(MAT.paint);
}
const adTube = (m, x, y, z0, z1, r, c, n = 14) => { loft(m, [[z0, r * .9], [z0 - .06, r], [z1 + .06, r], [z1, r * .9]].map(([z, q]) => ({ c: [x, y, z], a: [q, 0, 0], b: [0, q, 0] })), c, n); return m; };
function buildDefence() {
  const O = {}, up = o => { for (const k of ['h', 't', 'a', 'd']) if (o[k]) o[k] = upload(o[k]); return o; }, N = () => new Mesh(MAT.paint), INKY = [.05, .055, .06];
  { // اس-۳۰۰: چهار لولهٔ بلند که در حالت آماده عمودی می‌ایستند
    const h = adTruck(N(), 13, [-4.9, -3.2, 2.9, 4.6], AD_C, AD_C2, 1.55); for (const s of [1, -1]) { h.box(s * 1.75, .9, 5.4, .7, .3, .4, STEEL).box(s * 2.0, 0, 5.4, .6, 1, .6, STEEL).box(s * 1.75, .9, -2.0, .7, .3, .4, STEEL).box(s * 2.0, 0, -2.0, .6, 1, .6, STEEL); } h.box(0, 1.6, -2.5, 2.7, 1.2, 1.2, AD_C2).box(0, 1.6, 6.1, 1.8, .7, .5, AD_C2); h.as(MAT.metal).beam([1.1, 2.6, -2.5], [1.1, 5.2, -2.5], .05, STEEL);
    const a = N(); for (const x of [-.52, .52]) for (const y of [.62, 1.62]) { adTube(a, x, y, .3, -7.7, .48, AD_C, 18); for (const z of [-.8, -3.4, -6.2]) adTube(a, x, y, z, z - .28, .52, AD_C2, 18); adTube(a, x, y, -7.65, -7.78, .44, [.70, .68, .60], 18); } a.box(0, -.05, -3.4, 1.4, .2, 7, AD_C2).box(0, .1, -3.4, .22, 1.9, .3, STEEL).box(0, .1, -.6, .22, 1.9, .3, STEEL).box(0, .1, -6, .22, 1.9, .3, STEEL); O.s300 = up({ h, a, fix: true });
  }
  { // سوم خرداد: شنی‌دار با سه موشک روی ریل
    const h = adTrack(N(), 8.6, 1.62, AD_S, AD_S2), t = N(); loft(t, [[0, 1.35, 2.1], [.5, 1.32, 2.0], [.95, 1.05, 1.6], [1.05, .9, 1.4]].map(([y, a, b]) => ({ c: [0, y, .2], a: [a, 0, 0], b: [0, 0, b], e: .4 })), AD_S, 24); loft(t, [[-1.4, .55, .5], [-1.9, .62, .55], [-2.5, .58, .5], [-2.85, .36, .32], [-3.0, .1, .1]].map(([z, a, b]) => ({ c: [0, .62, z], a: [a, 0, 0], b: [0, b, 0] })), [.68, .66, .58], 20); for (const s of [1, -1]) t.box(s * .9, .9, 1, .16, .7, .8, AD_S2).box(s * 1.2, .3, .9, .3, .5, 1.2, AD_S2); t.box(-.9, 1.0, -.9, .3, .4, .4, AD_S2).as(MAT.glass).box(-.9, 1.1, -1.12, .2, .2, .04, INKY).as(MAT.metal).beam([1, 1, 1.4], [1, 3.4, 1.5], .03, INKY);
    const a = N().box(0, -.12, -.6, 2.3, .16, .4, AD_S2).box(0, -.12, 1.2, 2.3, .16, .4, AD_S2); for (const x of [-.95, 0, .95]) a.box(x, .0, .2, .16, .22, 5, AD_S2); O.buk = up({ h, t, a, rail: [[0, .62, -.3], [-.95, .62, -.3], [.95, .62, -.3]], lo: .1 });
  }
  { // تور: برجک جعبه‌ای، رادار تخت جلو، آنتن گردان پشت، پرتاب عمودی
    const h = adTrack(N(), 7.6, 1.65, AD_C, AD_C2), t = N(); loft(t, [[0, 1.3, 1.95], [.3, 1.36, 2.0], [1.35, 1.3, 1.9], [1.5, 1.15, 1.75]].map(([y, a, b]) => ({ c: [0, y, 0], a: [a, 0, 0], b: [0, 0, b], e: .2 })), AD_C, 24); for (const x of [-.32, .32]) for (let i = 0; i < 4; i++) t.box(x, 1.5, -.85 + i * .55, .5, .05, .46, AD_C2).box(x, 1.55, -.85 + i * .55, .34, .02, .3, INKY); t.beam([0, .6, -1.8], [0, 1.3, -2.2], .3, STEEL); loft(t, [[-2.05, .62, .55], [-2.15, .72, .65], [-2.3, .72, .65], [-2.36, .6, .54]].map(([z, a, b]) => ({ c: [0, 1.35, z], a: [a, 0, 0], b: [0, b, 0], e: .5 })), [.62, .60, .52], 22); t.beam([0, 1.4, 1.55], [0, 2.2, 1.55], .16, STEEL).box(.95, 1.5, -1.3, .3, .35, .4, AD_C2).as(MAT.glass).box(.95, 1.58, -1.52, .2, .18, .03, INKY);
    const d = N(); d.box(0, -.05, 0, .2, .3, .2, STEEL); for (let i = -4; i <= 4; i++) d.box(i * .22, .1 + Math.abs(i) * .0, .10 + i * i * .012, .2, .62, .06, [.5, .5, .42]); d.beam([-1, .72, .3], [1, .72, .3], .06, STEEL); O.tor = up({ h, t, d, dp: [0, 2.3, 1.55], vert: true });
  }
  { // حرارتی: خودروی سبک چهارچرخ با برجک لوله‌ای
    const h = N(), X = 1.12; loft(h, [[-2.9, .85, .35, X - .1], [-2.7, .98, .5, X], [-1.25, 1.02, .55, X], [-1.0, 1.35, .9, X], [.55, 1.35, .9, X], [.75, 1.1, .62, X], [2.8, 1.1, .6, X], [2.95, 1.0, .5, X - .1]].map(([z, y, b, w]) => ({ c: [0, y, z], a: [w, 0, 0], b: [0, b, 0], e: .25 })), AD_S, 24); h.as(MAT.glass).box(0, 1.65, -1.12, 1.75, .45, .16, INKY); for (const s of [1, -1]) h.box(s * (X + .005), 1.65, -.3, .04, .42, 1.2, INKY).as(MAT.paint).box(s * .75, .95, -2.92, .24, .2, .08, HEAD).as(MAT.glass); h.as(MAT.paint).box(0, .55, -2.95, 2.1, .25, .2, AD_S2).box(0, 1.72, 1.8, 2, .06, 2, AD_S2); wheels(h, [-1.0, 1.0], [-1.95, 1.95], .52, .36);
    const t = N(); loft(t, [[0, .55, .55], [.35, .5, .5], [.55, .3, .35]].map(([y, a, b]) => ({ c: [0, y, 0], a: [a, 0, 0], b: [0, 0, b] })), AD_S, 18); for (const s of [1, -1]) t.box(s * .34, .4, 0, .12, .6, .4, AD_S2); const a = N(); a.box(0, -.14, .1, .5, .32, .8, AD_S).as(MAT.glass).box(0, -.06, -.32, .28, .18, .04, [.12, .08, .2]).as(MAT.paint); for (const s of [1, -1]) for (const y of [-.2, .06, .32]) { adTube(a, s * .58, y, .85, -1.0, .115, [.30, .32, .22], 12); adTube(a, s * .58, y, -.98, -1.03, .1, [.65, .63, .55], 12); } O.heat = up({ h, t, a, lo: .05 });
  }
  { // شیلکا: چهار لولهٔ کنار هم و بشقاب رادار پشت برجک
    const h = adTrack(N(), 6.6, 1.55, AD_C, AD_C2, 1.6), t = N(); loft(t, [[0, 1.42, 1.75], [.45, 1.40, 1.7], [.85, 1.12, 1.4], [.92, 1.0, 1.25]].map(([y, a, b]) => ({ c: [0, y, .1], a: [a, 0, 0], b: [0, 0, b], e: .45 })), AD_C, 24); t.cyl(-.55, .92, .4, .36, .1, AD_C2, .33, 16).box(.6, .92, .3, .5, .1, .6, AD_C2).beam([0, .8, 1.3], [0, 1.6, 1.55], .16, STEEL); loft(t, [[1.45, .10], [1.38, .34], [1.26, .55], [1.18, .62]].map(([z, r]) => ({ c: [0, 1.75, z], a: [r, 0, 0], b: [0, r, 0] })), [.58, .57, .48], 20, false); loft(t, [[1.17, .62], [1.25, .55], [1.37, .34], [1.44, .05]].map(([z, r]) => ({ c: [0, 1.75, z], a: [-r, 0, 0], b: [0, r, 0] })), [.5, .5, .42], 20, false); t.beam([0, 1.75, 1.3], [0, 1.75, .85], .05, STEEL);
    const a = N(); a.box(0, -.28, .1, 1.05, .56, .9, AD_C2); a.as(MAT.metal); for (const x of [-.32, .32]) for (const y of [-.12, .12]) { adTube(a, x, y, -.3, -1.0, .075, [.2, .2, .19], 10); adTube(a, x, y, -.9, -2.5, .035, [.12, .12, .12], 8); adTube(a, x, y, -2.4, -2.62, .055, [.1, .1, .1], 8); } O.shilka = up({ h, t, a, lo: 0 });
  }
  { // پانتسیر: کامیون با دو توپ و دوازده لولهٔ موشک
    const h = adTruck(N(), 10.6, [-3.9, -2.2, 1.9, 3.5], AD_S, AD_S2, 1.42); h.box(0, 1.6, -1.6, 2.6, 1.0, 1.4, AD_S2).box(0, 1.6, 2.2, 2.4, .4, 2.6, AD_S2); const t = N(); loft(t, [[0, .85, 1.0], [.3, .95, 1.1], [1.3, .8, .95], [1.6, .6, .7]].map(([y, a, b]) => ({ c: [0, y, 0], a: [a, 0, 0], b: [0, 0, b], e: .35 })), AD_S, 22); loft(t, [[-.95, .42, .5], [-1.05, .5, .58], [-1.25, .5, .58], [-1.32, .4, .48]].map(([z, a, b]) => ({ c: [0, .95, z], a: [a, 0, 0], b: [0, b, 0], e: .6 })), [.66, .63, .54], 20); t.beam([0, 1.5, .5], [0, 2.1, .6], .16, STEEL);
    const a = N(); for (const s of [1, -1]) { a.beam([s * .7, 0, 0], [s * 1.2, 0, 0], .3, AD_S2); a.as(MAT.metal); adTube(a, s * 1.12, -.12, .5, -.5, .13, [.2, .2, .19], 10); adTube(a, s * 1.12, -.12, -.4, -2.6, .05, [.12, .12, .12], 8); adTube(a, s * 1.12, -.12, -2.45, -2.75, .08, [.1, .1, .1], 8); a.as(MAT.paint); for (let i = 0; i < 2; i++) for (let j = 0; j < 3; j++) { const x = s * (1.42 + i * .25), y = -.05 + j * .25; adTube(a, x, y, 1.3, -1.5, .115, [.40, .40, .28], 12); adTube(a, x, y, -1.48, -1.53, .1, [.7, .68, .6], 12); } a.box(s * 1.55, .0, .0, .62, .6, .2, AD_S2); }
    const d = N().box(0, 0, 0, 1.5, .55, .22, [.62, .60, .52]).box(0, .1, .16, 1.2, .35, .2, AD_S2); O.pants = up({ h, t, a, d, dp: [0, 2.1, .6], lo: 0 });
  }
  { // باور-۳۷۳: چهار جعبهٔ چهارگوش که مثل اس-۳۰۰ عمودی می‌ایستند
    const h = adTruck(N(), 13.4, [-5.1, -3.5, 1.6, 3.2, 4.8], AD_S, AD_S2, 1.55); for (const s of [1, -1]) for (const z of [-1.8, 5.8]) h.box(s * 1.75, .9, z, .7, .3, .4, STEEL).box(s * 2.0, 0, z, .6, 1, .6, STEEL); h.box(0, 1.6, -2.5, 2.8, 1.5, 1.3, AD_S2).box(0, 3.1, -2.5, 1.4, .3, .8, AD_S).box(0, 1.6, 6.3, 2.2, .8, .5, AD_S2);
    const a = N(); for (const x of [-.72, .72]) for (const y of [.72, 2.06]) { a.box(x, y - .62, -3.7, 1.28, 1.24, 7.4, AD_S); for (const z of [-.3, -2.2, -4.2, -6.2, -7.25]) a.box(x, y - .66, z, 1.36, 1.32, .16, AD_S2); a.box(x, y - .55, -7.42, 1.1, 1.1, .08, [.36, .30, .22]).box(x, y - .5, .04, 1, 1, .1, AD_S2); } a.box(0, -.12, -3.4, 1.8, .2, 6.6, AD_S2); O.bavar = up({ h, a, fix: true });
  }
  { // اس-۲۰۰: سکوی ثابت گردان با یک موشک غول‌پیکر روی ریل
    const h = N(); h.as(MAT.concrete).cyl(0, 0, 0, 4.4, .35, CONC2, 4.3, 28).as(MAT.paint).cyl(0, .35, 0, 2.5, .5, AD_C2, 2.3, 24); for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283, c = Math.cos(a), s = Math.sin(a); h.beam([c * 2, .6, s * 2], [c * 3.9, .42, s * 3.9], .34, AD_C); h.cyl(c * 3.9, .35, s * 3.9, .4, .16, STEEL, .4, 12); } h.box(5.6, 0, 1.5, 1.6, 1.7, 2.4, AD_C).box(5.6, 1.7, 1.5, 1.3, .2, 2, AD_C2);
    const t = N(); t.cyl(0, 0, 0, 1.9, .4, AD_C, 1.8, 24).box(0, .3, 2.0, 2.2, .9, 1.4, AD_C2); for (const s of [1, -1]) t.beam([s * .85, .3, 1.5], [s * .85, 1.75, .9], .3, AD_C).beam([s * .85, .3, -.6], [s * .85, 1.75, .9], .3, AD_C); const a = N(); for (const s of [1, -1]) { a.beam([s * .42, 0, 2.8], [s * .42, 0, -4.4], .26, AD_C); for (let i = 0; i < 6; i++) a.beam([s * .42, 0, 2.4 - i * 1.2], [-s * .42, 0, 1.2 - i * 1.2], .1, AD_C2); } a.beam([-1, 0, 0], [1, 0, 0], .36, AD_C2).box(0, .1, 2.5, .7, .5, .3, AD_C2).box(0, .1, -3.4, .4, .32, .3, AD_C2); O.s200 = up({ h, t, a, rail: [[0, .78, -1]], lo: .35 });
  }
  { // هاوک: سه‌پایهٔ یدک‌کش با سه موشک سفید
    const h = N(); h.box(0, .55, 0, 1.5, .3, 3.2, AD_C).beam([0, .7, -1.5], [0, .55, -3.6], .22, AD_C2); wheels(h, [-1.15, 1.15], [.3], .52, .32); h.as(MAT.paint); for (const [x, z] of [[1.7, 1.9], [-1.7, 1.9], [0, -3.4]]) h.beam([x * .4, .7, z * .5], [x, .25, z], .16, STEEL).cyl(x, 0, z, .36, .16, STEEL, .36, 12); h.cyl(0, .85, 0, .75, .35, AD_C2, .7, 20);
    const t = N(); t.cyl(0, 0, 0, .7, .3, AD_C, .65, 20).box(.62, .1, 0, .2, 1.15, .9, AD_C).box(-.62, .1, 0, .2, 1.15, .9, AD_C).box(0, .2, .9, .9, .5, .6, AD_C2); const a = N(); a.beam([-1.15, 0, 0], [1.15, 0, 0], .26, AD_C2); for (const x of [-1.0, 0, 1.0]) a.box(x, x ? .02 : .34, -.2, .14, .18, 3.2, AD_C).box(x, .0, .2, .12, x ? .1 : .4, .3, AD_C2); O.hawk = up({ h, t, a, rail: [[0, .82, -.3], [-1, .5, -.3], [1, .5, -.3]], lo: .15 });
  }
  { // ۹ دی: کامیون سبک با چهار جعبهٔ شیب‌دار گردان
    const h = adTruck(N(), 8.8, [-3.0, 1.5, 3.0], AD_S, AD_S2, 1.36), t = N(); t.cyl(0, 0, 0, .95, .3, AD_S2, .9, 20).box(.75, .2, .5, .2, 1.0, 1.0, AD_S).box(-.75, .2, .5, .2, 1.0, 1.0, AD_S).box(0, .3, -.9, .5, .5, .4, AD_S2).as(MAT.glass).box(0, .42, -1.12, .3, .22, .04, INKY); const a = N(); for (const x of [-.98, -.33, .33, .98]) { a.box(x, 0, -.9, .6, .66, 4.4, AD_S); for (const z of [1.1, -.6, -2.2, -3.0]) a.box(x, -.03, z, .64, .72, .1, AD_S2); a.box(x, .06, -3.12, .48, .54, .05, [.62, .58, .48]); } a.box(0, -.14, -.6, 2.5, .16, 2.6, AD_S2); O.dey = up({ h, t, a, lo: .3 });
  }
  { // تونگوسکا: شنی‌دار با دو جفت لوله و هشت موشک
    const h = adTrack(N(), 7.6, 1.66, AD_C, AD_C2), t = N(); loft(t, [[0, 1.15, 1.9], [.4, 1.2, 1.95], [1.15, 1.0, 1.6], [1.3, .8, 1.35]].map(([y, a, b]) => ({ c: [0, y, .1], a: [a, 0, 0], b: [0, 0, b], e: .35 })), AD_C, 24); loft(t, [[-1.75, .42, .42], [-1.85, .52, .52], [-2.05, .52, .52], [-2.12, .4, .4]].map(([z, a, b]) => ({ c: [0, .85, z], a: [a, 0, 0], b: [0, b, 0] })), [.62, .60, .52], 20); t.beam([0, 1.2, 1.4], [0, 1.95, 1.5], .16, STEEL);
    const a = N(); for (const s of [1, -1]) { a.box(s * 1.42, -.24, .2, .46, .5, 1.5, AD_C2); a.as(MAT.metal); for (const y of [-.1, .12]) { adTube(a, s * 1.42, y, -.4, -1.2, .08, [.2, .2, .19], 10); adTube(a, s * 1.42, y, -1.1, -2.9, .042, [.12, .12, .12], 8); adTube(a, s * 1.42, y, -2.75, -3.02, .065, [.1, .1, .1], 8); } a.as(MAT.paint); for (const x of [1.78, 2.04]) for (const y of [-.42, -.16]) { adTube(a, s * x, y, 1.2, -1.4, .115, AD_C, 12); adTube(a, s * x, y, -1.38, -1.43, .1, [.7, .68, .6], 12); } a.box(s * 1.8, -.3, .1, .6, .12, .3, AD_C2); } const d = N(); d.box(0, -.05, 0, .2, .3, .2, STEEL).box(0, .15, 0, 1.9, .5, .14, [.5, .5, .42]).box(0, .2, .1, 1.5, .36, .12, AD_C2); O.tung = up({ h, t, a, d, dp: [0, 2.05, 1.5], lo: 0 });
  }
  { // مصباح: هشت لولهٔ ۲۳ میلی‌متری روی کامیون
    const h = adTruck(N(), 8.8, [-3.0, 1.5, 3.0], AD_C, AD_C2, 1.36); for (const s of [1, -1]) h.box(s * 1.32, 1.6, 2, .08, .5, 4.2, AD_C2); const t = N(); t.cyl(0, 0, 0, .95, .3, AD_C2, .9, 20); for (const s of [1, -1]) t.box(s * 1.0, .2, .1, .14, 1.25, 1.0, AD_C); t.box(0, .3, 1.0, 1.0, .5, .5, AD_C2).beam([.0, .8, 1.1], [0, 1.9, 1.1], .1, STEEL).box(0, 1.8, 1.05, .5, .34, .3, AD_C2);
    const a = N(); a.box(0, -.42, .3, 1.8, .84, .7, AD_C2); for (const s of [1, -1]) a.box(s * .55, -.36, .9, .7, .7, .5, AD_C); a.as(MAT.metal); for (const x of [-.72, -.26, .26, .72]) for (const y of [-.2, .2]) { adTube(a, x, y, .1, -.8, .07, [.2, .2, .19], 10); adTube(a, x, y, -.7, -2.3, .036, [.12, .12, .12], 8); adTube(a, x, y, -2.2, -2.45, .06, [.1, .1, .1], 8); } O.mesbah = up({ h, t, a, lo: 0 });
  }
  { // توپ سنگین ۵۷ میلی‌متری: برجک باز بزرگ با دو لولهٔ بلند
    const h = adTrack(N(), 6.9, 1.62, AD_S, AD_S2, 1.5), t = N(); for (const s of [1, -1]) t.box(s * 1.3, 0, .1, .12, 1.05, 3.4, AD_S).box(s * .85, 0, -1.6, 1.0, .95, .12, AD_S); t.box(0, 0, 1.8, 2.7, .95, .12, AD_S).box(0, -.02, .1, 2.6, .08, 3.4, AD_S2).box(.8, .1, .9, .5, .6, .5, AD_S2).box(-.8, .1, .9, .5, .6, .5, AD_S2).box(0, 0, 2.15, 1.8, .7, .6, AD_S2);
    const a = N(); a.box(0, -.3, .3, 1.3, .6, 1.3, AD_S2); a.as(MAT.metal); for (const x of [-.34, .34]) { adTube(a, x, 0, -.3, -1.7, .13, [.24, .24, .2], 12); adTube(a, x, 0, -1.6, -4.5, .07, [.18, .18, .16], 12); adTube(a, x, 0, -4.4, -4.85, .13, [.12, .12, .12], 12); } O.z57 = up({ h, t, a, lo: 0 });
  }
  W.ad = O; Object.assign(W.meshes, { samV: upload(buildMissile([.78, .78, .74], 10.4, .42)), samB: upload(buildMissile([.80, .74, .60], 7, .27)), samH: upload(buildMissile([.88, .87, .82], 5, .19)), samD: upload(buildMissile([.66, .60, .46], 4, .14)), samX: upload(buildMissile([.72, .72, .66], 7.4, .30)), samL: upload(buildMissile([.85, .82, .74], 6.2, .20)), samS: upload(buildMissile([.80, .80, .74], 3.2, .12)), samI: upload(buildMissile([.45, .47, .38], 2.2, .08)) }); W.meshes.samM = W.meshes.samL;
}
