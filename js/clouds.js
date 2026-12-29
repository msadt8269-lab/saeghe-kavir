'use strict';
/* ابر حجمی. صحنه اول در یک بافر جدا کشیده می‌شود، بعد ابر با وضوح کمتر و با توجه به عمق صحنه
   پیمایش می‌شود و در آخر، دوتا با هم ترکیب می‌شوند. نویز سه‌بعدی را کارت گرافیک هنگام شروع می‌سازد. */
const COVER = { clear: 0, few: .40, many: .66 }, NOISE3 = 128;
const N3_FS = `uniform float uZ;varying vec2 q;
vec3 h3(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.xxy+p.yxx)*p.zyx);}
float gr(vec3 i,vec3 f,vec3 o,float P){return dot(normalize(h3(mod(i+o,P)+7.)*2.-1.001),f-o);}
float pe(vec3 u,float P){vec3 p=u*P,i=floor(p),f=fract(p),w=f*f*f*(f*(f*6.-15.)+10.);
  #define G(a,b,c) gr(i,f,vec3(a,b,c),P)
  return mix(mix(mix(G(0,0,0),G(1,0,0),w.x),mix(G(0,1,0),G(1,1,0),w.x),w.y),mix(mix(G(0,0,1),G(1,0,1),w.x),mix(G(0,1,1),G(1,1,1),w.x),w.y),w.z);}
float wo(vec3 u,float P){vec3 p=u*P,i=floor(p),f=fract(p);float m=1.;
  for(int z=-1;z<=1;z++)for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec3 o=vec3(x,y,z),r=o+h3(mod(i+o,P)+31.)-f;m=min(m,dot(r,r));}return 1.-sqrt(m);}
void main(){vec3 u=vec3(q,uZ);float p=0.,a=.5,P=4.;for(int i=0;i<5;i++){p+=a*pe(u,P);a*=.5;P*=2.;}p=clamp(p*1.15+.5,0.,1.);
  float w1=wo(u,5.),w2=wo(u,10.),w3=wo(u,20.),w4=wo(u,40.),wf=w1*.625+w2*.25+w3*.125;
  float s=clamp((p-(1.-wf)*.55)/(1.-(1.-wf)*.55),0.,1.);gl_FragColor=vec4(smoothstep(.02,.78,s),w2*.6+w3*.4,w3*.6+w4*.4,p);}`;
