# Insan modelleri: yakindan bakilacak incelikte (hayali figurler, bu projede yapildi).
# Isaretli uzaklik alani, yuzde ve ellerde sik izgara, uc ayrinti duzeyi, koseye islenmis golge.
# Kullanim: python insan_uret.py <proje_kok> <node_modules> [ad,ad]
import sys,os,subprocess,tempfile,json,time
import numpy as np
from skimage.measure import marching_cubes
from scipy.ndimage import map_coordinates,distance_transform_edt
KOK,NM=sys.argv[1:3];C=os.path.join(KOK,'varlik','canli');os.makedirs(C,exist_ok=True)
F=np.float32;V=lambda *a:np.array(a,F);HEDEF=(11000,2600,640)
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
_R=np.random.default_rng(7).random((32,32,32)).astype(F)
def gur(P,f,k=0): # deger gurultusu, 0..1
    q=(P*np.array(f,F)+k*7.31).reshape(-1,3).T;return map_coordinates(_R,q,order=1,mode='grid-wrap').reshape(P.shape[:-1])
# --- parcalar: (f, alt, ust)
def kap(a,b,r1,r2=None):
    r2=r1 if r2 is None else r2;a,b=V(*a),V(*b);ba=b-a;bb=ba@ba;R=max(r1,r2)
    def f(P):pa=P-a;h=np.clip((pa@ba)/bb,0,1);return np.linalg.norm(pa-h[...,None]*ba,axis=-1)-(r1+(r2-r1)*h)
    return f,np.minimum(a,b)-R,np.maximum(a,b)+R
def el(c,r,don=None):
    c,r=V(*c),V(*r);R=None
    if don:
        a,e=don;co,si=np.cos(a),np.sin(a);R=np.eye(3,dtype=F);i,j={'x':(1,2),'y':(2,0),'z':(0,1)}[e];R[i,i]=co;R[j,j]=co;R[i,j]=si;R[j,i]=-si
    def f(P):
        q=P-c
        if R is not None:q=q@R.T
        k0=np.linalg.norm(q/r,axis=-1);k1=np.linalg.norm(q/(r*r),axis=-1);return k0*(k0-1)/np.maximum(k1,1e-6)
    b=r if R is None else V(*[r.max()]*3);return f,c-b,c+b
def koni(ys,rx,rz,cz=0,cx=0,kat=None): # yukseklige gore elips kesit; kat(t,y,u): yaricap carpani eki
    cz=cz if np.ndim(cz) else [cz]*len(ys);cx=cx if np.ndim(cx) else [cx]*len(ys);R=max(max(rx),max(rz))*1.12
    def f(P):
        y=P[...,1];X=P[...,0]-np.interp(y,ys,cx);Z=P[...,2]-np.interp(y,ys,cz);a=np.interp(y,ys,rx);b=np.interp(y,ys,rz);g=1.
        if kat:g=1+kat(np.arctan2(Z,X),y,np.clip((ys[-1]-y)/(ys[-1]-ys[0]),0,1))
        d=(np.sqrt((X/a)**2+(Z/b)**2)-g)*np.minimum(a,b);return np.maximum(d,np.maximum(ys[0]-y,y-ys[-1])).astype(F)
    return f,V(min(cx)-R,ys[0],min(cz)-R),V(max(cx)+R,ys[-1],max(cz)+R)
def kutu(*L):return np.min([l[1] for l in L],0),np.max([l[2] for l in L],0)
def smin(a,b,k):h=np.clip(.5+.5*(a-b)/k,0,1);return a+(b-a)*h-k*h*(1-h)
def birlik(L,k): # yumusak birlesim, tek parca olarak
    def f(P):
        d=L[0][0](P)
        for l in L[1:]:d=smin(d,l[0](P),k)
        return d
    return (f,)+kutu(*L)
def sis(p,r,yk=None,alt=None): # sisir: r metre; yk: ek kabartma f(P); alt: alt sinir y
    def f(P):
        d=p[0](P)-r
        if yk:d=d-yk(P)
        if alt is not None:d=np.maximum(d,alt-P[...,1])
        return d
    a=p[1]-r-.01;b=p[2]+r+.01
    if alt is not None:a=a.copy();a[1]=max(a[1],alt)
    return f,a,b
def kes(p,*c): # p eksi c'ler (keskin)
    def f(P):
        d=p[0](P)
        for q in c:d=np.maximum(d,-q[0](P))
        return d
    return f,p[1],p[2]
def ve(p,g): # p ile g(P)<0 kesisimi
    return (lambda P:np.maximum(p[0](P),g(P))),p[1],p[2]
def bant(p,y0,y1,k): # p yuzeyinin y0..y1 kusagi, k metre disarida
    return (lambda P:np.maximum(p[0](P)-k,np.abs(P[...,1]-(y0+y1)/2)-(y1-y0)/2)),V(p[1][0]-k,y0,p[1][2]-k),V(p[2][0]+k,y1,p[2][2]+k)
def eksen(sik,seyrek,a,b,ic): # ic: sik araliklar
    x=a;L=[a]
    while x<b:x+=sik if any(p<=x<q for p,q in ic) else seyrek;L.append(x)
    return np.array(L,F)
