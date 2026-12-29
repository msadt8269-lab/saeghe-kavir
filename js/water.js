'use strict';
/* دریاچه و شیدر موج. دوازده موج با جهت و طول متفاوت جمع می‌شوند (سرعت هر کدام از رابطهٔ واقعی موج آب عمیق)،
   به‌علاوهٔ حلقه‌هایی که انفجار، سقوط و پرواز پایین روی آب می‌سازند. */
let SEA = null; // نقشهٔ دریا (sea.js): وقتی پر است خشکی کشیده نمی‌شود و همه‌جا جز عرشهٔ ناو آب است
let lake = null, waterT = 0, ripples = [], ripI = 0;
const RIP = 16;
// شعاع بی‌بعد: ۱ یعنی لبهٔ آب؛ ساحل با چند موج زاویه‌ای نامنظم می‌شود
function lakeE(x, z) { const L = lake, u = (x - L.x) / L.rx, v = (z - L.z) / L.rz, a = Math.atan2(v, u); return Math.hypot(u, v) / (1 + .13 * Math.sin(3 * a + L.ph) + .08 * Math.sin(5 * a + L.ph * 2) + .05 * Math.sin(9 * a - L.ph)); }
const onWater = (x, z) => SEA ? !onDeck(x, z) && !(SEA.isle && isleH(x, z) > .3) : !!lake && Math.abs(x - lake.x) < lake.rx * 1.4 && Math.abs(z - lake.z) < lake.rz * 1.4 && lakeE(x, z) < 1.15 && bedAt(x, z) < lake.y;
function carveLake(seed, wadi) { // کاسهٔ دریاچه پایین‌دست مسیل خشک است
  const g = RNG(seed + 41), s = Math.sign(wadi); lake = { x: s * (seed ? g.r(2500, 3300) : 2650), z: seed ? g.r(4000, 5400) : 4400, rx: seed ? g.r(1150, 1550) : 1450, rz: seed ? g.r(900, 1350) : 1200, ph: g.r(0, 6.28), y: 0 };
  let h = 0; for (let i = 0; i < 40; i++) { const a = i / 40 * 6.2832; h += bedAt(lake.x + Math.cos(a) * lake.rx * 1.15, lake.z + Math.sin(a) * lake.rz * 1.15) / 40; } lake.y = Math.max(6, h * .7);
  for (let j = 0; j < ROW; j++) for (let i = 0; i < ROW; i++) {
    const x = i * CELL - WORLD, z = j * CELL - WORLD; if (Math.abs(x - lake.x) > lake.rx * 2.1 || Math.abs(z - lake.z) > lake.rz * 2.1) continue;
    const e = lakeE(x, z), k = j * ROW + i; if (e > 1.6) continue;
    const basin = e < 1 ? lake.y - 48 * Math.pow(1 - e * e, .85) : lake.y + (e - 1) * 55; HM[k] = lerp(basin, HM[k], smooth(1.02, 1.6, e) * smooth(0, 900, Math.abs(x) + (e > 1 ? 400 : 900)));
  }
}
function buildLake() { // شبکهٔ آب؛ عمق هر نقطه در رنگ رأس ذخیره می‌شود
  const s = 28, L = lake, nx = Math.ceil(L.rx * 2.7 / s), nz = Math.ceil(L.rz * 2.7 / s), out = [], dep = new Float32Array((nx + 1) * (nz + 1)), X = i => L.x + (i - nx / 2) * s, Z = j => L.z + (j - nz / 2) * s;
  for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) dep[j * (nx + 1) + i] = lakeE(X(i), Z(j)) < 1.2 ? L.y - bedAt(X(i), Z(j)) : -9;
  const D = (i, j) => dep[j * (nx + 1) + i], put = (i, j) => out.push(X(i), L.y, Z(j), 0, 1, 0, D(i, j), 0, 0);
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { if (Math.max(D(i, j), D(i + 1, j), D(i, j + 1), D(i + 1, j + 1)) < -1) continue; put(i, j); put(i, j + 1); put(i + 1, j + 1); put(i, j); put(i + 1, j + 1); put(i + 1, j); }
  ripples = []; return new Float32Array(out);
}
function ripple(x, z, power) { ripples[ripI++ % RIP] = { x, z, t: waterT, p: power }; }
function splash(p, size) { // ستون آب و مه
  const y = lake.y; ripple(p[0], p[2], clamp(size / 22, .35, 2.4));
  for (let i = 0, n = 8 + size * .4 | 0; i < n; i++) { const a = rnd(6.28), r = rnd(.1, .5) * size, u = rnd(.6, 1.6) * size; puff([p[0], y + 1, p[2]], [Math.cos(a) * r, u, Math.sin(a) * r], rnd(1.2, 2.4), size * .22, size * .75, [.86, .92, .95], { a: .7, g: 22, drag: .5 }); }
  for (let i = 0; i < 7; i++) { const a = i * .9; puff([p[0], y + 2, p[2]], [Math.cos(a) * size * 1.1, 3, Math.sin(a) * size * 1.1], rnd(2, 3.5), size * .5, size * 1.5, [.8, .87, .9], { a: .4, drag: 1.3 }); }
}
function wake(c, dt) { // جتی که پایین پرواز کند پشتش رد آب می‌گذارد
  const h = c.pos[1] - lake.y; if (h > 75 || h < 0 || !onWater(c.pos[0], c.pos[2])) return; const k = 1 - h / 75, b = V.add(c.pos, c.ax.f, -c.spec.rad * 2);
  c.wakeT = (c.wakeT || 0) - dt; if (c.wakeT <= 0) { c.wakeT = .28; ripple(b[0], b[2], .25 + k * .5); }
  if (Math.random() < dt * 60 * k) for (const s of [1, -1]) { const q = V.add(b, c.ax.r, s * rnd(1, c.spec.rad)); puff([q[0], lake.y + 1, q[2]], [c.ax.r[0] * s * 14, rnd(5, 13), c.ax.r[2] * s * 14], rnd(.9, 1.8), 2.5, 13, [.85, .91, .94], { a: .42 * k + .1, g: 7, drag: .8 }); }
}
const WAVE_GLSL = `uniform float uTm;
void wv(int i,out vec2 d,out float k){float f=float(i),a=sin(f*2.4+.7)*(.3+f*.085);k=.055*pow(1.42,f);d=mat2(cos(a),sin(a),-sin(a),cos(a))*vec2(.86,.51);}
// قلهٔ تیز و درهٔ پهن؛ xy شیب و z ارتفاع
vec3 wave(int i,vec2 p,float amp){vec2 d;float k;wv(i,d,k);float h=dot(d,p)*k-sqrt(9.8*k)*uTm+float(i)*1.7,e=exp(sin(h)-1.);return vec3(d*cos(h)*e,(e-.47)/k)*amp;}
`;
const WATER_VS = `attribute vec3 aP,aC;uniform mat4 uVP;varying vec3 vW;varying float vD;
void main(){vec3 p=aP;float s=smoothstep(.3,7.,aC.x),y=0.;for(int i=0;i<3;i++)y+=wave(i,p.xz,.06).z;p.y+=y*s;vW=p;vD=aC.x;gl_Position=uVP*vec4(p,1.);}`;
const WATER_FS = `varying vec3 vW;varying float vD;uniform vec3 uCam;uniform vec4 uRp[16];uniform float uCalm;
void main(){
  vec3 V=uCam-vW;float dist=length(V);V/=dist;vec2 p=vW.xz,fw=fwidth(p);float fp=max(fw.x,fw.y);
  float gust=ns(p*.0035-vec2(.86,.51)*uTm*.022)*.65+ns(p*.011-vec2(.86,.51)*uTm*.05)*.35,am=(.045+.075*gust)*uCalm; // وزش باد لکه‌لکه روی آب می‌دود
  vec2 q=p+9.*vec2(ns(p*.021),ns(p*.021+7.));vec2 g=vec2(0);float hgt=0.,cr=0.,var=.0006,cal=smoothstep(0.,6.,vD)*.75+.25;
  for(int i=0;i<12;i++){vec2 d;float k;wv(i,d,k);float w=smoothstep(2.2,.6,k*fp);if(w>0.){vec3 s=wave(i,q,am*cal);g+=s.xy*w;hgt+=s.z*w;if(i>1&&i<8)cr+=s.z*k/am*w;}var+=am*am*.17*(1.-w*w)*cal;}
  float foam=0.;
  for(int i=0;i<16;i++){vec4 r=uRp[i];if(r.w<=0.)continue;vec2 e=p-r.xy;float d=length(e)+.01,a=r.z,x=d-a*26.-4.,sp=9.+a*7.; // حلقه‌ها پهن و کم‌رنگ می‌شوند
    if(abs(x)<sp*2.6){float en=exp(-x*x/(sp*sp))*r.w*exp(-a*.42)*smoothstep(2.4,.7,.34*fp);g+=e/d*cos(x*.34)*en*.5;foam+=smoothstep(.45,1.3,en*(sin(x*.34)*.5+.6));}
    float c=4.+r.w*13.+a*2.5;foam+=exp(-d*d/(c*c))*exp(-a*.33)*r.w*.8;}
  vec3 n=normalize(vec3(-g.x,1.,-g.y));float nv=max(dot(n,V),.015),nl=max(dot(n,uSun),0.),sh=cloudShadow(vW)*sunVis(vW,vec3(0.,1.,0.));vec3 sun=uSunC*sh;
  // رنگ داخل آب: نور سرخ زودتر جذب می‌شود، پس کم‌عمق فیروزه‌ای و عمیق آبی تیره است
  float dep=max(vD+hgt,0.);vec3 ab=exp(-dep*vec3(.42,.105,.085)),E=sun*max(uSun.y,.05)*.96+uAmb;
  float bn=ns(p*.16)*.6+ns(p*.05)*.4,cau=pow(1.-abs(sin(p.x*.35+ns(p*.2+uTm*.35)*5.)*sin(p.y*.31+ns(p*.2-uTm*.3)*5.)),4.)*smoothstep(7.,1.,dep)*sh*smoothstep(1.5,.3,fp);
  vec3 body=vec3(.36,.27,.17)*(.75+.4*bn)*(1.+cau*1.2)*ab*ab+vec3(.012,.062,.068)*(1.-ab);
  body*=E;body+=uSunC*sh*vec3(.01,.06,.05)*max(hgt,0.)*pow(max(dot(-V,uSun)*.5+.5,0.),3.)*.35; // عبور نور از قلهٔ موج
  float F=.02+.98*pow(1.-max(nv,sqrt(var)*.9),5.);vec3 r=reflect(-V,n);r.y=abs(r.y)+.01;r=normalize(r);
  vec3 sky=skyL(r,.55);
  if(uCl.x>0.&&r.y>.02){vec2 cp=p+r.xz/r.y*(2100.-vW.y);float far=length(cp-p),c=cover(cp),o=0.;if(c>.01)for(int i=0;i<3;i++){float y=1750.+float(i)*380.;o+=dens(vec3(p.x,0.,p.y)+vec3(r.x,0.,r.z)/r.y*(y-vW.y)+vec3(0.,y,0.),c,2.,0.);}
    float a=(1.-exp(-o*4.5))*smoothstep(26000.,9000.,far)*smoothstep(.0,.16,c);sky=mix(sky,uSunC*.27+uAmb*.85,a);} // بازتاب ابرها
  if(uRfK.y>0.){vec2 vd=normalize(V.xz+1e-5);float gz=min(1.,dist/60.+.25);vec4 m=mirr(vec2(dot(n.xz,vec2(vd.y,-vd.x))*.22,dot(n.xz,vd)*.30)*gz,sqrt(var)*1.1*gz);sky=sky*(1.-m.a)+m.rgb;} // کوه، ناو و جت‌ها روی آب
  float al=clamp(sqrt(var*2.+.0009),.03,.5),a2=al*al;vec3 H=normalize(uSun+V);float nh=max(dot(n,H),0.),D=nh*nh*(a2-1.)+1.;D=a2/(D*D);float k=al*.5,vis=.25/((nv*(1.-k)+k)*(nl*(1.-k)+k));
  vec3 o=body*(1.-F)+sky*F+sun*min(D*vis,90.)*nl*(.02+.98*pow(1.-max(dot(V,H),0.),5.));
  // کف: نوارهای ساحل، قلهٔ موج‌های بلند و جای برخورد
  float fn=ns(p*.55+uTm*.12)*.55+ns(p*1.9-uTm*.2)*.45;fn=mix(fn,.5,smoothstep(.6,3.,fp));
  float band=sin(vD*2.1+uTm*.9+ns(p*.03)*7.);foam+=smoothstep(3.4,.2,vD)*smoothstep(.1,.95,band)*.8+smoothstep(.7,.05,vD)*.6;
  foam+=smoothstep(1.05,1.9,cr+gust*.9-.35)*smoothstep(.45,.7,gust)*.6;
  float fo=clamp(foam,0.,1.)*smoothstep(.75-foam*.6,.95-foam*.35,fn+.18);o=mix(o,vec3(.72,.76,.77)*(sun*max(uSun.y,.1)+uAmb),fo*.88);
  vec3 T=trans(uCam.y,vW.y,dist);o=o*T+skyL(-V,.86)*(1.-T);
  gl_FragColor=vec4(tone(o),clamp(smoothstep(-.25,1.3,vD+hgt*.25)+fo*.5,0.,1.)*smoothstep(-.8,-.1,vD));
}`;
function initWater(NOISE) { R.water = prog(WAVE_GLSL + WATER_VS, NOISE + SKY_GLSL + CLOUD_GLSL + SHADOW_GLSL + WAVE_GLSL + MIRROR_GLSL + WATER_FS); R.water.u.uN = R.noise; }
const ripData = new Float32Array(RIP * 4);
function drawWater(air) {
  const back = R.cur, u = use(R.water); air(u); u.uVP = R.vp; u.uCam = camP; u.uCl = cloudParams(); u.uTm = waterT; u.uCalm = SEA ? 1 : .55; const mk = MIR.on && Math.abs(MIR.y - lake.y) < .01; u.uRfK = mk ? MIR.uk : [0, 0, 0, 0]; u.uRf = mk ? MIR.t.texture : null;
  for (let i = 0; i < RIP; i++) { const r = ripples[i], a = r ? waterT - r.t : 99; ripData.set(a < 11 ? [r.x, r.z, a, r.p] : [0, 0, 0, 0], i * 4); } u.uRp = ripData;
  blend('alpha'); draw(W.water); blend(); use(back);
}
