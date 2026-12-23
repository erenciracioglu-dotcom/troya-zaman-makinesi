"""Butun donemlerin zemin yuzeylerini, ova ve kiyi alanlarini uretir -> varlik/arazi/
Girdi: veri/zemin.json, veri/yapilar.json, veri/kiyi.json, DEM izgaralari (dem_kirp.py), kiyi maskeleri.
Kullanim: python araclar/arazi_uret.py [dem_klasoru] [kiyi_maske_klasoru]"""
import json,os,sys,math
import numpy as np
from scipy.interpolate import RBFInterpolator
from scipy import ndimage as nd
from PIL import Image,ImageDraw
K=os.path.dirname(os.path.abspath(__file__))+'/../'
DEM=(sys.argv[1] if len(sys.argv)>1 else K+'arastirma/ham/dem')+'/'; MSK=(sys.argv[2] if len(sys.argv)>2 else K+'arastirma/ham/kiyi')+'/'
CIK=K+'varlik/arazi/'; os.makedirs(CIK,exist_ok=True)
ZJ=json.load(open(K+'veri/zemin.json',encoding='utf-8')); YJ=json.load(open(K+'veri/yapilar.json',encoding='utf-8'))['yapilar']
TH=math.radians(5.57764016*0.9); CO,SI=math.cos(TH),math.sin(TH)
def sdk2yer(R,H): r=np.asarray(R)-9300.0; h=np.asarray(H)-10700.0; return r*CO-h*SI, r*SI+h*CO      # x dogu, y kuzey
def yer2sdk(x,y): return 9300.0+x*CO+y*SI, 10700.0-x*SI+y*CO
sm=lambda a,b,v: (lambda t:t*t*(3-2*t))(np.clip((v-a)/(b-a),0,1))
# ---------------------------------------------------------------- uzak + orta arazi, aluvyon ovasi
U=np.load(DEM+'uzak.npy'); O=np.load(DEM+'orta.npy'); UB,OB=24576.0,2560.0; NU=U.shape[0]; NO=O.shape[0]; pu=UB/NU
us=nd.gaussian_filter(U,1.2); gy,gx=np.gradient(us,pu); m=(us<17)&(np.hypot(gx,gy)<0.02)&(us>-1)
lab,_=nd.label(m); yr=lambda x,y:(int((UB/2-y)/pu),int((x+UB/2)/pu)); L={lab[yr(*p)] for p in [(-1500,1500),(1800,1500),(-3500,3500)]}-{0}
alv=np.isin(lab,list(L)); alv=nd.binary_closing(nd.binary_opening(alv),iterations=3); alv=nd.binary_fill_holes(alv)
dny=(U<=0.05); dny=nd.binary_opening(dny,iterations=1)
def sdf(mask,p): return (nd.distance_transform_edt(mask)-nd.distance_transform_edt(~mask))*p   # + icerde
kenar=nd.gaussian_filter(sdf(alv|dny,pu),0.8)       # ova/deniz kenarindan iceri uzaklik (m)
def ornek(a,B,x,y,o=1):
    n=a.shape[0]; return nd.map_coordinates(a,[(B/2-y)/B*n-0.5,(x+B/2)/B*n-0.5],order=o,mode='nearest')
EGIM=0.16                                            # ovanin altinda kalan yamac egimi (tahmin)
def gomulu(z,x,y): return z-EGIM*np.maximum(0,ornek(kenar,UB,x,y))
# ---------------------------------------------------------------- cekirdek (tepe) yuzeyleri
CB,NC=384.0,640; pc=CB/NC; ax=(np.arange(NC)+.5)*pc-CB/2; X,Y=np.meshgrid(ax,-ax); Rg,Hg=yer2sdk(X,Y)
dem0=nd.gaussian_filter(ornek(O,OB,X,Y),4.0); demg=gomulu(dem0,X,Y)
def poli(P,buyut=0.0):
    """SDK cokgeninin isaretli uzakligi (m, icerisi +)"""
    ss=2; x,y=sdk2yer([p[0] for p in P],[p[1] for p in P]); im=Image.new('L',(NC*ss,NC*ss),0)
    ImageDraw.Draw(im).polygon([((a+CB/2)/pc*ss,(CB/2-b)/pc*ss) for a,b in zip(x,y)],fill=1)
    d=sdf(np.array(im)>0,pc/ss); return d.reshape(NC,ss,NC,ss).mean((1,3))+buyut