class S:
    def __init__(s,x=.47,ust=1.77,z0=-.42,z1=.42,ek=()):
        s.ax=[eksen(.0034,.0068,-x,x,((-.288,-.205),(-.104,.104),(.205,.288))),eksen(.0034,.0068,-.022,ust,((.725,.90),(1.44,1.742))+tuple(ek)),eksen(.0034,.0068,z0,z1,((-.115,.128),))]
        s.D=np.ones([len(a) for a in s.ax],F);s.L=[]
    def _dil(s,lo,hi,m):return tuple(slice(max(0,int(np.searchsorted(a,l-m))-1),int(np.searchsorted(a,h+m))+2) for a,l,h in zip(s.ax,lo,hi))
    def ek(s,p,m=0,k=.02,kemik=0,onc=0.):
        d_=s._dil(p[1],p[2],.012+k);P=np.stack(np.meshgrid(*[a[q] for a,q in zip(s.ax,d_)],indexing='ij'),-1);d=p[0](P);D=s.D[d_];s.D[d_]=np.minimum(D,d) if k<=0 else smin(D,d,k);s.L.append((p,m,k,kemik,onc));return s
    def cikar(s,p,k=.01):
        d_=s._dil(p[1],p[2],.012+k);P=np.stack(np.meshgrid(*[a[q] for a,q in zip(s.ax,d_)],indexing='ij'),-1);d=-p[0](P);D=s.D[d_];s.D[d_]=-smin(-D,-d,k);return s
    def bitir(s,ad,kemikci):
        t0=time.time();D=s.D;v,f,_,_=marching_cubes(D,0);ix=v.copy();v=np.stack([np.interp(ix[:,i],np.arange(len(s.ax[i])),s.ax[i]) for i in range(3)],1).astype(F)
        q=np.cross(v[f[:,1]]-v[f[:,0]],v[f[:,2]]-v[f[:,0]]);n=[]
        for i in range(3):e=np.eye(3)[i];A,B=np.clip(ix+e,0,np.array(D.shape)-1),np.clip(ix-e,0,np.array(D.shape)-1);n.append((map_coordinates(D,A.T,order=1)-map_coordinates(D,B.T,order=1))/(np.interp(A[:,i],np.arange(len(s.ax[i])),s.ax[i])-np.interp(B[:,i],np.arange(len(s.ax[i])),s.ax[i])))
        n=np.stack(n,1);n/=np.linalg.norm(n,axis=1,keepdims=True)+1e-9
        if (q*n[f[:,0]]).sum()<0:f=f[:,::-1]
        M=np.full((len(v),len(s.L)),.5,F)
        for j,(p,m,k,kb,onc) in enumerate(s.L):w=np.all((v>p[1]-.03)&(v<p[2]+.03),1);M[w,j]=p[0](v[w])+onc
        e=M.argmin(1);T=np.array([l[1] for l in s.L]);mat=T[e].astype(F);kmk=np.array([l[3] for l in s.L])[e]
        en=lambda w:M[:,w].min(1) if w.any() else np.full(len(v),.5,F)
        sa,gi,te,es=en(T==3),en((T==1)|(T==2)),en(T==0),en(T>=4);d_=lambda a,b:np.clip((a-b)/.012,-1,1)
        # golge: yuzeyden disari dogru bos yer var mi (duzgun izgarada gercek uzaklik)
        h=.009;g=[np.arange(a[0]-.12,a[-1]+.12,h) for a in s.ax];I=np.stack(np.meshgrid(*[np.interp(q,a,np.arange(len(a)),left=0,right=len(a)-1) for q,a in zip(g,s.ax)],indexing='ij'),-1);ic=map_coordinates(D,I.reshape(-1,3).T,order=1).reshape(I.shape[:-1])<0;U=distance_transform_edt(~ic)*h;o=np.zeros(len(v),F)
        for r,w in((.018,.30),(.04,.30),(.08,.25),(.15,.15)):P=((v+n*r)-V(*[q[0] for q in g]))/h;o+=w*np.clip(1-map_coordinates(U,P.T,order=1,mode='nearest')/r,0,1)
        ao=np.clip(1-1.15*o,.12,1)
        ka,kb,w=kemikci(v,kmk);out=[];ek_=np.stack([d_(np.minimum(np.minimum(te,gi),es),sa),d_(te,gi),ao,d_(np.minimum(np.minimum(te,gi),sa),es),d_(en(T==1),en(T==2))],1)
        for L,hd in enumerate(HEDEF):
            J=sad(ix*F(.0034),v,n,f,hd,mat,L);u,iv=np.unique(J,return_inverse=True);iv=iv.reshape(-1,3);yz(f'{C}/{ad}_{L}.bin',v[u],n[u],np.stack([mat[u],ka[u],kb[u],w[u]*255],1),ek_[u],iv);out.append(len(iv))
        yp=[int(((np.isin(kmk[q],(4,5))).any(1)&(~np.isin(kmk[q],(2,3,4,5))).any(1)).sum()) for q in(f,)][0] # el govdeye yapismis mi
        print(ad,'YAPISIK %d'%yp if yp else '',D.shape,len(f),'->',out,'boy',v.max(0).round(3),'%.0f sn'%(time.time()-t0),flush=True);return {'ad':ad,'ucgen':out,'boy':round(float(v[:,1].max()),4)}
def sad(ix,v,n,I,h,mat,L): # yakin duzeyde izgara uzayinda sadelestir: yuz ve el ayrintiyi korusun
    d=tempfile.mkdtemp();(ix if L==0 else ix*F(.35)+v*F(.65)).astype(F).tofile(d+'/p');I.astype(np.uint32).tofile(d+'/i');np.hstack([n*F(.25),np.eye(6,dtype=F)[np.minimum(mat.astype(int),5)][:,:5]]).astype(F).tofile(d+'/a')
    open(d+'/s.mjs','w').write(f"import fs from 'node:fs';import {{MeshoptSimplifier as M}} from '{NM}/meshoptimizer/index.js';await M.ready;const b=x=>{{const q=fs.readFileSync(x);return q.buffer.slice(q.byteOffset,q.byteOffset+q.byteLength);}};const p=new Float32Array(b('{d}/p')),i=new Uint32Array(b('{d}/i')),a=new Float32Array(b('{d}/a'));const [r]=M.simplifyWithAttributes(i,p,3,a,8,[.12,.12,.12,.02,.02,.02,.02,.02],null,{h*3},.05,[]);fs.writeFileSync('{d}/o',Buffer.from(r.buffer,r.byteOffset,r.byteLength));")
    subprocess.run(['node',d+'/s.mjs'],check=True);return np.fromfile(d+'/o',np.uint32).reshape(-1,3).astype(np.int64)
def yz(p,v,n,a,e,I): # kose: Int16 yer (1/8192 m) + bos, Int8 normal + (ikinci bez), Uint8 (malzeme, kemik a, kemik b, agirlik), Int8 (sac, giysi, golge, esya)
    N=len(v)
    with open(p,'wb') as f:f.write(np.array([N,I.size],np.uint32).tobytes());f.write(np.hstack([(v*8192).round(),np.zeros((N,1))]).astype(np.int16).tobytes());f.write(np.hstack([np.clip(n*127,-127,127).round(),(e[:,4:5]*127).round()]).astype(np.int8).tobytes());f.write(np.clip(a.round(),0,255).astype(np.uint8).tobytes());f.write(np.clip(e[:,:4]*127,-127,127).round().astype(np.int8).tobytes());f.write(I.astype(np.uint16).tobytes())
