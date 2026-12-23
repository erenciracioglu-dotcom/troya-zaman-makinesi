// Gokyuzu: tek sacilimli atmosfer (Rayleigh + Mie + ozon). Isik, sis ve gok kubbe ayni hesaptan gelir.
import * as T from '../varlik/kutuphane/three.module.js';
import {ORTAK,GOK_LUT} from './glsl.js';
const ENLEM=39.9575*Math.PI/180;
// COK: coklu sacilim payi, AK: aklastirma. MIE=8 -> dusey aerosol kalinligi ~0,04. Olcut: yayinik/dogrudan yatay aydinlik, gunes 32 derecede ~0,25.
const COK=.27,AK=.18;
const ATM=/* glsl */`
const float RG=6360e3,RA=6420e3; const vec3 BR=vec3(5.8e-6,13.5e-6,33.1e-6); const vec3 BO=vec3(.65e-6,1.88e-6,.085e-6);
uniform float uMie;
vec2 kure(vec3 o,vec3 d,float r){float b=dot(o,d),c=dot(o,o)-r*r,h=b*b-c;if(h<0.)return vec2(1e9,-1e9);h=sqrt(h);return vec2(-b-h,-b+h);}
vec3 yog(float h){return vec3(exp(-h/8000.),exp(-h/1200.),max(0.,1.-abs(h-25000.)/15000.));}
vec3 optik(vec3 o,vec3 d){vec2 s=kure(o,d,RA);float ds=s.y/6.;vec3 a=vec3(0);for(int i=0;i<6;i++){vec3 p=o+d*ds*(float(i)+.5);a+=yog(max(length(p)-RG,0.))*ds;}return a;}
vec3 gecis(vec3 od){return exp(-(BR*od.x+vec3(4.4e-6*uMie)*od.y+BO*od.z));}
vec3 gokHesap(vec3 d,vec3 S,float gI){
  vec3 o=vec3(0.,RG+60.,0.); vec2 g=kure(o,d,RG),a=kure(o,d,RA); float L=a.y; if(g.x>0.&&g.x<1e8) L=min(L,g.x); const int N=20; vec3 od=vec3(0),r=vec3(0),m=vec3(0),c=vec3(0); float t0=0.;
  for(int i=0;i<N;i++){float t1=L*pow(float(i+1)/float(N),2.);float ds=t1-t0;vec3 p=o+d*(t0+ds*.5);t0=t1;float h=max(length(p)-RG,0.);vec3 y=yog(h)*ds;od+=y;vec3 T=gecis(od); vec2 gg=kure(p,S,RG); float gl=(gg.x>0.&&gg.x<1e8)?0.:1.; vec3 Ts=gecis(optik(p,S))*gl; r+=T*Ts*y.x; m+=T*Ts*y.y; float e=.5+.5*smoothstep(-.12,.25,S.y); c+=T*(BR*y.x+vec3(4e-6*uMie)*y.y)*e*mix(vec3(.085,.100,.15),vec3(.215,.212,.205),smoothstep(-.05,.35,S.y))*smoothstep(-.22,.12,S.y);}
  float mu=dot(d,S); float pr=.0596831*(1.+mu*mu); const float gm=.78; float pm=.0795775*(1.-gm*gm)/pow(1.+gm*gm-2.*gm*mu,1.5);
  vec3 L0=(r*BR*pr+m*vec3(4e-6*uMie)*pm)*gI+c*gI*${COK}; float l=dot(L0,vec3(.2126,.7152,.0722)); L0=mix(L0,l*vec3(.99,1.,1.02),${AK}); return L0+vec3(.00035,.0006,.0012);
}`;
export class Gok{
  constructor(rend){
    this.rend=rend; this.mie=8; this.siddet=22; this.gunes=new T.Vector3(0,1,0); this.gunesR=new T.Vector3(); this.SH=[0,1,2,3].map(()=>new T.Vector3());
    this.lut=new T.WebGLRenderTarget(256,128,{type:T.HalfFloatType,minFilter:T.LinearFilter,magFilter:T.LinearFilter,wrapS:T.RepeatWrapping,depthBuffer:false,generateMipmaps:false});
    this.sahne=new T.Scene(); this.kam=new T.OrthographicCamera(-1,1,1,-1,0,1);
    this.lm=new T.ShaderMaterial({glslVersion:T.GLSL3,depthTest:false,depthWrite:false,uniforms:{uS:{value:this.gunes},uI:{value:this.siddet},uMie:{value:this.mie}},vertexShader:'out vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
      fragmentShader:`precision highp float;in vec2 v;out vec4 o;uniform vec3 uS;uniform float uI;${ATM}
      void main(){float a=v.x*6.2831853+atan(uS.z,uS.x);float q=v.y*2.-1.;float e=sign(q)*q*q*1.5707963;vec3 d=vec3(cos(e)*cos(a),sin(e),cos(e)*sin(a));o=vec4(gokHesap(d,uS,uI),1.);}`});
    const q=new T.Mesh(new T.PlaneGeometry(2,2),this.lm); q.frustumCulled=false; this.sahne.add(q);
  }
  kubbe(ort){
    const m=new T.ShaderMaterial({glslVersion:T.GLSL3,side:T.BackSide,depthWrite:false,depthTest:true,uniforms:{...ort,uMie:{value:this.mie},uBulut:{value:.41}},
      vertexShader:'out vec3 vD;void main(){vD=position;vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position=p.xyww;gl_Position.z=p.w*.9999995;}',
      fragmentShader:ORTAK+GOK_LUT+`in vec3 vD;layout(location=0) out vec4 o;uniform float uBulut;
      float vgs(vec2 p){p=p*16.+.5;vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return texture(uGur,(i+f-.5)/512.).b;}
      float bul(vec2 p,int n){float a=.5,s=0.;for(int i=0;i<n;i++){s+=a*vgs(p);p=mat2(1.62,1.18,-1.18,1.62)*p+vec2(3.1,1.7);a*=.52;}return s;}
      void main(){vec3 d=normalize(vD);vec3 c=gokRengi(vec3(d.x,max(d.y,.004),d.z));float mu=dot(d,uGunes);
        float gun=smoothstep(.999955,.999978,mu),ort=1.;
        if(d.y>.008){ vec2 rz=uRuzgar.xy*uSaniye*.0011+vec2(uYil*.013,uYil*.007); vec2 p=d.xz/(d.y+.085)*1.15+rz; float k=bul(p*1.55,6); float es=1.0-uBulut; float ince=vgs(p*7.3)*.5+vgs(p*17.1)*.25; float y=smoothstep(es-.035,es+.20,k+(ince-.37)*.13);
          vec2 q=p+normalize(uGunes.xz+1e-4)*.085; float k2=bul(q*1.55,5); float kal=max(k-es+.03,0.); float is=exp(-max(k2-es+.10,0.)*5.5); float gz=doygun(uGunes.y*3.+.35);
          vec3 al=gokRengi(normalize(vec3(uGunes.x,.22,uGunes.z)))*.42+(uSH[0]+uSH[2]*.6)*.34; vec3 bl=uGunesR*(.020+.32*is*(1.-.55*smoothstep(.0,.25,kal))+(.40*pow(doygun(mu),6.)+1.5*pow(doygun(mu),60.)*exp(-kal*5.))*is)*mix(vec3(1.),vec3(1.,.90,.80),1.-gz)+al*(.50+.50*is);
          float sir=smoothstep(.46,.86,bul(vec2(p.x*.30+p.y*.10,p.y*1.15)*.95+7.,5))*.42; float uz=smoothstep(.008,.11,d.y); c=mix(c,c+uGunesR*.050+al*.22,sir*uz); c=mix(c,bl,y*.93*uz);ort=mix(1.,exp(-y*(3.+9.*kal)),uz);}
        c+=uGunesR*(gun*14.*step(0.,d.y+.003)*ort*ort+(.030*pow(doygun(mu),900.)+.0060*pow(doygun(mu),90.))*mix(.35,1.,ort));
        float gece=smoothstep(.02,-.14,uGunes.y); if(gece>0.&&d.y>0.){vec3 g=d*210.;vec3 h=floor(g);float r=rast3(h+91.);vec3 f=fract(g)-.5;float s=smoothstep(.12,.0,length(f))*step(.9965,r);c+=vec3(.9,.95,1.)*s*gece*.05*(r-.9965)*300.*smoothstep(0.,.25,d.y);}
        o=vec4(c,1.);}`});
    const g=new T.Mesh(new T.SphereGeometry(1000,48,24),m); g.frustumCulled=false; g.renderOrder=900; this.mesh=g; this.mm=m; return g;
  }
  // gun: yilin gunu (1..365), saat: yerel gunes saati
  ayarla(gun,saat){
    const e=-23.44*Math.PI/180*Math.cos(2*Math.PI*(gun+10)/365), h=(saat-12)*15*Math.PI/180;
    const sy=Math.sin(ENLEM)*Math.sin(e)+Math.cos(ENLEM)*Math.cos(e)*Math.cos(h); const x=-Math.cos(e)*Math.sin(h); const n=Math.cos(ENLEM)*Math.sin(e)-Math.sin(ENLEM)*Math.cos(e)*Math.cos(h);
    this.gunes.set(x,sy,-n).normalize(); this.guncelle();
  }
  guncelle(){
    this.lm.uniforms.uI.value=this.siddet; this.lm.uniforms.uMie.value=this.mie; const e=this.rend.getRenderTarget(); this.rend.setRenderTarget(this.lut); this.rend.render(this.sahne,this.kam); this.rend.setRenderTarget(e);
    // islemci tarafinda ayni formul: gunes gecirgenligi ve ortam harmonikleri
    const S=this.gunes, Ts=this.gecisJS([0,6360060,0],[S.x,Math.max(S.y,-.02),S.z]); const on=Math.min(1,Math.max(0,(S.y+.012)/.03)); this.gunesR.set(Ts[0],Ts[1],Ts[2]).multiplyScalar(this.siddet*.95*on);
    const s=[[0,0,0],[0,0,0],[0,0,0],[0,0,0]]; const N=96; const al=[.20,.17,.125]; let yk=[0,0,0]; const K=[];
    for(let i=0;i<N;i++){const y=1-2*(i+.5)/N,r=Math.sqrt(1-y*y),f=i*2.399963;const d=[r*Math.cos(f),y,r*Math.sin(f)];let c;if(y>0){c=this.gokJS(d,[S.x,S.y,S.z]);for(let k=0;k<3;k++)yk[k]+=c[k]*y*4*Math.PI/N;}else c=null;K.push([d,c]);}
    for(const [d,c0] of K){const c=c0||[0,1,2].map(k=>al[k]*(yk[k]+Math.max(S.y,0)*this.gunesR.getComponent(k)*.62)/Math.PI);const w=4*Math.PI/N;for(let k=0;k<3;k++){s[0][k]+=c[k]*w*.282095*.282095*3.141593/Math.PI;for(let a=0;a<3;a++)s[a+1][k]+=c[k]*w*d[a]*.488603*.488603*2.094395/Math.PI;}}
    for(let i=0;i<4;i++)this.SH[i].set(s[i][0],s[i][1],s[i][2]);
    this.parlaklik=.2126*(this.gunesR.x*Math.max(S.y,.05)/Math.PI+s[0][0])+.7152*(this.gunesR.y*Math.max(S.y,.05)/Math.PI+s[0][1])+.0722*s[0][2];
  }
  yog(h){return [Math.exp(-h/8000),Math.exp(-h/1200),Math.max(0,1-Math.abs(h-25000)/15000)];}
  kure(o,d,r){const b=o[0]*d[0]+o[1]*d[1]+o[2]*d[2],c=o[0]*o[0]+o[1]*o[1]+o[2]*o[2]-r*r;let h=b*b-c;if(h<0)return [1e9,-1e9];h=Math.sqrt(h);return [-b-h,-b+h];}
  od(o,d){const s=this.kure(o,d,6420e3)[1],ds=s/8,a=[0,0,0];for(let i=0;i<8;i++){const t=ds*(i+.5),h=Math.max(0,Math.hypot(o[0]+d[0]*t,o[1]+d[1]*t,o[2]+d[2]*t)-6360e3),y=this.yog(h);for(let k=0;k<3;k++)a[k]+=y[k]*ds;}return a;}
  gec(od){const m=4.4e-6*this.mie;return [Math.exp(-(5.8e-6*od[0]+m*od[1]+.65e-6*od[2])),Math.exp(-(13.5e-6*od[0]+m*od[1]+1.88e-6*od[2])),Math.exp(-(33.1e-6*od[0]+m*od[1]+.085e-6*od[2]))];}
  gecisJS(o,d){return this.gec(this.od(o,d));}
  gokJS(d,S){
    const o=[0,6360060,0],BR=[5.8e-6,13.5e-6,33.1e-6],L=this.kure(o,d,6420e3)[1],N=12,od=[0,0,0],r=[0,0,0],m=[0,0,0],c=[0,0,0];let t0=0;const bm=4e-6*this.mie;const st=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t);};
    const e=.5+.5*st(-.12,.25,S[1]),q=st(-.05,.35,S[1]),w=st(-.22,.12,S[1]),mc=[.085+.13*q,.100+.112*q,.15+.055*q];
    for(let i=0;i<N;i++){const t1=L*Math.pow((i+1)/N,2),ds=t1-t0,t=t0+ds*.5;t0=t1;const p=[o[0]+d[0]*t,o[1]+d[1]*t,o[2]+d[2]*t],h=Math.max(0,Math.hypot(...p)-6360e3),y=this.yog(h).map(a=>a*ds);for(let k=0;k<3;k++)od[k]+=y[k];const T1=this.gec(od),g=this.kure(p,S,6360e3),gl=(g[0]>0&&g[0]<1e8)?0:1,T2=gl?this.gecisJS(p,S):[0,0,0];for(let k=0;k<3;k++){r[k]+=T1[k]*T2[k]*y[0];m[k]+=T1[k]*T2[k]*y[1];c[k]+=T1[k]*(BR[k]*y[0]+bm*y[1])*e*mc[k]*w;}}
    const mu=d[0]*S[0]+d[1]*S[1]+d[2]*S[2],pr=.0596831*(1+mu*mu),gm=.78,pm=.0795775*(1-gm*gm)/Math.pow(1+gm*gm-2*gm*mu,1.5);const L0=[0,1,2].map(k=>(r[k]*BR[k]*pr+m[k]*bm*pm)*this.siddet+c[k]*this.siddet*COK),l=.2126*L0[0]+.7152*L0[1]+.0722*L0[2];return L0.map((x,k)=>x*(1-AK)+l*[.99,1,1.02][k]*AK+[.00035,.0006,.0012][k]);
  }
}
