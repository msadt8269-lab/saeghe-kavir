'use strict';
/* فصل دوم «شب کویر»: سقوط عقاب، نجات، شب بی‌رادار. قاعدهٔ مرحله‌ها همان chapter1.js است.
   m.foot: مرحله روی زمین است و G.pilot پر است. m.seats: بازیکن پشت پدافند می‌نشیند و می‌تواند سایت عوض کند. m.noOps: خلبان‌های افتاده عملیات زمینی راه نمی‌اندازند.
   G.dark: برق تأسیسات قطع است؛ رادار زمینی، قفل راداری و چراغ‌ها کار نمی‌کنند. */
Object.assign(WHO, { noh: ['سرگرد رعد', 28], fani: ['پست برق', 33] });
ROLE.noh = { clip: 'guard' }; { const C_ = cast; cast = k => k === 'noh' ? PIL.noh ||= TW.irsf : C_(k); }
// ---------- میان‌پردهٔ وسط مرحله ----------
function storyCut(list, fn) { // جت‌ها کنار می‌روند و بعد همان‌جا که بودند ادامه می‌دهند
  const keep = crafts, back = () => { crafts = keep; G.mode = 'fly'; last = performance.now(); IN.gun = false; IN.keys.clear(); if (P && P.ax) { camF = P.ax.f; camU = [0, 1, 0]; setAim(P.ax.f); } fn(); }; G.cut ? playCine(list, back) : back();
}
// ---------- جای فرود عقاب در کلوت‌ها ----------
let KSPOT = null;
function kalSpot() { // دشت صاف بین تیغه‌ها
  if (KSPOT && KSPOT.seed === W.seed) return KSPOT.p; let best = null, bs = 1e9; const c = LND.kal; for (let i = 0; i < 1400; i++) { const a = i * 2.39996, r = Math.sqrt(i / 1400) * 1500, x = c.x + Math.cos(a) * r, z = c.z + Math.sin(a) * r; if (onWater(x, z)) continue; const y = groundAt(x, z); let s = 0, hi = 0; for (let k = 0; k < 8; k++) { const q = k * .785; for (const R of [30, 60, 90]) s += Math.abs(groundAt(x + Math.cos(q) * R, z + Math.sin(q) * R) - y) * (R < 80 ? 1 : .5); hi = Math.max(hi, groundAt(x + Math.cos(q) * 260, z + Math.sin(q) * 260) - y); } s -= Math.min(hi, 60) * .6; if (s < bs) { bs = s; best = [x, y, z]; } }
  KSPOT = { seed: W.seed, p: best }; return best;
}
// عملیات زمینی فقط در مرحلهٔ نجات
{ const S_ = startOp; startOp = d => { if (G.story && G.story.m.noOps) return; S_(d); }; }
{ const E_ = endPilot; endPilot = how => {
  const s = G.story; if (!s) return E_(how); if (!G.pilot) return; if (how === 'skip') return say(s.m.us ? 'راه میان‌بر نیست.' : 'عقاب منتظر توست؛ راه میان‌بر نیست.'); if (s.over) return; s.how = how; E_(how); P.dead = 1e9; G.msgs = [];
  storyDone(how === 'rescued', how === 'rescued' ? 'عقاب را از کلوت‌ها بیرون آوردی.' : how === 'captured' ? 'دشمن زودتر به عقاب رسید.' : 'عقاب زیر آتش زخمی شد و دیگر نتوانست ادامه بدهد.');
}; }
{ const W_ = walk; walk = (d, dt) => { // زیر آتش نمی‌شود سوار شد
  const s = G.story, o = s && s.m.foot && !d.u && !d.dr && myOp(d), h = o && o.H.find(h => h.team === d.team && h.down); if (h) { s.near = o.M.filter(m => m.team !== d.team && aliveM(m) && flat(m.pos, d.pos) < 95).length; if (s.near > 2) { h.down = false; W_(d, dt); h.down = true; if (doorDist(h, d.pos) < 4 && !(s.nag > G.t)) { s.nag = G.t + 4; say('زیر این آتش نمی‌شود بلند شد. اول دورتادور را پاک کن.', 'bad'); } return; } } W_(d, dt); if (h && d.st === 'foot' && flat(h.pos, d.pos) < 6.6) { d.st = 'ride'; d.t = 0; d.h = h; o.go = true; d.yaw = 0; d.pitch = 0; say('سوار شدی. هلیکوپتر بلند می‌شود.', 'good'); } // از هر طرف بدنه سوار می‌شود
}; }
// ---------- قطع برق ----------
{ const S_ = radarSnr; radarSnr = (rd, from, t) => G.dark && (rd === RADAR.search || rd === RADAR.sam || rd === RADAR.aaa || rd === RADAR.cab) ? -99 : S_(rd, from, t); }
{ const S_ = scopeFace; scopeFace = (g, rd) => { if (!G.dark || G.side === 'us') return S_(g, rd); X.save(); X.fillStyle = 'rgba(4,6,6,.88)'; X.strokeStyle = 'rgba(150,160,150,.35)'; X.lineWidth = 1.4 * (g.z || 1); X.beginPath(); if (g.full) X.arc(g.cx, g.cy, g.R0, 0, 7); else X.rect(g.cx - g.S / 2, g.cy - g.H, g.S, g.H); X.fill(); X.stroke(); X.restore(); if (G.t % 1.4 < 1) txt('برق قطع', g.cx, g.full ? g.cy + 5 : g.cy - g.H / 2, 15 * (g.z || 1), C.bad, 'center', 800); }; }
{ const L_ = lampPools; lampPools = () => { if (!G.dark) L_(); }; }
{ const S_ = switchPlane; switchPlane = i => { const s = G.story; if (!s || !s.m.seats) return S_(i); const q = roster()[i]; if (!q || !q.ground) return say('امشب جنگ روی زمین است: ۸ سام، ۹ توپ، ۰ اتاقک.'); if (G.dark && q.id === 'cab') return say('اتاقک برق ندارد؛ اول ژنراتور باید راه بیفتد.', 'bad'); SEATSW(i); }; }
{ const U_ = succeed; succeed = () => { if (!(G.story && G.story.m.seats)) return U_(); const L = [P.spec.id, 'aaa', ...(G.dark ? [] : ['cab', 'sam'])]; let u = null; for (const id of L) if (!u) u = seat(byId(id)); if (!u) return storyDone(false, 'همهٔ پدافندها از کار افتادند.'); take(u); say(`${u.unit.name}: حالا با این بزن.`); }; }
function adForce(t, v) { // نوع یک سایت را عوض می‌کند
  t.v = v; const A = adOf(t); Object.assign(t, { name: A.name, hp: A.hp, max: A.hp, seat: null, mag: A.mag, dep: 1, el: .3 }); t.net = A.spd ? adNet(t) : null; adPose(t, 1); return t;
}
// پهپاد انتحاری: مسیر آماده تا ساختمان، پایین و آرام؛ آخرش شیرجه
function kamikaze(s, t, ang, dist, v, h) {
  const A = [t.pos[0] + Math.sin(ang) * dist, 0, t.pos[2] + Math.cos(ang) * dist], L = dist - 420, q0 = byId('mq20', PLANES), at = d => { const k = clamp(d / dist, 0, 1), x = lerp(A[0], t.pos[0], k), z = lerp(A[2], t.pos[2], k); let y = 0; for (const e of [0, 250, 500]) { const j = clamp((d + e) / dist, 0, 1); y = Math.max(y, groundAt(lerp(A[0], t.pos[0], j), lerp(A[2], t.pos[2], j))); } return [x, y, z]; };
  let d = 0, y = at(0)[1] + h; const p0 = at(0); p0[1] = y; const c = newCraft({ ...q0, name: 'پهپاد انتحاری' }, 'us', p0, hdg(p0, t.pos), { name: 'پهپاد انتحاری', hp: lvl(34, 44, 54), max: 54, load: {}, flares: 0, speed: v }); c.w9 = rnd(6);
  c.rail = (c, dt) => { d += v * dt * (d > L ? 1.25 : 1); const p = at(d), w = 26 * Math.sin(d / 330 + c.w9) * (1 - smooth(L - 900, L, d)), n = [Math.cos(ang), 0, -Math.sin(ang)]; if (d < L) y = lerp(y, p[1] + h, 1 - Math.exp(-dt * .7)); else { c.y0 ??= y; y = lerp(c.y0, t.pos[1], (d - L) / (dist - L)); } if (d >= dist - 6) { c.boom = t; return null; } return [p[0] + n[0] * w, y, p[2] + n[2] * w]; };
  crafts.push(c); return c;
}
function drawEar(w, h) { // صدای موتور: فقط جهت، بدون فاصله
  const s = G.story; if (!s || !s.ear || !P.unit || P.dead || G.mode !== 'fly') return; for (const c of crafts) { if (c.team === 'ir' || known(c) || V.dist(c.pos, P.pos) > 7500) continue; const a = wrap(Math.atan2(camF[0], -camF[2]) - Math.atan2(c.pos[0] - P.pos[0], -(c.pos[2] - P.pos[2]))), x = w / 2 - clamp(a / 1.2, -1, 1) * w * .34, y = h - 138, k = clamp(1.25 - V.dist(c.pos, P.pos) / 7500, .3, 1); X.globalAlpha = k * (.6 + .4 * Math.sin(G.t * 9)); X.strokeStyle = C.sand; X.lineWidth = 2.4; for (const r of [7, 13, 19]) { X.beginPath(); X.arc(x, y, r, -2.3, -.85); X.stroke(); } X.globalAlpha = 1; if (Math.abs(a) > 1.2) txt(a > 0 ? '◀' : '▶', x + (a > 0 ? -24 : 24), y - 4, 16, C.sand, 'center', 800); }
  txt('صدای موتور', w / 2, h - 114, 12.5, C.dim, 'center', 600);
}
{ const H_ = drawHud; drawHud = (w, h) => { H_(w, h); const s = G.story; if (!s || G.mode !== 'fly' && G.mode !== 'pause') return; if (G.pilot || !P.dead && (inSight() || inCab())) storyHud(w, h); drawEar(w, h); if (s.eg && !G.pilot && !P.dead) mark(V.add(s.eg.pos, [0, 6, 0]), 'عقاب', C.good, w, h); if (s.dest && !G.pilot && !P.dead) mark(s.dest, 'خط پدافند خودی', C.good, w, h); }; }