# malzeme: 0 ten, 1 giysi, 2 ikinci bez/kusak, 3 sac, 4 deri, 5 esya
# kemik: 0 govde, 1 bas, 2/3 ust kol sol/sag, 4/5 on kol, 6/7 uyluk, 8/9 baldir, 20 etek, 21 orgu, 22 bas ortusu ; sol = +x
def insan_kemik(etek):
    def f(v,k):
        a=k.astype(F).copy();b=a.copy();w=np.zeros(len(v),F);x,y=v[:,0],v[:,1]
        for u,o in((2,4),(3,5)):
            m=k==u;b[m]=0;w[m]=1-ss(1.40,1.30,y[m]);m=k==o;b[m]=u;w[m]=1-ss(1.13,1.05,y[m])
        for u,l in((6,8),(7,9)):
            m=k==u;b[m]=0;w[m]=1-ss(.95,.84,y[m]);m=k==l;b[m]=u;w[m]=1-ss(.53,.45,y[m])
        m=k==20;a[m]=np.where(x[m]>0,6,7);b[m]=0;w[m]=1-ss(.92,.45,y[m])*np.clip(.35+np.abs(x[m])*3.2,.35,.95)*etek
        m=k==21;a[m]=1;b[m]=0;w[m]=1-ss(1.24,1.47,y[m])
        m=k==1;b[m]=0;w[m]=1-ss(1.40,1.50,y[m])
        m=k==22;a[m]=1;b[m]=0;w[m]=1-ss(1.37,1.52,y[m])
        a[a>=20]=0;return a,b,w
    return f
IKI=((1,0),(-1,1))
# --- govde (ten)
def govde(c):
    e=c=='e'
    if e:G=[el((0,1.235,-.008),(.158,.180,.106)),el((0,1.06,.006),(.134,.140,.098)),el((0,.945,-.004),(.148,.095,.106)),el((.070,1.292,.066),(.072,.048,.034)),el((-.070,1.292,.066),(.072,.048,.034)),el((.112,1.20,-.020),(.052,.130,.078)),el((-.112,1.20,-.020),(.052,.130,.078)),kap((0,1.462,-.030),(.135,1.402,-.020),.040,.036),kap((0,1.462,-.030),(-.135,1.402,-.020),.040,.036)]
    else:G=[el((0,1.245,-.008),(.130,.165,.092)),el((0,1.075,.0),(.106,.130,.083)),el((0,.940,-.006),(.148,.108,.106)),el((.060,1.262,.062),(.054,.050,.046)),el((-.060,1.262,.062),(.054,.050,.046)),el((.066,.905,-.055),(.074,.080,.066)),el((-.066,.905,-.055),(.074,.080,.066)),kap((0,1.455,-.028),(.112,1.395,-.018),.034,.032),kap((0,1.455,-.028),(-.112,1.395,-.018),.034,.032)]
    return birlik(G,.035)
def boyun(s,c):
    e=c=='e';s.ek(kap((0,1.40,-.022),(0,1.530,-.006),.054 if e else .044,.050 if e else .041),0,.03,1)
    for x,_ in IKI:s.ek(kap((x*.046,1.548,-.016),(x*.012,1.418,.030),.0095 if e else .0075,.0075),0,.022,1)
    if e:s.ek(el((0,1.468,.040),(.009,.011,.010)),0,.014,1)
def kafa(s,c,yasli=False):
    e=c=='e';g=1. if e else .885
    s.ek(el((0,1.629,-.018),(.0745*(1 if e else .985),.0725,.092)),0,.02,1).ek(el((0,1.590,.020),(.064*g,.088,.068)),0,.03,1).ek(el((0,1.548,.046),(.043*g,.045,.043)),0,.022,1)
    for x,_ in IKI:
        s.ek(kap((x*.053*g,1.547,-.004),(x*.031*g,1.499,.050),.021 if e else .0165,.0175 if e else .0135),0,.024,1).ek(el((x*.044,1.568,.055),(.020,.014,.021)) if e else el((x*.0415,1.563,.055),(.021,.019,.021)),0,.022,1).ek(kap((x*.046,1.6085,.063),(x*.014,1.6070,.083),.0085 if e else .0052,.0078 if e else .0050),0,.014,1)
    for x,_ in IKI:s.ek(el((x*.034,1.534,.044),(.026,.032,.030)) if e else el((x*.027,1.537,.044),(.025,.029,.028)),0,.030,1)
    if not e:s.ek(el((0,1.510,.050),(.031,.024,.027)),0,.026,1)
    s.ek(el((0,1.4915,.068),(.024 if e else .0180,.016,.018 if e else .0165)),0,.018,1)
    for x,_ in IKI:s.cikar(el((x*.031,1.5905,.099),(.0180,.0110,.0205)),.013)
    for x,_ in IKI:s.ek(el((x*.031,1.5905,.0722),(.0128,.0120,.0125)),0,.003,1).ek(el((x*.031,1.5990,.0728),(.0145,.0072,.0132)),0,.004,1).ek(el((x*.031,1.5815,.0718),(.0140,.0058,.0118)),0,.005,1)
    z=0 if e else -.002;s.ek(kap((0,1.602,.0815),(0,1.565,.1005+z),.0074 if e else .0062,.0102 if e else .0082),0,.012,1).ek(el((0,1.5575,.1045+z),(.0116 if e else .0098,.0092,.0108)),0,.008,1)
    for x,_ in IKI:s.ek(el((x*(.0118 if e else .0100),1.5535,.0932+z),(.0070,.0064,.0095)),0,.006,1).cikar(el((x*.0062,1.5462,.0995+z),(.0036,.0034,.0055)),.0025)
    d=1. if e else 1.12;s.ek(el((0,1.5288,.0868),(.0205,.0048*d,.0082)),0,.009,1).ek(el((0,1.5195,.0850),(.0172,.0054*d,.0080)),0,.009,1).cikar(kap((-.0215,1.5244,.0955),(.0215,1.5244,.0955),.0020),.004).cikar(el((0,1.5080,.0930),(.015,.0050,.0070)),.012)
    if yasli:
        for x,_ in IKI:s.cikar(kap((x*.019,1.556,.0945),(x*.031,1.526,.0800),.0030,.0022),.006).cikar(el((x*.052,1.537,.068),(.012,.017,.010)),.020)
    for x,_ in IKI:s.ek(el((x*.0775,1.5845,-.010),(.0075,.0300,.0185),(.18,'x')),0,.006,1).cikar(el((x*.0862,1.5870,-.005),(.0052,.0170,.0098)),.004)
