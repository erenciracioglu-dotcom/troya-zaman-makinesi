# Poly Haven agac/cali modellerinden (CC0) hafif oyun modelleri: yaprak kumeleri kart dokusuna pisirilir, govde sadelestirilir.
# Kullanim: python agac_hazirla.py <model_klasoru> <proje_kok> <node_modules>   (numpy, scipy, opencv, node + meshoptimizer gerekir)
import json,sys,os,subprocess,tempfile
import numpy as np,cv2
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
from scipy.cluster.vq import kmeans2
from scipy.spatial import cKDTree
KL,KOK,NM=sys.argv[1:4];CIK=os.path.join(KOK,'varlik','bitki');os.makedirs(CIK,exist_ok=True);rg=np.random.default_rng(5)
def yuk(m):
    g=json.load(open(f'{KL}/{m}/{m}.gltf'));b=open(f'{KL}/{m}/{m}.bin','rb').read();T={5126:np.float32,5123:np.uint16,5125:np.uint32};N={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}
    def ac(i):
        a=g['accessors'][i];v=g['bufferViews'][a['bufferView']];o=v.get('byteOffset',0)+a.get('byteOffset',0);t=T[a['componentType']];n=N[a['type']];s=v.get('byteStride',n*np.dtype(t).itemsize);k=a['count'];return np.ndarray((k,n),t,b,o,(s,np.dtype(t).itemsize)).copy()
    R=[]
    for q,nd in enumerate(g['nodes']):
        if 'mesh' not in nd:continue
        t=np.array(nd.get('translation',[0,0,0]),np.float32)
        for p in g['meshes'][nd['mesh']]['primitives']:
            mt=g['materials'][p['material']];im=g['images'][g['textures'][mt['pbrMetallicRoughness']['baseColorTexture']['index']]['source']]['uri'];R.append(dict(mt=mt['name'],P=ac(p['attributes']['POSITION']).astype(np.float32),N=ac(p['attributes']['NORMAL']).astype(np.float32),U=ac(p['attributes']['TEXCOORD_0']).astype(np.float32),I=ac(p['indices']).reshape(-1,3).astype(np.int64),im=f'{KL}/{m}/{im}',nd=q))
    return R
lin=lambda x:np.where(x<=.04045,x/12.92,((x+.055)/1.055)**2.4)
def doku(p,_c={}):
    if p not in _c:_c[p]=lin(cv2.imread(p)[...,::-1].astype(np.float32)/255)
    return _c[p]
def bil(I,n):
    k,l=connected_components(coo_matrix((np.ones(len(I)*2,np.int8),(np.r_[I[:,0],I[:,1]],np.r_[I[:,1],I[:,2]])),shape=(n,n)),directed=False);return k,l
def sadelestir(P,U,I,hedef,hata=.05):
    d=tempfile.mkdtemp();P.astype(np.float32).tofile(d+'/p');I.astype(np.uint32).tofile(d+'/i');open(d+'/s.mjs','w').write(f"import fs from 'node:fs';import {{MeshoptSimplifier as M}} from '{NM}/meshoptimizer/index.js';await M.ready;const b=x=>{{const q=fs.readFileSync(x);return q.buffer.slice(q.byteOffset,q.byteOffset+q.byteLength);}};const p=new Float32Array(b('{d}/p')),i=new Uint32Array(b('{d}/i'));let [r,e]=M.simplify(i,p,3,{hedef*3},{hata},['Prune']);if(r.length>{hedef*3}*1.3)[r,e]=M.simplifySloppy(r,p,3,null,{hedef*3},{hata}*4);fs.writeFileSync('{d}/o',Buffer.from(r.buffer,r.byteOffset,r.byteLength));")
    subprocess.run(['node',d+'/s.mjs'],check=True);return np.fromfile(d+'/o',np.uint32).reshape(-1,3).astype(np.int64)
