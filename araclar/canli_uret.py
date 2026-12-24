# Hayvan modelleri: isaretli uzaklik alanindan yuruyen kup ile uretilir (hayali figurler, bu projede yapildi). Insanlar: insan_uret.py.
# Dosyanin ust yarisindaki insan govdesi heykeller icin durur (heykel_uret.py kullanir).
# Kullanim: python canli_uret.py <proje_kok> <node_modules> [ad,ad]
import sys,os,subprocess,tempfile,json
import numpy as np
from skimage.measure import marching_cubes
KOK,NM=sys.argv[1:3];C=os.path.join(KOK,'varlik','canli');os.makedirs(C,exist_ok=True)
V=lambda *a:np.array(a,np.float32)
class S: # sahne: parcalar (sdf, malzeme, kemik fonksiyonu)
    def __init__(s,mn,mx,h):
        s.mn,s.h=np.array(mn,np.float32),h;n=[int(np.ceil((b-a)/h))+1 for a,b in zip(mn,mx)];g=np.meshgrid(*[mn[i]+np.arange(n[i])*h for i in range(3)],indexing='ij');s.P=np.stack(g,-1).astype(np.float32);s.L=[]
    def kap(s,a,b,r1,r2=None,m=0,k=.02,kemik=0,gor=None):
        r2=r1 if r2 is None else r2;a,b=V(*np.ravel(a)),V(*np.ravel(b));ba=b-a;pa=s.P-a;h=np.clip((pa@ba)/(ba@ba),0,1);s.L.append((np.linalg.norm(pa-h[...,None]*ba,axis=-1)-(r1+(r2-r1)*h),m,k,kemik,gor));return s
    def el(s,c,r,m=0,k=.02,kemik=0,gor=None,don=None):
        q=s.P-V(*c)
        if don is not None:
            a,e=don;co,si=np.cos(a),np.sin(a);R=np.eye(3,dtype=np.float32);i,j={'x':(1,2),'y':(2,0),'z':(0,1)}[e];R[i,i]=co;R[j,j]=co;R[i,j]=si;R[j,i]=-si;q=q@R.T
        r=V(*r);k0=np.linalg.norm(q/r,axis=-1);k1=np.linalg.norm(q/(r*r),axis=-1);s.L.append((k0*(k0-1)/np.maximum(k1,1e-6),m,k,kemik,gor));return s
    def koni(s,ys,rx,rz,m=1,k=.02,kemik=0,kat=0,kn=11,cz=0,ince=.0,cx=0): # elbise: yukseklige gore elips kesit
        y=s.P[...,1];X=s.P[...,0]-np.interp(y,ys,cx if np.ndim(cx) else [cx]*len(ys));Z=s.P[...,2]-np.interp(y,ys,cz if np.ndim(cz) else [cz]*len(ys));a=np.interp(y,ys,rx);b=np.interp(y,ys,rz);t=np.arctan2(Z,X);u=np.clip((ys[-1]-y)/(ys[-1]-ys[0]),0,1);f=1+kat*u**1.4*(np.sin(t*kn+y*2.5)+.5*np.sin(t*(kn*2-3)+1.3-y*4));d=(np.sqrt((X/a)**2+(Z/b)**2)-f)*np.minimum(a,b);d=np.maximum(d,np.maximum(ys[0]-y,y-ys[-1]));s.L.append((d,m,k,kemik,None));return s
    def bitir(s,ad,hedef,kemikci):
        D=None
        for d,m,k,kb,gor in s.L:
            if D is None:D=d.copy()
            elif k>0:h=np.clip(.5+.5*(D-d)/k,0,1);D=D+(d-D)*h-k*h*(1-h)
            else:D=np.minimum(D,d)
        v,f,n,_=marching_cubes(D,0,spacing=(s.h,)*3);ix=v/s.h;v=v+s.mn;i0=np.clip(np.round(ix).astype(int),0,np.array(D.shape)-1);M=np.stack([d[i0[:,0],i0[:,1],i0[:,2]]+(0 if k>0 else -.004) for d,_,k,_,_ in s.L],1);e=M.argmin(1);mat=np.array([l[1] for l in s.L],np.float32)[e];kmk=np.array([l[3] for l in s.L])[e]
        from scipy.ndimage import map_coordinates
        n=np.stack([map_coordinates(D,(ix+np.eye(3)[a]).T,order=1,mode='nearest')-map_coordinates(D,(ix-np.eye(3)[a]).T,order=1,mode='nearest') for a in range(3)],1);n/=np.linalg.norm(n,axis=1,keepdims=True)+1e-9
        f=f[:,::-1];q=np.cross(v[f[:,1]]-v[f[:,0]],v[f[:,2]]-v[f[:,0]]);
        if (q*n[f[:,0]]).sum()<0:f=f[:,::-1]
        ka,kb,w=kemikci(v,kmk);out=[]
        for L,hd in enumerate(hedef):
            I=sad(v,f,hd,mat);u,iv=np.unique(I,return_inverse=True);iv=iv.reshape(-1,3);yz(f'{C}/{ad}_{L}.bin',v[u],n[u],np.stack([mat[u],ka[u],kb[u],w[u]],1),iv);out.append(len(iv))
        print(ad,len(f),'->',out,'boy',v.max(0).round(2),flush=True);return {'ad':ad,'ucgen':out,'boy':float(v[:,1].max())}
