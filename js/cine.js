'use strict';
/* کات‌سین‌ها با همان موتور بازی اجرا می‌شوند. هر نما: مدت، زیرنویس، چیدن صحنه و دوربین. */
let cine = null;
const ease = k => k * k * (3 - 2 * k), polar = (a, r, y) => [Math.sin(a) * r, y, Math.cos(a) * r];
function playCine(list, done) { cine = { list, done, i: -1, t: 0, all: 0 }; G.mode = 'cine'; G.flash = 0; G.warn = 1e9; nextShot(); }
function nextShot() { cine.i++; cine.t = 0; const s = cine.list[cine.i]; if (!s) return endCine(); if (s.init) s.init(); if (s.beep) SND.beep(s.beep, .5, .06, 'sine'); cineVoice(s); SND.pad(s.tone || 55, s.d); tickCine(0); }
function endCine() { const d = cine.done; cine = null; cineHush(); IN.keys.clear(); G.cineMade = false; d(); }
function tickCine(dt) {
  if (!cine) return; const s = cine.list[cine.i]; cine.t += dt; if (cine.t >= s.d) return nextShot();
  for (const c of crafts) { // حرکت نمایشی بدون فرمان
    c.t += dt; const w = c.t * .9 + c.pos[0] * .01; c.bank = Math.sin(w) * .06 + (c.roll0 || 0); c.pitch = c.pitch0 || 0; c.rollIn = Math.sin(w * 2) * .15; c.pitchIn = Math.sin(w * 1.4) * .1;
    c.ax = axes(c.yaw, c.pitch, c.bank); c.vel = V.mul(c.ax.f, c.speed); c.pos = V.add(c.pos, c.vel, dt); c.agl = 500; wake(c, dt);
  }
  for (const t of W.targets) t.spin += dt * 1.1;
  if (s.step) s.step(cine.t, dt); ambient(dt);
}
function cineCamera() {
  const s = cine.list[cine.i], q = s.cam(cine.t, ease(clamp(cine.t / s.d, 0, 1))); camP = q.p.slice(); const g = groundAt(camP[0], camP[2]) + (q.low || 4); if (camP[1] < g) camP[1] = g;
  camF = V.norm(V.sub(q.at, camP)); const x = lookAxes(camF), r = q.roll || 0; camR = V.norm(V.add(V.mul(x.r, Math.cos(r)), x.u, Math.sin(r))); camU = V.cross(camR, camF); fov = q.fov || .8;
}
const actors = (team, ids, at, yaw, speed) => { crafts = ids.map((id, i) => newCraft(TEAM[team].find(p => p.id === id), team, V.add(at, [[0, 0, 0], [-46, 6, 45], [48, 9, 50], [4, 26, 125], [-94, 12, 92], [98, 15, 96], [-150, 20, 150], [156, 24, 146], [8, 44, 205], [-204, 26, 205], [212, 28, 200], [-40, 58, 260]][i]), yaw, { speed, thr: .93 })); };
const mid = () => V.mul(crafts.reduce((a, c) => V.add(a, c.pos), [0, 0, 0]), 1 / (crafts.length || 1));
const orbitSite = (d, text, r, y, a0, a1, o = {}) => ({ d, text, cam: (t, k) => ({ p: polar(lerp(a0, a1, k), r, y), at: [0, 20, 0], fov: .8 }), ...o });
const nearest = (kind, z) => W.targets.filter(t => t.kind === kind && t.alive).sort((a, b) => (b.pos[2] - a.pos[2]) * z)[0] || W.targets[0];
const unitShot = (kind, d, text, r = 46) => { const t = nearest(kind, 1), a0 = 2.3; return { d, text, step: (q, dt) => { if (kind !== 'radar') t.yaw = lerp(t.yaw, Math.PI, 1 - Math.exp(-dt * .8)); }, cam: (q, k) => ({ p: V.add(t.pos, polar(a0 + k * .7, r, 9 + k * 7)), at: V.add(t.pos, [0, 6, 0]), fov: .75 }) }; };

