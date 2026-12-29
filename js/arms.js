'use strict';
/* زرادخانهٔ جت‌ها: مدل‌های موشک، راکت و بمب، جای نصبشان زیر بال، نوار انتخاب سلاح با Caps Lock و نشانهٔ بمب و راکت بدون هدایت.
   عددها بازی‌گونه‌اند. per چند تا در هر پایهٔ نصب، seek ضریب دید جست‌وجوگر، fl ضریب فریب خوردن از فلر، glide کسری از گرانش که بمب بال‌دار حس می‌کند،
   dumb بدون هدایت، hold با نگه داشتن کلید پشت سر هم رها می‌شود، cr/ex/bl اندازهٔ گودال، انفجار و شعاع آسیب. */
const GND = ['bld', 'radar', 'sam', 'aaa'];
Object.assign(WEAPONS.aam, { name: 'AIM-120', d: 'راداری فعال' }); Object.assign(WEAPONS.sar, { name: 'AIM-7', d: 'راداری نیمه‌فعال' }); Object.assign(WEAPONS.ir, { name: 'AIM-9M', d: 'حرارتی' }); Object.assign(WEAPONS.lrm, { name: 'AIM-54', d: 'راداری دوربرد', long: true });
Object.assign(WEAPONS.agm, { name: 'AGM-65', d: 'هوا به زمین', cr: 11, ex: 34, bl: 24 }); Object.assign(WEAPONS.arm, { name: 'AGM-88', d: 'ضدرادار', cr: 11, ex: 34, bl: 24 });
Object.assign(WEAPONS.bomb, { name: 'GBU-31', d: 'بمب هدایت‌شونده ۹۰۰ کیلویی', m: 910, cr: 17, ex: 48, bl: 60 }); Object.assign(WEAPONS.bunker, { name: 'GBU-57', d: 'سنگرشکن', m: 2100, cr: 26, ex: 85, bl: 45 });
Object.assign(WEAPONS, {
  ir9x: { name: 'AIM-9X', d: 'حرارتی، زاویهٔ باز', guid: 'ir', cone: 1.25, lock: .5, kinds: ['air'], seek: 1.2, fl: .5 },
  irp: { name: 'AIM-9P', d: 'حرارتی قدیمی', guid: 'ir', cone: .55, lock: .9, kinds: ['air'], seek: .85, fl: 1.25 },
  r73: { name: 'R-73', d: 'حرارتی، زاویهٔ باز', guid: 'ir', cone: 1.1, lock: .6, kinds: ['air'], fl: .8 },
  r60: { name: 'R-60', d: 'حرارتی سبک', guid: 'ir', cone: .6, lock: .5, kinds: ['air'], seek: .75, fl: 1.2 },
  r27t: { name: 'R-27T', d: 'حرارتی دوربرد', guid: 'ir', cone: .9, lock: .9, kinds: ['air'], seek: 1.4, fl: 1 },
  magic: { name: 'R.550 Magic', d: 'حرارتی', guid: 'ir', cone: .8, lock: .6, kinds: ['air'], fl: .9 },
  r27r: { name: 'R-27R', d: 'راداری نیمه‌فعال', guid: 'sarh', cone: 1.05, lock: 1.8, kinds: ['air'] },
  s530: { name: 'Super 530F', d: 'راداری نیمه‌فعال', guid: 'sarh', cone: 1, lock: 1.9, kinds: ['air'] },
  r77: { name: 'R-77', d: 'راداری فعال', guid: 'arh', cone: 1.1, lock: 1.5, kinds: ['air'] },
  mica: { name: 'MICA', d: 'راداری فعال', guid: 'arh', cone: 1.1, lock: 1.3, kinds: ['air'] },
  jsow: { name: 'AGM-154', d: 'بمب بال‌دار دورایستا', kinds: GND, fall: true, glide: .16, dmg: 130, m: 480, cr: 13, ex: 40, bl: 36 },
  sdb: { name: 'GBU-39', d: 'بمب بال‌دار کوچک', kinds: GND, fall: true, glide: .24, dmg: 75, m: 130, cr: 8, ex: 24, bl: 20 },
  gbu12: { name: 'GBU-12', d: 'بمب لیزری ۲۳۰ کیلویی', kinds: GND, fall: true, dmg: 105, m: 277, cr: 11, ex: 34, bl: 34 },
  mk82: { name: 'Mk 82', d: 'بمب آزاد ۲۳۰ کیلویی', kinds: GND, fall: true, dumb: true, hold: true, cd: .16, dmg: 95, m: 230, cr: 11, ex: 34, bl: 38 },
  cbu: { name: 'CBU-87', d: 'بمب خوشه‌ای آزاد', kinds: GND, fall: true, dumb: true, cd: .5, dmg: 60, m: 430, cr: 5, ex: 12, bl: 20, split: 18 },
  sub: { name: 'بمبک خوشه‌ای', kinds: GND, fall: true, dumb: true, dmg: 26, m: 2, cr: 2.5, ex: 9, bl: 17 },
  hydra: { name: 'Hydra 70', d: 'راکت بدون هدایت', guid: 'none', kinds: GND, rocket: true, dumb: true, hold: true, cd: .11, per: 19, dmg: 15, cr: 3, ex: 11, bl: 13 },
});
Object.assign(MISSILE, {
  ir9x: { m: 85, mp: 27, burn: 5, isp: 240, d: .127, cd: .50, n: 52, R: 8, dmg: 100, gl: .7, tvc: 12 }, irp: { m: 82, mp: 25, burn: 3.6, isp: 230, d: .127, cd: .64, n: 27, R: 6, dmg: 90, gl: 1.5 },
  r73: { m: 105, mp: 33, burn: 4.5, isp: 235, d: .17, cd: .5, n: 46, R: 8, dmg: 100, gl: .9, tvc: 10 }, r60: { m: 44, mp: 13, burn: 3, isp: 230, d: .12, cd: .6, n: 34, R: 5, dmg: 65, gl: 1.1 },
  r27t: { m: 245, mp: 75, burn: 7, isp: 238, d: .23, cd: .46, n: 25, R: 11, dmg: 125, gl: 1.2 }, magic: { m: 89, mp: 26, burn: 3.4, isp: 235, d: .157, cd: .55, n: 42, R: 7, dmg: 95, gl: 1 },
  r27r: { m: 253, mp: 78, burn: 7.5, isp: 240, d: .23, cd: .47, n: 27, R: 12, dmg: 130, gl: 4.5 }, s530: { m: 250, mp: 82, burn: 8, isp: 240, d: .263, cd: .42, n: 24, R: 12, dmg: 130, gl: 5 },
  r77: { m: 175, mp: 56, burn: 6.5, isp: 240, d: .20, cd: .48, n: 40, R: 10, dmg: 125, gl: 2.6, seeker: 'seeker' }, mica: { m: 112, mp: 38, burn: 5.5, isp: 240, d: .16, cd: .46, n: 44, R: 9, dmg: 105, gl: 2.2, tvc: 8, seeker: 'seeker' },
  hydra: { m: 10.4, mp: 3.4, burn: 1.1, isp: 225, d: .07, cd: .5, n: 0, R: 0, dmg: 15 },
});
// بار هر جت و جای نصب: [فاصله از محور، ارتفاع، z] برای یک طرف؛ طرف دیگر آینهٔ آن است
const LOADOUT = {
  f16: [{ gun: 511, aam: 2, ir: 2, arm: 2, gbu12: 2 }, { aam: [[4.98, .13, 2.0]], ir: [[4.3, -.36, 2.0]], arm: [[3.6, -.52, 1.9]], gbu12: [[2.75, -.56, 1.7]] }],
  f22: [{ gun: 480, aam: 6, ir9x: 2, sdb: 4, bomb: 2 }], f35: [{ gun: 181, aam: 4, ir9x: 2, agm: 4, sdb: 4, jsow: 2 }], b2: [{ bunker: 4, bomb: 8, jsow: 4, mk82: 16 }], f117: [{ bomb: 2, gbu12: 2 }], b1: [{ bomb: 8, jsow: 4, cbu: 4, mk82: 24 }],
  f15: [{ gun: 500, aam: 4, ir9x: 2, bomb: 2, gbu12: 2, sdb: 4 }, { ir9x: [[3.62, -.32, 1.5]], aam: [[2.58, -.32, 1.5], [1.35, -.92, -1.2]], bomb: [[2.05, -.92, 2.5]], gbu12: [[2.05, -.88, -.9]], sdb: [[2.98, -.60, 1.6], [3.24, -.60, 1.6]] }],
  f18: [{ gun: 578, aam: 2, ir9x: 2, arm: 2, agm: 2, gbu12: 2 }, { ir9x: [[5.86, .21, 1.6]], aam: [[1.5, -.66, 1.7]], arm: [[4.15, -.40, 1.6]], agm: [[3.2, -.46, 1.2]], gbu12: [[2.76, -.48, 1.4]] }],
  a10: [{ gun: 1150, agm: 4, hydra: 38, gbu12: 2, cbu: 2, ir: 2 }, { ir: [[5.6, -.62, -.2]], hydra: [[4.6, -.84, -.1]], agm: [[3.40, -.94, -.2], [3.72, -.94, -.2]], gbu12: [[1.95, -1.04, -.1]], cbu: [[1.15, -1.08, -.2]] }],
  f14: [{ gun: 675, lrm: 4, sar: 2, irp: 2 }, { lrm: [[.42, -.5, -.5], [.42, -.5, 3.8]], sar: [[2.75, -.85, .6]], irp: [[2.75, -.55, .6]] }],
  mig29: [{ gun: 150, r27r: 2, r73: 2, r60: 2 }, { r60: [[4.7, -.36, 2.0]], r73: [[3.85, -.44, 1.8]], r27r: [[3, -.54, 1.6]] }],
  su35: [{ gun: 150, r77: 4, r27t: 2, r73: 4 }, { r73: [[6.3, -.3, 2.6], [5.4, -.36, 2.1]], r27t: [[4.3, -.46, 1.5]], r77: [[1.46, -1.42, 1.4], [.4, -.20, .2]] }],
  mirage: [{ gun: 270, s530: 2, magic: 2 }, { magic: [[4.32, .42, 2.0]], s530: [[2.35, -.18, 1.2]] }], m2000: [{ gun: 250, mica: 4, magic: 2 }, { magic: [[3.3, -.68, 2.7]], mica: [[1.9, -.72, 1.6], [.72, -.62, 2.6]] }],
  f4: [{ gun: 640, sar: 4, irp: 4 }, { irp: [[2.75, -1.0, .8], [1.95, -1.0, .8]], sar: [[.52, -.74, -1.4], [.52, -.72, 2.4]] }], f5: [{ gun: 560, irp: 2 }, { irp: [[4.12, -.28, 1.1]] }],
};
for (const p of [...PLANES, ...IRAN]) if (LOADOUT[p.id]) p.load = LOADOUT[p.id][0];
for (const [id, tip] of Object.entries({
  f16: 'سبک و ۹ جی، ولی رادارها از دور می‌بینندش. موشک ضدرادار و بمب لیزری هم دارد.', f35: 'بیشترین تنوع سلاح هوا به زمین: موشک، بمب کوچک و بمب بال‌دار که از دور رها می‌شود.', f15: 'رادار پرتوان، سه جور بمب هدایت‌شونده و موشک کافی برای دفاع از خودش. رادارها خیلی زود می‌بینندش.',
  f18: 'از هر سلاحی دو تا دارد: ضدرادار، هوا به زمین، بمب لیزری، راداری و حرارتی. در سرعت کم خوب می‌پیچد.', a10: 'کند ولی زره‌پوش. توپ ۳۰ میلی‌متری، راکت، بمب خوشه‌ای و موشک هوا به زمین دارد. پایین پرواز کن و از رهگیرها دور بمان.',
  f117: 'رادار پدافند خیلی دیر می‌بیندش. دو بمب سنگین و دو بمب لیزری دارد، ولی نه توپ دارد نه موشک؛ بزن و برو.', b1: 'بمب سنگین، بمب بال‌دار، خوشه‌ای و ۲۴ بمب آزاد. از B-2 تندتر است، ولی رادارها می‌بینندش.',
  su35: 'قوی‌ترین رهگیر این تیم: رادار دوربرد، موشک راداری فعال، حرارتی دوربرد و ۹ جی. حسگر هشدار موشک هم دارد.',
})) PLANES.concat(IRAN).find(p => p.id === id).tip = tip;