// چگالی ابر؛ هم در پیمایش ابر و هم برای سایه روی زمین به کار می‌رود
const CLOUD_GLSL = `precision highp sampler3D;
uniform sampler3D uN;uniform vec4 uCl; // پوشش، جابه‌جایی نقشه، باد، -
const float CB=1500.,CT=3100.;
float cover(vec2 p){vec2 q=(p+vec2(uCl.z,uCl.z*.4))/26000.+uCl.y;float c=textureLod(uN,vec3(q,.37),0.).a*.62+textureLod(uN,vec3(q*2.7,.71),0.).a*.38;return smoothstep(.72-uCl.x*.55,.94-uCl.x*.55,c);}
float dens(vec3 p,float c,float lod,float det){
  float h=(p.y-CB)/(CT-CB);if(h<=0.||h>=1.||c<=.01)return 0.;
  vec3 w=vec3(uCl.z,0.,uCl.z*.4);float top=.22+.75*c,pr=smoothstep(0.,.09,h)*(1.-smoothstep(top*.45,top,h));
  float b=mix(textureLod(uN,(p+w)/vec3(8800.,5200.,8800.),lod).r,textureLod(uN,(p+w*1.1)/vec3(3100.,2300.,3100.)+.37,lod).r,.36)*pr,t=1.-c*.97,d=clamp((b-t)/(1.-t),0.,1.);if(d<=0.)return 0.;
  if(det>0.){vec2 e=textureLod(uN,(p+w*1.3)/1150.,lod).gb;float k=e.x*.6+e.y*.4;if(lod<1.2){vec2 e2=textureLod(uN,(p+w*1.6)/330.,lod).gb;k=mix(k,e2.x*.6+e2.y*.4,.36*(1.-lod/1.2));}k=clamp((k-.24)*2.1,0.,1.);k=mix(k,1.-k,clamp(h*4.,0.,1.));d=clamp((d-k*.82*det)/(1.-k*.82*det),0.,1.);}
  return min(d*3.4,1.)*(.5+.75*h);}
float cloudShadow(vec3 p){if(uCl.x<=0.)return 1.;float k=1./max(uSun.y,.14),o=0.,c=cover(p.xz+uSun.xz*max(2050.-p.y,0.)*k);if(c<=.01)return 1.;
  for(int i=0;i<3;i++){float y=1720.+float(i)*330.;if(y>p.y)o+=dens(p+uSun*(y-p.y)*k,c,1.,0.);}return .16+.84*exp(-o*5.);}
`;
const CLOUD_FS = `varying vec2 q;uniform sampler2D uD;uniform vec3 uCam,uR,uU,uF;uniform vec2 uT,uNF,uFull;uniform float uSt,uFr;
const float SIG=.034;
float hg(float m,float g){return .0796*(1.-g*g)/pow(1.+g*g-2.*g*m,1.5);}
float sunDepth(vec3 p,float c,float lod){float o=0.,s=50.,t=0.;for(int i=0;i<5;i++){o+=dens(p+uSun*(t+s*.5),c,lod+float(i)*.4,i<1?1.:0.)*s;t+=s;s*=2.;}return o*SIG;}
void main(){
  vec3 r=uF+uR*q.x*uT.x+uU*q.y*uT.y;float rl=length(r);vec3 d=r/rl;
  float z=texelFetch(uD,ivec2(min((q*.5+.5)*uFull,uFull-1.)),0).r,far=z>=1.?1e9:2.*uNF.x*uNF.y/(uNF.y+uNF.x-(z*2.-1.)*(uNF.y-uNF.x))*rl;
  float iy=abs(d.y)<1e-4?1e4:1./d.y,a=(CB-uCam.y)*iy,b=(CT-uCam.y)*iy,t0=max(min(a,b),0.),t1=min(min(max(a,b),far),34000.);
  if(uCam.y>CB&&uCam.y<CT)t0=0.;
  if(t1<=t0){gl_FragColor=vec4(0);return;}
  ivec2 g=ivec2(gl_FragCoord.xy)&3;int m=g.x^g.y;float j=float(((m&1)<<3)|((g.y&1)<<2)|((m&2))|((g.y&2)>>1))/16.+.03;j=fract(j+uFr); // الگوی ۴×۴ که موقع ترکیب میانگین گرفته می‌شود
  float mu=dot(d,uSun),T=1.,t=t0,ta=0.,wa=0.;vec3 L=vec3(0);
  float p0=hg(mu,.78)*.55+hg(mu,-.22)*.45,p1=hg(mu,.38)*.6+hg(mu,-.1)*.4,p2=.0796;
  bool first=true;
  for(int i=0;i<90;i++){
    float st=(42.+t*.017)*uSt*(1.+(1.-T)*1.2);if(first){t+=st*j;first=false;}
    if(t>t1||T<.015)break;
    vec3 p=uCam+d*t;float lod=clamp(log2(max(t,1.)/5200.),0.,3.),c=cover(p.xz),x=dens(p,c,lod,smoothstep(26000.,13000.,t))*smoothstep(34000.,23000.,t);
    if(x>.001){
      float h=(p.y-CB)/(CT-CB),o=sunDepth(p,c,lod+.5),e=x*SIG*st,tr=exp(-e);
      float s=p0*exp(-o)+p1*.62*exp(-o*.32)+p2*.62*exp(-o*.1),pw=1.-.55*exp(-e*3.-o*1.5); // سه مرتبه پراکندگی چندباره
      vec3 l=uSunC*s*6.2*pw+uAmb*(.42+.75*h)+vec3(.34,.22,.13)*(uSunC*uSun.y+uAmb)*.22*(1.-h);
      L+=T*(1.-tr)*l;ta+=T*(1.-tr)*t;wa+=T*(1.-tr);T*=tr;t+=st;
    }else t+=st*(c<=.01?2.4:1.35);
  }
  float al=1.-T;if(al<.004){gl_FragColor=vec4(0);return;}
  ta/=wa;L/=wa;vec3 A=trans(uCam.y,uCam.y+d.y*ta,ta);L=L*A+skyL(d,.9)*(1.-A);
  gl_FragColor=vec4(tone(L)*al,al);
}`;
// همسایه‌ها با وزن عمق: هم الگوی نقطه‌ای را حذف می‌کند و هم لبهٔ هواپیما و کوه را تمیز نگه می‌دارد
const UNT_GLSL = `vec3 unT(vec3 c){vec3 x=pow(clamp(c,0.,.97),vec3(2.2)),a=2.51-2.43*x,b=.03-.59*x;return(sqrt(b*b+.56*a*x)-b)/(2.*a);}
`;
const COMP_FS = `precision highp sampler2D;` + UNT_GLSL + `varying vec2 q;uniform sampler2D uC,uD,uK,uAO,uVL;uniform vec2 uFull,uHalf,uNF;uniform float uOn,uTm,uHf;uniform vec4 uHa[6],uHb[6];
float lz(vec2 u){float z=texelFetch(uD,ivec2(min(u*uFull,uFull-1.)),0).r;return 2.*uNF.x*uNF.y/(uNF.y+uNF.x-(z*2.-1.)*(uNF.y-uNF.x));}
vec3 tn(vec3 o){return pow(clamp(o*(2.51*o+.03)/(o*(2.43*o+.59)+.14),0.,1.),vec3(1./2.2));}
void main(){vec2 u=q*.5+.5;vec2 of=vec2(0);float zz=lz(u);
  for(int i=0;i<6;i++){vec4 b=uHb[i];if(b.w<=0.||zz<b.z)continue;vec2 as=vec2(uFull.x/uFull.y,1.),p=u*as,a=uHa[i].xy*as,e=uHa[i].zw*as-a;float t=clamp(dot(p-a,e)/max(dot(e,e),1e-6),0.,1.),r=mix(b.x,b.y,t),d=length(p-a-e*t);if(d>r)continue; // هوای داغ پشت نازل تصویر پس‌زمینه را می‌لرزاند
    vec2 q=(p-a)/max(b.x,.002);float ph=uTm*38.;of+=vec2(sin(q.y*2.3+ph)+sin(q.x*3.1-ph*1.3),sin(q.x*2.7-ph*1.1)+sin(q.y*3.7+ph*.8))*r*.055*b.w*(1.-d/r)*(1.-t);}
  vec4 C=texelFetch(uC,ivec2(clamp(gl_FragCoord.xy+of*uFull.y,vec2(0),uFull-1.)),0);vec3 c=C.rgb;vec4 vl=vec4(0);
  {ivec2 h=ivec2(gl_FragCoord.xy-uHf*.5)/int(uHf),m=textureSize(uAO,0)-1;float s=0.,w=0.;for(int y=-1;y<3;y++)for(int x=-1;x<3;x++){ivec2 k=clamp(h+ivec2(x,y),ivec2(0),m);float n=lz((vec2(k)*uHf+.5)/uFull),g=1./(.02+abs(n-zz)/zz);s+=texelFetch(uAO,k,0).r*g;vl+=texelFetch(uVL,k,0)*g;w+=g;}vl/=w;c*=mix(vec3(1),mix(vec3(.10,.09,.11),vec3(1),s/w),.8);c*=1.-.45*vl.a;if(vl.r+vl.g>1e-4)c=max(c,tn(unT(c)+vl.rgb));}
  if(uOn<.5){gl_FragColor=vec4(c,C.a);return;}
  float z=lz(u);vec2 b=u*uHalf-1.5,f=fract(b);b=floor(b);vec4 k=vec4(0);float w=0.;
  for(int y=0;y<3;y++)for(int x=0;x<3;x++){vec2 v=vec2(x==0?1.-f.x:x==2?f.x:1.,y==0?1.-f.y:y==2?f.y:1.);vec2 e=clamp(b+vec2(x,y),vec2(0),uHalf-1.);float n=lz((e+.5)/uHalf),g=1./(1e-3+abs(n-z)/min(n,z));g=min(g,20.)*v.x*v.y;k+=texelFetch(uK,ivec2(e),0)*g;w+=g;}
  k/=w;gl_FragColor=vec4(c*(1.-k.a)+k.rgb,1.-(1.-C.a)*(1.-k.a));}`;
