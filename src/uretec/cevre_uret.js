// Bir evrenin agaclari, insan ve hayvanlari, yollari ve ocak dumanlari (hepsi HAYALI). Arka plandaki isci cagirir; ekran karti gerekmez.
import {Rast} from './yigin.js';
import {yer,sdk} from '../veri.js';
import {rast2} from '../ortu.js';
import {icte,pd,kose} from './yerlesim.js';
import {yumusat} from './maske_uret.js';
import {adaPlani} from './kent.js';
const V=p=>yer(p[0],p[1]),kis=x=>x<0?0:x>1?1:x,ss=(a,b,x)=>{const t=kis((x-a)/(b-a));return t*t*(3-2*t);};
// C: {v,cevre,ortu,arazi}. Donus: agac basina 8 sayi: tur, x, y, z, boy, ton, donme, rastgele
const var_=(e,y)=>e.zaman.yapim[1]<=y&&!(e.zaman.son&&y>=e.zaman.son[0]);
export function agacUret(C,id,kalite){
  const {cevre,ortu:O,arazi,v}=C,q=cevre.al(id),A=[],yil=arazi.yil,orman=cevre.takvim('orman',yil),yk=[.45,.8,1][kalite]*orman;const ekle=(t,x,y,z,b,h,ton)=>A.push(t,x,y-.05,z,b,ton??h(11)*2-1,h(12)*6.283,h(13));
  const yakin=(x,z,m)=>{const p=sdk(x,z);if(q.kale){if(icte(q.kale,p))return true;for(let i=0,n=q.kale.length,s=m===2.5?4:11;i<n;i++)if(pd(p,q.kale[i],q.kale[(i+1)%n])<s)return true;/* surun dibinde agac birakilmaz */}for(const h of q.dolu)if(Math.abs(h.c[0]-p[0])<14&&Math.abs(h.c[1]-p[1])<14&&Math.hypot(h.c[0]-p[0],h.c[1]-p[1])<h.l*.55+m)return true;for(const y of q.yollar)for(let i=0;i<y.n.length-1;i++)if(pd(p,y.n[i],y.n[i+1])<y.w/2+m*.7)return true;for(const H of q.hendek)for(let i=0;i<H.length-1;i++)if(pd(p,H[i],H[i+1])<4.5)return true;for(const e of q.bilinen)if(icte(e.cati,p))return true;return false;};
  // her hucrenin rastgelesi yerinden gelir: iki evrede de orada agac varsa ayni agactir
  const goz=(R0,R1,h,ko,to)=>{const n=Math.ceil(R1/h);for(let j=-n;j<n;j++)for(let i=-n;i<n;i++){const s=k=>rast2(i*17+k*911+to,j*17+k*577+to*3),x=(i+.5+(s(1)*2-1)*.48)*h,z=(j+.5+(s(2)*2-1)*.48)*h,d=Math.hypot(x,z);if(d<R0||d>=R1)continue;const u=s(3),u2=s(4),a=(p,q)=>p+(q-p)*s(5);if(u>.75)continue;const c=O.bak(x,z);if(c.su||c.ir<1.5)continue;const or=c.g1+.30*(c.g2-.5);
      if(c.tz>.3){const f=O.tarla(x,z);if(f.kd<2.6&&u<.055*ko&&u2<.8){if(d<700&&yakin(x,z,4))continue;ekle(u2<.5?0:u2<.72?1:4,x,c.y,z,u2<.72?a(4.5,8.5):a(1.4,2.6),s);}continue;}
      const sik=ss(.50,.66,or)*c.cal;let p=c.cal*.05+sik*.34;p*=1-c.bat;p*=ko;if(u<p){if(d<700&&yakin(x,z,5))continue;const b=u2<.80?0:1;ekle(b,x,c.y,z,b?a(3.5,6):a(5.5,11),s);}
      else if(u<p+(c.cal*.34+.012)*ko&&d<2600&&c.cip<.3&&c.bat<.3){if(d<700&&yakin(x,z,2.5))continue;ekle(3+Math.floor(u2*2.99),x,c.y,z,a(.9,2.5),s);}}};
  goz(q.kale?(id==='VI'||id==='VIIa'||id==='VIIb'?105:60):0,1300,8.5,yk,1);goz(1300,2700,16,yk,2);goz(2700,6200,34,yk*1.5,3);
  // irmak boyu
  v.doga.irmaklar.forEach((I,ii)=>{const P=I.yol;for(let i=0;i<P.length-1;i++){const [a,b]=[P[i],P[i+1]],l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=[-(b[1]-a[1])/l,(b[0]-a[0])/l];for(let s=0,m=0;s<l;s+=7,m++){const x0=a[0]+(b[0]-a[0])*s/l,z0=a[1]+(b[1]-a[1])*s/l;const y=O.fbmB(x0*.012,z0*.012);for(const k of[-1,1]){const h=t=>rast2(i*31+m*7+t*911+ii*4001,k*5+t*577+9);if(h(1)>ss(.42,.60,y)*.62*yk+.05)continue;const o=I.yari+1.5+13.5*h(2),x=x0+n[0]*k*o,z=z0+n[1]*k*o;if(Math.hypot(x,z)>5200)continue;const c=arazi.zemin(x,z);if(c.h<arazi.deniz+.25||!c.ova)continue;ekle(h(3)<.8?2:4,x,c.h,z,h(3)<.8?5+6*h(4):1.6+1.4*h(4),h);}}}});
  // yerlesme icinde birkac golge agaci, avlularda incir ve zeytin yerine genel agac
  const r=new Rast('sehir'+(q.mahalleler[0]?.takim||q.mahalleler[0]?.evre||id)),rh=()=>{const a=[r.r(),r.r(),r.r()];return k=>a[k-11]??r.r();};
  if(q.alan){const X=q.alan.map(p=>p[0]),Y=q.alan.map(p=>p[1]),x0=Math.min(...X),x1=Math.max(...X),y0=Math.min(...Y),y1=Math.max(...Y);for(let k=0,n=0;k<2500&&n<46;k++){const p=[r.a(x0,x1),r.a(y0,y1)];if(!icte(q.alan,p))continue;const w=V(p);if(yakin(w[0],w[1],2.2))continue;ekle(r.r()<.6?1:0,w[0],arazi.yukseklik(w[0],w[1]),w[1],r.a(3.6,6.2),rh());n++;}}
  for(const h of q.avlular){if(h.der<4.2||r.r()>.30)continue;const K=kose(h,-1.0),k=(h.i+2+(r.r()<.5?0:1))%4,w=V(K[k]);ekle(r.r()<.55?1:0,w[0],arazi.yukseklik(w[0],w[1]),w[1],r.a(3.2,5.4),rh());}
  // yunan ve roma kenti: avlularda tek tuk agac; kayitta yeri verilen agaclar
  for(const e of v.yapilar){if(e.tur!=='insula'||!var_(e,q.yil))continue;const u=new Rast(e.id+'agac');for(const h of adaPlani(e)){const t=u.r(),b=u.a(3.0,4.9),x=u.r(),y=u.r();if(t>.30||h.avlu.t1-h.avlu.t0<5.5)continue;const s=h.avlu.s0+1.6+x*1.6,k=h.avlu.t1-1.8-y*2.2;ekle(t<.17?1:0,h.o[0]+h.u[0]*s+h.v[0]*k,arazi.yukseklik(...h.orta)+.05,h.o[1]+h.u[1]*s+h.v[1]*k,b,j=>u.r());}}
  // surun içinde kalan boş yamaçlar: seyrek ağaç ve çalı. Ada, sokak, meydan ve kutsal alanlara girmez
  const AD=(q.kent||[]).filter(e=>e.tur==='insula');if(AD.length&&q.kale){const u=new Rast('kent yamaci'),X=q.kale.map(p=>p[0]),Z=q.kale.map(p=>p[1]),bx=[Math.min(...X),Math.max(...X),Math.min(...Z),Math.max(...Z)],kn=(p,K,m)=>icte(K,p)||K.some((a,i)=>pd(p,a,K[(i+1)%K.length])<m),mk=AD.map(e=>{const c=[0,1].map(j=>e.kose.reduce((t,k)=>t+k[j],0)/4);return {K:e.kose,c,r:Math.max(...e.kose.map(k=>Math.hypot(k[0]-c[0],k[1]-c[1])))+4};}),dg=q.kent.filter(e=>e.tur!=='insula'),YR=v.yapilar.filter(e=>e.tur==='kent_suru'&&var_(e,q.yil)).map(e=>e.hat.n);
    for(let k=0,n=0;k<9000&&n<320;k++){const p=[u.a(bx[0],bx[1]),u.a(bx[2],bx[3])],t=u.r(),b=u.r(),h=[u.r(),u.r(),u.r()];if(!icte(q.kale,p)||mk.some(m=>Math.hypot(p[0]-m.c[0],p[1]-m.c[1])<m.r&&kn(p,m.K,3.2)))continue;if(q.yollar.some(y=>y.n.some((a,i)=>i&&pd(p,y.n[i-1],a)<y.w/2+1.8))||q.zeminler.some(z=>icte(z.alan,p))||q.agacYok.some(K=>icte(K,p))||YR.some(L=>L.some((a,i)=>i&&pd(p,L[i-1],a)<9)))continue;
      if(dg.some(e=>e.tur==='tiyatro_b'?Math.hypot(p[0]-e.merkez[0],p[1]-e.merkez[1])<e.olcu.yaricap.d+7:e.kose?kn(p,e.kose,5):e.hat?e.hat.n.some((a,i)=>i&&pd(p,e.hat.n[i-1],a)<14):false))continue;const w=V(p);ekle(t<.34?0:t<.62?1:3+Math.floor(t*50)%3,w[0],arazi.yukseklik(...w),w[1],t<.34?5+b*4.2:t<.62?3.4+b*2.4:1+b*1.3,j=>h[j-11]??u.r());n++;}}
  for(const [t,R,H,b] of q.agac||[]){const w=V([R,H]);ekle(t,w[0],arazi.yukseklik(...w),w[1],b,rh());}
  return new Float32Array(A);
}
// --- insan ve hayvan
const BEZ=[[.60,.52,.38],[.52,.44,.31],[.64,.58,.46],[.29,.10,.07],[.34,.17,.10],[.44,.32,.13],[.13,.16,.22],[.27,.205,.14],[.22,.235,.15],[.42,.33,.23],[.56,.48,.36],[.36,.29,.20]];
const KIL={koyun:[[.62,.56,.46],[.55,.48,.38],[.16,.12,.09]],keci:[[.10,.075,.055],[.30,.20,.12],[.48,.40,.30]],okuz:[[.36,.22,.125],[.24,.15,.09],[.52,.42,.29]],esek:[[.30,.255,.21],[.24,.19,.15]],at:[[.26,.13,.065],[.15,.085,.05],[.38,.24,.13]],kopek:[[.42,.30,.17],[.12,.09,.07]],domuz:[[.20,.145,.10],[.125,.095,.07],[.33,.24,.17]],geyik:[[.37,.215,.11],[.32,.18,.095],[.41,.25,.135]],boynuzlu:[[.33,.19,.10],[.29,.165,.09]]};
// engel: [ax,az,bx,bz,yari en,alt,ust] dizisi. Verilen noktada adim atilamayan bir sey var mi
export function engelBak(arazi,E){const iz=new Map(),n=E.length/7;for(let k=0;k<n;k++){const o=k*7,u=E[o+4]+1;for(let i=Math.floor((Math.min(E[o],E[o+2])-u)/8);i<=Math.floor((Math.max(E[o],E[o+2])+u)/8);i++)for(let j=Math.floor((Math.min(E[o+1],E[o+3])-u)/8);j<=Math.floor((Math.max(E[o+1],E[o+3])+u)/8);j++){const h=i*4096+j;(iz.get(h)||iz.set(h,[]).get(h)).push(o);}}
  return (x,z)=>{const L=iz.get(Math.floor(x/8)*4096+Math.floor(z/8));if(!L)return false;const y=arazi.yukseklik(x,z);for(const o of L){if(E[o+6]<y+.5||E[o+5]>y+1.8)continue;const dx=E[o+2]-E[o],dz=E[o+3]-E[o+1],t=kis(((x-E[o])*dx+(z-E[o+1])*dz)/(dx*dx+dz*dz||1));if(Math.hypot(x-E[o]-dx*t,z-E[o+1]-dz*t)<E[o+4]+.45)return true;}return false;};}
