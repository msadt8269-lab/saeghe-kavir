'use strict';
/* نمایشگر روی صفحه */
const fa = n => Math.round(n).toLocaleString('fa-IR', { useGrouping: false });
const FONT = 'Vazirmatn, "IRANSansX", "Segoe UI", Tahoma, sans-serif';
const C = { ink: '#f3ede1', dim: 'rgba(243,237,225,.86)', sand: '#f0b45c', bad: '#ff5542', ally: '#86bdff', good: '#9fe0b0', bg: 'rgba(14,18,25,.55)', line: 'rgba(243,237,225,.22)' };
let hud, X;
function txt(s, x, y, size = 14, col = C.ink, align = 'center', w = 600, ltr) {
  X.font = `${w} ${size}px ${FONT}`; X.textAlign = align; X.direction = ltr ? 'ltr' : 'rtl'; X.fillStyle = col;
  X.shadowColor = 'rgba(0,0,0,.9)'; X.shadowBlur = 4; X.fillText(s, x, y); X.shadowBlur = 0;
}
function box(x, y, w, h, col = C.bg, r = 8) { X.fillStyle = col; X.beginPath(); X.roundRect(x, y, w, h, r); X.fill(); }
function notchBar(w) { // سرعت نزدیک شدن به رادار پدافند؛ وسط نوار یعنی ناچ
  const m = shots.filter(m => m.target === P && !m.fooled && isSam(m)).sort((a, b) => V.dist(a.pos, P.pos) - V.dist(b.pos, P.pos))[0]; if (!m) return; const f = mast(m.by), d = V.sub(P.pos, f), l = V.len(d), v = V.dot(P.vel, d) / l, n = D().notch, W1 = 220, x = w / 2, k = W1 / 2 / 150, low = d[1] / l < .10, on = Math.abs(v) < n;
  box(x - W1 / 2, 117, W1, 9, 'rgba(14,18,25,.75)', 4); box(x - n * k, 117, n * k * 2, 9, on ? C.good : 'rgba(240,180,92,.75)', 3); box(x + clamp(v * k, -W1 / 2, W1 / 2) - 1.5, 113, 3, 17, C.ink, 1); txt(on ? low ? 'در ناچ هستی؛ نگه دار و چف بریز' : 'در ناچ هستی؛ چف بریز و پایین‌تر برو' : 'بیشتر پهلو بده', x, 145, 14, on ? C.good : C.ink, 'center', 700);
}
const KF = () => G.ctl === 'aim' || P.unit ? 'Space' : 'F', f0 = l => `${(l / 1000).toLocaleString('fa-IR', { maximumFractionDigits: 1 })} کیلومتر`;
const line = (...p) => { X.beginPath(); X.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) X.lineTo(p[i], p[i + 1]); X.stroke(); };
function project(p, w, h) {
  const m = R.vp, q = [0, 1, 3].map(i => m[i] * p[0] + m[4 + i] * p[1] + m[8 + i] * p[2] + m[12 + i]);
  return { x: (q[0] / q[2] * .5 + .5) * w, y: (.5 - q[1] / q[2] * .5) * h, front: q[2] > 1, cx: q[0], cy: q[1] };
}
const keyOf = u => { const i = groupOf(roster()[u] && roster()[u].uav).indexOf(u); return i < 9 ? fa(i + 1) : i === 9 ? '۰' : '`'; }; // کلید هر واحد
function drawHud(w, h) {
  X.clearRect(0, 0, w, h);
  if (G.mode === 'cine') return drawCine(w, h); if (G.mode === 'kill' && kc) return drawKill(w, h);
  if (G.mode !== 'fly' && G.mode !== 'pause') return;
  if (G.pilot) return drawPilot(w, h);
  if (P.doom && P.doom < 90) { const on = P.doom % .5 < .33; X.fillStyle = 'rgba(120,10,0,.55)'; X.fillRect(w / 2 - 190, h * .33 - 34, 380, 84); txt('جت می‌سوزد', w / 2, h * .33, 20, C.ink, 'center', 700); if (on) txt('J: بپر بیرون', w / 2, h * .33 + 32, 30, C.bad, 'center', 800); }
  if (inCab()) return drawCabHud(w, h); if (inSight()) return drawSightHud(w, h); if (uavCam()) drawUavCam(w, h);
  const p = plane(), s = P, us = G.side === 'us', wp = WEAPONS[P.weapon]; X.lineWidth = 1.6; const small0 = w < 900;
  if (!P.dead) {
    // دایرهٔ جهت پرواز
    const a = project(V.add(P.pos, P.unit ? P.ax.f : V.norm(P.vel), 1500), w, h), a2 = project(V.add(P.pos, P.ax.f, 1500), w, h);
    if (easyCtl() && !P.unit) drawAim(w, h); else if (a.front) { X.strokeStyle = C.ink; X.beginPath(); X.arc(a.x, a.y, 9, 0, 7); X.stroke(); line(a.x - 24, a.y, a.x - 9, a.y); line(a.x + 9, a.y, a.x + 24, a.y); line(a.x, a.y - 18, a.x, a.y - 9); }
    if (a2.front && !P.unit && !easyCtl()) { line(a2.x - 7, a2.y, a2.x + 7, a2.y); line(a2.x, a2.y - 7, a2.x, a2.y + 7); } // محور دماغه؛ فاصله‌اش از دایره زاویهٔ حمله است
    for (const c of crafts) { // هم‌تیمی‌ها با شمارهٔ کلیدشان
      if (c === P || c.team !== G.side) continue; const q = project(c.pos, w, h), l = V.dist(c.pos, P.pos); if (!q.front) continue;
      const y = q.y - clamp(9000 / l, 12, 46); txt(G.story ? c.name : `${c.name}  ${keyOf(roster().indexOf(c.spec))}`, q.x, y, 12, C.ally, 'center', 700, true); if (c.hp < c.max) { box(q.x - 18, y + 5, 36, 3, C.line, 1); box(q.x - 18, y + 5, 36 * Math.max(0, c.hp / c.max), 3, C.ally, 1); }
    }
    for (const t of allTargets()) {
      if (t === P.target) continue; const q = project(t.pos, w, h), l = V.dist(t.pos, P.pos); if (!q.front || l > (us ? 7500 : 12000)) continue;
      X.strokeStyle = X.fillStyle = t.kind === 'air' ? C.bad : t.kind === 'bld' || t.kind === 'hall' ? C.sand : C.dim;
      const y = q.y - 12; X.beginPath(); X.moveTo(q.x - 4, y - 6); X.lineTo(q.x + 4, y - 6); X.lineTo(q.x, y); X.closePath(); t.kind === 'sam' || t.kind === 'aaa' ? X.stroke() : X.fill(); if (t.kind === 'air') { txt(t.name, q.x, y - 24, 12, C.bad, 'center', 700, true); txt(f0(l), q.x, y - 11, 11, C.bad, 'center', 600); }
    }
    const t = P.target;
    if (t) {
      const q = project(t.pos, w, h), l = V.dist(t.pos, P.pos), locked = wp.fall ? P.bomb && P.bomb.ok && P.bomb.high : wp.lock ? P.inEnv : l < 1300, col = locked ? C.bad : C.ink, m = 40;
      if (q.front && q.x > m && q.x < w - m && q.y > m && q.y < h - m) {
        const r = clamp(Math.max(...t.half) * 900 / l, 16, 90) * (wp.fall || locked || !wp.lock ? 1 : 1.5 - .5 * clamp(P.lockT / wp.lock, 0, 1)), k = r * .4; X.strokeStyle = col; X.lineWidth = 1.8;
        for (const i of [1, -1]) for (const j of [1, -1]) line(q.x + i * (r - k), q.y + j * r, q.x + i * r, q.y + j * r, q.x + i * r, q.y + j * (r - k));
        const ty = q.y + r + 20 > h - 170 ? q.y - r - 30 : q.y + r + 20;
        txt(t.name, q.x, ty, 14, col, 'center', 700); txt(l < 2000 ? `${fa(l)} متر` : f0(l), q.x, ty + 18, 13, C.ink);
        if (t.hp < t.max) { box(q.x - 30, ty + 25, 60, 4, C.line, 2); box(q.x - 30, ty + 25, 60 * t.hp / t.max, 4, C.bad, 2); }
      } else { // هدف بیرون از تصویر است
        const an = Math.atan2(-q.cy, q.cx * w / h), rr = Math.min(w, h) * .3, x = w / 2 + Math.cos(an) * rr, y = h / 2 + Math.sin(an) * rr;
        X.save(); X.translate(x, y); X.rotate(an); X.fillStyle = col; X.beginPath(); X.moveTo(15, 0); X.lineTo(-7, -9); X.lineTo(-7, 9); X.fill(); X.restore();
      }
      if (wp.dumb) ; else if (P.bomb) { // محل برخورد پیش‌بینی‌شده
        const b = project(P.bomb.hit, w, h); X.strokeStyle = col; X.lineWidth = 2;
        if (b.front && b.y < h) { X.setLineDash([5, 4]); X.beginPath(); X.arc(b.x, b.y, 17, 0, 7); X.stroke(); X.setLineDash([]); X.fillStyle = col; X.fillRect(b.x - 2, b.y - 2, 4, 4); }
        if (locked) txt(`رها کن  ${KF()}`, w / 2, h * .7, 20, C.good, 'center', 800); else txt(!P.bomb.high ? 'بالاتر برو' : P.bomb.on > .85 && P.bomb.eta > 0 ? `رهاسازی تا ${fa(P.bomb.eta)} ثانیه` : P.bomb.on > .5 && P.bomb.eta > 0 ? 'رو به هدف بچرخ' : 'خیلی نزدیکی؛ دور شو و از دورتر بیا', w / 2, h * .7, 15, C.sand);
      } else if (P.weapon !== 'gun' && s.load[P.weapon] >= 1) {
        const z = P.dlz; if (locked && z) txt(l > z.max ? 'قفل، ولی خارج از برد' : l < z.min ? 'زیادی نزدیک' : l < z.ne ? `قفل شد، بی‌گریز  ${KF()}` : `قفل شد  ${KF()}`, w / 2, h * .7, 16, l > z.max || l < z.min ? C.sand : C.good, 'center', 800); else if (P.why) txt(P.why.includes('؛ Y') || P.why.includes(': X') ? P.why : `قفل نمی‌شود: ${P.why}`, w / 2, h * .7, 14, C.sand);
        if (z && !small0) { const bx = w / 2 + 210, by = h * .3, bh = h * .26, top = Math.max(z.max * 1.25, 4000), Y = v => by + bh * (1 - clamp(v / top, 0, 1)); X.lineWidth = 1.5; X.strokeStyle = C.line; line(bx, by, bx, by + bh); X.fillStyle = 'rgba(243,237,225,.3)'; X.fillRect(bx - 3, Y(z.max), 6, Y(z.min) - Y(z.max)); X.fillStyle = C.good; if (z.ne > z.min) X.fillRect(bx - 3, Y(z.ne), 6, Y(z.min) - Y(z.ne)); X.fillStyle = col; const y = Y(l); X.beginPath(); X.moveTo(bx + 6, y); X.lineTo(bx + 16, y - 6); X.lineTo(bx + 16, y + 6); X.fill(); txt('برد', bx, by - 8, 11, C.dim); }
      }
      if (t.kind === 'air' && p.load.gun && l < gunOf(P).reach * 1.9) { // دایرهٔ پیش‌گیری: توپ را روی آن ببر
        const q2 = project(gunLead(P, t), w, h); const gun1 = l < gunOf(P).reach, on = V.dot(V.norm(V.sub(gunLead(P, t), P.pos)), P.ax.f) > .9992; if (q2.front) { X.strokeStyle = on && gun1 ? C.bad : gun1 ? C.good : C.dim; X.lineWidth = 2; X.beginPath(); X.arc(q2.x, q2.y, 11, 0, 7); X.stroke(); X.fillStyle = X.strokeStyle; X.fillRect(q2.x - 1.5, q2.y - 1.5, 3, 3); if (q.front) { const dx = q2.x - q.x, dy = q2.y - q.y, dl = Math.hypot(dx, dy); if (dl > 26) { X.globalAlpha = .55; X.lineWidth = 1.2; line(q.x + dx / dl * 14, q.y + dy / dl * 14, q2.x - dx / dl * 11, q2.y - dy / dl * 11); X.globalAlpha = 1; } } } }
    }
  }
  drawArms(w, h); drawAcm(w, h); const small = w < 900;
  // ستون اطلاعات بالای صفحه، بدون کادر
  const sh = (x, y, rx, ry) => { X.save(); X.translate(x, y); X.scale(rx, ry); const g = X.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, 'rgba(8,12,16,.42)'); g.addColorStop(.5, 'rgba(8,12,16,.3)'); g.addColorStop(1, 'rgba(8,12,16,0)'); X.fillStyle = g; X.fillRect(-1, -1, 2, 2); X.restore(); }; sh(60, 140, 290, 270); sh(w - 120, 70, 330, 170); // سایهٔ نرم زیر نوشته‌ها تا روی ابر هم خوانا باشند
  let ry = 34; const RW = small ? 150 : 178, row = (l, v, col = C.ink, bold) => { txt(l, 24 + RW, ry, 14, col === C.ink && !bold ? C.dim : col, 'right', bold ? 800 : 600); txt(v, 24, ry, 15, col, 'left', 800); ry += 21; }, f1 = (v, d = 1) => v.toLocaleString('fa-IR', { minimumFractionDigits: d, maximumFractionDigits: d });
  if (P.unit) { const A = adOf(P.unit); row(A.name, A.d); if (A.spd) row('حالت', P.unit.dep >= 1 ? 'آمادهٔ شلیک' : Math.abs(P.unit.v0) > .3 ? 'در حرکت' : 'در حال برپا شدن', P.unit.dep >= 1 ? C.good : C.sand); if (A.spd) row('سرعت', `${fa(Math.abs(P.unit.v0) * 3.6)} کیلومتر`); row('زاویهٔ لوله', `${fa(P.pitch * 57.3)}°`); row('رادار سالم', `${fa(units('radar').length)} از ۳`); }
  else {
    const fu = (P.fuel ?? 1) / (AERO[p.id].f * .6), ab = P.thr > .8 && p.eng.length, hp = clamp(s.hp / s.max, 0, 1);
    row('گاز', ab ? `پس‌سوز ${fa(P.thr * 100)}٪` : `${fa(P.thr * 100)}٪`, ab ? C.sand : C.ink); row('سرعت', `${fa(P.speed * 3.6)} کیلومتر`); row('ماخ', f1(P.mach || 0, 2)); row('ارتفاع', `${fa(Math.max(0, P.agl || 0))} متر`, P.agl < 150 ? C.sand : C.ink);
    row('جی', f1(P.n || 1), P.load0 > .92 ? C.bad : C.ink); row('زاویهٔ حمله', `${fa((P.aoa || 0) * 57.3)}°`); if (rdType(P)) row('رادار', rdMode(P).n, P.stt ? C.good : G.rmT > 0 ? C.sand : C.ink); row('سوخت', `${fa(fu * 100)}٪`, fu < .2 ? C.bad : C.ink); row('بدنه', `${fa(hp * 100)}٪`, hp < .4 ? C.bad : hp < .8 ? C.sand : C.ink);
  }
  if (!P.unit && P.flap) row('فلپ', P.flap === 1 ? 'فرود' : 'نبرد', C.sand); if (!P.unit && P.brk) row('ترمز هوایی', 'باز', C.sand); if (!P.unit && P.gearDown) row('چرخ‌ها', 'باز', C.sand);
  ry += 9; for (const k of Object.keys(p.load)) if (s.load[k] !== undefined) { const cur = k === P.weapon; if (cur) { X.fillStyle = C.ink; X.fillRect(24 + RW + 7, ry - 12, 3, 15); } row(`\u2068${WEAPONS[k].name}\u2069`, fa(Math.floor(s.load[k])), s.load[k] < 1 ? C.bad : cur ? '#fff' : C.ink, cur); }
  if (!P.unit) row('چف و فلر', fa(P.flares), P.flares ? C.ink : C.bad);
  if (P.stall && !P.dead && !P.unit) txt('واماندگی! دماغه را پایین بده و گاز بده', w / 2, h * .42, 22, C.bad, 'center', 800);
  if ((G.t * 5 | 0) % 2 && !(G.story && (G.story.land || G.story.rolled)) && groundWarn()) txt('زمین! بالا بکش', w / 2, h * .38, 26, C.bad, 'center', 800);

  drawScope(w, h, ry);
  // هدف‌های مأموریت
  const c = (k, a) => W.targets.filter(t => t.kind === k && t.alive === a).length;
  if (G.story) storyHud(w, h); else {
  const rows = us ? [['رادارها (اختیاری)', c('radar', false), 3], ['ساختمان‌ها', c('bld', false), 6], ['تالارهای زیرزمینی، فقط با B-2', c('hall', false), 2]] : [['موج حمله', G.wave, G.waves], ['ساختمان‌های سالم', c('bld', true), 6], ['تالارهای سالم', c('hall', true), 2]];
  rows.forEach(([n, a, b], i) => { const y = 34 + i * 21, d = a === b; txt(n, w - 24, y, 14, d ? C.good : C.ink, 'right'); txt(`${fa(a)} از ${fa(b)}`, w - 254, y, 14, d ? C.good : C.ink, 'left', 700); });
  const up = crafts.filter(q => q.team !== G.side).length; txt(us ? G.egress ? 'از منطقه خارج شو' : 'سپس خروج از منطقه' : up ? `${fa(up)} مهاجم در آسمان` : G.wave < G.waves ? `موج بعدی تا ${fa(Math.max(0, G.waveT))} ثانیهٔ دیگر` : 'آسمان خالی است', w - 24, 97, 14, G.egress || up && !us ? C.sand : C.dim, 'right');
  if (us) { txt(G.order === 'free' ? 'اسکادران: حملهٔ آزاد' : 'اسکادران: همراه من', w - 24, 118, 14, C.ally, 'right'); txt('T', w - 254, 118, 14, C.dim, 'left', 800, true); }
  txt(`امتیاز ${fa(G.score)}`, w - 24, 143, 14, C.dim, 'right', 700);
  const m = G.t / 60 | 0, sec = G.t % 60 | 0; txt(`${fa(m)}:${sec < 10 ? '۰' : ''}${fa(sec)}`, w - 254, 143, 14, C.dim, 'left', 700, true);
  }

  // وضعیت دیده شدن
  const seen = G.seen || 0;
  if (G.warn < 1e9) { const on = (G.t * 6 | 0) % 2; box(w / 2 - 130, 74, 260, 38, on ? 'rgba(200,50,30,.9)' : 'rgba(90,25,18,.85)'); txt('موشک! پهلو بده و چف و فلر (B)', w / 2, 99, 17, '#fff', 'center', 800); notchBar(w); }
  else if (seen > 0) { txt('رادار پدافند دارد قفل می‌کند', w / 2, 92, 15, C.sand); box(w / 2 - 70, 100, 140, 5, C.line, 2); box(w / 2 - 70, 100, 140 * Math.min(seen, 1), 5, C.bad, 2); }
  G.msgs.forEach((q, i) => { X.globalAlpha = Math.min(1, q.t); txt(q.text, w / 2, 34 + (G.msgs.length > 1 && i < G.msgs.length - 2 ? -100 : (i - Math.max(0, G.msgs.length - 2)) * 23), 16, q.kind === 'bad' ? '#ffa48f' : q.kind === 'good' ? C.good : C.ink); }); X.globalAlpha = 1;

  // نقشهٔ کوچک، بالای آن جهت پرواز است
  const big = G.big, mr = big ? h * .36 : small ? 58 : 76, mx = big ? w / 2 : w - 20 - mr, my = big ? h * .47 : h - 20 - mr, sc = mr / (big ? 13000 : 9000);
  X.save(); X.beginPath(); X.rect(mx - mr, my - mr, mr * 2, mr * 2); X.fillStyle = 'rgba(98,92,74,.55)'; X.fill(); X.clip(); X.strokeStyle = 'rgba(20,20,16,.35)'; X.lineWidth = 1; for (let i = 1; i < 4; i++) { const o = i * mr / 2 - mr; line(mx + o, my - mr, mx + o, my + mr); line(mx - mr, my + o, mx + mr, my + o); }
  const mp = q => { const dx = q[0] - P.pos[0], dz = q[2] - P.pos[2], cs = Math.cos(P.yaw), sn = Math.sin(P.yaw); let a = (dx * cs - dz * sn) * sc, b = (dx * sn + dz * cs) * sc; const l = Math.max(Math.abs(a), Math.abs(b)); if (l > mr - 5) { a *= (mr - 5) / l; b *= (mr - 5) / l; } return [mx + a, my + b]; };
  if (SEA) { X.fillStyle = 'rgba(60,120,150,.45)'; X.fillRect(mx - mr, my - mr, mr * 2, mr * 2); const q = mp([0, 0, 0]); X.fillStyle = C.ally; X.fillRect(q[0] - 4, q[1] - 4, 8, 8); } else drawLands(mx, my, sc); X.fillStyle = 'rgba(90,165,190,.42)'; X.beginPath(); if (!SEA) for (let i = 0; i < 24; i++) { const a = i / 24 * 6.2832, k = 1 / lakeE(lake.x + Math.cos(a) * lake.rx, lake.z + Math.sin(a) * lake.rz), dx = lake.x + Math.cos(a) * lake.rx * k - P.pos[0], dz = lake.z + Math.sin(a) * lake.rz * k - P.pos[2], cs = Math.cos(P.yaw), sn = Math.sin(P.yaw); X.lineTo(mx + (dx * cs - dz * sn) * sc, my + (dx * sn + dz * cs) * sc); } X.fill();
  if (us) for (const t of W.targets) if (t.alive && t.kind === 'sam' && t.v !== 'heat' && V.dist(t.pos, P.pos) < 9000) { const q = mp(t.pos), l = V.dist(t.pos, P.pos), r = Math.min(12000, l * Math.pow(10, radarSnr(RADAR.sam, mast(t), P) / 40)); X.strokeStyle = r > l ? 'rgba(255,106,77,.7)' : 'rgba(255,106,77,.3)'; X.beginPath(); X.arc(q[0], q[1], r * sc, 0, 7); X.stroke(); // تا اینجا رادار سایت تو را با زاویهٔ فعلی‌ات می‌بیند
 }
  if (!us) for (const t of W.targets) if (t.alive) { const q = mp(t.pos), z = t.kind === 'hall' ? 4 : t.kind === 'aaa' ? 1.5 : 2.7; X.fillStyle = ['bld', 'hall'].includes(t.kind) ? C.sand : C.good; X.fillRect(q[0] - z, q[1] - z, z * 2, z * 2); }
  for (const o of crafts) if (o !== P && o.team === G.side) { const q = mp(o.pos); X.fillStyle = C.ally; X.beginPath(); X.arc(q[0], q[1], 3.2, 0, 7); X.fill(); }
  for (const t of allTargets()) { const q = mp(t.pos), z = t.kind === 'hall' ? 4 : t.kind === 'aaa' ? 1.5 : 2.7; X.fillStyle = t === P.target ? C.good : ['bld', 'hall'].includes(t.kind) ? C.sand : t.kind === 'aaa' ? C.dim : C.bad; X.fillRect(q[0] - z, q[1] - z, z * 2, z * 2); }
  X.strokeStyle = C.good; const rq = mp(G.ring); X.beginPath(); X.arc(rq[0], rq[1], 4, 0, 7); X.stroke();
  for (const s of shots) if (s.team !== G.side) { const q = mp(s.pos); X.fillStyle = '#fff'; X.fillRect(q[0] - 2, q[1] - 2, 4, 4); }
  X.fillStyle = C.ink; X.beginPath(); X.moveTo(mx, my - 7); X.lineTo(mx - 5, my + 5); X.lineTo(mx + 5, my + 5); X.fill(); X.restore(); X.strokeStyle = 'rgba(243,237,225,.5)'; X.lineWidth = 1.2; X.strokeRect(mx - mr, my - mr, mr * 2, mr * 2);
  if (!P.unit) for (const q of G.rwr || []) { // گیرندهٔ هشدار رادار: جهت هر راداری که به تو می‌تابد
    if (q.lv === 2 && (G.t * 8 | 0) % 2) continue; const a = q.a - P.yaw + Math.PI, r0 = mr + 3, r1 = mr + [8, 13, 17][q.lv], qx = -Math.sin(a), qy = -Math.cos(a), qk = 1 / Math.max(Math.abs(qx), Math.abs(qy)), sx = qx * qk, sy = qy * qk; X.strokeStyle = [C.dim, C.sand, C.bad][q.lv]; X.lineWidth = q.lv ? 4 : 2.5; line(mx + sx * r0, my + sy * r0, mx + sx * r1, my + sy * r1); }
  if (P.gl > .35 && !P.dead) { const k = clamp((P.gl - .35) / .65, 0, 1), g = X.createRadialGradient(w / 2, h / 2, h * lerp(.6, .06, k), w / 2, h / 2, w * lerp(.75, .42, k)); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(0,0,0,${.3 + k * .65})`); X.fillStyle = g; X.fillRect(0, 0, w, h); }

  drawRoster(w, h, small);

  if (G.mark > 0 && !P.dead) { const q = P.unit ? { x: w / 2, y: h / 2 } : project(V.add(P.pos, P.ax.f, 1500), w, h); X.globalAlpha = Math.min(1, G.mark * 6); X.strokeStyle = '#fff'; X.lineWidth = 2.4; for (const a of [1, -1]) for (const b of [1, -1]) line(q.x + a * 9, q.y + b * 9, q.x + a * 18, q.y + b * 18); X.globalAlpha = 1; } // نشان اصابت
  if (G.hit > 0 || (s.hp < s.max * .3 && !P.dead)) { const g = X.createRadialGradient(w / 2, h / 2, h * .4, w / 2, h / 2, w * .62); g.addColorStop(0, 'rgba(200,30,10,0)'); g.addColorStop(1, `rgba(200,30,10,${Math.max(G.hit * .6, .22)})`); X.fillStyle = g; X.fillRect(0, 0, w, h); }
}

const rosterW = (w, small, nr) => Math.min(92, (w - (small ? 250 : 400)) / nr - 4);
function drawRoster(w, h, small) { // نوار واحدها پایین صفحه
  if (G.story) return;
  const L = groupOf(), nr = L.length, sw = rosterW(w, small, nr), x0 = w / 2 - (nr * (sw + 4) - 4) / 2, y0 = h - 46;
  txt(`Tab  ${G.page ? 'جنگنده‌ها' : 'پهپادها'}`, w / 2, y0 - 8, 12, C.dim, 'center', 700); L.forEach((u, i) => {
    const q = roster()[u], n = q.ground ? seatsOf(q.id).length : 0, cur = q === (P.spec.base || P.spec) && !P.dead, z = q.ground ? cur ? P : { hp: q.hp } : crafts.find(o => o.team === G.side && o.spec === q), r = G.repl.find(o => o.spec === q), x = x0 + i * (sw + 4), off = q.ground ? !n : !z; X.globalAlpha = off ? .45 : 1;
    box(x, y0, sw, 26, cur ? 'rgba(236,232,220,.9)' : 'rgba(18,20,20,.42)', 2); X.shadowBlur = 0; const k = cur ? '#15171a' : C.ink, fs = sw < 80 ? 12 : 14; X.fillStyle = k;
    X.font = `700 11px ${FONT}`; X.textAlign = 'left'; X.direction = 'ltr'; X.globalAlpha *= .75; X.fillText(keyOf(u), x + 5, y0 + 17); X.globalAlpha = off ? .45 : 1;
    X.font = `800 ${fs}px ${FONT}`; X.textAlign = 'center'; X.direction = q.ground ? 'rtl' : 'ltr'; X.fillText(r && off ? `${fa(Math.ceil(r.t))}″` : q.name, x + sw / 2 + 5, y0 + 18, sw - 20);
    if (!off) box(x, y0 + 28, sw * clamp(z.hp / (z.max || q.hp), 0, 1), 2, z.hp < q.hp * .4 ? C.bad : C.ally, 0);
  }); X.globalAlpha = 1;
}
function drawCine(w, h) { // نوار سینمایی، زیرنویس و محو شدن بین نماها
  const s = cine.list[cine.i]; if (s.draw) s.draw(w, h, clamp(cine.t / s.d, 0, 1)); const b = h * .115, k = Math.min(cine.t / .4, (s.d - cine.t) / .3, 1); X.fillStyle = '#05070a'; X.fillRect(0, 0, w, b); X.fillRect(0, h - b, w, b);
  if (k < 1) { X.globalAlpha = 1 - clamp(k, 0, 1); X.fillRect(0, 0, w, h); X.globalAlpha = 1; }
  X.globalAlpha = clamp(cine.t * 2 - .4, 0, 1) * clamp((s.d - cine.t) * 3, 0, 1); txt(s.text, w / 2, h - b * (s.en ? .56 : .42), clamp(w / 52, 16, 26), C.ink, 'center', 700); if (s.en) txt(s.say, w / 2, h - b * .2, clamp(w / 76, 12, 17), C.dim, 'center', 600, true); X.globalAlpha = 1;
  txt('رد کردن: Space', w - 24, b * .58, 13, C.dim, 'right', 500);
}
