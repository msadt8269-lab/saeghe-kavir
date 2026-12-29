'use strict';
/* دادهٔ شش جت تازه: پرواز، سطح مقطع راداری، رادار، بار سلاح، صدا و رنگ. شکلشان در jets4.js است. */
PLANES.push(
  { id: 'typ', name: 'Typhoon', nick: 'دوموتورهٔ بال‌مثلثی', build: buildTyphoon, vmax: 370, vmin: 90, turn: .72, pitch: 1.1, roll: 4.4, gun: 'defa', hp: 110, sig: .8, cam: 27, rad: 7, eng: [-.54, .54], ez: 7.7, ey: .05, es: .86, bars: [96, 94, 45, 70], tip: 'تایفون: ۹ جی، شتاب عالی و موشک دوربرد Meteor. جلویش بالچه دارد و در نبرد هوایی از F-16 بهتر می‌پیچد. رادار و چشم فروسرخ دارد.' },
  { id: 'av8', name: 'AV-8B', nick: 'هریر عمودپرواز', build: buildAV8, vmax: 290, vmin: 55, turn: .52, pitch: .9, roll: 3.2, gun: 'gau', hp: 95, sig: 1, cam: 24, rad: 6, eng: [], ez: 0, es: 0, bars: [58, 62, 28, 66], tip: 'هریر: پس‌سوز ندارد و کند است، ولی در سرعت خیلی کم هم فرمان می‌برد. راکت، بمب لیزری و موشک هوا به زمین می‌برد.' },
  { id: 'f111', name: 'F-111F', nick: 'ضربتی بال‌متغیر', build: buildF111, heavy: true, vmax: 375, vmin: 100, turn: .42, pitch: .65, roll: 1.8, hp: 135, sig: 1, cam: 38, rad: 10, eng: [-.68, .68], ez: 9.8, ey: .02, es: 1.05, bars: [97, 32, 15, 92], tip: 'خیلی تند و پربار: بمب لیزری، بمب سنگین و خوشه‌ای. بالش در سرعت جمع می‌شود. پایین و تند بیا، بزن و برو؛ برای نبرد نزدیک سنگین است.' });
IRAN.push(
  { id: 'f7', name: 'F-7', nick: 'رهگیر سبک تک‌موتوره', build: buildF7, vmax: 345, vmin: 95, turn: .58, pitch: .95, roll: 4.0, gun: 'gsh', hp: 78, sig: 1, cam: 23, rad: 5, eng: [0], ez: 7.05, ey: .05, es: .82, bars: [84, 74, 14, 38], tip: 'ریز، ارزان و تند. رادار ساده‌ای در مخروط دماغه دارد و چهار موشک حرارتی می‌برد؛ از پشت و نزدیک بزن.' },
  { id: 'saq', name: 'صاعقه', nick: 'شکاری ایرانی دوسکانه', build: buildSaeqeh, vmax: 315, vmin: 85, turn: .64, pitch: 1, roll: 4.4, gun: 'm39', hp: 85, sig: 1, cam: 23, rad: 5, eng: [-.34, .34], ez: 6.6, ey: .03, es: .57, bars: [68, 86, 22, 45], tip: 'از خانوادهٔ F-5 با دو سکان کج؛ در زاویهٔ حملهٔ زیاد آرام‌تر است و رادارش کمی بهتر شده. چهار موشک حرارتی و توپ دارد.' },
  { id: 'j10', name: 'J-10C', nick: 'شکاری نسل چهارونیم', build: buildJ10, vmax: 355, vmin: 88, turn: .71, pitch: 1.1, roll: 4.4, gun: 'gsh', hp: 100, sig: .9, cam: 26, rad: 7, eng: [0], ez: 7.85, ey: .12, es: 1.03, bars: [90, 94, 78, 82], tip: 'رادار آرایه‌فعال (AESA)، چهار موشک دوربرد PL-15 و دو PL-10 با زاویهٔ باز. می‌تواند چند هدف را هم‌زمان نگه دارد و بزند.' });