// ---------- شکل‌ها ----------
const W_ = [.80, .81, .82], OD = [.31, .34, .26], GY = [.55, .57, .58], YB = [[.17, [.62, .5, .1]]];
const ARM_M = {
  ir9x: { L: 3.02, r: .064, glass: 1, mid: [.12, .06, .12, .05], tail: [.88, .15, .3, .16] }, ir: { L: 3.02, r: .064, glass: 1, mid: [.08, .13, .22, .1], tail: [.82, .24, .5, .34] }, irp: { L: 3.07, r: .064, glass: 1, col: [.88, .88, .85], mid: [.07, .11, .16, .1], tail: [.80, .22, .56, .3] },
  r73: { L: 2.9, r: .085, glass: 1, col: [.84, .85, .84], mid: [.13, .15, .26, .14], tail: [.86, .17, .34, .2] }, r60: { L: 2.09, r: .06, glass: 1, col: [.86, .86, .83], mid: [.10, .08, .14, .08], tail: [.68, .15, .56, .4] }, magic: { L: 2.72, r: .078, glass: 1, col: [.87, .88, .88], mid: [.12, .13, .2, .14], tail: [.80, .22, .46, .24] },
  r27t: { L: 3.8, r: .115, glass: 1, col: W_, mid: [.40, .30, .42, .05], tail: [.88, .22, .36, .2] }, r27r: { L: 4.08, r: .115, col: W_, mid: [.42, .30, .42, .05], tail: [.89, .22, .36, .2] }, s530: { L: 3.54, r: .13, col: [.84, .85, .86], mid: [.46, .14, 1.2, 1.0], tail: [.88, .2, .36, .2] },
  aam: { k: 1 }, sar: { L: 3.66, r: .10, mid: [.42, .34, .46, .36], tail: [.88, .2, .4, .34] }, r77: { L: 3.6, r: .10, col: [.87, .87, .85], mid: [.45, .10, 1.0, .5], tail: [.90, .24, .12, .02] }, mica: { L: 3.1, r: .08, col: [.86, .87, .87], mid: [.40, .08, 1.1, .7], tail: [.88, .16, .3, .16] }, lrm: { L: 3.98, r: .19, col: [.86, .85, .80], mid: [.5, .27, 1.1, .1], tail: [.88, .27, .42, .28] },
  agm: { L: 2.5, r: .152, glass: 1, col: OD, mid: 0, tail: [.42, .20, 1.3, 1.15], bands: YB }, arm: { L: 4.15, r: .127, col: [.86, .86, .84], mid: [.42, .42, .75, .05], tail: [.9, .22, .4, .25] },
  bomb: { L: 3.9, r: .23, col: [.34, .37, .33], nose: [.30, .33, .30], mid: [.35, .06, 1.3, 1.1], tail: [.84, .26, .5, .3], bands: YB }, bunker: { L: 6.2, r: .40, col: [.44, .44, .42], nose: [.40, .40, .38], mid: [.5, .22, .6, .4], tail: [.90, .30, .5, .3], bands: YB },
  gbu12: { L: 3.33, r: .137, glass: 1, col: OD, mid: [.10, .13, .20, .08], tail: [.82, .24, .56, .34], bands: [[.30, [.62, .5, .1]]] }, mk82: { L: 2.21, r: .137, col: OD, nose: [.26, .28, .22], mid: 0, tail: [.76, .11, .5, .3], bands: YB }, cbu: { L: 2.33, r: .198, col: [.62, .64, .62], nose: [.55, .57, .55], mid: 0, tail: [.80, .15, .44, .2], bands: YB },
  sdb: { L: 1.8, r: .095, col: GY, nose: [.45, .47, .48], mid: 0, tail: [.86, .10, .2, .1], bands: YB, wing: [.46, .72, .10, -.01] }, jsow: { L: 4.1, r: .19, col: GY, nose: [.48, .5, .51], mid: 0, tail: [.90, .24, .3, .16], bands: YB, wing: [.48, 1.25, .26, .12] }, hydra: { L: 1.38, r: .035, col: [.42, .44, .38], nose: OD, mid: 0, tail: [.94, .06, .08, .03], bands: [] }, sub: { L: .5, r: .07, col: [.7, .6, .2], mid: 0, tail: 0, bands: [] },
};
function buildArm(k, live) { // live: نسخهٔ در پرواز؛ کمی درشت‌تر، با موتور روشن یا بال باز
  const q = { mid: 0, tail: 0, ...ARM_M[k] }, w = WEAPONS[k], s = live ? k === 'hydra' || k === 'sub' ? 2.2 : w.fall ? 1.25 : 1.5 : 1; if (k === 'aam') { delete q.mid; delete q.tail; } delete q.k; const m = buildRocket({ ...q, k: s, ...(live && !w.fall ? { hot: GLOW } : {}) });
  if (q.wing) { const [t, sp, ch, sw] = q.wing, z = -q.L / 2 + q.L * t, r = q.r * s; for (const e of [1, -1]) if (live) m.foil([[0, 0, z, z + ch * s, .06], [sp * s, 0, z + sw * s + .1, z + sw * s + .1 + ch * .8 * s, .04]], V.mul(q.col, .9), (a, y, b) => [a * e, y + r, b]); else m.beam([e * .05, r + .015, z - .3], [e * .05, r + .015, z + sp * .7], .05, V.mul(q.col, .85)); }
  if (k === 'arm' && !live) m.beam([-.02, .13, -.4], [-.02, .13, .5], .03, GY); return m;
}
function buildPod() { const m = buildRocket({ L: 1.9, r: .20, col: OD, nose: [.24, .26, .2], mid: 0, tail: 0, bands: [] }); m.as(MAT.plain); for (let i = 0; i < 19; i++) { const R = i ? i < 7 ? .07 : .14 : 0, a = i < 7 ? i * 1.047 : i * .5236; m.cyl(Math.cos(a) * R, 0, 0, .001, .001, DARK, .001, 3); m.beam([Math.cos(a) * R, Math.sin(a) * R, -.98 + R * .3], [Math.cos(a) * R, Math.sin(a) * R, -.6], .038, [.05, .05, .05]); } return m; }
function uploadArms() { for (const k in ARM_M) { W.meshes[k] = upload(buildArm(k, true)); W.meshes[k + 'S'] = upload(k === 'hydra' ? buildPod() : buildArm(k)); } }
const slotsOf = id => LOADOUT[id] && LOADOUT[id][1], perOf = k => WEAPONS[k].per || 1, storeN = c => secondary(c).reduce((s, k) => s + Math.ceil(c.load[k] / perOf(k)), 0);
function storeParts(id, load, mat, L) { const S = slotsOf(id); if (S) for (const k in S) { const n = Math.ceil((load[k] || 0) / perOf(k)); S[k].flatMap(([x, y, z]) => [[x, y, z], [-x, y, z]]).slice(0, n).forEach(s => L.push([W.meshes[k + 'S'], M4.mul(mat, M4.basis(s, [1, 0, 0], [0, 1, 0], [0, 0, -1])), 1])); } }

