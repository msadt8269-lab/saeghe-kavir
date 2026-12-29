'use strict';
/* صفحهٔ رادار به سبک وارتاندر. جت‌ها صفحهٔ چهارگوش B دارند (چپ و راست زاویه، بالا فاصله) و کنارش گیرندهٔ هشدار RWR؛ پدافندها دایرهٔ کامل.
   هدف وقتی تازه می‌شود که خط جاروب از رویش بگذرد و رادار خودت واقعاً ببیندش؛ بقیه از شبکهٔ خودی می‌آیند و توخالی‌اند. */
const SCOPE = { t: 0, a: 0, dir: 1, seen: new Map(), km: 10, set: 0, who: null, hold: 0 };
const SC_KM = [5, 10, 20], SC_G = '#8ff0ae', SC_D = 'rgba(143,240,174,.34)';
const scopeRd = () => P.unit ? P.unit.v === 'heat' ? { r: 0, az: 3.2 } : radarOf(P) : rdMode(P).ir ? { ...radarOf(P), r: 1 } : radarOf(P);
const scYaw = () => inCab() || inSight() ? 0 : P.yaw; // صفحهٔ اتاقک رو به شمال است
const scopeRel = q => { const dx = q[0] - P.pos[0], dz = q[2] - P.pos[2], c = Math.cos(scYaw()), s = Math.sin(scYaw()), x = dx * c - dz * s, y = -(dx * s + dz * c); return { a: Math.atan2(x, y), l: Math.hypot(x, y) }; };
function scopeRange() { SCOPE.set = (SCOPE.set + 1) % 4; say(SCOPE.set ? `برد صفحهٔ رادار: ${fa(SC_KM[SCOPE.set - 1])} کیلومتر` : 'برد صفحهٔ رادار: خودکار'); }
function scopeStep() { // جاروب و تازه کردن هدف‌ها
  const rd = scopeRd(), full = rd.az > 3; if (SCOPE.who !== P || G.t < SCOPE.t) { SCOPE.who = P; SCOPE.seen.clear(); SCOPE.t = G.t; SCOPE.a = 0; SCOPE.hold = 0; }
  const dt = Math.min(.2, G.t - SCOPE.t), a0 = SCOPE.a, one = P.stt && !full; SCOPE.t = G.t; let a1 = a0 + SCOPE.dir * dt * (full ? 3.4 : Math.max(rd.az * 1.7, 1.1)); if (full) { SCOPE.dir = 1; } else if (Math.abs(a1) > rd.az) { a1 = clamp(a1, -rd.az, rd.az); SCOPE.dir = a1 > 0 ? -1 : 1; } if (one) a1 = clamp(scopeRel(P.stt.pos).a, -rd.az, rd.az); SCOPE.a = full ? wrap(a1) : a1;
  const lo = Math.min(a0, a1) - .02, hi = Math.max(a0, a1) + .02; let far = 0;
  for (const c of crafts) if (c !== P && c.team !== P.team && rd.r && dt) { if (c === P.stt) { if (P.rdOk !== false) SCOPE.seen.set(c, { p: c.pos.slice(), v: c.vel.slice(), t: G.t }); continue; } if (one) continue; const q = scopeRel(c.pos), hit = q.a >= lo && q.a <= hi || full && q.a + 6.2832 >= lo && q.a + 6.2832 <= hi; if (hit && rdSees(P, c)) SCOPE.seen.set(c, { p: c.pos.slice(), v: c.vel.slice(), t: G.t }); }
  for (const [c, e] of SCOPE.seen) if (!c.alive || !crafts.includes(c) || G.t - e.t > (one ? 1.2 : 5)) SCOPE.seen.delete(c);
  for (const c of crafts) if (c.team !== P.team && (SCOPE.seen.has(c) || known(c))) { const q = scopeRel(c.pos); if (full || Math.abs(q.a) < rd.az) far = Math.max(far, Math.min(q.l, 19500)); } if (P.target) far = scopeRel(P.target.pos).l; if (!far) far = 19500; // با هدف، روی همان؛ بی‌هدف، همه را نشان بده
  if (SCOPE.set) SCOPE.km = SC_KM[SCOPE.set - 1]; else { const want = SC_KM.find(k => far < k * 920) || 20; if (want === SCOPE.km) SCOPE.hold = G.t; else if (G.t - SCOPE.hold > (want > SCOPE.km ? .2 : 2)) { SCOPE.km = want; SCOPE.hold = G.t; } }
}
const scopeMap = g => q => { const e = scopeRel(q), k = e.l / (SCOPE.km * 1000), inS = g.full || Math.abs(e.a) <= g.az; return g.full ? { x: g.cx + Math.sin(e.a) * Math.min(k, 1) * g.R0, y: g.cy - Math.cos(e.a) * Math.min(k, 1) * g.R0, a: e.a, l: e.l, out: k > 1, inS } : { x: g.cx + clamp(e.a / g.az, -1, 1) * g.S / 2, y: g.cy - Math.min(k, 1) * g.H, a: e.a, l: e.l, out: k > 1, inS }; };
const ownKind = m => { const g = WEAPONS[m.type]; return g && !g.fall && !g.dumb && g.guid; };
// روی صفحه؛ g: {full, cx, cy, R0} یا {cx, cy, S, H, az}. اتاقک پدافند هم از همین استفاده می‌کند
function scopeFace(g, rd) {
  const full = g.full, at = scopeMap(g), z1 = g.z || 1, km = SCOPE.km * 1000, blink = (G.t * 6 | 0) % 2, face = new Path2D(); X.save(); X.lineWidth = z1; if (full) face.arc(g.cx, g.cy, g.R0, 0, 7); else face.rect(g.cx - g.S / 2, g.cy - g.H, g.S, g.H);
  X.fillStyle = g.bg || 'rgba(5,16,12,.8)'; X.fill(face); X.strokeStyle = SC_D;
  if (full) { for (let i = 1; i < 4; i++) { X.beginPath(); X.arc(g.cx, g.cy, g.R0 * i / 4, 0, 7); X.stroke(); } for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; line(g.cx, g.cy, g.cx + Math.sin(a) * g.R0, g.cy - Math.cos(a) * g.R0); } }
  else { for (let i = 1; i < 4; i++) line(g.cx - g.S / 2, g.cy - g.H * i / 4, g.cx + g.S / 2, g.cy - g.H * i / 4); for (const k of [-.5, 0, .5]) line(g.cx + k * g.S, g.cy, g.cx + k * g.S, g.cy - g.H); }
  X.strokeStyle = 'rgba(143,240,174,.8)'; X.lineWidth = 1.4 * z1; X.stroke(face); X.save(); X.clip(face);
  if (rd.r) for (let i = 0; i < 12; i++) { // خط جاروب با دنباله
    if (P.stt && !full && i) break; const a = SCOPE.a - SCOPE.dir * i * .035; if (!full && Math.abs(a) > g.az) continue; X.globalAlpha = (1 - i / 12) * (i ? .22 : .9); X.strokeStyle = SC_G; X.lineWidth = i ? (full ? g.R0 * .03 : g.S * .018) : 1.6 * z1; if (full) line(g.cx, g.cy, g.cx + Math.sin(a) * g.R0, g.cy - Math.cos(a) * g.R0); else { const x = g.cx + a / g.az * g.S / 2; line(x, g.cy, x, g.cy - g.H); } }
  X.globalAlpha = 1; const t = P.target, z = P.dlz;
  if (t && z && t.kind === 'air') { const q = at(t.pos); if (q.inS) for (const [v, c, l] of [[z.max, C.sand, 1.4], [z.ne, SC_G, 2.4]]) if (v > z.min && v < km) { X.strokeStyle = c; X.lineWidth = l * z1; if (full) { const m = -Math.PI / 2 + q.a; X.beginPath(); X.arc(g.cx, g.cy, v / km * g.R0, m - .3, m + .3); X.stroke(); } else line(q.x - g.S * .1, g.cy - v / km * g.H, q.x + g.S * .1, g.cy - v / km * g.H); } } // برد سلاح دور هدف
  for (const b of W.targets) if (b.alive && b !== P.unit) { const q = at(b.pos); if (q.out || !q.inS) continue; const mine = P.team === 'ir', k = (b.kind === 'hall' ? 2.6 : 1.9) * z1; X.fillStyle = b === t ? SC_G : mine ? 'rgba(134,189,255,.55)' : b.kind === 'bld' || b.kind === 'hall' ? 'rgba(240,180,92,.7)' : 'rgba(255,120,95,.75)'; X.fillRect(q.x - k, q.y - k, k * 2, k * 2); }
  for (const c of crafts) if (c !== P && c.team === P.team) { const q = at(c.pos); if (q.out || !q.inS) continue; X.fillStyle = C.ally; X.beginPath(); X.arc(q.x, q.y, 2.4 * z1, 0, 7); X.fill(); }
  // هواپیماهای دشمن: توپر از رادار خودت، توخالی از شبکه. جاروب ساده فقط لکه می‌دهد؛ TWS و قفل، بردار سرعت هم دارند
  const vecs = full || rdMode(P).multi; let near = null;
  for (const c of crafts) if (c.team !== P.team) {
    const e = SCOPE.seen.get(c), ns = known(c); if (!e && !ns) continue; const live = c === P.stt || !e, q = at(live ? c.pos : e.p), v = live ? c.vel : e.v; if (!q.inS) continue; const f = Math.atan2(-v[0], -v[2]) - scYaw(), dx = -Math.sin(f), dy = -Math.cos(f), k = z1; X.globalAlpha = e ? clamp(1.15 - (G.t - e.t) / 4.5, .25, 1) : .7; X.strokeStyle = X.fillStyle = c === t ? '#fff' : e ? SC_G : C.sand; X.lineWidth = 1.5 * k;
    if (q.out) { X.beginPath(); X.arc(q.x, q.y + (full ? 0 : 3), 2 * k, 0, 7); X.stroke(); } else { if (!e) X.strokeRect(q.x - 3 * k, q.y - 3 * k, 6 * k, 6 * k); else if (vecs || c === P.stt) X.fillRect(q.x - 3.4 * k, q.y - 3.4 * k, 6.8 * k, 6.8 * k); else X.fillRect(q.x - 6 * k, q.y - 2 * k, 12 * k, 4 * k); if (vecs || c === P.stt) line(q.x, q.y, q.x + dx * 11 * k, q.y + dy * 11 * k); } X.globalAlpha = 1; if (g.label) g.label(c, q, e);
  }
  if (t) { const q = at(t.pos), hard = P.stt === t, lk = P.inEnv, r = 8 * z1, h = 4 * z1; if (q.inS) { X.strokeStyle = lk ? C.bad : hard ? SC_G : '#fff'; X.lineWidth = 1.6 * z1; if (hard) { X.beginPath(); X.arc(q.x, q.y, r, 0, 7); X.stroke(); X.setLineDash([3 * z1, 3 * z1]); if (full) line(g.cx, g.cy, q.x, q.y); else line(q.x, g.cy, q.x, g.cy - g.H); X.setLineDash([]); } else for (const i of [1, -1]) for (const j of [1, -1]) line(q.x + i * r, q.y + j * h, q.x + i * r, q.y + j * r, q.x + i * h, q.y + j * r); } }
  for (const m of shots) { // موشک‌ها: خودی آبی با زمان رسیدن، دشمن قرمز؛ آنکه دنبال توست چشمک می‌زند
    if (!ownKind(m)) continue; const q = at(m.pos), mine = m.team === P.team, me = !mine && (m.target === P || m.target === P.unit) && !m.fooled; if (me && (!near || q.l < near.l)) near = q; if (!q.inS || q.out && !me) continue; const f = Math.atan2(-m.vel[0], -m.vel[2]) - scYaw(), dx = -Math.sin(f), dy = -Math.cos(f), k = (me ? 6 : 4.6) * z1;
    X.strokeStyle = X.fillStyle = mine ? '#6fc4ff' : me && blink ? '#ffffff' : C.bad; X.globalAlpha = m.fooled ? .45 : 1; X.lineWidth = 1.6 * z1; line(q.x, q.y, q.x - dx * k * 2.4, q.y - dy * k * 2.4); X.beginPath(); X.moveTo(q.x + dx * k, q.y + dy * k); X.lineTo(q.x - dy * k * .6 - dx * k * .4, q.y + dx * k * .6 - dy * k * .4); X.lineTo(q.x + dy * k * .6 - dx * k * .4, q.y - dx * k * .6 - dy * k * .4); X.fill(); X.globalAlpha = 1;
    if ((m.by === P || m.by === P.unit) && m.target && m.target.alive && !m.fooled) { const T = missTime(m); if (T) txt(`${fa(T)}″`, q.x + 13 * z1, q.y + 4 * z1, 11 * z1, '#6fc4ff', 'center', 700); }
  }
  X.restore(); X.restore(); return near;
}
function missTime(m) { const d = V.sub(m.target.pos, m.pos), l = V.len(d), vc = V.dot(V.sub(m.vel, m.target.vel || [0, 0, 0]), d) / l; return vc > 60 && l / vc < 60 ? l / vc : 0; }
function drawRwr(cx, cy, R1) { // گیرندهٔ هشدار: هر راداری که به تو می‌تابد با نام و جهتش؛ دشمن پشت سر هم اینجاست
  X.save(); X.fillStyle = 'rgba(5,16,12,.8)'; X.beginPath(); X.arc(cx, cy, R1, 0, 7); X.fill(); X.strokeStyle = 'rgba(143,240,174,.8)'; X.lineWidth = 1.4; X.stroke(); X.strokeStyle = SC_D; X.lineWidth = 1; X.beginPath(); X.arc(cx, cy, R1 * .55, 0, 7); X.stroke(); line(cx - R1, cy, cx + R1, cy); line(cx, cy - R1, cx, cy + R1);
  for (const q of G.rwr || []) { if (q.lv === 2 && (G.t * 8 | 0) % 2) continue; const a = wrap(q.a - P.yaw + Math.PI), r = R1 * [.8, .52, .3][q.lv], x = cx - Math.sin(a) * r, y = cy - Math.cos(a) * r, c = [SC_G, C.sand, C.bad][q.lv]; txt(q.n || (q.kind === 'shot' ? 'M' : q.kind === 'radar' ? 'S' : 'A'), x, y + 4, 10, c, 'center', 800, true); if (q.lv) { X.strokeStyle = c; X.lineWidth = 1.5; X.beginPath(); X.arc(x, y, 9, 0, 7); X.stroke(); } }
  for (const c of crafts) if (c.team !== P.team && known(c)) { const q = scopeRel(c.pos); if (Math.abs(q.a) < 1.3 || q.l > 9000) continue; const r = R1 * lerp(.25, .95, q.l / 9000); X.strokeStyle = c === P.target ? '#fff' : C.sand; X.strokeRect(cx + Math.sin(q.a) * r - 2.5, cy - Math.cos(q.a) * r - 2.5, 5, 5); }
  X.fillStyle = C.ink; X.beginPath(); X.moveTo(cx, cy - 5); X.lineTo(cx - 3.6, cy + 4); X.lineTo(cx + 3.6, cy + 4); X.fill(); X.restore(); txt('RWR', cx, cy + R1 + 14, 11, SC_G, 'center', 700, true);
}
function drawAcm(w, h) { // حجم جاروب ACM روی خود صحنه
  if (P.dead || P.unit || !rdType(P) || !rdMode(P).auto || P.stt) return; X.save(); X.strokeStyle = 'rgba(143,240,174,.7)'; X.lineWidth = 1.5; X.setLineDash([7, 6]);
  for (const s of [-1, 1]) { let o = null; for (let i = 0; i <= 8; i++) { const e = lerp(-.3, .8, i / 8), c = Math.cos(e), d = V.add(V.add(V.mul(P.ax.f, Math.cos(.25) * c), P.ax.r, s * Math.sin(.25) * c), P.ax.u, Math.sin(e)), q = project(V.add(P.pos, d, 4000), w, h); if (o && q.front && o.front) line(o.x, o.y, q.x, q.y); o = q; } } X.restore(); txt('ACM', w / 2, h * .74, 12, SC_G, 'center', 700, true);
}
function drawScope(w, h, top) {
  if (P.dead || G.big && w / 2 - h * .36 < 235) return; const rd = scopeRd(), full = rd.az > 3, small = w < 900, F = 50;
  const nr = groupOf().length, low = 20 + (small ? 140 : 196) > w / 2 - nr * (rosterW(w, small, nr) + 4) / 2 - 4 ? 54 : 20; // بالای نوار جت‌ها اگر روی هم می‌افتند
  // پایین چپ؛ اگر زیر ستون اطلاعات جا نباشد، بالای نقشهٔ کوچک
  let S = Math.min(small ? 140 : 196, h - top - 6 - low - F - 14), left = 20, bot = h - low; const up = S < 112; if (up) { S = small ? 116 : 152; left = w - 20 - S; bot = h - 44 - (small ? 116 : 152); if (bot - S - F < 160) return; }
  const cx = left + S / 2, m = P.unit ? null : rdMode(P), rt = P.unit ? null : rdType(P), base = bot - F, near = scopeFace(full ? { full, cx, cy: base - S / 2, R0: S / 2 - 2 } : { cx, cy: base, S, H: S, az: rd.az }, rd); if (full) { X.fillStyle = C.ink; X.beginPath(); X.moveTo(cx, base - S / 2 - 5); X.lineTo(cx - 3.6, base - S / 2 + 4); X.lineTo(cx + 3.6, base - S / 2 + 4); X.fill(); }
  // نوشته‌ها
  const t = P.target, st = P.stt ? 'STT' : m ? m.n : rd.r ? 'SRC' : 'NET', y0 = base - S - 5; txt(rt ? st : rd.r ? st : 'NET', left, y0, 12, P.stt ? P.inEnv ? C.bad : '#fff' : SC_G, 'left', 800, true); if (rt && !small) txt(rt[0], left + S, y0, 11, C.dim, 'right', 600, true); if (!full && rt) { txt(`±${fa(rd.az * 57.3)}°`, left + S, base + 15, 11, C.dim, 'right', 600); }
  const ty = base + 15; txt(near ? `موشک ${f0(near.l)}` : !rd.r ? 'دادهٔ شبکه' : P.stt ? P.coastR > .2 ? 'حافظه' : P.inEnv ? 'قفل، آمادهٔ شلیک' : 'قفل سخت' : 'جست‌وجو', left, ty, 12, near ? C.bad : !rd.r ? C.sand : P.stt && P.inEnv ? C.bad : SC_G, 'left', 700);
  if (full || !rt) txt(`${fa(SCOPE.km)} کیلومتر`, left + S, ty, 12, SC_G, 'right', 700); else txt(`${fa(SCOPE.km)}`, left + S - 4, base - S + 14, 12, SC_G, 'right', 800);
  if (t) { const d = V.sub(t.pos, P.pos), l = V.len(d), vc = V.dot(V.sub(P.vel, t.vel || [0, 0, 0]), d) / l; txt(f0(l), left + S, ty + 17, 12, C.ink, 'right', 700); if (t.kind === 'air') txt(`${vc < 0 ? 'دور' : 'نزدیک'} ${fa(Math.abs(vc) * 3.6)}`, left, ty + 17, 12, C.dim, 'left', 600); }
  if (!small) txt(P.unit ? 'X قفل   U بعدی   L برد' : 'Y حالت   X قفل   U بعدی   L برد', cx, ty + 33, 10.5, C.dim, 'center', 500);
  if (!P.unit && !up && w > 1000) drawRwr(left + S + 58, base - 48, 44);
}
