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
// sonra gerekecek dosyalar islemci sahneyi kurarken inmeye baslar; getir ayni adresi isteyince hazir veriyi verir
const onc=new Map();export function onceden(u){if(!onc.has(u))onc.set(u,getir(u,2,{priority:'low'}).then(async r=>r.ok?{b:await r.arrayBuffer(),t:r.headers.get('content-type')||''}:null).catch(()=>null));}
// gecici hatada (503, kopan baglanti) dosyayi birkac kez yeniden ister
export async function getir(u,n=5,ek){if(!ek&&onc.has(u)){const q=await onc.get(u);onc.delete(u);if(q)return new Response(q.b,{status:200,headers:{'content-type':q.t}});}for(let i=0;;i++){let r=null,h=null;try{r=await fetch(u,i?{...ek,cache:'reload'}:ek);}catch(e){h=e;}if(r&&(r.ok||(r.status<500&&r.status!==429)))return r;if(i>=n){if(r)return r;throw h;}await new Promise(s=>setTimeout(s,350*2**i*(.8+.4*Math.random())));}}
const js=u=>getir(u).then(r=>{if(!r.ok)throw new Error(u+' '+r.status);return r.json();});
// arazi ve model dosyalari .gz olarak gelir; tarayici acamiyorsa ya da .gz yoksa ham dosya okunur
export async function ikili(u){if(typeof DecompressionStream!=='undefined'){try{const r=await getir(u+'.gz');if(r.ok){const b=await r.arrayBuffer(),k=new Uint8Array(b,0,2);return k[0]===31&&k[1]===139?await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer():b;}}catch{}}const r=await getir(u);if(!r.ok)throw new Error(u+' '+r.status);return r.arrayBuffer();}
let F16=null;
function f16Tablo(){if(F16)return F16;F16=new Float32Array(65536);for(let i=0;i<65536;i++){const s=i&0x8000?-1:1,e=(i>>10)&31,f=i&1023;F16[i]=e===0?s*f*Math.pow(2,-24):(e===31?(f?NaN:s*Infinity):s*(1+f/1024)*Math.pow(2,e-15));}return F16;}
// fark kodlamasi (araclar/yayin_hazirla.py): iki bayt duzlemi -> zikzak -> sol+ust-solust -> onceki katman. Butun toplamlar 16 bitte sarar, sonuc bit bit ozgunun aynisidir
export function farkAc(b,n){const u=new Uint8Array(b),T_=u.length>>1,N=n*n,K=T_/N,h=new Uint16Array(T_),s=new Int16Array(N),d=new Int16Array(N);for(let k=0,o=0;k<K;k++)for(let j=0,p=0;j<n;j++)for(let i=0;i<n;i++,p++,o++){const z=u[o]|u[T_+o]<<8;d[p]=(z>>>1^-(z&1))+(i?d[p-1]:0)+(j?d[p-n]:0)-(i&&j?d[p-n-1]:0);s[p]+=d[p];const v=s[p]/* atamadan sonra okunur: 16 bite sarilmis deger */;h[o]=v<0?0x8000|-v:v;}return h;}
async function yari(ad,n){let h=null;if(n&&typeof DecompressionStream!=='undefined')try{h=farkAc(await ikili(`varlik/arazi/${ad}.fark`),n);}catch(e){console.warn('fark',ad,e.message);}if(!h)h=new Uint16Array(await ikili(`varlik/arazi/${ad}.bin`));const t=f16Tablo(),f=new Float32Array(h.length);for(let i=0;i<h.length;i++)f[i]=t[h[i]];return {h,f};}
export async function yukle(ilerle=()=>{}){
  const [yapilar,evreler,kiyi,kaynaklar,tartisma,arazi,doga,notEn,osm]=await Promise.all([js('veri/yapilar.json'),js('veri/evreler.json'),js('veri/kiyi.json'),js('veri/kaynaklar.json'),js('veri/tartismalar.json'),js('varlik/arazi/arazi.json'),js('veri/doga.json'),js('veri/notlar_en.json'),js('veri/osm_bugun.json')]);
  ilerle(.15);
  const [cek,orta,uzak,ufuk,kb,ova]=await Promise.all([['cekirdek',arazi.cekirdek.n],['orta',arazi.orta.n],['uzak',arazi.uzak.n],['ufuk',0],['kiyi',arazi.kiyi.n],['ova',arazi.kiyi.n]].map(a=>yari(...a)));
  ilerle(.4);
  osm.kopru=yapilar.yapilar.find(e=>e.id==='B.yol')?.kopru||[]; // gezi yolunun bir kalıntının üstünden geçtiği yerler (gezi.js)
  return {yapilar:yapilar.yapilar,evreler:evreler.evreler,altevreler:evreler.altevreler||[],olaylar:evreler.olaylar,anlar:evreler.anlar||[],cevreTakvimi:evreler.cevre_takvimi,kiyi,kaynaklar,tartisma,arazi,doga,notEn:notEn.notlar,osm,ham:{cek,orta,uzak,ufuk,kiyi:kb,ova}};
}
