// Arka plandaki isciyle konusma: her istek bir soz (Promise) dondurur. Isci acilamazsa ayni is sayfanin kendi is parcaciginda yapilir.
export class IsciBag{
  constructor(kur,yerel){this.no=0;this.bek=new Map();this.kurD=kur;this.yerelD=yerel;this.hazir=false;
    try{const w=new Worker(new URL('./uretec/isci.js',import.meta.url),{type:'module'});w.onmessage=({data:d})=>{const b=this.bek.get(d.no);if(!b)return;this.bek.delete(d.no);if(d.kirik){console.error('isci',d.kirik);b.r(null);}else b.r(d);};w.onerror=h=>{h.preventDefault?.();this.yedek(h.message);};this.w=w;}catch(h){this.yedek(h.message);}
    this.iste({tur:'kur',...kur}).then(()=>{this.hazir=true;});}
  iste(d,aktar=[]){const no=++this.no;return new Promise(r=>{if(this.w){this.bek.set(no,{d,r});this.w.postMessage({...d,no},aktar);}else this.kendin(d,r);});}
  async kendin(d,r){try{this.M=this.M||await import('./uretec/isci.js');if(!this.kuruldu){this.kuruldu=true;this.M.isle({tur:'kur',...this.kurD,...this.yerelD});}if(d.tur==='kur')return r({});await new Promise(s=>setTimeout(s,0));r(this.M.isle(d)[0]);}catch(h){console.error('isci',h);r(null);}}
  yedek(n){console.warn('arka plan iscisi acilamadi:',n);this.w=null;const L=[...this.bek.values()];this.bek.clear();for(const {d,r} of L)this.kendin(d,r);}
}
