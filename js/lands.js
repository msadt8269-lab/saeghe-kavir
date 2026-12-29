'use strict';
/* سرزمین‌های بزرگ نقشه: فلات سرخ با درهٔ عمیق پیچ‌دار، دریاچهٔ نمک و کلوت‌ها (تیغه‌های بادتراش).
   رنگ هر کدام در رأس‌های زمین می‌نشیند و شیدر از همان رنگ می‌فهمد لایهٔ سنگ یا ترک نمک بکشد. جای همه خیالی است. */
let LND = null;
const landR = (c, x, z, k) => Math.hypot((x - c.x) / c.rx, (z - c.z) / c.rz) + (fbm(x / 900 + c.p, z / 900, 3) - .45) * k;
const redK = (x, z) => !LND ? 0 : smooth(1.12, .98, landR(LND.red, x, z, .42)), saltK = (x, z) => !LND ? 0 : smooth(1.02, .93, landR(LND.salt, x, z, .34)), kalK = (x, z) => !LND ? 0 : smooth(1, .75, landR(LND.kal, x, z, .4));
const landNo = (x, z) => redK(x, z) > .01 || saltK(x, z) > .01 || kalK(x, z) > .01; // اینجا روستا و دکل ساخته نمی‌شود
// فاصله تا خط وسط دره
function canyonX(z) { const c = LND.red, t = z - c.z; return c.x + Math.sin(t / 760 + c.p) * 600 + Math.sin(t / 330 + c.p * 2) * 150; }
function canyonD(x, z) { const s = (canyonX(z + 20) - canyonX(z - 20)) / 40; return Math.abs(x - canyonX(z)) / Math.sqrt(1 + s * s); }
function sideD(x, z) { const c = LND.red, u = (x - c.x) * -c.s; return u < -300 ? 1e9 : Math.abs(z - c.z - 700 - Math.sin(u / 620 + c.p) * 330); } // شاخهٔ فرعی رو به تأسیسات
function carveLands(seed, dx) {
  const g = RNG(seed + 53), s = dx < 0 ? 1 : -1, near = Math.sign(lake.x) === s;
  LND = { red: { x: s * 7000, z: -1700, rx: 3000, rz: 4300, p: seed ? g.r(0, 6.28) : 1.2, s }, salt: near ? { x: -s * 5400, z: 6000, rx: 2500, rz: 2100, p: g.r(0, 9) } : { x: s * 5400, z: 6200, rx: 2500, rz: 2100, p: g.r(0, 9) }, kal: near ? { x: s * 7300, z: 6900, rx: 2300, rz: 2000, p: g.r(0, 9) } : { x: -s * 7600, z: 7600, rx: 2300, rz: 2000, p: g.r(0, 9) } };
  let sy = 0; for (let i = 0; i < 40; i++) sy += bedAt(LND.salt.x + g.r(-1, 1) * 1700, LND.salt.z + g.r(-1, 1) * 1400) / 40; sy = LND.salt.y = Math.max(4, sy * .55); const wa = g.r(.3, .8), cw = Math.cos(wa), sw = Math.sin(wa);
  for (let j = 0; j < ROW; j++) for (let i = 0; i < ROW; i++) {
    const x = i * CELL - WORLD, z = j * CELL - WORLD, k = j * ROW + i, wet = lakeE(x, z) < 1.7 ? 0 : 1; if (!wet) continue; let h = HM[k];
    if (Math.abs(x - LND.red.x) < 4600 && Math.abs(z - LND.red.z) < 6400) { // فلات دو پله دارد
      const r = landR(LND.red, x, z, .42), up = .58 * smooth(1, .93, r) + .42 * smooth(.84, .775, r); if (up > 0) {
        const top = 330 * up + h * (1 - .6 * up) + fbm(x / 420, z / 420 + 7, 3) * 34 * up, low = h * .3 + 6, D = Math.min(canyonD(x, z), sideD(x, z) * 1.25), w = .50 * smooth(105, 205, D) + .14 * smooth(205, 330, D) + .36 * smooth(330, 420, D); h = lerp(Math.min(low, top), top, w); }
    }
    const q = saltK(x, z) > 0 || landR(LND.salt, x, z, .34) < 1.6 ? smooth(1.55, 1, landR(LND.salt, x, z, .34)) : 0; if (q > 0) h = lerp(h, sy, q);
    const l = kalK(x, z); if (l > 0) { const u = x * cw + z * sw, v = -x * sw + z * cw, f = v / 440 + fbm(u / 1500 + 3, v / 1500, 2) * 1.5, id = Math.floor(f), t = 1 - Math.abs((f - id) * 2 - 1), br = vnoise(u / 620 + id * 7.3, id * 3.1); h = h * (1 - .5 * l) + l * 125 * smooth(.28, .72, t) * smooth(.30, .46, br) * (.55 + .6 * vnoise(u / 1300 + id, id)); }
    HM[k] = h;
  }
}
// رنگ رأس زمین
function landTint(c, x, z) { let k = smooth(1.34, .97, landR(LND.red, x, z, .42)); if (k > 0) c = V.lerp(c, [.60, .395, .275], k); k = kalK(x, z); if (k > 0) c = V.lerp(c, [.70, .485, .345], k * .9); k = saltK(x, z); if (k > 0) c = V.lerp(c, [.84, .84, .83], k); return c; }
const LAND_GLSL = `
float vorE(vec2 p){vec2 g=floor(p),f=p-g;float a=9.,b=9.;for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 o=vec2(i,j),q=o+vec2(h2(g+o+3.7),h2(g+o+17.3))*.86-f;float l=dot(q,q);if(l<a){b=a;a=l;}else b=min(b,l);}return sqrt(b)-sqrt(a);}
// لایه‌های رنگی سنگ رسوبی
vec3 band(vec3 p){float y=p.y+16.*ns(p.xz*.0035)+4.*ns(p.xz*.027),a=ns(vec2(y*.042,3.)),b=ns(vec2(y*.15,9.5));vec3 k=mix(vec3(.575,.31,.205),vec3(.69,.455,.315),smoothstep(.30,.66,a));float s=.25+.75*smoothstep(.30,.70,ns(p.xz*.0016+p.y*.002));k=mix(k,vec3(.79,.64,.49),smoothstep(.56,.74,b)*.72*s);return mix(k,vec3(.43,.235,.17),smoothstep(.40,.25,b)*.62*s);}
`;
// گرد و خاکی که جت پایین‌پرواز از زمین بلند می‌کند
function rooster(c, dt) {
  if (!c.spec || c.unit || c.speed < 90) return; const x = c.pos[0], z = c.pos[2], h = c.pos[1] - groundAt(x, z); if (h > 62 || h < 0 || onWater(x, z)) return; const k = 1 - h / 62; if (Math.random() > dt * 75 * k) return;
  const col = saltK(x, z) > .4 ? [.86, .85, .83] : redK(x, z) > .4 ? [.68, .43, .30] : [.74, .62, .47], b = V.add(c.pos, c.ax.f, -c.spec.rad * rnd(1.5, 3)), q = [b[0] + c.ax.r[0] * rnd(-1, 1) * c.spec.rad * .7, 0, b[2] + c.ax.r[2] * rnd(-1, 1) * c.spec.rad * .7]; q[1] = groundAt(q[0], q[2]) + 1.5;
  puff(q, V.add(V.mul(c.vel, .10), [rnd(-6, 6), rnd(4, 13), rnd(-6, 6)]), rnd(1.4, 2.8), 5, rnd(22, 38), col, { a: .07 + .17 * k, g: 2.5, drag: 1.1 });
}
{ const W1_ = wake; wake = (c, dt) => { W1_(c, dt); rooster(c, dt); }; }
// فلات، دره، نمک و کلوت روی نقشهٔ کوچک
function drawLands(mx, my, sc) {
  if (!LND) return; if (!LND.map) { const ring = c => Array.from({ length: 28 }, (_, i) => { const a = i / 28 * 6.2832, k = clamp(1 - (landR(c, c.x + Math.cos(a) * c.rx, c.z + Math.sin(a) * c.rz, .4) - 1), .5, 1.5); return [c.x + Math.cos(a) * c.rx * k, c.z + Math.sin(a) * c.rz * k]; }); LND.map = [['rgba(176,88,58,.50)', ring(LND.red)], ['rgba(235,235,228,.50)', ring(LND.salt)], ['rgba(188,120,80,.40)', ring(LND.kal)]]; LND.way = Array.from({ length: 34 }, (_, i) => { const z = LND.red.z + (i / 33 * 2 - 1) * LND.red.rz; return [canyonX(z), z]; }).filter(p => redK(...p) > 0); }
  const cs = Math.cos(P.yaw), sn = Math.sin(P.yaw), to = p => { const dx = p[0] - P.pos[0], dz = p[1] - P.pos[2]; X.lineTo(mx + (dx * cs - dz * sn) * sc, my + (dx * sn + dz * cs) * sc); };
  for (const [c, L] of LND.map) { X.fillStyle = c; X.beginPath(); L.forEach(to); X.fill(); } X.strokeStyle = 'rgba(48,24,18,.85)'; X.lineWidth = 2; X.beginPath(); LND.way.forEach(to); X.stroke(); X.lineWidth = 1;
}
