'use strict';
/* لایهٔ گرافیک روی three.js: رندرر، متریال، هندسه، بافت و هدف رندر همه از three هستند؛ شیدرها مال خود بازی‌اند.
   بازی هر فریم «فهرست کشیدن» خودش را دارد، پس به‌جای درخت صحنه، هر قطعه با renderBufferDirect کشیده می‌شود.
   هر جسم معمولی three (مثلاً مدل GLTF) را هم می‌شود با R.scene.add(...) به دنیا اضافه کرد؛ نور خورشید و آسمان همان ساعت را می‌گیرد. */
const R = { cur: null, live: null, pend: [] };
// وضعیت کشیدن؛ پیش از هر draw روی متریال گذاشته می‌شود
const ST = { b: 0, src: 0, dst: 0, dt: true, dw: true, po: false, pf: 0, pu: 0, side: 2 };
const BLEND = { pre: ['OneFactor', 'OneMinusSrcAlphaFactor'], alpha: ['SrcAlphaFactor', 'OneMinusSrcAlphaFactor'], add: ['OneFactor', 'OneFactor'], screen: ['OneFactor', 'OneMinusSrcColorFactor'] };
function blend(k) { ST.b = k ? THREE.CustomBlending : THREE.NoBlending; if (k) { ST.src = THREE[BLEND[k][0]]; ST.dst = THREE[BLEND[k][1]]; } }
function depth(test, write = true) { ST.dt = test; ST.dw = write; }
function poly(f, u) { ST.po = f !== undefined; ST.pf = f || 0; ST.pu = u || 0; }

const LOC = { aP: 0, aN: 1, aC: 2, aI: 3, aK: 4 }, NONE = new Float32Array(0), TINT1 = [1, 1, 1];
const M_ZERO = { float: () => 0, int: () => 0, bool: () => 0, vec2: () => [0, 0], vec3: () => [0, 0, 0], vec4: () => [0, 0, 0, 0], mat3: () => new Float32Array(9), mat4: () => new Float32Array(16) }, SIZE = { float: 1, vec2: 2, vec3: 3, vec4: 4, mat3: 9, mat4: 16 };
// برنامهٔ شیدر = RawShaderMaterial؛ p.u.نام = مقدار، همان لحظه به کارت گرافیک می‌رود اگر برنامه روشن باشد
// gi: یک نسخهٔ گروهی هم ساخته می‌شود (p.gi) که همان مقدارهای uniform را دارد
function prog(vs, fs, es3, gi) {
  const at = (_, t, l) => l.split(',').map(n => `layout(location=${LOC[n.trim()]}) in ${t} ${n.trim()};`).join('');
  const conv = (s, frag) => 'precision highp float;\n' + (es3 ? frag ? s : s.replace(/^in (vec\d) ([^;]+);/, at) : (frag ? 'out vec4 fragC;\n' : '') + s.replace(/\battribute (vec\d) ([^;]+);/g, at).replace(/\bvarying\b/g, frag ? 'in' : 'out').replace(/gl_FragColor/g, 'fragC'));
  const V_ = conv(vs), F_ = conv(fs, true), U = {}, raw = {};
  for (const m of (V_ + F_).replace(/\/\/.*/g, '').matchAll(/\buniform\s+(?:(?:high|medium|low)p\s+)?(\w+)\s+([^;]+);/g)) for (const d of m[2].split(',')) {
    const [, n, k] = /^\s*(\w+)\s*(?:\[\s*(\w+)\s*\])?/.exec(d); if (n === 'modelMatrix' || U[n]) continue;
    if (n === 'uSD') { raw[n] = 15; continue; } // خواندن خام عمق سایه؛ واحد ۱۵ با نمونه‌بردار جدا
    U[n] = { value: /ampler/.test(m[1]) ? null : k ? new Float32Array((+k || 64) * SIZE[m[1]]) : M_ZERO[m[1]](), tex: /ampler/.test(m[1]) };
  }
  if (U.uNz) U.uNz.value = R.nz;
  const make = defines => { const m = new THREE.RawShaderMaterial({ defines, vertexShader: V_, fragmentShader: F_, uniforms: U, glslVersion: THREE.GLSL3, side: THREE.DoubleSide });
  m.defaultAttributeValues = { aI: [0, 0, 0, 64], aK: [0, 0, 0] };
  // همان اول ساخته می‌شود تا وسط بازی مکث نیفتد. ساخت همه با هم شروع می‌شود و نتیجه را settle می‌گیرد؛ چند شیدر هم‌زمان ساخته می‌شوند
  if (R.in) throw new Error('prog وسط فریم'); OB.mesh.material = m; R.r.compile(OB.mesh, R.cam, R.root); const g = R.r.properties.get(m).currentProgram, q = { m, pu: null, fin() { q.pu = g.getUniforms(); R.r.state.useProgram(g.program); for (const k in raw) R.gl.uniform1i(R.gl.getUniformLocation(g.program, k), raw[k]); } }; (R.wait ||= []).push(q); return q; };
  const u = {}, p = Object.assign(make({}), { U, u, gi: gi ? make({ GI: 1 }) : null }); if (R.booted) settle();
  for (const k in U) Object.defineProperty(u, k, { enumerable: true, get: () => U[k].value, set(v) { U[k].value = v; const l = R.live; if (l && (l === p || l === p.gi)) { if (U[k].tex) l.m.uniformsNeedUpdate = true; else l.pu.setValue(R.gl, k, v); } } });
  return p;
}
function settle() { for (const q of R.wait) if (!q.pu) q.fin(); R.wait = []; }
const use = p => (R.cur = p, p.u);

