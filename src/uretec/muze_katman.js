// Müze girişindeki katman panosunun çizimi. Hiçbir biçim elle çizilmedi: höyüğün kesiti katman yüzeylerinden
// (varlik/arazi, src/arazi.js), tarihler evre kaydından gelir. Yüzeyler düzelirse pano da düzelir.
// Pano düzlemi: x bakanın sağına, y yukarı, metre. Müzedeki asıl grafik kopyalanmadı: yer ve boy oradan, çizim bizden.
import {cer,MK,ol} from './muze.js';
import {EK} from './esya.js';
export const KATMANLAR=['I','II','III','IV','V','VI','VIIa','VIIb','VIII','IX'];
// harfler: 4 x 6'lık birim kutuda çizgiler. Genişlik ilk sayıdır
const O=[[.8,0,3.2,0],[3.2,0,4,1],[4,1,4,5],[4,5,3.2,6],[3.2,6,.8,6],[.8,6,0,5],[0,5,0,1],[0,1,.8,0]],NK=[[1,7.2,1.35,7.2],[2.65,7.2,3,7.2]];
export const HARFLER={' ':[2.2,[]],'’':[.7,[[.5,6.3,.2,4.9]]],'–':[2.8,[[0,2.9,2.8,2.9]]],
  A:[4,[[0,0,2,6],[2,6,4,0],[.75,2.1,3.25,2.1]]],B:[4,[[0,0,0,6],[0,6,3,6],[3,6,3.7,5.3],[3.7,5.3,3.7,3.9],[3.7,3.9,3,3.2],[0,3.2,3,3.2],[3,3.2,4,2.4],[4,2.4,4,.8],[4,.8,3.2,0],[3.2,0,0,0]]],
  C:[4,[[4,5,3.2,6],[3.2,6,.8,6],[.8,6,0,5],[0,5,0,1],[0,1,.8,0],[.8,0,3.2,0],[3.2,0,4,1]]],D:[4,[[0,0,0,6],[0,6,2.8,6],[2.8,6,4,4.8],[4,4.8,4,1.2],[4,1.2,2.8,0],[2.8,0,0,0]]],
  E:[3.5,[[0,0,0,6],[0,6,3.5,6],[0,3.1,3,3.1],[0,0,3.5,0]]],F:[3.5,[[0,0,0,6],[0,6,3.5,6],[0,3.1,3,3.1]]],I:[.01,[[0,0,0,6]]],K:[4,[[0,0,0,6],[3.9,6,0,2.3],[1.2,3.45,4,0]]],L:[3.4,[[0,6,0,0],[0,0,3.4,0]]],
  M:[4.6,[[0,0,0,6],[0,6,2.3,2.2],[2.3,2.2,4.6,6],[4.6,6,4.6,0]]],N:[4,[[0,0,0,6],[0,6,4,0],[4,0,4,6]]],O:[4,O],'Ö':[4,[...O,...NK]],R:[4,[[0,0,0,6],[0,6,3.2,6],[3.2,6,4,5.2],[4,5.2,4,3.8],[4,3.8,3.2,3],[3.2,3,0,3],[2,3,4,0]]],
  S:[4,[[0,.9,.8,0],[.8,0,3.2,0],[3.2,0,4,.9],[4,.9,4,2.2],[4,2.2,3.2,3],[3.2,3,.8,3.2],[.8,3.2,0,4],[0,4,0,5.1],[0,5.1,.8,6],[.8,6,3.2,6],[3.2,6,4,5.1]]],T:[4,[[0,6,4,6],[2,6,2,0]]],V:[4,[[0,6,2,0],[2,0,4,6]]],X:[4,[[0,0,4,6],[0,6,4,0]]],Y:[4,[[0,6,2,3],[4,6,2,3],[2,3,2,0]]],
  U:[4,[[0,6,0,1],[0,1,.8,0],[.8,0,3.2,0],[3.2,0,4,1],[4,1,4,6]]],W:[6,[[0,6,1.5,0],[1.5,0,3,5],[3,5,4.5,0],[4.5,0,6,6]]],H:[4,[[0,0,0,6],[4,0,4,6],[0,3.1,4,3.1]]],'Ğ':[4,[[4,5,3.2,6],[3.2,6,.8,6],[.8,6,0,5],[0,5,0,1],[0,1,.8,0],[.8,0,3.2,0],[3.2,0,4,1],[4,1,4,2.7],[4,2.7,2.3,2.7],[1.1,7.7,1.6,7.1],[1.6,7.1,2.4,7.1],[2.4,7.1,2.9,7.7]]],'Ü':[4,[[0,6,0,1],[0,1,.8,0],[.8,0,3.2,0],[3.2,0,4,1],[4,1,4,6],...NK]],G:[4,[[4,5,3.2,6],[3.2,6,.8,6],[.8,6,0,5],[0,5,0,1],[0,1,.8,0],[.8,0,3.2,0],[3.2,0,4,1],[4,1,4,2.7],[4,2.7,2.3,2.7]]],
  a:[3,[[.3,4,2.4,4],[2.4,4,3,3.4],[3,3.4,3,0],[3,2.3,.7,2.3],[.7,2.3,0,1.7],[0,1.7,0,.6],[0,.6,.6,0],[.6,0,3,0]]],b:[3,[[0,6,0,0],[0,0,2.3,0],[2.3,0,3,.8],[3,.8,3,3.2],[3,3.2,2.3,4],[2.3,4,0,4]]],
  0:[3.8,O.map(q=>[q[0]*.95,q[1],q[2]*.95,q[3]])],1:[1.7,[[0,4.7,1.4,6],[1.4,6,1.4,0]]],2:[3.8,[[0,5,.8,6],[.8,6,3,6],[3,6,3.8,5],[3.8,5,3.8,4.1],[3.8,4.1,0,0],[0,0,3.8,0]]],
  3:[3.8,[[0,5.1,.8,6],[.8,6,3,6],[3,6,3.8,5.2],[3.8,5.2,3.8,4],[3.8,4,3,3.2],[1.2,3.2,3,3.2],[3,3.2,3.8,2.4],[3.8,2.4,3.8,.8],[3.8,.8,3,0],[3,0,.8,0],[.8,0,0,.9]]],4:[4,[[3,0,3,6],[3,6,0,1.9],[0,1.9,4,1.9]]],
  5:[3.8,[[3.6,6,.3,6],[.3,6,.1,3.5],[.1,3.5,3,3.6],[3,3.6,3.8,2.8],[3.8,2.8,3.8,.9],[3.8,.9,3,0],[3,0,.8,0],[.8,0,0,.8]]],6:[3.8,[[3.3,6,1.3,6],[1.3,6,0,4.5],[0,4.5,0,.9],[0,.9,.8,0],[.8,0,3,0],[3,0,3.8,.9],[3.8,.9,3.8,2.6],[3.8,2.6,3,3.5],[3,3.5,0,3.5]]],
  7:[3.8,[[0,6,3.8,6],[3.8,6,1.3,0]]],8:[3.8,[[.8,3.2,0,4],[0,4,0,5.2],[0,5.2,.8,6],[.8,6,3,6],[3,6,3.8,5.2],[3.8,5.2,3.8,4],[3.8,4,3,3.2],[3,3.2,.8,3.2],[.8,3.2,0,2.4],[0,2.4,0,.8],[0,.8,.8,0],[.8,0,3,0],[3,0,3.8,.8],[3.8,.8,3.8,2.4],[3.8,2.4,3,3.2]]],
  9:[3.8,[[.5,0,2.5,0],[2.5,0,3.8,1.5],[3.8,1.5,3.8,5.1],[3.8,5.1,3,6],[3,6,.8,6],[.8,6,0,5.1],[0,5.1,0,3.4],[0,3.4,.8,2.5],[.8,2.5,3.8,2.5]]]};