DIS=0. # kolun govdeden uzakligi: genis giyside el kumasa yapismasin
def ustkol(x,c):
    e=c=='e';om=.186 if e else .158;q=1. if e else .86;return birlik([kap((x*om,1.360,-.012),(x*(om+.050),1.115,-.022),.041*q,.0345*q),el((x*(om+.022),1.262,.004),(.034*q,.075,.037*q)),el((x*(om+.027),1.232,-.034),(.032*q,.080,.030*q)),el((x*(om+.002),1.360,-.013),(.046*q,.060,.050*q))],.03)
def onkol(x,c):
    e=c=='e';om=.186 if e else .158;q=1. if e else .86;D=V(x*(om+.050),1.115,-.022);return birlik([kap(D,(x*(om+.058+DIS),.885,.045),.0355*q,.0225*q),el((x*(om+.052+DIS*.3),1.052,-.002),(.040*q,.072,.037*q),(-.28,'x')),el(D+V(0,-.004,-.012),(.026*q,.028,.026*q))],.022)
def kol(s,c,IKI=IKI): # kollar ve eller
    e=c=='e';om=.186 if e else .158;q=1. if e else .86;d=V(.034,-.956,.282)
    for x,i in IKI:
        B=V(x*(om+.058+DIS),.885,.045);s.ek(ustkol(x,c),0,.035,2+i).ek(onkol(x,c),0,.02,4+i)
        # el: avuc ic yana bakar, parmaklar yari kapali
        dx=V(x*d[0],d[1],d[2]);on=V(0,.282,.956);A=B+dx*.050;s.ek(el(A,(.0140*q,.048,.036*q),(-.29,'x')),0,.016,4+i).ek(kap(B-dx*.004,B+dx*.030,.0205*q,.0190*q),0,.014,4+i)
        for j,l in enumerate((.036,.040,.038,.031)):
            k0=B+dx*(.086-.003*abs(j-1.2))+on*(.0245-.0172*j)*q;k1=k0+dx*l+V(-x*.006,0,0);k2=k1+dx*l*.72+V(-x*.019,0,0);r=(.0084-.0004*j)*q;s.ek(kap(k0,k1,r,r*.94),0,.006,4+i).ek(kap(k1,k2,r*.92,r*.78),0,.003,4+i)
        t0=B+dx*.026+on*.026*q;t1=t0+dx*.034+on*.017+V(-x*.010,0,0);t2=t1+dx*.030+on*.004+V(-x*.008,0,0);s.ek(kap(t0,t1,.0118*q,.0098*q),0,.010,4+i).ek(kap(t1,t2,.0094*q,.0080*q),0,.004,4+i)
def ayak(x,q=1.):
    L=[el((x*.094,.036,-.050),(.029*q,.034,.034)),kap((x*.095,.060,-.020),(x*.102,.028,.082),.031*q,.021*q),el((x*.104,.024,.092),(.040*q,.0195,.040))]
    return L
def bacak(s,c,ayakli=True):
    q=1. if c=='e' else .93
    for x,i in IKI:
        s.ek(kap((x*.088,.90,0),(x*.092,.50,.006),.080*q,.051*q),0,.03,6+i).ek(el((x*.090,.72,.022),(.060*q,.15,.056*q)),0,.03,6+i)
        s.ek(el((x*.092,.500,.020),(.039*q,.042,.036*q)),0,.02,8+i).ek(kap((x*.092,.49,.004),(x*.094,.085,-.020),.045*q,.027*q),0,.02,8+i).ek(el((x*.094,.362,-.027),(.045*q,.105,.041*q)),0,.03,8+i)
        for z in(1,-1):s.ek(el((x*.094+z*.026*q,.078,-.016),(.009,.011,.011)),0,.012,8+i)
        if ayakli:
            for p in ayak(x,q):s.ek(p,0,.018,8+i)
            for j in range(5):s.ek(el((x*(.080+.0125*j+(0 if j else -.002)),.0165-.0008*j,.134-.0065*j-(0 if j else -.004)),(.0090 if j else .0128,.0088 if j else .0112,.0165 if j else .0210)),0,.006,8+i)
def tabani(x,r=1.,y1=.012):
    a,b=V(x*.093,-.052),V(x*.104,.098);ba=b-a
    def f(P):q=P[...,[0,2]]-a;h=np.clip((q@ba)/(ba@ba),0,1);d=np.linalg.norm(q-h[...,None]*ba,axis=-1)-(.034+.012*h)*r;e=np.abs(P[...,1]-y1/2+.001)-y1/2;return np.maximum(d,e)
    return f,V(min(a[0],b[0])-.055,-.004,-.10),V(max(a[0],b[0])+.055,y1+.002,.16)
def sandal(s,q=1.):
    for x,i in IKI:
        A=birlik(ayak(x,q),.018);s.ek(tabani(x),4,.0,8+i)
        for z,k,h in((.072,.35,.0075),(.018,-.25,.0070)):s.ek(ve(sis(A,.0040),lambda P,z=z,k=k,h=h:np.maximum(np.abs(P[...,2]-z-k*(P[...,1]-.03))-h,.006-P[...,1])),4,.0,8+i,-.003)
        B=kap((x*.092,.49,.004),(x*.094,.060,-.020),.045*q,.027*q);s.ek(ve(sis(B,.0050),lambda P:np.abs(P[...,1]-.094-.25*(P[...,2]+.02))-.0065),4,.0,8+i,-.003)
def ayakkabi(s,q=1.,bot=0.):
    for x,i in IKI:
        A=birlik(ayak(x,q)+[el((x*.100,.022,.122),(.036*q,.020,.034))],.02);s.ek(sis(A,.0060,None,.004),4,.004,8+i,-.002).ek(tabani(x,1.10,.014),4,.0,8+i,-.001)
        if bot:s.ek(ve(kap((x*.093,.30,.0),(x*.094,.040,-.022),.044,.037),lambda P:P[...,1]-bot),4,.012,8+i,-.002)
