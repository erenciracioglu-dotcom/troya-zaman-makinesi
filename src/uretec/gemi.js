// Tunc Cagi kadirgasi, Yunan ve Roma yuk gemileri, kiyidaki kucuk sandal. Olculer veri/doga.json icindeki tekne kaydinin 'gemi' alanindan gelir (Kyrenia ve Laurons 2 batiklari).
// Eksenler: +x pruva, y=0 su cizgisi, z yan. Kendi basina calisir; hava.js ornekli cizer, test/olcu.mjs boyunu veriyle karsilastirir.
import {Rast,Yigin,D} from './yigin.js';
import {EK} from './esya.js';
const kis=(x,a,b)=>x<a?a:x>b?b:x,W=D.AHSAP;
// govde bicimi: u -1 (pupa) .. 1 (pruva), f 0 (omurga) .. 1 (kupeste)
function bicim(o){const R=o.tip==='roma',S=o.tip==='sandal',K=o.tip==='tunc',L=o.boy,g0=o.en/2,fb=o.derinlik-o.su,pr=S?.34:R?1.0:K?.95:1.05,pu=S?.26:R?1.65:K?1.25:1.45,pay=S?.06:.24;
  const g=u=>(g0-.03)*Math.pow(Math.max(0,1-Math.pow(Math.abs(u),R?2.9:2.5)),R?.66:.74)+.03,KY=u=>fb+(u>0?pr*Math.pow(u,K?5:2.5):pu*Math.pow(-u,K?4.4:2.4)),OM=u=>-o.su+(KY(u)*.62+o.su)*Math.pow(Math.abs(u),7),X=(u,f)=>u*(L/2-pay)*(1-.13*(1-f)*Math.pow(Math.abs(u),5));
  const pf=f=>Math.pow(Math.sin(Math.min(1,f)*Math.PI/2),R?.50:.60)*(1-(R?.18:.36)*Math.exp(-f*9));
  return {R,S,K,L,g,KY,OM,X,pf,n:(u,f,s,ic=0)=>[X(u,f),OM(u)+(KY(u)-OM(u))*Math.pow(f,1.15),s*Math.max(.02,g(u)*pf(f)-ic)],ub:x=>x/(L/2-pay)};}
// kaplama: her sira boydan boya bir tahta; damar gemi boyunca akar, tahtalar arada bir ek yerinde renk degistirir. ton(q,y): siranin rengi
export function kapla(Y,r,N,U,n,m,ton,dk=W){const uz=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);for(const s of[1,-1])for(let q=0;q<m;q++){let v=r.r()*7,ek=3+Math.floor(r.r()*6),t=r.s_()*.42;const u0=r.r()*3;for(let i=0;i<n;i++){const A=N(U(i),q/m,s),E=N(U(i+1),q/m,s),C=N(U(i+1),(q+1)/m,s),F=N(U(i),(q+1)/m,s),l=uz(A,E);if(--ek<0){ek=4+Math.floor(r.r()*6);t=r.s_()*.42;v+=r.r()*3;}
    const o={olc:.55,ton:ton(q,(A[1]+F[1])/2)+t,u0,v0:v,ao0:1,ao1:1};s>0?Y.dort(F,A,E,C,dk,o):Y.dort(A,F,C,E,dk,o);v+=l*.55;}}}
