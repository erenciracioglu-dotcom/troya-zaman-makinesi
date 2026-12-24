// Müze bahçesinin çalıları ve otoparkın çitleri. Yakın halka 0,5 m'lik gözlerdir: koyu bir iç gövde, üstünde ağaçların yaprak
// kümelerinden kartlar, gümüş yapraklı türde saplı düğme çiçekler. Uzak halkada 1,5 m'lik gözlerde iri kartlar durur.
// Yer, boy ve seyreklik yer dokusundaki desenle (yapi.js, muzeOku 68) aynı rast2 sayılarından gelir; ikisi üst üste oturur.
import * as T from '../varlik/kutuphane/three.module.js';
import {ORTAK,GOK_LUT,ISIK} from './glsl.js';
// bitki türlerinin rengi: 0 zeytin yeşili alçak çalı, 1 koyu yeşil, 2 gümüş yapraklı, 3 mor-kızıl, 6 mavimsi yeşil, 8 çit
export const CALI_RENK=/* glsl */`uniform vec4 uCicek; // gümüş yapraklı çalının çiçeği: renk, miktar (mevsimle)
vec3 caliRenk(int T){return T==0?mix(vec3(.078,.108,.043),vec3(.142,.112,.052),uMevsim.y*.55):T==1?vec3(.050,.076,.034):T==2?vec3(.262,.300,.254):T==3?vec3(.098,.039,.037):T==8?vec3(.050,.086,.028):vec3(.072,.108,.086);}
`;
// gümüş yapraklı çalının çiçek takvimi: haziranda açık sarı, yaz ortasında altın, eylülde kahverengi kuru baş, kışın budanmış
const CICEK=[[0,.20,.13,.07,.20],[25,.20,.13,.07,.02],[132,.46,.42,.10,.02],[166,.62,.47,.085,1],[192,.62,.44,.085,1],[222,.60,.37,.11,1],[258,.27,.165,.090,.95],[330,.20,.13,.07,.80],[365,.20,.13,.07,.20]];
export function cicekRengi(gun,v4){let i=0;while(i<CICEK.length-2&&CICEK[i+1][0]<=gun)i++;const a=CICEK[i],b=CICEK[i+1],f=Math.max(0,Math.min(1,(gun-a[0])/(b[0]-a[0]))),k=j=>a[j]+(b[j]-a[j])*f;v4.set(k(1),k(2),k(3),k(4));}
const VS=/* glsl */`
in vec4 iA;uniform vec4 uMuzE,uHk;out vec3 vP;out vec3 vN;out vec4 vT;out vec3 vK; // uHk: dış ve iç yarıçap, göz, kart sayısı
vec3 bicim(int T){return T==0?vec3(1.04,.50,.50):T==1?vec3(1.20,.78,.62):T==2?vec3(1.02,.38,.40):T==3?vec3(1.,.44,.42):vec3(1.14,.40,.54);} // yarıçap çarpanı, boy, kart boyu
vec3 dunya(vec2 q){vec2 w=uMuzE.xy+uMuzE.zw*q.x+vec2(uMuzE.w,-uMuzE.z)*q.y;return vec3(w.x,iA.z,w.y);}
void at(){gl_Position=vec4(2.,2.,2.,1.);vP=vN=vK=vec3(0.);vT=vec4(0.);}
vec3 kume(float s,float x,float y,bool yv){float c=yv?(s<.24?1.:s<.48?14.:s<.72?15.:s<.84?3.:s<.92?6.:5.):floor(s*16.);float a=fract(s*37.)>.5?1.:-1.;return vec3((mod(c,4.)+.5+x*.48*a)/4.,(floor(c/4.)+.5-(y-.5)*.96)/4.,yv?4.:8.);} // yaprak dokusundaki 4x4 kümeden biri
void main(){float tw=iA.w;if(tw<-.5){at();return;}int T=int(tw+.001);vec2 i=iA.xy;
#ifdef UZAK
  float s=uHk.z,k=position.z,kk=(tw-float(T))*4.,r1=rast2(i+vec2(k*17.+9.,31.)),r2=rast2(i+vec2(77.,k*13.+5.)),r3=rast2(i+vec2(k*29.+3.,k*7.+101.));vec3 K=dunya((i+vec2(r1,r2))*s);float u=distance(K.xz,uGoz.xz),ye=(uGoz.y-K.y)/max(u,1.);
  float f=smoothstep(uHk.y*.80,uHk.y*.98,u)*(1.-smoothstep(uHk.x*.84,uHk.x,u))*(1.-smoothstep(.30,.55,ye));if(f<.03||kesildi(K)||kanitIci(K)>.5){at();return;}
  vec3 B=bicim(T),V=normalize(uGoz-K),x=normalize(vec3(V.z,0.,-V.x));float b=B.y*(.85+.45*r3)*f,S=min(1.75,kk*1.6+.6);vec2 rz=uRuzgar.xy*uRuzgar.z*(vg2(K.xz*.035-uRuzgar.xy*uSaniye*.16)-.3);
  vP=K+x*position.x*S*.5+vec3(0.,(position.y*1.22-.12)*b,0.);vP.xz+=rz*position.y*b*.10;vN=normalize(vec3(V.x*.35,1.,V.z*.35)+x*position.x*.45);vT=vec4(float(T),r3,position.y,.85+.30*r1);vK=kume(r2,position.x,position.y,T==3);
#else
  float h=rast2(i+vec2(4001.,0.)),h2=rast2(i+vec2(0.,4001.));vec2 q=(i+.5+(vec2(rast2(i),rast2(i+vec2(2003.,7.)))-.5)*.62)*.5;vec3 K=dunya(T==8?(i+.5)*.5:q);float u=distance(K.xz,uGoz.xz),f=smoothstep(uHk.x,uHk.x*.80,u);
  if(f<.03||(T!=8&&h<.03)||kesildi(K)||kanitIci(K)>.5){at();return;}
  vec3 B=bicim(T);float r=.5*(.58+.28*h2)*B.x*mix(.60,1.,f),b=B.y*(.74+.52*h2)*mix(.10,1.,f);vec2 rz=uRuzgar.xy*uRuzgar.z*(vg2(K.xz*.035-uRuzgar.xy*uSaniye*.16)-.3);
 #ifdef GOVDE
  if(T==8||distance(uGoz,K+vec3(0.,b*.4,0.))<r+.45){at();return;}float a=position.x*6.2832+h*6.28,e=position.y*1.5708,ce=cos(e),se=sin(e),bk=1.+.15*sin(a*3.+h2*17.);vec3 y=vec3(cos(a)*ce,se,sin(a)*ce);vP=K+vec3(y.x*r*.72*bk,b*.74*se-.04,y.z*r*.72*bk);vP.xz+=rz*se*b*.08;vN=normalize(vec3(y.x/r,se/b+.4,y.z/r));vT=vec4(float(T),h2,se,1.);vK=vec3(0.);
 #elif defined(CICEK)
  if(T!=2||uCicek.w<.04){at();return;}float k=position.z,r1=rast2(i+vec2(k*17.+9.,31.)),r2=rast2(i+vec2(77.,k*13.+5.)),H=.32*(.82+.36*r1)*(.30+.70*uCicek.w)*f;vec3 C=K+vec3((r1-.5)*r*1.5,b*.50,(r2-.5)*r*1.5),V=normalize(uGoz-C);/* düşey eksende kameraya döner, yukarıdan bakışta biraz yatar */vec3 y=normalize(vec3(0.,1.,0.)-V*V.y*.55),x=normalize(cross(vec3(0.,1.,0.),V));vP=C+x*position.x*.26*f+y*position.y*H;vP.xz+=rz*position.y*H*.55;vN=normalize(vec3(V.x*.5,1.,V.z*.5));vT=vec4(2.,h2,.6+.4*position.y,1.);vK=vec3((5.5+position.x*.485*(r2>.5?1.:-1.))/6.,1.-position.y,0.);
 #else
  float k=position.z,n=uHk.w;if(T!=8&&u>13.&&k>n*.62){at();return;}float r1=rast2(i+vec2(k*17.+9.,31.)),r2=rast2(i+vec2(77.,k*13.+5.)),r3=rast2(i+vec2(k*29.+3.,k*7.+101.));vec3 C,ek;float S;
  if(T==8){float s=(tw-8.)*10.;int yo=int(s+.001);float kk=s-float(yo);bool yan=yo>0&&k>=n*.45;vec2 d=yo==1?vec2(1.,0.):yo==2?vec2(-1.,0.):yo==3?vec2(0.,1.):vec2(0.,-1.),p=(i+.5)*.5,jt=(vec2(r1,r2)-.5)*.5;p+=yan?d*(kk-.05)+vec2(-d.y,d.x)*jt.x:jt;C=dunya(p);C.y+=yan?.10+.54*r3:.62+.06*r3;vec2 w=uMuzE.zw*d.x+vec2(uMuzE.w,-uMuzE.z)*d.y;ek=yan?normalize(vec3(w.x,.50,w.y)):normalize(vec3(jt.x*1.6,1.,jt.y*1.6));S=.36*(.8+.4*r2);b=.72;}
  else{float a=k*2.39996+h*6.2832,e=mix(-.12,1.38,(k+.35)/n);vec3 y=vec3(cos(a)*cos(e),sin(e),sin(a)*cos(e));C=K+vec3(y.x*r,b*y.y,y.z*r)*.74;ek=normalize(vec3(y.x/r,y.y/b+.25+1.1*max(y.y,0.),y.z/r));S=B.z*(.82+.36*r3)*mix(.6,1.,f)*(u>13.?1.18:1.);}
  float yk=distance(uGoz,C);S*=smoothstep(.20,.75,yk);vec3 V=(uGoz-C)/max(yk,1e-3),y=ek+(vec3(r1,r2,r3)-.5)*.55;y-=V*dot(y,V);y=normalize(y+vec3(0.,1e-3,0.));vec3 x=cross(y,V);
  vP=C+(x*position.x*.5+y*(position.y-.36))*S;vP.xz+=rz*doygun((vP.y-K.y)/b)*b*.10;vN=normalize(ek+y*(position.y-.4)*.5);vT=vec4(float(T),h2,clamp((vP.y-K.y)/b,0.,1.2),.82+.36*r1);vK=kume(r2,position.x,position.y,T==3||T==8);
 #endif
#endif
  gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);}`;
