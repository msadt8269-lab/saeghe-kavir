'use strict';
/* خلبان خودکار: همرزم‌های اسکادران، رهگیرها و مهاجم‌ها همه از همین فرمان می‌گیرند */
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
// فرمان برای رفتن به یک نقطه، با دوری از کوه
function steer(c, goal, want) {
  const to = V.sub(goal, c.pos), e = wrap(Math.atan2(-to[0], -to[2]) - c.yaw); let tp = clamp(Math.atan2(to[1], Math.hypot(to[0], to[2])), -.55, .7);
  const f = c.ax.f, h = Math.hypot(f[0], f[2]) || 1;
  for (const s of [1.2, 3, 5.5, 9, ...(c.spec.heavy ? [14, 20] : [])].map(q => q * c.speed)) { const g = groundAt(c.pos[0] + f[0] / h * s, c.pos[2] + f[2] / h * s) + 170 - c.pos[1]; if (g > -40) tp = Math.max(tp, clamp(Math.atan2(g + 60, s), .05, .9)); }
  if (c.agl + c.vel[1] * 3.5 < 220) tp = Math.max(tp, .3); const yw = Math.atan2(-to[0], -to[2]), cp = Math.cos(tp);
  c.want = want; return { dir: [-Math.sin(yw) * cp, Math.sin(tp), -Math.cos(yw) * cp], want, roll: 0, pitch: 0, yaw: 0, thr: 0, gun: false, e };
}
const foesOf = c => crafts.filter(q => q.team !== c.team);
const aimedAt = (t, team) => shots.filter(m => m.team === team && m.target === t && !m.fooled).length;
const seesFoe = (c, q) => q.safe <= 0 && known(q); // فقط چیزی که رادار یا چشم تیم پیدا کرده
// موشک در راه: پهلو دادن سرعت شعاعی را صفر می‌کند (شکاف داپلر) و موشک را وادار به چرخش می‌کند
function evade(c) {
  let m = null, tti = 9; for (const q of shots) if (q.target === c && !q.fooled) { const l = V.dist(q.pos, c.pos), t = l / Math.max(q.speed, 300); if (t < tti && (WEAPONS[q.type].guid !== 'ir' || l < 2200)) { tti = t; m = q; } }
  if (!m) return null; if ((c.team === G.side ? .7 : .4 * D().turn) > Math.random() && !c.flareCd && (m.cm || 0) < 3 && tti < 6) { m.cm = (m.cm || 0) + 1; dropFlares(c); }
  if (c.spec.heavy) return null; if (m.skill === undefined) m.skill = Math.random() < (c.team === G.side ? .8 : .5 * D().turn); if (!m.skill || tti > 7) return null;
  const s = WEAPONS[m.type].guid === 'sarh' && tti > 3 ? m.by.pos : m.pos, l = V.norm([s[0] - c.pos[0], 0, s[2] - c.pos[2]]); let b = [l[2], 0, -l[0]]; if (V.dot(b, c.w ? c.w.f : c.ax.f) < 0) b = V.mul(b, -1);
  const o = steer(c, V.add(V.add(c.pos, b, 3000), [0, c.agl > 1200 && tti > 2.5 ? -450 : 500, 0]), c.spec.vmax); o.n = 9; return o;
}
// هر نیم ثانیه تصمیم می‌گیرد: جنگ هوایی، حمله به زمین، آرایش، گشت یا بازگشت
function decide(c) {
  const mate = c.team === G.side, follow = mate && c.team === 'us' && G.order === 'follow' && !G.pilot && !G.egress, b2 = c.spec.id === 'b2'; c.job = '';
  const g = shots.find(m => m.by === c && WEAPONS[m.type].guid === 'sarh' && !m.fooled && m.target.alive); if (g) { c.job = 'air'; c.target = g.target; c.weapon = g.type; return; }
  if (!b2 && (c.load.gun || airLoad(c).length)) {
    const reach = c.spec.slow ? c.team === 'ir' ? 5500 : 2500 : c.team === 'ir' ? 1e9 : follow ? 5500 : c.spec.id === 'a10' ? 2500 : c.spec.id === 'f35' ? 5000 : 11000;
    let best = null, bs = 1e9;
    for (const q of foesOf(c)) { const l = V.dist(c.pos, q.pos); if (l > reach || !seesFoe(c, q)) continue; const s = l * (c.team === 'ir' && q.spec.id === 'b2' ? .4 : c.team === 'ir' && q.spec.id === 'f35' ? .7 : 1) + (q === P ? -300 : 0) + aimedAt(q, c.team) * 1500 + claims(q, c) * 1300 + (q.spec.uav ? 1200 : 0) - (q === c.target ? 700 : 0); if (s < bs) { bs = s; best = q; } }
    if (best) { c.job = 'air'; c.target = best; c.weapon = bestAir(c, V.dist(best.pos, c.pos)); return; }
  }
  if (c.team === 'ir') { c.job = 'patrol'; c.target = null; return; }
  if (!follow && !G.egress) {
    for (const k of secondary(c)) {
      if (!c.load[k] || WEAPONS[k].kinds[0] === 'air' || WEAPONS[k].dumb) continue; let best = null, bs = 1e9;
      for (const t of W.targets) if (t.alive && WEAPONS[k].kinds.includes(t.kind) && t.kind !== 'aaa') {
        if (aimedAt(t, 'us') * WEAPONS[k].dmg >= t.hp) continue;
        const s = Math.hypot(t.pos[0] - c.pos[0], t.pos[2] - c.pos[2]) + (t === c.target ? -900 : 0) + (t.kind === 'bld' ? G.side === 'ir' ? 0 : 1500 : 0); if (s < bs) { bs = s; best = t; }
      }
      if (best) { c.job = 'ground'; c.target = best; c.weapon = k; return; }
    }
  }
  if (follow && c.load.arm) { // همراه سردسته هم به سایتی که روی اسکادران قفل کرده جواب می‌دهد
    const t = W.targets.filter(t => t.alive && t.kind === 'sam' && t.lockOn && aimedAt(t, 'us') < 1).sort((a, b) => V.dist(a.pos, c.pos) - V.dist(b.pos, c.pos))[0]; if (t) { c.job = 'ground'; c.target = t; c.weapon = 'arm'; return; }
  }
  c.target = null; c.job = mate ? c.spec.slow || P.spec.slow ? 'patrol' : 'form' : W.targets.some(t => aimedAt(t, 'us')) || c.t < 12 ? 'patrol' : 'home';
}
// دفاع نزدیک: وقتی کسی پشت سرش نشسته، چند ثانیه می‌شکند (پیچ تند به سمت مهاجم، صعود مارپیچ یا شیرجه و برگشت)
function defend(c, dt) {
  if (c.spec.heavy) return null; c.jkCd = Math.max(0, (c.jkCd || 0) - dt); if (c.jk > 0) c.jk -= dt; let foe = null, best = 1500;
  if (!(c.jk > 0)) { if (c.jkCd) return null; for (const q of foesOf(c)) { const d = V.sub(c.pos, q.pos), l = V.len(d); if (l < best && V.dot(d, q.ax.f) > .95 * l && V.dot(d, c.ax.f) > .1 * l) { best = l; foe = q; } } if (!foe) return null; if (Math.random() > (c.team === G.side ? .6 : [.3, .6, .88][D().n - 1])) { c.jkCd = 2; return null; } c.jk = rnd(2.2, 4.2); c.jkCd = c.jk + rnd(1.5, 3.5); c.jkF = foe; c.jkM = c.agl < 700 ? Math.random() * 2 | 0 : Math.random() * 3 | 0; c.jkS = Math.random() < .5 ? 1 : -1; if (!c.flareCd && Math.random() < .5) dropFlares(c); }
  const q = c.jkF, to = V.sub(q.pos, c.pos), f = c.ax.f; let r = V.norm([-f[2], 0, f[0]]); r = V.mul(r, c.jkM === 0 ? Math.sign(V.dot(r, to)) || 1 : c.jkS);
  const o = steer(c, V.add(V.add(V.add(c.pos, r, 2200), f, 300), [0, 1, 0], [150, 1300, -900][c.jkM]), c.spec.vmax); o.n = 9; return o;
}
function think(c, dt) {
  c.t += dt; c.thinkT = (c.thinkT || 0) - dt; c.fireCd = Math.max(0, (c.fireCd || 0) - dt); c.away = Math.max(0, (c.away || 0) - dt);
  if (c.thinkT <= 0 || (c.target ? !c.target.alive : c.job === 'air' || c.job === 'ground')) { const o = c.target; c.thinkT = .5; decide(c); if (o !== c.target) c.lockT = 0; }
  const ev = evade(c) || defend(c, dt); if (ev) return ev;
  const t = c.target, p = c.spec, f = c.ax.f;
  if (c.job === 'air') {
    const l = V.dist(t.pos, c.pos), a = V.dot(V.sub(t.pos, c.pos), f) / l; if (l < 300) c.away = 2.4;
    const g = gunOf(c), o = steer(c, c.away ? V.add(c.pos, V.add(f, [0, .35, 0]), 1500) : l < 1300 ? leadPoint(c.pos, c.vel, t, gunOf(c)) : V.add(t.pos, t.vel, clamp(l / 900, 0, 3)), l > 1500 ? p.vmax * .92 : clamp(t.speed * 1.08, p.vmin + 40, p.vmax));
    if (l < 1000 && l > 250 && !c.away && c.speed - V.dot(t.vel, f) > 80) { const y = steer(c, V.add(leadPoint(c.pos, c.vel, t, g), [0, 1, 0], 260), clamp(t.speed, p.vmin + 30, p.vmax)); Object.assign(o, y); } // یویوی بلند تا از هدف رد نشود
    if (P !== t || t.safe <= 0) {
      const z = c.dlz; if (WEAPONS[c.weapon].guid && c.load[c.weapon] && !c.fireCd && c.inEnv && z && l > z.min * 1.2 && l < lerp(z.ne, z.max, .6) && aimedAt(t, c.team) < (t === P ? D().n : 1)) { c.fireCd = c.team === G.side ? rnd(6, 10) : rnd(10, 16); fireFrom(c); }
      if (c.load.gun && V.dot(V.norm(V.sub(leadPoint(c.pos, c.vel, t, g), c.pos)), f) > .9975 && l < 900) o.gun = true;
    }
    return o;
  }
  if (c.job === 'ground') {
    const w = WEAPONS[c.weapon], to = V.sub(t.pos, c.pos), hd = Math.hypot(to[0], to[2]), alt = p.id === 'b2' ? 3300 : w.fall ? 2200 : 1300, cruise = p.id === 'b2' ? (c.team === G.side ? 240 : 215) : p.vmax * .72; to[1] = 0;
    if (w.glide) { if (!c.away && hd < 1400) c.away = 12; } else if (w.fall) { const s = bombSolution(t, c), R1 = c.speed * c.speed / (GR * (p.heavy ? 2 : 4.5)); if (!c.away && !s.ok && (s.on < .6 ? hd < s.rel * 1.25 + R1 : hd < s.rel * .85)) c.away = 7; } // برای بمباران باید از دور و در خط مستقیم آمد
    else if (!c.away && hd < 2400 && V.dot(V.norm(to), f) < .6) c.away = 14;
    if (!c.fireCd) {
      const ok = w.fall ? (s => s.ok && s.high)(bombSolution(t, c)) : c.inEnv && c.dlz && hd < c.dlz.max * .8;
      if (ok) { c.fireCd = c.team === G.side ? 11 : t.kind === 'hall' ? 1.2 : [11, 8, 6][D().n - 1]; fireFrom(c); if (!w.fall && hd < 2600) c.away = 12; }
    }
    return steer(c, c.away ? [c.pos[0] + f[0] * 3000, alt, c.pos[2] + f[2] * 3000] : [t.pos[0], alt, t.pos[2]], cruise);
  }
  if (c.job === 'form' && !P.dead && !P.unit) { // جای ثابت کنار سردسته
    const h = V.norm([P.ax.f[0], 0, P.ax.f[2]]), r = V.norm(V.cross(h, [0, 1, 0])), k = crafts.filter(q => q.team === c.team && q !== P).indexOf(c), s = [[-52, 55, 5], [56, 40, 8], [112, 10, 14], [-108, 10, 12], [168, -36, 18], [-164, -36, 16], [224, -80, 22], [-226, -80, 20]][k] || [0, -90, 20];
    const slot = V.add(V.add(V.add(P.pos, r, s[0] * (p.heavy || P.spec.heavy ? 1.35 : 1)), P.ax.f, s[1]), [0, s[2], 0]), d = V.sub(slot, c.pos), l = V.len(d), along = V.dot(d, h);
    return steer(c, l > 900 ? slot : V.add(slot, P.vel, 2.6), l > 900 ? p.vmax * 1.2 : clamp(P.speed + along * .4, p.vmin, Math.max(p.vmax * 1.15, P.speed + 40)));
  }
  if (c.job === 'home') { if (c.pos[2] > 8800) { c.gone = true; } return steer(c, [c.pos[0] * .8, 1300, 12000], p.vmax * .85); }
  c.wander = (c.wander || c.pos[0] * .01) + dt * .1; const R0 = c.team === 'ir' ? 3200 : 6200;
  if (c.spec.slow) return steer(c, c.team === 'ir' ? [Math.cos(c.wander * .5) * 1500, 950, Math.sin(c.wander * .5) * 1500 + 900] : [Math.cos(c.wander * .5) * 1100, 1000, 7800 + Math.sin(c.wander * .5) * 900], p.vmax * .8);
  return steer(c, c.team === 'ir' ? [Math.cos(c.wander) * R0, 1250, Math.sin(c.wander) * R0 + 900] : [Math.cos(c.wander) * 1500, 1300, R0 + Math.sin(c.wander) * 1500], p.vmax * .7);
}
