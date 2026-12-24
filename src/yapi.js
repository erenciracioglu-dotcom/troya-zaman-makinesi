// Veri dosyasindaki butun yapilari sahneye kurar: parca tablosu, orgu yiginlari, malzemeler, secim, carpisma.
import * as T from '../varlik/kutuphane/three.module.js';
import {GUVEN,yer} from './veri.js';
import {ORTAK,GOK_LUT,ISIK,ZEMIN} from './glsl.js';
import {DOKU_GLSL} from './arazi.js';
import {CALI_RENK} from './cali.js';
import {uretici,paketle,merkezBul} from './uretec/ince.js';
import {inceUret} from './uretec/isci.js';
import {varyantKur} from './uretec/yapilar.js';
import {Cevre} from './cevre.js';
import {IsciBag} from './isci_bag.js';
import {Yerlesim} from './uretec/yerlesim.js';
const SON={bilinmiyor:0,yangin:1,yeniden_kurulus:0,deprem_tartismali:2,terk:0,savas:1,deprem:2,yanik_kalinti:1.75};
// parcanin kendi zamani varsa (ornegin yalniz ust duvari yikilan sur) kaydinkinin yerine gecer
const zmn=p=>p.q?.zaman?{...p.e.zaman,...p.q.zaman}:p.e.zaman, ayk=(p,z)=>p.q?.ayakta??p.e.ayakta??z.son[1];
const EN=128; // parca tablosu: satir basina parca
export const CANLI=/* glsl */`
#if defined(MOLOZ_DUZ)
#define YERH(q) k.w
#elif defined(MOLOZ_TAM)
#define YERH(q) zeminH(q)
#else
#define YERH(q) (max(abs((q).x),abs((q).y))<191.?textureLod(uYC,(q)/384.+.5,0.).r+20.:k.w) // tek okuma: her kosede calisir, ucuz olmali
#endif
uniform sampler2D uParca;uniform float uAkis; // 1: zaman akiyor, 0: duruyor. Durunca havadaki parca yerine oturur, dusmekte olan yere varir; donuk goruntude havada tas kalmaz
in vec4 aDoku,aMer,aBil;
#define PNO (int(aBil.x+.5)+2048*int(aBil.z*.5+.01))   // parca no; aBil.z ayrica hareket turunu tasir
mat3 donme(vec3 k,float a){float c=cos(a),s=sin(a),t=1.-c;return mat3(t*k.x*k.x+c,t*k.x*k.y+s*k.z,t*k.x*k.z-s*k.y,t*k.x*k.y-s*k.z,t*k.y*k.y+c,t*k.y*k.z+s*k.x,t*k.x*k.z+s*k.y,t*k.y*k.z-s*k.x,t*k.z*k.z+c);}
// z: yapim bas/son, yikim bas/son; k: guven, kazi yili, bugun, taban kotu; e: yapi, evre, yikim turu, kalintinin zemine gomuldugu yil
void parcaOku(int id,out vec4 z,out vec4 k,out vec4 e){ivec2 t=ivec2((id%${EN})*3,id/${EN});z=texelFetch(uParca,t,0);k=texelFetch(uParca,t+ivec2(1,0),0);e=texelFetch(uParca,t+ivec2(2,0),0);}
// yikilma sirasi 0..,64: once bir ev, sonra oteki; uzun duvar bolum bolum, hepsi ustten baslayarak (olay.js ayni islevi kullanir)
float yikSira(vec2 p,float no,float rs,float s){return .264*fract(no*.618034)+.204*(.5+.5*sin(p.x*.21+no*1.7)*sin(p.y*.19+no*2.3))+.03*rs+.142*(1.-s);}
float canDy; // orulen yuzun o an ne kadar alcakta kesildigi (doku kaymasin diye)
float canlandir(inout vec3 P,inout vec3 N,out vec4 k,out vec4 e,out float yanik){
  vec4 z;int id=PNO;float tip=mod(aBil.z,2.);parcaOku(id,z,k,e);float s=aMer.w,r=aBil.w;yanik=0.;
  bool du=tip>1.25;float g=1.;canDy=0.; // du: orulen duvar yuzu. s kosenin kotundan, r = sira basina metre
  if(du){float q=(uYil-z.x)/max(.02,(z.y-z.x)*.88);if(q<=0.)return 0.;canDy=max(0.,s+.012-q)*r*step(q,.8);}
  else{float yb=mix(z.x,z.y,s*.88);g=clamp((uYil-yb)/max(.02,(z.y-z.x)*.12),0.,1.);if(g<=0.)return 0.;}
  if(k.y>0.&&uYil>k.y&&k.z<.5)return 0.;
  float f=0.,mol=0.;if(e.z>2.5){float q=clamp((uYil-z.z)/max(.02,z.w-z.z),0.,1.);if(q>=1.)return 0.;P.y=max(P.y,aMer.y+q*1.7);}else if(k.x>.5){if(du){float q=(uYil-z.z)/max(.02,z.w-z.z),sn=1.-(q-yikSira(aMer.xz,e.x,.5,1.))/.142;if(q>0.&&sn<1.){if(sn<=0.)return 0.;canDy=max(canDy,(s-sn)*r);}}else{float q=(uYil-z.z)/max(.02,z.w-z.z);f=clamp((q-yikSira(aMer.xz,e.x,fract(r*7.31+s*.35),s))/min(.30,1.3/max(.02,z.w-z.z)),0.,1.);if(f>0.)f=mix(1.,f,uAkis);if(q>=1.||(f>=1.&&tip>.5))return 0.;mol=smoothstep(.72,1.,q);}}
  P.y-=canDy;
  if(e.z>.5&&e.z<1.5)yanik=smoothstep(z.z-.5,z.z+1.,uYil);else if(e.z>1.6&&e.z<1.9)yanik=.66;
  e.y=e.z>.5&&e.z<1.5?smoothstep(z.z,z.z+(z.w-z.z)*.45,uYil)*(1.-smoothstep(z.w-.2,z.w+max(1.6,(z.w-z.z)*.7),uYil)):0.; // kor: yanan parcanin icten isimasi
  if(g<1.){float q=1.-g;q*=q*uAkis;if(tip<.5){P=mix(aMer.xyz,P,mix(1.,.35+.65*g,uAkis));P.y+=q*1.1;}else P.y=mix(min(k.w,P.y),P.y,1.-q);}
  if(f>0.){float d=f*f;if(tip<.5){vec3 ek=normalize(vec3(sin(r*91.),.3*cos(r*57.),cos(r*133.)));float ac=1.5+3.*r,yk=.06;
    if(tip>.2){ek=vec3(sin(r*91.),0.,cos(r*91.));ac=1.4+.3*sin(r*57.);yk=.34;}/* sutun tamburu yana devrilir */else if(tip>.1){ek=normalize(vec3(.20*sin(r*91.),1.,.20*cos(r*133.)));ac=r*2.8-1.4;yk=.02;}/* uzun blok savrulur ama yatik kalir */
    mat3 R=donme(ek,d*ac);vec3 yan=vec3(sin(r*211.),0.,cos(r*177.))*d*(.6+1.8*r);P=R*(P-aMer.xyz)+aMer.xyz+yan;/* yere varan tas moloz olarak yatar, donemin sonuna dogru topraga gomulur */P.y-=max(0.,aMer.y-YERH(aMer.xz+yan.xz)-yk)*d+mol*(yk>.3?1.3:.9);N=R*N;}else{P.y=mix(P.y,min(P.y,k.w-.4),d);}}
  return 1.;
}`;
const VS=ek=>ORTAK+ZEMIN+CANLI+/* glsl */`
out vec3 vP;centroid out vec3 vN;out vec4 vD;centroid out vec2 vA;flat out vec4 vK;flat out vec4 vE;flat out int vId;
void main(){vec3 P=position,N=normal.xyz;vec4 k,e;float y;float c=canlandir(P,N,k,e,y);if(c<.5){gl_Position=vec4(2.,2.,2.,1.);return;}
  vP=P;vN=N;vD=aDoku;vD.y-=canDy*.42;vA=vec2(aBil.y,y);vK=k;vE=e;vId=PNO;gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);${ek||''}}`;
