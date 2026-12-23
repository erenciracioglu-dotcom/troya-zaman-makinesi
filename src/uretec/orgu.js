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
// dogrusal (iki dogru arasi) yuz: A,B ust; a,b alt noktalar (dunya, [x,z])
export function yamuk(A,B,a,b,za0,zb0,za1,zb1){const L=Math.hypot(B[0]-A[0],B[1]-A[1]);const f=(s,z)=>{const u=s/L,z0=za0+(zb0-za0)*u,z1=za1+(zb1-za1)*u,t=(z-z0)/Math.max(.01,z1-z0);const tx=A[0]+(B[0]-A[0])*u,tz=A[1]+(B[1]-A[1])*u,bx=a[0]+(b[0]-a[0])*u,bz=a[1]+(b[1]-a[1])*u;return [bx+(tx-bx)*t,z,bz+(tz-bz)*t];};
  const p=f(0,za0),q=f(L,zb0),r=f(0,za1);let n=bir(kr([q[0]-p[0],q[1]-p[1],q[2]-p[2]],[r[0]-p[0],r[1]-p[1],r[2]-p[2]]));return {pos:f,n,L,z0:s=>za0+(zb0-za0)*s/L,z1:s=>za1+(zb1-za1)*s/L};}
// orgunun arkasindaki koyu harc yuzeyi
export function sirt(Y,F,dr,parca,o={}){const n=Math.max(1,Math.ceil(F.L/4));Y.parca(parca);for(let i=0;i<n;i++){const s0=F.L*i/n,s1=F.L*(i+1)/n,g=(s,z)=>{const p=F.pos(s,z);return [p[0]-F.n[0]*dr,p[1]-F.n[1]*dr,p[2]-F.n[2]*dr];};const m=F.pos((s0+s1)/2,F.z0(s0));Y.merkez(m[0],m[1],m[2],.5,1,0);Y.dort(g(s0,F.z0(s0)),g(s1,F.z0(s1)),g(s1,F.z1(s1)),g(s0,F.z1(s0)),o.doku??D.HARC,{ton:o.ton??-.6,ao0:.58,ao1:.66});}}
