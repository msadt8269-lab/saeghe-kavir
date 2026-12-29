'use strict';
/* فصل اول: مدرسهٔ شاهین‌ها، دره، اولین تماس. هر مرحله: setup چیدن، step هر گام بازی، hurt اصابت‌ها، intro/outro/lose نماها، rate تعداد ستاره. */
const BASE = () => W.sites.find(s => s.kind === 'base'), baseP = (u, v, h = 0) => { const s = BASE(), c = Math.cos(s.yaw), q = Math.sin(s.yaw); return [s.x + u * c + v * q, s.y + h, s.z - u * q + v * c]; };
const byId = (id, L = IRAN) => L.find(p => p.id === id), above = (x, z, h) => [x, groundAt(x, z) + h, z], hdg = (a, b) => Math.atan2(a[0] - b[0], a[2] - b[2]);
const lvl = (e, n, h) => ({ easy: e, normal: n, hard: h })[G.diff];
// ---------- ابزار نماها ----------
// نمای داستان: line یا متن ساده است یا [گوینده, «نوشته|آوا»]
const sc = (d, line, o) => { const v = Array.isArray(line); return { d, text: v ? `${WHO[line[0]][0]}: ${line[1].split('|')[0]}` : line, who: v ? line[0] : '', say: v ? line[1].split('|')[1] : '', vid: v ? WHO[line[0]][1] : 0, en: v ? WHO[line[0]][2] : null, tone: 52, ...o, init: () => { cine.folk = o.folk ? o.folk() : null; cine.near = !!o.low; if (!o.keep) crafts = []; o.init && o.init(); } }; };
let CV = null; const cineHush = () => { if (CV) try { CV.stop(); } catch { } CV = null; };
function cineVoice(s) { // صدای گوینده در کات‌سین؛ اگر جمله بلندتر از نما باشد نما صبر می‌کند
  cineHush(); if (!s.say || G.radio !== 'on' || !SND.c || SND.muted) return; const me = cine; if (s.en) return cineEn(s, me); setTimeout(() => { if (cine !== me || cine.list[cine.i] !== s) return; const d = speakFa(s.say, { f0: 98 + s.vid % 37, size: .95 + s.vid % 11 * .011, rate: 1.02, seed: s.vid + 3 }), b = SND.c.createBuffer(1, d.length, 16000), q = SND.c.createBufferSource(), g = SND.c.createGain(); b.copyToChannel(d, 0); q.buffer = b; g.gain.value = .75; q.connect(g).connect(SND.out); q.start(); CV = q; CVE = { s, d, t: SND.c.currentTime }; s.d = Math.max(s.d, d.length / 16000 + .9); }, 90);
}
function cineEn(s, me) { // جملهٔ انگلیسی با صدای خود دستگاه
  if (!window.speechSynthesis) return; if (!RAD.voices.length) RAD.voices = speechSynthesis.getVoices(); const all = RAD.voices.filter(v => /^en/i.test(v.lang) && !/\bAna\b/.test(v.name)), L = all.filter(v => v.localService), Q = L.length && !(s.en.f && !L.some(v => FEM.test(v.name))) ? L : all; if (!Q.length) return;
  s.d = Math.max(s.d, 1.7 + s.say.length * .072); setTimeout(() => { if (cine !== me || cine.list[cine.i] !== s) return; const v = voiceOf(Q, { en: s.en, id: s.vid }), u = new SpeechSynthesisUtterance(s.say); u.voice = v; u.lang = v.lang; u.pitch = enPitch(s.en, v); u.rate = .96; u.volume = .95; if (speechSynthesis.paused) speechSynthesis.resume(); speechSynthesis.speak(u); CV = { stop: () => speechSynthesis.cancel() }; }, 350);
}
// آدم‌های صحنه
const PIL = {}; // خلبان‌ها با چهره‌های جدا؛ کلاه پروازی ندارند
const ROLE = {
  ost: { clip: 'behind', hat: 'beret', head: { mus: 1, stub: .35, hair: [.20, .19, .18], grey: .5, age: 1, hump: 1, nose: 1.12, jaw: 1.05, thick: 1.3, cheek: 1.2, tone: .97, cut: { top: .046, vol: .004, quiff: 0 } }, kit: { vest: [.09, .06, .04], hat: [.030, .045, .085], tint: [.27, .30, .21], top: [.115, .062, .035], shirt: [.55, .54, .50] } },
  me: { clip: 'stand', head: { stub: .30, hair: [.030, .023, .018], nose: 1.0, jaw: 1.0, eye: 1.08, thick: 1.15, lip: 1.1, cut: { vol: .012, quiff: .006, side: .5 } }, kit: { rig: 1, tint: [.25, .30, .19], vest: [.10, .11, .08] } },
  oq: { clip: 'hips', head: { beard: .55, hair: [.050, .034, .024], nose: 1.02, tone: 1.05, eye: 1.12, cheek: 1.15, thick: 1.1, cut: { vol: .010, quiff: .005, side: -.7 } }, kit: { rig: 1, tint: [.34, .34, .27], vest: [.13, .12, .09] } },
  tuf: { clip: 'fold', head: { mus: .9, stub: .3, hair: [.022, .018, .016], shade: true, nose: 1.06, jaw: 1.09, cleft: 1, brow: 1.3, cut: { vol: .010, quiff: .008, side: .15 } }, kit: { rig: 1, tint: [.085, .10, .145], vest: [.05, .05, .055] } },
};
function cast(k) { const r = ROLE[k]; return PIL[k] ||= [1, 0].map(hi => uploadBody(buildMan('irp', { head: r.head, hat: r.hat, kit: { boot: [.05, .045, .04], glove: V.mul(KIT.irp.skin, (r.head.tone || 1) * .92), ...r.kit }, bare: 1, hi }))); }
let CVE = null; // دهان گوینده از بلندی خود صدا حرکت می‌کند؛ بی‌صدا که باشد از زمان
const mouth = () => { const s = cine.list[cine.i]; if (!s.say) return 0; if (CVE && CVE.s === s) { const i = Math.floor((SND.c.currentTime - CVE.t) * 16000); let e = 0; if (i < 0 || i >= CVE.d.length) return 0; for (let k = i; k < Math.min(i + 480, CVE.d.length); k += 6) e += Math.abs(CVE.d[k]); return clamp(e / 80 * 5, .02, 1); } const t = cine.t; return t < .3 || t > s.d - .8 ? 0 : clamp(.45 * Math.abs(Math.sin(t * 8.3)) + .4 * Math.sin(t * 13.7 + 1), .02, 1); };
const man1 = (k, p, yaw, clip = ROLE[k].clip, v = 0) => ({ k, p, yaw, clip, v, o: { i: k.length + p[0] % 3, ph: p[2] % 6 }, mv: {} });
function cineFolk() {
  if (!cine || !cine.folk) return []; return cine.folk.map(a => { if (a.v) { const d = a.v * BLR.dt; a.p = V.add(a.p, [-Math.sin(a.yaw), 0, -Math.cos(a.yaw)], d); a.o.ph += d * 6.2832 / WALK; } const B = frameOf(a.yaw), q = { m: cast(a.k)[V.dist(a.p, camP) > 22 ? 1 : 0], mat: M4.basis(a.p, B.r, B.u, B.f), p: a.p, r: 2, o: a.mv }; q.mat.B = poseMan(a.o, a.clip); faceMove(q.mat.B, a.o, cine.list[cine.i].who === a.k ? mouth() : 0); return q; });
}
const APR = .55, face = (a, b) => hdg(a, b); // بلندی کف اپرون؛ رو به نقطهٔ b
const pose = (c, p, q, bank = 0) => { const d = V.norm(V.sub(q, p)); c.pos = p; c.yaw = Math.atan2(-d[0], -d[2]); c.pitch = c.pitch0 = Math.asin(d[1]); c.bank = bank; c.ax = axes(c.yaw, c.pitch, bank); c.vel = V.mul(c.ax.f, c.speed); };
const duo = (at, yaw, v, L) => { crafts = L.map(([id, x, y, z]) => { const a = axes(yaw, 0), c = newCraft(id === 'qas' ? CARGO : byId(id), 'ir', V.add(V.add(V.add(at, a.r, x), a.u, y), a.f, z), yaw, { speed: v, thr: .75 }); c.spool = .75; return c; }); };
const rel = (c, x, y, z) => V.add(V.add(V.add(c.pos, c.ax.r, x), [0, 1, 0], y), c.ax.f, z); // نقطه‌ای نسبت به یک جت
// ---------- مسیر دره ----------
function canyonPath() {
  const top = canyonX(-6250), P0 = [], fl = z => { let y = 1e9; for (let i = -2; i <= 2; i++) y = Math.min(y, groundAt(canyonX(z), z + i * 25)); return y; }; for (let z = 4400; z > -6250; z -= 80) P0.push([canyonX(z), z, 1]);
  const T = [[top - 120, -6300], [top - 560, -6900], [top - 330, -7560], [top + 330, -7700], [top + 700, -7150], [top + 330, -6500], [canyonX(-5950), -5950]]; for (let i = 0; i < T.length - 1; i++) for (let k = 0; k < 9; k++) { const t = k / 9, q = j => T[clamp(j, 0, T.length - 1)], c = m => .5 * (2 * q(i)[m] + (q(i + 1)[m] - q(i - 1)[m]) * t + (2 * q(i - 1)[m] - 5 * q(i)[m] + 4 * q(i + 1)[m] - q(i + 2)[m]) * t * t + (3 * q(i)[m] - q(i - 1)[m] - 3 * q(i + 1)[m] + q(i + 2)[m]) * t ** 3); P0.push([c(0), c(1), 0]); }
  for (let z = -5950; z < 4400; z += 80) P0.push([canyonX(z), z, 2]);
  const Y = P0.map(q => q[2] ? fl(q[1]) : groundAt(q[0], q[1])), pts = P0.map((q, i) => { let y = 0, n = 0; for (let k = -5; k <= 5; k++) if (Y[i + k] !== undefined) { y += Y[i + k]; n++; } return [q[0], y / n, q[1], q[2]]; }), S = [0]; for (let i = 1; i < pts.length; i++) S.push(S[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][2] - pts[i - 1][2]));
  const at = (s, h = 0) => { let i = 1; s = clamp(s, 0, S[S.length - 1] - .1); let a = 0, b = S.length - 1; while (b - a > 1) { const m = a + b >> 1; if (S[m] <= s) a = m; else b = m; } i = a; const t = (s - S[i]) / (S[i + 1] - S[i]), p = pts[i], q = pts[i + 1]; return [lerp(p[0], q[0], t), lerp(p[1], q[1], t) + h, lerp(p[2], q[2], t)]; };
  const where = (z, leg) => { let k = 0, e = 1e9; pts.forEach((p, i) => { if (p[3] === leg && Math.abs(p[2] - z) < e) { e = Math.abs(p[2] - z); k = i; } }); return S[k]; }; return { pts, S, L: S[S.length - 1], at, where, floor: z => fl(clamp(z, -6200, 4300)) };
}
let CPTH = null; const cpath = () => CPTH ||= canyonPath();
// نقشهٔ توجیه: برجستگی واقعی زمین، روی بوم نوشته‌ها
let BMAP = null;
function briefMap(w, h, k, o = {}) {
  const Z = 14600, cx = 5400, cz = -1700, N = 260, M = Math.round(N * h / w), WZ = Z * w / h, u = (x, z) => [w / 2 + (x - cx) / WZ * w, h / 2 + (z - cz) / Z * h];
  if (!BMAP || BMAP.width !== N || BMAP.height !== M) { BMAP = document.createElement('canvas'); BMAP.width = N; BMAP.height = M; const c = BMAP.getContext('2d'), I = c.createImageData(N, M), e = Z / M; for (let j = 0; j < M; j++) for (let i = 0; i < N; i++) { const x = cx + (i / N - .5) * WZ, z = cz + (j / M - .5) * Z, y = groundAt(x, z), s = clamp(.62 + (groundAt(x - e, z - e) - groundAt(x + e, z + e)) / e * -.42, .2, 1.25), q = smooth(0, 380, y), iso = Math.abs(y / 55 % 1 - .5) > .44 ? .86 : 1, C0 = V.mul(V.lerp([176, 160, 126], [150, 92, 62], q), s * iso), wet = onWater(x, z), a = (j * N + i) * 4; for (let t = 0; t < 3; t++) I.data[a + t] = wet ? [84, 128, 140][t] : C0[t]; I.data[a + 3] = 255; } c.putImageData(I, 0, 0); }
  const zoom = lerp(1.0, o.z || 1.16, k), f = u(6900, -1900); X.save(); X.translate(f[0], f[1]); X.scale(zoom, zoom); X.translate(-f[0], -f[1]); X.imageSmoothingEnabled = true; X.drawImage(BMAP, 0, 0, w, h); X.strokeStyle = 'rgba(30,24,14,.22)'; X.lineWidth = 1; for (let i = -4; i < 6; i++) { const a = u(i * 2000, 0)[0], b = u(0, i * 2000 - 6000)[1]; line(a, 0, a, h); line(0, b, w, b); }
  const p = cpath(), n = p.L * clamp(o.to ?? k * 1.15, 0, 1); X.lineJoin = 'round'; X.lineCap = 'round'; for (const [c, z] of [['rgba(20,14,8,.55)', 7], ['#ffcf5c', 3.4]]) { X.strokeStyle = c; X.lineWidth = z; X.beginPath(); for (let s = 0; s <= n; s += 60) { const q = p.at(s), a = u(q[0], q[2]); s ? X.lineTo(...a) : X.moveTo(...a); } X.stroke(); }
  const e = p.at(n), ea = u(e[0], e[2]), rd = u(...(o.rd || [4300, -4700])), B = u(BASE().x, BASE().z), r = 1900 / Z * h; X.fillStyle = '#fff'; X.beginPath(); X.arc(ea[0], ea[1], 6, 0, 7); X.fill(); X.fillStyle = 'rgba(210,50,30,.16)'; X.strokeStyle = 'rgba(200,45,28,.85)'; X.lineWidth = 2; X.setLineDash([7, 6]); X.beginPath(); X.arc(rd[0], rd[1], r * (1.02 + .03 * Math.sin(cine.t * 3)), 0, 7); X.fill(); X.stroke(); X.setLineDash([]); const sw = cine.t * 1.4; line(rd[0], rd[1], rd[0] + Math.cos(sw) * r, rd[1] + Math.sin(sw) * r);
  txt(o.name || 'رادار تمرینی', rd[0], rd[1] - 10, 15, '#ffd9cf', 'center', 800); const st = u(p.at(0)[0], p.at(0)[2]); txt('ورود', st[0] + 34, st[1] + 6, 15, '#fff', 'left', 800); if (o.eye) { const a = u(...o.eye), t = cine.t * .5, q = [a[0] + Math.cos(t) * 22, a[1] + Math.sin(t) * 22]; X.strokeStyle = 'rgba(140,195,255,.8)'; X.beginPath(); X.arc(a[0], a[1], 22, 0, 7); X.stroke(); X.fillStyle = '#9fd0ff'; X.beginPath(); X.arc(q[0], q[1], 6, 0, 7); X.fill(); txt('چشم', a[0], a[1] - 32, 15, '#d6e8ff', 'center', 800); } if (B[0] > 60 && !o.eye) { X.fillStyle = '#86bdff'; X.fillRect(B[0] - 5, B[1] - 5, 10, 10); txt('پایگاه', B[0], B[1] - 12, 15, '#d6e8ff', 'center', 800); } X.restore();
  const g = X.createRadialGradient(w / 2, h / 2, h * .35, w / 2, h / 2, w * .62); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(10,8,5,.72)'); X.fillStyle = g; X.fillRect(0, 0, w, h);
}
const PADC = [-268, 56]; // جلوی دو F-14 پارک‌شده
const stand = (du, dv) => baseP(PADC[0] + du, PADC[1] + dv, APR);
const scold = line => () => [sc(4.4, ['ost', line], { low: true, tone: 41, folk: () => { const a = stand(0, 0); return [man1('ost', a, face(a, stand(-4, -9)))]; }, cam: (t, k) => ({ p: V.add(stand(-1.1 + k * .3, -2.6 + k * .4), [0, 1.66, 0]), at: V.add(stand(0, 0), [0, 1.58, 0]), fov: .55, low: 1 }) })];

