// Kesit yuzu: dusey duzlemde her noktanin hangi katmana dustugunu yuzeylerden hesaplar.
import * as T from '../varlik/kutuphane/three.module.js';
import {ORTAK,GOK_LUT,ISIK,ZEMIN} from './glsl.js';
import {DOKU_GLSL} from './arazi.js';
export const KATMAN_RENK=[[.44,.375,.275],[.255,.205,.155],[.46,.285,.205],[.53,.455,.325],[.395,.325,.225],[.565,.495,.355],[.645,.605,.495],[.325,.225,.170],[.475,.395,.280],[.575,.525,.420],[.715,.690,.620]];
export class Kesit{
  constructor(arazi,ort,tanim){
    this.arazi=arazi;this.acik=false;this.o={cx:0,cz:0,aci:Math.PI/2+.0876,it:0};
    const g=new T.PlaneGeometry(1,1,700,1);const U={...ort,...arazi.u,...tanim.doku,uKt:{value:new T.Vector4(0,0,1,0)},uKR:{value:KATMAN_RENK.map(a=>new T.Vector3(...a))},uTb:{value:11.5},uVurgu:{value:-1}};this.U=U;
    const yz=`vec2 ks(float s){return uKt.xy+uKt.zw*s;}`;
    this.m=new T.ShaderMaterial({glslVersion:T.GLSL3,uniforms:U,side:T.DoubleSide,defines:{GOLGE_ORNEK:tanim.GO||8},vertexShader:ORTAK+ZEMIN+`uniform vec4 uKt;uniform float uTb;`+yz+`out vec3 vP;out float vS;out float vT;void main(){float u=position.x*2.;float s=sign(u)*(abs(u)<.6?abs(u)/.6*170.:170.+(abs(u)-.6)/.4*2400.);vec2 p=ks(s);float h=max(zeminH(p),uKiyiK.w);float t=h;if(uYil>1871.&&abs(s)<188.)t=max(h,cekA(p,11.)+uCekK.w);vec3 P=vec3(p.x,mix(uTb,t,position.y+.5),p.y);vP=P;vS=s;vT=h;gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);}`,
      fragmentShader:ORTAK+GOK_LUT+ISIK+ZEMIN+DOKU_GLSL+`in vec3 vP;in float vS;in float vT;layout(location=0) out vec4 o;uniform vec3 uKR[11];uniform vec4 uKt;uniform float uVurgu;uniform float uTb;float kt(float a){return a>14.5?1.:a>12.5?2.:a;}
      void main(){vec2 p=vP.xz;float y=vP.y,cur=max(zeminH(p),uKiyiK.w);float g1=fbm2(vec2(vS,y)*.9),g2=vg2(vec2(vS,y)*6.);bool ic=max(abs(p.x),abs(p.y))<190.;float S[11];int son=int(max(kt(uCekK.x),uCekK.z>.5?kt(uCekK.y):kt(uCekK.x))+.5);bool kazi=uYil>1871.;float ust=cur;int kat=-1;float kal=0.;
        if(ic){int n=min(son,10);float mn=kazi?cekA(p,11.)+uCekK.w:cur;for(int k=10;k>=0;k--){if(k>n)continue;float a=cekA(p,float(k))+uCekK.w;mn=min(mn,a);S[k]=mn;}float dal=(g1-.5)*.16;for(int k=0;k<=n;k++){if(y<=S[k]+(k<n?dal:0.)){kat=k;kal=k>0?S[k]-S[k-1]:9.;break;}}if(kat<0)kat=min(n+1,10);if(kat==0&&y<S[0]-1.1-g1*.7)kat=-2;}
        else kat=y<cur-1.4-g1?-2:0;
        vec3 rk;float ru=.95;Dk d=dkOku(vec2(vS,y)*.32,15.);
        if(kat==-2){Dk ka=dkSon(vec2(vS,y)*.17,13.,vg2(vec2(vS*.05,y*.05)));float yt=y+(fbm2(vec2(vS*.045,y*.12))-.5)*1.1,q=fract(yt*.55),cz=smoothstep(.0,.05,q)*smoothstep(.13,.07,q);float da=fbmB(vec2(vS*.05,y*.35));rk=mix(vec3(.335,.305,.250),vec3(.42,.390,.325),smoothstep(.35,.65,da))*(.45+1.0*dot(ka.r,vec3(.33))/.37)*(1.-.30*cz*smoothstep(.35,.6,fbm2(vec2(vS*.03,floor(yt*.55)*1.7))));rk*=.88+.24*g1;}else{rk=uKR[kat];rk*=.80+.40*g1;float ta=smoothstep(.80,.88,vg2(vec2(vS*1.7,y*2.9)+float(kat)*13.));rk=mix(rk,vec3(.52,.49,.42)*(.8+.4*g2),ta*(kat==0?.15:.75));float iz=smoothstep(.55,.62,fbm2(vec2(vS*.09,y*2.6)+float(kat)*7.))*(kat==0?0.:1.);rk=mix(rk,rk*.62,iz*.6);
          if(kat==2&&ic){float a=S[2]-y;rk=mix(vec3(.16,.105,.085)+vec3(.20,.06,.02)*g2,rk,smoothstep(.25,.95,a+g1*.35));}if(kat==7&&ic){float a=S[7]-y;rk=mix(vec3(.17,.12,.10)+vec3(.12,.04,.02)*g2,rk,smoothstep(.15,.7,a+g1*.3));}
          rk*=mix(vec3(1.),d.r/vec3(.30,.205,.125),.45);}
        if(ic)for(int k=0;k<=min(son,10);k++){float a=y-S[k]-(g1-.5)*.16;rk*=1.-.70*smoothstep(.075,.015,abs(a));if(k>0)rk=mix(rk,vec3(.66,.61,.50),.38*smoothstep(-.30,-.13,a)*smoothstep(-.05,-.10,a));}
        vec3 N=normalize(uKesit.xyz+vec3(uKt.z,0.,uKt.w)*(g2-.5)*.25+vec3(0,1,0)*(g1-.5)*.3);
        if(y>cur+.02){ // Schliemann'in goturdugu dolgu
          float h=fract((vS+y)*1.15);if(h>.16&&abs(y-(cekA(p,11.)+uCekK.w))>.09)discard;vec3 c=mix(rk*1.6,vec3(1.,.36,.18),.55)*uSH[0].g*2.2;o=vec4(sis(c,vP),.9);return;}
        if(uVurgu>=0.&&kat!=int(uVurgu+.5))rk=mix(vec3(dot(rk,vec3(.33))),rk,.25)*.6;
        float dz=.62+.38*dot(N,normalize(uKesit.xyz+vec3(.35,.7,.1)));vec3 c=rk*(ortam(vec3(0,1,0))*.75+uGunesR*.115)*dz*1.25;c*=mix(1.,.30,smoothstep(uTb+7.,uTb,y));o=vec4(sis(c,vP),.7);}`});
    // kesigin onundeki zemin: koyu ve sade
    this.yer=new T.Mesh(new T.PlaneGeometry(1,1).rotateX(-Math.PI/2),new T.ShaderMaterial({glslVersion:T.GLSL3,uniforms:U,side:T.DoubleSide,vertexShader:ORTAK+'uniform vec4 uKt;uniform float uTb;out vec3 vP;void main(){vec2 n=uKesit.xz;vec2 p=uKt.xy+uKt.zw*position.x*5200.+n*(position.z+.5)*2600.;vP=vec3(p.x,uTb,p.y);gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);}',fragmentShader:ORTAK+GOK_LUT+ISIK+'in vec3 vP;layout(location=0) out vec4 o;uniform vec4 uKt;float iz(float x,float k,float w){float f=abs(fract(x/k-.5)-.5)*k,a=max(fwidth(x),1e-4);return smoothstep(w+a*1.2,w,f)*smoothstep(.35,.12,a/k);}void main(){vec2 r=vP.xz-uKt.xy;float s=dot(r,uKt.zw),n=abs(dot(r,uKesit.xz)),u=distance(vP.xz,uGoz.xz);float g=max(iz(s,10.,.05),iz(n,10.,.05))*.45+max(iz(s,50.,.10),iz(n,50.,.10))*.55;g*=smoothstep(420.,60.,u);vec3 c=mix(vec3(.075,.066,.056),vec3(.30,.26,.20),g)*(ortam(vec3(0,1,0))*.7+uGunesR*.05);c*=.55+.45*smoothstep(0.,14.,n);o=vec4(mix(sis(c,vP),gokRengi(normalize(vec3(vP.x-uGoz.x,60.,vP.z-uGoz.z))),smoothstep(500.,2300.,distance(vP.xz,uGoz.xz))*.9),.7);}',defines:{GOLGE_ORNEK:1}}));this.yer.frustumCulled=false;this.yer.visible=false;this.yer.renderOrder=545;
    this.mesh=new T.Mesh(g,this.m);this.mesh.frustumCulled=false;this.mesh.visible=false;this.mesh.renderOrder=540;
  }
  ayarla(ort,goz){const o=this.o;this.mesh.visible=this.yer.visible=this.acik;if(!this.acik){ort.uKesit.value.set(0,0,0,-1e9);return;}const t=[Math.cos(o.aci),Math.sin(o.aci)];let n=[-t[1],t[0]];const c=[o.cx+n[0]*o.it,o.cz+n[1]*o.it];if(this.yon===undefined||goz)this.yon=(goz.x-c[0])*n[0]+(goz.z-c[1])*n[1]>0?1:-1;n=[n[0]*this.yon,n[1]*this.yon];ort.uKesit.value.set(n[0],0,n[1],c[0]*n[0]+c[1]*n[1]);this.U.uKt.value.set(c[0],c[1],t[0],t[1]);}
}
