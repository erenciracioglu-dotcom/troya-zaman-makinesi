// Veri dosyalarini yukler; kazi izgarasindan (SDK87) sahne koordinatina cevirir.
const TH=5.57764016*0.9*Math.PI/180, CO=Math.cos(TH), SI=Math.sin(TH);
// SDK87 (R dogu, H kuzey) -> dunya: x dogu, z guney (ITRF97 kuzeyi)
export function yer(R,H){const r=R-9300,h=H-10700;return [r*CO-h*SI,-(r*SI+h*CO)];}
export function sdk(x,z){const y=-z;return [9300+x*CO+y*SI,10700-x*SI+y*CO];}
export const DONME=TH;
export const GUVEN={'KANITLI':0,'ÇIKARIM':1,'HAYALİ':2};
// alt evre: bir evrenin icinde, kendi suru, zemini ve yasami olan bolum (evreler.json: altevreler)
export const evreBul=(v,id)=>v.evreler.find(e=>e.id===id)||(v.altevreler||[]).find(e=>e.id===id);
export const altEvre=(v,y)=>(v.altevreler||[]).find(e=>y>=e.bas&&y<e.son);
export const GUVEN_AD=['KANITLI','ÇIKARIM','HAYALİ'];
// gecici hatada (503, kopan baglanti) dosyayi birkac kez yeniden ister
export async function getir(u,n=5){for(let i=0;;i++){let r=null,h=null;try{r=await fetch(u,i?{cache:'reload'}:undefined);}catch(e){h=e;}if(r&&(r.ok||(r.status<500&&r.status!==429)))return r;if(i>=n){if(r)return r;throw h;}await new Promise(s=>setTimeout(s,350*2**i*(.8+.4*Math.random())));}}
const js=u=>getir(u).then(r=>{if(!r.ok)throw new Error(u+' '+r.status);return r.json();});
// arazi ve model dosyalari .gz olarak gelir; tarayici acamiyorsa ya da .gz yoksa ham dosya okunur
export async function ikili(u){if(typeof DecompressionStream!=='undefined'){try{const r=await getir(u+'.gz');if(r.ok){const b=await r.arrayBuffer(),k=new Uint8Array(b,0,2);return k[0]===31&&k[1]===139?await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer():b;}}catch{}}const r=await getir(u);if(!r.ok)throw new Error(u+' '+r.status);return r.arrayBuffer();}
let F16=null;
function f16Tablo(){if(F16)return F16;F16=new Float32Array(65536);for(let i=0;i<65536;i++){const s=i&0x8000?-1:1,e=(i>>10)&31,f=i&1023;F16[i]=e===0?s*f*Math.pow(2,-24):(e===31?(f?NaN:s*Infinity):s*(1+f/1024)*Math.pow(2,e-15));}return F16;}
async function yari(u){const h=new Uint16Array(await ikili(u));const t=f16Tablo(),f=new Float32Array(h.length);for(let i=0;i<h.length;i++)f[i]=t[h[i]];return {h,f};}
export async function yukle(ilerle=()=>{}){
  const [yapilar,evreler,kiyi,kaynaklar,tartisma,arazi,doga,notEn,osm]=await Promise.all([js('veri/yapilar.json'),js('veri/evreler.json'),js('veri/kiyi.json'),js('veri/kaynaklar.json'),js('veri/tartismalar.json'),js('varlik/arazi/arazi.json'),js('veri/doga.json'),js('veri/notlar_en.json'),js('veri/osm_bugun.json')]);
  ilerle(.15);
  const [cek,orta,uzak,ufuk,kb,ova]=await Promise.all(['cekirdek','orta','uzak','ufuk','kiyi','ova'].map(a=>yari(`varlik/arazi/${a}.bin`)));
  ilerle(.4);
  return {yapilar:yapilar.yapilar,evreler:evreler.evreler,altevreler:evreler.altevreler||[],olaylar:evreler.olaylar,cevreTakvimi:evreler.cevre_takvimi,kiyi,kaynaklar,tartisma,arazi,doga,notEn:notEn.notlar,osm,ham:{cek,orta,uzak,ufuk,kiyi:kb,ova}};
}
