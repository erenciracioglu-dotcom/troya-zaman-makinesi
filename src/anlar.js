// Zaman cizgisindeki anlar (evreler.json: anlar): kisa yazi ve oynatma hizi. Hiz yilin islevidir: olaya yaklasirken yumusakca yavaslar, uzaklasirken hizlanir.
import {dil} from './metin.js';
const kis=(x,a,b)=>x<a?a:x>b?b:x;
const YAKLAS=2.7; // yavaslamanin keskinligi (1/s)
export class Anlar{
  constructor(v){this.L=(v.anlar||[]).map(a=>({...a,a:a.yil[0],b:a.yil[1]}));for(const a of this.L)for(const q of['tr','en']){const r=this.okuma(a[q].length+a.bas[q].length);a[q+'_o']=r;a[q+'_s']=a.s||Math.max(3,r*.62);} // o: okuma suresi, s: zamanin o araliktan gecme suresi
    // yazisi olmayan kisa yanginlar da biraz yavaslatir
    this.K=(v.olaylar||[]).filter(o=>o.tur==='yangin'&&!this.L.some(a=>o.yil>=a.a-1&&o.yil<=a.b+1)).map(o=>({a:o.yil-1.6,b:o.yil+o.sure+1.2,s:2.6}));}
  okuma(n){return kis(1.4+n/23,3.6,10.5);}
  taban(y){return y<-2920?60:y<-900?46:y<500?70:y<1865?300:18;}
  // yil/saniye
  hiz(y){let v=this.taban(y);for(const a of this.L){const h=(a.b-a.a)/(dil?a.en_s:a.tr_s),d=y<a.a?a.a-y:y>a.b?y-a.b:0;v=Math.min(v,h+d*YAKLAS);}for(const a of this.K){const d=y<a.a?a.a-y:y>a.b?y-a.b:0;v=Math.min(v,(a.b-a.a)/a.s+d*YAKLAS);}return v;}
  // butun oynatmanin suresi (s) ve bir araligin suresi
  sure(a=-3000,b=2026){let t=0,y=a;while(y<b){const q=this.hiz(y);y+=q*.02;t+=.02;}return t;}
  // o yilin yazisi
  bul(y){let s=null;for(const a of this.L)if(y>=a.a-.05&&y<=a.b+.05)s=a;return s;}
}
