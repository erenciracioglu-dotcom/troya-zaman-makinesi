# Anlatimli turun duraklari -> veri/tur.json. Metin ve kaynaklar tur_metin.py'den, sureler ve cumle anlari seslendirmeden (varlik/ses/hiza.json) gelir.
# Kamera anahtarlari sahne koordinatinda: k [x,z,uzaklik,yaw,pit,fov] cevresinde donulen nokta; g [x,z,zeminden yukseklik,yaw,pit,fov]; y ayni ama mutlak kot. f: duragin kacinci payi. kes: kisa kararmayla kesme
import json,os
B=os.path.dirname(os.path.abspath(__file__));K=os.path.join(B,'..','veri')+os.sep
import sys;sys.path.insert(0,B)
from tur_metin import M
from tur_hiza import cumle,harf
from tur_ses import oku
KY=json.load(open(K+'kaynaklar.json',encoding='utf-8'))['kaynaklar']
hy=os.path.join(B,'..','varlik','ses','hiza.json');H=json.load(open(hy,encoding='utf-8')) if os.path.exists(hy) else {'tr':{},'en':{}}
k=lambda f,*v,**a:{'f':f,'t':'k','v':list(v),**a}
g=lambda f,*v,**a:{'f':f,'t':'g','v':list(v),**a}
y=lambda f,*v,**a:{'f':f,'t':'y','v':list(v),**a}
KES=dict(kes=True)
D={
'tepe':dict(yil=[[0,2026],[1,2026]],saat=17.3,gun=258,kam=[k(0,271,117,1250,-.95,.24,44),k(1,0,10,320,-.62,.34,42)]),
'geri':dict(yil=[[0,2026],[.92,-2926],[1,-2926]],saat=17.4,gun=158,ek=3.2,kam=[k(0,0,10,320,-.62,.34,42),k(1,-22,-32,190,-.52,.36,42)]),
'ilk':dict(yil=[[0,-2921],[.28,-2895],[.85,-2877],[1,-2873]],saat=17.4,gun=158,kam=[k(0,-26,-36,170,-.50,.34,42),k(1,-38,-42,88,-.16,.32,42)]),
'ambar':dict(yil=[[0,-2574],[.26,-2560.7],[.86,-2557.7],[1,-2555]],saat=19.3,gun=158,kam=[y(0,1.8,-52.66,27.52,-1.95,-.30,72),y(.24,2.4,-52.9,27.50,-1.85,-.34,68),k(.26,5,-54,46,-.45,.42,46,**KES),k(1,2,-46,86,.02,.38,44)]),
'rampa':dict(yil=[[0,-2403],[.42,-2388],[1,-2372]],saat=16.4,gun=158,kam=[k(0,-14,-10,165,-.80,.40,42),k(.40,-40,10,70,-.72,.26,46),g(.52,-62.6,37.0,1.7,-.542,.10,60,**KES),g(.72,-57,29,1.8,-.50,.08,60),y(.74,-20.0,-17.2,32.12,.725,.0,68,**KES),y(1,-21.2,-15.9,32.12,.60,-.03,66)]),
'hazine':dict(kesgir=1,yil=[[0,-2355.6],[1,-2353.6]],saat=18.6,gun=158,kam=[g(0,-73.5,-7.5,2.6,-1.10,-.20,58),g(1,-66.0,-10.8,1.55,-.95,-.62,44)]),
'yangin2':dict(yil=[[0,-2352.4],[.74,-2350.0],[1,-2347]],saat=20.2,gun=158,kam=[k(0,-13,-11,120,-.62,.30,44),k(1,-13,-14,185,-.10,.36,44)]),
'bosluk':dict(yil=[[0,-2338],[1,-1790]],saat=16.6,gun=175,kam=[k(0,-12,-11,175,-.30,.42,42),k(1,-8,0,185,.42,.40,42)]),
'surlar':dict(yil=[[0,-1504],[1,-1430]],saat=16.8,gun=158,kam=[k(0,14,24,215,.62,.34,44),k(1,58,26,92,1.02,.22,48)]),
'goz':dict(yil=[[0,-1310],[1,-1310]],saat=17.4,gun=158,kam=[g(0,89.0,47,1.7,.12,.10,58),g(.46,90.2,30,1.7,.16,.10,58),g(.48,71.0,29.4,1.7,-.155,.05,60,**KES),g(1,69.6,17.6,1.7,-.10,.04,60)]),
'kanit':dict(yil=[[0,-1310],[1,-1310]],saat=16.8,gun=158,kanit=[.20,.97],kam=[k(0,10,24,150,.78,.34,46),k(1,8,22,200,.40,.40,44)]),
'asagi':dict(yil=[[0,-1310],[1,-1310]],saat=17.6,gun=158,asagi=[[0,'genis'],[.50,'dar'],[.80,'genis']],kam=[k(0,10,150,380,.42,.40,46),k(1,0,190,430,.05,.44,46)]),
'deprem':dict(yil=[[0,-1301.4],[1,-1288.5]],saat=17.2,gun=158,kam=[k(0,30,34,120,.86,.28,46),k(1,20,24,165,.50,.36,46)]),
'kalabalik':dict(yil=[[0,-1289],[.42,-1262],[1,-1225]],saat=16.2,gun=158,kam=[k(0,30,20,150,.70,.44,46),k(.50,62,6,58,1.05,.50,48),y(.52,76.9,-2.9,34.85,-1.50,-.40,70,**KES),y(1,77.5,-2.8,34.80,-1.62,-.44,68)]),
'savas':dict(yil=[[0,-1183.0],[1,-1175.4]],saat=20.4,gun=158,kam=[k(0,14,24,130,.86,.28,46),k(1,6,18,205,.36,.34,46)]),
'muhur':dict(yil=[[0,-1124],[.5,-1098],[1,-1085]],saat=17.0,gun=158,kam=[k(0,30,16,165,.60,.42,46),k(.46,56,4,70,.85,.44,48),y(.48,-65.9,34.3,33.4,-2.10,-.20,58,**KES),y(1,-66.8,32.8,33.4,-2.25,-.22,56)]),
'cember':dict(yil=[[0,-703],[.34,-696],[1,-688]],saat=19.8,gun=158,kam=[k(0,-90.8,40.1,60,.75,.40,46),k(.34,-91,40.1,40,.95,.30,46),g(.36,-88.4,44.2,1.6,.30,-.12,60,**KES),g(1,-89.6,41.4,1.5,.34,-.14,56)]),
'kizlar':dict(yil=[[0,-533],[1,-524]],saat=19.5,gun=158,kam=[k(0,79.6,-53.7,44,2.35,.50,50),k(1,79.6,-54.2,17,2.86,.60,50)]),
'krallar':dict(yil=[[0,-481],[.34,-479],[.46,-337],[1,-333]],saat=17.6,gun=158,kam=[k(0,1,10,230,-.80,.40,42),k(1,4,8,190,-.30,.42,42)]),
'tapinak':dict(yil=[[0,-264],[.62,-224],[1,-140]],saat=16.8,gun=158,kam=[k(0,30,6,215,-.52,.42,42),k(1,45,-4,118,-.18,.40,44)]),
'fimbria':dict(yil=[[0,-85.7],[.12,-84.9],[.64,-83.2],[1,-81]],saat=20.1,gun=158,kam=[k(0,45,0,125,-.35,.36,44),k(1,40,60,330,-.50,.38,44)]),
'roma':dict(yil=[[0,-48],[.20,-46],[.42,20],[.50,140],[1,150]],saat=16.9,gun=158,kam=[k(0,45,1,120,-.38,.40,44),k(.40,43,10,160,-.24,.42,44),k(.50,32,138,430,-.45,.36,42),k(.78,20,110,250,-.62,.38,44),k(1,6,86,80,-.86,.42,46)]),
'julianus':dict(yil=[[0,355],[1,355]],saat=19.3,gun=158,kam=[g(0,57.99,165.5,1.7,.0,.08,62),g(.5,56.6,161,1.7,.10,.07,60),g(.52,43.2,160.43,1.7,-.95,.12,60,**KES),g(1,45.2,159.6,1.7,-.92,.13,58)]),
'son':dict(yil=[[0,495.7],[.34,503.5],[.46,560],[1,1868]],saat=17.4,gun=158,ek=1.5,kam=[k(0,42,24,150,-.36,.40,44),k(1,4,10,235,.10,.34,42)]),
'yarma':dict(yil=[[0,1869.8],[.18,1871.2],[.62,1873.6],[1,1874]],saat=16.2,gun=200,kam=[k(0,-4,4,185,-.34,.50,42),k(.60,-8,-6,120,-.62,.56,44),y(.62,-36.86,-55.5,25.9,-3.02,.03,64,**KES),y(1,-36.2,-47.0,25.9,-3.02,.02,64)]),
'kesit':dict(yil=[[0,1880],[1,1880]],saat=15.6,gun=200,kesit=dict(f0=.04,f1=.52,a=92,b=-6),gec=3.4,kam=[]),
'dorpfeld':dict(yil=[[0,1892.3],[.5,1894.2],[1,1895]],saat=9.8,gun=190,kam=[k(0,34,10,165,.55,.46,42),k(.52,74,20,60,.95,.34,48),y(.54,91.25,33.1,32.5,.324,.05,68,**KES),y(1,90.6,29.6,32.5,.36,.05,66)]),
'bugun':dict(yil=[[0,2026],[1,2026]],saat=17.35,saat2=17.75,gun=262,ek=2.5,kam=[y(0,90.1,48.0,36.85,.445,-.18,68),y(.34,88.0,40.0,36.4,.40,-.16,66),k(.36,40,18,120,.60,.30,46,**KES),k(1,0,10,430,.95,.26,44)]),
}
# kesit durusu: ana.js'teki kesit dugmesiyle ayni bakis; duzlem dogu-bati uzanir, kamera guneyde
import math
aci=math.pi/2+.0876-math.pi/2;n=(-math.sin(aci),math.cos(aci));D['kesit']['kesit'].update(aci=round(aci,4),yon=1);D['kesit']['kam']=[k(0,round(-10*n[0]),4,175,round(math.atan2(n[0],n[1])+.42,3),.30,42),k(.45,0,2,118,round(math.atan2(n[0],n[1])+.20,3),.10,42),k(1,8,2,98,round(math.atan2(n[0],n[1])-.10,3),.09,42)]
O=[]
for ad,tr,en,ks in M:
    assert ad in D,ad
    for a,_ in ks:assert a in KY,(ad,a)
    d=D[ad];o={'ad':ad,**{q:v for q,v in d.items()},'k':[list(q) for q in ks],'s':{},'c':{}}
    for dl,m in(('tr',tr),('en',en)):
        h=H[dl].get(ad)
        if h and [c[2] for c in h['c']]==cumle(m):
            C=[list(c) for c in h['c']]
            # yil sayisi gibi cok kisa cumlelerde sinir kayabiliyor: komsusuyla birlikte harf payina gore bolunur
            for i in range(len(C)-1):
                a,b=C[i],C[i+1];hz=len(b[2])/max(.05,b[1]-b[0])
                if hz>24 or b[1]<=b[0]:q=harf(oku(a[2]+' ',dl));w=harf(oku(b[2]+' ',dl));u=a[0]+(b[1]-a[0])*q/(q+w);a[1]=round(u-.1,2);b[0]=round(u+.1,2)
            o['s'][dl]=round(h['s'],2);o['c'][dl]=C
        else: # ses yoksa okuma hizindan
            u=0;C=[]
            for c in cumle(m):q=1.0+len(c)/14.5;C.append([round(u,2),round(u+q-.35,2),c]);u+=q
            o['s'][dl]=round(u,2);o['c'][dl]=C
            if h:print('METIN SESTEN FARKLI:',dl,ad)
    O.append(o)
json.dump({'aciklama':'Anlatımlı tur. Metin ve sayfalar: araclar/tur_metin.py; kamera: araclar/tur.py. s: ses süresi (s), c: cümlelerin başlangıç ve bitiş anı.','duraklar':O},open(K+'tur.json','w',encoding='utf-8'),ensure_ascii=False,indent=1)
print(len(O),'durak',{dl:round(sum(o['s'][dl]+1.65+o.get('ek',0) for o in O)/60,2) for dl in('tr','en')},'dk')
