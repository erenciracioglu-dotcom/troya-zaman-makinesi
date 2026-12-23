// Arka plandaki isci: bir evrenin ince ayrintisini sayfayi durdurmadan uretir.
import {Arazi} from '../arazi.js';
import {Yerlesim} from './yerlesim.js';
import {uretici,paketle,cizgiPaketi} from './ince.js';
let C=null;
export function inceUret(C,evre,taban,atla=[]){ // C: {v,arazi,yerlesim,durak,guven}
  const {v,arazi,yerlesim}=C,yeni=[],engel=[],doseme=[];const al=(e,k,g,q,sn)=>{if(e._p[k]!==undefined)return e._p[k];const id=taban+yeni.length,s=e._sahip||e;yeni.push({i:s._i,k,g,q,sanal:sn});e._p[k]=id;C.guven[id]=g;return id;};
  const pid=(e,k)=>{const q=e.parca[k];return al(e,k,q?q.g:'HAYALİ',q||null,!q);},sanal=(e,k,g,ad)=>al(e,k,g,ad,true);
  const {U,y}=uretici({kalite:1,yerlesim,arazi,pid,sanal,ek:{kayit:(e,o)=>{if(o.tur==='ev')doseme.push({P:o.P,y:o.yt,i:(e._sahip||e)._i});else if(o.tur==='doseme')doseme.push({P:o.P,y:o.y,i:(e._sahip||e)._i});},engel(a,b,k,y0,yk,yh,pT,pU){engel.push({a,b,k,y0,yk,yh,pT,pU,i:(this.e._sahip||this.e)._i});}}});
  arazi.zamanla(C.durak[evre]);const hata=[];for(const e of v.yapilar){if(e.evre!==evre||atla.includes(e.tur))continue;try{U.uret(e);}catch(h){hata.push(e.id+': '+h.message);}}
  const L=[];for(const [k,o] of y)L.push({k,evre:o.evre,grup:o.grup,P:paketle(o.Y,id=>C.guven[id]==='KANITLI'),cizgi:cizgiPaketi(o.Y.ez)});return {evre,L,yeni,engel,doseme,hata};
}
if(typeof WorkerGlobalScope!=='undefined'&&self instanceof WorkerGlobalScope)self.onmessage=({data:d})=>{
  if(d.tur==='kur'){const arazi=new Arazi(d.v,{}),Y=new Yerlesim(d.v.yapilar,arazi);Object.assign(Y,d.yerlesim);C={v:d.v,arazi,yerlesim:Y,durak:d.durak,guven:d.guven};postMessage({tur:'hazir'});return;}
  const t=performance.now(),o=inceUret(C,d.evre,d.taban,d.atla),A=[];for(const q of o.L){for(const p of q.P)A.push(p.p.buffer,p.no.buffer,p.d.buffer,p.m.buffer,p.b.buffer,p.ix.buffer);if(q.cizgi)A.push(q.cizgi.A.buffer,q.cizgi.B.buffer,q.cizgi.C.buffer);}
  postMessage({tur:'ince',...o,sure:performance.now()-t},A);
};
