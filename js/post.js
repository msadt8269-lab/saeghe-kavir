'use strict';
/* پرداخت نهایی تصویر: سایهٔ گوشه‌ها و تماس‌ها (AO)، درخشش نورهای تند، پرتو خورشید، تیزی و رنگ. شب، زیر هر چراغ هم لکهٔ نور کشیده می‌شود. */
const PST = { key: '', lv: 6 };
const AO_FS = `precision highp sampler2D;uniform sampler2D uD;uniform vec2 uT,uNF,uFull;uniform float uHf;varying vec2 q;
float lz(ivec2 p){float z=texelFetch(uD,clamp(p,ivec2(0),ivec2(uFull)-1),0).r;return 2.*uNF.x*uNF.y/(uNF.y+uNF.x-(z*2.-1.)*(uNF.y-uNF.x));}
vec3 ps(ivec2 p){float z=lz(p);return vec3(((vec2(p)+.5)/uFull*2.-1.)*uT*z,z);}
void main(){ivec2 p=ivec2(gl_FragCoord.xy)*int(uHf);vec3 P=ps(p);if(P.z>5000.){gl_FragColor=vec4(1);return;}
  int W=(P.z<3.?3:1)*int(uHf);vec3 a=ps(p+ivec2(W,0))-P,b=P-ps(p-ivec2(W,0)),c=ps(p+ivec2(0,W))-P,d=P-ps(p-ivec2(0,W));vec3 N=normalize(cross(abs(a.z)<abs(b.z)?a:b,abs(c.z)<abs(d.z)?c:d));if(N.z>0.)N=-N;
  float R=clamp(P.z*.045,uNF.x<1.?.45:.7,14.),r=min(R/(2.*P.z*uT.y),.09),s=0.;ivec2 g=ivec2(gl_FragCoord.xy)&3;float j=float((g.x*5+g.y*7+g.x*g.y*3)&15)/16.;
  for(int i=0;i<14;i++){float k=(float(i)+j)/14.,t=(float(i)*2.4+j*6.283);vec2 o=vec2(cos(t),sin(t))*r*sqrt(k);vec3 v=ps(p+ivec2(o*uFull.y))-P;float l=dot(v,v);s+=max(dot(v,N)-.0025*P.z-(uNF.x<1.?.006:.02),0.)/(l+R*R*.02)*R*smoothstep(R*R*2.2,R*R*.4,l);}
  float A=clamp(1.-s*.125*mix(.40,1.,smoothstep(.9,2.6,P.z)),0.,1.);gl_FragColor=vec4(mix(A*A*.35+A*.65,1.,smoothstep(2500.,5000.,P.z)));}`;
