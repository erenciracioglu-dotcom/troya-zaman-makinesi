// Insanlar, hayvanlar, kuslar, tekneler ve duman. Hepsi HAYALI; yollar ve otlaklar veri dosyasindan okunur.
import * as T from '../varlik/kutuphane/three.module.js';
import {ORTAK,GOK_LUT,ISIK} from './glsl.js';
import {Rast} from './uretec/yigin.js';
import {getir,evreBul} from './veri.js';
import {doluBak} from './uretec/cevre_uret.js';
import {KISIM,agOku,VS as INSAN_VS,FS as INSAN_FS} from './insan.js';
import {insanAdim,insanAdimi,hayvanAdim,hayvanAdimi} from './adim.js';
// tiklama icin govde: boy, yari en
const GOVDE={insan:[1.72,.34],koyun:[.80,.55],keci:[.90,.52],okuz:[1.35,1.0],esek:[1.30,.75],at:[1.60,1.0],kopek:[.62,.42],domuz:[.76,.60],geyik:[1.10,.65],boynuzlu:[1.45,.70]};
// isinin noktaya en yakin gectigi uzaklik (yaricap icindeyse)
export const yakinlik=(o,d,x,y,z,R)=>{const a=x-o.x,b=y-o.y,c=z-o.z,t=a*d.x+b*d.y+c*d.z;if(t<.2)return 1e9;const q=a*a+b*b+c*c-t*t;return q<R*R?t:1e9;};
// bilgi karti ayni olan turler
const KART={boynuzlu:'geyik',manto:'erkek',mantoK:'kadin'};
// uzun giysiyle, yasli ya da yuklu yuruyen kisa adim atar
const KISA={kadin:.90,ortulu:.88,testili:.84,mantoK:.86,manto:.94,ihtiyar:.86,yuklu:.90,ameleY:.90,gezginE:.95};
const sar=a=>Math.atan2(Math.sin(a),Math.cos(a));
const DON=`vec3 rx(vec3 p,vec3 o,float a){vec3 q=p-o;float c=cos(a),s=sin(a);return o+vec3(q.x,q.y*c-q.z*s,q.y*s+q.z*c);}`;
const e4=[0,0,0,0],f4=[0,0,0,0]; // adimin acilari: her figur icin yeniden doldurulur
export class Canli{
  constructor(c){Object.assign(this,c);this.grup=new T.Group();this.k=this.tanim.kalite;}
  async kur(){
    let J;try{const r=await getir('varlik/canli/canli.json');if(!r.ok)throw 0;J=await r.json();}catch{console.warn('canli yok');return;}
    this.tur={};const hep=[...J.insan.map(a=>({...a,ins:true})),...J.hayvan];await Promise.all(hep.map(async t=>{t.ag=[null,...await Promise.all([1,2].map(l=>agOku(`varlik/canli/${t.ad}_${l}.bin`)))];this.tur[t.ad]=t;}));
    const U={...this.ort};const VS=ORTAK+DON+`in vec4 aK,aC;out float vG;in vec4 iP,iQ,iR,iS,iB,iC;out vec3 vP;out vec3 vN;out vec3 vL;flat out vec4 vR;flat out vec4 vS;flat out vec2 vM;uniform vec4 uB; // iP xyz yon; iQ faz genlik olcek durus; iB bacaklarin ust, iC alt eklemi: on sol, on sag, arka sol, arka sag (adim.js)
      void bukH(inout vec3 p,inout vec3 n,float k,float f,float A,float d){ // uB: yb, zo, za, diz
        if(k>1.5){float b=k>5.5?k-4.:k;bool on=b<3.5;int i=int(b+.5)-2;if(k>5.5){vec3 o=vec3(0.,uB.w,on?uB.y:uB.z);p=rx(p,o,iC[i]);n=rx(n,vec3(0),iC[i]);}vec3 o=vec3(0.,uB.x,on?uB.y:uB.z);p=rx(p,o,-iB[i]);n=rx(n,vec3(0),-iB[i]);}
        else if(k>.5){float a=mix(.05*sin(2.*f+.6)*A,1.05+.10*sin(f*.9),d);vec3 o=vec3(0.,uB.x,uB.y);p=rx(p,o,a);n=rx(n,vec3(0),a);}}
      void main(){vec3 p=position,n=normal,q=position,m=normal;float f=iQ.x,A=iQ.y,d=iQ.w;bukH(p,n,aK.y,f,A,d);bukH(q,m,aK.z,f,A,d);p=mix(p,q,aK.w);n=normalize(mix(n,m,aK.w));
        p.y-=A*uB.x*(.040-.006*cos(2.*f));p.x-=cos(f)*A*uB.x*.018*smoothstep(uB.w,uB.x,position.y);
        p*=iQ.z;float c=cos(iP.w),s=sin(iP.w);p.xz=vec2(p.x*c+p.z*s,-p.x*s+p.z*c);n.xz=vec2(n.x*c+n.z*s,-n.x*s+n.z*c);vec3 W=iP.xyz+p;vP=W;vN=n;vL=position;vG=aC.z;vR=iR;vS=iS;vM=vec2(aK.x,iP.w);gl_Position=projectionMatrix*viewMatrix*vec4(W,1.);}`;
    const FS=ORTAK+GOK_LUT+ISIK+`in vec3 vP;in float vG;in vec3 vN;in vec3 vL;flat in vec4 vR;flat in vec4 vS;flat in vec2 vM;layout(location=0) out vec4 o;uniform vec3 uGz,uBr;
      void main(){if(kesildi(vP))discard;if(kanitIci(vP)>.5){vec3 n=normalize(vN);float f=abs(dot(n,normalize(uGoz-vP)));float y=abs(fract(vL.y*5.)-.5);float h=step(.5-min(.5,fwidth(vL.y*5.)*.6),y);if(f>.30&&h<.5)discard;o=vec4(vec3(.62,.90,1.)*uSH[0].g*1.5,1.);return;}
        float yk=distance(vP,uGoz);if(yk<1.15&&rast2(gl_FragCoord.xy)>smoothstep(.55,1.15,yk))discard;vec3 N=normalize(vN);if(!gl_FrontFacing)N=-N;float m=floor(vM.x+.5);vec3 alb;float ru=.9;float g=vg3(vL*24.),g2=vg3(vL*7.+vS.w*30.);
        {if(m<1.5){alb=vR.rgb*(.72+.55*g2);if(vS.r>.9&&yk<60.){vec2 bp=vL.zy*vec2(13.,15.),bc=floor(bp),bj=vec2(rast2(bc+91.),rast2(bc+37.))-.5;float bn=smoothstep(.30,.17,length(fract(bp)-.5-bj*.34))*step(.25,rast2(bc+5.))*smoothstep(.52,.62,vL.y)*smoothstep(1.0,.86,vL.y)*smoothstep(.55,.42,abs(vL.z));alb=mix(alb,vec3(.56,.50,.42),bn*.8);}}else if(m<2.5)alb=vec3(.42,.13,.085)*(.8+.4*vg3(vL*vec3(40.,9.,40.)));else if(m<3.5)alb=vR.rgb*.35;else if(m<4.5)alb=vec3(.13,.10,.075);else if(m<5.5)alb=vec3(.52,.40,.24)*(.75+.5*vg3(vL*vec3(70.,70.,70.)));else if(m<6.5){alb=vec3(.018,.014,.012);ru=.28;}else alb=mix(vR.rgb,vec3(.60,.53,.43),.62)*(.86+.28*g2);
          if(m<1.5||m>6.5){float kil=vg3(vL*vec3(150.,42.,42.)+vS.w*7.)-.5;alb*=1.+kil*.42*smoothstep(26.,5.,yk);if(yk<16.){vec3 q=vL*vec3(120.,36.,36.);float h0=vg3(q);vec3 gg=vec3(vg3(q+vec3(.5,0,0))-h0,vg3(q+vec3(0,.5,0))-h0,vg3(q+vec3(0,0,.5))-h0);float c=cos(vM.y),z=sin(vM.y);gg.xz=vec2(gg.x*c+gg.z*z,-gg.x*z+gg.z*c);N=normalize(N-(gg-N*dot(gg,N))*.55*smoothstep(16.,6.,yk));}}
          if(vL.z>uGz.y-.2){float ge=length(vL.yz-uGz.xy),gb=length(vL.yz-uBr.xy);float ka=smoothstep(uGz.z,uGz.z*.72,ge)*step(uGz.z*1.2,abs(vL.x))*step(.5,uGz.x+1.);alb=mix(alb,vec3(.018,.014,.012),ka);ru=mix(ru,.25,ka);alb*=1.-.75*smoothstep(uBr.z,uBr.z*.5,gb);}if(m<5.5||m>6.5){alb*=.86+.28*g;alb*=mix(.72,1.,smoothstep(.05,.5,N.y*.5+.5));}}
        float bo=clamp(vG,0.,1.);alb*=mix(.62,1.,smoothstep(.10,.75,bo));float ao=mix(.55,1.,smoothstep(-.6,.5,N.y))*mix(.35,1.,bo);float gl=golge(vP,N);vec4 c=aydinlat(vP,N,alb,ru,ao,gl);o=vec4(sis(c.rgb,vP),c.a);}`;
    const FG=ORTAK+`in vec3 vP;out vec4 o;void main(){if(kesildi(vP)||kanitIci(vP)>.5)discard;o=vec4(1.);}`;
    // uc ayrinti duzeyi: yakin, orta, uzak; her duzeyin kendi ornek dizisi var. Yakin duzey ancak birine yaklasinca indirilir
    const orn=n=>['iP','iQ','iR','iS','iB','iC'].map(()=>{const a=new T.InstancedBufferAttribute(new Float32Array(n*4),4);a.setUsage(T.DynamicDrawUsage);return a;});
    for(const t of Object.values(this.tur)){const n=t.ins?[40,90,140][this.k]:[60,120,200][this.k];t.kap=[Math.min(n,24),n,n];t.at=t.kap.map(orn);const u={...U,uBd:{value:new T.Vector2(...(KISIM[t.ad]||[0,0]))},uB:{value:new T.Vector4(t.yb||0,t.zo||0,t.za||0,t.diz||0)},uGz:{value:new T.Vector3(...(t.goz||[9,9,1e-3]))},uBr:{value:new T.Vector3(...(t.burun||[9,9,1e-3]))}};
      const mk=f=>new T.ShaderMaterial({glslVersion:T.GLSL3,uniforms:u,vertexShader:t.ins?INSAN_VS:VS,fragmentShader:f,side:T.DoubleSide,defines:{GOLGE_ORNEK:Math.min(8,this.tanim.GO)}}),M=mk(t.ins?INSAN_FS:FS),G=mk(FG);
      t.kurL=(q,l)=>{const g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.BufferAttribute(q.P,3));g.setAttribute('normal',new T.BufferAttribute(q.N,4,true));g.setAttribute('aK',new T.BufferAttribute(q.A,4));g.setAttribute('aC',new T.BufferAttribute(q.C,4,true));if(t.ins)g.setAttribute('aE',new T.BufferAttribute(q.E,1));g.setIndex(new T.BufferAttribute(q.I,1));['iP','iQ','iR','iS','iB','iC'].forEach((a,i)=>g.setAttribute(a,t.at[l][i]));g.instanceCount=0;const m=new T.Mesh(g,M);m.userData.golge=G;m.userData.tur='canli';m.frustumCulled=false;m.renderOrder=150;this.grup.add(m);return m;};t.mes=t.ag.map((q,l)=>q?t.kurL(q,l):null);}
    this.takim=new Map();this.r=new Rast('hareket');
  }
  // yakin duzey: figur kameraya yaklasinca istenir. bek: yoldaki istek sayisi (sinama araclari bekler)
  async yakinAl(t){t.yk=1;this.bek=(this.bek||0)+1;try{t.mes[0]=t.kurL(await agOku(`varlik/canli/${t.ad}_0.bin`),0);this.degisti?.();}catch(e){console.warn('yakin duzey',t.ad,e.message);}this.bek--;}
  // bir evrenin insanlari ve hayvanlari: yerleri isciden gelir (uretec/cevre_uret.js)
  takimKur(id,d,E){const q=this.cevre.al(id),dolu=doluBak(this.arazi,this.v,q,E),Y=this.yapilar.yerlesim,S={dolu:q.dolu,yol:q.yollar.filter(y=>y.dis),kale:q.kale||[[1e6,1e6],[1e6+1,1e6],[1e6,1e6+1]]};this.takim.set(id,{...d,serbest:(x,z,m)=>Y.bos([x,z],m,S)&&!dolu(x,z)});}
  // tiklanan figur: gorunenler arasinda isina en yakin olan
  isin(o,d){let s=null;if(!this.A||!this.grup.visible)return s;for(const a of this.A){if(!a.gor)continue;const [H,R]=GOVDE[a.ins?'insan':a.t],h=H*a.ol,u=Math.hypot(a.x-o.x,a.z-o.z),e=.004*u;let t=1e9;if(a.ins)for(const f of[.15,.45,.75,.95])t=Math.min(t,yakinlik(o,d,a.x,a.y+h*f,a.z,R+e));else for(const f of[-.5,.1,.7])t=Math.min(t,yakinlik(o,d,a.x+Math.sin(a.yaw)*R*f,a.y+h*.6,a.z+Math.cos(a.yaw)*R*f,h*.34+e));if(t<1e8&&(!s||t<s.u))s={tur:'yasam',ad:KART[a.t]||a.t,u:t};}return s;}
  // yolun s metresindeki yer ve yon. Yon, 1,8 metrelik kirisin yonudur: donemecte yavas doner, yolun yaninda yuruyen kosede ziplamaz
  yolYer(y,s){const S=y.S,n=S.length;let i=y._i||0;while(i>0&&S[i]>s)i--;while(i<n-2&&S[i+1]<=s)i++;y._i=i;const t=Math.min(1,Math.max(0,(s-S[i])/(S[i+1]-S[i]||1))),a=y.P[i],b=y.P[i+1];return [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,t];}
  yolda(y,s){const b=this.yolYer(y,Math.min(y.L,s+.9)),a=this.yolYer(y,Math.max(0,s-.9)),p=this.yolYer(y,s),i=y._i;let dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz);if(l<.05){dx=y.P[i+1][0]-y.P[i][0];dz=y.P[i+1][1]-y.P[i][1];l=Math.hypot(dx,dz)||1;}dx/=l;dz/=l;const u=Math.hypot(b[0]-p[0],b[1]-p[1])||1,v=Math.hypot(p[0]-a[0],p[1]-a[1])||1;return [p[0],p[1],dx,dz,y.H?y.H[i]+(y.H[i+1]-y.H[i])*p[2]:undefined,(-dz*((b[0]-p[0])/u-(p[0]-a[0])/v)+dx*((b[1]-p[1])/u-(p[1]-a[1])/v))/.9/* egrilik: arti, yol sola (-dz,dx) kivriliyor */];}
  guncelle(dt,goz,yil,kam,id){
    const K=this.takim?.get(id),e=id&&evreBul(this.v,id),ac=!!K&&yil>(e.cevre.yasam_bas??e.bas+8)&&yil<(e.cevre.yasam_son??e.son-.4);this.grup.visible=ac;if(!ac)return;if(K!==this.K){this.K=K;this.A=K.A;this.YL=K.YL;this.serbest=K.serbest;}const T_=this.tur;for(const k in T_)T_[k].say=T_[k].mes.map(()=>0);const r=this.r,az=this.arazi;const U=[[55,110,170],[80,170,320]][1][this.k],U0=[14,30,48][this.k],UY=[5,8,12][this.k];dt=Math.min(dt,.1);
    for(const a of this.A){a.gor=false;if(!a.S){const t=T_[a.t];a.S=a.ins?insanAdim(a.hiz||1,a.ol,KISA[a.t]):hayvanAdim(t.yb,a.ol);a.bas=a.ins?a.dur:0;}
      // donus: once yerinde doner, yuzu gidecegi yone gelince yurur; hicbir an geri geri gitmez. Donen: ilerleme payi
      const don=(h,q,enc)=>{if(a.yaw===undefined)a.yaw=h;const e=sar(h-a.yaw);a.yaw+=Math.max(-enc*dt,Math.min(enc*dt,e*Math.min(1,dt*q)));const c=Math.max(0,Math.cos(e));return c*c;},
      yuru=h=>{a.A+=(h-a.A)*Math.min(1,dt*3.2);if(a.A<.004)a.A=0;a.faz+=dt*6.283185*a.hiz/a.S;return a.hiz*a.A;/* adim boyu genlikle birlikte kisalir, ayak kaymaz */};
      if(a.yol){const y=a.yol,L=Math.min(y.L,680);if(a.yn<0?a.s<.5:a.s>L-.5){a.yn*=-1;a.yan=-a.yan;}const q=this.yolda(y,a.s),c=don(Math.atan2(q[2]*a.yn,q[3]*a.yn),5,a.ins?3.2:1.8),kl=a.yn>0?L-a.s:a.s;a.s+=a.yn*yuru((.30+.70*c)*(kl<1.4?.45+.55*kl/1.4:1))*(c>.05?c:0)*dt;
        {const ox=q[0]-q[3]*a.yan-goz.x,oz=q[1]+q[2]*a.yan-goz.z,yd=Math.abs(goz.y-az.yukseklik(goz.x,goz.z))<2.6&&ox*ox+oz*oz<9;const h0=yd?((ox*-q[3]+oz*q[2])>=0?1:-1)*1.25:0;a.kac=(a.kac||0)+(h0-(a.kac||0))*Math.min(1,dt*2.2);}
        const b0=y.bos[y._i],b1=y.bos[y._i+1]||b0,yh=Math.max(-Math.min(b0[1],b1[1]),Math.min(Math.min(b0[0],b1[0]),a.yan+a.kac));{const e=yh-(a.yk??yh),m=(.10+.42*a.A)*c*dt;a.yk=(a.yk??yh)+Math.max(-m,Math.min(m,e*Math.min(1,dt*2.5)));}/* yolun obur yanina gecis de yuruyerek olur */const yk=q[5]>.01?Math.min(a.yk,.55/q[5]):q[5]<-.01?Math.max(a.yk,.55/q[5]):a.yk;/* donemecin icinde yolun eksenine sokulur */a.x=q[0]-q[3]*yk;a.z=q[1]+q[2]*yk;a.ky=q[4];}
      else if(a.mera){let v=0;if(a.bek>0){a.bek-=dt;a.bas+=((a.t==='kopek'?0:1)-a.bas)*Math.min(1,dt*1.8);v=yuru(0);/* dururken adim evresi basin salinimi icin surer */a.faz+=dt*(1.3-6.283185*a.hiz/a.S)*(1-Math.min(1,a.A*4));if(a.bek<=0){let ok=false;for(let k=0;k<6&&!ok;k++){const f=r.r()*6.28,R=Math.sqrt(r.r())*a.mera[2]*.8;a.hx=a.mera[0]+Math.cos(f)*R;a.hz=a.mera[1]+Math.sin(f)*R;const L=Math.hypot(a.hx-a.x,a.hz-a.z),n=Math.ceil(L/.9);ok=true;for(let i=1;i<=n&&ok;i++)ok=this.serbest(a.x+(a.hx-a.x)*i/n,a.z+(a.hz-a.z)*i/n,.9);}if(!ok)a.bek=r.a(3,9);}}
        else{const dx=a.hx-a.x,dz=a.hz-a.z,l=Math.hypot(dx,dz);a.bas+=(0-a.bas)*Math.min(1,dt*2.6);const c=don(Math.atan2(dx,dz),2.2,1.5);v=yuru(a.bas>.35?0:.25+.75*c)*(c>.02?1:0);if(l<.7||r.r()<dt*.02)a.bek=r.a(5,24);}
        a.x+=Math.sin(a.yaw)*v*dt;a.z+=Math.cos(a.yaw)*v*dt;}
      else a.faz+=dt*(a.dur===4?2.1:.9);
      const dx=a.x-goz.x,dz=a.z-goz.z,d=Math.hypot(dx,dz);if(d>U)continue;let y=a.ky??az.agY(a.x,a.z);
      // yukseltilmis doseme, basamak, direkli galeri: ayaklar yuruyenin bastigi yere basar (kamera.js, zemin)
      if(a.ins&&a.ky===undefined&&d<90&&this.kot){if(a.kt===undefined||(a.kt-=dt)<=0){const z=this.kot(a.x,a.z,y+1,yil).y-y;a.kh=Math.abs(z)<1.9?z:0;a.kt=a.yol?.15:1.6;if(a.yh===undefined||!a.yol)a.yh=a.kh;}a.yh+=(a.kh-a.yh)*Math.min(1,dt*9);y+=a.yh;}
      const t=T_[a.t],u=Math.hypot(d,y-goz.y);if(!t.yk&&u<UY*2.2)this.yakinAl(t);const l=u<UY&&t.mes[0]&&t.say[0]<t.kap[0]?0:u<U0?1:2;const i=t.say[l];if(i>=t.kap[l])continue;t.say[l]++;a.gor=true;a.y=y;const B=t.at[l],o=i*4,P=B[0].array,Q=B[1].array,R=B[2].array,S=B[3].array;P[o]=a.x;P[o+1]=y;P[o+2]=a.z;P[o+3]=a.yaw;Q[o]=a.faz;Q[o+1]=a.A;Q[o+2]=a.ol;Q[o+3]=a.ins?a.dur:a.bas;const E=B[4].array,F=B[5].array;if(a.A>0){if(a.ins)insanAdimi(a.faz,a.S/a.ol,a.A,e4,f4);else hayvanAdimi(a.faz,a.S/a.ol,a.A,t.yb,t.diz,e4,f4);for(let j=0;j<4;j++){E[o+j]=e4[j];F[o+j]=f4[j];}}else for(let j=0;j<4;j++)E[o+j]=F[o+j]=0;R[o]=a.bez[0];R[o+1]=a.bez[1];R[o+2]=a.bez[2];R[o+3]=a.ten;S[o]=a.bez2[0];S[o+1]=a.bez2[1];S[o+2]=a.bez2[2];S[o+3]=a.sac;}
    for(const k in T_){const t=T_[k];t.mes.forEach((m,l)=>{if(!m)return;const n=t.say[l];m.geometry.instanceCount=n;m.visible=n>0;if(n)for(const b of t.at[l]){b.clearUpdateRanges();b.addUpdateRange(0,n*4);b.needsUpdate=true;}});}
  }
}
