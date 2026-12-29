'use strict';
/* فیزیک پرواز، رادار، قفل و موشک در واحدهای واقعی (متر، ثانیه، کیلوگرم، نیوتن).
   عددها برآوردهای عمومی و گردشده‌اند، نه دادهٔ محرمانه. دشت تأسیسات ۱۴۰۰ متر بالاتر از دریا فرض شده. */
const GR = 9.81, ALT0 = 1400, KM = 1000;
function airAt(y) { const t = 1 - 2.25577e-5 * Math.max(0, y + ALT0); return { rho: 1.225 * Math.pow(t, 4.2559), a: 340.3 * Math.sqrt(t), p: 101325 * Math.pow(t, 5.2559) }; } // جو استاندارد
// m جرم خالی با خلبان، f سوخت، S بال، dry/wet رانش بدون و با پس‌سوز، n حد جی، cl بیشترین ضریب برا، cd0 پسای پایه، cw پسای موجی، k پسای القایی
const AERO = {
  f16: { m: 8900, f: 3200, S: 27.9, dry: 76e3, wet: 131e3, n: 9, cl: 1.55, cd0: .0205, cw: .024, k: .125 },
  f22: { m: 19900, f: 8200, S: 78, dry: 232e3, wet: 312e3, n: 9, cl: 1.7, cd0: .0185, cw: .031, k: .115 },
  f35: { m: 13500, f: 8300, S: 42.7, dry: 125e3, wet: 191e3, n: 9, cl: 1.6, cd0: .0215, cw: .034, k: .125 },
  b2: { m: 72000, f: 60000, S: 478, dry: 308e3, wet: 308e3, n: 2.6, cl: .95, cd0: .0085, cw: .06, k: .055, md: .8 },
  a10: { m: 12500, f: 4900, S: 47, dry: 80.6e3, wet: 80.6e3, n: 6.5, cl: 1.7, cd0: .029, cw: .1, k: .062, md: .6 },
  f117: { m: 14000, f: 8200, S: 73, dry: 96e3, wet: 96e3, n: 6, cl: 1.05, cd0: .0165, cw: .07, k: .13, md: .82 },
  b1: { m: 90000, f: 55000, S: 181, dry: 260e3, wet: 492e3, n: 3.2, cl: 1.7, cd0: .0185, cw: .03, k: .06, md: .87 },
  f14: { m: 18400, f: 7300, S: 52.5, dry: 110e3, wet: 186e3, n: 6.5, cl: 1.85, cd0: .021, cw: .024, k: .115 },
  f15: { m: 16200, f: 10200, S: 56.5, dry: 158e3, wet: 258e3, n: 9, cl: 1.5, cd0: .0225, cw: .025, k: .13 },
  f18: { m: 11000, f: 4900, S: 37.2, dry: 98e3, wet: 158e3, n: 7.5, cl: 1.8, cd0: .0225, cw: .031, k: .125 },
  su35: { m: 19000, f: 11300, S: 62, dry: 172e3, wet: 280e3, n: 9, cl: 1.85, cd0: .0215, cw: .025, k: .118 },
  mirage: { m: 8000, f: 3400, S: 25, dry: 49e3, wet: 70.2e3, n: 7.2, cl: 1.4, cd0: .0195, cw: .02, k: .145 },
  m2000: { m: 7800, f: 3160, S: 41, dry: 64.3e3, wet: 95.1e3, n: 9, cl: 1.2, cd0: .0145, cw: .0135, k: .185 },
  f4: { m: 14300, f: 5800, S: 49.2, dry: 105.8e3, wet: 158.8e3, n: 7.3, cl: 1.3, cd0: .0235, cw: .026, k: .145 },
  f5: { m: 4650, f: 2000, S: 17.3, dry: 31e3, wet: 44.5e3, n: 7.3, cl: 1.4, cd0: .0205, cw: .024, k: .135 },
  mig29: { m: 11100, f: 3500, S: 38, dry: 99e3, wet: 163e3, n: 9, cl: 1.55, cd0: .021, cw: .024, k: .125 },
};
// سطح مقطع راداری از روبه‌رو، پهلو و پشت (متر مربع)؛ low برای رادار جست‌وجوی موج‌بلند که پنهان‌کاری را بهتر می‌بیند؛ ir گرمای نسبی
const RCS = {
  f16: { s: [1.2, 9, 4], ext: .07, low: 3, ir: 1 }, f22: { s: [.0002, .002, .002], ext: 0, low: .12, ir: .65 }, f35: { s: [.003, .008, .01], ext: 0, low: .2, ir: .8 },
  b2: { s: [.0002, .001, .001], ext: 0, low: .06, ir: .3 }, f14: { s: [10, 40, 15], ext: .08, low: 15, ir: 1.5 }, mig29: { s: [4, 18, 8], ext: .07, low: 6, ir: 1.3 },
  f15: { s: [9, 30, 12], ext: .08, low: 14, ir: 1.45 }, f18: { s: [2, 12, 6], ext: .07, low: 4.5, ir: 1.15 }, su35: { s: [3, 18, 9], ext: .07, low: 8, ir: 1.55 }, mirage: { s: [3, 12, 6], ext: .07, low: 4.5, ir: .95 }, m2000: { s: [1.6, 9, 5], ext: .07, low: 3.5, ir: 1.05 }, f4: { s: [7, 30, 12], ext: .08, low: 12, ir: 1.35 }, f5: { s: [1.4, 7, 3.5], ext: .07, low: 2.6, ir: .75 },
  a10: { s: [6, 22, 9], ext: .06, low: 10, ir: .7 }, f117: { s: [.003, .006, .006], ext: 0, low: .15, ir: .35 }, b1: { s: [1.2, 12, 5], ext: 0, low: 7, ir: 1.6 },
};
// r بردی که هدف یک متر مربعی دیده می‌شود؛ az نیم‌زاویهٔ آنتن؛ notch شکاف داپلر (متر بر ثانیه)؛ ld افت نگاه رو به پایین (دسی‌بل)
const RADAR = {
  f16: { r: 68 * KM, az: 1.05, notch: 42, ld: 3 }, f22: { r: 200 * KM, az: 1.05, notch: 24, ld: 1 }, f35: { r: 150 * KM, az: 1.05, notch: 26, ld: 1 }, b2: { r: 0, az: 1, notch: 40, ld: 3 },
  f14: { r: 140 * KM, az: 1.13, notch: 55, ld: 6 }, mig29: { r: 53 * KM, az: 1.13, notch: 58, ld: 5 }, sam: { r: 30 * KM, az: 3.2, notch: 32, ld: 2, ground: true }, aaa: { r: 12 * KM, az: 3.2, notch: 25, ld: 2, ground: true },
  f15: { r: 125 * KM, az: 1.13, notch: 34, ld: 2 }, f18: { r: 72 * KM, az: 1.13, notch: 42, ld: 3 }, su35: { r: 165 * KM, az: 1.3, notch: 40, ld: 3 }, mirage: { r: 34 * KM, az: 1.05, notch: 68, ld: 10 }, m2000: { r: 82 * KM, az: 1.05, notch: 42, ld: 3 }, f4: { r: 42 * KM, az: 1.05, notch: 66, ld: 9 }, f5: { r: 18 * KM, az: .8, notch: 70, ld: 11 },
  a10: { r: 0, az: 1, notch: 40, ld: 3 }, f117: { r: 0, az: 1, notch: 40, ld: 3 }, b1: { r: 60 * KM, az: 1.05, notch: 42, ld: 3 },
  search: { r: 90 * KM, az: 3.2, notch: 22, ld: 1, ground: true, low: true }, seeker: { r: 15 * KM, az: .95, notch: 38, ld: 3 }, seekerL: { r: 18 * KM, az: .95, notch: 45, ld: 4 },
};
// m جرم پرتاب، mp سوخت، burn زمان سوختن، isp ضربهٔ ویژه، d قطر، cd پسا، n حد جی، R شعاع کشندهٔ فیوز مجاورتی
const MISSILE = {
  aam: { m: 157, mp: 50, burn: 7, isp: 245, d: .178, cd: .44, n: 38, R: 10, dmg: 125, gl: 2.5, seeker: 'seeker' },
  sar: { m: 245, mp: 75, burn: 7.5, isp: 240, d: .22, cd: .48, n: 25, R: 12, dmg: 130, gl: 5 },
  ir: { m: 87, mp: 27, burn: 5, isp: 235, d: .127, cd: .62, n: 42, R: 7, dmg: 100, gl: 1 },
  lrm: { m: 455, mp: 165, burn: 26, isp: 245, d: .38, cd: .3, n: 19, R: 15, dmg: 150, gl: 4, seeker: 'seekerL' },
  samL: { m: 95, mp: 40, burn: 2.8, isp: 238, d: .16, cd: .42, n: 33, R: 10, dmg: 115, tvc: 15, gl: 3.8 },
  arm: { m: 360, mp: 125, burn: 9, isp: 240, d: .254, cd: .42, n: 18, R: 0, dmg: 110 }, // ضدرادار
  agm: { m: 240, mp: 65, burn: 5, isp: 230, d: .3, cd: .36, n: 9, R: 0, dmg: 110 },
};
MISSILE.samM = MISSILE.samL;
// دهانهٔ توپ: سرعت اولیه، ضریب پسا بر متر، گلوله در ثانیه، گلولهٔ هر شیء، آسیب، برد مؤثر
const GUNS = {
  m61: { v: 1040, k: 5.6e-4, rps: 100, dmg: 13, reach: 1300 }, gsh: { v: 870, k: 3.6e-4, rps: 25, dmg: 17, reach: 1500 }, gau8: { v: 1010, k: 3.2e-4, rps: 65, dmg: 20, reach: 1900 }, gau: { v: 1040, k: 4.6e-4, rps: 55, dmg: 15, reach: 1400 }, defa: { v: 815, k: 3.7e-4, rps: 40, dmg: 16, reach: 1300 }, m39: { v: 990, k: 5.8e-4, rps: 50, dmg: 12, reach: 1150 }, aaa: { v: 1175, k: 2.7e-4, rps: 20, dmg: 9, reach: 3300 },
};
const abOf = c => c.spec && AERO[c.spec.id] && AERO[c.spec.id].wet <= AERO[c.spec.id].dry ? 0 : clamp(((c.spool ?? c.thr) - .8) / .2, 0, 1);
const storeMass = c => { let s = 0; for (const k in c.load) s += c.load[k] * (MISSILE[k] ? MISSILE[k].m : WEAPONS[k].m || .26); return s; };