const STORY = [
  { // ---------- ۱ ----------
    title: 'مدرسهٔ شاهین‌ها', time: 'dawn', quiet: true, safe: true, brief: 'اولین پرواز با استاد: مسیر حلقه‌ها، نشستن پشت سر او، تیر تمرینی و یک نبرد دوبه‌دو.', done: 'استاد قبولت کرد.',
    setup(s) {
      const A = [[2642, -1300, 620], [2500, 300, 600], [1950, 1750, 520], [2650, 3200, 720]].map(([x, z, h]) => above(x, z, h)); putMe(V.add(A[0], [0, 0, -300]), Math.PI, 190, { gun: 675 });
      s.gates = A.slice(1).map((p, i) => ({ p, r: 120, yaw: hdg(A[i], p) })); s.C = [2300, 0, 3900]; const y = groundAt(s.C[0], s.C[2]);
      s.inst = newCraft(byId('f4'), 'us', [s.C[0] + 900, y + 850, s.C[2]], 0, { name: 'استاد', load: {}, rail: circRail(s.C[0], s.C[2], 900, y + 850, 170, 0), flares: 0 }); crafts.push(s.inst);
      for (const [id, n, r, a] of [['mig29', 'عقاب', 2100, 1], ['su35', 'توفان', 2300, 2.4]]) crafts.push(newCraft(byId(id), 'ir', [s.C[0] + r, y + 1700, s.C[2]], 0, { name: n, load: {}, rail: circRail(s.C[0], s.C[2], r, y + 1700, 190, a) }));
      s.need = lvl(6, 8, 10); s.goal = 'از سه حلقه رد شو'; s.hint = 'ماوس جهت را نشان می‌دهد، جت دنبالش می‌رود'; if (G.ctl !== 'aim') s.hint = 'W A S D جهت، Shift و Ctrl گاز';
      tell('ost', 'شاهین، صبح به خیر. سه حلقه جلویت است؛ آرام رد شو.|SAhin, sobh be xeyr. se halqe jeloyat ast, ArAm rad So', 1); tell('oq', 'از بالا نگاهت می‌کنیم. خیالت راحت.|az bAlA negAhat mikonim, xiyAlat rAhat', 8);
    },
    next(s, ph) {
      s.ph = ph; s.k = 0; s.hits = s.took = 0; const c = s.inst; SND.beep(660, .1); SND.beep(990, .22);
      if (ph === 1) { c.rail = null; c.w = null; c.hd = c.yaw; c.brain = weave(s, .10, .35, 185, 3); s.gates = null; s.tail = c; s.goal = 'پشت سر استاد بمان'; s.hint = 'نزدیک‌تر از یک کیلومتر، رو به دم جت'; s.bars = [{ n: 'پشت سر استاد', k: 0 }]; tell('ost', 'خوب بود. حالا بیا پشت سرم و همان‌جا بمان.|xub bud. hAlA biyA poSte saram va hamAnjA bemAn'); }
      if (ph === 2) { c.brain = weave(s, .17, .5, 180, 3.6); P.load.gun = 675; s.goal = 'با توپ تمرینی بزن'; s.hint = 'دایره را روی استاد نگه دار و کلیک چپ'; if (G.ctl !== 'aim') s.hint = 'دایره را روی استاد نگه دار؛ Space'; s.bars = [{ n: 'اصابت', k: 0 }]; tell('ost', 'خوب چسبیدی. تیرها رنگی است؛ بزن ببینم.|xub casbidi. tirhA rangi ast, bezan bebinam'); tell('tuf', 'پیرمرد دارد با تو راه می‌آید. به خودت نگیر.|pirmard dArad bA to rAh miyAyad, be xodat nagir', 7); }
      if (ph === 3) { c.brain = weave(s, .13, .4, 190, 3); P.load.irp = 2; P.weapon = 'irp'; s.goal = 'قفل حرارتی بگیر'; s.hint = 'موشک حرارتی انتخاب شده؛ استاد را وسط نگه دار'; s.bars = [{ n: 'قفل', k: 0 }]; tell('ost', 'حالا موشک حرارتی. فقط قفل کن، شلیک نکن.|hAlA muSake harArati. faqat qofl kon, Sellik nakon'); }
      if (ph === 4) { delete P.load.irp; P.weapon = 'gun'; P.load.gun = 675; P.hp = P.max; s.go = G.t + 5; c.brain = weave(s, .55, .25, 260, 6.5); c.load = { gun: 640 }; c.weapon = 'gun'; c.thinkT = 0; c.hp = c.max; s.goal = 'استاد را شکست بده'; s.hint = `اولین نفر با ${fa(s.need)} اصابت می‌برد`; s.bars = [{ n: 'اصابت‌های تو', k: 0 }, { n: 'اصابت‌های استاد', k: 0, c: C.bad }]; tell('ost', 'حالا نوبت من است. خودت را نشان بده، شاهین!|hAlA nobate man ast. xodat rA neSAn bede, SAhin!'); tell('oq', 'نگذار پشت سرت بنشیند!|nagozAr poSte sarat beneSinad!', 6); }
    },
    step(s, dt) {
      const c = s.inst, d = V.sub(c.pos, P.pos), l = V.len(d), on = V.dot(d, P.ax.f) / l; P.flares = 24; P.fuel = AERO.f14.f * .6; if (c.load.gun !== undefined) c.load.gun = 640; c.fuel = AERO.f4.f * .6;
      if (s.ph === 0) { const g = gateStep(s); if (g > 0) { say(`حلقهٔ ${fa(s.gi)} از ۳`, 'good'); if (s.gi === 2) tell('tuf', 'سه تا حلقه؟ من این را در خواب هم رد می‌کنم.|se tA halqe? man in rA dar xAb ham rad mikonam'); if (s.gi >= 3) return s.m.next(s, 1); } else if (g < 0) say('از کنار حلقه رد شدی؛ دور بزن.', 'bad'); return; }
      if (s.ph === 1) { s.good = l < 1050 && on > .93 && V.dot(P.ax.f, c.ax.f) > .4; s.k = clamp(s.k + (s.good ? dt / 6 : -dt / 14), 0, 1); s.bars[0].k = s.k; if (s.k >= 1) s.m.next(s, 2); return; }
      if (s.ph === 2) { s.k = s.hits / s.need; s.good = l < 900; s.bars[0].k = s.k; s.bars[0].v = `${fa(s.hits)} از ${fa(s.need)}`; if (P.load.gun < 60) P.load.gun = 675; if (s.hits >= s.need) s.m.next(s, 3); return; }
      if (s.ph === 3) { s.good = P.target === c && WEAPONS[P.weapon].guid === 'ir' && P.inEnv; s.k = clamp(s.k + (s.good ? dt / 2 : -dt / 5), 0, 1); s.bars[0].k = s.k; if (P.weapon !== 'irp') s.hint = 'R: موشک حرارتی را انتخاب کن'; if (s.k >= 1) s.m.next(s, 4); return; }
      if (c.brain && G.t > s.go && !s.late) { c.brain = null; c.prey = () => P; SND.beep(990, .3); say('شروع!', 'good'); }
      s.k = 0; if (P.load.gun < 60) P.load.gun = 675; for (const [i, n] of [[0, s.hits], [1, s.took]]) { s.bars[i].k = n / s.need; s.bars[i].v = `${fa(Math.min(n, s.need))} از ${fa(s.need)}`; }
      if (s.hits >= s.need / 2) once(s, 'half', () => tell('tuf', 'نه بابا… دارد می‌زندش!|na bAbA. dArad mizanadaS!')); if (s.took >= s.need / 2) once(s, 'bad', () => tell('ost', 'خیلی صاف می‌پری. بپیچ!|xeyli sAf mipari. bepic!'));
      if (s.hits >= s.need) { tell('ost', 'بس است! قبولی، شاهین.|bas ast! qabuli, SAhin'); c.prey = null; c.brain = weave(s, .02, .3, 190, 2); storyLater(s, true, 'استاد را در نبرد تمرینی شکست دادی.', 4); } else if (s.took >= s.need) storyLater(s, false, 'استاد زودتر به تعداد اصابت رسید.', 1.5);
    },
    hurt(s, c, n, by) { if (c === s.inst) { if (by && by.mine) { G.mark = .28; if (!s.late) { G.stats.hits++; if (s.ph === 2) s.hits++; if (s.ph === 4 && G.t > s.go && G.t > (s.htT || 0)) { s.htT = G.t + .22; s.hits++; } } } return true; } if (c === P) { if (s.ph === 4 && !s.late && G.t > s.go && G.t > (s.tkT || 0)) { s.tkT = G.t + .22; s.took++; G.hit = .5; G.shake = Math.max(G.shake, .3); SND.burst(.12, 1200, 300, .3); } return true; } return true; },
    rate: s => s.took <= s.need * .3 ? 3 : s.took <= s.need * .65 ? 2 : 1,
    rows: s => [['اصابت‌های تو', fa(s.hits)], ['اصابت‌های استاد', fa(s.took)]],
    intro: () => {
      const mates3 = (clip, v) => { const L = [['oq', -1.35, .4], ['me', 0, 0], ['tuf', 1.35, .5]]; return () => L.map(([k, u, w]) => { const a = stand(u, 9 - w); return man1(k, a, face(a, stand(u, -30)), clip, v); }); };
      const line3 = () => [['oq', -1.2], ['me', 0], ['tuf', 1.2]].map(([k, u]) => { const a = stand(u, 0); return man1(k, a, face(a, stand(-.3, -4.5))); });
      return [
        sc(5.4, 'پایگاه کویر، شش صبح. روز اول مدرسهٔ شاهین‌ها.', { cam: (t, k) => ({ p: baseP(lerp(-470, -400, k), lerp(-150, -120, k), lerp(9, 16, k)), at: baseP(-200, 40, 6), fov: .7 }) }),
        sc(4.8, 'سه خلبان تازه: عقاب، شاهین و توفان.', { low: true, folk: mates3('stroll', 1.35), cam: (t, k) => ({ p: V.add(stand(lerp(-1.8, -.9, k), -3.2), [0, 1.15, 0]), at: V.add(stand(0, 7 - t * 1.3), [0, 1.45, 0]), fov: .62, low: 1 }) }),
        sc(4.2, ['tuf', 'نفر اول این دوره منم. شما دو تا برای دومی بجنگید.|nafare avvale in dore manam. SomA do tA barAye dovvomi bejangid'], { low: true, folk: line3, cam: (t, k) => ({ p: V.add(stand(.75 + k * .15, -1.9), [0, 1.68, 0]), at: V.add(stand(1.05, 0), [0, 1.6, 0]), fov: .5, low: 1 }) }),
        sc(4.2, ['oq', 'به دل نگیر، شاهین. در آسمان معلوم می‌شود.|be del nagir, SAhin. dar AsemAn malum miSavad'], { low: true, folk: line3, cam: (t, k) => ({ p: V.add(stand(-1.9 + k * .2, -1.75), [0, 1.62, 0]), at: V.add(stand(-.85, 0), [0, 1.58, 0]), fov: .6, low: 1 }) }),
        sc(5.2, ['ost', 'اینجا کسی قهرمان به دنیا نمی‌آید. کمربندها را ببندید.|injA kasi qahremAn be donyA nemiyAyad. kamarbandhA rA bebandid'], { low: true, tone: 46, folk: () => { const a = stand(.3, 4.6); return [man1('ost', a, face(a, stand(0, 0))), ...line3()]; }, cam: (t, k) => ({ p: V.add(stand(-.75 + k * .2, .8), [0, 1.74, 0]), at: V.add(stand(.3, 4.6), [0, 1.62, 0]), fov: .56, low: 1 }) }),
        sc(5.4, 'پرواز اول: شاهین مقابل استاد.', { tone: 65, init: () => { const a = baseP(-900, -175, 2.95), c = newCraft(byId('f14'), 'ir', a, BASE().yaw - Math.PI / 2, { speed: 62, thr: 1, gear: 1 }); c.spool = 1; crafts = [c]; }, step: (t, dt) => { const c = crafts[0]; c.speed += dt * 17; c.bank = 0; c.roll0 = -Math.sin(c.t * .9 + c.pos[0] * .01) * .06; c.pitch0 = .17 * smooth(1.9, 3.1, t); if (t < 2.3) c.pos[1] = BASE().y + 2.95; c.gear = 1 - smooth(3.2, 5, t); c.ax = axes(c.yaw, c.pitch0 * .9, 0); }, cam: (t, k) => ({ p: baseP(-560, -140, 3), at: crafts[0].pos, fov: lerp(.62, .5, k) }) }),
      ];
    },
    outro: () => [
      sc(4.6, ['ost', 'پروازت تمیز بود. ولی توفان هم همین را از من شنیده.|parvAzat tamiz bud. vali tufAn ham hamin rA az man Senide'], { tone: 65, init: () => duo(above(2300, 1500, 700), 0, 200, [['f4', 0, 0, 0], ['f14', 34, -4, -26]]), cam: (t, k) => ({ p: rel(crafts[0], lerp(-30, -22, k), lerp(7, 3, k), lerp(26, 8, k)), at: rel(crafts[0], 14, -1, -12), fov: .8 }) }),
      sc(4.6, ['oq', 'دیدی؟ گفتم در آسمان معلوم می‌شود!|didi? goftam dar AsemAn malum miSavad!'], { tone: 73, init: () => duo(above(2500, 300, 520), 0, 205, [['f14', 0, 0, 0], ['mig29', -30, 5, -24], ['su35', 32, 8, -34]]), cam: (t, k) => ({ p: rel(crafts[0], lerp(24, -14, k), lerp(-3, 9, k), 48), at: rel(crafts[0], 0, 1, -14), fov: .8 }) })],
    lose: scold('دوباره. تا صد بار هم شده، دوباره.|dobAre. tA sad bAr ham Sode, dobAre'),
  },
  { // ---------- ۲ ----------
    title: 'دره', time: 'day', quiet: true, safe: true, brief: 'رفت و برگشت از درهٔ سرخ، پایین‌تر از دید رادار و پیش از تمام شدن زمان. توفان هم همراهت می‌آید.', done: 'از دره گذشتی و رادار ندیدت.',
    setup(s) {
      const p = s.path = cpath(), a = p.at(60, 170), mk = (z, leg, h, r) => { const q = p.where(z, leg), g = p.at(q, h), b = p.at(q + 60, h); return { p: g, r, s: q, leg, yaw: Math.atan2(-(b[0] - g[0]), -(b[2] - g[2])) }; }; putMe(a, Math.atan2(-(p.at(200)[0] - a[0]), -(p.at(200)[2] - a[2])), 180, { gun: 675 });
      const tn = q => { const g = p.at(q, 200), b = p.at(q + 60, 200); return { p: g, r: 170, s: q, leg: 0, yaw: Math.atan2(-(b[0] - g[0]), -(b[2] - g[2])) }; }, t0 = p.where(-6250, 1), t1 = p.where(-5950, 2);
      s.gates = [...[2700, 1500, 300, -900, -2100, -3300, -4500, -5700].map(z => mk(z, 1, 150, 95)), tn(lerp(t0, t1, .30)), tn(lerp(t0, t1, .68)), ...[-5300, -3900, -2500, -1100, 300, 1700].map(z => mk(z, 2, 115, 82)), mk(3300, 2, 150, 130)];
      s.time = s.T = lvl(210, 180, 155); s.miss = 0; s.see = 0; s.goal = 'از دره رد شو و برگرد'; s.hint = 'از حلقه‌ها رد شو، پایین بمان'; s.bars = [{ n: 'ارتفاع تا سقف رادار', k: .4 }];
      const c = s.rv = newCraft(byId('su35'), 'ir', p.at(420, 190), P.yaw, { name: 'توفان', load: {} }); c.s = 420; c.vv = 200; c.rail = (c, dt) => { const me = s.gi ? s.gates[Math.min(s.gi, s.gates.length) - 1].s + clamp(V.dist(P.pos, s.gates[s.gi - 1].p), 0, 1400) : V.dist(P.pos, a) + 60, lead = s.gi < 9 ? 520 : lerp(420, s.miss ? 160 : -160, clamp((s.gi - 9) / 6, 0, 1)), v = clamp(me + lead > c.s ? 195 + (me + lead - c.s) * .22 : 195 + (me + lead - c.s) * .10, 140, 275); c.vv = lerp(c.vv, v, dt * .8); c.s += c.vv * dt; if (c.s >= p.L - 60) { c.rail = null; c.brain = c => steer(c, [2600, 1500, -2900], 230); return null; } const h = lerp(150, 128, smooth(p.where(-5700, 1), p.where(-5300, 2), c.s)); return p.at(c.s, h + 8 * Math.sin(c.s / 300)); }; crafts.push(c);
      tell('ost', 'پایین‌تر از لبهٔ دره بمانید. رادار بالا را نگاه می‌کند.|pAyintar az labeye darre bemAnid. rAdAr bAlA rA negAh mikonad', .8); tell('tuf', 'اگر جا ماندی، دود من را دنبال کن!|agar jA mAndi, dude man rA donbAl kon!', 7);
    },
    step(s, dt) {
      const p = s.path, z = P.pos[2], back = s.gi >= 10, H = lvl(290, 260, 235) - (back ? 45 : 0), in_ = z < 2500 && z > -6050, y = P.pos[1] - p.floor(z); s.time -= dt; P.fuel = AERO.f14.f * .6; s.high = in_ && y > H; s.see = clamp(s.see + (s.high ? dt / 3.5 : -dt / 7), 0, 1.01); s.bars[0].k = in_ ? y / H : 0; s.bars[0].v = in_ ? `${fa(Math.max(0, H - y))} متر` : 'آزاد'; s.bars[0].c = y > H * .85 ? C.bad : y > H * .65 ? C.sand : C.good;
      if (s.high && (s.bT = (s.bT || 0) - dt) <= 0) { s.bT = .35; SND.beep(1250, .07, .08); } if (s.high) once(s, 'hi', () => tell('ost', 'بالا رفتی، شاهین! برگرد پایین.|bAlA rafti, SAhin! bargard pAyin'));
      if (s.see >= 1) return storyDone(false, 'رادار پیدایت کرد. پایین‌تر از لبهٔ دره بمان.'); if (s.time <= 0) return storyDone(false, 'زمان تمام شد.');
      const g = gateStep(s); if (g < 0) { s.miss++; s.gi++; s.time -= 3; say('یک حلقه جا ماند. ۳ ثانیه کم شد.', 'bad'); SND.beep(220, .2); } if (!g) return;
      if (s.gi === 5) tell('oq', 'شاهین، عالی می‌روی. پیچ بعدی تندتر است.|SAhin, Ali miravi. pice badi tondtar ast'); if (s.gi === 8) { s.goal = 'دور بزن و برگرد'; tell('ost', 'حالا دور بزن. در برگشت رادار پایین‌تر را هم می‌بیند.|hAlA dor bezan. dar bargaSt rAdAr pAyintar rA ham mibinad'); } if (s.gi === 10) { s.goal = 'از همان دره برگرد'; s.hint = 'سقف پرواز پایین‌تر آمده'; } if (s.gi === 13 && !s.miss) tell('tuf', 'هنوز پشت سر منی؟ لعنتی!|hanuz poSte sare mani? lanati!'); if (s.gi === 14) tell('oq', 'آخرهایش است. نفس بکش.|AxarhAyaS ast. nafas bekeS');
      if (s.gi >= s.gates.length) { s.first = s.rv.s < p.where(3300, 2); storyDone(true, s.first ? 'زودتر از توفان از دره بیرون آمدی.' : 'به‌موقع از دره بیرون آمدی.'); }
    },
    hurt: () => true,
    rate: s => !s.miss && s.time > s.T * .08 ? 3 : s.miss <= 2 ? 2 : 1,
    rows: s => [['زمان مانده', `${fa(Math.max(0, s.time))} ثانیه`], ['حلقه‌ها', `${fa(s.gates.filter(g => g.ok).length)} از ${fa(s.gates.length)}`], ['مسابقه با توفان', s.first ? 'تو جلوتر بودی' : 'توفان جلوتر بود']],
    intro: () => {
      const fly3 = (s0, v, h) => ({ init: () => { duo(cpath().at(s0, h), 0, v, [['su35', 0, 0, 0]]); }, step: t => pose(crafts[0], cpath().at(s0 + 70 + v * t, h), cpath().at(s0 + 110 + v * t, h), clamp(wrap(hdg(cpath().at(s0 + 260 + v * t), cpath().at(s0 + 300 + v * t)) - crafts[0].yaw) * 2.2, -1, 1)) });
      return [
        sc(5.8, ['ost', 'مسیر امروز این است: دره. رفت و برگشت، زیر دید رادار.|masire emruz in ast. darre. rafto bargaSt, zire dide rAdAr'], { tone: 46, draw: (w, h, k) => briefMap(w, h, k, { to: k * 1.05 }), cam: () => ({ p: [2600, 1500, 0], at: [7000, 100, -1700] }) }),
        sc(4.8, ['ost', 'دیوارها سیصد متر است. از لبه بالا بزنی، دیده شده‌ای.|divArhA sisad metr ast. az labe bAlA bezani, dide Sodei'], { ...fly3(3300, 215, 150), cam: t => ({ p: cpath().at(3300 + 215 * t, 172), at: cpath().at(3300 + 215 * t + 170, 148), fov: .95 }) }),
        sc(4.4, ['tuf', 'مسابقه؟ هر که دیرتر برسد، شام با اوست.|mosAbeqe? har ke dirtar beresad, SAm bA ust'], { low: true, folk: () => [['tuf', .55, 0], ['me', -.55, -.15], ['oq', -1.8, .3]].map(([k, u, v]) => { const a = stand(u, v); return man1(k, a, k === 'tuf' ? face(a, stand(-.4, -2)) : face(a, stand(.9, -1.4))); }), cam: (t, k) => ({ p: V.add(stand(-.2 - k * .2, -2.3), [0, 1.66, 0]), at: V.add(stand(.35, 0), [0, 1.58, 0]), fov: .6, low: 1 }) }),
        sc(3.8, 'شاهین و توفان، ورودی دره.', { tone: 62, init: () => duo(cpath().at(0, 260), P.yaw, 210, [['f14', 0, 0, 0], ['su35', 40, 4, 40]]), step: () => { }, cam: (t, k) => ({ p: rel(crafts[0], lerp(-26, -10, k), lerp(5, 12, k), lerp(-30, -44, k)), at: rel(crafts[0], 16, 0, 40), fov: .85 }) }),
      ];
    },
    outro: s => [
      sc(4.4, ['tuf', s.first ? 'خیلی خب… شام با من.|xeyli xob. SAm bA man' : 'شام با تو، شاهین! ولی بد نرفتی.|SAm bA to, SAhin! vali bad narafti'], { tone: 65, init: () => { const p = cpath(), a = p.at(p.L - 700, 230); duo(a, Math.PI, 215, [['f14', 0, 0, 0], ['su35', s.first ? 30 : -30, 4, s.first ? -34 : 34]]); crafts.forEach(c => c.pitch0 = .2); }, cam: (t, k) => ({ p: rel(crafts[0], lerp(-34, 30, k), -6 + k * 5, 52), at: rel(crafts[0], 0, 2, -6), fov: .8 }) }),
      sc(4.4, ['ost', 'هر دو برگشتید. فردا پرواز واقعی است.|har do bargaStid. fardA parvAze vAqei ast'], { low: true, tone: 49, folk: () => { const a = stand(0, 0); return [man1('ost', a, face(a, stand(-3, -5)))]; }, cam: (t, k) => ({ p: V.add(stand(-1.0, -2.4 + k * .5), [0, 1.66, 0]), at: V.add(stand(0, 0), [0, 1.6, 0]), fov: .52, low: 1 }) })],
    lose: scold('دره کسی را نمی‌بخشد. دوباره برو.|darre kasi rA nemibaxSad. dobAre boro'),
  },
  { // ---------- ۳ ----------
    title: 'اولین تماس', time: 'dusk', brief: 'با عقاب، هواپیمای ترابری قاصدک را سالم به پایگاه برسان. این بار تیرها واقعی است.', done: 'قاصدک سالم رسید.',
    setup(s) {
      const E = baseP(-1500, -175), A = [-6500, 0, 7600]; let top = 0; for (let i = 0; i <= 60; i++) top = Math.max(top, groundAt(lerp(A[0], E[0], i / 60), lerp(A[2], E[2], i / 60))); s.L = Math.hypot(E[0] - A[0], E[2] - A[2]); const y0 = top + 420, yaw = hdg(A, E), at = q => { const t = clamp(q / s.L, 0, 1); return [lerp(A[0], E[0], t), lerp(y0, E[1] + 230, smooth(.80, 1, t)), lerp(A[2], E[2], t)]; };
      const c = s.guard = newCraft(CARGO, 'ir', at(0), yaw, { hp: lvl(270, 200, 210), max: lvl(270, 200, 210), load: {}, flares: 60, speed: 100 }); c.s = 0; c.rail = (c, dt) => { c.s += 100 * dt; if (!c.flareCd && shots.some(m => m.target === c && !m.fooled && V.dist(m.pos, c.pos) < 1500) && Math.random() < dt * lvl(1.6, 1.1, .7)) dropFlares(c); return at(c.s); }; crafts.push(c);
      const a = axes(yaw, 0); putMe(V.add(V.add(V.add(at(0), a.r, 160), a.f, -260), [0, 70, 0]), yaw, 165, { ...P.spec.load }); const m = s.oq = newCraft(byId('mig29'), 'ir', V.add(V.add(at(0), a.r, -150), a.f, -160), yaw, { speed: 150, name: 'عقاب' }); m.brain = c => crafts.some(q => q.team === 'us' && known(q) && V.dist(q.pos, c.pos) < 14000) ? null : steer(c, s.guard.alive ? V.add(V.add(s.guard.pos, s.guard.ax.r, -170), s.guard.ax.f, 500) : [2600, 1300, -2900], 145); crafts.push(m);
      s.W = lvl([['f16'], ['f18', 'f16']], [['f16', 'f16'], ['f15', 'f18']], [['f16', 'f18'], ['f15', 'f18', 'f16']]); s.wv = 0; s.goal = 'از قاصدک محافظت کن'; s.hint = 'کنارش بمان تا به پایگاه برسد'; s.bars = [{ n: 'قاصدک', k: 1 }, { n: 'راه تا پایگاه', k: 0, c: C.ally }];
      tell('qas', 'شاهین، عقاب، از دیدنتان خوشحالیم.|SAhin, oqAb, az didanetAn xoShAlim', 1); tell('oq', 'من سمت چپم، تو راست. مثل تمرین.|man samte capam, to rAst. mesle tamrin', 6);
    },
    raid(s, n) {
      const g = s.guard, a = g.ax, o = n ? V.add(V.mul(a.r, -4200), a.f, 5200) : V.add(V.mul(a.r, 6400), a.f, -1500), L = s.W[n]; L.forEach((id, i) => { const p = V.add(V.add(g.pos, o), a.r, (i - (L.length - 1) / 2) * 360); p[1] = Math.max(g.pos[1] + 350 + i * 60, groundAt(p[0], p[2]) + 400); const q = byId(id, PLANES), c = newCraft(q, 'us', p, hdg(p, g.pos), { hp: q.hp * lvl(.55, .7, .85), max: q.hp * .85, flares: 3 + D().n, fireCd: n ? 8 : 13, speed: 250 }); trimLoad(c); c.prey = () => g.alive && (i === 0 || V.dist(P.pos, c.pos) > 2600) ? g : null; /* تا به آن‌ها نزدیک نشوی سراغ قاصدک می‌روند */ crafts.push(c); }); SND.beep(880, .25); if (!P.target) pickTarget();
    },
    step(s, dt) {
      const g = s.guard, foe = crafts.filter(c => c.team === 'us'); s.bars[0].k = g.alive ? g.hp / g.max : 0; s.bars[0].c = g.hp < g.max * .35 ? C.bad : C.good; s.bars[0].v = `${fa(Math.max(0, g.hp / g.max * 100))}٪`; s.bars[1].k = g.s / s.L; s.bars[1].v = f0(Math.max(0, s.L - g.s)); s.oq.hp = Math.max(s.oq.hp, 1); if (P.fuel < 900) P.fuel = 900;
      if (!g.alive) { once(s, 'dead', () => tell('oq', 'نه! قاصدک را زدند!|na! qAsedak rA zadand!')); return storyLater(s, false, 'قاصدک سرنگون شد.', 3.5); }
      if (!s.wv && G.t > 15) { s.wv = 1; s.m.raid(s, 0); s.goal = 'مهاجم‌ها را از قاصدک دور کن'; tell('base', 'شاهین، دو نقطه از راست، سریع نزدیک می‌شوند. جواب نمی‌دهند.|SAhin, do noqte az rAst, sari nazdik miSavand. javAb nemidahand'); tell('oq', 'شاهین… این دیگر تمرین نیست.|SAhin, in digar tamrin nist', 3); }
      if (s.wv === 1 && (!foe.length && G.t > 24 || G.t > 85)) { if (!s.gap) { s.gap = G.t + (foe.length ? 0 : 7); if (!foe.length) tell('oq', 'زدیمشان! باورم نمی‌شود.|zadimeSAn! bAvaram nemiSavad'); } else if (G.t > s.gap) { s.wv = 2; s.m.raid(s, 1); s.at2 = G.t; tell('base', 'هنوز تمام نشده. گروه دوم از روبه‌رو.|hanuz tamAm naSode. goruhe dovvom az rubero'); tell('qas', 'ما سریع‌تر نمی‌توانیم برویم. مراقبمان باشید!|mA sari\'tar nemitavAnim beravim. morAqebemAn bASid!', 5); } }
      if (g.hp < g.max * .5) once(s, 'half', () => tell('qas', 'خوردیم! یک موتور آتش گرفته!|xordim! yek motor AtaS gerefte!'));
      if (s.wv === 2 && !foe.length && G.t > s.at2 + 3) { once(s, 'clear', () => tell('oq', 'آسمان خالی شد. کارمان تمام است.|AsemAn xAli Sod. kAremAn tamAm ast')); return storyLater(s, true, 'هر دو گروه مهاجم را زدید و قاصدک سالم ماند.', 5); }
      if (g.s >= s.L - 30) storyDone(true, 'قاصدک به پایگاه رسید.');
    },
    hurt(s, c, n, by) { if (by && (by === s.oq || by.by === s.oq) && c.team === 'us') { if (c.hp - n <= 0) { if (s.oqk) { c.hp = Math.max(1, Math.min(c.hp, c.max * .15)); return true; } s.oqk = 1; } return false; } if (c === s.oq) { c.hp = Math.max(c.max * .3, c.hp - n * .4); once(s, 'oqh', () => tell('oq', 'خوردم! چیزی نیست، هنوز می‌پرم.|xordam! cizi nist, hanuz miparam')); return true; } return false; },
    rate: s => { const k = s.guard.hp / s.guard.max; return k > .75 ? 3 : k > .4 ? 2 : 1; },
    rows: s => [['سلامت قاصدک', `${fa(Math.max(0, s.guard.hp / s.guard.max * 100))}٪`], ['جت دشمن سرنگون‌شده', fa(G.stats.kills)]],
    intro: () => {
      const wing = () => duo([-5200, 1050, 6000], hdg([-5200, 0, 6000], baseP(-1500, -175)), 200, [['f14', 0, 0, 0], ['mig29', -22, 1, 4]]), all = () => duo([-5600, 1000, 6500], hdg([-5600, 0, 6500], baseP(-1500, -175)), 150, [['qas', 0, 0, 0], ['f14', 62, 8, -22], ['mig29', -62, 8, -22]]);
      return [
        sc(5, 'یک هفته بعد، غروب. اولین مأموریت واقعی.', { tone: 46, init: all, cam: (t, k) => ({ p: rel(crafts[0], lerp(92, 58, k), lerp(20, 8, k), lerp(84, 52, k)), at: rel(crafts[0], 6, 2, -10), fov: .78 }) }),
        sc(4.8, ['oq', 'می‌دانی، از روز اول می‌خواستم با تو بپرم.|midAni, az ruze avval mixAstam bA to beparam'], { init: wing, cam: (t, k) => ({ p: rel(crafts[1], lerp(-19, -14, k), 3.2, lerp(17, 13, k)), at: rel(crafts[1], 9, .4, -2), fov: .72 }) }),
        sc(4.4, ['me', 'پس کنارم بمان. با هم می‌رویم، با هم برمی‌گردیم.|pas kenAram bemAn. bA ham miravim, bA ham barmigardim'], { init: wing, cam: (t, k) => ({ p: rel(crafts[0], lerp(17, 13, k), 3, lerp(20, 16, k)), at: rel(crafts[0], -8, .5, 0), fov: .72 }) }),
        sc(4.2, 'پشت افق، کسی منتظرشان است.', { tone: 41, init: () => { duo([800, 1000, 9000], .9, 235, []); crafts = ['f16', 'f18'].map((id, i) => newCraft(byId(id, PLANES), 'us', V.add([800, 1100, 8600], [i * 44, i * 6, i * 30]), 1.1, { speed: 235, thr: .95 })); }, cam: (t, k) => ({ p: rel(crafts[0], lerp(30, 22, k), lerp(-5, 2, k), lerp(44, 30, k)), at: rel(crafts[0], -6, 0, -14), fov: .7 }) }),
      ];
    },
    outro: () => [
      sc(5, ['qas', 'چرخ‌هایمان روی زمین است. مدیونتانیم.|carxhAyemAn ruye zamin ast. madyunetAnim'], { tone: 65, init: () => { duo(baseP(-1420, -175, 13), BASE().yaw - Math.PI / 2, 78, [['qas', 0, 0, 0], ['f14', 70, 60, -30], ['mig29', -70, 60, -30]]); crafts[0].gear = 1; crafts[0].pitch0 = -.045; }, step: (t, dt) => { const c = crafts[0], y = BASE().y + 4.4; if (c.pos[1] < y) { c.pos[1] = y; c.pitch0 = 0; } c.bank = 0; c.ax = axes(c.yaw, c.pitch0 + .03, 0); }, cam: (t, k) => ({ p: baseP(-1130, -120, 7), at: rel(crafts[0], 0, 4, 0), fov: lerp(.55, .75, k) }) }),
      sc(4.8, ['oq', 'دیدی؟ با هم برگشتیم.|didi? bA ham bargaStim'], { tone: 73, low: true, folk: () => [['oq', -.55], ['me', .55]].map(([k, u]) => { const a = stand(u, 0); return man1(k, a, face(a, stand(u * -1.2, -2.6))); }), cam: (t, k) => ({ p: V.add(stand(lerp(-.5, .3, k), -2.6), [0, 1.62, 0]), at: V.add(stand(0, 0), [0, 1.56, 0]), fov: .66, low: 1 }) }),
      sc(5.2, ['ost', 'امروز چند نقطه بود. دفعهٔ بعد، یک اسکادران است.|emruz cand noqte bud. dafeye bad, yek eskAdrAn ast'], { tone: 41, init: () => { crafts = ['f16', 'f18', 'f15', 'f22', 'f35', 'f16', 'f15', 'f18'].map((id, i) => newCraft(byId(id, PLANES), 'us', [(i - 3.5) * 52, 1000 + Math.abs(i - 3.5) * 7, 9300 + Math.abs(i - 3.5) * 44], 0, { speed: 225, thr: .93 })); }, cam: (t, k) => ({ p: V.add(mid(), [lerp(-40, 40, k), lerp(-20, 6, k), -170]), at: mid(), fov: .95 }) }),
      sc(3.6, 'پایان فصل اول. ادامه دارد: سقوط عقاب.', { tone: 55, init: () => { }, cam: (t, k) => ({ p: baseP(-600, -400, 60 + k * 30), at: baseP(100, 100, 20), fov: .8 }) })],
    lose: scold('از دست دادن همراه، سخت‌ترین درس است. بلند شو.|az dast dAdane hamrAh, saxttarin dars ast. boland So'),
  },
];
// پرواز آموزشی استاد: پیچ‌های نرم در محدودهٔ تمرین
const weave = (s, amp, rate, v, g) => (c, dt) => { c.wv = (c.wv || 0) + dt; c.hd = (c.hd ?? c.yaw) + amp * 2.2 * Math.sin(c.wv * rate) * dt; if (Math.hypot(c.pos[0] - s.C[0], c.pos[2] - s.C[2]) > 2300) c.hd = lerpA(c.hd, hdg(c.pos, s.C), dt * .7); const l = V.dist(c.pos, P.pos), x = c.pos[0] - Math.sin(c.hd) * 1500, z = c.pos[2] - Math.cos(c.hd) * 1500, o = steer(c, [x, groundAt(s.C[0], s.C[2]) + 850 + 240 * Math.sin(c.wv * .23), z], l > 1700 ? 145 : v); o.n = g; return o; };
