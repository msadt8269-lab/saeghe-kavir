'use strict';
/* داستان، فصل اول «شاهین‌ها»: سه مرحله با کات‌سین. G.story فقط وقتی مرحلهٔ داستان بازی می‌شود پر است؛
   پرواز، سلاح و بیسیم همان بازی اصلی است و اینجا فقط صحنه، هدف‌ها، گفت‌وگو و شرط برد و باخت چیده می‌شود. */
let CAMP = 'ir'; try { if (localStorage.getItem('kavir-camp') === 'us') CAMP = 'us'; } catch { } // کمپین باز: ایران یا آمریکا؛ هر کدام فهرست و ذخیرهٔ جدا دارد
const STORY_US = [], tales = () => CAMP === 'us' ? STORY_US : STORY, saveKey = () => CAMP === 'us' ? 'kavir-story-us' : 'kavir-story';
G.story = null; G.dark = false; const RING_R = 123; let SEATSW = null;
const WHO = { ost: ['استاد', 0], oq: ['عقاب', 20], tuf: ['توفان', 35], me: ['شاهین', 11], base: ['پایگاه', 25], qas: ['قاصدک', 30],
  // گوینده‌های انگلیسی: نام، زن بودن و زیر و بمی صدا. جمله‌هایشان «فارسی|انگلیسی» است و هر دو زیرنویس می‌شود
  cob: ['کبرا', 41, { n: 'Cobra', f: 1, p: .95 }], pog: ['پوگو', 42, { n: 'Pogo', p: 1.12 }], anv: ['سندان', 43, { n: 'Anvil', f: 1, p: .78 }], lul: ['لالایی', 44, { n: 'Lullaby', p: .94 }], fin: ['فینچ', 45, { n: 'Finch', p: 1.02 }], bon: ['بون', 46, { n: 'Boone', p: .82 }], tec: ['تکنسین', 47, { n: 'Technician', p: 1.06 }], ofc: ['افسر اطلاعات', 48, { n: 'Officer', p: .9 }] };