const OB = {}; // تنها جسم three که با ماتریس و هندسهٔ عوض‌شونده کشیده می‌شود
function kick(g, first, count, p = R.cur) {
  const m = p.m; if (!p.pu) p.fin(); if (R.pend.length) flush();
  m.blending = ST.b; m.blendSrc = ST.src; m.blendDst = ST.dst; m.blendSrcAlpha = ST.b && ST.dst === THREE.OneMinusSrcAlphaFactor ? THREE.OneFactor : THREE.ZeroFactor; m.blendDstAlpha = ST.dst === THREE.OneMinusSrcAlphaFactor ? ST.dst : THREE.OneFactor; m.depthTest = ST.dt; m.depthWrite = ST.dw; m.polygonOffset = ST.po; m.polygonOffsetFactor = ST.pf; m.polygonOffsetUnits = ST.pu; m.side = ST.side;
  g.drawRange.start = first; g.drawRange.count = count; R.r.renderBufferDirect(R.cam, R.root, g, m, g.pts ? OB.pts : OB.mesh, null); R.live = p;
}
function draw(m, mat = IDENT, tint = TINT1, first = 0, count = m.n) {
  const p = R.cur, U = p.U; if (!R.in) return inside(() => draw(m, mat, tint, first, count)); OB.mat.elements = mat; if (U.uTint) p.u.uTint = tint;
  if (U.uSk) { const sk = m.k && mat.B ? 1 : 0; if (U.uSk.value !== sk) p.u.uSk = sk; if (sk) p.u.uBn = mat.B; }
  kick(m.g, first, count);
}
// three بیرون از render() چیزی نمی‌کشد؛ کل فریم داخل onAfterRender یک صحنهٔ خالی اجرا می‌شود
function inside(fn) {
  if (R.in) return fn(); let e = null; R.in = true; R.live = null; R.root.onAfterRender = () => { try { fn(); } catch (x) { e = x; } };
  try { R.r.setRenderTarget(null); R.r.render(R.root, R.cam); } finally { R.in = false; R.live = null; } if (e) throw e;
}
function target(t, layer = 0) { R.r.setRenderTarget(t, layer); R.live = null; }
function resolve(scene = R.none) { R.r.render(scene, R.cam); R.live = null; } // پایان کار یک هدف: تجمیع MSAA و ساخت میپ‌مپ
function wipe(color, dep) { R.r.setClearColor(0, 0); R.r.clear(color, dep, false); }

