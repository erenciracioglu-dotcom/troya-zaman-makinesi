// Arka plandaki isci: bir evrenin ince ayrintisini ve cevresini sayfayi durdurmadan uretir.
import {Arazi} from '../arazi.js';
import {Yerlesim} from './yerlesim.js';
import {uretici,paketle,cizgiPaketi} from './ince.js';
import {maskeUret} from './maske_uret.js';
import {agacUret,canliUret,dumanUret} from './cevre_uret.js';
import {Cevre,buyukParsel} from '../cevre.js';
import {Ortu} from '../ortu.js';
let C=null;
export function inceUret(C,evre,taban,atla=[]){ // C: {v,arazi,yerlesim,durak,guven}
  const {v,arazi,yerlesim}=C,yeni=[],engel=[],doseme=[];const al=(e,k,g,q,sn)=>{if(e._p[k]!==undefined)return e._p[k];const id=taban+yeni.length,s=e._sahip||e;yeni.push({i:s._i,v:s._v||0,k,g,q,sanal:sn});e._p[k]=id;C.guven[id]=g;return id;};
  const pid=(e,k)=>{const q=e.parca[k];return al(e,k,q?q.g:'HAYALİ',q||null,!q);},sanal=(e,k,g,ad)=>al(e,k,g,ad,true);
  const {U,y}=uretici({kalite:1,yerlesim,arazi,pid,sanal,ek:{kayit:(e,o)=>{const s=e._sahip||e;if(o.tur==='ev')doseme.push({P:o.P,y:o.yt,ev:1,i:s._i,v:s._v||0});else if(o.tur==='doseme')doseme.push({P:o.P,y:o.y,acik:o.acik,eg:o.eg,alt:o.alt,i:s._i,v:s._v||0});},engel(a,b,k,y0,yk,yh,pT,pU){const s=this.e._sahip||this.e;engel.push({a,b,k,y0,yk,yh,pT,pU,i:s._i,v:s._v||0});}}});
  const hata=[];let son=null;for(const e of v.yapilar){if(e.evre!==evre||atla.includes(e.tur))continue;const dl=e.dilim||evre;if(dl!==son){arazi.zamanla(C.durak[dl]);son=dl;}try{U.uret(e);}catch(h){hata.push(e.id+': '+h.message);}}
  const L=[];for(const [k,o] of y)L.push({k,evre:o.evre,grup:o.grup,P:paketle(o.Y,id=>C.guven[id]==='KANITLI'),cizgi:cizgiPaketi(o.Y.ez)});return {evre,L,yeni,engel,doseme,hata};
}
// evrenin cevresi: zemin maskesi, agaclar, canlilar, dumanlar
export function cevreUret(C,d){const {arazi,cevre}=C,q=cevre.al(d.id),o={id:d.id,asagi:d.asagi};if(!d.id)return o;arazi.zamanla(q.yil);const m=maskeUret(cevre,d.id,d.asagi);arazi.maske=m;arazi.tarlaR=cevre.takvim('tarla',q.yil);arazi.tarlaK=buyukParsel(q.yil);o.maske=m;if(d.canli){o.agac=agacUret(C,d.id,d.kalite);o.canli=canliUret(C,d.id,d.engel);o.duman=dumanUret(C,d.id);}return o;}
// istekleri isler; donus: [yanit, aktarilacak tamponlar]
export function isle(d){
  if(d.tur==='kur'){const v=d.v,arazi=d.arazi||Object.assign(new Arazi(v,{}),{nO:d.nO||256}),Y=d.yer||new Yerlesim(v.yapilar,arazi,v.evreler);if(!d.yer)Object.assign(Y,d.yerlesim);if(!d.arazi)arazi.u.uIrmak={value:{userData:d.irmak}};C={v,arazi,yerlesim:Y,durak:d.durak,guven:d.guven,cevre:d.cevre||new Cevre(v,Y),ortu:new Ortu(arazi,{uGur:{value:{userData:d.gur}}})};return [{},[]];}
  const t=performance.now(),A=[];let o;if(d.tur==='ince'){o=inceUret(C,d.evre,d.taban,d.atla);for(const q of o.L){for(const p of q.P)A.push(p.p.buffer,p.no.buffer,p.d.buffer,p.m.buffer,p.b.buffer,p.ix.buffer);if(q.cizgi)A.push(q.cizgi.A.buffer,q.cizgi.B.buffer,q.cizgi.C.buffer);}}
  else{o=cevreUret(C,d);if(o.maske)A.push(o.maske.C.buffer,o.maske.O.buffer);if(o.agac)A.push(o.agac.buffer);}
  return [{...o,sure:performance.now()-t},A];
}
if(typeof WorkerGlobalScope!=='undefined'&&self instanceof WorkerGlobalScope)self.onmessage=({data:d})=>{try{const [o,A]=isle(d);postMessage({...o,no:d.no},A);}catch(h){postMessage({no:d.no,kirik:String(h.stack||h)});}};
