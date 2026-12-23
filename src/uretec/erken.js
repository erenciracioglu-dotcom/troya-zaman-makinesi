// Troya VIII'in ilk yüzyılları: taş döşeli şölen çemberleri, apsisli sunak, kaba taş kule.
import {D,Rast} from './yigin.js';
import {EK} from './esya.js';
import {yer} from '../veri.js';
import {orguKaba,yamuk,sirt} from './orgu.js';
const V=p=>yer(p[0],p[1]),top=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k],kar=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t],ol=(e,a,v)=>e.olcu?.[a]?e.olcu[a].d:v;
export const Erken={
  // daireler: [R,H,yaricap,dik taş kenar (0/1),yanık (0..1), en boy oranı, yön]
  cemberler(e){const Y=this.Y,k=this.kalite,p=this.pid(e,'tas');for(const [i,[R,H,rc,dik,yan,oran=1,yn=0]] of e.daireler.entries()){const c=V([R,H]),r=new Rast(e.id+i),y=typeof e.taban==='number'?e.taban:this.z(...c)+.05,u=this.donYon(yn*Math.PI/180),v=[-u[1],u[0]],q=(f,s)=>[c[0]+(u[0]*Math.cos(f)*oran+v[0]*Math.sin(f))*s,c[1]+(u[1]*Math.cos(f)*oran+v[1]*Math.sin(f))*s];
      Y.parca(p).merkez(c[0],y,c[1],.2,1,r.r());const n=k>0?24:12,P=[];for(let j=0;j<n;j++)P.push(q(j/n*6.2832,rc*.97));const ta=P.map(w=>Math.min(this.z(...w),y)-.25);
      for(let j=0;j<n;j++){const a=P[j],b=P[(j+1)%n];Y.yuz([a[0],ta[j],a[1]],[b[0],ta[(j+1)%n],b[1]],[b[0],y-.02,b[1]],[a[0],y-.02,a[1]],[a[0]+b[0]-2*c[0],0,a[1]+b[1]-2*c[1]],D.MOLOZ,{olc:.6,ton:-.2,ao0:.6});}
      this.kapakD(P,y-.03,D.YOL,.5,-.35);
      if(k<1){this.kapakD(P,y-.005,D.DOSEME,.42,-.1);continue;}
      // halka halka yassı taşlar
      for(let h=0,s=rc-.19;s>.12;h++,s-=.33){const m=Math.max(1,Math.round(6.2832*s*(oran+1)/2/.40));for(let j=0;j<m;j++){const f=(j+(h%2)*.5+r.s_()*.12)/m*6.2832,w=q(f,s+r.s_()*.03),d=[q(f+.05,s),q(f-.05,s)],t=[d[0][0]-d[1][0],d[0][1]-d[1][1]],l=Math.hypot(...t)||1,bz=r.a(.30,.42),kr=yan*Math.max(0,1-s/rc*.9),dk=r.r()<kr*.55?D.KOMUR:r.r()<.5?D.KIREC:D.KIREC2;Y.merkez(w[0],y,w[1],.3,0,r.r());Y.kutu(w[0],w[1],t[0]/l+r.s_()*.1,t[1]/l+r.s_()*.1,bz,r.a(.24,.33),y-.14,y+r.a(0,.035),dk,{olc:.8,ton:dk===D.KOMUR?r.a(.6,1.1):r.s_()*.6-.15,altsiz:1});}}
      // kimi dairenin çevresinde dik duran levhalar
      if(dik){const m=Math.round(6.2832*rc*(oran+1)/2/.52);for(let j=0;j<m;j++){if(r.r()<.12)continue;const f=(j+r.s_()*.15)/m*6.2832,w=q(f,rc+.07),d=[q(f+.05,rc),q(f-.05,rc)],t=[d[0][0]-d[1][0],d[0][1]-d[1][1]],l=Math.hypot(...t)||1;Y.merkez(w[0],y,w[1],.4,0,r.r());Y.kutu(w[0],w[1],t[0]/l+r.s_()*.08,t[1]/l+r.s_()*.08,r.a(.36,.54),.13,y-.25,y+r.a(.18,.36),r.r()<.6?D.KIREC:D.KIREC2,{olc:.7,ton:r.s_()*.5,altsiz:1});}}
      // yanık toprak, köz ve odun
      if(yan>.3){const K=[];for(let j=0;j<12;j++)K.push(q(j/12*6.2832,rc*(.34+.10*Math.sin(j*2.3+i))));Y.merkez(c[0],y,c[1],.92,1);this.kapakD(K,y+.045,D.KOMUR,.6,.5);for(let j=0;j<5;j++){const f=r.r()*6.28,l=r.a(.2,.38),d=[Math.cos(f)*l,Math.sin(f)*l],o=[c[0]+r.s_()*.22,c[1]+r.s_()*.22];Y.merkez(o[0],y,o[1],.96,0,r.r());Y.kutuk([o[0]-d[0],y+.07,o[1]-d[1]],[o[0]+d[0],y+.09+r.r()*.07,o[1]+d[1]],.04,6,D.KOMUR,{uclar:1,ton:.9});}if(i%6===1)this.alev(c,y+.05,.62,.62,p);}
      Y.parca(p);for(let j=0;j<n;j+=2)Y.cizgi([P[j][0],y,P[j][1]],[P[(j+2)%n][0],y,P[(j+2)%n][1]]);}
    this.kayit?.(e,{tur:'cemberler',adet:e.daireler.length});},
  // U biçimli taş çerçeve: içi kül ve kemik dolu uzun sunak. dik: c, l, w, a; a yönündeki uç yuvarlak
  apsisli(e){const Y=this.Y,k=this.kalite,r=this.r,q=e.dik,c=V(q.c),u=this.donYon(q.a*Math.PI/180),v=[-u[1],u[0]],pT=this.pid(e,'tas'),pD=e.parca.dolgu?this.pid(e,'dolgu'):pT,y=typeof e.taban==='number'?e.taban:this.z(...c)+.03,h=ol(e,'yukseklik',.45),L=q.l-.30,W=q.w-.30,w2=W/2,M=(s,t)=>[c[0]+u[0]*s+v[0]*t,c[1]+u[1]*s+v[1]*t],yol=[];const d=L-w2;for(let s=0;s<=d;s+=.02)yol.push([-L/2+s,-w2]);for(let f=-90;f<=90;f+=4)yol.push([-L/2+d+Math.cos(f*Math.PI/180)*w2,Math.sin(f*Math.PI/180)*w2]);for(let s=d;s>=0;s-=.02)yol.push([-L/2+s,w2]);
    let s=0,son=0;for(let i=1;i<yol.length;i++){s+=Math.hypot(yol[i][0]-yol[i-1][0],yol[i][1]-yol[i-1][1]);const b=k>0?.44:1.2;if(s-son<b)continue;son=s;const a=yol[i],z=yol[Math.max(0,i-3)],t=[a[0]-z[0],a[1]-z[1]],l=Math.hypot(...t)||1,U=[(u[0]*t[0]+v[0]*t[1])/l,(u[1]*t[0]+v[1]*t[1])/l],m=M(...a);for(const kt of[0,1]){Y.parca(pT).merkez(m[0],y,m[1],.3+kt*.2,0,r.r());Y.kutu(m[0]+r.s_()*.02,m[1]+r.s_()*.02,U[0]+r.s_()*.05,U[1]+r.s_()*.05,(k>0?r.a(.36,.46):1.2),r.a(.28,.36),y-.25+kt*(h*.5+.25),y+h*(kt?1:.5)+r.s_()*.03,r.r()<.55?D.KIREC:D.KIREC2,{olc:.7,ton:r.s_()*.5-.1});}}
    const P=yol.filter((_,i)=>i%12===0).map(a=>M(...a));Y.parca(pD).merkez(c[0],y,c[1],.6,1);this.kapakD(P,y+h*.62,D.KOMUR,.6,1.3);if(k>0)for(let i=0;i<26;i++){const a=M(-L/2+.4+r.r()*(L-1.1),r.s_()*(w2-.35)),f=r.r()*6.28;Y.merkez(a[0],y,a[1],.9,0,r.r());Y.kutuk([a[0],y+h*.63,a[1]],[a[0]+Math.cos(f)*r.a(.08,.2),y+h*.65,a[1]+Math.sin(f)*.15],.013,4,D.MERMER,{ton:-.6});}
    this.engel?.(M(-L/2+.2,0),M(L/2-w2,0),w2*.9,y-.3,y+h,y+h,pT,pT);Y.parca(pT);for(let i=0;i<P.length-1;i++)Y.cizgi([P[i][0],y+h,P[i][1]],[P[i+1][0],y+h,P[i+1][1]]);this.kayit?.(e,{tur:'apsisli',L,W});},
  // kaba taş örgülü yüz: p-s arası, v dışa bakar. Alt kot y0, üst kot p'de ta, s'de tb; yk: korunan yükseklik
  kabaYuz(p,s,v,y0,ta,tb,yk,pT,pU,o={}){const Y=this.Y,r=this.r;let A=p,B=s,h0=ta,h1=tb;const l=Math.hypot(B[0]-A[0],B[1]-A[1]);if(l<.05||Math.max(ta,tb)-y0<.05)return;if(-(B[1]-A[1])*v[0]+(B[0]-A[0])*v[1]<0){[A,B]=[B,A];[h0,h1]=[h1,h0];}
    const F=yamuk(A,B,A,B,y0,y0,h0,h1),ka=(z,q)=>z<yk+(this.kalite>0?Math.sin(q*1.7+A[0])*.16+Math.sin(q*4.1)*.08:0)?pT:pU;
    if(this.kalite>0){orguKaba(Y,{...F,h:o.h||[.13,.28],l:o.l||[.2,.55],iri:o.iri??.03,kose:this.kalite>1?1:0,r,parca:ka,doku:[D.KIREC,D.KIREC2,D.KIREC],sira:z=>Math.min(.6,(z-y0)/Math.max(1,Math.max(h0,h1)-y0)),ton:o.ton??-.1,pah:.018,derin:.04,oyna:.011,ao:z=>.6+.4*Math.min(1,Math.max(0,(z-y0-.35)/.9))});
      sirt(Y,{...F,z1:q=>Math.min(yk,F.z1(q))},.045,pT);if(Math.max(h0,h1)>yk+.05&&pU!==pT)sirt(Y,{...F,z0:q=>Math.min(yk,F.z1(q))},.045,pU);else if(Math.max(h0,h1)>yk+.05)sirt(Y,{...F,z0:q=>Math.min(yk,F.z1(q))},.045,pT);}
    else{const m0=Math.min(yk,h0),m1=Math.min(yk,h1),q3=(q,h)=>[q[0],h,q[1]];Y.parca(pT).merkez(A[0],y0,A[1],.3,1,r.r());Y.dort(q3(A,y0),q3(B,y0),q3(B,m1),q3(A,m0),D.KIREC2,{olc:.45,ton:o.ton??-.1,ao0:.65});if(h0>m0+.03||h1>m1+.03){Y.parca(pU).merkez(A[0],yk,A[1],.7,1,r.r());Y.dort(q3(A,m0),q3(B,m1),q3(B,h1),q3(A,h0),D.KIREC2,{olc:.45,ton:(o.ton??-.1)+.1,ao0:.95});}}},
  // kaba taştan yuvarlak kule: eski burcun çevresine sonradan eklenmiş. merkez, yarıçap; yay: [baş,son] derece (tam daire değilse)
  kule_yuvarlak(e){const Y=this.Y,c=V(e.merkez),R=ol(e,'yaricap',3.4),kal=ol(e,'kalinlik',1.1),H=ol(e,'yukseklik',5),pT=this.pid(e,'tas'),pU=this.pid(e,'ust'),[f0,f1]=(e.yay||[0,360]).map(a=>a*Math.PI/180),n=Math.max(6,Math.round((f1-f0)*R/1.1)),q=(i,r)=>{const d=this.donYon(f0+(f1-f0)*i/n);return [c[0]+d[0]*r,c[1]+d[1]*r];},T=e.tepe,ko=ol(e,'korunan',1.5),dz=T-1.0,I=[];const g3=(p,y)=>[p[0],y,p[1]];
    for(let i=0;i<n;i++){const a=q(i,R),b=q(i+1,R),ci=q(i+1,R-kal),di=q(i,R-kal),v=[(a[0]+b[0])/2-c[0],(a[1]+b[1])/2-c[1]],zd=Math.min(this.z(...q(i,R+.6)),this.z(...q(i+1,R+.6)),this.z(...a))-.6;this.kabaYuz(a,b,v,zd,T,T,Math.min(T,zd+.6+ko),pT,pU);this.kabaYuz(di,ci,[-v[0],-v[1]],dz-.05,T,T,dz-1,pU,pU);
      Y.parca(pU).merkez(a[0],T,a[1],.92,1,this.r.r());Y.yuz(g3(a,T),g3(b,T),g3(ci,T),g3(di,T),[0,1,0],D.MOLOZ,{olc:.5,ton:.05});Y.cizgi(g3(a,T),g3(b,T));Y.cizgi(g3(a,zd+.6),g3(b,zd+.6));this.engel?.(kar(a,di,.5),kar(b,ci,.5),kal/2,zd,T,T,pT,pU);I.push(di);}
    if(e.yay)for(const [i,s_] of[[0,-1],[n,1]]){const a=q(i,R),d=q(i,R-kal),t=[-(a[1]-c[1])*s_,(a[0]-c[0])*s_],w=[q(i+(s_<0?1:-1),R)[0]-a[0],q(i+(s_<0?1:-1),R)[1]-a[1]],v=t[0]*w[0]+t[1]*w[1]>0?[-t[0],-t[1]]:t,zd=Math.min(this.z(...a),this.z(...d))-.6;this.kabaYuz(d,a,v,zd,T,T,Math.min(T,zd+.6+ko),pT,pU);}
    I.push(q(n,R-kal));Y.parca(pU).merkez(c[0],T,c[1],.9,1);for(let i=0;i<n;i++)Y.yuz(g3(I[i],dz),g3(I[i+1],dz),g3(c,dz),g3(c,dz),[0,1,0],D.DAM,{olc:.36,ton:-.1});
    this.kayit?.(e,{tur:'kule_yuvarlak',R,H});},
};
