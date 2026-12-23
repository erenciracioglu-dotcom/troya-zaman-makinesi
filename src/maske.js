// Zemin maskeleri ve gurultu dokusu. Yol, ev ve sur cizgileri veri dosyasindan tuvale cizilir.
import * as T from '../varlik/kutuphane/three.module.js';
import {yumusat,MN} from './uretec/maske_uret.js';
import {buyukParsel} from './cevre.js';
export function gurultuDoku(){
  const N=512;let s=12345;const R=()=>{s=Math.imul(s^s>>>15,s|1);s^=s+Math.imul(s^s>>>7,s|61);return((s^s>>>14)>>>0)/4294967296;};const kat=(m)=>{const t=new Float32Array(m*m);for(let i=0;i<t.length;i++)t[i]=R();return t;};
  const ekle=(o,k,m,a)=>{const t=kat(m),q=m/N;for(let y=0;y<N;y++){const fy=y*q,j=fy|0,v=fy-j,V=v*v*(3-2*v),j0=j%m*m,j1=(j+1)%m*m;for(let x=0;x<N;x++){const fx=x*q,i=fx|0,u=fx-i,U=u*u*(3-2*u),i0=i%m,i1=(i+1)%m;const p=t[j0+i0]+(t[j0+i1]-t[j0+i0])*U,r=t[j1+i0]+(t[j1+i1]-t[j1+i0])*U;o[(y*N+x)*4+k]+=a*(p+(r-p)*V);}}};
  const o=new Float32Array(N*N*4);const fbm=(k,b)=>{let a=.5,t=0;for(let i=0;i<5&&b<<i<=256;i++){ekle(o,k,b<<i,a);t+=a;a*=.5;}for(let i=k;i<o.length;i+=4)o[i]/=t;};fbm(0,8);fbm(1,8);ekle(o,2,32,1);fbm(3,16);
  const h=new Uint16Array(o.length);for(let i=0;i<o.length;i++)h[i]=T.DataUtils.toHalfFloat(o[i]);const d=new T.DataTexture(h,N,N,T.RGBAFormat,T.HalfFloatType);d.wrapS=d.wrapT=T.RepeatWrapping;d.minFilter=T.LinearMipmapLinearFilter;d.magFilter=T.LinearFilter;d.generateMipmaps=true;d.needsUpdate=true;d.userData={o,N};return d;
}
// menderes: yatak duzgun bir cizgi olmasin diye yana salinir. Dalga boyu ve genlik yatak genisligine baglidir; uclarda sifirlanir
function menderes(n,yari){const la=26*yari,A=yari*(yari>10?4:3.6),P=yumusat(n,Math.min(30,la/10)),S=[0];for(let i=1;i<P.length;i++)S.push(S[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));const T_=S[S.length-1],w=2*Math.PI/la,ss=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x);};
  return P.map((p,i)=>{const a=P[Math.max(0,i-1)],b=P[Math.min(P.length-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,q=S[i]*w,f=q+1.1*Math.sin(q/3.7+1.3)+.7*Math.sin(q/2.3+4.1),d=A*(.62+.38*Math.sin(q/5.1+.7))*(Math.sin(f)+.22*Math.sin(2.1*f+.8))*ss(S[i]/260)*ss((T_-S[i])/260);return [p[0]-(b[1]-a[1])/l*d,p[1]+(b[0]-a[0])/l*d];});}
export function irmakDoku(doga,kiyi){ // rg: isaretli/mutlak uzaklik, b: yari genislik
  const N=896,B=kiyi.boy,X0=kiyi.x-B/2,Z0=-kiyi.y-B/2,s=B/N;const sd=new Float32Array(N*N).fill(9999),bd=new Float32Array(N*N).fill(9999),w=new Float32Array(N*N);
  for(const r of doga.irmaklar){const P=menderes(r.n,r.yari);r.yol=P;for(let i=0;i<P.length-1;i++){const a=P[i],b=P[i+1],dx=b[0]-a[0],dz=b[1]-a[1],L=dx*dx+dz*dz,U=260;const i0=Math.max(0,Math.floor((Math.min(a[0],b[0])-U-X0)/s)),i1=Math.min(N-1,Math.ceil((Math.max(a[0],b[0])+U-X0)/s)),j0=Math.max(0,Math.floor((Math.min(a[1],b[1])-U-Z0)/s)),j1=Math.min(N-1,Math.ceil((Math.max(a[1],b[1])+U-Z0)/s));
    for(let j=j0;j<=j1;j++)for(let k=i0;k<=i1;k++){const x=X0+(k+.5)*s-a[0],z=Z0+(j+.5)*s-a[1],t=Math.min(1,Math.max(0,(x*dx+z*dz)/L)),ex=x-dx*t,ez=z-dz*t,d=Math.hypot(ex,ez),q=j*N+k;if(d-r.yari<bd[q]-w[q]){bd[q]=d;w[q]=r.yari;sd[q]=(dx*ez-dz*ex)>0?d:-d;}}}}
  const h=new Uint16Array(N*N*4);for(let i=0;i<N*N;i++){h[i*4]=T.DataUtils.toHalfFloat(sd[i]);h[i*4+1]=T.DataUtils.toHalfFloat(bd[i]);h[i*4+2]=T.DataUtils.toHalfFloat(w[i]);h[i*4+3]=15360;}
  const d=new T.DataTexture(h,N,N,T.RGBAFormat,T.HalfFloatType);d.minFilter=d.magFilter=T.LinearFilter;d.wrapS=d.wrapT=T.ClampToEdgeWrapping;d.needsUpdate=true;d.userData={sd,bd,w,N,B,X0,Z0};return d;
}
// evrelerin maskeleri: isciden gelir, ekran kartina yuklenir; ayni anda en cok birkac evre tutulur
export class Maskeler{
  constructor(arazi,cevre,sinir){this.arazi=arazi;this.cevre=cevre;this.sinir=sinir;this.depo=new Map();this.say=0;const d=new T.DataTexture(new Uint8Array(4),1,1,T.RGBAFormat);d.needsUpdate=true;this.bos={id:'',tC:d,tO:d,C:null,O:null};const U=arazi.u;U.uMaskeC.value=U.uMaskeO.value=U.uMaskeC2.value=U.uMaskeO2.value=d;arazi.maske=this.bos;}
  koy(id,m){const dk=a=>{const t=new T.DataTexture(a,MN,MN,T.RGBAFormat);t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.wrapS=t.wrapT=T.ClampToEdgeWrapping;t.generateMipmaps=true;t.needsUpdate=true;return t;};this.at(id);const q={id,tC:dk(m.C),tO:dk(m.O),C:m.C,O:m.O,son:++this.say,sira:++this.say};this.depo.set(id,q);while(this.depo.size>this.sinir){let k=null,en=1e18;for(const [i,x] of this.depo)if(x.son<en&&i!==id){en=x.son;k=i;}if(k===null)break;this.at(k);}return q;}
  at(id){const q=this.depo.get(id);if(q){q.tC.dispose();q.tO.dispose();this.depo.delete(id);}}
  temizle(){for(const k of[...this.depo.keys()])this.at(k);this.onceki=null;}
  hazir(id){return !id||this.depo.has(id);}
  // yila gore iki maske ve karisim; hazir olmayan evre icin eldeki en yakin kullanilir
  sec(y){const g=this.cevre.gecis(y),U=this.arazi.u,al=id=>{if(!id)return this.bos;const q=this.depo.get(id);if(q)q.son=++this.say;return q||this.onceki||this.bos;},a=al(g.a),b=g.k>0?al(g.b):a;U.uMaskeC.value=a.tC;U.uMaskeO.value=a.tO;U.uMaskeC2.value=b.tC;U.uMaskeO2.value=b.tO;U.uEvreZ.value.set(this.arazi.tarlaR=this.cevre.takvim('tarla',y),this.arazi.tarlaK=buyukParsel(y),0,g.k);this.arazi.maske=g.k<.5?a:b;if(this.arazi.maske.id)this.onceki=this.arazi.maske;this.arazi.maskeIz=a.id+(a.sira||0)+'>'+b.id+(b.sira||0)+'@'+g.k.toFixed(3)+'|'+U.uEvreZ.value.x.toFixed(0)+U.uEvreZ.value.y.toFixed(2);}
}
