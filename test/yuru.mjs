// Yuruyen kisi buyuk yapilara girebiliyor mu: verilen noktalardan sirayla gecmeye calisir. Kullanim: node test/yuru.mjs [ad parcasi]
globalThis.addEventListener??=()=>{};globalThis.document??={pointerLockElement:null,exitPointerLock(){}};
import {sahneKur} from './yukleyici.mjs';
const {v,arazi,yapilar:Y,yer}=await sahneKur(['VIII','IX','Bugün']);const {Kamera}=await import('../src/kamera.js');const D={yil:-110},K=new Kamera({style:{},addEventListener(){},clientHeight:800},arazi,Y,D);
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
 ['bugun, giristen dogu kapisina',2026,[[390.9,637.2],[388.7,634.6],[384.0,637.9],[385.0,641.7],[387.9,652.8],[386.6,665.0],[383.6,668.2],[385.6,680.7],[386.9,689.0],[387.9,693.5],[388.7,697.2],[387.6,700.0],[384.0,701.7],[379.3,702.1],[375.4,701.4]]],
 ['bugun, kapidan sunaga',2026,[[375.4,701.4],[368.7,705.3],[367.3,713.7],[368.5,719.7],[374.1,723.3],[380.2,725.7]]],
 ['bugun, tapinaktan catiya',2026,[[363.0,724.4],[360.8,723.4],[359.7,726.0],[353.5,723.5],[350.9,728.4],[343.5,727.4],[330.1,730.2],[325.7,723.0],[314.6,714.9],[320.6,708.5],[327.3,702.2],[338.1,698.4],[340.7,694.7],[330.4,681.6],[323.2,680.6],[319.2,684.7],[318.1,688.3],[316.0,690.5]]],
 ['bugun, catidan yarmaya',2026,[[316.0,690.5],[310.5,696.2],[304.0,691.7],[301.6,696.4],[296.8,699.0],[288.8,699.5],[281.9,698.3],[277.7,700.3],[275.4,698.6],[276.9,690.0],[274.1,680.2],[268.3,681.0],[267.3,677.8],[260.6,679.7]]],
 ['bugun, yarmadan rampaya',2026,[[260.6,679.7],[257.8,682.9],[255.8,683.1],[253.8,683.1],[247.6,682.2],[243.9,681.6],[240.1,682.9],[233.4,673.6],[230.8,669.9],[232.8,667.7],[236.0,659.1],[231.7,652.3],[230.2,647.4]]],
 ['bugun, kutsal alandan odeiona',2026,[[230.2,647.4],[220.8,635.2],[211.3,635.5],[211.1,631.2],[206.9,623.1],[223.0,613.5],[227.2,609.8],[241.5,605.8],[254.3,606.2],[273.0,605.2],[283.4,605.8],[283.4,603.6],[306.3,603.9],[314.2,605.3],[314.5,616.0]]],
 ['bugun, odeiondan cikisa',2026,[[314.5,616.0],[329.6,611.3],[341.8,611.7],[351.7,615.3],[356.8,622.0],[360.6,622.6],[364.1,621.2],[366.6,613.6],[377.8,609.4],[386.1,609.5],[398.9,616.4]]],
 ['bugun, kuzeydogu merdiveni',2026,[[390.3,763.6],[405.3,743.5],[421.0,715.0]]],
 ['taş tapinak (312)',-530,null],
 ['bati kutsal alani, ust sunak',-110,null]
];
let kotu=0;for(const [ad,yil,P] of YOL){if(!P||!ad.includes(ara))continue;D.yil=yil;arazi.zamanla(yil);const Q=P.map(p=>y(...p));K.kur({mod:'yuru',x:Q[0][0],z:Q[0][1],yaw:0,pit:0},true);K.tus.add('KeyW');let i=1,ok=true,son='';const y0=K.ayak;for(;i<Q.length;i++){let n=0,en=1e9;for(;n<900;n++){const dx=Q[i][0]-K.p.x,dz=Q[i][1]-K.p.z,d=Math.hypot(dx,dz);en=Math.min(en,d);if(d<.7)break;K.yaw=Math.atan2(-dx,-dz);K.guncelle(.033,yil);}if(n>=900){ok=false;const dx=Q[i][0]-K.p.x,dz=Q[i][1]-K.p.z,l=Math.hypot(dx,dz)||1,q=K.dar(K.p.x+dx/l*.14,K.p.z+dz/l*.14,K.ayak);son=`${i}. noktaya ${en.toFixed(1)} m kaldi, engel: ${(q?.e?._sahip||q?.e)?.id||q?.id||'?'} (zemin ${K.ayak.toFixed(2)})`;break;}}K.tus.clear();if(!ok)kotu++;console.log(ok?'gecti':'KALDI',ad.padEnd(30),ok?`kot ${y0.toFixed(1)} -> ${K.ayak.toFixed(1)}`:son);}
process.exitCode=kotu?1:0;
