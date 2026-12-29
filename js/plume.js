'use strict';
/* شعلهٔ موتور. جت خروجی پرفشار بعد از نازل باز و بسته می‌شود و لوزی‌های شوک می‌سازد؛ فاصلهٔ لوزی‌ها از رابطهٔ پرانتل:
   λ = 1.306 · D · √(Mj² − 1) و Mj از نسبت فشار نازل به هوای بیرون می‌آید، پس با ارتفاع و گاز عوض می‌شود. */
const PLM = { list: [], heat: [], light: [0, 0, 0, 0] };
const PLUME_VS = `attribute vec3 aP;uniform mat4 uVP,uM;varying vec3 vW;void main(){vec4 w=uM*vec4(aP,1.);vW=w.xyz;gl_Position=uVP*w;}`;
const PLUME_FS = `varying vec3 vW;uniform sampler2D uD;uniform vec3 uCam,uO,uRt,uUp,uBk,uF;uniform vec2 uNF,uSh;uniform vec4 uP,uQ;uniform float uTm;
// uP: شعاع، طول شعله، فاصلهٔ شوک، پس‌سوز   uQ: دور موتور، تاریکی محیط، بذر، انبساط
float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec2 a=i.xy+i.z*37.17,b=a+37.17;float x=mix(mix(h2(a),h2(a+vec2(1,0)),f.x),mix(h2(a+vec2(0,1)),h2(a+vec2(1,1)),f.x),f.y),y=mix(mix(h2(b),h2(b+vec2(1,0)),f.x),mix(h2(b+vec2(0,1)),h2(b+vec2(1,1)),f.x),f.y);return mix(x,y,f.z);}
void main(){
  vec3 d=vW-uCam;float far=length(d);d/=far;float z=texelFetch(uD,ivec2(gl_FragCoord.xy),0).r;z=2.*uNF.x*uNF.y/(uNF.y+uNF.x-(z*2.-1.)*(uNF.y-uNF.x));float lim=z/max(dot(d,uF),.05);
  vec3 o=uCam-uO,ro=vec3(dot(o,uRt),dot(o,uUp),dot(o,uBk)),rd=vec3(dot(d,uRt),dot(d,uUp),dot(d,uBk));float R=uP.x,L=uP.y;vec3 hb=vec3(R*2.*uSh.x,R*2.*uSh.y,L*.5+.4),c=vec3(0.,0.,L*.5-.4),iv=1./(rd+vec3(1e-5)),a=(c-hb-ro)*iv,b=(c+hb-ro)*iv,mn=min(a,b),mx=max(a,b);
  float t0=max(max(mn.x,mn.y),max(mn.z,0.)),t1=min(min(mx.x,mx.y),min(mx.z,lim));if(t1<=t0)discard;
  float ig=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))),st=(t1-t0)/34.;vec3 E=vec3(0);float ab=uP.w;
  for(int i=0;i<34;i++){vec3 p=ro+rd*(t0+(float(i)+ig)*st);float s=p.z/R,r=length(p.xy/uSh)/R,u=clamp(p.z/L,0.,1.);
    // دهانهٔ داغ نازل: بدون پس‌سوز سرخ تیره، با پس‌سوز زرد سفید
    float mouth=smoothstep(.95,.6,r)*smoothstep(.55,0.,abs(s+.25));E+=mouth*mix(vec3(.5,.07,.012)*uQ.x*uQ.x*(.35+uQ.y),vec3(5.,2.5,.95),ab)*st/R*1.6;
    if(ab<=.002||p.z<0.)continue;
    float cell=p.z/uP.z,k=floor(cell+.5),ph=cell-k,wob=n3(vec3(p.xy/R*1.6,s*.9-uTm*46.)+uQ.z),nb=n3(vec3(p.xy/R*3.4,s*2.2-uTm*70.)+uQ.z);
    float Rj=(1.+uQ.w*abs(sin(3.1416*cell))*exp(-cell*.28))*(1.-.62*u*u)+(wob-.5)*(.12+.55*u),core=smoothstep(Rj,Rj*.35,r),edge=smoothstep(.34,0.,abs(r-Rj*.88));
    float fade=(1.-smoothstep(.45,1.,u+(wob-.5)*.35))*(.65+.7*nb);
    // لوزی‌های ماخ: پشت هر شوک گاز دوباره داغ می‌شود و سوخت نسوخته آتش می‌گیرد
    float dia=k>.5?smoothstep(.62*(1.-abs(ph)*2.4),0.,r)*smoothstep(.36,.04,abs(ph))*exp(-(k-1.)*.36):0.;
    vec3 e=core*mix(vec3(2.1,.95,.26),vec3(1.7,.36,.05),u)*1.05+edge*mix(vec3(.22,.24,1.05),vec3(.85,.22,.12),smoothstep(.08,.6,u))*.6+dia*vec3(9.,5.6,3.4)*(1.-u);
    e+=smoothstep(1.1,.1,r)*exp(-s*.8)*vec3(3.6,1.9,.8);E+=e*fade*ab*st/R*.62;}
  E*=.75+.75*uQ.y;vec3 q=1.-exp(-E);gl_FragColor=vec4(q,max(q.r,max(q.g,q.b))*(.82-.3*uQ.y));}`;
