'use strict';
/* موتور کوچک WebGL: ریاضی، سازندهٔ مش، شیدرها و ذرات */
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, v) => { v = clamp((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); };
const rnd = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a);
const V = {
  add: (a, b, s = 1) => [a[0] + b[0] * s, a[1] + b[1] * s, a[2] + b[2] * s],
  sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
  mul: (a, s) => [a[0] * s, a[1] * s, a[2] * s],
  dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
  cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  len: a => Math.hypot(a[0], a[1], a[2]),
  norm: a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; },
  lerp: (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)],
  dist: (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]),
};
// جهت را حداکثر به اندازهٔ ang رادیان به سمت to می‌چرخاند
function turnToward(dir, to, ang) {
  const c = clamp(V.dot(dir, to), -1, 1), a = Math.acos(c);
  if (a <= ang) return to.slice();
  let side = V.sub(to, V.mul(dir, c));
  if (V.len(side) < 1e-4) side = [dir[2], 0.01, -dir[0]];
  side = V.norm(side);
  return V.norm(V.add(V.mul(dir, Math.cos(ang)), side, Math.sin(ang)));
}
const M4 = {
  mul(a, b) {
    const o = new Float32Array(16);
    for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++)
      o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3];
    return o;
  },
  persp(fov, asp, n, f) {
    const t = 1 / Math.tan(fov / 2);
    return new Float32Array([t / asp, 0, 0, 0, 0, t, 0, 0, 0, 0, (f + n) / (n - f), -1, 0, 0, 2 * f * n / (n - f), 0]);
  },
  view(p, r, u, f) {
    return new Float32Array([r[0], u[0], -f[0], 0, r[1], u[1], -f[1], 0, r[2], u[2], -f[2], 0, -V.dot(r, p), -V.dot(u, p), V.dot(f, p), 1]);
  },
  basis(p, r, u, f, sx = 1, sy = sx, sz = sx) {
    return new Float32Array([r[0] * sx, r[1] * sx, r[2] * sx, 0, u[0] * sy, u[1] * sy, u[2] * sy, 0, -f[0] * sz, -f[1] * sz, -f[2] * sz, 0, p[0], p[1], p[2], 1]);
  },
};
// yaw مثبت یعنی چرخش به چپ، bank مثبت یعنی خم شدن به راست
function axes(yaw, pitch, bank = 0) {
  const cp = Math.cos(pitch), sy = Math.sin(yaw), cy = Math.cos(yaw);
  const f = [-sy * cp, Math.sin(pitch), -cy * cp], r0 = [cy, 0, -sy], u0 = V.cross(r0, f);
  const c = Math.cos(bank), s = Math.sin(bank);
  return { f, r: V.add(V.mul(r0, c), u0, -s), u: V.add(V.mul(u0, c), r0, s) };
}
const lookAxes = f => axes(Math.atan2(-f[0], -f[2]), Math.asin(clamp(f[1], -1, 1)));