// ---------- پرواز ----------
const AGILE = 1.35, OVER = 1.18; // OVER: در حالت آسان مثل وارتاندر کمی بیشتر از حد جی دفترچه می‌شود کشید
const rollLag = c => c.spec.heavy ? 3 : 5.5 + c.spec.roll * .7; // لختی غلت (بر ثانیه)
// در دو حالت آسان، بال همهٔ جت‌ها (خودی و دشمن) پرتوان‌تر است تا پیچ‌ها مثل بازی‌های هوایی چابک باشد
function wingAt(c, A, air, V1) { // بیشترین ضریب برا نزدیک صوت کم می‌شود
  const M = V1 / air.a, q = .5 * air.rho * V1 * V1, cl = A.cl * (easyCtl() ? AGILE : 1) * (1 + .2 * (c.fl || 0)) * (1 - .38 * smooth(.75, 1.35, M)); return { M, q, cl };
}
function fly(c, k, dt) {
  const p = c.spec, A = AERO[p.id], me = c === P, air = airAt(c.pos[1]); timers(c, dt); if (!c.w || c.w0 !== c.yaw) { const x = axes(c.yaw, c.pitch, c.bank); c.w = x; }
  if (c.fuel === undefined) { c.fuel = A.f * .6; c.spool = c.thr; c.n = 1; c.gl = 0; }
  // موتور با تأخیر دور می‌گیرد؛ بالای ۸۰٪ دستهٔ گاز پس‌سوز است
  if (me && k.want === undefined) c.thr = clamp(c.thr + k.thr * dt * .6, 0, 1); else c.thr = clamp((p.id === 'b2' ? .7 : .58) + ((k.want ?? c.want) - c.speed) * .035, 0, 1);
  c.spool += clamp(c.thr - c.spool, -dt * .4, dt * (c.spool < .8 ? .28 : .6)); const ab = A.wet > A.dry ? abOf(c) : 0, dry = Math.min(c.spool / .8, 1), W1 = wingAt(c, A, air, c.speed), M = W1.M, Td = A.dry * (.05 + .95 * dry), Tw = (A.wet - A.dry) * ab;
  const T = c.fuel > 0 ? (Td + Tw) * Math.pow(air.rho / 1.225, .72) * (1 - .22 * M + .3 * M * M) : 0; c.fuel = Math.max(me ? 0 : A.f * .15, c.fuel - (Td * 2.2e-5 + Tw * 5.6e-5) * dt);
  const mass = A.m + c.fuel + storeMass(c), qS = W1.q * A.S, nMax = Math.min(qS * W1.cl / (mass * GR), c.gloc ? 2.5 : A.n * (easyCtl() ? OVER : 1) * (me || c.team === G.side ? 1 : clamp(.78 * D().turn, .6, 1)));
  let { f, r, u } = c.w, n, rollCmd; const up = [0, 1, 0], cg = Math.sqrt(Math.max(0, 1 - f[1] * f[1])), rate = p.roll * clamp(W1.q / 14e3, .2, 1) * (1 - .45 * clamp(Math.abs(c.n) / Math.max(nMax, 1), 0, 1)), e = 1 - Math.exp(-dt * 6);
  const edge = me ? Math.hypot(c.pos[0], c.pos[2]) : 0; if (edge > 11300 && edge < 12500 && !G.edgeMsg) { G.edgeMsg = 1; say('به لبهٔ محدودهٔ مأموریت رسیدی؛ خودت برگرد.', 'bad'); } else if (edge < 10800) G.edgeMsg = 0;
  if (edge > 12500) { k = { ...k, dir: V.norm([-c.pos[0], 0, -c.pos[2]]) }; if (easyCtl()) { k.easy = true; setAim(k.dir); k.dir = groundHelp(k.dir, dt); } if (!G.outMsg) { G.outMsg = 1; say('از محدودهٔ مأموریت بیرون رفتی. هواپیما برمی‌گردد.', 'bad'); } } else if (me) G.outMsg = 0;
  if (k.easy) { const q = instructor(c, k, c.w, nMax, rate, V.sub(up, V.mul(f, f[1])), dt, clamp(mass * GR / Math.max(qS, 1) / 4.4 - .015, -.02, .3)); n = q.n; rollCmd = q.roll; if (!k.yaw) k.yaw = q.yaw; c.rollIn = lerp(c.rollIn, clamp(rollCmd / rate, -1, 1), e); c.pitchIn = lerp(c.pitchIn, clamp((n - 1) / 6, -1, 1), e); }
  else if (k.dir) { // خلبان خودکار: بردار برا را به سمت چرخش لازم می‌برد (بانک بگیر و بکش)
    let d = k.dir; const ye = wrap(Math.atan2(-d[0], -d[2]) - c.yaw); if (Math.abs(ye) > 1.1) { const y = c.yaw + Math.sign(ye) * 1.1, h = Math.hypot(d[0], d[2]); d = [-Math.sin(y) * h, Math.max(d[1], -.25), -Math.cos(y) * h]; } // دور زدن افقی، نه شیرجهٔ وارونه
    const cs = V.dot(d, f), th = Math.acos(clamp(cs, -1, 1)); let s = V.sub(d, V.mul(f, cs)); s = V.len(s) < 1e-4 ? [0, 0, 0] : V.norm(s);
    const cap = Math.min(nMax * .94, k.n || 7), turn = Math.min(c.speed * Math.min(th * 1.3, 1.2), Math.sqrt(Math.max(cap * cap - 1, .1)) * GR), hold = V.sub(up, V.mul(f, f[1]));
    let a = V.add(V.mul(s, turn), hold, GR); if (a[1] < 2 && th < .6) a = V.add(a, hold, 2 - a[1]);
    const er = Math.atan2(V.dot(a, r), V.dot(a, u)); rollCmd = clamp(er * Math.min(3.4, rollLag(c) * .5), -rate, rate); n = Math.min(V.len(a) / GR, cap) * Math.max(Math.cos(er), -.1); c.rollIn = lerp(c.rollIn, clamp(rollCmd / rate, -1, 1), e); c.pitchIn = lerp(c.pitchIn, clamp((n - 1) / 6, -1, 1), e);
  } else { // دستهٔ پرواز، شتاب عمودی و سرعت غلت می‌خواهد (fly-by-wire)
    c.rollIn = lerp(c.rollIn, k.roll, 1 - Math.exp(-dt * 5)); c.pitchIn = lerp(c.pitchIn, k.pitch, e); const mu = c.bank, hold = Math.abs(mu) < 1.22 ? cg / Math.cos(mu) : cg * .9;
    n = c.pitchIn > 0 ? lerp(Math.min(hold, nMax), nMax, Math.pow(c.pitchIn, 1.3)) : lerp(hold, -Math.min(2.5, nMax * .4), -c.pitchIn); rollCmd = c.rollIn * rate * .8; if (!k.roll && Math.abs(mu) < .14) rollCmd -= mu * 2;
  }
  if (me) { if (c.flap === 1 && c.speed > 165 || c.flap === .5 && c.speed > 235) { c.flap = c.flap === 1 ? .5 : 0; say(c.flap ? 'فلپ به حالت نبرد برگشت؛ سرعت زیاد است.' : 'فلپ بسته شد؛ سرعت زیاد است.'); } } else c.flap = 0; c.fl = lerp(c.fl || 0, c.flap || 0, 1 - Math.exp(-dt * 2.5));
  c.yawIn = lerp(c.yawIn, k.yaw || 0, e); c.gear = clamp(c.gear + (c.gearDown ? dt : -dt) * .5, 0, 1); c.brake = lerp(c.brake || 0, me ? c.brk || k.thr < 0 && c.thr < .02 ? 1 : 0 : c.speed > (k.want ?? c.want) + 25 ? 1 : 0, e);
  // پاسخ جی مرتبهٔ دوم است: دماغه لختی دارد، در سرعت کم شل و در سرعت زیاد تیز جواب می‌دهد
  { const wn = (p.heavy ? 3.2 : 4.6 + 4.6 * smooth(4e3, 26e3, W1.q)) * (k.easy || k.dir ? 1.15 : 1), nt = clamp(n, -3, nMax); c.nv = (c.nv || 0) + ((nt - c.n) * wn * wn - 1.7 * wn * (c.nv || 0)) * dt; c.n += c.nv * dt; if (c.n > nMax) { c.n = nMax; c.nv = Math.min(c.nv, 0); } if (c.n < -3.2) { c.n = -3.2; c.nv = Math.max(c.nv, 0); } } c.stall = nMax < 1.05; c.load0 = c.n / Math.max(nMax, .1);
  const CL = c.n * mass * GR / Math.max(qS, 1), md = A.md || .88, CD = A.cd0 + A.cw * smooth(md, md + .24, M) + (RCS[p.id].ext ? .0011 * storeN(c) : 0) + A.k * (easyCtl() ? .72 : 1) * (1 + 1.1 * smooth(.9, 1.35, M)) * CL * CL +   .022 * c.gear + .024 * (c.fl || 0) + .055 * c.brake + (c.bay > 0 ? .003 : 0);
  const al = clamp(CL / (easyCtl() ? 4.4 : 3.7) - .015, -.14, .5); c.aoa = al; c.mach = M;
  c.speed = Math.max(28, c.speed + ((T * Math.cos(al) - qS * CD) / mass - GR * f[1]) * dt);
  const acc = V.add(V.add(V.mul(u, c.n * GR), r, c.yawIn * (k.easy ? 17 : 5)), V.sub(up, V.mul(f, f[1])), -GR); f = V.norm(V.add(f, acc, dt / c.speed)); u = V.norm(V.sub(u, V.mul(f, V.dot(u, f)))); r = V.cross(f, u);
  // لختی غلت، و سُر خوردن دماغه با سکان؛ سکان در زاویهٔ حملهٔ زیاد جت را هم می‌غلتاند
  if (me && k.easy && Math.abs(c.yawIn) > .5 && (IN.keys.has('KeyQ') || IN.keys.has('KeyE'))) rollCmd += c.yawIn * (.25 + 2.2 * Math.max(al, 0)); c.wr = lerp(c.wr || 0, rollCmd, 1 - Math.exp(-dt * rollLag(c))); c.be = lerp(c.be || 0, c.yawIn * (me && (IN.keys.has('KeyQ') || IN.keys.has('KeyE')) ? .13 : .03) * clamp(26e3 / Math.max(W1.q, 1), .35, 1.2), 1 - Math.exp(-dt * 3.5));
  const w = c.wr * dt; u = V.add(V.mul(u, Math.cos(w)), r, Math.sin(w)); r = V.cross(f, u); c.w = { f, r, u };
  c.yaw = c.w0 = Math.atan2(-f[0], -f[2]); c.pitch = Math.asin(clamp(f[1], -1, 1)); const x = axes(c.yaw, c.pitch); c.bank = Math.atan2(V.dot(u, x.r), V.dot(u, x.u));
  c.ax = { f: V.norm(V.add(V.mul(f, Math.cos(al)), u, Math.sin(al))), r, u: V.norm(V.add(V.mul(u, Math.cos(al)), f, -Math.sin(al))) };
  if (Math.abs(c.be) > 1e-4) { const F = c.ax.f; c.ax.f = V.norm(V.add(F, r, c.be)); c.ax.r = V.norm(V.add(r, F, -c.be)); }
  c.vel = V.mul(f, c.speed); c.pos = V.add(c.pos, c.vel, dt); c.agl = c.pos[1] - groundAt(c.pos[0], c.pos[2]); record(c, c.pos, c.ax);
  if (!me && c.agl < 45) { c.pos[1] += 45 - c.agl; c.agl = 45; if (f[1] < .1) { const v = axes(c.yaw, .12, c.bank * .5); c.w = v; c.pitch = .12; } }
  if (me) { // خون در جی بالا از مغز پایین می‌رود
    c.gl = clamp(c.gl + (c.n > 5 ? (c.n - 4.2) * .017 : -(5.4 - c.n) * .07) * dt, 0, easyCtl() ? .3 : 1.05); if (c.gl > 1 && !c.gloc) { c.gloc = true; say('جی بیش از حد! یک لحظه فشار را کم کن.', 'bad'); } if (c.gl < .55) c.gloc = false;
    if (!c.fuel && !c.dryMsg) { c.dryMsg = 1; say('سوخت تمام شد. به حلقهٔ جنوب برس.', 'bad'); }
  }
  wake(c, dt); lockStep(c, dt); shoot(c, k.gun);
  if (c.hp < c.max * .4 && Math.random() < dt * 25) puff(V.add(c.pos, c.ax.f, -7), V.mul(c.vel, .3), 1.8, 2, 10, [.2, .2, .2], { a: .5 });
  const near = V.dist(c.pos, camP) < 1800, tip = p.rad * (p.id === 'b2' ? 1.65 : p.id === 'b1' ? 1.4 : p.id === 'f14' || p.id === 'a10' ? 1.05 : .72); if (!near) return;
  if (c.n > 4.2 && CL > .45) for (const s of [1, -1]) { puff(V.add(c.pos, c.ax.r, s * tip), [0, 0, 0], .7, .5, 1.3, [1, 1, 1], { a: .3 }); if (c.n > 6.3) puff(V.add(V.add(c.pos, c.ax.r, s * tip * .4), c.ax.u, .5), V.mul(c.vel, .75), .16, 1.4, 3.4, [1, 1, 1], { a: .22 }); }
  if (M > .955 && M < 1.03) for (let i = 0; i < 3; i++) { const a = rnd(6.28), R1 = rnd(2.2, 4.2); puff(V.add(V.add(V.add(c.pos, c.ax.f, -1.5), c.ax.r, Math.cos(a) * R1), c.ax.u, Math.sin(a) * R1), V.mul(c.vel, .96), .1, 1.8, 3.6, [1, 1, 1], { a: .2 }); } // مخروط بخار نزدیک سرعت صوت
  if ((p.id === 'mig29' || p.id === 'f4') && ab < .1 && Math.random() < dt * 30) puff(V.add(c.pos, c.ax.f, -9), V.mul(c.vel, .2), 1.6, 1, 4, [.2, .19, .18], { a: p.id === 'f4' ? .24 : .16 }); // موتورهای RD-33 و J79 دودزا هستند
}

