// Evre cevresi: bir evrede hangi sinir, yol, mahalle, hendek ve yasam ayari gecerli.
// Zemin maskesi, agac, ot, insan ve duman ayni listeyi kullanir; hepsi veri dosyasindan okunur.
import {icte,evKayit} from './uretec/yerlesim.js';
import {evreBul} from './veri.js';
const BOS={id:'',yil:null,kale:null,alan:null,yollar:[],mahalleler:[],evler:[],avlular:[],bostanlar:[],dolu:[],hendek:[],mezar:[],bilinen:[],doseme:[],yasam:null};
export const varMi=(e,yil)=>e.zaman.yapim[0]<=yil&&(!e.zaman.son||yil<e.zaman.son[0]);
// tarim makineleşince tarlalar birleşti; yıllar hayali
export const buyukParsel=y=>{const t=Math.min(1,Math.max(0,(y-1944)/14));return t*t*(3-2*t);};
export class Cevre{
  constructor(v,yerlesim){this.v=v;this.Y=yerlesim;this.on=new Map();
    // takvim: evre basinda yeni duzene gecilir; "bosalma" araliginda yerlesme izi otla kapanir
    const T=[[-1e5,'']],hepsi=[...v.evreler,...(v.altevreler||[])].sort((a,b)=>(a.cevre?.basla??a.bas)-(b.cevre?.basla??b.bas));/* alt evre ust evrenin icinde baslar: ust evrenin daha gec tarihli kayitlari (bosalma gibi) silinir ki cizelge hep ileri gitsin */
    for(const e of hepsi){const c=e.cevre;if(!c)continue;const b=c.basla??e.bas;while(T.length>1&&T[T.length-1][0]>=b)T.pop();const on=T[T.length-1][1];T.push([b,on],[b+(c.gecis??25),e.id]);if(c.bosalma)T.push([c.bosalma[0],e.id],[c.bosalma[1],'']);}T.push([1e5,T[T.length-1][1]]);this.T=T;this.sira=['',...hepsi.map(e=>e.id)];}
  // yildaki karisim: a ve b evreleri, k: b'nin payi
  gecis(y){const T=this.T;let i=0;while(i<T.length-2&&T[i+1][0]<=y)i++;const a=T[i],b=T[i+1];if(a[1]===b[1])return {a:a[1],b:a[1],k:0};const t=Math.min(1,Math.max(0,(y-a[0])/(b[0]-a[0])));return {a:a[1],b:b[1],k:t*t*(3-2*t)};}
  // o yilda agir basan evre
  evre(y){const q=this.gecis(y);return q.k<.5?q.a:q.b;}
  al(id){if(!id)return BOS;let q=this.on.get(id);if(q)return q;const e=evreBul(this.v,id),c=e.cevre||{},yil=e.durak,L=this.v.yapilar,B=k=>L.find(a=>a.id===k);
    const mah=L.filter(a=>a.tur==='mahalle'&&varMi(a._kal||a,yil)),alan=c.alan?(typeof c.alan==='string'?B(c.alan).alan:c.alan):null;for(const m of mah)this.Y.bul(m);const yasar=h=>{const m=B(h.k);return m&&varMi(evKayit(m,h),yil);};
    q={id,yil,alan,kale:c.kale?c.kale.flatMap(k=>typeof k==='string'?B(k).hat.n:[k]):null,yollar:L.filter(a=>a.tur==='yol'&&varMi(a,yil)).flatMap(a=>a.yollar.map((y,i)=>({...y,i,e:a,dis:/dis/.test(a.id)})).filter(y=>!y.son||yil<y.son)),
      mahalleler:mah,evler:[],avlular:[],bostanlar:[],dolu:[],hendek:L.filter(a=>a.tur==='hendek'&&varMi(a,yil)).map(a=>a.hat.n),mezar:L.filter(a=>a.tur==='mezarlik'&&varMi(a,yil)),bilinen:L.filter(a=>a.cati&&/\.asagi/.test(a.id)&&varMi(a,yil)),doseme:L.filter(a=>(a.tur==='doseme'||a.tur==='doseme_k')&&a.alan&&varMi(a,yil)),zeminler:L.filter(a=>a.tur==='zemin'&&varMi(a,yil)),yasam:c.yasam||null,agac:c.agac||null,agacYok:c.agac_yok||[],kent:L.filter(a=>['insula','konak','yikik_ada','tiyatro_b','odeon','meclis','naos','tapinak','propylon','sunak_b','revak','salon','hamam'].includes(a.tur)&&varMi(a,yil)),seyrek:c.seyrek||null,bugun:c.bugun||null,/* sursuz yerlesme: ev aralarinda ot kalir, evlerin dibi ciplaktir */evDibi:c.seyrek?L.filter(a=>varMi(a,yil)&&(a.dilim||a.evre)===id&&(a.kutular||a.tur==='ev')).flatMap(a=>a.kutular?a.kutular.map(k=>({c:[k[0],k[1]],l:k[2],w:k[3],a:k[4]})):[{P:a.cati}]):[]};
    for(const ad of new Set(mah.map(m=>m.takim||m.evre))){const T=this.Y.takim(ad);for(const h of T.evler)if(yasar(h)){q.evler.push(h);q.dolu.push(h);if(h.ekY)q.dolu.push(h.ekY);}for(const a of T.avlular)if(yasar(a.ev)){q.avlular.push(a);q.dolu.push(a);}for(const b of T.bostanlar){const m=B(b.k);if(varMi(m._kal||m,yil)){q.bostanlar.push(b);q.dolu.push(b);}}}
    this.on.set(id,q);return q;}
  // tarla siniri (m) ve orman carpani: veri dosyasindaki takvimden
  takvim(k,y){const L=this.v.cevreTakvimi[k];let i=0;while(i<L.length-2&&L[i+1][0]<=y)i++;const a=L[i],b=L[i+1],t=Math.min(1,Math.max(0,(y-a[0])/(b[0]-a[0])));return a[1]+(b[1]-a[1])*t;}
  icinde(id,p){const q=this.al(id);return !!(q.alan&&icte(q.alan,p))||!!(q.kale&&icte(q.kale,p));}
}