B={e['id']:e for e in YJ}; h=lambda i:B[i]['hat']['n']
def birlestir(*L):
    o=[]; [o.extend(l) for l in L]; return o
KVI=birlestir(h('VI.sur.kuzeybati'),h('VI.sur.bati'),h('VI.sur.guneybati'),[[9325.8,10620.5],[9335.0,10622.0]],h('VI.sur.guneydogu'),h('VI.sur.dogu'),[[9389.5,10694.0]],h('VI.sur.dogukuzey')[1:],[[9391.4,10727],[9393,10733],[9390.5,10740],[9386.6,10746.5]],h('VI.sur.kuzey'))
KII=birlestir(*[h('II.sur.'+a) for a in('guney','dogu','kuzey','kuzeybati','bati')]);KIIa=birlestir(*[h('II.a.sur.'+a) for a in('guney','dogu1','dogu2','kuzeydogu','kuzey1','kuzey2','bati')]);KIIb=birlestir(*[h('II.b.sur.'+a) for a in('guney','dogu','kuzey','kuzeybati','bati')])
KI=birlestir(h('I.sur.gec.set'),[[9294.9,10697.6],[9304.5,10698.6]],h('I.sur.guneydogu')[1:],h('I.sur.gec.kuzey'),h('I.sur.bati')[1:]);KIo=birlestir(h('I.sur.guney'),h('I.sur.guneydogu'),h('I.sur.kuzey.dogu'),h('I.sur.kuzey.m')[1:],h('I.sur.kuzey.bati')[1:],h('I.sur.bati')[1:])
KIX=[[9391.0,10650.2],[9294.0,10672.6],[9304.5,10757.6],[9374.0,10744.6],[9406.6,10741.0]]
dVI,dII,dI,dIX=poli(KVI),poli(KII),poli(KI),poli(KIX); ICDIS={'I':(dI,1.4),'Io':(poli(KIo),1.0),'II':(dII,2.0),'III':(dII,2.0),'IIa':(poli(KIIa),1.4),'IIb':(poli(KIIb),1.5),'VI':(dVI,2.3),'VIIa':(dVI,2.3),'VIIb':(dVI,2.3),'IX':(dIX,1.2)}
def dval(d,R,H): x,y=sdk2yer(R,H); return ornek(d,CB,np.asarray(x),np.asarray(y))
# uzak capalar: DEM (tepeden 45 m'den uzakta)
gx_,gy_=np.meshgrid(np.arange(-186,187,24.0),np.arange(-186,187,24.0)); gr,gh=yer2sdk(gx_.ravel(),gy_.ravel()); k=dval(dVI,gr,gh)<-45; CAPA=np.c_[gr[k],gh[k],ornek(demg,CB,gx_.ravel()[k],gy_.ravel()[k])]
def rbf(P,yum=0.0):
    P=np.asarray(P,float); f=RBFInterpolator(P[:,:2],P[:,2],kernel='linear',smoothing=yum,neighbors=min(60,len(P)))
    s=4; Rs,Hs=Rg[::s,::s],Hg[::s,::s]; z=f(np.c_[Rs.ravel(),Hs.ravel()]).reshape(Rs.shape); z=nd.zoom(z,s,order=1,grid_mode=True,mode='nearest'); return nd.gaussian_filter(z,2.2)
DG=np.array([p[:3] for p in ZJ['yuzeyler']['dogal']['n']],float)
def karistir(z): w=sm(140,186,np.maximum(np.abs(X),np.abs(Y))); return z*(1-w)+demg*w
S={'dogal':karistir(rbf(np.vstack([DG,CAPA])))}
def taban_z(e):
    t=e.get('taban'); return t if isinstance(t,(int,float)) else None