# --- sac ve sakal
def tel(P,g=1.):return .0046*g*(gur(P,(48,20,48),1)-.5)+.0044*g*(gur(P,(140,36,140),2)-.5)
HA=[0,.30,.56,.80,.98,1.14,1.32,1.48,1.75,2.0,2.3,2.7,3.1416]
def saccizgi(hy):return lambda P:(np.interp(np.arctan2(np.abs(P[...,0]),P[...,2]+.018),HA,hy)+.010*(gur(P,(95,95,95),5)-.5)-P[...,1])*.8
def sac(s,c,tip='kisa',ince=False):
    ort=[1.586,1.612,1.620,1.592,1.545,1.518,1.512]
    if tip=='kisa':L=[el((0,1.634,-.020),(.0800,.0765,.0965)),el((0,1.590,-.050),(.0745,.078,.0630))];hy=[1.664,1.666,1.670,1.654,1.624,1.590]+ort
    elif tip=='uzun':L=[el((0,1.634,-.020),(.0825,.0775,.0985)),el((0,1.582,-.052),(.0800,.092,.0650)),el((0,1.505,-.068),(.0640,.060,.0360))];hy=[1.660,1.661,1.662,1.644,1.614,1.572,1.560,1.570,1.560,1.520,1.470,1.440,1.430]
    elif tip=='seyrek':L=[el((0,1.626,-.024),(.0785,.0710,.0930)),el((0,1.588,-.050),(.0735,.076,.0615))];hy=[1.730,1.730,1.725,1.698,1.654,1.600]+ort
    else:L=[el((0,1.634,-.019),(.0830,.0775,.0975)),el((0,1.590,-.050),(.0820,.083,.0640))];hy=[1.666,1.660,1.648,1.628,1.600,1.578,1.566,1.560,1.554,1.545,1.530,1.516,1.510]
    B=birlik(L,.02);cz=saccizgi(hy);kab=lambda P:(.0060 if ince else .0170)*ss(0,.036,-cz(P))-.0070
    y=(lambda P:tel(P)+kab(P)) if c=='e' else (lambda P:tel(P,.62)+kab(P)-.0062*np.exp(-(P[...,0]/.0034)**2)*ss(-.05,.02,P[...,2]));s.ek(ve(sis(B,.0,y),cz),3,.0015,1)
    if tip=='orgu':
        s.ek(el((0,1.560,-.108),(.026,.024,.020)),3,.010,1)
        for i in range(11):y_=1.540-i*.030;z=-.112-.016*min(i,3)/3-.004*max(0,i-5);r=.0185-.0009*i;s.ek(sis(el(((-1)**i*.0060,y_,z),(r,.0215,r*.86),((-1)**i*.55,'z')),0,lambda P:tel(P,.45)),3,.004,21)
        s.ek(kap((0,1.215,-.150),(0,1.180,-.152),.0085,.0045),3,.004,21)
    if tip=='topuz':s.ek(sis(el((0,1.600,-.118),(.036,.033,.027)),0,lambda P:tel(P,.8)),3,.006,1)
def sakal(s,tip='kisa'):
    L=[kap((x*.0655,1.562,.000),(x*.0445,1.514,.038),.0115,.0155) for x in(1,-1)]+[kap((x*.0445,1.514,.038),(0,1.489,.064),.0175,.0195) for x in(1,-1)]+[el((0,1.480,.066),(.032,.022,.025))]
    if tip=='uzun':L+=[el((0,1.452,.064),(.042,.052,.028)),el((0,1.420,.070),(.026,.044,.018))]
    B=birlik(L,.018);dis=el((0,1.5225,.102),(.0225,.0092,.022));yan=lambda P:(P[...,1]-np.interp(np.abs(P[...,0]),[0,.022,.034,.050,.07],[1.516,1.519,1.532,1.553,1.580])+.008*(gur(P,(120,120,120),6)-.5))*.8;s.ek(kes(ve(sis(B,.0,lambda P:tel(P,1.15)+.0075*ss(0,.020,-yan(P))-.0050),yan),dis),3,.0015,1)
    biyik(s)
def biyik(s,r=1.):
    for x,_ in IKI:s.ek(sis(kap((x*.002,1.5385,.0955),(x*.027,1.5265,.0800),.0052*r,.0040*r),0,lambda P:tel(P,.6)),3,.002,1)
# --- giysi
def katla(t,kn,f,p=1.7):return 2.*(.5+.5*np.cos(t*kn+f))**p-.75
def katlar(kn,g,s0=0.,us=1.15):
    def k(t,y,u):
        n=.55+.9*(.5+.5*np.sin(t*2+s0*1.7))*(.6+.4*np.sin(t*3-s0));return g*u**us*n*(.62*katla(t,kn,s0+y*1.6+.7*np.sin(t*2+s0))+.38*katla(t,kn*2-3,1.3+s0-y*2.2))
    return k
def bol(P): # govde kumasi: kemere dogru buzgu, omuzdan caprazlama gerilim
    t=np.arctan2(P[...,2],P[...,0]);y=P[...,1];b=np.exp(-np.maximum(y-1.03,0)/.085);c=P[...,0]*np.sign(P[...,2]+.001);return .0060*b*katla(t,17,2.*np.sin(t*2))+.0052*(gur(np.stack([(P[...,0]*.8+y*.55),(y*.8-np.abs(P[...,0])*.55),P[...,2]],-1),(34,11,20),3)-.5)*ss(1.0,1.12,y)
def yaka(r=1.,y=1.478,z=.024):return el((0,y,z),(.076*r,.066*r,.086*r))
def ustluk(s,c,kal=.011,ykr=1.,alt=.93,m=1,ykl=None):
    G=govde(c);Y=ykl or yaka(ykr);p=sis(G,kal,bol,alt);y=sis(G,kal,lambda P:bol(P)*ss(0,.04,Y[0](P))-(kal-.0045)*ss(.034,.004,Y[0](P)),alt);s.ek(kes(y,Y),m,.0,0);return p
def kolluk(s,c,y1,bl=1.,m=1,uzun=False,IKI=IKI):
    om=.186 if c=='e' else .158
    for x,i in IKI:
        kv=lambda P:.0050*(gur(P,(58,15,58),4)-.5)+.0030*np.sin(P[...,1]*95+P[...,2]*40)*ss(1.30,1.16,P[...,1]);U=ustkol(x,c)
        if uzun:s.ek(sis(U,.0105,lambda P:kv(P)+.004*ss(1.32,1.16,P[...,1])),m,.012,2+i).ek(ve(sis(onkol(x,c),.0100*bl,lambda P:.0070*(gur(P,(36,64,36),6)-.5)+.006*ss(.98,.90,P[...,1])),lambda P:.900-P[...,1]),m,.012,4+i)
        else:
            gn=lambda P:.0120*bl*ss(1.33,y1,P[...,1]);kes_=lambda P,o=0.:y1+o+.22*np.maximum(np.abs(P[...,0])-om,0)-P[...,1]
            s.ek(kes(ve(sis(U,.0105,lambda P:kv(P)+gn(P)),kes_),ve(sis(U,.0035,lambda P:kv(P)+gn(P)),lambda P:-kes_(P,.055))),m,.012,2+i)