const egri=(Y,P,r0,r1,k,dk,o)=>{for(let i=0;i+1<P.length;i++){const a=i/(P.length-1),b=(i+1)/(P.length-1);Y.kutuk(P[i],P[i+1],r0+(r1-r0)*a,k,dk,{...o,r2:r0+(r1-r0)*b,uclar:i===P.length-2});}};
// basit insan: ayakta ya da oturan, entarili
function adam(Y,r,x,y,z,yon,otur,kol){const c=Math.cos(yon),s=Math.sin(yon),P=(a,h,b)=>[x+a*c-b*s,y+h,z+a*s+b*c],bz=r.sec([EK.BEZ_KREM,EK.BEZ_HARDAL,EK.BEZ_KIZIL,EK.BEZ_KREM]),t=-.25+r.s_()*.3,h=otur?.42:.80;
  for(const b of[-.09,.09]){if(otur){Y.kutuk(P(0,h,b),P(.40,h,b*1.3),.075,6,bz,{ton:t});Y.kutuk(P(.40,h,b*1.3),P(.42,.02,b*1.3),.05,5,EK.KIZIL,{ton:-.3,uclar:1});}else Y.kutuk(P(0,h-.28,b),P(.01,0,b),.055,5,EK.KIZIL,{ton:-.3,uclar:1});}
  Y.kutuk(P(0,otur?h-.08:h-.36,0),P(.02,h+.30,0),otur?.17:.21,8,bz,{r2:.155,ton:t,uclar:1});Y.kutuk(P(.02,h+.28,0),P(.03,h+.56,0),.16,8,bz,{r2:.115,ton:t,uclar:1});Y.kutuk(P(.03,h+.54,0),P(.04,h+.66,0),.05,6,EK.KIZIL,{ton:-.3});
  Y.kutuk(P(.045,h+.62,0),P(.05,h+.76,0),.082,8,EK.KIZIL,{r2:.092,ton:-.25,uclar:1});Y.kutuk(P(.012,h+.66,0),P(.022,h+.79,0),.084,8,D.KOMUR,{r2:.090,ton:.25});Y.kutuk(P(.022,h+.785,0),P(.03,h+.835,0),.090,8,D.KOMUR,{r2:.045,ton:.25,uclar:1});
  for(const b of[-1,1]){const o=P(.03,h+.48,b*.15),k=kol?.[b<0?0:1],d=k||P(.16,h+.06,b*.23),m=[(o[0]+d[0])/2,(o[1]+d[1])/2-.05,(o[2]+d[2])/2];Y.kutuk(o,m,.05,5,bz,{r2:.042,ton:t});Y.kutuk(m,d,.036,5,EK.KIZIL,{r2:.03,ton:-.3,uclar:1});}}