// metni dörtgenlere çevirir. boy: büyük harfin yüksekliği, kl: çizgi kalınlığı / boy, hz: 0 sol, .5 orta, 1 sağ. Dönüş: [[p,p,p,p] saat yönünün tersine]
export function yaziYuz(metin,x,y,boy,{kl=.13,hz=0,ara=1.25}={}){const s=boy/6,w=kl*boy,H=[...metin].map(c=>HARFLER[c]||HARFLER[' ']);let g=-ara;for(const h of H)g+=h[0]+ara;
  let a=x-g*s*hz;const L=[];for(const [gen,C] of H){for(const [x0,y0,x1,y1] of C){const X0=a+x0*s,Y0=y+w/2+y0*(boy-w)/6,X1=a+x1*s,Y1=y+w/2+y1*(boy-w)/6,u=Math.hypot(X1-X0,Y1-Y0)||1,dx=(X1-X0)/u*w/2,dy=(Y1-Y0)/u*w/2,e=.84;L.push([[X0-dx*e+dy,Y0-dy*e-dx],[X1+dx*e+dy,Y1+dy*e-dx],[X1+dx*e-dy,Y1+dy*e+dx],[X0-dx*e-dy,Y0-dy*e+dx]]);}a+=(gen+ara)*s;}
  L.en=g*s;return L;}