// انباشت زمانی: ابرِ فریم‌های قبل با حرکت دوربین جابه‌جا و با فریم تازه میانگین می‌شود؛ نقطه‌نقطه‌ها محو و جزئیات بیشتر می‌شود
const CTA_FS = `precision highp sampler2D;varying vec2 q;uniform sampler2D uC,uB;uniform vec3 uCam,uR,uU,uF;uniform vec2 uT;uniform mat4 uPV;uniform float uW;
void main(){ivec2 p=ivec2(gl_FragCoord.xy),m=textureSize(uC,0)-1;vec4 c=texelFetch(uC,p,0),a=c,b=c,s=vec4(0);for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec4 k=texelFetch(uC,clamp(p+ivec2(x,y),ivec2(0),m),0);a=min(a,k);b=max(b,k);s+=k;}
  vec3 d=normalize(uF+uR*q.x*uT.x+uU*q.y*uT.y);float H=uCam.y<1500.?1900.:uCam.y>3100.?2500.:-1.,t=H<0.?1800.:clamp((H-uCam.y)/(abs(d.y)<.02?.02:d.y),400.,24000.);vec4 z=uPV*vec4(uCam+d*t,1.);vec2 u=z.xy/z.w*.5+.5;
  if(uW>=1.||z.w<=0.||u.x<0.||u.y<0.||u.x>1.||u.y>1.){gl_FragColor=mix(c,s/9.,.6);return;}
  gl_FragColor=mix(clamp(textureLod(uB,u,0.),a-.02,b+.02),c,uW);}`;