def etek(s,ys,rx,rz,kn=12,g=.055,m=1,cz=0,s0=0.,kemik=20,us=1.15):
    K=koni(ys,rx,rz,cz,0,katlar(kn,g,s0,us));I=koni([ys[0]-.03,ys[0]+.12],[rx[0]-.011,np.interp(ys[0]+.12,ys,rx)-.014],[rz[0]-.011,np.interp(ys[0]+.12,ys,rz)-.014],cz if not np.ndim(cz) else cz[0],0,katlar(kn,g*.9,s0,us*0+.05));s.ek(kes(K,I),m,.014,kemik);return K
def kusak(s,p,y0,y1,k=.0065,ucu=True,m=2):
    s.ek(bant(p,y0,y1,k),m,.0,0,-.003)
    if ucu:ym=(y0+y1)/2;s.ek(el((.034,ym,.128),(.017,.0145,.013)),m,.004,0,-.003).ek(kap((.036,ym-.008,.133),(.046,ym-.105,.158),.0072,.0085),m,.003,0,-.003).ek(kap((.030,ym-.008,.133),(.024,ym-.085,.156),.0066,.0078),m,.003,0,-.003)
def erkek(ad,etek_y=.56,skl='kisa',sc='kisa',ek=None,manto=False,kwS={}):
    s=S(**kwS);s.G=govde('e');boyun(s,'e');kafa(s,'e',ad=='ihtiyar');kol(s,'e');bacak(s,'e');sandal(s);u=ustluk(s,'e')
    u0=etek_y;ys=[u0,(u0+.80)/2,.80,.94,1.02];w=1+(.56-u0)*.12;K=etek(s,ys,[.208*w,.200,.188,.170,.158],[.182*w,.172,.158,.138,.124],12,.060);kolluk(s,'e',1.165);kusak(s,birlik([u,K],.02),.965,1.005);sac(s,'e',sc)
    if skl:sakal(s,skl)
    if ek:ek(s)
    return s.bitir(ad,insan_kemik(1))
def kadin(ad,sc='orgu',ortu=False,ek=None,kwS={}):
    s=S(**kwS);boyun(s,'k');kafa(s,'k');kol(s,'k');bacak(s,'k');sandal(s,.93);u=ustluk(s,'k',.010,1.02)
    K=etek(s,[.045,.40,.72,.92,1.02,1.075],[.236,.212,.190,.166,.132,.118],[.216,.192,.168,.140,.108,.096],13,.066,s0=1.);kolluk(s,'k',1.150,1.12);kusak(s,birlik([u,K],.02),1.030,1.062,.0060);sac(s,'k','ortulu' if ortu else sc,ortu)
    if ortu:
        KK=lambda P:.0065*(.6*katla(np.arctan2(P[...,2],P[...,0]),11,P[...,1]*4)+.4*katla(np.arctan2(P[...,2],P[...,0]),17,1.7-P[...,1]*6))*ss(1.44,1.32,P[...,1])*ss(.13,-.03,P[...,2])
        B=birlik([el((0,1.632,-.022),(.0925,.0865,.1100)),el((0,1.588,-.052),(.0890,.094,.0810)),koni([1.38,1.44,1.50,1.56,1.62],[.132,.100,.086,.086,.078],[.112,.092,.088,.090,.080],[-.030,-.030,-.030,-.026,-.022]),ve(sis(birlik([govde('k'),ustkol(1,'k'),ustkol(-1,'k')],.03),.0230,KK),lambda P:np.maximum(P[...,1]-1.44,np.interp(P[...,2],[-.10,.02,.12],[1.165,1.235,1.325])+.006*np.sin(np.arctan2(P[...,2],P[...,0])*7)-P[...,1]))],.030)
        s.ek(kes(sis(B,.0015,lambda P:.0050*(gur(P,(48,14,48),8)-.5)*ss(.16,.05,P[...,2])),el((0,1.578,.100),(.0605,.0800,.0950)),kap((0,1.52,.120),(0,1.42,.150),.044,.058)),2,.0,22,-.001)
    if ek:ek(s)
    return s.bitir(ad,insan_kemik(.85))
def isci(ad,ek=None,kwS={}):
    s=S(**kwS);G=govde('e');s.ek(G,0,.02,0)
    for x,_ in IKI:s.ek(kap((x*.018,1.414,.046),(x*.155,1.420,.004),.0075,.0068),0,.014,0)
    s.cikar(kap((0,1.40,-.128),(0,1.02,-.118),.010,.008),.030).cikar(kap((0,1.335,.112),(0,1.16,.110),.006,.005),.022).cikar(el((0,1.045,.107),(.006,.007,.007)),.006)
    boyun(s,'e');kafa(s,'e');kol(s,'e');bacak(s,'e');sandal(s);K=etek(s,[.58,.72,.85,.96,1.01],[.202,.192,.178,.160,.150],[.176,.164,.148,.128,.118],11,.060,s0=2.);kusak(s,K,.962,1.004);sac(s,'e');sakal(s)
    if ek:ek(s)
    return s.bitir(ad,insan_kemik(.9))
