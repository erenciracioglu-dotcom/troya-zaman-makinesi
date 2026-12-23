// Gezinme: kusbakisi (kus), serbest ucus (uc), goz hizasinda yuruyus (yuru). Yumusak gecisler ve carpisma.
import {kapaliMi,kapaliSon} from './iczemin.js';import * as T from '../varlik/kutuphane/three.module.js';
const kis=(x,a,b)=>Math.min(b,Math.max(a,x)),yum=t=>t*t*t*(t*(t*6-15)+10);
const KATI={kati:1};const GOZ=1.62,R=.32,YER=9.81,ZIP=4.25;
// noktanin duvar dikdortgenine uzakligi (uclar yuvarlatilmaz; kapi bosluklari tam genislikte kalir)
const kutuUz=(o,x,z)=>{const dx=o.b[0]-o.a[0],dz=o.b[1]-o.a[1],l=Math.hypot(dx,dz)||1e-6,ax=x-o.a[0],az=z-o.a[1],s=(ax*dx+az*dz)/l,d=Math.abs(az*dx-ax*dz)/l;return Math.hypot(Math.max(-s,s-l,0),Math.max(d-o.k,0));};
export class Kamera{
  constructor(tuval,arazi,yapilar,D){
    this.el=tuval;this.arazi=arazi;this.y=yapilar;this.D=D;this.kam=new T.PerspectiveCamera(50,1,.12,90000);this.kam.userData.yuk=50;this.mod='kus';this.tus=new Set();
    this.k={hx:0,hy:33,hz:0,u:330,yaw:.55,pit:.62};this.kh={...this.k};      // kusbakisi: hedef, uzaklik, acilar
    this.p=new T.Vector3(0,60,160);this.yaw=0;this.pit=-.1;this.v=new T.Vector3();this.hizK=1;this.ayak=30;this.gecis=null;this.salla=0;this.vy=0;this.ucuk=false;this.ters=[1,1];this.dokunus=new Map();this.tiklama=null;this.cubuk=[0,0];this.fov=50;this.fovH=50;this.basla();
  }
  basla(){
    const e=this.el;e.style.touchAction='none';
    e.addEventListener('pointerdown',a=>{if(document.pointerLockElement===e){if(a.button===0)this.tiklama={x:e.clientWidth/2,y:e.clientHeight/2};return;}e.setPointerCapture(a.pointerId);this.dokunus.set(a.pointerId,{x:a.clientX,y:a.clientY,b:a.button,s:a.shiftKey||a.button===2||a.button===1});this.bas={x:a.clientX,y:a.clientY,t:performance.now(),b:a.button};this.surtun=false;this.D.dokundu?.();});
    e.addEventListener('pointermove',a=>{if(document.pointerLockElement===e){this.bak(a.movementX,a.movementY,.0022);return;}const d=this.dokunus.get(a.pointerId);if(!d)return;const dx=a.clientX-d.x,dy=a.clientY-d.y;if(this.bas&&Math.hypot(a.clientX-this.bas.x,a.clientY-this.bas.y)>4)this.surtun=true;
      if(this.dokunus.size===2){const q=[...this.dokunus.values()],o=q[0]===d?q[1]:q[0],u0=Math.hypot(d.x-o.x,d.y-o.y),u1=Math.hypot(a.clientX-o.x,a.clientY-o.y);if(this.mod==='kus'){this.yakin(u0/Math.max(20,u1));this.kaydir(dx*.5,dy*.5);}else{this.p.addScaledVector(this.kam.getWorldDirection(new T.Vector3()),(u1-u0)*.05*this.hizK);}}
      else if(this.mod==='kus'){if(d.s)this.kaydir(dx,dy);else{this.kh.yaw-=dx*.0052;this.kh.pit=kis(this.kh.pit+dy*.0042,.06,1.52);}}else this.bak(dx,dy,.0036);d.x=a.clientX;d.y=a.clientY;});
    const bit=a=>{this.dokunus.delete(a.pointerId);if(!this.surtun&&this.bas&&performance.now()-this.bas.t<450&&this.bas.b===0&&a.type==='pointerup')this.tiklama={x:a.clientX,y:a.clientY};this.bas=null;};e.addEventListener('pointerup',bit);e.addEventListener('pointercancel',bit);e.addEventListener('contextmenu',a=>a.preventDefault());
    e.addEventListener('wheel',a=>{a.preventDefault();const f=Math.exp(kis(a.deltaY,-240,240)*.0011);this.D.dokundu?.();if(this.mod==='kus')this.yakin(f);else if(this.mod==='uc')this.hizK=kis(this.hizK/f,.15,14);else this.fovH=kis(this.fovH*Math.sqrt(f),24,68);},{passive:false});
    e.addEventListener('dblclick',a=>{this.cift={x:a.clientX,y:a.clientY};});
    addEventListener('keydown',a=>{if(/INPUT|TEXTAREA|SELECT/.test(a.target.tagName)&&a.target.type!=='range')return;this.tus.add(a.code);});addEventListener('keyup',a=>this.tus.delete(a.code));addEventListener('blur',()=>this.tus.clear());
  }
  // ters: bakis yonunu yatayda ve dikeyde ceviren ayar (1 ya da -1)
  bak(dx,dy,s){this.yaw-=dx*s*this.ters[0]*this.fov/50;this.pit=kis(this.pit-dy*s*this.ters[1]*this.fov/50,-1.5,1.5);}
  kilit(){const e=this.el;if(document.pointerLockElement===e)document.exitPointerLock();else if(this.mod!=='kus')e.requestPointerLock?.();}
  zipla(){if(this.mod==='yuru'&&!this.ucuk&&!this.gecis){this.vy=ZIP;this.ucuk=true;}}
  yakin(f){this.kh.u=kis(this.kh.u*f,9,16000);}
  kaydir(dx,dy){const s=this.kh.u*Math.tan(this.fov*Math.PI/360)*2/this.el.clientHeight,c=Math.cos(this.kh.yaw),n=Math.sin(this.kh.yaw);const a=-dx*s,b=-dy*s/Math.max(.35,Math.sin(this.kh.pit));this.kh.hx+=a*c+b*n;this.kh.hz+=-a*n+b*c;}
  kusKam(k,o){const c=Math.cos(k.pit);o.pos.set(k.hx+Math.sin(k.yaw)*c*k.u,k.hy+Math.sin(k.pit)*k.u,k.hz+Math.cos(k.yaw)*c*k.u);const z=this.arazi.yukseklik(o.pos.x,o.pos.z)+1.2;if(o.pos.y<z)o.pos.y=z;o.bak.set(k.hx,k.hy,k.hz);return o;}
  // mod degisimi: kamera kesintisiz ucar
  modGec(m,hedef){
    if(m===this.mod&&!hedef)return;const bas={p:this.kam.position.clone(),q:this.kam.quaternion.clone(),f:this.fov};const ileri=this.kam.getWorldDirection(new T.Vector3());
    if(m==='yuru'){let x,z,yaw;if(hedef){x=hedef.x;z=hedef.z;yaw=hedef.yaw??this.yaw;this.pit=hedef.pit??0;}else{if(this.mod==='kus'){x=this.k.hx;z=this.k.hz;yaw=this.k.yaw;}else{const t=ileri.y<-.05?Math.min(200,(this.kam.position.y-this.arazi.yukseklik(this.kam.position.x,this.kam.position.z))/-ileri.y):0;x=this.kam.position.x+ileri.x*t;z=this.kam.position.z+ileri.z*t;yaw=this.yaw;}this.pit=0;[x,z]=this.bosYer(x,z);}this.yaw=yaw;this.ayak=this.zemin(x,z,1e4).y;if(hedef?.y!==undefined)this.ayak=hedef.y;this.p.set(x,this.ayak+GOZ,z);this.v.set(0,0,0);this.fovH=hedef?.fov??58;}
    else if(m==='uc'){if(hedef){this.p.set(hedef.x,hedef.y,hedef.z);this.yaw=hedef.yaw;this.pit=hedef.pit;}else{this.p.copy(this.kam.position);if(this.mod==='yuru')this.p.y+=8;this.yaw=Math.atan2(-ileri.x,-ileri.z);this.pit=Math.asin(kis(ileri.y,-1,1));}this.fovH=hedef?.fov??52;}
    else{if(hedef)this.kh={...this.kh,...hedef};else{const t=this.mod==='kus'?0:kis(60+this.p.y,40,200);const x=this.kam.position.x+ileri.x*t*.6,z=this.kam.position.z+ileri.z*t*.6;this.kh={hx:x,hz:z,hy:this.arazi.yukseklik(x,z)+3,u:t*1.6,yaw:Math.atan2(-ileri.x,-ileri.z),pit:.6};}this.k={...this.kh};this.fovH=hedef?.fov??48;}
    this.mod=m;this.vy=0;this.ucuk=false;if(m==='kus'&&document.pointerLockElement===this.el)document.exitPointerLock();const son=this.hedefPoz();const d=bas.p.distanceTo(son.p);this.gecis=hedef?.ani?null:{bas,t:0,s:kis(.5+d/160,.7,2.6),kemer:Math.min(60,d*.12)};this.D.modDegisti?.(m);
  }
  hedefPoz(){const p=new T.Vector3(),q=new T.Quaternion();if(this.mod==='kus'){const o=this.kusKam(this.k,{pos:p,bak:new T.Vector3()});const m=new T.Matrix4().lookAt(o.pos,o.bak,new T.Vector3(0,1,0));q.setFromRotationMatrix(m);}else{p.copy(this.p);q.setFromEuler(new T.Euler(this.pit,this.yaw,0,'YXZ'));}return {p,q};}
  bosYer(x,z){for(let r=0;r<40;r+=1)for(let a=0;a<12;a++){const X=x+Math.cos(a*.5236)*r,Z=z+Math.sin(a*.5236)*r;const q=this.zemin(X,Z,1e4);if(!(q.s&&/^ev/.test(q.s.e.tur))&&!this.dar(X,Z,q.y))return [X,Z];if(r===0)break;}return [x,z];}
  canli(o,yil){const z=o.e.zaman;const kn=this.y.parcalar[o.pT]?.g==='KANITLI';if(yil<z.yapim[1])return 0;{const kz=o.e.kazi,ky=kz?.devir||kz?.yil;if(ky&&yil>ky&&!kz.bugun)return 0;}if(z.son&&yil>z.son[0]){if(!kn)return 0;const p=this.y.parcalar[o.pT],ay=p.q?.ayakta??o.e.ayakta??z.son[1],kz=o.e.kazi;return yil<ay+6||(kz?.bugun&&yil>=kz.yil)?1:0;}const u=this.y.parcalar[o.pU]?.q?.zaman;return u?.son&&yil>u.son[0]?1:2;}
  yakinEngel(x,z){const h=((Math.floor(x/16)+500)*1000+Math.floor(z/16)+500);if(!this.iz||this.izS!==this.y.engelSurum){this.izS=this.y.engelSurum;this.iz=new Map();for(const o of this.y.engeller){const x0=Math.min(o.a[0],o.b[0])-o.k-1,x1=Math.max(o.a[0],o.b[0])+o.k+1,z0=Math.min(o.a[1],o.b[1])-o.k-1,z1=Math.max(o.a[1],o.b[1])+o.k+1;for(let i=Math.floor(x0/16);i<=Math.floor(x1/16);i++)for(let j=Math.floor(z0/16);j<=Math.floor(z1/16);j++){const k=(i+500)*1000+j+500;let L=this.iz.get(k);if(!L)this.iz.set(k,L=[]);L.push(o);}}}return this.iz.get(h)||[];}
  dar(x,z,y,adim=.55){for(const o of this.yakinEngel(x,z)){const c=this.canli(o,this.D.yil);if(!c)continue;const top=c===2?o.yh:o.yk;if(top<y+adim||o.y0>y+1.9)continue;if(kutuUz(o,x,z)<R)return o;}return this.kati(x,z,y)?KATI:null;}
  // dosemenin altindaki kaide doludur: ayak hizasindan yuksek bir dosemenin icine alttan girilmez
  kati(x,z,y){let us=false;for(const d of this.dosIcinde(x,z,this.D.yil)){if(d.y<=y+.7)return false;if(kapaliMi(d)||d.acik||d.y<y+2.2)us=true;/* sur yolu gibi yuksek dosemelerin altindan gecilir */}return us;}
  // dosemeler 16 m'lik gozlere dagitilir: her adimda butun listeye bakilmaz
  yakinDos(x,z){const Y=this.y.dosemeler;if(this.dzL!==Y||this.dzN!==Y.length){this.dzL=Y;this.dzN=Y.length;this.dz=new Map();for(const d of Y){const P=d.P;if(typeof d.y!=='number'||P.length<3)continue;const B=d.kutu||(d.kutu=[Math.min(...P.map(p=>p[0])),Math.max(...P.map(p=>p[0])),Math.min(...P.map(p=>p[1])),Math.max(...P.map(p=>p[1]))]);for(let i=Math.floor(B[0]/16);i<=Math.floor(B[1]/16);i++)for(let j=Math.floor(B[2]/16);j<=Math.floor(B[3]/16);j++){const k=(i+500)*1000+j+500;let L=this.dz.get(k);if(!L)this.dz.set(k,L=[]);L.push(d);}}}return this.dz.get((Math.floor(x/16)+500)*1000+Math.floor(z/16)+500)||[];}
  dosIcinde(x,z,yil){const L=[];for(const d of this.yakinDos(x,z)){const B=d.kutu,Z=d.e.zaman,P=d.P;if(x<B[0]||x>B[1]||z<B[2]||z>B[3]||yil<Z.yapim[1]||(Z.son&&yil>Z.son[1]))continue;let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++)if((P[i][1]>z)!==(P[j][1]>z)&&x<(P[j][0]-P[i][0])*(z-P[i][1])/(P[j][1]-P[i][1])+P[i][0])c=!c;if(c)L.push(d);}return L;}
  zemin(x,z,y,yil=this.D.yil){let h=this.arazi.yukseklik(x,z),s=null,kes=1e9;const dz=this.arazi.deniz;if(h<dz-.7)h=dz-.7;const L=this.dosIcinde(x,z,yil);for(const d of L)if(d.y<h&&d.y<kes&&kapaliMi(d)&&yil<kapaliSon(d.e.zaman))kes=d.y;
    /* kapali yapinin icinde dosemeden yuksek toprak yoktur (iczemin.js) */if(kes<1e9)h=kes-.01;for(const d of L)if(d.y>=h&&d.y<=y+.7){h=d.y;s=d;}
    for(const o of this.yakinEngel(x,z)){const c=this.canli(o,yil);if(!c)continue;const top=c===2?o.yh:o.yk;if(top>h&&top<=y+.55&&kutuUz(o,x,z)<.05)h=top;}return {y:h,s};}
  // bu noktadaki toprak, kapali bir dosemenin ustunde kaldigi icin cizilmiyor mu?
  kesik(x,z,yil=this.D.yil){const h=this.arazi.yukseklik(x,z);return this.dosIcinde(x,z,yil).some(d=>d.y<h&&yil<kapaliSon(d.e.zaman)&&kapaliMi(d));}
  guncelle(dt,yil){
    if(this.sur){/* tur kamerayi kendisi tasir */const K=this.kam,o=this.sur;this.gecis=null;this.v.set(0,0,0);K.position.copy(o.p);K.quaternion.copy(o.q);this.fov=this.fovH=K.fov=o.fov;const y=K.position.y-this.arazi.yukseklik(K.position.x,K.position.z);K.userData.yuk=y;K.near=kis(y*.02,.12,6);K.far=90000;K.updateProjectionMatrix();K.updateMatrixWorld();return;}
    const g=(...a)=>a.some(k=>this.tus.has(k));const il=(g('KeyW','ArrowUp')?1:0)-(g('KeyS','ArrowDown')?1:0)+this.cubuk[1],ya=(g('KeyD','ArrowRight')?1:0)-(g('KeyA','ArrowLeft')?1:0)+this.cubuk[0],yu=(g('KeyE','Space')?1:0)-(g('KeyQ')?1:0),hz=g('ShiftLeft','ShiftRight');if(il||ya||yu)this.D.dokundu?.();
    this.fov+=(this.fovH-this.fov)*(1-Math.exp(-dt*7));
    if(this.mod==='kus'){const s=this.kh.u*.55*dt*(hz?2.5:1),c=Math.cos(this.kh.yaw),n=Math.sin(this.kh.yaw);if(il||ya){this.kh.hx+=(ya*c-il*n)*s;this.kh.hz+=(-ya*n-il*c)*s;}if(yu)this.kh.yaw+=yu*dt*.9;const zy=this.arazi.yukseklik(this.kh.hx,this.kh.hz)+Math.min(4,this.kh.u*.01);this.kh.hy+=(zy-this.kh.hy)*(1-Math.exp(-dt*4));const f=1-Math.exp(-dt*9);for(const k in this.k)this.k[k]+=(this.kh[k]-this.k[k])*f;}
    else{const c=Math.cos(this.yaw),n=Math.sin(this.yaw);const hed=new T.Vector3();
      if(this.mod==='uc'){const cp=Math.cos(this.pit),sp=Math.sin(this.pit);hed.set(-n*cp*il+c*ya,sp*il+yu*.8,-c*cp*il-n*ya);const h=kis((this.p.y-this.arazi.yukseklik(this.p.x,this.p.z))*.35,7,600)*this.hizK*(hz?3:1);hed.multiplyScalar(h);this.v.lerp(hed,1-Math.exp(-dt*6));this.p.addScaledVector(this.v,dt);const z=this.arazi.yukseklik(this.p.x,this.p.z)+.5;if(this.p.y<z)this.p.y=z;}
      else{if(g('Space'))this.zipla();hed.set(-n*il+c*ya,0,-c*il-n*ya);if(hed.lengthSq()>1)hed.normalize();hed.multiplyScalar(hz?5.2:1.75);this.v.lerp(hed,1-Math.exp(-dt*(this.ucuk?3.2:11)));const ad=this.ucuk?.3:.55;const adim=Math.max(1,Math.ceil(this.v.length()*dt/.12));for(let i=0;i<adim;i++){const dx=this.v.x*dt/adim,dz=this.v.z*dt/adim;let x=this.p.x+dx,z=this.p.z+dz;if(this.dar(x,z,this.ayak,ad)&&!this.dar(this.p.x,this.p.z,this.ayak,ad)){if(!this.dar(x,this.p.z,this.ayak,ad))z=this.p.z;else if(!this.dar(this.p.x,z,this.ayak,ad))x=this.p.x;else{x=this.p.x;z=this.p.z;}}const y=this.zemin(x,z,this.ayak).y;if(y-this.ayak>.9&&y-this.ayak<8&&!this.gecis){x=this.p.x;z=this.p.z;}this.p.x=x;this.p.z=z;const yy=this.yerY=this.zemin(x,z,this.ayak).y,h=dt/adim;if(this.ucuk){this.vy-=YER*h;this.ayak+=this.vy*h;if(this.vy<=0&&this.ayak<=yy){this.ayak=yy;this.vy=0;this.ucuk=false;}}else if(yy<this.ayak-.75){this.ucuk=true;this.vy=0;}else this.ayak+=(yy-this.ayak)*(1-Math.exp(-h*14));}
        const h=this.v.length();this.salla+=dt*h*3.3;this.p.y=this.ayak+GOZ+(this.ucuk?0:Math.sin(this.salla)*.022*Math.min(1,h/1.7));}}
    const s=this.hedefPoz();const K=this.kam;if(this.gecis){const G=this.gecis;G.t+=dt/G.s;const t=yum(Math.min(1,G.t));K.position.lerpVectors(G.bas.p,s.p,t);K.position.y+=Math.sin(t*Math.PI)*G.kemer;K.quaternion.slerpQuaternions(G.bas.q,s.q,t);if(G.t>=1)this.gecis=null;}else{K.position.copy(s.p);K.quaternion.copy(s.q);}
    K.fov=this.fov;const y=K.position.y-this.arazi.yukseklik(K.position.x,K.position.z);K.userData.yuk=y;K.near=kis(y*.02,.12,6);K.far=90000;K.updateProjectionMatrix();K.updateMatrixWorld();
  }
  // karsilastirma: ayni nokta, o yilin zeminine gore goz hizasi. Donen: icinde durulan yapinin kaydi (varsa)
  donemGoz(yil){if(this.mod!=='yuru'||this.gecis)return null;const z=this.zemin(this.p.x,this.p.z,1e4,yil);this.kam.position.y=z.y+Math.max(.4,this.p.y-(this.yerY??this.ayak));this.kam.updateMatrixWorld();return z.s?.e||null;}
  gozGeri(){if(this.mod==='yuru'&&!this.gecis){this.kam.position.y=this.p.y;this.kam.updateMatrixWorld();}}
  poz(){return this.mod==='kus'?{mod:'kus',...this.kh,fov:this.fovH}:{mod:this.mod,x:this.p.x,y:this.mod==='yuru'?this.ayak:this.p.y,z:this.p.z,yaw:this.yaw,pit:this.pit,fov:this.fovH};}
  kur(o,ani){const m=o.mod||'kus';const h={...o,ani};if(m==='kus'){this.kh={...this.kh,...h};if(ani)this.k={...this.kh};}this.modGec(m,h);if(ani){this.gecis=null;this.fov=this.fovH;}}
}
