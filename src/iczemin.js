// Kapali yapilarin icinde toprak gorunmesin: kameranin cevresindeki dosemelerin kotu kucuk bir haritaya cizilir, arazi o kotun ustune ciktigi yerde cizilmez.
// Yamactaki bir evin yukari kosesinde zemin dosemeden yuksektir; gercekte orasi kazilmistir.
import * as T from '../varlik/kutuphane/three.module.js';
export const KAPALI=new Set(['ev','ev_basit','kulube','ev_insula','naos','meclis','odeon','salon','konak','hamam','tapinak','revak','propylon','basamak']);
export const kapaliMi=d=>!d.acik&&!d.e.harap&&(/* yikintinin dosemesi topraga karismistir, oyulmaz */d.ev?d.e.tur!=='kapi_yapi':KAPALI.has(d.e.tur));
export const kapaliBas=Z=>Z.yapim[1],kapaliSon=Z=>Math.min(Z.yikim?.[0]??9e9,Z.son?.[0]??9e9);
const BOY=156,KAY=30;
export class IcZemin{
  constructor(yapilar,arazi,kalite=1){
    this.y=yapilar;this.N=kalite>0?768:512;const g=this.ag();
    this.u={uM:{value:new T.Vector3()},uY:{value:0},uDar:{value:0}};
    const m=new T.Mesh(g,new T.ShaderMaterial({glslVersion:T.GLSL3,uniforms:this.u,depthTest:false,depthWrite:false,side:T.DoubleSide,blending:T.CustomBlending,blendEquation:T.MinEquation,blendSrc:T.OneFactor,blendDst:T.OneFactor,
      vertexShader:'in vec3 aZ;out float vH;uniform vec3 uM;uniform float uY,uDar;void main(){vH=position.y-'+KAY.toFixed(1)+';bool v=uY>=aZ.x&&uY<aZ.y&&!(aZ.z>.5&&uDar>.5);vec2 q=(position.xz-uM.xy)*uM.z*2.;gl_Position=v?vec4(q,0.,1.):vec4(9.,9.,9.,1.);}',fragmentShader:'precision highp float;in float vH;out vec4 o;void main(){o=vec4(vH,0.,0.,1.);}'}));m.frustumCulled=false;m.renderOrder=1;
    const b=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({glslVersion:T.GLSL3,depthTest:false,depthWrite:false,blending:T.NoBlending,vertexShader:'void main(){gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'precision highp float;out vec4 o;void main(){o=vec4(900.,0.,0.,1.);}'}));b.frustumCulled=false;
    this.m=m;this.s=new T.Scene();this.s.add(b,m);this.k=new T.OrthographicCamera(-1,1,1,-1,0,1);this.tk=[];this.arazi=arazi;arazi.u.uIcZ.value=null;
  }
  // dosemelerin ust gorunusu; ince ag gelince liste degisir ve yeniden kurulur
  ag(){const p=[],z=[];this.L=this.y.dosemeler;
    for(const d of this.L){const Z=d.e.zaman;if(!Z||typeof d.y!=='number'||d.P.length<3||!kapaliMi(d))continue;const C=d.P.map(q=>new T.Vector2(q[0],q[1]));if(T.ShapeUtils.isClockWise(C))C.reverse();
      if(d.ev&&C.length===4){const m=C.reduce((a,q)=>a.add(q),new T.Vector2()).multiplyScalar(.25);for(const q of C){const u=q.distanceTo(m);q.sub(m).multiplyScalar(Math.max(.2,1-.34/u)).add(m);}}
      for(const f of T.ShapeUtils.triangulateShape(C,[]))for(const k of f){p.push(C[k].x,d.y,C[k].y);z.push(kapaliBas(Z),kapaliSon(Z),d.e.gorus==='genis'?1:0);}}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('aZ',new T.Float32BufferAttribute(z,3));this.sayi=p.length/9;return g;}
  ciz(rend,i,yil,goz,dar=false){
    if(this.L!==this.y.dosemeler){this.m.geometry.dispose();this.m.geometry=this.ag();for(const t of this.tk)if(t)t.x=1e9;}
    const U=this.arazi.u;let t=this.tk[i];if(!t){const r=new T.WebGLRenderTarget(this.N,this.N,{type:T.HalfFloatType,format:T.RedFormat,minFilter:T.NearestFilter,magFilter:T.NearestFilter,depthBuffer:false,generateMipmaps:false});t=this.tk[i]={r,x:1e9,z:1e9,y:1e9,d:null};}
    if(Math.hypot(goz.x-t.x,goz.z-t.z)>6||t.y!==yil||t.d!==dar){const s=BOY/this.N;t.x=Math.round(goz.x/s)*s;t.z=Math.round(goz.z/s)*s;t.y=yil;t.d=dar;this.u.uM.value.set(t.x,t.z,1/BOY);this.u.uY.value=yil;this.u.uDar.value=dar?1:0;const e=rend.getRenderTarget(),a=rend.autoClear;rend.autoClear=false;rend.setRenderTarget(t.r);rend.render(this.s,this.k);rend.setRenderTarget(e);rend.autoClear=a;}
    U.uIcZ.value=t.r.texture;U.uIcK.value.set(t.x,t.z,1/BOY,BOY/2-8);
  }
}