// ---------- رادار ----------
function rcsOf(t, from) { // درون‌یابی لگاریتمی بین روبه‌رو، پهلو و پشت؛ درِ باز محفظه و چرخ باز پنهان‌کاری را خراب می‌کند
  const R0 = RCS[t.spec.id]; if (!R0) return 5; const l = V.norm(V.sub(from, t.pos)), x = V.dot(l, t.ax.f), k = x * x; let s = Math.exp(k * Math.log(x > 0 ? R0.s[0] : R0.s[2]) + (1 - k) * Math.log(R0.s[1]));
  if (R0.ext) s += R0.ext * storeN(t); if (t.bay > 0) s += .25; return s + t.gear * .6;
}
// نسبت سیگنال به آستانه بر حسب دسی‌بل: توان چهارم فاصله، سطح مقطع، و کلاتر زمین در شکاف داپلر
function radarSnr(rd, from, t) {
  const d = V.sub(t.pos, from), l = V.len(d); if (!rd.r) return -99; const s = Math.max(rcsOf(t, from), rd.low ? RCS[t.spec.id].low : 0), vr = Math.abs(V.dot(t.vel, d) / l), el = d[1] / l;
  if (rd.hdn && -V.dot(t.vel, d) / l < 70) return -40; const clut = rd.ground ? 1 - smooth(.02, .16, el) : 1 - smooth(-.03, .05, el); // آسمانِ خالی پشت هدف کلاتر ندارد
  return 40 * Math.log10(rd.r / l) + 10 * Math.log10(s) - (rd.pulse ? clut * (rd.ld + 6) : clut * (rd.ld + 34 * (1 - smooth(rd.notch * .7, rd.notch * 1.35, vr))));
}
let radarOf = c => RADAR[c.spec.id]; // radar.js حالت رادار بازیکن را هم حساب می‌کند
const clearLine = (a, b) => { const d = V.sub(b, a), n = Math.min(36, Math.max(6, V.len(d) / 260 | 0)); for (let i = 1; i < n; i++) { const q = V.add(a, d, i / n); if (q[1] > 2750) continue; if (bedAt(q[0], q[2]) > q[1] + 3) return false; } return true; };
const inGimbal = (c, p, cone) => { const d = V.sub(p, c.pos); return V.dot(d, c.ax.f) > Math.cos(cone) * V.len(d); };
// گرمای هدف: لولهٔ اگزوز فقط از پشت پیداست، شعلهٔ پس‌سوز از همه طرف، پوسته با ماخ گرم می‌شود
function heatOf(t, from) { const b = V.dot(V.norm(V.sub(from, t.pos)), V.mul(t.ax.f, -1)), ab = abOf(t), M = t.speed / 330, back = Math.max(0, b); return RCS[t.spec.id].ir * (.1 + .09 * M * M + (.35 + .65 * Math.min(1, t.thr / .8)) * back + ab * (2 + 5 * back)); }
const IRR = 7800;
const irRange = (t, from) => IRR * Math.sqrt(heatOf(t, from));
const TIMESUN = () => (TIMES[G.time] || TIMES.dawn).sun;
function lockState(c, t, w) { // آیا همین لحظه حسگر این سلاح هدف را می‌بیند؟
  const l = V.dist(t.pos, c.pos), gt = rdGate(c, t, w); if (gt) return gt; if (!inGimbal(c, t.pos, w.cone)) return 'زاویه';
  c.losT = (c.losT || 0) - 1; if (c.losT <= 0 || c.losO !== t) { c.losT = 9; c.losO = t; c.los = clearLine(c.pos, t.pos); } if (!c.los) return 'پشت کوه';
  if (w.guid === 'eo' || w.guid === 'arm') return l < w.range ? '' : 'دور'; // ضدرادار روی خود تابش رادار قفل می‌کند
  if (w.guid === 'ir') { if (l > irRange(t, c.pos) * (w.seek || 1)) return 'گرمای کم'; return G.time !== 'night' && V.dot(V.norm(V.sub(t.pos, c.pos)), TIMESUN()) > .9976 ? 'خورشید' : ''; }
  c.snr = radarSnr(radarOf(c), c.pos, t); if (c.snr > 0) return ''; const v = Math.abs(V.dot(t.vel, V.norm(V.sub(t.pos, c.pos)))); return v < radarOf(c).notch * 1.2 ? 'شکاف داپلر' : 'بازتاب کم';
}
function lockStep(c, dt) {
  const w = WEAPONS[c.weapon], t = c.target; c.dlzT = (c.dlzT || 0) - dt; if (!t || w.fall || !w.lock || !(c.load[c.weapon] > 0 || guiding(c, t))) { c.inEnv = false; c.lockT = 0; c.dlz = null; c.why = ''; return; }
  if (t.kind === 'air' && !t.alive) { c.inEnv = false; return; } c.why = lockState(c, t, w); const ok = !c.why, before = c.lockT;
  if (ok) { c.coast = 0; c.lockT += dt * (w.guid === 'arh' || w.guid === 'sarh' ? clamp(c.snr / 9, .3, 1) : 1); } // سیگنال ضعیف، قفل کندتر
  else { c.coast = (c.coast || 0) + dt; if (c.lockT < w.lock || c.coast > (w.guid === 'ir' ? .4 : w.guid === 'eo' || w.guid === 'arm' ? .8 : 1.8)) { if (before >= w.lock && c === P) { say(`قفل شکست: ${c.why}`, 'bad'); SND.beep(300, .25, .1); } c.lockT = 0; } } // رادار تا دو ثانیه مسیر هدف را حدس می‌زند
  c.inEnv = c.lockT >= w.lock; if (c === P && before < w.lock && c.inEnv) SND.beep(1250, .22, .1); if (c.dlzT <= 0) { c.dlzT = .25; c.dlz = dlz(c, t, c.weapon); }
}
// ---------- برد موشک ----------
function rocketStep(s, m, dt, rho, a, V1, t, an) { // شتاب طولی موشک؛ an بار جانبی بر حسب متر بر مجذور ثانیه
  const S = Math.PI * s.d * s.d / 4, q = .5 * rho * V1 * V1, M = V1 / a, cn = Math.abs(an) * m / Math.max(q * S, 1), cd = s.cd * (M < 1.1 ? lerp(.72, 1.22, smooth(.8, 1.1, M)) : lerp(1.22, .8, smooth(1.1, 3.6, M))), T = t < s.burn ? s.mp * s.isp * GR / s.burn : 0;
  return (T - q * S * (cd + .034 * cn * cn)) / m;
}
const curves = new Map();
function reach(type, v0, y) { // پرتاب آزمایشی: مسافت بر حسب زمان تا وقتی موشک هنوز انرژی مانور دارد
  const key = type + (v0 / 25 | 0) + ',' + (y / 400 | 0); if (curves.has(key)) return curves.get(key); const s = MISSILE[type], air = airAt(y), o = []; let v = v0, d = 0;
  for (let t = 0; t < 60; t += .25) { const m = s.m - s.mp * Math.min(t / s.burn, 1); v += rocketStep(s, m, .25, air.rho, air.a, v, t, 14) * .25; d += v * .25; if (t > s.burn && v < 400) break; o.push([t, d]); }
  curves.set(key, o); return o;
}
function dlz(c, t, type) { // max: هدف مسیرش را عوض نکند، ne: حتی با فرار هم نمی‌تواند در برود
  const s = MISSILE[type]; if (!s) return null; const los = V.norm(V.sub(t.pos, c.pos)), vt = -V.dot(t.vel, los), sp = V.len(t.vel) * 1.1, C = reach(type, Math.max(c.speed, 30), (c.pos[1] + t.pos[1]) / 2); let max = 0, ne = 0;
  for (const [q, d] of C) { max = Math.max(max, d + vt * q); ne = Math.max(ne, d - sp * q); } const wt = WEAPONS[type], min = wt.guid === 'ir' ? 450 : wt.kinds[0] !== 'air' ? 900 : 1100; return { max: Math.min(max * .88, 30000), ne: Math.max(min, ne * .85), min };
}
const guiding = (c, t) => shots.some(m => m.by === (c.unit || c) && m.target === t && WEAPONS[m.type].guid === 'sarh' && !m.fooled);