def birim(a):return a/np.maximum(np.linalg.norm(a,axis=-1,keepdims=True),1e-9)
def pisir(tris,cx,o,yan,boy,S=256,SS=3):
    # tris: (kose 3x3, uv 3x2, doku, normal) listesi dizi halinde; cx kume merkezi, o yukari, yan sag
    n=np.cross(yan,o);T=S*SS;P,UV,TX,NR=tris;q=P-cx;x=q@yan;y=q@o;z=q@n;sira=np.argsort(z.mean(1));im=np.zeros((T,T,3),np.float32);nm=np.zeros((T,T,3),np.float32);al=np.zeros((T,T),np.uint8);zz=z.mean(1);z0,z1=zz.min(),zz.max()
    px=np.stack([(x/boy+.5)*T,(.5-y/boy)*T],-1);uvm=UV.mean(1)%1
    for k in sira:
        d=TX[k];h,w=d.shape[:2];e1=px[k][1]-px[k][0];e2=px[k][2]-px[k][0];det=e1[0]*e2[1]-e1[1]*e2[0]
        if abs(det)>90: # buyuk ucgen: doku piksel piksel okunur (siyah = seffaf)
            x0,y0=np.maximum(np.floor(px[k].min(0)).astype(int),0);x1,y1=np.minimum(np.ceil(px[k].max(0)).astype(int),T-1)
            if x1<=x0 or y1<=y0:continue
            gx,gy=np.meshgrid(np.arange(x0,x1+1)+.5,np.arange(y0,y1+1)+.5);a_=((gx-px[k][0][0])*e2[1]-(gy-px[k][0][1])*e2[0])/det;b_=(e1[0]*(gy-px[k][0][1])-e1[1]*(gx-px[k][0][0]))/det;ic=(a_>=0)&(b_>=0)&(a_+b_<=1)
            if not ic.any():continue
            uu=UV[k][0]+a_[ic][:,None]*(UV[k][1]-UV[k][0])+b_[ic][:,None]*(UV[k][2]-UV[k][0]);uu%=1;rr=d[np.minimum(h-1,(uu[:,1]*h).astype(int)),np.minimum(w-1,(uu[:,0]*w).astype(int))];ok=rr.sum(1)>.012;f=.60+.40*(zz[k]-z0)/max(1e-5,z1-z0);nn=NR[k];nn=nn if nn@n>0 else -nn;yy,xx=np.where(ic);yy=yy[ok]+y0;xx=xx[ok]+x0;im[yy,xx]=rr[ok]*f;nm[yy,xx]=(nn@yan,nn@o,nn@n);al[yy,xx]=255;continue
        r=d[min(h-1,int(uvm[k,1]*h)),min(w-1,int(uvm[k,0]*w))]
        if r.sum()<.012:continue
        f=.60+.40*(zz[k]-z0)/max(1e-5,z1-z0);c=np.round(px[k]*16).astype(np.int32);nn=NR[k];nn=nn if nn@n>0 else -nn;cv2.fillConvexPoly(im,c,tuple(map(float,r*f)),cv2.LINE_8,4);cv2.fillConvexPoly(nm,c,(float(nn@yan),float(nn@o),float(nn@n)),cv2.LINE_8,4);cv2.fillConvexPoly(al,c,255,cv2.LINE_8,4)
    a=al.astype(np.float32)/255;kk=lambda q:cv2.resize(q,(S,S),interpolation=cv2.INTER_AREA);A=kk(a);C=kk(im*a[...,None]);M=kk(nm*a[...,None]);w=np.maximum(A,1e-4)[...,None];C/=w;M/=w
    # seffaf yerlere renk tasir
    m=(A>.25).astype(np.float32);R=C*m[...,None];W=m.copy();o1,w1=R.copy(),W.copy()
    for s in(3,7,17,41,99):
        b=cv2.GaussianBlur(R,(0,0),s);bw=cv2.GaussianBlur(W,(0,0),s);e=w1<.5;ok=e&(bw>1e-4);o1[ok]=(b[ok]/bw[ok][:,None]);w1[ok]=1
    o1[w1<.5]=R.sum((0,1))/max(1,W.sum());M[A<.05]=(0,0,1);return o1,birim(M),A