const QVS = `attribute vec3 aP;varying vec2 q;void main(){q=aP.xy;gl_Position=vec4(aP.xy,0.,1.);}`;
const CLD = { div: 2, slow: 0 };
function initClouds() {
  const p = prog(QVS, N3_FS), u = use(p), W3 = THREE.RepeatWrapping, t = new THREE.WebGL3DRenderTarget(NOISE3, NOISE3, NOISE3, { depthBuffer: false, generateMipmaps: false, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, wrapS: W3, wrapT: W3 }); t.texture.wrapR = W3;
  inside(() => { for (let z = 0; z < NOISE3; z++) { target(t, z); u.uZ = (z + .5) / NOISE3; draw(R.quad); }
  t.texture.generateMipmaps = true; resolve(); }); R.noise = t.texture;
  CLD.march = prog(QVS, SKY_GLSL + CLOUD_GLSL + CLOUD_FS); CLD.comp = prog(QVS, COMP_FS); CLD.ta = prog(QVS, CTA_FS); CLD.march.u.uN = R.main.u.uN = R.noise;
}
function cloudTargets(w, h) {
  const key = w + 'x' + h + '/' + CLD.div; if (CLD.key === key) return; CLD.key = key; for (const t of CLD.del || []) t.dispose();
  // صحنه: چهار نمونه برای هر پیکسل؛ آخر کار با resolve در بافت رنگ و عمق جمع می‌شود
  const d = new THREE.DepthTexture(w, h, THREE.UnsignedInt248Type); d.format = THREE.DepthStencilFormat; CLD.sc = RT(w, h, { x: { depthBuffer: true, stencilBuffer: true, resolveStencilBuffer: false, depthTexture: d, samples: w * h > 5e6 ? CLD.big ?? 2 : 4 } });
  shown_(CLD.sc);
  const dv = CLD.div * (w * h > 5e6 ? 2 : 1); CLD.w = Math.ceil(w / dv); CLD.h = Math.ceil(h / dv); /* در ۴K ابر با همان تعداد نقطهٔ ۱۰۸۰ حساب می‌شود */ CLD.lo = RT(CLD.w, CLD.h); CLD.hi = [0, 1].map(() => RT(CLD.w, CLD.h, { hdr: R.hdr, lin: true })); CLD.pv = null; CLD.co = shown_(RT(w, h, { lin: true }));
  CLD.vf = RT(w, h); CLD.vo = RT(w, h, { x: { depthBuffer: true, stencilBuffer: true, depthTexture: d } }); CLD.vo.texture = CLD.vf.texture; // همان بافت سرعت، این بار با عمق صحنه
  CLD.del = [CLD.vo, CLD.sc, CLD.lo, ...CLD.hi, CLD.co, CLD.vf]; for (const t of CLD.del) { target(t); } target(null);
}
const cloudParams = () => [COVER[G.clouds] ?? COVER.few, (W.seed % 97) * .137 + .21, (G.mode === 'menu' ? menuT : G.t) * 9, 0];
function finishFrame(air, near) {
  const w = R.gl.canvas.width, h = R.gl.canvas.height, cl = cloudParams(), on = cl[0] > 0, D_ = CLD.sc.depthTexture; let u;
  resolve(R.scene); depth(false); // جسم‌های three آخر از همه در همین هدف کشیده می‌شوند
  if (on) {
    target(CLD.lo); u = use(CLD.march); air(u); u.uD = D_;
    u.uCl = cl; u.uCam = camP; u.uR = camR; u.uU = camU; u.uF = camF; u.uT = [Math.tan(fov / 2) * aspect, Math.tan(fov / 2)]; u.uNF = [near, 32000]; u.uFull = [w, h]; u.uSt = CLD.div > 2 ? 1.4 : 1; CLD.n = (CLD.n || 0) + 1; u.uFr = CLD.n * .618034 % 1; draw(R.quad);
    const a = CLD.hi[CLD.n & 1], b = CLD.hi[1 - (CLD.n & 1)], cut = !CLD.pv || V.dist(CLD.pc, camP) > 120 || CLD.pt !== G.time; 
    target(a); u = use(CLD.ta); u.uC = CLD.lo.texture; u.uB = b.texture; u.uCam = camP; u.uR = camR; u.uU = camU; u.uF = camF; u.uT = [Math.tan(fov / 2) * aspect, Math.tan(fov / 2)]; u.uPV = CLD.pv || R.vp; u.uW = cut ? 1 : .11; draw(R.quad);
    CLD.pv = R.vp; CLD.pc = camP.slice(); CLD.pt = G.time; CLD.comp.u.uK = a.texture;
  }
  ambientOcclusion(near); airLight(air, near); target(CLD.co); u = use(CLD.comp); u.uHf = PST.f; u.uC = CLD.sc.texture; u.uD = D_; u.uAO = PST.o.texture; u.uVL = PST.v.texture; if (!on) u.uK = CLD.lo.texture;
  u.uFull = [w, h]; u.uHalf = [CLD.w, CLD.h]; u.uNF = [near, 32000]; u.uOn = on ? 1 : 0; heatUniforms(u); draw(R.quad); R.nearPt(near); drawPlumes(near); depth(true); endBlur(near);
}
// اگر سیستم نرسد، وضوح ابر خودکار کم می‌شود
function cloudBudget(dt) {
  if (dt <= 0 || document.hidden || performance.now() < 15000) return; CLD.slow = lerp(CLD.slow, dt > .024 ? 1 : 0, .02); CLD.fast = dt < .0185 ? (CLD.fast || 0) + dt : Math.max(0, (CLD.fast || 0) - dt * 4);
  if (CLD.slow > .7) { if (CLD.div < 4) CLD.div++; else if (!RESO[G.res] && RES > .76) { RES *= .87; resize(); } CLD.slow = CLD.fast = 0; } // بعد از ابر، وضوح کل تصویر هم پله‌پله کم می‌شود؛ وضوح ثابت را دست نمی‌زنیم
  else if (CLD.fast > 8 && (CLD.up || 0) < 4 && (RES < 1 || CLD.div > 2)) { CLD.up = (CLD.up || 0) + 1; CLD.fast = 0; if (RES < 1) { RES = Math.min(1, RES / .87); resize(); } else CLD.div--; } // کندی گذرا بود؛ کیفیت برمی‌گردد
}
