'use strict';
/* منطق بازی. هر دو طرف از یک مدل پرواز، سلاح و خلبان خودکار استفاده می‌کنند؛ P واحدی است که بازیکن هدایتش می‌کند. */
const DIFF = { easy: { name: 'آسان', dmg: .45, see: .8, turn: .75, n: 1, notch: 27, mem: 1.9, chaff: .55, re: 1 }, normal: { name: 'عادی', dmg: .75, see: 1.1, turn: 1, n: 2, notch: 20, mem: 2.7, chaff: .42, re: .55 }, hard: { name: 'سخت', dmg: 1.2, see: 1.35, turn: 1.25, n: 3, notch: 16, mem: 3.4, chaff: .34, re: .4 } };
// موج‌های حمله در تیم ایران؛ عددها شمارهٔ جت در PLANES هستند
const RAIDS = { easy: [[0, 6, 12], [9, 4, 7], [1, 8, 3]], normal: [[0, 6, 5, 4, 12], [1, 2, 7, 10, 16], [9, 2, 3, 8, 14], [0, 1, 3, 11, 4, 15]], hard: [[0, 9, 2, 6, 5, 12], [1, 7, 3, 4, 10, 16, 14], [0, 1, 2, 3, 8, 6, 15], [1, 9, 11, 3, 3, 8, 5, 16, 15]] };
const SPAWN = [0, 950, 10600];
const G = { mode: 'menu', side: 'us', cut: true, kcam: true, blur: 'low', order: 'follow', time: 'dawn', diff: 'normal', invert: false, ctl: 'aim', sens: 1, map: 'fixed', clouds: 'few', look: 'film', res: 'auto', t: 0, score: 0, cam: 0, shake: 0, msgs: [], stats: {}, ring: [0, 950, 7600], repl: [], stock: {} };
const IN = { keys: new Set(), mx: 0, my: 0, gun: false };
let crafts = [], bullets = [], shots = [], flares = [], fires = [], debris = [], craters = [], P = null;
const roster = () => TEAM[G.side], plane = () => P.spec, D = () => DIFF[G.diff], other = t => t === 'us' ? 'ir' : 'us';
const say = (text, kind = '') => { G.msgs.push({ text, kind, t: 4 }); if (G.msgs.length > 4) G.msgs.shift(); };

function newCraft(spec, team, pos, yaw, o = {}) {
  const c = { kind: 'air', spec, team, name: spec.name, pos: pos.slice(), yaw, pitch: 0, bank: 0, thr: .7, speed: (spec.vmax || 0) * .75, alive: true, hp: spec.hp, max: spec.hp, load: { ...spec.load }, flares: spec.ground ? 0 : 24, safe: 0, half: [6, 3, 6], t: 0, agl: 500,
    dead: 0, gunCd: 0, wpCd: 0, flareCd: 0, lockT: 0, target: null, gear: 0, gearDown: false, bay: 0, rollIn: 0, pitchIn: 0, yawIn: 0, ...o };
  c.ax = axes(yaw, 0, 0); c.vel = V.mul(c.ax.f, c.speed); c.weapon = secondary(c)[0] || 'gun'; return c;
}
const secondary = (c = P) => Object.keys(c.load).filter(k => k !== 'gun');
// اولین سلاحی که هم مهمات دارد هم هدف
const firstWeapon = () => secondary().find(k => P.load[k] && allTargets().some(t => WEAPONS[k].kinds.includes(t.kind))) || secondary()[0] || 'gun';
const objectives = () => W.targets.filter(t => t.kind === 'bld' || t.kind === 'hall');
const inPlay = t => !G.story || !G.story.only || G.story.only.includes(t); // مرحله‌ای که فقط چند هدف زمینی دارد
const allTargets = () => (G.side === 'us' ? W.targets.filter(t => t.alive && inPlay(t)) : []).concat(crafts.filter(c => c.team !== G.side && known(c)));
const units = kind => W.targets.filter(t => t.kind === kind && t.alive);
const radarNet = () => .5 + .5 * units('radar').length / 3;

