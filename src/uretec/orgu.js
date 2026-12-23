// Tas orgu: bir yuzeyi veri dosyasindaki blok olculerine gore tek tek taslarla kaplar.
import {D} from './yigin.js';
const kr=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],bir=a=>{const l=Math.hypot(...a)||1;return a.map(v=>v/l);};
/* o: {pos(s,z)->[x,y,z], n:[..] dis normal, L, z0(s), z1(s), h:[min,max], l:[min,max], r:Rast, parca(z,s)->id, doku:[..], ton, sira(z)->0..1, derin, pah, ao0} */
export function orgu(Y,o){
  const {pos,L,z0,z1,h,l,r}=o,N=o.n; let za=Math.min(z0(0),z0(L/2),z0(L)),ust=Math.max(z1(0),z1(L/2),z1(L)); const alt0=za; let once=[]; let sira=0;
  while(za<ust-.02){
    const t=(za-alt0)/Math.max(.5,ust-alt0); let hh=(h[1]+(h[0]-h[1])*Math.min(1,t*1.15))*r.a(.86,1.14); hh=Math.max(h[0]*.85,Math.min(h[1]*1.12,hh)); if(ust-za-hh<h[0]*.6)hh=ust-za; const zb=za+hh; const bos=[]; let s=-r.a(0,l[0]*.7);
    while(s<L-.01){
      let w=r.a(l[0],l[1])*(.85+.3*Math.min(1,hh/h[1])); let e=s+w; if(L-e<l[0]*.55)e=L; // derzler ust uste gelmesin
      for(const d of once)if(Math.abs(d-e)<.07&&e<L){e+=(d>e?-1:1)*.10;break;} e=Math.min(e,L); bos.push(e); const sa=Math.max(0,s),sb=e,sm=(sa+sb)/2; s=e; if(sb-sa<.05)continue;
      const zs=Math.min(z1(sm),zb); if(zs-za<h[0]*.35||zb<z0(sm)-.15)continue;
      const bol=o.bol!==0&&hh>h[0]*1.35&&r.r()<(o.bol??.07); if(bol){const zz=za+(zs-za)*r.a(.42,.6);tas(Y,o,sa,sb,za,zz,r);tas(Y,o,sa,sb,zz,zs,r);}else tas(Y,o,sa,sb,za,zs,r,z1);
    }
    once=bos; za=zb; sira++;
  }
}
// az islenmis tas: sira cizgisi dalgalanir, dusey derz yana yatar. Ikisi de konumdan hesaplanir; komsu taslar ayni cizgiyi paylasir. duz: 0 duzgun kesme tas .. 1 kaba
const dalga=(s,z,k,ust)=>k*.013*(Math.sin(s*.85+z*5.3)+.7*Math.sin(s*2.1-z*9.7+1.3))*Math.min(1,Math.max(0,(ust-z)/.45)),yatik=(s,k)=>{const q=Math.sin(s*127.1+3.7)*43758.5453;return k*.050*((q-Math.floor(q))*2-1);};
function tas(Y,o,sa,sb,za,zb,r,z1){
  const {pos,n:N}=o,g=o.derz??.007,j=o.oyna??.011,oy=r.s_()*(o.sirOy??.010);za+=oy;zb+=oy*.8;const pah=Math.min(o.pah??.022,(sb-sa)*.22,(zb-za)*.22),dr=o.derin??.045,cik=r.a(-.5,1)*(o.kabart??.010); const J=()=>r.s_()*j;
  const a=[sa+g+J()*.6,za+g+J()*.4],b=[sb-g+J()*.6,za+g+J()*.4],c=[sb-g+J()*.6,zb-g+J()*.4],d=[sa+g+J()*.6,zb-g+J()*.4]; if(o.duz){const k=o.duz,sl=sa>.05?yatik(sa,k):0,sr=sb<o.L-.05?yatik(sb,k):0,gd=k*.011;a[0]+=gd-sl;d[0]+=gd+sl;b[0]-=gd+sr;c[0]-=gd-sr;const q0=r.s_()*k*.020,q1=r.s_()*k*.020,e0=r.s_()*k*.017,e1=r.s_()*k*.017;a[1]+=q0-e0;b[1]+=q0+e0;d[1]+=q1-e1;c[1]+=q1+e1; /* her tas kendi basina oturur: ust ve alt cizgisi komsusundan ayri */for(const p of[a,b,c,d])p[1]+=dalga(p[0],p[1]-oy,k,o.z1(p[0]));}if(z1){c[1]=Math.min(c[1],z1(c[0]));d[1]=Math.min(d[1],z1(d[0]));}
  const sm=(sa+sb)/2,zm=(za+zb)/2,M=pos(sm,zm),U=bir([pos(sb,zm)[0]-pos(sa,zm)[0],0,pos(sb,zm)[2]-pos(sa,zm)[2]]),W=bir([pos(sm,zb)[0]-pos(sm,za)[0],pos(sm,zb)[1]-pos(sm,za)[1],pos(sm,zb)[2]-pos(sm,za)[2]]),nn=typeof N==='function'?N(sm):N;
  Y.parca(o.parca(zm,sm)); Y.merkez(M[0]-nn[0]*.12,M[1],M[2]-nn[2]*.12,o.sira(zm,sm),0,r.r());
  const ton=(o.ton||0)+(r.s_()*.6+r.s_()*.4)*(o.tonOyna??1.0),dk=o.doku[Math.floor(r.r()*o.doku.length)],ku=o.olc??.55,ru=r.r()*3,rv=r.r()*3,don=r.r()<.5; const ta=r.s_()*.006,tb=r.s_()*.006; const ao=(z)=>o.ao?o.ao(z):1;
  const dis=[a,b,c,d],Q=[],R=[]; const mx=(sa+sb)/2,mz=(za+zb)/2;
  for(let i=0;i<4;i++){const p=dis[i],q=pos(p[0],p[1]);const x=(i===0||i===3)?-1:1,y=i<2?-1:1;const n=[nn[0]+U[0]*x*.75+W[0]*y*.75,nn[1]+W[1]*y*.75,nn[2]+U[2]*x*.75+W[2]*y*.75];const eu=p[0]-sa+x*dr*.95,ev=p[1]-za+y*dr*.95;const u=don?[ev*ku+ru,eu*ku+rv]:[eu*ku+ru,ev*ku+rv];Q.push(Y.k(q[0]-nn[0]*dr,q[1]-nn[1]*dr,q[2]-nn[2]*dr,...n,u[0],u[1],dk,ton,.38*ao(p[1])));}
  for(let i=0;i<4;i++){const x=(i===0||i===3)?-1:1,y=i<2?-1:1;const ps=dis[i][0]-x*pah,pz=dis[i][1]-y*pah,q=pos(ps,pz),e=cik+ta*x+tb*y;const n=[nn[0]+U[0]*x*.10+W[0]*y*.10,nn[1]+W[1]*y*.10,nn[2]+U[2]*x*.10+W[2]*y*.10];const u=don?[(pz-za)*ku+ru,(ps-sa)*ku+rv]:[(ps-sa)*ku+ru,(pz-za)*ku+rv];R.push(Y.k(q[0]+nn[0]*e,q[1]+nn[1]*e,q[2]+nn[2]*e,...n,u[0],u[1],dk,ton,ao(pz)));}
  Y.u4(R[0],R[1],R[2],R[3]);for(let i=0;i<4;i++){const k=(i+1)%4;Y.u4(Q[i],Q[k],R[k],R[i]);}
}
// gelisiguzel tas duvar: sira yok. Her tas o anda en alcak kalan yere oturur, boyu cogu kez komsusunun ustuyle ayni hizaya getirilir ki
// sonraki tas derzin ustune binebilsin. Arada eski evrelerden sokulmus koseli iri bloklar, dar bosluklarda takoz taslari vardir.
export function orguKaba(Y,o){
  const {L,z0,z1,h,l,r}=o,n=Math.max(3,Math.round(L/.04)),d=L/n,S=new Float32Array(n+1),U=new Float32Array(n+1),J=new Uint8Array(n+1);for(let i=0;i<=n;i++){S[i]=z0(i*d);U[i]=z1(i*d);}J[0]=J[n]=0;
  const kr=l[0]*.55/d,derz=(i,q)=>{for(let k=-q;k<=q;k++)if(J[i+k])return true;return false;};
  for(let g=0;g<8000;g++){let m=-1,en=1e9;for(let i=0;i<n;i++){const y=Math.max(S[i],S[i+1]);if(U[i]-y>.03&&y<en){en=y;m=i;}}if(m<0)break;
    const iri=r.r()<(o.iri??.035),tol=iri?.085:.05;let A=m,B=m+1;while(A>0&&Math.abs(S[A-1]-en)<tol)A--;while(B<n&&Math.abs(S[B+1]-en)<tol)B++;
    const HL=A>0?S[A-1]-en:-1,HR=B<n?S[B+1]-en:-1;let a=A,b=B;const bos=B-A;
    if(bos<kr){const t=Math.min(HL>0?HL:9,HR>0?HR:9),hh=Math.min(t<9?t:h[0],Math.max(bos*d*.9,.05),h[0]),tp=en+hh;tasKaba(Y,{...o,kose:0,derz:.004},A*d,B*d,S[A],S[B],Math.min(tp,U[A]),Math.min(tp,U[B]),r,false);for(let i=A;i<=B;i++)S[i]=Math.max(S[i]+.004,Math.min(tp,U[i]));continue;}
    let w=Math.round((iri?r.a(l[1]*1.1,l[1]*1.75):r.a(l[0],l[1]))/d);
    if(bos>w*1.18){ // bosluk tastan genis: yuksek komsuya yasla, alttaki derzle hizalanma, dar artik birakma
      const sol=HL>=HR||HR<0&&HL<0&&r.r()<.5;for(let k=0;k<7;k++){const u=w+(k%2?1:-1)*((k+1)>>1)*Math.max(1,Math.round(.05/d));if(u<l[0]*.8/d||u>bos)continue;const e=sol?A+u:B-u,kal=bos-u;if(kal>0&&kal<kr)continue;if(derz(e,Math.round(.055/d)))continue;w=u;break;}w=Math.min(w,bos);if(bos-w<kr)w=bos;if(sol)b=A+w;else a=B-w;}
    const W=(b-a)*d,tb=Math.max(S[a],S[b]),mx=iri?h[1]*1.4:Math.min(h[1]*1.05,W*1.05),mn=Math.max(h[0]*.8,Math.min(W*.3,h[1]*.7));let hh=Math.max(mn,Math.min(mx,W*(iri?r.a(.38,.55):r.a(.40,.80))));
    const hd=[a===A?HL:-1,b===B?HR:-1].filter(q=>q>mn*.85&&q<mx*1.12);if(hd.length&&r.r()<.82)hh=hd[Math.floor(r.r()*hd.length)]+r.s_()*.012;
    const ti=r.s_()*Math.min(.022,hh*.1);let tl=tb+hh+ti,tr=tb+hh-ti;const ua=U[a],ub=U[b];if(ua-tl<h[0]*.5)tl=ua;if(ub-tr<h[0]*.5)tr=ub;tl=Math.min(tl,ua);tr=Math.min(tr,ub);
    tasKaba(Y,o,a*d,b*d,S[a],S[b],tl,tr,r,iri);for(let i=a;i<=b;i++){const f=(i-a)/(b-a);S[i]=Math.max(S[i]+.004,tl+(tr-tl)*f);J[i]=0;}if(a>0)J[a]=1;if(b<n)J[b]=1;}
}
function tasKaba(Y,o,sa,sb,zl,zr,tl,tr,r,iri){
  const {pos,n:N}=o,w=sb-sa,hh=(tl+tr-zl-zr)/2;if(w<.03||hh<.02)return;const g=Math.min(o.derz??.006,w*.06,hh*.06),dr=o.derin??.06,kv=o.kose===0?0:Math.min(w,hh)*(iri?.05:1),sm=(sa+sb)/2,zm=(zl+zr+tl+tr)/4,nn=typeof N==='function'?N(sm):N;
  // sinir: dort kose, kaba tasta koseler rastgele kirik (8 nokta)
  const gs=sa<.02?0:g,gg=sb>o.L-.02?0:g,K=[[sa+gs,zl+g],[sb-gg,zr+g],[sb-gg,tr-g],[sa+gs,tl-g]],P=[];for(let i=0;i<4;i++){const q=K[i],a=K[(i+3)%4],b=K[(i+1)%4];if(!kv){P.push(q);continue;}const kn=(i===0||i===3)?sa<.02:sb>o.L-.02,c1=kn?.01:kv*r.a(.06,.27),c2=kn?.01:kv*r.a(.06,.27),la=Math.hypot(a[0]-q[0],a[1]-q[1])||1,lb=Math.hypot(b[0]-q[0],b[1]-q[1])||1;P.push([q[0]+(a[0]-q[0])/la*Math.min(c1,la*.42),q[1]+(a[1]-q[1])/la*Math.min(c1,la*.42)],[q[0]+(b[0]-q[0])/lb*Math.min(c2,lb*.42),q[1]+(b[1]-q[1])/lb*Math.min(c2,lb*.42)]);}
  tasCiz(Y,o,P,sa,sb,zl,w,hh,sm,zm,nn,dr,r,iri);
}
function tasCiz(Y,o,P,sa,sb,zl,w,hh,sm,zm,nn,dr,r,iri){const {pos}=o,M=pos(sm,zm),R0=pos(sb,zm),R1=pos(sa,zm),T1=pos(sm,zm+.05),T0=pos(sm,zm-.05),Ux=bir([R0[0]-R1[0],0,R0[2]-R1[2]]),Wx=bir([T1[0]-T0[0],T1[1]-T0[1],T1[2]-T0[2]]),m=P.length;
  Y.parca(o.parca(zm,sm));Y.merkez(M[0]-nn[0]*.12,M[1],M[2]-nn[2]*.12,o.sira(zm,sm),0,r.r());
  const ton=(o.ton||0)+(r.s_()*.7+r.s_()*.5)*(o.tonOyna??1)+(iri?.35:0),dk=o.doku[Math.floor(r.r()*o.doku.length)],ku=o.olc??.55,ru=r.r()*3,rv=r.r()*3,cik=r.a(-.4,1)*(iri?.012:.020),pah=Math.min(.017,w*.16,hh*.18),ao=z=>o.ao?o.ao(z):1,Q=[],F=[],ta=r.s_()*.05,tb=r.s_()*.05;
  for(const p of P){const x=(p[0]-sm)/(w/2),y=(p[1]-zm)/(hh/2),l=Math.hypot(p[0]-sm,p[1]-zm)||1,dxs=(p[0]-sm)/l,dys=(p[1]-zm)/l,q=pos(p[0],p[1]),k=pos(p[0]-dxs*pah,p[1]-dys*pah),e=cik+(ta*x+tb*y)*.25;
    Q.push(Y.k(q[0]-nn[0]*dr,q[1]-nn[1]*dr,q[2]-nn[2]*dr,nn[0]+Ux[0]*dxs*1.1+Wx[0]*dys*1.1,nn[1]+Wx[1]*dys*1.1,nn[2]+Ux[2]*dxs*1.1+Wx[2]*dys*1.1,(p[0]-sa+dxs*dr*1.1)*ku+ru,(p[1]-zl+dys*dr*1.1)*ku+rv,dk,ton,.34*ao(p[1])));/* yan yuzde doku derinlik boyunca akar, uzamaz */
    F.push(Y.k(k[0]+nn[0]*e,k[1]+nn[1]*e,k[2]+nn[2]*e,nn[0]+Ux[0]*(dxs*.42+ta)+Wx[0]*(dys*.42+tb),nn[1]+Wx[1]*(dys*.42+tb),nn[2]+Ux[2]*(dxs*.42+ta)+Wx[2]*(dys*.42+tb),(p[0]-sa)*ku+ru,(p[1]-zl)*ku+rv,dk,ton,ao(p[1])));}
  if(m===4)Y.u4(F[0],F[1],F[2],F[3]);else{const e=cik+(iri?.004:Math.min(.028,Math.min(w,hh)*.10)),c=Y.k(M[0]+nn[0]*e,M[1]+nn[1]*e,M[2]+nn[2]*e,nn[0]+Ux[0]*ta+Wx[0]*tb,nn[1]+Wx[1]*tb,nn[2]+Ux[2]*ta+Wx[2]*tb,(sm-sa)*ku+ru,(zm-zl)*ku+rv,dk,ton,ao(zm));for(let i=0;i<m;i++)Y.u3(c,F[i],F[(i+1)%m]);}
  for(let i=0;i<m;i++){const k=(i+1)%m;Y.u4(Q[i],Q[k],F[k],F[i]);}
}
// baliksirti: yassi taslar her sirada bir saga bir sola yatik (Dorpfeld 1902, Fig. 9)
export function orguBalik(Y,o){const {L,z0,z1,r,n:N}=o,hc=o.sirah||.17,a0=Math.min(z0(0),z0(L)),b0=Math.max(z1(0),z1(L)),ns=Math.max(1,Math.round((b0-a0)/hc)),dh=(b0-a0)/ns,kis=(x,a,b)=>Math.min(b,Math.max(a,x));
  for(let j=0;j<ns;j++){const y0=a0+dh*j,y1=y0+dh,yon=j%2?1:-1,ya=dh*r.a(.82,1.05)*yon;let s=-dh*1.1;while(s<L+dh*1.1){const w=r.a(.065,.125),e=ya*r.a(.88,1.12),g=.0045,K=[[s+g,y0+g*.6],[s+w-g,y0+g*.6],[s+w+e-g,y1-g*.6],[s+e+g,y1-g*.6]].map(([x,y])=>[kis(x,0,L),y]);s+=w;const xs=K.map(k=>k[0]),sa=Math.min(...xs),sb=Math.max(...xs),en=Math.max(K[1][0]-K[0][0],K[2][0]-K[3][0]);if(en<.02)continue;const sm=(sa+sb)/2,zm=(y0+y1)/2;if(y1<z0(sm)||y0>z1(sm))continue;const nn=typeof N==='function'?N(sm):N;tasCiz(Y,o,K,sa,sb,y0,Math.max(en,.05),dh,sm,zm,nn,o.derin??.05,r,false);}}}
