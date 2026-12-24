// Takilan kareleri aciklar: zamani oynatir, islemci profili alir, 45 ms'yi asan her karede en cok sure alan islevleri yazar.
// Kullanim: node test/takilma.mjs --yil=-760 [--sn=20] [--intel] [--esik=45]
import {ac} from './ac.mjs';
const A=process.argv.slice(2),al=(k,v)=>A.find(a=>a.startsWith('--'+k+'='))?.split('=')[1]??v,yil=+al('yil',-760),sn=+al('sn',20),esik=+al('esik',45),intel=A.includes('--intel');
const {p,kapat}=await ac({boy:'1920x1080',kalite:intel?1:2,intel,canli:true});
try{
  const c=await p.createCDPSession();await c.send('Profiler.enable');await c.send('Profiler.setSamplingInterval',{interval:400});
  await p.evaluate(async y=>{const Q=TROYA;Q.ayarla({yil:y,saat:16.5,gun:158,kam:{mod:'kus',hx:6,hz:22,u:205,yaw:.62,pit:.34,fov:44}});await new Promise(r=>setTimeout(r,4000));},yil);
  await c.send('Profiler.start');
  const K=await p.evaluate(async sn=>{function isaretle(){const t=performance.now();while(performance.now()-t<12);return t;}const t0=isaretle();const Q=TROYA;Q.ui.oyna.click();const K=[],YP=[],gl=Q.rend.getContext();let s=performance.now(),pr=new Set(Q.rend.info.programs);return await new Promise(r=>{const f=()=>{const t=performance.now();if(t-s>30)K.push([s,t,Q.D.yil]);s=t;/* sonradan derlenen golgelendiriciler */for(const q of Q.rend.info.programs)if(!pr.has(q)){pr.add(q);let k='';try{k=gl.getShaderSource(gl.getAttachedShaders(q.program)[1]);}catch{}const i=k.lastIndexOf('void main');YP.push([Math.round(Q.D.yil),k.slice(i,i+170).replace(/\s+/g,' ')]);}if(t-t0>sn*1000){Q.ui.oyna.click();r({t0,K,YP,y:Q.D.yil});}else requestAnimationFrame(f);};requestAnimationFrame(f);});},sn);
  const {profile:P}=await c.send('Profiler.stop');const N=new Map(P.nodes.map(n=>[n.id,n]));for(const n of P.nodes)for(const k of n.children||[])N.get(k).u=n.id;
  let t=P.startTime,off=null;const S=P.samples.map((id,i)=>{t+=P.timeDeltas[i];return [t,id];});for(const [z,id] of S){let n=N.get(id);while(n){if(n.callFrame.functionName==='isaretle'){off=z/1000-K.t0;break;}n=N.get(n.u);}if(off!==null)break;}
  console.log(`yil ${yil} -> ${Math.round(K.y)}, ${K.K.filter(q=>q[1]-q[0]>esik).length} kare ${esik} ms ustu`);
  for(const q of K.YP)console.log('sonradan derlendi',q[0],q[1]);
  for(const [a,b,y] of K.K.filter(q=>q[1]-q[0]>esik)){const T=new Map();let bos=0;for(let i=1;i<S.length;i++){const z=S[i-1][0]/1000-off;if(z<a||z>b)continue;const d=(S[i][0]-S[i-1][0])/1000;let n=N.get(S[i-1][1]);const ad0=n.callFrame.functionName;if(ad0==='(idle)'){bos+=d;continue;}const gor=new Set();while(n){const f=n.callFrame,ad=(f.functionName||'?')+(f.url?'@'+f.url.split('/').pop()+':'+(f.lineNumber+1):'');if(!gor.has(ad)&&!/^\(root\)/.test(ad)){gor.add(ad);T.set(ad,(T.get(ad)||0)+d);}n=N.get(n.u);}}
    console.log(`${Math.round(y)}  ${(b-a).toFixed(0)} ms  bos ${bos.toFixed(0)} | `+[...T].sort((x,y)=>y[1]-x[1]).filter(q=>q[1]>3&&!/^(kare|f)@|\(program\)$/.test(q[0])).slice(0,9).map(q=>q[0]+' '+q[1].toFixed(0)).join(' · ')+(T.get('(program)')>3?' · (surucu) '+T.get('(program)').toFixed(0):''));}
}catch(e){console.log('KIRIK',e.message);}finally{await kapat();}