const ort=a=>{const s=[...a].sort((p,q)=>p-q);return s[s.length>>1];};
// yuzey(t): çizgi üstündeki t (0-1) noktasında katman yüzeylerinin kotu [doğal, I ... IX]. K: {x0,x1,y0,kot0,abarti,n,bosluk,ince,kisa,boy}
export function kesitCiz(yuzey,K){const {x0,x1,y0,kot0,n,bosluk:g,boy}=K,N=Math.max(240,n*3),m=KATMANLAR.length+1,Y=[];
  for(let i=0;i<=N;i++){const q=yuzey(i/N);for(let k=m-2;k>=0;k--)q[k]=Math.min(q[k],q[k+1]);Y.push(q);}
  // evlerin küçük çukurları ayıklanır, sur ve teras basamakları kalır: ortanca süzgeç, sonra hafif yumuşatma
  const r=Math.round(2.6/boy*N),r2=Math.max(1,Math.round(1.1/boy*N)),S=[];for(let i=0;i<=N;i++){const q=[];for(let k=0;k<m;k++){const p=[];for(let j=-r;j<=r;j++)p.push(Y[Math.min(N,Math.max(0,i+j))][k]);q.push(ort(p));}S.push(q);}
  const Z=[];for(let i=0;i<=n;i++){const c=i/n*N,q=[];for(let k=0;k<m;k++){let s=0,w=0;for(let j=-r2*2;j<=r2*2;j++){const f=Math.exp(-j*j/(2*r2*r2));s+=f*S[Math.min(N,Math.max(0,Math.round(c)+j))][k];w+=f;}q.push(s/w);}for(let k=m-2;k>=0;k--)q[k]=Math.min(q[k],q[k+1]);Z.push(q);}
  let ust=-1e9;for(const q of Z)ust=Math.max(ust,q[m-1]);const ox=(x1-x0)/boy,oy=ox*K.abarti,X=i=>x0+(x1-x0)*i/n,T=Z.map(q=>q.map(h=>y0+(h-kot0)*oy)),dx=(x1-x0)/n;
  // dik kalınlığı sac levhaya yetmeyen yer çizilmez, boşluğunu üstündeki katman doldurur. Kısa kırpıntılar da öyle
  const eg=(i,k)=>{const a=Math.max(0,i-1),b=Math.min(n,i+1);return (T[b][k]-T[a][k])/((b-a)*dx);},var_=[];
  for(let k=1;k<m;k++){const v=[];for(let i=0;i<=n;i++){const t=T[i][k]-T[i][k-1],e=(eg(i,k)+eg(i,k-1))/2;v.push(t/Math.hypot(1,e)>g+K.ince);}
    for(let i=0;i<=n;){let j=i;while(j<=n&&v[j]===v[i])j++;if(v[i]&&j-i<K.kisa&&!(i===0||j>n)||v[i]&&j-i<3)for(let q=i;q<j;q++)v[q]=false;i=j;}
    for(let i=0;i<=n;i++)if(!v[i])T[i][k]=T[i][k-1];var_[k]=v;}
  const pay=(i,k)=>g/2*Math.min(3.6,Math.hypot(1,eg(i,k))),levha=[{k:0,P:T.map((q,i)=>({i,x:X(i),u:q[0]-pay(i,0),a:y0})),uc0:null,uc1:null}];
  for(let k=1;k<m;k++){let P=[];const v=var_[k],kapat=()=>{if(P.length){const s0=P[0].i,s1=P[P.length-1].i;levha.push({k,P,uc0:s0>0?[X(s0)-dx*.8,T[s0-1][k]*.8+T[s0][k-1]*.2]:null,uc1:s1<n?[X(s1)+dx*.8,T[s1+1][k]*.8+T[s1][k-1]*.2]:null});}P=[];};
    for(let i=0;i<=n;i++){if(!v[i]){kapat();continue;}const son=T[i][m-1]-T[i][k]<1e-6;P.push({i,x:X(i),u:T[i][k]-(son?0:pay(i,k)),a:T[i][k-1]+pay(i,k-1)});}kapat();}
  return {levha,oy,ox,ust:T.map(q=>q[m-1]),T,X,n};}
