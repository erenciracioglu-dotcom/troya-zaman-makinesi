// Bugünkü ören yerinin gezi yolu: OpenStreetMap çizgilerine (veri/osm_bugun.json) zeminden kot verir.
// Ahşap yollar zeminin üstünde, eğimi sınırlı bir köprü gibi gider; merdivenler iki ucun kotunu birleştirir. Üreteç, ziyaretçiler ve tur aynı listeyi kullanır.
import {yer} from '../veri.js';
const uz=(a,b)=>Math.hypot(b[0]-a[0],b[1]-a[1]);
export const YOL_AH=.24,YOL_EGIM=.10;
const on=new WeakMap();
export function geziYolu(osm,zem){
  const c=on.get(osm);if(c)return c;
  const tepe=(x,z,R=1.05)=>{let m=zem(x,z);for(let i=0;i<8;i++){const f=i*.7854;m=Math.max(m,zem(x+Math.cos(f)*R,z+Math.sin(f)*R));}return m;},an=p=>p[0].toFixed(1)+'|'+p[1].toFixed(1);
  // köprü: yolun bir duvar kalıntısının üstünden geçtiği yerde tahtanın en az kotu (kayıt B.yol, kopru)
  const KP=(osm.kopru||[]).map(k=>({p:yer(...k.c),r:k.r,h:k.kot})),ust=p=>KP.reduce((h,k)=>uz(k.p,p)<k.r?Math.max(h,k.h):h,tepe(...p)+YOL_AH);
  const W=osm.yol.map(y=>{const N=y.n.map(p=>yer(p[0],p[1])),P=[N[0]];for(let i=1;i<N.length;i++){const a=N[i-1],b=N[i],n=Math.max(1,Math.round(uz(a,b)/1.25));for(let k=1;k<=n;k++)P.push([a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n]);}
    const S=[0];for(let i=1;i<P.length;i++)S.push(S[i-1]+uz(P[i-1],P[i]));return {id:y.id,t:y.t,adet:y.adet,ah:y.t==='ahsap'||y.t==='basamak'&&!!y.ahsap,P,S,L:S[S.length-1],u:[an(y.n[0]),an(y.n[y.n.length-1])]};});
  const D=new Map();for(const w of W)for(const [i,u] of w.u.entries()){const p=i?w.P[w.P.length-1]:w.P[0];let q=D.get(u);if(!q)D.set(u,q={p,ah:false,yer:false,h:0});if(w.t==='ahsap'||w.ah)q.ah=true;else q.yer=true;}
  for(const q of D.values())q.h=q.ah?(q.yer?zem(...q.p)+.10:ust(q.p)):zem(...q.p);
  // üst zarf: tahta yol zeminin altına inmez, eğimi sınırı aşmaz
  const zarf=w=>{const n=w.P.length,h=w.P.map((p,i)=>i===0||i===n-1?D.get(w.u[i?1:0]).h:ust(p));for(let i=1;i<n;i++)h[i]=Math.max(h[i],h[i-1]-YOL_EGIM*(w.S[i]-w.S[i-1]));for(let i=n-2;i>=0;i--)h[i]=Math.max(h[i],h[i+1]-YOL_EGIM*(w.S[i+1]-w.S[i]));return h;};
  for(let t=0;t<5;t++)for(const w of W){if(w.t!=='ahsap')continue;const h=zarf(w),a=D.get(w.u[0]),b=D.get(w.u[1]);a.h=Math.max(a.h,h[0]);b.h=Math.max(b.h,h[h.length-1]);}
  for(const w of W){if(w.t==='ahsap')w.h=zarf(w);else if(w.t==='basamak'){const a=D.get(w.u[0]).h,b=D.get(w.u[1]).h,n=w.P.length,ust=Math.max(a,b),h=w.S.map(s=>a+(b-a)*s/(w.L||1));
      if(w.ah){/* merdiven yamaca oturur: zeminin altina inmez, hep ayni yone cikar */for(let i=1;i<n-1;i++)h[i]=Math.max(h[i],Math.min(ust,tepe(...w.P[i],.85)+.10));if(b>=a)for(let i=1;i<n-1;i++)h[i]=Math.max(h[i],h[i-1]);else for(let i=n-2;i>0;i--)h[i]=Math.max(h[i],h[i+1]);w.adet=Math.max(1,Math.round(Math.abs(b-a)/.175));}w.h=h;}else w.h=w.P.map(p=>zem(...p));}
  // yumuşatma: tahta yolda ani kırık kalmasın (zarfın üstünde kalarak)
  for(const w of W){if(w.t!=='ahsap')continue;const h=w.h;for(let t=0;t<3;t++)for(let i=1;i<h.length-1;i++)h[i]=Math.max(h[i],(h[i-1]+h[i+1])/2);}
  const o={W,D};on.set(osm,o);return o;}
// yol üstünde bir noktanın kotu (yoksa null): x,z dünya
export function geziKot(G,x,z,gen=1.15){let en=gen,h=null;for(const w of G.W){if(!w.ah)continue;for(let i=0;i<w.P.length-1;i++){const a=w.P[i],b=w.P[i+1],dx=b[0]-a[0],dz=b[1]-a[1],L=dx*dx+dz*dz||1,t=Math.min(1,Math.max(0,((x-a[0])*dx+(z-a[1])*dz)/L)),d=Math.hypot(x-a[0]-dx*t,z-a[1]-dz*t);if(d<en){en=d;h=w.h[i]+(w.h[i+1]-w.h[i])*t;}}}return h;}
export function geziYakin(G,x,z,yalnizAhsap=false){let en=1e9,o=null;for(const w of G.W){if(yalnizAhsap&&!w.ah)continue;for(let i=0;i<w.P.length-1;i++){const a=w.P[i],b=w.P[i+1],dx=b[0]-a[0],dz=b[1]-a[1],L=dx*dx+dz*dz||1,t=Math.min(1,Math.max(0,((x-a[0])*dx+(z-a[1])*dz)/L)),p=[a[0]+dx*t,a[1]+dz*t],d=uz(p,[x,z]);if(d<en){en=d;o={p,d,w,i,h:w.h[i]+(w.h[i+1]-w.h[i])*t,u:[dx/Math.sqrt(L),dz/Math.sqrt(L)]};}}}return o;}
