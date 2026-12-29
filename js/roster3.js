'use strict';
/* دادهٔ پهپادهای رزمی. uav یعنی خلبان ندارد (نه اجکت، نه چتر)، slow یعنی ملخی و کند: در آرایش جت‌ها نمی‌آید و دورتر گشت می‌زند. nose جای دوربین دماغه است. */
const UAVS = {
  us: [
    { id: 'mq9', name: 'MQ-9', nick: 'ریپر، شکارچی آرام', build: buildMQ9, slow: true, vmax: 150, vmin: 46, turn: .4, pitch: .7, roll: 3.4, hp: 70, sig: 1, cam: 27, rad: 7, nose: 5.6, eng: [], ez: 0, es: 0, bars: [18, 34, 30, 74], tip: 'هشت موشک Hellfire، دو بمب لیزری و دو موشک حرارتی برای دفاع. کند است و پدافند آسان می‌زندش؛ پایین بیا، پشت کوه بمان و از ۷ کیلومتری شلیک کن. V دوربین دماغه.' },
    { id: 'mq1c', name: 'MQ-1C', nick: 'گری ایگل، پهپاد ارتش', build: buildMQ1C, slow: true, vmax: 118, vmin: 38, turn: .42, pitch: .7, roll: 3.6, hp: 55, sig: 1, cam: 23, rad: 6, nose: 4.4, eng: [], ez: 0, es: 0, bars: [10, 36, 38, 60], tip: 'کوچک‌تر و کندتر از MQ-9 با هشت Hellfire. گرمای کمی دارد و موشک حرارتی دیر می‌بیندش.' },
    { id: 'mq20', name: 'MQ-20', nick: 'اونجر، پهپاد جت', build: buildMQ20, vmax: 215, vmin: 62, turn: .48, pitch: .8, roll: 3.2, hp: 75, sig: .6, cam: 28, rad: 7, nose: 6.7, eng: [0], ez: 6.6, ey: .27, es: .55, bars: [42, 46, 62, 72], tip: 'موتور جت و بدنهٔ کم‌بازتاب؛ از ریپر تندتر و دیرتر دیده می‌شود. Hellfire، بمب لیزری و موشک حرارتی می‌برد.' },
    { id: 'x47', name: 'X-47B', nick: 'بال پرندهٔ پنهان‌کار', build: buildX47, vmax: 285, vmin: 75, turn: .46, pitch: .75, roll: 2.8, hp: 90, sig: .36, cam: 32, rad: 8, nose: 5.9, eng: [], ez: 0, es: 0, bars: [66, 44, 93, 76], tip: 'مثل یک B-2 کوچک: رادارها از روبه‌رو نمی‌بینندش. دو بمب ۹۰۰ کیلویی و چهار بمب بال‌دار در شکم دارد، ولی هیچ دفاعی ندارد.' },
    { id: 'xq58', name: 'XQ-58', nick: 'والکری، هم‌رزم جت‌ها', build: buildXQ58, vmax: 290, vmin: 75, turn: .56, pitch: .9, roll: 4, hp: 60, sig: .4, cam: 21, rad: 5, nose: 4.4, eng: [0], ez: 4.3, ey: .13, es: .4, bars: [68, 62, 86, 50], tip: 'پهپاد تندرو و پنهان‌کار که کنار جت‌ها می‌جنگد: دو AIM-120 و چهار بمب کوچک بال‌دار.' }],
  ir: [
    { id: 'qaher', name: 'قاهر', nick: 'قاهر-۳۱۳ بی‌سرنشین', build: buildQaher, vmax: 295, vmin: 84, turn: .6, pitch: .95, roll: 4, hp: 80, sig: .5, cam: 23, rad: 6, nose: 5.4, eng: [0], ez: 5.4, ey: .14, es: .58, bars: [70, 70, 30, 56], tip: 'بدنهٔ زاویه‌دار و کم‌بازتاب با دو موشک آذرخش و دو مجید. از پهلو یا پشت نزدیک شو؛ رادار ندارد و با چشم و شبکهٔ خودی هدف می‌گیرد.' },
    { id: 'sh149', name: 'شاهد ۱۴۹', nick: 'غزه، پهپاد سنگین', build: buildSh149, slow: true, vmax: 128, vmin: 44, turn: .4, pitch: .7, roll: 3.2, hp: 75, sig: 1, cam: 28, rad: 7, nose: 5.2, eng: [], ez: 0, es: 0, bars: [14, 34, 70, 66], tip: 'بزرگ‌ترین پهپاد این تیم با هشت موشک مجید. کند است؛ بالای تأسیسات بچرخ و مهاجمی را که پایین می‌آید بزن.' },
    { id: 'sh191', name: 'شاهد ۱۹۱', nick: 'بال پرندهٔ جت', build: buildSh191, vmax: 190, vmin: 55, turn: .52, pitch: .9, roll: 4, hp: 40, sig: .4, cam: 15, rad: 4, nose: 1.7, eng: [], ez: 0, es: 0, bars: [34, 58, 34, 34], tip: 'ریز و پنهان‌کار؛ رادار مهاجم خیلی دیر می‌بیندش. دو موشک مجید دارد و با یک رگبار از پا می‌افتد.' },
    { id: 'moh6', name: 'مهاجر ۶', nick: 'پهپاد سبک چندکاره', build: buildMohajer, slow: true, vmax: 100, vmin: 33, turn: .44, pitch: .8, roll: 3.8, hp: 45, sig: 1, cam: 17, rad: 4, nose: 3.1, eng: [], ez: 0, es: 0, bars: [6, 40, 28, 44], tip: 'دو بوم دم، ملخ عقب و چهار موشک مجید. کندترین واحد این فهرست است، ولی موتور کوچکش گرمای کمی دارد. نزدیک پدافند خودی بمان.' },
    { id: 'karrar', name: 'کرار', nick: 'پهپاد رهگیر تندرو', build: buildKarrar, vmax: 275, vmin: 80, turn: .62, pitch: 1, roll: 4.6, hp: 45, sig: .8, cam: 15, rad: 4, nose: 2.9, eng: [0], ez: 2.95, ey: .06, es: .33, bars: [64, 74, 26, 36], tip: 'کوچک و تند با سه موشک حرارتی مجید. زود به مهاجم می‌رسد، می‌زند و برمی‌گردد.' }] };