def sad(P,I,h,mat):
    d=tempfile.mkdtemp();P.astype(np.float32).tofile(d+'/p');I.astype(np.uint32).tofile(d+'/i');(np.eye(8,dtype=np.float32)[np.minimum(mat.astype(int),7)]).tofile(d+'/a')
    open(d+'/s.mjs','w').write(f"import fs from 'node:fs';import {{MeshoptSimplifier as M}} from '{NM}/meshoptimizer/index.js';await M.ready;const b=x=>{{const q=fs.readFileSync(x);return q.buffer.slice(q.byteOffset,q.byteOffset+q.byteLength);}};const p=new Float32Array(b('{d}/p')),i=new Uint32Array(b('{d}/i')),a=new Float32Array(b('{d}/a'));const [r]=M.simplifyWithAttributes(i,p,3,a,8,[.02,.02,.02,.02,.02,.02,.02,.02],null,{h*3},.05,[]);fs.writeFileSync('{d}/o',Buffer.from(r.buffer,r.byteOffset,r.byteLength));")
    subprocess.run(['node',d+'/s.mjs'],check=True);return np.fromfile(d+'/o',np.uint32).reshape(-1,3).astype(np.int64)
def yz(p,v,n,a,I):
    with open(p,'wb') as f:f.write(np.array([len(v),I.size],np.uint32).tobytes());f.write(v.astype(np.float32).tobytes());f.write(np.hstack([np.clip(n*127,-127,127).round(),np.zeros((len(v),1))]).astype(np.int8).tobytes());f.write(a.astype(np.float32).tobytes());f.write(I.astype(np.uint32).tobytes())
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
# malzeme: 0 ten, 1 giysi, 2 ikinci bez/kusak, 3 sac, 4 deri, 5 esya
# kemik: 0 govde, 1 bas, 2/3 ust kol sol/sag, 4/5 on kol, 6/7 uyluk, 8/9 baldir ; sol = +x
def insan_kemik(etek):
    def f(v,k):
        a=k.astype(np.float32).copy();b=a.copy();w=np.zeros(len(v),np.float32);x,y=v[:,0],v[:,1]
        for s,(u,o) in((1,(2,4)),(-1,(3,5))):
            m=k==u;b[m]=0;w[m]=1-ss(1.40,1.30,y[m]);m=k==o;b[m]=u;w[m]=1-ss(1.13,1.05,y[m])
        for s,(u,l) in((1,(6,8)),(-1,(7,9))):
            m=k==u;b[m]=0;w[m]=1-ss(.95,.84,y[m]);m=k==l;b[m]=u;w[m]=1-ss(.53,.45,y[m])
        if etek:
            m=(k==20);a[m]=np.where(x[m]>0,6,7);b[m]=0;w[m]=1-ss(.92,.45,y[m])*np.clip(.35+np.abs(x[m])*3.2,.35,.95)*etek
        a[a==20]=0;return a,b,w
    return f
def govde(s,cins,ten=0):
    k=.03;om=.186 if cins=='e' else .158
    s.el((0,1.585,.005),(.074,.098,.092),0,.02,1).el((0,1.55,.045),(.050,.060,.052),0,.025,1).kap((0,1.40,-.012),(0,1.52,.004),.050,.046,0,.03,1).el((0,1.568,.098),(.013,.022,.016),0,.012,1).el((0,1.505,.066),(.026,.018,.022),0,.02,1)
    for x in(.074,-.074):s.el((x,1.578,-.004),(.010,.022,.016),0,.006,1)
    for i,x in((0,1),(1,-1)):
        s.kap((0,1.428,-.02),(x*(om-.028),1.382,-.016),.051,.048,ten,.04,0).kap((x*(om-.01),1.362,-.012),(x*(om+.050),1.115,-.022),.046,.037,ten,.04,2+i).kap((x*(om+.050),1.115,-.022),(x*(om+.058),.885,.045),.037,.027,0,.02,4+i).el((x*(om+.064),.825,.062),(.020,.052,.032),0,.02,4+i)
        s.el((x*(om+(.004 if cins=='e' else -.006)),1.366,-.014),(.049,.050,.051) if cins=='e' else (.042,.043,.045),ten,.05,2+i) # omuz
        s.kap((x*.088,.90,0),(x*.092,.50,.008),.078,.054,0,.03,6+i).kap((x*.092,.50,.005),(x*.094,.10,-.016),.052,.034,0,.02,8+i).kap((x*.094,.045,-.03),(x*.105,.030,.125),.036,.030,4,.012,8+i)
    return s