// بافرهای تازه یا عوض‌شده پیش از اولین کشیدن با یک رندر نامرئی به کارت گرافیک می‌روند
function flush() {
  const r = R.r, t = r.getRenderTarget(), l = r.getActiveCubeFace(), L = R.pend; R.pend = []; r.setRenderTarget(null);
  R.up.children = L.map(g => { const o = g.ob ||= new THREE.Mesh(g, R.hid); o.matrixAutoUpdate = o.frustumCulled = false; return o; }); r.render(R.up, R.cam); R.up.children = []; target(t, l);
}
const stale = g => { if (!R.pend.includes(g)) R.pend.push(g); };
function interleave(ib, L, g = new THREE.BufferGeometry()) { let o = 0; for (const [n, s] of L) { g.setAttribute(n, new THREE.InterleavedBufferAttribute(ib, s, o)); o += s; } return g; }
const VERT = [['aP', 3], ['aN', 3], ['aC', 3]];
function upload(data, idx) { // idx: آرایهٔ شمارهٔ رأس‌ها، یا true برای بافری که پی‌درپی عوض می‌شود
  const keep = idx === true; if (keep) idx = null; // رأس = جا، نرمال، رنگ
  const a = data instanceof Mesh ? new Float32Array(data.v) : data, ib = new THREE.InterleavedBuffer(a, 9), g = interleave(ib, VERT);
  if (keep) ib.setUsage(THREE.DynamicDrawUsage); else ib.onUpload(() => { ib.array = NONE; }); if (idx) g.setIndex(new THREE.BufferAttribute(idx, 1)); // نسخهٔ حافظهٔ اصلی لازم نیست
  R.pend.push(g); return { g, ib, n: idx ? idx.length : a.length / 9 };
}
function freeMesh(m) { if (m && m.gi) { for (const k in m.gi.attributes) m.gi.deleteAttribute(k); R.pend = R.pend.filter(g => g !== m.gi); m.gi.dispose(); m.gi = null; } if (m && m.g) { R.pend = R.pend.filter(g => g !== m.g); m.g.dispose(); m.g = null; } }
// نمونه‌های تکراری: aI = جا + مقیاس و زاویه. هر بازهٔ پیوسته هندسهٔ خودش را دارد چون شروع نمونه در WebGL2 ثابت است
const instBuf = (a, dyn) => { const ib = new THREE.InstancedInterleavedBuffer(a, 4, 1); if (dyn) ib.setUsage(THREE.DynamicDrawUsage); return { ib, G: new Map() }; };
function drawRun(m, I, a, n) {
  let M = I.G.get(m); if (!M) I.G.set(m, M = new Map()); let g = M.get(a);
  if (!g) { g = new THREE.InstancedBufferGeometry(); for (const [k] of VERT) g.setAttribute(k, m.g.attributes[k]); g.setAttribute('aI', new THREE.InterleavedBufferAttribute(I.ib, 4, a * 4)); M.set(a, g); stale(g); }
  if (I.dirty) { I.dirty = false; I.ib.needsUpdate = true; stale(g); } g.instanceCount = n; kick(g, 0, m.n);
}
function freeInst(I) { for (const M of I.G.values()) for (const g of M.values()) { for (const [k] of VERT) g.deleteAttribute(k); R.pend = R.pend.filter(q => q !== g); g.dispose(); } I.G.clear(); }

/* رسم گروهی: هر مش هر چند بار که در فهرست باشد با یک دستور کشیده می‌شود.
   هر نمونه stride تکسل دارد: سه ردیف ماتریس، رنگ + نشانی استخوان‌ها، و برای تاری حرکت سه ردیف جابه‌جایی.
   ترتیب کار در هر گذر: add برای همهٔ فهرست‌ها، یک بار end، بعد go. مشِ تکی همان راه معمولی را می‌رود. */
// مدل‌های پرجزئیات‌تر از این تعداد رأس (بی‌استخوان، بااستخوان) تکی می‌مانند: خواندن بافت برای هر رأس از صرفهٔ دستور کمتر گران‌تر است
const BATCH = {}, MANY = [10000, 30000];
function batch(key, stride = 4) {
  const B = BATCH[key] ||= { a: new Float32Array(4096 * 4), t: null, S: stride }; B.n = 0; B.bones = new Map();
  if (B.add) return B; const S = B.S;
  const room = k => { const o = B.n; B.n += k; if (B.n * 4 > B.a.length) { let l = B.a.length; while (l < B.n * 4) l *= 2; const a = new Float32Array(l); a.set(B.a); B.a = a; } return o; };
  const rows = (o, m) => { const a = B.a; o *= 4; for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) a[o++] = m[c * 4 + r]; };
  // فهرست [مش، ماتریس، رنگ یا جابه‌جایی] به دستورهای رسم؛ plain: رنگ لازم نیست
  B.add = (L, plain) => {
    const M = new Map(), out = []; for (const q of L) { if (!q[0] || !q[0].n) continue; const sk = q[0].k && q[1].B, k = M.get(q[0]) || M.set(q[0], [[], []]).get(q[0]); k[sk ? 1 : 0].push(q); }
    for (const [m, two] of M) two.forEach((l, sk) => {
      if (l.length < 2 || m.n > MANY[sk]) { for (const q of l) out.push({ q, plain }); return; }
      const o = room(l.length * S); l.forEach((q, i) => {
        const b = o + i * S; rows(b, q[1]); let bo = 0; if (sk) { const X = q[1].B; bo = B.bones.get(X); if (bo === undefined) { B.bones.set(X, bo = room(51)); for (let j = 0; j < 17; j++) rows(bo + j * 3, X.subarray(j * 16, j * 16 + 16)); } }
        const t = S > 4 || plain ? TINT1 : q[2] || TINT1; B.a[b * 4 + 12] = t[0]; B.a[b * 4 + 13] = t[1]; B.a[b * 4 + 14] = t[2]; B.a[b * 4 + 15] = bo; if (S > 4) rows(b + 4, q[2]);
      }); out.push({ m, o, n: l.length, sk });
    }); return out;
  };
  B.end = () => {
    if (!B.n) return; if (!B.t || B.t.image.data !== B.a) { if (B.t) B.t.dispose(); B.t = new THREE.DataTexture(B.a, 1024, B.a.length / 4096, THREE.RGBAFormat, THREE.FloatType); B.t.internalFormat = 'RGBA32F'; }
    B.t.needsUpdate = true; B.fresh = true;
  };
  // each: پیش از هر رسم تکی صدا زده می‌شود
  B.go = (L, each) => {
    const p = R.cur, u = p.u; for (const c of [...L].sort((a, b) => !a.q - !b.q)) { // اول تکی‌ها، بعد گروهی‌ها: فقط یک بار عوض شدن شیدر
      if (c.q) { if (each) each(c.q); draw(c.q[0], c.q[1], c.plain || S > 4 ? TINT1 : c.q[2] || TINT1); continue; }
      if (B.fresh) { B.fresh = false; u.uIT = B.t; u.uIS = S; p.gi.m.uniformsNeedUpdate = true; } if (p.U.uSk.value !== c.sk) u.uSk = c.sk; u.uIB = c.o; let g = c.m.gi;
      if (!g) { g = c.m.gi = new THREE.InstancedBufferGeometry(); for (const k in c.m.g.attributes) g.setAttribute(k, c.m.g.attributes[k]); stale(g); } g.instanceCount = c.n; kick(g, 0, c.m.n, p.gi);
    }
  };
  return B;
}