// ---------- انتخاب ----------
const isAir = k => k !== 'gun' && WEAPONS[k].kinds[0] === 'air', airLoad = c => secondary(c).filter(k => isAir(k) && c.load[k] >= 1);
function bestAir(c, l) { // خلبان خودکار: نزدیک حرارتی، دور راداری
  const A = airLoad(c), by = f => A.find(k => f(WEAPONS[k])), ir = by(w => w.guid === 'ir'); if (ir && l < 2800) return ir; const lg = by(w => w.long);
  return lg && l > 5000 && lg || by(w => w.guid === 'arh' && !w.long) || by(w => w.guid === 'sarh') || (l > 1500 && lg) || ir || 'gun';
}
function trimLoad(c) { // مهاجم خودکار با بار کمتر می‌آید تا موج‌ها قابل دفاع بمانند
  let n = c.spec.heavy ? 5 : 4; for (const k of secondary(c)) { if (isAir(k)) continue; if (k === 'bunker') { c.load[k] = D().n > 2 ? 3 : 2; continue; } if (WEAPONS[k].dumb) { c.load[k] = 0; continue; } c.load[k] = Math.min(Math.ceil(c.load[k] / 2), n); n -= c.load[k]; }
}
function cycleWeapon(dir = 1, i) {
  const all = secondary(), s = all.filter(k => P.load[k] >= 1), L = s.length ? s : all; if (!L.length || P.dead) return; const o = P.target, was = P.weapon; let k;
  if (i !== undefined) { k = all[i]; if (!k) return; } else { const j = L.indexOf(was); k = L[j < 0 ? 0 : (j + dir + L.length) % L.length]; }
  G.selT = 2.8; SND.beep(660); if (k === was) return; P.weapon = k; P.lockT = 0; P.inEnv = false; P.dlz = null; P.dlzT = 0; P.why = ''; if (!(o && o.alive && known(o) && WEAPONS[k].kinds.includes(o.kind))) pickTarget();
}
const capsHeld = () => IN.keys.has('CapsLock'), fireHeld = () => G.ctl === 'aim' ? IN.keys.has('Space') : IN.keys.has('KeyF') || IN.keys.has('Enter');

