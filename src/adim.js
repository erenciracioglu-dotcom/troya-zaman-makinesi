// Yuruyus: basan ayak yerde sabit kalir, havadaki ayak one gecer. Once ayagin yolu kurulur, kalca-diz-bilek acilari o yoldan cozulur.
// Acilarin isareti: arti = bacak one, burun yukari. Butun uzunluklar modelin kendi olcegindedir (m); yer one z, yukari y.
const PI2=Math.PI*2,kis=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),yum=t=>{t=kis(t);return t*t*(3-2*t);},kes=x=>x-Math.floor(x),kar=(a,b,t)=>a+(b-a)*t;
// insan bacagi (araclar/insan_uret.py ile ayni): kalca, diz, bilek; topuk, ayak topu ve parmak ucunun bilekten uzakligi
export const B={ky:.92,dy:.50,dz:.006,by:.085,bz:-.020,topuk:.065,top:.098,uc:.156};
const U1=Math.hypot(B.ky-B.dy,B.dz),U2=Math.hypot(B.dy-B.by,B.dz-B.bz),N1=Math.atan2(B.dz,B.ky-B.dy),N2=Math.atan2(B.bz-B.dz,B.dy-B.by);
export const BAS=.60; // adimin yerde gecen payi
// bir tam adim cevriminin (iki adim) boyu: hizla uzar. kisa: uzun giysiyle ya da yukle yuruyen
export const insanAdim=(hiz,ol=1,kisa=1)=>(.80+.42*hiz/Math.sqrt(ol))*ol*kisa;
// kalcanin yuksekligi: iki ayak yerdeyken alcak, tek ayak ustunde yuksek
export const kalcaY=(f,A)=>-A*(.0268+.0182*Math.cos(2*f-3.6));
// tek ayagin yolu: p evre (0 topuk yere degdi), S adim boyu. Donen: bilek z,y; ayagin egimi; parmak kokunun acisi
export function ayakYolu(p,S,o={}){
  const a0=.235*S,L=.30,K=-1.02;let e,z,y,q=0;
  if(p<BAS){const r=a0-S*p;/* yerde duran ayagin bilegi: govde ilerledikce geriye kayar */
    if(p<.085){e=L*(1-yum(p/.085));z=r-B.topuk+B.topuk*Math.cos(e)-B.by*Math.sin(e);y=B.topuk*Math.sin(e)+B.by*Math.cos(e);}
    else if(p<.33){e=0;z=r;y=B.by;}
    else{const t=(p-.33)/(BAS-.33);e=K*Math.pow(t,1.75);const w=yum((p-.49)/(BAS-.49)),l=kar(B.top,B.uc,w);z=r+l-l*Math.cos(e)-B.by*Math.sin(e);y=-l*Math.sin(e)+B.by*Math.cos(e);q=-e*(1-w);}
  }else{const u=(p-BAS)/(1-BAS),z0=a0-S*BAS+B.uc-B.uc*Math.cos(K)-B.by*Math.sin(K),y0=-B.uc*Math.sin(K)+B.by*Math.cos(K),z1=a0-B.topuk+B.topuk*Math.cos(L)-B.by*Math.sin(L),y1=B.topuk*Math.sin(L)+B.by*Math.cos(L),m=-S*(1-BAS)*.55,u2=u*u,u3=u2*u;
    z=(2*u3-3*u2+1)*z0+(u3-2*u2+u)*m+(-2*u3+3*u2)*z1+(u3-u2)*m;y=y1+(y0-y1)*(1-yum(u*1.18))+(o.kalkis??.046)*Math.sin(Math.PI*u);e=K*(1-yum(u/.62))+L*yum((u-.34)/.60);}
  return {z,y,e,q};}
