// Son islem: yari cozunurlukte ortam golgelemesi, isik tasmasi, gun huzmesi, ton egrisi, renk.
import * as T from '../varlik/kutuphane/three.module.js';
const VS='out vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}';
const BAS='precision highp float;precision highp sampler2D;in vec2 v;layout(location=0) out vec4 o;';
export class Son{
  constructor(rend,kalite){
    this.rend=rend;this.kalite=kalite;this.sahne=new T.Scene();this.kam=new T.OrthographicCamera(-1,1,1,-1,0,1);this.q=new T.Mesh(new T.PlaneGeometry(2,2));this.q.frustumCulled=false;this.sahne.add(this.q);const m=(f,u)=>new T.ShaderMaterial({glslVersion:T.GLSL3,depthTest:false,depthWrite:false,uniforms:u,vertexShader:VS,fragmentShader:BAS+f});
    this.poz=1;this.boyut=[0,0];
    this.mAO=m(`uniform sampler2D tD;uniform vec4 uP;uniform vec2 uB;uniform float uR;uniform float uK; // P: near, far, tan*en, tan
      float lin(float d){float z=d*2.-1.;return 2.*uP.x*uP.y/(uP.y+uP.x-z*(uP.y-uP.x));}
      vec3 yer(vec2 u){float z=lin(textureLod(tD,u,0.).r);return vec3((u*2.-1.)*uP.zw*z,-z);}
      float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
      void main(){vec2 e=1./uB;float d0=texture(tD,v).r;if(d0>=1.){o=vec4(1.,1e4,0.,1.);return;}vec3 P=yer(v);float z=-P.z;if(z>420.){o=vec4(1.,z,0.,1.);return;}
        vec3 r=yer(v+vec2(e.x,0)),l=yer(v-vec2(e.x,0)),t=yer(v+vec2(0,e.y)),b=yer(v-vec2(0,e.y));vec3 dx=abs(r.z-P.z)<abs(P.z-l.z)?r-P:P-l,dy=abs(t.z-P.z)<abs(P.z-b.z)?t-P:P-b;vec3 N=normalize(cross(dx,dy));
        float don=h(gl_FragCoord.xy)*6.2832,ks=h(gl_FragCoord.yx+7.);float top=0.,ag=0.;
        for(int k=0;k<2;k++){float R=k==0?.55:2.6;float pr=min(R/(z*uP.w)*.5,.12);for(int i=0;i<UORN;i++){float a=(float(i)+ks)/float(UORN);float an=don+float(i)*2.399963+float(k)*1.3;vec2 u=v+vec2(cos(an)*uB.y/uB.x,sin(an))*pr*(a*a*.9+.1);vec3 D=yer(u)-P;float dd=dot(D,D);float c=max(dot(D,N)-.012*z*.12-.012,0.)/sqrt(dd+1e-4);float w=1./(1.+dd/(R*R)*1.6);w*=step(dd,R*R*6.);top+=c*w*(k==0?1.:1.15);ag+=1.;}}
        float ao=1.-doygun1(top/ag*2.35);o=vec4(mix(ao,1.,smoothstep(280.,420.,z)),z,0.,1.);}`.replace(/doygun1\(/g,'clamp1(').replace('void main(){vec2 e','float clamp1(float x){return clamp(x,0.,1.);}\nvoid main(){vec2 e'),{tD:{value:null},uP:{value:new T.Vector4()},uB:{value:new T.Vector2()},uR:{value:1},uK:{value:1}});
    this.mAO.defines={UORN:kalite>1?9:6};
    this.mBul=m(`uniform sampler2D tA;uniform vec2 uE;void main(){vec4 c=texture(tA,v);float z=c.y,s=c.x*.2,w=.2;for(int i=-3;i<=3;i++){if(i==0)continue;vec4 a=texture(tA,v+uE*float(i));float k=exp(-float(i*i)*.11)*exp(-abs(a.y-z)/(z*.02+.04));s+=a.x*k*.2;w+=k*.2;}o=vec4(s/w,z,0.,1.);}`,{tA:{value:null},uE:{value:new T.Vector2()}});
    this.mEsik=m(`uniform sampler2D tR;uniform float uPoz;uniform vec2 uE;void main(){vec3 s=vec3(0);float w=0.;for(int i=0;i<4;i++){vec3 c=min(texture(tR,v+uE*vec2(float(i&1)-.5,float(i>>1)-.5)).rgb*uPoz,vec3(60.));float k=1./(1.+max(c.r,max(c.g,c.b)));s+=c*k;w+=k;}s/=w;float l=max(s.r,max(s.g,s.b));o=vec4(s*smoothstep(.55,2.2,l),1.);}`,{tR:{value:null},uPoz:{value:1},uE:{value:new T.Vector2()}});
    this.mAsagi=m(`uniform sampler2D tA;uniform vec2 uE;void main(){vec3 s=texture(tA,v).rgb*.25;s+=(texture(tA,v+uE*vec2(-1,-1)).rgb+texture(tA,v+uE*vec2(1,-1)).rgb+texture(tA,v+uE*vec2(-1,1)).rgb+texture(tA,v+uE).rgb)*.1875;o=vec4(s,1.);}`,{tA:{value:null},uE:{value:new T.Vector2()}});
    this.mYukari=m(`uniform sampler2D tA,tB;uniform vec2 uE;uniform float uW;void main(){vec3 s=texture(tA,v).rgb*.25;s+=(texture(tA,v+uE*vec2(-1,0)).rgb+texture(tA,v+uE*vec2(1,0)).rgb+texture(tA,v+uE*vec2(0,1)).rgb+texture(tA,v+uE*vec2(0,-1)).rgb)*.125;s+=(texture(tA,v+uE*vec2(-1,-1)).rgb+texture(tA,v+uE*vec2(1,-1)).rgb+texture(tA,v+uE*vec2(-1,1)).rgb+texture(tA,v+uE).rgb)*.0625;o=vec4(texture(tB,v).rgb+s*uW,1.);}`,{tA:{value:null},tB:{value:null},uE:{value:new T.Vector2()},uW:{value:.8}});
    this.mHuzme=m(`uniform sampler2D tD,tR;uniform vec2 uS;uniform float uPoz;float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}void main(){vec2 d=(uS-v)/22.;vec2 u=v+d*h(gl_FragCoord.xy);float s=0.,w=1.,t=0.;for(int i=0;i<22;i++){float a=textureLod(tD,clamp(u,0.,1.),0.).r>=.99999?1.:0.;s+=a*w;t+=w;w*=.955;u+=d;}o=vec4(vec3(s/t),1.);}`,{tD:{value:null},tR:{value:null},uS:{value:new T.Vector2()},uPoz:{value:1}});
    this.mSon=m(`uniform sampler2D tR,tA,tB,tH;uniform vec2 uB,uBh;uniform float uPoz,uAO,uTas,uHz,uZaman,uKeskin,uKanitR;uniform vec3 uHzR;
      vec3 agx(vec3 c){const mat3 A=mat3(.842479062253094,.0423282422610123,.0423756549057051,.0784335999999992,.878468636469772,.0784336,.0792237451477643,.0791661274605434,.879142973793104);c=A*c;c=clamp((log2(max(c,1e-10))+12.47393)/16.5,0.,1.);vec3 x2=c*c,x4=x2*x2;c=15.5*x4*x2-40.14*x4*c+31.96*x4-6.868*x2*c+.4298*x2+.1191*c-.00232;return c;}
      vec3 agxS(vec3 c){const mat3 B=mat3(1.19687900512017,-.0528968517574562,-.0529716355144438,-.0980208811401368,1.15190312990417,-.0980434501171241,-.0990297440797205,-.0989611768448433,1.15107367264116);return B*c;}
      float aoOku(vec2 u){return texture(tA,u).x;}
      float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
      void main(){vec2 e=1./uB;vec4 c=texture(tR,v);if(uKeskin>0.){vec3 a=texture(tR,v+vec2(e.x,0)).rgb,b=texture(tR,v-vec2(e.x,0)).rgb,g=texture(tR,v+vec2(0,e.y)).rgb,d=texture(tR,v-vec2(0,e.y)).rgb;vec3 mn=min(c.rgb,min(min(a,b),min(g,d))),mx=max(c.rgb,max(max(a,b),max(g,d)));vec3 w=c.rgb*(1.+4.*uKeskin)-(a+b+g+d)*uKeskin;c.rgb=clamp(w,mn*.92,mx*1.06);}
        float ao=mix(1.,aoOku(v),uAO);ao=mix(ao,1.,c.a*.82);vec3 r=c.rgb*uPoz;r*=mix(vec3(ao),vec3(1.),pow(1.-ao,1.)*vec3(.10,.04,0.));r+=texture(tB,v).rgb*uTas;r+=uHzR*texture(tH,v).r*uHz;
        r=agx(r);r=pow(r,vec3(1.17))*1.045;float y=dot(r,vec3(.2126,.7152,.0722));r=y+(r-y)*1.26;r=agxS(r);r=clamp(r,0.,1.);
        vec2 q=v-.5;q.x*=min(uB.x/uB.y,1.9);r*=1.-.22*smoothstep(.35,1.10,length(q)*1.12);r+=(h(gl_FragCoord.xy+fract(uZaman)*61.)-.5)*.011;o=vec4(r,1.);}`,{tR:{value:null},tA:{value:null},tB:{value:null},tH:{value:null},uB:{value:new T.Vector2()},uBh:{value:new T.Vector2()},uPoz:{value:1},uAO:{value:.95},uTas:{value:.05},uHz:{value:0},uHzR:{value:new T.Vector3()},uZaman:{value:0},uKeskin:{value:.12},uKanitR:{value:0}});
  }
  boyutla(w,h){
    if(this.boyut[0]===w&&this.boyut[1]===h)return;this.boyut=[w,h];for(const k of['hdr','ao1','ao2','hz'])this[k]?.dispose();(this.tas||[]).forEach(r=>r.a.dispose()||r.b.dispose());const o={type:T.HalfFloatType,minFilter:T.LinearFilter,magFilter:T.LinearFilter,depthBuffer:false,generateMipmaps:false};
    const d=new T.DepthTexture(w,h,T.UnsignedIntType);this.hdr=new T.WebGLRenderTarget(w,h,{...o,depthBuffer:true,depthTexture:d,samples:[0,2,4][this.kalite]});const w2=Math.ceil(w/2),h2=Math.ceil(h/2);this.ao1=new T.WebGLRenderTarget(w2,h2,{...o});this.ao2=new T.WebGLRenderTarget(w2,h2,{...o});this.hz=new T.WebGLRenderTarget(Math.ceil(w/4),Math.ceil(h/4),{...o,type:T.UnsignedByteType});
    this.tas=[];let a=w2,b=h2;for(let i=0;i<6;i++){this.tas.push({a:new T.WebGLRenderTarget(a,b,o),b:new T.WebGLRenderTarget(a,b,o),w:a,h:b});a=Math.max(2,a>>1);b=Math.max(2,b>>1);}
  }
  gec(m,h){this.q.material=m;this.rend.setRenderTarget(h);this.rend.render(this.sahne,this.kam);}
  // kam: son cizilen kamera; gunesE: ekran konumu (0..1) ve gorunurluk
  uygula(kam,hedef,o){
    const R=this.rend,[w,h]=this.boyut,t=Math.tan(kam.fov*Math.PI/360),e=R.autoClear;R.autoClear=false;const w2=this.ao1.width,h2=this.ao1.height;
    const A=this.mAO.uniforms;A.tD.value=this.hdr.depthTexture;A.uP.value.set(kam.near,kam.far,t*kam.aspect,t);A.uB.value.set(w2,h2);this.gec(this.mAO,this.ao1);const B=this.mBul.uniforms;B.tA.value=this.ao1.texture;B.uE.value.set(1/w2,0);this.gec(this.mBul,this.ao2);B.tA.value=this.ao2.texture;B.uE.value.set(0,1/h2);this.gec(this.mBul,this.ao1);
    const E=this.mEsik.uniforms;E.tR.value=this.hdr.texture;E.uPoz.value=o.poz;E.uE.value.set(1/w,1/h);this.gec(this.mEsik,this.tas[0].a);const S=this.mAsagi.uniforms;for(let i=1;i<this.tas.length;i++){S.tA.value=this.tas[i-1].a.texture;S.uE.value.set(1/this.tas[i-1].w,1/this.tas[i-1].h);this.gec(this.mAsagi,this.tas[i].a);}
    let on=this.tas[this.tas.length-1].a.texture;const Y=this.mYukari.uniforms;for(let i=this.tas.length-2;i>=0;i--){Y.tA.value=on;Y.tB.value=this.tas[i].a.texture;Y.uE.value.set(1/this.tas[i+1].w,1/this.tas[i+1].h);Y.uW.value=.9;this.gec(this.mYukari,this.tas[i].b);on=this.tas[i].b.texture;}
    if(o.hz>0){const H=this.mHuzme.uniforms;H.tD.value=this.hdr.depthTexture;H.uS.value.set(o.gx,o.gy);this.gec(this.mHuzme,this.hz);}
    const U=this.mSon.uniforms;U.tR.value=this.hdr.texture;U.tA.value=this.ao1.texture;U.tB.value=on;U.tH.value=this.hz.texture;U.uB.value.set(w,h);U.uPoz.value=o.poz;U.uHz.value=o.hz;U.uHzR.value.copy(o.hzR);U.uZaman.value=o.zaman;U.uKeskin.value=o.keskin??.12;U.uAO.value=o.ao??.95;R.autoClear=e;this.gec(this.mSon,hedef);
  }
}