function startMission(i) {
  resetTargets(); wrecks = []; resetPeople(); kc = null; G.kp = null; PT.list = []; bullets = []; shots = []; flares = []; fires = []; debris = []; craters = [];
  const us = G.side === 'us', z = -3200;
  Object.assign(G, { mode: 'fly', t: 0, score: 0, msgs: [], wave: 0, waves: us ? 3 : RAIDS[G.diff].length, waveT: us ? 40 : 6, ringCd: 0, shake: 0, stats: { kills: 0, lost: 0, hits: 0, shots: 0 }, egress: false, flash: 0, order: 'follow', swCd: 0, repl: [], stock: {}, warn: 1e9, seen: 0, down: 0,
    ring: us ? [0, 950, 7600] : [0, Math.max(950, groundAt(0, z) + 420), z] });
  for (const s of roster()) if (!s.ground) G.stock[s.id] = 1;
  deploy(i);
  say(us ? 'به منطقه نزدیک شو. اول رادارها را بزن تا پدافند کور شود.' : 'مهاجم‌ها از جنوب می‌آیند. پیش از رسیدن به تأسیسات رهگیری کن.');
}
// چیدن واحدها سر جای شروع؛ بعد از کات‌سین هم یک بار دیگر صدا زده می‌شود
function deploy(i) {
  const s = roster()[i] || roster()[0]; crafts = []; G.swCd = 0;
  if (G.side === 'us') { crafts = PLANES.map((p, k) => { const d = k === i ? [0, 0, 0] : [[-52, 5, -20], [56, 8, -10], [112, 14, 20], [-108, 12, 20], [168, 18, 30], [-164, 16, 30], [224, 20, 50], [-220, 18, 50], [4, 46, 120], [280, 22, 60], [-276, 20, 60], [0, -30, 170], [-420, -60, -2600], [420, -90, -2900], [-330, 40, -900], [330, 30, 90], [-330, 26, 90]][k]; return newCraft(p, 'us', V.add(SPAWN, d), 0, { safe: 4 }); }); }
  else crafts = IRAN.filter(p => !p.ground).map((p, k) => newCraft(p, 'ir', p.slow ? [k * 130 - 1500, 900 + k * 20, 900] : [k * 160 - 480, 1050 + k * 30, -1500], Math.PI, { safe: 2 }));
  P = null; take(s.ground ? seat(s) : crafts.find(c => c.spec === s)); G.flash = 0;
}
// نشستن پشت یک سایت پدافند. هر سایت مهمات خودش را نگه می‌دارد.
function seat(s) {
  s = s.base || s; const L = seatsOf(s.id); if (!L.length) return null; const t = L[(L.indexOf(P && P.unit) + 1) % L.length];
  if (!t.seat) { const A = adOf(t); s = { ...s, base: s, hp: A.hp, mag: A.mag || 0, gun: A.gun, cam: s.cam * (A.gun ? 1 : .85), load: { ...(A.mis ? { [A.mis]: A.mag } : {}), ...(A.gun ? { gun: 600 } : {}) } }; } if (!t.seat) t.seat = newCraft(s, 'ir', [t.pos[0], groundAt(t.pos[0], t.pos[2]) + 7, t.pos[2]], Math.PI, { unit: t, name: t.name });
  t.seat.max = t.max; t.seat.hp = t.hp; return t.seat;
}
function take(u) {
  if (P && P.alive && P !== u) { P.job = ''; P.thinkT = 0; P.away = 0; P.want = P.speed; }
  P = u; G.page = !!u.spec.uav; u.dead = 0; u.safe = Math.max(u.safe, u.unit ? 0 : 1.2); G.flash = .8; G.swCd = .8; u.weapon = firstWeapon(); u.target = null; u.stt = null; if (u.unit) { u.yaw = Math.PI; u.pitch = .25; u.ax = axes(u.yaw, u.pitch); }
  camF = u.ax.f; camU = [0, 1, 0]; setAim(u.ax.f); AIM.seat = 9; pickTarget();
}
function switchPlane(i) {
  const s = roster()[i]; if (!s || G.mode !== 'fly' || G.swCd > 0) return; let u;
  if (s.ground) { u = seat(s); if (!u) return say(`${s.nick} دیگری باقی نمانده.`, 'bad'); if (u === P) return; }
  else { u = crafts.find(c => c.team === G.side && c.spec === s); if (!u) return say(G.repl.some(r => r.spec === s) ? `${s.name} جایگزین در راه است.` : `${s.name} دیگری باقی نمانده.`, 'bad'); if (u === P) return; }
  take(u); if (cabOf() && CAB.on) { CAB.mx = W0 * .3; CAB.my = H0 * .5; } say(cabOf() && CAB.on ? `اتاقک ${u.unit.name}: روی هدف در صفحهٔ رادار کلیک کن تا قفل شود.` : inSight() ? `چشمی ${u.unit.name}. V: دید بیرون.` : s.ground ? `${u.unit.name} (${adOf(u.unit).d}). ${adOf(u.unit).spd ? 'W A S D: حرکت.' : ''} ${G.ctl === 'aim' ? 'ماوس' : 'کلیدهای جهت'}: چرخش برجک. X: هدف بعدی.` : `هدایت ${s.name} با توست.`); SND.beep(520, .1); SND.beep(780, .16);
}
function toggleOrder() {
  if (G.side !== 'us') return say('هم‌تیمی‌ها خودشان رهگیری می‌کنند.');
  G.order = G.order === 'follow' ? 'free' : 'follow'; for (const c of crafts) c.thinkT = 0;
  say(G.order === 'free' ? 'اسکادران: حملهٔ آزاد. هر جت سراغ هدف خودش می‌رود.' : 'اسکادران: همراه من در آرایش.', 'good'); SND.beep(620, .08); SND.beep(930, .12);
}
function pickTarget(next) {
  const kinds = P.weapon === 'gun' ? ['air'] : WEAPONS[P.weapon].kinds, f = mouseAim() ? aimDir() : P.ax.f;
  const c = allTargets().filter(t => kinds.includes(t.kind)).map(t => {
    const d = V.sub(t.pos, P.pos), l = V.len(d), a = Math.acos(clamp(V.dot(d, f) / l, -1, 1));
    return { t, s: a * (P.unit ? .5 : 1.6) + l / (P.unit ? 2500 : 5000) + (t.kind === 'aaa' ? .6 : 0) }; // توپ‌ها اولویت آخرند
  }).sort((a, b) => a.s - b.s);
  if (next && c.length > 1) { const i = c.findIndex(q => q.t === P.target); P.target = c[(i + 1) % c.length].t; } else P.target = c[0] ? c[0].t : null;
  P.lockT = 0; P.slew = 1.4;
}
// قفل هدفی که ماوس نشانش می‌دهد؛ زدن دوباره هدف بعدی را می‌گیرد. سلاح مناسب همان هدف هم خودش انتخاب می‌شود
function lockTarget() {
  const f = mouseAim() ? aimDir() : P.ax.f, c = allTargets().map(t => { const d = V.sub(t.pos, P.pos), l = V.len(d); return { t, s: Math.acos(clamp(V.dot(d, f) / l, -1, 1)) + l / 60000 - (t.kind === 'air' ? .12 : 0) + (Object.keys(P.load).some(k => P.load[k] >= 1 && (k === 'gun' ? t.kind === 'air' || t.kind === 'aaa' : WEAPONS[k].kinds.includes(t.kind))) ? 0 : 2) }; }).sort((a, b) => a.s - b.s); if (!c.length) return say('هدفی دیده نمی‌شود.');
  let i = 0; const soft = c[0].t === P.target && c[0].t.kind === 'air' && P.stt !== c[0].t && hasRadar(P); if (c[0].t === P.target && c.length > 1 && !soft) i = 1; if (!soft && G.lockT && G.t - G.lockT < 2.5 && c.length > 1) { G.lockI = (G.lockI + 1) % c.length; i = G.lockI; } G.lockT = G.t; G.lockI = i; const t = P.target = c[i].t; autoWeapon(t); P.lockT = 0; P.slew = 1.4; SND.beep(880, .06); if (t.kind === 'air' && (soft || !rdMode(P).multi || WEAPONS[P.weapon].guid === 'sarh')) rdLock(t, !radarGun(P));
}
function autoWeapon(t) {
  if (P.unit || P.weapon !== 'gun' && P.load[P.weapon] >= 1 && WEAPONS[P.weapon].kinds.includes(t.kind)) return; const s = secondary().filter(k => P.load[k] >= 1 && WEAPONS[k].kinds.includes(t.kind)), near = V.dist(t.pos, P.pos) < 3500;
  P.weapon = t.kind === 'air' ? near && s.find(k => WEAPONS[k].guid === 'ir') || s[0] || 'gun' : s.find(k => !WEAPONS[k].dumb) || s[0] || (P.load.gun ? 'gun' : secondary().find(k => WEAPONS[k].kinds.includes(t.kind)) || 'gun'); // سلاح و هدف همیشه باید با هم جور باشند
}
function flaps() { if (P.unit || P.dead) return; const o = P.flap || 0, max = P.speed > 235 ? 0 : P.speed > 165 ? .5 : 1; P.flap = o >= max ? 0 : o + .5; say(P.flap ? P.flap === 1 ? 'فلپ: فرود' : 'فلپ: نبرد' : max || o ? 'فلپ بسته شد.' : 'برای فلپ اول سرعت را کم کن.'); }
function airbrake() { if (P.unit || P.dead) return; P.brk = !P.brk; say(P.brk ? 'ترمز هوایی باز شد.' : 'ترمز هوایی بسته شد.'); }
// عوض کردن سلاح در arms.js است

