# veri_ekle_iii.py tarafindan calistirilir: maket bloklari, yollar, gundelik esya
from shapely.geometry import Polygon,LineString,Point
from shapely.ops import unary_union
from shapely import affinity
RING=[(253.9,683.5),(257.5,681.8),(288.6,670.7),(289.9,662.9),(306.4,667.0),(315.7,672.9),(325.2,678.6),(346.1,705.3),(344.2,727.8),(336.9,738.0),(326.0,750.7),(313.3,761.8),(296.1,767.6),(270.9,766.2),(256.3,761.1),(251.3,758.1),(235.2,732.9),(231.4,728.9),(236.6,723.0),(238.9,715.6),(238.3,702.6),(239.9,700.0),(248.1,693.6)]
SEH=[(197,712),(203,692),(218,673),(240,656),(264,645),(290,642.5),(318,642.5),(342,650),(364,661),(383,679),(390,698),(384,714),(366,730),(344,741),(326,751),(302,758),(272,757),(248,748),(228,734),(208,723)]
YOLI={'III':[([fo(13.4,1.2),fo(9.2,-.4),fo(1.5,-.6),fo(-4.0,-.6),(309.4,693.4),(309.2,699.0),(307.6,705.4),(305.6,711.6),(305.6,717.6),(306.2,723.2),(307.2,727.4),(309.0,734.0),(313.5,740.5)],1.7),([(305.4,718.6),(302.2,721.4),(295.2,717.3),(287.4,712.9),(282.4,711.0),(275,712.4),(268,716.4),(263.4,717.2),(261.6,712.0),(257.4,706.6),(254.4,699.2)],1.6),([(301.6,722.6),(299.6,726.0),(298.2,728.9),(296.7,731.4),(294.3,734.0),(290.9,737.6)],1.1),([(309.0,734.0),(303.5,742.5),(296.0,745.5),(287.0,743.5),(279.4,737.6),(277.6,728.0),(275,712.4)],1.4),([(268,716.4),(268.4,729.0),(262.0,735.0),(253.6,739.5),(251.0,732.5),(255.6,724.2),(262.0,719.4)],1.4),([(309.2,699.0),(300.0,690.0),(289.0,688.2),(278,692.0),(270.4,700.6),(261.6,712.0)],1.5),([(306.2,723.2),(302.6,723.4)],1.2),([(319.6,703.6),(326.4,711.4),(331.6,720.0),(327.6,729.6),(319.6,737.0),(313.5,740.5)],1.4),([(309.2,699.0),(319.6,703.6)],1.4)],
 'IV':[([(300.0,672.6),(293.9,679.1),(288.5,684.5),(282.4,690.6),(276.0,697.0),(266.0,703.0),(254.0,706.0),(240.0,706.4),(228.0,704.4),(219.6,706.4)],1.5),([(319.0,641.0),(322.6,651.0),(320.4,661.6),(309.6,662.4),(300.0,672.6)],1.7),([(276.0,697.0),(281.0,712.0),(292.0,722.0),(306.0,727.0),(322.0,724.0),(337.0,713.0),(346.0,699.0),(342.0,682.0),(332.0,668.0),(320.4,661.6)],1.6),([(337.0,713.0),(352.0,712.0),(368.0,707.0),(381.0,699.0),(394.0,692.0)],1.5),([(254.0,706.0),(252.0,722.0),(262.0,735.0),(280.0,741.0),(300.0,742.0),(318.0,737.0),(322.0,724.0)],1.5),([(254.0,706.0),(250.0,690.0),(243.0,674.0),(238.0,655.0)],1.6),([(228.0,704.4),(212.0,690.0),(200.0,684.0)],1.5),([(300.0,672.6),(284.0,664.0),(268.0,660.0),(252.0,664.0),(243.0,674.0)],1.5)]}