def sac(s,cins,ortu=False):
    if ortu: s.el((0,1.60,-.018),(.094,.108,.105),2,.012,1).koni([1.25,1.42,1.55,1.62],[.17,.125,.10,.07],[.13,.10,.10,.06],2,.03,0,.03,9,cz=[-.045,-.045,-.025,-.02])
    else:
        s.el((0,1.615,-.020),(.084,.083,.094),3,.010,1).el((0,1.56,-.055),(.078,.090,.062),3,.015,1)
        if cins=='k':s.kap((0,1.55,-.085),(0,1.26,-.105),.042,.026,3,.02,1)
    return s
def erkek(ad,etek_y=.56,sakal=True,ek=None,ten=1):
    s=S((-.46,-.02,-.42),(.46,2.12 if ek else 1.74,.42),.0115);govde(s,'e',ten);s.koni([etek_y,.80,.98,1.10,1.28,1.41],[.215,.182,.158,.165,.190,.118],[.185,.150,.118,.122,.132,.080],1,.02,20,.045,9).koni([.955,1.00],[.170,.168],[.130,.128],2,.004,0);sac(s,'e')
    if sakal:s.el((0,1.500,.062),(.048,.050,.040),3,.014,1).el((0,1.555,.074),(.040,.012,.026),3,.006,1)
    if ek:ek(s)
    return s.bitir(ad,(2600,640),insan_kemik(1))
def kadin(ad,ortu=False,ek=None):
    s=S((-.44,-.02,-.40),(.44,2.14 if ek else 1.74,.40),.0115);govde(s,'k',1);s.koni([.05,.40,.80,1.00,1.12,1.26,1.40],[.235,.205,.180,.142,.150,.168,.100],[.215,.185,.155,.108,.116,.142,.070],1,.02,20,.055,10).koni([.985,1.03],[.150,.149],[.117,.116],2,.004,0).koni([.05,.10],[.243,.238],[.222,.218],2,.002,20,.05,10);sac(s,'k',ortu)
    if ek:ek(s)
    return s.bitir(ad,(2600,640),insan_kemik(.85))
def isci(ad,ek=None):
    s=S((-.46,-.02,-.42),(.46,2.0 if ek else 1.74,.42),.0115);govde(s,'e',0);s.koni([.90,1.05,1.20,1.30,1.41],[.140,.142,.172,.180,.112],[.102,.106,.122,.122,.076],0,.03,0).koni([.60,.80,1.00],[.200,.178,.152],[.172,.146,.114],1,.012,20,.05,9).koni([.965,1.01],[.160,.158],[.121,.119],2,.004,0);sac(s,'e').el((0,1.500,.062),(.045,.042,.036),3,.014,1)
    if ek:ek(s)
    return s.bitir(ad,(2600,640),insan_kemik(.9))
def kup_basta(s):s.koni([1.70,1.72,1.80,1.90,1.97,2.01,2.05,2.06],[.05,.075,.13,.14,.09,.055,.075,.070],[.05,.075,.13,.14,.09,.055,.075,.070],5,.0,1).el((0,1.695,-.005),(.075,.020,.075),2,.0,1)
def cuval(s):s.el((-.17,1.52,-.05),(.15,.13,.26),5,.0,0,don=(.35,'z'))
def muhafiz(s):s.kap((-.262,.0,.13),(-.262,2.05,.13),.013,.013,5,.0,0).el((-.262,2.02,.13),(.022,.085,.008),5,.0,0).koni([1.60,1.66,1.72,1.76],[.092,.086,.060,.018],[.102,.096,.066,.018],5,.0,1);[s.koni([.62,.80,1.05,1.28,1.36],[.10,.215,.170,.215,.10],[.030]*5,4,.0,0,cz=.235,cx=.14)]
# --- kazi yillarinin iscisi ve bugunun ziyaretcisi
def pantolon(s,r=1.0,bol=0.):
    s.el((0,.945,-.004),(.150*r+bol*.25,.105,.108*r+bol*.2),2,.03,0)
    for i,x in((6,1),(7,-1)):
        if bol: s.kap((x*.082,.92,0),(x*.108,.52,.012),.098+bol*.35,.098+bol,2,.05,i).kap((x*.108,.52,.012),(x*.098,.36,-.004),.096+bol,.060,2,.03,i+2).kap((x*.098,.36,-.004),(x*.095,.10,-.016),.048,.040,1,.012,i+2)
        else: s.kap((x*.086,.92,0),(x*.092,.50,.008),.088*r,.066*r,2,.035,i).kap((x*.092,.50,.005),(x*.094,.085,-.014),.063*r,.054*r,2,.015,i+2)
        s.kap((x*.094,.050,-.036),(x*.105,.034,.130),.043,.037,4,.012,i+2)