const FS=/* glsl */`
in vec3 vP;in vec3 vN;in vec4 vT;in vec3 vK;uniform sampler2DArray uBA;uniform sampler2D uKartD;layout(location=0) out vec4 o;
void main(){if(kesildi(vP))discard;int T=int(vT.x+.5);vec3 V=normalize(uGoz-vP),N=normalize(vN),alb;float cov=1.,ao;
#ifdef GOVDE
  float n1=vg3(vP*11.),n2=vg3(vP*37.);alb=caliRenk(T)*(.42+.50*n1*n2+.35*n2);ao=mix(T==2?.54:.34,.76,smoothstep(0.,.9,vT.z))*(.64+.55*n1);N=normalize(N+(vec3(n1,n2,vg3(vP*37.+9.))-.5)*1.2);
#else
 #ifdef CICEK
  vec4 a=texture(uKartD,vK.xy);float lod=max(0.,log2(max(length(dFdx(vK.xy)*vec2(1536.,256.)),length(dFdy(vK.xy)*vec2(1536.,256.))))),al=a.a*(1.+lod*.34);cov=doygun((al-.40)/max(fwidth(al),.05)+.5);if(cov<.05)discard;
  alb=mix(vec3(.215,.225,.145),uCicek.rgb,smoothstep(.2,.7,a.g))*(.22+.95*a.r);ao=mix(.55,1.,vT.z);
 #else
  vec4 a=texture(uBA,vK);float lod=max(0.,log2(max(length(dFdx(vK.xy)),length(dFdy(vK.xy)))*1024.)),al=a.a*(1.+lod*.24);cov=doygun((al-.40)/max(fwidth(al),.03)+.5);if(cov<.05)discard;
  float L=dot(a.rgb*a.rgb,vec3(.35,.55,.10))*(vK.z>5.?11.1:9.8);alb=caliRenk(T)*vT.w*(.86+.28*vT.y)*(.30+.74*min(L,1.9));
  if(T==0)alb=mix(alb,alb*vec3(1.75,1.0,.62),smoothstep(.70,1.05,vT.z)*smoothstep(.35,.9,vT.y)*.6*uMevsim.y);
#ifdef UZAK
  if(T==2)alb=mix(alb,uCicek.rgb*(.30+.66*min(L,1.6)),uCicek.w*smoothstep(.15,.75,vT.z)*.82);
#else
  if(T==2){float d=distance(vP,uGoz);alb=mix(alb,uCicek.rgb*(.35+.60*min(L,1.6)),uCicek.w*smoothstep(.45,1.,vT.z)*smoothstep(9.,30.,d)*.72);}
#endif
  ao=mix(.24,1.,smoothstep(.0,.88,vT.z))*mix(.62,1.,doygun(L*.8));
 #endif
#endif
  float gl=golge(vP,vec3(0.,1.,0.));vec4 c=aydinlat(vP,N,alb,1.,ao,gl);
#ifndef GOVDE
  float g=pow(doygun(dot(-V,uGunes)),3.);c.rgb+=uGunesR*alb*vec3(1.12,1.16,.60)*(doygun(dot(-N,uGunes)*.55+.30)*.13+g*.34)*gl*ao;
#endif
  c.rgb+=kanitHalka(vP)*vec3(.35,.75,1.)*uSH[0].g*2.;o=vec4(sis(c.rgb,vP),cov*mix(.55,1.,step(.5,cov)));}`;