// ---------- راکت و بمب آزاد ----------
function rocketSim(c, dir) { // راکت از همین لحظه کجا می‌خورد
  const s = MISSILE.hydra, dt = .05; let p = V.add(c.pos, c.ax.u, -1), v = V.mul(dir, V.len(c.vel) + 25), t = 0; for (; t < 9; t += dt) { const a = airAt(p[1]), f = V.norm(v), ac = rocketStep(s, s.m - s.mp * Math.min(t / s.burn, 1), dt, a.rho, a.a, V.len(v), t, 0); v = V.add(V.add(v, f, ac * dt), [0, 1, 0], -GR * dt); p = V.add(p, v, dt); if (p[1] <= Math.max(groundAt(p[0], p[2]), 0)) break; } return { p, t, ok: t < 9 };
}
function rocketAim(c, t) { // جهت شلیک؛ اگر هدف نزدیک محل برخورد باشد کمی به سمت آن کمک می‌کند
  const f = c.w ? c.w.f : c.ax.f; let d = f; if (!t || !t.alive) return { d, on: false }; for (let i = 0; i < 4; i++) { const q = rocketSim(c, d); let e = V.sub(t.pos, q.p); const l = Math.max(V.dist(t.pos, c.pos), 100); e = V.sub(e, V.mul(d, V.dot(e, d))); d = V.norm(V.add(d, e, 1 / l)); }
  const a = Math.acos(clamp(V.dot(d, f), -1, 1)), l = V.dist(t.pos, c.pos); return a < (easyCtl() ? .075 : .03) && l < 4200 && rocketSim(c, d).ok ? { d, on: true } : { d: f, on: false };
}
function splitBomb(m) { // پوستهٔ خوشه‌ای باز می‌شود
  const w = WEAPONS[m.type]; puff(m.pos, V.mul(m.vel, .3), .25, 2, 6, [1, .8, .5], { a: .9, fire: 1 }); SND.boom(V.dist(m.pos, camP), 6, { p: m.pos });
  for (let i = 0; i < w.split; i++) { const a = i / w.split * 6.283 * 2.4, r = 6 + 24 * Math.sqrt(i / w.split); shots.push({ ...m, type: 'sub', target: null, pos: m.pos.slice(), vel: V.add(m.vel, [Math.cos(a) * r, rnd(-6, 6), Math.sin(a) * r]), t: 0, dmg: WEAPONS.sub.dmg, life: 20, pp: null, k: null }); }
}
function armsStep(dt) { // هر گام برای جت بازیکن: محل برخورد و رها کردن پشت سر هم
  G.selT = Math.max(0, (G.selT || 0) - dt); if (capsHeld()) G.selT = Math.max(G.selT, .5); const w = WEAPONS[P.weapon]; P.rkt = null;
  if (w.rocket) { P.rktT = (P.rktT || 0) - dt; if (P.rktT <= 0 || !P.rkA) { P.rktT = .05; P.rkA = { ...rocketSim(P, P.w ? P.w.f : P.ax.f), aim: rocketAim(P, P.target) }; } P.rkt = P.rkA; }
  if (w.hold && P.wpCd <= 0 && P.load[P.weapon] >= 1 && P.heldK === P.weapon && fireHeld()) fire(); if (!fireHeld()) P.heldK = null;
}