def basamakla(z,h,D=6.5,ic=1.15):
    P=np.array(h['n'],float); x,y=sdk2yer(P[:,0],P[:,1]); n=len(P); U_=np.broadcast_to(np.asarray(h['ust'],float),(n,)) if np.ndim(h['ust'])==0 else np.array(h['ust'],float); A_=np.broadcast_to(np.asarray(h['alt'],float),(n,)) if np.ndim(h['alt'])==0 else np.interp(np.linspace(0,1,n),np.linspace(0,1,len(h['alt'])),h['alt'])
    en=np.full(X.shape,1e9); isr=np.zeros(X.shape); us=np.zeros(X.shape); al=np.zeros(X.shape); uc=np.zeros(X.shape); mx,my=sdk2yer(9300.,10705.)
    for i in range(n-1):
        ax_,ay_=x[i],y[i]; dx,dy=x[i+1]-ax_,y[i+1]-ay_; L2=dx*dx+dy*dy; t0=((X-ax_)*dx+(Y-ay_)*dy)/L2; t=np.clip(t0,0,1); px,py=X-ax_-dx*t,Y-ay_-dy*t; d=np.hypot(px,py); m=d<en; yn=np.sign(dx*(my-ay_)-dy*(mx-ax_)); s=np.sign(dx*(Y-ay_)-dy*(X-ax_))*yn
        en=np.where(m,d,en); isr=np.where(m,s,isr); us=np.where(m,U_[i]+(U_[i+1]-U_[i])*t,us); al=np.where(m,A_[i]+(A_[i+1]-A_[i])*t,al); L=math.sqrt(L2); tas=np.maximum(np.where(i==0,-t0*L,0),np.where(i==n-2,(t0-1)*L,0)); uc=np.where(m,np.maximum(tas,0),uc)
    s=en*isr-(ic if not h.get('ev') else .25); w=sm(D,1.2,np.abs(s))*sm(1.6 if not h.get('ev') else .7,0.0,uc); w=np.where(s>0,0.0,w) if h.get('ev') else w; hd=np.where(s>0,us,al); return z*(1-w)+hd*w   # 'ev': yuksekligi evin kendi duvari tutar, yalniz dis zemin indirilir
def rampala(z,b):
    x,y=sdk2yer([b['a'][0],b['b'][0]],[b['a'][1],b['b'][1]]); dx,dy=x[1]-x[0],y[1]-y[0]; L=math.hypot(dx,dy); t=((X-x[0])*dx+(Y-y[0])*dy)/L/L; o=np.abs((X-x[0])*dy-(Y-y[0])*dx)/L; w=sm(b['w']/2+.9,b['w']/2-.1,o)*sm(-.12,.0,t)*sm(1.12,1.0,t); return z*(1-w)+(b['za']+(b['zb']-b['za'])*np.clip(t,0,1)-.10)*w
SURLU={'III':('II',),'I':('I','Ij','Io'),'Io':('Io',),'II':('II',),'IIa':('IIa',),'IIb':('IIb',),'VI':('VI',),'VIIa':('VI',),'VIIb':('VI',)}
DL=lambda e:{'Ib':'Io','In':'I'}.get(e.get('dilim'),e.get('dilim')) or ('Io' if e['evre']=='I' else e['evre'])   # alt evrenin zemini kendi katmanindadir
def dibe_kadar(z,ad):
    """kazida olculen duvar dibi kotu zeminin ustunde kaliyorsa disariya sevli bir dolgu eklenir: duvar havada durmasin"""
    for e in YJ:
        if e['tur']!='sur' or DL(e) not in SURLU[ad] or e.get('taban') is None: continue
        P=e['hat']['n'];n=len(P);tb=e['taban'] if isinstance(e['taban'],list) else [e['taban']]*n;sev=e['olcu'].get('sev',{}).get('d',0);tp=e.get('tepe') or [t+e['olcu'].get('alt_yukseklik',{}).get('d',2) for t in tb];x,y=sdk2yer([p[0] for p in P],[p[1] for p in P]);en=np.full(X.shape,1e9);kt=np.zeros(X.shape);dis=np.zeros(X.shape);ayk=np.zeros(X.shape)
        for i in range(n-1):
            dx,dy=x[i+1]-x[i],y[i+1]-y[i];L=math.hypot(dx,dy);t=np.clip(((X-x[i])*dx+(Y-y[i])*dy)/L/L,0,1);d=np.hypot(X-x[i]-dx*t,Y-y[i]-dy*t);m=d<en;en=np.where(m,d,en);kt=np.where(m,tb[i]+(tb[i+1]-tb[i])*t,kt);ayk=np.where(m,sev*((tp[i]-tb[i])+((tp[i+1]-tb[i+1])-(tp[i]-tb[i]))*t),ayk);dis=np.where(m,((X-x[i])*dy-(Y-y[i])*dx)/L,dis)
        sd=np.sign(dis)*en;u=en-ayk;h=kt+.32-.30*np.maximum(u-1.4,0);w=sm(-.3,.2,sd)*sm(15,9,u);z=z+nd.gaussian_filter(np.maximum(h-z,0)*w,1.0)
    return z
