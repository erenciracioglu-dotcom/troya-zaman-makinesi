// Yasam belirtileri: bitki, ot, duman, tekne, hayvan, insan. Her evrenin cevresi arka planda uretilir, hazir olunca yerine gecer.
import * as T from '../varlik/kutuphane/three.module.js';
import {Bitki} from './bitki.js';
import {Cim} from './cim.js';
import {Canli} from './canli.js';
import {Hava} from './hava.js';
import {varMi} from './cevre.js';
export class Hayat{
  constructor(o){Object.assign(this,o);this.depo=new Map();this.bek=new Map();this.beklenen=[];}
  // evrenin maskesi, agaclari, canlilari: eldeyse dokunmaz, degilse isciden ister
  iste(id){if(!id||this.bek.has(id)||!this.yapilar.isci||this.kirik?.[id]>1)return;const canli=!this.depo.has(id);if(!canli&&this.maskeler.hazir(id))return;const q=this.cevre.al(id);let engel=null;if(canli){const L=this.yapilar.engeller.filter(o=>varMi(o.e,q.yil)&&(o.yh??o.yk)-o.y0>=.5);engel=new Float32Array(L.length*7);L.forEach((o,i)=>engel.set([o.a[0],o.a[1],o.b[0],o.b[1],o.k,o.y0,o.yh??o.yk],i*7));this.engelD=this.engelD||new Map();this.engelD.set(id,engel.slice());}
    const as=this.yapilar.asagi,s=this.yapilar.isci.iste({tur:'cevre',id,asagi:as,kalite:this.tanim.kalite,canli,engel}).then(d=>{this.bek.delete(id);if(!d||!d.maske){(this.kirik||={})[id]=(this.kirik[id]||0)+1;/* iki kez basarisizsa her karede yeniden isteme */return;}if(as===this.yapilar.asagi)this.maskeler.koy(id,d.maske);if(d.agac)this.depo.set(id,{agac:d.agac,canli:d.canli,duman:d.duman});if(this.kuruldu)this.yerles(id);this.degisti?.();});this.bek.set(id,s);return s;}
  yerles(id){const d=this.depo.get(id);if(!d||d.yerli)return;d.yerli=true;this.bitki.listeKur?.(id,d.agac);d.agac=null;if(d.canli)this.canli.takimKur?.(id,d.canli,this.engelD.get(id));this.engelD.delete(id);this.hava.dumanKur(id,d.duman);}
  async kur(){const c={v:this.v,ort:this.ort,arazi:this.arazi,yapilar:this.yapilar,cevre:this.cevre,tanim:this.tanim,D:this.D,rend:this.rend};const KP=(new URLSearchParams(location.search).get('kapali')||'').split(',');this.bitki=new Bitki(c);if(!KP.includes('bitki'))await this.bitki.kur();else this.bitki.listeKur=null;this.sahne.add(this.bitki.grup);this.cim=new Cim(c);this.cim.O=this.bitki.ortuC;this.cim.bitki=this.bitki;this.sahne.add(this.cim.grup);if(KP.includes('cim'))this.cim.kapali=true;this.hava=new Hava(c);this.sahne.add(this.hava.grup);this.canli=new Canli(c);if(!KP.includes('canli'))await this.canli.kur();else this.canli.takimKur=null;this.sahne.add(this.canli.grup);
    this.kuruldu=true;await Promise.all([...this.bek.values()]);for(const id of this.depo.keys())this.yerles(id);}
  // cizilecek yillarin evreleri hazir mi
  gerek(yillar){const S=new Set();for(const y of yillar){const g=this.cevre.gecis(y);if(g.a)S.add(g.a);if(g.b)S.add(g.b);}return S;}
  tamam(yillar){let t=true;for(const id of this.gerek(yillar))if(!this.depo.has(id)||!this.maskeler.hazir(id)){this.iste(id);t=false;}return t;}
  guncelle(dt,goz,yil,kam,butce=3.5){/* butce: ot dikmeye bu karede ayrilan sure (ms) */
    const g=this.cevre.gecis(yil);/* zamanda hizli giderken yalniz varilacak yil hazirlanir, aradaki evreler icin is acilmaz */{const h=this.hedef==null?g:this.cevre.gecis(this.hedef);if(h.a)this.iste(h.a);if(h.b)this.iste(h.b);}
    // bos kalinca komsu evreler onceden hazirlanir
    if(!this.bek.size&&!this.yapilar.bekleyen&&++this.sayac>90){const S=this.cevre.sira,i=S.indexOf(g.k<.5?g.a||g.b:g.b||g.a);for(const k of[1,-1]){const id=S[i+k];if(id&&!this.depo.has(id)){this.iste(id);break;}}}if(this.bek.size)this.sayac=0;this.sayac=this.sayac||0;
    let id=g.k<.5?g.a:g.b;const ag=id||g.b||g.a||this.son||this.cevre.sira[1];if(id)this.son=id;this.bitki.guncelle(goz,kam,ag);this.cim.guncelle(goz,butce,id);this.canli.guncelle(dt,goz,yil,kam,id);this.hava.guncelle(dt,goz,yil,id);}
  // tiklanan canli ya da agac: enc, arkadaki yapinin ya da zeminin uzakligi (Infinity: gok)
  isin(o,d,enc){let s=null;for(const q of[this.canli.isin(o,d),this.hava.isin(o,d,enc===Infinity),this.bitki.isin(o,d,enc)])if(q&&q.u<enc+.1&&(!s||q.u<s.u))s=q;return s;}
  asagi(){this.maskeler.temizle();this.cim.im=-1;}
}