Object.assign(AERO, {
  typ: { m: 11400, f: 5000, S: 51.2, dry: 120e3, wet: 180e3, n: 9, cl: 1.4, cd0: .0185, cw: .02, k: .15 }, av8: { m: 6900, f: 3500, S: 22.6, dry: 105e3, wet: 105e3, n: 7.5, cl: 1.75, cd0: .029, cw: .07, k: .115, md: .8 },
  f111: { m: 21600, f: 15500, S: 61, dry: 158e3, wet: 223e3, n: 6.5, cl: 1.6, cd0: .019, cw: .02, k: .12 }, f7: { m: 5500, f: 2100, S: 24.9, dry: 43e3, wet: 64.7e3, n: 7.5, cl: 1.2, cd0: .0175, cw: .018, k: .17 },
  saq: { m: 4800, f: 2000, S: 18.6, dry: 32e3, wet: 47e3, n: 7.5, cl: 1.5, cd0: .021, cw: .025, k: .13 }, j10: { m: 9750, f: 4500, S: 39, dry: 86e3, wet: 142e3, n: 9, cl: 1.35, cd0: .0185, cw: .02, k: .145 },
});
Object.assign(RCS, {
  typ: { s: [.7, 6, 3], ext: .06, low: 2, ir: 1.15 }, av8: { s: [3, 12, 6], ext: .07, low: 4.5, ir: 1.05 }, f111: { s: [8, 34, 12], ext: .08, low: 12, ir: 1.45 },
  f7: { s: [1.6, 7, 4], ext: .07, low: 2.8, ir: .85 }, saq: { s: [1.4, 7, 3.5], ext: .07, low: 2.6, ir: .78 }, j10: { s: [.9, 7, 4], ext: .06, low: 2.4, ir: 1.05 },
});
Object.assign(RADAR, {
  typ: { r: 120 * KM, az: 1.13, notch: 32, ld: 2 }, av8: { r: 62 * KM, az: 1.05, notch: 42, ld: 3 }, f111: { r: 30 * KM, az: .8, notch: 66, ld: 10 },
  f7: { r: 20 * KM, az: .7, notch: 70, ld: 11 }, saq: { r: 26 * KM, az: .8, notch: 62, ld: 9 }, j10: { r: 130 * KM, az: 1.05, notch: 30, ld: 2 },
});
Object.assign(WEAPONS, {
  meteor: { name: 'Meteor', d: 'راداری دوربرد', guid: 'arh', cone: 1.1, lock: 1.6, kinds: ['air'], long: true }, asraam: { name: 'IRIS-T', d: 'حرارتی، زاویهٔ باز', guid: 'ir', cone: 1.25, lock: .5, kinds: ['air'], seek: 1.15, fl: .55 },
  pl15: { name: 'PL-15', d: 'راداری دوربرد', guid: 'arh', cone: 1.1, lock: 1.6, kinds: ['air'], long: true }, pl10: { name: 'PL-10', d: 'حرارتی، زاویهٔ باز', guid: 'ir', cone: 1.2, lock: .5, kinds: ['air'], seek: 1.15, fl: .6 }, pl7: { name: 'PL-7', d: 'حرارتی', guid: 'ir', cone: .7, lock: .7, kinds: ['air'], seek: .9, fl: 1.1 },
});
Object.assign(MISSILE, {
  meteor: { m: 190, mp: 78, burn: 19, isp: 300, d: .178, cd: .42, n: 34, R: 10, dmg: 125, gl: 2.6, seeker: 'seeker' }, pl15: { m: 205, mp: 78, burn: 11, isp: 248, d: .2, cd: .42, n: 34, R: 11, dmg: 130, gl: 2.8, seeker: 'seeker' },
  asraam: { ...MISSILE.ir9x }, pl10: { ...MISSILE.ir9x, m: 105, mp: 34 }, pl7: { ...MISSILE.magic },
});
Object.assign(ARM_M, {
  meteor: { L: 3.65, r: .09, col: [.82, .83, .84], mid: [.60, .05, 1.3, 1.2], tail: [.88, .2, .36, .16] }, pl15: { L: 4.0, r: .1, col: [.86, .87, .88], mid: [.46, .1, .8, .5], tail: [.9, .18, .34, .2] },
  asraam: { ...ARM_M.ir9x }, pl10: { ...ARM_M.ir9x, L: 3.0, r: .08, mid: [.4, .09, .9, .7] }, pl7: { ...ARM_M.magic },
});
Object.assign(LOADOUT, {
  typ: [{ gun: 150, meteor: 4, asraam: 2, gbu12: 2 }, { asraam: [[3.9, -.62, 3.2]], meteor: [[2.9, -.64, 2.4], [.82, -1.05, 1.6]], gbu12: [[1.9, -.7, 1.8]] }],
  av8: [{ gun: 300, agm: 2, hydra: 38, gbu12: 2, ir: 2 }, { ir: [[3.6, -.22, .9]], hydra: [[2.45, -.12, .8]], agm: [[1.8, -.02, .7]], gbu12: [[2.45, -.38, .8]] }],
  f111: [{ gbu12: 4, bomb: 4, cbu: 4, irp: 2 }, { irp: [[5.2, .02, .6]], bomb: [[3.6, -.2, .2], [3.6, -.62, .2]], gbu12: [[5.2, -.1, 1.0], [4.4, -.1, .6]], cbu: [[.35, -.98, -1.6], [.35, -.98, 1.4]] }],
  f7: [{ gun: 120, pl7: 4 }, { pl7: [[2.2, -.5, 1.6], [1.35, -.5, .9]] }],
  saq: [{ gun: 400, pl7: 2, irp: 2 }, { irp: [[4.12, -.28, 1.1]], pl7: [[2.4, -.68, 1.0]] }],
  j10: [{ gun: 200, pl15: 4, pl10: 2 }, { pl10: [[3.8, -.52, 3.0]], pl15: [[2.9, -.53, 2.3], [1.9, -.53, 1.6]] }],
});
for (const id of ['typ', 'av8', 'f111', 'f7', 'saq', 'j10']) PLANES.concat(IRAN).find(p => p.id === id).load = LOADOUT[id][0];
Object.assign(ENG, { typ: [1.18, 1.05, 1.05], av8: [1.3, .95, 0], f111: [.94, 1.15, 1.1], f7: [1.36, .95, .95], saq: [1.5, .82, .78], j10: [1.0, 1.05, 1.05] });
Object.assign(CAMO, { typ: 16, av8: 7, f111: 13, f7: 9, saq: 14, j10: 15 });
