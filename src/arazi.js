// Arazi, ova ve deniz tek agda: yukseklik kopruleri GLSL'de ve islemcide ayni formulle hesaplanir.
import * as T from '../varlik/kutuphane/three.module.js';
import {ORTAK,GOK_LUT,ISIK,ZEMIN,YERORTU,ZEMIN_HAM,ORTU_HAM,KATMAN_YUZ} from './glsl.js';
import {yer} from './veri.js';import {MuzeYer,MUZE_GLSL} from './muzeyer.js';
export const DOKU_GLSL=/* glsl */`
#ifndef KALITE
#define KALITE 1
#endif
uniform sampler2DArray uDokuA,uDokuB; // A: renk + yukseklik, B: normal xy, puruz, ao
struct Dk{vec3 r;float h;vec3 n;float p;float a;};
Dk dkOku(vec2 u,float k){vec4 a=texture(uDokuA,vec3(u,k)),b=texture(uDokuB,vec3(u,k));Dk d;d.r=a.rgb*a.rgb;d.h=a.a;vec2 q=b.xy*2.-1.;d.n=vec3(q,sqrt(max(0.,1.-dot(q,q))));d.p=b.z;d.a=b.w;return d;}
// tekrar kirma: ayni dokuyu iki farkli olcek ve donmeyle karistirir
Dk dkKir(vec2 u,float k,float g){Dk a=dkOku(u,k);Dk b=dkOku(mat2(.8,.6,-.6,.8)*u*.73+vec2(.37,.71),k);float m=smoothstep(.35,.65,g+(b.h-a.h)*.4);a.r=mix(a.r,b.r,m);a.h=mix(a.h,b.h,m);vec2 bn=mat2(.8,-.6,.6,.8)*b.n.xy;a.n=normalize(vec3(mix(a.n.xy,bn,m),mix(a.n.z,b.n.z,m)));a.p=mix(a.p,b.p,m);a.a=mix(a.a,b.a,m);return a;}
// sinirsiz cesit: dusuk frekansli gurultunun sectigi iki kaydirma arasinda gecis; desen kendini tekrar etmez
Dk dkSon(vec2 u,float k,float n){
#if KALITE<2
  float q=n*8.,i=floor(q),f=q-i;vec2 oa=fract(sin(vec2(3.17,7.31)*(i+1.))*43.7),ob=fract(sin(vec2(3.17,7.31)*(i+2.))*43.7),dx=dFdx(u),dy=dFdy(u);vec4 a=textureGrad(uDokuA,vec3(u+oa,k),dx,dy),c=textureGrad(uDokuA,vec3(u+ob,k),dx,dy);vec4 b=texture(uDokuB,vec3(u,k));a=mix(a,c,smoothstep(.22,.78,f));Dk d;d.r=a.rgb*a.rgb;d.h=a.a;vec2 z=b.xy*2.-1.;d.n=vec3(z,sqrt(max(0.,1.-dot(z,z))));d.p=b.z;d.a=b.w;return d;
#else
  float q=n*8.,i=floor(q),f=q-i;vec2 oa=fract(sin(vec2(3.17,7.31)*(i+1.))*43.7),ob=fract(sin(vec2(3.17,7.31)*(i+2.))*43.7),dx=dFdx(u),dy=dFdy(u);vec4 a=textureGrad(uDokuA,vec3(u+oa,k),dx,dy),c=textureGrad(uDokuA,vec3(u+ob,k),dx,dy);float m=smoothstep(.22,.78,f+.35*(c.a-a.a));vec4 b=mix(textureGrad(uDokuB,vec3(u+oa,k),dx,dy),textureGrad(uDokuB,vec3(u+ob,k),dx,dy),m);a=mix(a,c,m);Dk d;d.r=a.rgb*a.rgb;d.h=a.a;vec2 z=b.xy*2.-1.;d.n=vec3(z,sqrt(max(0.,1.-dot(z,z))));d.p=b.z;d.a=b.w;return d;
#endif
}
Dk dkKar(Dk a,Dk b,float m,float sert){float w=smoothstep(.5-sert,.5+sert,m+(b.h-a.h)*.35);if(m<=0.)w=0.;if(m>=1.)w=1.;a.r=mix(a.r,b.r,w);a.h=mix(a.h,b.h,w);a.n=mix(a.n,b.n,w);a.p=mix(a.p,b.p,w);a.a=mix(a.a,b.a,w);return a;}
`;
// sonradan eklenen ara yuzeyler hangi kentin topragi (kesit ve zaman cubugu icin): IIa IIb Io VIe IXr B73 B94
export const katmanUst=i=>i>17?12:i>16?10:i>15?6:i>14?1:i>12?2:i;
export class Arazi{
  constructor(v,ort){
    this.v=v; const A=v.arazi,H=v.ham; this.A=A;
    const yt=(d,n,k)=>{const t=k?new T.DataArrayTexture(d,n,n,k):new T.DataTexture(d,n,n);t.format=T.RedFormat;t.type=T.HalfFloatType;t.minFilter=t.magFilter=T.LinearFilter;t.wrapS=t.wrapT=T.ClampToEdgeWrapping;t.needsUpdate=true;return t;};
    this.katman=A.cekirdek.katman; this.kayma=A.cekirdek.kayma;
    this.u={uCek:{value:yt(H.cek.h,A.cekirdek.n,this.katman.length)},uOrta:{value:yt(H.orta.h,A.orta.n)},uUzak:{value:yt(H.uzak.h,A.uzak.n)},uOva:{value:yt(H.ova.h,A.kiyi.n)},uKiyi:{value:yt(H.kiyi.h,A.kiyi.n,A.kiyi.dilim)},uCekK:{value:new T.Vector4(0,0,0,this.kayma)},uKiyiK:{value:new T.Vector4(0,1,0,0)},uOvaK:{value:new T.Vector4(v.kiyi.ova_egimi.d,0,A.egim,0)},uMaskeC:{value:null},uMaskeO:{value:null},uMaskeC2:{value:null},uMaskeO2:{value:null},uIrmak:{value:null},uEvreZ:{value:new T.Vector4(60,0,0,0)},uYC:{value:null},uYO:{value:null},uYU:{value:null},uIcZ:{value:null},uIcK:{value:new T.Vector4(0,0,0,0)},uTiyA:{value:new T.Vector4()},uTiyB:{value:new T.Vector4()},uAgK:{value:new T.Vector4(192,1.2,1280,10)},uAgI:{value:new T.Vector2(0,1)},uTiyK:{value:new T.Vector4()},uMeyA:{value:new T.Vector4()},uMeyB:{value:new T.Vector4()},uOC:{value:null},uOO:{value:null},uOU:{value:null}};
    this.ort=ort; this.gorus='kayan'; this.yil=-1330; this.ek=[]; this.surum=0; this.nC=320; this.nO=256; this._iz='';
    // yuzey takvimi: [yil, katman]; ayni yuzeyin durdugu araliklar duz kalir
    const k=a=>this.katman.indexOf(a); this.takvim=[[-3000,k('dogal')],[-2925,k('dogal')],...(k('Io')<0?[[-2900,k('I')]]:[[-2900,k('Io')],[-2612,k('Io')],[-2600,k('Io'),k('I'),.28],[-2557,k('Io'),k('I'),.28],[-2549,k('Io'),k('I'),.55],[-2531,k('Io'),k('I'),.55],[-2525,k('I')]]),[-2504,k('I')],...(k('IIa')<0?[[-2480,k('II')]]:[[-2490,k('IIa')],[-2459,k('IIa')],[-2451,k('IIb')],[-2404,k('IIb')],[-2395,k('II')]]),[-2352,k('II')],[-2334,k('III')],[-2202,k('III')],[-2188,k('IV')],[-1962,k('IV')],[-1948,k('V')],[-1758,k('V')],...(k('VIe')<0?[[-1560,k('VI')]]:[[-1612,k('V')],[-1566,k('VIe')],[-1528,k('VIe')],[-1478,k('VI')]]),[-1300,k('VI')],[-1275,k('VIIa')],[-1180,k('VIIa')],[-1110,k('VIIb')],[-1000,k('VIIb')],[-700,k('VIII')],[-245,k('VIII')],[-228,k('IX')],...(k('IXr')<0?[[480,k('IX')]]:[[-30,k('IX')],[-8,k('IXr')],[480,k('IXr')]]),[1200,k('1870')],[1871.2,k('1870')],...(k('B73')<0?[]:[[1873.4,k('B73')],[1878,k('B73')],[1893.9,k('B94')],[1932,k('B94')]]),[k('B73')<0?1900:1940,k('bugun')],[2100,k('bugun')]];
    const M=this.muze=new MuzeYer(v);this.u.uMuzE={value:new T.Vector4(M.O[0],M.O[1],M.U[0],M.U[1])};this.u.uMuzC={value:Array.from({length:10},(_,i)=>new T.Vector4(...(M.cukurlar[i]||[1,0,1,0])))};this.u.uMuzV={value:M.bas};
    this.tiyatroKur(v);this.meydanKur(v);this.zamanla(this.yil);
  }
  // buyuk tiyatronun yamaci: olculeri yapi kaydindan
  // meydan: yamacın düzlenmiş bölümü. Yeri, boyu ve kotu 'duz' alanı olan zemin kaydından gelir
  meydanKur(v){const e=(v.yapilar||[]).find(q=>q.tur==='zemin'&&q.duz);if(!e)return;const d=e.duz,f=d.a*Math.PI/180,c=yer(d.c[0],d.c[1]),b=yer(d.c[0]+Math.cos(f),d.c[1]+Math.sin(f));this.u.uMeyA.value.set(c[0],c[1],b[0]-c[0],b[1]-c[1]);this.u.uMeyB.value.set(d.l/2,d.w/2,e.olcu.kot.d,0);this.meyPay=d.pay;const z=e.zaman;this.meyZ=[z.yapim[0],z.yapim[1],z.son[1],z.son[1]+600];}
  meydanOy(x,z,h){const A=this.u.uMeyA.value,B=this.u.uMeyB.value,qx=x-A.x,qz=z-A.y;if(Math.abs(qx)+Math.abs(qz)>170)return h;const st=t=>{t=Math.min(1,Math.max(0,t));return t*t*(3-2*t);},s=Math.abs(qx*A.z+qz*A.w)-B.x,t=Math.abs(-qx*A.w+qz*A.z)-B.y,d=Math.hypot(Math.max(s,0),Math.max(t,0));return h+(B.z-h)*(1-st(d/13));}
  tiyatroKur(v){const e=(v.yapilar||[]).find(q=>q.tur==='tiyatro_b');if(!e)return;const o=k=>e.olcu[k].d,c=yer(e.merkez[0],e.merkez[1]),f=e.yon*Math.PI/180,d=yer(e.merkez[0]+Math.cos(f),e.merkez[1]+Math.sin(f)),r0=o('orkestra')+1.1,R=o('yaricap');this.u.uTiyA.value.set(c[0],c[1],d[0]-c[0],d[1]-c[1]);this.u.uTiyB.value.set(r0,R,o('alt')+.4,(o('ust')-o('alt')-.55)/(R-r0));this.u.uTiyK.value.set(0,o('sahne_ara')+o('sahne_w'),o('sahne_l')/2,0);const z=e.zaman;this.tiyZ=[z.yapim[0]-6,z.yapim[0]+4,z.son[1],z.son[1]+500];}
  tiyatroOy(x,z,h){const A=this.u.uTiyA.value,B=this.u.uTiyB.value,K=this.u.uTiyK.value,qx=x-A.x,qz=z-A.y,r=Math.hypot(qx,qz);if(r>90)return h;const st=(a,b,t)=>{t=Math.min(1,Math.max(0,(t-a)/(b-a)));return t*t*(3-2*t);},s=qx*A.z+qz*A.w,t=-qx*A.w+qz*A.z,ko=B.z+B.w*Math.min(B.y-B.x,Math.max(0,r-B.x))-1.5,wc=(1-st(B.y+.5,B.y+9,r))*st(-15,-7,s);h+=(ko-h)*wc;const ws=st(-K.y-7,-K.y-1,s)*(1-st(-9,-3,s))*(1-st(K.z+1,K.z+8,Math.abs(t)));return h+(Math.min(h,B.z-.15)-h)*ws;}
  // yer haritalarini ekran kartinda pisirir; takim: karsilastirma icin iki ayri kopya
  // hareket: yil akarken haritalar her karede degil, sirayla yenilenir (cekirdek 2, orta 4, uzak 8 karede bir)
  pisir(rend,takim=0,hareket=false){
    this.kaziAg();const izD=this._izD+'|'+(this.maskeIz||''),izC=this._iz+'|'+(this.maskeIz||'');this.tk=this.tk||[];let t=this.tk[takim];
    if(!t){const k=this.kaliteP||1,N=k>1?[896,1024,1024]:k>0?[768,896,768]:[512,640,512];const o={type:T.HalfFloatType,minFilter:T.LinearFilter,magFilter:T.LinearFilter,depthBuffer:false,generateMipmaps:false,count:2};t=this.tk[takim]={iz:[null,null,null],r:N.map((n,i)=>{const r=new T.WebGLRenderTarget(n,n,o);r.textures[1].type=T.UnsignedByteType;r.boy=[384,2560,24576][i];return r;})};}
    if(!this.pm){this.pm=new T.ShaderMaterial({glslVersion:T.GLSL3,depthTest:false,depthWrite:false,uniforms:{...this.ort,...this.u,uB:{value:new T.Vector2()}},vertexShader:'out vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:ORTAK+ZEMIN_HAM+ORTU_HAM+`in vec2 v;uniform vec2 uB;layout(location=0) out vec4 o;layout(location=1) out vec4 q;void main(){vec2 p=(v-.5)*uB.x;vec3 z=zeminHam(p);float e=max(uB.y,1.5);float hx=zeminHam(p+vec2(e,0.)).x-zeminHam(p-vec2(e,0.)).x,hz=zeminHam(p+vec2(0.,e)).x-zeminHam(p-vec2(0.,e)).x;float eg=1.-2.*e/length(vec3(hx,2.*e,hz));o=vec4(z.x-20.,z.y,z.z,irmak(p).x);q=ortuHam(p,z,eg);}`});this.ps=new T.Scene();this.pk=new T.OrthographicCamera(-1,1,1,-1,0,1);const m=new T.Mesh(new T.PlaneGeometry(2,2),this.pm);m.frustumCulled=false;this.ps.add(m);}
    {const e=rend.getRenderTarget();let n=0;this.pSay=(this.pSay||0)+1;t.r.forEach((r,i)=>{const z=i?izD:izC;if(t.iz[i]===z||hareket&&t.iz[i]!==null&&this.pSay%[2,4,8][i]!==[0,1,3][i])return;t.iz[i]=z;n++;this.pm.uniforms.uB.value.set(r.boy,r.boy/r.width);rend.setRenderTarget(r);rend.render(this.ps,this.pk);});if(n)rend.setRenderTarget(e);}
    const [c,o,u]=t.r,U=this.u;U.uYC.value=c.textures[0];U.uYO.value=o.textures[0];U.uYU.value=u.textures[0];U.uOC.value=c.textures[1];U.uOO.value=o.textures[1];U.uOU.value=u.textures[1];
  }
  // kazilarla acilan tepe 0,6 m araliklı agla cizilir; yalniz 1871'den sonraki yillarda
  get kazili(){return !!this.mi&&this.yil>1871;}
  kaziAg(){this.u.uAgK.value.set(192,384/this.nC,1280,2560/this.nO);if(!this.mi)return;const k=this.kazili;this.u.uAgI.value.set(k?this.yK:0,this.yK*2/396);/* gomulu parcalar cizilen aga gore kesilir (yapi.js) */this.mi.visible=k;this.mc.geometry=k?this.gDelik:this.gTam;if(this.sc){this.si.visible=k;this.sc.geometry=k?this.sDelik:this.sTam;}}
  bul(L,y){let i=0;while(i<L.length-2&&L[i+1][0]<=y)i++;const a=L[i],b=L[i+1];const f=Math.min(1,Math.max(0,(y-a[0])/(b[0]-a[0])));return [a[1],b[1],a[1]===b[1]?0:f*f*(3-2*f),f];}
  // zemin takvimi: girdi [yil,katman] ya da ara durum [yil,altKatman,ustKatman,pay]
  yerAt(y){const L=this.takvim;let i=0;while(i<L.length-2&&L[i+1][0]<=y)i++;const a=L[i],b=L[i+1];if(a.length<3&&b.length<3)return this.bul(L,y);const f=Math.min(1,Math.max(0,(y-a[0])/(b[0]-a[0]))),s=f*f*(3-2*f),m=a.length>2?a:b,q0=a.length>2?a[3]:0,q1=b.length>2?b[3]:1;return [m[1],m[2],q0+(q1-q0)*s,f];}
  zamanla(y){
    this.yil=y; const c=this.yerAt(y); this.u.uCekK.value.set(c[0],c[1],c[2],this.kayma);
    const kj=this.v.kiyi,yol=kj.yollar[this.gorus].map(i=>[kj.dilimler[i].yil,i]); const d=this.bul(yol,Math.min(y,1950)); const dz=this.bul(kj.deniz_duzeyi.noktalar,y); const nk=kj.deniz_duzeyi.noktalar; let j=0;while(j<nk.length-2&&nk[j+1][0]<=y)j++; const f=Math.min(1,Math.max(0,(y-nk[j][0])/(nk[j+1][0]-nk[j][0])));
    this.deniz=nk[j][1]+(nk[j+1][1]-nk[j][1])*f; this.u.uKiyiK.value.set(d[0],d[1],d[3],this.deniz); const b=Math.min(1,Math.max(0,(y+50)/1900)); this.u.uOvaK.value.y=b*b*(3-2*b); if(this.tiyZ){const q=this.tiyZ,k=y<q[1]?(y-q[0])/(q[1]-q[0]):1-(y-q[2])/(q[3]-q[2]);this.u.uTiyK.value.x=Math.min(1,Math.max(0,k));}if(this.meyZ){const q=this.meyZ,k=y<q[1]?(y-q[0])/(q[1]-q[0]):1-(y-q[2])/(q[3]-q[2]);this.u.uMeyB.value.w=Math.min(1,Math.max(0,k));}this._izD=[this.u.uTiyK.value.x.toFixed(2),this.u.uMeyB.value.w.toFixed(2),d[0],d[1],d[3].toFixed(2),this.deniz.toFixed(2)].join();const iz=this._izD+'|'+[c[0],c[1],c[2].toFixed(3)].join(); if(iz!==this._iz){this._iz=iz;this.surum++;}
  }
  // --- islemci tarafi (GLSL ile ayni)
  _bil(f,n,u,v,of=0){const x=Math.min(n-1,Math.max(0,u*n-.5)),y=Math.min(n-1,Math.max(0,v*n-.5)),i=Math.min(n-2,x|0),j=Math.min(n-2,y|0),a=x-i,b=y-j,o=of+j*n+i;return (f[o]*(1-a)+f[o+1]*a)*(1-b)+(f[o+n]*(1-a)+f[o+n+1]*a)*b;}
  cekirdek(x,z,k){const A=this.A.cekirdek;return this._bil(this.v.ham.cek.f,A.n,x/A.boy+.5,z/A.boy+.5,k*A.n*A.n)+this.kayma;}
  hBugun(x,z){const A=this.A;let u=this._bil(this.v.ham.uzak.f,A.uzak.n,x/A.uzak.boy+.5,z/A.uzak.boy+.5);const m=Math.max(Math.abs(x),Math.abs(z));if(m<1270){const o=this._bil(this.v.ham.orta.f,A.orta.n,x/A.orta.boy+.5,z/A.orta.boy+.5),t=Math.min(1,Math.max(0,(m-1150)/115)),s=t*t*(3-2*t);u=o*(1-s)+u*s;}return u;}
  zemin(x,z){
    const A=this.A,U=this.u,K=A.kiyi,q=(x-K.x)/K.boy+.5,r=(z+K.y)/K.boy+.5,ic=q>=0&&r>=0&&q<=1&&r<=1,hb=this.hBugun(x,z),k=U.uKiyiK.value,n2=K.n*K.n; const kn=ic?this._bil(this.v.ham.ova.f,K.n,q,r):-500; const d=ic?this._bil(this.v.ham.kiyi.f,K.n,q,r,k.x*n2)*(1-k.z)+this._bil(this.v.ham.kiyi.f,K.n,q,r,k.y*n2)*k.z:(hb<=.05?200:-4000);
    const ds=k.w,O=U.uOvaK.value,kara=Math.max(-d,0),den=Math.max(d,0),st=t=>{t=Math.min(1,Math.max(0,t));return t*t*(3-2*t);}; const f=ds+.25*(1-Math.exp(-kara/40))+O.x*kara+.35*st((kara-40)/360)-Math.min(den*.012,1.2)-Math.min(den*.004,9);
    const mx=(a,b,t)=>a+(b-a)*t; let ova=mx(Math.min(f,Math.max(hb,ds-10)),hb,O.y); if(den>0&&O.y<1)ova=mx(f,hb<=.05?f:hb,O.y); let gom=hb-O.z*Math.max(kn,0); const m=Math.max(Math.abs(x),Math.abs(z)),C=U.uCekK.value; if(m<A.cekirdek.boy*.5-.5){gom=this.cekirdek(x,z,C.x);if(C.z>0)gom=mx(gom,this.cekirdek(x,z,C.y),C.z);}
    let h=kn>0?Math.max(gom,ova):gom; if(hb<=.05&&kn<=0)h=Math.min(h,ds-1-Math.min(den*.02,20)); const mk=U.uMeyB.value.w;if(mk>0)h+=(this.meydanOy(x,z,h)-h)*mk;const tk=U.uTiyK.value.x;if(tk>0)h+=(this.tiyatroOy(x,z,h)-h)*tk; return {h,ova:kn>0&&ova>=gom,d};
  }
  yukseklik(x,z){return this.zemin(x,z).h;}
  // acik hendegin kenarina uzaklik (icinde eksi); hendek yoksa 1e9
  hendekUz(x,z,yil=this.yil){const U=this.hendekU;const G=this.henG;if(!U||!G)return 1e9;{const i=(x-G.x0)/G.gx*G.N|0,j=(z-G.z0)/G.gz*G.N|0;if(x<G.x0||z<G.z0||i>=G.N||j>=G.N||G.d[j*G.N+i]>40)return 1e9;}let m=1e9;const A=U.uHendek.value,B=U.uHendekZ.value;for(let i=0;i<U.uHendekN.value;i++){const s=A[i],k=B[i];if(yil<k.z||yil>k.w)continue;const bx=s.z-s.x,bz=s.w-s.y,px=x-s.x,pz=z-s.y,t=Math.min(1,Math.max(0,(px*bx+pz*bz)/(bx*bx+bz*bz)));m=Math.min(m,Math.hypot(px-bx*t,pz-bz*t)-k.x);}return m;}
  // cizilen agin yuksekligi: kose yuksekliklerini saklar, ucgen icinde ayni bicimde ara deger bulur (otlar ve insanlar zemine otursun)
  agY(x,z){const m=Math.max(Math.abs(x),Math.abs(z));if(m>1279)return this.yukseklik(x,z);const c=this.agC||(this.agC={});const im=this.surum;if(c.im!==im){c.im=im;c.a=new Float32Array((this.nC+1)**2).fill(NaN);c.d=this.kazili?new Float32Array(397*397).fill(NaN):null;c.b=new Float32Array((this.nO+1)**2).fill(NaN);}
    const ic=c.d&&m<this.yK,k=m<190,n=ic?396:k?this.nC:this.nO,b=ic?this.yK*2:k?384:2560,G=ic?c.d:k?c.a:c.b,s=b/n,X=(x+b/2)/s,Z=(z+b/2)/s,i=Math.min(n-1,X|0),j=Math.min(n-1,Z|0),u=X-i,v=Z-j,N=n+1;const h=(i,j)=>{const q=j*N+i;let y=G[q];if(y!==y)y=G[q]=Math.max(this.zemin(-b/2+i*s,-b/2+j*s).h,this.deniz);return y;};return u+v<1?h(i,j)*(1-u-v)+h(i+1,j)*u+h(i,j+1)*v:h(i+1,j+1)*(u+v-1)+h(i,j+1)*(1-u)+h(i+1,j)*(1-v);}
  // isin - zemin kesisimi (secim icin)
  isin(o,d,enc=9000){let t=.3,on=t;const f=t=>{const x=o.x+d.x*t,z=o.z+d.z*t;const q=this.zemin(x,z);const y=this.muze.cukur(x,z,this.yil)?-1e3:Math.max(q.h,this.deniz)-((x-o.x)**2+(z-o.z)**2)/14.86e6;return {a:o.y+d.y*t-y,q,x,z,y};};let s=f(t);if(s.a<0)return null;while(t<enc){on=t;t+=Math.max(.15,Math.min(s.a*.55,60),t*.004);s=f(t);if(s.a<0){let a=on,b=t;for(let i=0;i<22;i++){const m=(a+b)/2;if(f(m).a<0)b=m;else a=m;}s=f(b);const tp=s.q.h<this.deniz?'deniz':s.q.ova?'ova':Math.max(Math.abs(s.x),Math.abs(s.z))<150?'tepe':'arazi';return {tur:tp,u:b,x:s.x,y:s.y,z:s.z};}}return null;}
  izgara(boy,n,ic,etek){ // kare izgara; ic: bosaltilacak yari kenar
    const p=[],ix=[],s=boy/n; const N=n+1; for(let j=0;j<N;j++)for(let i=0;i<N;i++)p.push(-boy/2+i*s,0,-boy/2+j*s);
    for(let j=0;j<n;j++)for(let i=0;i<n;i++){const cx=Math.abs(-boy/2+(i+.5)*s),cz=Math.abs(-boy/2+(j+.5)*s);if(ic&&cx<ic&&cz<ic)continue;const a=j*N+i;ix.push(a,a+N,a+1,a+1,a+N,a+N+1);}
    if(etek){const kn=[];for(let i=0;i<=n;i++)kn.push(i);for(let j=1;j<=n;j++)kn.push(j*N+n);for(let i=n-1;i>=0;i--)kn.push(n*N+i);for(let j=n-1;j>=1;j--)kn.push(j*N);const b=p.length/3;for(const k of kn)p.push(p[k*3],-etek,p[k*3+2]);for(let i=0;i<kn.length;i++){const a=kn[i],c=kn[(i+1)%kn.length],e=b+i,f=b+(i+1)%kn.length;ix.push(a,c,e,c,f,e);}}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(p.length/3>65535?new T.Uint32BufferAttribute(ix,1):new T.Uint16BufferAttribute(ix,1));g.boundingSphere=new T.Sphere(new T.Vector3(),boy);return g;
  }
  kur(tanim){
    const g=new T.Group(); const VS=(eps)=>ORTAK+ZEMIN+/* glsl */`
      out vec3 vP;out vec3 vN;out float vU;out vec4 vK0,vK1,vK2;
      void main(){vec2 p=position.xz;vec3 z=zemin(p);vK0=vK1=vK2=vec4(0.);if(uYil>1871.1&&max(abs(p.x),abs(p.y))<191.){float m=cekA(p,11.)+uCekK.w,L[11];for(int k=10;k>=0;k--){m=min(m,cekA(p,float(k))+uCekK.w);L[k]=m;}vK0=vec4(L[0],L[1],L[2],L[3]);vK1=vec4(L[4],L[5],L[6],L[7]);vK2=vec4(L[8],L[9],L[10],0.);}float e=${eps.toFixed(2)};float ds=uKiyiK.w;float h=max(z.x,ds);
        float a=max(zeminH(p+vec2(e,0)),ds),b=max(zeminH(p-vec2(e,0)),ds),c=max(zeminH(p+vec2(0,e)),ds),d=max(zeminH(p-vec2(0,e)),ds);
        vN=normalize(vec3(b-a,2.*e,d-c));vec3 P=vec3(p.x,h+position.y,p.y);float u=distance(P.xz,uGoz.xz);P.y-=u*u/14.86e6;vP=P;vU=u;gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);}`;
    const FS=ORTAK+GOK_LUT+ISIK+ZEMIN+KATMAN_YUZ+YERORTU+DOKU_GLSL+MUZE_GLSL+/* glsl */`
      in vec3 vP;in vec3 vN;in float vU;layout(location=0) out vec4 o;
      uniform vec4 uHendek[80];uniform vec4 uHendekZ[80];uniform int uHendekN;uniform sampler2D uHenD;uniform vec4 uHenB;uniform sampler2D uMaskeC,uMaskeC2;uniform sampler2D uIcZ;uniform vec4 uIcK;
      vec3 dalgaN(vec2 p,float t,float u,float gen){vec2 g=vec2(0);float a=1.,l=.55;vec2 kr=vec2(vg2(p*.07),vg2(p*.07+9.))*4.;for(int i=0;i<5;i++){float an=float(i)*1.9+atan(uRuzgar.y,uRuzgar.x)*.6;vec2 d=vec2(cos(an),sin(an));float w=l*(1.+float(i)*.72);float f=dot(p,d)*w+t*sqrt(9.8*w)*.62;g+=d*w*a*cos(f+kr.x+float(i)*kr.y)*.055;a*=.62;}vec2 q=vec2(vg2(p*1.7+t*.5)-.5,vg2(p*1.7-t*.4+31.)-.5);vec2 q2=vec2(vg2(p*5.1-t*.9)-.5,vg2(p*5.1+t*.8+13.)-.5);g=g*gen+q*.17+q2*.10;float s=1./(1.+u*u*1.6e-6);return normalize(vec3(-g.x*s,1.,-g.y*s));}
      vec4 su(vec3 P,float der,float gen,vec3 dipR,float kd){
        vec3 V=normalize(uGoz-P);vec3 N=dalgaN(P.xz,uSaniye,vU,gen);float nv=max(dot(N,V),.02);float ry=min(.32,.035+vU*2.2e-5);float F=.02+.98*pow(1.-nv,5.)*(1.-ry);vec3 R=reflect(-V,N);R.y=max(R.y,.015)+ry*.35;R=normalize(R);
        float gl=vU<uGolgeS.z?golge(P,vec3(0,1,0)):1.;vec3 yan=gokRengi(R);vec3 H=normalize(V+uGunes);float a=max(ry*ry,.0009)*6.;float nh=doygun(dot(N,H));float D=a/(PI*kare(nh*nh*(a-1.)+1.));vec3 gun=uGunesR*min(D*.25,60.)*F*gl*smoothstep(0.,.06,uGunes.y)*.9;
        vec3 E=ortam(vec3(0,1,0))+uGunesR*max(uGunes.y,0.)*.30*gl;float x=max(der,0.);vec3 T=exp(-x*vec3(.62,.23,.17)*1.7);vec3 ic=dipR*E*T+E*mix(vec3(.050,.066,.044),vec3(.016,.060,.066),gen)*(1.-exp(-x*.9));
        /* kopuk: kiyi cizgisi boyunca dar serit (derinlige degil uzakliga bagli; yatik koyda derinlik seridi onlarca metre olur) */float kq=uSaniye*.5+vg2(P.xz*.045)*7.,ks=kd-1.0-.9*sin(kq);float kp=gen*smoothstep(1.1,0.,abs(ks))*smoothstep(.40,.74,vg2(P.xz*2.3+uSaniye*.10)*.65+vg2(P.xz*7.1-uSaniye*.2)*.35);vec3 c=mix(ic,yan,F)+gun;c=mix(c,E*.75,kp*.55*smoothstep(900.,200.,vU));return vec4(c,.55);}
      float hendekD(vec2 p){float m=1e9;for(int i=0;i<uHendekN;i++){vec4 s=uHendek[i];vec4 z=uHendekZ[i];if(uYil<z.z||uYil>z.w)continue;vec2 a=s.xy,b=s.zw-s.xy;float t=clamp(dot(p-a,b)/dot(b,b),0.,1.);m=min(m,length(p-a-b*t)-z.x);}return m;}
      void main(){
        vec3 P=vP;if(kesildi(P))discard;vec2 p=P.xz;if(uYil>2000.&&muzeCukur(p,uYil))discard;vec4 yq=yerOku(p);vec3 z=vec3(yq.r+20.,yq.gb);float ds=uKiyiK.w;
        if(z.x<ds){vec4 c=su(P,ds-z.x,1.,vec3(.30,.26,.17),max(z.z,0.));o=vec4(sis(c.rgb,P),c.a);return;}
        float hd=1e9;if(uHendekN>0&&vU<1600.){vec2 hu=(p-uHenB.xy)/uHenB.zw;if(hu.x>0.&&hu.y>0.&&hu.x<1.&&hu.y<1.&&texture(uHenD,hu).r<.13)hd=hendekD(p);}if(hd<0.)discard;
        /* kapali yapinin icinde, dosemeden yuksek toprak yok (iczemin.js) */if(vU<uIcK.w&&(uKanit.x<.5||kanitIci(P)<.5)){if(P.y>texture(uIcZ,(p-uIcK.xy)*uIcK.z+.5).r+29.985)discard;}
        vec3 N=normalize(vN);if(uYil>1871.1&&vU<110.&&max(abs(p.x),abs(p.y))<190.){/* kazi yuzleri: egim koseden degil, yukseklik haritasindan piksel piksel okunur; yoksa duvar dibinde ucgen ucgen renk kalir */float e=.45,ya=smoothstep(110.,70.,vU);vec3 M=normalize(vec3(zeminH(p-vec2(e,0.))-zeminH(p+vec2(e,0.)),2.*e,zeminH(p-vec2(0.,e))-zeminH(p+vec2(0.,e))));N=normalize(mix(N,M,ya));}vec3 N0=N;float eg=1.-N.y;
#if KALITE>1
        float yak=smoothstep(420.,70.,vU);
#else
        float yak=smoothstep(150.,40.,vU);
#endif
        
        float irx=yq.a;float kiy=max(-z.z,0.);
        if(z.y>.5&&irx<0.){float der=min(-irx*.16,.9);vec4 c=su(P,der,.12,vec3(.20,.17,.11),99.);o=vec4(sis(c.rgb,P),c.a);return;}
        vec4 or=ortu(p);float g2=fbmB(p*.021+7.),g3=vg2(p*.16),g4=fbmC(p*.55),gu=fbm2(p*.0011+3.);
        vec3 rk=otRengi(p,or.w);float ru=.95,ao=1.;
        vec3 cali=mix(vec3(.070,.085,.032),vec3(.125,.125,.052),g3);rk=mix(rk,cali,or.z*.86);
        vec3 top=mix(vec3(.30,.215,.135),vec3(.41,.32,.215),g2);rk=mix(rk,top,smoothstep(.56,.76,g2+.1*(g4-.5))*.42*(1.-or.w));float yn_=smoothstep(1905.,1945.,uYil);if(yn_>0.){/* eski kazi yamaclari: uzun ot ve cali */float cy=smoothstep(.07,.24,eg)*yn_;rk=mix(rk,mix(cali*1.25,otRengi(p,.75),smoothstep(.40,.62,fbm2(p*.31+4.))),cy*.62*smoothstep(.30,.52,g2*.5+g3*.3+fbmC(p*.23)*.35));}
        rk=mix(rk,mix(vec3(.46,.42,.345),vec3(.40,.33,.235),yn_),smoothstep(mix(.17,.33,yn_),mix(.42,.56,yn_),eg)*.8);
        if(uYil>1871.1&&eg>.20&&max(abs(p.x),abs(p.y))<186.){/* kazi yuzu: acilan topragin katmanlari */vec4 ky=katmanYuz(P.y+(g4-.5)*.34+(g3-.5)*.2);float kw=smoothstep(mix(.20,.34,yn_),mix(.36,.54,yn_),eg)*mix(.94,.66,yn_);vec3 kc=ky.rgb*(.74+.42*g4)*(.86+.3*vg2(vec2(p.x+p.y,P.y*3.)*.9));kc=mix(kc,vec3(.52,.49,.42),smoothstep(.80,.90,vg2(vec2(p.x+p.y,P.y*1.7)*1.6))*.7);kc=mix(kc*.90,vec3(dot(kc,vec3(.3,.6,.1)))*vec3(.86,.71,.525),.62*yn_);rk=mix(rk,kc*(1.-.45*ky.w),kw);}
        vec4 tr=vec4(0);float tp=0.;if(or.y>.01){tr=tarla(p);tp=or.y*smoothstep(.7,2.0,tr.y);vec3 tc=ekinRengi(tr.x,tr.w);float sy=dot(p,vec2(cos(tr.z),sin(tr.z)));float iz=.5+.5*sin(sy*(tr.x>2.5&&tr.x<3.5?7.2:4.2));tc*=1.+(iz-.5)*.34*smoothstep(170.,30.,vU);tc*=.88+.24*g4;rk=mix(rk,tc,tp);float kn=or.y*smoothstep(3.2,.4,tr.y);rk=mix(rk,mix(otRengi(p,.5),cali,smoothstep(.45,.6,g3)),kn*.8);}
        float kum=z.y*smoothstep(60.,6.,kiy);rk=mix(rk,vec3(.50,.43,.31),kum);float bat=z.y*smoothstep(560.,50.,kiy)*(1.-kum)*smoothstep(.40,.60,g2);rk=mix(rk,vec3(.135,.150,.066),bat*.85);
        float iy=z.y*smoothstep(7.,.5,irx);rk=mix(rk,vec3(.36,.30,.205),iy*.8);
        float ts=0.;if(or.x>.01){if(max(abs(p.x),abs(p.y))<190.)ts=mix(texture(uMaskeC,p/384.+.5).g,texture(uMaskeC2,p/384.+.5).g,uEvreZ.w);
          vec3 cb=mix(vec3(.235,.183,.126),vec3(.335,.272,.192),smoothstep(.28,.72,g2));cb*=1.-.42*smoothstep(.52,.68,fbmB(p*.061+3.));cb*=1.+.26*smoothstep(.55,.72,fbm2(p*.093+27.));cb=mix(cb,vec3(.225,.212,.192),.6*smoothstep(.57,.70,fbm2(p*.047+19.)));cb*=.80+.40*fbmC(p*.62+5.);cb=mix(cb,vec3(.37,.345,.295),ts*.6);cb=mix(cb,vec3(.52,.495,.44),smoothstep(.82,.90,ts)*.45*smoothstep(.35,.6,g4+.1));rk=mix(rk,cb,or.x);}if(yn_>0.)rk=mix(rk,vec3(.50,.465,.395)*(.86+.28*g4),smoothstep(.10,.30,ts)*(1.-smoothstep(.45,.60,ts))*.62*or.x*yn_);rk*=.84+.32*g4;rk*=.90+.20*gu;
        if(yak>0.){
          Dk d;bool dik=N.y<mix(.62,.50,yn_);
          if(dik){vec2 q=abs(N.x)>abs(N.z)?vec2(P.z,P.y):vec2(P.x,P.y);d=dkKir(q*.30,15.,g3);vec3 b=abs(N.x)>abs(N.z)?vec3(0,0,1):vec3(1,0,0);vec3 w=normalize(b*d.n.x+vec3(0,1,0)*d.n.y+N*d.n.z);N=normalize(mix(N,w,yak));rk=mix(rk,rk*mix(vec3(1),d.r/vec3(.30,.205,.125),uYil>1871.1?.55:.85),yak);ao*=mix(1.,d.a,yak);ru=d.p;}
          else{
            float nz=vg2(p*.10+2.);
            if(or.x<.985){Dk ku=dkSon(p*.42,11.,nz),to=dkSon(p*.36+3.,9.,nz);d=dkKar(ku,to,smoothstep(.45,.75,g2)*.8,.2);
              float ye=doygun(uMevsim.x*.85+or.w*.6-uMevsim.y*.4)*(1.-or.x);if(ye>.02){Dk y=dkSon(p*.45,12.,nz);d=dkKar(d,y,ye,.25);}}
            if(or.x>.01){Dk c=dkSon(p*.40,10.,nz);Dk c2=dkSon(p*.33+7.,7.,vg2(p*.083+11.));c=dkKar(c,c2,smoothstep(.40,.62,g2),.25);if(ts>.02){Dk s=dkSon(p*.94,17.,nz);c=dkKar(c,s,ts+(g4-.5)*.55,.16);}if(or.x>=.985)d=c;else d=dkKar(d,c,or.x,.22);}
            if(tp>0.01&&tr.x<3.5){vec2 tq=mat2(cos(tr.z),sin(tr.z),-sin(tr.z),cos(tr.z))*p;Dk t=dkKir(tq*vec2(.29,.23)+vg2(p*.05)*.4,14.,vg2(p*.09+4.));d=dkKar(d,t,tp*(tr.x>2.5?1.:.45),.2);}
            d.n.xy*=1.-kum*.7;
            float m=dot(d.r,vec3(.33));vec3 kn=mix(d.r,rk*(m/mix(.21,.30,or.x)*.92+.08),.62);float yk=yak*smoothstep(200.,50.,vU);/* yuksekten bakinca dokunun tekrari gorunmesin */rk=mix(rk,mix(kn,d.r*1.02,or.x*mix(.22,.6,ts)),yk*.92);
            N=normalize(N+vec3(d.n.x,0.,-d.n.y)*yak*mix(.15,1.12,smoothstep(44.,7.,vU)));ao*=mix(1.,d.a,yk);ru=mix(ru,max(d.p,.8),yak);
          }
        }
        if(yn_>0.){{float as=smoothstep(.36,.62,or.x*or.y+(g4-.5)*.10)*yn_;if(as>0.){rk=mix(rk,vec3(.128,.124,.118)*(.82+.36*g3)*(.9+.2*vg2(p*9.)),as);ru=mix(ru,.88,as);N=normalize(mix(N,N0,as*.8));ao=mix(ao,1.,as);}}} // asfalt
        float isl=smoothstep(.55,.02,z.x-ds)*z.y;isl=max(isl,z.y*smoothstep(2.4,.1,irx));rk*=1.-.42*isl;ru=mix(ru,.42,isl);
        if(hd<2.5)rk=mix(rk,vec3(.52,.46,.37),smoothstep(2.5,.2,hd)*.55);
        float gl=golge(P,N0);
        vec4 c=aydinlat(P,N,rk,ru,ao,gl);
        if(uKanit.x>.5){float k=kanitIci(P);float g=dot(c.rgb,vec3(.3,.6,.1));c.rgb=mix(c.rgb,mix(c.rgb,vec3(g)*vec3(.80,.96,1.16),.86)*.40,k);vec2 q=abs(fract(p/20.)-.5);float cz=smoothstep(.5-.0035*max(1.,vU*.02),.5,max(q.x,q.y));c.rgb+=k*cz*vec3(.10,.16,.2)*uSH[0].g*1.2*smoothstep(500.,60.,vU);c.rgb+=kanitHalka(P)*vec3(.35,.75,1.)*uSH[0].g*3.;}
        o=vec4(sis(c.rgb,P),c.a);
      }`;
    const U={...this.ort,...this.u,...tanim};U.uHendek={value:Array.from({length:80},()=>new T.Vector4())};U.uHendekZ={value:Array.from({length:80},()=>new T.Vector4())};U.uHendekN={value:0};this.hendekU=U;
    const ek=(geo,eps,o)=>{const m=new T.ShaderMaterial({glslVersion:T.GLSL3,uniforms:U,vertexShader:VS(eps),fragmentShader:FS,defines:{GOLGE_ORNEK:tanim.GO||8,KALITE:tanim.kalite??1},side:T.DoubleSide});const s=new T.Mesh(geo,m);s.frustumCulled=false;s.renderOrder=o;s.userData.tur='arazi';g.add(s);return s;};
    const q=tanim.kalite??1;this.nC=q>1?384:(q>0?320:224);this.nO=q>0?256:176;this.gTam=this.izgara(384,this.nC,0,6);this.mc=ek(this.gTam,.6,500);if(q>0){const YK=q>1?119:118.8;this.gDelik=this.izgara(384,this.nC,YK,6);this.yK=YK;this.mi=ek(this.izgara(YK*2,396,0,1.6),.6,499);this.mi.visible=false;}this.mo=ek(this.izgara(2560,this.nO,188,12),5,510);this.mu=ek(this.izgara(24576,q>0?320:224,1200,40),36,520);
    // golge icin derinlik surumu
    const dm=e=>new T.ShaderMaterial({glslVersion:T.GLSL3,uniforms:{...this.ort,...this.u},vertexShader:ORTAK+ZEMIN+`out vec2 vG;void main(){vec2 p=position.xz;vG=p;float e=${e.toFixed(2)};float h=min(zeminH(p),min(min(zeminH(p+vec2(e,0.)),zeminH(p-vec2(e,0.))),min(zeminH(p+vec2(0.,e)),zeminH(p-vec2(0.,e)))));h=max(h,uKiyiK.w)-.32;gl_Position=projectionMatrix*viewMatrix*vec4(p.x,h+position.y,p.y,1.);}`,fragmentShader:'precision highp float;in vec2 vG;uniform float uYil;out vec4 o;'+MUZE_GLSL+'void main(){if(uYil>2000.&&muzeCukur(vG,uYil))discard;o=vec4(1.);}',side:T.DoubleSide});
    const kb=(boy,n,ic)=>{const d=dm(boy/n*(ic?.35:.8)),m=new T.Mesh(this.izgara(boy,n,ic,0),d);m.userData.golge=d;m.userData.katman=0b110;m.userData.tur='arazigolge';m.frustumCulled=false;g.add(m);return m;};this.sc=kb(384,q>1?160:112,0);if(this.mi){this.sTam=this.sc.geometry;this.sDelik=this.izgara(384,q>1?160:112,this.yK-4,0);this.si=kb(this.yK*2,198,0);this.si.visible=false;}kb(2560,q>1?200:128,170);
    return g;
  }
  ufuk(){ // adalar ve uzak daglar: kaba ag, yalniz siluet
    const A=this.A.ufuk,n=A.n,f=this.v.ham.ufuk.f,s=A.boy/n,p=[],ix=[],id=new Int32Array(n*n).fill(-1);const al=(i,j)=>{const k=j*n+i;if(id[k]<0){id[k]=p.length/3;p.push(-A.boy/2+(i+.5)*s,Math.max(0,f[k])-.5,-A.boy/2+(j+.5)*s);}return id[k];};
    for(let j=0;j<n-1;j++)for(let i=0;i<n-1;i++){const x=-A.boy/2+(i+1)*s,z=-A.boy/2+(j+1)*s;if(Math.max(Math.abs(x),Math.abs(z))<11900)continue;const m=Math.max(f[j*n+i],f[j*n+i+1],f[(j+1)*n+i],f[(j+1)*n+i+1]);if(m<2)continue;const a=al(i,j),b=al(i+1,j),c=al(i,j+1),d=al(i+1,j+1);ix.push(a,c,b,b,c,d);}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();
    // acik deniz halkasi
    const dg=new T.RingGeometry(11800,95000,96,6);dg.rotateX(-Math.PI/2);
    const mk=(su)=>new T.ShaderMaterial({glslVersion:T.GLSL3,uniforms:{...this.ort,...this.u},vertexShader:'out vec3 vP;out vec3 vN;uniform vec3 uGoz;uniform vec4 uKiyiK;void main(){vec3 P=position;'+(su?'P.y+=uKiyiK.w;':'')+'float u=distance(P.xz,uGoz.xz);P.y-=u*u/14.86e6;vP=P;vN=normal;gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);}',
      fragmentShader:ORTAK+GOK_LUT+ISIK+(su?`in vec3 vP;in vec3 vN;layout(location=0) out vec4 o;void main(){vec3 P=vP;vec3 V=normalize(uGoz-P);float nv=max(V.y,.01);float F=.02+.98*pow(1.-nv,5.)*.62;vec3 R=reflect(-V,vec3(0,1,0));R.y+=.12;vec3 c=mix(ortam(vec3(0,1,0))*vec3(.02,.065,.075)*1.6,gokRengi(normalize(R)),F);vec3 H=normalize(V+uGunes);float a=.05;float D=a/(PI*kare(H.y*H.y*(a-1.)+1.));c+=uGunesR*min(D*.25,8.)*F*.8*smoothstep(0.,.06,uGunes.y);o=vec4(sis(c,P),.5);}`
      :`in vec3 vP;in vec3 vN;layout(location=0) out vec4 o;void main(){vec3 P=vP;vec3 N=normalize(vN);float g=fbm2(P.xz*.0016);vec3 rk=mix(vec3(.19,.18,.09),vec3(.33,.28,.17),g);rk=mix(rk,vec3(.09,.10,.045),smoothstep(.45,.65,fbm2(P.xz*.0007+3.))*.7);vec4 c=aydinlat(P,N,rk,.95,1.,1.);o=vec4(sis(c.rgb,P),c.a);}`),defines:{GOLGE_ORNEK:1},side:T.DoubleSide});
    const G=new T.Group();const a=new T.Mesh(g,mk(false)),b=new T.Mesh(dg,mk(true));for(const m of[a,b]){m.frustumCulled=false;m.renderOrder=530;m.userData.tur='ufuk';G.add(m);}return G;
  }
}
