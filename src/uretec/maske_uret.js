// Zemin maskesi: yol, ev, avlu ve sur cizgilerini veri dosyasindan islemcide boyar (arka plandaki isci cagirir).
// r: ciplak/cignenmis toprak, g: tas doseme, b: tarla yasagi. C haritasi 384 m, O haritasi 2560 m kenarli.
import {yer} from '../veri.js';
import {kose} from './yerlesim.js';
export const MN=1024;
const V=p=>yer(p[0],p[1]);
const ERF=(()=>{const n=640,t=new Float32Array(n+2);let s=0;for(let i=1;i<n+2;i++){const x=(i-.5)/200;s+=Math.exp(-x*x)/200;t[i]=s*1.1283792;}return t;})(),erf=x=>{const a=x<0?-x:x,q=a*200;if(q>=640)return x<0?-1:1;const i=q|0,v=ERF[i]+(ERF[i+1]-ERF[i])*(q-i);return x<0?-v:v;};
// Catmull-Rom ile yumusatilmis yol
export function yumusat(P,adim){const o=[];for(let i=0;i<P.length-1;i++){const a=P[Math.max(0,i-1)],b=P[i],c=P[i+1],d=P[Math.min(P.length-1,i+2)],n=Math.max(1,Math.ceil(Math.hypot(c[0]-b[0],c[1]-b[1])/adim));for(let k=0;k<n;k++){const t=k/n,t2=t*t,t3=t2*t;o.push([0,1].map(q=>.5*((2*b[q])+(-a[q]+c[q])*t+(2*a[q]-5*b[q]+4*c[q]-d[q])*t2+(-a[q]+3*b[q]-3*c[q]+d[q])*t3)));}}o.push(P[P.length-1]);return o;}
class Harita{
  constructor(boy){this.boy=boy;this.s=MN/boy;this.d=new Uint8Array(MN*MN*4);}
  // yumusak kenarli cokgen: b yumusaklik (m)
  poli(A,deger,kanal,b){const P=A.map(V),n=P.length,s=this.s,h=this.boy/2,r=b*2.6,B=1/(1.41421*b),ad=Math.max(1,Math.min(16,Math.floor(b*s*.55)));let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(const p of P){x0=Math.min(x0,p[0]);x1=Math.max(x1,p[0]);z0=Math.min(z0,p[1]);z1=Math.max(z1,p[1]);}
    const i0=Math.max(0,Math.floor((x0-r+h)*s)),i1=Math.min(MN-1,Math.ceil((x1+r+h)*s)),j0=Math.max(0,Math.floor((z0-r+h)*s)),j1=Math.min(MN-1,Math.ceil((z1+r+h)*s));if(i1<i0||j1<j0)return;
    const f=(i,j)=>{const x=(i+.5)/s-h,z=(j+.5)/s-h;let m=1e18,ic=false;for(let k=0,l=n-1;k<n;l=k++){const a=P[l],c=P[k],dx=c[0]-a[0],dz=c[1]-a[1],px=x-a[0],pz=z-a[1];let t=(px*dx+pz*dz)/(dx*dx+dz*dz||1);t=t<0?0:t>1?1:t;const ex=px-dx*t,ez=pz-dz*t,q=ex*ex+ez*ez;if(q<m)m=q;if((c[1]>z)!==(a[1]>z)&&x<(a[0]-c[0])*(z-c[1])/(a[1]-c[1])+c[0])ic=!ic;}const d=Math.sqrt(m);return .5+.5*erf((ic?d:-d)*B);};this.doldur(i0,i1,j0,j1,ad,f,deger,kanal);}
  hat(A,w,deger,kanal,b){const P=A.map(V),s=this.s,h=this.boy/2;w=Math.max(1.1/s,w)/2;const r=w+b*2.6,B=1/(1.41421*b);for(let k=0;k<P.length-1;k++){const a=P[k],c=P[k+1],dx=c[0]-a[0],dz=c[1]-a[1],L=dx*dx+dz*dz||1;const i0=Math.max(0,Math.floor((Math.min(a[0],c[0])-r+h)*s)),i1=Math.min(MN-1,Math.ceil((Math.max(a[0],c[0])+r+h)*s)),j0=Math.max(0,Math.floor((Math.min(a[1],c[1])-r+h)*s)),j1=Math.min(MN-1,Math.ceil((Math.max(a[1],c[1])+r+h)*s));if(i1<i0||j1<j0)continue;
      this.doldur(i0,i1,j0,j1,Math.max(1,Math.min(8,Math.floor(b*s*.5))),(i,j)=>{const px=(i+.5)/s-h-a[0],pz=(j+.5)/s-h-a[1];let t=(px*dx+pz*dz)/L;t=t<0?0:t>1?1:t;const d=Math.hypot(px-dx*t,pz-dz*t);return d>r?0:.5*(erf((w+d)*B)+erf((w-d)*B));},deger,kanal);}}
  doldur(i0,i1,j0,j1,ad,f,deger,kanal){const D=this.d;if(ad<2){for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const v=f(i,j)*deger,o=(j*MN+i)*4+kanal;if(v>D[o])D[o]=v;}return;}
    const nx=Math.ceil((i1-i0)/ad)+1,ny=Math.ceil((j1-j0)/ad)+1,G=new Float32Array(nx*ny);for(let y=0;y<ny;y++)for(let x=0;x<nx;x++)G[y*nx+x]=f(i0+x*ad,j0+y*ad)*deger;for(let j=j0;j<=j1;j++){const gy=(j-j0)/ad,y=Math.min(ny-2,gy|0),v=gy-y;for(let i=i0;i<=i1;i++){const gx=(i-i0)/ad,x=Math.min(nx-2,gx|0),u=gx-x,q=y*nx+x;const w=ny<2||nx<2?G[0]:(G[q]*(1-u)+G[q+1]*u)*(1-v)+(G[q+nx]*(1-u)+G[q+nx+1]*u)*v,o=(j*MN+i)*4+kanal;if(w>D[o])D[o]=w;}}}
}
// bugunku oren yeri ve kazi yillari. r ciplak toprak ve patika, g cakil, b tarla yasagi, a asfalt. Cizgiler haritadan (veri/osm_bugun.json), kazi alanlari kayitlardan
function maskeBugun(cevre,q){const v=cevre.v,O=v.osm,g=q.bugun,cik={},kap=A=>[...A,A[0]],bg=g.asama==='bugun',KZ=v.yapilar.filter(e=>e.tur==='kazi_alani'&&e.kat.includes(g.asama));
  for(const [ad,boy] of[['C',384],['O',2560]]){const H=new Harita(boy);H.poli(g.yasak,255,2,9);H.hat(kap(g.yasak),14,255,2,6);
    if(!bg){for(const e of KZ){H.poli(e.alan,235,0,1.1);H.hat(kap(e.alan),3.4,170,0,1.6);}for(const y of g.patika||[])H.hat(yumusat(y.n,4),y.w,y.d??215,0,.8);for(const p of g.ciplak||[])H.poli(p.p,p.d??200,0,p.b??2);}
    else{for(const p of g.ciplak||[]){H.poli(p.p,p.d??230,0,p.b??1);if(p.g)H.poli(p.p,p.g,1,p.b??1);}
      for(const w of O.yol){const ah=w.t==='ahsap'||w.ahsap,A=w.n;H.hat(A,ah?1.9:2.5,ah?235:250,0,ah?.35:.55);if(!ah)H.hat(A,2.5,w.t==='tas'?96:74,1,.5);H.hat(A,7,255,2,2);}
      for(const s of O.sokak){const as=s.t!=='toprak';H.hat(s.n,s.w+(as?2.6:.4),as?205:235,0,as?.9:.8);if(as)H.hat(s.n,s.w,255,3,.35);H.hat(s.n,s.w+7,255,2,2.4);}
      for(const b of O.bina){const h={c:[b[0],b[1]],l:b[2],w:b[3],a:b[4]};if(Math.hypot(b[0]-9300,b[1]-10700)>1500)continue;H.poli(kose(h,1.6),190,0,1.4);H.poli(kose(h,7),105,0,3);H.poli(kose(h,9),255,2,5);}for(const P of g.asfalt||[]){H.poli(P,235,0,.8);H.poli(P,255,3,.35);H.poli(P,255,2,3);}if(g.muze_kapsam){H.poli(g.muze_kapsam,118,0,2.2);H.poli(g.muze_kapsam,255,2,4);}}
    cik[ad]=H.d;}
  return cik;}