// rumuzun yeri: katmanın, harfin kenarlara değmeden sığdığı yer. tercih (0-1): o bölgeye yakın olan seçilir
export function rumuzYeri(C,k,en,boy,tercih){let iyi=null;const W=C.X(C.n)-C.X(0);for(const l of C.levha){if(l.k!==k)continue;const L=l.P,b0=L[0].x,b1=L[L.length-1].x,al=x=>{const i=Math.max(0,L.findIndex(q=>q.x>=x-1e-6)),q=L[i],o=L[Math.max(0,i-1)],t=q.x>o.x?(x-o.x)/(q.x-o.x):0;return [o.u+(q.u-o.u)*t,o.a+(q.a-o.a)*t];};
    for(let x=b0+en/2+.03;x<=b1-en/2-.03;x+=.02){let u=1e9,a=-1e9;for(let j=0;j<=6;j++){const q=al(x-en/2-.012+(en+.024)*j/6);u=Math.min(u,q[0]);a=Math.max(a,q[1]);}for(const q of L)if(Math.abs(q.x-x)<en/2+.012){u=Math.min(u,q.u);a=Math.max(a,q.a);}const pay=u-a-boy,s=Math.min(pay,.10)*5-Math.abs((x-C.X(0))/W-tercih);if(pay>.03&&(!iyi||s>iyi.s))iyi={s,x,y:(u+a)/2-boy/2};}}return iyi;}