def mantolu(ad,c='e',sc='kisa',skl='kisa'): # yunan ve roma kenti: tunik ustune sol omuza atilmis manto, sol kol kumasin icinde bukulu
    global DIS;s=S();e=c=='e';sag=((-1,1),);boyun(s,c);kafa(s,c);DIS=.024;kol(s,c,sag);DIS=0.;bacak(s,c);sandal(s,1. if e else .93);ustluk(s,c)
    if e:etek(s,[.40,.60,.80,.94,1.02],[.190,.182,.171,.160,.152],[.168,.158,.146,.132,.120],12,.045)
    else:etek(s,[.045,.40,.72,.92,1.02,1.075],[.206,.186,.164,.154,.130,.116],[.188,.170,.148,.134,.106,.094],13,.045,s0=1.)
    kolluk(s,c,1.165,IKI=sag);om=.186 if e else .158;G=[govde(c),ustkol(1,c),kap((om+.030,1.150,-.022),(om+.010,1.065,.085),.046,.043),kap((om+.010,1.065,.085),(.070,1.105,.142),.043,.034)]
    kenar=lambda P:P[...,1]-(lambda o:(1.050+1.17*(P[...,0]+.185))*o+(1.150+1.02*(P[...,0]+.185))*(1-o))(ss(-.07,.07,P[...,2]))-.012*(gur(P,(20,20,20),7)-.5)
    cap=lambda P:.0100*np.sin((P[...,1]-1.17*P[...,0]*np.where(P[...,2]>0,1.,.85))*88+3.5*gur(P,(9,9,9),4))*ss(.03,.10,-kenar(P))+.0065*(gur(P,(36,30,36),3)-.5) # omuzdan bele caprazlama kivrim
    U=ve(sis(birlik(G,.045),.0235,cap,.80),kenar);ka=lambda t,y,u:.058*u**.75*(.62*katla(t,10,y*9)+.38*katla(t,17,1.4-y*6))+.014*np.sin(y*46+t*2.2)*(1-u)
    w=1. if e else .945;K=koni([.205 if e else .24,.50,.80,.98,1.075],[.232*w,.219*w,.204*w,.190*w,.174*w],[.210*w,.198*w,.180*w,.160*w,.142*w],.004,.012,ka);I=koni([.17,.34],[.218*w,.208*w],[.196*w,.186*w],.004,.012);s.ek(kes(birlik([U,K],.035),I),2,.0,20,-.001)
    # omuzdan inen ucun ve belden gecen kenarin toplanmis kumasi
    R=[(-.176,1.050,.020),(-.120,1.115,.106),(-.010,1.255,.136 if e else .140),(.085,1.372,.092),(.120,1.440,.012),(.105,1.425,-.062)]
    for a,b in zip(R,R[1:]):s.ek(sis(kap(a,b,.0185,.0185),0,lambda P:.0065*np.sin((P[...,0]*.6-P[...,1]*.6+P[...,2])*150)+.004*(gur(P,(60,60,60),2)-.5)),2,.012,0,-.002)
    s.ek(ve(sis(birlik(G,.045),.0350,lambda P:.0095*katla(P[...,0]*95,1,P[...,1]*3)),lambda P:np.maximum(np.maximum(np.abs(P[...,0]-.108+.05*(1.40-P[...,1])*0)-.058,P[...,2]+.02),.74+.10*np.abs(P[...,0]-.108)*8-P[...,1])),2,.008,0,-.002)
    s.ek(el((.052,1.118,.176),(.029,.020,.016)),0,.012,0,-.004)
    for j in range(4):s.ek(kap((.036,1.129-j*.0125,.187),(-.002+.004*abs(j-1.3),1.133-j*.0135,.186),.0074,.0062),0,.004,0,-.004)
    sac(s,c,sc)
    if skl:sakal(s,skl)
    return s.bitir(ad,insan_kemik(.8))
def kup_basta(s):s.ek(koni([1.716,1.736,1.816,1.916,1.986,2.026,2.066,2.078],[.050,.075,.130,.140,.090,.055,.074,.068],[.050,.075,.130,.140,.090,.055,.074,.068]),5,.0,1).ek(el((0,1.713,-.006),(.076,.019,.076)),2,.0,1).ek(kap((.082,1.991,0),(.150,1.946,0),.012),5,.004,1).ek(kap((.150,1.946,0),(.138,1.886,0),.012),5,.004,1).cikar(el((0,2.086,0),(.054,.04,.054)),.004)
def cuval(s):s.ek(sis(el((-.232,1.522,-.055),(.128,.112,.245),(.30,'z')),0,lambda P:.010*(gur(P,(14,14,14),9)-.5)+.006*(gur(P,(40,40,40),3)-.5)),5,.0,0)
def muhafiz(s):
    s.ek(kap((-.222,.0,.372),(-.222,2.00,.372),.0125),5,.0,0).ek(el((-.222,2.02,.372),(.023,.095,.0075)),5,.0,0).ek(kap((-.222,1.90,.372),(-.222,1.955,.372),.0165,.0140),5,.0,0)
    s.ek(koni([1.610,1.648,1.702,1.750,1.782,1.797],[.0945,.0945,.0820,.0580,.0270,.0120],[.1120,.1110,.0970,.0680,.0310,.0120],[-.016,-.018,-.020,-.020,-.020,-.020]),5,.0,1).ek(bant(koni([1.59,1.66],[.0945,.0940],[.1120,.1100],[-.016,-.018]),1.608,1.626,.0035),4,.0,1,-.002)
    K=koni([.66,.72,.86,1.02,1.18,1.31,1.36],[.060,.125,.190,.212,.190,.120,.055],[.022]*7,.0,.130);s.ek(((lambda P,f=K[0]:np.maximum(f(np.stack([P[...,0],P[...,1],(P[...,2]-.225+.55*((P[...,0]-.13)**2+.5*(P[...,1]-1.02)**2))*1.],-1)),-1)),K[1]+V(0,0,.13),K[2]+V(0,0,.26)),4,.0,0)
# --- kazi yillarinin iscisi ve bugunun ziyaretcisi
def pantolon(s,c,bl=0.,alt=.062,m=2):
    q=1. if c=='e' else .93;b=.012+bl
    s.ek(sis(el((0,.945,-.004),(.148 if c=='e' else .150,.100,.106)),.010+bl*.3),m,.03,0)
    for x,i in IKI:
        kr=lambda P:.0075*(gur(P,(26,60,26),4)-.5)*(ss(.30,.10,P[...,1])+ss(.10,.0,np.abs(P[...,1]-.50))*.8+.30)+.004*(gur(P,(70,20,70),2)-.5)
        if bl:s.ek(sis(kap((x*.082,.92,0),(x*.106,.52,.010),.084,.098+bl*.4),0,kr),m,.05,6+i).ek(sis(kap((x*.108,.52,.010),(x*.098,.34,-.004),.100+bl*.4,.054),0,kr),m,.03,8+i).ek(kap((x*.098,.36,-.004),(x*.095,.10,-.016),.045,.036),1,.012,8+i)
        else:s.ek(sis(kap((x*.087,.90,0),(x*.092,.50,.006),.081*q+.006,.057*q+.006),.004,kr),m,.035,6+i).ek(ve(sis(kap((x*.092,.50,.006),(x*.095,.060,-.014),.057*q+.006,.050*q+.004),.002,kr),lambda P:alt-P[...,1]),m,.02,8+i)