YOLI['V']=YOLI['IV'];YOLI['VIe']=YOLI['IV']
DIS=[([fo(26.8,1.37),(329.6,655.4),(338,636),(352,606),(368,570),(381,536),(402,480),(430,440),(470,395),(540,330)],2.6),([(238,655),(231,640),(214,628),(196,604),(172,570),(149,535),(108,484),(50,466),(-20,452)],2.2),([(200,684),(180,683),(157,689),(110,692),(60,705),(-20,730),(-90,756)],2.2),([(219.6,706.4),(206,722),(196,744),(182,790),(164,850),(138,920),(104,990),(62,1064),(22,1118)],2.0),([(338,636),(300,625),(262,622),(231,640)],1.8),([(394,692),(412,684),(440,680),(480,684),(540,694)],1.8),([(196,604),(230,540),(238,470),(230,380)],1.8)]
poly=lambda e:Polygon([(a-9000,b-10000) for a,b in e['cati']]).buffer(0)
def gercek(d):
    s=[poly(e).buffer(1.5) for e in E if e.get('dilim')==d and e['tur'] in('ev','kapi_yapi')]
    for e in E:
        if e.get('dilim')==d and e['tur'] in('duvar','kule_basit') or (d=='V' and e['id']=='IV.istinat.guney'):
            if 'duvarlar' in e:s+=[LineString([(w['a'][0]-9000,w['a'][1]-10000),(w['b'][0]-9000,w['b'][1]-10000)]).buffer(1.6) for w in e['duvarlar']]
            else:s.append(Point(e['dik']['c'][0]-9000,e['dik']['c'][1]-10000).buffer(3.4))
    if d=='VIe':s.append(LineString([(a-9000,b-10000) for a,b in E[[e['id'] for e in E].index('VI.sur.erken')]['hat']['n']]).buffer(3.2))
    s+=[LineString(n).buffer(w/2+.75) for n,w in YOLI[d]]+[LineString(n).buffer(w/2+1) for n,w in DIS];return unary_union(s)
MT={'III':('Bu blok bir maket. Burada da evler vardı, ama neye benzediklerini bilmiyoruz. Orta kısmı Schliemann’ın büyük yarması çizilmeden götürdü; kenarlar hiç kazılmadı.','This block is a model. Houses stood here too, but we do not know what they looked like. Schliemann’s great trench removed the middle before anything was drawn; the edges were never dug.'),
 'IV':('Bu blok bir maket. Troya IV’ün evleri tepenin yalnız birkaç köşesinde kazıldı. Geri kalanı ya hiç açılmadı ya da Schliemann tarafından çizilmeden kaldırıldı.','This block is a model. The houses of Troy IV were excavated in only a few corners of the mound. The rest was never opened, or Schliemann removed it before anything was drawn.'),
 'V':('Bu blok bir maket. Troya V’ten elimizde birkaç ev var; yerleşmenin geri kalanını Troya VI’nın ve Romalıların inşaatları kazıyıp götürdü ya da hiç kazılmadı.','This block is a model. We have only a few houses from Troy V; the building works of Troy VI and of the Romans scraped the rest away, or it was never dug.')}