def tisort(s,cins,uzun=False):
    om=.186 if cins=='e' else .158
    s.koni([.90,1.02,1.18,1.30,1.415],[.172,.166,.182,.186,.112] if cins=='e' else [.176,.150,.158,.166,.098],[.128,.120,.126,.126,.080] if cins=='e' else [.132,.114,.126,.136,.072],1,.02,0,.02,7)
    for i,x in((0,1),(1,-1)):
        s.kap((x*(om-.012),1.366,-.012),(x*(om+.050),1.115,-.022),.060,.050,1,.03,2+i)
        if uzun:s.kap((x*(om+.050),1.115,-.022),(x*(om+.057),.905,.040),.048,.040,1,.02,4+i)
def kasket(s):s.koni([1.622,1.645,1.690,1.712],[.093,.094,.074,.030],[.104,.105,.082,.034],5,.0,1,cz=-.012).el((0,1.636,.112),(.066,.009,.052),5,.0,1,don=(.16,'x'))
def hasirsapka(s):s.koni([1.628,1.660,1.708,1.724],[.094,.090,.078,.040],[.106,.100,.086,.044],5,.0,1,cz=-.012).el((0,1.634,-.008),(.185,.011,.195),5,.0,1,don=(-.06,'x'))
def sirtcanta(s):s.el((0,1.215,-.178),(.128,.185,.076),5,.0,0).el((0,1.13,-.235),(.095,.090,.040),5,.0,0);[s.kap((x*.105,1.385,-.085),(x*.112,1.12,.085),.017,.016,5,.0,0) for x in(1,-1)]
def fes(s):s.koni([1.628,1.650,1.742,1.752],[.092,.090,.070,.060],[.103,.100,.076,.064],5,.0,1,cz=-.012).kap((0,1.752,-.012),(.035,1.70,-.095),.007,.010,3,.0,1)
def kufe(s):s.koni([1.05,1.12,1.44,1.47],[.125,.150,.190,.184],[.085,.100,.125,.120],4,.0,0,cz=-.215);[s.kap((x*.100,1.390,-.075),(x*.118,1.10,.080),.014,.013,4,.0,0) for x in(1,-1)]
def gezgin(ad,cins='e',ek=(),uzun=False,etek=False):
    s=S((-.46,-.02,-.42),(.46,1.82,.42),.0115);govde(s,cins,1)
    if etek:s.koni([.50,.70,.90,1.00],[.215,.196,.172,.146],[.196,.176,.140,.114],2,.02,20,.05,10);[s.kap((x*.094,.050,-.036),(x*.105,.034,.130),.043,.037,4,.012,i) for i,x in((8,1),(9,-1))]
    else:pantolon(s,1.0 if cins=='e' else .92)
    tisort(s,cins,uzun);sac(s,cins)
    for e in ek:e(s)
    return s.bitir(ad,(2600,640),insan_kemik(.85 if etek else 1))
def amele(ad,ek=()):
    s=S((-.46,-.02,-.46),(.46,1.84,.42),.0115);govde(s,'e',1);pantolon(s,1.0,.055);tisort(s,'e',True);s.koni([.955,1.06],[.180,.176],[.134,.130],2,.004,0);sac(s,'e');s.el((0,1.548,.082),(.046,.013,.022),3,.006,1);fes(s)
    for e in ek:e(s)
    return s.bitir(ad,(2600,640),insan_kemik(1))
