// Zemin maskeleri ve gurultu dokusu. Yol, ev ve sur cizgileri veri dosyasindan tuvale cizilir.
import * as T from '../varlik/kutuphane/three.module.js';
import {yer} from './veri.js';
import {kose,kalePoli} from './uretec/yerlesim.js';
export function gurultuDoku(){
  const N=512;let s=12345;const R=()=>{s=Math.imul(s^s>>>15,s|1);s^=s+Math.imul(s^s>>>7,s|61);return((s^s>>>14)>>>0)/4294967296;};const kat=(m)=>{const t=new Float32Array(m*m);for(let i=0;i<t.length;i++)t[i]=R();return t;};
  const ekle=(o,k,m,a)=>{const t=kat(m),q=m/N;for(let y=0;y<N;y++){const fy=y*q,j=fy|0,v=fy-j,V=v*v*(3-2*v),j0=j%m*m,j1=(j+1)%m*m;for(let x=0;x<N;x++){const fx=x*q,i=fx|0,u=fx-i,U=u*u*(3-2*u),i0=i%m,i1=(i+1)%m;const p=t[j0+i0]+(t[j0+i1]-t[j0+i0])*U,r=t[j1+i0]+(t[j1+i1]-t[j1+i0])*U;o[(y*N+x)*4+k]+=a*(p+(r-p)*V);}}};
  const o=new Float32Array(N*N*4);const fbm=(k,b)=>{let a=.5,t=0;for(let i=0;i<5&&b<<i<=256;i++){ekle(o,k,b<<i,a);t+=a;a*=.5;}for(let i=k;i<o.length;i+=4)o[i]/=t;};fbm(0,8);fbm(1,8);ekle(o,2,32,1);fbm(3,16);
  const h=new Uint16Array(o.length);for(let i=0;i<o.length;i++)h[i]=T.DataUtils.toHalfFloat(o[i]);const d=new T.DataTexture(h,N,N,T.RGBAFormat,T.HalfFloatType);d.wrapS=d.wrapT=T.RepeatWrapping;d.minFilter=T.LinearMipmapLinearFilter;d.magFilter=T.LinearFilter;d.generateMipmaps=true;d.needsUpdate=true;d.userData={o,N};return d;
}
// Catmull-Rom ile yumusatilmis yol
export function yumusat(P,adim){const o=[];for(let i=0;i<P.length-1;i++){const a=P[Math.max(0,i-1)],b=P[i],c=P[i+1],d=P[Math.min(P.length-1,i+2)],n=Math.max(1,Math.ceil(Math.hypot(c[0]-b[0],c[1]-b[1])/adim));for(let k=0;k<n;k++){const t=k/n,t2=t*t,t3=t2*t;o.push([0,1].map(q=>.5*((2*b[q])+(-a[q]+c[q])*t+(2*a[q]-5*b[q]+4*c[q]-d[q])*t2+(-a[q]+3*b[q]-3*c[q]+d[q])*t3)));}}o.push(P[P.length-1]);return o;}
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
export function maskeKur(v,arazi,yapilar){
  const L=v.yapilar,U=arazi.u;U.uIrmak.value=irmakDoku(v.doga,arazi.A.kiyi);const kv=()=>{const c=document.createElement('canvas');c.width=c.height=1024;return c;};const cC=kv(),cO=kv();
  const dk=c=>{const t=new T.CanvasTexture(c);t.flipY=false;t.colorSpace=T.NoColorSpace;t.premultiplyAlpha=false;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.wrapS=t.wrapT=T.ClampToEdgeWrapping;t.generateMipmaps=true;return t;};const tC=dk(cC),tO=dk(cO);U.uMaskeC.value=tC;U.uMaskeO.value=tO;
  const V=p=>yer(p[0],p[1]);
  const ciz=()=>{for(const [c,boy] of[[cC,384],[cO,2560]]){
    const g=c.getContext('2d',{willReadFrequently:false}),s=1024/boy,P=p=>{const q=V(p);return [(q[0]+boy/2)*s,(q[1]+boy/2)*s];};g.globalCompositeOperation='source-over';g.filter='none';g.fillStyle='rgb(0,0,0)';g.fillRect(0,0,1024,1024);g.globalCompositeOperation='lighten';g.lineCap=g.lineJoin='round';
    const poli=(A,r)=>{g.beginPath();A.forEach((p,i)=>{const q=P(p);i?g.lineTo(...q):g.moveTo(...q);});g.closePath();g.fillStyle=r;g.fill();},hat=(A,w,r)=>{g.beginPath();A.forEach((p,i)=>{const q=P(p);i?g.lineTo(...q):g.moveTo(...q);});g.strokeStyle=r;g.lineWidth=Math.max(1.1,w*s);g.stroke();};
    const kale=kalePoli(L);const bl=m=>{g.filter=`blur(${(m*s).toFixed(2)}px)`;};
    // b: tarla yasagi (yerlesme ve cevresi)
    const al=L.find(e=>e.tur==='mahalle').alan;bl(14);poli(al,'rgb(0,0,255)');hat(al,30,'rgb(0,0,255)');hat(kale,46,'rgb(0,0,255)');poli(kale,'rgb(0,0,255)');for(const e of L)if(e.tur==='mezarlik'){poli(e.alan,'rgb(0,0,255)');hat(e.alan,26,'rgb(0,0,255)');}
    bl(2.6);for(const e of L)if(e.tur==='yol')for(const y of e.yollar)hat(y.n,y.w+5,'rgb(0,0,235)');
    // r: ciplak toprak
    bl(2.4);poli(kale,'rgb(214,0,0)');hat(kale,17,'rgb(150,0,0)');if(yapilar.asagi==='genis'){bl(18);poli(al,'rgb(58,0,0)');}else{bl(16);hat(kale,96,'rgb(84,0,0)');}
    bl(1.5);for(const e of L){if(e.tur!=='mahalle'||(e.gorus&&e.gorus!==yapilar.asagi))continue;for(const h of yapilar.yerlesim.on.get(e.id)||[]){poli(kose(h,1.7),'rgb(168,0,0)');if(h.avlu)poli(kose(h.avlu,.3),'rgb(214,0,0)');if(h.ekY)poli(kose(h.ekY,.8),'rgb(190,0,0)');}for(const b of e._bostan||[])poli(kose(b,.2),'rgb(150,0,0)');}for(const e of L)if(/^VI\.asagi/.test(e.id)&&e.cati)poli(e.cati,'rgb(200,0,0)'),hat(e.cati,7,'rgb(176,0,0)');
    bl(.75);for(const e of L)if(e.tur==='yol'){const dis=/dis/.test(e.id);e.yollar.forEach((y,i)=>{if(dis&&yapilar.asagi==='dar'&&i>5)return;hat(yumusat(y.n,dis?8:3),y.w*(dis?.86:1),`rgb(240,${Math.round(230*(e.tas||0))},0)`);});}for(const e of L)if(e.tur==='doseme'&&e.evre==='VI'&&e.alan){poli(e.alan,'rgb(255,0,0)');hat([...e.alan,e.alan[0]],1.6,'rgb(255,0,0)');}g.filter='none';}
    tC.needsUpdate=tO.needsUpdate=true;arazi.maskeSurum=(arazi.maskeSurum||0)+1;arazi.maske={C:cC.getContext('2d').getImageData(0,0,1024,1024).data,O:cO.getContext('2d').getImageData(0,0,1024,1024).data};};
  ciz();return ciz;
}
