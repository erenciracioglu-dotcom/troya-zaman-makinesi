// Butun malzemelerin paylastigi GLSL: isik, golge, sis, kesit, kanit dalgasi, zemin yuksekligi.
// kesitte ve kazi yuzlerinde her kentin toprak rengi (0: ana toprak, I..IX: 1..10)
export const KATMAN_RENK=[[.44,.375,.275],[.255,.205,.155],[.46,.285,.205],[.53,.455,.325],[.395,.325,.225],[.565,.495,.355],[.645,.605,.495],[.325,.225,.170],[.475,.395,.280],[.575,.525,.420],[.715,.690,.620]];
export const ORTAK = /* glsl */`
precision highp float; precision highp int; precision highp sampler2D; precision highp sampler2DArray; precision highp sampler2DShadow;
#define PI 3.14159265
uniform vec3 uGunes;            // gunese dogru
uniform vec3 uGunesR;           // gunes isinimi
uniform vec3 uSH[4];            // gokyuzu isinimi, L1 kuresel harmonik
uniform vec3 uGoz;              // kamera
uniform float uYil, uSaniye;
uniform vec4 uRuzgar;           // xz yon, z siddet
uniform vec4 uKesit;            // kesit duzlemi (0 = kapali)
uniform vec4 uKanit;            // x acik mi, y dalga yaricapi, zw merkez
uniform vec4 uSis;              // x yogunluk, y yukseklik olcegi, z taban, w deniz pusu
uniform vec4 uMevsim;           // x yesillik 0..1, y kuruluk, z hasat, w yaprak
float doygun(float x){return clamp(x,0.,1.);} vec3 doygun(vec3 x){return clamp(x,0.,1.);}
float kare(float x){return x*x;}
uint kar3(uvec3 v){v=v*1664525u+1013904223u;v.x+=v.y*v.z;v.y+=v.z*v.x;v.z+=v.x*v.y;v^=v>>16u;v.x+=v.y*v.z;return v.x;}
float rast2(vec2 p){return float(kar3(uvec3(ivec3(floor(p),7))))/4294967295.;}
float rast3(vec3 p){return float(kar3(uvec3(ivec3(floor(p)))))/4294967295.;}
float gur2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(rast2(i),rast2(i+vec2(1,0)),f.x),mix(rast2(i+vec2(0,1)),rast2(i+vec2(1,1)),f.x),f.y);}
float gur3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(rast3(i),rast3(i+vec3(1,0,0)),f.x),mix(rast3(i+vec3(0,1,0)),rast3(i+vec3(1,1,0)),f.x),f.y),mix(mix(rast3(i+vec3(0,0,1)),rast3(i+vec3(1,0,1)),f.x),mix(rast3(i+vec3(0,1,1)),rast3(i+vec3(1,1,1)),f.x),f.y),f.z);}
// hazir gurultu dokusu: r,g iki ayri fbm (karo basina 8 hucre), b deger gurultusu (32 hucre), a ince fbm (16 hucre)
uniform sampler2D uGur;
float fbm2(vec2 p){return texture(uGur,p/8.).r;} float fbmB(vec2 p){return texture(uGur,p/8.).g;} float vg2(vec2 p){return texture(uGur,p/32.).b;} float fbmC(vec2 p){return texture(uGur,p/16.).a;}
int gEk=3; // yuzeyin baskin ekseni (0 x, 1 y, 2 z); 3: belirsiz, egik izdusum
vec2 yas(vec3 P){return gEk==0?vec2(P.z+P.x*.31,P.y+P.x*.17):gEk==1?vec2(P.x+P.y*.31,P.z+P.y*.17):gEk==2?vec2(P.x+P.z*.31,P.y+P.z*.17):vec2(dot(P,vec3(.7,-.35,.7)),dot(P,vec3(-.35,.7,.6)));}   // 3B konumu gurultu dokusuna yatirir
void eksenBul(vec3 n){n=abs(n);gEk=n.y>.72*max(n.x,n.z)*1.4142?1:(n.x>n.z?0:2);}
float vg3(vec3 P){return texture(uGur,yas(P)/32.).b;} float fg3(vec3 P){return texture(uGur,yas(P)/8.).r;}
bool kesildi(vec3 P){return uKesit.w>-1e8 && dot(P,uKesit.xyz)>uKesit.w;}
float kanitIci(vec3 P){return uKanit.x<.5?0.:step(distance(P.xz,uKanit.zw),uKanit.y);}
float kanitHalka(vec3 P){if(uKanit.x<.5)return 0.;float d=distance(P.xz,uKanit.zw)-uKanit.y;return exp(-d*d/18.)*step(uKanit.y,1400.);}
`;
export const GOK_LUT = /* glsl */`
uniform sampler2D uGokLUT;
vec2 lutUV(vec3 d){float a=atan(d.z,d.x)-atan(uGunes.z,uGunes.x);float u=fract(a/(2.*PI));float e=asin(clamp(d.y,-1.,1.))/(PI*.5);float v=.5+.5*sign(e)*sqrt(abs(e));return vec2(u,v);}
vec3 gokRengi(vec3 d){return texture(uGokLUT,lutUV(d)).rgb;}
`;
export const ISIK = /* glsl */`
uniform sampler2DShadow uGolge; uniform mat4 uGolgeM[3]; uniform vec4 uGolgeS; uniform vec4 uGolgeT; // S: sinirlar, w acik; T: teksel boylari, w harita boyu
const vec2 PSN[12]=vec2[12](vec2(-.326,-.406),vec2(-.840,-.074),vec2(-.696,.457),vec2(-.203,.621),vec2(.962,-.195),vec2(.473,-.480),vec2(.519,.767),vec2(.185,-.893),vec2(.507,.064),vec2(.896,.412),vec2(-.322,-.933),vec2(-.792,-.598));
#ifndef KOSE
float golgeOku(int k,vec3 P,vec3 N,float don){
  float t=k==0?uGolgeT.x:(k==1?uGolgeT.y:uGolgeT.z);
  vec3 Q=P+N*t*1.6+uGunes*t*.6; vec4 h=uGolgeM[k]*vec4(Q,1.); vec3 s=h.xyz; if(any(lessThan(s.xy,vec2(.004)))||any(greaterThan(s.xy,vec2(.996)))||s.z>1.) return 1.;
  float c=cos(don),n=sin(don); mat2 R=mat2(c,n,-n,c); float r=(k==0?1.9:1.5)/uGolgeT.w,a=0.;
  for(int i=0;i<GOLGE_ORNEK;i++){vec2 o=R*PSN[i]*r; vec2 uv=clamp(s.xy+o,.002,.998); a+=textureLod(uGolge,vec3((uv.x+float(k))/3.,uv.y,s.z),0.);}
  return a/float(GOLGE_ORNEK);
}
float golge(vec3 P,vec3 N){
  if(uGolgeS.w<.5||uGunesR.g<1e-4) return 1.; float d=distance(P,uGoz); if(d>uGolgeS.z) return 1.;
  float don=rast2(gl_FragCoord.xy)*6.2832; int k=d<uGolgeS.x?0:(d<uGolgeS.y?1:2);
  float g=golgeOku(k,P,N,don); float ic=k==0?uGolgeS.x:(k==1?uGolgeS.y:uGolgeS.z); float f=smoothstep(.86,1.,d/ic);
  if(f>0.) g=mix(g,k<2?golgeOku(k+1,P,N,don):1.,f); return g;
}
#endif
// gokten gelen isik; cevreden seken toprak rengi isik icin bir miktar notrlestirilir
vec3 ortam(vec3 N){vec3 c=max(vec3(0),uSH[0]+uSH[1]*N.x+uSH[2]*N.y+uSH[3]*N.z);float l=dot(c,vec3(.25,.6,.15));return mix(c,l*vec3(1.07,1.,.89),mix(.60,.42,smoothstep(.10,.50,uGunes.y)))*1.10;}
vec3 brdf(vec3 N,vec3 V,vec3 L,vec3 alb,float ru,float f0){
  vec3 H=normalize(V+L); float nl=doygun(dot(N,L)),nv=max(dot(N,V),1e-3),nh=doygun(dot(N,H)),vh=doygun(dot(V,H)); float a=max(ru*ru,.02),a2=a*a; float d=a2/(PI*kare(nh*nh*(a2-1.)+1.)); float k=a*.5; float g=1./((nl*(1.-k)+k)*(nv*(1.-k)+k)); float f=f0+(1.-f0)*pow(1.-vh,5.);
  return (alb/PI*(1.-f)+vec3(d*g*f*.25))*nl;
}
// yangin alevlerinin cevreye verdigi isik (olay.js). uAtes: yer, guc; uAtesG: x kaynak sayisi, y yumusatma
uniform vec4 uAtes[6]; uniform vec4 uAtesG;
vec3 atesIsik(vec3 P,vec3 N){float c=0.;for(int i=0;i<6;i++){if(float(i)>=uAtesG.x)break;vec3 d=uAtes[i].xyz-P;float r2=dot(d,d);c+=uAtes[i].w/(r2+uAtesG.y)*(.40+.60*doygun(dot(N,d)*inversesqrt(r2+1.)));}return c*vec3(1.,.36,.095);}
// dogrudan isik payini alfaya yazar: ekran uzayi golgelemesi yalniz ortam isigini karartir
vec4 aydinlat(vec3 P,vec3 N,vec3 alb,float ru,float ao,float gl){
  vec3 V=normalize(uGoz-P); vec3 d=brdf(N,V,uGunes,alb,ru,.04)*uGunesR*gl; float mic=mix(1.,smoothstep(0.,.55,ao),.5); d*=mic;
  ao=clamp(ao,.02,1.);vec3 aoR=pow(vec3(ao),1./(1.+alb*.9)); vec3 a=alb*ortam(N)*aoR; vec3 R=reflect(-V,N); float asa=mix(.08,1.,smoothstep(-.34,.02,R.y));/* asagi bakan yuz gogu degil yeri yansitir */ R.y=abs(R.y); float fr=.04+.96*pow(1.-doygun(dot(N,V)),5.); a+=gokRengi(R)*fr*(1.-ru)*.5*ao*asa;
  if(uAtesG.x>.5)a+=alb*atesIsik(P,N)*mix(.55,1.,ao);
  float pd=dot(d,vec3(.3,.6,.1)),pa=dot(a,vec3(.3,.6,.1)); return vec4(d+a,pd/(pd+pa+1e-5));
}
vec3 sis(vec3 c,vec3 P){
  vec3 D=P-uGoz; float m=length(D); vec3 d=D/max(m,1e-3); float H=uSis.y; float y0=uGoz.y-uSis.z,dy=D.y; float k=abs(dy/H)>1e-3?(1.-exp(-dy/H))/(dy/H):1.; float od=uSis.x*exp(-max(y0,0.)/H)*k*m; float od2=uSis.w*m*exp(-max(min(y0,P.y-uSis.z),0.)/45.); 
  float mu=dot(d,uGunes); vec3 yon=normalize(vec3(d.x,max(d.y,.012)+.02,d.z)); vec3 g=gokRengi(yon); vec3 pus=g*(.94+.12*pow(doygun(mu),6.));
  vec3 T=exp(-(od+od2)*vec3(.82,1.,1.28)); return c*T+pus*(1.-T);
}
`;
export const ZEMIN_HAM = /* glsl */`
uniform sampler2DArray uCek; uniform sampler2D uOrta,uUzak,uOva; uniform sampler2DArray uKiyi;
uniform vec4 uCekK;             // x katman a, y katman b, z karisim, w kayma
uniform vec4 uKiyiK;            // x dilim a, y dilim b, z karisim, w deniz duzeyi
uniform vec4 uOvaK;             // x egim, y bugune yaklasma, z gomulu yamac egimi, w -
#define CEKB 384.0
#define ORTB 2560.0
#define UZKB 24576.0
const vec4 KYB=vec4(-1000.,-700.,15360.,0.);
float cekA(vec2 p,float k){return texture(uCek,vec3(p.x/CEKB+.5,.5+p.y/CEKB,k)).r;}   // p: dunya xz (z guney)
float cek(vec2 p){float a=cekA(p,uCekK.x); if(uCekK.z>0.) a=mix(a,cekA(p,uCekK.y),uCekK.z); return a+uCekK.w;}
float hBugun(vec2 p){float u=texture(uUzak,p/UZKB+.5).r; float m=max(abs(p.x),abs(p.y)); if(m<1270.){float o=texture(uOrta,p/ORTB+.5).r; u=mix(o,u,smoothstep(1150.,1265.,m));} return u;}
vec2 kyuv(vec2 p){return vec2((p.x-KYB.x)/KYB.z+.5,(p.y+KYB.y)/KYB.z+.5);}
float kiyiU(vec2 p){vec2 q=kyuv(p); return mix(texture(uKiyi,vec3(q,uKiyiK.x)).r,texture(uKiyi,vec3(q,uKiyiK.y)).r,uKiyiK.z);}
// duzlenmis meydan (agora). A: merkez xz, uzun eksen xz. B: yari boy, yari en, kot, pay
uniform vec4 uMeyA,uMeyB;
float meydanOy(vec2 p,float h){vec2 q=p-uMeyA.xy;if(abs(q.x)+abs(q.y)>170.)return h;vec2 d=max(vec2(abs(dot(q,uMeyA.zw))-uMeyB.x,abs(dot(q,vec2(-uMeyA.w,uMeyA.z)))-uMeyB.y),0.);return mix(h,uMeyB.z,1.-smoothstep(0.,13.,length(d)));}
// buyuk tiyatronun oyuldugu yamac: oturma cukuru ve sahne duzlugu tiyatro kaydindan hesaplanir (arazi.js, tiyatroKur)
uniform vec4 uTiyA,uTiyB,uTiyK; // A: merkez xz, oturma yonu xz. B: ic yaricap, dis yaricap, alt kot, egim. K: pay, sahne arkasi, sahne yari boyu
float tiyatroOy(vec2 p,float h){vec2 q=p-uTiyA.xy;float r=length(q);if(r>90.)return h;float s=dot(q,uTiyA.zw),t=dot(q,vec2(-uTiyA.w,uTiyA.z));
  float ko=uTiyB.z+uTiyB.w*clamp(r-uTiyB.x,0.,uTiyB.y-uTiyB.x)-1.5,wc=(1.-smoothstep(uTiyB.y+.5,uTiyB.y+9.,r))*smoothstep(-15.,-7.,s);h=mix(h,ko,wc);
  float ws=smoothstep(-uTiyK.y-7.,-uTiyK.y-1.,s)*(1.-smoothstep(-9.,-3.,s))*(1.-smoothstep(uTiyK.z+1.,uTiyK.z+8.,abs(t)));return mix(h,min(h,uTiyB.z-.15),ws);}
// donus: x zemin kotu, y ova payi (0/1), z kiyiya uzaklik (+ deniz)
vec3 zeminHam(vec2 p){
  float hb=hBugun(p); vec2 q=kyuv(p); float ov=texture(uOva,q).r; float ic=step(0.,q.x)*step(0.,q.y)*step(q.x,1.)*step(q.y,1.); float kn=ic>0.?ov:-500.; float d=ic>0.?kiyiU(p):(hb<=.05?200.:-4000.);
  float ds=uKiyiK.w; float kara=max(-d,0.),den=max(d,0.); float f=ds+.25*(1.-exp(-kara/40.))+uOvaK.x*kara+.35*smoothstep(40.,400.,kara) - min(den*.012,1.2)-min(den*.004,9.); 
  float ova=mix(min(f,max(hb,ds-10.)),hb,uOvaK.y); if(den>0.&&uOvaK.y<1.) ova=mix(f,hb<=.05?f:hb,uOvaK.y);
  float gom=hb-uOvaK.z*max(kn,0.); float m=max(abs(p.x),abs(p.y)); if(m<CEKB*.5-.5) gom=cek(p);
  float h=kn>0.?max(gom,ova):gom; if(hb<=.05&&kn<=0.) h=min(h,ds-1.-min(den*.02,20.)); if(uMeyB.w>0.) h=mix(h,meydanOy(p,h),uMeyB.w); if(uTiyK.x>0.) h=mix(h,tiyatroOy(p,h),uTiyK.x); return vec3(h,kn>0.&&ova>=gom?1.:0.,d);
}
`;
// Pisirilmis yer haritalari: zaman degisince bir kez hesaplanir, her pikselde tek okuma yeter
export const ZEMIN = /* glsl */`
uniform sampler2D uYC,uYO,uYU;   // r kot-20, g ova, b kiyiya uzaklik, a irmaga uzaklik
uniform vec4 uKiyiK; uniform vec4 uCekK; uniform sampler2DArray uCek;
float cekA(vec2 p,float k){return texture(uCek,vec3(p.x/384.+.5,.5+p.y/384.,k)).r;}
vec4 yerOku(vec2 p){float m=max(abs(p.x),abs(p.y)); vec4 u; if(m<191.4) u=texture(uYC,p/384.+.5); else {u=texture(uYU,p/24576.+.5); if(m<1270.) u=mix(texture(uYO,p/2560.+.5),u,smoothstep(1190.,1268.,m));} return u;}
vec3 zemin(vec2 p){vec4 q=yerOku(p);return vec3(q.r+20.,q.g,q.b);}
float zeminH(vec2 p){return yerOku(p).r+20.;}
`;
// irmak yatagi (rg: isaretli ve mutlak uzaklik, b: yari genislik) ve tarla deseni: arazi ve ot ayni islevi kullanir
export const YERORTU = /* glsl */`
// tur: 1 arpa, 2 bugday, 3 nadas, 4 baklagil, 5 otlak; y kenara uzaklik, z sira yonu, w rastgele
uniform vec4 uEvreZ; // x tarla siniri (m), y bugunku buyuk parseller (0/1), w iki evre maskesinin karisimi
vec4 tarla(vec2 p0){float bk=1.-.60*uEvreZ.y;vec2 p=p0*bk;vec2 w=vec2(vg2(p*.0045),vg2(p*.0045+11.3))-.5;vec2 b=floor((p+w*150.)/360.);float an=(rast2(b+3.)-.5)*1.2+.3;float c=cos(an),s=sin(an);vec2 q=mat2(c,-s,s,c)*p+(vec2(vg2(p*.013+5.1),vg2(p*.013+17.7))-.5)*15.;vec2 B=mix(vec2(44.,27.),vec2(82.,46.),rast2(b+8.));float sat=floor(q.y/B.y),fy=fract(q.y/B.y),X=q.x/B.x+rast2(vec2(sat,b.x*7.+b.y*3.));float sut=floor(X),fx=fract(X);vec2 id=vec2(sut,sat)+b*31.;float r=rast2(id);float kd=min(min(fx,1.-fx)*B.x,min(fy,1.-fy)*B.y);return vec4(r<.42?1.:(r<.54?2.:(r<.74?3.:(r<.83?4.:5.))),kd/bk,an+(rast2(id+5.)>.5?0.:1.5708),rast2(id+11.));}
uniform sampler2D uOC,uOO,uOU;
vec4 ortu(vec2 p){float m=max(abs(p.x),abs(p.y)); if(m<191.4) return texture(uOC,p/384.+.5); vec4 u=texture(uOU,p/24576.+.5); if(m<1270.) u=mix(texture(uOO,p/2560.+.5),u,smoothstep(1190.,1268.,m)); return u;}
vec3 otRengi(vec2 p,float nem){float g2=fbmB(p*.021+7.),g=vg2(p*.31);vec3 kuru=mix(vec3(.37,.285,.145),vec3(.47,.375,.20),g2),yes=mix(vec3(.105,.135,.040),vec3(.175,.195,.065),g2);float y=doygun(uMevsim.x*.82+nem*.62-uMevsim.y*.34+(g-.5)*.22);return mix(kuru,yes,y);}
vec3 ekinRengi(float t,float w){vec3 ar=mix(vec3(.13,.20,.045),vec3(.62,.475,.215),uMevsim.z),bu=mix(vec3(.12,.19,.05),vec3(.60,.42,.17),uMevsim.z*.85),na=vec3(.275,.195,.122),bk=mix(vec3(.11,.185,.05),vec3(.25,.21,.09),uMevsim.y*.7),ot=mix(vec3(.13,.16,.05),vec3(.41,.325,.165),uMevsim.y);vec3 c=t<1.5?ar:(t<2.5?bu:(t<3.5?na:(t<4.5?bk:ot)));return c*(.86+.28*w);}
`;
// yalniz pisirme gecisinde: irmak yatagi ve ortu paylari
export const ORTU_HAM = /* glsl */`
uniform sampler2D uIrmak; uniform sampler2D uMaskeC,uMaskeO,uMaskeC2,uMaskeO2; uniform vec4 uEvreZ; // x tarla siniri (m), w iki evre maskesinin karisimi
vec3 irmak(vec2 p){vec2 q=kyuv(p);if(q.x<0.||q.y<0.||q.x>1.||q.y>1.)return vec3(999.,0.,0.);vec4 t=texture(uIrmak,q);float d=abs(t.r);if(t.g>d+22.)d=t.g;return vec3(d-t.b,t.b,t.r);}
// ortu: x ciplak/cignenmis, y tarla payi, z calilik, w nem
vec4 ortuHam(vec2 p,vec3 z,float eg){
  float g1=fbm2(p*.0042),g2=fbmB(p*.021+7.),r0=length(p);float kiy=max(-z.z,0.),ova=z.y;
  float cip=0.,yas_=0.,asf=0.;
  {float m=max(abs(p.x),abs(p.y));vec4 mo=m<1270.?mix(texture(uMaskeO,p/2560.+.5),texture(uMaskeO2,p/2560.+.5),uEvreZ.w):vec4(0);if(m<191.){vec4 mc=mix(texture(uMaskeC,p/384.+.5),texture(uMaskeC2,p/384.+.5),uEvreZ.w);mo=mix(mo,mc,smoothstep(191.,178.,m));}cip=smoothstep(.12,.72,mo.r+(g2-.5)*.34*step(.02,mo.r));yas_=mo.b;asf=smoothstep(.25,.75,mo.a)*uEvreZ.y;}
  float nem=ova*smoothstep(1500.,150.,kiy)*.75+smoothstep(.5,.72,g1)*.25;vec3 ir=irmak(p);nem=max(nem,ova*smoothstep(130.,8.,ir.x));
  float bat=ova*smoothstep(620.,90.,kiy);
  float tz=(1.-yas_)*smoothstep(.115,.055,eg)*(1.-smoothstep(uEvreZ.x*.65,uEvreZ.x+1.,r0))*(1.-bat)*(1.-cip);tz*=smoothstep(mix(.62,.82,uEvreZ.y),mix(.54,.73,uEvreZ.y),g1)*mix(1.,.8,ova);/* bugun cayir ve calilik da surulu */tz*=smoothstep(12.,26.,ir.x);
  float cal=smoothstep(.47,.62,g1+.30*(g2-.5)+smoothstep(.03,.16,eg)*.22+smoothstep(1800.,6000.,r0)*.05)*(1.-ova)*(1.-cip)*(1.-tz);
  return vec4(max(cip,asf),mix(tz,1.,asf),cal*(1.-asf),doygun(nem));/* asfalt: x ve y birlikte 1 (baska hicbir yerde ikisi birden yuksek olmaz) */
}
`;
// kazilmis dik yuzde katmanlar: kesit moduyla ayni yuzeylerden. xyz renk, w katman sinirina yakinlik
// katman kotlari kose golgelendiricide okunur (vK0..vK2): parca golgelendiricide 16 doku siniri dolu
const v3=a=>'vec3('+a.map(x=>x.toFixed(3)).join(',')+')';
export const KATMAN_YUZ = /* glsl */`
const vec3 KTR[11]=vec3[11](${KATMAN_RENK.map(v3).join(',')});
in vec4 vK0,vK1,vK2;
vec4 katmanYuz(float y){float S[11]=float[11](vK0.x,vK0.y,vK0.z,vK0.w,vK1.x,vK1.y,vK1.z,vK1.w,vK2.x,vK2.y,vK2.z);float ci=0.;int kat=-1;for(int k=10;k>=0;k--){if(y<=S[k])kat=k;ci=max(ci,exp(-abs(y-S[k])*13.));}return vec4(kat<0?vec3(.40,.335,.245):KTR[kat],ci);}
`;
