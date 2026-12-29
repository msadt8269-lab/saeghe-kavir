'use strict';
/* مدل‌ها: هواپیماها، سلاح‌ها، ساختمان‌ها و پدافند. دماغهٔ هواپیما رو به ‎-Z است. */
const g3 = (v, w = 0) => [v + w, v, v - w];

const buildMissile = (col, L = 3.4, r = .16, cap = [2.2, 1.5, .8]) => new Mesh(MAT.paint)
  .loft([[-L / 2, 0, .02, .02], [-L / 2 + .5, 0, r, r], [L / 2, 0, r, r]], col, { n: 10, cap })
  .wings([[r, 0, L / 2 - .9, L / 2, .03], [r * 3.4, 0, L / 2 - .4, L / 2, .02]], col)
  .fins(0, 0, 0, [[-r * 3.4, 0, L / 2 - .4, L / 2, .02], [0, 0, L / 2 - .9, L / 2, .03], [r * 3.4, 0, L / 2 - .4, L / 2, .02]], col);

const MODELS = {
  ...FACILITY,
  radar() {
    const m = new Mesh(), q = { x: 0, y: 0, z: 0, w: 15, h: 6, d: 12 }; block(m, q, RNG(3), { lit: .6 }); m.as(MAT.bare); for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) { m.beam([a * 2.4, 6, b * 2.4], [a * 1, 13.4, b * 1], .28, STEEL).beam([a * 2.4, 6, b * 2.4], [-a * 1, 13.4, b * 1], .12, STEEL).beam([a * 2.4, 6, b * 2.4], [a * 1, 13.4, -b * 1], .12, STEEL); }
    m.cyl(0, 13.2, 0, 1.6, .8, STEEL, 1.6, 16).as(MAT.paint).box(5, 6, -3, 3, 1.8, 2.4, STEEL).box(-5.4, 6, 3, .16, 7, .16, STEEL).box(11, 0, 0, 3, 2.6, 6, OLIVE); return m;
  },
  dish() { // بشقاب مشبک با دنده‌های پشت و شیپورهٔ تغذیه
    const m = new Mesh(MAT.paint), c = [.70, .73, .70], P = (i, j, o = 0) => [i * 1.1, .4 + j * 1.15 - (Math.abs(i) > 6 ? (Math.abs(i) - 6) * (j - 3) * .14 : 0), i * i * .03 + (j - 3) ** 2 * .09 + o];
    for (let j = 0; j <= 6; j++) m.as(MAT.bare).beam(P(-8, j), P(-4, j), .07, c).beam(P(-4, j), P(0, j), .07, c).beam(P(0, j), P(4, j), .07, c).beam(P(4, j), P(8, j), .07, c);
    m.as(MAT.paint).grid(Array.from({ length: 7 }, (_, j) => Array.from({ length: 17 }, (_, i) => P(i - 8, j))), (j, i) => V.mul(c, (i + j) % 2 ? .93 : 1)); for (let i = -8; i <= 8; i += 2) { m.as(MAT.bare); for (let j = 0; j < 6; j++) m.beam(P(i, j, .12), P(i, j + 1, .12), .14, STEEL); }
    m.beam([0, .4, .8], [0, 3.6, 1.6], .5, STEEL).beam([-6, 1, 1.5], [6, 1, 1.5], .22, STEEL).beam([0, 1, .4], [0, 3, -5], .16, STEEL).beam([-3, 1, .6], [0, 3, -5], .1, STEEL).beam([3, 1, .6], [0, 3, -5], .1, STEEL); return m.as(MAT.paint).box(0, 2.6, -5.2, 1.4, .8, .8, STEEL).box(0, 7.9, 0, .4, .4, .4, [1.9, .3, .2]);
  },
  sam() { // پرتابگر چهارلوله روی خودروی هشت‌چرخ
    const o = [.40, .41, .28], o2 = [.33, .34, .23], m = new Mesh(MAT.paint).box(0, 1, .4, 2.6, .5, 13, o2).box(0, 1.5, 1.6, 3, .35, 9.6, o); m.loft([[-7.1, 2.1, 1.35, .75, 6], [-6.7, 2.2, 1.5, 1.05, 6], [-4.4, 2.25, 1.5, 1.1, 6], [-4.2, 2.2, 1.4, 1, 6]], o, { n: 16, sub: 2 }); m.box(0, 2.35, -7.02, 2.4, .6, .16, GLASS).box(1.5, 2.35, -5.8, .06, .6, 1, GLASS).box(-1.5, 2.35, -5.8, .06, .6, 1, GLASS); for (const s of [1, -1]) m.box(s, 1.45, -7.1, .4, .25, .1, HEAD); wheels(m, [-1.25, 1.25], [-5.4, -3.4, 2.2, 4.4], .72, .5);
    const A = .42, c = Math.cos(A), q = Math.sin(A), at = (x, u, z) => [x, 2.9 + u * c - (z - 5.4) * q, 5.4 + (z - 5.4) * c + u * q]; for (const x of [-.78, .78]) for (const u of [.1, 1.6]) { const R = (z, r) => Array.from({ length: 16 }, (_, i) => { const a = i / 16 * 6.2832; return at(x + Math.cos(a) * r, u + Math.sin(a) * r, z); }), rows = [[-4.2, .60], [-4.0, .70], [-2.2, .70], [-2.2, .76], [-1.9, .76], [-1.9, .70], [1.4, .70], [1.4, .76], [1.7, .76], [1.7, .70], [5.2, .70], [5.4, .58]].map(([z, r]) => R(z, r)); m.grid(rows, o, true, () => at(x, u, 0)); capRing(m, rows[0], [.72, .70, .60]); capRing(m, rows[rows.length - 1], INK); }
    for (const s of [1, -1]) { m.beam(at(s * 1.62, -.75, 5), at(s * 1.62, -.75, -3.4), .24, o2).beam([s * 1.2, 1.8, -1.4], at(s * 1.2, -.7, -.6), .26, STEEL); for (const z of [-2.2, 6]) m.box(s * 2.3, 1, z, 1.8, .22, .3, STEEL).box(s * 3.1, 0, z, .7, 1.1, .7, STEEL); } m.box(0, 1.85, 5.6, 2.4, 1, 1.4, o2); m.box(-1.3, 1.8, -3.2, .12, 5.5, .12, STEEL); return m;
  },
  aaa() { // توپ دولول با سپر، گنجهٔ مهمات و کیسه‌شن
    const o = [.38, .39, .28], m = new Mesh(MAT.cloth); for (let r = 0; r < 3; r++) for (let i = 0; i < 22; i++) { const a = (i + r * .5) / 22 * 6.2832; if (a > 1.3 && a < 1.85) continue; m.blob(Math.cos(a) * 6.4, .32 + r * .5, Math.sin(a) * 6.4, .75, .34, .75, V.mul([.60, .50, .36], .9 + (i * 7 % 5) * .04), RNG(i + r * 30), 0, .1); }
    m.as(MAT.paint).cyl(0, 0, 0, 2.1, .5, STEEL, 1.9, 18).cyl(0, .5, 0, 1.3, 1.2, o, 1, 16).box(0, 1.7, .4, 2.6, .5, 2.8, o).box(1.35, 2, .3, .3, 1.7, 1.9, o).box(-1.35, 2, .3, .3, 1.7, 1.9, o).box(0, 2.1, 1.4, 1, .5, .9, INK).box(0, 2.6, 1.8, .9, .9, .16, INK); for (const s of [1, -1]) { m.wing([[s * .35, 0, -.05, .05, 1.8], [s * 1.7, 0, .25, .35, 1.6]], o, (a, y, z) => [a, 3.2 + y, z - 1]); m.box(s * 1.8, 2, .6, .7, .8, 1.3, [.30, .31, .22]); }
    for (const x of [-.55, .55]) { const g = [.13, .13, .14], b = (z, y = 0) => [x, 3.1 - z * .36 + y, z]; m.as(MAT.bare).beam(b(1.4), b(-1.2), .42, g).beam(b(-1.2), b(-5.6), .15, g).beam(b(-5.6), b(-6.3), .26, g).beam(b(-1.2, -.2), b(-2.6, -.2), .14, STEEL).as(MAT.paint); } return m;
  },
  flame() { return new Mesh(MAT.plain).loft([[0, 0, .42, .42], [1.4, 0, .34, .34], [5, 0, .03, .03]], [2.0, 1.2, .55], { n: 10 }); },
  tracer() { return new Mesh(MAT.plain).box(0, 0, 0, .35, .35, 14, [2.2, 1.9, 1.1]); },
  tracerE() { return new Mesh(MAT.plain).box(0, 0, 0, .4, .4, 11, [2.3, .9, .45]); },
  ring() {
    const m = new Mesh(MAT.plain);
    for (let i = 0; i < 32; i++) {
      const p = (k, r, z) => { const a = k / 32 * 6.2832; return [Math.cos(a) * r, Math.sin(a) * r, z]; }, c = i % 4 < 2 ? [1.5, 1.35, 1] : [1.2, .75, .35];
      m.quad(p(i, 120, 0), p(i + .9, 120, 0), p(i + .9, 127, 0), p(i, 127, 0), c);
      m.quad(p(i, 120, -5), p(i + .9, 120, -5), p(i + .9, 120, 5), p(i, 120, 5), c);
    }
    return m;
  },
};