function initPlume(NOISE) { PLM.p = prog(PLUME_VS, NOISE + PLUME_FS); const m = new Mesh(0).box(0, -1, .5, 2, 2, 1, [1, 1, 1]); m.quad([-1, -1, 0], [1, -1, 0], [1, -1, 1], [-1, -1, 1], [1, 1, 1]); PLM.box = upload(m); /* box کف ندارد و بدون آن شعله از بالا دیده نمی‌شد */ }
// برای هر موتور: محل نازل، شعاع، طول و فاصلهٔ شوک؛ نزدیک‌ترین پس‌سوز صحنه را هم روشن می‌کند
function collectPlumes(shown, T) {
  PLM.list = []; PLM.heat = []; PLM.light = [0, 0, 0, 0]; let ld = 1e9; const px = 1 / Math.tan(fov / 2);
  for (const { c, l, dl } of shown) {
    const p = c.spec; if (l > 6000 || !p.eng.length) continue; const a = c.ax, menu = G.mode === 'menu', ab = AERO[p.id].wet <= AERO[p.id].dry ? 0 : menu ? smooth(-.2, .5, Math.sin(menuT * .5)) : c.fuel === 0 ? 0 : abOf(c), rpm = menu ? 1 : Math.min(1, (c.spool ?? c.thr) / .8), y = Math.max(0, c.pos[1]), M = (c.speed || 200) / 330;
    const npr = (2.1 + 1.5 * rpm + .5 * ab) * Math.pow(1 + .2 * M * M, 2.6) * (101325 / airAt(y).p) ** .55, g = 1.3, Mj = Math.sqrt(2 / (g - 1) * (Math.pow(npr, (g - 1) / g) - 1));
    for (const x of p.eng) {
      const rad = .43 * p.es * (1 + .22 * ab), o = V.add(V.add(V.add(c.pos, a.f, -p.ez), a.r, x), a.u, p.ey || 0), D = 2 * rad, cell = 1.306 * D * Math.sqrt(Math.max(Mj * Mj - 1, .1)), len = ab > .002 ? D * (3.5 + 8.5 * ab) * (.93 + rnd(.1)) : .5;
      PLM.list.push({ o, a, rad, len, cell, ab, rpm, sh: p.id === 'f22' ? [1.2, .74] : [1, 1], seed: x * 3.7 + (c.t * 0), ex: clamp(.1 + (npr - 3.5) * .035, .06, .32) });
      if (ab > .05 && l < 2500) movers.push([W.meshes.flame, M4.basis(o, a.r, a.u, a.f, p.es, p.es, len / 5), dl]);
      if (l < 900 && PLM.heat.length < 6) { const A = heatPt(V.add(o, a.f, -.5)), B = heatPt(V.add(o, a.f, -(9 + 16 * ab))); if (A && B) PLM.heat.push({ s: [A[0], A[1], B[0], B[1]], w: [rad * 1.2 * px / A[2] * .5, rad * 4 * px / B[2] * .5, Math.min(A[2], B[2]), .35 * rpm + .65 * ab] }); }
      if (ab > .05 && l < ld) { ld = l; PLM.light = [...V.add(o, a.f, -rad * 3), 9 * ab * p.eng.length * (.92 + rnd(.16))]; }
    }
  }
}
function heatPt(p) { const m = R.vp, w = m[3] * p[0] + m[7] * p[1] + m[11] * p[2] + m[15]; if (w < 1) return null; return [(m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12]) / w * .5 + .5, (m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13]) / w * .5 + .5, w]; }
function drawPlumes(near) {
  if (!PLM.list.length) return; const u = use(PLM.p), dark = { night: 1, dusk: .45, dawn: .25, day: 0 }[G.time] ?? 0; u.uD = CLD.sc.depthTexture; u.uVP = R.vp; u.uCam = camP; u.uF = camF; u.uNF = [near, 32000]; u.uTm = waterT % 60;
  blend('pre'); ST.side = THREE.BackSide;
  for (const q of PLM.list) { u.uO = q.o; u.uRt = q.a.r; u.uUp = q.a.u; u.uBk = V.mul(q.a.f, -1); u.uSh = q.sh; u.uP = [q.rad, q.len, q.cell, q.ab]; u.uQ = [q.rpm, dark, q.seed, q.ex]; u.uM = M4.basis(V.add(q.o, q.a.f, .8), q.a.r, q.a.u, q.a.f, q.rad * 2 * q.sh[0], q.rad * 2 * q.sh[1], q.len + .8); draw(PLM.box); }
  ST.side = THREE.DoubleSide; blend();
}
const heatA = new Float32Array(24), heatB = new Float32Array(24);
function heatUniforms(u) { heatA.fill(0); heatB.fill(0); PLM.heat.forEach((q, i) => { heatA.set(q.s, i * 4); heatB.set(q.w, i * 4); }); u.uHa = heatA; u.uHb = heatB; u.uTm = waterT % 60; }