for (const t in UAVS) for (const p of UAVS[t]) { p.uav = true; TEAM[t].push(p); }
Object.assign(AERO, {
  mq9: { m: 2500, f: 1500, S: 23, dry: 13.5e3, wet: 13.5e3, n: 3.2, cl: 1.6, cd0: .034, cw: .1, k: .034, md: .55 }, mq1c: { m: 1350, f: 300, S: 14.5, dry: 5.6e3, wet: 5.6e3, n: 3, cl: 1.6, cd0: .034, cw: .1, k: .034, md: .5 },
  mq20: { m: 5600, f: 2700, S: 28, dry: 23e3, wet: 23e3, n: 4.2, cl: 1.45, cd0: .024, cw: .08, k: .04, md: .68 }, x47: { m: 8600, f: 5000, S: 88, dry: 79e3, wet: 79e3, n: 4.5, cl: .95, cd0: .0125, cw: .07, k: .09, md: .84 }, xq58: { m: 1500, f: 1000, S: 9.4, dry: 11e3, wet: 11e3, n: 5.5, cl: 1.3, cd0: .019, cw: .05, k: .08, md: .86 },
  qaher: { m: 4200, f: 1800, S: 21, dry: 31e3, wet: 31e3, n: 6.5, cl: 1.4, cd0: .021, cw: .04, k: .12, md: .88 }, sh149: { m: 2000, f: 900, S: 21, dry: 9.6e3, wet: 9.6e3, n: 3, cl: 1.6, cd0: .034, cw: .1, k: .034, md: .5 },
  sh191: { m: 380, f: 120, S: 7, dry: 2.6e3, wet: 2.6e3, n: 5, cl: 1.15, cd0: .016, cw: .06, k: .06, md: .75 }, moh6: { m: 450, f: 100, S: 8.4, dry: 2.2e3, wet: 2.2e3, n: 3.4, cl: 1.6, cd0: .034, cw: .1, k: .045, md: .5 }, karrar: { m: 560, f: 260, S: 3.8, dry: 4.9e3, wet: 4.9e3, n: 7, cl: 1.35, cd0: .023, cw: .05, k: .12, md: .86 },
});
Object.assign(RCS, {
  mq9: { s: [.9, 4, 2], ext: .05, low: 1.6, ir: .34 }, mq1c: { s: [.7, 3, 1.6], ext: .05, low: 1.3, ir: .24 }, mq20: { s: [.06, .4, .3], ext: .04, low: .4, ir: .5 }, x47: { s: [.0006, .002, .003], ext: 0, low: .08, ir: .5 }, xq58: { s: [.006, .02, .03], ext: 0, low: .12, ir: .5 },
  qaher: { s: [.08, .6, .3], ext: .05, low: .5, ir: .7 }, sh149: { s: [.9, 4, 2], ext: .05, low: 1.6, ir: .34 }, sh191: { s: [.004, .03, .02], ext: .02, low: .06, ir: .3 }, moh6: { s: [.4, 1.6, 1], ext: .04, low: .8, ir: .2 }, karrar: { s: [.1, .8, .4], ext: .04, low: .35, ir: .5 },
});
for (const t in UAVS) for (const p of UAVS[t]) RADAR[p.id] = { r: 0, az: 1, notch: 40, ld: 3 }; RADAR.xq58 = { r: 55 * KM, az: 1.05, notch: 34, ld: 2 };
Object.assign(WEAPONS, {
  hell: { name: 'AGM-114', d: 'موشک سبک هوا به زمین', guid: 'eo', cone: .9, range: 8000, lock: .7, dmg: 62, kinds: GND, cr: 6, ex: 24, bl: 17 },
  majid: { name: 'مجید', d: 'حرارتی سبک', guid: 'ir', cone: .85, lock: .7, kinds: ['air'], seek: .95, fl: 1 }, azar: { name: 'آذرخش', d: 'حرارتی', guid: 'ir', cone: .8, lock: .7, kinds: ['air'], seek: 1.05, fl: .9 },
});
Object.assign(MISSILE, { hell: { m: 49, mp: 13, burn: 4, isp: 225, d: .178, cd: .34, n: 12, R: 0, dmg: 62 }, majid: { m: 62, mp: 20, burn: 4, isp: 232, d: .127, cd: .55, n: 36, R: 7, dmg: 80, gl: 1.1 }, azar: { ...MISSILE.magic } });
Object.assign(ARM_M, { hell: { L: 1.63, r: .089, glass: 1, col: [.14, .15, .13], mid: [.46, .06, .3, .2], tail: [.84, .08, .26, .12], bands: YB }, majid: { L: 2.3, r: .07, glass: 1, col: [.84, .85, .83], mid: [.12, .11, .18, .1], tail: [.82, .17, .36, .22] }, azar: { ...ARM_M.magic } });
Object.assign(LOADOUT, {
  mq9: [{ hell: 8, gbu12: 2, ir9x: 2 }, { hell: [[2.61, -.24, .3], [2.89, -.24, .3], [2.61, -.45, .3], [2.89, -.45, .3]], gbu12: [[1.55, -.33, .3]], ir9x: [[4.1, .06, .3]] }], mq1c: [{ hell: 8 }, { hell: [[1.36, -.2, .3], [1.64, -.2, .3], [2.46, -.18, .3], [2.74, -.18, .3]] }],
  mq20: [{ hell: 6, gbu12: 2, ir9x: 2 }, { hell: [[2.36, -.29, -.1], [2.64, -.29, -.1], [2.5, -.48, -.1]], ir9x: [[3.9, -.27, .5]] }], x47: [{ bomb: 2, sdb: 4 }], xq58: [{ aam: 2, sdb: 4 }],
  qaher: [{ azar: 2, majid: 2 }, { azar: [[2.1, -.34, 1.0]] }], sh149: [{ majid: 8 }, { majid: [[1.56, -.12, .3], [1.84, -.12, .3], [2.86, -.10, .3], [3.14, -.10, .3]] }], sh191: [{ majid: 2 }, { majid: [[.95, -.28, 0]] }], moh6: [{ majid: 4 }, { majid: [[1.7, -.08, -.1], [2.5, -.08, -.1]] }], karrar: [{ majid: 3 }, { majid: [[.95, -.35, .4]] }],
});
for (const t in UAVS) for (const p of UAVS[t]) p.load = LOADOUT[p.id][0];
RDT.xq58 = ['AESA کوچک', 'AESA', 'tws', 'pd', 'acm']; Object.assign(RWN, { xq58: '58' });
Object.assign(ENG, { mq9: [.34, .5, 0], mq1c: [.42, .4, 0], mq20: [1.2, .6, 0], x47: [1.0, .75, 0], xq58: [1.5, .6, 0], qaher: [1.4, .85, .3], sh149: [.36, .5, 0], sh191: [1.7, .45, 0], moh6: [.52, .38, 0], karrar: [1.65, .65, .2] });
Object.assign(CAMO, { mq9: 16, mq1c: 16, mq20: 2, x47: 2, xq58: 1, qaher: 15, sh149: 16, sh191: 2, moh6: 16, karrar: 9 });
// ---------- دو گروه: جت‌ها و پهپادها ----------
const groupOf = (page = G.page) => roster().map((s, i) => i).filter(i => !!roster()[i].uav === !!page), unitAt = n => groupOf()[n] ?? groupOf(false)[n]; // عددی که در گروه پهپادها خالی است همان واحد گروه اول را می‌دهد
function flipGroup() { G.page = !G.page; SND.beep(600, .06); say(G.page ? 'گروه پهپادهای رزمی: با عدد انتخاب کن.' : 'گروه جنگنده‌ها: با عدد انتخاب کن.'); }
const uavCam = () => !!(P && P.spec.uav && inCockpit() && !P.dead);
function drawUavCam(w, h) { // نوشته‌های دوربین دماغهٔ پهپاد
  const c = SGT.th ? '#ffffff' : '#c9f7d6', cx = w / 2, cy = h / 2, a = Math.min(w, h) * .25, e = 34; X.save(); X.strokeStyle = c; X.lineWidth = 2; X.globalAlpha = .8; for (const i of [1, -1]) for (const j of [1, -1]) line(cx + i * (a * 1.3 - e), cy + j * a, cx + i * a * 1.3, cy + j * a, cx + i * a * 1.3, cy + j * (a - e)); for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) line(cx + i * 14, cy + j * 14, cx + i * 46, cy + j * 46);
  txt(SGT.th ? 'IR' : 'TV', cx - a * 1.3 + 8, cy - a + 24, 16, c, 'left', 800, true); if ((G.t * 1.5 | 0) % 2) { X.fillStyle = C.bad; X.beginPath(); X.arc(cx + a * 1.3 - 16, cy - a + 18, 5, 0, 7); X.fill(); } txt(`T: ${SGT.th ? 'دید روز' : 'دید حرارتی'}`, cx + a * 1.3 - 8, cy + a - 12, 13, c, 'right', 700); X.fillStyle = 'rgba(0,0,0,.05)'; for (let y = 0; y < h; y += 4) X.fillRect(0, y, w, 1); X.restore();
}