MK={'III':(D,'s. 100, 102'),'IV':(B2,'s. 42–44'),'V':(B2,'s. 49–52')}
MER={'III':[((292,727),35),((317,722),53),((248,712),17),((297,705),60)],'IV':[((290,690),45),((314,655),4),((215,703),26.6),((360,680),20),((300,730),30)],'V':[((290,690),45),((309,654),14),((215,703),28.9),((360,680),20),((300,730),30)]}
MER['VIe']=[(c,a+(7 if i%2 else -6)) for i,(c,a) in enumerate(MER['V'])]
def maketle(d):
    G=random.Random('maket'+d);S_=Polygon(RING).buffer(-4.6) if d=='III' else Polygon(SEH).buffer(-1.5);X=gercek(d);dolu=[];kut=[];sek=MER[d]
    for i,(c0,a0) in enumerate(sek):
        dl,dw=(8.6,8.4) if d!='III' else (7.4,7.8)
        for gx in range(-14,15):
            for gy in range(-14,15):
                x,y=gx*(dl+1.9)+(gy%2)*2.2,gy*(dw+1.5);r=math.radians(a0);c=(c0[0]+x*math.cos(r)-y*math.sin(r),c0[1]+x*math.sin(r)+y*math.cos(r))
                if min(range(len(sek)),key=lambda j:uz(sek[j][0],c))!=i:continue
                a=a0+G.uniform(-4,4);n=G.choice([2,3,3]);en=[G.uniform(2.6,3.6) for _ in range(n)];bo=G.uniform(dl-1.4,dl)
                for dene in range(n):
                    tw=sum(en);R=affinity.translate(affinity.rotate(Polygon([(-bo/2,-tw/2),(bo/2,-tw/2),(bo/2,tw/2),(-bo/2,tw/2)]),a,origin=(0,0)),*c)
                    if S_.contains(R) and not R.intersects(X) and not any(R.distance(q)<.9 for q in dolu):
                        t=-tw/2;q=math.radians(a);B_=[]
                        for w in en:
                            v=t+w/2;l=bo-G.uniform(0,1.2);s=(bo-l)/2*G.choice([-1,1]);B_.append([round(9000+c[0]+s*math.cos(q)-v*math.sin(q),2),round(10000+c[1]+s*math.sin(q)+v*math.cos(q),2),round(l,2),round(w,2),round(a,1),round(G.uniform(2.35,3.0),2)]);t+=w
                        dolu.append(R);kut.append(B_);break
                    en=en[:-1];bo-=.7
                    if not en:break
    # bosluklari rastgele denemeyle doldur: once ikili, sonra tek ev
    x0,y0,x1,y1=S_.bounds
    for n,say in((3,1500),(2,2600),(1,2600)):
        for _ in range(say):
            c=(G.uniform(x0,x1),G.uniform(y0,y1));i=min(range(len(sek)),key=lambda j:uz(sek[j][0],c));a=sek[i][1]+G.choice([0,0,0,90])+G.uniform(-7,7);en=[G.uniform(2.6,3.5) for _ in range(n)];bo=G.uniform(5.6,7.8);tw=sum(en)
            R=affinity.translate(affinity.rotate(Polygon([(-bo/2,-tw/2),(bo/2,-tw/2),(bo/2,tw/2),(-bo/2,tw/2)]),a,origin=(0,0)),*c)
            if not S_.contains(R) or R.intersects(X) or any(R.distance(q)<(1.25 if k%3 else .8) for k,q in enumerate(dolu)):continue
            t=-tw/2;q=math.radians(a);B_=[]
            for w in en:v=t+w/2;l=bo-G.uniform(0,.9);B_.append([round(9000+c[0]-v*math.sin(q),2),round(10000+c[1]+v*math.cos(q),2),round(l,2),round(w,2),round(a,1),round(G.uniform(2.3,2.95),2)]);t+=w
            dolu.append(R);kut.append(B_)
    return kut
for d in('III','IV','V'):
    kut=maketle(d);k,y=MK[d];n=0
    kr=random.Random('sira'+d);kr.shuffle(kut);ks=(len(kut)+5)//6   # evler bir gunde degismez: obekler on-on bes yila yayilir (yillar hayali)
    for i in range(0,len(kut),6):
        n+=1;(a0,_),(b0,_)=YL[d];ya=a0-9+round(13*(n-1)/ks);yb=b0-(2 if d=='III' else 5)+round(kr.uniform(0,1)*14);E.append({'id':d+'.maket.%d'%n,'evre':'III–V','dilim':d,'tur':'maket','ad':T('Bilmediğimiz evler (maket)','Houses we know nothing about (model)'),'zaman':Z(d,(ya,ya+6),(yb,yb+4)),'parca':{'maket':p(H,k,y,*MT[d])},'olcu':{'yukseklik':o(2.7,'m',k,y,H)},'kutular':[b for B_ in kut[i:i+6] for b in B_],'malzeme':'maket'})
    print(d,'maket blok',len(kut),'ev',sum(map(len,kut)))