YALNIZ=set(sys.argv[3].split(',')) if len(sys.argv)>3 else None
import insan_uret as IU
from scipy.ndimage import map_coordinates,distance_transform_edt
class SH(S): # hayvan: uc ayrinti duzeyi, koseye islenmis golge; dosya bicimi insanlarla ayni
    def bitir(s,ad,hedef,kemikci):
        D=None
        for d,m,k,kb,gor in s.L:
            if D is None:D=d.copy()
            elif k>0:h=np.clip(.5+.5*(D-d)/k,0,1);D=D+(d-D)*h-k*h*(1-h)
            else:D=np.minimum(D,d)
        v,f,_,_=marching_cubes(D,0,spacing=(s.h,)*3);ix=v/s.h;v=(v+s.mn).astype(np.float32);i0=np.clip(np.round(ix).astype(int),0,np.array(D.shape)-1);e=np.stack([d[i0[:,0],i0[:,1],i0[:,2]]+(0 if k>0 else -.004) for d,_,k,_,_ in s.L],1).argmin(1);mat=np.array([l[1] for l in s.L],np.float32)[e];kmk=np.array([l[3] for l in s.L])[e]
        n=np.stack([map_coordinates(D,(ix+np.eye(3)[a]).T,order=1,mode='nearest')-map_coordinates(D,(ix-np.eye(3)[a]).T,order=1,mode='nearest') for a in range(3)],1);n/=np.linalg.norm(n,axis=1,keepdims=True)+1e-9
        if (np.cross(v[f[:,1]]-v[f[:,0]],v[f[:,2]]-v[f[:,0]])*n[f[:,0]]).sum()<0:f=f[:,::-1]
        b=max(1,int(round(.012/s.h)));h=s.h*b;pay=14;U=distance_transform_edt(~np.pad(D[::b,::b,::b]<0,pay))*h;o=np.zeros(len(v),np.float32);B=float(v[:,1].max())
        for r,w in((.03*B,.30),(.07*B,.30),(.12*B,.25),(.2*B,.15)):o+=w*np.clip(1-map_coordinates(U,((v+n*r-s.mn)/h+pay).T,order=1,mode='nearest')/r,0,1)
        ao=np.clip(1-1.15*o,.12,1);ka,kb,w=kemikci(v,kmk);out=[]
        for L,hd in enumerate((8000,)+tuple(hedef)):
            J=IU.sad(ix*np.float32(.0034),v,n,f,hd,np.minimum(mat,5),0);u,iv=np.unique(J,return_inverse=True);iv=iv.reshape(-1,3);q=np.zeros((len(u),5),np.float32);q[:,2]=ao[u];IU.yz(f'{C}/{ad}_{L}.bin',v[u],n[u],np.stack([mat[u],ka[u],kb[u],w[u]*255],1),q,iv);out.append(len(iv))
        print(ad,D.shape,len(f),'->',out,'boy',v.max(0).round(2),flush=True);return {'ad':ad,'ucgen':out,'boy':float(v[:,1].max())}