function introUS() {
  const all = PLANES.filter(p => !p.uav).map(p => p.id), me = P.spec;
  return [
    { d: 5, tone: 49, text: 'جنوب کویر. اسکادران صاعقه در آسمان است.', init: () => actors('us', all, [0, 1000, 10400], 0, 215), cam: (t, k) => ({ p: V.add(mid(), polar(lerp(2.5, 1.2, k), 165, lerp(-14, 34, k))), at: mid(), fov: .72 }) },
    { d: 3.4, tone: 55, text: 'دوازده جت، دوازده نقش، یک هدف.', init: () => { actors('us', all, [lake.x, lake.y + 32, lake.z + 560], 0, 250); cine.p = [lake.x + 120, lake.y + 88, lake.z + 60]; }, cam: () => ({ p: cine.p, at: mid(), fov: .62 }) },
    orbitSite(4.6, 'تأسیسات نطنز: شش ساختمان روی زمین و دو تالار زیر آن.', 1900, 560, .5, -.35, { tone: 46, init: () => { crafts = []; } }),
    { ...unitShot('radar', 3, 'سه رادار آسمان را زیر نظر دارند.', 44), beep: 880 },
    unitShot('sam', 3, 'شش سایت موشکی منتظرند.'),
    { d: 3.2, tone: 65, text: `هدایت ${me.name} با توست.`, init: () => actors('us', [me.id, ...all.filter(i => i !== me.id)], [0, 950, 9500], 0, 215), cam: (t, k) => { const c = crafts[0], a = lerp(.5, Math.PI, k), r = me.cam * lerp(.85, 1.05, k); return { p: V.add(c.pos, [Math.sin(a) * r, lerp(1, me.cam * .28, k), -Math.cos(a) * r]), at: V.add(c.pos, [0, 0, -k * k * k * 60]), fov: lerp(.75, 1.05, k) }; } },
  ];
}
function introIR() {
  return [
    { ...unitShot('radar', 3.8, 'ایستگاه رادار: چند نقطهٔ ناشناس از جنوب نزدیک می‌شود.', 42), beep: 880, tone: 46 },
    { d: 4.2, tone: 49, text: 'یک اسکادران مهاجم. مقصدش تأسیسات نطنز است.', init: () => actors('us', ['f22', 'f35', 'f16', 'b2', 'f15', 'f18', 'a10', 'f117', 'b1'], [0, 1000, 9800], 0, 225), cam: (t, k) => ({ p: V.add(mid(), polar(lerp(3.5, 2.5, k), 160, lerp(30, -10, k))), at: mid(), fov: .7 }) },
    { d: 4.2, tone: 55, text: 'رهگیرها بلند شدند: Su-35، F-14، MiG-29 و بقیه.', init: () => { actors('ir', ['f14', 'mig29', 'su35', 'f4', 'mirage', 'f5'], [-30, 175, -950], Math.PI, 235); crafts.forEach(c => c.pitch0 = .05); cine.p = [130, 95, -200]; }, cam: () => ({ p: cine.p, at: mid(), fov: .7 }) },
    { ...unitShot('sam', 3.2, 'پدافند موشکی آماده است.'), tone: 58 },
    orbitSite(3.6, 'نگذار به تالارها برسند.', 1500, 420, 3.6, 3, { tone: 65, init: () => { crafts = []; } }),
  ];
}
function ending(win) {
  const site = text => orbitSite(4.8, text, 1500, 380, .7, .1, { tone: win === (G.side === 'us') ? 65 : 41, init: () => { crafts = []; } });
  if (G.side === 'us') return win ? [site('هدف‌ها نابود شدند.'), { d: 5, tone: 73, text: 'اسکادران به خانه برمی‌گردد.', init: () => actors('us', ['f16', 'f22', 'f35', 'b2', 'f15', 'f18', 'a10', 'f117', 'b1'], [0, 900, 4200], Math.PI, 230), cam: (t, k) => ({ p: V.add(mid(), polar(lerp(.5, -.4, k), 175, lerp(10, 45, k))), at: mid(), fov: .72 }) }] : [site('تأسیسات سرپا ماند. مأموریت شکست خورد.')];
  return win ? [{ d: 4.6, tone: 65, text: 'آخرین مهاجم هم رفت. آسمان آرام شد.', init: () => { actors('ir', ['f14', 'mig29', 'su35', 'f4'], [-20, 230, 1300], 0, 215); }, cam: (t, k) => ({ p: V.add(mid(), polar(lerp(.7, -.3, k), 115, 26)), at: V.add(mid(), [0, -8, -60]), fov: .85 }) }, orbitSite(4.2, 'تأسیسات سالم ماند.', 1500, 420, .4, 1.1, { tone: 73, init: () => { crafts = []; } })] : [site('مهاجم‌ها از خط دفاع گذشتند.')];
}