// dik konmus yassi taslardan alt sira (ortostat): cogu taban altinda kalir. Donen: orgunun basladigi kot, s'ye gore
export function ortostat(Y,o,yt){const {L,r}=o,S=[];let s=0;while(s<L-.02){let w=r.a(.34,.84);if(L-s-w<.28)w=L-s;S.push([s,s+w,yt+r.a(-.12,.13),yt-r.a(.40,.56)]);s+=w;}for(const [a,b,t,z] of S)tasKaba(Y,{...o,derz:.014,derin:.08,kose:1,ton:(o.ton||0)+.1},a,b,Math.max(z,o.z0(a)),Math.max(z,o.z0(b)),t+r.s_()*.05,t+r.s_()*.05,r,false);return q=>{let e=S[0];for(const x of S)if(q>=x[0]-.001)e=x;return e?e[2]-.03:yt;};}
// dogrusal (iki dogru arasi) yuz: A,B ust; a,b alt noktalar (dunya, [x,z])
export function yamuk(A,B,a,b,za0,zb0,za1,zb1){const L=Math.hypot(B[0]-A[0],B[1]-A[1]);const f=(s,z)=>{const u=s/L,z0=za0+(zb0-za0)*u,z1=za1+(zb1-za1)*u,t=(z-z0)/Math.max(.01,z1-z0);const tx=A[0]+(B[0]-A[0])*u,tz=A[1]+(B[1]-A[1])*u,bx=a[0]+(b[0]-a[0])*u,bz=a[1]+(b[1]-a[1])*u;return [bx+(tx-bx)*t,z,bz+(tz-bz)*t];};
  const p=f(0,za0),q=f(L,zb0),r=f(0,za1);let n=bir(kr([q[0]-p[0],q[1]-p[1],q[2]-p[2]],[r[0]-p[0],r[1]-p[1],r[2]-p[2]]));return {pos:f,n,L,z0:s=>za0+(zb0-za0)*s/L,z1:s=>za1+(zb1-za1)*s/L};}
// orgunun arkasindaki koyu harc yuzeyi
export function sirt(Y,F,dr,parca,o={}){if(Y.hb&&!o.doku){dr*=Y.hb.d;o={ton:Y.hb.t,ao:Y.hb.ao,...o};}/* camur harc: Troya I'de derz neredeyse yuzle bir */const n=Math.max(1,Math.ceil(F.L/4));Y.parca(parca);for(let i=0;i<n;i++){const s0=F.L*i/n,s1=F.L*(i+1)/n,g=(s,z)=>{const p=F.pos(s,z);return [p[0]-F.n[0]*dr,p[1]-F.n[1]*dr,p[2]-F.n[2]*dr];};const m=F.pos((s0+s1)/2,F.z0(s0));Y.merkez(m[0],m[1],m[2],.5,1,0);Y.dort(g(s0,F.z0(s0)),g(s1,F.z0(s1)),g(s1,F.z1(s1)),g(s0,F.z1(s0)),o.doku??D.HARC,{ton:o.ton??-.6,ao0:o.ao??.58,ao1:(o.ao??.58)+.08});}}
