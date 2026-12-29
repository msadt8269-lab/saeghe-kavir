'use strict';
/* تاری حرکت. برای هر پیکسل معلوم می‌شود از فریم قبل چقدر جابه‌جا شده: زمین و آسمان از حرکت دوربین،
   جت‌ها و موشک‌ها از حرکت خودشان. بعد تصویر در همان راستا میانگین گرفته می‌شود. نمایشگر جداست و تیز می‌ماند. */
const SHUTTER = { off: 0, low: .009, high: .021 }; // زمان باز بودن شاتر به ثانیه؛ مستقل از نرخ فریم
const BLR = { on: false, vp: null, prev: null, cam: null, dt: 0, k: 0 };
let shakeOff = [0, 0, 0], movers = [];
const PACK = `const float VM=.075; // بیشترین جابه‌جایی، نسبت به بلندی تصویر
vec4 enc(vec2 v){float l=length(v);v*=min(1.,VM*.98/max(l,1e-6));vec2 e=floor((v/VM*.5+.5)*65534.+.5),h=floor(e/256.);return vec4(h.x,e.x-h.x*256.,h.y,e.y-h.y*256.)/255.;}
vec2 dcd(vec4 c){c=floor(c*255.+.5);return(vec2(c.r*256.+c.g,c.b*256.+c.a)/65534.-.5)*2.*VM;}
`;
const VCAM_FS = PACK + `varying vec2 q;uniform sampler2D uD;uniform mat4 uA,uB;uniform vec3 uCam,uR,uU,uF;uniform vec2 uT,uNF,uFull;uniform float uK;
void main(){float z=texelFetch(uD,ivec2(gl_FragCoord.xy),0).r;z=2.*uNF.x*uNF.y/(uNF.y+uNF.x-(z*2.-1.)*(uNF.y-uNF.x));
  vec4 w=vec4(uCam+(uF+uR*q.x*uT.x+uU*q.y*uT.y)*z,1.),a=uA*w,b=uB*w;vec2 v=b.w>.1&&a.w>.1?(a.xy/a.w-b.xy/b.w)*.5:vec2(0);gl_FragColor=enc(v*vec2(uFull.x/uFull.y,1.)*uK);}`;