const GIR=/* glsl */`in vec3 vP;centroid in vec3 vN;in vec4 vD;centroid in vec2 vA;flat in vec4 vK;flat in vec4 vE;flat in int vId;`;
// evresi biten kalinti: sonraki donemlerde yalniz zeminin altinda kalir (ustu sokulmus ya da ortulmustur); kazilinca yine gorunur
// cizilen arazi agi basamaklarda zemin haritasindan alcak kalabilir: gomulu tas o agin ustune cikmamali
const GOMULU=ZEMIN+/* glsl */`uniform vec4 uAgK;uniform vec2 uAgI;
float agH(vec2 p){float m=max(abs(p.x),abs(p.y));vec2 K=m<uAgI.x?uAgI:m<191.?uAgK.xy:uAgK.zw,q=(p+K.x)/K.y,i=floor(q),f=q-i,o=i*K.y-K.x;float b=zeminH(o+vec2(K.y,0.)),c=zeminH(o+vec2(0.,K.y));return f.x+f.y<1.?zeminH(o)*(1.-f.x-f.y)+b*f.x+c*f.y:zeminH(o+K.y)*(f.x+f.y-1.)+c*(1.-f.x)+b*(1.-f.y);}
bool gomulu(vec3 P){if(vK.x>.5||uYil<=vE.w||(vK.y>0.&&uYil>=vK.y)||max(abs(P.x),abs(P.z))>1200.)return false;float sr=abs(fract(vE.w)-.25)<.02?3.:16.;float g=mix(5.,-.07,smoothstep(vE.w,vE.w+sr,uYil)),h=zeminH(P.xz);return P.y>h+g||(g<.5&&P.y>h-1.5&&P.y>agH(P.xz)+g);} /* yilin kesri ,25 ise kalinti 16 yerine 3 yilda gomulur */`;
export const FS_DOLU=ORTAK+GOK_LUT+ISIK+DOKU_GLSL+GIR+GOMULU+/* glsl */`
layout(location=0) out vec4 o;uniform float uGri;uniform float uSecili;uniform vec3 uTon[80];
// --- kesme tas ve kiremit: desen metre cinsinden hesaplanir, ayri doku dosyasi yoktur
float kz2(vec2 i){return fract(sin(dot(i,vec2(127.1,311.7)))*43758.5453);}
Dk dkG(vec2 t,float k,vec2 dx,vec2 dy){vec4 a=textureGrad(uDokuA,vec3(t,k),dx,dy),b=textureGrad(uDokuB,vec3(t,k),dx,dy);Dk d;d.r=a.rgb*a.rgb;d.h=a.a;d.n=vec3(b.xy*2.-1.,0.);d.p=b.z;d.a=b.w;return d;}
// p: yatay metre, kot. ch sira yuksekligi, bl blok boyu, w derz, ph pah genisligi, kb kabartma gucu
Dk kesmeOku(vec2 p,float k,float ch,float bl,float w,float ph,float kb){vec2 dx=dFdx(p),dy=dFdy(p);float aa=max(max(abs(dx.x)+abs(dy.x),abs(dx.y)+abs(dy.y)),1e-5);
  float sr=floor(p.y/ch),yx=p.x/bl+mod(sr,2.)*.5+.17*sin(sr*7.31),bi=floor(yx);vec2 q=vec2(fract(yx)*bl,fract(p.y/ch)*ch),c=vec2(bl,ch)-q;float h=kz2(vec2(bi,sr)),h2=kz2(vec2(bi+7.,sr+3.));
  Dk d=dkG(p*.42+vec2(h*5.3,h2*3.7),k,dx*.42,dy*.42);float yk=smoothstep(.16,.03,aa),ex=min(q.x,c.x),ey=min(q.y,c.y);
  vec2 g=vec2(q.x<c.x?-1.:1.,q.y<c.y?-1.:1.)*(1.-smoothstep(vec2(0.),vec2(ph),vec2(ex,ey)));vec2 z=d.n.xy*(kb>1.?1.5:.8)+(g*.62*kb+(vec2(h,h2)-.5)*.055)*yk;d.n=vec3(z,sqrt(max(.05,1.-dot(z,z))));
  float dz=(1.-smoothstep(w,w+max(aa*1.1,.004),min(ex,ey)))*clamp(w*2.6/aa,.0,1.);d.r*=(.90+.20*h)*mix(vec3(1.),vec3(1.05,.99,.90),(h2-.5)*.8)*(1.-.62*dz);d.a*=1.-.5*dz;return d;}
// p: sacak boyunca metre, egim boyunca metre. duz kiremit + kosebent kapama kiremidi
#ifdef MUZE
#define kiremitOku(a,b) dkOku(a,0.)
#define retikOku(a) dkOku(a,0.)
#define mozaikOku(a) dkOku(a,0.)
#define panoOku(a) dkOku(a,0.)
#define membranOku(a) dkOku(a,0.)
#else
Dk kiremitOku(vec2 p,float k){const float W=.52,H=.62;vec2 dx=dFdx(p),dy=dFdy(p);float aa=max(max(abs(dx.x)+abs(dy.x),abs(dx.y)+abs(dy.y)),1e-5);float iu=floor(p.x/W),fu=(fract(p.x/W)-.5)*W,iv=floor(p.y/H),fv=fract(p.y/H)*H,af=abs(fu);float kp=1.-smoothstep(.088,.088+max(aa,.004),af);
  float h=kz2(vec2(iu+(kp>.5?31.:0.),iv)),h2=kz2(vec2(iu+5.,iv+(kp>.5?11.:2.)));Dk d=dkG(p*.55+vec2(h*3.1,h2*4.7),k,dx*.55,dy*.55);float yk=smoothstep(.30,.05,aa);
  float ks=1.-smoothstep(.014,.014+max(aa,.004),fv);vec2 z=d.n.xy*.6+yk*vec2(sign(fu)*mix(-.10*smoothstep(.14,.25,af),.60,kp),mix(.04,-.75,ks));d.n=vec3(z,sqrt(max(.05,1.-min(.95,dot(z,z)))));
  float gl=smoothstep(.13,.088,af)*(1.-kp)*.55+smoothstep(H-.055,H-.005,fv)*.55;gl=mix(.16,gl,yk);d.r*=mix(vec3(.80,.74,.70),vec3(1.14,1.12,1.06),h)*mix(vec3(1.),vec3(1.10,1.06,.86),step(.80,h2)*.7)*(1.-gl);d.a*=1.-gl*.6;return d;}
// ag orgulu duvar (opus reticulatum): 45 derece donuk kucuk kareler. mozaik: kucuk taslar, iki motifli kareler; desen bizim
Dk retikOku(vec2 p){vec2 dx=dFdx(p),dy=dFdy(p);float aa=max(max(abs(dx.x)+abs(dy.x),abs(dx.y)+abs(dy.y)),1e-5);vec2 q=vec2(p.x+p.y,p.y-p.x)*.7071/.098,c=floor(q),f=(fract(q)-.5)*.098;float h=kz2(c),yk=smoothstep(.06,.012,aa),e=.049-max(abs(f.x),abs(f.y));Dk d=dkG(p*.9+h*3.1,0.,dx*.9,dy*.9);float dz=(1.-smoothstep(.003,.003+max(aa,.003),e))*yk;vec2 z=d.n.xy*.6+vec2(f.x-f.y,f.x+f.y)*.7071/.049*smoothstep(.030,.0,e)*.45*yk;d.n=vec3(z,sqrt(max(.05,1.-dot(z,z))));d.r*=mix(1.,.80+.42*h,yk)*mix(1.,.50,dz)*mix(.90,1.,yk);d.a*=1.-.4*dz;return d;}
vec3 mozRenk(vec2 p){vec2 c=floor(p/.92),q=fract(p/.92)-.5;float t=mod(c.x+c.y,2.),a=max(abs(q.x),abs(q.y)),d=abs(q.x)+abs(q.y),r=length(q);vec3 by=vec3(.40,.365,.295),sy=vec3(.082,.080,.078),kz=vec3(.225,.092,.062),sr=vec3(.30,.205,.092);if(a>.462)return sy;if(a>.436)return by;if(a>.412)return kz;
  float v=kz2(c+31.);if(t<.5){if(v<.36){/* ic ice kareler */if(a>.34)return by;float b=floor(a*17.);return a<.07?sr:mod(b,2.)<.5?(b>3.5?sy:kz):by;}if(r>.345)return by;if(r>.318)return sy;if(v<.62){/* sekiz kollu yildiz */float y=.27*(.42+.58*abs(cos(4.*atan(q.y,q.x))));return r<.07?by:r<y?(r<y*.60?kz:sy):by;}float y=.29*abs(cos(2.*atan(q.y,q.x)));return r<y?(r<y*.62?sr:kz):by;}
  if(d>.40)return by;if(d>.365)return sy;if(v<.45){/* dilimli baklava */if(d<.05)return by;return q.x*q.y>0.?(d<.27?sr:by):(d<.27?sy:by);}if(d<.21){vec2 k=floor(q*22.);return mod(k.x+k.y,2.)<.5?sy:by;}return d<.24?kz:by;}
Dk mozaikOku(vec2 p){vec2 dx=dFdx(p),dy=dFdy(p);float aa=max(max(abs(dx.x)+abs(dy.x),abs(dx.y)+abs(dy.y)),1e-5);const float K=.016;vec2 i=floor(p/K),f=abs(fract(p/K)-.5);float h=kz2(i),yk=smoothstep(.010,.003,aa);vec3 r=mix((mozRenk(p-dx*.3-dy*.3)+mozRenk(p+dx*.3-dy*.3)+mozRenk(p-dx*.3+dy*.3)+mozRenk(p+dx*.3+dy*.3))*.25,mozRenk((i+.5)*K),yk);r=mix(r,vec3(.40,.35,.28),smoothstep(.12,.35,aa));r=mix(r,vec3(dot(r,vec3(.3,.6,.1)))*vec3(1.10,1.,.86),.24);/* yuruneli taslar solmus, yer yer dokulmus: altindan harc gorunur */float ke=vg2(p*.62+17.)*.62+vg2(p*2.3+5.)*.38,yo=smoothstep(.735,.765,ke+(mix(.5,h,yk)-.5)*.10);r=mix(r,vec3(.345,.315,.262)*(.82+.36*vg2(p*9.)),yo);Dk d;float dz=smoothstep(.40,.46,max(f.x,f.y))*yk*(1.-yo);d.r=r*mix(1.,.80+.40*h,yk)*(1.-.45*dz)*(.74+.40*vg2(p*.8+3.)+.14*vg2(p*5.));d.h=.5;d.n=vec3((kz2(i+3.)-.5)*.05*yk,(kz2(i+9.)-.5)*.05*yk,1.);d.p=mix(.50,.88,yo);d.a=1.-.25*dz-.12*yo;return d;}
// --- bugunku oren yeri: desenler bizim, ayri doku dosyasi yoktur
// tahta yol: u yurume yonu (m), v genislik (m). Tahtalar yola dik; gunesten agarmis, yer yer koyu
#endif
Dk tahtaOku(vec2 p){vec2 dx=dFdx(p),dy=dFdy(p);float aa=max(abs(dx.x)+abs(dy.x),1e-5);float q=p.x/.145,c=floor(q),f=abs(fract(q)-.5)*.145,h=kz2(vec2(c,3.)),h2=kz2(vec2(c,9.));vec2 t=vec2(p.y*.55+h*7.3,fract(q)*.10+h2*5.1);Dk d=dkG(t,6.,vec2(dx.y*.55,dx.x*.7),vec2(dy.y*.55,dy.x*.7));float yk=smoothstep(.10,.02,aa),ar=smoothstep(.0690-max(aa*.8,.0028),.0690,f)*yk;float l=dot(d.r,vec3(.3,.6,.1));/* gunes ve yagmurla agarmis tahta */d.r=vec3(.345,.320,.282)*mix(.80,1.14,h)*(1.+clamp(l/.104-1.,-.6,.9)*mix(.16,.30,yk))*(.94+.12*h2);d.r=mix(d.r,d.r*vec3(1.09,.95,.78),step(.70,h2)*.55);
  float vd=smoothstep(.007,.003,length(vec2(f-.035,abs(fract(p.y*.5)-.5)*2.-.86)*vec2(1.,.5)))*yk;d.r*=(1.-.80*ar)*(1.-.5*vd);d.n=vec3(d.n.y*.45,d.n.x*.45,1.);d.p=.80;d.a=mix(1.,d.a,.4)*(1.-.7*ar);return d;}
// bilgi panosu: baslik seridi, resim, yazi satirlari. u: pano no*2 + 0..1
#ifndef MUZE
Dk panoOku(vec2 p){float id=floor(p.x/2.+.01);vec2 q=vec2(p.x-id*2.,p.y),dx=dFdx(q),dy=dFdy(q);float aa=max(max(abs(dx.x)+abs(dy.x),abs(dx.y)+abs(dy.y)),1e-5);Dk d;d.h=.5;d.n=vec3(0.,0.,1.);d.p=.42;d.a=1.;vec3 r=vec3(.74,.73,.69);float h=kz2(vec2(id,1.)),h2=kz2(vec2(id,5.));if(q.y>.86)r=vec3(.095,.17,.26);else{vec2 a=vec2(.05,.40),b=vec2(mix(.40,.62,h),.81);bool ic=q.x>a.x&&q.x<b.x&&q.y>a.y&&q.y<b.y;if(ic){vec2 t=(q-a)/(b-a);float n=vg2(t*vec2(3.1,2.3)+id*7.),m=vg2(t*vec2(9.,5.)+id*3.);r=t.y>.62+.16*n?vec3(.36,.47,.56):mix(vec3(.30,.25,.15),vec3(.52,.42,.26),n)*(.75+.5*m);if(h2>.5)r=mix(r,vec3(.60,.55,.42)*(.7+.5*step(.5,m)),.6);}
    else{float sat=q.y*34.,s=floor(sat),x=q.x*3.;float sut=q.y<.36?floor(x):floor((q.x-b.x)*2.6/(1.-b.x)),sx=q.y<.36?fract(x):fract((q.x-b.x)*2.6/(1.-b.x));float k=step(.07,sx)*step(sx,.93-.35*step(.86,kz2(vec2(s,sut+id*3.))))*step(.3,fract(sat))*step(fract(sat),.78);k*=.45+.55*step(.30,kz2(floor(vec2(q.x*150.,s))));bool yz=(q.y<.36&&q.y>.05)||(q.x>b.x+.03&&q.y<.81&&q.x<.97);r=mix(r,vec3(.16,.16,.17),yz?mix(.34,k*.85,smoothstep(.012,.004,aa)):0.);}}
  if(min(min(q.x,1.-q.x),min(q.y,1.-q.y))<.012)r=vec3(.30,.31,.32);d.r=r;return d;}
#endif
// pasli celik levha (muze): levha ekleri ve akinti izleri
Dk kortenOku(vec2 p){vec2 dx=dFdx(p),dy=dFdy(p);float aa=max(max(abs(dx.x)+abs(dy.x),abs(dx.y)+abs(dy.y)),1e-5);vec2 q=p/vec2(2.0,4.0),c=floor(q),f=fract(q);float h=kz2(c),g=vg2(p*.9)*.5+vg2(p*3.7+3.)*.3+vg2(vec2(p.x*5.,p.y*.35))*.2;Dk d;d.r=mix(vec3(.135,.044,.017),vec3(.345,.122,.038),g)*(.82+.32*h);float e=min(min(f.x,1.-f.x)*2.,min(f.y,1.-f.y)*4.);d.r*=1.-.6*(1.-smoothstep(.008,.008+max(aa,.006),e))*clamp(.03/aa,0.,1.);float kx=(mod(p.x,2.)-1.025)/.625;d.r*=(1.-.30*smoothstep(.60,1.,abs(kx))*step(abs(kx),1.02))*(.84+.32*vg2(vec2(p.x*8.,p.y*.21)+h*7.));d.h=.5;d.n=vec3((vg2(p*7.)-.5)*.12,(vg2(p*7.+9.)-.5)*.12,1.);d.p=.70;d.a=1.;return d;}
#ifndef MUZE
// gerili ortu: u dikislerin arasi, v boy
Dk membranOku(vec2 p){float aa=max(fwidth(p.x),1e-5),f=abs(fract(p.x)-.5);Dk d;d.r=vec3(.76,.76,.735)*(.93+.10*vg2(p*1.7))*(1.-.10*smoothstep(.5,.8,vg2(vec2(p.x*3.,p.y*.4)+7.)));d.r*=1.-.22*(smoothstep(.472,.480,f)-smoothstep(.497,.5,f))*clamp(.02/aa,0.,1.);d.h=.5;d.n=vec3(0.,0.,1.);d.p=.55;d.a=1.;return d;}
#endif
#ifdef MUZE
// --- müze yerleşkesi (64..79): beton, kalıp izli beton, kayrak, parke, bitki parseli, asfalt, cilalı beton, duvar resmi, çömlek kırığı. Desenler bizim
vec4 kayrak(vec2 p,float s){/* düz kenarlı, düzensiz taşlar. x: derzin ortasına uzaklık (m), y: taşın rastgelesi, zw: taşın ortasından noktaya (m) */vec2 q=p/s,i=floor(q),f=q-i,mg=vec2(0.),mr=vec2(0.);float md=9.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y),r=g+vec2(kz2(i+g),kz2(i+g+17.))*.86+.07-f;float d=dot(r,r);if(d<md){md=d;mr=r;mg=g;}}float e=9.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=mg+vec2(x,y),k=g+vec2(kz2(i+g),kz2(i+g+17.))*.86+.07-f-mr;float d=dot(k,k);if(d>1e-4)e=min(e,dot(mr+.5*k,k)*inversesqrt(d));}vec2 id=i+mg;return vec4(e*s,kz2(id+3.),-mr*s);}
${CALI_RENK}Dk muzeOku(vec2 p,int L,float t){vec2 dx=dFdx(p),dy=dFdy(p);float aa=max(max(abs(dx.x)+abs(dy.x),abs(dx.y)+abs(dy.y)),1e-5);Dk d;d.h=.5;d.n=vec3(0.,0.,1.);d.p=.8;d.a=1.;d.r=vec3(.4);
  if(L==64||L==65||L==71){float n=vg2(p*.35+3.)*.45+vg2(p*1.7+9.)*.30+vg2(p*6.1+2.)*.25;vec3 r=L==71?mix(vec3(.385,.365,.330),vec3(.525,.505,.465),n):mix(vec3(.300,.290,.268),vec3(.480,.465,.432),n);
    if(L==65){float q=p.x/.112,c=floor(q),f=abs(fract(q)-.5),s=smoothstep(.030,.008,aa),h=kz2(vec2(c,2.));r*=mix(1.,.74+.44*h,s)*(1.-.42*smoothstep(.43,.5,f)*s);float ak=vg2(vec2(p.x*7.,p.y*.55)+c*3.7);r*=.74+.46*ak;d.n=vec3((h-.5)*.26*s,0.,1.);}else d.n=vec3((vg2(p*5.)-.5)*.05,(vg2(p*5.+7.)-.5)*.05,1.);
    vec2 g=L==71?vec2(4.1,4.1):vec2(1.25,2.5),e=(.5-abs(fract(p/g+.5)-.5))*g;/* pano ekleri */float k=min(e.x,e.y);r*=1.-(L==71?.42:.34)*(1.-smoothstep(.004,.004+max(aa,.005),k))*clamp(.02/aa,0.,1.);if(L!=71){vec2 w=abs(fract(p/g)-.5)*g-vec2(.32,.62);float dl=length(w);r*=1.-.62*(1.-smoothstep(.016,.016+max(aa,.004),dl))*smoothstep(.03,.008,aa);}
    if(L==64&&t>1.3){vec2 q=p+.5,f=abs(fract(q)-.5);r=mix(vec3(.43,.425,.41),vec3(.54,.53,.51),n*.6+.4*kz2(floor(q)));r*=1.-.45*(1.-smoothstep(.006,.006+max(aa,.006),.5-max(f.x,f.y)))*clamp(.03/aa,0.,1.);d.r=r;d.p=.9;return d;}/* teras karoları: 1 m */
    r*=1.-.14*smoothstep(.55,.8,vg2(vec2(p.x*1.3,p.y*.16)+31.));if(L==71){float lk=smoothstep(.34,.76,vg2(p*.47+21.)*.55+vg2(p*1.7+4.)*.30+vg2(p*5.3+8.)*.15);r*=mix(vec3(1.05,1.03,.99),vec3(.86,.83,.78),lk*.6);r*=mix(vec3(1.),mix(vec3(1.13,1.00,.82),vec3(.80,.66,.51),lk),clamp(t,0.,1.));}d.r=r;d.p=L==71?.46:.86;return d;}
  if(L==66||L==74){bool y=L==74;/* 66: meydanın mavi gri taşları, 74: bahçe yollarının açık taşları */
    if(!y&&t>.9){/* taraklı yüzlü granit: ince yatay tarak izleri, tuz-biber lekeli gri taş */float yv=p.y+.022*vg2(p*vec2(5.,2.5)),tz=fract(yv/.024),tr=(smoothstep(0.,.35,tz)*smoothstep(1.,.62,tz)-.55)*smoothstep(.014,.003,aa)*(.35+1.1*vg2(p*vec2(3.7,11.)+7.)),kr=mix(.5,vg2(p*83.)*.55+vg2(p*151.)*.45,smoothstep(.030,.006,aa)),ir=vg2(p*2.3)*.6+vg2(p*6.1+3.)*.4;d.r=vec3(.315,.312,.302)*(.80+.40*kr)*(.90+.20*ir)*(1.+.20*tr);d.n=vec3((vg2(p*61.)-.5)*.45,tr*.22+(vg2(p*47.+3.)-.5)*.3,1.);d.p=.88;d.a=1.+.30*min(tr,0.);return d;}
    float s=y?.52:1.10,yk=smoothstep(s*.42,s*.09,aa);vec2 w=p+(vec2(vg2(p*.42/s),vg2(p*.42/s+9.))-.5)*s*1.1+(vec2(vg2(p*7.),vg2(p*7.+5.))-.5)*.05+(vec2(vg2(p*21.),vg2(p*21.+5.))-.5)*.018;vec4 k=kayrak(y?w:w*vec2(.80,1.),s);float gn=y?.013+.016*vg2(p*1.7):.007+.022*vg2(p*.9+3.),h2=fract(k.y*7.31),h3=fract(k.y*23.7);
    if(h3>.52&&k.x>gn){float a=k.y*47.;vec2 no=vec2(cos(a),sin(a));float e=abs(dot(k.zw,no)+(h2-.5)*.30*s);if(e<k.x){k.x=e;}if(dot(k.zw,no)+(h2-.5)*.30*s>0.)h2=fract(h2*5.7+.31);}/* kimi taş ikiye bölünmüş */
    float dz=1.-smoothstep(gn,gn+max(aa,.006),k.x),ta=smoothstep(.16,.84,vg2(p*4.3+h2*9.)*.30+vg2(p*15.)*.30+vg2(p*49.)*.24+vg2(p*121.)*.16);
    vec3 r=y?mix(vec3(.36,.345,.305),vec3(.56,.54,.485),h2):mix(vec3(.158,.168,.184),vec3(.322,.326,.330),.78*h2+.22*vg2(p*.6+h2*31.));r*=.68+.62*ta;r*=1.-.40*(1.-smoothstep(gn,gn+.05,k.x+(ta-.5)*.03));
    if(!y&&h2>.84){float a=k.y*61.,tr=sin(dot(p,vec2(cos(a),sin(a)))*230.+vg2(p*9.)*3.)*smoothstep(.011,.003,aa);r*=.90+.07*tr;d.n.xy+=vec2(cos(a),sin(a))*tr*.16;}
    vec3 kum=(y?vec3(.335,.280,.205):vec3(.318,.292,.246))*(.60+.80*vg2(p*39.));float ot=smoothstep(y?.55:.70,.82,vg2(p*1.9+11.));kum=mix(kum,mix(vec3(.225,.185,.095),vec3(.085,.105,.040),vg2(p*3.+2.))*(.5+vg2(p*61.)),ot*.8);
    vec3 or_=y?vec3(.42,.40,.345):vec3(.238,.240,.240);r=mix(or_*(.9+.2*vg2(p*.35)),mix(r,kum,dz),yk);d.r=r;d.n=vec3(d.n.xy+(vec2(h2,h3)-.5)*.10*yk+(vec2(vg2(p*13.),vg2(p*13.+5.))-.5)*.36*smoothstep(.06,.012,aa),1.);d.p=mix(y?.85:.58,.95,dz);d.a=1.-.42*dz*yk;return d;}
  if(L==67){float sy=p.x/.128+.35*vg2(p*2.1),ro=floor(sy),x=p.y/.148+kz2(vec2(ro,3.))*7.+.9*vg2(vec2(p.y*2.7,ro*5.3));vec2 i=vec2(ro,floor(x)),f=abs(vec2(fract(sy),fract(x))-.5);f+=(vec2(vg2(p*19.),vg2(p*19.+5.))-.5)*.09;float h=kz2(i),yk=smoothstep(.075,.016,aa),dz=smoothstep(.34,.49,max(f.x,f.y)+.16*f.x*f.y),ta=vg2(p*23.)*.5+vg2(p*61.)*.5;d.r=mix(vec3(.265,.255,.235),mix(vec3(.190,.185,.176),vec3(.375,.362,.330),h)*(.70+.60*ta),yk)*(.84+.32*vg2(p*1.3));d.r=mix(d.r,vec3(.200,.175,.135)*(.6+.8*vg2(p*33.)),dz*yk*.85);d.n=vec3((vec2(fract(sy),fract(x))-.5)*.62*yk*smoothstep(.2,.5,max(f.x,f.y)),1.);d.n.xy+=(vec2(h,kz2(i+5.))-.5)*.22*yk+(vec2(vg2(p*31.),vg2(p*31.+3.))-.5)*.4*yk;d.p=.84;d.a=1.-.45*dz*yk;return d;}
  if(L==68){/* bitki parselleri: sıra sıra dikili yastıklar (0,5 m'lik gözler); aralar gölge */int T=int(t+.5);float cs=T==5?.44:T==4?.36:.50;
    if(T==8){float a=smoothstep(.24,.76,vg2(p*9.)*.32+vg2(p*24.+7.)*.36+vg2(p*57.+3.)*.32);d.r=caliRenk(8)*(.26+1.10*a)*(.84+.32*vg2(p*1.1));d.p=.92;d.a=.45+.55*a;d.n=vec3((vec2(vg2(p*13.),vg2(p*13.+4.))-.5)*1.7,1.);return d;}
    vec3 tp=mix(vec3(.290,.222,.148),vec3(.400,.318,.226),vg2(p*.7))*(.78+.44*vg2(p*7.));if(T==7){float z=abs(fract(p.y/.34)-.5)*2.;tp*=.82+.30*z*smoothstep(.2,.05,aa);d.r=tp;d.p=.95;return d;}
    bool ca=T<4||T==6;/* çalılar: yeri ve boyu cali.js ile aynı sayılardan */vec3 bk=ca?caliRenk(T)*.82:T==4?mix(vec3(.075,.122,.036),vec3(.165,.180,.070),uMevsim.y*.6):mix(vec3(.27,.24,.10),vec3(.46,.350,.165),.35+.65*uMevsim.y);if(T==2)bk=mix(bk,uCicek.rgb*.86,uCicek.w*(.40+.24*smoothstep(.35,.65,vg2(p*2.3+7.))));
    vec2 q=ca?p/cs:p/cs+(vec2(vg2(p*.31),vg2(p*.31+9.))-.5)*1.3,i=floor(q),f=q-i,eg=vec2(0.);float m=0.,ho=0.,go=0.,ince=smoothstep(.32,.68,vg2(p*11.)*.20+vg2(p*29.+7.)*.32+vg2(p*79.+3.)*.48),kn=(vg2(p*7.)-.5)*1.15+(vg2(p*19.+7.)-.5)*.75;
    for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y),k0=i+g;if(rast2(k0+vec2(4001.,0.))<.03)continue;float h2=rast2(k0+vec2(0.,4001.));vec2 c=g+.5+(vec2(rast2(k0),rast2(k0+vec2(2003.,7.)))-.5)*.62-f;float R=(.58+.28*h2)*(T==1?1.20:T==6?1.14:1.),l=length(c)/R+kn*.62,k=1.-smoothstep(.42,1.08,l);go=max(go,1.-smoothstep(.55,1.45,length(c+vec2(.17,.13))/R));if(k>m){m=k;ho=h2;eg=-c/R;}}
    float yk=smoothstep(cs*.95,cs*.20,aa);float uz=smoothstep(.022,.09,aa);vec3 ar=mix(tp*(1.-.5*go),bk*mix(.40,.66,uz),.90),r=bk*mix(.80+.40*ho,.52+.86*ho,uz)*mix(.36+1.20*ince,.62+.76*vg2(p*3.1+5.),uz)*mix(.62+.50*m,.92+.12*m,uz);r=mix(ar,r,smoothstep(.02,.40,m));r=mix(bk*(.66+.36*vg2(p*1.3+2.)),r,yk);r*=.80+.40*vg2(p*.17+4.);d.r=r;d.p=.95;d.a=mix(1.,.60+.40*smoothstep(0.,.5,m),yk);d.n=vec3((eg*mix(.85,.28,uz)*smoothstep(0.,.25,m)+(vec2(ince,vg2(p*13.+3.))-.5)*.9)*yk,1.);return d;}
  if(L==70&&t>.3){/* otopark: açık renkli beton yol; .8'den büyük ton taş döşeli park cebi */float g=vg2(p*19.),n=vg2(p*.23+3.)*.5+vg2(p*1.1+8.)*.3+vg2(p*4.7)*.2;d.r=mix(vec3(.225,.225,.218),vec3(.335,.332,.320),n)*(.86+.28*g);if(t<.8){vec2 e=(.5-abs(fract(p/5.)-.5))*5.;d.r*=1.-.45*(1.-smoothstep(.010,.010+max(aa,.006),min(e.x,e.y)))*clamp(.04/aa,0.,1.);d.r*=1.-.18*smoothstep(.60,.82,vg2(vec2(p.x*.9,p.y*.16)+5.));}else{vec2 q=p/.22;q.x+=.5*mod(floor(q.y),2.);vec2 f=abs(fract(q)-.5);float yk=smoothstep(.12,.03,aa),dz=smoothstep(.40,.48,max(f.x,f.y));d.r*=.80*(.86+.28*mix(.5,kz2(floor(q)),yk))*(1.-.5*dz*yk);d.r=mix(d.r,vec3(.105,.125,.048),smoothstep(.60,.80,vg2(p*1.3+17.))*dz*yk*.8);}d.p=.86;d.n=vec3((vec2(vg2(p*23.),vg2(p*23.+3.))-.5)*.25*smoothstep(.05,.01,aa),1.);return d;}
  if(L==70){d.r=vec3(.105,.103,.100)*(.80+.40*vg2(p*.4))*(.82+.36*vg2(p*19.));d.r=mix(d.r,vec3(.17,.165,.155),smoothstep(.58,.8,vg2(p*.11+7.))*.4);d.p=.90;d.n=vec3((vec2(vg2(p*23.),vg2(p*23.+3.))-.5)*.3*smoothstep(.05,.01,aa),1.);return d;}
  if(L==73){/* duvar resmi: çift sayılar yazı levhası, tek sayılar bizim çizdiğimiz soyut harita ya da kazı görünüşü */float id=floor(p.x/2.+.01);vec2 q=vec2(p.x-id*2.,p.y);bool rs=q.x>=1.;if(rs)q.x-=1.;float h=kz2(vec2(id,2.)),h2=kz2(vec2(id,6.));vec3 r;
    if(!rs){r=vec3(.030,.034,.042);float sat=q.y*30.,s=floor(sat),k=step(.10,q.x)*step(q.x,.90-.4*step(.8,kz2(vec2(s,id))))*step(.32,fract(sat))*step(fract(sat),.74);k*=.4+.6*step(.28,kz2(floor(vec2(q.x*90.,s))));bool yz=s>3.&&mod(s,9.)>1.5;r=mix(r,vec3(.62),yz?mix(.10,k*.75,smoothstep(.016,.004,aa)):0.);}
    else{vec2 w=q*vec2(2.7,2.1)+id*5.3;float n=vg2(w)*.6+vg2(w*2.7)*.28+vg2(w*7.3)*.12;if(h<.42){/* kıyı haritası */float dn=step(n,.46),ko=abs(fract(n*17.)-.5);r=mix(mix(vec3(.50,.43,.30),vec3(.62,.55,.41),n),vec3(.15,.20,.235),dn);r*=1.-.45*(1.-smoothstep(.02,.02+max(aa*22.,.03),ko))*(1.-dn);r=mix(r,vec3(.70,.24,.10),(1.-smoothstep(.012,.02,length(q-vec2(.62,.55)))));}
      else if(h<.75){/* kuşbakışı kazı alanı */vec2 g=abs(fract(w*1.6+vg2(w*.7))-.5);float d1=min(g.x,g.y);r=mix(vec3(.36,.29,.20),vec3(.56,.48,.36),n);r=mix(r,vec3(.68,.64,.55),(1.-smoothstep(.02,.05,d1))*step(.45,vg2(w*1.1+3.)));r*=.72+.5*vg2(w*9.);}
      else{/* ufuk ve kiremit renkli kuşaklar */float y=q.y+.06*(vg2(vec2(q.x*5.+id,id))-.5);r=mix(vec3(.42,.17,.075),vec3(.70,.55,.34),smoothstep(.2,.8,y));r=mix(r,vec3(.10,.085,.075),step(y,.28+.10*vg2(vec2(q.x*9.,id*3.))));r*=.8+.35*n;}}
    if(t>.5)r=vec3(dot(r,vec3(.3,.59,.11)))*vec3(1.10,1.05,.97);/* eski fotoğraf */d.r=r;d.p=.5;return d;}
  if(L==79){/* boya: araçlar ve renkli şeritler. ton renk sırasıdır. 11: ana kaya, 12-21: Troya I-IX'un pano renkleri, 22: kemik beyazı */int k=int(t+.5);if(k>10){const vec3 KR[12]=vec3[12](vec3(0.5029,0.4125,0.2874),vec3(0.0212,0.0212,0.0242),vec3(0.8550,0.5776,0.0482),vec3(0.7605,0.1620,0.0273),vec3(0.9216,0.3813,0.0844),vec3(0.9734,0.6724,0.3613),vec3(0.4793,0.0212,0.0369),vec3(0.0482,0.2232,0.0844),vec3(0.2307,0.4910,0.2232),vec3(0.0369,0.1170,0.4020),vec3(0.1878,0.4910,0.8070),vec3(0.9387,0.9216,0.8714));d.r=KR[k-11];d.p=.46;return d;}d.r=k==0?vec3(.62,.62,.60):k==1?vec3(.355,.365,.375):k==2?vec3(.060,.064,.070):k==3?vec3(.014,.014,.016):k==4?vec3(.340,.022,.016):k==5?vec3(.020,.062,.205):k==6?vec3(.300,.270,.215):k==7?vec3(.62,.36,.030):k==8?vec3(.030,.150,.090):k==10?vec3(.016,.020,.025):vec3(.36,.11,.02);d.p=k==1?.36:k==3?.55:k==10?.12:.26;return d;}
  if(L==76){vec2 q=p/.072+(vec2(vg2(p*4.),vg2(p*4.+4.))-.5)*1.6+(vec2(vg2(p*19.),vg2(p*19.+4.))-.5)*.5,i=floor(q),f=fract(q);float a=9.,b=9.,id=0.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y),c=g+vec2(kz2(i+g),kz2(i+g+13.))-f;float r=dot(c,c);if(r<a){b=a;a=r;id=kz2(i+g+29.);}else if(r<b)b=r;}float dz=(1.-smoothstep(.0,.20,b-a))*(.35+.65*fract(id*41.)),yk=smoothstep(.14,.026,aa);vec3 r=id<.09?vec3(.45,.235,.135):id<.52?vec3(.400,.325,.248):id<.84?vec3(.315,.270,.218):vec3(.250,.236,.214);r*=.66+.62*fract(id*7.3);r*=.80+.40*vg2(p*47.);d.r=mix(vec3(.285,.236,.182)*(.74+.52*vg2(p*2.3)),r*(1.-.84*dz),yk);if(t<-.8)d.r*=vec3(.42,.66,.60);/* cam döşemenin altında */d.n=vec3((vec2(fract(id*13.),fract(id*29.))-.5)*1.5*yk,1.);d.p=.85;d.a=1.-.5*dz*yk;return d;}
  if(L==77){int k=int(t+.5);vec3 c=k==1?vec3(.255,.205,.155):k==2?vec3(.46,.285,.205):k==3?vec3(.53,.455,.325):k==4?vec3(.395,.325,.225):k==5?vec3(.565,.495,.355):k==6?vec3(.645,.605,.495):k==7?vec3(.325,.225,.170):k==8?vec3(.475,.395,.280):vec3(.575,.525,.420);d.r=c*(.78+.44*vg2(p*9.))*(.9+.2*vg2(p*31.));d.p=.9;return d;}
  if(L==78){/* ince ahşap kaplama: dik tahtalar, bal rengi */float q=p.x/.142,c=floor(q),f=abs(fract(q)-.5),h=kz2(vec2(c,4.)),s=smoothstep(.040,.010,aa);float dm=vg2(vec2(p.x*26.+h*31.,p.y*1.1+h*17.))*.6+vg2(vec2(p.x*61.,p.y*2.7)+h*9.)*.4;d.r=mix(vec3(.232,.140,.076),vec3(.430,.288,.168),dm*.72+h*.36*s)*(1.+t*.22);d.r*=1.-.62*smoothstep(.465,.492,f)*s;d.n=vec3((h-.5)*.10*s,0.,1.);d.p=.52;return d;}
  d.r=vec3(.052,.060,.074)*(.92+.16*vg2(p*3.));d.p=.52;return d;/* 75: vitrin gövdesi, koyu lacivert gri */}
#endif
mat3 tbn(vec3 N,vec3 p,vec2 u){vec3 a=dFdx(p),b=dFdy(p);vec2 c=dFdx(u),d=dFdy(u);vec3 e=cross(b,N),f=cross(N,a);vec3 t=e*c.x+f*d.x,s=e*c.y+f*d.y;float m=inversesqrt(max(max(dot(t,t),dot(s,s)),1e-12));return mat3(t*m,s*m,N);}
void main(){
  if(kesildi(vP)||gomulu(vP))discard;float ki=kanitIci(vP);
#ifdef TEL
  if(ki>.5){vec2 q=abs(fract(vD.xy*2.)-.5),w=fwidth(vD.xy*2.);if(min((.5-q.x)/max(w.x,1e-4),(.5-q.y)/max(w.y,1e-4))>.9)discard;o=vec4(vec3(.62,.90,1.)*uSH[0].g*1.1,1.);return;}
#endif
  if(ki>.5&&vK.x>.5)discard;
  vec3 N=normalize(vN);float ur=distance(vP,uGoz);int L=int(vD.z+.5);int Lt=L<24?L:L>=64?20:L>=56?(L==56?8:L==57?6:L==59?21:L==62?4:L==63?2:20):L>=42?(L==42||L==49||L==50?0:(L==44||L==48?20:16)):(L>=38?(L==40?10:2):L==37?22:L==36?8:L>=33?7:(L>=31?2:((L<26||L==30)?20:21)));if(L==31||L==32)L=2;
  if(!gl_FrontFacing&&uKesit.w>-1e8){vec3 c=(L==4||L==2||L==3)?vec3(.185,.105,.060):(L==6||L==8?vec3(.12,.075,.045):vec3(.165,.145,.120));float cz=smoothstep(.40,.60,abs(fract((vP.x+vP.z+vP.y*1.6)*1.7)-.5)*2.);vec4 a=vec4(c*(.80+.45*cz)*(ortam(vec3(0,1,0))*.8+uGunesR*.10),.8);o=vec4(sis(a.rgb,vP),a.a);return;}
  if(!gl_FrontFacing)N=-N;eksenBul(cross(dFdx(vP),dFdy(vP)));
  if(L==55){ // sunak ve ocak atesi: yalpalayan, yukari dogru incelen, kenari dagilan dil. Gunduz isiginda yari saydam gorunur
    float t=uSaniye*1.7+float(vId)*.37,y=vD.y,s=(vD.x-.5)*2.;s+=(vg3(vec3(vP.x*2.3+vP.z*1.7,y*2.1-t*1.1,3.))-.5)*1.25*y;float w=.80*pow(max(1.-y,0.),.62)+.03,n=vg3(vec3(s*3.2+vP.x*3.,y*3.4-t*2.1,vP.z*3.+7.))*.58+vg3(vec3(s*8.1+vP.z*5.,y*7.-t*3.6,vP.x*4.+11.))*.42,f=(1.-abs(s)/w)*1.10+(n-.54)*(.9+1.5*y)-y*.26;
    float d=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));if(f<.05+d*.50||uKesit.w>-1e8&&!gl_FrontFacing)discard;vec3 c=mix(vec3(1.,.27,.045),vec3(1.,.56,.17),smoothstep(.10,.60,f));c=mix(c,vec3(1.,.86,.56),smoothstep(.50,1.05,f)*(1.-.6*y));o=vec4(sis(c*(uSH[0].g*2.7+.05),vP),1.);return;}
  if(L==36){float q=vD.x*62.,c=floor(q),h=fract(sin(c*12.9898)*43758.5453),f=abs(fract(q)-.5)*2.,b=.16+.84*h*h;if(ur<34.){if(vD.y>b||f>mix(1.05,.30,vD.y/b))discard;}else if(vD.y>.42)discard;}
  if(L==56){float q=vD.x*24.,c=floor(q),h=fract(sin(c*12.9898+floor(vP.x*3.)*7.1)*43758.5453),f=abs(fract(q)-.5)*2.,b=.20+.80*h;if(vD.y>b||f>mix(.92,.12,vD.y/b))discard;}
  bool siv2=L==2||L==3;vec3 rk;float ru=.92,lam=vA.x>1.01?vA.x-1.:0./* tam 1 olan dış yüzler ara değerlemede kıl payı 1'i geçebilir */,ao=lam>0.?.13:clamp(vA.x,.03,1.);/* köşe karartması 1'in üstündeyse yüz lamba ışığındadır (müzenin içi) */float icy=L<64?step(2.,vD.w):0.,ton=L==68||L==77||L==79?0.:clamp(vD.w-4.*icy,-1.2,1.2);/* ic yuz: ton+4 */
  if(uGri>.5){rk=vK.x<.5?vec3(.50,.47,.42):(vK.x<1.5?vec3(.38,.42,.46):vec3(.46,.40,.46));}
  else if(L==41){ // maket: dokusuz mankenlik kil. hafif el izi, gercek malzemeye benzemez
    float a=vg3(vP*1.35),b=vg3(vP*5.2+7.);rk=vec3(.545,.520,.475)*(.95+.10*a)*(1.+ton*.10);ru=.88;N=normalize(N+(vec3(vg3(vP*1.9+3.),vg3(vP*1.9+31.),vg3(vP*1.9+17.))-.5)*.13+(vec3(b,.5,vg3(vP*5.2+23.))-.5)*.05);}
  else{
    float yak=smoothstep(260.,90.,ur);vec2 u=vD.xy;float g1=vg3(vP*.55),g2=vg3(vP*2.3+9.),bb=vg3(vP*.13+3.);bool siv=L==2||L==3;Dk d;if(L==42)d=kesmeOku(u,0.,.52,1.16,.007,.030,.8);else if(L==43)d=kesmeOku(u,16.,.46,1.32,.0035,.014,.55);else if(L==49)d=kesmeOku(u,0.,.50,1.02,.010,.115,1.5);else if(L==44||L==45)d=kiremitOku(u,L==44?20.:16.);else if(L==52)d=retikOku(u);else if(L==57)d=tahtaOku(u);else if(L==60)d=panoOku(u);else if(L==61)d=kortenOku(u);else if(L==59)d=membranOku(u);else if(L==53)d=mozaikOku(u);
#ifdef MUZE
      else if(L>=64)d=muzeOku(u,L,vD.w);
#endif
      else if(siv||Lt==7)d=dkSon(u,float(Lt),vg3(vP*.21+2.));else d=dkOku(u,float(Lt));
    if(L==2||L==3){ // siva: dokulen yerlerde kerpic gorunur, yagmur izi, alt kenarda camur
      if(L==3){Dk s2=dkOku(u*.93+.31,2.);d=dkKar(d,s2,smoothstep(.34,.56,vg3(vP*.75+31.)),.22);}
      float dk=smoothstep(.735,.80,vg3(vP*.46+17.)*.60+vg3(vP*1.35+5.)*.30+g2*.16+(bb-.5)*.42+.12*(1.-ao));dk*=1.-.75*icy;if(dk>.002){Dk kp=dkOku(u*1.02+.13,4.);d=dkKar(d,kp,dk*yak+dk*(1.-yak)*.9,.12);}
      float iz=smoothstep(.52,.80,vg2(vec2((vP.x+vP.z)*2.6,vP.y*.22)))*(1.-icy);d.r*=1.-.20*iz;d.r*=mix(vec3(1.),vec3(.86,.78,.68),smoothstep(.5,.9,g1)*.55);}
    if(L==0||L==1||L==16||L==42||L==43||L==49||L==50||L==52){ // kirectasi: likenler ve pas lekesi
      bool mr=L==16||L==43;d.r=mix(d.r,mr?vec3(dot(d.r,vec3(.3,.6,.1)))*vec3(1.02,1.,.955):vec3(.385,.350,.288),L==0||L==1?.24:mr?.5:.62);if(mr)d.r=mix(d.r,vec3(.605,.590,.550),.52);float li=smoothstep(.62,.80,g2*.6+g1*.5)*(lam>0.?.35:1.);d.r=mix(d.r,d.r*vec3(.70,.69,.62),li*(mr?.22:L>40?.38:.65));d.r=mix(d.r,d.r*vec3(1.10,.93,.70),smoothstep(.55,.85,bb)*(mr?.35:.55));}
    if(uYil>1860.&&lam<=0.&&(L<2||L==5||L==16||L==42||L==43||L==49||L==50)){ // yuz yildan cok acikta kalmis tas: solma, gri ve turuncu liken, yagmur karasi
      float es=smoothstep(1880.,1985.,uYil),a1=vg3(vP*3.1+40.),b1=vg3(vP*9.7+11.),c1=vg3(vP*.8+2.);d.r=mix(d.r,vec3(dot(d.r,vec3(.3,.6,.1)))*vec3(1.04,1.,.93)*1.06,.42*es);d.r=mix(d.r,vec3(.40,.395,.355)*(.8+.4*b1),smoothstep(.52,.66,a1*.5+b1*.25+c1*.25)*.62*es);
      d.r=mix(d.r,vec3(.088,.086,.074),smoothstep(.60,.80,vg3(vP*vec3(2.6,.9,2.6)+17.)*.7+c1*.3)*.42*es);d.r=mix(d.r,vec3(.56,.30,.066),smoothstep(.645,.72,vg3(vP*4.3+71.)*.50+vg3(vP*13.+5.)*.32+vg3(vP*.6+9.)*.18)*.66*es*(.55+.45*smoothstep(-.2,.6,N.y)));}
    if(L==44||L==45){float ya=clamp(ton*.5+.5,0.,1.);d.r=mix(d.r,d.r*vec3(.60,.65,.58),smoothstep(mix(.40,.64,ya),mix(.70,.84,ya),g2*.55+g1*.5)*.78);d.r*=.88+.24*g1;d.r=mix(d.r,d.r*vec3(1.30,1.12,.98),smoothstep(.70,.74,vg3(vec3(floor(vP.x*1.9),floor(vP.y*2.6),floor(vP.z*1.9))*.37+3.))*.55);} // kiremitte yosun, is ve sonradan degismis yamalar
    if(L==46||L==47){float as=smoothstep(.60,.78,g2*.55+vg3(vP*7.)*.5);d.r=mix(d.r,d.r*vec3(1.9,1.7,1.5)/uTon[L==46?46:47]*.62,as*.38);} // boya yer yer asinmis
    if(L==5){d.r*=mix(vec3(1.),vec3(.92,.84,.72),smoothstep(.4,.8,g1)*.6);}
    if(Lt==7){d.r*=.86+.30*g1;d.r*=mix(vec3(1.),vec3(.80,.76,.70),smoothstep(.55,.75,fg3(vP*.35+5.))*.6);}
    rk=d.r*uTon[int(vD.z+.5)];rk*=1.+ton*(L==44||L==48?.27:.17);rk*=mix(vec3(1.),vec3(1.05,.985,.90),clamp(ton*.5+.5,0.,1.)*.5);rk*=.90+.20*bb;
    if(L==44||L==48){float kq=clamp(ton*.42+.5,0.,1.),kl=dot(rk,vec3(.30,.55,.15));rk=mix(rk,vec3(kl)*mix(vec3(1.16,.90,.70),vec3(1.62,1.22,.84),kq),.46);} // kiremit: kimi ev soluk, kimi koyu
    ru=max(d.p,L==16||L==43||L==30?.40:(L==44||L==48)?.62:L==51?.34:(L==6?.55:(L==24||L==25?.70:(L==38||L==39?.46:.78))));ao*=mix(1.,d.a,.85);
    if(L==56){float y=clamp(uMevsim.x*.85-uMevsim.y*.40+(vg3(vP*.5+3.)-.5)*.6,0.,1.);rk=mix(mix(vec3(.40,.31,.155),vec3(.52,.42,.235),vg3(vP*1.7)),mix(vec3(.085,.12,.034),vec3(.17,.20,.062),vg3(vP*1.3+9.)),y)*(1.+ton*.25);ru=.9;ao=mix(.42,1.,vD.y);N=normalize(N*.35+vec3(0.,1.,0.));yak=0.;}
    if(L>=64)ru=d.p;if(L==58||L==59||L==60||L==61||L==63){if(L!=61)yak=0.;ru=L==58?.44:d.p;if(L==58)rk=mix(rk,vec3(dot(rk,vec3(.3333)))*vec3(1.,1.02,1.04),.9)*.92;if(L==63)rk=mix(rk,vec3(dot(rk,vec3(.3,.6,.1)))*vec3(1.01,1.,.965),.7);}
    if(yak>.01){mat3 M=tbn(N,vP,u);vec3 n=d.n;n.xy*=L==0||L==1?1.25:L==16||L==51?.42:1.;N=normalize(mix(N,M*normalize(n),yak));}
  }
  if(ki>.5){float l=dot(rk,vec3(.30,.55,.15));rk=mix(vec3(l),rk,.22)*vec3(1.05,1.01,.94)*1.30+.045;} // kanit modunda kanitli parca: soluk tas rengi
  if(vA.y>.01){ // yanik: is karasi ile kizarmis kerpic, yumusak gecisli ve ince taneli
    float g=fg3(vP*.42+3.),h=vg3(vP*2.6+7.),k=vg3(vP*8.5+1.),s=vA.y*smoothstep(.16,.66,g*.62+h*.30+k*.08);float l=dot(rk,vec3(.30,.55,.15));
    vec3 is=rk*mix(vec3(.20,.175,.155),vec3(.40,.34,.29),k*.6+h*.4),kz=(siv2||L==4||Lt==7)?vec3(l)*mix(vec3(1.12,.60,.38),vec3(1.30,.80,.55),k):is*1.15;
    rk=mix(rk,mix(is,kz,smoothstep(.40,.68,vg3(vP*.33+11.)*.55+h*.30+k*.15)*.8),s);}
  float gl=L==59?golge(vP+vec3(0.,.45,0.),vec3(0.,1.,0.)):golge(L==58?vP+normalize(vN)*.16:vP,normalize(vN)*(gl_FrontFacing?1.:-1.));
  if(lam>0.)gl=smoothstep(.20,.82,gl);/* dar yarıktan giren güneşte tek tük örnek kum gibi görünmesin */
  if(L==69&&uGri<.5){o=vec4(sis(mix(vec3(1.,.86,.66),vec3(.92,.97,1.),step(.5,vD.w))*(uSH[0].g*mix(5.5,34.,smoothstep(.08,-.10,uGunes.y))+.002),vP),1.);return;} // yanan lamba
  vec4 c=aydinlat(vP,N,rk,ru,ao,gl);
  if(lam>0.){float ge=smoothstep(.10,-.10,uGunes.y);float lf=.40+.60*max(dot(N,vec3(.47,.78,.41)),0.)+.36*max(dot(N,vec3(-.62,.55,-.56)),0.);vec3 lv=normalize(uGoz-vP);float ls=pow(max(dot(N,normalize(lv+vec3(.10,.98,.16))),0.),mix(70.,14.,ru))*(1.-ru)*.22;c.rgb+=(rk*vec3(1.,.915,.79)*lf+vec3(1.,.93,.82)*ls)*lam*(uSH[0].g*mix(4.3,15.,ge)+.0004);c.a=mix(c.a,.40,.8);} // müzenin iç aydınlatması
  if(L==59&&uGri<.5){float al=max(dot(-N,uGunes),0.);if(al>0.)c.rgb+=rk*uGunesR*al*.115*golge(vP+vec3(0.,.30,0.),vec3(0.,1.,0.));c.a=.6;} // ortunun alt yuzu: gunes icinden gecer
  if(L==54&&uGri<.5){vec2 q=abs(fract(vD.xy*vec2(3.2,2.6))-.5);float ci=step(.455,max(q.x,q.y));c=vec4(mix((ortam(vec3(0.,1.,0.))*.30+uGunesR*.030)*vec3(1.,.95,.84)*(.82+.36*vg3(vP*3.)),rk*c.rgb*.4+.0005,ci),.6);} // ince mermer ya da cam levhali pencere: icten bakinca gun isigi gecirir
  if(L==19&&vD.w<-.95){float ge=smoothstep(.03,-.10,uGunes.y),r=fract(sin(float(vId)*12.9898)*43758.5453);if(ge>0.&&r<.5)c.rgb+=vec3(1.,.47,.15)*uSH[0].g*ge*(9.+14.*r)*(.86+.09*sin(uSaniye*(5.+r*9.)+r*40.)+.05*sin(uSaniye*17.3+r*90.));} // karanlikta kimi pencerelerde ocak isigi
  if(vE.y>.004&&uGri<.5&&ki<.5){float q=vg3(vP*.48+vec3(0.,-uSaniye*.05,0.))*.40+vg3(vP*7.7+vec3(3.,uSaniye*.04,0.))*.32+vg3(vP*23.+9.)*.28,ko=smoothstep(.72-.10*vE.y,.86-.09*vE.y,q)*vE.y*(L<2||L==16||L>=42&&L<54?.25:1.);c.rgb+=mix(vec3(1.,.13,.012),vec3(1.,.42,.075),smoothstep(.35,1.,ko))*ko*(uSH[0].g*1.35+.045)*(.72+.28*sin(uSaniye*2.7+vP.x*1.9+vP.z*1.3));} // kor
  if(uSecili>=0.&&abs(vE.x-uSecili)<.5){vec3 V=normalize(uGoz-vP);float f=pow(1.-abs(dot(N,V)),2.);c.rgb+=(vec3(1.,.62,.22)*(.16+.75*f)*(.8+.2*sin(uSaniye*3.)))*uSH[0].g*1.5;}
  c.rgb+=kanitHalka(vP)*vec3(.35,.75,1.)*uSH[0].g*3.;
  o=vec4(sis(c.rgb,vP),c.a);if(!(o.r<1e5&&o.g<1e5&&o.b<1e5&&o.r>=0.))o=vec4(uTon[int(vD.z+.5)]*uSH[0].g*.12,.5); /* bozuk ucgenden gelen tek piksel parlamaya bulasmasin */
}`;
const FS_CAM=ORTAK+GOK_LUT+GIR+/* glsl */`
layout(location=0) out vec4 o;uniform float uSecili;
void main(){if(kesildi(vP))discard;if(vK.x<.5||vK.x>1.5||kanitIci(vP)<.5)discard;
  vec3 N=normalize(vN);if(!gl_FrontFacing)N=-N;vec3 V=normalize(uGoz-vP);float f=pow(1.-abs(dot(N,V)),2.2);float is=uSH[0].g*1.0;float ta=.72+.28*N.y;float cz=smoothstep(.92,1.,abs(fract(vP.y*2.)-.5)*2.);
  vec3 c=vec3(1.,.70,.34)*(.95+.55*ta+2.6*f+.5*cz)*is;float a=.13+.52*f+.08*cz;if(uSecili>=0.&&abs(vE.x-uSecili)<.5){a+=.18;c*=1.35;}o=vec4(c,a);}`;