def yunlu(W):return .72*np.abs(2*IU.gur(W,(44,44,44),1)-1)**.6+.28*np.abs(2*IU.gur(W,(105,105,105),2)-1)**.6 # yuvarlak tutamlar, aralarinda ince yarik
# dort ayaklilar; kemik 0 govde, 1 bas-boyun, 2..5 bacaklar (sol on, sag on, sol arka, sag arka), +4 alt bacak: 6..9
# malzeme: 1 post, 2 semer bezi, 3 yele/kuyruk, 4 boynuz/toynak, 5 yuk, 6 goz, 7 acik renk (burun, karin)
def dort(ad,o,ek=None,h=.013,yun=0,hedef=(3000,560)):
    # o: L govde boyu, H sirt yuksekligi, g gogus yaricapi (x,y), enseY/enseZ boyun ucu (kafa tepesi), burun (y,z), boy boyun yaricapi (dip,uc), kafa (r0,r1), bac (ust,diz,alt), arka: ard ayak bilek kaymasi
    L,H=o['L'],o['H'];gx,gy=o['g'];zo,za=L*.40,-L*.42;yb=H-gy*1.02;P=V(0,*o['ense']);Q=V(0,*o['burun']);bt,bd,ba=o['bac'];kt=o.get('ton',1.)
    h*=.62;s=SH((-gx*1.35-.16,-.02,za-gx*1.3-.14),(gx*1.35+.16,max(P[1]+o.get('ust',.10),H+.12)+.02,Q[2]+.12),h);k=gx*.26
    # govde: gogus, karin, sagri, omuz, but
    s.el((0,yb+.01,zo-.06*L),(gx*.94,gy*1.02,L*.23),1,k,0).el((0,yb-gy*.10,-.02*L),(gx*1.03,gy*.98,L*.34),1,k,0).el((0,yb+gy*.10,za+.13*L),(gx*.95,gy*.88,L*.21),1,k,0).el((0,yb+gy*.62,zo-.10*L),(gx*.42,gy*.44,L*.15),1,k,0)
    s.el((0,yb-gy*.72,-.04*L),(gx*.62,gy*.34,L*.26),7 if o.get('acik') else 1,k*.6,0)
    X=gx*.56;kn=H*.33;hk=H*.40;fb=H*.105
    for i,x in((2,1),(3,-1)): # on bacak
        s.el((x*gx*.62,yb-gy*.02,zo-.02*L),(gx*.40,gy*.95,L*.105),1,k*.7,0)
        s.kap((x*X,yb-gy*.45,zo-.01*L),(x*X*.98,kn,zo),bt,bd*.86,1,.03,i).el((x*X*.98,kn-.004*H,zo+.004*H),(bd,bd*1.12,bd*1.05),1,.012,i+4)
        s.kap((x*X*.98,kn,zo),(x*X*.97,fb,zo-.006*H),ba*1.03,ba,1,.012,i+4).el((x*X*.97,fb,zo-.004*H),(ba*1.22,ba*1.3,ba*1.3),1,.01,i+4).kap((x*X*.97,fb,zo-.004*H),(x*X*.97,H*.045,zo+.020*H),ba*1.02,ba*1.05,1,.008,i+4)
        s.koni([0.,H*.048],[ba*1.62,ba*1.25],[ba*1.75,ba*1.30],4,.003,i+4,cz=[zo+.030*H,zo+.020*H],cx=x*X*.97)
    zt=za+.02*L;zh=za-.075*H;zf=za-.030*H
    for i,x in((4,1),(5,-1)): # arka bacak
        s.el((x*gx*.56,yb-gy*.05,za+.07*L),(gx*.46,gy*1.02,L*.135),1,k*.7,0)
        s.kap((x*X,yb-gy*.55,za+.09*L),(x*X*.94,hk,zh),bt*1.18,bd*.84,1,.03,i).el((x*X*.94,hk,zh-.006*H),(bd*.86,bd*1.15,bd*1.22),1,.012,i+4)
        s.kap((x*X*.94,hk,zh),(x*X*.95,fb,zf),ba*1.12,ba*1.02,1,.012,i+4).el((x*X*.95,fb,zf),(ba*1.24,ba*1.3,ba*1.3),1,.01,i+4).kap((x*X*.95,fb,zf),(x*X*.95,H*.045,zf+.026*H),ba*1.02,ba*1.05,1,.008,i+4)
        s.koni([0.,H*.048],[ba*1.60,ba*1.25],[ba*1.72,ba*1.30],4,.003,i+4,cz=[zf+.036*H,zf+.026*H],cx=x*X*.95)
    # boyun ve kafa
    D=V(0,yb+gy*.38,zo+.02*L);N=P-D;s.kap(D,P-V(0,.02,.0),o['boy'][0],o['boy'][1],1,k*.8,1).kap(D+V(0,-gy*.30,.02),D+N*.62+V(0,-o['boy'][1]*.55,.03),o['boy'][0]*.82,o['boy'][1]*.80,1,k*.6,1)
    r0,r1=o['kafa'];K=Q-P;kl=np.linalg.norm(K);u=K/kl;dk=V(0,-u[2],u[1]);dk=dk if dk[1]<0 else -dk
    s.kap(P,P+K*.92,r0,r1,1,.025,1).el(P+K*.30+dk*r0*.52,(r0*.70,r0*.86,kl*.26),1,.03,1,don=(float(np.arctan2(u[1],u[2])),'x')).el(P+K*.90,(r1*1.06,r1*1.0,r1*1.45),7 if o.get('acik') else 1,.02,1,don=(float(np.arctan2(u[1],u[2])),'x'))
    gz=P+K*.30-dk*r0*.36;bd_=P+K*.99-dk*r1*.10 # goz ve burun deligi yeri: renk golgelendiricide konumdan verilir
    for x in(1,-1):s.el((x*r0*.70,gz[1],gz[2]),(r0*.22,r0*.24,r0*.28),1,.012,1)
    if ek:ek(s,o,P,Q,K,yb,zo,za)
    if yun:
        for j,(d,m,kk,kb,gg) in enumerate(s.L):
            if m==1 and kb in(0,) :W=s.P;s.L[j]=(d-yun*1.25*yunlu(W),m,kk,kb,gg)
    b0=D;diz=(kn+hk)/2
    def kf(v,kq):
        a=kq.astype(np.float32).copy();b=a.copy();w=np.zeros(len(v),np.float32);m=kq==1;b[m]=0;q=(v[m]-D)@(N/np.linalg.norm(N));w[m]=1-ss(-.04,o['boy'][0]*1.5,q);m=(kq>=2)&(kq<6);b[m]=0;w[m]=1-ss(yb-gy*.10,yb-gy*.95,v[m,1]);m=kq>=6;b[m]=a[m]-4;w[m]=1-ss(diz+.05*H,diz-.05*H,v[m,1]);return a,b,w
    r=s.bitir(ad,hedef,kf);r.update(yb=float(yb),zo=float(zo),za=float(za),diz=float(diz),boyun=[float(b0[1]),float(b0[2])],goz=[float(gz[1]),float(gz[2]),float(r0*.17)],burun=[float(bd_[1]),float(bd_[2]),float(r1*.30)]);return r