// iki kemikli bacak: kalcadan bilege. Donen: [kalca, diz, bilek, parmak]
export function insanBacak(p,S,A,h,cik){const a=ayakYolu(p,S*A),z=kar(B.bz,a.z,Math.min(1,A*4)),y=B.by+(a.y-B.by)*A,e=a.e*A,q=a.q*A,dz=z,dy=B.ky+h-y,D=Math.min(Math.hypot(dz,dy),(U1+U2)*.9998),k=Math.PI-Math.acos(kis((U1*U1+U2*U2-D*D)/(2*U1*U2),-1,1)),t1=Math.atan2(dz,dy)+Math.acos(kis((U1*U1+D*D-U2*U2)/(2*U1*D),-1,1)),a1=t1-N1,a2=a1-(t1-k-N2);cik[0]=a1;cik[1]=a2;cik[2]=e-a1+a2;cik[3]=q;return cik;}
// f: evre acisi (kollar da bunu kullanir): f=pi/2 iken sol ayak onde, topuk yere degiyor
export const solEvre=f=>kes(f/PI2-.25);
export function insanAdimi(f,S,A,sol,sag){const h=kalcaY(f,A),p=solEvre(f);insanBacak(p,S,A,h,sol);insanBacak(kes(p+.5),S,A,h,sag);return h;}
// --- dort ayakli: sol arka, sol on, sag arka, sag on sirasiyla basar (yuruyus). yb: bacagin govdeye baglandigi yukseklik, diz: diz / topuk eklemi
export const HBAS=.64;export const hayvanAdim=(yb,ol=1)=>1.08*yb*ol;
const SIRA=[.25,.75,0,.5]; // on sol, on sag, arka sol, arka sag
export const govdeY=(f,A,yb)=>-A*yb*(.040-.006*Math.cos(2*f));
export function hayvanAdimi(f,S,A,yb,diz,ust,alt){const h=govdeY(f,A,yb),p0=kes(f/PI2),l1=yb-diz,l2=diz;
  for(let i=0;i<4;i++){const p=kes(p0+SIRA[i]),s=S*A,L=(l1+l2)*.9999;let z,k0=1;if(p<HBAS)z=s*(HBAS*.5-p);else{const u=(p-HBAS)/(1-HBAS),u2=u*u,u3=u2*u,m=-s*(1-HBAS)*.6,z0=-s*HBAS*.5,z1=-z0;z=(2*u3-3*u2+1)*z0+(u3-2*u2+u)*m+(-2*u3+3*u2)*z1+(u3-u2)*m;k0=1-(i<2?.088:.058)*A*Math.pow(Math.sin(Math.PI*u),1.25);/* havadaki bacak govdenin altindan gecerken en cok bukulur */}
    const D=Math.min(L,Math.hypot(z,yb+h))*k0,yn=i<2?1:-1,k=Math.PI-Math.acos(kis((l1*l1+l2*l2-D*D)/(2*l1*l2),-1,1)),t=Math.asin(kis(z/D,-1,1))+yn*Math.acos(kis((l1*l1+D*D-l2*l2)/(2*l1*D),-1,1));/* on diz one, arka topuk geriye bukulur */ust[i]=t;alt[i]=yn*k;}
  return h;}
// acilardan ayagin yeri (golgelendiricinin yaptigi donusler; sinama bunu kullanir): topuk, ayak topu, parmak ucu -> [z,y]
export function ayakYeri(L,h){const don=(p,o,a)=>{const z=p[0]-o[0],y=p[1]-o[1],c=Math.cos(a),s=Math.sin(a);return [o[0]+z*c-y*s,o[1]+y*c+z*s];},K=[0,B.ky],D=[B.dz,B.dy],N=[B.bz,B.by],T=[B.bz+B.top,.012],f=(p,par)=>{let q=par?don(p,T,L[3]):p;q=don(q,N,L[2]);q=don(q,D,-L[1]);q=don(q,K,L[0]);return [q[0],q[1]+h];};
  return {topuk:f([B.bz-B.topuk,0]),top:f([B.bz+B.top,0]),uc:f([B.bz+B.uc,0],1),bilek:f(N)};}
export function toynakYeri(u,a,h,yb,diz){const l1=yb-diz,l2=diz,b=u-a;return [l1*Math.sin(u)+l2*Math.sin(b),yb+h-l1*Math.cos(u)-l2*Math.cos(b)];}