/* آمار هواپیماها بازی‌گونه است، نه مشخصات واقعی. */
const PLANES = [
  { id: 'f16', name: 'F-16', nick: 'چابک و همه‌کاره', build: buildF16, vmax: 330, vmin: 95, turn: .62, pitch: .95, roll: 4.6, hp: 100, sig: 1, cam: 25, rad: 7, eng: [0], ez: 7.4, es: 1,
    load: { gun: 511, aam: 4, ir: 2, arm: 4 }, bars: [80, 85, 25, 55], tip: 'سبک و ۹ جی، ولی سطح مقطعش حدود یک متر مربع است و رادارها از دور می‌بینندش. موشک ضدرادارش پدافند را از دور می‌زند.' },
  { id: 'f22', name: 'F-22', nick: 'برتری هوایی', build: buildF22, vmax: 380, vmin: 95, turn: .72, pitch: 1.1, roll: 3.8, hp: 110, sig: .42, cam: 30, rad: 8, eng: [-.75, .75], ez: 8.3, es: 1,
    load: { gun: 480, aam: 6, ir: 2, bomb: 2 }, bars: [100, 100, 85, 40], tip: 'بدون پس‌سوز هم تند می‌رود. رادار پدافند از روبه‌رو تا چند کیلومتری نمی‌بیندش. رهگیرها را با این بزن.' },
  { id: 'f35', name: 'F-35', nick: 'ضربهٔ دقیق', build: buildF35, vmax: 310, vmin: 95, turn: .55, pitch: .85, gun: 'gau', roll: 3.6, hp: 100, sig: .5, cam: 25, rad: 7, eng: [0], ez: 7.6, es: 1.15,
    load: { gun: 181, aam: 4, agm: 8 }, bars: [72, 70, 78, 75], tip: 'بیشترین موشک هوا به زمین. رادارها و ساختمان‌ها را با این بزن.' },
  { id: 'b2', name: 'B-2', nick: 'بمب‌افکن سنگین', build: buildB2, heavy: true, vmax: 250, vmin: 90, turn: .34, pitch: .5, roll: .9, hp: 150, sig: .34, cam: 58, rad: 15, eng: [], ez: 0, es: 0,
    load: { bunker: 4, bomb: 12 }, bars: [45, 15, 95, 100], tip: 'تنها هواپیمایی که به تالارهای زیرزمینی آسیب می‌زند. فقط ۲٫۶ جی می‌کشد؛ بالای ۲۵۰۰ متر بمان و از روبه‌رو برو.' },
  { id: 'f15', name: 'F-15E', nick: 'ضربتی دوموتوره', build: buildF15, vmax: 360, vmin: 95, turn: .6, pitch: .9, roll: 3.4, hp: 120, sig: 1, cam: 32, rad: 9, eng: [-.98, .98], ez: 8.1, ey: -.03, es: 1.05,
    load: { gun: 500, aam: 4, ir: 2, bomb: 4 }, bars: [94, 78, 12, 82], tip: 'رادار پرتوان، چهار بمب هدایت‌شونده و موشک کافی برای دفاع از خودش. بزرگ و پربازتاب است؛ رادارها خیلی زود می‌بینندش.' },
  { id: 'f18', name: 'F/A-18', nick: 'چندکارهٔ ناونشین', build: buildF18, vmax: 320, vmin: 85, turn: .64, pitch: 1, roll: 3.8, hp: 105, sig: 1, cam: 28, rad: 7, eng: [-.62, .62], ez: 7.85, ey: 0, es: .88,
    load: { gun: 578, aam: 2, ir: 2, arm: 2, agm: 2 }, bars: [76, 84, 22, 62], tip: 'از هر سلاحی دو تا دارد: ضدرادار، هوا به زمین، راداری و حرارتی. در سرعت کم و زاویهٔ حملهٔ زیاد خوب می‌پیچد.' },
  { id: 'a10', name: 'A-10', nick: 'تانک پرنده', build: buildA10, vmax: 205, vmin: 65, turn: .5, pitch: .9, gun: 'gau8', roll: 2.6, hp: 165, sig: 1, cam: 28, rad: 8, eng: [-1.42, 1.42], ez: 5.15, ey: .94, es: .9,
    load: { gun: 1150, agm: 6, ir: 2, bomb: 2 }, bars: [30, 62, 15, 88], tip: 'کند ولی زره‌پوش. توپ ۳۰ میلی‌متری‌اش رادار و توپ ضدهوایی را با یک رگبار از کار می‌اندازد. پایین پرواز کن و از رهگیرها دور بمان.' },
  { id: 'f117', name: 'F-117', nick: 'شبح شب', build: buildF117, vmax: 290, vmin: 95, turn: .42, pitch: .7, roll: 2.6, hp: 85, sig: .4, cam: 30, rad: 7, eng: [], ez: 0, es: 0,
    load: { bomb: 4 }, bars: [58, 40, 90, 60], tip: 'رادار پدافند خیلی دیر می‌بیندش و گرمایش کم است. چهار بمب هدایت‌شونده دارد، ولی نه توپ دارد نه موشک؛ بزن و برو.' },
  { id: 'b1', name: 'B-1B', nick: 'بمب‌افکن تندرو', build: buildB1, heavy: true, vmax: 330, vmin: 105, turn: .36, pitch: .55, roll: 1.3, hp: 150, sig: 1, cam: 62, rad: 13, eng: [-4.02, -2.68, 2.68, 4.02], ez: 12.3, ey: -.95, es: 1.25,
    load: { bomb: 10, agm: 4 }, bars: [82, 18, 35, 98], tip: 'ده بمب و چهار موشک هوا به زمین برای ساختمان‌ها. بال‌هایش در سرعت بالا جمع می‌شود. از B-2 تندتر است، ولی رادارها می‌بینندش.' },
];
// تیم ایران: هفت جت و دو نوع پدافند زمینی که می‌شود پشت هرکدام نشست
const IRAN = [
  { id: 'f14', name: 'F-14', nick: 'رهگیر دوربرد', build: buildF14, vmax: 370, vmin: 95, turn: .58, pitch: .9, roll: 2.6, hp: 120, sig: 1, cam: 32, rad: 9, eng: [-1.5, 1.5], ez: 7.7, ey: -.2, es: 1.05,
    load: { gun: 675, lrm: 4, sar: 2, ir: 2 }, bars: [92, 72, 95, 85], tip: 'رادار پرتوان و موشک دوربرد فعال. جت‌های پنهان‌کار را از روبه‌رو دیر می‌بیند؛ از پهلو نگاهشان کن. تا ۶٫۵ جی می‌کشد.' },
  { id: 'mig29', name: 'MiG-29', nick: 'شکاری نزدیک', build: buildMiG29, vmax: 350, vmin: 90, turn: .74, pitch: 1.1, gun: 'gsh', roll: 3.3, hp: 100, sig: 1, cam: 26, rad: 7, eng: [-1.05, 1.05], ez: 7.2, ey: -.2, es: .95,
    load: { gun: 150, sar: 2, ir: 4 }, bars: [85, 100, 50, 70], tip: 'در نبرد نزدیک با موشک حرارتی قوی است. موشک راداری‌اش نیمه‌فعال است و تا برخورد باید هدف را نگه داری.' },
  { id: 'su35', name: 'Su-35', nick: 'برتری هوایی', build: buildSu35, vmax: 375, vmin: 85, turn: .74, pitch: 1.15, gun: 'gsh', roll: 3.6, hp: 125, sig: 1, cam: 34, rad: 9, eng: [-1.46, 1.46], ez: 9.2, ey: -.18, es: 1.08,
    load: { gun: 150, aam: 6, ir: 4 }, bars: [98, 98, 90, 95], tip: 'قوی‌ترین رهگیر این تیم: رادار دوربرد، شش موشک راداری فعال و ۹ جی. حسگر هشدار موشک هم دارد.' },
  { id: 'mirage', name: 'Mirage F1', nick: 'رهگیر سبک فرانسوی', build: buildMirage, vmax: 335, vmin: 95, turn: .56, pitch: .9, gun: 'defa', roll: 3.8, hp: 90, sig: 1, cam: 25, rad: 6, eng: [0], ez: 7.25, ey: .12, es: .92,
    load: { gun: 270, sar: 2, ir: 2 }, bars: [80, 70, 34, 50], tip: 'کوچک و تند، با دو توپ ۳۰ میلی‌متری. رادارش قدیمی است و هدف پایین‌تر از خودش را سخت می‌بیند.' },
  { id: 'f4', name: 'F-4', nick: 'فانتوم دوسرنشینه', build: buildF4, vmax: 350, vmin: 100, turn: .5, pitch: .8, roll: 2.8, hp: 125, sig: 1, cam: 31, rad: 8, eng: [-.98, .98], ez: 6.5, ey: -.2, es: .92,
    load: { gun: 640, sar: 4, ir: 4 }, bars: [84, 52, 42, 78], tip: 'هشت موشک و بدنهٔ محکم، ولی سنگین می‌پیچد و دود موتورش جایش را لو می‌دهد. از دور بزن و دور شو.' },
  { id: 'f5', name: 'F-5', nick: 'شکاری کوچک', build: buildF5, vmax: 305, vmin: 90, turn: .6, pitch: .95, gun: 'm39', roll: 4.4, hp: 80, sig: 1, cam: 23, rad: 5, eng: [-.32, .32], ez: 6.6, ey: .03, es: .56,
    load: { gun: 560, ir: 2 }, bars: [66, 80, 15, 35], tip: 'ریز است و دیر دیده می‌شود. رادار ضعیفی دارد و فقط دو موشک حرارتی؛ باید نزدیک شوی و با توپ تمامش کنی.' },
  { id: 'm2000', name: 'Mirage 2000', nick: 'شکاری بال‌مثلثی', build: buildM2000, vmax: 355, vmin: 90, turn: .68, pitch: 1.05, gun: 'defa', roll: 4.4, hp: 95, sig: 1, cam: 25, rad: 6, eng: [0], ez: 6.9, ey: .13, es: 1,
    load: { gun: 250, aam: 4, ir: 2 }, bars: [88, 90, 62, 68], tip: 'کوچک، تند و ۹ جی، با چهار موشک راداری فعال. پیچ اولش عالی است، ولی بال مثلثی در پیچ طولانی سرعت را زود می‌خورد.' },
  { id: 'sam', name: 'سام', nick: 'پدافند موشکی', ground: true, hp: 105, rad: 6, sig: 1, cam: 30, mag: 4, load: { samL: 4 }, bars: [0, 40, 85, 100], tip: 'باور-۳۷۳، اس-۳۰۰، اس-۲۰۰، سوم خرداد، هاوک، ۹ دی، تور و پدافند حرارتی؛ هر مأموریت شش تا. خودروها با W A S D جابه‌جا می‌شوند و دوربردها برای شلیک باید بایستند. کلید ۸ را دوباره بزنی، بعدی را می‌گیری.' },
  { id: 'aaa', name: 'توپ', nick: 'توپ ضدهوایی', ground: true, hp: 75, rad: 5, sig: 1, cam: 20, mag: 600, gun: 'aaa', load: { gun: 600 }, bars: [0, 80, 30, 45], tip: 'مصباح هشت‌لول، توپ سنگین ۵۷، تونگوسکا و پانتسیر با توپ و موشک، شیلکا و توپ ثابت. برای جتی که پایین یا نزدیک شده؛ جلوتر از هدف، روی دایرهٔ سبز نشانه بگیر.' },
];
const TEAM = { us: PLANES, ir: IRAN }, BARS = { us: ['سرعت', 'چابکی', 'پنهان‌کاری', 'قدرت ضربه'], ir: ['سرعت', 'چابکی', 'برد', 'قدرت ضربه'] };
// guid: arh رادار خودش را دارد، sarh تا برخورد به رادار شلیک‌کننده نیاز دارد، ir گرما، eo تصویر
const WEAPONS = {
  lrm: { name: 'موشک دوربرد فعال', guid: 'arh', cone: 1.1, lock: 2.2, kinds: ['air'] },
  samL: { name: 'موشک پدافند', guid: 'sarh', cone: .6, lock: 1.6, kinds: ['air'] }, samM: { name: 'موشک پدافند', guid: 'sarh', cone: 3, lock: 1, kinds: ['air'] },
  gun: { name: 'مسلسل' },
  aam: { name: 'موشک راداری فعال', guid: 'arh', cone: 1.03, lock: 1.5, kinds: ['air'] },
  sar: { name: 'راداری نیمه‌فعال', guid: 'sarh', cone: 1.05, lock: 1.9, kinds: ['air'] },
  ir: { name: 'موشک حرارتی', guid: 'ir', cone: .75, lock: .7, kinds: ['air'] },
  agm: { name: 'موشک هوا به زمین', guid: 'eo', cone: .8, range: 9500, lock: .9, dmg: 110, kinds: ['bld', 'radar', 'sam', 'aaa'] },
  arm: { name: 'موشک ضدرادار', guid: 'arm', cone: .8, range: 18000, lock: .9, dmg: 110, kinds: ['sam', 'radar'] },
  bomb: { name: 'بمب هدایت‌شونده', dmg: 170, kinds: ['bld', 'radar', 'sam', 'aaa'], fall: true },
  bunker: { name: 'بمب سنگرشکن', dmg: 100, kinds: ['hall'], fall: true },
};