export function maskeUret(cevre,id,asagi){
  const q=cevre.al(id),L=cevre.v.yapilar,cik={};if(!id)return null;if(q.bugun)return maskeBugun(cevre,q);const kap=A=>[...A,A[0]];
  for(const [ad,boy] of[['C',384],['O',2560]]){const H=new Harita(boy),kale=q.kale,al=asagi==='genis'||!q.mahalleler.some(m=>m.gorus)?q.alan:null;
    // b: tarla yasagi (yerlesme ve cevresi)
    if(q.alan){H.poli(q.alan,255,2,14);H.hat(q.alan,30,255,2,14);}if(kale){H.hat(kale,46,255,2,14);H.poli(kale,255,2,14);}for(const e of q.mezar){H.poli(e.alan,255,2,14);H.hat(kap(e.alan),26,255,2,14);}for(const y of q.yollar)H.hat(y.n,y.w+5,235,2,2.6);
    // r: ciplak toprak
    if(kale&&q.seyrek){H.poli(kale,q.seyrek[0],0,5);H.hat(kap(kale),q.seyrek[1],q.seyrek[2],0,4);for(const h of q.evDibi){const P=h.P||kose(h,.9);H.poli(P,205,0,1.1);H.hat(kap(P),h.P?6:3.4,190,0,1.2);}}else if(kale){H.poli(kale,214,0,2.4);H.hat(kap(kale),17,150,0,2.4);}if(al)H.poli(al,58,0,18);else if(kale&&q.mahalleler.length)H.hat(kap(kale),96,84,0,16);
    const kd=new Map(L.filter(e=>e.tur==='mahalle').map(e=>[e.id,e]));for(const h of q.evler){const e=kd.get(h.k);if(e.gorus&&e.gorus!==asagi)continue;H.poli(kose(h,1.7),168,0,1.5);if(h.avlu)H.poli(kose(h.avlu,.3),214,0,1.5);if(h.ekY)H.poli(kose(h.ekY,.8),190,0,1.5);}for(const b of q.bostanlar){const e=kd.get(b.k);if(!e.gorus||e.gorus===asagi)H.poli(kose(b,.2),150,0,1.5);}for(const e of q.bilinen){H.poli(e.cati,200,0,1.5);H.hat(kap(e.cati),7,176,0,1.5);}
    for(const y of q.yollar){if(y.dis&&asagi==='dar'&&y.i>5)continue;const A=yumusat(y.n,y.dis?8:3),w=y.w*(y.dis?.86:1);H.hat(A,w,240,0,.75);if(y.e.tas)H.hat(A,w,230*y.e.tas,1,.75);}
    // yunan-roma kenti: evlerin altı, tiyatro, meclis ve tapınak alanı çıplak ya da taş döşelidir
    for(const e of q.kent||[]){if(e.tur==='insula'||e.tur==='konak'){H.poli(e.kose,226,0,1.2);H.hat(kap(e.kose),3.2,170,0,1.2);}else if(e.tur==='yikik_ada')H.poli(e.kose,92,0,2.4);else if(e.tur==='tiyatro_b'||e.tur==='odeon'){const R=e.olcu.yaricap.d+2.4,P=[];for(let i=0;i<40;i++)P.push([e.merkez[0]+Math.cos(i/40*6.2832)*R,e.merkez[1]+Math.sin(i/40*6.2832)*R]);H.poli(P,255,0,1);H.poli(P,255,2,4);}else if(e.harap&&e.kose)H.poli(e.kose,150,0,2);else if(e.kose){H.poli(e.kose,255,0,1);H.hat(kap(e.kose),4.5,190,0,1.6);}else if(e.on){if(e.hat.n.length>3)H.poli(e.hat.n,132,0,1.2);for(let i=0;i<e.on.n.length-1;i++)H.hat([e.on.n[i],e.on.n[i+1]],7,200,0,1.6);}}
    for(const e of q.doseme){H.poli(e.alan,255,0,.75);H.hat(kap(e.alan),1.6,255,0,.75);}for(const e of q.zeminler||[]){H.poli(e.alan,255,0,.7);if(e.tas)H.poli(e.alan,235*e.tas,1,.7);}cik[ad]=H.d;}
  return cik;
}
