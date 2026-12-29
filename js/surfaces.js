'use strict';
/* بافت‌های PBR رویه‌ای. هیچ عکسی در کار نیست: کارت گرافیک هنگام شروع هر جنس را در دو آرایهٔ بافت می‌سازد.
   آرایهٔ A = رنگ (ضریب، میانگین ۰٫۵) + سایهٔ درزها (برای شن، سنگ و سنگ‌ریزه: ارتفاع، چون با ارتفاع قاطی می‌شوند)
   آرایهٔ B = نرمال xy + زبری + فلزی بودن
   هر جنس شیدر کوچک خودش را دارد تا همه هم‌زمان ساخته شوند. نرمال و سایهٔ درز از نقشهٔ ارتفاع ۳۲ بیتی حساب می‌شود. */
const TEX = 1024;
const SURF_LIB = `
#define uL float(LAY)
uniform float uMode;varying vec2 q;
float h1(vec2 p){vec3 a=fract(vec3(p.xyx)*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
float H(vec2 p){return h1(p+uL*17.);}
float pn(vec2 p,vec2 P){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);
  return mix(mix(H(mod(i,P)),H(mod(i+vec2(1,0),P)),f.x),mix(H(mod(i+vec2(0,1),P)),H(mod(i+1.,P)),f.x),f.y);}
float pn(vec2 p,float P){return pn(p,vec2(P));}
float fb(vec2 u,float P){float s=0.,a=.5;for(int i=0;i<6;i++){s+=a*pn(u*P,P);P*=2.;a*=.5;}return s/.985;}
vec3 vor(vec2 u,float P){vec2 p=u*P,i=floor(p),f=fract(p);float a=9.,b=9.,id=0.;
  for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 o=vec2(x,y),c=mod(i+o,P);vec2 r=o+vec2(h1(c+3.),h1(c+57.))*.9-f;float d=dot(r,r);if(d<a){b=a;a=d;id=h1(c+91.);}else if(d<b)b=d;}
  return vec3(sqrt(a),sqrt(b),id);}
// پاره‌خط‌های پراکنده با جهت تصادفی: ساقهٔ کاه و خراش
float seg(vec2 u,float P,float w,float ln,float dn){vec2 p=u*P,i=floor(p),f=fract(p);float o=0.;
  for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 k=vec2(x,y),c=mod(i+k,P);if(h1(c+13.)>dn)continue;vec2 r=f-k-vec2(h1(c+5.),h1(c+71.));float a=h1(c+33.)*6.2832,L=ln*(.4+.6*h1(c+19.));vec2 d=vec2(cos(a),sin(a));float t=dot(r,d),e=abs(dot(r,vec2(-d.y,d.x))+t*t*.12);o=max(o,smoothstep(w,w*.35,e)*smoothstep(L,L*.8,abs(t)));}return o;}
float straw(vec2 u,float P,float w){return seg(u,P,w,.55,.8);}
float scr(vec2 u,float P,float w){return seg(u,P,w*P*.5,.95,.45);}
`;
// نام، تندی برجستگی، شیدر. ترتیب همین فهرست شمارهٔ لایه است
const SURF = [
  // 0: شن: موج باد، دانه و سنگ‌ریزه
  ['ground', 8, `
    float w=sin(6.28318*(u.y*18.+u.x*5.)+f*13.)*.5+.5;vec3 v=vor(u,34.);float pb=step(.86,v.z)*smoothstep(.36,.2,v.x);
    h=w*w*.2*smoothstep(.35,.6,fb(u+.3,3.))+f*.45+g*.05+g2*.04+pb*.24;r=.93-.12*pb;c=vec3(.40+.2*f)+(g-.5)*.13+(g2-.5)*.08;c*=mix(vec3(1),vec3(.74,.72,.72)+.3*fract(v.z*37.),pb);`],
  // 1: سنگ: یال، شکستگی و دانه
  ['rock', 20, `
    float k=fb(u+.2,6.),rd=1.-abs(k*2.-1.);vec2 z=u+(vec2(pn(u*8.,8.),pn(u*8.+5.,8.))-.5)*.09;vec3 v=vor(z,7.),v2=vor(z,19.);float cr=smoothstep(0.,.12,v.y-v.x)*.65+smoothstep(0.,.16,v2.y-v2.x)*.35;
    float sl=fb(vec2(u.x,u.y*3.)+vec2(0.,f*.12),4.);cr=mix(1.,cr,smoothstep(.45,.65,fb(u+.7,3.)));
    h=rd*.3+cr*.13+v.z*.1+sl*.42+g2*.04+f*.12;r=.86-.12*rd;c=vec3(.27+.24*f+.22*(sl-.3)+.05*(v.z-.5))*(.82+.2*cr)+(g-.5)*.08;c*=mix(vec3(1.1,.98,.86),vec3(.94,1.,1.05),k);`],
  // 2: آسفالت: سنگدانه، ترک و وصله
  ['asphalt', 11, `
    vec3 v=vor(u,96.),k=vor(u+(vec2(pn(u*12.,12.),pn(u*12.+4.,12.))-.5)*.1,4.);float cr=1.-smoothstep(0.,.022,k.y-k.x);cr*=step(.42,fb(u+.5,4.));
    h=(1.-v.x)*.3+f*.12-cr*.4+.25;r=.86-.2*smoothstep(.55,.7,f)+.1*cr;c=vec3(.40+.17*v.z+.16*(f-.5))*(1.-.6*cr);`],
  // 3: بتن: لکه، منفذ، درز قالب و شُرهٔ آب
  ['concrete', 13, `
    vec2 p=abs(fract(u*2.)-.5);float j=smoothstep(.494,.4985,max(p.x,p.y));vec2 t=abs(fract(u*4.)-.5)-.0;float hole=smoothstep(.045,.03,length(abs(fract(u*2.)-.5)-.36));
    vec3 v=vor(u,60.);float pore=step(.8,v.z)*smoothstep(.2,.1,v.x),st=pn(vec2(u.x*17.,u.y*2.),vec2(17.,2.))*pn(vec2(u.x*6.+3.,u.y*2.),vec2(6.,2.));
    h=.55+f*.16+g*.03-j*.3-hole*.3-pore*.18;r=.80+.12*f-.1*st;c=vec3(.42+.18*f)-st*.1-j*.1-hole*.16-pore*.1+(g-.5)*.035;c*=mix(vec3(1.04,1.,.94),vec3(.97,1.,1.03),pn(u*3.+1.,3.));`],
  // 4: ورق موج‌دار با زنگ
  ['sheet', 17, `
    float w=sin(6.28318*u.x*14.)*.5+.5,z=fb(u+.1,5.),dr=pn(vec2(u.x*70.,u.y*3.),vec2(70.,3.));float rs=smoothstep(.56,.72,z*.8+dr*.24+.03*g);
    vec2 s=abs(fract(vec2(u.x*7.,u.y*4.))-.5);float sc=smoothstep(.05,.035,length(s*vec2(1.,1.75)));float lap=smoothstep(.492,.498,abs(fract(u.y*2.)-.5));
    h=w*.5+sc*.12-lap*.2+rs*.05*g;r=mix(.38+.12*f,.88,rs);m=mix(.85,.05,rs);c=mix(vec3(.52+.08*(f-.5)),vec3(.44,.23,.12)*(.7+.6*g2),rs)-lap*.2;`],
  // 5: رنگ مات بدنهٔ هواپیما: پوست‌پرتقالی، خراش، لکهٔ روغن
  ['jet', 7, `
    float s1=pn(vec2(u.x*220.,u.y*5.),vec2(220.,5.)),s2=pn(vec2(u.x*5.+4.,u.y*180.),vec2(5.,180.)),sc=smoothstep(.93,.97,max(s1*smoothstep(.4,.7,pn(u*7.,7.)),s2*smoothstep(.5,.8,pn(u*6.+2.,6.))));float oil=smoothstep(.55,.8,pn(vec2(u.x*20.,u.y*2.),vec2(20.,2.))*f*1.7);
    h=.5+g*.035+f*.06-sc*.07;r=.46+.14*(f-.5)-.16*sc+.1*oil;m=.22+.6*sc;c=vec3(.49+.07*(f-.5)*2.)+sc*.12-oil*.09;`],
  // 6: اندود سیمانی: رد ماله، ترک مویی و جاهای ورآمده
  ['stucco', 12, `
    vec2 z=u+(vec2(pn(u*6.,6.),pn(u*6.+3.,6.))-.5)*.10;float tr=pn(vec2(z.x*46.,z.y*9.),vec2(46.,9.))*.5+pn(vec2(z.x*13.,z.y*38.)+5.,vec2(13.,38.))*.5;vec3 k=vor(z,3.),k2=vor(z+.31,8.);
    float cr=(1.-smoothstep(.0,.012,k.y-k.x))*smoothstep(.40,.52,fb(u+.5,3.))+(1.-smoothstep(0.,.02,k2.y-k2.x))*.6*smoothstep(.54,.62,fb(u+.8,4.));float q=fb(u+.37,5.),fl=smoothstep(.635,.650,q),rim=smoothstep(.60,.635,q)*(1.-fl);vec3 st=vor(u,70.);
    h=.62+f*.10+tr*.05+g*.03+rim*.03-min(cr,1.)*.16-fl*(.20-.10*(1.-st.x));r=mix(.90-.10*tr,.95,fl);c=vec3(.50+.13*(f-.5)+.07*(tr-.5))+(g-.5)*.03;c=mix(c,vec3(.40,.375,.345)+.09*(st.z-.5),fl);c*=1.-.40*min(cr,1.)*(1.-fl)-.0;`],
  // 7: کاهگل: ساقه‌های کاه، دانه و ترک خشکی
  ['mud', 8, `
    float t1=straw(u,26.,.030),t2=straw(u+.37,39.,.034),t3=straw(u+.71,60.,.045);float t=max(max(t1,t2),t3*.8);vec2 z=u+(vec2(pn(u*9.,9.),pn(u*9.+4.,9.))-.5)*.08;vec3 k=vor(z,5.),v=vor(u,52.);float cr=(1.-smoothstep(0.,.035,k.y-k.x))*smoothstep(.44,.58,fb(u+.2,4.)),pt=step(.80,v.z)*smoothstep(.30,.12,v.x),sm=pn(vec2(z.x*8.,z.y*26.),vec2(8.,26.));
    h=.42+f*.30+sm*.07+g*.05+g2*.04+t*.10-cr*.22-pt*.10;r=.95-.10*t;c=vec3(.49+.16*(f-.5)+.05*(sm-.5))+(g-.5)*.07+(g2-.5)*.06;c*=mix(vec3(1.04,1.,.95),vec3(.95,1.,1.04),pn(u*5.,5.));c=mix(c,vec3(.70,.62,.44)*(.8+.4*g2),t*.75);c*=1.-.45*cr-.25*pt;`],
  // 8: خشت و ملات
  ['brick', 9, `
    vec2 z=u+(vec2(pn(u*32.,32.),pn(u*32.+7.,32.))-.5)*.0055,b=z*vec2(8.,16.);b.x+=.5*mod(floor(b.y),2.);vec2 id=mod(floor(b),vec2(8.,16.)),p=abs(fract(b)-.5);float d=min((.5-p.x)*2.,.5-p.y),n1=h1(id+3.),n2=h1(id+41.);d-=.030*pn(u*48.,48.);float br=smoothstep(.035,.105,d),t=straw(u+.2,44.,.035);
    float ch=smoothstep(.62,.70,pn(u*20.+n1*0.,20.)*.7+g2*.2+.12*n2);h=.20+br*(.42+.14*n1+.08*f-.16*ch)+g*.05+g2*.05+t*.04;r=.94-.04*br;vec3 bc=mix(vec3(.50,.44,.385),vec3(.58,.50,.41),n2)*(.80+.36*n1)*(.86+.28*f);c=mix(vec3(.47,.44,.40)*(.85+.3*g2),bc,br);c=mix(c,vec3(.66,.58,.42),t*.45);c*=1.-.18*ch*br;`],
  // 9: پارچهٔ ریپ‌استاپ: تار و پود، خط‌های تقویتی، چروک و رنگ‌رفتگی
  ['cloth', 9, `
    vec2 w=u*vec2(128.);vec2 i=floor(w),q=fract(w)-.5;float ov=mod(i.x+i.y,2.),th=ov>.5?cos(q.x*3.1416)*(.62+.38*cos(q.y*3.1416)):cos(q.y*3.1416)*(.62+.38*cos(q.x*3.1416)),yn=ov>.5?h1(vec2(i.x,7.)):h1(vec2(i.y,29.));vec2 rp=abs(fract(u*16.+.5)-.5)*16.*.5;float rs=1.-smoothstep(.25,.62,min(rp.x,rp.y));
    float w1=1.-abs(fb(u+.2,3.)*2.-1.),w2=1.-abs(fb(u+vec2(.6,.1),5.)*2.-1.),wr=smoothstep(.70,1.,w1)*.6+smoothstep(.76,1.,w2)*.4;h=.30+th*.055+rs*.035+wr*.30+f*.12;r=.90-.08*th+.04*rs;c=vec3(.485+.05*(yn-.5)+.05*(th-.6)+.10*(f-.5)+.07*wr)*(1.+.05*rs);`],
  // 10: پوست انسان: منفذ، شیارهای ریز و سرخی
  ['derm', 10, `
    vec2 z=u+(vec2(pn(u*16.,16.),pn(u*16.+3.,16.))-.5)*.02;vec3 v=vor(z,30.),v2=vor(z+.4,64.),p=vor(u+.17,38.);float cr=(1.-smoothstep(0.,.16,v.y-v.x))*.6+(1.-smoothstep(0.,.22,v2.y-v2.x))*.35,po=smoothstep(.26,.08,p.x)*step(.35,p.z);
    h=.62-cr*.07-po*.055+f*.08+g*.012;r=.45+.10*f+.08*cr+.06*po-.07*smoothstep(.5,.7,fb(u+.6,3.));float bl=fb(u+.3,3.)-.5,b2=pn(u*22.,22.)-.5;c=vec3(.50)+bl*vec3(.10,-.015,-.02)+b2*vec3(.035,.012,.012);c*=1.-.05*cr-.07*po;`],
  // 11: رنگ روی فولاد: لب‌پریدگی، آستر، زنگ و شُرهٔ آن
  ['steel', 9, `
    float q=fb(u+.13,9.)*.75+pn(u*64.,64.)*.17+g*.08,rg=smoothstep(.45,.62,fb(u+.61,3.)),lv=q+rg*.10;float chp=smoothstep(.690,.702,lv),pr=smoothstep(.672,.685,lv)*(1.-chp),ru=chp*smoothstep(.35,.60,fb(u+.27,7.)+.1);
    float dr=smoothstep(.56,.86,pn(vec2(u.x*58.,u.y*2.),vec2(58.,2.)))*smoothstep(.40,.66,fb(u+vec2(.61,.55),3.)),sc=scr(u,7.,.0035)+scr(u+.43,11.,.004)*.7,gr=fb(u+.8,6.);sc=min(sc,1.)*(1.-chp);
    h=.60+f*.10+g*.018-chp*.085-pr*.035+ru*g2*.06-sc*.035;m=mix(0.,.85,chp*(1.-ru))+.35*sc;r=.50+.16*(gr-.5)-.10*sc+.12*dr;r=mix(r,.93,ru);r=mix(r,.38,chp*(1.-ru));c=vec3(.50+.07*(f-.5)+.05*(gr-.5));c=mix(c,vec3(.44,.40,.36),pr);c=mix(c,vec3(.47,.46,.45),chp);c=mix(c,vec3(.40,.215,.115)*(.65+.7*g2),ru);c=mix(c,vec3(.43,.29,.19),dr*.30);c+=sc*.07;c*=1.-.14*smoothstep(.55,.75,gr);`],
  // 12: فلز لخت: خط پرداخت، خراش، گرما و لک
  ['bare', 6, `
    float b1=pn(vec2(u.x*6.,u.y*300.),vec2(6.,300.)),b2=pn(vec2(u.x*11.+3.,u.y*160.),vec2(11.,160.)),sc=min(scr(u,9.,.003)+scr(u+.37,15.,.0035),1.),dt=smoothstep(.55,.8,fb(u+.4,5.)),sm=fb(u+.75,4.);h=.55+f*.08+(b1-.5)*.030+(b2-.5)*.02-sc*.05;m=1.-.35*dt;r=.37+.16*(b1-.5)+.20*(sm-.5)+.30*dt-.05*sc;c=vec3(.50+.05*(b1-.5)+.08*(sm-.5))+sc*.08;c*=mix(vec3(1),vec3(.80,.70,.60),dt*.6);`],
  // 13: عرشه: روکش زبر ضدلغزش، ردِ غلتک و ساییدگی
  ['deck', 13, `
    vec3 v=vor(u,92.),v2=vor(u+.4,150.);float bp=smoothstep(.62,.10,v.x)*(.45+.55*v.z),b2=smoothstep(.55,.1,v2.x)*v2.z,rl=sin(6.28318*(u.y*22.+(pn(u*8.,8.)-.5)*.5))*.5+.5,wn=smoothstep(.52,.70,fb(u+.2,3.));h=.25+(bp*.42+b2*.14)*(1.-.60*wn)*(.6+.5*rl)+f*.10;r=.93-.28*wn*bp;m=0.;c=vec3(.47+.10*(f-.5)+.10*(bp-.4)+.05*(g-.5));c=mix(c,vec3(.56,.55,.54),wn*bp*.6);`],
  // 14: برگ: رگبرگ، رشته و لکهٔ خشکی
  ['leaf', 9, `
    float fi=pn(vec2(u.x*90.,u.y*6.),vec2(90.,6.)),f2=pn(vec2(u.x*170.+3.,u.y*9.),vec2(170.,9.));vec3 v=vor(u,16.),v2=vor(u+.3,44.);float vn=(1.-smoothstep(0.,.09,v.y-v.x))*.7+(1.-smoothstep(0.,.13,v2.y-v2.x))*.35,dy=smoothstep(.56,.70,fb(u+.5,5.));h=.45+fi*.14+f2*.06+vn*.16+f*.12;r=.58+.14*fi+.18*dy;c=vec3(.48+.10*(fi-.5)+.12*(f-.5))*mix(vec3(.97,1.04,.92),vec3(1.04,1.,.95),f2);c+=vn*.05;c=mix(c,vec3(.60,.50,.32),dy*.55);`],
  // 15: سنگ‌ریزهٔ فشرده در شن
  ['gravel', 20, `
    vec2 z=u+(vec2(pn(u*24.,24.),pn(u*24.+5.,24.))-.5)*.016;vec3 a=vor(z,15.),b=vor(z+.23,31.),e=vor(u+.5,70.);float ea=a.y-a.x,eb=b.y-b.x,ka=step(.56,a.z)*smoothstep(.03,.11,ea),kb=step(.45,b.z)*smoothstep(.03,.12,eb)*(1.-ka),ke=step(.55,e.z)*smoothstep(.45,.25,e.x)*(1.-ka)*(1.-kb);float da=sqrt(smoothstep(0.,.75,ea)),db=sqrt(smoothstep(0.,.8,eb));
    h=.16+f*.14+g*.03+ka*(.06+.50*da*(.6+.4*h1(vec2(a.z*13.,1.))))+kb*(.04+.28*db)+ke*.08+g2*.02;r=.93-.14*ka-.08*kb;vec3 sa=vec3(.50,.465,.415)*(.85+.3*f)+(g-.5)*.10;float ia=h1(vec2(a.z*371.,2.)),ib=h1(vec2(b.z*531.,5.));c=mix(sa,mix(vec3(.36,.35,.35),vec3(.62,.56,.49),ia)*(.86+.28*g2),ka);c=mix(c,mix(vec3(.38,.36,.35),vec3(.64,.58,.50),ib)*(.86+.28*g2),kb);c=mix(c,vec3(.44+.2*fract(e.z*29.)),ke*.7);`],
  // ۱۶ به بعد فقط عکس دارند (photos.js): شن موج‌دار، گل ترک‌خورده، صخرهٔ لایه‌لایه، دیوار بتنی، چوب، پوست درخت، زنگ، خاک شخم، سبزه، جین، بام
  ...['dune', 'crack', 'strata', 'wallc', 'wood', 'bark', 'rust', 'field', 'grass', 'twill', 'roof'].map(n => [n, 0, '']),
];
const TL = Object.fromEntries(SURF.map((s, i) => [s[0], i]));
function buildTextures() {
  const VS = `attribute vec3 aP;varying vec2 q;void main(){q=aP.xy*.5+.5;gl_Position=vec4(aP.xy,0.,1.);}`;
  const pic = SURF.map(s => PHOTO[s[0]]), gen = SURF.map((s, i) => pic[i] ? null : prog(VS, `#define LAY ${i}\n` + SURF_LIB + `void main(){vec2 u=q;float h,r,m=0.;vec3 c=vec3(.5);float f=fb(u,4.),g=pn(u*256.,256.),g2=pn(u*128.+9.,128.);
${s[2]}
gl_FragColor=uMode<.5?vec4(h,clamp(r,.04,1.),clamp(m,0.,1.),0.):vec4(clamp(c,0.,1.),1.);}`));
  // بافت نهایی: mode صفر رنگ و سایهٔ درز، mode یک نرمال و زبری و فلز
  const fin = prog(VS, `uniform sampler2D uH,uC;uniform float uMode,uK,uRaw;varying vec2 q;float hh(ivec2 p){return texelFetch(uH,p&${TEX - 1},0).x;}
void main(){ivec2 p=ivec2(gl_FragCoord.xy);vec4 o=texelFetch(uH,p,0);if(uMode>.5){vec2 n=-vec2(hh(p+ivec2(1,0))-hh(p-ivec2(1,0)),hh(p+ivec2(0,1))-hh(p-ivec2(0,1)))*${TEX / 2}.*uK*.006;n/=sqrt(1.+dot(n,n));gl_FragColor=vec4(n*.5+.5,o.y,o.z);return;}
  float a=0.;for(int i=0;i<24;i++){float t=float(i)*2.4,R=1.5+float(i)*1.1;a+=max(hh(p+ivec2(round(vec2(cos(t),sin(t))*R)))-o.x-.004*R,0.)/(.03+.012*R);}a=1.-clamp(a/24.*uK*.075,0.,.85);
  gl_FragColor=vec4(texelFetch(uC,p,0).rgb,uRaw>.5?clamp(o.x,0.,1.):a);}`);
  // چیدن عکس در لایه؛ تا عکس باز نشده جایش خاکستری ساده است (mode دو و سه)
  const pho = prog(VS, `uniform sampler2D uI,uH;uniform float uMode;varying vec2 q;float g(ivec2 p,int x,int y){return texelFetch(uH,p+ivec2(x,1-y)*${TEX},0).r;}
void main(){ivec2 p=ivec2(gl_FragCoord.xy);if(uMode>1.5){gl_FragColor=uMode>2.5?vec4(.5,.5,.85,0.):vec4(.5,.5,.5,.6);return;}gl_FragColor=uMode<.5?vec4(texelFetch(uI,p,0).rgb,g(p,1,1)):vec4(g(p,0,0),g(p,1,0),clamp(g(p,0,1),.04,1.),0.);}`);
  const hT = RT(TEX, TEX, { x: { type: R.hdr ? THREE.FloatType : THREE.HalfFloatType } }), cT = RT(TEX, TEX), N = SURF.length;
  R.tex = [0, 1].map(() => new THREE.WebGLArrayRenderTarget(TEX, TEX, N, { depthBuffer: false, generateMipmaps: false, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, anisotropy: R.aniso }));
  const arr = R.tex, mips = () => { for (const t of arr) { target(t, N - 1); t.texture.generateMipmaps = true; resolve(); t.texture.generateMipmaps = false; } };
  inside(() => {
    for (let i = 0; i < N; i++) {
      let u; if (pic[i]) { u = use(pho); for (const k of [0, 1]) { target(R.tex[k], i); u.uMode = 2 + k; draw(R.quad); } continue; }
      u = use(gen[i]); target(hT); u.uMode = 0; draw(R.quad); target(cT); u.uMode = 1; draw(R.quad);
      u = use(fin); u.uH = hT.texture; u.uC = cT.texture; u.uK = SURF[i][1]; u.uRaw = i === TL.ground || i === TL.rock || i === TL.gravel ? 1 : 0; for (const k of [0, 1]) { target(R.tex[k], i); u.uMode = k; draw(R.quad); }
    }
    mips();
  });
  for (const p of [...gen, fin]) if (p) p.m.dispose(); hT.dispose(); cT.dispose(); R.tex = R.tex.map(t => t.texture);
  const m = R.main.u; m.uTA = R.tex[0]; m.uTB = R.tex[1];
  const open = async s => { const g = new Image(); g.src = s; await g.decode(); const t = new THREE.Texture(g); t.generateMipmaps = false; t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t; };
  R.photos = Promise.all(pic.map(async (a, i) => a && [i, await open(a[0]), await open(a[1])])).then(L => {
    depth(false); inside(() => { for (const x of L) if (x) { const u = use(pho); u.uI = x[1]; u.uH = x[2]; for (const k of [0, 1]) { target(arr[k], x[0]); u.uMode = k; draw(R.quad); } } mips(); target(null); }); depth(true);
    for (const x of L) if (x) { x[1].dispose(); x[2].dispose(); } pho.m.dispose(); for (const k in PHOTO) delete PHOTO[k]; return true;
  });
}
