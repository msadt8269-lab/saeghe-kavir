'use strict';
/* نور حجمی. از دوربین تا هر سطح ۱۴ گام برداشته می‌شود و در هر گام از نقشه‌های سایه، سایهٔ کوه و سایهٔ ابر پرسیده می‌شود که غبار آنجا آفتاب می‌گیرد یا نه.
   نور انفجار و پس‌سوز هم غبار اطرافش را روشن می‌کند. شب، زیر چراغ‌ها مخروط نور کشیده می‌شود. */
const VOL_FS = `varying vec2 q;uniform sampler2D uD;uniform vec3 uCam,uR,uU,uF;uniform float uHf;uniform vec2 uT,uNF,uFull,uDust;uniform vec4 uFl;
float smp(vec3 p){vec3 a=vec3(dot(p,uSR),dot(p,uSU),-dot(p,uSun));for(int i=0;i<4;i++){int k=i==2?3:i==3?2:i;vec3 e=a-uSC[k].xyz;float r=uSC[k].w;if(max(abs(e.x),abs(e.y))<r*.96&&abs(e.z)<r)return texture(uSM,vec3((e.xy/r*.5+.5)*.5+vec2(k&1,k>>1)*.5,(e.z+r+1494.)/(2.*r+1500.)));}return 1.;}
float cls(vec3 p){if(uCl.x<=0.)return 1.;float k=1./max(uSun.y,.14);vec3 w=p+uSun*(2050.-p.y)*k;float c=cover(w.xz);return c<=.01||p.y>2050.?1.:.12+.88*exp(-dens(w,c,1.,0.)*13.);}
void main(){vec3 r=uF+uR*q.x*uT.x+uU*q.y*uT.y;float rl=length(r);vec3 d=r/rl;ivec2 px=ivec2(gl_FragCoord.xy);
  float z=texelFetch(uD,min(px*int(uHf),ivec2(uFull)-1),0).r,far=2.*uNF.x*uNF.y/(uNF.y+uNF.x-(z*2.-1.)*(uNF.y-uNF.x))*rl,tm=min(far,9000.);if(d.y>.02)tm=min(tm,max(1800.-uCam.y,60.)/d.y);
  ivec2 g=px&3;int m=g.x^g.y;float j=(float(((m&1)<<3)|((g.y&1)<<2)|(m&2)|((g.y&2)>>1))+.5)/16.; // همان الگوی ۴×۴ که ترکیب نهایی میانگینش را می‌گیرد
  float mu=dot(d,uSun),ph=.0796*(1.-.5476)/pow(1.5476-1.48*mu,1.5)+.012,L=0.,D=0.,W=1e-5,T=1.,t0=0.;
  if(uDust.x>0.)for(int i=0;i<14;i++){float t1=tm*pow(float(i+1)/14.,1.7),t=mix(t0,t1,j),s=t1-t0;t0=t1;vec3 p=uCam+d*t;float h=max(p.y,0.),w=uDust.x*exp(-h/uDust.y)*s;if(w<1e-7)continue;
    float v=terrainSun(p);if(v>.01)v*=smp(p);if(v>.01)v*=cls(p);float a=exp(-w);L+=T*(1.-a)*v;D+=w*(1.-v);W+=w;T*=a;}
  vec3 o=uSunC*L*ph;if(uFl.w>0.){vec3 l=uFl.xyz-uCam;float b=dot(l,d),h=sqrt(max(dot(l,l)-b*b,0.)+3.);o+=vec3(1.,.5,.2)*uFl.w*(.0004+uDust.x)*(atan((min(far,2500.)-b)/h)+atan(b/h))/h;}
  gl_FragColor=vec4(min(o,vec3(8.)),D/W*(1.-exp(-W*2.2)));}`;
const DUST = { dawn: [3.2e-5, 330], day: [2.2e-5, 420], dusk: [3.6e-5, 360], night: [5e-5, 260] };
const CONE_VS = `attribute vec3 aP,aN;uniform mat4 uVP;uniform vec3 uCam;varying vec3 k,v;varying float h,dd;void main(){vec3 p=ins(aP,aI)+aI.xyz;k=normalize(ins(aN,vec4(0.,0.,0.,64.+fract(aI.w))));v=uCam-p;dd=length(v);h=aP.y/9.1;gl_Position=uVP*vec4(p,1.);}`;
const CONE_FS = `varying vec3 k,v;varying float h,dd;uniform float uK;void main(){float f=abs(dot(normalize(k),v/dd));float a=f*f*(.10+.90*h*h*h)*smoothstep(0.,.12,h);gl_FragColor=vec4(vec3(1.,.74,.42)*a*uK*smoothstep(1500.,700.,dd)*smoothstep(1.,7.,dd),1.);}`;
const VOL = {};
function initAir(NOISE) {
  VOL.p = prog(QVS, NOISE + SKY_GLSL + CLOUD_GLSL + SHADOW_GLSL + VOL_FS); VOL.p.u.uN = R.noise; VOL.p.u.uSM = R.main.u.uSM; VOL.p.u.uTH = SH.th;
  VOL.cp = prog(INST_GLSL + CONE_VS, CONE_FS); const v = [], n = 20, pt = (i, y, r) => { const a = i / n * 6.2832; v.push(Math.cos(a) * r, y, Math.sin(a) * r - 2.1, Math.cos(a), .5, Math.sin(a), 0, 0, 0); };
  for (let i = 0; i < n; i++) { pt(i, 0, 5.6); pt(i + 1, 0, 5.6); pt(i + 1, 9.1, .22); pt(i, 0, 5.6); pt(i + 1, 9.1, .22); pt(i, 9.1, .22); } VOL.cone = upload(new Float32Array(v));
}
// خروجی در PST.v می‌ماند و هنگام ترکیب ابر و صحنه اضافه می‌شود
function airLight(air, near) {
  const u = passTo(PST.v, VOL.p), gl = R.gl, d = DUST[G.time] || DUST.dawn, c = cine && cine.list[cine.i]; air(u); u.uCl = cloudParams(); u.uD = CLD.sc.depthTexture; u.uCam = camP; u.uR = camR; u.uU = camU; u.uF = camF;
  u.uT = [Math.tan(fov / 2) * aspect, Math.tan(fov / 2)]; u.uNF = [near, 32000]; u.uHf = PST.f; u.uFull = [gl.canvas.width, gl.canvas.height]; u.uDust = visMode() === 2 || c && c.room ? [0, 1] : d; u.uFl = visMode() === 2 ? [0, 0, 0, 0] : VOL.fl || [0, 0, 0, 0]; draw(R.quad);
}
function lampCones(k, t) { const u = use(VOL.cp); u.uVP = R.vp; u.uCam = camP; u.uK = k; blend('screen'); depth(true, false); for (const c of t.cells) if (inView(c.p, c.r + 14, 1500)) drawRun(VOL.cone, t.I, c.a, c.n); depth(true); blend(); }
