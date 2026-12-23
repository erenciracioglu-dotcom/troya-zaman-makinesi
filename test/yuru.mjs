// Yuruyen kisi buyuk yapilara girebiliyor mu: verilen noktalardan sirayla gecmeye calisir. Kullanim: node test/yuru.mjs [ad parcasi]
globalThis.addEventListener??=()=>{};globalThis.document??={pointerLockElement:null,exitPointerLock(){}};
import {sahneKur} from './yukleyici.mjs';
const {v,arazi,yapilar:Y,yer}=await sahneKur(['VIII','IX']);const {Kamera}=await import('../src/kamera.js');const D={yil:-110},K=new Kamera({style:{},addEventListener(){},clientHeight:800},arazi,Y,D);
const y=(R,H)=>yer(9000+R,10000+H),ara=process.argv[2]||'';
// tiyatroda merdiven kayittan hesaplanir
const T=v.yapilar.find(e=>e.tur==='tiyatro_b'),ac=T.olcu.aci.d*Math.PI/360,md=T.olcu.merdiven.d,tf=s=>T.yon*Math.PI/180+(-ac*.965+2*ac*.965*s/(md-1)),tn=(s,r)=>[T.merkez[0]-9000+Math.cos(tf(s))*r,T.merkez[1]-10000+Math.sin(tf(s))*r];
const YOL=[
 ['kutsal alan kapisi',-110,[[328.4,651],[329.3,657.5],[331.0,666.4],[332.5,674.4],[334.5,684]]],
 ['tapinak, onden hucreye',-110,[[366.5,737],[361,731.0],[352,732.0],[347,732.55],[338,733.5]]],
 ['tapinagin yan sundurmasi',-110,[[345,712],[345.6,721],[346,724.6]]],
 ['guney galerisi',-110,[[340,700],[341,684],[343.5,664.2]]],
 ['dogu galerisi',-110,[[378,690],[388,688],[393,687]]],
 ['meclis binasi',-110,[[348.6,617.5],[349.9,622.6],[351.3,631.4],[352.5,636.4]]],
 ['agora galerisi',-110,[[312,512],[310,492],[309,482]]],
 ['kuzeydogu kapisi',-110,[[422,741],[414.6,726],[409,716],[404,700]]],
 ['tiyatro merdiveni',-110,[tn(4,6),tn(4,12),tn(4,30),tn(4,52)]],
 ['bati, buyuk tapinak',-110,[[166.6,669],[171.6,665.6],[176.4,662.2],[181,659]]],
 ['odeion, gecitten orkestraya',150,[[293.82, 604.07], [294.34, 608.04], [296.43, 608.57], [296.6, 609.86], [295.66, 611.9], [294.65, 612.64], [294.93, 614.82], [297.5, 616.7]]],
 ['odeion, yan merdivenden siralara',150,[[297.5, 616.7], [294.54, 614.16], [292.56, 614.43], [290.18, 614.74], [289.78, 616.3]]],
 ['hamam, salondan sicak odaya',150,[[271.3,594],[271.25,590.2],[271.2,588.5],[272.3,585.4],[272.2,581.0],[275.3,577.8],[274.5,574.6],[274.46,571.8],[273.9,567.4]]],
 ['Hektor’un tapinagi',150,[[350.0,546.0],[350.5,540.8],[352.8,540.35],[355.6,539.85]]],
 ['taş tapinak (312)',-530,null],
 ['bati kutsal alani, ust sunak',-110,null]
];
let kotu=0;for(const [ad,yil,P] of YOL){if(!P||!ad.includes(ara))continue;D.yil=yil;arazi.zamanla(yil);const Q=P.map(p=>y(...p));K.kur({mod:'yuru',x:Q[0][0],z:Q[0][1],yaw:0,pit:0},true);K.tus.add('KeyW');let i=1,ok=true,son='';const y0=K.ayak;for(;i<Q.length;i++){let n=0,en=1e9;for(;n<900;n++){const dx=Q[i][0]-K.p.x,dz=Q[i][1]-K.p.z,d=Math.hypot(dx,dz);en=Math.min(en,d);if(d<.7)break;K.yaw=Math.atan2(-dx,-dz);K.guncelle(.033,yil);}if(n>=900){ok=false;const dx=Q[i][0]-K.p.x,dz=Q[i][1]-K.p.z,l=Math.hypot(dx,dz)||1,q=K.dar(K.p.x+dx/l*.14,K.p.z+dz/l*.14,K.ayak);son=`${i}. noktaya ${en.toFixed(1)} m kaldi, engel: ${(q?.e?._sahip||q?.e)?.id||q?.id||'?'} (zemin ${K.ayak.toFixed(2)})`;break;}}K.tus.clear();if(!ok)kotu++;console.log(ok?'gecti':'KALDI',ad.padEnd(30),ok?`kot ${y0.toFixed(1)} -> ${K.ayak.toFixed(1)}`:son);}
process.exitCode=kotu?1:0;