# Troya VI'nin basi: plani bilinen ev yok, maket surer; her blok yerine gercek bir VI yapisi kurulmadan once kalkar
def cok(e):
    n=lambda p:(p[0]-9000,p[1]-10000)
    if e.get('cati'):return Polygon([n(p) for p in e['cati']]).buffer(1.2)
    if 'dik' in e:q=e['dik'];return affinity.translate(affinity.rotate(Polygon([(-q['l']/2,-q['w']/2),(q['l']/2,-q['w']/2),(q['l']/2,q['w']/2),(-q['l']/2,q['w']/2)]),q['a'],origin=(0,0)),*n(q['c'])).buffer(1.2)
    if e.get('hat'):return LineString([n(p) for p in e['hat']['n']]).buffer(e['olcu'].get('kalinlik',{}).get('d',3)+2.2)
    if e.get('hatlar'):return unary_union([LineString([n(p) for p in h['n']]).buffer(1.6) for h in e['hatlar'] if len(h['n'])>1])
    if e.get('duvarlar'):return unary_union([LineString([n(w['a']),n(w['b'])]).buffer(1.6) for w in e['duvarlar']])
VIY=[(cok(e),e['zaman']['yapim'][0]) for e in Y if e['evre']=='VI' and e['tur'] not in('mahalle','yol','hendek','palisat','mezarlik','magara','esyalar','pithos')];KOV={}
for B_ in maketle('VIe'):
    P_=unary_union([affinity.translate(affinity.rotate(Polygon([(-l/2,-w/2),(l/2,-w/2),(l/2,w/2),(-l/2,w/2)]),a,origin=(0,0)),R-9000,H_-10000) for R,H_,l,w,a,h in B_]);y=min([y for g,y in VIY if g is not None and g.intersects(P_)]+[-1470]);KOV.setdefault(y,[]).append(B_)
n=0
for y in sorted(KOV):
    for i in range(0,len(KOV[y]),6):
        n+=1;E.append({'id':'VI.maket.%d'%n,'evre':'VI','dilim':'VIe','tur':'maket','ad':T('Bilmediğimiz evler (maket)','Houses we know nothing about (model)'),'zaman':{'yapim':[-1753+round(14*((n*7)%22)/22),-1747+round(14*((n*7)%22)/22)],'son':[y-8,y-2],'n':ZN['VIe']},'parca':{'maket':p(H,'pavuk2014','s. 875–876','Bu blok bir maket. Troya VI’nın ilk yüzyıllarında da tepede yaşanıyordu: çanak çömlek bunu gösteriyor. Ama okuduğumuz kaynaklarda bu döneme ait bir ev planı yok. Büyük yapım işleri evrenin ortasında başladı ve eski evlerin yerini aldı.','This block is a model. People lived on the hill in the first centuries of Troy VI too, as their pottery shows. But the sources we read give no house plan from this time. The great building works began in the middle of the phase and replaced the older houses.')},'olcu':{'yukseklik':o(2.7,'m','pavuk2014','s. 875–876',H)},'kutular':[b for B_ in KOV[y][i:i+6] for b in B_],'malzeme':'maket'})