// C: Cim. n x n gözlü halka; h göz boyu; ic: uzak halkanın içindeki yakın halkanın yarıçapı (0 ise bu, yakın halkadır)
export function caliHalka(C,n,h,ic){
  const k=C.tanim.kalite,N=n*n,uz=ic>0,A=new T.InstancedBufferAttribute(new Float32Array(N*4).fill(-1),4);A.setUsage(T.DynamicDrawUsage);const ks=uz?[2,2,3][k]:[6,8,10][k],grup=new T.Group();
  const U={...C.ort,uMuzE:C.arazi.u.uMuzE,uHk:{value:new T.Vector4(n*h*.5,ic,h,ks)},uBA:{value:null},uKartD:{value:C.kd}};
  const geo=(p,ix)=>{const g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);g.setAttribute('iA',A);g.instanceCount=N;return g;};
  const kart=m=>{const p=[],ix=[];for(let i=0;i<m;i++){const o=i*4;p.push(-1,0,i,1,0,i,1,1,i,-1,1,i);ix.push(o,o+1,o+2,o,o+2,o+3);}return geo(p,ix);};
  const ekle=(g,D,sira)=>{const m=new T.Mesh(g,new T.ShaderMaterial({glslVersion:T.GLSL3,side:T.DoubleSide,uniforms:U,alphaToCoverage:k>0&&!D.GOVDE,defines:{GOLGE_ORNEK:[2,3,3][k],...D},vertexShader:'#define KOSE\n'+ORTAK+CALI_RENK+VS,fragmentShader:ORTAK+GOK_LUT+ISIK+CALI_RENK+FS}));m.frustumCulled=false;m.renderOrder=sira;m.userData.tur='cim';grup.add(m);};
  if(uz)ekle(kart(ks),{UZAK:1},299);
  else{const p=[],ix=[],M=6,E=[0,.50];E.forEach((e,j)=>{for(let m=0;m<M;m++){p.push(m/M,e,0);if(j<E.length-1){const a=j*M+m,b=j*M+(m+1)%M;ix.push(a,a+M,b,b,a+M,b+M);}}});const t=p.length/3;p.push(0,1,0);for(let m=0;m<M;m++)ix.push((E.length-1)*M+m,t,(E.length-1)*M+(m+1)%M);
    ekle(geo(p,ix),{GOVDE:1},297);ekle(kart(ks),{},300);ekle(kart([2,3,4][k]),{CICEK:1},301);}
  C.grup.add(grup);return {h,n,m:grup,A:[A],U,uz,hc:new Float64Array(N).fill(NaN),bx:NaN,bz:NaN,p:0,yas:true};
}
// bir gözün çalısı: göz sırası, kot ve tür (uzakta kesir: parselin kenarına uzaklık; çitte kesir: en yakın yan yüz ve ona uzaklık)
export function caliHucre(C,L,iu,iv,s){const a=L.A[0].array,o=s*4,M=C.arazi.muze,h=L.h;a[o+3]=-1;const [x,z]=M.w((iu+.5)*h,(iv+.5)*h),q=M.parsel(x,z);if(!q||q.t<0||q.t===4||q.t===5||q.t===7||(q.t===8?L.uz||q.k<.02:q.k<(L.uz?.30:.05)))return;
  let w=q.t;if(q.t===8){const [d,k]=q.yan;w=8+(k<.5?d*.1+Math.min(k,.49)*.1:0);}else if(L.uz)w+=Math.min(q.k,3.8)/4;a[o]=iu;a[o+1]=iv;a[o+2]=C.arazi.agY(x,z)+.05;a[o+3]=w;}
