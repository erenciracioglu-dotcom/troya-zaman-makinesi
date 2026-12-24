// Yapi uretiminin ortak bolumu: ana sayfa (kaba) ve arka plandaki isci (ince) ayni yolu kullanir.
import {Yigin} from './yigin.js';
import {Uretec} from './yapilar.js';
import {yer} from '../veri.js';
export function merkezBul(e){let P=null;if(e.hat)P=e.hat.n;else if(e.dis)P=e.dis;else if(e.cati)P=e.cati;else if(e.dik)P=[e.dik.c];else if(e.kapi)P=[e.kapi.a,e.kapi.b];else if(e.duvarlar&&e.duvarlar.length)P=e.duvarlar.flatMap(d=>[d.a,d.b]);else if(e.rampa)P=[e.rampa.a,e.rampa.b];else if(e.kose)P=e.kose;else if(e.eksen)P=[e.eksen.a,e.eksen.b];else if(e.merkez)P=[e.merkez];else if(e.alan&&e.tur!=='mahalle')P=e.alan;else if(e.ag)P=[e.ag];else if(e.kaplar)P=e.kaplar.map(k=>k.c);else if(e.yollar)P=e.yollar[0].n;else if(e.hatlar)P=e.hatlar.flatMap(h=>h.n);else if(e.esyalar)P=e.esyalar.map(q=>[q[1],q[2]]);else if(e.c)P=[e.c];if(!P)return [0,0];let r=0,h=0;for(const p of P){r+=p[0];h+=p[1];}return yer(r/P.length,h/P.length);}
const anahtar=e=>{const c=merkezBul(e),m=e._grup!==undefined,h=m?110:80;if(e.yigin)return e.evre+'|'+e.yigin;/* müze: içi, dışı, bahçesi ve camı ayrı ağlardır */return (e.dilim||e.evre)+'|'+Math.round(c[0]/h)+'|'+Math.round(c[1]/h)+(m?'|m'+e._grup:'');};
export function uretici({kalite,yerlesim,arazi,pid,sanal,ek={}}){
  const bul=new Map(yerlesim.L.map(e=>[e.id,e])),bicimler=Object.fromEntries(yerlesim.E.filter(e=>e.bicim).map(e=>[e.id,e.bicim]));
  const y=new Map(),U=new Uretec({kalite,yig:e=>{const k=anahtar(e);let q=y.get(k);if(!q)y.set(k,q={evre:e.evre,grup:e._grup||'',Y:new Yigin()});return q.Y;},mahalleYer:e=>yerlesim.bul(e),bosMu:(p,m)=>{const e=U.e;return yerlesim.bos(p,m,yerlesim.takim(e._sahip?.takim||e.takim||e.evre));},pid,sanal,zemin:(x,z)=>arazi.yukseklik(x,z),zeminAg:(x,z)=>arazi.agY(x,z),muzeYer:arazi.muze,/* kazı koordinatındaki noktada katman yüzeylerinin kotu: doğal zemin, I ... IX */kesitY:(R,H)=>{const q=yer(R,H),o=[];for(let k=0;k<11;k++)o.push(arazi.cekirdek(q[0],q[1],k));return o;},kayitBul:id=>bul.get(id),bicimler,osm:arazi.v.osm,kayit:null,engel:null,hendekEkle:()=>{},...ek});
  return {U,y};
}
const F16=globalThis.Float16Array||Float32Array;
// yigini ikiye ayirir: kanitli parcalar (evre bitse de kalir) ve digerleri. Parca no yarim duyarlikta tam kalsin diye ikiye bolunur
export function paketle(Y,kanitli){
  const n=Y.n;if(!Y.in)return [];const sn=new Uint8Array(n),say=[0,0],pd=[new Set(),new Set()];let son=-1,sc=0;for(let i=0;i<n;i++){const id=Y.b[i*4];if(id!==son){son=id;sc=kanitli(id)?0:1;pd[sc].add(id);}sn[i]=sc;say[sc]++;}
  const yeni=new Uint32Array(n),o=[];for(const s of[0,1]){if(!say[s])continue;const m=say[s],p=new Float32Array(m*3),no=new Int8Array(m*4),d=new Float32Array(m*4),me=new F16(m*4),b=new F16(m*4);let j=0,x0=1e9,y0=1e9,z0=1e9,x1=-1e9,y1=-1e9,z1=-1e9;
    for(let i=0;i<n;i++){if(sn[i]!==s)continue;yeni[i]=j;const a=i*3,c=i*4,e=j*3,f=j*4,X=Y.p[a],W=Y.p[a+1],Z=Y.p[a+2];p[e]=X;p[e+1]=W;p[e+2]=Z;if(X<x0)x0=X;if(X>x1)x1=X;if(W<y0)y0=W;if(W>y1)y1=W;if(Z<z0)z0=Z;if(Z>z1)z1=Z;for(let k=0;k<4;k++){no[f+k]=Y.no[c+k];d[f+k]=Y.d[c+k];me[f+k]=Y.m[c+k];}const id=Y.b[c];b[f]=id&2047;b[f+1]=Y.b[c+1];b[f+2]=Y.b[c+2]+2*(id>>11);b[f+3]=Y.b[c+3];j++;}
    let q=0;for(let i=0;i<Y.in;i+=3)if(sn[Y.ix[i]]===s)q+=3;const ix=new Uint32Array(q);q=0;for(let i=0;i<Y.in;i+=3)if(sn[Y.ix[i]]===s){ix[q++]=yeni[Y.ix[i]];ix[q++]=yeni[Y.ix[i+1]];ix[q++]=yeni[Y.ix[i+2]];}
    const cx=(x0+x1)/2,cy=(y0+y1)/2,cz=(z0+z1)/2;let R=0;for(let i=0;i<p.length;i+=3)R=Math.max(R,(p[i]-cx)**2+(p[i+1]-cy)**2+(p[i+2]-cz)**2);
    o.push({kalici:s===0,p,no,d,m:me,b,ix,kure:[cx,cy,cz,Math.sqrt(R)+4],parcalar:[...pd[s]]});}
  return o;
}
export const cizgiPaketi=L=>{const n=L.length;if(!n)return null;const A=new Float32Array(n*3),B=new Float32Array(n*3),C=new Float32Array(n*2);L.forEach(([a,c,i,y],j)=>{A.set(a,j*3);B.set(c,j*3);C.set([i,y],j*2);});return {A,B,C};};