print('VI basi maket kayit',n,'ev',sum(len(b) for L_ in KOV.values() for b in L_),{k:len(v) for k,v in sorted(KOV.items())})
E.append({'id':'VI.yol.erken','evre':'VI','dilim':'VIe','tur':'yol','ad':T('Sokaklar (Troya VI’nın başı)','Lanes (early Troy VI)'),'zaman':{'yapim':[-1746,-1740],'son':[-1468,-1460],'n':ZN['VIe']},'parca':{'yol':p(H,'pavuk2014','s. 875–876','Bu dönemin sokakları bilinmiyor. Troya IV ve V’in yolları sürüyor sayıldı.','The lanes of this time are unknown. The paths of Troy IV and V are assumed to continue.')},'olcu':{},'yollar':[{'n':[g_(a) for a in n_],'w':w} for n_,w in YOLI['VIe']],'malzeme':'toprak'})
# ---------------------------------------------------------------- yollar
YT=('Evlerin arasındaki dar geçitler planda görünüyor; Dörpfeld bunların sokak olduğunu yazar. Planın dışında kalan bölümleri tahmin.','The narrow passages between the houses show on the plan; Dörpfeld writes that they were the lanes. The stretches beyond the plan are guesses.')
YT4=('E 6’daki sokak 8 m boyunca izlendi ve ortalama 1,5 m genişti. Üstünde yıllarca çöp, kül, kabuk ve kemik birikmişti. Öteki yollar tahmin.','The lane in square E 6 was followed for 8 m and was 1.5 m wide on average. Rubbish, ash, shells and bones had piled up on it for years. The other paths are guesses.')
for d in('III','IV','V'):
    k,y=(D,'s. 100') if d=='III' else (B2,'s. 90') if d=='IV' else (B2,'s. 50, 107')
    E.append({'id':d+'.yol.ic','evre':'III–V','dilim':d,'tur':'yol','ad':T('Sokaklar','Lanes'),'zaman':Z(d),'parca':{'yol':p(C if d!='V' else H,k,y,*(YT if d=='III' else YT4))},'olcu':{},'yollar':[{'n':[g_(a) for a in n],'w':w} for n,w in YOLI[d]],'malzeme':'toprak'})
E.append({'id':'III.yol.dis','evre':'III–V','tur':'yol','ad':T('Tarlalara ve kıyıya giden yollar','Paths to the fields and the shore'),'zaman':{'yapim':[-2338,-2330],'son':[-1753,-1750],'n':'Yolların yılı bilinmiyor.'},'parca':{'yol':p(H,B4,'s. 789','Yalnız uçları bellidir: yerleşme, tarlalar, kıyı. Aradaki güzergâhlar hayalidir.','Only their ends are known: the settlement, the fields, the shore. The routes between are imaginary.')},'olcu':{},'yollar':[{'n':[g_(a) for a in n],'w':w} for n,w in DIS],'malzeme':'toprak'})
# ---------------------------------------------------------------- esya
def esya(id,d,L,g,k,y,ad,tr,en,zm=None,kt=None):
    E.append({'id':id,'evre':'III–V','dilim':d,'tur':'esyalar','ad':ad,'zaman':zm or Z(d,(YL[d][0][1]+2,YL[d][0][1]+4)),'parca':{'esya':p(g,k,y,tr,en)},'olcu':{},'malzeme':'cesitli','esyalar':[[t,*g_(c),a] for t,c,a in L]})