// GI: نسخهٔ گروهی شیدر؛ ماتریس، رنگ و استخوان‌های هر نمونه از بافت uIT می‌آید
const SKIN_GLSL = `attribute vec3 aK;uniform float uSk;
#ifdef GI
uniform highp sampler2D uIT;uniform int uIB,uIS;
vec4 iT(int i){return texelFetch(uIT,ivec2(i&1023,i>>10),0);}mat4 iM(int i){return transpose(mat4(iT(i),iT(i+1),iT(i+2),vec4(0,0,0,1)));}
int iO(){return uIB+gl_InstanceID*uIS;}mat4 mdl(){return iM(iO());}
mat4 skM(){int o=int(iT(iO()+3).w+.5);return iM(o+int(aK.x+.5)*3)*(1.-aK.z)+iM(o+int(aK.y+.5)*3)*aK.z;}
#else
uniform mat4 uBn[17],modelMatrix;mat4 mdl(){return modelMatrix;}mat4 skM(){return uBn[int(aK.x+.5)]*(1.-aK.z)+uBn[int(aK.y+.5)]*aK.z;}
#endif
`;
class Mesh {
  constructor(mat = 4) { this.v = []; this.mat = mat; } // ۴ = بتن
  as(mat) { this.mat = mat; return this; }
  tri(a, b, c, col) {
    const n = V.mul(V.norm(V.cross(V.sub(b, a), V.sub(c, a))), (COLMAT.get(col) ?? this.mat) + 1);
    for (const p of [a, b, c]) this.v.push(p[0], p[1], p[2], n[0], n[1], n[2], col[0], col[1], col[2]);
  }
  quad(a, b, c, d, col) { this.tri(a, b, c, col); this.tri(a, c, d, col); }
  box(x, y, z, w, h, d, col, top = col) { // y پایهٔ جعبه است
    const X = w / 2, Z = d / 2, p = (i, j, k) => [x + i * X, y + j * h, z + k * Z];
    this.quad(p(-1, 0, 1), p(1, 0, 1), p(1, 1, 1), p(-1, 1, 1), col);
    this.quad(p(1, 0, -1), p(-1, 0, -1), p(-1, 1, -1), p(1, 1, -1), col);
    this.quad(p(1, 0, 1), p(1, 0, -1), p(1, 1, -1), p(1, 1, 1), col);
    this.quad(p(-1, 0, -1), p(-1, 0, 1), p(-1, 1, 1), p(-1, 1, -1), col);
    this.quad(p(-1, 1, 1), p(1, 1, 1), p(1, 1, -1), p(-1, 1, -1), top);
    return this;
  }
  cyl(x, y, z, r, h, col, r2 = r, n = 14) {
    for (let i = 0; i < n; i++) {
      const a = i / n * 6.2832, b = (i + 1) / n * 6.2832;
      const A = [x + Math.cos(a) * r, y, z + Math.sin(a) * r], B = [x + Math.cos(b) * r, y, z + Math.sin(b) * r];
      const C = [x + Math.cos(b) * r2, y + h, z + Math.sin(b) * r2], D = [x + Math.cos(a) * r2, y + h, z + Math.sin(a) * r2];
      this.quad(B, A, D, C, col); this.tri(D, [x, y + h, z], C, col);
    }
    return this;
  }
  // بال از مقطع‌های [فاصله از ریشه, y, z لبهٔ حمله, z لبهٔ فرار, ضخامت]
  wing(secs, col, map, edge) {
    const sec = s => { const c = s[3] - s[2]; return [map(s[0], s[1], s[2]), map(s[0], s[1] + s[4] / 2, s[2] + c * .38), map(s[0], s[1], s[3]), map(s[0], s[1] - s[4] / 2, s[2] + c * .38)]; };
    let p = sec(secs[0]);
    for (let k = 1; k < secs.length; k++) {
      const q = sec(secs[k]);
      for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; this.quad(p[i], q[i], q[j], p[j], edge && (i === 1 || i === 2) ? edge : col); }
      p = q;
    }
    this.quad(p[0], p[1], p[2], p[3], col);
    return this;
  }
  wings(secs, col, edge) { for (const s of [1, -1]) this.wing(secs, col, (a, y, z) => [a * s, y, z], edge); return this; }
  fins(x0, y0, cant, secs, col, edge) {
    const S = Math.sin(cant), C = Math.cos(cant);
    for (const s of x0 || cant ? [1, -1] : [1]) this.wing(secs, col, (a, t, z) => [s * (x0 + a * S + t * C), y0 + a * C - t * S, z], edge);
    return this;
  }
}

// مقدار h2 برای خانه‌های ۱۰۲۴- تا ۱۰۲۳؛ هر تکسل: خودش، راستی، بالایی، بالا-راستی. دورتر از آن تکرار می‌شود
function noiseTable() {
  const N = 2048, F = v => v - Math.floor(v), h = new Uint8Array(N * N), a = new Uint8Array(N * N * 4), w = i => i < N / 2 ? i : i - N;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { let p = F(w(x) * .1031), q = F(w(y) * .1030); const d = p * (q + 33.33) + q * (p + 33.33); p += d; q += d; h[y * N + x] = Math.round(F((p + q) * p) * 255); }
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const o = (y * N + x) * 4, X = x + 1 & N - 1, Y = (y + 1 & N - 1) * N; a[o] = h[y * N + x]; a[o + 1] = h[y * N + X]; a[o + 2] = h[Y + x]; a[o + 3] = h[Y + X]; }
  const t = new THREE.DataTexture(a, N, N); t.needsUpdate = true; return t;
}

