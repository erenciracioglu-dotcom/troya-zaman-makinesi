// Asagi sehir icin kural tabanli yerlesim (hayali): evler once yol boylarina, sonra aralara; bilinen yapilara ve hendege degmez.
import {Rast} from './yigin.js';
import {yer,sdk} from '../veri.js';
const uz=(a,b)=>Math.hypot(b[0]-a[0],b[1]-a[1]);
export function pd(p,a,b){const dx=b[0]-a[0],dy=b[1]-a[1],t=Math.min(1,Math.max(0,((p[0]-a[0])*dx+(p[1]-a[1])*dy)/(dx*dx+dy*dy||1)));return Math.hypot(p[0]-a[0]-dx*t,p[1]-a[1]-dy*t);}
export const icte=(P,p)=>{let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++)if((P[i][1]>p[1])!==(P[j][1]>p[1])&&p[0]<(P[j][0]-P[i][0])*(p[1]-P[i][1])/(P[j][1]-P[i][1])+P[i][0])c=!c;return c;};
const cevre=(P,p)=>{let m=1e9;for(let i=0;i<P.length;i++)m=Math.min(m,pd(p,P[i],P[(i+1)%P.length]));return icte(P,p)?-m:m;};
// mahalle evleri birer ikiser kurulur: her ev konumuna gore MAH_K kumeden birine duser. Kayit cesitleri yapilar.js: varyantKur
export const MAH_K=14,evKume=h=>((Math.round(h.c[0]*7)*31+Math.round(h.c[1]*11)*17)>>>0)%MAH_K;
export const evKayit=(e,h)=>{const kl=h.kalir&&e._kal;return e._var?e._var[(kl?MAH_K:0)+evKume(h)]:kl?e._kal:e;};
export const kose=(h,m=0)=>{const a=h.a*Math.PI/180,c=Math.cos(a),s=Math.sin(a),l=h.l/2+m,w=h.w/2+m;return [[l,w],[-l,w],[-l,-w],[l,-w]].map(([x,y])=>[h.c[0]+c*x-s*y,h.c[1]+s*x+c*y]);};
function cakis(A,B){for(const P of[A,B])for(let i=0;i<4;i++){const a=P[i],b=P[(i+1)%4],n=[-(b[1]-a[1]),b[0]-a[0]];let a0=1e9,a1=-1e9,b0=1e9,b1=-1e9;for(const p of A){const d=p[0]*n[0]+p[1]*n[1];a0=Math.min(a0,d);a1=Math.max(a1,d);}for(const p of B){const d=p[0]*n[0]+p[1]*n[1];b0=Math.min(b0,d);b1=Math.max(b1,d);}if(a1<b0||b1<a0)return false;}return true;}
export function kalePoli(L){const g=id=>L.find(e=>e.id==='VI.sur.'+id).hat.n;return [...g('bati'),...g('guneybati'),...g('guneydogu'),...g('dogu'),...g('dogukuzey'),...g('kuzey'),...g('kuzeybati')];}
export class Yerlesim{
  constructor(L,arazi,evreler=[]){this.L=L;this.arazi=arazi;this.E=evreler;this.on=new Map();this.T={};}
  // bir donemin yerlesim takimi: sinir, yollar, hendekler, bilinen yapilar ve simdiye dek yerlestirilenler
  takim(ad){if(this.T[ad])return this.T[ad];const L=this.L,q={ad,dolu:[],evler:[],avlular:[],bostanlar:[],kale:this.E.find(e=>e.id===ad)?.cevre?.kale?.flatMap(k=>typeof k==='string'?L.find(e=>e.id===k).hat.n:[k])||kalePoli(L),yol:[],hendek:L.filter(e=>e.evre===ad&&e.tur==='hendek').map(e=>e.hat.n),bilinen:L.filter(e=>(e.takim||e.evre)===ad&&/\.asagi/.test(e.id)).map(e=>e.cati||e.duvarlar.flatMap(d=>[d.a,d.b]))};for(const e of L)if(e.tur==='yol'&&(e.takim||e.evre)===ad&&/dis/.test(e.id))for(const y of e.yollar)q.yol.push(y);return this.T[ad]=q;}
  sec(ad){const q=this.takim(ad);for(const k of['dolu','evler','avlular','bostanlar','kale','yol','hendek','bilinen'])this[k]=q[k];return q;}
  // dunya noktasinin cevresi bos mu (avlu esyasi icin)
  bos(w,m,T=this){const p=sdk(w[0],w[1]);for(const h of T.dolu)if(Math.abs(h.c[0]-p[0])<16&&Math.abs(h.c[1]-p[1])<16&&icte(kose(h,m),p))return false;for(const y of T.yol)for(let i=0;i<y.n.length-1;i++)if(pd(p,y.n[i],y.n[i+1])<y.w/2+m)return false;const u=cevre(T.kale,p);if(u<3+m&&u>-3)return false;return true;}
  yakinYol(p){let m=1e9,b=null;for(const y of this.yol)for(let i=0;i<y.n.length-1;i++){const d=pd(p,y.n[i],y.n[i+1])-y.w/2;if(d<m){m=d;b=[y.n[i],y.n[i+1]];}}return {d:m,a:b?Math.atan2(b[1][1]-b[0][1],b[1][0]-b[0][0])*180/Math.PI:0};}
  uygun(h,e,pay){const p=h.c;if(!icte(e.alan,p))return false;const u=cevre(this.kale,p);if(u<14+Math.max(h.l,h.w)*.5||u>e.uzak[1]||(p[0]>9372&&p[1]>10640&&u<24))return false;const K=kose(h),K2=kose(h,pay);for(const q of K){if(!icte(e.alan,q))return false;for(const y of this.yol)for(let i=0;i<y.n.length-1;i++)if(pd(q,y.n[i],y.n[i+1])<y.w/2+.3)return false;}
    for(const H of this.hendek)for(let i=0;i<H.length-1;i++)if(pd(p,H[i],H[i+1])<9+h.l/2)return false;for(const B of this.bilinen)for(const q of B)if(uz(q,p)<h.l/2+6)return false;if(uz(p,[9080,10531])<16)return false;for(const o of this.dolu){if(uz(o.c,p)>(o.l+h.l+o.w+h.w)*.5+3)continue;if(cakis(K2,kose(o,pay)))return false;}
    const z=K.map(q=>{const w=yer(q[0],q[1]);return this.arazi.yukseklik(w[0],w[1]);});if(Math.max(...z)-Math.min(...z)>1.7)return false;if(e.evre==='II'&&Math.max(this.yukselis(h,'II','IIa'),this.yukselis(h,'II','IIb'))>.5)return false;h.u=u;return true;}
  // evin altindaki zemin iki evre arasinda en cok ne kadar yukseliyor
  yukselis(h,a,b){const A=this.arazi,ka=A.katman?.indexOf(a)??-1,kb=A.katman?.indexOf(b)??-1;if(ka<0||kb<0)return 0;let m=0;for(const q of [h.c,...kose(h)]){const w=yer(q[0],q[1]);if(Math.max(Math.abs(w[0]),Math.abs(w[1]))>186)continue;m=Math.max(m,A.cekirdek(w[0],w[1],kb)-A.cekirdek(w[0],w[1],ka));}return m;}
  bul(e){
    this.sec(e.takim||e.evre);if(this.on.has(e.id))return this.on.get(e.id);const r=new Rast('yerlesim'+e.tohum),N=e.olcu.sayi.d,S=[];const yap=(c,a)=>{const b=r.r();const l=b<.12?r.a(11,14.5):r.a(6.2,10.5),w=b<.12?r.a(6.5,8):r.a(4.6,6.6);return {c,a,l,w};};
    // yol boylari
    const adim=[];for(const y of this.yol)for(let i=0;i<y.n.length-1;i++){const a=y.n[i],b=y.n[i+1],L=uz(a,b),d=[(b[0]-a[0])/L,(b[1]-a[1])/L];for(let s=r.a(0,5);s<L;s+=r.a(7.5,12))for(const k of[-1,1])adim.push({p:[a[0]+d[0]*s,a[1]+d[1]*s],n:[-d[1]*k,d[0]*k],a:Math.atan2(d[1],d[0])*180/Math.PI,w:y.w});}
    const sirala=c=>cevre(this.kale,c);for(const q of adim)q.u=sirala(q.p);adim.sort((a,b)=>a.u-b.u);const dar=e.uzak[1]<400;
    for(const q of adim){if(S.length>=N*(dar?.6:.42))break;if(!dar&&r.r()<Math.min(.55,q.u/900))continue;const h=yap([0,0],q.a+r.s_()*3+(r.r()<.35?90:0));const der=Math.abs(((h.a-q.a)%180+180)%180-90)<45?h.l:h.w;const o=q.w/2+der/2+r.a(.9,2.4);h.c=[q.p[0]+q.n[0]*o,q.p[1]+q.n[1]*o];if(this.uygun(h,e,.45)){S.push(h);this.dolu.push(h);}}
    const x0=Math.min(...e.alan.map(p=>p[0])),x1=Math.max(...e.alan.map(p=>p[0])),y0=Math.min(...e.alan.map(p=>p[1])),y1=Math.max(...e.alan.map(p=>p[1]));
    for(let k=0;k<60000&&S.length<N;k++){const c=[r.a(x0,x1),r.a(y0,y1)];if(dar){const u=sirala(c);if(u<8||u>30+k*.006)continue;}else{const u=sirala(c);if(u<0||r.r()<Math.min(.5,u/1000))continue;}const y=this.yakinYol(c);if(y.d>70&&r.r()<.6)continue;const h=yap(c,y.a+r.s_()*9+(r.r()<.5?90:0));if(this.uygun(h,e,.75)){S.push(h);this.dolu.push(h);}}
    for(const h of S){h.kat=e.katli===0?1:h.l>10.5&&r.r()<.6?2:(r.r()<.05?2:1);h.h=h.kat>1?r.a(4.7,5.5):r.a(2.65,3.2);h.k=e.id;this.evler.push(h);}if(e.kalan){const q=new Rast('kalan'+e.tohum);for(const h of S)h.kalir=q.r()<e.kalan.oran.d&&this.yukselis(h,e.takim||e.evre,'VIIa')<.45;/* zemini belirgin yukselen yerde eski ev ayakta kalmaz, topragin altinda kalirdi */}this.on.set(e.id,S);this.tamamla(e,S);return S;
  }
  // bir dikdortgen bos mu: yol, hendek, sur, bilinen yapi ve baska dikdortgenlere degmiyor
  serbest(h,e,pay,haric){
    const K=kose(h),p=h.c,O=K.map((q,i)=>[(q[0]+K[(i+1)%4][0])/2,(q[1]+K[(i+1)%4][1])/2]),N=[...K,...O,p];for(const q of N)if(!icte(e.alan,q))return false;const u=cevre(this.kale,p);if(u<9+Math.max(h.l,h.w)*.5||(p[0]>9372&&p[1]>10640&&u<26))return false;
    for(const q of N){for(const y of this.yol)for(let i=0;i<y.n.length-1;i++)if(pd(q,y.n[i],y.n[i+1])<y.w/2+.25)return false;for(const H of this.hendek)for(let i=0;i<H.length-1;i++)if(pd(q,H[i],H[i+1])<6)return false;}
    for(const B of this.bilinen)for(const q of B)if(uz(q,p)<Math.max(h.l,h.w)/2+4.5)return false;const K2=kose(h,pay);for(const o of this.dolu){if(o===haric||uz(o.c,p)>(o.l+h.l+o.w+h.w)*.5+3)continue;if(cakis(K2,kose(o)))return false;}
    const z=K.map(q=>{const w=yer(q[0],q[1]);return this.arazi.yukseklik(w[0],w[1]);});return Math.max(...z)-Math.min(...z)<1.9;}
  // evin i. kenarina bitisik dikdortgen (0: -w, 1: +l, 2: +w, 3: -l yonu); gen: genislik, der: derinlik, kay: kenar boyunca kayma
  bitisik(h,i,gen,der,kay){const a=h.a*Math.PI/180,X=[Math.cos(a),Math.sin(a)],W=[-Math.sin(a),Math.cos(a)],[p,q]=[[0,-1],[1,0],[0,1],[-1,0]][i],uzun=i%2===0,o=(uzun?h.w:h.l)/2+der/2;const c=[h.c[0]+(X[0]*p+W[0]*q)*o+(uzun?X[0]:W[0])*kay,h.c[1]+(X[1]*p+W[1]*q)*o+(uzun?X[1]:W[1])*kay];return {c,a:h.a,l:uzun?gen:der,w:uzun?der:gen};}
  // kapi yonu, avlu, ek yapi ve bostanlar: evler yerlestikten sonra kalan bosluklara
  tamamla(e,S){
    const r=new Rast('avlu'+e.tohum),genis=e.uzak[1]>400;
    for(const h of S){const a=h.a*Math.PI/180,Yn=[[Math.sin(a),-Math.cos(a)],[Math.cos(a),Math.sin(a)],[-Math.sin(a),Math.cos(a)],[-Math.cos(a),-Math.sin(a)]];let b=null;
      for(let i=0;i<4;i++){const boy=i%2?h.w:h.l;let der=0;for(const d of[2.2,3.6,5.2,6.8]){if(!this.serbest(this.bitisik(h,i,boy-.4,d,0),e,.25,h))break;der=d;}const p=der*.42-Yn[i][1]*.9+(i%2?-.7:.5)+r.r()*1.3;if(!b||p>b.p)b={p,i,der,boy};}
      h.kapi=b.i;if(b.der>=3.6&&r.r()<.74){for(let k=0;k<7;k++){const ekl=k<4?r.a(0,3.6):0,der=Math.min(b.der,6.8)*r.a(.72,1)-k*.25,kay=(r.r()<.5?-1:1)*ekl/2,A=this.bitisik(h,b.i,b.boy+ekl,der,kay);if(!this.serbest(A,e,.4,h))continue;Object.assign(A,{avlu:1,i:b.i,ekl,kay,boy:b.boy,der,stil:r.r()<.56?0:r.r()<.55?1:2,yuk:r.a(1.25,1.95),ev:h,kapiY:r.r()<.66?2:(r.r()<.5?1:3),u:h.u});h.avlu=A;this.dolu.push(A);this.avlular.push(A);break;}}}
    for(const h of S){if(r.r()>.44)continue;for(let k=0;k<6;k++){const i=Math.floor(r.r()*4);if(i===h.kapi)continue;const boy=i%2?h.w:h.l,gen=Math.min(boy-.5,r.a(2.7,4.4)),der=r.a(2.3,3.4),kay=(r.r()<.5?-1:1)*(boy-gen)/2,A=this.bitisik(h,i,gen,der,kay);if(!this.serbest(A,e,.3,h))continue;Object.assign(A,{ek:1,i,gen,der,acik:r.r()<.42,yuk:r.a(2.0,2.4)});h.ekY=A;this.dolu.push(A);break;}}
    if(!genis)return;const x=e.alan.map(p=>p[0]),y=e.alan.map(p=>p[1]),x0=Math.min(...x),x1=Math.max(...x),y0=Math.min(...y),y1=Math.max(...y),B=[];
    for(let k=0;k<9000&&B.length<120;k++){const c=[r.a(x0,x1),r.a(y0,y1)];if(cevre(this.kale,c)<26)continue;const q=this.yakinYol(c),b={c,a:q.a+r.s_()*8,l:r.a(5.5,12),w:r.a(4,8.5)};if(!this.serbest(b,e,.9))continue;Object.assign(b,{bostan:1,k:e.id,cit:r.r()<.6?1:0,ek:Math.floor(r.r()*4),tohum:r.r()});this.dolu.push(b);B.push(b);}
    e._bostan=B;this.bostanlar.push(...B);
  }
}