NEY=T('Gündelik eşya','Everyday things');EST='Eşyanın yeri ve biçimi hayalidir. Benzerleri kazılarda bulundu.';ESE='The place and shape of the objects are imaginary. Similar ones were found in the digs.'
esya('III.esya','III',[('kupler',(290.2,738.6),50),('odun',(306.6,729.6),60),('ocak',(302.6,735.0),0),('hasir',(303.4,717.6),20),('kupler',(300.7,715.9),25),('firin',(320.4,724.4),40),('hasir',(323.2,725.8),40),('kupler',(294.4,703.6),36),('sira',(293.0,719.0),121),('odun',(249.0,722.4),20),('yigin',(256.4,718.4),0),('midye',(283.6,709.6),0),('tezgah',(249.35,709.6),-72),('ocak',(249.6,711.6),0),('hasir',(248.6,713.2),16),('kupler',(296.6,712.6),65),('hasir',(294.7,708.6),36),('ocak',(301.0,703.0),0),('kupler',(300.6,704.5),36),('kerpicler',(310.6,703.4),20),('midye',(315.3,695.5),0),('kupler',(322.4,720.0),45),('ocak',(323.8,721.0),0)],H,D,'s. 101; Ünlüsoy s. 176',NEY,EST,ESE)
esya('IV.esya.kanit','IV',[('firin',q(-1.45-.9,5.2),225),('ocak',q(2.3,4.9),0),('ocak',q(-6.0,5.6),0),('ocak',q(-1.4,-1.9),0),('ocak',c401(-2.1,.2),0)],K,B2,'s. 58, 92–95; Taf. 23–25',T('Fırın ve ocaklar','Oven and hearths'),'Bu ocakların ve kubbeli fırının yeri kazıda bulundu. Kubbeli fırın Troya IV’ün büyük yeniliğiydi: bundan önce yemek açık ateşte pişerdi. Kubbenin üstü tahmin.','These hearths and the domed oven were found where they stand. The domed oven was the great novelty of Troy IV: before it, food was cooked over an open fire. The top of the dome is a guess.')
esya('IV.esya','IV',[('kupler',q(-5.7,6.9),-45),('hasir',q(3.2,7.0),-45),('tezgah',q(3.62,3.4),45),('kupler',q(.9,7.6),-45),('hasir',q(5.9,3.4),45),('odun',q(9.4,2.0),45),('kupler',q(-2.6,-4.8),-45),('hasir',q(1.6,-3.6),45),('kupler',c401(1.6,.9),4),('midye',(296.6,676.4),0),('odun',(320.0,656.0),90),('firin',m(-.6,2.4),206),('kupler',m(3.6,3.0),26),('hasir',m(2.6,-1.6),26),('ocak',m(3.9,-2.4),0),('midye',m(-3.6,1.4),0),('kerpicler',(224.6,700.0),20),('kupler',m(-1.2,-2.9),26)],H,B2,'s. 418',NEY,EST,ESE)
esya('V.esya.kanit','V',[('firin',q(-1.5,2.2),135),('firin',q(3.75,2.1),315),('firin',q(3.75,3.85),315),('ocak',h5(2.0,-1.2),0),('sira',q(-1.5,3.75),-45)],K,B2,'s. 81, 109–113; Abb. 24, 33–34',T('Fırınlar, ocak ve seki','Ovens, hearth and bench'),'Kubbeli fırınların, ocağın ve sekinin yeri kazıda bulundu. Fırınların tabanı yassı kerpiçtendi; bir gözden kül alınıyordu. Kubbelerin üstü tahmin.','The ovens, the hearth and the bench were found where they stand. The oven floors were flat bricks, with a chamber below for the ash. The tops of the domes are guesses.')
esya('V.esya','V',[('kupler',q(1.0,6.9),-45),('hasir',q(-.6,6.0),45),('tezgah',q(1.42,5.0),45),('kupler',q(-5.4,7.0),-45),('hasir',q(-4.4,2.6),45),('odun',q(-8.0,3.0),45),('hasir',h5(-3.4,.4),14),('kupler',h5(4.3,1.6),14),('tezgah',h5(-.45,1.82),104),('kupler',h5(-3.2,-3.1),104),('midye',(296.6,676.4),0),('odun',(316.4,661.0),0),('ocak',n5(1.6,-3.6),0),('hasir',n5(3.2,-4.2),29),('kupler',n5(3.8,2.9),29),('firin',n5(.6,2.6),209),('midye',n5(-3.4,1.0),0)],H,B2,'s. 418',NEY,EST,ESE)
# ev icindeki esya evin zeminine oturur
def _icte(Q,x,y):
    ic=False;n=len(Q)
    for i in range(n):
        a,b=Q[i],Q[(i+1)%n]
        if (a[1]>y)!=(b[1]>y) and x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0]:ic=not ic
    return ic
for e in E:
    if e['tur']!='esyalar':continue
    for x in e['esyalar']:
        for v in E:
            oda=next((od['p'] for od in v['odalar'] if _icte(od['p'],x[1],x[2])),None) if v['tur']=='ev' and v.get('dilim')==e.get('dilim') else None
            if oda:x+=[round(v['taban']+.02,2),oda];break