def yolla(z,p):
    """yol ekseni boyunca verilen kotlar: yolun icinde kesin, kenarda 1,6 m'de araziye karisir"""
    N=p['n'];x,y=sdk2yer([q[0] for q in N],[q[1] for q in N]);en=np.full(X.shape,1e9);kt=np.zeros(X.shape);uc=np.zeros(X.shape)
    for i in range(len(N)-1):
        dx,dy=x[i+1]-x[i],y[i+1]-y[i];L2=dx*dx+dy*dy;t0=((X-x[i])*dx+(Y-y[i])*dy)/L2;t=np.clip(t0,0,1);d=np.hypot(X-x[i]-dx*t,Y-y[i]-dy*t);m=d<en;en=np.where(m,d,en);kt=np.where(m,N[i][2]+(N[i+1][2]-N[i][2])*t,kt);L=math.sqrt(L2);uc=np.where(m,np.maximum(np.where(i==0,-t0*L,0),np.where(i==len(N)-2,(t0-1)*L,0)),uc)
    w=sm(p['w']/2+1.6,p['w']/2,en)*sm(1.5,0.,np.maximum(uc,0));return z*(1-w)+kt*w
def yuzey(ad):
    P=np.array([p[:3] for p in ZJ['yuzeyler'][ad]['n']],float)
    if ad in ICDIS:
        d,kal=ICDIS[ad]; ic=dval(d,P[:,0],P[:,1])>0; dgd=dval(d,DG[:,0],DG[:,1])
        Pd=P[~ic]; q=DG[dgd<-1.0]
        if len(Pd): q=q[[np.min(np.hypot(Pd[:,0]-a,Pd[:,1]-b))>(13 if ad!='IX' else 24) for a,b,_ in q]]
        z1=rbf(P[ic]); z2=rbf(np.vstack([Pd,q,CAPA])); w=sm(-0.8,0.8,d-kal); z=z2*(1-w)+z1*w
    else:
        q=DG[[np.min(np.hypot(P[:,0]-a,P[:,1]-b))>14 for a,b,_ in DG]]; q=q[dval(dVI,q[:,0],q[:,1])<(6 if ad!='1870' else -8)]
        if ad in('III','IV','V'): pass
        z=rbf(np.vstack([P,q,CAPA]))
        if ad=='1870': z=nd.gaussian_filter(z,5.0)      # bin yilda akip yumusamis tepe
    for e in YJ:                                         # teras duvarlari: zemin duvarin arkasinda basamak yapar
        if e['tur']=='teras' and e['evre']==ad:
            for h in e['hatlar']: z=basamakla(z,h)
            for b in e.get('basamak',[]): z=rampala(z,b)
    dz=ZJ['yuzeyler'][ad].get('duzle')
    if dz:
        for e in (YJ if dz not in('II','IIa','IIb') else sorted([a for a in YJ if a['evre']=='II' and a['tur'] in('ev','kapi_yapi') and taban_z(a) is not None and not a['id'].startswith(('II.a.kapi','II.b.kapi'))],key=lambda a:-taban_z(a))):
            if DL(e)!=dz or taban_z(e) is None: continue
            if 'cati' in e: C=e['cati']
            elif 'dik' in e and e['tur'] in('ev_basit',):
                q=e['dik']; A=math.radians(q['a']); u=np.array([math.cos(A),math.sin(A)]); v=np.array([-u[1],u[0]]); o=np.array(q['c']); C=[o+u*q['l']/2+v*q['w']/2,o-u*q['l']/2+v*q['w']/2,o-u*q['l']/2-v*q['w']/2,o+u*q['l']/2-v*q['w']/2]
            else: continue
            ic_=0.0 if 'cati' in e else 0.3; m_=poli(C); f_=taban_z(e)-(.07 if dz in('III','IV','V') else .02); w=np.where(z>f_,sm(ic_-.38,ic_+.42,m_),sm(ic_,ic_+0.8,m_)); z=z*(1-w)+np.where(z>f_+.1,f_-.43*(1-sm(.55,1.25,m_)),f_)*w   # gecis duvarin kalinligi icinde kalir; sokaktan alcak evde duvar dibi biraz daha oyulur ki toprak tabanin ustune cikmasin
        # kapi yollarini yumusat
        for e in YJ:
            if e['tur']=='kapi' and e['evre']==dz: w=sm(-3.0,0.5,poli(e['yol'])); z=z*(1-w)+nd.gaussian_filter(z,3.4)*w
    for q in ZJ['yuzeyler'][ad].get('dolgu',[]):
        w=sm(-.1,.9,poli(q['alan'],1.8)); ax_,ay_=sdk2yer(q['a'][0],q['a'][1]); bx_,by_=sdk2yer(q['b'][0],q['b'][1]); t_=np.clip(((X-ax_)*(bx_-ax_)+(Y-ay_)*(by_-ay_))/((bx_-ax_)**2+(by_-ay_)**2),0,1); z=z*(1-w)+(q['a'][2]+(q['b'][2]-q['a'][2])*t_)*w   # duvarla cevrili dolmus alan: basamak duvarin kalinligi icinde kalir
    for e in YJ:                                         # kot verilen sokaklar: ekseni boyunca kesin, yanlarda araziye karisir
        if e['tur']=='yol' and e['evre']==ad:
            for q in e['yollar']:
                if q.get('z'): z=yolla(z,{'w':q['w'],'n':[[*a,b] for a,b in zip(q['n'],q['z'])]})
    if ad in SURLU: z=dibe_kadar(z,ad)
    for e in YJ:
        if e.get('profil') and DL(e)==ad: z=yolla(z,e['profil'])
    return karistir(z)
