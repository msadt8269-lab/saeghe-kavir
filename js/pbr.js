'use strict';
/* شیدر PBR صحنه. خود بافت‌ها در surfaces.js ساخته می‌شوند */
// شناسهٔ جنس در طول نرمال هر رأس ذخیره می‌شود (طول = شناسه + ۱) تا قالب رأس عوض نشود.
const MAT = { plain: 0, ground: 1, rock: 2, asphalt: 3, concrete: 4, metal: 5, glass: 6, paint: 7, bare: 8, skin: 9, leaf: 10, mud: 11, tile: 12, cloth: 13, plaster: 14, clad: 15, roof: 16, steel: 24, deck: 25, room: 26, wood: 27, bark: 28, woodz: 29, woodx: 30 };
const INST_GLSL = SKIN_GLSL + `attribute vec4 aI;vec3 ins(vec3 p,vec4 I){float a=fract(I.w)*6.283185,s=floor(I.w)/64.,c=cos(a),k=sin(a);return vec3(p.x*c+p.z*k,p.y,-p.x*k+p.z*c)*s;}`;
const PBR_VS = INST_GLSL + `attribute vec3 aP,aN,aC;uniform mat4 uVP;uniform vec3 uCam;uniform float uFarI,uWind;varying vec3 vW,vC,vM,vA;flat varying float vId;flat varying float vSk;varying vec2 vSt;
#ifdef GI
flat varying mat3 vR;flat varying vec3 vT;
#endif
void main(){vSk=uSk;vSt=uSk>.5?max(aK.xy-floor(aK.xy+.5),0.)*2.5:vec2(0);float l=length(aN);vId=floor(l+.5)-1.;vA=aN/max(l,.001);vC=aC;vec3 p=aP;if(uSk>.5){mat4 b=skM();p=(b*vec4(p,1.)).xyz;vA=normalize(mat3(b)*vA);}
  if(aI.w!=64.||aI.x!=0.){p=ins(aP,aI);vA=normalize(ins(vA,aI));float ds=distance(uCam,aI.xyz);p*=smoothstep(uFarI,uFarI*.82,ds);if(vId==10.){float k=aP.y*.035;p.x+=sin(uWind*1.7+aI.x*.13+aP.y)*k;p.z+=cos(uWind*1.3+aI.z*.17)*k;}
    if(max(aC.r,aC.g)<1.)vC*=.9+.22*fract(sin(dot(aI.xz,vec2(12.9898,78.233)))*43758.5453);p+=aI.xyz;}
  mat4 M=mdl();vec3 ml=vec3(length(M[0].xyz),length(M[1].xyz),length(M[2].xyz));
#ifdef GI
  vR=mat3(M[0].xyz/ml.x,M[1].xyz/ml.y,M[2].xyz/ml.z);vT=iT(iO()+3).xyz;
#endif
  vec4 w=M*vec4(p,1.);vW=w.xyz;
  vM=aP*ml;gl_Position=uVP*w;}`;