def kulak(s,P,uc,r,dip,m=1): # dip ve uc: kafa tepesine gore (x,y,z)
    for x in(1,-1):a=P+V(x*dip[0],dip[1],dip[2]);b=P+V(x*uc[0],uc[1],uc[2]);c=(a+b)/2;s.kap(a,c,r*.72,r,m,.012,1).kap(c,b,r,r*.35,m,.010,1)
def kuyruk(s,yb,gy,za,l,r,tut=0,m=1,geri=.05):
    a=V(0,yb+gy*.72,za-.02);b=V(0,yb+gy*.45,za-geri-r);c=V(0,yb+gy*.45-l,za-geri-r*.6);s.kap(a,b,r*1.1,r,m,.02,0).kap(b,c,r,r*.62,m,.015,0)
    if tut:s.el(c+V(0,-tut*.55,0),(r*1.25,tut,r*1.35),3,.015,0)
def koyun(s,o,P,Q,K,yb,zo,za):kulak(s,P,(.125,-.035,.0),.020,(.040,.005,.01),7);kuyruk(s,yb,o['g'][1],za,.17,.034,0,1,.02);s.el(P+V(0,.03,-.05),(.055,.045,.06),1,.03,1)
def keci(s,o,P,Q,K,yb,zo,za):
    kulak(s,P,(.120,-.020,.01),.020,(.036,.004,.0));kuyruk(s,yb,o['g'][1],za,-.10,.018,0,1,.03)
    for x in(1,-1):s.kap(P+V(x*.026,.035,.0),P+V(x*.050,.185,-.075),.019,.014,4,.006,1).kap(P+V(x*.050,.185,-.075),P+V(x*.085,.225,-.21),.014,.006,4,.006,1)
    b=P+K*.80;s.kap(b+V(0,-.045,-.01),b+V(0,-.150,-.02),.020,.006,3,.01,1)
def okuz(s,o,P,Q,K,yb,zo,za):
    kulak(s,P,(.27,-.035,-.02),.038,(.085,.0,.0));kuyruk(s,yb,o['g'][1],za,.62,.026,.10,1);s.el((0,yb+o['g'][1]*.98,zo-.10),(.12,.13,.24),1,.07,0).el((0,yb-.10,zo+.22),(.045,.20,.17),1,.05,1)
    for x in(1,-1):s.kap(P+V(x*.075,.065,.01),P+V(x*.235,.115,.045),.036,.026,4,.01,1).kap(P+V(x*.235,.115,.045),P+V(x*.300,.290,.085),.026,.007,4,.01,1)
def yele(s,D,P,r,h,n=7):
    for t in np.linspace(.02,1.0,n):p=D+(P-D)*t;s.el(p+V(0,r*(1.35-.45*t)+h*.10,-r*(1.05-.35*t)),(.020,h*.60,.060),3,.02,1)
def esek(s,o,P,Q,K,yb,zo,za):
    D=V(0,yb+o['g'][1]*.38,zo+.02*o['L']);kulak(s,P,(.085,.285,-.03),.038,(.045,.050,-.01));yele(s,D,P,o['boy'][1],.075);kuyruk(s,yb,o['g'][1],za,.30,.022,.10)
    for x in(1,-1):s.el((x*(o['g'][0]+.085),yb-.02,-.05),(.115,.20,.25),5,.0,0)
    s.koni([yb+o['g'][1]*.42,yb+o['g'][1]*1.13],[o['g'][0]*1.12,o['g'][0]*.50],[.27,.25],2,.0,0,cz=-.05)
def at(s,o,P,Q,K,yb,zo,za):
    D=V(0,yb+o['g'][1]*.38,zo+.02*o['L']);kulak(s,P,(.055,.175,.015),.026,(.040,.055,.0));yele(s,D,P,o['boy'][1],.13,9);c=V(0,yb+o['g'][1]*.72,za-.02);s.kap(c,c+V(0,-.10,-.10),.035,.045,3,.02,0).kap(c+V(0,-.10,-.10),c+V(0,-.72,-.08),.055,.030,3,.02,0);s.el(P+V(0,.02,.06),(.022,.035,.07),3,.015,1)
