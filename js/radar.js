'use strict';
/* نوع رادار و قفل به سبک وارتاندر.
   هر رادار حالت‌های خودش را دارد (Y): SRC پالسی، PD پالس داپلر، HDN دوربرد روبه‌رو، TWS رهگیری چند هدف، ACM قفل خودکار نزدیک، IRST چشم فروسرخ.
   قفل سه مرحله دارد: دیدن در جاروب، انتخاب با U یا نشانه، و قفل سخت (STT) با X. در STT آنتن فقط همان هدف را نگاه می‌کند و بقیه از صفحه می‌روند.
   موشک نیمه‌فعال STT می‌خواهد؛ موشک فعال از TWS هم شلیک می‌شود و می‌شود چند هدف را با هم زد. */
const RMODE = {
  src: { n: 'SRC', d: 'جست‌وجوی پالسی؛ رو به زمین ضعیف، ولی ناچ ندارد', pulse: true },
  pd: { n: 'SRC PD', d: 'پالس داپلر؛ رو به زمین هم می‌بیند، ولی هدف پهلوداده را گم می‌کند' },
  hdn: { n: 'PD HDN', d: 'دوربرد؛ فقط هدفی که به طرفت می‌آید', r: 1.35, hdn: true },
  tws: { n: 'TWS', d: 'چند هدف با هم؛ موشک فعال بدون قفل سخت شلیک می‌شود', r: .9, az: .66, multi: true },
  acm: { n: 'ACM', d: 'نبرد نزدیک؛ هر دشمنی جلوی دماغه را خودش قفل می‌کند', az: .24, cap: 9500, auto: true },
  irst: { n: 'IRST', d: 'چشم فروسرخ؛ بی‌صدا، با گرمای هدف کار می‌کند', ir: true },
  sar: { n: 'SRC 360', d: 'رادار جست‌وجوی چرخان' },
};
const RDT = {
  f16: ['AN/APG-68', 'PD', 'pd', 'hdn', 'tws', 'acm'], f22: ['AN/APG-77', 'AESA', 'tws', 'pd', 'hdn', 'acm'], f35: ['AN/APG-81', 'AESA', 'tws', 'pd', 'hdn', 'acm', 'irst'], f15: ['AN/APG-70', 'PD', 'pd', 'hdn', 'tws', 'acm'], f18: ['AN/APG-73', 'PD', 'pd', 'hdn', 'tws', 'acm'],
  b1: ['AN/APQ-164', 'PESA', 'src'], typ: ['CAPTOR-M', 'PD', 'pd', 'hdn', 'tws', 'acm', 'irst'], av8: ['AN/APG-65', 'PD', 'pd', 'tws', 'acm'], f111: ['AN/APQ-161', 'پالسی', 'src'],
  f14: ['AN/AWG-9', 'PD', 'hdn', 'pd', 'tws', 'src', 'acm'], mig29: ['N019', 'PD', 'pd', 'hdn', 'acm', 'irst'], su35: ['Irbis-E', 'PESA', 'pd', 'hdn', 'tws', 'acm', 'irst'], mirage: ['Cyrano IV', 'پالسی', 'src', 'acm'], f4: ['AN/APQ-120', 'پالسی', 'src', 'acm'],
  f5: ['AN/APQ-159', 'پالسی', 'src', 'acm'], m2000: ['RDY', 'PD', 'pd', 'hdn', 'tws', 'acm'], f7: ['Type 226', 'پالسی', 'src', 'acm'], saq: ['AN/APQ-159+', 'پالسی', 'src', 'acm'], j10: ['KLJ-10A', 'AESA', 'tws', 'pd', 'hdn', 'acm', 'irst'],
};
const rdType = c => c.unit ? ['', '', 'sar'] : RDT[c.spec.id] || null, rdModes = c => (rdType(c) || []).slice(2), rdMode = c => { const m = rdModes(c); return RMODE[m[(c.rm || 0) % (m.length || 1)]] || RMODE.pd; };
const hasRadar = c => RADAR[c.spec.id].r > 0 && !(c.unit && c.unit.v === 'heat'), radarGun = c => { const g = WEAPONS[c.weapon].guid; return g === 'arh' || g === 'sarh'; };
// نامی که گیرندهٔ هشدار نشان می‌دهد
const RWN = { f14: '14', mig29: '29', su35: '35', mirage: 'F1', f4: 'F4', f5: 'F5', m2000: 'M2', f7: 'F7', saq: 'F5', j10: 'J10', f16: '16', f22: '22', f35: '35', f15: '15', f18: '18', typ: 'EF', av8: 'AV', b1: 'B1', f111: '11', s300: '10', bavar: 'BV', s200: '5', buk: '11', hawk: 'H', dey: '9D', tor: '15', k15: 'K15', thq: 'CR' };
const eyeOf = c => c.unit ? mast(c.unit) : c.pos;
radarOf = c => { // رادار بازیکن با حالتی که انتخاب کرده؛ بقیه رادار ساده دارند
  const b = RADAR[c.spec.id]; if (c !== P || c.unit || !b.r) return b; const m = rdMode(c), s = c.stt; return { ...b, r: b.r * (s ? 1.12 : m.r || 1), az: s ? b.az : b.az * (m.az || 1), pulse: m.pulse, hdn: m.hdn && !s, cap: m.cap };
};
function rdSees(c, q) { // آیا همین حالا حسگر روشن، این هدف را می‌بیند؟
  const rd = radarOf(c), m = rdMode(c), e = eyeOf(c), l = V.dist(e, q.pos); if (!hasRadar(c) && !m.ir) return false; if (m.cap && !c.stt && l > m.cap || !c.unit && !(m.auto ? inAcm(c, q.pos) : inGimbal(c, q.pos, rd.az))) return false;
  return (m.ir ? l < irRange(q, e) * 1.7 : radarSnr(rd, e, q) > 0) && clearLine(e, q.pos);
}
const inAcm = (c, p) => { const d = V.sub(p, c.pos), f = V.dot(d, c.ax.f), x = V.dot(d, c.ax.r), y = V.dot(d, c.ax.u); return f > 0 && Math.abs(Math.atan2(x, f)) < .25 && Math.atan2(y, f) > -.3 && Math.atan2(y, f) < .8; }; // نوار ایستاده جلوی دماغه
const twsHas = q => P.rm !== undefined && !P.unit && rdMode(P).multi && SCOPE.seen.has(q) && G.t - SCOPE.seen.get(q).t < 3.5;
function rdDrop(why) { if (!P.stt) return; P.stt = null; P.coastR = 0; if (radarGun(P)) { P.lockT = 0; P.inEnv = false; } if (why) { say(`قفل رادار شکست: ${why}`, 'bad'); SND.beep(300, .25, .1); } }
function rdWhy(t) { const m = rdMode(P), rd = radarOf(P), e = eyeOf(P), d = V.sub(t.pos, e), l = V.len(d), vr = -V.dot(t.vel, d) / l; if (!P.unit && !inGimbal(P, t.pos, rd.az)) return 'بیرون از زاویهٔ آنتن'; if (!clearLine(e, t.pos)) return 'پشت کوه'; if (m.ir) return 'گرمای کم'; if (m.cap && l > m.cap) return 'برای ACM دور است'; if (rd.hdn && vr < 70) return 'دورشونده؛ حالت PD را بزن'; if (!rd.pulse && Math.abs(vr) < rd.notch * 1.2) return 'شکاف داپلر'; return rd.pulse && d[1] < 0 ? 'بازتاب زمین؛ پایین‌تر از هدف برو' : 'بازتاب کم'; }
function rdLock(t, quiet) { // تلاش برای قفل سخت
  if (!t || t.kind !== 'air' || !hasRadar(P) && !rdMode(P).ir) return false; if (!rdSees(P, t)) { if (!quiet) { say(`رادار قفل نکرد: ${rdWhy(t)}`, 'bad'); SND.beep(240, .18, .1); } return false; }
  P.target = t; if (P.stt !== t) { P.stt = t; P.sttT = G.t; P.coastR = 0; P.lockT = 0; SND.beep(1040, .06, .1); setTimeout(() => SND.beep(1380, .09, .1), 90); } return true;
}
function radarMode() { // Y
  if (P.dead) return; if (P.unit) return say('این پدافند یک رادار چرخان دارد؛ با X قفل کن.'); const L = rdModes(P); if (!L.length) return say(`${P.name} رادار هوا به هوا ندارد.`, 'bad'); if (P.stt) rdDrop(); P.rm = ((P.rm || 0) + 1) % L.length; SCOPE.seen.clear(); SCOPE.a = 0; const m = rdMode(P); G.rmT = 3; say(`رادار ${m.n}: ${m.d}`); SND.beep(620, .05); SND.beep(760, .07);
}
function radarPick(dir = 1) { // U: هدف بعدی روی صفحهٔ رادار، بدون قفل
  if (P.dead) return; const L = crafts.filter(c => c.team !== P.team && (SCOPE.seen.has(c) || known(c))).map(c => ({ c, q: scopeRel(c.pos) })).filter(o => P.unit || Math.abs(o.q.a) < RADAR[P.spec.id].az * 1.05 || !hasRadar(P)).sort((a, b) => a.q.a - b.q.a); if (!L.length) return say('هدفی روی صفحهٔ رادار نیست.'); const i = L.findIndex(o => o.c === P.target), n = L[(i + dir + L.length) % L.length].c; if (P.stt && P.stt !== n) rdDrop(); P.target = n; autoWeapon(n); P.lockT = 0; P.slew = 1.4; SND.beep(880, .05);
}
function radarStep(dt) { // هر گام برای بازیکن
  P.rm ??= 0; G.rmT = Math.max(0, (G.rmT || 0) - dt); scopeStep(); const m = rdMode(P);
  if (P.stt) { const t = P.stt; if (!t.alive || !crafts.includes(t)) P.stt = null; else if (P.target !== t) { P.stt = null; } else { P.rdC = (P.rdC || 0) - dt; if (P.rdC <= 0) { P.rdC = .1; P.rdOk = rdSees(P, t); } P.coastR = P.rdOk ? 0 : (P.coastR || 0) + dt; if (P.coastR > 1.8) rdDrop(rdWhy(t)); } } // تا دو ثانیه مسیر را حدس می‌زند
  else if (m.auto && !P.unit && (P.acmT = (P.acmT || 0) - dt) <= 0) { P.acmT = .3; const t = crafts.filter(c => c.team !== P.team && c.alive && V.dist(c.pos, P.pos) < m.cap && rdSees(P, c)).sort((a, b) => V.dist(a.pos, P.pos) - V.dist(b.pos, P.pos))[0]; if (t && rdLock(t, true)) { autoWeapon(t); P.acmT = 1.2; } }
  else if (G.diff === 'easy' && P.target && P.target.kind === 'air' && radarGun(P) && (P.acmT = (P.acmT || 0) - dt) <= 0) { P.acmT = .5; rdLock(P.target, true); } // در سختی آسان خودش قفل می‌کند
}
function extraUnit() { // کلید بالای Tab: واحدهایی که عدد ندارند
  const R0 = roster(), i = R0.indexOf(P.spec.base || P.spec), L = groupOf().slice(10).filter(k => crafts.some(c => c.team === G.side && c.spec === R0[k])); if (!L.length) return say('جت دیگری نمانده.', 'bad'); switchPlane(L.find(k => k > i) ?? L[0]);
}
function rdGate(c, t, w) { // شرط راداری شلیک؛ متن خالی یعنی آزاد
  if (c !== P || w.guid !== 'arh' && w.guid !== 'sarh') return ''; if (G.dark && c.unit) return 'رادار برق ندارد؛ با توپ بزن'; const m = rdMode(c); if (m.ir && !c.unit) return 'با IRST موشک راداری قفل نمی‌شود؛ Y'; if (c.stt === t) return ''; if (w.guid === 'arh' && m.multi && twsHas(t)) return '';
  return w.guid === 'arh' && m.multi ? 'رادار هنوز هدف را ندیده' : 'قفل رادار: X';
}
