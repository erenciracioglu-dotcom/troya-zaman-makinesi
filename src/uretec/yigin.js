// Geometri biriktirici. Kose basina: konum, normal, doku (u,v,katman,ton), dondurme merkezi + sira, parca bilgisi.
import * as T from '../../varlik/kutuphane/three.module.js';
export class Rast{constructor(s){this.s=(typeof s==='string'?[...s].reduce((a,c)=>Math.imul(a^c.charCodeAt(0),16777619)>>>0,2166136261):s)>>>0||1;}
  r(){let t=this.s+=0x6D2B79F5;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296;}
  a(a,b){return a+(b-a)*this.r();} s_(){return this.r()*2-1;} sec(L){return L[Math.floor(this.r()*L.length)];}}
export const D={KIREC:0,KIREC2:1,SIVA:2,SIVATAS:3,KERPIC:4,MOLOZ:5,AHSAP:6,DAM:7,SAZ:8,TOPRAK:9,YOL:10,KUROT:11,YESOT:12,KAYA:13,TARLA:14,KAZI:15,MERMER:16,DOSEME:17,HARC:18,KOMUR:19,COMLEK:20,KUMAS:21,HASIR:22,SAMAN:23};
export class Yigin{
  constructor(){this.n=0;this.kap=4096;this.p=new Float32Array(this.kap*3);this.no=new Int8Array(this.kap*4);this.d=new Float32Array(this.kap*4);this.m=new Float32Array(this.kap*4);this.b=new Float32Array(this.kap*4);this.ix=new Uint32Array(this.kap*3);this.in=0;this.cz=[];this.ez=[];this.pid=0;this.mx=this.my=this.mz=0;this.sr=0;this.tip=1;this.rn=0;this.aoK=1;}
  buyu(){const g=(a,k)=>{const b=new a.constructor(k);b.set(a);return b;};this.kap*=2;const k=this.kap;this.p=g(this.p,k*3);this.no=g(this.no,k*4);this.d=g(this.d,k*4);this.m=g(this.m,k*4);this.b=g(this.b,k*4);}
  parca(id){this.pid=id;return this;}
  merkez(x,y,z,s,tip,rn){this.mx=x;this.my=y;this.mz=z;this.sr=s;this.tip=tip;this.rn=rn||0;return this;}
  k(x,y,z,nx,ny,nz,u,v,d,ton=0,ao=1){
    if(this.n>=this.kap)this.buyu();const i=this.n++,a=i*3,b=i*4;this.p[a]=x;this.p[a+1]=y;this.p[a+2]=z;const l=127/Math.max(1e-6,Math.hypot(nx,ny,nz));this.no[b]=nx*l;this.no[b+1]=ny*l;this.no[b+2]=nz*l;
    this.d[b]=u;this.d[b+1]=v;this.d[b+2]=d;this.d[b+3]=ton;this.m[b]=this.mx;this.m[b+1]=this.my;this.m[b+2]=this.mz;this.m[b+3]=this.sr;this.b[b]=this.pid;this.b[b+1]=ao*this.aoK;this.b[b+2]=this.tip;this.b[b+3]=this.rn;return i;}
  u3(a,b,c){if(this.in+3>this.ix.length){const g=new Uint32Array(this.ix.length*2);g.set(this.ix);this.ix=g;}this.ix[this.in++]=a;this.ix[this.in++]=b;this.ix[this.in++]=c;}
  u4(a,b,c,d){this.u3(a,b,c);this.u3(a,c,d);}
  // duz dortgen; kose sirasi disaridan bakinca saat yonunun tersi. olc: doku metre carpani
  dort(A,B,C,E,dk,o={}){const ux=B[0]-A[0],uy=B[1]-A[1],uz=B[2]-A[2],vx=E[0]-A[0],vy=E[1]-A[1],vz=E[2]-A[2];let nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx,l=Math.hypot(nx,ny,nz);if(l<1e-9){/* iki köşe üst üste: yön öteki üçgenden */const px=C[0]-A[0],py=C[1]-A[1],pz=C[2]-A[2],w=Math.hypot(ux,uy,uz)>1e-6,a=w?[ux,uy,uz]:[px,py,pz],b=w?[px,py,pz]:[vx,vy,vz];nx=a[1]*b[2]-a[2]*b[1];ny=a[2]*b[0]-a[0]*b[2];nz=a[0]*b[1]-a[1]*b[0];l=Math.hypot(nx,ny,nz)||1;}nx/=l;ny/=l;nz/=l;
    const s=o.olc||.4,U=Math.hypot(ux,uy,uz)*s*(o.uk||1),V=Math.hypot(vx,vy,vz)*s,u0=o.u0||0,v0=o.v0||0,t=o.ton||0,a0=o.ao0??1,a1=o.ao1??1;const q=[this.k(...A,nx,ny,nz,u0,v0,dk,t,a0),this.k(...B,nx,ny,nz,u0+U,v0,dk,t,a0),this.k(...C,nx,ny,nz,u0+U,v0+V,dk,t,a1),this.k(...E,nx,ny,nz,u0,v0+V,dk,t,a1)];this.u4(...q);return q;}
  // istenen yone bakan dortgen: normal hedefe ters dusuyorsa kose sirasi cevrilir
  yuz(A,B,C,E,h,dk,o={}){const ux=B[0]-A[0],uy=B[1]-A[1],uz=B[2]-A[2],vx=E[0]-A[0],vy=E[1]-A[1],vz=E[2]-A[2],n=(uy*vz-uz*vy)*h[0]+(uz*vx-ux*vz)*h[1]+(ux*vy-uy*vx)*h[2];if(n<1e-12&&n>-1e-12){const px=C[0]-A[0],py=C[1]-A[1],pz=C[2]-A[2],q=(uy*pz-uz*py)*h[0]+(uz*px-ux*pz)*h[1]+(ux*py-uy*px)*h[2]+(py*vz-pz*vy)*h[0]+(pz*vx-px*vz)*h[1]+(px*vy-py*vx)*h[2];return q>=0?this.dort(A,B,C,E,dk,o):this.dort(B,A,E,C,dk,o);}return n>=0?this.dort(A,B,C,E,dk,o):this.dort(B,A,E,C,dk,o);}
  // yonlu kutu: c merkez [x,y0,z], u birim yon, uzunluk l, derinlik w, y0..y1
  kutu(cx,cz,ux,uz,l,w,y0,y1,dk,o={}){const vx=-uz,vz=ux,L=l/2,W=w/2;const P=(a,b,y)=>[cx+ux*a*L+vx*b*W,y,cz+uz*a*L+vz*b*W];const q={...o};
    this.dort(P(-1,1,y0),P(1,1,y0),P(1,1,y1),P(-1,1,y1),dk,q);this.dort(P(1,-1,y0),P(-1,-1,y0),P(-1,-1,y1),P(1,-1,y1),dk,q);this.dort(P(1,1,y0),P(1,-1,y0),P(1,-1,y1),P(1,1,y1),dk,q);this.dort(P(-1,-1,y0),P(-1,1,y0),P(-1,1,y1),P(-1,-1,y1),dk,q);
    this.dort(P(-1,1,y1),P(1,1,y1),P(1,-1,y1),P(-1,-1,y1),o.ust??dk,{...q,ton:o.ustton??o.ton});if(!o.altsiz)this.dort(P(-1,-1,y0),P(1,-1,y0),P(1,1,y0),P(-1,1,y0),dk,q);}
  // yatay kutuk/direk: a->b, yaricap r, k kenar
  kutuk(a,b,r,k,dk,o={}){const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],L=Math.hypot(dx,dy,dz)||1;const t=[dx/L,dy/L,dz/L];const h=Math.abs(t[1])>.9?[1,0,0]:[0,1,0];let n=[t[1]*h[2]-t[2]*h[1],t[2]*h[0]-t[0]*h[2],t[0]*h[1]-t[1]*h[0]];let l=Math.hypot(...n);n=n.map(v=>v/l);const m=[t[1]*n[2]-t[2]*n[1],t[2]*n[0]-t[0]*n[2],t[0]*n[1]-t[1]*n[0]];const r2=o.r2??r;const A=[],B=[];
    for(let i=0;i<=k;i++){const f=i/k*6.283185,c=Math.cos(f),s=Math.sin(f),N=[n[0]*c+m[0]*s,n[1]*c+m[1]*s,n[2]*c+m[2]*s];A.push(this.k(a[0]+N[0]*r,a[1]+N[1]*r,a[2]+N[2]*r,...N,i/k*r*4,0,dk,o.ton||0,o.ao0??1));B.push(this.k(b[0]+N[0]*r2,b[1]+N[1]*r2,b[2]+N[2]*r2,...N,i/k*r*4,L*.5,dk,o.ton||0,o.ao1??1));}
    for(let i=0;i<k;i++)this.u4(A[i],A[i+1],B[i+1],B[i]);
    if(!o.uclar)return;for(const [q,R,s] of[[a,r,-1],[b,r2,1]]){const c=this.k(...q,t[0]*s,t[1]*s,t[2]*s,.5,.5,dk,o.ton||0,1);const E=[];for(let i=0;i<=k;i++){const f=i/k*6.283185,x=Math.cos(f),y=Math.sin(f);E.push(this.k(q[0]+(n[0]*x+m[0]*y)*R,q[1]+(n[1]*x+m[1]*y)*R,q[2]+(n[2]*x+m[2]*y)*R,t[0]*s,t[1]*s,t[2]*s,.5+x*R*2,.5+y*R*2,dk,o.ton||0,1));}for(let i=0;i<k;i++)s>0?this.u3(c,E[i],E[i+1]):this.u3(c,E[i+1],E[i]);}}
  cizgi(a,b){this.cz.push([a,b,this.pid,this.my]);}
  ekCizgi(a,b){this.ez.push([a,b,this.pid,this.my]);} // esya: yalniz ince gecis uretir, kaba gecisin cizgilerine eklenir
  cokCizgi(P,y0,y1){for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length];this.cizgi([a[0],y1,a[1]],[b[0],y1,b[1]]);this.cizgi([a[0],y0,a[1]],[b[0],y0,b[1]]);this.cizgi([a[0],y0,a[1]],[a[0],y1,a[1]]);}}
  geo(){const g=new T.BufferGeometry(),n=this.n;g.setAttribute('position',new T.BufferAttribute(this.p.slice(0,n*3),3));g.setAttribute('normal',new T.BufferAttribute(this.no.slice(0,n*4),4,true));const F=globalThis.Float16Array||Float32Array,h=a=>new T.BufferAttribute(new F(a.subarray(0,n*4)),4);g.setAttribute('aDoku',new T.BufferAttribute(this.d.slice(0,n*4),4));g.setAttribute('aMer',h(this.m));g.setAttribute('aBil',h(this.b));g.setIndex(new T.BufferAttribute(this.ix.slice(0,this.in),1));g.computeBoundingSphere();g.boundingSphere.radius+=4;return g;}
  // Yapim sirasi. n0'dan sonraki koseler tek bir kayda aittir: her parca, durdugu kota gore siraya girer; duvar yuzleri (dusey, tip 1) orulen tasla birlikte yukselir.
  // f(x,y,z) -> [sira 0..1, sira basina metre] ya da null (o parca kendi sirasinda kalir). sinir: bundan gec gelenler (cati, kapi, esya) oldugu gibi kalir.
  // tip 1.5: sira her kosenin kendi kotundan, rn = sira basina metre; yapi.js o anki orgu kotundan yukarisini cizmez
  sirala(n0,f,sinir){const M=this.m,B=this.b,P=this.p,N=this.no,K=this.ust||[];let ki=0,lx=NaN,ly=0,lz=0,l=null;for(let i=n0;i<this.n;i++){const b=i*4,a=i*3;while(ki<K.length&&i>=K[ki][1])ki++;const kap=ki<K.length&&i>=K[ki][0];if(!kap&&M[b+3]>=sinir)continue;
      if(B[b+2]<.5){if(M[b]!==lx||M[b+1]!==ly||M[b+2]!==lz){lx=M[b];ly=M[b+1];lz=M[b+2];l=f(lx,ly,lz);}if(l)M[b+3]=Math.max(0,l[0]);continue;}
      const q=f(P[a],P[a+1],P[a+2]);if(!q)continue;M[b+3]=Math.max(0,q[0]);if(kap||Math.abs(N[b+1])<89){B[b+2]=1.5;B[b+3]=q[1];}}}
  // kalin cizgi: her parca icin bir dortgen (ornekli)
  cizgiGeo(){const n=this.cz.length;if(!n)return null;const A=new Float32Array(n*3),B=new Float32Array(n*3),C=new Float32Array(n*2);this.cz.forEach(([a,c,i,y],j)=>{A.set(a,j*3);B.set(c,j*3);C.set([i,y],j*2);});const g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([0,-1,0,1,-1,0,1,1,0,0,1,0],3));g.setIndex([0,1,2,0,2,3]);g.setAttribute('aA',new T.InstancedBufferAttribute(A,3));g.setAttribute('aB',new T.InstancedBufferAttribute(B,3));g.setAttribute('aC',new T.InstancedBufferAttribute(C,2));g.instanceCount=n;g.boundingSphere=new T.Sphere(new T.Vector3(),1e5);return g;}
}
