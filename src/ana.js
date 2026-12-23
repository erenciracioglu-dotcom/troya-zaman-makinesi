// Troya Zaman Makinesi: ana dongu ve baglanti noktasi.
import * as T from '../varlik/kutuphane/three.module.js';
import {yukle,sdk,yer} from './veri.js';
import {Gok} from './gok.js';
import {Arazi,katmanUst} from './arazi.js';
import {Yapilar} from './yapi.js';import {IcZemin} from './iczemin.js';
import {Golge} from './golge.js';
import {Son} from './son.js';
import {Kamera} from './kamera.js';
import {Kesit} from './kesit.js';
import {Arayuz} from './arayuz.js';
import {Hayat} from './hayat.js';
import {dokuYerTut,dokuYukle} from './doku.js';
import {Maskeler,irmakDoku,gurultuDoku} from './maske.js';
import {t,iki,dil,dilKur,yilYaz} from './metin.js';
const SOR=new URLSearchParams(location.search),kis=(x,a,b)=>Math.min(b,Math.max(a,x));
let kayit={};try{kayit=JSON.parse(localStorage.getItem('troya')||'{}');}catch{}
dilKur(SOR.get('dil')||kayit.dil||((navigator.language||'tr').startsWith('tr')||/Istanbul/.test(Intl.DateTimeFormat().resolvedOptions().timeZone||'')?'tr':'en'));
const $=s=>document.querySelector(s);const yk=$('#yukle'),ykY=yk.querySelector('.yk2'),ykK=[...yk.querySelectorAll('.kt i')];
const ilerle=(p,m)=>{performance.mark('adim '+p.toFixed(2));ykK.forEach((e,i)=>e.classList.toggle('v',p*9>=i+.5));if(m)ykY.textContent=t(m);return new Promise(r=>setTimeout(r,0));};
const D={yil:+(SOR.get('yil')||-1310),gun:+(SOR.get('gun')||158),saat:+(SOR.get('saat')||17.9),mod:'kus',kanit:false,kesit:false,karsi:null,asagi:'genis',kiyi:'kayan',kaliteSec:SOR.get('kalite')||kayit.kalite||'O',kalite:1,oynuyor:false,tersX:!!kayit.tersX,tersY:!!kayit.tersY};
async function basla(){
  const tuval=$('#sahne');let rend;try{rend=new T.WebGLRenderer({canvas:tuval,antialias:false,alpha:false,depth:false,powerPreference:'high-performance',preserveDrawingBuffer:SOR.has('test')});}catch(e){return hata(t('webgl'));}
  rend.debug.checkShaderErrors=SOR.has('test');rend.debug.onShaderError=(gl,p,v,f)=>{const l=s=>gl.getShaderInfoLog(s);console.error('GOLGELENDIRICI',l(v),l(f),gl.getProgramInfoLog(p));(window.HATA=window.HATA||[]).push((l(v)||'')+(l(f)||''));};
  tuval.addEventListener('webglcontextlost',e=>{console.error('BAGLAM KAYBI',performance.now()|0);(window.HATA=window.HATA||[]).push('baglam kaybi');});
  rend.autoClear=true;rend.outputColorSpace=T.LinearSRGBColorSpace;rend.toneMapping=T.NoToneMapping;rend.info.autoReset=false;
  const gl=rend.getContext(),dbg=gl.getExtension('WEBGL_debug_renderer_info'),kart=dbg?gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL):'';D.kart=kart;
  D.dokunmatik=matchMedia('(pointer:coarse)').matches;D.tel=D.dokunmatik&&(/Adreno|Mali|PowerVR|Xclipse|Apple GPU/i.test(kart)||Math.min(screen.width,screen.height)<820);const oto=D.tel?0:/NVIDIA|GeForce|RTX|Radeon RX|Apple M[1-9]/i.test(kart)?2:/SwiftShader|llvmpipe|Basic Render/i.test(kart)?0:1;D.kalite=D.kaliteSec==='O'?oto:+D.kaliteSec;
  await ilerle(.05,'yuk_arazi');const v=await yukle(p=>ilerle(p*.6));
  const ort={uGunes:{value:new T.Vector3()},uGunesR:{value:new T.Vector3()},uSH:{value:[0,1,2,3].map(()=>new T.Vector3())},uGoz:{value:new T.Vector3()},uYil:{value:D.yil},uSaniye:{value:0},uRuzgar:{value:new T.Vector4(.6,-.8,1,0)},uKesit:{value:new T.Vector4(0,0,0,-1e9)},uKanit:{value:new T.Vector4(0,0,0,0)},uSis:{value:new T.Vector4(3.3e-5,900,0,1.4e-5)},uMevsim:{value:new T.Vector4(.6,.4,.5,1)},uGokLUT:{value:null},uGur:{value:gurultuDoku()}};
  const gok=new Gok(rend);ort.uGunes.value=gok.gunes;ort.uGunesR.value=gok.gunesR;ort.uSH.value=gok.SH;ort.uGokLUT.value=gok.lut.texture;
  const GB=[1024,1536,2048][D.kalite];const golge=new Golge(rend,ort,GB);golge.tasarruf=D.kalite<2;const doku=dokuYerTut();const tanim={doku,GO:[4,5,12][D.kalite],kalite:D.kalite};
  const arazi=new Arazi(v,ort);arazi.kaliteP=D.kalite;const sahne=new T.Scene();sahne.matrixWorldAutoUpdate=false;
  await ilerle(.42,'yuk_yapi');const yapilar=new Yapilar(v,ort,arazi,tanim);sahne.add(yapilar.grup,yapilar.camG,yapilar.telG);const icZemin=new IcZemin(yapilar,arazi,tanim.kalite);
  arazi.u.uIrmak.value=irmakDoku(v.doga,arazi.A.kiyi);const cevre=yapilar.cevre,maskeler=new Maskeler(arazi,cevre,[2,3,4][D.kalite]);yapilar.isciKur({irmak:arazi.u.uIrmak.value.userData,gur:ort.uGur.value.userData});
  let zorla=2;const hayat=new Hayat({v,ort,arazi,yapilar,cevre,maskeler,tanim,D,rend,sahne});hayat.iste(cevre.evre(D.yil));
  await ilerle(.62);const zem=arazi.kur({...doku,GO:tanim.GO,kalite:D.kalite});sahne.add(zem,arazi.ufuk());hendekKur(arazi,yapilar);
  const kesit=new Kesit(arazi,ort,tanim);sahne.add(kesit.mesh,kesit.yer);sahne.add(gok.kubbe(ort));const son=new Son(rend,D.kalite);const kam=new Kamera(tuval,arazi,yapilar,D);
  await ilerle(.72,'yuk_doku');const boy=[512,1024,1024][D.kalite];try{await dokuYukle(rend,doku,boy,p=>ilerle(.72+.2*p),[2,4,8][D.kalite]);}catch(e){console.warn('doku yok',e.message);}
  await hayat.kur();hayat.degisti=()=>{zorla=Math.max(zorla,2);};
  sahne.updateMatrixWorld(true);let liste=[];const listele=()=>{liste=[];sahne.traverse(m=>{if(m.userData.golge)liste.push(m);if(m.userData.katman!==undefined)m.layers.mask=m.userData.katman;else if(m.userData.golge&&m.userData.tur!=='yapi')m.layers.enable(1),m.layers.enable(2);});};listele();yapilar.degisti=()=>{listele();zorla=Math.max(zorla,1);};
  const ui=new Arayuz($('#ara'),D,v,arazi,{
    evre:y=>v.evreler.find(e=>y>=e.bas&&y<e.son)||(y>=1870?v.evreler[v.evreler.length-1]:null),kesit,dil:a=>sakla({dil:a}),yil:(y,cek,dur)=>{D.oynuyor=false;D.karsi=D.karsi;if(dur)yilGit(y);else{gecisY=null;D.yil=y;}},oynat:()=>{D.oynuyor=!D.oynuyor;gecisY=null;if(D.oynuyor&&D.yil>2022)D.yil=-3000;},sec:()=>{yapilar.U.uSecili.value=-1;},
    gorus:(a,g)=>{if(a==='kiyi'){D.kiyi=g;arazi.gorus=g;}else if(a==='asagi_sehir'){D.asagi=g;yapilar.asagi=g;hayat.asagi();}zorla=3;},
    ayar:(k,d)=>{if(k==='saat'||k==='gun')D[k]=d;else if(k==='kIt')kesit.o.it=d;else if(k==='kAc')kesit.o.aci=d/57.2958;else if(k==='tersX'||k==='tersY'){D[k]=d;sakla({[k]:d});tersKur();}else if(k==='kalite'){sakla({kalite:d});const u=new URL(location.href);u.searchParams.set('kalite',d);u.searchParams.set('yil',Math.round(D.yil));location.href=u;}else if(k==='sol'||k==='sag'){D.karsi=[...D.karsi];D.karsi[k==='sol'?0:1]=d;}},
    dugme:a=>dugme(a),cubuk:(x,y)=>{kam.cubuk[0]=x;kam.cubuk[1]=y;},zipla:()=>kam.zipla()});
  const tersKur=()=>{kam.ters[0]=D.tersX?-1:1;kam.ters[1]=D.tersY?-1:1;};tersKur();document.addEventListener('pointerlockchange',()=>document.body.classList.toggle('kilitli',document.pointerLockElement===tuval));
  D.modDegisti=m=>{D.mod=m;ui.ip(m);ui.guncelle();};D.dokundu=()=>{};
  let gecisY=null;function yilGit(y){const f=Math.abs(y-D.yil);gecisY={a:D.yil,b:y,t:0,s:kis(1.2+f/420,1.4,4.5)};}
  function dugme(a){if(a==='kus'||a==='uc'||a==='yuru')kam.modGec(a);else if(a==='kanit')kanitAc(!D.kanit);else if(a==='kesit'){D.kesit=!D.kesit;kesit.acik=D.kesit;if(D.kesit){kesit.yon=undefined;const b=kesit.o.aci;const n=[-Math.sin(b),Math.cos(b)],s=(kam.kam.position.x*n[0]+kam.kam.position.z*n[1])>0?1:-1;kam.modGec('kus',{hx:kesit.o.cx-10*n[0]*s,hz:kesit.o.cz,u:112,yaw:Math.atan2(n[0]*s,n[1]*s)+.20,pit:.085,fov:42});ui.pencere('kesit');}else ui.pen.hidden=true;zorla=2;}
    else if(a==='karsi'){D.karsi=D.karsi?null:[Math.round(D.yil),D.yil<100?180:-1310];ui.pen.hidden=true;if(D.karsi){D.karsi=[ustEvre(D.karsi[0]),D.karsi[1]];ui.pencere('karsi');}boyutla();}else if(a==='tartisma'){if(ui.cek.hidden)ui.tartisma();else ui.cek.hidden=true;}else ui.pencere(a);ui.guncelle();}
  const ustEvre=y=>(v.evreler.find(e=>y>=e.bas&&y<e.son)||v.evreler[3]).durak;
  let dalga=null;function kanitAc(a){D.kanit=a;const p=kam.mod==='kus'?[kam.k.hx,kam.k.hz]:[kam.p.x,kam.p.z];ort.uKanit.value.z=p[0];ort.uKanit.value.w=p[1];dalga={a,r:a?0:Math.max(260,kam.kam.userData.yuk*3),t:0};if(a){ort.uKanit.value.x=1;ort.uKanit.value.y=0;}ui.guncelle();}
  addEventListener('keydown',e=>{if(/INPUT|SELECT|TEXTAREA/.test(e.target.tagName)&&e.target.type!=='range')return;if(e.ctrlKey||e.metaKey||e.altKey)return;const k=e.key.toLowerCase();const m={1:'kus',2:'uc',3:'yuru',k:'kanit',x:'kesit',c:'karsi'}[k];if(m)dugme(m);else if(k==='o')ui.oyna.click();else if(k==='h')document.body.classList.toggle('gizli');else if(k==='f')kam.kilit();else if((k==='arrowleft'||k==='arrowright')&&kam.mod==='kus'){const L=v.evreler;let i=L.findIndex(x=>D.yil>=x.bas&&D.yil<x.son);if(i<0)i=L.length-1;i=kis(i+(k==='arrowright'?1:-1),0,L.length-1);yilGit(L[i].durak);}else if(k==='escape'){ui.kapatKart();ui.pen.hidden=true;ui.cek.hidden=true;yapilar.U.uSecili.value=-1;}});
  // --- secim
  const secRT=new T.WebGLRenderTarget(1,1,{type:T.FloatType,format:T.RGBAFormat,minFilter:T.NearestFilter,magFilter:T.NearestFilter}),secB=new Float32Array(4);
  function isin(cx,cy){const r=tuval.getBoundingClientRect(),w=D.karsi?r.width/2:r.width,x0=D.karsi&&cx>r.width/2?r.width/2:0;const n=new T.Vector3((cx-x0)/w*2-1,1-(cy-r.top)/r.height*2,.5).unproject(kam.kam).sub(kam.kam.position).normalize();return n;}
  function sec(cx,cy){const r=tuval.getBoundingClientRect(),w=D.karsi?r.width/2:r.width,sagda=D.karsi&&cx>w;if(D.karsi){zamanKur(D.karsi[sagda?1:0]);kam.donemGoz(D.karsi[sagda?1:0]);}const K=kam.kam,x=sagda?cx-w:cx;K.setViewOffset(w,r.height,x,cy-r.top,1,1);const gor=[];sahne.traverse(m=>{if(m.isMesh){gor.push([m,m.visible,m.material]);if(m.userData.tur==='yapi'&&m.visible&&gorunur(m))m.material=yapilar.mSec;else m.visible=false;}});const o=rend.getClearColor(new T.Color()),a=rend.getClearAlpha();rend.setClearColor(0,0);rend.setRenderTarget(secRT);rend.clear();rend.render(sahne,K);rend.readRenderTargetPixels(secRT,0,0,1,1,secB);rend.setRenderTarget(null);rend.setClearColor(o,a);for(const [m,g,z] of gor){m.visible=g;m.material=z;}K.clearViewOffset();
    const d=isin(cx,cy);const z=arazi.isin(K.position,d);const id=Math.round(secB[0]);let sonuc=null;if(id>0&&(!z||secB[1]<z.u+.35||kam.kesik(z.x,z.z))){const p=yapilar.parcalar[id-1];sonuc={tur:'yapi',id:id-1,p,u:secB[1]};}else if(z){sonuc=z;ortuBak(z);}const h=hayat.isin?.(K.position,d,sonuc?sonuc.u:Infinity);if(D.karsi)kam.gozGeri();return h||sonuc;}
  function ortuBak(z){const O=hayat.bitki?.ortuC;if(!O||z.tur==='deniz')return;const q=O.bak(z.x,z.z);if(q.su)return;if(q.ir<=.5){let en=1e9;for(const r of v.doga.irmaklar){const P=r.yol||r.n;for(let i=0;i<P.length-1;i++){const a=P[i],b=P[i+1],X=b[0]-a[0],Z=b[1]-a[1],t=kis(((z.x-a[0])*X+(z.z-a[1])*Z)/(X*X+Z*Z||1),0,1),u=Math.hypot(z.x-a[0]-X*t,z.z-a[1]-Z*t);if(u<en){en=u;z.irmak=r;}}}}else if(q.tz>.5)z.ekin=O.tarla(z.x,z.z).t;}
  function secKart(x,y){const s=sec(x,y);if(!s){ui.kapatKart();yapilar.U.uSecili.value=-1;return null;}ui.pen.hidden=true;if(s.tur==='yapi'){yapilar.U.uSecili.value=s.p.e._i;ui.yapiKart(s.p,s.u);}else{yapilar.U.uSecili.value=-1;if(s.tur==='yasam')ui.yasamKart(s);else ui.zeminKart(s);}return s;}
  // --- boyut ve olcek
  let W=0,H=0,olcek=+(SOR.get('olcek')||1),sabitOlcek=SOR.has('olcek');function boyutla(){const w=innerWidth,h=innerHeight,p=Math.min(devicePixelRatio||1,D.tel?1.6:[1,1.25,1.5][D.kalite]);W=Math.round(w*p);H=Math.round(h*p);rend.setSize(W,H,false);kam.kam.aspect=(D.karsi?w/2:w)/h;const a=Math.max(320,Math.round(W*olcek/2)*2),b=Math.max(200,Math.round(H*olcek/2)*2);son.boyutla(a,b);yapilar.U.uEkran.value.set(a/2/(D.karsi?2:1),b/2,Math.max(1,b/1000),0);zorla=2;}addEventListener('resize',boyutla);boyutla();
  function zamanKur(y){ort.uYil.value=y;arazi.zamanla(y);maskeler.sec(y);}
  const mevsimT=[[.62,0,.0],[.78,.05,0],[.95,.0,0],[1,.0,.05],[.80,.15,.35],[.36,.55,.95],[.12,.85,1],[.06,1,.95],[.07,.95,.8],[.22,.7,.5],[.45,.35,.2],[.58,.1,.05]],yapT=[.05,.05,.25,.75,1,1,1,1,1,.85,.45,.12];
  function mevsim(g){const m=(g/365*12-.5+12)%12,i=Math.floor(m),f=m-i,a=mevsimT[i],b=mevsimT[(i+1)%12];ort.uMevsim.value.set(a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f,a[2]+(b[2]-a[2])*f,yapT[i]+(yapT[(i+1)%12]-yapT[i])*f);}
  let sg=-1,ss=-1;function gokKur(){if(Math.abs(sg-D.gun)>.01||Math.abs(ss-D.saat)>.004){sg=D.gun;ss=D.saat;gok.ayarla(D.gun,D.saat);mevsim(D.gun);zorla=Math.max(zorla,1);}}
  // pozlama: zemin aydinligi + bakilan yondeki gok (gunese bakinca goz kisilir)
  const bakV=new T.Vector3();const pozHes=()=>{let L=gok.parlaklik;const K=kam.kam,d=K.getWorldDirection(bakV),S=gok.gunes,w=D.karsi?0:.42*kis(.5+d.y/Math.max(.2,Math.hypot(d.x,d.z))/(2*Math.tan(K.fov*Math.PI/360)),0,1);if(w>.02&&S.y>-.05){const a=Math.atan2(d.z,d.x);let g=0;for(const k of[-.42,0,.42]){const c=gok.gokJS([Math.cos(a+k)*.99,.141,Math.sin(a+k)*.99],[S.x,S.y,S.z]);g+=(.2126*c[0]+.7152*c[1]+.0722*c[2])/3;}L=L*(1-w)+Math.max(L,g)*w;}const gy=kis((S.y-.30)/.45,0,1),al=kis((.05-S.y)/.17,0,1);return .90/Math.pow(Math.max(L,.0015),.93)*(1+.32*gy*gy*(3-2*gy))*(1-.62*al*al*(3-2*al))*(D.poz||1);}; // gunes batinca goz tam alisamaz: alacakaranlik los kalir
  // yuksek gunes: Ege ogleni parlaktir
 let poz=null;
  const cizS=new T.Vector3(),hzR=new T.Vector3();let saniye=0;
  function ciz(dt){
    rend.info.reset();gokKur();const K=kam.kam;ort.uGoz.value.copy(K.position);ort.uSaniye.value=saniye;kesit.ayarla(ort,zorla?K.position:undefined);const hedefP=pozHes();poz=poz===null||zorla>1?hedefP:poz+(hedefP-poz)*(1-Math.exp(-dt*2.5));
    const goz=K.position;const PN=D.karsi?D.karsi:[D.yil];yapilar.inceYurut(PN,goz);const R=son.hdr;const w=son.boyut[0],h=son.boyut[1];
    for(let i=0;i<PN.length;i++){zamanKur(PN[i]);if(D.karsi){D.icinde=D.icinde||[];D.icinde[i]=kam.donemGoz(PN[i]);ort.uGoz.value.copy(K.position);}yapilar.guncelle(goz,PN[i],[60,110,230][D.kalite]);arazi.pisir(rend,i);icZemin.ciz(rend,i,PN[i],goz,yapilar.asagi==='dar');hayat.guncelle?.(dt,goz,PN[i],K,zorla>1);golge.ciz(sahne,liste.filter(gorunur),K,gok.gunes,PN.length>1||zorla>0||!!gecisY||D.oynuyor);const x0=Math.round(i*w/PN.length),x1=Math.round((i+1)*w/PN.length);R.viewport.set(x0,0,x1-x0,h);R.scissor.set(x0,0,x1-x0,h);R.scissorTest=true;rend.setRenderTarget(R);rend.autoClear=false;rend.clear(true,true,false);rend.render(sahne,K);}
    if(D.karsi){kam.gozGeri();ort.uGoz.value.copy(K.position);}
    rend.autoClear=true;R.viewport.set(0,0,w,h);R.scissorTest=false;cizS.copy(gok.gunes).multiplyScalar(1e4).add(goz).project(K);const on=K.getWorldDirection(hzR).dot(gok.gunes);const hz=D.karsi?0:kis((on-.35)*1.8,0,1)*kis(1.15-gok.gunes.y*1.7,0,1)*(gok.gunes.y>-.02?1:0)*.10;hzR.copy(gok.gunesR).multiplyScalar(poz*.055);son.uygula(K,null,{poz,hz,gx:cizS.x*.5+.5,gy:cizS.y*.5+.5,hzR,zaman:saniye,keskin:.10+.12*(1-olcek),ao:D.karsi?0.0:.95});if(zorla>0)zorla--;
  }
  const gorunur=m=>{let a=m;while(a){if(!a.visible)return false;a=a.parent;}return true;};
  function ilerlet(dt){saniye+=dt;if(gecisY){gecisY.t+=dt/gecisY.s;const q=Math.min(1,gecisY.t),e=q*q*(3-2*q);D.yil=gecisY.a+(gecisY.b-gecisY.a)*e;if(q>=1){D.yil=gecisY.b;gecisY=null;}}else if(D.oynuyor){const h=D.yil>500&&D.yil<1865?220:D.yil>1865?9:D.yil<-900&&D.yil>-2920?26:48;D.yil+=dt*h;if(D.yil>=2026){D.yil=2026;D.oynuyor=false;}}
    if(dalga){dalga.t+=dt;const s=Math.max(120,kam.kam.userData.yuk*2.6);if(dalga.a){dalga.r+=dt*(s*.55+dalga.r*1.4);if(dalga.r>3000)dalga={a:1,r:1e6,t:0,bit:1};}else{dalga.r-=dt*(s*.7+dalga.r*1.5);if(dalga.r<0){ort.uKanit.value.x=0;dalga=null;}}if(dalga){ort.uKanit.value.y=dalga.r;if(dalga.bit)dalga=null;}zorla=Math.max(zorla,1);}
    kam.guncelle(dt,D.yil);if(kam.tiklama){const c=kam.tiklama;kam.tiklama=null;secKart(c.x,c.y);}if(kam.cift){const c=kam.cift;kam.cift=null;if(kam.mod==='kus'){const z=arazi.isin(kam.kam.position,isin(c.x,c.y));if(z){kam.kh.hx=z.x;kam.kh.hz=z.z;kam.kh.u=Math.max(14,kam.kh.u*.45);}}}}
  // --- karsilastirma ve kesit etiketleri
  const eti=document.createElement('div');eti.style.cssText='position:absolute;inset:0;pointer-events:none';let etiS='';function etiketler(){let h='';if(D.karsi){h=`<div class="bolme"></div>`+D.karsi.map((y,i)=>{const e=v.evreler.find(a=>a.durak===y);const ic=kam.mod==='yuru'&&D.icinde?.[i];return `<div class="kbas" style="left:${25+50*i}%">${e?iki(e.ad):''}<small>${yilYaz(y)}</small>${ic?`<em>${t('icinde').replace('{}',iki(ic.ad))}</em>`:''}</div>`;}).join('');}else if(D.kesit){const o=kesit.o,c=Math.cos(o.aci),s=Math.sin(o.aci),n=[-s*o.it,c*o.it];const ad=['','I','II','III','IV','V','VI','VIIa','VIIb','VIII','IX'];const C=arazi.u.uCekK.value;const kt=katmanUst,son_=Math.min(10,Math.max(kt(C.x),C.z>.5?kt(C.y):kt(C.x)));const P=new T.Vector3();for(let k=1;k<=son_;k++){let en=[-9e8,0,0];for(let q=-78;q<=78;q+=4){const x=o.cx+n[0]+c*q,z=o.cz+n[1]+s*q;let mn=1e9,al=1e9;const kz=D.yil>1871?arazi.cekirdek(x,z,11):arazi.yukseklik(x,z);mn=al=Math.min(kz,arazi.yukseklik(x,z));for(let j=son_;j>=k;j--)mn=Math.min(mn,arazi.cekirdek(x,z,j));for(let j=son_;j>=k-1;j--)al=Math.min(al,arazi.cekirdek(x,z,j));const kl=mn-al;const d=kl<.55?-1e9:.55+Math.min(kl,2.4)-Math.abs(q+7*k-38)*.022;if(d>en[0])en=[d,(mn+al)/2,x,z];}if(en[2]===0&&en[1]===0)continue;P.set(en[2],en[1],en[3]).project(kam.kam);if(P.z<1&&Math.abs(P.x)<1.05&&Math.abs(P.y)<1.05)h+=`<div class="katad" style="left:${((P.x*.5+.5)*100).toFixed(2)}%;top:${((.5-P.y*.5)*100).toFixed(2)}%">${ad[k]}</div>`;}}
    if(h!==etiS){etiS=h;eti.innerHTML=h;}if(!eti.isConnected)$('#ara').prepend(eti);}
  // --- dongu
  let son_t=0,ort_dt=16,sayac=0;const DUR=SOR.has('dur');
  // ekran karti suresi: cozunurluk yalniz kart yetismiyorsa duser; kare kacmiyorsa yavasca geri cikar, takilirsa bir sure o degerde kalir
  const TQ=DUR?null:gl.getExtension('EXT_disjoint_timer_query_webgl2');let tq=null,tqB=0,gpuO=0;let tv=1,tvT=0,tvN=0,tvM='';
  const tqOku=()=>{if(!tq||!tqB||!gl.getQueryParameter(tq,gl.QUERY_RESULT_AVAILABLE))return;if(!gl.getParameter(TQ.GPU_DISJOINT_EXT)){const m=gl.getQueryParameter(tq,gl.QUERY_RESULT)/1e6;gpuO=gpuO?gpuO+(m-gpuO)*.25:m;}gl.deleteQuery(tq);tq=null;tqB=0;};
  function kare(ts){requestAnimationFrame(kare);if(DUR||document.hidden)return;const ham=ts-son_t;if(ham<12.4)return;son_t=ts;const dt=Math.min(.1,ham/1000);ort_dt+=(ham-ort_dt)*.06;if(TQ)tqOku();const ol=TQ&&!tq&&sayac%4===0;if(ol){tq=gl.createQuery();gl.beginQuery(TQ.TIME_ELAPSED_EXT,tq);}ilerlet(dt);ciz(dt);if(ol){gl.endQuery(TQ.TIME_ELAPSED_EXT);tqB=1;}if(++sayac%3===0){ui.guncelle();}if(D.karsi||D.kesit||etiS)etiketler();
    if(!sabitOlcek&&sayac%45===0&&sayac>90){const e=olcek;if(D.mod!==tvM){tvM=D.mod;tvT=0;tvN=0;}const yavas=gpuO?ort_dt>18.2&&gpuO>12.5:ort_dt>21,bol=gpuO?ort_dt<17.4:ort_dt<15.2;if(yavas&&olcek>.5){olcek=Math.max(.5,olcek*.9);tv=olcek;tvT=ts+Math.min(120,15*2**tvN++)*1000;}else if(bol&&olcek<(ts>tvT?1:tv)-.005)olcek=Math.min(ts>tvT?1:tv,olcek*1.06);if(Math.abs(e-olcek)>.01)boyutla();}}
  function sakla(o){kayit={...kayit,...o};try{localStorage.setItem('troya',JSON.stringify(kayit));}catch{}}
  // --- deneme kancasi (ekran goruntusu ve olcum betikleri icin)
  window.TROYA={D,v,arazi,yapilar,icZemin,kam,gok,son,golge,sahne,rend,ort,kesit,hayat,cevre,maskeler,ui,yer,sdk,sec,secKart,dugme,yilGit,kanitAc,boyutla,ilerlet,ciz,listele:()=>{listele();sahne.updateMatrixWorld(true);},poz:()=>poz,
    // ince ayrinti hazir olana kadar bekler (ekran goruntusu ve testler icin)
    async inceBekle(){yapilar.acele=true;for(let i=0;i<1200;i++){const Y=D.karsi||[D.yil];yapilar.inceYurut(Y,kam.kam.position);if(hayat.tamam(Y)&&yapilar.inceTamam())break;await new Promise(r=>setTimeout(r,20));}yapilar.acele=false;zorla=3;return (yapilar.sure_|0)+' ms';},olcekKur:o=>{olcek=o;sabitOlcek=true;boyutla();},
    ayarla(o){for(const k of['yil','saat','gun','poz','karsi'])if(k in o)D[k]=o[k];gecisY=null;if('kanit' in o){D.kanit=!!o.kanit;ort.uKanit.value.set(o.kanit?1:0,o.kanit===true?1e6:(o.kanit||0),o.kc?.[0]||0,o.kc?.[1]||0);dalga=null;}if('kesit' in o){D.kesit=!!o.kesit;kesit.acik=D.kesit;if(o.kesit&&typeof o.kesit==='object')Object.assign(kesit.o,o.kesit);kesit.yon=undefined;}if(o.kam)kam.kur(o.kam,true);if('gri' in o)yapilar.U.uGri.value=o.gri?1:0;boyutla();ilerlet(1e-4);zorla=3;ui.guncelle(true);etiketler();},
    hizDurum:()=>({kare:sayac,olcek,gpu:gpuO}),kareCiz(n=2,dt=.016){for(let i=0;i<n;i++){zorla=Math.max(zorla,1);ilerlet(dt);ciz(dt);}gl.finish();etiketler();},
    olc(n=60,dt=.016){const px=new Uint8Array(4),t0=performance.now();for(let i=0;i<n;i++){ilerlet(dt);ciz(dt);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);}return (performance.now()-t0)/n;}};
  const bk=SOR.get('mod');kam.kur(bk==='yuru'?{mod:'yuru',...araYer(9372,10728),yaw:Math.PI,pit:0}:{mod:'kus',hx:6,hz:4,u:300,yaw:.62,pit:.46,fov:48},true);
  await ilerle(.97);zamanKur(D.yil);arazi.pisir(rend);rend.compile(sahne,kam.kam);zorla=3;ciz(.016);await ilerle(1);yk.classList.add('bitti');setTimeout(()=>yk.remove(),1300);ui.guncelle(true);window.TROYA.hazir=true;try{sessionStorage.removeItem('troya_yenile');}catch{}requestAnimationFrame(kare);
  function araYer(r,h){const p=yer(r,h);return {x:p[0],z:p[1]};}
}
function hendekKur(arazi,yapilar){const U=arazi.hendekU;let n=0;for(const h of yapilar.hendekler)for(let i=0;i<h.P.length-1&&n<80;i++){const a=h.P[i],b=h.P[i+1];U.uHendek.value[n].set(a[0],a[1],b[0],b[1]);U.uHendekZ.value[n].set(h.w,0,h.z.yapim[1],h.z.son?h.z.son[1]:9999);n++;}U.uHendekN.value=n;
  // kaba uzaklik haritasi: golgelendirici ancak hendegin yakininda tek tek parcalara bakar
  let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(let i=0;i<n;i++){const s=U.uHendek.value[i];x0=Math.min(x0,s.x,s.z);x1=Math.max(x1,s.x,s.z);z0=Math.min(z0,s.y,s.w);z1=Math.max(z1,s.y,s.w);}x0-=24;z0-=24;x1+=24;z1+=24;const N=384,d=new Uint8Array(N*N);for(let j=0;j<N;j++)for(let i=0;i<N;i++){const x=x0+(i+.5)/N*(x1-x0),z=z0+(j+.5)/N*(z1-z0);let m=1e9;for(let k=0;k<n;k++){const s=U.uHendek.value[k],bx=s.z-s.x,bz=s.w-s.y,px=x-s.x,pz=z-s.y,t=Math.min(1,Math.max(0,(px*bx+pz*bz)/(bx*bx+bz*bz)));m=Math.min(m,Math.hypot(px-bx*t,pz-bz*t)-U.uHendekZ.value[k].x);}d[j*N+i]=Math.min(255,Math.max(0,m*8));}
  const t=new T.DataTexture(d,N,N,T.RedFormat);t.minFilter=t.magFilter=T.LinearFilter;t.needsUpdate=true;U.uHenD={value:t};U.uHenB={value:new T.Vector4(x0,z0,x1-x0,z1-z0)};arazi.henG={d,N,x0,z0,gx:x1-x0,gz:z1-z0};}
function hata(m){yk.innerHTML=`<div class="hata"><h2>${t('hata')}</h2><p>${m}</p></div>`;}
basla().catch(e=>{console.error(e);window.HATA=(window.HATA||[]).concat([String(e.stack||e)]);hata(e.message);});