// ---------- نماهای مشترک ----------
const jetPair = (at, yaw, v, L) => () => duo(at, yaw, v, L), YK = () => hdg(LND.kal ? [LND.kal.x, 0, LND.kal.z] : [0, 0, 0], baseP(0, 0));
const oqSpot = () => { const p = kalSpot(); if (!site || Math.hypot(site.x - p[0], site.z - p[2]) > 5) makeSite(p[0], p[2]); const h = site.hide.find(h => !h.low) || site.hide[0] || { x: p[0], z: p[2] }; return above(h.x, h.z, 0); };
const nearOq = (o, u, y, v) => { const c = Math.cos(o.yaw), s = Math.sin(o.yaw); return [o.p[0] + u * c - v * s, o.p[1] + y, o.p[2] - u * s - v * c]; }; // u راست، v جلو
const oqAct = clip => { const p = oqSpot(), c = V.sub([site.x, 0, site.z], p), yaw = flatYaw(V.norm([c[0], 0, c[2]])); return man1('oq', p, yaw, clip); };

STORY[2].outro = (O => s => { const L = O(s); L[L.length - 1].text = 'پایان فصل اول. فصل دوم: سقوط عقاب.'; return L; })(STORY[2].outro);
STORY.push(
  { // ---------- ۴ ----------
    title: 'سقوط عقاب', time: 'day', noOps: true, armor: () => lvl(.3, .42, .7), // چند به یک است؛ جت تو کمی جان‌سخت‌تر
    brief: 'گشت بالای کلوت‌ها با عقاب و توفان. این بار یک اسکادران کامل می‌آید و باید زیر آتش عقب بنشینی.', done: 'برگشتی. عقاب نه.',
    setup(s) {
      const K = LND.kal, E = s.E = kalSpot(), y0 = Math.max(groundAt(K.x, K.z), E[1]) + 1050, A = [K.x + 3600, y0, K.z - 4100], yaw = hdg(A, [K.x, 0, K.z]), a = axes(yaw, 0); s.y0 = y0; putMe(A, yaw, 200, { ...P.spec.load });
      const m = s.oq = newCraft(byId('mig29'), 'ir', V.add(V.add(A, a.r, -140), a.f, 60), yaw, { speed: 195, name: 'عقاب' }), t = s.tuf = newCraft(byId('su35'), 'ir', V.add(V.add(A, a.r, 170), a.f, 40), yaw, { speed: 195, name: 'توفان' });
      const calm = (dx, x) => c => crafts.some(q => q.team === 'us' && known(q)) ? null : steer(c, V.add(V.add(P.pos, P.ax.r, dx), P.ax.f, x), clamp(P.speed + 5, 150, 280)); m.brain = calm(-150, 900); t.brain = calm(190, 900); crafts.push(m, t); s.kills0 = 0;
      s.goal = 'با عقاب و توفان گشت بزن'; s.hint = 'به طرف کلوت‌ها برو'; s.bars = []; tell('tuf', 'یک گشت خشک‌وخالی دیگر. دست‌کم هوا خوب است.|yek gaSte xoSko xAliye digar. dastekam havA xub ast', 1); tell('oq', 'شاهین، بعد از این پرواز، شام با من. قول می‌دهم.|SAhin, bad az in parvAz SAm bA man. qol midaham', 6);
    },
    foes(s, L, R, dir, dh) { // دشمن از یک جهت، بیرون از دید
      const a = axes(dir, 0); L.forEach((id, i) => { const p = V.add(V.add(P.pos, a.f, R), a.r, (i - (L.length - 1) / 2) * 420); p[1] = Math.max(P.pos[1] + dh + i % 2 * 140, groundAt(p[0], p[2]) + 500); const q = byId(id, PLANES), c = newCraft(q, 'us', p, hdg(p, P.pos), { hp: q.hp * lvl(.5, .62, .8), max: q.hp * .85, flares: 2 + D().n, fireCd: lvl(12, 9, 6) + i * lvl(6, 4, 3), speed: 260 }); trimLoad(c); c.trk = G.t; crafts.push(c); }); SND.beep(880, .25); if (!P.target) pickTarget();
    },
    fall(s) { // عقاب می‌افتد: میان‌پرده، بعد چتر بالای کلوت‌ها
      const c = s.oq, held = s.held = clamp(s.cov / s.T, 0, 1); s.ph = 2; s.oq = null; const at = c.pos.slice(); crafts = crafts.filter(q => q !== c);
      storyCut(s.m.shotDown(at), () => {
        const E = s.E, d = s.eg = { team: 'ir', st: 'hang', t: 0, T: 9, B: frameOf(0), vel: [0, -9, 0], pos: [E[0] - 40, E[1] + 420, E[2] - 20], yaw: rnd(6), pitch: 0, w: [0, 0, 0], name: 'عقاب', op: 1 }; downed.push(d); s.mark = 0; s.time = lvl(130, 110, 95); s.goal = 'جای فرود عقاب را ثبت کن'; s.hint = 'پایین و نزدیک از بالای چترش رد شو'; s.bars = [{ n: 'ثبت محل', k: 0 }]; P.safe = Math.max(P.safe, 2.5);
        tell('me', 'عقاب! عقاب، جواب بده!|oqAb! oqAb, javAb bede!', .3); tell('base', 'شاهین، برگرد. این دستور است.|SAhin, bargard. in dastur ast', 3); tell('me', 'یک چتر دیدم. اول جایش را پیدا می‌کنم.|yek catr didam. avval jAyaS rA peydA mikonam', 6); s.held = held;
        const n = lvl(1, 2, 3) - crafts.filter(q => q.team === 'us').length; if (n > 0) s.m.foes(s, ['f16', 'f18', 'f16'].slice(0, n), 7000, hdg(P.pos, E) + rnd(-.4, .4), 500);
      });
    },
    step(s, dt) {
      const foe = crafts.filter(c => c.team === 'us'), t = s.tuf; if (P.fuel < 1500) P.fuel = 1500; if (t && t.alive) t.hp = Math.max(t.hp, t.max * .3);
      if (s.ph === 0) {
        if (!s.c1 && (G.t > 13 || flat(P.pos, s.E) < 2600)) { s.c1 = G.t; s.m.foes(s, ['f16', 'f18'], 7800, hdg(P.pos, s.E), 200); s.goal = 'دو مهاجم را بزن'; s.hint = 'توفان و عقاب کنارت می‌جنگند'; tell('base', 'دو نقطه، روبه‌رو. مثل دفعهٔ قبل.|do noqte, rubero. mesle dafeye qabl'); tell('tuf', 'اولی مال من!|avvali mAle man!', 2); }
        if (s.c1 && (!foe.length && G.t > s.c1 + 5 || G.t > s.c1 + 65)) { // اسکادران کامل
          s.ph = 1; s.at1 = G.t; s.cov = 0; s.T = lvl(48, 55, 60); s.m.foes(s, lvl(['f15', 'f16', 'f18'], ['f15', 'f16', 'f18', 'f16'], ['f15', 'f22', 'f18', 'f16', 'f15']), 8600, hdg(P.pos, V.add(s.E, [-900, 0, 2600])), 700); const c = s.oq; c.brain = null; c.hp = c.max; const from = c.pos.slice(), to = [s.E[0] + 300, s.y0 - 500, s.E[2] - 200], l = flat(from, to), v = clamp(l / s.T, 95, 210); let q = 0, x = from; const dir = V.norm([to[0] - from[0], 0, to[2] - from[2]]);
          c.load = {}; c.rail = (c, dt) => { q += v * dt; const k = clamp(q / Math.max(l, 1), 0, 1); if (q > l) { const a = (q - l) / 700; x = [to[0] + dir[0] * Math.sin(a) * 700 + dir[2] * (1 - Math.cos(a)) * 700, to[1] - (q - l) * .02, to[2] + dir[2] * Math.sin(a) * 700 - dir[0] * (1 - Math.cos(a)) * 700]; } else x = [lerp(from[0], to[0], k), lerp(from[1], to[1], smooth(0, 1, k)), lerp(from[2], to[2], k)]; const g = groundAt(x[0], x[2]) + 260; return [x[0], Math.max(x[1], g), x[2]]; };
          let i = 0; for (const f of crafts) if (f.team === 'us') { const n = i++; f.prey = () => s.oq && s.oq.alive && n < 2 && V.dist(P.pos, f.pos) > 2300 ? s.oq : null; } s.guard = c; s.goal = 'عقاب را پوشش بده'; s.hint = 'یک موتورش از کار افتاده؛ مهاجم‌ها را از پشتش دور کن'; s.bars = [{ n: 'عقاب', k: 1 }, { n: 'فرصت عقاب', k: 0, c: C.ally }];
          tell('base', 'همه برگردید! یک اسکادران کامل است. تکرار می‌کنم، برگردید!|hame bargardid! yek eskAdrAn kAmel ast. tekrAr mikonam, bargardid!'); tell('oq', 'خوردم… موتور راستم خاموش شد. عقب می‌مانم.|xordam. motore rAstam xAmuS Sod. aqab mimAnam', 3); tell('tuf', 'من جلوشان را می‌گیرم!|man jeloSAn rA migiram!', 7);
        } return;
      }
      if (s.ph === 1) {
        const c = s.oq; s.cov += dt; for (const f of foe) if (f.prey && f.prey() === c && V.dist(f.pos, c.pos) < 4500) c.hp = Math.max(1, c.hp - c.max * dt * lvl(.009, .013, .016)); s.bars[0].k = c.hp / c.max; s.bars[0].v = `${fa(Math.max(0, c.hp / c.max * 100))}٪`; s.bars[0].c = c.hp < c.max * .35 ? C.bad : C.good; s.bars[1].k = s.cov / s.T; if (Math.random() < dt * 16) puff(V.add(c.pos, c.ax.f, -6), V.mul(c.vel, .3), 2.6, 2.4, 13, [.10, .10, .10], { a: .7, hot: .6, cool: 5 });
        if (s.cov > s.T * .5) once(s, 'mid', () => tell('oq', 'شاهین، اگر نرسیدم… به مادرم خودت بگو.|SAhin, agar naresidam, be mAdaram xodat begu')); if (s.cov >= s.T || c.hp <= 1 || !c.alive) s.m.fall(s); return;
      }
      s.time = s.ph === 2 ? s.time - dt : undefined; if (t && t.alive) { const L = foe.slice().sort((a, b) => V.dist(a.pos, P.pos) - V.dist(b.pos, P.pos)); L.forEach((f, i) => { f.prey = i < lvl(1, 1, 2) ? null : () => t; }); } // توفان بقیه را سرگرم می‌کند
      if (s.ph === 2) {
        const d = s.eg, l = flat(P.pos, d.pos), H = lvl(520, 440, 380), ok = l < 850 && P.pos[1] - s.E[1] < H; s.mark = clamp(s.mark + (ok ? dt / 3.2 : 0), 0, 1); s.bars[0].k = s.mark; s.bars[0].v = l > 850 ? `${fa(l)} متر` : ok ? 'در حال ثبت' : 'پایین‌تر برو'; s.bars[0].c = ok ? C.good : C.sand;
        if (s.time <= 0) return storyDone(false, 'جای فرود عقاب پیدا نشد و دشمن زودتر رسید.');
        if (s.mark >= 1) { s.ph = 3; s.t3 = G.t; const u = V.norm([s.E[0] - BASE().x, 0, s.E[2] - BASE().z]), L = flat(s.E, [BASE().x, 0, BASE().z]); s.line = L - 6800; s.dest = [BASE().x + u[0] * s.line, 0, BASE().z + u[2] * s.line]; s.dest[1] = groundAt(s.dest[0], s.dest[2]) + 350; s.L0 = Math.max(500, flat(P.pos, BASE_()) - s.line); s.eg = null; s.goal = 'برگرد پشت خط پدافند'; s.hint = 'Shift: پس‌سوز؛ درگیر نشو'; s.bars = [{ n: 'تا خط پدافند', k: 0, c: C.ally }]; SND.beep(780, .1); SND.beep(1170, .25); tell('me', 'زنده است! دارد دست تکان می‌دهد. جایش ثبت شد.|zende ast! dArad dast tekAn midahad. jAyaS sabt Sod'); tell('base', 'حالا برگرد، شاهین. برایش برمی‌گردیم.|hAlA bargard, SAhin. barAyaS barmigardim', 4); const n = lvl(1, 2, 4) - crafts.filter(q => q.team === 'us').length; if (n > 0) s.m.foes(s, ['f15', 'f18', 'f16', 'f15'].slice(0, n), 6200, hdg(P.pos, s.E), 500); if (t && t.alive) t.brain = c => steer(c, [s.dest[0], s.dest[1] + 900, s.dest[2]], 290); }
        return;
      }
      const l = flat(P.pos, BASE_()) - s.line; s.bars[0].k = 1 - clamp(l / s.L0, 0, 1); s.bars[0].v = f0(Math.max(0, l)); if (l < s.L0 * .5) once(s, 'half', () => tell('tuf', 'شاهین… من باید پیش او می‌ماندم.|SAhin, man bAyad piSe u mimAndam')); if (l <= 0) storyDone(true, 'جای عقاب ثبت شد و از زیر آتش بیرون آمدی.');
    },
    hurt(s, c, n, by) {
      const b = by && (by.by || by), al = b && b !== P && b.team === 'ir';  if (c === P) return false; if (c.team === 'us' && al) { if (c.hp - n <= 0) { if (s.ak >= lvl(2, 1, 1)) { c.hp = Math.max(1, Math.min(c.hp, c.max * .2)); return true; } s.ak = (s.ak || 0) + 1; } return false; }
      if (c === s.tuf) { c.hp = Math.max(c.max * .3, c.hp - n * .3); return true; } if (c === s.oq) { c.hp = s.ph === 1 ? Math.max(1, c.hp - n * lvl(.3, .42, .55)) : Math.max(c.max * .5, c.hp - n * .2); return true; } return false;
    },
    rate: s => s.held > .98 && P.hp > P.max * .5 ? 3 : s.held > .6 ? 2 : 1,
    rows: s => [['پوشش عقاب', `${fa((s.held || 0) * 100)}٪`], ['سلامت جت تو', `${fa(Math.max(0, P.hp / P.max * 100))}٪`], ['جت دشمن سرنگون‌شده', fa(G.stats.kills)]],
    shotDown(at) {
      const E = kalSpot(), yaw = hdg([E[0], 0, E[2]], [E[0] + 900, 0, E[2] - 600]), p0 = [E[0] - 200, E[1] + 900, E[2] + 100], burn = (c, dt) => { if (Math.random() < dt * 60) puff(V.add(c.pos, c.ax.f, -5), V.add(V.mul(c.vel, .5), rand3(), 3), rnd(1.6, 3), 2.2, 11, [.09, .09, .09], { a: .85, hot: 1.3, cool: 3 }); };
      const jet = sink => ({ init: () => { duo(p0, yaw, 150, [['mig29', 0, 0, 0]]); crafts[0].pitch0 = sink; crafts[0].roll0 = .25; }, step: (t, dt) => burn(crafts[0], dt) });
      return [
        sc(3.6, ['oq', 'دیگر جواب نمی‌دهد. می‌پرم!|digar javAb nemidahad. miparam!'], { tone: 41, ...jet(-.06), cam: (t, k) => ({ p: rel(crafts[0], lerp(-17, -11, k), 3, lerp(15, 9, k)), at: rel(crafts[0], 2, .5, -2), fov: .72 }) }),
        sc(4.6, '', { tone: 38, ...jet(-.12), step: (t, dt) => { const c = crafts[0]; if (c) burn(c, dt); if (t > .7 && !cine.ej && c) { cine.ej = 1; downed = []; addDowned(c); SND.boom(20, 14, { p: c.pos }); } if (t > 2.1 && c) { breakUp(c, { pos: V.add(c.pos, [0, -3, 0]) }); crafts = []; } const g = G.mode; updateDowned(dt); }, init: () => { jet(-.12).init(); cine.ej = 0; downed = []; cine.w = null; }, cam: (t, k) => { const d = downed[0], c = crafts[0], f = d ? d.pos : c.pos; cine.w ||= rel(c, 26, 7, 52); return { p: cine.w, at: f, fov: lerp(.7, .38, k) }; } }),
        sc(4.4, 'بیسیم عقاب ساکت شد.', { tone: 36, init: () => { wrecks = []; downed = [{ team: 'ir', st: 'hang', t: 0, T: 9, B: frameOf(0), vel: [0, -9, 0], pos: [E[0], E[1] + 210, E[2]], yaw: yaw, pitch: 0, w: [0, 0, 0], name: 'عقاب', op: 1 }]; }, step: (t, dt) => updateDowned(dt), cam: (t, k) => ({ p: V.add(downed[0].pos, [lerp(16, 24, k), 5, lerp(-20, -30, k)]), at: V.add(downed[0].pos, [0, 1.5, 0]), fov: .8 }) }),
        sc(3.4, ['me', 'عقاب… صدایم را داری؟|oqAb, sedAyam rA dAri?'], { tone: 36, init: () => { downed = []; duo([p0[0] + 900, p0[1] + 300, p0[2]], yaw, 200, [['f14', 0, 0, 0]]); }, cam: (t, k) => ({ p: rel(crafts[0], lerp(12, 9, k), 2.6, lerp(17, 14, k)), at: rel(crafts[0], -3, .8, 2), fov: .6 }) }),
      ];
    },
    intro: () => {
      const y = () => axes(hdg([LND.kal.x + 3600, 0, LND.kal.z - 4100], [LND.kal.x, 0, LND.kal.z]), 0), at = [LND.kal.x + 3300, groundAt(LND.kal.x + 3300, LND.kal.z - 3800) + 900, LND.kal.z - 3800], yaw = hdg([LND.kal.x + 3600, 0, LND.kal.z - 4100], [LND.kal.x, 0, LND.kal.z]), tri = () => duo(at, yaw, 200, [['f14', 0, 0, 0], ['mig29', -30, 3, -6], ['su35', 34, 5, -12]]), two = () => [['oq', -.6, 0], ['me', .55, -.1]].map(([k, u, v]) => { const a = stand(u, v); return man1(k, a, face(a, stand(u * -1.1, -2.6))); });
      return [
        sc(4.8, 'فصل دوم: شب کویر. سه روز بعد.', { tone: 49, init: () => { }, cam: (t, k) => ({ p: baseP(lerp(-420, -360, k), -130, lerp(24, 14, k)), at: baseP(-200, 40, 6), fov: .7 }) }),
        sc(4.8, ['oq', 'مادرم برایت کلوچه فرستاده. برگشتیم می‌دهم.|mAdaram barAyat koluce ferestAde. bargaStim midaham'], { low: true, folk: two, cam: (t, k) => ({ p: V.add(stand(.2 + k * .2, -2.0), [0, 1.62, 0]), at: V.add(stand(-.45, 0), [0, 1.56, 0]), fov: .6, low: 1 }) }),
        sc(4, ['me', 'پس حواست باشد برگردی.|pas havAsat bASad bargardi'], { low: true, folk: two, cam: (t, k) => ({ p: V.add(stand(-.5 + k * .1, -1.9), [0, 1.66, 0]), at: V.add(stand(.5, 0), [0, 1.58, 0]), fov: .54, low: 1 }) }),
        sc(4.8, 'عقاب، شاهین و توفان، بالای کلوت‌ها.', { tone: 58, init: tri, cam: (t, k) => ({ p: rel(crafts[0], lerp(-60, -34, k), lerp(16, 9, k), lerp(50, 34, k)), at: rel(crafts[0], 2, 1, -8), fov: .8 }) }),
      ];
    },
    outro: () => [
      sc(4.8, 'پایگاه، غروب. یک آشیانه خالی است.', { tone: 41, low: true, init: () => { G.time = 'dusk'; crafts = []; downed = []; }, folk: () => { const a = stand(0, 0); return [man1('me', a, face(a, stand(-6, 14)))]; }, cam: (t, k) => ({ p: V.add(stand(1.1 - k * .4, -3.6), [0, 1.75, 0]), at: V.add(stand(-.6, 4), [0, 1.5, 0]), fov: .7, low: 1 }) }),
      sc(4.8, ['tuf', 'من رفتم دنبال شکار. باید پیش او می‌ماندم.|man raftam donbAle SekAr. bAyad piSe u mimAndam'], { low: true, tone: 41, folk: () => [['tuf', .5, 0, 'hips'], ['me', -.7, .1, 'stand']].map(([k, u, v, c]) => { const a = stand(u, v); return man1(k, a, face(a, stand(u * -.6, -2.6)), c); }), cam: (t, k) => ({ p: V.add(stand(-.35 + k * .15, -1.9), [0, 1.66, 0]), at: V.add(stand(.45, 0), [0, 1.6, 0]), fov: .52, low: 1 }) }),
      sc(5, ['ost', 'مختصاتش را داریم. پیش از سپیده، می‌رویم بیاوریمش.|moxtasAtaS rA dArim. piS az sepide, miravim biyAvarimaS'], { low: true, tone: 46, folk: () => { const a = stand(0, 0); return [man1('ost', a, face(a, stand(-2, -6)))]; }, cam: (t, k) => ({ p: V.add(stand(-.9 + k * .2, -2.2), [0, 1.68, 0]), at: V.add(stand(0, 0), [0, 1.6, 0]), fov: .52, low: 1 }) })],
    lose: scold('ترس عیب نیست. تنها گذاشتن رفیق عیب است.|tars eyb nist. tanhA gozAStane rafiq eyb ast'),
  },
  { // ---------- ۵ ----------
    title: 'نجات', time: 'dawn', foot: true, quiet: true, brief: 'هلیکوپتر را بین کلوت‌ها ببر، نیروها را پیاده کن و عقاب را پیش از رسیدن زره‌پوش‌های دشمن بیرون بیاور.', done: 'عقاب برگشت.',
    setup(s) {
      const c = P; crafts = []; P.dead = 1e9; P.alive = false; const p = oqSpot(); p[1] += .95; P.pos = [p[0], p[1] + 400, p[2]]; const d = G.pilot = { me: true, team: 'ir', c, gone: true, look: true, st: 'foot', t: 0, T: 40, t0: 0, B: frameOf(0), vel: [0, 0, 0], pos: p, lx: 0, ly: 0, yaw: 0, pitch: 0, w: [0, 0, 0], roll: 0, bob: 0, crouch: 1, hidden: true, told: true, fade: 0, hp: 1 }; downed.push(d);
      startOp(d); const o = s.o = myOp(d); d.seen = V.add([site.x, 0, site.z], [rnd(-20, 20), 0, rnd(-20, 20)]); o.far = 2150; o.wv = lvl(0, 1, 1); o.T = lvl([], [o.T[0]], o.T); if (o.T[0]) o.T[0].wait = lvl(0, 135, 95); if (o.T[1]) o.T[1].wait = 190; s.eh = o.H.find(h => h.team === 'us'); s.eh.wait = 1; startLift(d, o, true); for (const h of o.C) h.wait = 26; const h = o.H.find(h => h.team === 'ir'); h.hp = 1; setU(d, 'heli', h); d.u.yaw = h.yaw; d.u.fade = 1;
      s.h0 = h; s.T = s.time = lvl(480, 420, 380); s.goal = 'هلیکوپتر را به عقاب برسان'; s.hint = 'دود سبز را دنبال کن؛ لای تیغه‌ها پایین بمان'; s.bars = [{ n: 'سلامت عقاب', k: 1 }]; G.msgs = []; tell('noh', 'شاهین، سرگرد رعد هستم. گروه من آماده است.|SAhin, sargord rad hastam. goruhe man AmAde ast', .6); tell('oq', 'صدای هلیکوپتر می‌شنوم… ولی فقط مال شما نیست.|sedAye helikopter miSenavam. vali faqat mAle SomA nist', 6);
    },
    step(s, dt) {
      const d = G.pilot, o = s.o; if (!d) return; s.time -= dt; if (o.cmd === 'heli' && flat(s.h0.pos, d.pos) > 1600 && s.eh.wait > 0) s.eh.wait = 1; // دشمن هم‌زمان با تو می‌رسد
      const hp = d.hp ?? 1; s.bars[0].k = hp; s.bars[0].v = `${fa(hp * 100)}٪`; s.bars[0].c = hp < .4 ? C.bad : C.good; const foe = o.M.filter(m => m.team === 'us' && aliveM(m)).length; s.lost = s.lost || 0; for (const m of o.M) if (m.team === 'ir' && m.hp <= 0 && !m.cnt) { m.cnt = 1; s.lost++; }
      if (d.st === 'ride') { s.goal = 'عقاب سوار شد'; s.hint = ''; once(s, 'ride', () => tell('noh', 'عقاب با ماست! بلند شو، بلند شو!|oqAb bA mAst! boland So, boland So!')); s.time = Math.max(s.time, 5); return; }
      if (s.time <= 0) { releaseU(d); G.pilot = null; downed = []; P.dead = 1e9; return storyDone(false, 'ستون زرهی دشمن رسید و راه بسته شد.'); } if (s.time < 60) once(s, 'min', () => tell('base', 'یک دقیقه تا رسیدن ستون زرهی. عجله کنید!|yek daqiqe tA residane sotune zerehi. ajale konid!'));
      s.down = s.down || o.H.some(h => h.team === 'ir' && h.down); if (o.cmd === 'war' && !s.down) { s.goal = 'هلیکوپتر خودش می‌آید'; s.hint = 'پنهان بمان تا بنشیند'; } else if (o.cmd === 'war') {
        once(s, 'land', () => { s.landT = G.t; tell('noh', 'پیاده شدیم. دایره ببندید!|piyAde Sodim. dAyere bebandid!', .5); tell('oq', 'سربازهایشان نزدیک خانهٔ خرابه‌اند. من تکان نمی‌خورم.|sarbAzhAyeSAn nazdike xAneye xarAbeand. man tekAn nemixoram', 5); });
        const near = o.M.filter(m => m.team === 'us' && aliveM(m) && flat(m.pos, d.pos) < 95).length; if (foe) s.seen = 1; s.clear = o.clear || s.seen && near <= 1 && !o.M.some(m => m.team === 'us' && aliveM(m) && flat(m.pos, d.pos) < 40) && G.t > s.landT + 25; s.bars[1] = { n: 'دشمن روی زمین', k: clamp(foe / 9, 0, 1), v: fa(foe), c: C.bad }; const mine = !d.u && !d.dr;
        s.goal = s.clear ? mine ? 'با عقاب به هلیکوپتر برو' : 'راه باز است: ۵، هدایت عقاب' : 'دورتادور عقاب را پاک کن'; s.hint = s.clear ? mine ? 'کنار در هلیکوپتر بایست تا سوار شود' : 'بعد او را تا در هلیکوپتر ببر' : '۱ سرباز   ۶ واکنش سریع   ۷ تک‌تیرانداز';
        if (s.clear) once(s, 'open', () => tell('noh', 'راه باز است. عقاب، بدو طرف هلیکوپتر!|rAh bAz ast. oqAb, bodo tarafe helikopter!'));
      } else if (flat(s.h0.pos, d.pos) < 900) once(s, 'close', () => tell('oq', 'می‌بینمتان! دود سبز روشن است.|mibinametAn! dude sabz roSan ast'));
      if (hp < .55) once(s, 'hp', () => tell('oq', 'دارند نزدیک می‌شوند… زود باشید!|dArand nazdik miSavand. zud bASid!'));
    },
    rate: s => s.time > s.T * .35 && s.lost < 6 ? 3 : s.time > s.T * .12 ? 2 : 1,
    rows: s => [['زمان مانده', `${fa(Math.max(0, s.time))} ثانیه`], ['نیروی ازدست‌رفته', fa(s.lost || 0)]],
    intro: () => {
      const heli = () => { const p = kalSpot(); downed = []; oqSpot(); const d = { team: 'ir', st: 'x', t: 0, pos: p.slice(), vel: [0, 0, 0], yaw: 0, seen: p }; startOp(d); const o = ops[ops.length - 1]; o.T = []; o.U = []; o.H = [o.H[0]]; const h = o.H[0], a = 2.1; h.wait = 0; h.L = above(p[0] - Math.cos(a) * 900, p[2] - Math.sin(a) * 900, 0); h.pos = above(p[0] + Math.cos(a) * 700, p[2] + Math.sin(a) * 700, 34); h.yaw = flatYaw(V.norm(V.sub(h.L, h.pos))); h.vel = V.mul(dirY(h.yaw), 55); cine.h = h; };
      const ho = (d, line, o) => sc(d, line, { ...o, ops: true, init: heli, step: (t, dt) => updateOps(dt) });
      return [
        sc(4.8, 'کلوت‌ها، پیش از سپیده. عقاب دوازده ساعت است تنهاست.', { tone: 41, low: true, init: () => { downed = []; }, folk: () => [oqAct('crouch')], cam: (t, k) => { const o = cine.folk[0]; return { p: nearOq(o, lerp(3.4, 2.4, k), 1.3, 4.6), at: nearOq(o, 0, .9, 0), fov: .75, low: .4 }; } }),
        sc(4.6, ['oq', 'اینجا عقاب… اگر کسی می‌شنود، من هنوز هستم.|injA oqAb. agar kasi miSenavad, man hanuz hastam'], { tone: 41, low: true, folk: () => [oqAct('crouch')], cam: (t, k) => { const o = cine.folk[0]; return { p: nearOq(o, lerp(-.55, -.35, k), 1.02, 1.7), at: nearOq(o, 0, .86, .1), fov: .56, low: .3 }; } }),
        sc(4.6, ['me', 'می‌شنویم، عقاب. داریم می‌آییم.|miSenavim, oqAb. dArim miyAyim'], { tone: 58, ...{}, ops: true, init: heli, step: (t, dt) => updateOps(dt), cam: (t, k) => { const h = cine.h; return { p: V.add(V.add(h.pos, h.F.r, lerp(30, 20, k)), [h.F.f[0] * lerp(30, 14, k), lerp(3, 9, k), h.F.f[2] * lerp(30, 14, k)]), at: V.add(h.pos, [0, 1.5, 0]), fov: .8, low: 2 }; } }),
        ho(4.4, ['noh', 'قانون ما ساده است: کسی جا نمی‌ماند.|qAnune mA sAde ast. kasi jA nemimAnad'], { tone: 65, cam: (t, k) => { const h = cine.h; return { p: V.add(V.add(h.pos, h.F.f, lerp(-46, -34, k)), [0, 10, 0]), at: V.add(V.add(h.pos, h.F.f, 30), [0, -2, 0]), fov: .95, low: 2 }; } }),
      ];
    },
    outro: () => [
      sc(5, ['oq', 'خیلی دیر کردی، شاهین.|xeyli dir kardi, SAhin'], { tone: 65, ops: true, step: (t, dt) => updateOps(dt), cam: (t, k) => { const h = ops[0] && ops[0].H.find(h => h.team === 'ir') || { pos: kalSpot(), F: frameOf(0) }; return { p: V.add(V.add(h.pos, h.F.r, 24), [h.F.f[0] * lerp(32, 18, k), lerp(2, 7, k), h.F.f[2] * lerp(32, 18, k)]), at: V.add(h.pos, [0, 1.6, 0]), fov: .8, low: 1.6 }; } }),
      sc(4.8, ['me', 'کلوچه‌ها را تنها خوردم.|kolucehA rA tanhA xordam'], { tone: 73, low: true, init: () => { ops = []; downed = []; if (site) dropSite(); }, folk: () => [['oq', -.5, 0], ['me', .5, 0], ['tuf', 1.7, .5]].map(([k, u, v]) => { const a = stand(u, v); return man1(k, a, k === 'oq' ? face(a, stand(.4, -2.4)) : face(a, stand(-.6, -2.4)), k === 'tuf' ? 'behind' : ROLE[k].clip); }), cam: (t, k) => ({ p: V.add(stand(lerp(-.4, .4, k), -3), [0, 1.62, 0]), at: V.add(stand(.35, 0), [0, 1.5, 0]), fov: .7, low: 1 }) }),
      sc(4.8, ['tuf', 'عقاب… دفعهٔ بعد، من پشت سرتم. تا آخرش.|oqAb. dafeye bad, man poSte saretam. tA AxareS'], { tone: 58, low: true, folk: () => [['tuf', .5, 0, 'stand'], ['oq', -.8, 0, 'fold']].map(([k, u, v, c]) => { const a = stand(u, v); return man1(k, a, face(a, stand(k === 'tuf' ? -1.2 : .8, -1.6)), c); }), cam: (t, k) => ({ p: V.add(stand(-.7 + k * .2, -1.8), [0, 1.66, 0]), at: V.add(stand(.45, 0), [0, 1.6, 0]), fov: .54, low: 1 }) })],
    lose: scold('هنوز آنجاست. یک بار دیگر.|hanuz AnjAst. yek bAre digar'),
  },
  { // ---------- ۶ ----------
    title: 'شب بی‌رادار', time: 'night', seats: true, noOps: true, brief: 'برق تأسیسات قطع می‌شود و رادارها کور می‌شوند. پشت پدافند بنشین و تا راه افتادن ژنراتور با چشم و دید حرارتی بجنگ.', done: 'تأسیسات سرپا ماند.',
    setup(s) {
      const A = W.targets.filter(t => t.kind === 'aaa'), near = (x, z) => A.slice().sort((a, b) => Math.hypot(a.pos[0] - x, a.pos[2] - z) - Math.hypot(b.pos[0] - x, b.pos[2] - z)); const L = near(0, 900); ['pants', 'tung', 'pants', 'shilka', 'tung', 'mesbah'].forEach((v, i) => adForce(L[i], v)); s.t0 = L[0]; crafts = []; G.dark = false; s.bl = W.targets.filter(t => t.kind === 'bld'); s.n0 = s.bl.length; s.wv = 0; s.gen = 0; s.ear = false;
      P = null; const u = seat(byId('aaa')); L[0].seat ??= null; P = null; while (true) { const q = seat(byId('aaa')); P = q; if (q.unit === s.t0) break; } CAB.on = true; take(P); P.pos = [s.t0.pos[0], s.t0.gy + 7, s.t0.pos[2]]; G.flash = 0; s.goal = 'پشت پدافند آماده باش'; s.hint = '۹ توپ بعدی   ۸ سام   ۰ اتاقک'; s.bars = [{ n: 'تأسیسات', k: 1, v: `${fa(s.n0)} از ${fa(s.n0)}` }];
      tell('ost', 'امشب آسمان زیادی آرام است. چشم از صفحه برندارید.|emSab AsemAn ziyAdi ArAm ast. ceSm az safhe barnadArid', .6); tell('oq', 'دستم در گچ است، ولی پای بیسیم هستم. چشم‌هایت می‌شوم.|dastam dar gac ast, vali pAye bisim hastam. ceSmhAyat miSavam', 5);
    },
    drones(s, n, a0, sp) { const T = s.bl.filter(t => t.alive); for (let i = 0; i < n; i++) { const t = T[(i * 2 + s.wv) % T.length]; kamikaze(s, t, a0 + (i - (n - 1) / 2) * sp, lvl(6800, 6400, 6200) + i * lvl(1100, 850, 700), lvl(78, 88, 98), 210 + i % 3 * 60); } },
    jets(s, L) { L.forEach((id, i) => { const q = byId(id, PLANES), p = [-1500 + i * 1150, 1700 + i * 140, 9200 + i * 500], c = newCraft(q, 'us', p, 0, { hp: q.hp * lvl(.55, .7, .85), max: q.hp, flares: 2 + D().n * 2, speed: 245, fireCd: 3 + i * 4 }); trimLoad(c); crafts.push(c); }); },
    step(s, dt) {
      const foe = crafts.filter(c => c.team === 'us'), left = s.bl.filter(t => t.alive).length, max = lvl(4, 3, 3); s.bars[0].k = left / s.n0; s.bars[0].v = `${fa(left)} از ${fa(s.n0)}`; s.bars[0].c = s.n0 - left >= max - 1 ? C.bad : C.good; for (const t of W.targets) if (t.alive && !G.dark && !s.aid) t.spin += dt * 1.1; if (P.unit) P.unit.ill = P.inEnv && WEAPONS[P.weapon].guid === 'sarh' ? P.target : null;
      for (const c of foe) if (c.boom) { const t = c.boom; crafts = crafts.filter(q => q !== c); c.alive = false; if (P.target === c) P.target = null; explode(c.pos.slice(), 24); if (t.alive) damage(t, 170, null); if (G.mode !== 'fly') return; }
      if (s.n0 - s.bl.filter(t => t.alive).length >= max) return storyDone(false, 'بیشتر تأسیسات از کار افتاد.');
      if (s.ear && P.target && P.target.kind === 'air' && !known(P.target)) { P.target = null; P.lockT = 0; P.inEnv = false; }
      if (s.ear) for (const c of foe) if (P.unit && !P.dead) { const d = V.sub(c.pos, P.pos), l = V.len(d), heat = SGT.th && inSight() && sightOf().heat, r = heat ? lvl(5600, 5000, 4500) : lvl(2900, 2500, 2200); if (l < 1300 || l < r && V.dot(d, camF) > l * Math.cos(Math.max(.16, fov * .62))) if (clearLine(mast(P.unit), c.pos)) c.trk = G.t - 1.6; } // بی‌برق فقط چیزی که در چشمی است دیده می‌شود
      if (!s.wv) { if (G.t > 11) { s.wv = 1; G.dark = s.ear = true; for (const c of crafts) c.trk = undefined; if (P.stt) rdDrop(); SND.burst(.9, 420, 40, .7); SND.beep(110, .9, .16); G.flash = .25; s.genT = lvl(105, 120, 135); s.goal = 'با چشم و دید حرارتی بزن'; s.hint = 'T: دید حرارتی   کلیک راست: زوم'; s.bars[1] = { n: 'ژنراتور', k: 0, c: C.sand }; tell('fani', 'برق رفت! همهٔ رادارها خاموش شدند!|barq raft! hameye rAdArhA xAmuS Sodand!'); tell('oq', 'شاهین، دید حرارتی را بزن. از جنوب صدای موتور می‌آید!|SAhin, dide harArati rA bezan. az jonub sedAye motor miyAyad!', 3); s.m.drones(s, lvl(3, 4, 5), 0, .22); s.at = G.t; } return; }
      if (G.dark) {
        s.gen = clamp(s.gen + dt / s.genT, 0, 1); s.bars[1].k = s.gen; s.bars[1].v = `${fa(s.gen * 100)}٪`;
        if (s.wv === 1 && (!foe.length || s.gen > .55)) { s.wv = 2; const a = Math.random() < .5 ? 1 : -1; s.m.drones(s, lvl(4, 5, 7), a * .85, .16); tell('oq', a > 0 ? 'گروه دوم، از جنوب شرق! پایین می‌پرند.|goruhe dovvom, az jonube Sarq! pAyin miparand' : 'گروه دوم، از جنوب غرب! پایین می‌پرند.|goruhe dovvom, az jonube qarb! pAyin miparand'); }
        if (s.gen > .7) once(s, 'g7', () => tell('fani', 'ژنراتور دارد راه می‌افتد. فقط یک کم دیگر!|ZenerAtor dArad rAh mioftad. faqat yek kam digar!'));
        if (s.gen >= 1) { G.dark = s.ear = false; s.aid = true;  s.wv = 3; s.at = G.t; s.bars.length = 1; SND.beep(330, .3); SND.beep(495, .3, .1); SND.beep(660, .5, .1); s.goal = 'مهاجم‌ها را با رادار بزن'; s.hint = '۰ اتاقک   ۸ سام   ۹ توپ'; tell('fani', 'برق وصل شد! رادارها بالا آمدند!|barq vasl Sod! rAdArhA bAlA Amadand!'); tell('ost', 'حالا جنگنده‌ها می‌آیند. برو داخل اتاقک، شاهین!|hAlA jangandehA miyAyand. boro dAxele otAqak, SAhin!', 3); say('0: نشستن در اتاقک رادار', 'good'); s.m.jets(s, lvl(['f16', 'f18'], ['f16', 'f18', 'f15'], ['f16', 'f18', 'f15', 'typ'])); }
        return;
      }
      if (s.wv === 3 && (!foe.filter(c => !c.rail).length && G.t > s.at + 5 || G.t > s.at + 100)) { s.wv = 4; s.at = G.t; tell('ost', 'موج آخرشان است. نگذار به تالارها برسند!|moje AxareSAn ast. nagozAr be tAlArhA berasand!'); s.m.jets(s, lvl(['f18', 'av8'], ['f15', 'f18', 'av8'], ['f15', 'f18', 'av8', 'f111'])); s.m.drones(s, lvl(1, 2, 3), .5, .3); }
      if (s.wv === 4 && !foe.length && G.t > s.at + 4) { once(s, 'end', () => tell('oq', 'آسمان خالی شد! زدیمشان، شاهین!|AsemAn xAli Sod! zadimeSAn, SAhin!')); storyLater(s, true, `${fa(left)} ساختمان از ${fa(s.n0)} سالم ماند و برق برگشت.`, 5); } else if (s.wv === 4 && G.t > s.at + 170) storyLater(s, true, 'مهاجم‌ها بی‌مهمات عقب نشستند.', 1);
    },
    rate: s => { const n = s.n0 - s.bl.filter(t => t.alive).length; return n === 0 ? 3 : n === 1 ? 2 : 1; },
    rows: s => [['ساختمان سالم', `${fa(s.bl.filter(t => t.alive).length)} از ${fa(s.n0)}`], ['سرنگون‌شده', fa(G.stats.kills)]],
    intro: () => {
      const trio = () => [['ost', 1.3, .5, 'behind'], ['oq', -.7, 0, 'fold'], ['me', .3, .1, 'stand']].map(([k, u, v, c]) => { const a = stand(u, v); return man1(k, a, face(a, stand(u * .1, -3)), c); });
      return [
        sc(4.6, ['ost', 'جت‌ها در تعمیرند. امشب از روی زمین می‌جنگیم.|jethA dar tamirand. emSab az ruye zamin mijangim'], { tone: 46, low: true, init: () => { G.time = 'dusk'; G.dark = false; crafts = []; }, folk: trio, cam: (t, k) => ({ p: V.add(stand(.5 + k * .1, -2.1), [0, 1.68, 0]), at: V.add(stand(1.1, .5), [0, 1.62, 0]), fov: .56, low: 1 }) }),
        sc(4.4, ['oq', 'من پیدایشان می‌کنم، تو بزن. مثل قبل.|man peydAyeSAn mikonam, to bezan. mesle qabl'], { low: true, folk: trio, cam: (t, k) => ({ p: V.add(stand(-1.1 + k * .15, -2.0), [0, 1.64, 0]), at: V.add(stand(-.6, 0), [0, 1.58, 0]), fov: .54, low: 1 }) }),
        orbitSite(4.8, 'شب شد. تأسیسات نطنز، همهٔ چراغ‌ها روشن.', 1500, 430, .7, .35, { tone: 46, init: () => { G.dark = false; G.time = 'night'; crafts = []; } }),
        { ...unitShot('radar', 3.6, 'رادارها می‌چرخند. هنوز.', 44), beep: 880, tone: 41 },
        sc(4.2, 'از جنوب، پایین و بی‌صدا.', { tone: 36, init: () => { crafts = Array.from({ length: 5 }, (_, i) => newCraft(byId('mq20', PLANES), 'us', above((i - 2) * 46, 6200 + Math.abs(i - 2) * 40, 190 + i % 2 * 8), 0, { speed: 90 })); }, cam: (t, k) => ({ p: V.add(mid(), [lerp(-34, 24, k), lerp(-10, 12, k), -95]), at: mid(), fov: .8 }) }),
      ];
    },
    outro: () => [
      orbitSite(4.6, 'سپیده زد و تأسیسات هنوز سرپا بود.', 1500, 400, .2, .7, { tone: 65, init: () => { G.dark = false; crafts = []; G.time = 'dawn'; } }),
      sc(4.8, ['oq', 'بدون رادار، بدون برق. و باز هم زدیمشان.|bedune rAdAr, bedune barq. va bAz ham zadimeSAn'], { tone: 73, low: true, folk: () => [['oq', -.6, 'fold'], ['me', .55, 'stand']].map(([k, u, c]) => { const a = stand(u, 0); return man1(k, a, face(a, stand(u * -1.2, -2.6)), c); }), cam: (t, k) => ({ p: V.add(stand(lerp(-.4, .3, k), -2.6), [0, 1.62, 0]), at: V.add(stand(0, 0), [0, 1.56, 0]), fov: .66, low: 1 }) }),
      sc(5.4, ['ost', 'این بار ما منتظر نمی‌مانیم. فردا، نبرد آخر است.|in bAr mA montazer nemimAnim. fardA, nabarde Axar ast'], { tone: 41, low: true, folk: () => { const a = stand(0, 0); return [man1('ost', a, face(a, stand(-2, -6)))]; }, cam: (t, k) => ({ p: V.add(stand(-1 + k * .2, -2.3), [0, 1.66, 0]), at: V.add(stand(0, 0), [0, 1.6, 0]), fov: .52, low: 1 }) }),
      sc(4.2, 'پایان فصل دوم. ادامه دارد: نبرد آخر.', { tone: 55, init: () => { duo(baseP(-300, 300, 260), BASE().yaw + 1.2, 190, [['f14', 0, 0, 0], ['su35', 36, 4, -26]]); }, cam: (t, k) => ({ p: rel(crafts[0], lerp(-44, -20, k), lerp(4, 14, k), lerp(-40, -58, k)), at: rel(crafts[0], 12, 0, 30), fov: .85 }) })],
    lose: scold('تاریکی بهانه نیست. دوباره.|tAriki bahAne nist. dobAre'),
  },
);
const BASE_ = () => { const s = BASE(); return [s.x, 0, s.z]; };
// صحنه‌هایی که هلیکوپتر و چتر واقعی دارند
{ const F_ = cineFolk; cineFolk = () => { const L = F_(), s = cine && cine.list[cine.i]; return s && (s.ops || downed.length) ? L.concat(peopleList()) : L; }; }
