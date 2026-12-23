// Uc kademeli golge haritasi, tek derinlik atlasinda yan yana. Yalniz degisen kademeler yeniden cizilir.
import * as T from '../varlik/kutuphane/three.module.js';
export class Golge{
  constructor(rend,ort,boy,uzak=[34,130,620]){
    this.rend=rend;this.ort=ort;this.boy=boy;this.uzak=uzak;const d=new T.DepthTexture(boy*3,boy,T.UnsignedIntType);d.compareFunction=T.LessEqualCompare;d.minFilter=d.magFilter=T.LinearFilter;
    this.rt=new T.WebGLRenderTarget(boy*3,boy,{depthTexture:d,format:T.RedFormat,type:T.UnsignedByteType,generateMipmaps:false});
    this.kam=[0,1,2].map(i=>{const k=new T.OrthographicCamera(-1,1,1,-1,0,1);k.layers.set(i===0?2:1);return k;});ort.uGolge={value:d};ort.uGolgeM={value:[0,1,2].map(()=>new T.Matrix4())};ort.uGolgeS={value:new T.Vector4(...uzak,1)};ort.uGolgeT={value:new T.Vector4(1,1,1,boy)};
    this.son=[null,null,null];this.sayac=0;this.v=new T.Vector3();
  }
  // liste: golge dusuren aglar (userData.golge = derinlik malzemesi)
  ciz(sahne,liste,kam,gunes,zorla,hareket=false){
    const O=this.ort;O.uGolgeS.value.w=gunes.y>-.01?1:0;if(gunes.y<=-.01)return 0;let n=0;this.sayac++;const en=kam.aspect,tn=Math.tan(kam.fov*Math.PI/360),ileri=this.v;kam.getWorldDirection(ileri);const R=this.rend;const eT=R.getRenderTarget(),eO=R.autoClear;
    const yuk=Math.max(0,kam.userData.yuk||0);const ol=Math.max(1,yuk/26);const U=this.uzak.map((u,i)=>u*(i===0?Math.min(ol,5):i===1?Math.min(ol,4.5):Math.min(Math.max(1,yuk/140),3)));O.uGolgeS.value.set(U[0],U[1],U[2],1);
    const once=[];let hazir=false;
    for(let k=0;k<3;k++){
      const f=U[k],a=k===0?0:U[k-1]*.80;
      // dilimi saran kure: merkez ileri yonde
      const g=Math.sqrt(1+tn*tn*(1+en*en));const r0=f*.5;const C=new T.Vector3().copy(kam.position).addScaledVector(ileri,r0*.92);const r=Math.max(f*.62,r0*.92*0+Math.sqrt((f-r0*.92)**2+(f*tn)**2*(1+en*en))*.94);const tek=2*r/this.boy;
      const isik=this.kam[k];const yukari=Math.abs(gunes.y)>.95?new T.Vector3(1,0,0):new T.Vector3(0,1,0);isik.up.copy(yukari);isik.position.set(0,0,0);isik.lookAt(-gunes.x,-gunes.y,-gunes.z);isik.updateMatrixWorld();
      const L=C.clone().applyQuaternion(isik.quaternion.clone().invert());L.x=Math.round(L.x/tek)*tek;L.y=Math.round(L.y/tek)*tek;const W=L.clone().applyQuaternion(isik.quaternion);
      const s=this.son[k];const imza=s&&s.r===r&&s.w.distanceToSquared(W)<1e-8&&s.g.distanceToSquared(gunes)<1e-10;const per=(this.tasarruf?[2,3,6]:[1,2,4])[k],sk=imza&&k>0?per*6:per;if(!zorla&&hareket&&s&&s.r===r&&s.g.distanceToSquared(gunes)<1e-6&&this.sayac%[2,3,6][k]!==[0,1,2][k])continue; /* yil akarken yapilar her karede degisir: kademeler sirayla */if(!zorla&&!hareket&&s&&this.sayac%sk!==k%sk&&(imza||(s.w.distanceTo(W)<r*.06&&s.r===r&&s.g.distanceToSquared(gunes)<1e-6)))continue;
      const uz=k===2?1400:700;isik.position.copy(W).addScaledVector(gunes,uz);isik.left=-r;isik.right=r;isik.top=r;isik.bottom=-r;isik.near=1;isik.far=uz+r+260;isik.updateProjectionMatrix();isik.updateMatrixWorld();
      this.son[k]={r,w:W.clone(),g:gunes.clone()};O.uGolgeT.value.setComponent(k,tek);const M=O.uGolgeM.value[k];M.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1).multiply(isik.projectionMatrix).multiply(isik.matrixWorldInverse);
      if(!hazir){hazir=true;for(const m of liste){once.push([m,m.material]);m.material=m.userData.golge;}}
      R.autoClear=false;this.rt.viewport.set(k*this.boy,0,this.boy,this.boy);this.rt.scissor.set(k*this.boy,0,this.boy,this.boy);this.rt.scissorTest=true;R.setRenderTarget(this.rt);R.clear(false,true,false);R.render(sahne,isik);n++;
    }
    for(const [m,a] of once)m.material=a;R.setRenderTarget(eT);R.autoClear=eO;return n;
  }
}