const PBR_FS = `varying vec2 vSt;varying vec3 vW,vC,vM,vA;flat varying float vId;
#ifdef GI
flat varying mat3 vR;flat varying vec3 vT;
#else
uniform mat4 modelMatrix;uniform vec3 uTint;
#define vT uTint
#endif
uniform sampler2DArray uTA,uTB;uniform vec3 uCam;uniform vec4 uFl;uniform vec2 uSite;flat varying float vSk;uniform float uFoot,uPanel,uAlpha,uGlow,uHeat;uniform int uCamo;uniform vec4 uVil[4];uniform sampler2D uDec;uniform vec4 uDc[6],uDs[6];
vec4 A,B;vec3 DX,DY;${LAND_GLSL}${MIRROR_GLSL}
void tx(float L,vec2 u,vec2 a,vec2 b){A=textureGrad(uTA,vec3(u,L),a,b);B=textureGrad(uTB,vec3(u,L),a,b);B.xy=B.xy*2.-1.;}
// نمونه‌برداری از صفحهٔ غالب؛ خروجی: جابه‌جایی نرمال
vec3 dom(float L,float s,vec3 n){vec3 m=abs(n),p=vM*s,a=DX*s,b=DY*s;
  if(m.y>.62){tx(L,p.xz,a.xz,b.xz);return vec3(B.x,0.,B.y);}
  if(m.x>m.z){tx(L,p.zy,a.zy,b.zy);return vec3(0.,B.y,B.x);}
  tx(L,p.xy,a.xy,b.xy);return vec3(B.x,B.y,0.);}
// سه‌صفحه‌ای نرم برای کوه و صخره
vec3 tri(float L,float s,vec3 n,out vec4 oa,out vec4 ob){vec3 w=pow(abs(n),vec3(5.));w/=w.x+w.y+w.z;vec3 p=vM*s,a=DX*s,b=DY*s,o=vec3(0);oa=vec4(0);ob=vec4(0);
  if(w.x>.02){tx(L,p.zy,a.zy,b.zy);oa+=A*w.x;ob+=B*w.x;o+=vec3(0.,B.y,B.x)*w.x;}
  if(w.y>.02){tx(L,p.xz,a.xz,b.xz);oa+=A*w.y;ob+=B*w.y;o+=vec3(B.x,0.,B.y)*w.y;}
  if(w.z>.02){tx(L,p.xy,a.xy,b.xy);oa+=A*w.z;ob+=B*w.z;o+=vec3(B.x,B.y,0.)*w.z;}return o;}
float blot(vec3 p,float f,float s){return ns(p.xz*f+s+p.y*f*.8)*.62+ns(p.xz*f*2.3+s*3.+p.yx*f)*.38;}
// رنگ‌آمیزی هر جت در مختصات خودش؛ بنابراین روی بال و بدنه و سکان پیوسته است
vec3 camo(vec3 p,vec3 n){float up=smoothstep(-.12,.16,n.y+(ns(p.xz*1.3)-.5)*.12),sd=smoothstep(.55,.25,abs(n.x));
  if(uCamo==0){float d=smoothstep(.2,.36,n.y)*smoothstep(-3.4,-3.1,p.z+(ns(p.xx*2.)-.5)*.5)*sd;return mix(vec3(.545,.575,.59),vec3(.375,.41,.44),d);}
  if(uCamo==1){float b=smoothstep(.50,.56,blot(p,.42,7.));return mix(vec3(.50,.53,.55),vec3(.385,.415,.445),b*up)*mix(1.08,1.,up);}
  if(uCamo==2)return vec3(.365,.385,.405);
  if(uCamo==3)return vec3(.235,.245,.265);
  if(uCamo==4){float a=blot(p,.27,3.),b=blot(p,.33,41.);vec3 c=vec3(.70,.585,.42);c=mix(c,vec3(.43,.315,.215),smoothstep(.535,.55,a));c=mix(c,vec3(.31,.345,.235),smoothstep(.56,.575,b));return mix(vec3(.66,.67,.66),c,max(up,1.-sd));}
  if(uCamo==6)return vec3(.36,.378,.395);
  if(uCamo==7){float d=smoothstep(.1,.3,n.y)*sd;return mix(vec3(.60,.63,.65),vec3(.455,.495,.525),d);}
  if(uCamo==8){vec2 g=vec2(p.x*.42+p.z*.24,p.z*.3-abs(p.x)*.16);float a=abs(fract(g.x+.13*floor(g.y*2.))-.5)+abs(fract(g.y*.8)-.5);vec3 c=mix(vec3(.47,.55,.61),vec3(.25,.30,.35),step(.46,a));return mix(vec3(.56,.66,.74),c,max(up,(1.-sd)*.9));} // لکه‌های زاویه‌دار
  if(uCamo==9){float a=blot(p,.38,11.);vec3 c=mix(vec3(.74,.63,.46),vec3(.45,.36,.27),smoothstep(.505,.52,a));return mix(vec3(.60,.68,.72),c,max(up,1.-sd));}
  if(uCamo==10){float a=blot(p,.3,57.),b=blot(p,.36,23.);vec3 c=vec3(.66,.52,.35);c=mix(c,vec3(.25,.31,.20),smoothstep(.49,.505,a));c=mix(c,vec3(.38,.26,.17),smoothstep(.56,.575,b));return mix(vec3(.70,.70,.68),c,max(up,1.-sd));}
  if(uCamo==12){float a=blot(p,.34,33.);vec3 c=mix(vec3(.50,.59,.67),vec3(.235,.345,.47),smoothstep(.49,.505,a));return mix(vec3(.64,.70,.74),c,max(up,1.-sd));}
  if(uCamo==13){float a=blot(p,.33,83.),b=blot(p,.4,29.);vec3 c=vec3(.215,.255,.20);c=mix(c,vec3(.33,.375,.27),smoothstep(.50,.515,a));return mix(c,vec3(.20,.21,.22),smoothstep(.55,.565,b));} // سبز جنگلی A-10
  if(uCamo==14){float w=smoothstep(.0,.05,p.z*.32+abs(p.x)*.55-.35+sin(p.z*1.1)*.12);vec3 c=mix(vec3(.80,.82,.84),vec3(.07,.16,.40),w);return mix(vec3(.72,.76,.80),c,max(up,.85*(1.-sd)));} // صاعقه: سفید و آبی
  if(uCamo==15){float d=smoothstep(.15,.35,n.y)*sd,a=blot(p,.3,19.);vec3 c=mix(vec3(.42,.49,.56),vec3(.32,.39,.46),smoothstep(.5,.52,a));return mix(vec3(.60,.66,.71),c,max(d,(1.-sd)*.8));}
  if(uCamo==16)return mix(vec3(.50,.53,.555),vec3(.445,.475,.50),smoothstep(.2,.4,n.y)*sd);
  if(uCamo==11){float a=blot(p,.45,71.);vec3 c=mix(vec3(.66,.71,.73),vec3(.36,.44,.50),smoothstep(.51,.525,a));return mix(vec3(.70,.74,.76),c,max(up,1.-sd));}
  float a=blot(p,.36,19.);vec3 c=mix(vec3(.56,.64,.68),vec3(.37,.47,.53),smoothstep(.49,.51,a));return mix(vec3(.62,.70,.74),c,max(up,1.-sd));}
// آبکندهای دامنه: نویز یال‌دار با مسیر پیچ‌خورده؛ شیب همین تابع نرمال را می‌سازد
float gul(vec2 p){p+=(vec2(ns(p*.0042),ns(p*.0042+9.))-.5)*150.;float s=0.,a=.55,f=.0052;for(int i=0;i<4;i++){float r=1.-abs(ns(p*f+float(i)*13.)*2.-1.);s+=a*r*r;a*=.48;f*=2.13;}return s;}
vec3 lin(vec3 c){return pow(max(c,0.),vec3(2.2));}
// آسمان به‌عنوان نور محیط؛ هر چه سطح زبرتر، بازتاب محوتر
vec3 env(vec3 d,float r){vec3 s=skyL(vec3(d.x,max(d.y,0.)+r*.15,d.z),1.-r*.75);s=mix(s,uAmb,r*r*.7);vec3 g=vec3(.29,.225,.15)*(uSunC*uSun.y+uAmb);return mix(g,s,smoothstep(-.04-r*.6,.04+r*.6,d.y));}
void main(){
  vec3 V=uCam-vW;float d=length(V);V/=d;vec3 T=trans(uCam.y,vW.y,d);
  DX=dFdx(vM);DY=dFdy(vM);int id=int(vId+.5);

#ifdef GI
  mat3 Rm=vR;
#else
  mat3 Rm=mat3(normalize(modelMatrix[0].xyz),normalize(modelMatrix[1].xyz),normalize(modelMatrix[2].xyz));
#endif

  vec3 N=normalize(vA),n=N,c=lin(min(vC,1.)*vT);float ro=.75,me=0.,ao=1.,wet=0.;if(max(vC.r,max(vC.g,vC.b))>1.)c*=.04; // سطح نورانی بازتاب پخشی ندارد
  if(id==1){float rb=vC.r/max(vC.b,.01),rd=smoothstep(1.62,2.3,rb),sl=smoothstep(1.16,1.05,rb)*step(.7,vC.r);
    float a=ns(vW.xz*.004),b=ns(vW.xz*.03+a*4.),st=1.-smoothstep(.76,.93,N.y);
    float mac=.70+.30*a+.26*b;mac*=mix(1.,.74,smoothstep(.62,.72,ns(vW.xz*.011+7.))*.55);
    float dz=ns(vW.xz*.0023+17.)*.62+ns(vW.xz*.019)*.26+nx(vW.xz*.6)*.12,dL=step(.56,dz)*step(st,.25)*step(rd,.3);vec3 o1=dom(dL*${TL.dune}.,dL>.5?1./21.:1./9.,vec3(0,1,0));vec4 a1=A,b1=B;vec3 o2=dom(0.,1./71.,vec3(0,1,0));float k=exp(-d*.0045);
    vec4 sa=mix(A,a1,.25+.6*k),sb=mix(B,b1,.25+.6*k);vec3 so=o1*k+o2*.75*exp(-d*.0007);
    vec2 r=vec2(ns((vW.xz+vec2(5,0))*.05),ns((vW.xz+vec2(0,5))*.05))-ns(vW.xz*.05);so.xz-=r*.42*exp(-d*.0009);
    float gL=0.;if(d<420.){float gk=ns(vW.xz*.045+a*5.)*.55+nx(vW.xz*.31+2.)*.30+nx(vW.xz*2.9)*.15;gL=step(.53,gk)*step(st,.3)*${TL.gravel}.;if(gk<.36&&st<.12)gL=${TL.crack}.;if(sl>.4)gL=${TL.crack}.;} // لکه‌های سنگ‌ریزه میان شن
    if(uFoot>.5){float nk=exp(-d*.045);vec3 o3=dom(gL,1./1.9,vec3(0,1,0));vec4 a3=A;vec3 o4=dom(0.,1./.43,vec3(0,1,0));so=mix(so,so*.18+o3*.42+o4*.34*exp(-d*.16),nk);sa=mix(sa,sa*.30+a3*.38+A*.32,nk);} // خاک ریزدانه برای کسی که روی زمین راه می‌رود
    vec3 al=sa.rgb*2.*mix(mac,1.,.35);c=mix(vec3(dot(c,vec3(.33,.5,.17))),c,.76);
    { // خاک‌های گوناگون دشت: ریگ تیره، رس روشن، آبراهه و بوته‌زار
      float z1=ns(vW.xz*.00055+3.),z2=ns(vW.xz*.0017+a*.8+11.),fl=1.-smoothstep(.02,.16,st);
      c*=mix(vec3(1),vec3(.66,.655,.67),smoothstep(.46,.72,z1*.6+z2*.4)*.85);c*=mix(vec3(1),vec3(1.17,1.16,1.13),smoothstep(.60,.78,z2*.7+(1.-z1)*.3)*fl);
      vec2 w=vW.xz+(vec2(ns(vW.xz*.0021),ns(vW.xz*.0021+5.))-.5)*620.;float c1=1.-abs(ns(w*.00125+21.)*2.-1.),c2=1.-abs(ns(w*.0041+2.)*2.-1.),ch=smoothstep(.93,.985,c1)+smoothstep(.93,.99,c2)*.55*smoothstep(.6,.9,c1);
      ch=min(ch,1.)*(1.-smoothstep(.1,.3,st));c*=mix(vec3(1),vec3(.74,.735,.70),ch*(.65+.35*b));
      float dn=smoothstep(.42,.75,ns(vW.xz*.0031+a+31.)*.65+ch*.5+.12*b)*(1.-smoothstep(.08,.24,st))*step(1900.,length(vW.xz)),fd=exp(-d*.00045);
      vec2 g=vW.xz/11.,gi=floor(g),gf=fract(g)-.5;float hh=h2(gi+.7);vec2 of=(vec2(h2(gi+3.1),h2(gi+8.3))-.5)*.6;float bs=step(hh,dn*.75)*smoothstep(.27*(.5+hh),.12*(.5+hh),length(gf-of));
      // شیارهای کم‌عمق و لکه‌های ریگ در مقیاس ده تا صد متر
      float qf=max(exp(-d*.00028)-.12,0.)*1.14*(1.-smoothstep(.1,.3,st));if(qf>0.){float q0=gul(vW.xz*2.6+300.),qx=gul(vW.xz*2.6+vec2(310.,300.)),qz=gul(vW.xz*2.6+vec2(300.,310.));so.xz-=vec2(qx-q0,qz-q0)*1.5*qf*mix(.4,1.,smoothstep(.05,.5,uSun.y));c*=mix(1.,.80+.42*q0,qf);}
      float pt=smoothstep(.50,.62,ns(vW.xz*.017+a*3.)*.6+ns(vW.xz*.061)*.4);c*=mix(vec3(1),vec3(.83,.825,.82),pt*exp(-d*.00025));
      // مخروط‌افکنه و آبراهه‌های بافته: شن روشن در بستر، ریگ تیرهٔ آفتاب‌سوخته میان آن‌ها
      float fp=1.-smoothstep(.08,.3,st),b0=gul(vW.xz*.34+900.),b1=ns(vW.xz*.0085+a*3.),bw=smoothstep(.30,.72,b0*.68+b1*.32);c*=mix(vec3(1),mix(vec3(.60,.575,.57),vec3(1.10,1.085,1.06),bw),fp*.9);
      float pn1=smoothstep(.60,.70,ns(vW.xz*.0011+a*.5+60.))*fp*(1.-bw);c*=mix(vec3(1),vec3(.70,.68,.68),pn1); // دشت ریگی تیره
      if(d<420.){vec3 o3=dom(gL,1./2.6,vec3(0,1,0));float kn=exp(-d*.011);so+=o3*.8*kn;sa.rgb=mix(sa.rgb,A.rgb,.4*kn);al=mix(al,sa.rgb*2.*mac,kn*.5);} // دانه و سنگ‌ریزه در نزدیکی
      {vec2 e=abs(vW.xz)-uSite;float in0=smoothstep(14.,-10.,max(e.x,e.y)+(b-.5)*16.);if(in0>0.){float tr=smoothstep(.90,.985,1.-abs(ns(vW.xz*vec2(.013,.0045)+a*2.)*2.-1.))+smoothstep(.90,.985,1.-abs(ns(vW.xz*vec2(.0045,.013)+40.)*2.-1.)); // محوطهٔ کوبیده با شن و رد خودرو
        c=mix(c,vec3(dot(c,vec3(.33,.5,.17)))*mix(vec3(.78,.77,.76),vec3(.60,.60,.61),smoothstep(.35,.7,ns(vW.xz*.02+5.)))*(1.+.28*min(tr,1.)),in0*.85);}}
      vec3 sc=lin(vec3(.31,.335,.21));c=mix(c,sc/max(al,vec3(.4)),mix(dn*.2,bs*.95,fd));}
ro=sb.z;ao=.62+.5*sa.a;float fm=0.;
    if(uVil[0].w>0.){for(int i=0;i<4;i++){vec4 F=uVil[i];vec2 e=vW.xz-F.xy;float r=length(e);if(F.w<=0.||r>F.w)continue; // کرت‌های کشاورزی دور روستا
      float cs=cos(F.z),sn=sin(F.z);vec2 p=vec2(e.x*cs-e.y*sn,e.x*sn+e.y*cs)/vec2(74.,46.);p.x+=h2(vec2(floor(p.y),7.+F.x))*.7;vec2 c0=floor(p),f=abs(fract(p)-.5);float t=h2(c0+F.xy*.01),nr=length((c0+.5)*vec2(74.,46.));
      float in1=step(nr+34.*t,F.w*.92)*step(F.w*.44,nr)*step(.16,h2(c0+3.3))*(1.-smoothstep(.03,.12,st));if(in1<=0.)continue;float ln=smoothstep(.485,.47,max(f.x,f.y));fm=max(fm,in1*ln);float rw=.5+.5*sin((t>.5?p.x*74.:p.y*46.)*2.6),kr=exp(-d*.004);
      vec3 g=t<.38?vec3(.20,.29,.10):t<.6?vec3(.62,.50,.24):t<.8?vec3(.40,.28,.18):vec3(.28,.34,.14);g=mix(vec3(dot(g,vec3(.3,.55,.15))),g,.62);g=mix(g,vec3(.47,.42,.33),.22+.25*h2(c0+5.5));g*=.82+.36*b+.25*(rw-.5)*kr;if(d<1500.){float fl=t<.38||t>=.8?${TL.grass}.:${TL.field}.;vec3 of=dom(fl,1./3.1,vec3(0,1,0));vec4 af=A;vec3 o6=dom(fl,1./14.7,vec3(0,1,0));float kf=in1*ln*exp(-d*.0016),kn=exp(-d*.012);g*=mix(vec3(1),pow(mix(A.rgb*2.,af.rgb*2.*mix(vec3(1),A.rgb*2.,.6),.3+.7*kn),vec3(1.35)),kf);so=mix(so,so*.45+of*1.1*kn+o6*1.1,kf*.9);}c=mix(c,lin(g)/max(al,vec3(.35)),in1*ln*.9);c*=1.-.25*in1*(1.-ln);}}
    if(st>.01){vec4 ra,rb,ra2,rb2;vec3 ro1=tri(rd>.35?${TL.strata}.:1.,rd>.35?1./23.:1./31.,N,ra,rb),ro2=tri(1.,1./190.,N,ra2,rb2);float kk=exp(-d*.0016);
      float sv=ns(vec2(vW.y*.021,a*3.+b*.6)),sy=vW.y*.055+b*1.6+a*3.;float strat=1.+.05*sin(sy)*sv+.03*sin(sy*2.7+1.)*exp(-d*.0002)+.34*(sv-.5);
      float g0=gul(vW.xz),gx=gul(vW.xz+vec2(7.,0.)),gz=gul(vW.xz+vec2(0.,7.)),gf=smoothstep(.02,.22,st)*exp(-d*.00004);vec2 gd=vec2(gx-g0,gz-g0)*7.5*gf;strat*=mix(1.,.62+.62*g0,gf);
      vec3 rc=mix(ra2.rgb,ra.rgb,.3+.5*kk)*2.*strat*(.8+.3*b);float w=smoothstep(.32,.62,st+(ra.a-sa.a)*.45);
      al=mix(al,rc,w);so=mix(so,ro1*1.1*kk+ro2*1.2*exp(-d*.00012),w);ro=mix(ro,rb.z,w);ao=mix(ao,.4+.8*mix(ra2.a,ra.a,.5*kk),w)*mix(1.,.5+.75*min(g0,.67),gf);so.xz-=gd*1.6;}
    {vec2 e=abs(vW.xz)-uSite;float s0=smoothstep(14.,-10.,max(e.x,e.y));if(s0>0.){so*=1.-.9*s0;float gr=(ns(vW.xz*3.1)*.5+ns(vW.xz*9.)*.5-.5)*exp(-d*.006);al=mix(al,vec3(dot(al,vec3(.3333)))*.55+.42+gr*.55,s0*.7);float pt=smoothstep(.55,.60,ns(floor(vW.xz/7.)*.37+vW.xz*.012))*.10;al*=1.-pt*s0;}} // محوطه غلتک‌خورده است، نه پر از تپه‌ماسه
    if(uFoot>.5)so*=mix(1.,mix(.40,1.,smoothstep(.10,.55,uSun.y)),exp(-d*.012));
    if(rd>0.){float sw=smoothstep(.02,.16,st);vec3 k=lin(band(vW));c=mix(c,k*mix(.95,1.,sw),rd*(.25+.68*sw));al=mix(al,mix(vec3(dot(al,vec3(.333))),al,.35)*1.12,rd);}
    if(sl>0.){float w1=exp(-d*.0012),e1=smoothstep(.10,.0,vorE(vW.xz/62.+ns(vW.xz*.02)*.5)),e2=w1>.02?smoothstep(.13,.0,vorE(vW.xz/11.))*w1:0.,wt=smoothstep(.53,.66,ns(vW.xz*.0021+3.)*.72+ns(vW.xz*.013)*.28); // ترک‌های چندضلعی و جاهای خیس
      c=mix(c,lin(vec3(.80,.795,.775))*(.86+.2*b)*(1.-.17*max(e1*.75,e2)),sl);al=mix(al,vec3(1.),sl*.85);so*=1.-.9*sl;if(d<500.){vec3 oc=dom(${TL.crack}.,1./2.4,vec3(0,1,0));float kc=sl*exp(-d*.008);al*=mix(vec3(1),A.rgb*2.,kc*.55);so+=oc*.5*kc;}c=mix(c,lin(vec3(.50,.55,.56)),wt*sl*.75);ro=mix(ro,mix(.62,.05,wt),sl);ao=mix(ao,1.,sl);wet=wt*sl;so*=1.-.94*wet;}
    if(d<2600.&&st<.3){ // پهنه‌های بافت‌دار: رُس ترک‌خورده در گودی‌ها، ماسهٔ موج‌دار، و سنگ‌ریزهٔ کوبیدهٔ محوطه
      vec2 e=abs(vW.xz)-uSite;float s0=smoothstep(14.,-10.,max(e.x,e.y)),fp=(1.-smoothstep(.10,.26,st))*(1.-sl)*(1.-rd*.6)*(1.-fm),q=ns(vW.xz*.0042+a*2.+70.)*.6+ns(vW.xz*.021+9.)*.28+nx(vW.xz*.19)*.12,k1=exp(-d*.0013),k2=exp(-d*.014);
      float cl=smoothstep(.55,.62,q)*fp*(1.-s0),du=smoothstep(.44,.36,q)*fp*(1.-s0);
      if(cl>.01){vec3 o7=dom(${TL.crack}.,1./2.6,vec3(0,1,0));vec3 t7=A.rgb*2.*(.55+.55*A.a);vec3 o8=dom(${TL.crack}.,1./8.3,vec3(0,1,0));vec3 t8=A.rgb*2.*(.7+.4*A.a);c*=mix(vec3(1),mix(t8,t7,.2+.6*k2)*vec3(1.04,1.03,1.02),cl*k1);so=mix(so,o7*1.1*k2+o8*.5,cl*k1);}
      if(du>.01){vec3 o7=dom(${TL.dune}.,1./26.,vec3(0,1,0));so=mix(so,so*.4+o7*1.6,du*k1);c*=mix(vec3(1),A.rgb*2.*(.5+A.a)*vec3(1.05,1.03,.99),du*k1*.8);if(uFoot>.5&&d<40.){vec3 o9=dom(${TL.ground}.,1./.9,vec3(0,1,0));float k9=du*exp(-d*.09);c*=mix(vec3(1),A.rgb*2.,k9*.8);so+=o9*.35*k9;}}
      if(s0>.01){vec3 o7=dom(${TL.gravel}.,1./2.4,vec3(0,1,0));vec3 t7=A.rgb*2.*(.6+.6*A.a);vec3 o8=dom(${TL.field}.,1./19.,vec3(0,1,0));c*=mix(vec3(1),mix(A.rgb*2.,t7,k2),s0*k1*.75);so+=(o7*.7*k2+o8*.45)*s0*k1;}
    }
    c*=al;n=normalize(N+so);
  }else if(id==2){vec4 ra,rb;vec3 o=tri(1.,1./13.,N,ra,rb);c*=ra.rgb*2.;n=normalize(N+o*1.1);ro=rb.z;ao=.45+.75*ra.a;
  }else if(id>=14&&id<17){ // اندود دیوار، ورق موج‌دار و ایزوگام بام
    vec3 m=abs(N);float hz=m.x>m.z?vM.z:vM.x,fw=length(vec2(length(DX),length(DY)))*.7;vec2 w=vec2(hz,vM.y);
    if(id==14){vec3 o=dom(${TL.stucco}.,1./4.3,N);float kf=.25+.75*smoothstep(.45,.72,ns(w*.19+5.)*.7+ns(w*.05)*.3);o*=.4+.6*kf;c*=mix(vec3(1),A.rgb*2.,.9*kf);float mt=ns(w*.13+3.)*.6+ns(w*.5)*.4;c*=.86+.26*mt;
      float st=smoothstep(.50,.80,ns(vec2(hz*1.5,vM.y*.05+3.)))*smoothstep(.25,.7,ns(w*vec2(.23,.10)+9.));c*=1.-.24*st;c=mix(c,c*vec3(.80,.70,.58),smoothstep(3.4,.4,vM.y+ns(w*.7)*1.2)*.6);ro=B.z;ao=mix(1.,A.a,kf);n=normalize(N+o);}
    else if(id==15){vec2 q=m.y>.72?vM.xz:w;float k=q.x/.62,sh=floor(q.x/3.1),nr=1.-smoothstep(.12,.45,fw);float a=sin(k*6.2832);vec3 tg=m.x>m.z&&m.y<=.72?vec3(0,0,1):vec3(1,0,0);n=normalize(N+tg*a*.42*nr);c*=1.-.16*nr*smoothstep(.2,1.,-cos(k*6.2832));
      c*=.95+.09*h2(vec2(sh,floor(q.y/6.1)));float sm=abs(fract(q.y/6.1)-.5)*6.1;c*=1.-.28*(1.-smoothstep(.04,.04+fw,3.05-sm))*exp(-fw*2.);float rs=smoothstep(.62,.86,ns(vec2(q.x*.9,q.y*.07)))*smoothstep(.5,.8,ns(q*.11+5.));if(rs>.02){dom(${TL.rust}.,1./2.3,N);c=mix(c,c*vec3(.80,.60,.44)*A.rgb*2.,rs*.8);}c*=.9+.18*ns(q*.09);vec3 o=dom(${TL.steel}.,1./5.3,N);c*=mix(vec3(1),A.rgb*2.,.6);n=normalize(n+o*.5);ro=mix(.42+.25*rs,B.z,.5);me=.12+.5*B.w;if(m.y<=.72)c*=mix(vec3(1),vec3(.80,.71,.60),smoothstep(3.,.4,vM.y)*.6);}
    else{vec3 o=dom(${TL.roof}.,1./2.6,N);c*=mix(1.,dot(A.rgb,vec3(.6667)),.75);float v=exp(-fw*2.);float l=1.-smoothstep(.03,.03+fw,abs(fract(vM.z)-.5)*1.);l=(1.-smoothstep(.02,.02+fw,abs(fract(vM.z/1.9)-.5)*1.9))*v;c*=1.-.35*l;c*=.88+.22*h2(vec2(floor(vM.z/1.9+.5),floor(vM.x/9.)));
      float pu=smoothstep(.56,.70,ns(vM.xz*.17+7.));c*=1.-.26*pu;float ds=smoothstep(.35,.85,ns(vM.xz*.09)*.6+ns(vM.xz*.7)*.4);c=mix(c,lin(vec3(.66,.58,.47)),ds*.45);ro=mix(.9,.6,pu*(1.-ds));n=normalize(N+o*.4*exp(-fw*4.));}
  }else if(id==6){ro=.07;c*=.6;if(max(vC.r,vC.g)>1.)c=mix(lin(vec3(.17,.18,.18)),c,.2);n=normalize(N+(vec3(ns(vM.xy*.7+vM.z),ns(vM.zy*.7),ns(vM.xz*.7))-.5)*.02);
  }else if(id==8){vec3 o=dom(${TL.bare}.,vSk>.5?1./.35:1./1.1,N);ro=B.z;me=B.w*.96;c*=A.rgb*3.;n=normalize(N+o*.6);
  }else if(id==10){vec3 o=dom(${TL.leaf}.,1./.8,N);ro=B.z;c*=A.rgb*2.*(.76+.48*ns(vM.xz*3.1+vM.y*4.));if(d<700.){vec3 o6=dom(${TL.grass}.,1./1.3,N);c*=mix(vec3(1),vec3(dot(A.rgb,vec3(.667))),.8*exp(-d*.003));o+=o6*.8;}n=normalize(N+o*.7+(vec3(ns(vM.xy*5.),ns(vM.yz*5.),ns(vM.xz*5.))-.5)*.45);ao=.55+.45*clamp(vM.y*.6,0.,1.);
  }else if(id==24||id==26){ // (۲۶: دیوار و وسایل اتاق‌ها، بی‌زنگ) فولاد رنگ‌خوردهٔ کشتی: ورق‌ها، جوش و کمی زنگ زیر درزها
    vec3 m=abs(N);vec2 w=m.y>.62?vM.xz:vec2(m.x>m.z?vM.z:vM.x,vM.y);float fw=length(fwidth(w)),v=exp(-fw*7.);vec2 g=w/vec2(4.6,2.3);g.x+=.5*mod(floor(g.y),2.);vec2 e=min(fract(g),1.-fract(g))*vec2(4.6,2.3);float ln=(1.-smoothstep(.008,.018+fw,min(e.x,e.y)))*v;
    c*=.95+.09*h2(floor(g)+5.);c*=1.-.22*ln;vec3 o=dom(5.,1./2.9,N)*(id==26?.16:.4);vec4 a1=A,b1=B;b1.w*=.3;float rs=smoothstep(.60,.80,ns(vec2(w.x*.42,w.y*.13)+4.)*.7+ns(w*1.1)*.3)*(id==24?1.:0.);if(rs>0.){vec3 o2=dom(${TL.rust}.,1./3.1,N);A.rgb*=vec3(.98,.88,.80);rs*=.85;o=mix(o,o2*.6,rs);a1=mix(a1,A,rs);b1=mix(b1,B,rs);}
    c*=mix(vec3(1),a1.rgb*2.,id==26?.45:.85);c*=.92+.13*ns(w*.23);ro=b1.z+.05;me=b1.w;ao=a1.a;
    n=normalize(N+(vec3(ns(w*.55),ns(w*.55+7.),ns(w*.55+13.))-.5)*.035*v+o);
  }else if(id==25){ // عرشه: روکش زبر ضدلغزش با رد لاستیک و لکهٔ روغن
    vec2 w=vM.xz;vec3 o=dom(${TL.deck}.,1./1.5,N);n=normalize(N+o*.8);c*=A.rgb*2.1;ao=A.a;float t=ns(w*vec2(.9,.045)),o1=smoothstep(.62,.80,ns(w*.16+3.)*.6+ns(w*.9)*.4);
    c*=.86+.22*ns(w*.11);c*=1.-.26*smoothstep(.5,.85,t);c*=1.-.35*o1;ro=B.z*mix(1.,.57,max(o1,smoothstep(.45,.75,ns(w*.05+9.))*.8));
  }else if(id==21){ // کاهگل؛ جاهایی که ریخته خشت زیرش پیداست
    vec3 m=abs(N);vec2 w=m.y>.62?vM.xz:vec2(m.x>m.z?vM.z:vM.x,vM.y);float pk=ns(w*1.15+3.)*.62+ns(w*4.7)*.38;vec3 bt=m.y>.62?vec3(0,0,1):vec3(0,1,0),o=dom(${TL.mud}.,1./2.1,N);vec4 a1=A,b1=B;
    float hb=(A.g-.5)*.16,br=smoothstep(.580,.600,pk+hb),ed=smoothstep(.53,.58,pk+hb)*(1.-br);vec3 pl=A.rgb*2.*(.84+.32*ns(w*.8+9.))*(1.-.30*ed);
    if(br>0.){vec3 o2=dom(${TL.brick}.,1./2.4,N);o=mix(o,o2*1.1,br);pl=mix(pl,A.rgb*1.95,br);a1=mix(a1,A,br);b1=mix(b1,B,br);}
    c*=pl;if(m.y<=.62)c*=1.-.18*smoothstep(.55,.85,ns(vec2(w.x*2.3,w.y*.22)));ao=a1.a*(1.-.35*ed);ro=b1.z;n=normalize(N+o*.8-bt*ed*.35);
  }else if(id==17){ // پوست صورت
    float fw=length(fwidth(vM)),q=exp(-fw*900.);vec3 a=vec3(vM.x*.8+vM.z*.6,vM.y*.8-vM.x*.6,vM.z*.8+vM.y*.6);float p1=ns(a.xy*1100.),p2=ns(a.yz*1100.+7.),p3=ns(a.xz*760.+3.);ro=.47+.10*ns(a.xy*60.)+.10*p1*q;c*=.95+.10*ns(a.xy*90.+a.z*70.)*ns(a.yz*37.+3.);vec3 o=dom(${TL.derm}.,1./.055,N);c*=mix(vec3(1),A.rgb*2.,.8);ro=mix(B.z+.06*(p1-.5)*q,.30,vSt.y*.75);ao=A.a;n=normalize(N+o*.8*(1.-.5*vSt.y)+(vec3(p1,p2,p3)-.5)*.06*q);if(vSt.x>.01){float q1=exp(-fw*700.),h=smoothstep(.55,.70,(ns(a.xy*2300.)+ns(a.yz*2300.+9.)+ns(a.zx*2300.+31.))/3.+.03);c=mix(c,vec3(dot(c,vec3(.3,.4,.3)))*vec3(.15,.13,.12),clamp(vSt.x*mix(.62,h*.95+.30*vSt.x,q1),0.,.94));ro=mix(ro,.66,vSt.x*.5);} // ته‌ریش: نقطه‌های مو زیر پوست
  }else if(id==22){ro=.09; // چشم خیس
  }else if(id==23){ro=.62;
  }else if(id==18||id==19||id==20||id==13&&vSk>.5){ // پارچهٔ لباس: لکه‌های استتار، چین و بافت
    float q2=exp(-length(fwidth(vM))*40.);vec3 p=vM;if(id<20&&id!=13){float a=blot(p,8.5,3.),b=blot(p,10.,41.),e=blot(p,15.,77.);vec3 k;
      if(id==18){k=mix(vec3(.60,.53,.39),vec3(.44,.45,.30),smoothstep(.44,.58,a));k=mix(k,vec3(.36,.28,.19),smoothstep(.56,.60,b));k=mix(k,vec3(.72,.67,.55),smoothstep(.63,.66,e));k=mix(k,vec3(.24,.22,.15),smoothstep(.36,.33,e)*.8);}
      else{k=mix(vec3(.58,.51,.35),vec3(.36,.38,.23),smoothstep(.47,.50,a));k=mix(k,vec3(.42,.29,.19),smoothstep(.54,.57,b));k=mix(k,vec3(.17,.16,.12),smoothstep(.62,.64,e));}c*=lin(k);}
    vec3 fd=vec3(ns(vec2(p.y*26.+p.x*9.,p.z*13.)),ns(vec2(p.y*17.+p.z*8.,p.x*15.+4.)),ns(vec2(p.y*22.-p.x*11.,p.z*16.+9.)))-.5;vec3 o=dom(${TL.cloth}.,id==20?1./.30:1./.17,N);
    if(d<30.){vec4 a0=A,b0=B;vec3 o7=dom(${TL.twill}.,1./.12,N);float k7=exp(-d*.12);o=mix(o,o*.6+o7*.8,k7);A=vec4(a0.rgb*mix(vec3(1),A.rgb*2.,.55*k7),a0.a);B=b0;}
    c*=A.rgb*2.06*(.92+.16*ns(p.xy*31.+p.z*23.));ro=id==20?B.z-.12:B.z;ao=(.82+.36*fd.y*q2)*A.a;n=normalize(N+fd*(id==20?.25:.6)*q2+o*(id==20?1.1:.8));
  }else if(id>=3){
    bool wd=id==27||id>=29;float L=id==3?2.:id==4?(abs(N.y)<.5?${TL.wallc}.:3.):wd?${TL.wood}.:id==28?${TL.bark}.:id==5?(vSk>.5?${TL.bare}.:4.):id==11?${TL.mud}.:id==13?${TL.cloth}.:5.,s=id==3?1./7.:id==4?(abs(N.y)<.5?1./3.4:1./8.):wd?1./.62:id==28?1./.9:id==5?(vSk>.5?1./.35:1./6.):id==11?1./2.3:id==13?1./.26:1./3.6;
    vec3 o;if(id>=29){vec3 m=abs(N);bool X=id==30;vec3 p=vM*s,a=DX*s,b=DY*s;if(X){p=p.zyx;a=a.zyx;b=b.zyx;m=m.zyx;}bool q=m.x>m.y;tx(L,q?p.yz:p.xz,q?a.yz:a.xz,q?b.yz:b.xz);o=q?vec3(0.,B.x,B.y):vec3(B.x,0.,B.y);if(X)o=o.zyx;}else o=dom(L,s,N);if(id==3&&uFoot>.5){float nk=exp(-d*.02);vec4 a0=A,b0=B;vec3 o5=dom(2.,1./1.7,N);o=mix(o,o*.10+o5*.22,nk);A=mix(a0,a0*.55+A*.45,nk);B=b0;} // سنگدانهٔ ریز برای دید از قد آدم
    c*=A.rgb*2.;ro=B.z;me=B.w;ao=A.a;if(id==12){me=0.;ro=.22;vec2 k=abs(fract(vec2(vM.x+vM.z,vM.y)*1.4)-.5);c*=mix(1.,.7,step(.44,max(k.x,k.y)));c=mix(c,vec3(.75,.68,.42),step(length(k),.16)*.6);}n=normalize(N+o*(id==9?.14:id==7?.45:1.));
    if(id==3){float ds=smoothstep(.45,.95,ns(vW.xz*.035)*.55+ns(vW.xz*.35)*.3+ns(vW.xz*1.7)*.2);c=mix(c,lin(vec3(.64,.55,.43))*.8,ds*.45);ro=mix(ro,.93,ds);} // شن روی آسفالت
    if(id==4&&N.y>.5){float fw=length(vec2(length(DX),length(DY)))*.7;vec2 g=vM.xz/vec2(5.,5.),e=(.5-abs(fract(g)-.5))*5.;float j=(1.-smoothstep(.018,.03+fw,min(e.x,e.y)))*min(1.,.05/max(fw,.001)),t=h2(floor(g)+3.7); // کف: دال‌های پنج‌متری، درز قیر، لک روغن و رد چرخ
      c*=(.90+.17*t)*(1.-.62*j)*(1.-.16*smoothstep(.55,.25,min(e.x,e.y))*ns(vM.xz*1.3));c*=1.-.22*smoothstep(.56,.74,ns(vM.xz*.11+t)*.6+ns(vM.xz*.8)*.4);c*=1.-.14*smoothstep(.55,.8,ns(vM.xz*vec2(.7,.03)));ro=mix(ro,.95,j);}
    if(id==4){float g=smoothstep(3.5,0.,vM.y)*step(abs(N.y),.5);c*=mix(vec3(1),vec3(.72,.60,.47),g*.7);} // گرد و خاک پای دیوار
  }
  if(id==0&&max(vC.r,max(vC.g,vC.b))<=1.){vec3 o=dom(5.,1./1.3,N);c*=mix(vec3(1),A.rgb*2.,.3);ro=.45+.55*B.z;n=normalize(N+o*.35);} // جنس ساده هم کمی کارکرده است
  if(id==7&&vSk<.5){float rs=smoothstep(.66,.80,ns(vM.xz*1.3+vM.y*.9+2.)*.6+ns(vM.zy*2.9+vM.x*2.1)*.4);if(rs>0.){dom(${TL.rust}.,1./1.9,N);c*=mix(vec3(1),A.rgb*2.*vec3(.95,.86,.78),rs*.6);ro=mix(ro,B.z,rs*.6);me=mix(me,B.w,rs*.6);}} // لب‌پریدگی پراکندهٔ رنگ خودرو و کانتینر
  if(id==9){ // پوستهٔ هواپیما: استتار، پنل‌ها، پرچ، دوده و نشان‌ها
    c*=lin(camo(vM,N));if(me<.5)me=.12;
    vec3 m=abs(N);int ax=m.y>.55?0:m.x>.5?1:2;vec2 q=ax==0?vM.xz:ax==1?vM.yz:vM.xy,px=ax==0?DX.xz:ax==1?DX.yz:DX.xy,py=ax==0?DY.xz:ax==1?DY.yz:DY.xy;float fw=max(length(px),length(py)),sz=uPanel;
    q/=sz;fw/=sz;vec2 g=q/vec2(1.5,1.9);g.x+=h2(vec2(floor(g.y),3.))*.6;vec2 id0=floor(g),f=fract(g);float r1=h2(id0+1.7),r2=h2(id0+9.1),e=1.;vec2 cs=vec2(1.5,1.9); // پنل بزرگ که نامنظم به دو یا چهار تکه می‌شود
    vec2 ed=min(f,1.-f)*cs;e=min(ed.x,ed.y);if(r1>.3){float k=.35+.3*r2;e=min(e,abs(f.y-k)*cs.y);if(f.y>k)id0+=.37;}if(r2>.45){float k=.3+.4*r1;e=min(e,abs(f.x-k)*cs.x);if(f.x>k)id0+=.61;}
    float pv=h2(id0*3.1+uPanel),vis=exp(-fw*9.),ln=(1.-smoothstep(.004,.004+max(fw*1.1,.006),e))*vis*min(1.,.012/max(fw,.001)+.35),near=smoothstep(.12,0.,e);
    bool st=uCamo==2||uCamo==3;c*=.93+.14*pv;if(st)c=mix(c,c*1.55,(1.-smoothstep(.03,.03+max(fw,.012),e))*vis*.55);c*=1.-(st?.25:.42)*ln;ro=mix(ro+(pv-.5)*.1,.8,ln);
    float rv=(1.-smoothstep(.006,.006+fw*1.2,length((fract(q/.085)-.5)*.085)))*step(abs(e-.045),.03)*exp(-fw*60.);c*=1.-.3*rv;
    float sm=ns(vec2(q.x*7.+q.y*.3,q.y*.55))*ns(q*1.7+3.);c*=1.-.30*sm*near*vis-.10*sm;c*=1.-.35*smoothstep(4.6,7.4,vM.z)*ns(vec2(vM.x*5.,vM.z*.8))*(uCamo==3?0.:1.); // دودهٔ نزدیک موتور
    ro=clamp(ro-(uCamo==1||uCamo==2?.12:.07)+.14*sm,.2,1.);
    for(int i=0;i<6;i++){vec4 D=uDc[i],S=uDs[i];if(S.x<=0.)continue;vec2 u,a,b;float sg;
      if(D.w>.5){if(m.y<.45)continue;sg=S.w>.5?sign(N.y):1.;u=vec2(vM.x-D.x*sg,vM.z-D.z);a=DX.xz;b=DY.xz;if(N.y<0.){u.x=-u.x;a.x=-a.x;b.x=-b.x;}}
      else{if(m.x<.42||abs(abs(vM.x)-D.x)>1.3)continue;sg=-sign(N.x);u=vec2((vM.z-D.z)*sg,D.y-vM.y);a=vec2(DX.z*sg,-DX.y);b=vec2(DY.z*sg,-DY.y);}
      u/=S.xy;if(max(abs(u.x),abs(u.y))>=.98)continue;vec2 cl=vec2(mod(S.z,4.),floor(S.z/4.)),sc=vec2(.125);vec4 t=textureGrad(uDec,(cl+.5)*.25+u*sc,a/S.xy*sc,b/S.xy*sc);c=mix(c,lin(t.rgb),t.a*.88*(1.-ln*.6));}
  }
  n=normalize(Rm*n);vec3 G=normalize(Rm*N);if(dot(G,V)<-.2&&id!=1)n=-n;
  vec3 dn=fwidth(n);ro=clamp(sqrt(ro*ro+min(dot(dn,dn)*.25,.25)),.045,1.); // نرم کردن برق‌های ریز دوردست
  float nv=max(dot(n,V),.02),nl=max(dot(n,uSun),0.);vec3 H=normalize(uSun+V);float nh=max(dot(n,H),0.),vh=max(dot(V,H),0.);
  vec3 F0=mix(vec3(id==6?.08:.04),c,me),sun=uSunC*cloudShadow(vW)*(id==6&&uAlpha<1.?1.:(id==17?terrainSun(vW)*(.50+.50*objSun(vW+N*.020,G)):sunVis(id==22?vW+N*.012:vW,dot(G,V)<0.&&id!=1?-G:G)));float al=ro*ro,a2=al*al,q=nh*nh*(a2-1.)+1.;
  float D=a2/(q*q),kg=al*.5+.0001,vis=.25/((nv*(1.-kg)+kg)*(nl*(1.-kg)+kg));vec3 F=F0+(1.-F0)*pow(1.-vh,5.);
  vec3 irr=uAmb*mix(vec3(.58,.51,.44),vec3(1.),n.y*.5+.5)+(id>=24?vec3(.05,.07,.08):vec3(.30,.24,.17))*uSunC*uSun.y*(.5-.5*n.y)*(id==1?1.1:.85); // نور برگشتی از شن آفتاب‌خورده
  if(id==9){float g=dot(irr,vec3(.25,.5,.25));irr=mix(irr,vec3(g),.8)*1.2;} // نور آسمان روی رنگ خاکستری نباید جت را آبی کند
  if(id==10)irr+=sun*(.16+.34*max(dot(-n,uSun),0.)); // نور از پشت برگ رد می‌شود
  vec3 o=c*(1.-me)*(sun*nl*(1.-F)+irr*ao)+min(D*vis,40.)*F*sun*nl;
  vec4 rr=ro*vec4(-1.,-.0275,-.572,.022)+vec4(1.,.0425,1.04,-.04);float a4=min(rr.x*rr.x,exp2(-9.28*nv))*rr.x+rr.y;vec2 ab=vec2(-1.04,1.04)*a4+rr.zw; // تقریب تحلیلی BRDF
  {vec3 e=env(reflect(-V,n),ro);if(id==9)e=mix(e,vec3(dot(e,vec3(.3,.5,.2))),.6);if(wet>.02&&uRfK.y>0.&&abs(vW.y-uRfK.x)<2.5){vec4 m=mirr(n.xz*.12,.006);e=e*(1.-m.a)+m.rgb;}
   float so=clamp(pow(nv+ao,exp2(-16.*ro-1.))-1.+ao,0.,1.);vec3 ms=1.+F0*(1./max(ab.x+ab.y,.2)-1.);o+=e*(F0*ab.x+ab.y)*ms*so*(id==1||id==2?mix(.35,1.,wet):1.);} // ms: نوری که چند بار روی سطح زبر می‌جهد
  if(id==7&&vSk<.5){float fr=.04+.96*pow(1.-nv,5.),k=smoothstep(.75,.35,ro)*ao;o=o*(1.-fr*k*.6)+env(reflect(-V,N==n?n:normalize(mix(n,G*sign(dot(G,V)+1e-4),.8))),.12)*fr*k*.6;} // روکش شفاف رنگ خودرو و کانتینر
  if(id==17){float w=dot(N,uSun);vec3 wr=max((vec3(w)+vec3(.34,.20,.15))/vec3(1.34,1.20,1.15)-nl,0.);o+=c*mix(sun,uSunC*cloudShadow(vW),.30)*wr*vec3(.63,.57,.53)+c*irr*.22;}if(id>=18&&id<=20||id==13&&vSk>.5)o+=c*(irr*.20+sun*pow(1.-nv,3.)*.30); // نور زیر پوست پخش می‌شود
  if(id==9){float fr=pow(1.-nv,5.);o+=env(reflect(-V,n),.22)*(.02+.42*fr)*ao;float q2=nh*nh*(.0036-1.)+1.;o+=sun*nl*min(.0036/(q2*q2),60.)*.035;} // لایهٔ براق رویی: لبه‌ها آسمان را باز می‌تابند
  if(uFl.w>0.){vec3 q=uFl.xyz-vW;float q2=dot(q,q);o+=c*(1.-me*.5)*vec3(1.,.5,.2)*uFl.w*max(dot(n,q)/sqrt(q2)*.8+.2,0.)/(q2+1.5);} // نور پس‌سوز روی دم و زمین
  float em=max(max(vC.r,max(vC.g,vC.b))-1.,0.);o+=lin(vC/(1.+em))*em*(id==6?uGlow:1.05)*vT;float eg=em>0.?min(em*(id==6?uGlow:1.05)*.45,.5)*T.g:0.; // پنجره‌ها روز خاموش‌ترند
  o=o*T+skyL(-V,.86)*(1.-T);o=tone(o); // دورنمای جوی: نور سطح کم می‌شود و نور پراکندهٔ هوا جایش را می‌گیرد
  float ap=uAlpha;if(ap<1.){float fr=pow(1.-abs(dot(n,V)),3.);ap=clamp(mix(ap,.95,fr)+dot(o,vec3(.12)),0.,1.);}
  if(uHeat!=0.){float hk=uHeat>0.?uHeat*(.70+.30*clamp(nv,0.,1.))*(id==17?1.:id==20||id==7?.80:.92):.12+.36*sqrt(clamp(dot(c,vec3(.33)),0.,1.))*(.55+.45*n.y);o=vec3(mix(.14,hk,clamp(T.g,0.,1.)));} // دید حرارتی: بدن‌ها و موتورها روشن، بقیه سرد
  gl_FragColor=vec4(o,uAlpha<1.?ap:uHeat!=0.?1.:1.-eg); // آلفا: چقدر این سطح خودش نور می‌دهد
}`;