def agac(ad,m,nd=None,kume=(900,230),kart=(3,2),dal_min=.55,dal_hedef=3200,govde_hedef=4200,boyk=1.25,renk=(1,1,1),sat=1.):
    R=[r for r in yuk(m) if nd is None or r['nd']==nd];yap=[r for r in R if 'leaves' in r['mt']];dal=[r for r in R if 'branch' in r['mt'] or 'twig' in r['mt']];gov=[r for r in R if r not in yap and r not in dal]
    rk=np.array(renk,np.float32)
    # yaprak kumeleri
    C=[];TP=[];TU=[];TN=[];TI=[];TX=[];of=0
    for r in yap:
        k,l=bil(r['I'],len(r['P']));t=l[r['I'][:,0]];c=np.zeros((k,3));q=r['P'][r['I']].mean(1);s=np.bincount(t,minlength=k)
        for a in range(3):c[:,a]=np.bincount(t,q[:,a],k)/np.maximum(s,1)
        C.append(c);TP.append(r['P'][r['I']]);TU.append(r['U'][r['I']]);TN.append(birim(r['N'][r['I']].mean(1)));TI.append(t+of);TX+= [doku(r['im'])]*len(t);of+=k
    C=np.vstack(C);TP=np.vstack(TP);TU=np.vstack(TU);TN=np.vstack(TN);TI=np.concatenate(TI);gc=np.array([C[:,0].mean(),np.percentile(C[:,1],38),C[:,2].mean()]);print(ad,'yaprak',len(C),'merkez',gc.round(2))
    dP=[];dU=[];dN=[];dX=[]
    for r in dal:dP.append(r['P'][r['I']]);dU.append(r['U'][r['I']]);dN.append(birim(r['N'][r['I']].mean(1)));dX+=[doku(r['im'])]*len(r['I'])
    if dP:dP=np.vstack(dP);dU=np.vstack(dU);dN=np.vstack(dN)
    lod=[];mrk=[]
    for K in kume:
        m0,l=kmeans2(C.astype(np.float64),K,minit='++',seed=3,iter=8);s=np.bincount(l,minlength=K);iy=s>=max(3,len(C)/K*.15);mrk.append((m0,l,iy))
    # 16 kart dokusu: orta buyuklukte kumelerden
    m0,l,iy=mrk[0];s=np.bincount(l,minlength=len(m0));ada=np.where(iy&(s>np.percentile(s[iy],35))&(s<np.percentile(s[iy],92)))[0];ada=rg.choice(ada,16,replace=False);A=np.zeros((1024,1024,3),np.float32);NM_=np.zeros((1024,1024,3),np.float32);AL=np.zeros((1024,1024),np.float32);dt=cKDTree(dP.mean(1)) if len(dP) else None;yc=np.array([np.linalg.norm(C[l==k]-m0[k],axis=1).max() for k in ada]);boy0=float(np.median(yc))*2*1.18
    for i,k in enumerate(ada):
        t=l[TI]==k;o=birim(m0[k]-gc);o=birim(o+np.array([0,.35,0]));h=np.array([.3,1,.2]) if abs(o[1])<.9 else np.array([1,0,0]);yan=birim(np.cross(h,o));tr=[TP[t],TU[t],[TX[j] for j in np.where(t)[0]],TN[t]]
        if dt is not None:
            q=np.array(dt.query_ball_point(m0[k],boy0*.48));
            if len(q):tr=[np.vstack([tr[0],dP[q]]),np.vstack([tr[1],dU[q]]),tr[2]+[dX[j] for j in q],np.vstack([tr[3],dN[q]])]
        c,n,a=pisir(tr,m0[k],o,yan,boy0);y,x=(i//4)*256,(i%4)*256;A[y:y+256,x:x+256]=c;NM_[y:y+256,x:x+256]=n;AL[y:y+256,x:x+256]=a
    A=A*rk;g=A@np.array([.3,.6,.1],np.float32);A=np.clip(g[...,None]+(A-g[...,None])*sat,0,1);ort=A[AL>.5].mean(0);print('  yaprak rengi',ort.round(3),'doluluk',(AL>.5).mean().round(2))
    out=np.dstack([np.sqrt(A)[...,::-1]*255,AL*255]).round().astype(np.uint8);cv2.imwrite(f'{CIK}/{ad}_yaprak.webp',out,[cv2.IMWRITE_WEBP_QUALITY,92]);cv2.imwrite(f'{CIK}/{ad}_yaprak_n.jpg',np.clip(np.dstack([NM_[...,2]*.5+.5,NM_[...,1]*.5+.5,NM_[...,0]*.5+.5])*255,0,255).astype(np.uint8),[cv2.IMWRITE_JPEG_QUALITY,90,cv2.IMWRITE_JPEG_SAMPLING_FACTOR,cv2.IMWRITE_JPEG_SAMPLING_FACTOR_444])
    # govde dokusu
    if gov:
        gd=doku(gov[0]['im'])*1.0;cv2.imwrite(f'{CIK}/{ad}_govde.jpg',(np.sqrt(np.clip(gd,0,1))[...,::-1]*255).astype(np.uint8),[cv2.IMWRITE_JPEG_QUALITY,88]);nf=[f for f in os.listdir(f'{KL}/{m}/textures') if 'nor_gl' in f and 'leaves' not in f and 'branch' not in f][0];cv2.imwrite(f'{CIK}/{ad}_govde_n.jpg',cv2.imread(f'{KL}/{m}/textures/{nf}'),[cv2.IMWRITE_JPEG_QUALITY,88,cv2.IMWRITE_JPEG_SAMPLING_FACTOR,cv2.IMWRITE_JPEG_SAMPLING_FACTOR_444])
    for L,(m0,l,iy) in enumerate(mrk):
        V=[];Nr=[];Uv=[];Tp=[];Ix=[];n0=0
        def ekle(P,N,U,t,I):
            nonlocal n0
            V.append(P);Nr.append(N);Uv.append(U);Tp.append(np.full(len(P),t,np.float32));Ix.append(I+n0);n0+=len(P)
        gh=int(govde_hedef*(1 if L==0 else .22))
        for r in gov:
            I=sadelestir(r['P'],r['U'],r['I'],max(60,int(gh*len(r['I'])/sum(len(q['I']) for q in gov))));u,iv=np.unique(I,return_inverse=True);ekle(r['P'][u],r['N'][u],r['U'][u],0,iv.reshape(-1,3))
        for r in dal:
            k,lb=bil(r['I'],len(r['P']));t=lb[r['I'][:,0]];mn=np.full((k,3),1e9);mx=np.full((k,3),-1e9);np.minimum.at(mn,lb,r['P']);np.maximum.at(mx,lb,r['P']);uzn=np.linalg.norm(mx-mn,axis=1);sec=uzn>dal_min*(1 if L==0 else 1.5);J=r['I'][sec[t]]
            if len(J)<20:continue
            I=sadelestir(r['P'],r['U'],J,int(dal_hedef*(1 if L==0 else .12)),.12);u,iv=np.unique(I,return_inverse=True);uv=r['U'][u].copy();ekle(r['P'][u],r['N'][u],uv,.5,iv.reshape(-1,3))
        K=np.where(iy)[0];kn=kart[L];
        for k in K:
            c=m0[k];rd=np.linalg.norm(C[l==k]-c,axis=1);b=np.percentile(rd,94)*2*boyk;o=birim(c-gc);o=birim(o+np.array([0,.30,0])+rg.normal(0,.22,3));h=birim(rg.normal(0,1,3));y0=birim(np.cross(h,o));z0=np.cross(y0,o);ti=int(rg.integers(16));ux,uy=(ti%4)/4,(ti//4)/4;fl=rg.random()<.5
            for j in range(kn):
                if j<2:
                    an=j*np.pi/2+rg.normal(0,.2);yn=y0*np.cos(an)+z0*np.sin(an);yk=o
                else:yn,yk=y0,birim(z0+o*.35)
                w=b*rg.uniform(.92,1.12);q=np.array([[-.5,-.5],[.5,-.5],[.5,.5],[-.5,.5]])*w;P=c+q[:,:1]*yn+q[:,1:]*yk;cn=np.cross(yn,yk);kur=birim((P-gc)+np.array([0,.25,0]));cn=cn if cn@birim(c-gc)>0 else -cn;Nn=birim(kur*.82+cn*.30);pd=.004;U=np.array([[ux+pd,uy+.25-pd],[ux+.25-pd,uy+.25-pd],[ux+.25-pd,uy+pd],[ux+pd,uy+pd]]);U=U[[1,0,3,2]] if fl else U;ekle(P.astype(np.float32),Nn.astype(np.float32),U.astype(np.float32),1+.9*float(np.clip(np.linalg.norm(c-gc)/2.2,0,1)),np.array([[0,1,2],[0,2,3]]))
        V=np.vstack(V).astype(np.float32);Nr=np.vstack(Nr);Uv=np.vstack(Uv);Tp=np.concatenate(Tp);Ix=np.vstack(Ix).astype(np.uint32);V[:,1]-=0
        with open(f'{CIK}/{ad}_{L}.bin','wb') as f:
            f.write(np.array([len(V),len(Ix)*3],np.uint32).tobytes());f.write(V.tobytes());f.write(np.clip(Nr*127,-127,127).round().astype(np.int8).tobytes() if 0 else np.dstack([np.clip(Nr*127,-127,127).round().astype(np.int8)[None],np.zeros((1,len(V),1),np.int8)])[0].astype(np.int8).tobytes());f.write(np.hstack([Uv,Tp[:,None]]).astype(np.float32).tobytes());f.write(Ix.tobytes())
        lod.append({'kose':len(V),'ucgen':len(Ix)});print('  lod',L,'ucgen',len(Ix),'kart',len(K)*kn,'boy',V.min(0).round(2),V.max(0).round(2))
    return {'ad':ad,'kaynak':m,'lod':lod,'min':V.min(0).round(3).tolist(),'max':V.max(0).round(3).tolist(),'govde':bool(gov)}
if __name__=='__main__':
    SEC=sys.argv[4].split(',') if len(sys.argv)>4 else None
    _agac=agac
    def agac(ad,*a,**k):
        if SEC and ad not in SEC:return next(x for x in json.load(open(f'{CIK}/bitki.json'))['turler'] if x['ad']==ad)
        return _agac(ad,*a,**k)
    B=[agac('mese','island_tree_01',kume=(760,190),renk=(.80,.88,.72),sat=.92),agac('zeytin','island_tree_02',kume=(620,160),renk=(.95,.98,1.02),sat=.62),agac('sogut','tree_small_02',kume=(720,180),renk=(1.0,1.0,.85),sat=.9,dal_min=.5),
       agac('cali1','searsia_lucida',nd=0,kume=(130,46),dal_hedef=300,govde_hedef=900,dal_min=.4,renk=(.80,.88,.70)),agac('cali2','searsia_burchellii',nd=1,kume=(190,60),dal_hedef=400,govde_hedef=1100,dal_min=.6,renk=(.85,.88,.68)),agac('cali3','othonna_cerarioides',nd=0,kume=(120,44),dal_hedef=300,govde_hedef=700,renk=(.85,.9,.8),sat=.8)]
    json.dump({'kaynak':'Poly Haven (CC0): island_tree_01, island_tree_02, tree_small_02, searsia_lucida, searsia_burchellii, othonna_cerarioides','turler':B},open(f'{CIK}/bitki.json','w'),indent=1)
