'use strict';
/* بازتاب صفحه‌ای. صحنه یک بار دیگر از دوربینی که زیر سطح آب قرینه شده کشیده می‌شود؛ شیدر آب (و نمک‌زار خیس) همان تصویر را با لرزش موج نشان می‌دهد.
   هر چه زیر سطح باشد با کج کردن صفحهٔ نزدیک دوربین بریده می‌شود. آلفای تصویر می‌گوید کجا جسم هست و کجا فقط آسمان. */
const MIR = { t: null, key: '', y: 0, on: false, uk: [0, 0, 0, 0] };
function mirrorPlane() { // سطحی که همین حالا جلوی دوربین است
  if (inCab() || visMode() === 2 || cine && cine.list[cine.i] && cine.list[cine.i].room) return null; const h = camP[1];
  if (SEA) return h > .6 && h < 1600 ? 0 : null; let best = null, bd = 2600;
  for (const c of [lake && { ...c0(lake), y: lake.y }, LND && { ...c0(LND.salt), y: LND.salt.y }]) { if (!c || h < c.y + .6 || h > c.y + 1500) continue; const d = Math.max(0, Math.hypot(camP[0] - c.x, camP[2] - c.z) - c.r); if (d < bd && inView([c.x, c.y, c.z], c.r, 1e5)) { bd = d; best = c.y; } } return best;
}
const c0 = q => ({ x: q.x, z: q.z, r: Math.max(q.rx, q.rz) * 1.15 });
// صفحهٔ نزدیکِ ماتریس دید روی صفحهٔ y = h می‌نشیند
function clipAt(vp, h) {
  const I = new THREE.Matrix4().fromArray(vp).invert().elements, c = [0, 0, 0, 0]; for (let i = 0; i < 4; i++) c[i] = I[i * 4 + 1] - h * I[i * 4 + 3]; // جهانِ (۰،۱،۰،−h) در فضای برش
  const s = [Math.sign(c[0]), Math.sign(c[1]), 1, 1], k = 2 / (c[0] * s[0] + c[1] * s[1] + c[2] + c[3]), o = new Float32Array(vp); for (let i = 0; i < 4; i++) o[i * 4 + 2] = k * ([0, 1, 0, -h][i]) - vp[i * 4 + 3]; return o;
}
function drawMirror(proj, air, T, list, jets, setup) {
  const y = mirrorPlane(), gl = R.gl; MIR.on = y !== null; if (!MIR.on) { MIR.uk = [0, 0, 0, 0]; return; }
  const w = Math.ceil(gl.canvas.width * .4), h = Math.ceil(gl.canvas.height * .4); if (MIR.key !== w + 'x' + h) { if (MIR.t) MIR.t.dispose(); MIR.t = RT(w, h, { lin: true, x: { depthBuffer: true } }); MIR.key = w + 'x' + h; }
  const keep = [camP, camR, camU, camF, R.vp], up = camP[1] - y, m = v => [v[0], -v[1], v[2]]; MIR.y = y;
  camP = [camP[0], y - up, camP[2]]; camR = m(camR); camU = m(camU); camF = m(camF); R.vp = clipAt(M4.mul(proj, M4.view(camP, camR, camU, camF)), y + (SEA ? .5 : .15));
  try {
    target(MIR.t); R.r.state.buffers.color.setMask(true); wipe(true, true); depth(true); blend(); const u = use(R.main); setup(u); u.uRf = null; u.uRfK = [0, 0, 0, 0]; u.uAer = AERIAL * Math.exp(-up / 1200); u.uFoot = 0;
    if (!SEA) { drawGround(16000, 900); poly(-1, -6); draw(W.roads); poly(); drawCells(W.scatter, W.cells, 3500); if (up < 400) drawInst((p, r, far) => inView(p, r, Math.min(far, 1800))); drawCells(W.sheds, W.shedCells, 9000); draw(W.wall); }
    const B = batch('mir'), L = B.add(list.filter(q => inView([q[1][12], q[1][13], q[1][14]], q[3] || 130, 9000))), J = jets.filter(j => j.l < 3500 && !j.sea || SEA).map(j => [j.id, B.add(j.parts.map(q => [q[0], q[1]]))]); B.end(); B.go(L); for (const [id, l] of J) { skinUniforms(id); B.go(l); }
  } finally { [camP, camR, camU, camF, R.vp] = keep; }
  MIR.uk = [y, 1, 1 / gl.canvas.width, 1 / gl.canvas.height];
}
const MIRROR_GLSL = UNT_GLSL + `uniform sampler2D uRf;uniform vec4 uRfK;
// k: جابه‌جایی بر اثر شیب موج، s: پخش عمودی بازتاب روی موج‌های ریز
vec4 mirr(vec2 k,float s){vec2 u=gl_FragCoord.xy*uRfK.zw+k;float j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5;vec4 r=vec4(0);
  for(int i=0;i<9;i++){vec4 t=textureLod(uRf,clamp(u+vec2(0.,(float(i)-4.+j)*s*.085),.002,.998),0.);float a=smoothstep(0.,.5,t.a);r+=vec4(unT(t.rgb/max(a,.02))*a,a);}return r/9.;}
`;
