// Anlatimli tur: ses, yazi, zaman, isik ve kamera birlikte akar. Duraklar veri/tur.json dosyasindadir (araclar/tur.py uretir).
// Kamera anahtarlari: k = cevresinde donulen nokta [x,z,uzaklik,yaw,pit,fov], g = serbest [x,z,zeminden yukseklik,yaw,pit,fov], y = serbest ama kotu sabit.
import * as T from '../varlik/kutuphane/three.module.js';
import {dil,iki,t} from './metin.js';
import {yilX,xYil} from './arayuz.js';
import {getir} from './veri.js';
const kis=(x,a,b)=>x<a?a:x>b?b:x,yum=x=>{x=kis(x,0,1);return x*x*x*(x*(x*6-15)+10);},yum2=x=>{x=kis(x,0,1);return x*x*(3-2*x);},kar=(a,b,q)=>a+(b-a)*q;
const ON=.6,ART=1.05; // sesten once ve sonra bekleme (s)
const aciKar=(a,b,q)=>{let d=(b-a)%(2*Math.PI);if(d>Math.PI)d-=2*Math.PI;if(d<-Math.PI)d+=2*Math.PI;return a+d*q;};
export class Tur{
  constructor(c){Object.assign(this,c);this.i=-1;this.t=0;this.acik=false;this.durdu=false;this.sesli=true;this.V=null;this.P=new T.Vector3();this.Q=new T.Quaternion();this.kP=new T.Vector3();this.kQ=new T.Quaternion();this.fov=46;}
  async yukle(){if(!this.V){const r=await getir('veri/tur.json');this.V=await r.json();}return this.V;}
  get L(){return this.V.duraklar;}
  sure(i){return ON+(this.L[i].s[dil?'en':'tr']||18)+ART+(this.L[i].ek||0);}
  toplam(){let s=0;for(let i=0;i<this.L.length;i++)s+=this.sure(i);return s;}
  async basla(i=0){this.sesHazirla();await this.yukle();const D=this.D;if(!this.acik){this.eski={saat:D.saat,gun:D.gun,asagi:D.asagi};this.acik=true;}D.tur=true;D.oynuyor=false;D.karsi=null;if(D.kesit)this.kesitKur(false);if(D.kanit)this.kanitAc(false);document.body.classList.add('turda');this.ui.kapatKart();this.ui.pen.hidden=true;this.ui.cek.hidden=true;this.boyutla();this.panel();this.git(i);}
  bitir(son){if(!this.acik)return;const D=this.D;this.acik=false;D.tur=false;this.sus();this.kam.sur=null;document.body.classList.remove('turda','turdurdu');this.el?.remove();this.el=null;if(D.kesit)this.kesitKur(false);if(D.kanit)this.kanitAc(false);this.asagiKur(this.eski.asagi);D.yil=Math.round(D.yil);this.i=-1;this.kam.modGec('uc');if(!son)this.kam.modGec('kus');this.ui.guncelle(true);this.ui.ip();}
  // duraga gec: kamera bulundugu yerden oraya akar
  git(i){i=kis(i,0,this.L.length-1);const K=this.kam.kam;this.b0={p:K.position.clone(),q:K.quaternion.clone(),fov:K.fov,yil:this.D.yil,saat:this.D.saat,gun:this.D.gun};this.i=i;this.t=0;this.kesim=-1;this.karart=0;const d=this.L[i];this.poz(d,0,d.yil[0][1],this.P,this.Q);const u=this.b0.p.distanceTo(this.P);this.bs=d.gec??kis(1.7+u/150,1.9,4.6);this.kemer=Math.min(46,u*.10);this.durdu=false;document.body.classList.remove('turdurdu');this.serbest=false;this.sesKur(i);this.panelGuncelle();}
  // --- ses. Iki oynatici donusumlu kullanilir ve ikisi de turu baslatan tiklamada bir kez calistirilir: iPhone sonradan acilan yeni oynaticiya ses cikartmaz
  sesHazirla(){if(this.E||typeof Audio==='undefined'||this.test)return;const n=400,b=new ArrayBuffer(44+n),v=new DataView(b),y=(o,t)=>{for(let k=0;k<t.length;k++)v.setUint8(o+k,t.charCodeAt(k));};y(0,'RIFF');v.setUint32(4,36+n,true);y(8,'WAVEfmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,8000,true);v.setUint32(28,8000,true);v.setUint16(32,1,true);v.setUint16(34,8,true);y(36,'data');v.setUint32(40,n,true);new Uint8Array(b,44).fill(128);
    const u=URL.createObjectURL(new Blob([b],{type:'audio/wav'}));this.E=[0,1].map(()=>{const a=new Audio(u);a.play().then(()=>{if(!a.dataset.y)a.pause();}).catch(()=>{});return a;});}
  sus(){for(const a of this.E||[])a.pause();this.a=null;}
  yol(i){return `varlik/ses/${dil?'en':'tr'}/${this.L[i].ad}.mp3`;}
  yukleSes(a,y){if(a.dataset.y===y)return a;a.pause();a.dataset.y=y;a.preload='auto';a.src=y;a.load();return a;}
  sesKur(i){this.sesBas=false;if(!this.E){this.a=null;return;}const y=this.yol(i),k=Math.max(0,this.E.findIndex(a=>a.dataset.y===y));this.a?.pause();const a=this.a=this.yukleSes(this.E[k],y);if(a.readyState>0)a.currentTime=0;a.muted=!this.sesli;if(i+1<this.L.length)this.yukleSes(this.E[1-k],this.yol(i+1));}
  sesVer(){this.sesBas=true;const a=this.a;if(!a)return;a.play().catch(()=>{if(this.a===a)this.a=null;});}
  sesAc(a){this.sesli=a;for(const e of this.E||[])e.muted=!a;this.panelGuncelle();}
  // --- durdur / surdur. Kullanici sahneyi tutarsa kamera serbest kalir, surdurunce tura geri doner
  dur(serbest){if(!this.acik)return;if(!this.durdu){this.durdu=true;this.a?.pause();document.body.classList.add('turdurdu');this.panelGuncelle();}if(serbest&&!this.serbest){this.serbest=true;this.kam.sur=null;this.kam.modGec('uc',null);this.kam.gecis=null;}}
  devam(){if(!this.acik||!this.durdu)return;this.durdu=false;document.body.classList.remove('turdurdu');this.ui.kapatKart();const K=this.kam.kam;if(this.serbest){this.serbest=false;this.geri={p:K.position.clone(),q:K.quaternion.clone(),fov:K.fov,yil:this.D.yil,t:0};}if(this.a&&this.sesBas)this.a.play().catch(()=>{});this.panelGuncelle();}
  // --- zaman ve kamera
  yilAt(d,f){const Y=d.yil;let i=0;while(i<Y.length-2&&Y[i+1][0]<=f)i++;const a=Y[i],b=Y[i+1]||a;if(a===b||a[1]===b[1])return a[1];const q=kis((f-a[0])/(b[0]-a[0]),0,1);if(Math.abs(b[1]-a[1])>900)return xYil(kar(yilX(a[1]),yilX(b[1]),yum2(q)));return kar(a[1],b[1],d.yum?yum2(q):q);}
  anahtar(o,yil,p,q){const v=o.v;if(o.t==='k'){const hy=this.arazi.yukseklik(v[0],v[1])+3,c=Math.cos(v[4]);p.set(v[0]+Math.sin(v[3])*c*v[2],hy+Math.sin(v[4])*v[2],v[1]+Math.cos(v[3])*c*v[2]);const z=this.arazi.yukseklik(p.x,p.z)+1.5;if(p.y<z)p.y=z;q.setFromRotationMatrix(M4.lookAt(p,V3.set(v[0],hy,v[1]),YUK));}else{p.set(v[0],o.t==='y'?v[2]:this.arazi.yukseklik(v[0],v[1])+v[2],v[1]);q.setFromEuler(EU.set(v[4],v[3],0,'YXZ'));}return v[5];}
  // duragin f anindaki kamera duruşu. Ayni turden iki anahtar arasinda degerler, farkli turde duruslar karisir
  poz(d,f,yil,p,q){const K=d.kam;let i=0;while(i<K.length-2&&K[i+1].f<=f)i++;let a=K[i],b=K[i+1]||a;if(b.kes){if(f<b.f)b=a;else a=b;}const s=a===b?0:kis((f-a.f)/(b.f-a.f),0,1),e=d.duz?s:yum2(s)*.55+s*.45;
    if(a===b)return this.anahtar(a,yil,p,q);if(a.t===b.t){const v=a.v.map((x,k)=>k===3?aciKar(x,b.v[3],e):kar(x,b.v[k],e));return this.anahtar({t:a.t,v},yil,p,q);}const f0=this.anahtar(a,yil,p,q),f1=this.anahtar(b,yil,P2,Q2);p.lerp(P2,yum(s));q.slerp(Q2,yum(s));return kar(f0,f1,yum(s));}
  // dik ekranda (telefon) konu yanlardan kesilmesin: gorus acisi biraz acilir
  genis(f){const a=this.kam.kam.aspect||1.7;return a>=1.3?f:2*Math.atan(Math.tan(f*Math.PI/360)*Math.min(1.5,Math.sqrt(1.3/a)))*180/Math.PI;}
  guncelle(dt){const D=this.D,d=this.L[this.i];if(this.durdu)return;const S=this.sure(this.i);
    if(this.a&&this.t>=ON&&!this.sesBas)this.sesVer();
    if(this.a&&this.sesBas&&this.a.readyState<2&&this.t>ON+.15&&(this.bekle=(this.bekle||0)+dt)<5){dt=0;}else this.bekle=0;
    this.t+=dt;if(this.a&&this.sesBas&&!this.a.paused&&!this.a.ended){const h=ON+this.a.currentTime-this.t;this.t+=h>.9?h/* cok yavas makine: sahne sese yetissin */:Math.max(-dt*.7/* ses geciktiyse sahne yavaslar ama geriye akmaz */,kis(h,-.5,.5)*(1-Math.exp(-dt*7)));}
    if(this.t>=S){if(this.i>=this.L.length-1)return this.bitir(true);return this.git(this.i+1);}
    this.kur(this.t/S,dt);this.panelGuncelle();}
  kur(f,dt=0){const D=this.D,d=this.L[this.i],B=this.b0,kg=B&&d.kesgir?.5:0,/* kesgir: kamera duvarlarin icinden gecmesin diye kararip acilarak girilir */e=!B?1:kg?(this.t<kg?0:1):yum2(this.t/this.bs);let y=this.yilAt(d,f);
    if(e<1&&B){const u=Math.abs(y-B.yil);y=u>900?xYil(kar(yilX(B.yil),yilX(y),e)):kar(B.yil,y,e);D.saat=kar(B.saat,d.saat,e);D.gun=kar(B.gun,d.gun,e);}else{D.saat=d.saat2!==undefined?kar(d.saat,d.saat2,f):d.saat;D.gun=d.gun;}
    if(d.asagi){let a=d.asagi[0][1];for(const q of d.asagi)if(f>=q[0])a=q[1];this.asagiKur(a);}else this.asagiKur('genis');
    if(d.kanit){const k=f>=d.kanit[0]&&f<d.kanit[1];if(k!==!!D.kanit)this.kanitAc(k);}else if(D.kanit)this.kanitAc(false);
    if(d.kesit){const q=d.kesit,g=yum2(kis((f-q.f0)/(q.f1-q.f0),0,1));if(!D.kesit&&f>=q.f0)this.kesitKur(true,q);if(D.kesit)this.kesit.o.it=kar(q.a,q.b,g);}else if(D.kesit)this.kesitKur(false);
    D.yil=y;this.arazi.zamanla(y);const fv=this.genis(this.poz(d,f,y,this.kP,this.kQ));this.fov=fv;
    if(B&&e<1){const g=kg?0:yum(this.t/this.bs);this.kP.lerpVectors(B.p,this.kP.clone(),g);this.kP.y+=Math.sin(g*Math.PI)*this.kemer;this.kQ.copy(B.q.clone().slerp(this.kQ,g));this.fov=kar(B.fov,fv,g);const z=this.arazi.yukseklik(this.kP.x,this.kP.z)+1.4;if(this.kP.y<z)this.kP.y=z;}
    if(this.geri){const G=this.geri;G.t+=dt/1.6;const g=yum(G.t);this.kP.lerpVectors(G.p,this.kP.clone(),g);this.kQ.copy(G.q.clone().slerp(this.kQ,g));this.fov=kar(G.fov,this.fov,g);D.yil=kar(G.yil,D.yil,g);if(G.t>=1)this.geri=null;}
    // kesmede kisa kararma
    let kr=kg?kis(1-Math.abs(this.t-kg)/kg,0,1):0;for(const k of d.kam)if(k.kes){const u=(f-k.f)*this.sure(this.i);kr=Math.max(kr,kis(1-Math.abs(u)/.42,0,1));}this.karart=kr;if(this.krE)this.krE.style.opacity=kr.toFixed(2);
    // hafif el titremesi: kamera donmus gibi durmasin
    const s=(this.sallan=(this.sallan||0)+dt);EU.set(Math.sin(s*.43)*.0016+Math.sin(s*.91)*.0008,Math.sin(s*.37+1.3)*.0020,0,'YXZ');this.kQ.multiply(Q2.setFromEuler(EU));
    this.kam.sur={p:this.kP,q:this.kQ,fov:this.fov};this.hedefYil=e<1?d.yil[0][1]:d.yil[d.yil.length-1][1];}
  // siradaki duragin yili: onceden yuklenir
  get sonraki(){const d=this.L?.[this.i+1];return d?d.yil[0][1]:null;}
  kesitKur(a,q){const D=this.D,k=this.kesit;D.kesit=a;k.acik=a;if(a){k.o.aci=q.aci??k.o.aci;k.o.it=q.a;k.yon=q.yon;}else k.yon=undefined;}
  asagiKur(g){if(this.D.asagi===g)return;this.D.asagi=g;this.asagiDegis(g);}
  // --- panel
  panel(){this.el?.remove();const e=this.el=document.createElement('div');e.className='tur';const IK={once:'<path d="M18 5L8 12l10 7zM6 5v14"/>',sonra:'<path d="M6 5l10 7-10 7zM18 5v14"/>',ses:'<path d="M4 9v6h4l5 4V5L8 9zM16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/>',sessiz:'<path d="M4 9v6h4l5 4V5L8 9zM17 9l5 6M22 9l-5 6"/>',kapat:'<path d="M6 6l12 12M18 6L6 18"/>'};this.IK=IK;const sv=k=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IK[k]}</svg>`;this.sv=sv;
    e.innerHTML=`<div class="kr"></div><p class="alty" aria-live="polite"></p><div class="dilim">${this.L.map((d,i)=>`<button type="button" data-i="${i}" aria-label="${i+1}/${this.L.length}" style="flex:${this.sure(i).toFixed(1)}"><i></i></button>`).join('')}</div><div class="turk">${[['once','tur_once'],['oyna','tur_dur'],['sonra','tur_sonra'],['ses','tur_ses'],['kapat','tur_kapat']].map(([a,b])=>`<button type="button" data-a="${a}" aria-label="${t(b)}" title="${t(b)}">${a==='oyna'?'':sv(a)}</button>`).join('')}</div>`;
    this.ui.kok.append(e);this.krE=e.querySelector('.kr');this.yaz=e.querySelector('.alty');this.dl=[...e.querySelectorAll('.dilim button')];e.querySelector('.dilim').onclick=a=>{const b=a.target.closest('button');if(b)this.git(+b.dataset.i);};
    e.querySelector('.turk').onclick=a=>{const b=a.target.closest('button');if(!b)return;const k=b.dataset.a;if(k==='once')this.git(this.t>4?this.i:this.i-1);else if(k==='sonra'){if(this.i>=this.L.length-1)this.bitir(true);else this.git(this.i+1);}else if(k==='oyna')this.durdu?this.devam():this.dur();else if(k==='ses')this.sesAc(!this.sesli);else this.bitir();};this._c=null;this._d=null;}
  cumle(){const d=this.L[this.i],C=d.c[dil?'en':'tr'],u=this.t-ON;let s=null;for(const c of C)if(u>=c[0]-.12&&u<c[1]+.9)s=c;return s;}
  panelGuncelle(){if(!this.el)return;const c=this.cumle();if(c!==this._c){this._c=c;this.yaz.textContent=c?c[2]:'';this.yaz.classList.remove('gor');void this.yaz.offsetWidth;if(c)this.yaz.classList.add('gor');}
    const S=this.sure(this.i);this.dl.forEach((b,i)=>{const w=i<this.i?100:i>this.i?0:this.t/S*100;if(b._w!==w){b._w=w;b.firstChild.style.width=w.toFixed(1)+'%';}});
    const z=(this.durdu?'d':'o')+(this.sesli?1:0)+dil;if(z!==this._d){this._d=z;const o=this.el.querySelector('[data-a=oyna]');o.innerHTML=this.durdu?'<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4l13 8-13 8z"/></svg>':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M8 5v14M16 5v14"/></svg>';o.title=t(this.durdu?'tur_devam':'tur_dur');o.setAttribute('aria-label',o.title);const q=this.el.querySelector('[data-a=ses]');q.innerHTML=this.sv(this.sesli?'ses':'sessiz');q.title=t(this.sesli?'tur_ses':'tur_sesac');q.setAttribute('aria-label',q.title);}}
  // deneme: i. duragin f anini kurar (ekran goruntusu ve test icin)
  async sina(i,f){this.test=true;await this.yukle();if(!this.acik)await this.basla(i);else this.git(i);this.b0=null;this.durdu=true;this.t=f*this.sure(i);this.kur(f);this.panelGuncelle();}
}
const V3=new T.Vector3(),P2=new T.Vector3(),Q2=new T.Quaternion(),M4=new T.Matrix4(),YUK=new T.Vector3(0,1,0),EU=new T.Euler();