def tisort(s,c,uzun=False,alt=.895,ykr=.80):
    p=sis(govde(c),.0125,lambda P:.0095*(gur(np.stack([P[...,0]+P[...,1]*.35,P[...,1],P[...,2]],-1),(22,14,22),3)-.5)+.004*(gur(P,(50,24,50),5)-.5),alt);s.ek(kes(p,yaka(ykr,1.474,.020)),1,.0,0,-.002);kolluk(s,c,1.150,1.06,1,uzun)
def kasket(s):s.ek(koni([1.634,1.656,1.704,1.730,1.739],[.0930,.0930,.0790,.0450,.0200],[.1100,.1090,.0920,.0520,.0220],-.016),5,.0,1).ek(ve(el((0,1.640,.098),(.073,.0080,.092),(.20,'x')),lambda P:.055-P[...,2]),5,.0,1)
def hasirsapka(s):s.ek(koni([1.636,1.668,1.726,1.744],[.0950,.0930,.0820,.0440],[.1120,.1080,.0940,.0480],-.018),5,.0,1).ek(el((0,1.642,-.014),(.188,.0095,.198),(-.05,'x')),5,.0,1)
def kayis(s,m=5,r=.0185,g=.0125):
    G=govde('e')
    for x in(1,-1):s.ek(ve(sis(G,r),lambda P,x=x:np.maximum(np.maximum(np.abs(P[...,0]-x*(.098+.06*ss(1.30,1.08,P[...,1])))-g,1.09-P[...,1]),np.maximum(P[...,1]-1.46,-.10-P[...,2]))),m,.0,0,-.004)
def sirtcanta(s):s.ek(sis(el((0,1.215,-.180),(.126,.185,.076)),.002),5,.0,0).ek(el((0,1.13,-.240),(.094,.090,.036)),5,.004,0);kayis(s)
def fes(s):s.ek(koni([1.638,1.662,1.758,1.766],[.0940,.0920,.0730,.0690],[.1110,.1080,.0830,.0790],-.018),5,.0,1).ek(kap((0,1.766,-.018),(.030,1.749,-.098),.0060,.0055),3,.0,1).ek(kap((.030,1.749,-.098),(.032,1.679,-.115),.0060,.0085),3,.0,1)
def kufe(s):
    s.ek(sis(koni([1.05,1.12,1.44,1.47],[.125,.150,.190,.184],[.085,.100,.125,.120],-.215),0,lambda P:.0032*np.sin(P[...,1]*210)*np.sign(np.sin(np.arctan2(P[...,2]+.215,P[...,0])*18))),4,.0,0).cikar(el((0,1.49,-.215),(.165,.06,.10)),.004);kayis(s,4,.0185,.0110)
def kazma(s): # sag elde; egilince iki elin arasina gelir
    a=V(-.250,.842,.062);u=V(-.380,-.600,.700);u/=np.linalg.norm(u);b=a+u*.62;s.ek(kap(a-u*.06,b,.0135,.0150),5,.0,5);w=np.cross(u,V(.88,0,.48));w/=np.linalg.norm(w)
    s.ek(kap(b,b+w*.13-u*.012,.0165,.0130),5,.004,5).ek(kap(b+w*.13-u*.012,b+w*.235-u*.052,.0130,.0045),5,.004,5).ek(kap(b,b-w*.12-u*.010,.0165,.0140),5,.004,5).ek(el(b-w*.165-u*.030,(.018,.050,.018),(.6,'x')),5,.008,5)
def gezgin(ad,c='e',ek=(),uzun=False,etekli=False,sc='kisa',kwS={}):
    s=S(**kwS);boyun(s,c);kafa(s,c);kol(s,c);bacak(s,c,False)
    if etekli:etek(s,[.50,.70,.90,.99],[.214,.196,.172,.148],[.194,.176,.140,.116],10,.050,2,s0=3.)
    else:pantolon(s,c)
    ayakkabi(s,1. if c=='e' else .93);tisort(s,c,uzun);sac(s,c,sc)
    for e in ek:e(s)
    return s.bitir(ad,insan_kemik(.85 if etekli else 1))
def amele(ad,ek=(),kwS={}):
    s=S(**kwS);boyun(s,'e');kafa(s,'e');kol(s,'e');bacak(s,'e',False);pantolon(s,'e',.045);ayakkabi(s,1.,.0);tisort(s,'e',True,.93,.70);g=koni([.93,1.08],[.170,.166],[.126,.122],0,0,lambda t,y,u:.012*np.sin(y*230+np.sin(t*3)));s.ek(bant(g,.955,1.055,.004),2,.0,0,-.004);sac(s,'e');biyik(s,1.35);fes(s)
    for e in ek:e(s)
    return s.bitir(ad,insan_kemik(1))
YK=dict(ust=2.10);T_={
 'erkek':lambda:erkek('erkek'),'genc':lambda:erkek('genc',.60,None,'uzun'),'ihtiyar':lambda:erkek('ihtiyar',.20,'uzun','seyrek'),'kadin':lambda:kadin('kadin'),'ortulu':lambda:kadin('ortulu',ortu=True),'testili':lambda:kadin('testili','orgu',False,kup_basta,YK),'isci':lambda:isci('isci'),'yuklu':lambda:isci('yuklu',cuval),'muhafiz':lambda:erkek('muhafiz',.58,'kisa','kisa',muhafiz,False,dict(ust=2.14,z1=.44)),
 'gezgin':lambda:gezgin('gezgin','e',(kasket,sirtcanta)),'gezgin2':lambda:gezgin('gezgin2','e'),'gezginK':lambda:gezgin('gezginK','k',(hasirsapka,),sc='orgu'),'gezginE':lambda:gezgin('gezginE','k',(),False,True,sc='uzun'),'manto':lambda:mantolu('manto'),'mantoK':lambda:mantolu('mantoK','k','topuz',None),'amele':lambda:amele('amele',(kazma,),dict(x=.66,z1=.66)),'ameleY':lambda:amele('ameleY',(kufe,),dict(z0=-.46))}
if __name__=='__main__':
    ist=sys.argv[3].split(',') if len(sys.argv)>3 else list(T_);Y=[T_[a]() for a in ist];J=json.load(open(f'{C}/canli.json'));I={h['ad']:h for h in J['insan']};I.update({h['ad']:h for h in Y})
    J['insan']=list(I.values());json.dump(J,open(f'{C}/canli.json','w'),indent=1)