// بمب: زمان سقوط و اینکه آیا هدایت بمب به هدف می‌رسد
const BG = GR, BA = 8;
function bombSolution(t, c = P) {
  const w = WEAPONS[c.weapon], g = BG * (w.glide || 1), vy = c.vel[1] - 5, TT = y => (vy + Math.sqrt(vy * vy + 2 * g * Math.max(c.pos[1] - y, 1))) / g; let y = t && !w.dumb ? t.pos[1] : groundAt(c.pos[0], c.pos[2]); if (w.dumb) for (let i = 0; i < 4; i++) { const q = TT(y); y = groundAt(c.pos[0] + c.vel[0] * q, c.pos[2] + c.vel[2] * q); }
  const h = Math.max(c.pos[1] - y, 1), T = TT(y), hit = [c.pos[0] + c.vel[0] * T, y, c.pos[2] + c.vel[2] * T];
  const off = t ? Math.hypot(t.pos[0] - hit[0], t.pos[2] - hit[2]) : 1e9;
  const d = t ? Math.hypot(t.pos[0] - c.pos[0], t.pos[2] - c.pos[2]) : 0, sp = Math.hypot(c.vel[0], c.vel[2]) || 1, on = t ? ((t.pos[0] - c.pos[0]) * c.vel[0] + (t.pos[2] - c.pos[2]) * c.vel[2]) / (d * sp || 1) : 0, rel = sp * T; // on: چقدر رو به هدف، rel: فاصلهٔ رهاسازی
  return { T, hit, off, on, rel, d, eta: (d - rel) / sp, ok: w.glide ? on > .6 && d < rel * 1.03 && d > 1200 : w.dumb ? off < 40 : off < Math.min(.5 * BA * T * T * .5, 900), high: h > (w.dumb ? 140 : 300) };
}
function fire() {
  if (P.dead || P.wpCd > 0) return; if (P.weapon === 'gun') { P.wpCd = .45; return say('برای این هدف موشک یا بمبی نمانده؛ با توپ بزن.', 'bad'); }
  const w = WEAPONS[P.weapon], t = P.target, no = s => { say(s, 'bad'); SND.beep(200, .2); }; P.wpCd = .45; if (P.unit && P.unit.dep < 1 && !adOf(P.unit).run) return no(Math.abs(P.unit.v0) > .3 ? 'اول بایست تا پرتابگر برپا شود.' : 'پرتابگر دارد برپا می‌شود.');
  if (!P.load[P.weapon]) return no(P.unit ? 'موشک بعدی دارد آماده می‌شود. می‌توانی با کلید ۸ سایت دیگری را بگیری.' : 'این مهمات تمام شده. سلاح یا هواپیما را عوض کن، یا از حلقهٔ سوخت‌گیری رد شو.');
  if (w.rocket) ; else if (w.dumb) { if (!P.bomb || !P.bomb.high) return no('برای رها کردن بمب بالاتر برو.'); }
  else if (w.fall) {
    if (!t) return no('هدفی برای این بمب نمانده.');
    const b = bombSolution(t); if (!b.high) return no('برای رها کردن بمب بالاتر برو.'); if (!b.ok) return no(b.on > .8 && b.eta > 0 ? `هنوز زود است. ${fa(b.eta)} ثانیهٔ دیگر.` : 'در مسیر رهاسازی نیستی. دور بزن و از دورتر بیا.');
  } else if (!t || !P.inEnv) return no(P.why ? P.why.includes('؛ Y') || P.why.includes(': X') ? P.why : `قفل ممکن نیست: ${P.why}` : 'اول روی هدف قفل کن.'); else if (P.dlz && V.dist(t.pos, P.pos) < P.dlz.min) return no('هدف زیادی نزدیک است.');
  G.stats.shots++; fireFrom(P); if (P.unit) adBlast(P.unit); P.heldK = P.weapon; P.wpCd = w.cd || (w.fall ? .5 : .7);
}
function explode(p, size, dirt) {
  const wet = onWater(p[0], p[2]) && p[1] < lake.y + 22; if (wet) splash(p, size * 1.2);
  const d = V.dist(p, P.pos); SND.boom(G.mode === 'cine' ? V.dist(p, camP) : d, size, { p, wet }); G.shake = Math.max(G.shake, clamp(size / 30, .2, 1.6) / (1 + d / 260));
  const n = Math.min(26, 8 + size / 3 | 0), q = size;
  G.boom = { p: p.slice(), q, t: G.t };
  if (q > 14 && !wet && p[1] - groundAt(p[0], p[2]) < q) for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283 + rnd(.3), s = q * rnd(1.6, 2.4); puff(V.add(p, [Math.cos(a) * q * .4, 1.5, Math.sin(a) * q * .4]), [Math.cos(a) * s, 1.5, Math.sin(a) * s], rnd(1.6, 2.8), q * .3, q * 1.3, [.62, .52, .40], { a: .6, drag: 1.6 }); } // حلقهٔ گرد و خاک موج انفجار
  const S = wet ? [.62, .68, .72] : dirt ? [.36, .28, .20] : [.175, .160, .148], hot = wet ? .8 : 1.35;
  puff(p, [0, 0, 0], .10, q * 1.6, q * 3, [1, .93, .78], { a: 1, fire: 1 }); // برق اول
  if (q > 12 && !wet) puff(p, [0, 0, 0], .34, q * 1.5, q * 15, [.8, .82, .85], { a: .20, kind: 2, drag: 0 }); // موج ضربه
  for (let i = 0; i < n; i++) { // گلولهٔ آتش که سرد می‌شود و خودش دود می‌شود
    const c = i < n * .4, v = [rnd(-1, 1) * q * (c ? .7 : 1.5), rnd(.15, 1.5) * q * (c ? .8 : 1.1), rnd(-1, 1) * q * (c ? .7 : 1.5)];
    puff(V.add(p, v, .08), v, rnd(2.6, 5.5), q * rnd(.35, .55), q * rnd(1.4, 2.2), S.map(x => x * rnd(.8, 1.25)), { a: .95, hot: hot * rnd(.8, 1.15), cool: rnd(.8, 1.9), drag: 1.9, g: -q * .10 });
  }
  for (let i = 0; i < n * .7; i++) puff(V.add(p, [rnd(-1, 1) * q * .4, q * .3, rnd(-1, 1) * q * .4]), [rnd(-.3, .3) * q + 2, rnd(.5, 1.5) * q, rnd(-.3, .3) * q], rnd(5, 10), q * .5, q * rnd(2, 3), S, { a: .7, hot: 1.25, cool: 2.4, drag: .8, g: -1.8 }); // ستون دود
  if (!wet && q > 12) for (let i = 0; i < 7; i++) puff(p, [rnd(-1, 1) * q * 2.6, rnd(1, 2.6) * q, rnd(-1, 1) * q * 2.6], rnd(1.1, 2.2), q * .16, 1, S, { tr: q * .07, g: 26, drag: .5 }); // تکه‌های سوزان با رد دود
  for (let i = 0; i < n * 1.6; i++) puff(p, [rnd(-1, 1) * q * 4, rnd(.4, 3.4) * q, rnd(-1, 1) * q * 4], rnd(.6, 1.9), rnd(1, 2), 1, [1.6, rnd(.75, 1.1), .35], { a: 1, kind: 1, g: 34, drag: .6 });
}
// تکه‌های آوار: جعبهٔ هدف شکسته می‌شود و هر تکه جدا پرتاب می‌شود
function shatter(pos, half, n, col, vel, power) {
  const g = RNG(Math.random() * 1e6 | 0);
  for (const q of fracture(half, n, g)) {
    const o = V.norm(V.add(q.c, [rnd(-3, 3), rnd(0, 6), rnd(-3, 3)])), s = rnd(.35, 1) * power;
    debris.push({ p: V.add(pos, q.c), v: [vel[0] + o[0] * s, vel[1] + Math.abs(o[1]) * s * .9 + rnd(.3, 1) * power * .6, vel[2] + o[2] * s], h: V.mul(q.h, rnd(.55, .85)), a: [rnd(6), rnd(-.4, .4), rnd(-.4, .4)], w: [rnd(-3, 3), rnd(-4, 4), rnd(-4, 4)], c: V.mul(col, rnd(.6, 1.1)), m: g.i(0, 3), t: 0, smoke: Math.random() < .3 });
  }
  if (debris.length > 420) debris.splice(0, debris.length - 420);
}
function updateDebris(dt) {
  for (const q of debris) {
    if (q.rest) continue; q.t += dt; q.v[1] -= GR * 1.6 * dt; q.p = V.add(q.p, q.v, dt); q.a = V.add(q.a, q.w, dt);
    if (q.smoke && q.t < 2.5 && Math.random() < dt * 14) puff(q.p, [0, 2, 0], 2, 2, 8, [.25, .22, .2], { a: .5 });
    const r = Math.min(...q.h), y = groundAt(q.p[0], q.p[2]) + r * .7;
    if (q.p[1] < y && onWater(q.p[0], q.p[2])) { if (Math.random() < .5) ripple(q.p[0], q.p[2], .3); puff(q.p, [0, 9, 0], 1.2, 3, 11, [.86, .92, .95], { a: .5 }); q.p[1] -= 60; q.rest = true; continue; }
    if (q.p[1] < y) { q.p[1] = y; if (q.v[1] < -9) puff(q.p, [0, 5, 0], 1.4, 3, 10, [.6, .5, .38], { a: .4 }); q.v = [q.v[0] * .5, -q.v[1] * .24, q.v[2] * .5]; q.w = V.mul(q.w, .45); const k = q.h.indexOf(r); if (k === 1) { q.a[1] *= .4; q.a[2] *= .4; } if (V.len(q.v) < 3) q.rest = true; }
  }
}
function crater(p, r) {
  if (onWater(p[0], p[2])) return;
  const y = groundAt(p[0], p[2]); if (p[1] > y + 7) return; const n = groundNormal(p[0], p[2]), f = V.norm(V.cross(n, [1, 0, 0]));
  craters.push({ m: rnd(3) | 0, mat: M4.basis([p[0], y + .8, p[2]], V.cross(f, n), n, f, r, r * .8, r) }); if (craters.length > 45) craters.shift();
}
function award(pts, mine, text) { const n = Math.round(mine ? pts : pts / 2); G.score += n; say(`${text}  +${fa(n)}`, 'good'); }
function damage(t, amount, by) {
  if (!t.alive) return; t.hp -= amount; if (by && by.mine) { G.stats.hits++; G.mark = .28; }
  if (t.hp > 0) return;
  t.alive = false; const us = G.side === 'us';
  if (us) award(PTS[t.kind], by && by.mine, by && !by.mine && by.by ? `${by.by.name}: ${t.name} نابود شد` : `${t.name} نابود شد`); else say(`${t.name} از دست رفت.`, 'bad');
  explode(t.pos, t.kind === 'hall' ? 130 : t.kind === 'bld' ? 75 : 38, t.kind === 'hall');
  if (t.kind === 'hall') shatter([t.pos[0], 8, t.pos[2]], [t.half[0] * .5, 5, t.half[2] * .5], 40, [.5, .4, .3], [0, 22, 0], 46);
  else shatter(t.pos, t.half, t.kind === 'bld' ? 58 : 16, [.58, .53, .46], [0, 6, 0], t.kind === 'bld' ? 34 : 24);
  fires.push({ pos: [t.pos[0], (t.gy || 0) + 3, t.pos[2]], r: t.half[0] * .6, size: clamp(t.half[0] * .5, 7, 34), t: 0 });
  if (P.target === t) pickTarget();
  const left = objectives().filter(q => q.alive).length;
  if (us) {
    if (t.kind === 'radar') { const n = units('radar').length; say(n ? `${fa(n)} رادار دیگر مانده.` : 'شبکهٔ راداری از کار افتاد. برد دید پدافند نصف شد.'); }
    if (t.kind === 'hall') G.waveT = Math.min(G.waveT, 6);
    if (!G.egress && !left) { G.egress = true; say('همهٔ هدف‌ها نابود شدند. از منطقه خارج شو.', 'good'); }
  } else {
    if (t.kind === 'radar') say('برد قفل پدافند کمتر شد.', 'bad');
    if (P.unit === t && !P.dead) { P.alive = false; P.dead = 2.5; G.stats.lost++; }
    if (!units('hall').length) finish(false, 'هر دو تالار زیرزمینی نابود شدند.'); else if (left <= 3) finish(false, 'بیشتر تأسیسات نابود شد.');
  }
}
function blast(p, radius, m) {
  for (const t of W.targets) if (t.alive) {
    const d = Math.hypot(...[0, 1, 2].map(i => Math.max(0, Math.abs(p[i] - t.pos[i]) - t.half[i])));
    if (d > radius) continue;
    if (t.kind === 'hall') { if (m.type === 'bunker') damage(t, m.dmg, m); else if (m.mine) say('تالار زیر زمین است. فقط بمب سنگرشکن B-2 اثر دارد.', 'bad'); }
    else damage(t, m.dmg * (1 - .5 * d / radius), m);
    if (G.mode !== 'fly') return;
  }
}
function hurtCraft(c, n, by) {
  if (!c.alive || c.safe > 0) return; if (c === P && c.doom > 0) return true; if (c === P && !P.unit && !P.spec.uav && !P.doom && !G.pilot && !P.dead && !c.dying && c.hp <= n * D().dmg) { c.doom = 4.5; c.hp = 1; c.doomBy = { pos: by && by.pos ? by.pos.slice() : c.pos.slice(), type: by && by.type }; c.doomOff = by && by.pos ? V.norm(V.sub(by.pos, c.pos)) : [0, 1, 0]; G.shake = 1; G.flash = .5; G.hit = 1; SND.boom(5, 14, { p: c.pos }); say('جت آتش گرفت! با J بپر بیرون.', 'bad'); return true; }
  if (G.kp && G.kp.c === c) return true; if (wantKill(c, by) && !G.kp && c.hp <= n * (c === P ? D().dmg : c.team === G.side ? .5 : 1)) { G.kp = { c, by }; return true; } if (by && by.mine) G.stats.hits++;
  if (c === P) { c.hp -= n * D().dmg; G.shake = Math.max(G.shake, .5); G.hit = 1; SND.burst(.25, 1200, 200, .4); } else c.hp -= n * (c.team === G.side ? .5 : 1);
  if (c.hp <= 0) kill(c, by && by.type ? 'با موشک رهگیری شدی' : 'با توپ سرنگون شدی', by);
}
function kill(c, why, by) {
  if (!c.alive) return; c.alive = false; crafts = crafts.filter(q => q !== c); const s = c.spec, me = c === P;
  if (!c.burst) { breakUp(c, by); if (c.agl < 60) { explode(c.pos, 30); fires.push({ pos: [c.pos[0], groundAt(c.pos[0], c.pos[2]) + 3, c.pos[2]], r: 7, size: 9, t: 25 }); } }
  if (!me && !s.uav && c.agl > 90 && downed.length < 6 && Math.random() < .65) addDowned(c);
  if (c.team !== G.side) { G.stats.kills++; G.down++; award(PTS.air * (s.id === 'b2' ? 2.5 : 1), by && by.mine, `${s.name} دشمن سرنگون شد`); if (P.target === c) pickTarget(); return; }
  G.stats.lost++; const again = G.stock[s.id] > 0; if (again) { G.stock[s.id]--; G.repl.push({ spec: s, t: 20 }); }
  say(`${me ? why : s.name + ' خودی سرنگون شد'}. ${again ? 'جایگزینش در راه است.' : `${s.name} دیگری نمانده.`}`, 'bad');
  if (me) { G.score = Math.max(0, G.score - 300); c.dead = 2.5; }
  if (G.side === 'us' && s.id === 'b2' && !again && units('hall').length) finish(false, 'هر دو B-2 از دست رفتند و تالارهای زیرزمینی سالم ماندند.');
}
function reinforce(r) {
  const us = G.side === 'us', c = newCraft(r.spec, G.side, us ? SPAWN : [G.ring[0], G.ring[1] + 200, G.ring[2] - 300], us ? 0 : Math.PI, { safe: 4 }); crafts.push(c); G.repl = G.repl.filter(q => q !== r); return c;
}
// بعد از سقوط، بازیکن روی نزدیک‌ترین واحد زنده می‌نشیند
function succeed() {
  const last = P, mates = crafts.filter(c => c.team === G.side).sort((a, b) => V.dist(a.pos, last.pos) - V.dist(b.pos, last.pos)); let u = mates[0];
  if (last.unit) { const s = seat(last.spec); if (s) u = s; }
  if (!u && G.repl.length) u = reinforce(G.repl[0]);
  if (!u && G.side === 'ir') u = seat(IRAN.find(s => s.id === 'sam')) || seat(IRAN.find(s => s.id === 'cab')) || seat(IRAN.find(s => s.id === 'aaa'));
  if (!u) return finish(false, 'همهٔ واحدها از دست رفتند.');
  take(u); u.safe = Math.max(u.safe, u.unit ? 0 : 3); say(`هدایت ${u.unit ? u.unit.name : u.name} با توست.`);
}
function finish(win, why) {
  if (G.mode !== 'fly') return; if (G.pilot) { G.pilot.fin = [win, why]; return; } const us = G.side === 'us', saved = objectives().filter(t => t.alive).length;
  G.win = win; G.why = why; G.bonus = win ? (us ? Math.max(0, 3000 - Math.round(G.t * 4)) : saved * 400) + (crafts.filter(c => c.team === G.side).length + G.repl.length + Object.values(G.stock).reduce((a, b) => a + b, 0)) * 250 : 0;
  G.score += G.bonus; const key = us ? 'kavir-best' : 'kavir-best-ir'; let best = 0; try { best = +localStorage.getItem(key) || 0; if (G.score > best) localStorage.setItem(key, G.score); } catch { }
  G.best = Math.max(best, G.score); shots = []; bullets = []; G.warn = 1e9; G.hit = 0;
  const end = () => { G.mode = 'end'; showEnd(); }; G.cut ? playCine(ending(win), end) : end();
}