const RT = (w, h, o = {}) => { const f = o.lin ? THREE.LinearFilter : THREE.NearestFilter; return new THREE.WebGLRenderTarget(w, h, { depthBuffer: false, generateMipmaps: false, minFilter: f, magFilter: f, type: o.hdr ? THREE.HalfFloatType : THREE.UnsignedByteType, format: o.fmt || THREE.RGBAFormat, ...o.x }); };
const shown_ = t => { t.isXRRenderTarget = true; t.texture.colorSpace = THREE.SRGBColorSpace; t.texture.internalFormat = 'RGBA8'; return t; }; // رنگ این هدف آمادهٔ نمایش است؛ متریال‌های خود three هم باید همین‌طور بنویسند
function canvasTex(cv, pre) { const t = new THREE.CanvasTexture(cv); t.flipY = false; t.premultiplyAlpha = !!pre; t.minFilter = THREE.LinearMipmapLinearFilter; return t; }
const half = a => { const o = new Uint16Array(a.length); for (let i = 0; i < a.length; i++) o[i] = THREE.DataUtils.toHalfFloat(clamp(a[i], -65504, 65504)); return o; };

function initGfx(canvas) {
  let r; try { r = R.r = new THREE.WebGLRenderer({ canvas, antialias: false, stencil: false, alpha: false, powerPreference: 'high-performance' }); } catch { return false; }
  r.autoClear = false; r.sortObjects = true; r.info.autoReset = false; r.setPixelRatio(1); r.setSize(canvas.width, canvas.height, false); R.gl = r.getContext(); R.hdr = r.extensions.has('EXT_color_buffer_float'); R.aniso = Math.min(8, r.capabilities.getMaxAnisotropy());
  r.debug.onShaderError = (gl, p, v, f) => { throw new Error([gl.getShaderInfoLog(v), gl.getShaderInfoLog(f), gl.getProgramInfoLog(p)].filter(Boolean).join('\n')); };
  R.root = new THREE.Scene(); R.none = new THREE.Scene(); R.up = new THREE.Scene(); R.hid = new THREE.MeshBasicMaterial({ visible: false }); for (const s of [R.root, R.none, R.up]) s.matrixWorldAutoUpdate = false;
  OB.mesh = new THREE.Mesh(); OB.pts = new THREE.Points(); OB.mat = OB.mesh.matrixWorld;
  // دوربین و نورهای جسم‌های معمولی three
  R.cam = new THREE.PerspectiveCamera(); R.cam.matrixAutoUpdate = R.cam.matrixWorldAutoUpdate = false; R.scene = new THREE.Scene(); R.sun = new THREE.DirectionalLight(); R.sky = new THREE.HemisphereLight(); R.scene.add(R.sun, R.sun.target, R.sky);
  return true;
}
// دوربین بازی به دوربین three
function syncScene(proj, T) {
  const c = R.cam; c.matrixWorld.set(camR[0], camU[0], -camF[0], camP[0], camR[1], camU[1], -camF[1], camP[1], camR[2], camU[2], -camF[2], camP[2], 0, 0, 0, 1); c.matrixWorldInverse.copy(c.matrixWorld).invert(); c.projectionMatrix.fromArray(proj); c.projectionMatrixInverse.copy(c.projectionMatrix).invert();
  if (R.scene.children.length < 4) return; const s = T.sun, k = Math.PI; R.sun.position.set(s[0], s[1], s[2]); R.sun.color.setRGB(...T.sunL); R.sun.intensity = k; R.sky.color.setRGB(...T.ambL); R.sky.groundColor.setRGB(...V.mul(T.ambL, .6)); R.sky.intensity = k;
}