def kopek(s,o,P,Q,K,yb,zo,za):kulak(s,P,(.052,.085,-.01),.022,(.030,.030,-.005));kuyruk(s,yb,o['g'][1],za,-.24,.018,0,1,.07)
def domuz(s,o,P,Q,K,yb,zo,za): # sirt killi, dik kulakli eski irk
    for x in(1,-1):s.kap(P+V(x*.058,.055,.030),P+V(x*.082,.120,.045),.036,.034,1,.010,1).kap(P+V(x*.082,.120,.045),P+V(x*.092,.180,.075),.032,.010,1,.008,1)
    kuyruk(s,yb,o['g'][1],za,.20,.012,.03,1,.03);s.kap(P+K*.97,P+K*1.045,.046,.047,7,.006,1)
    for t in np.linspace(0,1,9):s.el((0,yb+o['g'][1]*(1.00-.06*np.sin(t*3.1)),zo+.02-t*(zo-za)*.80),(.026,.036*(1-.45*t),.085),3,.012,0)
def geyik(s,o,P,Q,K,yb,zo,za):
    kulak(s,P,(.130,.060,-.02),.028,(.040,.022,-.01));kuyruk(s,yb,o['g'][1],za,.14,.020,.035,1,.03)
def boynuzlu(s,o,P,Q,K,yb,zo,za): # alageyik erkegi: ucu yassi boynuz
    geyik(s,o,P,Q,K,yb,zo,za)
    for x in(1,-1):
        B_=P+V(x*.115,.150,-.045);C_=P+V(x*.185,.275,-.050)
        s.kap(P+V(x*.032,.045,.005),B_,.021,.017,4,.006,1).kap(B_,C_,.017,.024,4,.010,1).kap(P+V(x*.050,.070,.01),P+V(x*.085,.120,.125),.014,.009,4,.006,1).kap(B_,B_+V(x*.012,.060,.105),.013,.009,4,.006,1)
        s.el(P+V(x*.215,.400,-.055),(.020,.135,.078),4,.020,1,don=(.22,'x'))
        for z,y in((.045,.120),(-.005,.150),(-.055,.140),(-.100,.090)):s.kap(P+V(x*.215,.400+y*.55,-.055+z*.7),P+V(x*.222,.400+y*1.32,-.065+z*1.35),.014,.009,4,.010,1)
_d=dort
if YALNIZ is not None:dort=lambda ad,*a,**k:_d(ad,*a,**k) if ad in YALNIZ else None
H=[dort('koyun',dict(L=.80,H=.70,g=(.228,.226),ense=(.800,.480),burun=(.655,.650),boy=(.160,.098),kafa=(.062,.036),bac=(.050,.028,.0185),acik=1,ust=.06),koyun,.0095,.016),
 dort('keci',dict(L=.78,H=.70,g=(.150,.165),ense=(.93,.46),burun=(.790,.640),boy=(.088,.056),kafa=(.055,.032),bac=(.046,.027,.0180),ust=.26),keci,.0095),
 dort('okuz',dict(L=1.62,H=1.32,g=(.320,.340),ense=(1.30,1.04),burun=(.970,1.36),boy=(.225,.165),kafa=(.130,.082),bac=(.110,.066,.044),acik=1,ust=.32),okuz,.018),
 dort('esek',dict(L=1.12,H=1.10,g=(.215,.240),ense=(1.325,.800),burun=(1.045,1.140),boy=(.150,.088),kafa=(.092,.054),bac=(.074,.043,.0285),acik=1,ust=.31),esek,.0145),
 dort('at',dict(L=1.52,H=1.38,g=(.275,.305),ense=(1.740,1.060),burun=(1.365,1.420),boy=(.205,.110),kafa=(.108,.062),bac=(.098,.055,.036),ust=.20),at,.0175),
 dort('kopek',dict(L=.62,H=.55,g=(.102,.122),ense=(.655,.350),burun=(.585,.530),boy=(.080,.058),kafa=(.060,.026),bac=(.042,.025,.0170),ust=.12),kopek,.0085),
 dort('domuz',dict(L=.98,H=.72,g=(.180,.215),ense=(.635,.545),burun=(.425,.835),boy=(.180,.135),kafa=(.108,.052),bac=(.068,.036,.0240),ust=.20),domuz,.0105),
 dort('geyik',dict(L=1.10,H=.86,g=(.160,.185),ense=(1.130,.700),burun=(1.000,.905),boy=(.115,.060),kafa=(.064,.034),bac=(.060,.032,.0195),acik=1,ust=.12),geyik,.0105),
 dort('boynuzlu',dict(L=1.16,H=.92,g=(.170,.195),ense=(1.215,.735),burun=(1.080,.950),boy=(.128,.068),kafa=(.069,.037),bac=(.063,.034,.0205),acik=1,ust=.66),boynuzlu,.0110)]
J=json.load(open(f'{C}/canli.json'));E={h['ad']:h for h in J['hayvan']};E.update({h['ad']:h for h in H if h});J['hayvan']=list(E.values());json.dump(J,open(f'{C}/canli.json','w'),indent=1)