const TERCIH=[.45,.42,.42,.40,.42,.66,.86,.6,.86,.88],BEYAZ=22,SIYAH=3,harfRengi=k=>[2,4,5,8,10].includes(k)?SIYAH:BEYAZ;
export const MuzeKatman={
  muze_katman(e){const c=cer(this,e),{d,m,b,p,n,gz,Y,cz}=c,D=e.duzlem,K=e.kesit,Q=e.karot,B=e.baslik,P=(x,y,z)=>[D.u-x,D.v+z,D.h+y],ON=[0,1,0],dz=(F,z,dk,o)=>d(P(...F[0],z),P(...F[1],z),P(...F[2],z),P(...F[3],z),ON,dk,o),yan=(A,E,z0,z1,nx,ny,dk,o)=>d(P(...A,z0),P(...E,z0),P(...E,z1),P(...A,z1),[-nx,0,ny],dk,o);
    const x0=K.x0,x1=x0+ol(e,'en',3.7),y0=K.y0,[a,z]=K.hat,yuk=ol(e,'yukseklik',4.2),h=yuk/KATMANLAR.length,kx0=Q.x0,kx1=kx0+Q.en,
      C=kesitCiz(t=>this.kesitY(a[0]+(z[0]-a[0])*t,a[1]+(z[1]-a[1])*t),{x0,x1,y0,kot0:K.kot0,abarti:ol(e,'abarti',10),n:gz?K.n:30,bosluk:K.bosluk,ince:K.ince,kisa:gz?K.kisa:2,boy:Math.hypot(z[0]-a[0],z[1]-a[1])}),zo=.046,za=.012,R=k=>({ton:11+k}),nn=C.n;
    const levha=(L,k)=>{for(let i=0;i<L.length-1;i++){const q=L[i],w=L[i+1];dz([[q.x,q.a],[w.x,w.a],[w.x,w.u],[q.x,q.u]],zo,MK.BOYA,R(k));if(!gz)continue;for(const [f,y] of[['u',1],['a',-1]]){const s=(w[f]-q[f])/(w.x-q.x||1e-6),l=Math.hypot(1,s);if(Math.abs(w[f]-q[f])+Math.abs(w.x-q.x)>1e-4)yan([q.x,q[f]],[w.x,w[f]],za,zo,-s/l*y,y/l,MK.BOYA,{...R(k),ao0:.35,ao1:.8});}}if(gz)for(const [q,y] of[[L[0],-1],[L[L.length-1],1]])if(q.u-q.a>.004)yan([q.x,q.a],[q.x,q.u],za,zo,y,0,MK.BOYA,{...R(k),ao0:.35,ao1:.8});};
    b('levha');for(const l of C.levha){const L=[...l.P];if(l.uc0)L.unshift({x:l.uc0[0],u:l.uc0[1],a:l.uc0[1]});if(l.uc1)L.push({x:l.uc1[0],u:l.uc1[1],a:l.uc1[1]});const o=L[L.length>>1];m(...P(o.x,o.a,0),.9);levha(L,l.k);}
    if(e.parca.levha.g!=='KANITLI')cz(D.u-x1,D.u-x0,D.v,D.v+zo,D.h+y0,D.h+Math.max(...C.ust));
    const RZ=[];if(gz)KATMANLAR.forEach((ad,i)=>{for(const by of[.19,.165,.14,.12]){const y=rumuzYeri(C,i+1,yaziYuz(ad,0,0,by).en+by*.14,by,TERCIH[i]);if(y){RZ.push(i);m(...P(y.x,y.y,0),.95);for(const f of yaziYuz(ad,y.x,y.y,by,{hz:.5,kl:.14}))dz(f,zo+.007,MK.BOYA,{ton:harfRengi(i+1)});return;}}
      /* sığmayan rumuz, katmanın açıkta kaldığı yerin üstüne ince bir çizgiyle yazılır */let k=null;for(const l of C.levha)if(l.k===i+1)for(const q of l.P)if(C.ust[q.i]-q.u<.02&&(!k||q.u-q.a>k.u-k.a))k=q;if(!k)return;m(...P(k.x,k.u,0),.95);dz([[k.x-.006,k.u-.035],[k.x+.006,k.u-.035],[k.x+.006,k.u+.10],[k.x-.006,k.u+.10]],zo+.007,MK.BOYA,{ton:BEYAZ});for(const f of yaziYuz(ad,k.x,k.u+.125,.13,{hz:.5,kl:.14}))dz(f,.014,MK.BOYA,{ton:BEYAZ});});
    b('karot');m(...P(kx0,y0,0),.92);KATMANLAR.forEach((ad,i)=>{const s=K.bosluk/2,q0=y0+i*h+s,q1=y0+(i+1)*h-s,L=[{x:kx0,u:q1,a:q0},{x:kx1,u:q1,a:q0}];levha(L,i+1);if(gz)for(const f of yaziYuz(ad,(kx0+kx1)/2,(q0+q1)/2-Q.boy/2,Q.boy,{hz:.5,kl:.14}))dz(f,zo+.007,MK.BOYA,{ton:harfRengi(i+1)});});cz(D.u-kx1,D.u-kx0,D.v,D.v+zo,D.h+y0,D.h+y0+yuk);
    if(gz)Q.tarih.forEach((t,i)=>{if(t)for(const f of yaziYuz(t,kx1+.06,y0+i*h-Q.yazi*(i===0?0:i===10?1:.5),Q.yazi,{kl:.18,ara:1.45}))dz(f,.012,MK.BOYA,{ton:BEYAZ});});
    // başlık: duvara takılmış kalın sac harfler; yön yazıları kayanın üstünde
    b('harf');m(...P(x0,B.y,0),.95);cz(D.u-x0-3.0,D.u-x0,D.v,D.v+.03,D.h+B.y-.25,D.h+B.y+B.boy);if(!gz)return;
    for(const f of yaziYuz(B.tr,x0,B.y,B.boy,{kl:.19,ara:1.5})){dz(f,.026,MK.BOYA,{ton:BEYAZ});for(let j=0;j<4;j++){const A=f[j],E=f[(j+1)%4],l=Math.hypot(E[0]-A[0],E[1]-A[1])||1;yan(A,E,0,.026,(E[1]-A[1])/l,-(E[0]-A[0])/l,MK.BOYA,{ton:BEYAZ,ao0:.4});}}
    for(const f of yaziYuz(B.en,x0,B.y-B.boy2*1.95,B.boy2,{kl:.17,ara:1.5}))dz(f,.014,MK.BOYA,{ton:BEYAZ});
    for(const [t,x,hz_] of[[B.bati,x0+.08,0],[B.dogu,x1-.08,1]])for(const f of yaziYuz(t,x,y0+.075,.065,{hz:hz_,kl:.14}))dz(f,zo+.007,MK.BOYA,{ton:SIYAH});
    for(const [t,y,by] of[[B.kaya,B.kaya_yer[1],.085],[B.kaya_en,B.kaya_yer[1]-.125,.06]])for(const f of yaziYuz(t,x0+(x1-x0)*B.kaya_yer[0],y,by,{hz:.5,kl:.14}))dz(f,zo+.007,MK.BOYA,{ton:SIYAH});
    // temas gölgesi: aynı kalıp izli beton, levhaların dibinde ve aralarında koyulaşır. Deseni duvarınkiyle hizalı (muze.js, duv)
    b('levha');const g=this.kayitBul('B.muze.giris'),s0=g.sacak-4.8,s1=g.nis[0][0],sg=(s1-s0)/Math.ceil((s1-s0)/3),N_=n(0,1,0),kv=(x,y,z,ao)=>{const u=D.u-x,q=p(...P(x,y,z)),i=s0+sg*Math.floor((u-s0)/sg);return Y.k(...q,...N_,2*i+sg-u,D.h+y,MK.KALIP,0,ao);},kd=(F,z)=>Y.u4(...F.map(([x,y,ao])=>kv(x,y,z,ao)));m(...P(x0,y0,0),.06);
    for(let i=0;i<nn;i++){const A=C.X(i),E=C.X(i+1),t0=C.ust[i],t1=C.ust[i+1],w=q=>Math.min(.24,.075*Math.hypot(1,(t1-t0)/(E-A)))*(q?1:1);kd([[A,y0+.004,.2],[E,y0+.004,.2],[E,Math.max(y0+.004,t1-.012),.2],[A,Math.max(y0+.004,t0-.012),.2]],.005);kd([[A,t0-.014,.42],[E,t1-.014,.42],[E,t1+w(),1],[A,t0+w(),1]],.004);kd([[A,y0-.12,1],[E,y0-.12,1],[E,y0+.006,.30],[A,y0+.006,.30]],.004);}
    const cer_=(a0,a1,t0,t1,ust,alt)=>{const o=.07;kd([[a0-o,y0,1],[a0+.004,y0,.42],[a0+.004,t0,.42],[a0-o,t0,1]],.0045);kd([[a1-.004,y0,.42],[a1+o,y0,1],[a1+o,t1,1],[a1-.004,t1,.42]],.0045);if(alt)kd([[a0,y0-.12,1],[a1,y0-.12,1],[a1,y0+.004,.30],[a0,y0+.004,.30]],.004);if(ust)kd([[a0,t0-.004,.42],[a1,t0-.004,.42],[a1,t0+o,1],[a0,t0+o,1]],.004);kd([[a0-o,y0-.12,1],[a0,y0-.12,1],[a0,y0,.42],[a0-o,y0,1]],.0045);kd([[a1,y0-.12,1],[a1+o,y0-.12,1],[a1+o,y0,1],[a1,y0,.42]],.0045);};
    cer_(x0,x1,C.ust[0],C.ust[nn],0,0);cer_(kx0,kx1,y0+yuk,y0+yuk,1,1);kd([[kx0+.004,y0+.004,.2],[kx1-.004,y0+.004,.2],[kx1-.004,y0+yuk-.004,.2],[kx0+.004,y0+yuk-.004,.2]],.005);}
};
