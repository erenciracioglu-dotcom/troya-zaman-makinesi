// Yasam belirtileri: bitki, ot, duman, tekne, hayvan, insan.
import * as T from '../varlik/kutuphane/three.module.js';
import {Bitki} from './bitki.js';
import {Cim} from './cim.js';
import {Canli} from './canli.js';
import {Hava} from './hava.js';
export class Hayat{
  constructor(o){Object.assign(this,o);}
  async kur(){const c={v:this.v,ort:this.ort,arazi:this.arazi,yapilar:this.yapilar,tanim:this.tanim,D:this.D,rend:this.rend};const KP=(new URLSearchParams(location.search).get('kapali')||'').split(',');this.bitki=new Bitki(c);if(!KP.includes('bitki'))await this.bitki.kur();else this.bitki.kur=()=>{};this.sahne.add(this.bitki.grup);this.cim=new Cim(c);this.cim.O=this.bitki.ortuC;this.sahne.add(this.cim.grup);if(KP.includes('cim'))this.cim.kapali=true;c.ortu=this.bitki.ortuC;this.arazi.zamanla(-1310);this.hava=new Hava(c);this.sahne.add(this.hava.grup);this.canli=new Canli(c);if(!KP.includes('canli'))await this.canli.kur();this.sahne.add(this.canli.grup);}
  zaman(y){const a=y>-1762&&y<-1296;this.bitki.grup.visible=true;this.acik=a;}
  guncelle(dt,goz,yil,kam,zorla){this.bitki.guncelle(goz,kam,yil);this.cim.guncelle(goz,zorla?400:3.5);this.canli.guncelle(dt,goz,yil,kam);this.hava.guncelle(dt,goz,yil);}
  // tiklanan canli ya da agac: enc, arkadaki yapinin ya da zeminin uzakligi (Infinity: gok)
  isin(o,d,enc){let s=null;for(const q of[this.canli.isin(o,d),this.hava.isin(o,d,enc===Infinity),this.bitki.isin(o,d,enc)])if(q&&q.u<enc+.1&&(!s||q.u<s.u))s=q;return s;}
  asagi(){this.cim.im=-1;}
}
