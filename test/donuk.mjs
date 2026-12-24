// Zaman durunca havada parca kaliyor mu? Her gecis icin: oynat, akarken goruntu al, durdur, oturunca bir daha al.
// Kullanim: node test/donuk.mjs [--intel]   Goruntuler: test/cikti/donuk_<ad>_akar.jpg ve _durur.jpg
import {ac,BU} from './ac.mjs';import path from 'node:path';
const intel=process.argv.includes('--intel'),{p,kapat}=await ac({boy:'1600x900',kalite:intel?1:2,intel,canli:true});const bek=ms=>new Promise(r=>setTimeout(r,ms));let kotu=0;
const k=(hx,hz,u,yaw,pit,fov=46)=>({mod:'kus',hx,hz,u,yaw,pit,fov});
const L=[['vi_surlar',-1492,1.6,k(62,-8,70,1.9,.28)],['vi_deprem',-1300.6,2.6,k(58,2,58,1.9,.30)],['viib_kurulus',-1117,2.4,k(20,30,48,.62,.42)],['viib_son',-1054.6,.9,k(20,30,48,.62,.42)],['tapinak_kurulus',-236,.42,k(38,-22,62,.9,.30)],['roma_son',497.0,.9,k(38,-22,62,.9,.30)]];
try{for(const [ad,yil,sn,kam] of L){
  await p.evaluate(async([y,c])=>{const Q=TROYA;Q.ayarla({yil:y,saat:16.6,gun:158,kam:c});await Q.inceBekle();await new Promise(r=>setTimeout(r,1500));Q.ui.oyna.click();},[yil,kam]);await bek(sn*1000);
  const al=()=>p.evaluate(()=>({yil:+TROYA.D.yil.toFixed(1),akis:+TROYA.yapilar.U.uAkis.value.toFixed(2),oynuyor:TROYA.D.oynuyor}));const a=await al();await p.screenshot({path:path.join(BU,'cikti','donuk_'+ad+'_akar.jpg'),type:'jpeg',quality:85});
  await p.evaluate(()=>{if(TROYA.D.oynuyor)TROYA.ui.oyna.click();});await bek(1100);const b=await al();await p.screenshot({path:path.join(BU,'cikti','donuk_'+ad+'_durur.jpg'),type:'jpeg',quality:85});
  const ok=a.akis>.9&&b.akis===0&&!b.oynuyor;if(!ok)kotu++;console.log(ok?'gecti':'KALDI',ad,JSON.stringify(a),JSON.stringify(b));}
}catch(e){console.log('KIRIK',e.message);kotu++;}finally{await kapat();}process.exit(kotu?1:0);
