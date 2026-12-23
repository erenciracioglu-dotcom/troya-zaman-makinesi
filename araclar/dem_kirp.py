"""Copernicus GLO-30 karolarindan yerel (metre) yukseklik izgaralari uretir.
Girdi : arastirma/ham/dem/*.tif   Cikti: arastirma/ham/dem/uzak.npy, orta.npy, ufuk.npy + dem_bilgi.json
Yerel cerceve: baslangic SDK87 (R=9300,H=10700); x dogu, y kuzey (ITRF97 GK 27, Messmer 2014 Tab. 10).
Yukseklik Dorpfeld sistemine indirilir: z_D = z_DEM - 0.59 m (Messmer 2014 s. 415)."""
import numpy as np, tifffile, json, os, math
K=os.path.dirname(os.path.abspath(__file__))+'/../'; D=K+'arastirma/ham/dem/'
# --- SDK87 -> ITRF97 GK (Messmer 2014, Tab. 10a)
M=1.00005967; TH=math.radians(-5.57764016*0.9); TX=-4414389.087; TY=-9425646.691
A=6378137.0; F=1/298.257223563; E2=F*(2-F); EP=E2/(1-E2); L0=math.radians(27.0)
def sdk2gk(R,H):
    raise NotImplementedError
def gk2lonlat(E,N):
    e1=(1-math.sqrt(1-E2))/(1+math.sqrt(1-E2)); mu=N/(A*(1-E2/4-3*E2**2/64-5*E2**3/256))
    p=mu+(3*e1/2-27*e1**3/32)*np.sin(2*mu)+(21*e1**2/16-55*e1**4/32)*np.sin(4*mu)+(151*e1**3/96)*np.sin(6*mu)
    C1=EP*np.cos(p)**2; T1=np.tan(p)**2; N1=A/np.sqrt(1-E2*np.sin(p)**2); R1=A*(1-E2)/(1-E2*np.sin(p)**2)**1.5; d=(E-500000.0)/N1
    la=p-(N1*np.tan(p)/R1)*(d**2/2-(5+3*T1+10*C1-4*C1**2-9*EP)*d**4/24+(61+90*T1+298*C1+45*T1**2-252*EP-3*C1**2)*d**6/720)
    lo=L0+(d-(1+2*T1+C1)*d**3/6+(5-2*C1+28*T1-3*C1**2+8*EP+24*T1**2)*d**5/120)/np.cos(p)
    return np.degrees(lo),np.degrees(la)
# baglanti noktalari (Messmer Tab. 10): SDK (R,H) -> GK (E,N); 9434864.81 = 9 nolu dilim + 434864.81
P=np.array([[9234.601,10746.61,434864.81,4425129.01],[9386.677,10624.275,435027.01,4425020.45],[9373.197,10722.466,435004.99,4425117.09],[9471.298,10510.676,435121.249,4424914.683]])
# benzerlik donusumunu noktalardan coz, yayimlanan parametreyle karsilastir
G=[];b=[]
for R,H,E,N in P: G+= [[R-9300,-(H-10700),1,0],[H-10700,R-9300,0,1]]; b+=[E,N]
s,_,_,_=np.linalg.lstsq(np.array(G),np.array(b),rcond=None); a,c,E0,N0=s
olc=math.hypot(a,c); aci=math.degrees(math.atan2(c,a)); art=np.array(G)@s-np.array(b)
print('olcek %.8f (yayin %.8f)  donme %.4f derece (yayin %.4f)  artik max %.3f m'%(olc,M,aci,-5.57764016*0.9*-1,np.abs(art).max()))
print('yerel baslangic GK: E %.2f N %.2f'%(E0,N0)); lo,la=gk2lonlat(np.array([E0]),np.array([N0])); print('enlem %.6f boylam %.6f'%(la[0],lo[0]))
KARO={}
def karo(la0,lo0):
    k=(la0,lo0)
    if k not in KARO:
        f=D+f'Copernicus_DSM_COG_10_N{la0:02d}_00_E{lo0:03d}_00_DEM.tif'; KARO[k]=tifffile.imread(f).astype(np.float32) if os.path.exists(f) else None
    return KARO[k]
def ornekle(lo,la):
    z=np.zeros(lo.shape,np.float32)
    for la0 in np.unique(np.floor(la)).astype(int):
        for lo0 in np.unique(np.floor(lo)).astype(int):
            m=(np.floor(la)==la0)&(np.floor(lo)==lo0); t=karo(la0,lo0)
            if t is None or not m.any(): continue
            y=(la0+1-la[m])*3600; x=(lo[m]-lo0)*3600   # piksel merkezleri tam derece cizgisinde (GLO-30 izgarasi)
            x0=np.clip(np.floor(x).astype(int),0,3598); y0=np.clip(np.floor(y).astype(int),0,3598); fx=np.clip(x-x0,0,1); fy=np.clip(y-y0,0,1)
            z[m]=(t[y0,x0]*(1-fx)+t[y0,x0+1]*fx)*(1-fy)+(t[y0+1,x0]*(1-fx)+t[y0+1,x0+1]*fx)*fy
    return z
def izgara(ad,n,boy,cx=0.0,cy=0.0):
    v=(np.arange(n)+0.5)/n*boy-boy/2; X,Y=np.meshgrid(cx+v,cy-v)     # satir 0 = kuzey
    lo,la=gk2lonlat(E0+X,N0+Y); z=ornekle(lo,la); d=z==0; z=np.where(d,0,z-0.59)
    np.save(D+ad+'.npy',z.astype(np.float32)); print(ad,n,boy,'min %.1f max %.1f'%(z.min(),z.max())); return z
if __name__=='__main__':
    izgara('uzak',1024,24576.0); izgara('orta',640,2560.0); izgara('ufuk',900,160000.0)
    json.dump(dict(uzak=dict(n=1024,boy=24576.0),orta=dict(n=640,boy=2560.0),ufuk=dict(n=900,boy=160000.0),kaynak='Copernicus DEM GLO-30',dusey='Dorpfeld = DEM - 0.59 m',donme_derece=aci,olcek=olc,enlem=float(la[0]),boylam=float(lo[0])),open(D+'dem_bilgi.json','w'),indent=1)