def kuyu_ac(z,i,derin=3.9):
    """kuyunun icini bosaltir: gecis bilezik duvarinin kalinligi icinde kalir"""
    e=B[i]; w=sm(-.62,-.02,poli(e['ic'])); return np.minimum(z,z*(1-w)+(e['taban']-derin)*w)
SIRA=['dogal','I','II','III','IV','V','VI','VIIa','VIIb','VIII','IX','1870']
for ad in SIRA[1:]: S[ad]=yuzey(ad)
S['VIIb']=kuyu_ac(S['VIIb'],'VIIb.kuyu.Bb')
# birikim: genc evrenin zemini eskisinin altina inemez (kazi ve bilincli tesviye disinda) -> yalniz kucuk tutarsizliklari duzelt
_r=np.random.default_rng(1871); gz_=lambda sg:(lambda a:a/a.std())(nd.gaussian_filter(_r.normal(size=X.shape),sg)); GZ1,GZ2=gz_(6.5),gz_(2.6)   # kenarlarin ve tabanin duzensizligi
def kaz(z,kat):
    """o tarihe kadar kazilan alanlar: verilen kota iner. tam: hem indirir hem doldurur; kaynak: kot baska bir evrenin zemininden; ada: kazilmadan birakilan toprak"""
    for q in ZJ['yigin']:                                # atik toprak yelpazeleri once konur, kazi sonra acilir
        if kat not in q['kat']: continue
        k_=np.array(q['kot'],float); f=RBFInterpolator(k_[:,:2],k_[:,2],kernel='linear',neighbors=len(k_)); t=f(np.c_[Rg.ravel(),Hg.ravel()]).reshape(Rg.shape); w=sm(-.3,q['kenar'],poli(q['alan'])+GZ1*1.1); z=z+np.maximum(0,t-z)*w*q['pay'][kat]
    bg_=kat=='bugun'
    for q0 in ZJ['kazi']:
        if kat not in q0['kat']: continue
        ana={**q0,**q0['bugun']} if bg_ and q0.get('bugun') else q0
        for q in [ana]+[c for c in q0.get('cukur',[]) if kat in c.get('kat',q0['kat'])]:      # cukur: ayni kazinin daha derin ya da dar bolumu
            d=poli(q['alan'])+(GZ1*.62+GZ2*.24 if bg_ else GZ1*.30+GZ2*.12)*(.45 if q['kenar']<1.8 else 1)*(.5 if q['kenar']<1.2 else 1)
            if q.get('kot'): k_=np.array(q['kot'],float); f=RBFInterpolator(k_[:,:2],k_[:,2],kernel='linear',neighbors=len(k_)); t=f(np.c_[Rg.ravel(),Hg.ravel()]).reshape(Rg.shape)
            else: t=S[q['kaynak']]+q.get('ek',0)
            t=t+GZ2*(.07 if bg_ else .10); ken=q['kenar']*(1 if bg_ else .42)      # yeni acilmis kenar dik, bugunku kenar akmis
            w=sm(-0.2,ken,d) if not q.get('tam') else sm(-ken,ken*.5,d); AD=[a_ for a_ in q.get('ada',[]) if kat in a_.get('kat',[kat])]
            for a_ in AD:
                da=poli(a_['alan']); w=w*(1-sm(-a_['kenar']*(1 if bg_ else .6),0.1,da))
            z=z*(1-w)+t*w if q.get('tam') else np.minimum(z,z*(1-w)+t*w)
            for a_ in AD:
                if bg_ and a_.get('kot'): da=poli(a_['alan']); z=np.where(da>-a_['kenar']-1.5,np.minimum(z,a_['kot']+GZ1*.28),z)
    return z