export function canliUret(C,id,E){
  const {cevre,ortu:O,arazi:az,v}=C,q=cevre.al(id),S=q.yasam;if(!S)return null;const r=new Rast('insanlar'+(id==='VI'?'':id)),A=[],T={dolu:q.dolu,yol:q.yollar.filter(y=>y.dis),kale:q.kale||[[1e6,1e6],[1e6+1,1e6],[1e6,1e6+1]]},Y=C.yerlesim,dolu=engelBak(az,E);
  const YL=q.yollar.map(y=>{const P=yumusat(y.n,4).map(V),S=[0];for(let k=1;k<P.length;k++)S.push(S[k-1]+Math.hypot(P[k][0]-P[k-1][0],P[k][1]-P[k-1][1]));return {P,S,w:y.w,ic:!y.dis,i:y.i,L:S[S.length-1]};});
  // yolun her noktasinda iki yana kalan bos genislik: yuruyenler duvara girmesin
  for(const y of YL)y.bos=y.P.map((p,i)=>{const a=y.P[Math.max(0,i-1)],b=y.P[Math.min(y.P.length-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,n=[-(b[1]-a[1])/l,(b[0]-a[0])/l];return [1,-1].map(s=>{let d=0;while(d<y.w/2+1.4&&!dolu(p[0]+n[0]*s*(d+.2),p[1]+n[1]*s*(d+.2)))d+=.2;return d;});});
  const serbest=(x,z,m)=>Y.bos([x,z],m,T)&&!dolu(x,z),otlat=a=>{if(a.mera)for(let k=0;k<14&&!serbest(a.x,a.z,1.2);k++){const f=r.r()*6.28,R=Math.sqrt(r.r())*a.mera[2]*.9;a.x=a.mera[0]+Math.cos(f)*R;a.z=a.mera[1]+Math.sin(f)*R;}return a;};
  const bz=S.bez||BEZ,giy=()=>r.sec(bz),ins=(tip,o)=>{const a={t:tip,ins:true,ol:r.a(.93,1.05),faz:r.r()*6.28,bez:giy(),bez2:giy(),ten:r.r(),sac:tip==='ihtiyar'?.95:r.r()*.85,A:0,dur:0,...o};A.push(a);return a;},hay=(tip,o)=>{const a={t:tip,ol:r.a(.92,1.08),faz:r.r()*6.28,bez:r.sec(KIL[tip]),bez2:[.4,.15,.1],ten:r.r(),sac:r.r(),A:0,dur:0,...o};A.push(otlat(a));return a;};
  const yaya=['erkek','erkek','genc','ihtiyar','kadin','kadin','ortulu','testili','isci','yuklu'],yerlesmede=p=>!!(q.alan&&icte(q.alan,p))||!!(q.kale&&icte(q.kale,p));
  // yollarda yuruyenler
  const [ic,ana,yan]=S.yaya;for(const y of YL){const n=Math.round(Math.min(y.L,620)/(y.ic?ic:(y.i<3?ana:yan)));for(let k=0;k<n;k++){const tip=r.sec(yaya),a=ins(tip,{yol:y,s:r.r()*Math.min(y.L,640),yn:r.r()<.5?1:-1,hiz:r.a(.85,1.3),yan:r.s_()*y.w*.33,dur:tip==='testili'?1:tip==='yuklu'?3:0});if(tip==='ihtiyar')a.hiz*=.7;if(r.r()<.09)a.ol*=.66;}}
  // yuklu esekler ve yanlarinda biri
  const DY=YL.filter(y=>!y.ic);if(DY.length)for(const [i,s] of S.esek||[]){const y=DY[i]||DY[0],yn=r.r()<.5?1:-1;hay('esek',{yol:y,s:Math.min(s,y.L-2),yn,hiz:.95,yan:.5});ins('isci',{yol:y,s:Math.min(s,y.L-2)+1.6*yn,yn,hiz:.95,yan:-.7});}
  // kapi nobetcileri
  for(const [p,b] of S.nobet||[]){const a=V(p),c=V(b);ins('muhafiz',{x:a[0],z:a[1],yaw:Math.atan2(c[0]-a[0],c[1]-a[1]),dur:0});}
  // ayakta konusanlar: evlerin onunde; mahallesi olmayan evrede yol boyunda
  const ev=q.evler.slice().sort(()=>r.r()-.5);let n=0;const kume=c=>{const m=r.r()<.55?2:3;for(let k=0;k<m;k++){const f=k/m*6.283+r.s_()*.4,R=.62;ins(r.sec(['erkek','kadin','ortulu','ihtiyar','genc','kadin']),{x:c[0]+Math.sin(f)*R,z:c[1]+Math.cos(f)*R,yaw:f+Math.PI+r.s_()*.3,dur:r.r()<.45?2:0,yavas:1});}n++;};
  for(const h of ev){if(n>=S.sohbet)break;if(h.u>260&&r.r()<.6)continue;const an=r.r()*6.28,d=Math.max(h.l,h.w)*.5+1.7,p=[h.c[0]+Math.cos(an)*d,h.c[1]+Math.sin(an)*d];if(!Y.bos(V(p),1.0,T))continue;kume(V(p));}
  for(let k=0,m=0;k<300&&m<(S.sohbet_ic||0);k++){const y=r.sec(YL.filter(y=>y.ic&&y.P.length>2));if(!y)break;const i=1+Math.floor(r.r()*(y.P.length-2)),b=y.bos[i],s=b[0]>b[1]?1:-1,d=Math.max(...b)-.9;if(d<.5)continue;const a=y.P[i-1],c=y.P[i+1],l=Math.hypot(c[0]-a[0],c[1]-a[1])||1,p=[y.P[i][0]-(c[1]-a[1])/l*s*d,y.P[i][1]+(c[0]-a[0])/l*s*d];if(dolu(...p))continue;kume(p);m++;}
  // tarlada bicenler
  for(let k=0,t=0;k<4000&&t<(S.bicen||0);k++){const x=r.a(130,620)*(r.r()<.7?1:-1),z=r.a(-420,520),c=O.bak(x,z);if(c.tz<.6)continue;const f=O.tarla(x,z);if(f.t>2.5||f.kd<4)continue;t++;const m=2+Math.floor(r.r()*3);for(let j=0;j<m;j++)ins(r.sec(['isci','isci','genc','kadin']),{x:x+j*1.9*Math.cos(f.an)+r.s_()*.4,z:z+j*1.9*Math.sin(f.an)+r.s_()*.4,yaw:f.an+r.s_()*.2,dur:4,yavas:1});}
  // suruler
  for(let k=0,g=0;k<6000&&g<(S.suru||0);k++){const x=r.s_()*900,z=r.s_()*800,d=Math.hypot(x,z);if(d<(S.suru_yakin||170))continue;const c=O.bak(x,z);if(c.su||c.cip>.05||c.eg>.09||c.ir<14)continue;if(yerlesmede(sdk(x,z)))continue;const f=O.tarla(x,z);if(c.tz>.3&&f.t!==5&&f.t!==3)continue;g++;const tip=g%4===3?'okuz':(g%2?'koyun':'keci'),m=tip==='okuz'?5:16+Math.floor(r.r()*10);for(let j=0;j<m;j++){const R=Math.sqrt(r.r())*(tip==='okuz'?11:10),a=r.r()*6.28;hay(tip,{x:x+Math.cos(a)*R,z:z+Math.sin(a)*R,yaw:r.r()*6.28,mera:[x,z,16],bek:r.a(0,14),hiz:r.a(.35,.6)});}ins('genc',{x:x+12,z:z+3,yaw:-1.6,dur:0,yavas:1});if(tip!=='okuz')hay('kopek',{x:x-11,z:z+5,yaw:1,mera:[x,z,17],bek:3,hiz:1.4});}
  // domuzlar mese kiyisinda, alageyikler uzaktaki calilikta
  const cal=(n,R0,R1,esik,f)=>{let g=0;for(let k=0;k<9000&&g<n;k++){const an=r.r()*6.283,d=r.a(R0,R1),x=Math.cos(an)*d,z=Math.sin(an)*d,c=O.bak(x,z);if(c.su||c.cip>.08||c.tz>.25||c.ir<18||c.cal<esik||c.eg>.12)continue;if(yerlesmede(sdk(x,z)))continue;g++;f(x,z,g);}};
  cal(S.domuz||0,175,560,.22,(x,z)=>{for(let j=0;j<7;j++){const R=Math.sqrt(r.r())*7,a=r.r()*6.28;hay('domuz',{x:x+Math.cos(a)*R,z:z+Math.sin(a)*R,yaw:r.r()*6.28,mera:[x,z,9],bek:r.a(0,14),hiz:r.a(.35,.6)});}ins('genc',{x:x+8,z:z-4,yaw:-1.2,dur:0,yavas:1});});
  cal(S.geyik||0,620,1700,.40,(x,z)=>{for(let j=0;j<6;j++){const R=Math.sqrt(r.r())*11,a=r.r()*6.28;hay(j?'geyik':'boynuzlu',{x:x+Math.cos(a)*R,z:z+Math.sin(a)*R,yaw:r.r()*6.28,mera:[x,z,15],bek:r.a(2,20),hiz:r.a(.5,.9),bez2:[1,0,0]});}});
  for(const [p,m] of S.at||[]){const c=V(p);for(let j=0;j<m;j++)hay('at',{x:c[0]+r.s_()*7,z:c[1]+r.s_()*7,yaw:r.r()*6.28,mera:[c[0],c[1],9],bek:r.a(2,15),hiz:.55});}
  for(let k=0;k<(S.kopek||0);k++){const h=ev[k*9%Math.max(1,ev.length)];if(!h)continue;const c=V([h.c[0]+h.l*.5+1.4,h.c[1]+h.w*.5+1]);hay('kopek',{x:c[0],z:c[1],yaw:r.r()*6.28,dur:0,yavas:1});}
  for(const [t,p,b,dr] of S.duran||[]){const c=V(p),f=b*Math.PI/180,u=V([p[0]+Math.cos(f),p[1]+Math.sin(f)]);ins(t,{x:c[0],z:c[1],yaw:Math.atan2(u[0]-c[0],u[1]-c[1]),dur:dr||0,yavas:1});}
  for(const [t,p] of S.ic_hayvan||[]){const c=V(p);hay(t,{x:c[0],z:c[1],yaw:r.r()*6.28,dur:0,yavas:1});}
  return {A,YL};
}
// evlerin ocagi: [x,y,z,buyukluk]
const e3=id=>id==='III'||id==='IV'||id==='V';
export function dumanUret(C,id){const q=C.cevre.al(id),r=new Rast('duman'+(id==='VI'?'':id)),S=[],az=C.arazi;if(!q.yasam)return S;const or=q.yasam.duman??[.48,.055];
  const var_=e=>e.zaman.yapim[0]<=q.yil&&!(e.zaman.son&&q.yil>=e.zaman.son[0]),icte=(P,p)=>{let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++)if((P[i][1]>p[1])!==(P[j][1]>p[1])&&p[0]<(P[j][0]-P[i][0])*(p[1]-P[i][1])/(P[j][1]-P[i][1])+P[i][0])c=!c;return c;};
  // Troya III-V: duman ocaklarin ve firinlarin tam ustunden cikar (yerleri kayitta)
  if(e3(id))for(const e of C.v.yapilar){if(e.evre!=='III–V'||e.tur!=='esyalar'||!var_(e))continue;for(const x of e.esyalar){if((x[0]!=='ocak'&&x[0]!=='firin')||r.r()>.8)continue;const c=V([x[1],x[2]]);let y=az.yukseklik(c[0],c[1])+1.3;for(const h of C.v.yapilar)if(h.evre==='III–V'&&h.odalar&&var_(h))for(const o of h.odalar)if(!o.acik&&icte(o.p,[x[1],x[2]]))y=h.taban+(h.olcu.yukseklik?.d||2.6)+(o.dh||0)+.7;S.push([c[0],y,c[1],r.a(.55,1.0)]);}}
  for(const e of C.v.yapilar){if(!['ev','ev_basit','kulube'].includes(e.tur)||!var_(e))continue;if(e.odalar&&(e.evre==='I'||e.evre==='III–V')){for(const o of e.odalar){if(o.acik||r.r()>(e.evre==='I'?or[0]*1.1:.16))continue;const m=V(o.p.reduce((a,p)=>[a[0]+p[0]/o.p.length,a[1]+p[1]/o.p.length],[0,0]));S.push([m[0]+r.s_()*2,e.taban+(e.olcu.yukseklik?.d||3)+(o.dh||0)+.7,m[1]+r.s_()*1.2,r.a(.6,1.1)]);}continue;}if(r.r()>or[0])continue;const P=e.cati||(e.dik?[e.dik.c]:null);if(!P)continue;const m=V(P.reduce((a,p)=>[a[0]+p[0]/P.length,a[1]+p[1]/P.length],[0,0])),tb=typeof e.taban==='number'?e.taban:az.yukseklik(m[0],m[1]);S.push([m[0]+r.s_()*2,tb+(e.olcu.yukseklik?.d||3)+.75,m[1]+r.s_()*2,r.a(.6,1.15)]);}
  // kurban ates ve ev ocagi: sunaklar, solen cemberleri, yapi adalari
  for(const e of C.v.yapilar){if(!var_(e))continue;if(e.tur==='sunak_b'){const m=V(e.kose.reduce((a,p)=>[a[0]+p[0]/4,a[1]+p[1]/4],[0,0]));S.push([m[0],e.taban+(e.olcu.podyum?.d||1)+(e.olcu.masa?.d||1)+.5,m[1],e.kucuk?.55:1.25]);}else if(e.tur==='cemberler'&&e.daireler.length>4)e.daireler.forEach((d,i)=>{if(i%6!==1)return;const c=V(d);S.push([c[0],az.yukseklik(c[0],c[1])+.35,c[1],.62]);});else if(e.tur==='insula'){for(const h of adaPlani(e)){if(h.bos||r.r()>.075)continue;const t=h.Ls-h.dn*.5,w=[h.o[0]+h.u[0]*t+h.v[0]*h.Ld*.6,h.o[1]+h.u[1]*t+h.v[1]*h.Ld*.6];S.push([w[0],az.yukseklik(...h.orta)+(h.kat2?6.7:4.2)+1.6,w[1],r.a(.5,.95)]);}}}
  for(const h of q.evler){if(r.r()>or[1])continue;const c=V(h.c);S.push([c[0]+r.s_(),az.yukseklik(c[0],c[1])+h.h+.9,c[1]+r.s_(),r.a(.5,1.1)]);}
  return S;}