export function gemi(o,kalite=2){
  const B=bicim(o),{R,S,K,L,KY,n:N,ub}=B,Y=new Yigin(),r=new Rast('gemi'+o.tip),n=[12,20,28][kalite],m=[5,8,11][kalite];Y.parca(0).merkez(0,0,0,.5,1);
  const U=i=>{const t=i/n*2-1;return Math.sign(t)*(1-Math.pow(1-Math.abs(t),1.25));};// uclarda sik kesit
  kapla(Y,r,N,U,n,m,(q,y)=>-.12-(S?0:.75*kis(((K?.12:.30)-y)*2.2,0,1)));// suya yakin siralar ziftli
  // kusaklar ve kupeste
  const boyu=(f,cik,rr,t,u0=-1,u1=1)=>{for(const s of[1,-1])for(let i=0;i<n;i++){const a=U(i),b=U(i+1);if(a<u0||b>u1)continue;const A=N(a,f,s),E=N(b,f,s);A[2]+=s*cik;E[2]+=s*cik;Y.kutuk(A,E,rr,6,W,{ton:t});}};
  if(!S&&!K){boyu(.74,.02,.075,-.34);boyu(.87,.02,.06,-.30);}if(K)boyu(.86,.015,.045,-.30);boyu(1,0,S?.035:K?.05:.07,-.12);
  // bas ve kic bodoslamasi
  if(S){for(const e of[1,-1])Y.kutuk(N(e,.2,0),[N(e,1,0)[0]+e*.05,KY(e)+.10,0],.05,6,W,{ton:-.2,uclar:1});}
  else if(K){const p1=N(1,1,0),p0=N(-1,1,0),kq=(e,f)=>[N(e,f,0)[0],N(e,f,0)[1],0];egri(Y,[kq(1,0),kq(1,.5),[p1[0]+.03,p1[1],0],[p1[0]+.10,p1[1]+.55,0],[p1[0]+.12,p1[1]+.95,0]],.085,.055,7,W,{ton:-.2});
    egri(Y,[kq(-1,0),kq(-1,.5),[p0[0],p0[1],0],[p0[0]-.16,p0[1]+.45,0],[p0[0]-.14,p0[1]+.95,0],[p0[0]+.10,p0[1]+1.38,0],[p0[0]+.50,p0[1]+1.52,0]],.09,.05,7,W,{ton:-.2});}
  else{const p1=N(1,1,0),p0=N(-1,1,0),kq=(e,f)=>[N(e,f,0)[0],N(e,f,0)[1],0];
    egri(Y,[kq(1,0),kq(1,.5),[p1[0]+.02,p1[1],0],[p1[0]+.13,p1[1]+.42,0],[p1[0]+.18,p1[1]+.72,0]],.10,.075,7,W,{ton:-.22});
    egri(Y,R?[kq(-1,0),kq(-1,.5),[p0[0],p0[1],0],[p0[0]-.16,p0[1]+.45,0],[p0[0]-.12,p0[1]+.95,0],[p0[0]+.10,p0[1]+1.32,0],[p0[0]+.42,p0[1]+1.45,0]]:[kq(-1,0),kq(-1,.5),[p0[0],p0[1],0],[p0[0]-.15,p0[1]+.42,0],[p0[0]-.17,p0[1]+.88,0],[p0[0]-.05,p0[1]+1.22,0]],.11,.06,7,W,{ton:-.22});}
  // guverte seridi: u araliginda, kupesteden dus kadar alcakta. fg: tahta genisligi
  const dose=(u0,u1,y,ic,t=0)=>{const a=B.X(u0,1),b=B.X(u1,1),k=Math.max(3,Math.round((b-a)/.8)),w=x=>Math.max(.04,B.g(ub(x))*.97-ic),wm=Math.max(...Array.from({length:k+1},(_,i)=>w(a+(b-a)*i/k))),e=kalite>0?.27:.55,j1=Math.ceil(wm/e);for(let j=-j1;j<j1;j++){const tn=t+r.s_()*.40,v=r.r()*5;for(let i=0;i<k;i++){const x0=a+(b-a)*i/k,x1=a+(b-a)*(i+1)/k,c=(z,x)=>kis(z,-w(x),w(x)),z0=j*e,z1=z0+e-.012;if(z1<-Math.max(w(x0),w(x1))||z0>Math.max(w(x0),w(x1)))continue;const y0=y(ub(x0)),y1=y(ub(x1));Y.dort([x0,y0,c(z0,x0)],[x0,y0,c(z1,x0)],[x1,y1,c(z1,x1)],[x1,y1,c(z0,x1)],W,{olc:.6,ton:tn,u0:j*.31,v0:v+(x0-a)*.6,ao0:.92,ao1:.92});}}};
  const ip=(a,b,q=.014,t=-.2)=>Y.kutuk(a,b,q,3,EK.HASIR,{ton:t});
  if(S){for(const u of[-.45,0,.42]){const w=B.g(u)*.95;Y.kutu(B.X(u,1),0,0,1,w*2,.20,KY(u)-.14,KY(u)-.10,W,{olc:.6,ton:.05});}dose(-.70,.74,()=>-.10,.16,-.35);for(const s of[1,-1]){Y.kutuk([-1.5,KY(0)-.04,s*.28],[1.35,KY(0)-.02,s*.34],.022,5,W,{ton:.25,uclar:1});Y.kutu(1.55,s*.35,1,.02,.55,.13,KY(0)-.05,KY(0)-.02,W,{olc:1,ton:.2});}return Y;}
  const dx=L/2-o.direk*L;// direk: bastan oran
  if(K){const gy=u=>KY(u)-.16;dose(-.93,-.70,gy,.04,-.05);dose(.74,.93,gy,.04,-.05);dose(-.70,.74,()=>.20,.10,-.55);const nk=o.kurek||10,ko=o.kiyida;for(let i=0;i<nk;i++){const x=-L*.29+i*(L*.60/(nk-1)),u=ub(x),w=B.g(u)*.97,y=KY(u)-.34;Y.kutu(x,0,0,1,w*2,.20,y-.04,y,W,{olc:.6,ton:.05+r.s_()*.2});if(ko)continue;for(const s of[1,-1]){const z=s*(w-.42);if(kalite>0||i%3===1)adam(Y,r,x-.04,y-.42,z,Math.PI+r.s_()*.25,true);
      const a=[x+.40,KY(u)+.03,s*(w-.62)],b=[x+.22+r.s_()*.10,KY(u)+.52+r.s_()*.08,s*(w+2.55)];Y.kutuk(a,b,.024,5,W,{ton:.30});const c=[b[0],b[1],b[2]-s*.02];Y.kutu(c[0],c[2],0,s,.75,.15,c[1]-.012,c[1]+.012,W,{olc:.8,ton:.30});}}
    if(ko){for(let i=0;i<9;i++)Y.kutuk([-3.4+i*.09,.52+i*.02,-.55+i*.045],[.9+i*.12,.56+(i%3)*.03,-.40+i*.05],.024,5,W,{ton:.3,uclar:1});/* sokulmus seren ve sarili yelken */const a=[-2.9,1.02,.42],b=[4.0,1.10,.05],q=t=>a.map((x,i)=>x+(b[i]-x)*t);Y.kutuk(q(-.04),q(1.04),.06,6,W,{uclar:1});for(let i=0;i<14;i++){const t=i/14;Y.kutuk(q(t),q(t+1/14),.12+.035*r.s_(),7,EK.BEZ_KREM,{r2:.10,ton:-.35+r.s_()*.3,uclar:1});if(i%2)Y.kutuk(q(t),q(t+.006),.150,7,EK.HASIR,{ton:-.4});}}
    else{adam(Y,r,B.X(-.80,1),gy(-.80),0,.05,false,[null,[B.X(-.80,1)+.30,gy(-.8)+.95,.45]]);adam(Y,r,B.X(.82,1),gy(.82),.05,-.2,false);}
  }else if(R){// bastan basa guverte, ortada ambar kapagi, alcak korkuluk
    const gy=u=>KY(u)-.42;dose(-.93,.93,gy,.05,-.05);const ax=dx-3.1;Y.kutu(ax,0,1,0,2.7,1.9,gy(0)-.05,gy(0)+.26,W,{olc:.6,ton:-.22,ustton:-.05});for(let i=0;i<6;i++)Y.kutu(ax-1.1+i*.44,0,0,1,1.94,.05,gy(0)+.26,gy(0)+.30,W,{olc:1,ton:-.35});
    for(const s of[1,-1])for(let i=0;i<=16;i++){const u=-.82+i*.098;if(u>.8)break;const x=B.X(u,1),z=s*B.g(u);Y.kutuk([x,KY(u)-.02,z],[x,KY(u)+.36,z*.985],.028,5,W,{ton:-.15});if(i<16&&u+.098<=.8){const v=u+.098;Y.kutuk([x,KY(u)+.36,z*.985],[B.X(v,1),KY(v)+.36,s*B.g(v)*.985],.035,5,W,{ton:-.05});}}
    // kictaki kucuk kamara ve ustu
    const k0=B.X(-.66,1),k1=B.X(-.44,1),ky=gy(-.55),kw=1.55;Y.kutu((k0+k1)/2,0,1,0,k1-k0,kw*2-.35,ky-.1,ky+1.25,W,{olc:.55,ton:-.12});Y.kutu((k0+k1)/2,0,1,0,k1-k0+.34,kw*2,ky+1.25,ky+1.33,W,{olc:.5,ton:.08});Y.kutu(k1+.02,.35,0,1,.62,.05,ky,ky+1.02,D.KOMUR,{olc:.5,ton:-.2});
    adam(Y,r,B.X(-.80,1),gy(-.80),.0,.05,false,[[B.X(-.80,1)+.34,gy(-.8)+.98,-.62],[B.X(-.80,1)+.34,gy(-.8)+.98,.62]]);adam(Y,r,dx-.75,gy(.2),.75,.3,false);adam(Y,r,B.X(.62,1),gy(.62),-.45,-.5,true);
  }else{// acik ambar: iki ucta guverte, arada kirisler ve dizili amforalar
    const gy=u=>KY(u)-.20;dose(-.93,-.46,gy,.05,-.05);dose(.50,.93,gy,.05,-.05);dose(-.50,.54,()=>.30,.10,-.95);
    for(const u of[-.46,-.24,.02,.28,.50]){const w=B.g(u)*.98,x=B.X(u,1);Y.kutuk([x,KY(u)-.20,-w],[x,KY(u)-.20,w],.075,6,W,{ton:-.12});}
    if(kalite>0){const x0=B.X(-.43,1),x1=B.X(.47,1);for(let x=x0;x<x1;x+=.40){const u=ub(x);if([-.46,-.24,.02,.28,.50].some(k=>Math.abs(B.X(k,1)-x)<.17)||Math.abs(x-dx)<.26)continue;const w=B.g(u)*.93-.24;for(let z=-w+((Math.round(x/.4)&1)?.18:0);z<=w;z+=.37){const y=.40+r.s_()*.03,t=-.1+r.s_()*.5,q=.02*r.s_(),c=r.r()<.78?EK.KIZIL:EK.BEZ_HARDAL;Y.kutuk([x,y-.20,z],[x+q,y+.02,z],.165,8,c,{r2:.10,ton:t});Y.kutuk([x+q,y+.02,z],[x+q,y+.21,z],.052,7,c,{ton:t});Y.kutuk([x+q,y+.19,z],[x+q,y+.24,z],.068,7,c,{ton:t-.2,uclar:1});for(const e of[1,-1])Y.kutuk([x+q,y+.17,z+e*.05],[x+q,y+.03,z+e*.115],.016,4,c,{ton:t});}}}
    adam(Y,r,B.X(-.76,1),gy(-.76),0,.05,false,[[B.X(-.76,1)+.33,gy(-.76)+.98,-.60],[B.X(-.76,1)+.33,gy(-.76)+.98,.60]]);adam(Y,r,B.X(-.52,1),gy(-.52),.62,.4,true);adam(Y,r,B.X(.66,1),gy(.66),-.2,-.35,false);adam(Y,r,B.X(.56,1),gy(.56),.66,2.6,true);}
  // iki yan dumen, yekeleri icerde
  if(!o.kiyida)for(const s of K?[1]:[1,-1]){const u=-.74,x=B.X(u,1),z=s*(B.g(u)+.16),a=[x+.32,KY(u)+.86,s*.62],b=[x-.62,-1.02,z+s*.36];Y.kutuk(a,b,.052,7,W,{r2:.062,ton:-.05,uclar:1});const d=[(b[0]-a[0]),(b[1]-a[1]),(b[2]-a[2])],l=Math.hypot(...d),q=t=>[a[0]+d[0]/l*t,a[1]+d[1]/l*t,a[2]+d[2]/l*t],k0=q(l-1.35),k1=q(l+.10);for(const [e,w0,w1] of[[1,.10,.24],[-1,.10,.24]])for(const k of[.022,-.022])Y.yuz([k0[0],k0[1],k0[2]+k],[k0[0]-e*w0,k0[1],k0[2]+k],[k1[0]-e*w1,k1[1],k1[2]+k],[k1[0],k1[1],k1[2]+k],[0,0,k],W,{olc:.7,ton:-.05});Y.kutuk(q(.05),[a[0]+.10,a[1]+.05,s*.30],.022,5,W,{ton:.1,uclar:1});Y.kutu(x+.02,s*(B.g(u)+.10),1,0,.30,.26,KY(u)-.30,KY(u)+.10,W,{olc:.6,ton:-.2});}
  // direk, seren, yelken ve donanim
  const sw=Math.sqrt(o.yelken*(o.oran||1)),y0=R?2.7:K?2.15:2.35,y1=y0+o.yelken/sw,yd=y1+.12,top=yd+1.15,dn=K?.22:.30,cd=Math.cos(dn),sd=Math.sin(dn),Q=(z,on,y)=>[dx+.17+on*cd-z*sd,y,z*cd+on*sd];// seren direge gore biraz cevrik
  Y.kutuk([dx,-.4,0],[dx,top,0],R?.17:.14,9,W,{r2:.075,uclar:1,ton:-.05});const yk=sw/2+.42;const DK=(q)=>Y.kutuk([dx,top-.12,0],q,.016,3,EK.HASIR,{ton:-.2});if(o.kiyida){DK([N(1,1,0)[0]+.10,KY(1)+.5,0]);DK([N(-1,1,0)[0]-.10,KY(-1)+.5,0]);return Y;}for(const e of[1,-1])Y.kutuk(Q(0,0,yd),Q(e*yk,-.04,yd+.05),R?.095:.08,7,W,{r2:.04,uclar:1,ton:.02});for(let i=0;i<4;i++)Y.kutuk(Q((i-1.5)*.13,0,yd-.02),Q((i-1.5)*.13+.05,0,yd+.02),.105,6,EK.HASIR,{ton:-.2});
  const w=[8,12,18][kalite],h=[6,9,14][kalite],be=R?1.15:.95,Sx=(z,v,e=0)=>{const u=z/(sw/2);return Q(z*(1-.05*Math.sin(v*Math.PI)),e+.10+be*(1-u*u*.82)*Math.pow(Math.sin(Math.min(1,v*.93+.07)*Math.PI),.8),y0+(1-v)*0+(y1-y0)*v+.18*u*u*(1-v));};
  for(let i=0;i<w;i++)for(let j=0;j<h;j++){const a=(i/w-.5)*sw,b=((i+1)/w-.5)*sw,c=j/h,d=(j+1)/h,kz=K&&(i===Math.round(w*.22)||i===w-1-Math.round(w*.22));Y.dort(Sx(b,c),Sx(a,c),Sx(a,d),Sx(b,d),kz?EK.BEZ_KIZIL:EK.BEZ_KREM,{olc:.7,u0:i*.4,v0:j*.3,ton:-.10+((i*3+j*5)%4)*.03});}
  // yelken onundeki toplama ipleri; Roma yelkeninde enine boyuna dikili pekistirme seritleri (Whitewright 2008, s. 89-93)
  if(K)for(const e of[1,-1])Y.kutuk(Q(0,.06,y0-.04),Q(e*(sw/2+.25),.06,y0-.02+.10),.06,6,W,{r2:.035,uclar:1,ton:.02});
  const ib=R?9:K?-1:7,sg=h;for(let i=0;i<=ib;i++){const z=(i/ib-.5)*sw*.985;for(let j=0;j<sg;j++){const a=j/sg,b=(j+1)/sg;if(R){const e=.055,A=Sx(z-e,a,.035),E=Sx(z+e,a,.035),C=Sx(z+e,b,.035),F=Sx(z-e,b,.035);Y.dort(E,A,F,C,EK.BEZ_HARDAL,{olc:.7,ton:-.05});}ip(Sx(z,a,.065),Sx(z,b,.065),.011,.0);}}
  if(R)for(let j=1;j<9;j++){const v=j/9,e=.055/(y1-y0);for(let i=0;i<w;i++){const a=(i/w-.5)*sw,b=((i+1)/w-.5)*sw;Y.dort(Sx(b,v-e,.05),Sx(a,v-e,.05),Sx(a,v+e,.05),Sx(b,v+e,.05),EK.BEZ_HARDAL,{olc:.7,ton:-.05});}}
  ip([dx,top-.25,0],[N(1,1,0)[0]+.12,KY(1)+.55,0],.018);ip([dx,top-.25,0],[N(-1,1,0)[0]-.08,KY(-1)+.6,0],.018);
  for(const s of[1,-1]){for(const k of[-.55,-1.25,.35])ip([dx,top-.45,0],[dx+k,KY(ub(dx+k)),s*B.g(ub(dx+k))],.015);ip(Q(s*yk,-.04,yd+.05),[B.X(-.70,1),KY(-.70)+.1,s*B.g(-.70)],.013);ip(Sx(s*sw/2,0),[B.X(-.52,1),KY(-.52),s*B.g(-.52)],.015);ip(Sx(s*sw/2,0),[B.X(s>0?.55:.75,1),KY(.6),s*B.g(s>0?.55:.75)],.013);ip([dx,top-.15,0],Q(s*yk*.9,-.04,yd+.05),.012);}
  return Y;
}
// geometrinin olculeri (test/olcu.mjs): boy, en, su ustu ve su alti
export function gemiOlc(o){const B=bicim(o);let en=0;for(let i=0;i<=200;i++)en=Math.max(en,B.g(i/100-1)*2*B.pf(1));const Y=gemi(o,2),n=Y.n;let mn=1e9,mx=-1e9,alt=1e9;for(let i=0;i<n;i++){const x=Y.p[i*3],y=Y.p[i*3+1],z=Y.p[i*3+2];if(Math.abs(z)<.2&&y<B.KY(1)+.8){mn=Math.min(mn,x);mx=Math.max(mx,x);}alt=Math.min(alt,y);}return {boy:mx-mn,en,derinlik:B.KY(0)-B.OM(0),su:-B.OM(0),direk:.5-(o.boy/2-o.direk*o.boy)/o.boy+0,ucgen:Y.in/3};}
