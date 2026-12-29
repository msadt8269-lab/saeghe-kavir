'use strict';
/* سایهٔ پویا. چهار نقشهٔ عمق از دید خورشید: نزدیک، میانه، دور، و یکی ثابت روی تأسیسات تا از هر فاصله‌ای سایه داشته باشد.
   لبهٔ سایه با فاصلهٔ جسم از سطح نرم می‌شود. کوه‌ها جدا حساب می‌شوند: برای هر نقطه، ارتفاعی که پایین‌تر از آن آفتاب نمی‌رسد. */
const SHN = 2048, SHL = 4, SHUP = 1500, THN = 561, SH = { frame: 0, key: '', c: new Float32Array(SHL * 4), b: 0 };
const SHADOW_GLSL = `precision highp sampler2DShadow;precision highp sampler2D;uniform sampler2DShadow uSM;uniform sampler2D uSD;uniform sampler2D uTH;uniform vec4 uSC[4];uniform vec3 uSR,uSU;uniform float uTBand;
float terrainSun(vec3 p){vec2 t=textureLod(uTH,(p.xz/28000.+.5)*(560./561.)+.5/561.,0.).xy;return smoothstep(-t.y*.006,uTBand+t.y*.006,p.y-t.x);}
float objSun(vec3 p,vec3 g){
  float ig=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));vec3 q=vec3(dot(p,uSR),dot(p,uSU),-dot(p,uSun));int L=-1;vec3 e;float r;
  for(int i=0;i<4;i++){int k=i==2?3:i==3?2:i;e=q-uSC[k].xyz;r=uSC[k].w;if(max(abs(e.x),abs(e.y))<r*(.9+.06*ig)&&abs(e.z)<r){L=k;break;}}
  if(L<0)return 1.;
  float tx=r/1024.,nl=max(dot(g,uSun),.03),rg=2.*r+1500.;e+=vec3(dot(g,uSR),dot(g,uSU),-dot(g,uSun))*tx*1.6;
  vec2 sl=clamp(vec2(dot(g,uSR),dot(g,uSU))/nl,-16.,16.);float z=e.z+r+1500.,bias=tx*.6; // شیب خود سطح، تا سطح روی خودش سایهٔ دروغی نیندازد
  float R=L==0?1.4:L==1?5.:8.,sum=0.,cnt=0.;
  for(int i=0;i<8;i++){float a=(float(i)+ig)*2.4,s=sqrt((float(i)+.5)/8.)*R;vec2 o=vec2(cos(a),sin(a))*s,u=(e.xy+o)/r*.5+.5;float d=texelFetch(uSD,ivec2(clamp(u,0.,.9999)*2048.)+ivec2(L&1,L>>1)*2048,0).r*rg,zz=z+dot(o,sl)-bias-tx*(abs(sl.x)+abs(sl.y))*.5;if(d<zz){sum+=zz-d;cnt+=1.;}}
  float w=cnt>0.?clamp(sum/cnt*.0052,tx*1.1,R):tx*1.1,l=0.; // قطر خورشید در آسمان حدود نیم درجه است
  for(int i=0;i<14;i++){float a=(float(i)+ig)*2.4,s=sqrt((float(i)+.5)/14.)*w;vec2 o=vec2(cos(a),sin(a))*s;l+=texture(uSM,vec3(clamp((e.xy+o)/r*.5+.5,.5/2048.,1.-.5/2048.)*.5+vec2(L&1,L>>1)*.5,(z+dot(o,sl)-bias)/rg));if(i==5&&(cnt<.5&&l>5.999||cnt>7.5&&l<.001))return l/6.;} // آفتاب یا سایهٔ یکدست؛ بقیهٔ نمونه‌ها چیزی عوض نمی‌کنند
  return l/14.;}
float sunVis(vec3 p,vec3 g){float t=terrainSun(p);return t>.001&&dot(g,uSun)>0.?t*objSun(p,g):t;}
`;
// three هنگام ساختن بافت‌های دیگر واحد ۱۵ را خالی می‌کند، پس هر فریم دوباره وصل می‌شود
function bindRaw() { const gl = R.gl, s = R.r.state; s.bindTexture(gl.TEXTURE_2D, R.r.properties.get(SH.t.depthTexture).__webglTexture, gl.TEXTURE15); s.activeTexture(gl.TEXTURE0); }
// چهار نقشه، خانه‌های ۲×۲ یک بافت عمق
function initShadow() {
  SH.p = prog(INST_GLSL + `attribute vec3 aP;uniform mat4 uVP;void main(){vec3 p=aP;if(uSk>.5)p=(skM()*vec4(p,1.)).xyz;if(aI.w!=64.||aI.x!=0.)p=ins(aP,aI)+aI.xyz;gl_Position=uVP*(mdl()*vec4(p,1.));gl_Position.z=max(gl_Position.z,-1.);}`, 'void main(){gl_FragColor=vec4(0);}', false, true);
  SH.p.m.colorWrite = SH.p.gi.m.colorWrite = false; const d = new THREE.DepthTexture(SHN * 2, SHN * 2, THREE.UnsignedIntType); d.minFilter = d.magFilter = THREE.LinearFilter; d.compareFunction = THREE.LessEqualCompare;
  SH.t = RT(SHN * 2, SHN * 2, { fmt: THREE.RedFormat, x: { depthBuffer: true, depthTexture: d } }); SH.t.scissorTest = true; target(SH.t); target(null);
  // همان بافت برای خواندن خود عمق: three برای هر بافت یک جور نمونه‌برداری دارد، پس این یکی نمونه‌بردار جدای WebGL می‌گیرد
  const gl = R.gl, raw = gl.createSampler(); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST], [gl.TEXTURE_COMPARE_MODE, gl.NONE]]) gl.samplerParameteri(raw, k, v);
  gl.bindSampler(15, raw); bindRaw();
  SH.th = new THREE.DataTexture(new Uint16Array(THN * THN * 2), THN, THN, THREE.RGFormat, THREE.HalfFloatType); SH.th.minFilter = SH.th.magFilter = THREE.LinearFilter; SH.th.needsUpdate = true;
  for (const p of [R.main, R.water]) { p.u.uSM = d; p.u.uTH = SH.th; }
}
// از سمت خورشید ردیف‌به‌ردیف جلو می‌رود؛ هر ردیف سایه را از ردیف قبلی می‌گیرد
function terrainShadow(sun) {
  const N = THN, c = 2 * WORLD / (N - 1), H = new Float32Array(N * N), o = new Float32Array(N * N * 2), ax = Math.abs(sun[0]) >= Math.abs(sun[2]), m = ax ? sun[0] : sun[2], k = (ax ? sun[2] : sun[0]) / Math.abs(m), s = Math.sign(m), len = c * Math.hypot(1, k); let drop = len * sun[1] / Math.hypot(sun[0], sun[2]);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) H[j * N + i] = bedAt(i * c - WORLD, j * c - WORLD);
  const at = ax ? (a, b) => b * N + a : (a, b) => a * N + b;
  // غروب، خورشید پشت کوه است و کل دشت تاریک می‌شد؛ سایهٔ کوه‌ها فقط تا جایی کشیده می‌شود که تأسیسات آفتاب بگیرد
  for (let go = 0; go < 14; go++, drop *= 1.22) { sweep(); let n = 0, l = 0; for (let j = -1700; j <= 3400; j += 170) for (let i = -1700; i <= 1700; i += 170) { const q = Math.round((j + WORLD) / c) * N + Math.round((i + WORLD) / c); n++; if (H[q] > o[q * 2]) l++; } if (l / n > .93) break; }
  function sweep() { for (let n = 0; n < N; n++) { const a = s > 0 ? N - 1 - n : n; for (let b = 0; b < N; b++) {
    const i = at(a, b) * 2, f = b + k, b0 = Math.floor(f); if (!n || b0 < 0 || b0 >= N - 1) { o[i] = -5000; continue; }
    const p = at(a + s, b0), q = at(a + s, b0 + 1), t = f - b0, h = lerp(H[p], H[q], t), sh = lerp(o[p * 2], o[q * 2], t), hit = h >= sh;
    o[i] = (hit ? h : sh) - drop; o[i + 1] = (hit ? 0 : lerp(o[p * 2 + 1], o[q * 2 + 1], t)) + len; } } }
  SH.th.image.data = half(o); SH.th.needsUpdate = true; SH.b = drop * .7;
}
// casters: [مش، ماتریس، مرکز، شعاع]
function drawShadows(T, near, casters) {
  const s = T.sun, key = W.seed + G.time + (SEA ? 'sea' : ''), C = SH.c; if (SH.key !== key) { SH.key = key; SH.frame = 0; terrainShadow(s); }
  const r = SH.r = V.norm(V.cross([0, 1, 0], s)), u = SH.u = V.cross(s, r), k2 = Math.tan(fov / 2) ** 2 * (1 + aspect * aspect), n0 = Math.min(140, Math.max(60, V.dist(P.pos, camP) + P.spec.rad * 1.3 || 60)), sp = G.pilot && camP[1] - groundAt(camP[0], camP[2]) < 45 ? [near, 22, 170, 2300] : [near, n0, 380, 2300];
  // شیدر نقشه‌ها را به ترتیب ۰، ۱، ۳، ۲ می‌پرسد. جسمی که سایه‌اش تمام‌وکمال داخل نقشهٔ جلوتر می‌افتد در نقشهٔ بعدی هیچ‌وقت خوانده نمی‌شود، پس آنجا کشیده نمی‌شود
  const PRE = [[], [0], [0, 1, 3], []], held = (i, p, rad) => PRE[i].some(k => { const o = k * 4, q = C[o + 3], m = q * .9 - rad - 9, d = -V.dot(p, s) - C[o + 2], fall = (p[1] + rad + 60) / Math.max(s[1], .05); return Math.abs(V.dot(p, r) - C[o]) < m && Math.abs(V.dot(p, u) - C[o + 1]) < m && d - rad > -q && d + rad + fall < q; });
  const B = batch('shadow'), J = [];
  for (let i = 0; i < SHL; i++) {
    if (i === 3 && SH.frame % 4) continue; // نقشهٔ تأسیسات ثابت است و هر چهار فریم تازه می‌شود
    let w = [0, 0, 0], q = 1760; if (i < 3) { const a = sp[i], b = sp[i + 1], d = Math.min(b, (a + b) / 2 * (1 + k2)); w = V.add(camP, camF, d); q = Math.pow(1.05, Math.ceil(Math.log(Math.sqrt((b - d) ** 2 + k2 * b * b)) / Math.log(1.05))) * 1.08; }
    const t = 2 * q / SHN, x = Math.round(V.dot(w, r) / t) * t, y = Math.round(V.dot(w, u) / t) * t, z = -V.dot(w, s), zs = 2 / (2 * q + SHUP); C.set([x, y, z, q], i * 4);
    const vp = new Float32Array([r[0] / q, u[0] / q, -s[0] * zs, 0, r[1] / q, u[1] / q, -s[1] * zs, 0, r[2] / q, u[2] / q, -s[2] * zs, 0, -x / q, -y / q, (-z + q + SHUP) * zs - 1, 1]);
    const seen = (p, rad) => Math.abs(V.dot(p, r) - x) < q + rad && Math.abs(V.dot(p, u) - y) < q + rad && -V.dot(p, s) - z < q + rad && !held(i, p, rad);
    J.push({ i, vp, seen, L: B.add(casters.filter(q => seen(q[2], q[3])), true) });
  }
  B.end(); const us = use(SH.p); blend(); depth(true); poly(1.5, 2);
  for (const { i, vp, seen, L } of J) {
    for (const k of [SH.t.viewport, SH.t.scissor]) k.set((i & 1) * SHN, (i >> 1) * SHN, SHN, SHN); target(SH.t); wipe(false, true); us.uVP = vp; B.go(L);
    if (SEA) continue; if (i === 3) draw(W.sheds, IDENT); else drawCells(W.sheds, W.shedCells, seen);
    if (i < 3) drawCells(W.scatter, W.cells, seen);
    const lim = [900, 1200, 2300, 0][i]; drawInst((p, rad, far) => seen(p, rad) && (i === 3 ? far > 2500 : V.dist(p, camP) - rad < Math.min(lim, far)), true);
  }
  poly(); SH.frame++; bindRaw();
}
function shadowUniforms(u) { if (!('uTH' in u)) return; u.uSC = SH.c; u.uSR = SH.r; u.uSU = SH.u; u.uTBand = SH.b; }
// خانه‌ها روی خم هیلبرت چیده می‌شوند؛ همسایه‌ها پشت سر هم می‌افتند و با یک دستور کشیده می‌شوند
function onCurve(M) {
  const at = k => { let [x, y] = k.split(',').map(v => clamp(+v + 64, 0, 127)), d = 0; for (let s = 64; s; s >>= 1) { const a = x & s ? 1 : 0, b = y & s ? 1 : 0; d += s * s * (3 * a ^ b); if (!b) { if (a) { x = 127 - x; y = 127 - y; } [x, y] = [y, x]; } } return d; };
  return [...M].map(([k, v]) => [at(k), v]).sort((a, b) => a[0] - b[0]).map(q => q[1]);
}
function cellSort(mesh, S = 700) { // سنگ و بوته را خانه‌به‌خانه مرتب می‌کند تا فقط نزدیک‌ها در نقشهٔ سایه کشیده شوند
  const v = mesh.v, B = new Map(), cells = []; const out = new Float32Array(v.length); let o = 0;
  for (let i = 0; i < v.length; i += 27) { const k = Math.floor(v[i] / S) + ',' + Math.floor(v[i + 2] / S); B.has(k) ? B.get(k).push(i) : B.set(k, [i]); }
  for (const L of onCurve(B)) { let lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; const a = o / 9; for (const i of L) for (let j = 0; j < 27; j++) { const e = v[i + j]; out[o++] = e; if (j % 9 < 3) { lo[j % 9] = Math.min(lo[j % 9], e); hi[j % 9] = Math.max(hi[j % 9], e); } } cells.push({ a, n: L.length * 3, p: V.mul(V.add(lo, hi), .5), r: V.dist(lo, hi) / 2 }); }
  return { data: out, cells };
}