const VOBJ_VS = SKIN_GLSL + `attribute vec3 aP;uniform mat4 uVP,uA,uB,uDl;varying vec4 a,b;void main(){vec4 w=mdl()*(uSk>.5?skM()*vec4(aP,1.):vec4(aP,1.));a=uA*w;
#ifdef GI
b=uB*(iM(iO()+4)*w);
#else
b=uB*(uDl*w);
#endif
gl_Position=uVP*w;}`;
const VOBJ_FS = PACK + `varying vec4 a,b;uniform vec2 uFull;uniform float uK;void main(){vec2 v=b.w>.1&&a.w>.1?(a.xy/a.w-b.xy/b.w)*.5:vec2(0);gl_FragColor=enc(v*vec2(uFull.x/uFull.y,1.)*uK);}`;
const BLUR_FS = `precision highp sampler2D;` + PACK + `varying vec2 q;uniform sampler2D uC,uV,uD;uniform vec2 uFull,uNF;
float lz(vec2 u){float z=texelFetch(uD,ivec2(clamp(u*uFull,vec2(0),uFull-1.)),0).r;return 2.*uNF.x*uNF.y/(uNF.y+uNF.x-(z*2.-1.)*(uNF.y-uNF.x));}
vec2 vl(vec2 u){return dcd(texelFetch(uV,ivec2(clamp(u*uFull,vec2(0),uFull-1.)),0));}
void main(){vec2 u=q*.5+.5,as=vec2(uFull.y/uFull.x,1.);vec4 c=texelFetch(uC,ivec2(gl_FragCoord.xy),0);vec2 v0=vl(u),v=v0;float z0=lz(u),j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
  // جسم تندی که از کنار این پیکسل رد می‌شود باید روی پس‌زمینه هم کشیده شود
  for(int i=0;i<8;i++){float a=(float(i)+j)*.7854,r=(i%2==0?.012:.028);vec2 o=vec2(cos(a),sin(a))*r,s=u+o*as,w=vl(s);if(dot(w,w)>dot(v,v)&&length(w)*.5>abs(dot(o,normalize(w+1e-7)))&&lz(s)<z0*.96)v=w;}
  float L=length(v);if(L*uFull.y<.8){gl_FragColor=c;return;}
  vec4 sum=vec4(0);float R0=length(v0)*.5+.0006;
  for(int i=0;i<14;i++){float t=(float(i)+j)/14.-.5;vec2 s=u+v*t*as;if(s.x<0.||s.y<0.||s.x>1.||s.y>1.){sum+=c;continue;}
    float d=abs(t)*L,zs=lz(s),R=zs<z0*.96?length(vl(s))*.5+.0006:R0; // جسم جلویی فقط اگر خودش تا اینجا رسیده باشد رنگ می‌دهد
    sum+=mix(c,textureLod(uC,s,0.),smoothstep(R*1.15,R*.9,d));}
  gl_FragColor=sum/14.;
}`;
const rigidInv = m => { const o = new Float32Array(16); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) o[j * 4 + i] = m[i * 4 + j]; for (let i = 0; i < 3; i++) o[12 + i] = -(m[i * 4] * m[12] + m[i * 4 + 1] * m[13] + m[i * 4 + 2] * m[14]); o[15] = 1; return o; };
function initBlur() {
  BLR.cam_ = prog(QVS, VCAM_FS); BLR.obj = prog(VOBJ_VS, VOBJ_FS, false, true); BLR.out = prog(QVS, BLUR_FS);
}
// پیش از رسم صدا زده می‌شود. لرزش دوربین حساب نمی‌شود و پرش دوربین (سوییچ، برش کات‌سین) تاری نمی‌سازد.
const shotId = () => kc ? 100 + Math.min(kc.i, 1) : cine ? cine.i : -1;
function beginBlur(proj) {
  const sh = SHUTTER[G.blur] ?? SHUTTER.low, pos = V.sub(camP, shakeOff); BLR.on = sh > 0; movers = [];
  BLR.vp = M4.mul(proj, M4.view(pos, camR, camU, camF)); const o = BLR.cam, jump = !o || V.dist(o.p, pos) > 8 + 420 * BLR.dt * 1.6 || V.dot(o.f, camF) < .93 || o.mode !== G.mode || o.cine !== shotId();
  if (jump) BLR.prev = BLR.vp; BLR.cut = jump; BLR.k = BLR.dt > 0 ? Math.min(sh / BLR.dt, 4) : 0; BLR.cam = { p: pos, f: camF.slice(), mode: G.mode, cine: shotId() };
}
function moved(c, mat) { // جابه‌جایی جسم از فریم قبل، به شکل ماتریس
  const p = c.pm; c.pm = mat; return p && !BLR.cut ? M4.mul(p, rigidInv(mat)) : IDENT;
}
// جسمی که نسبت به زمین کمتر از یک‌دهم پیکسل جابه‌جا شده، همان سرعتی را دارد که از حرکت دوربین حساب می‌شود
function moves(m, d, h) {
  if (d === IDENT) return false; const x = m[12], y = m[13], z = m[14], a = Math.hypot(d[0] * x + d[4] * y + d[8] * z + d[12] - x, d[1] * x + d[5] * y + d[9] * z + d[13] - y, d[2] * x + d[6] * y + d[10] * z + d[14] - z), t = Math.hypot(d[0] - 1, d[1], d[2], d[4], d[5] - 1, d[6], d[8], d[9], d[10] - 1);
  return (a + t * 12) * BLR.k * h / Math.max(V.dist([x, y, z], camP), 1) > .1;
}
function endBlur(near) {
  const gl = R.gl, w = gl.canvas.width, h = gl.canvas.height; if (!BLR.on) { BLR.prev = BLR.vp; return; }
  depth(false); target(CLD.vf); let u = use(BLR.cam_); const D_ = u.uD = CLD.sc.depthTexture;
  u.uA = BLR.vp; u.uB = BLR.prev; u.uCam = camP; u.uR = camR; u.uU = camU; u.uF = camF;
  u.uT = [Math.tan(fov / 2) * aspect, Math.tan(fov / 2)]; u.uNF = [near, 32000]; u.uFull = [w, h]; u.uK = BLR.k; draw(R.quad);
  movers = movers.filter(q => moves(q[1], q[2], h));
  if (movers.length) {
    target(CLD.vo); depth(true, false); poly(-2, -8); u = use(BLR.obj);
    u.uVP = R.vp; u.uA = BLR.vp; u.uB = BLR.prev; u.uFull = [w, h]; u.uK = BLR.k;
    const B = batch('blur', 7), L = B.add(movers); B.end(); B.go(L, q => { u.uDl = q[2]; });
    poly(); depth(false);
  }
  target(PST.a); u = use(BLR.out); u.uC = CLD.co.texture; u.uV = CLD.vf.texture; u.uD = D_; u.uFull = [w, h]; u.uNF = [near, 32000]; draw(R.quad); depth(true); BLR.prev = BLR.vp;
}