const BRT_FS = `precision highp sampler2D;uniform sampler2D uC;uniform float uEm;varying vec2 q;void main(){vec2 u=q*.5+.5,e=.75/vec2(textureSize(uC,0));vec3 s=vec3(0);for(int i=0;i<4;i++){vec4 t=min(textureLod(uC,u+e*vec2(i&1,i>>1)*2.-e,0.),1.);vec3 c=t.rgb;s+=c*c*max(1.-t.a-.02,0.)*uEm;float k=max(c.r,max(c.g,c.b));s+=c*smoothstep(.90,1.,k)*(.35+2.2*smoothstep(.97,1.,min(c.r,c.g)));}gl_FragColor=vec4(s*.25,1.);}`;
const DWN_FS = `precision highp sampler2D;uniform sampler2D uC;varying vec2 q;void main(){vec2 u=q*.5+.5,e=1./vec2(textureSize(uC,0));vec3 s=textureLod(uC,u,0.).rgb*4.;for(int i=0;i<4;i++)s+=textureLod(uC,u+e*(vec2(i&1,i>>1)*2.-1.),0.).rgb;for(int i=0;i<4;i++){float a=float(i)*1.5708;s+=textureLod(uC,u+e*2.*vec2(cos(a),sin(a)),0.).rgb;}gl_FragColor=vec4(s/12.,1.);}`;
const UPS_FS = `precision highp sampler2D;uniform sampler2D uC;uniform float uW;varying vec2 q;void main(){vec2 u=q*.5+.5,e=1./vec2(textureSize(uC,0));vec3 s=vec3(0);for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++)s+=textureLod(uC,u+e*vec2(x,y),0.).rgb*float((2-abs(x))*(2-abs(y)));gl_FragColor=vec4(s/16.*uW,1.);}`;
const FIN_FS = `precision highp sampler2D;precision highp sampler3D;uniform sampler2D uC,uB,uD;uniform sampler3D uLut;uniform vec2 uFull;uniform vec4 uSn;uniform vec3 uSc;uniform float uTm,uNt,uVs;varying vec2 q;
void main(){vec2 u=q*.5+.5,e=1./uFull;ivec2 p=ivec2(gl_FragCoord.xy);vec3 c=texelFetch(uC,p,0).rgb,n=vec3(0);for(int i=0;i<4;i++)n+=textureLod(uC,u+e*vec2(i==0?1:i==1?-1:0,i==2?1:i==3?-1:0),0.).rgb;n*=.25;
  vec3 fr=vec3(0);for(int i=0;i<4;i++){float a=float(i)*1.5708+.6;fr+=textureLod(uC,u+vec2(cos(a),sin(a))*vec2(uFull.y/uFull.x,1.)*(i%2==0?.006:.013),0.).rgb;}fr*=.25; // کنتراست موضعی: جزئیات درشت‌تر هم جان می‌گیرند
  c=clamp(c+clamp((c-n)*.55,-.07,.07)+clamp((c-fr)*.22,-.03,.05),0.,1.);
  vec3 b=textureLod(uB,u,0.).rgb;
  if(uSn.z>0.){vec2 d=(uSn.xy-u)/22.,s=u;float ig=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))),w=1.,g=0.;s+=d*ig;for(int i=0;i<22;i++){vec2 k=clamp(s,.001,.999);g+=step(1.,textureLod(uD,k,0.).r)*w*smoothstep(.55,1.,dot(textureLod(uC,k,0.).rgb,vec3(.33)))*step(abs(s.x-.5),.5)*step(abs(s.y-.5),.5);w*=.93;s+=d;} // پرتوهایی که از لای ابر و کوه رد می‌شوند
    float asp=uFull.x/uFull.y,r=length((u-uSn.xy)*vec2(asp,1.));b+=uSc*g/14.*uSn.z*.17*exp(-r*1.5);}
  if(uSn.z>0.){float o=0.;for(int i=0;i<13;i++){vec2 k=clamp(uSn.xy+vec2(cos(float(i)*2.4),sin(float(i)*2.4))*sqrt(float(i)/13.)*vec2(uFull.y/uFull.x,1.)*.011,0.,1.);o+=step(1.,textureLod(uD,k,0.).r)*smoothstep(.72,.97,dot(textureLod(uC,k,0.).rgb,vec3(.3333)));}o*=uSn.z/13.;
    if(o>0.){vec2 v=(u-uSn.xy)*vec2(uFull.x/uFull.y,1.);float r=length(v),t=atan(v.y,v.x),sp=pow(abs(cos(t*3.+.35)),90.)+.45*pow(abs(cos(t*4.-.6)),160.)+.25*pow(abs(cos(t*7.+1.1)),60.);b+=o*uSc*(.42*exp(-r*7.)+.16*exp(-r*2.2)+sp*.50*exp(-r*9.)*smoothstep(.0,.03,r));} // خیرگی و پرتوهای ستاره‌ای؛ پشت ابر و کوه و کابین کم می‌شود
    // بازتاب‌های عدسی، فقط وقتی خورشید پیداست
    if(o>0.&&max(abs(uSn.x-.5),abs(uSn.y-.5))<.5){float as=uFull.x/uFull.y;vec2 x=(vec2(.5)-uSn.xy);for(int i=0;i<5;i++){float k=i==0?.55:i==1?.85:i==2?1.35:i==3?1.7:2.15,rr=i==0?.018:i==1?.036:i==2?.024:i==3?.07:.11,l=length((u-uSn.xy-x*k)*vec2(as,1.));b+=o*(i==1?vec3(.05,.09,.06):i==3?vec3(.05,.035,.07):vec3(.08,.06,.035))*(smoothstep(rr,rr*.86,l)*(.35+.65*smoothstep(rr*.3,rr,l)));}}}
  c=1.-(1.-c)*(1.-min(b*.85,1.));
  if(uVs>.5){float g=dot(c,vec3(.3,.59,.11)),r=fract(sin(dot(floor(gl_FragCoord.xy/1.6)+fract(uTm*7.)*61.,vec2(12.9898,78.233)))*43758.5453)-.5;vec2 w=q*vec2(.80,.92);float vg=smoothstep(1.35,.55,dot(w,w));
    if(uVs>1.5){if(texelFetch(uD,p,0).r>=1.)g=.05;g=smoothstep(.04,.98,g)+r*.035;g*=.96+.04*sin(gl_FragCoord.y*1.6);gl_FragColor=vec4(vec3(g*.98,g,g*1.01)*mix(.55,1.,vg),1.);return;}
    g=pow(clamp(g*mix(.85,1.25,uNt)+.015,0.,1.),.72)+r*mix(.05,.10,uNt);gl_FragColor=vec4(mix(vec3(.01,.05,.035),vec3(.70,1.,.84),clamp(g,0.,1.))*mix(.12,1.,vg),1.);return;} // دید در شب و حرارتی
  c=textureLod(uLut,clamp(c,0.,1.)*(31./32.)+.5/32.,0.).rgb;
  vec2 v=q*vec2(.92,.82);c*=1.-.09*smoothstep(.5,1.6,dot(v,v));c+=(fract(sin(dot(gl_FragCoord.xy+fract(uTm)*61.,vec2(12.9898,78.233)))*43758.5453)-.5)*.012;gl_FragColor=vec4(c,1.);}`;