// müzenin camları: göğü yansıtır, arkasını hafif yeşil gösterir. Çarpım önceden yapılmış renk yazar
const FS_SAYDAM=ORTAK+GOK_LUT+ISIK+GIR+/* glsl */`
layout(location=0) out vec4 o;void main(){if(kesildi(vP)||kanitIci(vP)>.5)discard;vec3 N=normalize(vN),V=normalize(uGoz-vP);bool on=dot(N,V)>0.;if(!on)N=-N;float nv=max(dot(N,V),.02),F=.085+.915*pow(1.-nv,5.);vec3 R=reflect(-V,N);bool cati=abs(vN.y)>.7;float gor=cati&&!on?.12:1.;/* çatının altından bakınca yansıyan şey loş salondur */
  if(!cati){float e=smoothstep(.0,.35,1.-nv);gor*=.55+.45*e;}R.y=abs(R.y)+.02;vec3 yan=gokRengi(normalize(R))*gor;float gl=golge(vP,N);vec3 H=normalize(V+uGunes);float D=pow(max(dot(N,H),0.),900.)*40.;vec3 c=yan*F*(cati&&on?.80:1.)+uGunesR*D*F*gl*.25;float gec=cati?(on?.74:.92):.97;/* çatının camı koyudur */float a=1.-(1.-F*gor)*gec;o=vec4(sis(c/max(a,.02),vP)*a,a);}`;
