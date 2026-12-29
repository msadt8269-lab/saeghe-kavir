'use strict';
/* بیسیم. ایرانی‌ها فارسی و آمریکایی‌ها انگلیسی حرف می‌زنند؛ هر پیام از یک اتفاق واقعی بازی می‌آید و هم‌تیمی‌ها با همان پیام‌ها کار را تقسیم می‌کنند.
   متن فارسی: «نوشته|آوا». جای خالی‌ها: {me} گوینده، {t} هدف، {o} هم‌تیمی دیگر، {p} بازیکن، {c} ساعت، {k} فاصله، {d} جهت، {n} تعداد. */
if (!['on', 'text', 'off'].includes(G.radio)) G.radio = 'on';
const CALL = { // نام رادیویی هر جت: فارسی، انگلیسی
  f14: ['شاهین|SAhin'], mig29: ['عقاب|oqAb'], su35: ['توفان|tufAn'], mirage: ['آذرخش|AzaraxS'], f4: ['البرز|alborz'], f5: ['ببر|babr'], m2000: ['سیمرغ|simorq'], f7: ['شهاب|SahAb'], saq: ['صاعقه|sA\'eqe'], j10: ['اژدها|eZdehA'], qaher: ['قاهر|qAher'], sh149: ['غزه|qazze'], sh191: ['شاهد|SAhed'], moh6: ['مهاجر|mohAjer'], karrar: ['کرار|karrAr'],
  f16: ['Viper'], f22: ['Raptor'], f35: ['Panther'], b2: ['Spirit'], f15: ['Eagle'], f18: ['Hornet'], a10: ['Hog'], f117: ['Nighthawk'], b1: ['Bone'], typ: ['Typhoon'], av8: ['Harrier'], f111: ['Aardvark'], mq9: ['Reaper'], mq1c: ['Gray Eagle'], mq20: ['Avenger'], x47: ['Pegasus'], xq58: ['Valkyrie'],
}, HQ = { ir: 'قرارگاه|qarArgAh', us: 'Darkstar' };
const TNAME = { // نامی که طرف مقابل به هدف می‌دهد
  f16: 'اف شانزده|ef SAnzdah', f22: 'اف بیست و دو|ef bisto do', f35: 'اف سی و پنج|ef siyo panj', b2: 'بی دو|bi do', f15: 'اف پانزده|ef pAnzdah', f18: 'اف هجده|ef hejdah', a10: 'اِی ده|ey dah', f117: 'اف صد و هفده|ef sado hefdah', b1: 'بی یک|bi yek', typ: 'تایفون|tAyfun', av8: 'هریر|hariyer', f111: 'اف صد و یازده|ef sado yAzdah', mq9: 'پهپاد ریپر|pahpAde riper', mq1c: 'پهپاد گری ایگل|pahpAde gerey igel', mq20: 'پهپاد اونجر|pahpAde avenjer', x47: 'پهپاد ایکس چهل و هفت|pahpAde iks cehelo haft', xq58: 'پهپاد والکری|pahpAde vAlkeri',
  f14: 'Tomcat', mig29: 'Fulcrum', su35: 'Flanker', mirage: 'Mirage', f4: 'Phantom', f5: 'Tiger', m2000: 'Mirage two thousand', f7: 'Fishbed', saq: 'Saeqeh', j10: 'J ten', qaher: 'Qaher drone', sh149: 'Gaza drone', sh191: 'Shahed drone', moh6: 'Mohajer drone', karrar: 'Karrar drone',
};
const SITE = { // پدافندها و ساختمان‌ها: فارسی، انگلیسی
  k15: ['پانزده خرداد|pAnzdahe xordAd', 'medium range SAM'], thq: ['شهاب ثاقب|SahAbe sAqeb', 'short range SAM'], s300: ['اس سیصد|es sisad', 'S A ten'], bavar: ['باور|bAvar', 'long range SAM'], s200: ['اس دویست|es devist', 'S A five'], buk: ['سوم خرداد|sevvome xordAd', 'S A seventeen'], hawk: ['هاوک|hAk', 'Hawk site'], dey: ['نُه دی|nohe dey', 'short range SAM'], tor: ['تور|tor', 'S A fifteen'], heat: ['پدافند حرارتی|padAfande harArati', 'heat seeking SAM'],
  gun: ['توپ ضدهوایی|tupe zedde havAyi', 'triple A'], shilka: ['شیلکا|SilkA', 'triple A'], pants: ['پانتسیر|pAntsir', 'S A twenty two'], tung: ['تونگوسکا|tunguskA', 'triple A'], mesbah: ['مصباح|mesbAh', 'triple A'], z57: ['توپ پنجاه و هفت|tupe panjAho haft', 'triple A'], radar: ['رادار|rAdAr', 'radar site'], bld: ['ساختمان|sAxtemAn', 'building'], hall: ['تالار زیرزمینی|tAlAre zirzamini', 'bunker'],
};
const FA_N = 'صفر|sefr یک|yek دو|do سه|se چهار|cahAr پنج|panj شش|SeS هفت|haft هشت|haSt نُه|noh ده|dah یازده|yAzdah دوازده|davAzdah سیزده|sizdah چهارده|cahArdah پانزده|punzdah شانزده|SAnzdah هفده|hefdah هجده|hejdah نوزده|nuzdah بیست|bist'.split(' ').map(s => s);
const EN_N = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty'.split(' ');
const FA_D = ['شمال|SomAl', 'شمال شرق|SomAle Sarq', 'شرق|Sarq', 'جنوب شرق|jonube Sarq', 'جنوب|jonub', 'جنوب غرب|jonube qarb', 'غرب|qarb', 'شمال غرب|SomAle qarb'], EN_D = ['north', 'northeast', 'east', 'southeast', 'south', 'southwest', 'west', 'northwest'];
const LINES = {
  engage: { ir: ['{me}، {t} مال من، درگیر می‌شوم|{me}, {t} mAle man, dargir miSavam', '{me}، {t} را دیدم، می‌روم سراغش|{me}, {t} rA didam, miravam sorAqaS'], us: ['{me}, {t} is mine, engaging', '{me}, tally {t}, committing'] },
  split: { ir: ['{me}، دریافت شد، من {t} را می‌گیرم|{me}, daryAft Sod, man {t} rA migiram'], us: ['{me}, copy, I have the {t}', '{me}, roger, taking the {t}'] },
  copy: { ir: ['{me}، دریافت شد|{me}, daryAft Sod', '{me}، مفهوم است|{me}, mafhum ast'], us: ['{me}, copy', '{me}, roger that'] },
  shotR: { ir: ['{me}، موشک راداری روی {t}|{me}, muSake rAdAri ruye {t}', '{me}، شلیک شد، {t} را قفل نگه می‌دارم|{me}, Sellik Sod, {t} rA qofl negah midAram'], us: ['{me}, Fox one, {t}'] },
  shotA: { ir: ['{me}، موشک دوربرد رها شد، هدف {t}|{me}, muSake durbord rahA Sod, hadaf {t}'], us: ['{me}, Fox three, {t}', '{me}, Fox three'] },
  shotI: { ir: ['{me}، موشک حرارتی، {t}|{me}, muSake harArati, {t}'], us: ['{me}, Fox two', '{me}, Fox two, {t}'] },
  magnum: { ir: [], us: ['{me}, Magnum, {t}'] }, rifle: { ir: [], us: ['{me}, Rifle, {t}'] }, bomb: { ir: [], us: ['{me}, bombs away, {t}', '{me}, pickle, one away'] },
  sam: { ir: ['{me}، شلیک روی {t}، خودی‌ها فاصله بگیرند|{me}, Sellik ruye {t}, xodihA fAsele begirand', '{me}، موشک رفت، هدف {t}|{me}, muSak raft, hadaf {t}'], us: [] },
  splash: { ir: ['{me}، {t} سرنگون شد|{me}, {t} sarnegun Sod', '{me}، زدمش! {t} افتاد|{me}, zadamaS, {t} oftAd'], us: ['{me}, splash one {t}', '{me}, good kill, {t} down'] },
  praise: { ir: ['{me}، احسنت {o}، ادامه بده|{me}, ahsant {o}, edAme bede', '{me}، خدا قوت {o}|{me}, xodA qovvat {o}'], us: ['{me}, confirmed, good work {o}', '{me}, copy kill, {o}'] },
  lost: { ir: ['{o} را زدند! {o} افتاد|{o} rA zadand, {o} oftAd'], us: ['{o} is hit! {o} is down!'] },
  chute: { ir: ['{me}، چتر {o} باز شد، سالم است|{me}, catre {o} bAz Sod, sAlem ast'], us: ['{me}, good chute on {o}'] },
  nochute: { ir: ['{me}، چتری نمی‌بینم|{me}, catri nemibinam'], us: ['{me}, no chute, no chute'] },
  help: { ir: ['{me}، موشک دنبالم است! کمک!|{me}, muSak donbAlam ast, komak', '{me}، زیر آتشم، یکی بیاید کمک|{me}, zire AtaSam, yeki biyAyad komak'], us: ['{me}, defending! Need help!', '{me}, missile on me, breaking!'] },
  tail: { ir: ['{me}، {t} پشت سرم نشسته، کمک|{me}, {t} poSte saram neSaste, komak'], us: ['{me}, {t} on my six, need help!'] },
  coming: { ir: ['{o}، {me} آمد، {t} با من|{o}, {me} Amad, {t} bA man', '{o}، {me}، دارم می‌آیم، بپیچ سمت من|{o}, {me}, dAram miyAyam, bepic samte man'], us: ['{o}, {me} is on the way, I have the {t}', 'Hang on {o}, {me} is coming to you'] },
  suppress: { ir: [], us: ['{o}, {me} is targeting that {t}, stay low'] },
  alone: { ir: ['{me}، کسی نزدیک نیست {o}، پهلو بده و چف بریز|{me}, kasi nazdik nist {o}, pahlu bede va caf beriz'], us: ['{me}, nobody close, {o}. Notch and chaff!'] },
  warn: { ir: ['{p}، موشک، ساعت {c}! بشکن!|{p}, muSak, sA\'ate {c}, beSkan'], us: ['{p}, missile, {c} o\'clock! Break!'] },
  ask: { ir: ['{me} به همه، کمک می‌خواهم، هدف {t}|{me} be hame, komak mixAham, hadaf {t}'], us: ['All flights, {me}, need support on the {t}'] },
  none: { ir: ['{me}، الان کسی آزاد نیست|{me}, alAn kasi AzAd nist'], us: ['{me}, negative, no one is free'] },
  notarget: { ir: ['{me}، هدفی دور تو نمی‌بینم|{me}, hadafi dore to nemibinam'], us: ['{me}, nothing near you, picture clean'] },
  picture: { ir: ['{me}، {p}، {t}، ساعت {c}، {k} کیلومتر|{me}, {p}, {t}, sA\'ate {c}, {k} kilumetr'], us: ['{me}, {p}, {t}, your {c} o\'clock, {k} kilometers'] },
  clean: { ir: ['{me}، آسمان پاک است، آرایش بگیرید|{me}, AsemAn pAk ast, ArAyeS begirid'], us: ['{me}, picture clean'] },
  wave: { ir: ['{me} به همه، {n} مهاجم از {d}، هر کس یک هدف بگیرد|{me} be hame, {n} mohAjem az {d}, har kas yek hadaf begirad'], us: ['All flights, {me}, {n} bandits from the {d}, sort your targets'] },
  start: { ir: ['{me} به همه، آماده باشید، دشمن در راه است|{me} be hame, AmAde bASid, doSman dar rAh ast'], us: ['All flights, {me}, you are cleared hot. Radars first'] },
  push: { ir: ['{me} به رهگیرها، راه بیفتید، هدف‌ها را تقسیم کنید|{me} be rahgirhA, rAh bioftid, hadafhA rA taqsim konid'], us: ['{me}, all flights push, target ahead'] },
  dry: { ir: ['{me}، موشکم تمام شد، می‌روم عقب|{me}, muSakam tamAm Sod, miravam aqab'], us: ['{me}, Winchester, out of missiles'] },
  back: { ir: ['{me}، دوباره مسلح شدم، برگشتم|{me}, dobAre mosallah Sodam, bargaStam'], us: ['{me} is on station'] },
  gone: { ir: ['{t} از دست رفت|{t} az dast raft'], us: ['{me}, {t} destroyed', '{me}, good hit on the {t}'] },
  blind: { ir: ['{me}، رادار را زدند، چشم ما کم شد|{me}, rAdAr rA zadand, ceSme mA kam Sod'], us: ['{me}, radar is down, SAMs are half blind'] },
  free: { ir: [], us: ['{me}, all flights, weapons free, pick your targets'] }, form: { ir: [], us: ['{me}, all flights, form up on me'] },
  eject: { ir: ['{me}، می‌پرم بیرون! می‌پرم بیرون!|{me}, miparam birun, miparam birun'], us: ['{me}, eject, eject, eject!'] },
  rescue: { ir: ['{me}، دیدیمت {o}، پناه بگیر، نیرو می‌فرستم|{me}, didimat {o}, panAh begir, niru miferestam'], us: ['{me}, we see you {o}, take cover, help is inbound'] },
  done: { ir: [], us: ['{me}, all targets destroyed, head home'] },
};
// جمله‌های پرهیجان‌تر
for (const [k, ir, us] of [
  ['engage', ['یا علی! {me}، {t} مال من است|yA: ali, {me}, {t} mAle man ast', '{me}، بسم الله، رفتم سراغ {t}|{me}, besmellAh, raftam sorAqe {t}', '{me}، {t} را گرفتم، امانش نمی‌دهم|{me}, {t} rA gereftam, amAneS nemidaham'], ['{me}, tally {t}, going in hot!', '{me}, I got him, I got him! {t}, engaging!']],
  ['shotR', ['{me}، بگیر که آمد! موشک روی {t}|{me}, begir ke Amad, muSak ruye {t}'], ['{me}, Fox one! Come on, come on!']],
  ['shotA', ['{me}، یا حسین! موشک رفت سمت {t}|{me}, yA: hoseyn, muSak raft samte {t}'], ['{me}, Fox three! Missile is off the rail!']],
  ['shotI', ['{me}، یا زهرا! موشک رفت|{me}, yA: zahrA, muSak raft', '{me}، پشتش نشستم، زدم!|{me}, poSteS neSastam, zadam'], ['{me}, good tone, Fox two!', '{me}, he is mine! Fox two!']],
  ['sam', ['{me}، یا علی! شلیک!|{me}, yA: ali, Selli:k', '{me}، الله اکبر! موشک رفت سمت {t}|{me}, allA:ho akba:r, muSak raft samte {t}'], []],
  ['splash', ['الله اکبر! {me}، {t} را زدم!|allA:ho akba:r, {me}, {t} rA zadam', '{me}، خورد! خورد! {t} آتش گرفت!|{me}, xord, xord, {t} AtaS gereft', '{me}، الحمدلله، {t} رفت پایین!|{me}, alhamdolellA:h, {t} raft pAyin'], ['{me}, splash one! Good kill, good kill!', 'Woo! {me}, scratch one {t}!', '{me}, he is burning! {t} is going down!']],
  ['praise', ['{me}، ماشاءالله {o}! یکی دیگر!|{me}, mASAllA:h {o}, yeki digar', '{me}، دمت گرم {o}! بزن!|{me}, damet garm {o}, beza:n', '{me}، درود به شرفت {o}!|{me}, dorud be Sarafet {o}'], ['Hell of a shot, {o}!', '{me}, beautiful, {o}! Keep it up!']],
  ['help', ['{me}، یا ابوالفضل! موشک آمد! بچه‌ها کمک!|{me}, yA: abalfazl, muSak Amad, bacehA koma:k'], ['{me}, I got a missile on me! Get it off me!']],
  ['tail', ['{me}، {t} ولم نمی‌کند! یکی بزندش!|{me}, {t} velam nemikonad, yeki bezanadaS'], ['{me}, I can\'t shake him! {t} on my six!']],
  ['coming', ['طاقت بیار {o}! {me} رسید!|tAqat biyAr {o}, {me} resid'], ['{o}, hold on, {me} has your back!']],
  ['warn', ['{p}! موشک، ساعت {c}! بپیچ! بپیچ!|{p}, muSak, sA\'ate {c}, bepi:c, bepi:c'], ['{p}, break, break! Missile, {c} o\'clock!']],
  ['lost', ['{o} را زدند! انتقامش را می‌گیریم!|{o} rA zadand, enteqAmaS rA migirim'], ['We lost {o}! {o} is down! Damn it!']],
  ['wave', ['{me} به همه! {n} مهاجم از {d}! یا علی بگویید و بزنید!|{me} be hame, {n} mohAjem az {d}, yA: ali beguyid va bezanid'], ['{me}, {n} bandits, {d}, coming in fast! Fight\'s on!']],
  ['start', ['{me} به همه، بسم الله. امروز کسی از این آسمان رد نمی‌شود|{me} be hame, besmellAh, emruz kasi az in AsemAn rad nemiSavad'], ['All flights, {me}. This is it. Stay together and bring everyone home']],
  ['back', ['{me}، برگشتم توی میدان، یا علی!|{me}, bargaStam tuye meydAn, yA: ali'], ['{me} is back in the fight!']],
  ['gone', [], ['{me}, direct hit! {t} is gone!']],
]) { LINES[k].ir.push(...ir); LINES[k].us.push(...us); }
LINES.takbir = { ir: ['{me} به همه، تکبیر!|{me} be hame, takbi:r', 'تکبیر!|takbi:r'], us: [] }; LINES.chorus = { ir: ['همه با هم: الله اکبر! الله اکبر!|allA:ho akba:r, allA:ho akba:r', 'همه با هم: الله اکبر!|allA:ho akba:r'], us: [] };
const SHOUT = { takbir: 1, chorus: 1, splash: 1, warn: 1, help: 1, tail: .9, eject: 1, lost: .8, praise: .7, shotI: .6, shotR: .6, shotA: .6, sam: .6, engage: .5, wave: .6, coming: .7, back: .5, push: .4, start: .3 }; // شدت فریاد
const pickOf = a => a[Math.random() * a.length | 0], EN = (s, i = 1) => s === undefined ? '' : s.split('|')[i] ?? s;
const callOf = c => { if (!c) return ''; if (typeof c === 'string') return HQ[c]; if (c.unit) return SITE[c.unit.v][0]; if (c.spec) return CALL[c.spec.id][0]; return SITE[c.v] ? SITE[c.v][0] : ''; };
const nameOf = (t, team) => !t ? '' : t.kind === 'air' && !t.unit ? TNAME[t.spec.id] : (SITE[(t.unit || t).v] || SITE[(t.unit || t).kind] || ['هدف|hadaf', 'target'])[team === 'ir' ? 0 : 1];
const clockOf = p => { const a = scopeRelY(p); return (Math.round(a / Math.PI * 6) + 12) % 12 || 12; }, scopeRelY = p => wrap(Math.atan2(P.pos[0] - p[0], P.pos[2] - p[2]) - P.yaw) * -1;
const compOf = (p, o = [0, 0, 0]) => (Math.round(Math.atan2(p[0] - o[0], -(p[2] - o[2])) / Math.PI * 4) + 8) % 8;
const RAD = { q: [], cur: null, old: null, gap: 0, last: {}, quiet: 0, foeT: 0, voices: [], n: 0 };
// ---------- فرستادن پیام ----------
// key نوع پیام، who گوینده (جت، سایت یا 'ir'/'us' برای فرماندهی). cd: چند ثانیه همین پیام تکرار نشود
function radio(key, team, who, ctx = {}, { pri = 1, cd = 6, ttl = 5, wait = 0, chance = 1, re = null } = {}) {
  radioFresh();   if (G.radio === 'off' || G.mode !== 'fly' || !LINES[key][team].length) return false; const foe = team !== G.side, now = G.t, k = team + key;
  if (now < (RAD.last[k] ?? -99)) return false; if (Math.random() > chance) return false;
  if (foe) { if (now - RAD.foeT < 22 || RAD.cur || RAD.q.length || G.pilot) return false; RAD.foeT = now; } // شنود دشمن فقط وقتی کانال خودی ساکت است
  RAD.last[k] = now + cd; const L = { me: callOf(who), p: P && callOf(P), ...ctx }, s = pickOf(LINES[key][team]), fill = i => s.split('|')[i].replace(/\{(\w+)\}/g, (_, q) => EN(String(L[q] ?? ''), i)).replace(/\s+([،,!])/g, '$1');
  const it = { re, key, team, foe, who: EN(L.me, 0) || (team === 'ir' ? 'بیسیم' : 'Radio'), id: typeof who === 'string' ? 99 : who ? (who.spec ? who.spec.id : who.v || '').split('').reduce((a, c) => a * 31 + c.charCodeAt(0) | 0, 7) >>> 0 : 5, text: fill(0), say: team === 'ir' ? fill(1) : fill(0), pri, t: now + wait, end: now + wait + ttl }; RAD.q.push(it);
  RAD.q.sort((a, b) => b.pri - a.pri || a.t - b.t); if (RAD.q.length > 5) RAD.q.length = 5; return it; // re: پیامی که این جواب آن است
}
const mates = (team, but) => crafts.filter(c => c.team === team && c !== but && c !== P && c.alive && !c.unit);
const nearMate = (c, L) => L.sort((a, b) => V.dist(a.pos, c.pos) - V.dist(b.pos, c.pos))[0];
// ---------- پخش ----------
function radioFresh() { if (G.t < 2 && RAD.gt > G.t + .5) { if (RAD.cur) RAD.cur.stop = 0; RAD.last = {}; RAD.q.length = 0; RAD.foeT = 0; RAD.calls = {}; RAD.picT = 12; RAD.st = RAD.push = RAD.askT = 0; } RAD.gt = G.t; } // مأموریت تازه
function radioTick() {
  const now = performance.now(); if (G.mode === 'pause' || G.mode === 'menu' || G.mode === 'end' || G.mode === 'cine') { if (RAD.cur) radioStop(); RAD.q.length = 0; RAD.old = null; if (G.mode !== 'pause') RAD.foeT = 0; return; }
  radioFresh();
  const c = RAD.cur; if (c) { if (now < c.stop && !c.over) return; radioStop(); }
  RAD.q = RAD.q.filter(m => m.end > G.t && !(m.re && !m.re.on && !RAD.q.includes(m.re))); if (now < RAD.gap) return; const i = RAD.q.findIndex(m => m.t <= G.t && !(m.re && !m.re.on)); if (i < 0) return; radioPlay(RAD.q.splice(i, 1)[0]);
}
function radioStop() { const c = RAD.cur; RAD.cur = null; if (!c) return; RAD.old = { ...c, off: performance.now() }; RAD.gap = performance.now() + 260; if (c.src) try { c.src.stop(); } catch { } if (c.utt) { c.utt.onend = c.utt.onerror = null; speechSynthesis.cancel(); } if (c.hiss) { const t = SND.c.currentTime; c.hiss.g.gain.setTargetAtTime(0, t, .015); c.hiss.s.stop(t + .12); } if (c.snd) radioClick(.5); }
function radioClick(v) { if (SND.c && !SND.muted) SND.burst(.045, 2600, 1300, .10 * v, 'bandpass'); }
function radioBus() { // صدای بیسیم: باند باریک، کمی اشباع
  const c = SND.c; if (RAD.bus) return RAD.bus; const i = c.createGain(), h = c.createBiquadFilter(), l = c.createBiquadFilter(), p = c.createBiquadFilter(), w = c.createWaveShaper(), g = c.createGain(); h.type = 'highpass'; h.frequency.value = 330; l.type = 'lowpass'; l.frequency.value = 3300; p.type = 'peaking'; p.frequency.value = 1700; p.gain.value = 5; const k = new Float32Array(257); for (let j = 0; j < 257; j++) k[j] = Math.tanh((j - 128) / 128 * 2.2); w.curve = k; g.gain.value = .62; i.connect(h).connect(p).connect(w).connect(l).connect(g).connect(SND.out); return RAD.bus = i;
}
function radioPlay(m) {
  const now = performance.now(), len = 700 + m.text.length * 62; RAD.cur = m; m.on = now; m.stop = now + Math.max(1500, len); m.snd = G.radio === 'on' && SND.c && !SND.muted; if (!m.snd) return; const c = SND.c, t = c.currentTime, urge = m.pri > 2 ? 1 : 0; radioClick(1);
  const s = c.createBufferSource(), g = c.createGain(), f = c.createBiquadFilter(); s.buffer = SND.noise; s.loop = true; f.type = 'bandpass'; f.frequency.value = 1900; f.Q.value = .5; g.gain.value = 0; g.gain.setTargetAtTime(m.foe ? .05 : .022, t, .02); s.connect(f).connect(g).connect(SND.out); s.start(t, Math.random()); m.hiss = { s, g };
  const dk = SND.duck.gain; dk.setTargetAtTime(.62, t, .08); dk.setTargetAtTime(1, t + len / 1000, .3); 
  const lang = m.team === 'ir' ? 'fa' : 'en', vol = m.foe ? .5 : 1, shout = SHOUT[m.key] || 0;
  const put = d => { const b = c.createBuffer(1, d.length, 16000), q = c.createBufferSource(), v = c.createGain(); b.copyToChannel(d, 0); q.buffer = b; v.gain.value = vol; q.connect(v).connect(radioBus()); q.start(c.currentTime + .07); q.onended = () => { m.over = true; }; m.src = q; m.stop = performance.now() + d.length / 16 + 400; };
  if (m.key === 'chorus') return put(chorusFa(m.say));
  const own = () => { if (RAD.cur === m && lang === 'fa') put(speakFa(m.say, { f0: 98 + m.id % 37, size: .95 + m.id % 11 * .011, rate: 1.06 + m.id % 5 * .02 + urge * .05 + shout * .05, seed: ++RAD.n, urge: urge * .5, shout })); };
  speakWin(m, lang, vol, shout, own);
}
// صدای هر شخصیت با زن یا مرد بودنش جور می‌شود؛ اگر دستگاه صدای زن ندارد همان صدا زیرتر پخش می‌شود
const FEM = /Zira|Aria|Jenny|Michelle|Samantha|Susan|Hazel|Emma|Ava|Nancy|Sara|Female/i, MAL = /David|Mark|Guy|Eric|Roger|Christopher|Brian|Andrew|George|James|Ryan|Steffan|\bMale/i;
const voiceOf = (L, m) => { const Q = m.en ? L.filter(v => (m.en.f ? FEM : MAL).test(v.name)) : L, q = Q.length ? Q : L; return q[m.id % q.length]; }, enPitch = (en, v) => (en.p || 1) * (en.f && !FEM.test(v.name) ? 1.35 : 1);
// صدای ویندوز. صدای آنلاین اگر نیاید یک بار امتحان می‌شود و بعد نوبت صداهای خود دستگاه است؛ نبود هیچ‌کدام: گویندهٔ خود بازی (فارسی) یا زیرنویس
function speakWin(m, lang, vol, shout, own) {
  if (!window.speechSynthesis) return own(); if (!RAD.voices.length) RAD.voices = speechSynthesis.getVoices();
  const all = RAD.voices.filter(v => v.lang.toLowerCase().startsWith(lang) && (v.localService || !RAD.noNet) && !/\bAna\b/.test(v.name)), us = all.filter(v => /en[-_]us/i.test(v.lang)), L = us.length ? us : all; if (!L.length) return own();
  const v = voiceOf(L, m), u = m.utt = new SpeechSynthesisUtterance((lang === 'fa' ? m.plain || m.text : m.say).replace(/(\w)-(\d)/g, '$1 $2')); u.voice = v; u.lang = v.lang; u.rate = 1.16 + shout * .16; u.pitch = m.en ? enPitch(m.en, v) : Math.min(1.5, .8 + m.id % 7 * .06 + shout * .22); if (m.en) u.rate = 1.06; u.volume = vol; let began = false, done = false;
  const fail = () => { if (done || began) return; done = true; u.onend = u.onerror = u.onstart = null; speechSynthesis.cancel(); m.utt = null; if (RAD.cur !== m) return; if (!v.localService) { RAD.noNet = true; setTimeout(() => { if (RAD.cur === m) speakWin(m, lang, vol, shout, own); }, 60); } else own(); };
  u.onstart = () => { began = true; m.stop = performance.now() + 1500 + m.text.length * 110; }; u.onend = () => { if (began) m.over = true; else fail(); }; u.onerror = () => { if (began) m.over = true; else fail(); };
  m.stop = performance.now() + 4000 + m.text.length * 90; if (speechSynthesis.paused) speechSynthesis.resume(); speechSynthesis.speak(u); setTimeout(fail, v.localService ? 1500 : 2400);
}
// پایان پیروزمندانه: تکبیر روی صحنهٔ پایانی
{ const F0_ = finish; finish = (win, why) => { const m0 = G.mode; F0_(win, why); if (win && G.side === 'ir' && m0 === 'fly' && G.mode !== 'fly' && G.radio === 'on' && SND.c && !SND.muted) for (const w of [1.2, 4.6]) setTimeout(() => { if (G.mode !== 'cine' && G.mode !== 'end') return; const d = chorusFa('allA:ho akba:r, allA:ho akba:r'), b = SND.c.createBuffer(1, d.length, 16000), q = SND.c.createBufferSource(); b.copyToChannel(d, 0); q.buffer = b; q.connect(radioBus()); q.start(); }, w * 1000); }; }
if (window.speechSynthesis) { const get = () => { RAD.voices = speechSynthesis.getVoices(); }; get(); speechSynthesis.addEventListener('voiceschanged', get); }
// ---------- زیرنویس ----------
function drawRadio(w, h) {
  if (G.mode !== 'fly' && G.mode !== 'kill') return; const now = performance.now(), m = RAD.cur || (RAD.old && now - RAD.old.off < 900 ? RAD.old : null); if (!m || G.radio === 'off' && m.key !== 'story') return; const a = RAD.cur ? 1 : 1 - (now - m.off) / 900, fa_ = m.team === 'ir' || !!m.en, y = G.pilot ? 118 : h - (inCab() ? 62 : 74), z = w < 900 ? 13 : 15, c = m.foe ? '#ff9c84' : m.pri > 2 ? '#ffc46b' : '#9fe6b4', tag = m.foe ? 'شنود' : fa_ ? 'بیسیم' : 'RADIO';
  X.save(); X.globalAlpha = a; X.font = `700 ${z}px ${FONT}`; X.direction = fa_ ? 'rtl' : 'ltr'; const max = Math.min(w - 420, 720), tw = Math.min(max, X.measureText(m.text).width); X.font = `800 11px ${FONT}`; const gw = X.measureText(tag).width + 26, W2 = tw + gw + 30, x = w / 2 - W2 / 2; box(x, y - 17, W2, 26, 'rgba(8,14,18,.74)', 6); box(fa_ ? x + W2 - 3 : x, y - 17, 3, 26, c, 1);
  for (let i = 0; i < 4; i++) { const q = RAD.cur ? 3 + 8 * Math.abs(Math.sin(now / 90 + i * 1.7)) : 3; X.fillStyle = c; X.fillRect((fa_ ? x + W2 - 11 - i * 4 : x + 9 + i * 4), y - 4 - q / 2, 2.4, q); } const tx = fa_ ? x + W2 - 28 : x + 28; txt(tag, tx, y, 11, c, fa_ ? 'right' : 'left', 800, !fa_); X.direction = fa_ ? 'rtl' : 'ltr'; X.textAlign = fa_ ? 'right' : 'left'; X.font = `700 ${z}px ${FONT}`; X.fillStyle = m.foe ? '#f3d5cc' : C.ink; X.fillText(m.text, fa_ ? x + W2 - gw - 14 : x + gw + 14, y + 1, max); if (m.en) txt(`${m.en.n}: ${m.say}`, w / 2, y + 26, 12.5, '#cfd6d8', 'center', 600, true); X.restore();
}
// ---------- هماهنگی هم‌تیمی‌ها ----------
const claims = (q, c) => crafts.filter(o => o !== c && o.team === c.team && o.alive && (o === P ? o.stt === q : o.job === 'air' && o.target === q)).length; // چند نفر گفته‌اند «این مال من»
const helpOf = c => { const h = c.help; if (!h) return null; if (h.end < G.t || !h.foe.alive || h.foe.kind === 'air' && !crafts.includes(h.foe)) { c.help = null; return null; } return h.foe; };
function sendHelp(c, foe, n = 1, secs = 15) { // نزدیک‌ترین هم‌تیمی آزاد مأمور می‌شود
  if (!foe) return []; const f = foe.unit || foe, air = f.kind === 'air'; const L = mates(c.team, c).filter(o => !o.spec.heavy && !o.help && !(o.jk > 0) && !shots.some(m => m.target === o && !m.fooled) && V.dist(o.pos, c.pos) < 11000 && (air ? airLoad(o).length || o.load.gun : o.load.arm > 0)).sort((a, b) => V.dist(a.pos, f.pos) - V.dist(b.pos, f.pos)).slice(0, n); for (const o of L) { o.help = { foe: f, end: G.t + secs }; o.thinkT = 0; } return L;
}
function callHelp(c, foe, key) {
  RAD.calls ||= {}; if (G.t < (RAD.calls[c.team] || 0) || !foe) return; RAD.calls[c.team] = G.t + 14; const f = foe.unit || foe, L = sendHelp(c, f), t = nameOf(f, c.team), mine = c.team === G.side; const re = radio(key, c.team, c, { t }, { pri: 3, cd: 10 }); if (!re || !mine) return;
  if (L.length) radio(f.kind === 'air' ? 'coming' : 'suppress', c.team, L[0], { o: callOf(c), t }, { pri: 3, cd: 6, ttl: 9, wait: .2, re }); else radio('alone', c.team, c.team, { o: callOf(c) }, { pri: 2, cd: 25, ttl: 8, wait: .2, re });
}
function askSupport() { // کلید O
  if (P.dead) return; if (G.t < (RAD.askT || 0) && RAD.askT - G.t < 9) return say('بیسیم مشغول است؛ چند ثانیه صبر کن.'); RAD.askT = G.t + 8; const team = G.side, m = shots.find(m => (m.target === P || m.target === P.unit) && !m.fooled && m.by && m.by.alive), near = crafts.filter(c => c.team !== team && known(c)).sort((a, b) => V.dist(a.pos, P.pos) - V.dist(b.pos, P.pos))[0], foe = m ? m.by.unit || m.by : P.target && P.target.alive && (P.target.kind === 'air' || P.target.kind === 'sam') ? P.target : near;
  RAD.last[team + 'none'] = RAD.last[team + 'coming'] = RAD.last[team + 'suppress'] = 0; if (!foe) { say('هدفی برای کمک گرفتن نیست.'); return radio('notarget', team, team, {}, { pri: 3, cd: 0 }); } const t = nameOf(foe, team), L = sendHelp(P, foe, 2, 25), re = radio('ask', team, P, { t }, { pri: 3, cd: 0, ttl: 6 });
  if (!L.length) { say('هم‌تیمی آزادی نزدیک نیست.', 'bad'); return radio('none', team, team, {}, { pri: 3, cd: 0, ttl: 9, wait: .2, re }); } radio(foe.kind === 'air' ? 'coming' : 'suppress', team, L[0], { o: callOf(P), t }, { pri: 3, cd: 0, ttl: 10, wait: .2, re }); say(`${L.map(o => o.name).join(' و ')} به کمکت می‌${L.length > 1 ? 'آیند' : 'آید'}.`, 'good');
}
// ---------- گوش دادن به اتفاق‌ها ----------
{ const D0 = decide; decide = c => {
  const o = c.target, j = c.job, h = helpOf(c); if (h && h.kind === 'air' && (airLoad(c).length || c.load.gun) && !shots.some(m => m.by === c && WEAPONS[m.type].guid === 'sarh' && !m.fooled && m.target.alive)) { c.job = 'air'; c.target = h; c.weapon = bestAir(c, V.dist(h.pos, c.pos)); } else if (h && h.kind !== 'air' && c.load.arm > 0) { c.job = 'ground'; c.target = h; c.weapon = 'arm'; } else D0(c);
  if (c.job === 'air' && c.target !== o && !h) { const t = nameOf(c.target, c.team); const re = radio('engage', c.team, c, { t }, { cd: 9, ttl: 3 }); if (re && c.team === G.side) { const b = mates(c.team, c).find(q => q.job === 'air' && q.target && q.target !== c.target); if (b) radio('split', c.team, b, { t: nameOf(b.target, c.team) }, { cd: 20, ttl: 7, wait: .2, re }); } }
  const dry = !airLoad(c).length; if (dry && !c.dryR && c.t > 5 && Object.keys(c.spec.load).some(k => WEAPONS[k].kinds && WEAPONS[k].kinds.includes('air') && WEAPONS[k].guid)) radio('dry', c.team, c, {}, { cd: 14 }); c.dryR = dry;
}; }
{ const E0 = evade; evade = c => { const r = E0(c); if (r && !(G.t < (c.hlpT || 0))) { c.hlpT = G.t + 12; const m = shots.find(q => q.target === c && !q.fooled); if (m && m.by) callHelp(c, m.by, 'help'); } return r; }; }
{ const F0 = defend; defend = (c, dt) => { const was = c.jk > 0, r = F0(c, dt); if (r && !was && c.jkF) callHelp(c, c.jkF, 'tail'); return r; }; }
{ const L0 = launch; launch = (by, team, type, target, ...a) => {
  L0(by, team, type, target, ...a); const w = WEAPONS[type]; if (!w || !w.guid && !w.fall || w.rocket) return; const t = nameOf(target, team), me = by === P || by === P.unit, o = { cd: me ? 2.5 : 7, ttl: 3.5, pri: me ? 2 : 1 };
  if (!by.spec || by.unit) radio('sam', team, by, { t }, { ...o, cd: me ? 3 : 11 }); else if (w.fall) radio('bomb', team, by, { t }, o); else if (w.guid === 'arm') radio('magnum', team, by, { t }, o); else if (target && target.kind !== 'air') radio('rifle', team, by, { t }, o); else radio({ sarh: 'shotR', arh: 'shotA' }[w.guid] || 'shotI', team, by, { t }, o);
  if (target && (target === P || target === P.unit) && team !== G.side && !G.pilot && by.pos) radio('warn', G.side, G.side, { c: G.side === 'ir' ? FA_N[clockOf(by.pos)] : EN_N[clockOf(by.pos)] }, { pri: 4, cd: 9, ttl: 2.5 });
}; }
{ const K0 = kill; kill = (c, why, by) => {
  const live = c.alive, n0 = downed.length; K0(c, why, by); if (!live || c.alive || G.mode !== 'fly') return; const foe = other(c.team), b = by && by.by, o = callOf(c); if (b && b.alive && (b.spec || b.v)) { const re = radio('splash', foe, b, { t: nameOf(c, foe) }, { pri: 2, cd: 3 }); const tk = re && foe === 'ir' && radio('takbir', 'ir', 'ir', {}, { pri: 2, cd: by.by === P ? 14 : 24, ttl: 9, wait: .2, re }); if (tk) radio('chorus', 'ir', 'ir', {}, { pri: 2, cd: 4, ttl: 15, wait: .1, re: tk }); else if (re && foe === G.side) radio('praise', foe, foe, { o: callOf(b) }, { cd: 18, ttl: 8, wait: .2, chance: .7, re }); }
  const m = nearMate(c, mates(c.team, c)); const re = radio('lost', c.team, m || c.team, { o }, { pri: 3, cd: 4 }); if (re && c.team === G.side && m && !c.spec.uav) radio(downed.length > n0 ? 'chute' : 'nochute', c.team, m, { o }, { cd: 10, ttl: 9, wait: .2, pri: 2, re });
}; }
{ const D1 = damage; damage = (t, n, by) => {
  const live = t.alive; D1(t, n, by); if (!live || t.alive || G.mode !== 'fly') return; if (t.kind === 'radar') radio('blind', G.side, G.side, {}, { pri: 2, cd: 8, ttl: 7 }); else if (G.side === 'ir') radio('gone', 'ir', 'ir', { t: nameOf(t, 'ir') }, { pri: 2, cd: 6 }); else radio('gone', 'us', by && by.by && by.by.spec ? by.by : 'us', { t: nameOf(t, 'us') }, { pri: 2, cd: 4 });
  if (G.egress && !RAD.eg) { RAD.eg = 1; radio('done', 'us', 'us', {}, { pri: 3, ttl: 9 }); }
}; }
{ const T0 = toggleOrder; toggleOrder = () => { T0(); if (G.side !== 'us') return; const re = radio(G.order === 'free' ? 'free' : 'form', 'us', P, {}, { pri: 3, cd: 1 }); const m = nearMate(P, mates('us', P)); if (m) radio('copy', 'us', m, {}, { pri: 3, cd: 1, ttl: 9, wait: .2, re }); }; }
{ const J0 = eject; eject = (...a) => { const p = P, had = G.pilot; J0(...a); if (G.pilot && !had) { radio('eject', G.side, p, {}, { pri: 4, cd: 5 }); radio('rescue', G.side, G.side, { o: callOf(p) }, { pri: 3, cd: 5, ttl: 14, wait: 1.5 }); } }; }
{ const R0 = reinforce; reinforce = r => { const c = R0(r); radio('back', G.side, c, {}, { cd: 8 }); return c; }; }
{ const W0_ = updateWaves; updateWaves = dt => {
  const n = G.wave; W0_(dt); if (G.mode !== 'fly') return; const foe = other(G.side), F = crafts.filter(c => c.team === foe); if (!n && G.t < 1.2 && !RAD.st) { RAD.st = 1; RAD.eg = 0; radio('start', G.side, G.side, {}, { pri: 2, cd: 30, ttl: 8 }); } if (G.t > 2) RAD.st = 0;
  if (G.wave !== n && F.length) { const d = compOf(F[0].pos), ir = G.side === 'ir', re = radio('wave', G.side, G.side, { n: ir ? FA_N[Math.min(20, F.length)] : EN_N[Math.min(20, F.length)], d: ir ? FA_D[d] : EN_D[d] }, { pri: 3, cd: 5, ttl: 9 }) || null; const m = nearMate(P, mates(G.side, P)); if (m) radio('copy', G.side, m, {}, { cd: 5, ttl: 14, wait: .3, pri: 2, re }); RAD.push = G.t + 9; }
  if (RAD.push && G.t > RAD.push) { RAD.push = 0; const l = F[0]; if (l) radio('push', foe, foe === 'ir' ? 'ir' : l, {}, { cd: 20 }); }
  if (G.pilot || P.dead) return; RAD.picT = (RAD.picT ?? 12) - dt; if (RAD.cur || RAD.q.length) RAD.picT = Math.max(RAD.picT, 7); if (RAD.picT > 0) return; RAD.picT = 24; // وقتی کانال ساکت است، فرماندهی نزدیک‌ترین دشمن را می‌گوید
  const q = F.filter(known).sort((a, b) => V.dist(a.pos, P.pos) - V.dist(b.pos, P.pos))[0]; if (!q) return void radio('clean', G.side, G.side, {}, { cd: 70, ttl: 3 }); const N = G.side === 'ir' ? FA_N : EN_N, k = Math.round(V.dist(q.pos, P.pos) / 1000); if (k >= 1 && k <= 20) radio('picture', G.side, G.side, { t: nameOf(q, G.side), c: N[clockOf(q.pos)], k: N[k] }, { ttl: 3 });
}; }
{ const H0_ = drawHud; drawHud = (w, h) => { H0_(w, h); radioTick(); drawRadio(w, h); }; }
