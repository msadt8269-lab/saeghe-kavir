'use strict';
/* پراکندگی جو: ریلی (مولکول‌های هوا)، می (گرد و غبار) و جذب ازون.
   برای هر زمان روز، آسمان یک بار با پیمایش پرتو حساب و در بافت کوچکی ذخیره می‌شود.
   رنگ خورشید و نور محیط هم از همان محاسبه درمی‌آید. ضریب‌ها بر متر و برای سطح دریا هستند. */
const ATM = { R0: 6360e3, R1: 6460e3, bR: [5.802e-6, 13.558e-6, 33.1e-6], bO: [.65e-6, 1.881e-6, .085e-6], bM: 3.996e-6, HR: 8000, HM: 1200, N: 64 };
const aces = x => clamp(x * (2.51 * x + .03) / (x * (2.43 * x + .59) + .14), 0, 1), toDisplay = c => c.map(v => Math.pow(aces(v), 1 / 2.2));
function density(h) { return [Math.exp(-h / ATM.HR), Math.exp(-h / ATM.HM), Math.max(0, 1 - Math.abs(h - 25000) / 15000)]; }
function toEdge(h, mu, R) { const r = ATM.R0 + h, b = r * mu; return -b + Math.sqrt(Math.max(0, b * b - r * r + R * R)); }
const heightAt = (h, mu, t) => { const r = ATM.R0 + h; return Math.sqrt(r * r + t * t + 2 * r * t * mu) - ATM.R0; };
// T = { sun, power, tint, haze }؛ خروجی روی خود T می‌ماند
function buildAtmosphere(T) {
  if (T.lut) return T;
  const { N, bR, bO, bM } = ATM, haze = bM * T.haze, E = T.tint.map(c => c * T.power * Math.PI), sy = T.sun[1];
  const ext = (o, i) => Math.exp(-(bR[i] * o[0] + haze * 1.11 * o[1] + bO[i] * o[2]));
  // گذردهی به سمت خورشید در ارتفاع‌های مختلف
  const SH = 160, sunT = Array.from({ length: SH }, (_, k) => {
    const h = (k / (SH - 1)) ** 2 * 100e3, L = toEdge(h, sy, ATM.R1), o = [0, 0, 0], n = 48;
    for (let i = 0; i < n; i++) { const a = (i / n) ** 2 * L, b = ((i + 1) / n) ** 2 * L, d = density(Math.max(0, heightAt(h, sy, (a + b) / 2))); for (let c = 0; c < 3; c++) o[c] += d[c] * (b - a); }
    return [0, 1, 2].map(i => ext(o, i));
  });
  const sunAt = h => { const f = Math.sqrt(clamp(h / 100e3, 0, 1)) * (SH - 1), k = Math.min(f | 0, SH - 2); return V.lerp(sunT[k], sunT[k + 1], f - k); };
  const data = new Float32Array(N * N * 4 * 3), h0 = 400;
  for (let j = 0; j < N; j++) { // پراکندگی تک‌باره با تقریبِ ارتفاع‌محور به سمت خورشید وابسته نیست؛ جهت در تابع فاز می‌آید
    const y = (j / (N - 1)) ** 2, L = toEdge(h0, y, ATM.R1), o = [0, 0, 0], R3 = [0, 0, 0], M3 = [0, 0, 0], I3 = [0, 0, 0], n = 56;
    for (let i = 0; i < n; i++) {
      const a = (i / n) ** 2.2 * L, b = ((i + 1) / n) ** 2.2 * L, ds = b - a, h = Math.max(0, heightAt(h0, y, (a + b) / 2)), d = density(h), s = sunAt(h);
      for (let c = 0; c < 3; c++) o[c] += d[c] * ds * .5;
      for (let c = 0; c < 3; c++) { const t = ext(o, c) * E[c] * ds; R3[c] += t * bR[c] * d[0] * s[c]; M3[c] += t * haze * d[1] * s[c]; I3[c] += t * (bR[c] * d[0] + haze * d[1]) * Math.sqrt(s[c]) * .8 * Math.min(1, sy * 3 + .25); } // I3: پراکندگی چندباره، همسانگرد
      for (let c = 0; c < 3; c++) o[c] += d[c] * ds * .5;
    }
    for (let i = 0; i < N; i++) [R3, M3, I3].forEach((v, l) => data.set([v[0], v[1], v[2], 1], (l * N * N + j * N + i) * 4));
  }
  const L_ = T.lut = new THREE.DataArrayTexture(half(data), N, N, 3); L_.type = THREE.HalfFloatType; L_.minFilter = L_.magFilter = THREE.LinearFilter; L_.needsUpdate = true;
  const sky = (d) => { const j = Math.round(Math.sqrt(Math.max(d[1], 0)) * (N - 1)), mu = V.dot(d, T.sun), at = (l, c) => data[(l * N * N + j * N) * 4 + c], g = .76; return [0, 1, 2].map(c => at(0, c) * .0597 * (1 + mu * mu) + at(1, c) * .0796 * (1 - g * g) / Math.pow(1 + g * g - 2 * g * mu, 1.5) + at(2, c) * .0796); };
  T.sunL = sunAt(500).map((c, i) => c * E[i] / Math.PI);
  let amb = [0, 0, 0]; const na = 24, ne = 12; // میانگین کسینوسی نیم‌کره
  for (let e = 0; e < ne; e++) for (let a = 0; a < na; a++) { const y = Math.sqrt((e + .5) / ne), r = Math.sqrt(1 - y * y), p = a / na * 6.2832; amb = V.add(amb, sky([Math.cos(p) * r, y, Math.sin(p) * r]), 1 / na / ne); }
  T.ambL = amb.map(v => v + T.floor);
  const side = V.norm([-T.sun[2], .03, T.sun[0]]); T.horD = toDisplay(sky(side)); T.partL = toDisplay(V.add(T.ambL, T.sunL, .4)).map(v => Math.min(1.1, v * 1.15));
  T.bRv = bR; T.bMv = haze * 1.11; return T;
}
const SKY_GLSL = `precision highp sampler2DArray;
uniform sampler2DArray uSky;uniform vec3 uSun,uSunC,uAmb,uBR;uniform float uBM,uAer;
vec3 skyL(vec3 d,float peak){float y=max(d.y,0.),v=(sqrt(y)*63.+.5)/64.;d=normalize(vec3(d.x,y,d.z));float mu=dot(d,uSun),g=.76*peak;
  vec3 r=texture(uSky,vec3(.5,v,0.)).rgb,m=texture(uSky,vec3(.5,v,1.)).rgb,i=texture(uSky,vec3(.5,v,2.)).rgb;
  return r*.0597*(1.+mu*mu)+m*.0796*(1.-g*g)/pow(1.+g*g-2.*g*mu,1.5)+i*.0796;}
// گذردهی بین دو ارتفاع؛ غبار نزدیک زمین غلیظ‌تر است
vec3 trans(float a,float b,float d){float h=b-a;vec2 H=vec2(8000.,1200.),q=abs(h)<2.?exp(-a/H):H*(exp(-a/H)-exp(-b/H))/h;return exp(-(uBR*q.x+uBM*q.y)*d*uAer);}
vec3 tone(vec3 o){return pow(clamp(o*(2.51*o+.03)/(o*(2.43*o+.59)+.14),0.,1.),vec3(1./2.2));}
`;
const SKY_FS = `varying vec2 q;uniform vec3 uR,uU,uF;uniform vec2 uT;uniform float uNight,uCamY;
float cl(vec2 p){return ns(p*1.3)*.5+ns(p*vec2(2.6,5.))*.28+ns(p*vec2(6.,14.))*.15+ns(p*vec2(17.,31.))*.07;}
void main(){
  vec3 d=normalize(uF+uR*q.x*uT.x+uU*q.y*uT.y),c=skyL(d,1.);float s=dot(d,uSun);
  if(d.y<0.){ // زمینِ بی‌نهایت دور، پشت لبهٔ نقشه
    float t=min(max(uCamY,20.)/-d.y,90000.);vec3 T=trans(uCamY,0.,t);c=vec3(.31,.24,.155)*(uSunC*uSun.y+uAmb)*T+c*(1.-T);
  }else{
    if(uNight>.5)c+=uSunC*9.*smoothstep(.99978,.99983,s); // قرص ماه
    else{float a=acos(min(s,1.)),R=.0085+.0045*exp(-max(uSun.y,0.)*9.),k=clamp(a/R,0.,1.),mu=sqrt(1.-k*k); // خورشید: لبهٔ تیره‌تر از وسط، نزدیک افق کمی بزرگ‌تر
      c+=uSunC*mix(vec3(1),vec3(1.,.86,.66),1.-mu)*70.*(.45+.55*mu)*smoothstep(R,R*.93,a);c+=uSunC*(1.5*exp(-a*70.)+.30*exp(-a*17.)+.05*exp(-a*5.));} // هالهٔ دور قرص
    if(d.y>.015){vec2 p=d.xz/(d.y+.10);float k=cl(p),a=smoothstep(.5,.82,k);
      float lit=exp(-max(cl(p+uSun.xz*.09)-.42,0.)*4.5),fw=.0796*.51/pow(1.49-1.4*s,1.5); // سایهٔ خود ابر و درخشش لبه رو به خورشید
      vec3 cc=uSunC*(.34*lit+fw*2.2*lit)+uAmb*.75;vec3 T=trans(uCamY,5000.,5500./(d.y+.04)*.55);
      vec2 g=floor(p*90.);c+=uNight*(1.-a)*step(.9985,h2(g))*h2(g+3.)*.35*smoothstep(.02,.2,d.y);
      c=mix(c,cc*T+c*(1.-T),a*.42*smoothstep(.015,.12,d.y));}
  }
  c=tone(c);c+=(h2(gl_FragCoord.xy)-.5)/255.; // از نوارنوار شدن گرادیان جلوگیری می‌کند
  gl_FragColor=vec4(c,1.);
}`;