// نشان‌ها، شماره‌ها و نوشته‌های ریز روی بدنه؛ با کانواس کشیده می‌شوند
function buildDecals() {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 1024; const x = c.getContext('2d'); x.textAlign = 'center'; x.textBaseline = 'middle';
  const cell = (i, f) => { x.save(); x.translate(i % 4 * 256 + 128, (i >> 2) * 256 + 128); f(); x.restore(); }, circ = (r, col) => { x.fillStyle = col; x.beginPath(); x.arc(0, 0, r, 0, 7); x.fill(); };
  const star = r => { x.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .382 : r; x.lineTo(Math.cos(a) * q, Math.sin(a) * q); } x.closePath(); x.fill(); };
  const dk = '#33383e', lt = '#9aa1a6';
  cell(0, () => { x.fillStyle = dk; x.fillRect(-122, -34, 244, 68); x.fillStyle = lt; x.fillRect(-115, -27, 230, 54); x.fillStyle = dk; x.fillRect(-115, -7, 230, 14); circ(66, dk); x.fillStyle = lt; star(60); });
  cell(1, () => { circ(112, '#f4f2ea'); circ(106, '#2f8a4c'); circ(74, '#f4f2ea'); circ(42, '#c0392f'); });
  cell(2, () => { x.fillStyle = dk; x.font = '900 128px Arial, sans-serif'; x.fillText('SK', 0, -26); x.font = '700 38px Arial, sans-serif'; x.fillText('AF 88', -62, 62); x.font = '800 52px Arial, sans-serif'; x.fillText('417', 52, 60); });
  cell(3, () => { x.fillStyle = '#2f8a4c'; x.fillRect(-110, -110, 220, 74); x.fillStyle = '#f2f0e8'; x.fillRect(-110, -37, 220, 74); x.fillStyle = '#c0392f'; x.fillRect(-110, 36, 220, 74); x.fillStyle = '#c0392f'; circ(16, '#c0392f'); });
  cell(4, () => { x.fillStyle = '#23262a'; x.font = '900 92px Arial, sans-serif'; x.fillText('3-7041', 0, 0, 236); });
  cell(5, () => { x.fillStyle = '#2b3036'; x.beginPath(); x.moveTo(-70, -84); x.lineTo(70, -84); x.lineTo(70, 20); x.quadraticCurveTo(60, 78, 0, 104); x.quadraticCurveTo(-60, 78, -70, 20); x.fill(); x.fillStyle = '#b9a35a'; x.beginPath(); for (const [a, b] of [[14, -68], [-38, 14], [-6, 14], [-18, 80], [40, -12], [6, -12]]) x.lineTo(a, b); x.fill(); });
  cell(6, () => { x.fillStyle = dk; x.font = '700 30px Arial, sans-serif'; ['NO STEP', 'RESCUE', 'DANGER'].forEach((t, i) => x.fillText(t, 0, -50 + i * 50)); });
  cell(7, () => { x.fillStyle = '#2b3036'; x.fillRect(-124, -110, 248, 220); x.fillStyle = '#b9a35a'; for (let i = -3; i < 4; i++) { x.beginPath(); x.moveTo(i * 40 - 26, 110); x.lineTo(i * 40 + 14, -110); x.lineTo(i * 40 + 32, -110); x.lineTo(i * 40 - 8, 110); x.fill(); } });
  cell(8, () => { x.fillStyle = dk; x.font = '900 112px Arial, sans-serif'; x.fillText('SK', 0, -48); x.font = '800 54px Arial, sans-serif'; x.fillText('305', 0, 32); x.font = '700 34px Arial, sans-serif'; x.fillText('163748', 0, 84); });
  ['3-6552', '3-7163', '3-6214', '3-6901', '3-6133', '3-6305'].forEach((n, i) => cell(9 + i, () => { x.fillStyle = '#23262a'; x.font = '900 92px Arial, sans-serif'; x.fillText(n, 0, 0, 236); })); // شماره‌ها ساختگی‌اند
  const t = canvasTex(c); R.main.u.uDec = t;
}
const CAMO = { f16: 0, f22: 1, f35: 2, b2: 3, f14: 4, mig29: 5, f15: 6, f18: 7, su35: 8, mirage: 9, f4: 10, f5: 11, m2000: 12, a10: 13, f117: 3, b1: 6 };
function skinUniforms(id) { // رنگ‌آمیزی و نشان‌های همین جت
  const u = R.cur.u, p = W.planes[id]; u.uCamo = CAMO[id]; u.uPanel = id === 'b2' ? 1.9 : 1; u.uDc = p.dc; u.uDs = p.ds;
}
function packDecals(L = [], both) { const dc = new Float32Array(24), ds = new Float32Array(24); L.slice(0, 6).forEach(([x, y, z, w, a, b, c], i) => { dc.set([x, y, z, w], i * 4); ds.set([a, b, c, w && c === 0 ? 1 : 0], i * 4); }); return { dc, ds }; }
