// Yuruyen kisi evlere girebiliyor mu: her evin kapisina disaridan duz yurur, iceri varip varmadigina bakar.
// Kullanim: node test/kapi.mjs [--ayrinti]
globalThis.addEventListener??=()=>{};globalThis.document??={pointerLockElement:null,exitPointerLock(){}};
import {sahneKur} from './yukleyici.mjs';
const AY=process.argv.includes('--ayrinti');const {T,v,arazi,yapilar:Y,yer}=await sahneKur();const {Kamera}=await import('../src/kamera.js');arazi.zamanla(-1310);
const D={yil:-1310},K=new Kamera({style:{},addEventListener(){},clientHeight:800},arazi,Y,D);const icte=(P,p)=>{let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++)if((P[i][1]>p[1])!==(P[j][1]>p[1])&&p[0]<(P[j][0]-P[i][0])*(p[1]-P[i][1])/(P[j][1]-P[i][1])+P[i][0])c=!c;return c;};
let n=0,iyi=0;const kotu=[];
for(const k of Y.kapilar||[]){if(k.e.evre!=='VI')continue;n++;const P=Y.dosemeler.find(d=>d.e===k.ev&&icte(d.P,[k.m[0]-k.out[0]*(k.k/2+.5),k.m[1]-k.out[1]*(k.k/2+.5)]));let girdi=false;
  for(const u of[3.2,2.2,4.5]){for(const yn of[0,.35,-.35]){const c=Math.cos(yn),s=Math.sin(yn),o=[k.out[0]*c-k.out[1]*s,k.out[0]*s+k.out[1]*c],x=k.m[0]+o[0]*u,z=k.m[1]+o[1]*u;if(K.dar(x,z,K.zemin(x,z,1e4).y))continue;K.kur({mod:'yuru',x,z,yaw:Math.atan2(o[0],o[1]),pit:0},true);K.tus.add('KeyW');for(let i=0;i<260&&!girdi;i++){const dx=k.m[0]-K.p.x,dz=k.m[1]-K.p.z;if(dx*k.out[0]+dz*k.out[1]<-.05||Math.hypot(dx,dz)>.25)K.yaw=Math.atan2(-(k.m[0]-k.out[0]*1.6-K.p.x),-(k.m[1]-k.out[1]*1.6-K.p.z));K.guncelle(.033,-1310);if((K.p.x-k.m[0])*k.out[0]+(K.p.z-k.m[1])*k.out[1]<-(k.k/2+.35))girdi=true;}K.tus.clear();if(girdi)break;}if(girdi)break;}
  if(girdi)iyi++;else kotu.push([k.e.id,k.h?.toFixed(2)]);}
console.log(`${iyi}/${n} kapidan girilebiliyor`);if(kotu.length)console.log((AY?kotu:kotu.slice(0,14)).map(q=>q.join(' esik ')).join('; '));process.exitCode=iyi<n*.97?1:0;