S['bugun']=S['1870']; SIRA.append('bugun')          # asagida, butun kaynak yuzeyler hazir olunca kazilir
for a in('IIa','IIb','Io'): S[a]=yuzey(a);SIRA.append(a)          # Troya II'nin alt evreleri: sira numaralari degismesin diye sonda
# Troya VI'nin basi: tepe hala Troya V'in zemininde; yalniz once kurulan bati suru ile VI A ve VI B'nin cevresi yeni kota yukselir
w=np.zeros(X.shape)
for i in('VI.A','VI.B'): w=np.maximum(w,sm(-7.0,-1.5,poli(B[i]['cati'])))
for i in('VI.sur.bati','VI.sur.kuzeybati'):
    P_=B[i]['hat']['n']; x,y=sdk2yer([p[0] for p in P_],[p[1] for p in P_]); en=np.full(X.shape,1e9)
    for j in range(len(P_)-1):
        dx,dy=x[j+1]-x[j],y[j+1]-y[j]; t=np.clip(((X-x[j])*dx+(Y-y[j])*dy)/(dx*dx+dy*dy),0,1); en=np.minimum(en,np.hypot(X-x[j]-dx*t,Y-y[j]-dy*t))
    w=np.maximum(w,sm(16.0,8.0,en))
S['VIe']=S['V']*(1-w)+S['VI']*w; SIRA.append('VIe')
# Roma: Helenistik zeminin ustune yalniz odeion, IX E galerisi ve cikis yolu islenir
z=S['IX'].copy()
for q in ZJ['yuzeyler']['IXr'].get('yol',[]): z=yolla(z,q)
for q in ZJ['yuzeyler']['IXr'].get('dolgu',[]):
    w=sm(-.1,.9,poli(q['alan'],1.8)); ax_,ay_=sdk2yer(q['a'][0],q['a'][1]); bx_,by_=sdk2yer(q['b'][0],q['b'][1]); t_=np.clip(((X-ax_)*(bx_-ax_)+(Y-ay_)*(by_-ay_))/((bx_-ax_)**2+(by_-ay_)**2),0,1); z=z*(1-w)+(q['a'][2]+(q['b'][2]-q['a'][2])*t_)*w
S['IXr']=karistir(z); SIRA.append('IXr')
def govde(z,kat):
    """gorunen kalintinin govdesi: n dis cizgi, ic arka cizgi, kot (dugum basina ust); toprak bu kotu asmaz"""
    for q in ZJ.get('govde',[]):
        if kat not in q['kat']: continue
        P_=np.array(q['n'],float); I_=np.array(q['ic'],float); d=poli(np.r_[P_,I_[::-1]]); w=sm(-q.get('pay',.9),.15,d)
        if w.max()<=0: continue
        en=np.full(z.shape,1e9); t=np.zeros(z.shape); M=(P_+I_)/2
        for j in range(len(M)-1):
            v=M[j+1]-M[j]; u=np.clip(((Rg-M[j,0])*v[0]+(Hg-M[j,1])*v[1])/(v@v),0,1); e=np.hypot(Rg-M[j,0]-v[0]*u,Hg-M[j,1]-v[1]*u); t=np.where(e<en,q['kot'][j]+(q['kot'][j+1]-q['kot'][j])*u,t); en=np.minimum(en,e)
        z=np.minimum(z,z*(1-w)+t*w)
    return z