// ---------- نمایشگر ----------
function armIcon(k, x, y, w, col) { // نیم‌رخ سلاح، دماغه به چپ
  const q = ARM_M[k] || ARM_M.aam, s = w / Math.max(q.L || 3.65, 2.6), L = (q.L || 3.65) * s, r = Math.max((q.r || .09) * s * 1.35, 2.2), x0 = x - L / 2, T = t => x0 + L * t; X.fillStyle = col;
  if (k === 'hydra') { X.beginPath(); X.roundRect(x - w * .3, y - 7, w * .6, 14, 3); X.fill(); X.fillStyle = 'rgba(10,14,20,.75)'; for (const j of [-4, 0, 4]) { X.beginPath(); X.arc(x - w * .3 + 4, y + j, 1.5, 0, 7); X.fill(); } return; }
  X.beginPath(); X.moveTo(T(0), y); X.quadraticCurveTo(T(.04), y - r, T(q.glass ? .10 : .16), y - r); X.lineTo(T(1), y - r); X.lineTo(T(1), y + r); X.lineTo(T(q.glass ? .10 : .16), y + r); X.quadraticCurveTo(T(.04), y + r, T(0), y); X.fill();
  for (const f of [q.mid === undefined ? [.46, .2, .5, .06] : q.mid, q.tail || [.9, .22, .34, .16], q.wing ? [q.wing[0], q.wing[1] * .28, q.wing[2] * 1.6, .1] : 0]) if (f) for (const e of [1, -1]) { const a = T(f[0]), h = Math.min(f[1] * s, 9); X.beginPath(); X.moveTo(a, y + e * r * .8); X.lineTo(Math.min(a + (f[2] - f[3]) * s, T(1.02)), y + e * (r + h)); X.lineTo(Math.min(a + f[2] * s, T(1.02)), y + e * (r + h)); X.lineTo(Math.min(a + f[2] * s, T(1)), y + e * r * .8); X.fill(); }
}
function drawArms(w, h) {
  if (P.dead || P.unit) return; const wp = WEAPONS[P.weapon];
  if (wp.dumb && P.load[P.weapon] >= 1) { // نقطهٔ برخورد
    const at = wp.rocket ? P.rkt && P.rkt.ok && P.rkt.p : P.bomb && P.bomb.hit, t = P.target; if (at) { const q = project(at, w, h), on = wp.rocket ? P.rkt.aim.on : t && P.bomb.off < wp.bl * .8 + Math.max(t.half[0], t.half[2]) && P.bomb.high; if (q.front && q.y < h) { const a = project(P.pos, w, h), c = on ? C.bad : C.good; X.strokeStyle = X.fillStyle = c; X.lineWidth = 2; if (!wp.rocket) { const n = project(V.add(P.pos, V.norm(P.vel), 900), w, h); if (n.front) { X.globalAlpha = .5; line(n.x, n.y, q.x, q.y); X.globalAlpha = 1; } } X.beginPath(); X.arc(q.x, q.y, 14, 0, 7); X.stroke(); X.fillRect(q.x - 2, q.y - 2, 4, 4); line(q.x - 22, q.y, q.x - 14, q.y); line(q.x + 14, q.y, q.x + 22, q.y); }
      if (on) txt(wp.rocket ? `شلیک کن  ${KF()}` : `رها کن  ${KF()}`, w / 2, h * .7, 20, C.good, 'center', 800); else txt(!wp.rocket && !P.bomb.high ? 'بالاتر برو' : !wp.rocket && q.front && q.y >= h ? 'محل برخورد زیر جت است؛ کمی شیرجه برو' : wp.rocket ? 'دایره را روی هدف ببر' : 'وقتی دایره روی هدف رسید رها کن', w / 2, h * .7, 14, C.sand); }
    else if (wp.rocket) txt('به طرف زمین شیرجه برو', w / 2, h * .7, 14, C.sand);
  }
  const all = secondary(), T = G.selT || 0; if (T <= 0 || all.length < 2) return; const n = all.length, sw = Math.min(150, (w - 380) / n), sh = 84, y = h - 176, x0 = w / 2 + sw * n / 2; X.globalAlpha = Math.min(1, T * 3);
  all.forEach((k, i) => { const x = x0 - sw * (i + 1), cur = k === P.weapon, no = P.load[k] < 1, q = WEAPONS[k], c = cur ? '#171f2c' : no ? 'rgba(243,237,225,.38)' : C.ink; box(x + 3, y, sw - 6, sh, cur ? 'rgba(240,180,92,.95)' : 'rgba(14,18,25,.78)', 7); armIcon(k, x + sw / 2, y + 20, sw * .66, c);
    const T2 = (s, yy, z, b, ltr, al = 'center', xx = x + sw / 2) => { X.font = `${b} ${z}px ${FONT}`; X.textAlign = al; X.direction = ltr ? 'ltr' : 'rtl'; X.fillStyle = c; X.fillText(s, xx, yy, sw - 14); }; T2(q.name, y + 48, 15, 800, true); T2(q.d || '', y + 64, 11, 500); T2(fa(Math.floor(P.load[k])), y + 79, 13, 800); if (capsHeld()) T2(fa(i + 1), y + 14, 11, 700, false, 'right', x + sw - 10); });
  txt(capsHeld() ? 'چرخ ماوس یا عدد: انتخاب' : 'Caps Lock: سلاح بعدی   |   نگه دار: انتخاب با چرخ ماوس یا عدد', w / 2, y - 9, 12, C.ink, 'center', 600); X.globalAlpha = 1;
}
const loadText = p => Object.keys(p.load).filter(k => k !== 'gun' && !k.startsWith('sam')).map(k => `<bdi>${WEAPONS[k].name}</bdi> × ${fa(p.load[k])}`).join('، ');