// ---------- پیشرفت ----------
const storySave = () => { try { return JSON.parse(localStorage.getItem(saveKey()) || '{}') || {}; } catch { return {}; } };
const starsOf = i => clamp(+storySave()[i] || 0, 0, 3), storyOpen = i => i === 0 || starsOf(i - 1) > 0;
function storyMark(i, n) { const d = storySave(); d[i] = Math.max(n, +d[i] || 0); try { localStorage.setItem(saveKey(), JSON.stringify(d)); } catch { } }
const starText = n => '★'.repeat(n) + '☆'.repeat(3 - n);
// ---------- گفت‌وگو ----------
// متن «نوشته|آوا»؛ در صف همان بیسیم می‌نشیند و با هر تنظیم بیسیم دست‌کم زیرنویسش دیده می‌شود
function tell(who, line, wait = 0) { const [a, b] = line.split('|'), [n, id, en] = WHO[who]; RAD.q.push({ key: 'story', team: en ? 'us' : 'ir', en, foe: false, who: n, id, text: `${n}: ${a}`, plain: a, say: b, pri: 5, t: G.t + wait, end: G.t + wait + 40 }); RAD.q.sort((x, y) => y.pri - x.pri || x.t - y.t); }
const once = (s, k, f) => { if (s.on[k]) return false; s.on[k] = 1; f && f(); return true; };
// ---------- قاصدک: هواپیمای ترابری چهارموتوره ----------
function buildCargo() {
  const k = newJet(), m = k.body, B = m.hull([[-14.6, -.75, .04, .04, .04], [-14.2, -.7, .7, .6, .6], [-13, -.45, 1.45, 1.2, 1.15], [-11.4, -.1, 1.95, 1.85, 1.75], [-9.4, 0, 2.15, 2.15, 2.0, 2.2, 2.6], [-4, 0, 2.15, 2.15, 2.05, 2.2, 2.8], [4, 0, 2.15, 2.15, 2.05, 2.2, 2.8], [7.4, .3, 1.95, 1.85, 1.5, 2.1, 2.4], [11, 1.05, 1.3, 1.1, .85], [14, 1.6, .6, .55, .4], [15.2, 1.8, .06, .06, .06]], (z, a) => z < -13.6 ? RADOME : SKIN, { n: 44 });
  m.as(MAT.glass); for (const [a, b, z] of [[62, 88, -12.3], [92, 118, -12.3], [36, 58, -11.9], [122, 144, -11.9], [12, 32, -11.5], [148, 168, -11.5]]) m.patch(B, z - .35, z + .65, a, b, [.06, .07, .08], .02, 5, 6); m.as(MAT.skin);
  m.hull([[-3.8, 2.1, .3, .05, .1, 3], [-2.6, 2.15, 1.9, .34, .4, 3], [1.4, 2.15, 1.9, .32, .4, 3], [3.4, 2.05, .4, .04, .1, 3]], SKIN, { n: 32 });
  k.wings([[1.6, 2.2, -2.7, 2.1, .78], [7.5, 2.32, -2.55, 1.75, .56], [15, 2.5, -2.05, 1.05, .3], [19.6, 2.62, -1.6, .55, .14], [20.1, 2.64, -1.1, .5, .05]], .72, 1, 2, SKIN, [.84, .85, .86]);
  for (const s of [1, -1]) for (const [x, y] of [[5, 1.86], [10.2, 1.98]]) { m.hull([[-5.6, y, .42, .42, .42], [-5.1, y, .58, .56, .62], [-3.4, y, .62, .6, .72], [-.8, y + .1, .5, .44, .5], [1.6, y + .25, .14, .1, .12]], SKIN, { x: s * x, n: 22, sub: 3 }); k.prop(s * x, y, -5.85, 2.05, 4, .3); m.as(MAT.plain).tube(s * x, y - .62, -5.3, -4.6, .22, .22, [.05, .05, .05], 12); m.as(MAT.skin); }
  for (const s of [1, -1]) m.hull([[-3.2, -1.55, .05, .05, .05], [-2, -1.5, .5, .6, .62], [2.4, -1.5, .5, .6, .62], [4.4, -1.4, .05, .05, .05]], SKIN, { x: s * 2.1, n: 20, sub: 3 }); // محفظهٔ چرخ
  k.stabs([[.3, 2.0, 11.2, 14.6, .34], [5, 2.05, 11.9, 14.3, .2], [7.9, 2.1, 12.7, 14.2, .07]]); m.foil([[1.0, 0, 7.6, 14.9, .2], [2.4, 0, 9.9, 14.9, .42], [6.2, 0, 11.6, 15.2, .26], [8.0, 0, 12.7, 15.3, .08]], SKIN, (a, t, z) => [t, a, z]);
  k.navLights(20, 2.62, -.6); k.blade(0, 2.1, -8, .4, .5); k.leg(0, -1.7, -10.4, 1.35, .42, true); for (const s of [1, -1]) for (const z of [-.6, 1.3]) k.leg(s * 2.1, -1.7, z, 1.3, .56); k.decals = [[-20, 2.6, -.2, 1, 1.3, 1.3, 0], [2.1, .3, 5, 0, 1.1, 1.1, 0]]; return k;
}
const CARGO = { id: 'qas', name: 'قاصدک', nick: 'ترابری', build: buildCargo, slow: true, vmax: 125, vmin: 60, turn: .3, pitch: .5, roll: 1.2, hp: 300, sig: 1, cam: 62, rad: 16, eng: [], ez: 0, es: 0, bars: [0, 0, 0, 0], tip: '', load: {} }, EXTRA = [CARGO];
AERO.qas = { m: 36000, f: 9000, S: 162, dry: 120e3, wet: 120e3, n: 2.5, cl: 1.8, cd0: .03, cw: .1, k: .045, md: .55 }; RCS.qas = { s: [20, 60, 25], ext: 0, low: 20, ir: .8 }; RADAR.qas = { r: 0, az: 1, notch: 40, ld: 3 }; ENG.qas = [.3, .55, 0]; CAMO.qas = 10; CALL.qas = ['قاصدک|qAsedak']; TNAME.qas = 'cargo plane'; LOADOUT.qas = [{}];
// ---------- بازیگرهایی که روی مسیر آماده می‌روند ----------
// c.rail(c, dt) جای بعدی را می‌دهد؛ جهت و شیب بال از خود حرکت حساب می‌شود
{ const F_ = fly; fly = (c, k, dt) => {
  if (!c.rail) return F_(c, k, dt); const o = c.pos, p = c.rail(c, dt, k); if (!p) return; const d = V.sub(p, o), l = V.len(d); if (l < 1e-5 || dt <= 0) return; const f = V.mul(d, 1 / l), y = Math.atan2(-f[0], -f[2]), w = wrap(y - c.yaw) / dt, e = 1 - Math.exp(-dt * 2.2);
  c.flareCd = Math.max(0, c.flareCd - dt); c.speed = l / dt; c.yaw = y; c.pitch = lerp(c.pitch, Math.asin(clamp(f[1], -1, 1)), 1 - Math.exp(-dt * 4)); c.bank = lerp(c.bank, clamp(-Math.atan(w * c.speed / GR), -1.25, 1.25), e); c.ax = c.w = axes(c.yaw, c.pitch, c.bank); c.w0 = c.yaw; c.vel = V.mul(f, c.speed); c.pos = p; c.thr = c.spool = c.rth ?? .74; c.n = 1; c.nv = 0; c.gl = 0; c.fuel ??= AERO[c.spec.id].f * .6; c.mach = c.speed / 330; c.agl = p[1] - groundAt(p[0], p[2]); record(c, c.pos, c.ax); wake(c, dt); lockStep(c, dt);
  if (c.hp < c.max * .55 && Math.random() < dt * 22) puff(V.add(c.pos, c.ax.f, -4), V.mul(c.vel, .3), 2.2, 2, 12, [.2, .2, .2], { a: .5 });
}; }
{ const T_ = think; think = (c, dt) => { if (c.rail) { c.t += dt; return null; } if (c.brain) { const o = c.brain(c, dt); if (o) { c.t += dt; c.fireCd = Math.max(0, (c.fireCd || 0) - dt); return o; } } return T_(c, dt); }; }
{ const D_ = decide; decide = c => { const t = c.prey && c.prey(c); if (t && t.alive) { c.job = 'air'; c.target = t; c.weapon = bestAir(c, V.dist(t.pos, c.pos)); return; } D_(c); }; }
const circRail = (x, z, r, h, v, a0) => { let a = a0; return (c, dt) => { a += v / r * dt; return [x + Math.cos(a) * r, h, z + Math.sin(a) * r]; }; };
// ---------- حلقه‌های مسیر ----------
function gateStep(s) { // حلقهٔ بعدی رد شد یا جا ماند؟
  const g = s.gates[s.gi]; if (!g || P.dead) return 0; const f = [-Math.sin(g.yaw), 0, -Math.cos(g.yaw)], d = V.sub(P.pos, g.p), a = V.dot(d, f), was = g.a; g.a = a; if (!(was < 0 && a >= 0)) return 0; const off = V.len(V.sub(d, V.mul(f, a)));
  if (off < g.r) { g.ok = true; s.gi++; SND.beep(780, .09, .1, 'sine'); SND.beep(1170, .2, .1, 'sine'); return 1; } if (off < 1400) return -1; g.a = 1; return 0;
}
function drawGates() {
  const s = G.story; if (!s || !s.gates) return; const k = .75 + .25 * Math.sin(G.t * 5); for (let i = s.gi; i < Math.min(s.gi + 3, s.gates.length); i++) { const g = s.gates[i], a = axes(g.yaw, 0), z = g.r / RING_R; draw(W.meshes.ring, M4.basis(g.p, a.r, a.u, a.f, z, z, z), i === s.gi ? [.55 * k, 1.5 * k, .75 * k] : [.55, .5, .36]); }
}
// ---------- چرخهٔ مرحله ----------
const storyQuiet = () => G.story && G.story.m.quiet;
function storyStart(i) { // از منو، «دوباره» یا «مرحلهٔ بعد»
  if (!tales()[i] || !storyOpen(i)) return; goFull(); SND.init(); IN.keys.clear(); document.activeElement && document.activeElement.blur(); const keep = G.story ? G.story.keep : { side: G.side, time: G.time, map: G.map, page: G.page, sel };
  const go = () => {
    const m = tales()[i]; Object.assign(G, { side: CAMP, dark: false, map: 'fixed', page: false, time: m.time, mode: 'load', story: { i, m, keep, on: {} } }); m.sea ? seaOn() : seaOff(); setSide(); storyDeploy(); show(null); const fly_ = () => { PT.list = []; storyDeploy(); last = performance.now(); };
    G.cut ? playCine(m.intro(), fly_) : fly_();
  };
  if (!W.seed) return go(); $('load').hidden = false; setTimeout(() => { buildWorld(0); resetTargets(); $('load').hidden = true; last = performance.now(); go(); }, 60);
}
function storyDeploy() {
  G.dark = false;   const { i, m, keep } = G.story, f = roster().findIndex(p => p.id === (CAMP === 'us' ? 'f18' : 'f14')); sel = f; startMission(f); radioFresh(); G.story = { i, m, keep, on: {}, ph: 0, gi: 0, gates: null, goal: '', hint: '', bar: null, over: 0, hits: 0, took: 0 };
  crafts = [P]; G.stock = {}; G.repl = []; G.waves = 0; G.waveT = 1e9; G.ring = [0, -9000, 0]; G.msgs = []; G.order = 'free'; G.cam = 0; P.safe = 3; m.setup(G.story); if (!m.foot && !m.seats) { P.ax = axes(P.yaw, P.pitch, 0); P.w = null; P.vel = V.mul(P.ax.f, P.speed); camF = P.ax.f; camU = [0, 1, 0]; setAim(P.ax.f); pickTarget(); } G.mode = 'fly';
}
const putMe = (p, yaw, v, load) => { Object.assign(P, { pos: p, yaw, pitch: 0, speed: v, thr: .72, spool: .72, load }); P.weapon = Object.keys(load).find(k => k !== 'gun') || 'gun'; };
function storyOff() { const s = G.story; G.dark = false; seaOff(); if (!s) return false; G.story = null; const k = s.keep; Object.assign(G, { side: k.side, time: k.time, map: k.map, page: k.page }); sel = k.sel; return true; }
function storyTick(dt) {
  const s = G.story; if (s.over) return; if (s.late) { s.late.t -= dt; if (s.late.t <= 0) storyDone(s.late.win, s.late.why); return; } if (P.dead && !s.m.foot) return; s.m.step(s, dt);
}
const storyLater = (s, win, why, t = 2.5) => { if (!s.late) s.late = { win, why, t }; };
function storyDone(win, why) {
  const s = G.story; if (G.mode !== 'fly' || s.over) return; s.over = 1; if (G.pilot) { const d = G.pilot; releaseU(d); G.pilot = null; d.me = false; downed = downed.filter(q => q !== d); IN.keys.clear(); P.dead = 1e9; }  G.win = win; G.why = why; shots = []; bullets = []; G.warn = 1e9; G.hit = 0; G.kp = null; s.stars = win ? s.m.rate(s) : 0; if (win) storyMark(s.i, s.stars);
  const end = () => { G.mode = 'end'; showEnd(); }, list = win ? s.m.outro(s) : s.m.lose ? s.m.lose(s) : []; G.cut && list.length ? playCine(list, end) : end();
}
// در داستان فقط جت خودت؛ بقیهٔ فرمان‌ها کنار می‌روند
{ const U_ = updateWaves; updateWaves = dt => G.story ? storyTick(dt) : U_(dt); }
{ const U_ = updateDefence; updateDefence = dt => { if (!G.story || G.story.aid) U_(dt); }; }
{ const F_ = finish; finish = (win, why) => G.story ? storyDone(win, why) : F_(win, why); }
{ const S_ = succeed; succeed = () => G.story ? storyDone(false, G.story.why || 'جت از دست رفت.') : S_(); }
{ const K_ = kill; kill = (c, why, by) => { K_(c, why, by); if (G.story && c === P && !c.alive) { G.story.why = `${why}.`; G.msgs = []; say(why, 'bad'); } }; }
{ const H_ = hurtCraft; hurtCraft = (c, n, by) => { const s = G.story; if (s && G.mode === 'fly' && s.m.hurt && c.alive && s.m.hurt(s, c, n, by)) { if (by && by.type && by.pos) explode(by.pos.slice(), 11); return true; } return H_(c, s && c === P && s.m.armor && by ? n * s.m.armor() : n, by); }; }
{ const R_ = radio; radio = (...a) => storyQuiet() ? false : R_(...a); }
{ const F_ = fire; fire = () => { if (G.story && G.story.hold) { if (P.wpCd <= 0 && G.story.hold !== 1) { P.wpCd = 1.2; say(G.story.hold); } return; } if (G.story && G.story.m.safe) { if (P.wpCd <= 0) { P.wpCd = .6; say('پرواز تمرینی است؛ فقط با توپ تمرینی بزن.'); } return; } F_(); }; }
{ const no = f => (...a) => G.story ? say('در داستان فقط با جت خودت پرواز می‌کنی.') : f(...a); SEATSW = switchPlane; switchPlane = no(switchPlane); flipGroup = no(flipGroup); extraUnit = no(extraUnit); toggleOrder = no(toggleOrder); }
{ const A_ = askSupport; askSupport = () => storyQuiet() ? say('در این پرواز کمکی لازم نیست.') : A_(); }
{ const E_ = eject; eject = () => { if (!G.story) return E_(); if (P.dead || G.mode !== 'fly') return; if (!P.doom) return say('جت سالم است؛ ادامه بده.'); storyDone(false, 'به‌موقع بیرون پریدی و زنده‌ای، ولی جت از دست رفت.'); }; }
// ---------- نوشته‌های روی صفحه ----------
function storyHud(w, h) {
  const s = G.story; txt(`مرحلهٔ ${fa(s.i + 1)}: ${s.m.title}`, w - 24, 34, 13, C.sand, 'right', 700); txt(s.goal, w - 24, 58, 17, C.ink, 'right', 800); if (s.hint) txt(s.hint, w - 24, 80, 13.5, C.dim, 'right', 600); let y = 96;
  if (s.time !== undefined) { const t = Math.max(0, s.time), low = t < 15; txt(`${fa(t / 60 | 0)}:${(t % 60 | 0) < 10 ? '۰' : ''}${fa(t % 60 | 0)}`, w - 24, y + 22, 28, low && (t * 2 | 0) % 2 ? C.bad : low ? C.sand : C.ink, 'right', 800, true); y += 38; }
  for (const b of s.bars || []) { const W1 = 200, x = w - 24 - W1; txt(b.n, w - 24, y + 14, 13, C.dim, 'right', 600); if (b.v) txt(b.v, x, y + 14, 13, C.ink, 'left', 700); box(x, y + 21, W1, 6, C.line, 3); const q = W1 * clamp(b.k, 0, 1); if (q > 0) box(w - 24 - q, y + 21, q, 6, b.c || C.good, 3); y += 34; }
  if (s.see > .02) { box(w / 2 - 90, 100, 180, 7, C.line, 3); box(w / 2 - 90, 100, 180 * Math.min(1, s.see), 7, s.see > .6 ? C.bad : C.sand, 3); txt((s.seeT || ['رادار می‌بیندت! پایین‌تر برو', 'رادار دارد گمت می‌کند'])[s.high ? 0 : 1], w / 2, 92, 16, s.high ? (G.t * 5 | 0) % 2 ? C.bad : '#ffb3a3' : C.sand, 'center', 800); }
  const g = s.gates && s.gates[s.gi]; if (g && !P.dead) mark(g.p, `${fa(s.gi + 1)} از ${fa(s.gates.length)}`, C.good, w, h); if (s.guard && s.guard.alive) mark(V.add(s.guard.pos, [0, 14, 0]), '', C.ally, w, h);
  if (s.tail && s.tail.alive && s.tail.kind === 'air') { const q = project(s.tail.pos, w, h); if (q.front) { X.strokeStyle = s.good ? C.good : C.dim; X.lineWidth = 2.4; X.beginPath(); X.arc(q.x, q.y, 34, -1.57, -1.57 + 6.283 * clamp(s.k || 0, .02, 1)); X.stroke(); } }
}
function mark(p, label, col, w, h) { // نشان مقصد؛ بیرون از تصویر، پیکان لبه
  const q = project(p, w, h), l = V.dist(p, P.pos), m = 60; if (q.front && q.x > m && q.x < w - m && q.y > m && q.y < h - m) { X.strokeStyle = col; X.lineWidth = 2; const y = q.y; line(q.x, y - 9, q.x + 9, y, q.x, y + 9, q.x - 9, y, q.x, y - 9); if (label) txt(label, q.x, y - 32, 13, col, 'center', 700); txt(l < 2000 ? `${fa(l)} متر` : f0(l), q.x, y - 16, 12, C.ink); return; }
  const an = Math.atan2(-q.cy, q.cx * w / h), r = Math.min(w, h) * .34; X.save(); X.translate(w / 2 + Math.cos(an) * r, h / 2 + Math.sin(an) * r); X.rotate(an); X.fillStyle = col; X.beginPath(); X.moveTo(17, 0); X.lineTo(-8, -10); X.lineTo(-3, 0); X.lineTo(-8, 10); X.fill(); X.restore();
}