bz=govde(nd.gaussian_filter(kaz(S['1870'].copy(),'bugun'),0.7),'bugun'); S['bugun']=kuyu_ac(karistir(nd.gaussian_filter(bz,.35)),'VI.kuyu.Bb')
# kazi yillari: 1873 sonu (Schliemann) ve 1894 sonu (Dorpfeld)
for k_ in('B73','B94'): S[k_]=karistir(nd.gaussian_filter(govde(nd.gaussian_filter(kaz(S['1870'].copy(),k_),.45),k_),.3)); SIRA.append(k_)
A=np.stack([S[a] for a in SIRA]).astype(np.float32); KAY=20.0
(A-KAY).astype(np.float16).tofile(CIK+'cekirdek.bin')
(O).astype(np.float16).tofile(CIK+'orta.bin'); (U).astype(np.float16).tofile(CIK+'uzak.bin')
# ---------------------------------------------------------------- kiyi dilimleri
NK=320; pk=48.0; KX,KY=-1000.0,-700.0; kx=(np.arange(NK)+.5)*pk-NK*pk/2+KX; ky=-((np.arange(NK)+.5)*pk-NK*pk/2)+KY; QX,QY=np.meshgrid(kx,ky)
KJ=json.load(open(K+'veri/kiyi.json',encoding='utf-8')); dil=[]
ux=(np.arange(NU)+.5)*pu-UB/2; UX,UY=np.meshgrid(ux,-ux); alvg=nd.binary_dilation(alv,iterations=2)
for s in KJ['dilimler']:
    if s['maske']=='dem': den=dny
    else:
        im=np.array(Image.open(MSK+f"kiyi_{s['maske']}.png").convert('L'),float); mk=nd.map_coordinates(im,[384-UY*0.0637,519+UX*0.0637],order=1,mode='constant',cval=0)>128
        mk=nd.binary_opening(mk,iterations=1); lb,n=nd.label(mk&alvg); bo=nd.sum(mk,lb,range(1,n+1)) if n else []; mk=np.isin(lb,[i+1 for i,b in enumerate(bo) if b>250]); den=dny|mk; den=~nd.binary_opening(~den,iterations=1); den&=(alvg|dny)
    d=nd.gaussian_filter(sdf(den,pu),1.0); dil.append(ornek(d,UB,QX,QY))
np.stack(dil).astype(np.float16).tofile(CIK+'kiyi.bin'); ornek(kenar,UB,QX,QY).astype(np.float16).tofile(CIK+'ova.bin')
# ---------------------------------------------------------------- ufuk
F=np.load(DEM+'ufuk.npy'); n=360; f=nd.zoom(F,n/F.shape[0],order=1,grid_mode=True,mode='nearest'); f.astype(np.float16).tofile(CIK+'ufuk.bin')
json.dump({'cekirdek':{'n':NC,'boy':CB,'kayma':KAY,'katman':SIRA},'orta':{'n':NO,'boy':OB},'uzak':{'n':NU,'boy':UB},'ufuk':{'n':n,'boy':160000.0},'kiyi':{'n':NK,'boy':NK*pk,'x':KX,'y':KY,'dilim':len(dil)},'egim':EGIM,'donme':5.57764016*0.9,'baslangic':[9300,10700],'yuzey_yil':{a:ZJ['yuzeyler'][a]['yil'] for a in SIRA if a in ZJ['yuzeyler']}},open(CIK+'arazi.json','w'),indent=1)
if len(sys.argv)>3:
    np.savez_compressed(sys.argv[3],A=A,X=X,Y=Y,dVI=dVI,alv=alv)
# denetim: kontrol noktalarindan sapma
for ad in SIRA:
    if not ZJ['yuzeyler'].get(ad,{}).get('n'): continue
    P=np.array([p[:3] for p in ZJ['yuzeyler'][ad]['n']],float); x,y=sdk2yer(P[:,0],P[:,1]); r=ornek(S[ad],CB,x,y)-P[:,2]; print('%-6s nokta %2d  sapma ort %.2f  azami %.2f m'%(ad,len(P),np.abs(r).mean(),np.abs(r).max()))
print({f:os.path.getsize(CIK+f)//1024 for f in os.listdir(CIK)})