const FS_SEC=ORTAK+GIR+GOMULU+/* glsl */`
layout(location=0) out vec4 o;void main(){if(kesildi(vP)||gomulu(vP))discard;o=vec4(float(vId)+1.,distance(vP,uGoz),vK.x,1.);}`;
const VS_CIZ=ORTAK+/* glsl */`
uniform sampler2D uParca;uniform vec4 uEkran;in vec3 aA,aB;in vec2 aC;out float vY;flat out vec4 vK;flat out vec4 vE;out vec3 vP;
void main(){int id=int(aC.x+.5);ivec2 t=ivec2((id%${EN})*3,id/${EN});vec4 z=texelFetch(uParca,t,0),k=texelFetch(uParca,t+ivec2(1,0),0),e=texelFetch(uParca,t+ivec2(2,0),0);gl_Position=vec4(2.,2.,2.,1.);
  if(k.x<.5||uYil<mix(z.x,z.y,.9)||uYil>mix(z.z,z.w,.3))return;vec3 W=mix(aA,aB,position.x);if(kanitIci(W)<.5||kesildi(W))return;
  mat4 M=projectionMatrix*viewMatrix;vec4 a=M*vec4(aA,1.),b=M*vec4(aB,1.);float n=.06;if(a.w<n&&b.w<n)return;if(a.w<n)a=mix(a,b,(n-a.w)/(b.w-a.w));if(b.w<n)b=mix(b,a,(n-b.w)/(a.w-b.w));
  vec2 pa=a.xy/a.w*uEkran.xy,pb=b.xy/b.w*uEkran.xy;vec2 d=pb-pa;float l=length(d);d=l>1e-4?d/l:vec2(1,0);vec4 p=mix(a,b,position.x);float kal=(k.x>1.5?1.35:.75)*uEkran.z;kal*=clamp(60./max(p.w,1.),.55,1.6);vec2 of=(vec2(-d.y,d.x)*position.y*kal+d*(position.x*2.-1.)*kal*.5)/uEkran.xy;p.xy+=of*p.w;p.z-=.00004*p.w;gl_Position=p;vY=position.y;vK=k;vE=e;vP=W;}`;