const timers = (c, dt) => { for (const k of ['gunCd', 'wpCd', 'flareCd', 'safe']) c[k] = Math.max(0, c[k] - dt); c.bay = Math.max(0, c.bay - dt); };
function updatePlayer(dt) {
  G.swCd = Math.max(0, G.swCd - dt); G.ringCd = Math.max(0, G.ringCd - dt);
  if (G.pilot) return;
  if (P.dead) { P.dead -= dt; if (P.dead <= 0) { P.dead = 0; succeed(); } return; }
  const k = controls(dt); radarStep(dt);
  if (P.target && (!P.target.alive || !known(P.target))) pickTarget();
  if (!P.target && G.t % 1 < dt) pickTarget();
  if (P.unit) return updateSeat(k, dt);
  if (P.doom) { P.doom -= dt; if ((P.doomB = (P.doomB || 0) - dt) <= 0) { P.doomB = .28; SND.beep(P.doom % .56 < .28 ? 900 : 1250, .13, .12); } const at = V.add(P.pos, P.ax.f, -P.spec.rad * .4); puff(at, V.add(V.mul(P.vel, .85), rand3(), 4), rnd(.15, .4), 2.4, 3.4, [.1, .09, .08], { a: .9, hot: 1.3, cool: 3 }); puff(at, V.add(V.mul(P.vel, .3), rand3(), 3), rnd(1.6, 3.4), 2, 10, [.11, .10, .10], { a: .7, hot: .8, cool: 9 }); if (P.doom <= 0) { P.doom = 0; const by = P.doomBy; if (G.kcam && P.hist && P.hist.length > 20) { P.doom = 99; G.kp = { c: P, by }; } else kill(P, 'به‌موقع بیرون نپریدی', by); return; } }
  const p = P.spec; fly(P, k, dt);
  if (P.agl < p.rad * .35) return kill(P, onWater(P.pos[0], P.pos[2]) ? 'به آب خوردی' : SEA ? 'به ناو خوردی' : 'با زمین برخورد کردی');
  for (const t of W.targets) if (t.alive && Math.abs(P.pos[0] - t.pos[0]) < t.half[0] + 3 && Math.abs(P.pos[2] - t.pos[2]) < t.half[2] + 3 && P.pos[1] < t.half[1] * 2 + 2) return kill(P, 'به ساختمان خوردی');
  P.bomb = WEAPONS[P.weapon].fall && (P.target || WEAPONS[P.weapon].dumb) ? bombSolution(P.target) : null; armsStep(dt);
  if (!G.ringCd && V.dist(P.pos, G.ring) < 420 && G.t > 8) {
    G.ringCd = 25; for (const c of crafts) if (c.team === G.side) { c.load = { ...c.spec.load }; c.hp = c.max; c.flares = 24; c.fuel = AERO[c.spec.id].f * .6; c.dryMsg = 0; }
    say('همهٔ جت‌های خودی مسلح، تعمیر و سوخت‌گیری شدند.', 'good'); SND.beep(520, .12); SND.beep(1040, .3, .1, 'sine');
  }
  if (G.egress && Math.hypot(P.pos[0], P.pos[2]) > 5500) finish(true, 'همهٔ هدف‌ها نابود شدند و از منطقه خارج شدی.');
}
// هدایت سایت پدافند: چرخش دستی و دنبال کردن خودکار هدف وقتی کلیدی زده نشده
function updateSeat(k, dt) {
  const u = P.unit, sam = P.spec.id !== 'aaa', t = P.target; timers(P, dt); P.hp = u.hp; adDrive(u, dt); P.pos = [u.pos[0], u.gy + 7, u.pos[2]]; if (G.ctl !== 'aim') { const q = IN.keys, on = c => q.has(c) ? 1 : 0; k.roll = on('ArrowRight') - on('ArrowLeft'); k.pitch = (on('ArrowDown') - on('ArrowUp')) * (G.invert ? -1 : 1); } else k.roll = k.pitch = 0; P.slew = Math.max(0, (P.slew || 0) - dt); if (k.roll || k.pitch) P.slew = 0;
  P.rollIn = lerp(P.rollIn, k.roll, 1 - Math.exp(-dt * 9)); P.pitchIn = lerp(P.pitchIn, k.pitch, 1 - Math.exp(-dt * 9)); P.yaw -= P.rollIn * 1.25 * dt; P.pitch += P.pitchIn * .8 * dt;
  AIM.seat += dt; const hand = G.ctl === 'aim' && AIM.seat < 1.6; if (hand) { const r = 2.4 * dt; P.yaw += clamp(wrap(AIM.yaw - P.yaw), -r, r); P.pitch += clamp(AIM.pitch - P.pitch, -r, r); P.slew = 0; } // ماوس لوله را می‌چرخاند؛ کمی بی‌حرکت بماند، نشانه دوباره خودکار می‌شود
  if (t && !hand && !k.roll && !k.pitch) {
    const to = V.sub(sam || V.dist(t.pos, P.pos) > gunOf(P).reach * 1.05 ? t.pos : gunLead(P, t), P.pos), ey = wrap(Math.atan2(-to[0], -to[2]) - P.yaw), ep = Math.atan2(to[1], Math.hypot(to[0], to[2])) - P.pitch;
    if (P.slew || Math.abs(ey) < .4) { const r = (P.slew ? 2.6 : .7) * dt; P.yaw += clamp(ey, -r, r); P.pitch += clamp(ep, -r, r); }
  }
  P.pitch = clamp(P.pitch, -.03, 1.4); if (!hand) { AIM.yaw = P.yaw; AIM.pitch = P.pitch; } P.ax = axes(P.yaw, P.pitch); P.vel = u.vel.slice(); P.agl = 0; u.yaw = P.yaw; u.el = P.pitch;
  const A = adOf(u), m = P.spec.mag; if (A.mis && P.load[A.mis] < m) { P.rl = (P.rl || 0) + dt; if (P.rl > A.prl) { P.rl = 0; P.load[A.mis]++; SND.beep(740, .08); } } if (A.gun && !k.gun) P.load.gun = Math.min(600, P.load.gun + dt * 45);
  lockStep(P, dt); shoot(P, k.gun && !sam);
}
function updateCrafts(dt) {
  for (const c of crafts.slice()) {
    if (c === P || !c.alive) continue; fly(c, think(c, dt), dt);
    if (c.gone) { crafts = crafts.filter(q => q !== c); if (P.target === c) pickTarget(); say(`${c.name} دشمن بی‌مهمات عقب نشست.`); }
    // رهگیر خودی بدون موشک بعد از مدتی دوباره مسلح می‌شود
    if (c.team === 'ir' && G.side === 'ir' && !airLoad(c).length) { c.rearm = (c.rearm || 45) - dt; if (c.rearm <= 0) { c.rearm = 0; c.load = { ...c.spec.load }; } }
  }
  for (const r of G.repl.slice()) { r.t -= dt; if (r.t <= 0) { reinforce(r); say(`${r.spec.name} جایگزین رسید.`, 'good'); } }
}
function updateWaves(dt) {
  G.waveT -= dt; const foe = other(G.side), up = crafts.some(c => c.team === foe);
  if (G.side === 'us') {
    if (G.waveT > 0 || G.wave >= G.waves || up) return; G.wave++; G.waveT = 75;
    const pool = ['f14', 'mig29', 'f4', 'su35', 'qaher', 'saq', 'mirage', 'j10', 'karrar', 'f5', 'f7', 'm2000'].map(id => IRAN.find(s => s.id === id)); for (let i = 0; i < D().n + 1; i++) { const s = pool[((G.wave - 1) * 3 + i) % pool.length]; crafts.push(newCraft(s, 'ir', [-6000 + i * 900, 1500 + i * 120, -7500], Math.PI * 1.2, { hp: 60, max: 60, fireCd: 5 + i * 4 })); }
    return say('رهگیر دشمن از شمال غرب نزدیک می‌شود.', 'bad');
  }
  if (!up && G.wave >= G.waves) return finish(true, 'همهٔ موج‌های حمله دفع شدند.');
  if (!up && G.waveT > 9 && G.wave) { G.waveT = 9; say('آسمان خالی شد. موج بعدی نزدیک است.', 'good'); }
  if (G.waveT > 0 || G.wave >= G.waves) return;
  const list = RAIDS[G.diff][G.wave++]; G.waveT = 110;
  list.forEach((k, i) => { const s = PLANES[k], b2 = s.heavy, c = newCraft(s, 'us', [(i - (list.length - 1) / 2) * 420 + rnd(-150, 150), 1100 + i * 60, 8600 + (b2 ? 700 : 0)], 0, { hp: s.hp * .8, max: s.hp * .8, flares: 3 + D().n * 2, fireCd: 6 }); trimLoad(c); crafts.push(c); });
  say(`موج ${fa(G.wave)} از ${fa(G.waves)}: ${list.map(k => PLANES[k].name).join('، ')}`, 'bad'); SND.beep(880, .25); if (!P.target) pickTarget();
}
// کمترین فاصلهٔ نقطه از پاره‌خط حرکت در این گام
function segDist(a, b, p) { const d = V.sub(b, a), t = clamp(V.dot(V.sub(p, a), d) / (V.dot(d, d) || 1), 0, 1); return V.dist(V.add(a, d, t), p); }
function updateBullets(dt) {
  const live = bullets; bullets = [];
  for (const b of live) {
    const a = b.pos; b.t += dt; b.vel = V.mul(b.vel, 1 / (1 + (b.k || 4e-4) * V.len(b.vel) * dt)); b.vel[1] -= GR * dt; b.pos = V.add(a, b.vel, dt); if (b.t > b.life) continue; let hit = false;
    for (const c of crafts) if (c.team !== b.team && segDist(a, b.pos, c.pos) < c.spec.rad * (b.mine ? .95 : .7)) { if (b.mine) puff(c.pos, c.vel.slice(), .25, 3, 7, [1, .8, .4], { fire: 1, a: 1 }); hurtCraft(c, b.dmg, b); hit = true; break; }
    if (!hit && b.team === 'us') for (const t of W.targets) if (t.alive && [0, 1, 2].every(i => Math.abs(b.pos[i] - t.pos[i]) < t.half[i] + 8)) { puff(b.pos, [0, 6, 0], .4, 2, 7, [1, .7, .3], { fire: 1, a: 1 }); if (t.kind !== 'hall' && b.mine) damage(t, t.kind === 'bld' ? 2.5 : 7, b); hit = true; break; }
    if (hit) continue;
    if (b.pos[1] < groundAt(b.pos[0], b.pos[2])) { if (b.mine) puff(b.pos, [0, 14, 0], .8, 2, 9, onWater(b.pos[0], b.pos[2]) ? [.88, .93, .96] : [.7, .55, .4], { a: .7 }); continue; }
    bullets.push(b);
  }
}
// دود، آتش، آوار و فلر؛ در کات‌سین هم ادامه دارند
function ambient(dt) {
  flares = flares.filter(f => { f.t += dt; f.vel = V.mul(f.vel, Math.exp(-dt * .9)); f.vel[1] -= 14 * dt; f.pos = V.add(f.pos, f.vel, dt); puff(f.pos, [0, 0, 0], .12, 7, 4, [1, .85, .6], { a: 1, fire: 1 }); if (Math.random() < .5) puff(f.pos, [0, 1, 0], 1.4, 1.5, 6, [.8, .8, .8], { a: .3 }); return f.t < 3; });
  updateDebris(dt); updateWrecks(dt);
  for (const t of W.targets) if (t.alive && t.hp < t.max * .6 && Math.random() < dt * 6) puff([t.pos[0] + rnd(-.3, .3) * t.half[0], t.half[1] * 2 + (t.base || 0), t.pos[2]], [3, rnd(8, 14), 0], 4, 5, 26, [.2, .19, .18], { a: .45, drag: .2 });
  for (const f of fires) {
    f.t += dt; const k = Math.max(.25, 1 - f.t / 90);
    if (Math.random() < dt * 7 * k) puff([f.pos[0] + rnd(-f.r, f.r), f.pos[1], f.pos[2] + rnd(-f.r, f.r)], [rnd(4, 9), rnd(16, 28), rnd(-3, 3)], rnd(7, 12), f.size, f.size * 5, [.11, .102, .10], { a: .55 * k + .2, hot: .62, cool: 1.6, drag: .12 });
    if (Math.random() < dt * 12 * k) puff([f.pos[0] + rnd(-f.r, f.r), f.pos[1], f.pos[2] + rnd(-f.r, f.r)], [rnd(-2, 2), rnd(9, 15), rnd(-2, 2)], rnd(.6, 1.1), f.size * .7, f.size * 1.1, [.12, .11, .10], { a: .85, hot: 1.05, cool: 1.5 });
  }
}
function update(dt) {
  G.t += dt; G.flash = Math.max(0, G.flash - dt * 3); G.hit = Math.max(0, (G.hit || 0) - dt * 2); G.shake *= Math.exp(-dt * 3.2); G.mark = Math.max(0, (G.mark || 0) - dt);
  sensors(dt); for (const f of [updatePlayer, updateCrafts, updateDefence, updateBullets, updateShots, updateWaves]) { f(dt); if (G.mode !== 'fly') return; }
  ambient(dt); updatePeople(dt); if (G.mode !== 'fly') return;
  if (G.warn < 1e9) { G.beepT = (G.beepT || 0) - dt; if (G.beepT <= 0) { G.beepT = clamp(G.warn / 4500, .07, .35); SND.beep(1700, .05, .1); } }
  for (const m of G.msgs) m.t -= dt; G.msgs = G.msgs.filter(m => m.t > 0);
  if (G.kp) startKill();
}