// شلیک مشترک بازیکن، خلبان خودکار و سایت‌های زمینی
function launch(by, team, type, target, pos, dir, vel, mine) { shots.push({ type, team, mine, by, pos: pos.slice(), dir: dir.slice(), vel: vel.slice(), speed: V.len(vel), target, t: 0, a: [0, 0, 0], last: (target || by).pos.slice(), lv: (target && target.vel || [0, 0, 0]).slice(), dmg: MISSILE[type] ? MISSILE[type].dmg : WEAPONS[type].dmg, life: WEAPONS[type].fall ? WEAPONS[type].glide ? 120 : 70 : 45 }); }
function fireFrom(c) {
  const w = WEAPONS[c.weapon], t = c.target, me = c === P; c.load[c.weapon]--; c.bay = 1.6; const side = (c.side = -(c.side || 1)), p = c.unit ? V.add(c.pos, c.ax.f, 6) : V.add(V.add(c.pos, c.ax.r, side * 3), c.ax.u, -1.5), d = c.unit ? V.norm(V.add(c.ax.f, [0, .3, 0])) : w.rocket ? V.norm(V.add(rocketAim(c, t).d, rand3(), .004)) : c.w ? c.w.f : c.ax.f; if (w.rocket) { const p2 = V.add(V.add(c.pos, c.ax.r, side * 4.6), c.ax.u, -.9); launch(c, c.team, c.weapon, t, p2, d, V.mul(d, V.len(c.vel) + 25), me); puff(V.add(p2, d, 1.5), c.vel.slice(), .08, 1, 1.8, [1, .8, .45], { a: 1, fire: 1 }); if (V.dist(c.pos, camP) < 3000) { SND.burst(.30, 3200, 380, .30); SND.burst(.12, 700, 120, .25); } return; }
  if (w.guid !== 'sarh') c.lockT = me ? c.lockT : 0; launch(c.unit || c, c.team, c.weapon, t, p, d, V.add(V.add(c.vel, c.ax.u, c.unit ? 0 : -5), d, c.unit ? 40 : 0), me);
  const l = V.dist(c.pos, P.pos); if (!w.fall && l < 3000) SND.launch(); else if (me) SND.beep(330, .15, .1, 'sine'); warnLaunch(t, w);
  if (me && w.guid === 'sarh') say('هدایت نیمه‌فعال: تا لحظهٔ برخورد هدف را در رادار نگه دار.');
}
const MAWS = c => c.spec && ['f35', 'f22', 'su35'].includes(c.spec.id); // فقط این سه حسگر هشدار موشک حرارتی دارند
function warnLaunch(t, w) { if (t === P && (w.guid !== 'ir' || MAWS(P))) say('موشک شلیک شد. چف و فلر بریز و پهلو بده!', 'bad'); }
function dropFlares(c = P) {
  if (c.dead || c.flareCd > 0 || c.unit) return; if (c.flares <= 0) { if (c === P) say('چف و فلر تمام شده.', 'bad'); return; }
  c.flares--; c.flareCd = .7; if (c === P) SND.burst(.3, 3000, 900, .15);
  for (let i = 0; i < 6; i++) flares.push({ pos: c.pos.slice(), vel: V.add(V.add(V.mul(c.vel, .55), c.ax.r, rnd(-45, 45)), c.ax.u, rnd(-30, 5)), t: 0 });
  for (let i = 0; i < 10; i++) puff(c.pos, V.add(V.mul(c.vel, .1), [rnd(-12, 12), rnd(-12, 12), rnd(-12, 12)]), rnd(1.4, 2.4), .8, 3.2, [.86, .9, .95], { a: .3, drag: 2.5 }); // نوارهای چف
  for (const m of shots) if (m.target === c && !m.fooled) {
    const g = WEAPONS[m.type].guid, l = V.dist(m.pos, c.pos); if (l > 5000) continue; let k;
    if (g === 'ir') k = clamp(.5 / Math.sqrt(Math.max(heatOf(c, m.pos), .2)), .08, .5) * (WEAPONS[m.type].fl ?? (m.team === 'us' ? .75 : 1)); // فلر باید از خود هدف داغ‌تر دیده شود؛ پس‌سوز کار را خراب می‌کند
    else { const from = g === 'sarh' ? m.by.pos : m.pos, vr = Math.abs(V.dot(c.vel, V.norm(V.sub(from, c.pos)))); k = isSam(m) ? lerp(D().chaff, .015, smooth(D().notch * .8, D().notch * 2, vr)) : lerp(.62, .07, smooth(35, 130, vr)); } // چف می‌ایستد؛ فقط وقتی هدف هم داپلر ندارد جای آن گرفته می‌شود
    if (Math.random() < k) { m.fooled = m.chaffed = true; m.ft = 0; m.decoy = flares[flares.length - 1 - (rnd(6) | 0)]; }
  }
}
// ---------- هدایت ----------
/* پدافند شبکه‌ای: رادار سایت شکاف داپلر باریک‌تر و حافظهٔ رد دارد (D().notch و D().mem)، و تا یک رادار جست‌وجو سالم است سایت دیگری که هدف را
   از زاویهٔ دیگری می‌بیند می‌تواند هدایت موشک را ادامه دهد. پس ناچ باید دقیق، پایین و پیوسته باشد، یا اول رادارها زده شوند. */