const FS_CIZ=ORTAK+/* glsl */`
in float vY;flat in vec4 vK;flat in vec4 vE;in vec3 vP;layout(location=0) out vec4 o;uniform float uSecili;
void main(){float a=smoothstep(1.,.35,abs(vY));vec3 c=vK.x>1.5?vec3(.62,.90,1.):vec3(1.,.78,.44);float s=vK.x>1.5?1.75:1.7;if(uSecili>=0.&&abs(vE.x-uSecili)<.5)s*=1.7;a*=vK.x>1.5?.95:.70;a*=exp(-distance(vP,uGoz)*.0011);o=vec4(c*s*uSH[0].g*1.35,a);}`;
const SANAL={
  pencere:{tr:'Bu pencere hayalidir. Dörpfeld de evlerin nasıl ışık aldığını bulamadı: belki yan pencereler vardı, belki ışık yalnız kapıdan giriyordu.',en:'This window is imagined. Dörpfeld could not establish how the houses were lit either: perhaps there were side windows, perhaps light came only through the door.',k:'dorpfeld1902',y:'s. 153'},
  esya:{tr:'Bu eşyanın yeri ve biçimi hayalidir. Türlerin bir kısmı biliniyor: küpler, dokuma ağırlıkları ve ağırşaklar kazılarda bolca bulundu.',en:'The place and shape of these things are imagined. Some of the kinds are known: storage jars, loom weights and spindle whorls were found in plenty.',k:'jablonkarose2004',y:'s. 625'},
  bostan:{tr:'Bu bostan hayalidir. Yetiştirilenler değil: Geç Tunç Çağı bitki listesinde nohut, mercimek, burçak, bakla, incir ve üzüm var.',en:'This garden plot is imagined. What was grown is not: the Late Bronze Age plant list has chickpeas, lentils, bitter vetch, broad beans, figs and grapes.',k:'riehl2014',y:'s. 754–755, Abb. 13'},
  tahmin:{tr:'Bu duvar parçası bulunmadı; korunan duvarların devamı sayılarak tamamlandı.',en:'This stretch of wall was not found; it is completed as the continuation of the surviving walls.'},
  ust:{tr:'Taş temelin üstündeki bölüm tamamlamadır. Yüksekliği tahmin edildi.',en:'The part above the stone foundation is a restoration. Its height is a guess.'}
};
export class Yapilar{
  constructor(v,ort,arazi,tanim){
    this.v=v;this.ort=ort;this.arazi=arazi;this.parcalar=[];this.engeller=[];this.dosemeler=[];this.kapilar=[];this.hendekler=[];this.olculer={};this.asagi='genis';this.grup=new T.Group();this.camG=new T.Group();this.telG=new T.Group();this.tanim=tanim;
    const L=v.yapilar;L.forEach((e,i)=>{e._i=i;e._p={};});varyantKur(L);this.evreIx=Object.fromEntries(v.evreler.map((e,i)=>[e.id,i]));this.durak=Object.fromEntries([...v.evreler,...(v.altevreler||[])].map(e=>[e.id,e.durak]));
    const self=this,yer_=new Yerlesim(L,arazi,v.evreler);this.yerlesim=yer_;this.cevre=new Cevre(v,yer_);
    // kaba kat: butun evreler, sayfa acilirken. Ince kat evre evre, arka plandaki iscide uretilir (isci.js)
    const {U,y}=uretici({kalite:0,yerlesim:yer_,arazi,pid:(e,k)=>self.pid(e,k),sanal:(e,k,g,ad)=>self.sanal(e,k,g,ad),ek:{kayit(e,o){self.olculer[e.id]=o;if(o.tur==='ev')self.dosemeler.push({P:o.P,y:o.yt,e,ev:1});else if(o.tur==='doseme')self.dosemeler.push({P:o.P,y:o.y,e,acik:o.acik,eg:o.eg,alt:o.alt});},engel(a,b,k,y0,yk,yh,pT,pU){self.engeller.push({a,b,k,y0,yk,yh,pT,pU,e:this.e});},kapiEkle:k=>self.kapilar.push(k),hendekEkle:(P,w,z)=>self.hendekler.push({P,w,z})}});
    let son=null;for(const e of L){const dl=e.dilim||e.evre;if(dl!==son){arazi.zamanla(this.durak[dl]);son=dl;}try{U.uret(e);}catch(h){console.error('yapi',e.id,h);this.hata=(this.hata||[]).concat([e.id+': '+h.message]);}}
    for(const e of L)if(e.tur==='sur'||e.tur==='kule'||e.tur==='kule_basit'&&this.olculer[e.id])this.surEngel(e);
    this.tablo();this.malzeme();this.parca=[];this.ucgen=0;
    for(const [k,o] of y){const P=paketle(o.Y,id=>this.parcalar[id].g==='KANITLI');for(const q of P)this.kaba(k,o,q);const l=o.Y.cizgiGeo();if(l)this.tel(this.bul(k,false)||this.bosParca(k,o,P[0]),l);}
    this.ince={};this.kuyruk=[];if(tanim.ince){const C={v,arazi,yerlesim:yer_,durak:this.durak,guven:this.parcalar.map(p=>p.g)};for(const evre of tanim.ince){const o=inceUret(C,evre,this.parcalar.length);this.inceGeldi(o);this.hata=(this.hata||[]).concat(o.hata);}while(this.kuyruk.length)this.tak(this.kuyruk.shift());}
  }
  // --- sahnedeki yiginlar: kanitli bolum evre bitse de kalir, gecici bolum evresiyle birlikte gider
  bul(k,kalici){return this.parca.find(b=>b.k===k&&b.kalici===kalici);}
  sure(b,L){for(const id of L){const p=this.parcalar[id],z=zmn(p);b.t0=Math.min(b.t0,z.yapim[0]);if(b.kalici){const h=p.e.tur==='hendek';b.t1=Math.max(b.t1,h?z.son?.[1]??9e3:z.son?ayk(p,z)+17:9e3);if(p.e.kazi?.bugun)b.kz=Math.min(b.kz,p.e.kazi.yil||9e3);b.kesit=b.kesit||!h;}else b.t1=Math.max(b.t1,z.son?z.son[1]+1:9e3);}}
  bosParca(k,o,q){const b={k,evre:o.evre,grup:o.grup,kalici:false,t0:9e3,t1:-9e3,kz:9e3,m:[null,null],kure:q?new T.Sphere(new T.Vector3(...q.kure),q.kure[3]):new T.Sphere(new T.Vector3(),1e4)};if(q)this.sure(b,q.parcalar);this.parca.push(b);return b;}
  geo(q,bosalt){const g=new T.BufferGeometry(),n=q.p.length/3,A=(ad,a,m,nr)=>{const t=new T.BufferAttribute(a,m,nr);if(bosalt)t.onUpload(()=>{t.array=null;});ad?g.setAttribute(ad,t):g.setIndex(t);};A('position',q.p,3);A('normal',q.no,4,true);A('aDoku',q.d,4);A('aMer',q.m,4);A('aBil',q.b,4);A(null,q.ix,1);g.boundingSphere=new T.Sphere(new T.Vector3(q.kure[0],q.kure[1],q.kure[2]),q.kure[3]);g.userData.n=n;return g;}
  ag(g,lod,k=''){if(k.includes('|muze-cam')){const m=new T.Mesh(g,this.mSaydam);m.userData.tur='cam';m.userData.lod=lod;m.renderOrder=640;m.visible=false;this.grup.add(m);return m;}const m=new T.Mesh(g,k.includes('|muze')?this.mMuze:this.mDolu);m.userData.golge=this.mGolge;m.userData.tur='yapi';m.userData.lod=lod;m.renderOrder=100;m.visible=false;this.grup.add(m);return m;}
  kaba(k,o,q){const g=this.geo(q);this.ucgen+=q.ix.length/3;const b={k,evre:o.evre,grup:o.grup,kalici:q.kalici,t0:9e3,t1:-9e3,kz:9e3,m:[this.ag(g,0,k),null],kure:g.boundingSphere};this.sure(b,q.parcalar);
    if(!q.kalici){const c=new T.Mesh(g,this.mCam);c.renderOrder=700;const d=new T.Mesh(g,this.mCamD);d.renderOrder=690;c.visible=d.visible=false;this.camG.add(c,d);b.cam=[c,d];}this.parca.push(b);return b;}
  tel(b,g){const t=new T.Mesh(g,this.mTel);t.frustumCulled=false;t.renderOrder=720;t.visible=false;this.telG.add(t);(b.tel=b.tel||[]).push(t);return t;}
  cizgiGeo({A,B,C}){const g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([0,-1,0,1,-1,0,1,1,0,0,1,0],3));g.setIndex([0,1,2,0,2,3]);g.setAttribute('aA',new T.InstancedBufferAttribute(A,3));g.setAttribute('aB',new T.InstancedBufferAttribute(B,3));g.setAttribute('aC',new T.InstancedBufferAttribute(C,2));g.instanceCount=C.length/2;g.boundingSphere=new T.Sphere(new T.Vector3(),1e5);return g;}
  // --- ince ayrinti: istek, gelis, takma, birakma
  gerek(yil){const G=new Map(),kes=this.ort.uKesit.value.w>-1e8;for(const b of this.parca){if(b.grup&&b.grup!==this.asagi)continue;const e=this.v.evreler[this.evreIx[b.evre]],p=e.bas-Math.min(70,(e.son-e.bas)*.4);if(yil>=(b.kalici?b.t0-20:Math.min(p,b.t0-20))&&this.acik(b,Math.max(yil,b.t0),kes)){const k=b.evre+(b.kalici?'|k':'|g');G.set(k,b.evre);}}return G;}
  acik(b,yil,kes){return yil>=b.t0-1&&(yil<=b.t1||(b.kalici&&b.kesit&&(kes||yil>=b.kz)))&&(!b.grup||b.grup===this.asagi);}
  // arka plan iscisi: ince kat ve evre cevresi buradan istenir. ek: {irmak,gur} islemci kopyalari
  isciKur(ek){if(this.isci||this.tanim.ince)return;const {on,T:tk}=this.yerlesim,g=this.parcalar.map(p=>p.g);this.isci=new IsciBag({v:this.v,yerlesim:{on,T:tk},durak:this.durak,guven:g,nO:this.arazi.nO,...ek},{v:this.v,arazi:this.arazi,yer:this.yerlesim,cevre:this.cevre});}
  // her karede: yillar icin gereken evreleri ister, geleni parca parca takar, gerekmeyeni birakir
  inceYurut(yillar,goz){if(!this.isci)return;const G=new Map();for(const y of yillar)for(const [k,e] of this.gerek(y))G.set(k,e);this.sonGerek=G;
    if(!this.bekleyen&&!this.kuyruk.length){let en=null,u=1e9;for(const [k,e] of G){if(this.ince[k])continue;const E=this.v.evreler[this.evreIx[e]],d=Math.min(...yillar.map(y=>y>=E.bas&&y<E.son?0:Math.abs(y-(E.bas+E.son)/2)));if(d<u){u=d;en=e;}}if(en){this.bekleyen=en;this.isci.iste({tur:'ince',evre:en,taban:this.parcalar.length,atla:this.tanim.kalite<1?['mahalle']:[]}).then(d=>{this.bekleyen=null;if(!d){this.ince[en+'|k']={bayt:0};this.ince[en+'|g']={bayt:0};return;}if(d.hata.length)console.error('ince',d.hata.join('; '));this.inceGeldi(d);this.sure_=d.sure;});}}
    if(this.kuyruk.length){this.kuyruk.sort((a,b)=>a.u(goz)-b.u(goz));let bt=0;const sinir=[2.5e6,4e6,14e6][this.tanim.kalite]*(this.acele?50:1);while(this.kuyruk.length&&bt<sinir){const q=this.kuyruk.shift();if(!G.has(q.ak)){this.birak(q.ak);/* yarim kalan evre butunuyle birakilir; gerekirse yeniden istenir */continue;}bt+=this.tak(q);}this.degisti?.();}
    const sin=[150e6,420e6,900e6][this.tanim.kalite];if((this.inceBayt||0)>sin)for(const k in this.ince)if(!G.has(k)&&this.inceBayt>sin*.8)this.birak(k);}
  inceTamam(){const G=this.sonGerek;return !this.isci||(!!G&&!this.bekleyen&&!this.kuyruk.length&&[...G.keys()].every(k=>this.ince[k]));}
  inceGeldi(o){const sah=q=>{const e=this.v.yapilar[q.i];return q.v>1?e._var[q.v-2]:q.v?e._kal:e;};for(const q of o.yeni){const e=sah(q),n=this.parcalar.length;if(q.sanal){const s=SANAL[q.k],ilk=Object.values(e.parca||{}).find(p=>p.k)||{};const ad=q.q||{tr:q.k,en:q.k};this.parcalar.push({e,k:q.k,g:q.g,q:{g:q.g,tr:s?s.tr:ad.tr,en:s?s.en:ad.en,k:s?.k||ilk.k,y:s?.k?s.y:ilk.y},sanal:true});}else this.parcalar.push({e,k:q.k,g:q.g,q:q.q});e._p[q.k]=n;}if(o.yeni.length)this.tabloEk(this.parcalar.length-o.yeni.length);
    const elde=new Set();for(const s of['k','g']){const k=o.evre+'|'+s;if(this.ince[k])elde.add(k);else this.ince[k]={bayt:0};}/* elde: bu yarisi zaten takili, ikinci kez takilmaz */const al=new Set(o.engel.map(q=>q.i));if(o.engel.length){this.engeller=this.engeller.filter(q=>q.sur||!al.has((q.e._sahip||q.e)._i)).concat(o.engel.map(q=>({...q,e:sah(q)})));this.engelSurum=(this.engelSurum||0)+1;}
    /* yurunen dosemeler de ince agdan gelir: kucuk basamaklar yalniz orada vardir. Mahalle evleri kaba katta tek tek kayitli kalir */{const D=(o.doseme||[]).filter(q=>this.v.yapilar[q.i].tur!=='mahalle'),dl=new Set(D.map(q=>q.i));if(D.length)this.dosemeler=this.dosemeler.filter(d=>!dl.has((d.e._sahip||d.e)._i)).concat(D.map(q=>({P:q.P,y:q.y,ev:q.ev,acik:q.acik,eg:q.eg,alt:q.alt,e:sah(q)})));}
    for(const c of o.L){for(const p of c.P)if(!elde.has(o.evre+(p.kalici?'|k':'|g')))this.kuyruk.push({c,p,ak:o.evre+(p.kalici?'|k':'|g'),u:g=>Math.max(0,Math.hypot(p.kure[0]-g.x,p.kure[1]-g.y,p.kure[2]-g.z)-p.kure[3])});if(c.cizgi&&!elde.has(o.evre+'|g'))this.kuyruk.push({c,u:()=>1e5,ak:o.evre+'|g'});}}
  tak(q){const c=q.c;if(!this.ince[q.ak])return 0;if(!q.p){const b=this.bul(c.k,false);if(b){const t=this.tel(b,this.cizgiGeo(c.cizgi));t.userData.ince=1;}return 0;}let b=this.bul(c.k,q.p.kalici);if(!b){b=this.bosParca(c.k,c,q.p);b.kalici=q.p.kalici;b.t0=9e3;b.t1=-9e3;}this.sure(b,q.p.parcalar);const g=this.geo(q.p,!this.tanim.ince),bt=g.userData.n*48+q.p.ix.length*4;b.m[1]=this.ag(g,1,b.k);(this.yukBek=this.yukBek||[]).push([g,bt]);/* ana.js onYukle: ekran kartina azar azar gider */b.bayt=bt;b.kure=g.boundingSphere;this.ucgen+=q.p.ix.length/3;this.ince[q.ak].bayt+=bt;this.inceBayt=(this.inceBayt||0)+bt;return bt;}
  birak(ak){if(!this.ince[ak])return;const [ev,s]=ak.split('|');this.kuyruk=this.kuyruk.filter(q=>q.ak!==ak);for(const b of this.parca){if(b.evre!==ev||b.kalici!==(s==='k'))continue;const m=b.m[1];if(m){this.grup.remove(m);m.geometry.userData.birak=1;m.geometry.dispose();b.m[1]=null;}if(b.tel&&s==='g')b.tel=b.tel.filter(t=>{if(!t.userData.ince)return true;this.telG.remove(t);t.geometry.dispose();return false;});}this.inceBayt-=this.ince[ak].bayt;delete this.ince[ak];this.degisti?.();}
  pid(e,k){if(e._p[k]!==undefined)return e._p[k];const q=e.parca[k];if(!q){console.warn('parca yok',e.id,k);return this.sanal(e,k,'HAYALİ',{tr:k,en:k});}const i=this.parcalar.length;this.parcalar.push({e:e._sahip||e,k,g:q.g,q});e._p[k]=i;return i;}
  // kaydi olmayan ek parcalar: aciklama ve kaynak asagidaki sozlukten, o da yoksa kaydin kendi parcasindan gelir
  sanal(e,k,g,ad){if(e._p[k]!==undefined)return e._p[k];const i=this.parcalar.length,s=SANAL[k],o=Object.values((e._sahip||e).parca||{}).find(q=>q.k)||{};this.parcalar.push({e:e._sahip||e,k,g,q:{g,tr:s?s.tr:ad.tr,en:s?s.en:ad.en,k:s?.k||o.k,y:s?.k?s.y:o.y},sanal:true});e._p[k]=i;return i;}
  surEngel(e){const o=this.olculer[e.id];if(!o)return;const ev=e;if(o.tur==='sur'){for(let i=0;i<o.P.length-1;i++){const p=[(o.P[i][0]+o.I[i][0])/2,(o.P[i][1]+o.I[i][1])/2],q=[(o.P[i+1][0]+o.I[i+1][0])/2,(o.P[i+1][1]+o.I[i+1][1])/2];const k=Math.hypot(o.P[i][0]-o.I[i][0],o.P[i][1]-o.I[i][1])/2;this.engeller.push({a:p,b:q,k,y0:o.z0[i],yk:o.z1[i],yh:o.z1[i]+o.uh,pT:e._p.alt,pU:e._p.ust,e:ev,sur:1});}}else{const n=o.P.length;for(let i=0;i<n;i++){this.engeller.push({a:o.P[i],b:o.P[(i+1)%n],k:.6,y0:o.z0,yk:o.z1,yh:o.z1+o.uh,pT:e._p.alt,pU:e._p.ust,e:ev,sur:1});}}}
  satir(p){const e=p.e,z=zmn(p),kz=e.kazi||{};if(e._tb===undefined){if(typeof e.taban==='number')e._tb=e.taban;else if(Array.isArray(e.taban))e._tb=Math.min(...e.taban);else{const c=merkezBul(e);this.arazi.zamanla(this.durak[e.dilim||e.evre]);e._tb=this.arazi.yukseklik(c[0],c[1]);}}
    const son=(p.g==='KANITLI'&&e.tur!=='hendek')||!z.son?[z.son?z.son[0]:9e3,z.son?z.son[1]:9e3]:z.son;return [z.yapim[0],z.yapim[1],son[0],son[1],GUVEN[p.g],kz.devir||kz.yil||0,kz.bugun?1:0,e._tb,e._i,this.evreIx[e.evre],e.tur==='hendek'?3:SON[e.son_tur??this.v.evreler[this.evreIx[e.evre]].son_tur]??0,p.g==='KANITLI'&&z.son&&e.tur!=='hendek'?ayk(p,z):9e3];}
  tablo(){const n=this.parcalar.length+1536,h=Math.ceil(n/EN),d=new Float32Array(EN*3*h*4);this.parcalar.forEach((p,i)=>d.set(this.satir(p),(Math.floor(i/EN)*EN*3+(i%EN)*3)*4));this.tb=new T.DataTexture(d,EN*3,h,T.RGBAFormat,T.FloatType);this.tb.minFilter=this.tb.magFilter=T.NearestFilter;this.tb.needsUpdate=true;}
  tabloEk(bas){const n=this.parcalar.length;if(n>this.tb.image.height*EN){const e=this.tb;this.tablo();e.dispose();this.U.uParca.value=this.tb;return;}const y=this.arazi.yil;for(let i=bas;i<n;i++)this.tb.image.data.set(this.satir(this.parcalar[i]),(Math.floor(i/EN)*EN*3+(i%EN)*3)*4);this.arazi.zamanla(y);this.tb.needsUpdate=true;}
  malzeme(){
    const ton=[[1.10,1.06,.98],[1.08,1.05,1.0],[1.05,1.0,.92],[1.05,1.0,.92],[1,1,1],[1.0,.97,.90],[.85,.76,.66],[.93,.905,.85],[1,1,1],[1,1,1],[1,1,1],[1,1,1],[1,1,1],[1.1,1.08,1.0],[1,1,1],[1,1,1],[1.5,1.48,1.42],[1,1,1],[1.0,.92,.8],[.4,.38,.36],[1,1,1],[1,1,1],[1,1,1],[1,1,1],[.56,.53,.47],[.82,.49,.345],[.62,.20,.13],[.17,.22,.34],[1.0,.90,.70],[.80,.54,.18],[.70,.48,.20],[1.60,1.86,2.26],[1.02,.82,.68],[.73,.72,.70],[1.0,.86,.71],[1.10,1.085,1.04],[1.12,1.08,.98],[.98,.88,.78],[.235,.205,.205],[.38,.255,.215],[1.42,1.26,.86],[1,1,1],[1.16,1.13,1.03],[1.50,1.48,1.42],[1.04,.60,.41],[1.42,1.41,1.37],[.24,.36,.66],[.74,.20,.13],[1.00,.60,.42],[1.10,1.06,.97],[1.24,1.21,1.11],[.30,.215,.125],[1.02,1.0,.95],[1,1,1],[1,1,1],[1,1,1],[1,1,1],[1.05,1.02,.97],[.34,.345,.36],[1,1,1],[1,1,1],[1,1,1],[1.03,.69,.56],[1.55,1.53,1.47],...Array.from({length:16},()=>[1,1,1])].map(a=>new T.Vector3(...a));
    const U={...this.ort,...this.arazi.u,...this.tanim.doku,uParca:{value:this.tb},uAkis:{value:0},uGri:{value:0},uSecili:{value:-1},uTon:{value:ton},uEkran:{value:new T.Vector4(1920,1080,1,0)}};this.U=U;const M=(vs,fs,o={})=>new T.ShaderMaterial({glslVersion:T.GLSL3,uniforms:U,vertexShader:vs,fragmentShader:fs,defines:{GOLGE_ORNEK:this.tanim.GO||8,KALITE:this.tanim.kalite??1},side:T.DoubleSide,...o});
    this.mDolu=M(VS(),FS_DOLU);this.mMuze=M(VS(),FS_DOLU,{defines:{GOLGE_ORNEK:this.tanim.GO||8,KALITE:this.tanim.kalite??1,MUZE:1}});this.mCam=M(VS(),FS_CAM,{transparent:true,depthWrite:false,depthFunc:T.LessEqualDepth});this.mCamD=M(VS(),FS_CAM.replace('o=vec4(c,a);','o=vec4(0.);'),{transparent:true,colorWrite:false,polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:1});this.mSec=M(VS(),FS_SEC);
    this.mGolge=M(VS('if(uKanit.x>.5&&k.x>.5&&kanitIci(P)>.5)gl_Position=vec4(2.,2.,2.,1.);'),ORTAK+GIR+GOMULU+'out vec4 o;void main(){if(kesildi(vP)||gomulu(vP)||int(vD.z+.5)==55||int(vD.z+.5)==56)discard;o=vec4(1.);}');
    this.mTel=M(VS_CIZ,FS_CIZ,{transparent:true,depthWrite:false});this.mSaydam=M(VS(),FS_SAYDAM,{transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor});
  }
  // gorunurluk ve ayrinti secimi; her karede. Katmanlar: 0 goruntu, 1 kaba golge, 2 ince golge (yakin kademe)
  guncelle(goz,yil,uzak=170){if(this.tanim.kalite<2){const y=this.ort.uKesit.value.w<-1e8?T.FrontSide:T.DoubleSide;if(this.mDolu.side!==y)for(const m of[this.mDolu,this.mMuze]){m.side=y;m.needsUpdate=true;}}const kn=this.ort.uKanit.value.x>.5,kes=this.ort.uKesit.value.w>-1e8,ig=this.tanim.kalite>1;
    for(const b of this.parca){const var_=this.acik(b,yil,kes),u=Math.max(0,b.kure.center.distanceTo(goz)-b.kure.radius),[c,d]=b.m,ic=b.ic??(b.ic=b.k.includes('|muze-ic')),sy=b.sy??(b.sy=b.k.includes('|muze-cam')),yk=!!d&&(u<uzak||!c);if(ic){/* müzenin içi: uzaktan yalnız çukurun dibi görünür, eşyası yakındayken çizilir */const ya=!!d&&u<[30,60,140][this.tanim.kalite??1];if(d){d.visible=var_&&ya;d.layers.mask=0b101;}if(c){c.visible=var_&&!ya;c.layers.mask=0b111;}}else if(sy){if(d){d.visible=var_;d.layers.mask=yk?1:0;}if(c){c.visible=var_;c.layers.mask=yk?0:1;}}else{if(d){d.visible=var_;d.layers.mask=yk?(ig?0b101:0b001):0;}if(c){c.visible=var_;c.layers.mask=yk?(ig?0b010:0b110):0b111;}}if(b.cam)b.cam[0].visible=b.cam[1].visible=kn&&var_;if(b.tel)for(const t of b.tel)t.visible=kn&&var_;}}
}