function initGL(canvas) {
  if (!initGfx(canvas)) return false;
  const NOISE = `float h2(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
  // چهار گوشهٔ هر خانه یک‌جا از جدول آماده خوانده می‌شود؛ همان عددهای h2، ولی خیلی ارزان‌تر
  // nx: همان بدون جدول، برای چند لکهٔ زمین که دور از مرکز نقشه هم باید سر جای خودشان بمانند
  float nx(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
  uniform highp sampler2D uNz;float ns(vec2 p){vec2 i=floor(p),f=p-i;f=f*f*(3.-2.*f);vec4 k=texelFetch(uNz,ivec2(i)&2047,0);vec2 m=mix(k.xz,k.yw,f.x);return mix(m.x,m.y,f.y);}`;
  R.nz = noiseTable();
  R.main = prog(PBR_VS, NOISE + SKY_GLSL + CLOUD_GLSL + SHADOW_GLSL + PBR_FS, false, true);
  R.skyP = prog(`attribute vec3 aP;varying vec2 q;void main(){q=aP.xy;gl_Position=vec4(aP.xy,.99999,1.);}`, NOISE + SKY_GLSL + SKY_FS);
  R.ptP = prog(`attribute vec4 aP;attribute vec4 aN;attribute vec4 aC;uniform mat4 uVP;uniform float uS,uFogD;uniform vec3 uHor;varying vec4 c;varying float r;flat varying vec4 e;
  void main(){gl_Position=uVP*vec4(aP.xyz,1.);c=aN;float k=1.-exp(-gl_Position.w*uFogD);c.rgb=mix(c.rgb,uHor*c.a,k);r=aC.x;e=vec4(aC.yzw,aP.w*.5);gl_PointSize=clamp(aP.w*uS/gl_Position.w,1.,900.);}`,
  NOISE + `varying vec4 c;varying float r;flat varying vec4 e;uniform vec3 uSL;uniform sampler2D uD;uniform vec2 uNF;
  float lz(float z){return 2.*uNF.x*uNF.y/(uNF.y+uNF.x-(z*2.-1.)*(uNF.y-uNF.x));}
  float nn(vec2 p){return ns(p*5.)*.55+ns(p*11.+7.)*.3+ns(p*23.+3.)*.15;}
  // e.x: دمای گلولهٔ آتش (منفی: ۱- جرقهٔ کشیده، ۲- موج ضربه)، e.y: عمر، e.z: زاویهٔ جرقه
  vec3 burn(float T){return mix(mix(mix(vec3(.10,.012,.002),vec3(.78,.13,.015),smoothstep(.05,.38,T)),vec3(1.5,.58,.11),smoothstep(.34,.68,T)),vec3(1.75,1.42,.88),smoothstep(.70,1.25,T));}
  void main(){vec2 p=gl_PointCoord-.5;p.y=-p.y;float d=length(p)*2.;if(d>1.)discard;float sf=1.; // لبهٔ نرم: پف مثل کره است و زمین آن را با خط صاف نمی‌بُرد
  if(uNF.x>0.){float zs=lz(texelFetch(uD,ivec2(gl_FragCoord.xy),0).r),zf=lz(gl_FragCoord.z);sf=e.x<-.5?step(zf,zs):clamp((zs-zf)/(e.w*.7)+sqrt(1.-d*d)*.9,0.,1.);if(sf<=0.)discard;}
  if(e.x<-1.5){float a=smoothstep(.80,.95,d)*smoothstep(1.,.96,d);gl_FragColor=vec4(c.rgb,c.a)*a*sf;return;}
  if(e.x<-.5){float C=cos(e.z),S=sin(e.z),x=(p.x*C+p.y*S)*2.,y=abs(p.y*C-p.x*S)*2.,w=.075*(.25+.75*smoothstep(-1.,.8,x));float a=smoothstep(w,w*.25,y)*smoothstep(-1.,.5,x)*smoothstep(1.,.85,x);gl_FragColor=vec4(c.rgb*a*sf,0.);return;}
  if(e.x>0.){float A=r*6.283+(r-.5)*e.y*.7,C=cos(A),S=sin(A);mat2 M=mat2(C,S,-S,C);vec2 q=M*p*1.15+r*37.,w=vec2(nn(q*.8+e.y*.05),nn(q*.8+19.-e.y*.04))-.5;q+=w*.55;
    float n=nn(q),n2=nn(q*2.1+w),b=1.-abs(n2*2.-1.),D=1.-d+(n-.5)*1.15,a=smoothstep(.06,.34,D)*smoothstep(1.,.82,d);if(a<.01)discard;
    float l=clamp(.42+(n-nn(q+M*uSL.xy*.1))*3.+dot(p,uSL.xy)*1.2+uSL.z*.16,0.,1.),T=e.x*(.62+D*.62)+(n-.5)*.75-(1.-b)*.30*(1.3-min(e.x,1.));
    vec3 s=c.rgb*mix(vec3(.38,.40,.45),vec3(1.35,1.28,1.18),l),f=burn(T)*smoothstep(.02,.30,T);gl_FragColor=vec4(s*(1.-.7*smoothstep(.1,.5,T))+f*c.a,c.a)*a*sf;return;}
  float A=r*6.283,C=cos(A),S=sin(A);mat2 M=mat2(C,S,-S,C);vec2 q=M*p+r*31.;float n=nn(q),mx=max(c.r,max(c.g,c.b)),f=clamp(1.-c.a/max(mx,1e-3),0.,1.),a=mix(smoothstep(1.,.1,d),smoothstep(1.,.36,d+(n-.42)*1.25)*smoothstep(1.,.8,d),smoothstep(.22,.42,max(c.a,f)));if(a<.01)discard; // بخار رقیق نرم می‌ماند
  float l=clamp(.46+(n-nn(q+M*uSL.xy*.09))*2.6+dot(p,uSL.xy)*1.1+uSL.z*.16,0.,1.),h=clamp((1.-d)*1.25+(n-.5)*1.3,0.,1.); // l: پف‌ها از سمت خورشید روشن‌اند
  vec3 k=mix(mix(vec3(.40,.43,.50),vec3(1.34,1.28,1.18),l),mix(vec3(.75,.30,.12),vec3(1.5,1.4,1.2),h*h),f);gl_FragColor=vec4(c.rgb*k,c.a)*a*sf;}`);
  R.quad = upload(new Float32Array([-1, -1, 0, 0, 0, 0, 0, 0, 0, 3, -1, 0, 0, 0, 0, 0, 0, 0, -1, 3, 0, 0, 0, 0, 0, 0, 0]));
  depth(false); buildTextures(); buildDecals(); initClouds(); initWater(NOISE); initShadow(); initBlur(); initPlume(NOISE); initAir(NOISE); initPost(); settle(); R.booted = true; depth(true);
  R.ptData = new Float32Array(3000 * 12); // دو بافر: ذره‌های دور و نزدیک
  R.ptG = [0, 1].map(() => { const ib = new THREE.InterleavedBuffer(R.ptData, 12).setUsage(THREE.DynamicDrawUsage), g = interleave(ib, [['aP', 4], ['aN', 4], ['aC', 4]]); g.pts = true; return { ib, g }; });
  return true;
}
const IDENT = M4.basis([0, 0, 0], [1, 0, 0], [0, 1, 0], [0, 0, -1]);
const PT = { list: [] };
function puff(p, v, life, s0, s1, col, o = {}) {
  if (PT.list.length > 2900) PT.list.shift();
  PT.list.push({ r: Math.random(), p: p.slice(), v, t: 0, life, s0, s1, col, a: o.a ?? .6, fire: o.fire || 0, g: o.g || 0, drag: o.drag ?? 1.2, hot: o.hot || 0, cool: o.cool || 1, kind: o.kind || 0, bv: o.bv || [0, 0, 0], tr: o.tr || 0, em: 0 });
}
function updateParticles(dt) {
  let k = 0; const add = [];
  for (const q of PT.list) {
    q.t += dt; if (q.t >= q.life) continue;
    const d = Math.exp(-q.drag * dt);
    q.v[0] *= d; q.v[1] = q.v[1] * d - q.g * dt; q.v[2] *= d;
    if (q.tr) { q.em += V.len(q.v) * dt; let m = 0; const L = 1 - q.t / q.life; while (q.em > q.tr && m++ < 8) { q.em -= q.tr * rnd(.5, 1.5); const z = q.s0 * (.35 + .65 * L) * rnd(.6, 1.3); add.push([V.add(q.p, q.v, -dt * Math.random()), V.add(V.add(V.mul(q.v, rnd(.06, .2)), q.bv, .8), [rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)], z * 1.1), rnd(.9, 2.6), z * .7, z * 3.4, q.col, { a: .35 + .4 * L, hot: 1.2 * L, cool: 6, drag: 1.5, g: -1 }]); } if (m > 8) q.em = 0; }
    q.p[0] += q.v[0] * dt; q.p[1] += q.v[1] * dt; q.p[2] += q.v[2] * dt;
    PT.list[k++] = q;
  }
  PT.list.length = k; for (const a of add) puff(...a);
}
function drawParticles(vp, scale, light, cam, hor, fog, near) { // near: پف‌های نزدیک بعد از ابرها کشیده می‌شوند، دورها قبل از آن
  const D = R.ptData; let n = 0;
  for (const q of PT.list) q.d = (q.p[0] - cam[0]) ** 2 + (q.p[1] - cam[1]) ** 2 + (q.p[2] - cam[2]) ** 2;
  PT.list.filter(q => q.d < 2.5e7 === !!near).sort((a, b) => b.d - a.d).forEach(q => {
    if (n >= 3000) return;
    if (q.tr) return; const k = q.t / q.life, a = q.a * (q.hot ? Math.min(1, q.t * 22) * (k < .35 ? 1 : 1 - (k - .35) / .65) : q.kind ? 1 - k : k < .1 ? k * 10 : 1 - (k - .1) / .9), f = q.fire * (1 - k), o = n * 12;
    D[o] = q.p[0]; D[o + 1] = q.p[1]; D[o + 2] = q.p[2]; D[o + 3] = lerp(q.s0, q.s1, Math.sqrt(k));
    for (let i = 0; i < 3; i++) D[o + 4 + i] = q.col[i] * a * (q.fire ? 1 : light[i]);
    D[o + 7] = a * (1 - f); D[o + 8] = q.r; D[o + 9] = q.hot ? Math.max(.001, q.hot * Math.exp(-q.t * q.cool)) : -q.kind; D[o + 10] = q.t; D[o + 11] = 0;
    if (q.kind === 1) { const w = V.sub(q.v, q.bv), x = V.dot(w, camR), y = V.dot(w, camU), l = Math.hypot(x, y); D[o + 3] = Math.max(q.s0 * .35, Math.min(q.s0 * 5, l * .05)); D[o + 11] = Math.atan2(y, x); } n++;
  });
  if (!n) return;
  const u = use(R.ptP), B = R.ptG[near ? 1 : 0]; u.uVP = vp; u.uS = scale; u.uHor = hor; u.uFogD = fog; u.uNF = [near || 0, 32000]; u.uD = CLD.sc.depthTexture; { const s = (TIMES[G.time] || TIMES.dawn).sun; u.uSL = [V.dot(s, camR), V.dot(s, camU), -V.dot(s, camF)]; }
  B.ib.clearUpdateRanges(); B.ib.addUpdateRange(0, n * 12); B.ib.needsUpdate = true; stale(B.g); const d = ST.dt; blend('pre'); depth(d, false); kick(B.g, 0, n); blend(); depth(d);
}
