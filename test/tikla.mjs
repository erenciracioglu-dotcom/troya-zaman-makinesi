// Tiklama testi: ekrandaki her tur nesne tiklaninca dogru karti ve kaynagini gosteriyor mu? Kullanim: node test/tikla.mjs [--intel]
// Troya VI'da her canli turu, agac, tekne, kus, irmak, tarla, deniz ve her yapi turunden bir ornek bulunur, kamera karsisina konur, ekrandaki yerine tiklanir.
import {ac} from './ac.mjs';
const {p,kapat}=await ac({intel:process.argv.includes('--intel')});let kotu=0;
try{
  const S=await p.evaluate(async()=>{
    const Q=TROYA,H=Q.hayat,V=Q.v,az=Q.arazi,out=[];const kart=()=>{const k=document.querySelector('.kart');return k&&!k.hidden?{ad:k.querySelector('h2')?.textContent||'',kaynak:!!k.querySelector('.kyn'),guven:k.querySelector('.rozet')?.textContent||''}:null;};
    const bak=(x,y,z,u,yw,yk)=>{Q.ayarla({yil:-1310,gun:158,saat:10.2,kam:{mod:'uc',x:x+Math.sin(yw)*u,y:Math.max(y+yk,az.yukseklik(x+Math.sin(yw)*u,z+Math.cos(yw)*u)+1.2),z:z+Math.cos(yw)*u,yaw:yw,pit:0,fov:46}});const K=Q.kam;const kx=x+Math.sin(yw)*u,kz=z+Math.cos(yw)*u,ky=Math.max(y+yk,az.yukseklik(kx,kz)+1.2);Q.ayarla({kam:{mod:'uc',x:kx,y:ky,z:kz,yaw:yw,pit:Math.atan2(y-ky,u),fov:46}});Q.kareCiz(2);};
    const tik=(x,y,z)=>{const K=Q.kam.kam,v=K.position.clone().set(x,y,z).project(K);if(Math.abs(v.x)>.98||Math.abs(v.y)>.98||v.z>1)return null;return Q.secKart((v.x*.5+.5)*innerWidth,(.5-v.y*.5)*innerHeight);};
    const dene=(ad,adaylar,uygun)=>{let n=0;for(const a of adaylar){for(const yw of[.6,2.4,4.2]){n++;bak(a.x,a.y,a.z,a.u,yw,a.yk);const h=a.yer?a.yer():a;const s=tik(h.x,h.y,h.z);if(s&&uygun(s)){const k=kart();out.push({ad,ok:!!k&&!!k.ad&&k.kaynak&&!!k.guven,kart:k,n});return;}if(n>=18){out.push({ad,ok:false,son:s&&(s.ad||s.tur||''),n});return;}}}out.push({ad,ok:false,n});};
    const Y=V.doga.yasam,az_y=(x,z)=>az.yukseklik(x,z);
    for(const k of Object.keys(Y)){
      if(['mese','zeytin','sogut','cali'].includes(k)){const L=H.bitki.L.filter(a=>(a.t>2?'cali':H.bitki.tur[a.t].ad)===k&&Math.hypot(a.x,a.z)<1500).slice(0,6);dene(k,L.map(a=>{const h=H.bitki.tur[a.t].boy*a.s;return {x:a.x,y:a.y+h*.6,z:a.z,u:h*1.8+3,yk:.5};}),s=>s.tur==='yasam'&&s.ad===k);}
      else if(k==='tekne'){H.hava.tekneYer();const P=H.hava.tk[0].P.array;dene(k,[0,4,8].filter(i=>P[i]||P[i+2]).map(i=>({x:P[i],y:1.5,z:P[i+2],u:34,yk:4,yer:()=>({x:P[i],y:P[i+1]+.8,z:P[i+2]})})),s=>s.ad==='tekne');}
      else if(k==='kus'){const A=H.hava.kusA,B=H.hava.kusB;dene(k,[0,1,2,3].map(i=>{const f=()=>{const t=H.hava.ort.uSaniye.value*B[i*4+1]+B[i*4],R=A[i*4+3]*(1+.25*Math.sin(t*.63));return {x:A[i*4]+Math.cos(t)*R,y:A[i*4+1]+Math.sin(t*1.7+B[i*4])*4,z:A[i*4+2]+Math.sin(t)*R*.8};};return {...f(),u:24,yk:-6,yer:f};}),s=>s.ad==='kus');}
      else if(k==='duman'){dene(k,H.hava.ocak.slice(0,5).map(q=>({x:q[0],y:q[1]+2.4,z:q[2],u:14,yk:-1})),s=>s.ad==='duman');}
      else{const L=H.canli.A.filter(a=>(a.t==='boynuzlu'?'geyik':a.t)===k).slice(0,6);dene(k,L.map(a=>{if(a.x===undefined){const q=H.canli.yolda(a.yol,a.s);a.x=q[0];a.z=q[1];}const h=a.ins?1.0:.5;return {x:a.x,y:az_y(a.x,a.z)+h,z:a.z,u:a.ins?4.5:6,yk:1.2,yer:()=>({x:a.x,y:az_y(a.x,a.z)+h,z:a.z})};}),s=>s.ad===k);}
    }
    // zemin turleri
    const O=H.bitki.ortuC,ara=(f)=>{const L=[];for(let k=0;k<60000&&L.length<6;k++){const a=k*2.39996,d=170+k*.05,x=Math.cos(a)*d,z=Math.sin(a)*d;const q=O.bak(x,z);if(f(q,x,z))L.push({x,y:Math.max(q.y,az.deniz),z,u:14,yk:8});}return L;};
    dene('irmak',ara(q=>q.ir<-2&&!q.su),s=>!!s.irmak);dene('tarla',ara((q,x,z)=>q.tz>.8&&O.tarla(x,z).t===1&&O.tarla(x,z).kd>5),s=>!!s.ekin);dene('deniz',ara(q=>q.su&&q.kiy<-1||q.su),s=>s.tur==='deniz');
    // her yapi turunden bir parca
    const T={};Q.yapilar.parcalar.forEach((q,i)=>{if(q.e.evre!=='VI'||q.k==='hacim')return;const k=q.e.tur+'.'+q.k;(T[k]||(T[k]=[])).push([q,i]);});const yp=[];const boy=new Map();
    return {out,parca:Object.fromEntries(Object.entries(T).map(([k,L])=>[k,{n:L.length,kaynakli:L.filter(([q])=>q.q&&q.q.k&&q.q.tr&&q.q.en).length}]))};
  });
  for(const o of S.out){if(!o.ok)kotu++;console.log(o.ok?'gecti':'KALDI',o.ad.padEnd(9),o.kart?`${o.kart.ad} | ${o.kart.guven}`:`(son: ${o.son||'-'})`,`${o.n}. denemede`);}
  const P=Object.entries(S.parca);let eks=0;for(const [k,q] of P)if(q.n!==q.kaynakli){eks++;console.log('KAYNAKSIZ PARCA',k,q);}console.log(`canli ve zemin: ${S.out.length-kotu}/${S.out.length} gecti; yapi parca turu: ${P.length}, kaynagi ya da aciklamasi eksik: ${eks}`);kotu+=eks;
}catch(e){console.log('KIRIK',e.message);kotu++;}finally{await kapat();}process.exit(kotu?1:0);