const samRd = () => { RADAR.sam.notch = D().notch; return RADAR.sam; }, isSam = m => !m.by.spec && m.team === 'ir' && WEAPONS[m.type].guid === 'sarh', closing = (t, p) => { const d = V.sub(t.pos, p); return Math.abs(V.dot(t.vel, d)) / Math.max(V.len(d), 1); };
function netSees(m, dt) { if (D().n < 2 || (m.lost || 0) < .7) return false; m.nk = (m.nk || 0) - dt; if (m.nk <= 0) { m.nk = .2; const t = m.target; m.net = W.targets.some(q => q.alive && q.kind === 'radar') && W.targets.some(q => { if (!q.alive || q.kind !== 'sam' || q === m.by || V.dist(q.pos, t.pos) > 6500) return false; const f = mast(q); return radarSnr(samRd(), f, t) > 0 && clearLine(f, t.pos); }); } return m.net; }
function reacquire(m, dt) { // چف فقط چند لحظه گولش می‌زند؛ اگر هدف از ناچ بیرون بیاید رادار دوباره موشک را رویش می‌برد
  m.ft = (m.ft || 0) + dt; const t = m.target; if (m.ft < D().re || m.ft > 3.5 || (m.rn || 0) > D().n || !t || !t.alive || !m.by.alive || closing(t, m.by.pos) < D().notch * 1.3) return; const d = V.sub(t.pos, m.pos); if (V.dot(d, m.dir) < .6 * V.len(d) || radarSnr(samRd(), mast(m.by), t) <= 0) return;
  m.fooled = false; m.decoy = null; m.ft = 0; m.lost = 0; m.rn = (m.rn || 0) + 1; if (t === P) say('موشک دوباره پیدایت کرد!', 'bad');
}
const illuminated = m => { const b = m.by; return b.alive && (!b.spec ? b.ill === m.target : b.target === m.target && b.inEnv && inGimbal(b, m.target.pos, RADAR[b.spec.id].az) || b === P && twsHas(m.target)); };
function aimPoint(m, w, s, dt) { // نقطه‌ای که جست‌وجوگر موشک دنبال می‌کند
  const t = m.target; if (m.fooled && m.chaffed && isSam(m)) reacquire(m, dt); if (m.fooled) { if (m.decoy && m.decoy.t < 2.6) return { p: m.decoy.pos, v: m.decoy.vel }; return null; } if (!t || !t.alive) return null; const T = { p: t.pos, v: t.vel || [0, 0, 0] }; if (w.guid === 'eo' || w.guid === 'arm') return T; if (w.guid === 'none') return null;
  const d = V.sub(t.pos, m.pos), l = V.len(d), cs = V.dot(d, m.dir) / l; let see = false;
  if (w.guid === 'ir') see = cs > .2 && l < irRange(t, m.pos) * 1.5 * (w.seek || 1);
  else if (w.guid === 'sarh') see = illuminated(m) || isSam(m) && m.by.alive && netSees(m, dt);
  else { m.sk = (m.sk || 0) - dt; if (m.sk <= 0) { m.sk = .12; const was = m.active; m.active = cs > Math.cos(RADAR[s.seeker].az) && radarSnr(RADAR[s.seeker], m.pos, t) > 0; if (m.active && !was && m.mine && !m.pit) { m.pit = true; say('رادار موشک روشن شد. حالا آزادی.', 'good'); } } see = m.active || illuminated(m); }
  if (see) { m.last = T.p.slice(); m.lv = T.v.slice(); m.lost = 0; return T; }
  m.lost = (m.lost || 0) + dt; m.last = V.add(m.last, m.lv, dt); return m.lost < (w.guid === 'arh' ? 9 : isSam(m) ? D().mem : 1.6) ? { p: m.last, v: m.lv } : (m.fooled = true, m.decoy = null); // بدون نور رادار روی آخرین مسیر می‌رود
}
function flyMissile(m, dt) {
  const s = MISSILE[m.type], w = WEAPONS[m.type], air = airAt(m.pos[1]), mass = s.m - s.mp * Math.min(m.t / s.burn, 1), S = Math.PI * s.d * s.d / 4, sp = Math.max(m.speed, 20), q = .5 * air.rho * sp * sp; let cmd = [0, 0, 0]; const on = m.t < s.burn;
  const tp = aimPoint(m, w, s, dt); m.tp = tp && tp.p ? tp : null;
  if (m.tp && m.t > (s.tvc ? .35 : .3)) { // ناوبری تناسبی: شتاب = N × سرعت نزدیک شدن × چرخش خط دید
    const gk = Math.exp(-dt * 2.2), gn = (s.gl || 0) * Math.sqrt(1 - gk * gk); m.g = (m.g || [0, 0, 0]).map(v => v * gk + (Math.random() + Math.random() + Math.random() - 1.5) * 2 * gn); // درخشش راداری: مرکز بازتاب هدف مدام جابه‌جا می‌شود
    const d = V.sub(V.add(tp.p, m.g), m.pos), l = Math.max(V.len(d), 1), u = V.mul(d, 1 / l), rv = V.sub(tp.v, m.vel), vc = -V.dot(rv, u), ud = V.mul(V.add(rv, u, vc), 1 / l); cmd = V.mul(ud, 4 * Math.max(vc, 150));
    if (sp < 260 || V.dot(u, m.dir) < .5) cmd = V.add(cmd, V.sub(u, V.mul(m.dir, V.dot(u, m.dir))), 160); // چرخش اولیه به سمت هدف
    if (vc < -60 && m.t > 2.5) m.fooled = true, m.decoy = null;
    if ((w.guid === 'eo' || w.guid === 'arm') && l > 2500) cmd = V.add(cmd, [0, 1, 0], 5); if (w.long && l > 6000 && m.t < 9) cmd = V.add(cmd, [0, 1, 0], 22); // پرتاب کمانی برای هوای رقیق‌تر
  }
  cmd = V.add(cmd, [0, 1, 0], GR); cmd = V.sub(cmd, V.mul(m.dir, V.dot(cmd, m.dir))); const cap = Math.min(s.n * GR, q * S * 11 / mass + (on && s.tvc ? s.tvc * GR : 0)), cl = V.len(cmd); if (cl > cap) cmd = V.mul(cmd, cap / cl);
  m.a = V.lerp(m.a, cmd, 1 - Math.exp(-dt / .18)); // تأخیر خودکار هدایت
  const ax = rocketStep(s, mass, dt, air.rho, air.a, sp, m.t, V.len(m.a)); m.vel = V.add(V.add(V.add(m.vel, m.a, dt), m.dir, ax * dt), [0, -GR, 0], dt); m.speed = V.len(m.vel); m.dir = V.norm(m.vel);
  if (V.dist(m.pos, camP) < 7000 && on) { const b = V.add(m.pos, m.dir, -3); for (let i = 0; i < (w.rocket ? 1 : 2); i++) puff(V.add(b, m.vel, -dt * i / 2), [rnd(-3, 3), rnd(-3, 3), rnd(-3, 3)], w.long ? 4 : w.rocket ? 1.3 : 3, w.rocket ? .6 : 1.2, w.rocket ? 3 : 8, [.88, .87, .85], { a: .5 }); puff(b, V.mul(m.vel, .5), .07, 2.6, 1.2, [1, .75, .4], { a: 1, fire: 1 }); }
}
function updateShots(dt) {
  const live = shots; shots = []; G.warn = 1e9;
  for (const m of live) {
    if (G.mode !== 'fly') return; m.t += dt; const a = m.pos, w = WEAPONS[m.type], air = w.kinds.includes('air'), t = m.target; let boom = m.t > m.life;
    if (w.fall) {
      const g = BG * (w.glide || 1); m.vel[1] -= g * dt; if (w.split && m.t > .8 && m.pos[1] - groundAt(m.pos[0], m.pos[2]) < 230) { splitBomb(m); continue; } if (t && t.alive && !w.dumb) { const h = Math.max(m.pos[1] - t.pos[1], 1), T = Math.max((m.vel[1] + Math.sqrt(m.vel[1] ** 2 + 2 * g * h)) / g, .12), e = [t.pos[0] - m.pos[0] - m.vel[0] * T, 0, t.pos[2] - m.pos[2] - m.vel[2] * T], k = Math.min(3 / (T * T), BA * 1.6 / (V.len(e) || 1)); m.vel[0] += e[0] * k * dt; m.vel[2] += e[2] * k * dt; } m.dir = V.norm(m.vel);
    } else {
      flyMissile(m, dt); const s = MISSILE[m.type]; if (m.t > s.burn && m.speed < (air ? 230 : 130)) boom = true;
      if (t === P && !m.fooled && !P.dead && (w.guid !== 'ir' || MAWS(P))) G.warn = Math.min(G.warn, V.dist(m.pos, P.pos));
      if (air && t && t.alive) { // فیوز مجاورتی: کمترین فاصلهٔ نسبی در همین گام
        const r0 = V.sub(a, V.add(t.pos, t.vel, -dt)), r1 = V.sub(V.add(a, m.vel, dt), t.pos), d = V.sub(r1, r0), k = clamp(-V.dot(r0, d) / (V.dot(d, d) || 1), 0, 1), cpa = V.len(V.add(r0, d, k)), R1 = s.R + (t.spec.rad - 7) * .4;
        if (cpa < R1 && k < 1) { m.hit = V.add(t.pos, V.add(r0, d, k)); m.pos = m.hit; if (!hurtCraft(t, m.dmg * (1 - .65 * (cpa / R1) ** 2), m) && t.alive) explode(m.hit, 11); continue; }
      }
    }
    m.pos = V.add(a, m.vel, dt); if (air) record(m, m.pos, m.dir); if (m.pos[1] <= Math.max(groundAt(m.pos[0], m.pos[2]), 0)) boom = true;
    if (!air) for (const q of W.targets) if (q.alive && [0, 1, 2].every(i => Math.abs(m.pos[i] - q.pos[i]) < q.half[i] + 3)) boom = true;
    if (!boom) { shots.push(m); continue; } if (air && m.pos[1] > groundAt(m.pos[0], m.pos[2]) + 15) { explode(m.pos, 8); continue; }
    crater(m.pos, w.cr || 7); if (!air) { explode(m.pos, w.ex, m.type === 'bunker'); blast(m.pos, w.bl, m); } else explode(m.pos, 12);
  }
}
// ---------- توپ ----------
function leadPoint(from, sv, t, g) { // زمان رسیدن گلوله با پسای هوا، به‌علاوهٔ افت گرانشی
  let T = 0, p = t.pos; for (let i = 0; i < 4; i++) { p = V.add(V.add(V.add(t.pos, t.vel, T), sv, -T), [0, 1, 0], GR * T * T / 2); T = Math.min((Math.exp(g.k * V.dist(p, from)) - 1) / (g.k * g.v), 6); } return p;
}
// نشانه‌گیر بازیکن: مثل رایانهٔ توپ واقعی پیچیدن هدف و پسای گلوله را هم حساب می‌کند. نقطه‌ای می‌دهد که لوله باید رو به آن باشد
function gunLead(c, t) {
  const g = gunOf(c), sv = c.unit ? [0, 0, 0] : c.vel, from = c.pos, a = t.kind === 'air' && t.ax && t.n !== undefined ? V.add(V.mul(t.ax.u, t.n * GR), [0, GR, 0], -1) : [0, 0, 0]; let T = V.dist(t.pos, from) / g.v, D, m = [0, 0, 1];
  for (let i = 0; i < 7; i++) {
    D = V.add(V.add(V.add(V.sub(t.pos, from), t.vel || [0, 0, 0], T), a, T * T / 2), [0, 1, 0], GR * T * T / 2); const v0 = V.len(V.add(V.mul(V.norm(m), g.v), sv)), s = Math.log(1 + g.k * v0 * T) / (g.k * v0); // s: زمان مؤثر با پسا
    m = V.sub(V.mul(D, 1 / Math.max(s, 1e-4)), sv); T = clamp(T * V.len(m) / g.v, .001, 5);
  }
  return V.add(from, V.norm(m), V.len(D));
}
const gunOf = c => GUNS[c.spec.gun || 'm61'];
function shoot(c, on) {
  const me = c === P; if (!on) { c.dry = false; return; } if (c.load.gun === undefined || c.gunCd > 0) return; const g = gunOf(c);
  if (c.load.gun < 1) { if (me && !c.dry) { c.dry = true; say(c.unit ? 'توپ داغ شده. چند لحظه صبر کن.' : 'فشنگ مسلسل تمام شد.', 'bad'); } return; }
  const per = Math.max(1, Math.round(g.rps * .05)); c.gunCd = per / g.rps; c.load.gun = Math.max(0, c.load.gun - per); if (me) SND.gun(); let dir = c.ax.f, best = me ? c.unit ? .06 : easyCtl() ? .055 : .035 : .07;
  for (const q of me ? allTargets() : [c.target]) { if (!q || q.kind === 'hall' || V.dist(q.pos, c.pos) > g.reach * 1.2) continue; const aim = V.norm(V.sub(me ? gunLead(c, q) : leadPoint(c.pos, c.vel, q, g), c.pos)), a = Math.acos(clamp(V.dot(aim, c.ax.f), -1, 1)); if (a < best) { best = a; dir = aim; } }
  const s = me ? .003 : .008; bullets.push({ team: c.team, mine: me, by: c, k: g.k, dmg: me ? g.dmg : g.dmg * .5, pos: V.add(V.add(c.pos, c.ax.f, 9), c.ax.r, c.unit ? (c.side = -(c.side || 1)) * .8 : 1.2), vel: V.add(V.mul(V.norm(V.add(dir, [rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)], s)), g.v), c.vel), t: 0, life: c.unit ? 4 : 2.4 });
}
// ---------- شبکهٔ دید ----------
const known = q => q.kind !== 'air' || q.trk !== undefined && G.t - q.trk < 4;
function sensors(dt) { // هر ربع ثانیه: چه کسی را چه راداری یا چه چشمی می‌بیند
  G.senT = (G.senT || 0) - dt; if (G.senT > 0) return; G.senT = .25; const sites = W.targets.filter(t => t.alive && inPlay(t) && (t.kind === 'radar' || t.kind === 'sam' && t.v !== 'heat')), night = G.time === 'night'; G.rwr = [];
  for (const q of crafts) {
    if (q.hide) continue; // بین صخره‌ها پنهان است
    const eye = night ? 1800 : 5200 * Math.sqrt(q.spec.rad / 7) * (abOf(q) > .2 ? 1.3 : 1); let seen = false;
    for (const s of crafts) { if (s.team === q.team || seen) continue; const l = V.dist(s.pos, q.pos); if (l > eye && !(RADAR[s.spec.id].r && inGimbal(s, q.pos, RADAR[s.spec.id].az) && radarSnr(RADAR[s.spec.id], s.pos, q) > 0)) continue; seen = clearLine(s.pos, q.pos); }
    if (!seen && q.team === 'us') for (const s of sites) { const f = mast(s); if (radarSnr(s.kind === 'radar' ? RADAR.search : RADAR.sam, f, q) > 0 && clearLine(f, q.pos)) { seen = true; q.cue = s.kind === 'radar' ? G.t : q.cue; break; } }
    if (seen) q.trk = G.t;
  }
  if (P.dead || P.unit) return; const add = (pos, kind, lv, n) => G.rwr.push({ n, a: Math.atan2(pos[0] - P.pos[0], pos[2] - P.pos[2]), kind, lv }); // گیرندهٔ هشدار: موج یک‌طرفه را از دورتر از خود رادار می‌شنود
  for (const s of crafts) if (s.team !== P.team && inGimbal(s, P.pos, RADAR[s.spec.id].az) && clearLine(s.pos, P.pos)) add(s.pos, 'air', s.target === P && s.lockT > 0 && WEAPONS[s.weapon].guid !== 'ir' ? 1 : 0, RWN[s.spec.id]);
  if (P.team === 'us') for (const s of sites) { const f = mast(s); if (clearLine(f, P.pos)) add(s.pos, s.kind, s.ill === P || s.lockOn === P && s.lock > .3 ? 1 : 0, RWN[s.v]); }
  for (const m of shots) if (m.target === P && !m.fooled && (WEAPONS[m.type].guid !== 'ir' || MAWS(P))) add(m.pos, 'shot', 2);
}