const POOL_VS = `attribute vec3 aP;uniform mat4 uVP;uniform vec3 uCam;varying vec3 k;void main(){vec3 p=ins(vec3(aP.x*13.,2.1,aP.z*13.-3.),aI)+aI.xyz;k=vec3(aP.xz,distance(uCam,aI.xyz));gl_Position=uVP*vec4(p,1.);}`;
const POOL_FS = `varying vec3 k;uniform float uK;void main(){float r=dot(k.xy,k.xy);if(r>1.)discard;float a=(1.-r)*(1.-r);gl_FragColor=vec4(vec3(1.,.72,.38)*a*uK*smoothstep(5200.,3200.,k.z),1.);}`;
function initPost() {
  for (const [k, fs] of [['ao', AO_FS], ['br', BRT_FS], ['dn', DWN_FS], ['up', UPS_FS], ['fin', FIN_FS]]) PST[k] = prog(QVS, fs); PST.pool = prog(INST_GLSL + POOL_VS, POOL_FS); PST.disc = upload(new Float32Array([-1, 0, -1, 0, 0, 0, 0, 0, 0, -1, 0, 1, 0, 0, 0, 0, 0, 0, 1, 0, 1, 0, 0, 0, 0, 0, 0, -1, 0, -1, 0, 0, 0, 0, 0, 0, 1, 0, 1, 0, 0, 0, 0, 0, 0, 1, 0, -1, 0, 0, 0, 0, 0, 0]));
}
function postTargets(w, h) {
  const key = w + 'x' + h; if (PST.key === key) return; PST.key = key; for (const t of PST.del || []) t.dispose();
  const hf = PST.f = w * h > 5e6 ? PST.hf ?? 4 : 2; /* سایهٔ گوشه‌ها و نور هوا در ۴K یک‌چهارم، وگرنه یک‌دوم */ PST.a = RT(w, h, { lin: true }); PST.o = RT(Math.ceil(w / hf), Math.ceil(h / hf), { fmt: THREE.RedFormat }); PST.v = RT(Math.ceil(w / hf), Math.ceil(h / hf), { hdr: R.hdr }); PST.b = Array.from({ length: PST.lv }, (_, i) => RT(Math.max(2, w >> i + 1), Math.max(2, h >> i + 1), { hdr: R.hdr, lin: true })); PST.del = [PST.a, PST.o, PST.v, ...PST.b];
}
const passTo = (t, p) => { target(t); return use(p); };
function ambientOcclusion(near) { const u = passTo(PST.o, PST.ao), gl = R.gl; u.uHf = PST.f; u.uD = CLD.sc.depthTexture; u.uT = [Math.tan(fov / 2) * aspect, Math.tan(fov / 2)]; u.uNF = [near, 32000]; u.uFull = [gl.canvas.width, gl.canvas.height]; draw(R.quad); }
function lampPools() { // لکهٔ نور زیر چراغ‌ها، فقط در تاریکی
  const k = { night: .95, dusk: .2 }[G.time], t = W.inst && W.inst.find(t => t.id === 'lamp'); if (!k || !t || SEA) return; const u = use(PST.pool); u.uVP = R.vp; u.uCam = camP; u.uK = k; blend('screen'); depth(true, false); poly(-3, -14);
  for (const c of t.cells) if (inView(c.p, c.r + 14, 5200)) drawRun(PST.disc, t.I, c.a, c.n);
  poly(); depth(true); blend(); lampCones(k * .55, t);
}
function finalPass(T, vis = 0) {
  const gl = R.gl, B = PST.b, src = (BLR.on ? PST.a : CLD.co).texture; depth(false); let u = passTo(B[0], PST.br); u.uC = src; u.uEm = { night: 4.2, dusk: 3.4, dawn: 2.2 }[G.time] ?? .9; draw(R.quad);
  for (let i = 1; i < B.length; i++) { passTo(B[i], PST.dn).uC = B[i - 1].texture; draw(R.quad); }
  blend('add'); for (let i = B.length - 1; i > 0; i--) { u = passTo(B[i - 1], PST.up); u.uC = B[i].texture; u.uW = .82; draw(R.quad); } blend();
  u = passTo(null, PST.fin); u.uB = B[0].texture; u.uD = CLD.sc.depthTexture; u.uC = src; u.uFull = [gl.canvas.width, gl.canvas.height]; u.uTm = waterT % 10; u.uNt = T.night; u.uVs = vis; u.uLut = gradeLut();
  const s = T.sun, z = V.dot(s, camF), tn = Math.tan(fov / 2), x = V.dot(s, camR) / z / tn / aspect * .5 + .5, y = V.dot(s, camU) / z / tn * .5 + .5, off = Math.max(Math.abs(x - .5), Math.abs(y - .5)); u.uSn = [x, y, z > .1 && !T.night ? smooth(1.1, .45, off) : 0, 0]; const m = Math.max(...T.sunL) || 1; u.uSc = T.sunL.map(v => .35 + .65 * v / m); draw(R.quad); depth(true);
}
