'use strict';
/* کنترل. سه حالت:
   aim  ماوس جهت را نشان می‌دهد و هواپیما خودش غلت می‌زند و می‌پیچد (سبک وارتاندر)
   keys کیبورد ساده: چپ و راست یعنی پیچیدن، نه غلت؛ رها کنی صاف می‌شود
   real دستهٔ واقعی: غلت و جی دستی */
const AIM = { yaw: 0, pitch: 0, look: null, zoom: false, free: false, locked: false, seat: 9, ex: 0, ey: 0, pull: 0, hold: 0, f: [0, 0, -1], u: [0, 1, 0], sway: [0, 0, 0], v0: null, idle: 9, over: false, track: false, full: -9e9 };
const dirOf = (y, p) => [-Math.sin(y) * Math.cos(p), Math.sin(p), -Math.cos(y) * Math.cos(p)];
const aimDir = () => mouseAim() ? AIM.f : dirOf(AIM.yaw, AIM.pitch), tracking = () => AIM.track && P.target && !P.unit, viewDir = () => tracking() ? V.norm(V.sub(P.target.pos, P.pos)) : AIM.free && AIM.look ? dirOf(AIM.look.yaw, AIM.look.pitch) : aimDir();
const easyCtl = () => G.ctl !== 'real', mouseAim = () => G.ctl === 'aim' && P && !P.unit;
function setAim(f) { AIM.yaw = Math.atan2(-f[0], -f[2]); AIM.pitch = Math.asin(clamp(f[1], -1, 1)); AIM.f = V.norm(f); AIM.u = lookAxes(AIM.f).u; AIM.over = AIM.free = false; }
// نشانه در قاب خود دوربین می‌چرخد، پس می‌تواند از بالای سر رد شود (لوپ)؛ بعد افق آرام دوباره صاف می‌شود
function turnAim(dx, dy) {
  const r = V.cross(AIM.f, AIM.u); let f = V.norm(V.add(V.add(AIM.f, r, Math.tan(dx)), AIM.u, -Math.tan(dy))), n = P.ax.f, c = V.dot(f, n);
  if (c < -.8 && c < V.dot(AIM.f, n)) return; if (Math.abs(dx) + Math.abs(dy) > .001) AIM.idle = 0; // نشانه بیش از ۱۴۰ درجه از دماغه جلو نمی‌افتد تا مسیر لوپ گم نشود
  AIM.u = V.norm(V.sub(AIM.u, V.mul(f, V.dot(AIM.u, f)))); AIM.f = f; if (AIM.u[1] < -.15) AIM.over = true;
}
function levelAim(dt) {
  const f = AIM.f, h = Math.hypot(f[0], f[2]); AIM.idle += dt; if (V.dot(f, P.ax.f) > .5 && AIM.u[1] > 0) AIM.over = false; if (h > .12 && (AIM.u[1] > .35 || AIM.idle > .5)) { const x = lookAxes(f), a = Math.atan2(V.dot(AIM.u, x.r), V.dot(AIM.u, x.u)), w = clamp(-a * 3, -2.4, 2.4) * h * dt, r = V.cross(f, AIM.u); AIM.u = V.norm(V.add(V.mul(AIM.u, Math.cos(w)), r, Math.sin(w))); }
  AIM.yaw = Math.atan2(-f[0], -f[2]); AIM.pitch = Math.asin(clamp(f[1], -1, 1));
}
// نگاه آزاد: دوربین دور جت می‌چرخد و جت مسیرش را ادامه می‌دهد. زاویه نسبت به سمت جت است، پس در پیچ هم جا نمی‌ماند
const freeLook = on => { on = !!on && !!P && !P.unit && !P.dead; if (on && !AIM.free) { AIM.look = { yaw: Math.atan2(-camF[0], -camF[2]), pitch: Math.asin(clamp(camF[1], -1, 1)), py: P.yaw, z: .8 }; AIM.stay = false; } AIM.free = on; if (!on) AIM.stay = false; };
function lookKey(down) { // زدن کوتاه C دوربین را آزاد نگه می‌دارد؛ نگه داشتن فقط تا رها شدن کلید
  const now = performance.now(); if (down) { AIM.tc = now; AIM.was = AIM.free && AIM.stay; if (!AIM.free) freeLook(true); return; }
  if (!AIM.free) return; if (AIM.was || now - AIM.tc > 280) return freeLook(false); AIM.stay = true; say('دوربین آزاد: ماوس می‌چرخاند، چرخ ماوس دور و نزدیک می‌کند. C: برگشت');
}
function orbitCamera(p, dt, cockpit) {
  const q = AIM.look, dy = wrap(P.yaw - q.py); q.py = P.yaw; if (Math.abs(dy) < .3) q.yaw = wrap(q.yaw + dy); q.zz = lerp(q.zz || 1, q.z, 1 - Math.exp(-dt * 8));
  camF = V.norm(V.lerp(camF, dirOf(q.yaw, q.pitch), 1 - Math.exp(-dt * 22))); if (Math.abs(camF[1]) > .985) camF = V.norm([camF[0] * 2, camF[1], camF[2] * 2]); camU = [0, 1, 0]; camU = V.norm(V.sub(camU, V.mul(camF, camF[1])));
  camP = cockpit ? V.add(V.add(P.pos, P.ax.f, noseZ(p.id)), P.ax.u, p.uav ? -.5 : 1.2) : V.add(V.add(P.pos, camF, -p.cam * 1.05 * q.zz), camU, p.cam * .08);
}
// تمام‌صفحه؛ آن‌وقت برنامه کلیدهایی مثل Ctrl+W را به بازی می‌دهد و پنجره را نمی‌بندد
function goFull() {
  AIM.wait = true; lockMouse(true); // اول قفل ماوس، چون تمام‌صفحه اجازهٔ کلیک را مصرف می‌کند
  const d = document.documentElement; if (document.fullscreenElement || !d.requestFullscreen) return; AIM.full = performance.now();
  d.requestFullscreen({ navigationUI: 'hide' }).then(() => navigator.keyboard && navigator.keyboard.lock && navigator.keyboard.lock(['KeyW', 'KeyA', 'KeyS', 'KeyD', 'KeyQ', 'KeyE', 'KeyR', 'KeyT', 'KeyN', 'KeyF', 'KeyH', 'KeyG', 'KeyX', 'KeyC', 'KeyV', 'KeyB', 'KeyM', 'KeyZ', 'Space', 'AltLeft', 'ControlLeft', 'ShiftLeft', 'Tab', 'CapsLock'])).catch(() => { });
}
function lockMouse(on) {
  if (!on) { AIM.locked = false; AIM.zoom = AIM.free = AIM.track = false; if (document.pointerLockElement) document.exitPointerLock(); return; }
  if (G.ctl !== 'aim' && !G.pilot || document.pointerLockElement) return; try { const r = $('gl').requestPointerLock(); if (r && r.catch) r.catch(() => { }); } catch { }
}
// فقط برای برگشت خودکار از لبهٔ نقشه؛ در پرواز عادی هیچ‌وقت فرمان را از بازیکن نمی‌گیرد. اگر با پیچ شش جی هم به زمین می‌رسیم، دماغه را زودتر بالا می‌کشد
function groundHelp(d, dt) {
  const v = P.vel, V1 = P.speed, h = Math.hypot(v[0], v[2]) || 1, g = Math.asin(clamp(v[1] / V1, -1, 1)), heavy = P.spec.heavy, n = clamp(Math.min(AERO[P.spec.id].n * .8, 6), 1.8, 6), R0 = V1 * V1 / (GR * (n - 1));
  const lose = g < 0 ? R0 * (1 - Math.cos(g)) + V1 * -Math.sin(g) * .7 : 0, dp = Math.asin(clamp(d[1], -1, 1)); let need = -9, hard = false;
  const W2 = P.pos, w = (P.ax.u[0] * -v[2] + P.ax.u[2] * v[0]) / h * P.n * GR / V1, R = Math.abs(w) > .02 ? h / w : 0; // مسیر پیچ هم بررسی می‌شود، نه فقط خط راست
  for (const s of heavy ? [.5, 1.5, 3, 5, 8, 12, 16] : [.3, 1, 1.9, 3, 4.5, 6.5]) { // شیب لازم برای رد شدن از زمین جلو، با کسر مسافتی که خود بالا کشیدن می‌برد
    const run = h * s, fw = R ? R * Math.sin(w * s) / h : s, sd = R ? R * (1 - Math.cos(w * s)) / h : 0, G1 = Math.max(groundAt(W2[0] + v[0] * s, W2[2] + v[2] * s), Math.abs(w * s) < 2.6 ? groundAt(W2[0] + v[0] * fw - v[2] * sd, W2[2] + v[2] * fw + v[0] * sd) : -99), gap = G1 + 45 - W2[1], eff = Math.max(run - R0 * .35, run * .4); if (s < 1.2 ? gap + lose > 0 : gap + (s < 4 ? lose : 0) > run * Math.max(0, Math.sin(g))) { const a = Math.atan2(Math.max(gap, 0) + 25, eff); if (a > need) need = a; if (gap > 0 && a > g + .03 || s < 2 && gap + lose > 0) hard = true; }
  }
  AIM.hold = hard ? .7 : Math.max(0, AIM.hold - dt); if (AIM.hold > 0) { hard = true; need = AIM.need = Math.max(need, .12, (AIM.need || 0) - .35 * dt); } else AIM.need = 0;
  const act = need > -9 && (dp < need || hard); AIM.pull = act ? .4 : Math.max(0, AIM.pull - dt); if (!act) return d;
  return dirOf(hard || Math.hypot(d[0], d[2]) < .1 ? P.yaw : Math.atan2(-d[0], -d[2]), Math.max(Math.min(dp, 1), Math.min(need, 1.1))); // تا خطر هست صاف بالا می‌کشد و پیچ را نگه می‌دارد
}
function controls(dt = 0) {
  const k = IN.keys, on = (...a) => a.some(c => k.has(c)) ? 1 : 0;
  const roll = on('KeyD', 'ArrowRight') - on('KeyA', 'ArrowLeft'), pitch = (on('KeyS', 'ArrowDown') - on('KeyW', 'ArrowUp')) * (G.invert ? -1 : 1), yaw = on('KeyE') - on('KeyQ');
  const o = { roll, pitch, yaw, thr: on('ShiftLeft', 'ShiftRight') - on('ControlLeft', 'ControlRight', G.ctl === 'aim' ? '' : 'KeyZ'), gun: (G.ctl !== 'aim' && on('Space')) || IN.gun };
  if (P.unit || G.ctl === 'real') return o; let d;
  if (G.ctl === 'aim') {
    if (!AIM.locked && !AIM.free) { const e = v => Math.abs(v) > .88 ? Math.sign(v) * (Math.abs(v) - .88) * 9 : 0; turnAim(e(AIM.ex) * dt, e(AIM.ey) * dt); } // بدون قفل ماوس، لبهٔ صفحه نما را می‌چرخاند
    levelAim(dt); o.mr = roll; o.mp = pitch; d = aimDir(); // هر کلید فقط محور خودش را دستی می‌کند؛ بقیه را کمک‌خلبان نگه می‌دارد
  } else {
    const p0 = P.pitch, turning = roll || yaw; if (turning) AIM.yaw = P.yaw - (roll || yaw * .35) * .95; else if (AIM.t) AIM.yaw = P.yaw - AIM.t * .12; AIM.t = turning;
    if (pitch) AIM.pitch = clamp(AIM.pitch + pitch * 1.5 * dt, Math.max(p0 - .6, -1.2), Math.min(p0 + .6, 1.2)); else { if (AIM.p) AIM.pitch = p0 + clamp(AIM.pitch - p0, -.1, .1); if (Math.abs(AIM.pitch) < .08) AIM.pitch *= Math.exp(-dt * 2); } AIM.p = pitch; o.yaw = 0; d = aimDir();
  }
  o.roll = o.pitch = 0; o.easy = true; o.dir = d; return o;
}
// هشدار زمین: مسیر چند ثانیهٔ بعد را نگاه می‌کند و فقط خبر می‌دهد
function groundWarn() {
  if (P.unit || P.dead) return false; const v = P.vel, p = P.pos, lift = Math.max(P.w ? P.w.u[1] : 0, 0) * (P.n || 1) * GR - GR;
  for (const s of [.7, 1.4, 2.2, 3]) if (p[1] + v[1] * s + lift * s * s / 2 < groundAt(p[0] + v[0] * s, p[2] + v[2] * s) + 6) return true; return false;
}
// کمک‌خلبان: خطای زاویه را به شتاب جانبی و عمودی تبدیل می‌کند، بال را درست به همان اندازه می‌خواباند و با رسیدن به نشانه صاف می‌شود
function instructor(c, k, w, nMax, rate, hold, dt, a1) {
  let d = k.dir; const dv = c.ad ? V.mul(V.sub(d, c.ad), 1 / Math.max(dt, .001)) : [0, 0, 0], dl = V.len(dv); c.ad = d; c.aw = V.lerp(c.aw || [0, 0, 0], dl > .6 ? V.mul(dv, .6 / dl) : dv, 1 - Math.exp(-dt * 7)); // سرعت چرخش نشانه، تا دماغه پشت هدفِ متحرک جا نماند
  const { f, r, u } = w, hl = V.len(hold), hU = hl > .1 ? V.mul(hold, 1 / hl) : u;
  d = V.norm(V.sub(d, V.mul(hU, a1 * hl))); // دماغه در پرواز صاف به اندازهٔ زاویهٔ حمله بالاتر از مسیر است
  let cs = clamp(V.dot(d, f), -1, 1), th = Math.acos(cs); if (th > 1.9 && !AIM.over && Math.abs(d[1]) < .5 && Math.abs(f[1]) < .8) { d = dirOf(c.yaw + (Math.sign(wrap(Math.atan2(-d[0], -d[2]) - c.yaw)) || 1) * 1.3, Math.asin(d[1])); cs = V.dot(d, f); th = Math.acos(clamp(cs, -1, 1)); }
  let s = V.sub(d, V.mul(f, cs)); s = V.len(s) < 1e-5 ? [0, 0, 0] : V.norm(s);
  const cap = nMax * .97, near = smooth(.5, .1, th), want = Math.min(th * 3, Math.sqrt(th) * 1.75), lead = V.mul(V.sub(c.aw, V.mul(f, V.dot(c.aw, f))), c.speed * .85 * smooth(.6, .25, th)), a = V.add(V.add(V.mul(s, Math.min(c.speed * want, cap * GR)), hold, GR), lead);
  // برای خطای کم، سقف زاویهٔ بال کوچک است و سکان کمک می‌کند
  const hR = V.cross(f, hU), lat = V.dot(a, hR), ver = V.dot(a, hU), lim = .10 + th * 8, flat = Math.max(ver, GR * .8), bk = clamp(Math.atan2(lat, flat), -lim, lim);
  const aS = V.add(V.mul(hU, Math.cos(bk)), hR, Math.sin(bk)), aB = near > 0 ? V.norm(V.add(V.mul(V.norm(a), 1 - near), aS, near)) : a, er = Math.atan2(V.dot(aB, r), V.dot(aB, u));
  // غلت را به‌موقع ترمز می‌کند تا با وجود لختی بدنه از زاویهٔ هدف رد نشود
  const J = rollLag(c) * rate * .8, rr = Math.sign(er) * Math.min(Math.abs(er) * Math.min(5.5, rollLag(c) * .5), Math.sqrt(2 * Math.abs(er) * J)); c.rc = k.mr ? k.mr * rate : clamp(rr, -rate, rate);
  let n = clamp(V.dot(a, u) / GR, th < .55 ? -Math.min(2.2, nMax * .4) : 0, cap); if (k.mp) n = k.mp > 0 ? cap : -Math.min(2.6, nMax * .4);
  return { n, roll: c.rc, yaw: clamp(V.dot(s, r) * th * 26, -1, 1) * smooth(.4, .1, th) };
}
function onMouseMove(e) {
  AIM.ex = e.clientX / W0 * 2 - 1; AIM.ey = e.clientY / H0 * 2 - 1; if (G.pilot && G.mode === 'fly') { const s = .0021 * (G.sens || 1); return pilotLook(clamp(e.movementX || 0, -220, 220) * s, clamp(e.movementY || 0, -220, 220) * s); } if (G.mode === 'fly' && inCab()) return cabMove(e); if (G.mode !== 'fly' || !P) return; if (G.ctl !== 'aim' && !AIM.free) { if (!e.buttons || P.unit || Math.hypot(e.movementX, e.movementY) < 1) return; freeLook(true); AIM.drag = true; }
  const s = .0021 * (G.sens || 1) * Math.min(1, fov / 1.02), dx = clamp(e.movementX || 0, -220, 220) * s, dy = clamp(e.movementY || 0, -220, 220) * s;
  if (!AIM.free && !P.unit) return turnAim(dx, dy); const q = AIM.free ? AIM.look : AIM; q.yaw = wrap(q.yaw - dx); q.pitch = clamp(q.pitch - dy, P.unit ? -.03 : -1.4, 1.4); if (P.unit && (dx || dy)) AIM.seat = 0;
}
function onMouseDown(e) {
  if (G.mode === 'cine') return endCine(); if (G.mode === 'kill') return killCut(); if (G.pilot && G.mode === 'fly') { e.preventDefault(); if (document.pointerLockElement) { if (G.pilot.dr) G.pilot.dr.boom = true; else if (G.pilot.u) unitClick(e.button); } return lockMouse(true); } if (G.mode === 'fly' && inCab()) { e.preventDefault(); if (!document.pointerLockElement) cabMove(e); if (e.button === 2) AIM.zoom = true; else if (!e.button) cabClick(); return; } if (G.mode !== 'fly' || G.ctl !== 'aim') return; e.preventDefault(); lockMouse(true);
  if (e.button === 0) IN.gun = true; else if (e.button === 2) AIM.zoom = true; else if (e.button === 1) lockTarget(); else dropFlares();
}
function onMouseUp(e) { if (AIM.drag && !e.buttons) { AIM.drag = false; if (!AIM.stay && !IN.keys.has('KeyC')) freeLook(false); } if (e.button === 0) IN.gun = false; else if (e.button === 2) AIM.zoom = false; }
function onLockChange() {
  if (document.pointerLockElement) { AIM.locked = true; if (!AIM.wait && !['fly', 'cine', 'kill'].includes(G.mode)) lockMouse(false); return; }
  if (!AIM.locked) return; AIM.locked = false; IN.gun = false; if (performance.now() - AIM.full < 1500 && document.hasFocus()) { setTimeout(() => { if (['fly', 'cine', 'kill'].includes(G.mode)) lockMouse(true); }, 300); return; } // رفتن به تمام‌صفحه قفل ماوس را یک لحظه می‌اندازد
  if (G.mode === 'cine') endCine(); else { if (G.mode === 'kill') endKill(); if (G.mode === 'fly') pause(); } // Esc در حالت قفل فقط همین رویداد را می‌دهد
}
function sensitivity(d) { G.sens = clamp(Math.round(((G.sens || 1) + d) * 10) / 10, .3, 3); saveOpts(); say(`حساسیت ماوس: ${fa(G.sens * 100)}٪`); }
// دوربین سبک وارتاندر: به جایی نگاه می‌کند که ماوس نشان می‌دهد، افق همیشه صاف
function aimCamera(p, dt, cockpit) {
  let d = viewDir(), fr = tracking(), up = fr ? [0, 1, 0] : AIM.u; if (WEAPONS[P.weapon].fall && !fr) d = V.norm(V.add(d, up, -.24)); const k = 1 - Math.exp(-dt * (tracking() ? 9 : 16)); camF = V.norm(V.lerp(camF, d, k)); if (fr && Math.abs(camF[1]) > .985) camF = V.norm([camF[0] * 2, camF[1], camF[2] * 2]);
  camU = V.lerp(camU, up, k); camU = V.norm(V.sub(camU, V.mul(camF, V.dot(camU, camF))));
  // جابه‌جایی نرم جت در قاب هنگام پیچ؛ از خود جی حساب می‌شود، نه از اختلاف فریم‌ها، پس نمی‌لرزد
  AIM.g = lerp(AIM.g || 0, clamp((P.n || 1) - 1, -3, 8), 1 - Math.exp(-dt * 2)); AIM.sway = V.lerp(AIM.sway, V.mul(P.ax.u, -AIM.g * p.cam * .011), 1 - Math.exp(-dt * 2.5));
  AIM.ab = lerp(AIM.ab || 0, abOf(P), 1 - Math.exp(-dt * 2.2)); // با روشن شدن پس‌سوز جت از دوربین جلو می‌زند و شعله در قاب می‌آید
  camP = cockpit ? V.add(V.add(P.pos, P.ax.f, noseZ(p.id)), P.ax.u, p.uav ? -.5 : 1.2) : V.add(V.add(V.add(P.pos, camF, -p.cam * (1.05 + .16 * AIM.ab + (P.speed / p.vmax - .7) * .3)), camU, p.cam * .3), AIM.sway);
}
const noseZ = id => P && P.spec.id === id && P.spec.nose ? P.spec.nose : id === 'b1' ? 23 : id === 'b2' ? 11 : id === 'f111' ? 12 : 8.5; // دوربین دماغه
function drawAim(w, h) {
  const q = project(V.add(camP, aimDir(), 9000), w, h), n = project(V.add(P.pos, P.ax.f, 1500), w, h);
  if (n.front) { X.strokeStyle = C.good; X.lineWidth = 2; line(n.x - 14, n.y, n.x - 5, n.y); line(n.x + 5, n.y, n.x + 14, n.y); line(n.x, n.y - 14, n.x, n.y - 5); line(n.x, n.y + 5, n.x, n.y + 14); }
  if (q.front && mouseAim()) { X.strokeStyle = 'rgba(0,0,0,.45)'; X.lineWidth = 4; X.beginPath(); X.arc(q.x, q.y, 22, 0, 7); X.stroke(); X.strokeStyle = C.ink; X.lineWidth = 2; X.beginPath(); X.arc(q.x, q.y, 22, 0, 7); X.stroke(); X.fillStyle = C.ink; X.fillRect(q.x - 1.5, q.y - 1.5, 3, 3); }
  X.lineWidth = 1.6;
  if (G.t < 14 && !P.unit && !(G.warn < 1e9)) { const L = G.ctl === 'aim' ? ['ماوس: هواپیما دنبال دایره می‌رود', (P.load.gun ? 'کلیک چپ: توپ   |   ' : '') + 'Space: موشک یا بمب   |   X: قفل هدف   |   B: فلر   |   Shift و Ctrl: گاز'] : ['A و D: پیچیدن   |   W و S: پایین و بالا', 'Space: مسلسل   |   F: موشک یا بمب   |   Shift و Z: گاز']; X.globalAlpha = Math.min(1, 14 - G.t); L.forEach((t, i) => txt(t, w / 2, h * .2 + i * 24, 15, C.ink, 'center', 700)); X.globalAlpha = 1; }
}
