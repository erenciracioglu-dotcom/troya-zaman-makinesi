# Troya VIIb kayitlari: yeniden kullanilan VIIa evleri, ortostatli yeni evler, kapanan dogu kapisi, sur disina tasan odalar, kulubeler.
# Okunanlar: Dorpfeld 1902, s. 113, 122, 143-149, 159, 166, 193-201, Fig. 39, 51, 53, 55, 74-77, Levha VI; Jablonka - Pernicka 2009, s. 9-11, Abb. 7-8;
# Jablonka - Rose 2004, s. 618-619; Jablonka 2014a, s. 172; Jablonka vd. 2011, s. 27-29; Rose 2014k, s. 45-49; Mylonas 1964, s. 358, 363.
# Once veri_ekle_viia.py calismis olmali. veri/yapilar.json icindeki butun VIIb kayitlarini yeniler; VIIa'da ayakta kalan duvarlarin gomulme yilini da ayarlar.
import json,os,math,random
KOK=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));P=os.path.join(KOK,'veri','yapilar.json');V=json.load(open(P,encoding='utf-8'));Y=[e for e in V['yapilar'] if e['evre']!='VIIb'];B={e['id']:e for e in Y}
D,M,J,R,JP,JR='dorpfeld1902','mylonas1964','jablonka2014a','rose2014k','jablonkapernicka2009','jablonkarose2004';K,C,H='KANITLI','ÇIKARIM','HAYALİ'
o=lambda d,b,k,y,g,n=None:{'d':d,'b':b,'k':k,'y':y,'g':g,**({'n':n} if n else {})};p=lambda g,k,y,tr,en:{'g':g,'k':k,'y':y,'tr':tr,'en':en};T=lambda tr,en:{'tr':tr,'en':en}
SON=[-1055,-1050];KZ={'yil':1894,'bugun':False};E=[];uz=lambda a,b:math.hypot(b[0]-a[0],b[1]-a[1]);kar=lambda a,b,t:[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];yv=lambda q:[round(q[0],2),round(q[1],2)]
ZN='VIIb içinde sıralama yaklaşıktır; kaynaklar evlere tek tek yıl vermez.';Z=lambda a,b,son=None:{'yapim':[a,b],'son':son or SON,'n':ZN}
UST=p(C,D,'s. 194, 199','Taş duvarın üstü ve düz toprak dam. Dörpfeld evlerin damlarının ve üst duvarlarının yavaş yavaş çöküp altındakini örttüğünü yazar.','The top of the stone wall and the flat earth roof. Dörpfeld writes that roofs and upper walls slowly fell in and covered what lay below.')
ORT_TR,ORT_EN='Duvarın dibine yassı taşlar dik konmuş. Bu usul Troya’da yalnız bu dönemde görülür.','Flat slabs stand on edge at the foot of the wall. At Troy this technique occurs only in this period.'
TBV=os.path.join(KOK,'araclar','viib_taban.json');TBV=json.load(open(TBV)) if os.path.exists(TBV) else {}      # araclar/ev_tabani.py zeminden okur
# ---------------------------------------------------------------- yardimcilar
def duv(W):
    w=[]
    for x in W:
        d={'ad':x[0],'a':yv(x[1]),'b':yv(x[2]),'k':x[3],'g':x[4]}
        for z in x[5:]:
            if isinstance(z,dict):d.update(z)
            else:d['kapi']={'t':z[0],'w':z[1],'g':z[2],**({'basamaksiz':1} if len(z)>3 else {})}
        w.append(d)
    return w
def dis(odalar):
    """odalarin birlesik dis siniri (kabaca: butun kose noktalarinin sarmali)"""
    from shapely.geometry import Polygon
    from shapely.ops import unary_union
    u=unary_union([Polygon(q[1]).buffer(.12,join_style=2) for q in odalar]).buffer(-.12,join_style=2);u=max(u.geoms,key=lambda g:g.area) if u.geom_type=='MultiPolygon' else u
    return [yv(a) for a in list(u.exterior.coords)[:-1]]
def cok(id,ad,tb,h,odalar,W,tas,yil=(-1121,-1096),govde=None,orto=1,olcu=None,kor=1.0,koy=None,**ek):
    """cok odali ev. odalar: (ad,[noktalar],{acik,dh}); W: (ad,a,b,k,guven[,kapi][,ek])"""
    w=duv(W);kd=sorted(a['k'] for a in w if a['g']==K) or sorted(a['k'] for a in w);km=kd[len(kd)//2]
    e={'id':id,'evre':'VIIb','tur':'ev','ad':ad,'zaman':Z(*yil),'parca':{'tas':tas,'govde':govde or UST},'duvarlar':w,'cati':dis(odalar),'odalar':[{'ad':q[0],'p':[yv(a) for a in q[1]],**(q[2] if len(q)>2 else {})} for q in odalar],
       'olcu':{'kalinlik':o(km,'m',tas['k'],tas['y'],tas['g']),'korunan':o(kor,'m',D,koy or 's. 199; Levha VI',C,'duvarların bugün de öteki tabakalardan yüksek kaldığı yazılı; bu evin sayısı tahmin'),'yukseklik':o(h,'m',D,'s. 39–41',H),**(olcu or {})},'taban':tb,'kat':1,'orto':orto,'malzeme':'dik konmus tas temel, moloz tas duvar, duz toprak dam','kazi':dict(KZ),**ek}
    if tas['g']!=K:e.pop('kazi');e['orto']=0
    if any(len(q)>2 and q[2].get('acik') for q in odalar):e['olcu']['avlu']=o(1.6,'m',D,'s. 194',H)
    E.append(e);return e
def yeniden(id,kay,tb,h,tr,en,y='s. 193',k=D,g=C,yil=(-1177,-1168),son=None,ad=None,ekduvar=None,tas=None,**ek):
    """VIIa evinin plani ve ayakta kalan duvarlari uzerine yenilenen ev"""
    s=B[kay];s['ayakta']=(son or SON)[1];s['kazi']=s.get('kazi') or dict(KZ)
    e={'id':id,'evre':'VIIb','tur':'ev','ad':ad or T(s['ad']['tr']+', yeniden kullanılan',s['ad']['en']+', reused'),'zaman':Z(*yil,son=son),'yeniden':kay,'parca':{'govde':p(g,k,y,tr,en),**({'tas':tas} if tas else {})},'cati':s['cati'],'olcu':{'yukseklik':o(h,'m',D,'s. 39–41',H)},'taban':tb,'kat':1,'malzeme':'eski tas duvar ustune kerpic, duz toprak dam',**ek}
    if ekduvar:e['ekduvar']=duv(ekduvar);kn=any(a['g']==K for a in e['ekduvar']);e['olcu']['kalinlik']=o(sorted(a['k'] for a in e['ekduvar'])[len(e['ekduvar'])//2],'m',D,'Levha VI',K if kn else H);e.update({'kazi':dict(KZ)} if kn else {})
    E.append(e);return e
YK=('Dörpfeld eski evlerin çoğunun yıkılıp atılmadığını, onarılıp yeniden kullanıldığını yazar. Ayakta kalan taş duvarın üstü yenilendi.','Dörpfeld writes that most of the old houses were not pulled down but mended and used again. The top of the surviving stone wall was renewed.')
YT=('Bu eski ev yalnız tahminle kurulmuştu; yeniden kullanıldığı da tahmin. Dörpfeld evlerin çoğunun onarıldığını yazar.','This older house was itself only a guess, and so is its reuse. Dörpfeld writes that most houses were mended.')
def kup(id,ad,tb,L,y,tr,en,yil=(-1170,-1160),k=D):
    E.append({'id':id,'evre':'VIIb','tur':'pithos','ad':ad,'zaman':Z(*yil),'parca':{'kap':p(K,k,y,tr,en),'kapak':p(H,D,'s. 130, 319','Ağızları örten yassı taşlar hayalidir; VI M’de taşla örtülü bulunan küpe benzetildi.','The flat stones over the mouths are imaginary, after a stone-covered jar found in VI M.')},'olcu':{'sayi':o(len(L),'adet',k,y,K)},'taban':tb,'kaplar':[{'c':[a[0],a[1]],'cap':a[2]} for a in L],'malzeme':'pismis toprak','kazi':dict(KZ)})
# ---------------------------------------------------------------- 1) dogudaki buyuk ev (Fig. 75: h, g, f, e, d, i ve komsulari)
F75='s. 194–195; Fig. 75; Levha VI'
T1,T2,T3=[9373.3,10701.4],[9375.15,10700.7],[9382.5,10698.5];E1,SW=[9367.95,10695.85],[9364.65,10688.7];ga,gb=[9370.55,10698.1],[9373.45,10696.3];wb,gg=[9372.45,10692.65],[9371.15,10693.9];ka,kb=[9374.75,10692.05],[9374.32,10689.6];ea,eb=[9370.35,10692.9],[9369.0,10686.95];w7b,w8b=[9370.55,10686.25],[9373.25,10685.5];dG=[9380.35,10683.15];zN=[9374.4,10695.4];hD,hG=[9382.95,10692.5],[9381.6,10686.6];cD,tN=[9380.0,10680.05],[9370.1,10683.6];aB,aG=[9365.9,10688.1],[9365.4,10685.1];a2B,a2D=[9364.25,10679.0],[9368.6,10677.95];b3,b4=[9378.4,10675.1],[9369.0,10678.55]
A_=33.23+.8
cok('VIIb.dogu',T('Doğudaki büyük ev','The large house in the east'),33.6,2.75,[
 ('h',[T1,T2,gb,ga],{'dh':-.15}),('g',[ga,gb,wb,gg,E1],{'dh':-.05}),('f',[E1,gg,ea,eb,SW],{'dh':.1}),('e',[gg,wb,ka,kb,w8b,w7b,eb,ea],{'acik':1}),('i',[T2,[9376.3,10699.9],zN,ka,wb,gb],{'dh':-.3}),('h salonu',[zN,hD,hG,kb,ka],{'dh':.2}),('d',[kb,hG,dG,w8b],{'dh':.05}),('c',[w7b,w8b,dG,cD,tN],{'dh':-.12}),('a',[aB,w7b,tN,aG],{'dh':-.05}),('a2',[aG,tN,a2D,a2B],{'dh':.1}),('b',[tN,cD,b3,b4],{'dh':.15})],[
 ('kuzey',T1,T2,.55,K),('kuzey 2',T2,T3,.55,K),('kuzeybatı',T1,E1,.62,K),('batı',E1,SW,.6,K,(.19,1.1,K)),('h–g',ga,gb,.5,K),('h–i',T2,gb,.55,K,(.55,.8,K)),('i–g',gb,wb,.55,K,(.58,.85,K)),('g–f',E1,gg,.55,K),('g–e',gg,wb,.5,C,(.5,.95,K)),('e kuzey',wb,ka,.6,K),('paye',ka,kb,.95,K),('i–h',zN,ka,.6,C,(.45,1.1,C)),('f–e kuzey',gg,ea,.5,C),('f–e',ea,eb,.5,K,(.14,.8,C)),
 ('güney',SW,aB,.62,K),('güney 1',aB,w7b,.62,K),('güney 2',w7b,w8b,.6,K,(.45,.85,C)),('güney 3',w8b,dG,.6,K),('e–d',kb,w8b,.5,K,(.7,.85,K)),('h–d',kb,hG,1.0,K,{'orto':0}),('ε–h',zN,hD,.9,K,{'orto':0}),('c güney',tN,cD,1.0,K,{'orto':0}),('a güney',aG,tN,.6,K,(.5,.85,C)),('a batı',aB,aG,.62,K),('a batı 2',aG,a2B,.62,K,(.35,1.0,C)),('a2 güney',a2B,a2D,.6,K),('a–c',w7b,tN,.7,C,(.4,.85,C)),('a2–b',tN,b4,.95,K,(.3,.9,C)),('b güney',b4,b3,.9,K,{'orto':0}),
 ('arka h',hD,hG,.6,K),('arka d',hG,dG,.6,K),('arka c',dG,cD,.6,K),('arka b',cD,b3,.6,C)],
 p(K,D,F75,'Birbirine kapılarla bağlı, küçük ve eğri büğrü odalar. '+ORT_TR+' Dörpfeld h, g, f, e, d ve i odalarını tek bir ailenin evi sayar. Kalın ara duvarlar eski açık salonlardan kalmadır.','Small, crooked rooms joined by doors. '+ORT_EN+' Dörpfeld takes rooms h, g, f, e, d and i to be the home of one household. The thick party walls are left from the old open halls.'),
 sur=[kar(hD,hG,.5),kar(hG,dG,.5),kar(dG,cD,.5),kar(cD,b3,.5)],kor=1.2,koy='Levha VI (duvar üstü 35,32 m)',olcu={'oda':o(11,'oda',D,F75,C,'bir bölümünün bu eve ait olduğu kesin değil')})
E[-1]['odalar'][3]['n']='Ortadaki oda açık avlu olabilir: Dörpfeld bu evlerin bir kısmının ortasında açık bir avlu bulunabileceğini yazar (s. 194).'
yeniden('VIIb.epsilon','VIIa.epsilon',33.6,2.55,'Eski kilerin duvarları yeni eve katılmış; kuzeyine ikinci bir duvar eklenmişti. Küplerin çoğu artık çizimde yok.','The walls of the old storeroom were taken into the new house, with a second wall added on the north. Most of its jars no longer appear on the plan.',F75,yil=(-1121,-1100),kaldir=[])
# ---------------------------------------------------------------- 2) kapi yolunu dolduran odalar
l1a,l1b=[9381.0,10707.25],[9387.5,10708.6];m1,m2,m3,m4=[9385.6,10708.2],[9386.0,10704.9],[9387.25,10700.65],[9387.85,10697.2];gd,ld,md=[9388.6,10705.85],[9390.35,10701.4],[9392.25,10695.6];c4=[9382.2,10704.2]
cok('VIIb.kapi',T('Doğu kapısının yolunu kapatan odalar','Rooms blocking the way to the east gate'),32.9,2.55,[
 ('kuzey',[l1a,m1,m2,c4]),('kuzey 2',[m1,l1b,gd,m2],{'dh':-.1}),('l',[m2,gd,ld,m3],{'dh':-.2}),('m',[m3,ld,md,m4],{'dh':.05})],[
 ('kuzey',l1a,m1,.5,K),('kuzey 2',m1,l1b,.5,K),('uzun',m1,m2,.5,K,(.6,.8,C)),('uzun 2',m2,m3,.5,K,(.5,.85,C)),('uzun 3',m3,m4,.5,K,(.55,.85,C)),('l–m',m3,ld,.5,K),('güney',m4,md,.55,K),('kapının batısı',T3,m4,.55,K),('γ güney',c4,gd,.75,C,{'alt':32.48+.8}),('batı',l1a,c4,.6,C,(.5,.95,C)),('arka 1',[9387.8,10708.7],[9388.95,10705.95],.5,C,{'alt':32.8}),('arka 2',[9388.95,10705.95],[9390.65,10701.5],.5,C,{'alt':32.8}),('arka 3',[9390.65,10701.5],[9392.55,10695.7],.5,C,{'alt':32.8})],
 p(K,D,'s. 195–196; Fig. 75 (l, m)','Kapının iç yolu odalarla doldurulmuş: burada artık kapı yok. Köy surun iki yanına taşıyordu.','The road inside the gate is filled with rooms: there was no gate here any more. The village spilled over both sides of the old wall.'),sur=[],kor=.9)
B['VIIa.gama']['ayakta']=SON[1]
n1,n2=[9385.7,10689.4],[9389.5,10688.7];n3,n4=[9384.7,10687.1],[9389.05,10685.75];op1,op2=[9387.05,10689.05],[9386.55,10686.65];n5,n6=[9383.5,10681.2],[9388.0,10679.6];n7,n8=[9383.4,10678.6],[9387.45,10677.0];n0,n9=[9386.1,10691.9],[9389.9,10691.2]
cok('VIIb.koridor',T('Kapı yolunun önündeki odalar','Rooms in the approach to the gate'),30.75,2.45,[
 ('n',[n0,n9,n2,op1,n1],{'dh':-.1}),('o',[n1,op1,op2,n3],{'dh':.0}),('p',[op1,n2,n4,op2],{'dh':.12}),('orta',[n3,op2,n4,n6,n5],{'dh':.05}),('kiler',[n5,n6,n8,n7],{'dh':-.1})],[
 ('n kuzey',n0,n9,.5,C),('n güney',n1,op1,.4,K,(.5,.75,C)),('n güney 2',op1,n2,.4,K),('o–p',op1,op2,.35,K,(.5,.75,C)),('o güney',n3,op2,.5,K),('p güney',op2,n4,.5,K,(.55,.8,C)),('orta güney',n5,n6,.45,K,(.6,.85,C)),('kiler güney',n7,n8,.4,K,(.55,.85,C)),('n doğu',n9,n2,.45,C,{'alt':31.55}),('p doğu',n2,n4,.45,C,{'alt':31.55}),('orta doğu',n4,n6,.45,C,{'alt':31.55}),('kiler doğu',n6,n8,.45,C,{'alt':31.3})],
 p(K,D,'s. 196; Fig. 75 (n, o, p), Fig. 76','Kapıya giden uzun yol ara duvarlarla bölünüp ev yapılmış. Dikine konmuş temel taşları kesitte açıkça görünüyor; tabanı 30,60–30,80 m’de.','The long approach to the gate was split up by cross walls and lived in. The upright foundation slabs show clearly in the section; the floor lies at 30.60–30.80 m.'),
 sur=[kar(n0,n1,.5),kar(n1,n3,.5),kar(n3,n5,.5),kar(n5,n7,.5)],kor=1.0,koy='Fig. 76 (31,60 m’ye kadar)',olcu={'taban':o(30.75,'m',D,'Fig. 76',K,'30,60 ve 30,80 yazılı')})
E[-1]['olcu']['korunan'].update(g=K,n='kesitte duvar 31,60 m’ye kadar duruyor; taban 30,60–30,80')
kup('VIIb.kupler.koridor',T('Kapı yolundaki kilerin küpleri','Jars of the storeroom in the gate road'),30.75,[[9384.35,10679.95,.8],[9385.35,10679.75,.55],[9384.7,10678.95,.75],[9385.7,10678.75,.75],[9387.0,10678.2,.8]],'s. 196; Levha VI','Duvarın yanındaki odada duran küpler. Dörpfeld metinde üçünü sayar; planda beş halka çizili. Suru açmak için söküldüler.','Jars standing in the room beside the wall. Dörpfeld counts three in the text; five rings are drawn on the plan. They were taken out to expose the citadel wall.',yil=(-1100,-1090))
u1,u2,u3,u4=[9384.5,10678.0],[9380.9,10670.35],[9385.75,10677.5],[9382.5,10669.5];u5,u6,u7=[9379.7,10670.85],[9383.86,10668.89],[9385.6,10670.3]
cok('VIIb.koridor.guney',T('Sur dibindeki uzun, dar odalar','Long narrow rooms at the foot of the wall'),30.95,2.4,[
 ('1',[[9382.7,10678.85],u1,u2,u5],{'dh':-.12}),('2',[u1,u3,u4,u2]),('3',[u3,n8,u7,u6,u4],{'dh':.1})],[
 ('ara 1',u1,u2,.35,K,(.75,.75,C)),('ara 2',u3,u4,.35,K,(.25,.75,C)),('güney',u5,u2,.45,K),('güney 2',u2,u4,.45,K),('güney 3',u4,u6,.45,K),('güneydoğu',u6,u7,.4,K),('doğu',u7,n8,.45,C,(.4,.9,C))],
 p(K,D,'s. 196–197; Levha VI','Eski surla önündeki duvarın arasına sıkışmış, eni iki metreyi bulmayan odalar.','Rooms less than two metres wide, squeezed between the old citadel wall and the wall in front of it.'),sur=[[9381.2,10674.8],[9386.4,10673.6]],kor=.9)
q1,q2,q3,q4,q5,q6,q7=[9378.85,10669.2],[9383.0,10666.85],[9380.7,10668.15],[9379.45,10665.3],[9377.95,10667.6],[9380.2,10666.65],[9377.3,10666.1]
cok('VIIb.kule.kuzey',T('h kulesinin kuzeyindeki küçük odalar','Small rooms north of tower h'),31.25,2.3,[
 ('1',[u5,u2,u4,u6,q2,q3,q1],{'dh':.1}),('2',[q1,q3,q6,q5]),('3',[q5,q6,q4,q7],{'dh':-.15})],[
 ('ara',q1,q3,.5,K,(.55,.75,C)),('güney',q3,q2,.5,K),('doğu',u6,q2,.4,K,(.45,.75,C)),('doğu 2',q3,q6,.45,K),('doğu 3',q6,q4,.45,K),('ara 2',q5,q6,.4,K,(.6,.75,C)),('güney 2',q4,q7,.4,C)],
 p(K,D,'Levha VI','Surla kulenin köşesine yaslanan, iki adımda geçilen odacıklar.','Tiny rooms, two paces across, leaning into the corner between wall and tower.'),sur=[kar(u5,q1,.5),kar(q1,q5,.5),kar(q5,q7,.5),kar(q4,q7,.5)],kor=.8)
v1,v2,v3,v4=[9370.75,10653.3],[9367.95,10649.1],[9373.8,10650.95],[9372.4,10648.95];v5,v6,v7,v8=[9369.55,10651.3],[9371.4,10649.75],[9370.12,10647.64],[9370.63,10650.4]
cok('VIIb.kule.guney',T('h kulesinin güneyindeki küçük odalar','Small rooms south of tower h'),31.1,2.3,[
 ('1',[v1,v3,v4,v6,v5],{'dh':.1}),('2',[v5,v8,v7,v2])],[
 ('batı',v1,v5,.5,K),('batı 2',v5,v2,.5,K),('kuzey',v1,v3,.5,K),('ara',v5,v6,.45,K,(.27,.75,C)),('güney',v2,v7,.45,K),('doğu',v8,v7,.35,K),('doğu 2',v3,v4,.45,C,(.5,.8,C)),('güney 2',v4,v6,.45,C)],
 p(K,D,'s. 197; Levha VI','“Birkaç çok küçük oda” surun dışına yaslanmış. Dörpfeld daha dışarıda köyü çeviren bir duvar olup olmadığını bilmiyordu.','“Some very small rooms” leaned against the outside of the wall. Dörpfeld did not know whether any wall enclosed the village further out.'),sur=[kar(v1,v5,.5),kar(v5,v2,.5)],kor=.7)
# ---------------------------------------------------------------- 3) icerideki yeni evler, dogu ve guney
h1,h2,h3,h4,h5,h6=[9350.6,10695.9],[9355.7,10694.1],[9354.65,10691.9],[9349.7,10693.6],[9348.2,10689.6],[9353.1,10687.9];h7,h8=[9358.6,10693.0],[9355.7,10687.0]
cok('VIIb.H6',T('VI F’nin batısındaki iki odalı ev','Two-room house west of VI F'),34.95,2.7,[('1',[h1,h2,h3,h4],{'dh':-.1}),('2',[h4,h3,h6,h5],{'dh':.1}),('avlu',[h2,h7,h8,h6,h3],{'acik':1})],[
 ('kuzey',h1,h2,.6,K),('kuzey 2',h2,h7,.6,C),('batı',h1,h5,.6,K),('ara',h4,h3,.5,K,(.6,.85,C)),('doğu',h2,h3,.6,K),('doğu 2',h3,h6,.6,K,(.55,.95,C)),('güney',h5,h6,.6,K),('güney 2',h6,h8,.6,K,(.55,.95,C)),('avlu doğu',h7,h8,.5,C)],
 p(K,D,'Levha VI','Planda dört duvarı tamam görünen yeni ev. Güney duvarı doğuya doğru sürüyor; orada bir avlu olduğu tahmin.','A new house with all four walls on the plan. Its south wall runs on to the east; that a yard lay there is a guess.'),kor=1.05,koy='Levha VI (duvar üstü 36,03 m)')
f1,f2,f3,f4=[9355.45,10685.8],[9359.8,10682.25],[9362.7,10679.9],[9361.3,10676.4];f5,f6,f7=[9357.7,10679.15],[9357.05,10678.3],[9352.9,10681.9]
cok('VIIb.F',T('VI F’nin yıkıntısı üstündeki ev','House over the ruins of VI F'),34.7,2.65,[('doğu',[f2,f3,f4,f5]),('batı',[f1,f2,f5,f6,f7],{'dh':.15})],[
 ('kuzeydoğu',f1,f2,.7,K),('kuzeydoğu 2',f2,f3,.7,K),('ara',f2,f5,.75,K,(.45,.9,C)),('güneybatı',f5,f4,.75,K),('doğu',f3,f4,.45,K),('batı',f1,f7,.6,C,(.5,1.0,C)),('güneybatı 2',f7,f6,.6,C)],
 p(K,D,'s. 194; Levha VI','Troya VI’nın büyük evi bu odaların altında, toprağın içinde kalmıştı.','The large house of Troy VI lay buried beneath these rooms.'),kor=.9)
r1,r2,r3,r4=[9361.45,10676.3],[9356.0,10669.75],[9352.6,10672.2],f5;s1,s2,s4,s5=[9351.6,10670.2],[9355.5,10667.1],[9349.0,10668.2],[9353.5,10668.7];p5,t2,q5,q6,q7=[9350.5,10666.7],[9352.9,10663.8],[9355.2,10668.75],[9360.6,10663.05],[9358.35,10660.15]
cok('VIIb.q2',T('Yapı q’nun batısındaki ev','House west of building q'),34.6,2.6,[('1',[r1,r2,r3,r4]),('2',[r3,r2,q5,s2,s5,s1],{'dh':-.15}),('3',[s1,s5,p5,s4],{'dh':.1}),('4',[s5,s2,t2,p5],{'dh':-.05}),('avlu',[s2,q6,q7,t2],{'acik':1})],[
 ('güneydoğu',r1,r2,.75,K),('ara kuzey',r2,r3,.6,K,(.5,.95,K)),('kuzeybatı',r3,r4,.6,C),('kuzeybatı 2',r3,s1,.6,C,(.5,.9,C)),('ara güney',s1,s5,.6,K),('ara güney 2',s5,s2,.6,K,(.45,.8,C)),('ara',s5,p5,.55,K,(.62,.8,C)),('kuzeybatı 3',s1,s4,.55,C),('güneybatı',s4,p5,.55,C),('güneybatı 2',p5,t2,.55,C,(.45,.9,C)),('avlu batı',s2,t2,.5,C,(.5,.85,C)),('avlu güney',t2,q7,.5,C,(.4,1.1,C))],
 p(K,D,'Levha VI','Birbirine koşut iki yeni duvar ile onlara dik bir üçüncüsü, eşiğiyle birlikte bulundu; odaların gerisi tahmin.','Two parallel new walls and a third at right angles were found, one with its threshold; the rest of the rooms are a guess.'),sur=[kar(f5,f4,.5),kar(r2,q5,.5)],kor=.8)
yeniden('VIIb.q','VIIa.q',34.35,2.75,YK[0]+' Güneybatı ucu bu dönemde komşu evin duvarıyla kesiliyordu.',YK[1]+' In this period its south-west end was cut off by a wall of the neighbouring house.',y='s. 188, 193; Levha VI',kaldir=['batı','batı 2','güney','doğu'],
 ekduvar=[('doğu',[9365.0,10668.6],q6,1.1,K,{'alt':34.05+.8}),('batı',[9359.2,10672.9],r2,.75,C),('batı 2',r2,s2,.75,C),('güney',s2,q6,.7,C,(.55,1.0,C))],tas=p(K,D,'Levha VI','Güneybatıdaki yeni duvarın kazılan bölümü.','The excavated part of the new wall on the south-west.'))
E[-1]['cati']=[[9358.9,10672.75],[9365.1,10668.8],q6,s2,r2]
w1,w2,w3,w4=[9366.2,10675.1],[9370.55,10673.95],[9367.75,10668.75],[9364.2,10669.75]
cok('VIIb.kuyu',T('Kuyu meydanına yapılan oda','Room built over the square with the well'),33.65,2.8,[('1',[w1,w2,w3,w4])],[('kuzey',w1,w2,.45,K),('batı',w1,w4,.4,K,(.4,.9,C)),('güney',w4,[9367.3,10668.5],.5,K)],
 p(K,D,'s. 198; Levha VI','Döşeli meydanın üstünden yeni duvarlar geçiyor. Dörpfeld köylülerin ortadaki kuyuyu artık bilmiyor olabileceğini yazar.','New walls run across the paved square. Dörpfeld writes that the villagers may no longer have known of the well in its middle.'),sur=[kar(w2,w3,.5)],kor=.6)
j1,j2,j3,j4,j5,j6=[9336.1,10655.95],[9340.3,10659.2],[9343.3,10661.5],[9340.5,10665.4],[9337.6,10663.2],[9333.3,10659.9]
cok('VIIb.K',T('VI K’nin üstündeki ev','House over VI K'),34.6,2.7,[('1',[j1,j2,j5,j6]),('2',[j2,j3,j4,j5],{'dh':-.12})],[('güneydoğu',j1,j2,.5,K,(.5,1.0,C)),('güneydoğu 2',j2,j3,.5,K),('ara',j2,j5,1.0,K,(.68,.9,C)),('kuzeybatı',j6,j5,.6,C),('kuzeybatı 2',j5,j4,.6,C),('güneybatı',j1,j6,.6,C),('kuzeydoğu',j3,j4,.6,C)],
 p(K,D,'Levha VI','Dokuz metre izlenen ince bir duvar ve ona dik kalın bir ara duvar. Odaların arkası tahmin.','A thin wall traced for nine metres and a thick partition at right angles to it. The back of the rooms is a guess.'),kor=.8)
# ---------------------------------------------------------------- 4) bati: psi, omega, ypsilon ve ekler
F77='s. 197–198; Fig. 77'
x1,x2,x3,x4=[9224.0,10679.05],[9229.3,10681.2],[9231.95,10675.35],[9226.95,10672.75];x5,x6=[9226.3,10673.95],[9231.45,10676.1]
cok('VIIb.psi',T('Ev VII ψ','House VII ψ'),32.4,2.75,[('1',[x1,x2,x3,x4])],[('batı',x1,x4,.9,K),('doğu',[9228.95,10680.95],x3,.85,K),('ön duvar',x5,x6,.8,K,(.5,1.0,K)),('kuzey',[9223.9,10679.05],[9229.9,10681.5],.9,C,{'alt':31.8+.8})],
 p(K,D,F77,'Yan duvarları ön duvarın önüne bir metre kadar taşıyor: kapının önünde sığ bir sundurma. Aynı biçim yüzyıllar önce VI C evinde de vardı. '+ORT_TR,'Its side walls run about a metre past the front wall, making a shallow porch before the door. House VI C had the same form centuries earlier. '+ORT_EN),kor=.95,koy='Levha VI (duvar üstü 33,30 m)')
y1,y2,y3,y4=[9236.2,10677.3],[9242.4,10673.3],[9241.5,10670.0],[9235.45,10673.45];y5,y6=[9249.0,10671.1],[9247.9,10666.6];y7,y8=[9237.65,10676.4],[9236.65,10672.75]
cok('VIIb.omega',T('Ev VII ω','House VII ω'),32.7,2.7,[('1',[y1,y2,y3,y4]),('2',[y2,y5,y6,y3],{'dh':.35})],[('kuzey',y1,y2,.6,K),('güney',y4,y3,.6,K),('ön duvar',y7,y8,.6,K,(.5,1.0,K)),('ara',y2,y3,.8,K,(.4,.85,C)),('kuzey 2',y2,y5,.7,K,(.6,1.1,K)),('doğu',y5,y6,.6,C),('güney 2',y3,y6,.7,C)],
 p(K,D,F77,'Önünde ψ evindeki gibi sığ bir sundurma var. Dik konmuş temel taşları, evin bu döneme ait olduğunda kuşku bırakmaz.','It has a shallow porch like House ψ. The upright foundation slabs leave no doubt that it belongs to this period.'),kor=.9)
z1,z2,z3,z4=[9236.75,10672.45],[9240.75,10669.75],[9237.55,10663.8],[9233.3,10666.9]
cok('VIIb.upsilon',T('Ev VII υ, genişletilmiş','House VII υ, enlarged'),31.95,2.75,[('1',[z1,z2,z3,z4])],[('batı',z1,z4,.6,K,(.3,1.0,K)),('güney',z4,[9234.5,10666.0],.6,K),('güney 2',[9234.4,10666.05],z3,.7,C,{'alt':31.5+.8}),('doğu',z2,z3,.5,C)],
 p(K,D,'s. 193–194, 197; Fig. 74','Yeni sakinler evi batıya doğru büyüttü. Dörpfeld bu duvarın fotoğrafını yayımladı: altta dik taşlar, üstünde moloz örgü, solda bir kapı eşiği.','The new occupants enlarged the house to the west. Dörpfeld published a photograph of this wall: upright slabs below, rubble above, a doorsill on the left.'),sur=[kar(z2,z3,.5)],kor=1.4,koy='Fig. 74')
yeniden('VIIb.nu','VIIa.nu',30.97,3.0,*YK,y=F77,olcu={'yukseklik':o(3.0,'m',D,'s. 39–41',H),'taban':o(30.97,'m',D,'Levha VI',K)})
cok('VIIb.nu.ek',T('ν’ye eklenen oda','Room added to ν'),30.97,2.85,[('1',[[9228.9,10663.15],[9231.7,10661.9],[9229.35,10657.15],[9226.3,10659.7]])],[('kuzey',[9228.9,10663.15],[9231.6,10661.9],.5,K),('batı',[9228.9,10663.15],[9228.35,10662.05],.5,K),('batı 2',[9228.35,10662.05],[9226.3,10659.7],.5,C,(.5,.85,C))],
 p(K,D,'s. 197; Fig. 77','Eski evin batısına sonradan eklenen küçük oda; içinde üç küp vardı.','A small room added on the west side of the old house; it held three jars.'),yil=(-1160,-1140),sur=[[9227.8,10658.4]],kor=.8)
yeniden('VIIb.mu','VIIa.mu',30.9,3.1,YK[0]+' Köşesine küçük bir bölme yapılmış.',YK[1]+' A small compartment was built in its corner.',y='s. 122, 197; Fig. 39, 77',tas=p(K,D,'s. 197; Fig. 77','VIIb’de eklenen ince bölme duvarı.','A thin partition added in VIIb.'),ekduvar=[('bölme',[9235.9,10658.05],[9238.85,10656.45],.45,K),('bölme 2',[9239.55,10658.05],[9238.9,10656.3],.45,K)],olcu={'yukseklik':o(3.1,'m',D,'s. 39–41',H),'taban':o(30.9,'m',D,'Fig. 39',K,'eski taban 30,33 m’deydi')})
for i,t,h,y in[('lambda',31.15,3.15,F77),('ksi',31.35,2.65,F77),('omikron',31.65,2.7,F77),('pi',31.65,2.75,F77)]:yeniden('VIIb.'+i,'VIIa.'+i,t,h,*YK,y=y)
yeniden('VIIb.lambda2','VIIa.lambda2',31.35,3.25,*YT)
yeniden('VIIb.ro','VIIa.ro',31.7,2.7,YK[0]+' İçi iki ince duvarla bölünmüş.',YK[1]+' Two thin walls divide it.',y='Fig. 77; Levha VI',tas=p(K,D,'Levha VI','VIIb’de eklenen ince iç duvarlar.','Thin inner walls added in VIIb.'),ekduvar=[('bölme',[9217.0,10684.0],[9218.4,10681.85],.45,K),('bölme 2',[9218.4,10681.85],[9220.0,10679.4],.45,K,(.5,.75,C)),('bölme 3',[9216.45,10680.8],[9218.1,10681.7],.4,K)])
yeniden('VIIb.sigma.bati','VIIa.sigma.bati',32.0,2.8,*YK,y='s. 192–193, 197')
yeniden('VIIb.sigma.kuzey','VIIa.sigma.kuzey',32.15,2.8,'Dörpfeld büyük evin bu dönemde birkaç kez değiştirildiğini, içine duvarlar eklendiğini yazar.','Dörpfeld writes that the large house was altered several times in this period and that walls were added inside it.',y='s. 192; Levha VI',tas=p(K,D,'s. 192; Levha VI','VIIb’de eklenen iç duvarlar.','Inner walls added in VIIb.'),ekduvar=[('bölme',[9217.75,10699.75],[9219.4,10695.0],.45,K,(.4,.8,C))])
yeniden('VIIb.sigma.dogu','VIIa.sigma.dogu',32.2,2.75,'Uzun oda bu dönemde ara duvarla bölündü.','In this period the long room was divided by a partition.',y='s. 192; Levha VI',tas=p(K,D,'s. 192; Levha VI','VIIb’de eklenen iç duvarlar.','Inner walls added in VIIb.'),ekduvar=[('bölme',[9220.6,10689.25],[9225.9,10692.65],.45,K,(.6,.8,C))])
yeniden('VIIb.sigma.ek','VIIa.sigma.ek',32.75,2.55,YK[0],YK[1],y='Levha VI')
OK_='Eski evin küpleri çıkarılmamıştı; yeni taban yükselince ağızları yeniden dışarıda bırakıldı.';OE_='The jars of the old house had not been taken out; when the floor was raised their mouths were left showing again.'
kup('VIIb.kupler.omikron',T('VII ο’nun küpleri','Jars of VII ο'),31.65,[[9224.2,10670.9,.95],[9224.3,10669.7,.95],[9223.1,10669.4,.85],[9222.1,10668.75,.9],[9223.55,10668.4,.85]],'Fig. 77 (1–5)','Planda bu dönemde de çizili beş küp.','Five jars still drawn on the plan for this period.')
kup('VIIb.kupler.ksi',T('VII ξ’nin küpleri','Jars of VII ξ'),31.35,[[9227.6,10667.7,.9],[9223.8,10666.1,.9]],'Fig. 77 (6, 7)','İki küp yerinde duruyordu.','Two jars stood in their place.')
kup('VIIb.kupler.nu',T('ν’nin ek odasındaki küpler','Jars in the room added to ν'),30.97,[[9229.9,10661.2,.8],[9229.95,10660.2,.8],[9228.45,10660.75,.75]],'Fig. 77 (8–10)','Ek odanın tabanındaki üç küp.','Three jars in the floor of the added room.')
kup('VIIb.kupler.mu',T('VII μ’nün küpleri','Jars of VII μ'),30.9,[[9242.2,10654.8,.9],[9243.0,10655.1,.8]],'s. 122; Fig. 39, 77 (18, 19)','Kesitte, ağızları VIIb tabanıyla bir hizada duran küpler. Alttaki dönemin küpleri yarım metre daha derinde.','The section shows these jars with their mouths level with the VIIb floor. Those of the period before lie half a metre deeper.')
# ---------------------------------------------------------------- 5) onarilip kullanilan oteki VIIa evleri
for i,t,h,g_ in[('alfa',33.15,2.6,1),('beta',32.9,2.65,1),('kuyuodasi',33.55,2.45,1),('iota',33.6,2.6,1),('kappa',33.35,2.6,1),('D',32.75,2.7,1),('C',33.15,2.8,1),('Ev.A',33.3,2.6,1),('Ev.B2',33.1,2.6,1),('Ev.B',32.9,2.7,1),('Ev.H',33.25,2.6,1),('Ev.E',33.6,2.7,1),('Ev.F',33.6,2.7,1),('Ev.G1',33.8,2.75,2),('Ev.G2',34.7,2.6,2),('ikinci.2',33.35,2.6,1),('kuzeybati.1',32.7,2.65,1),('Mici.2',34.95,2.6,0),('ara.1',33.4,2.65,0),('ara.2',33.0,2.55,0),('ara.3',33.3,2.6,0),('ara.5',33.3,2.55,0),('ara.7',33.3,2.6,0),('ara.8',33.0,2.6,0),('kuzey.a.2',32.55,2.6,0),('kuzey.a.3',32.55,2.6,0),('kuzey.a.6',32.6,2.6,0),('kuzey.b.1',32.6,2.6,0),('kuzey.b.4',32.6,2.6,0),('kuzey.b.5',32.6,2.55,0),('kuzey.c.2',32.65,2.6,0),('kuzey.c.3',32.65,2.6,0),('kuzey.c.6',32.65,2.6,0),('kuzeybati.sira.1',32.5,2.6,0)]:
    if g_==2:yeniden('VIIb.'+i,'VIIa.'+i,t,h,'Blegen bu evi VIIa planında gösterir; Dörpfeld duvarlarının bir bölümünü bu döneme verir. İki dönemde de kullanıldığı kabul edildi.','Blegen shows this house on his plan of VIIa; Dörpfeld gives some of its walls to this period. It is taken to have been used in both.','Levha VI; Mylonas 1964, Fig. 2')
    else:yeniden('VIIb.'+i,'VIIa.'+i,t,h,*(YK if g_ else YT))
yeniden('VIIb.Mici.1','VIIa.Mici.1',34.95,2.55,*YT,kaldir=['kuzey','ara'],ekduvar=[('kuzey',[9241.4,10669.4],[9248.9,10665.6],.7,C),('ara',[9248.9,10665.6],[9246.6,10659.9],.7,C,(.5,1.0,C),{'ek':.25})])
yeniden('VIIb.teras','VIIa.teras',28.55,2.7,'Jablonka ile Rose 2004’te bu evin Troya VIIb1’de yeniden kullanıldığını yazdı. Rose 2014’te ise evin yaklaşık 130 yıl boş kaldığını söyler. Burada kısa bir kullanım gösterildi.','In 2004 Jablonka and Rose wrote that this house was reused in Troy VIIb1. In 2014 Rose says it stood empty for about 130 years. A short reuse is shown here.','s. 619; Rose 2014k, s. 47',JR,C,yil=(-1176,-1168),son=[-1128,-1122],ad=T('Teras Evi, kısa bir yeniden kullanım','Terrace House, briefly reused'));B['VIIa.teras']['ayakta']=-1000
for i in('VIIa.upsilon','VIIa.onsur'):B[i]['ayakta']=SON[1]
# ---------------------------------------------------------------- 6) kuzeydogu kulesi: kuyu Bb; kule onunde evler
E.append({'id':'VIIb.kuyu.Bb','evre':'VIIb','tur':'kuyu','ad':T('Kale kuyusu B b, yeni bilezikle','Citadel well B b with its new surround'),'zaman':Z(-1176,-1160),'parca':{'tas':p(K,D,'s. 143–147, 199; Fig. 51, 53','VI’dan kalma büyük kuyu hâlâ kullanılıyordu. Zemin iki metre yükselince çevresine köşesi yuvarlak, yeni bir duvar örüldü.','The great well left from Troy VI was still in use. As the ground had risen by two metres, a new wall with a rounded corner was built around it.')},'dis':[[9378.6,10738.35],[9383.8,10740.55],[9386.2,10734.6],[9380.7,10732.8]],'ic':B['VI.kuyu.Bb']['ic'],'olcu':{**{k:dict(B['VI.kuyu.Bb']['olcu'][k]) for k in('kenar','derinlik')},'taban':o(28.5,'m',D,'s. 199; Fig. 53',K)},'taban':28.5,'malzeme':'kucuk tas orgu','kazi':dict(KZ)})
A7='s. 9–11; Abb. 7, 8';kd=lambda x,y:[round(9395+(x-337)/40.6,2),round(10735-(y-262)/40.53,2)]
ka1,ka2,ka3,ka4=kd(312,268),kd(440,276),kd(447,372),kd(335,384);kb1,kb2,kb3=kd(480,372),kd(484,458),kd(434,466);kc1,kc2,kc3=kd(585,332),kd(632,460),kd(561,459);kd1,kd2,kd3=kd(484,498),kd(478,540),kd(434,558);ke1,ke2=kd(560,526),kd(626,524);kg1,kg2=kd(486,680),kd(434,672);kh1,kh2=kd(576,702),kd(500,692)
cok('VIIb.kuledisi',T('Kuzeydoğu kulesinin önündeki evler','Houses in front of the north-east bastion'),23.75,2.3,[
 ('1',[ka1,ka2,ka3,ka4],{'dh':.1}),('2',[ka3,kb1,kb2,kb3],{'dh':-.15}),('3',[kb1,kc1,kc2,kc3,kb2],{'dh':.05}),('4',[kb3,kb2,kd1,kd2,kd3],{'dh':-.1}),('5',[kb2,kc3,ke1,kd2,kd1],{'dh':-.05}),('6',[kc3,kc2,ke2,ke1],{'dh':.1}),('7',[kd3,kd2,kg1,kg2],{'dh':.05}),('8',[kd2,ke1,kh1,kh2],{'dh':.12})],[
 ('kuzey',ka1,ka2,.5,K),('doğu',ka2,ka3,.55,K),('1–2',ka4,ka3,.5,K,(.5,.75,C)),('kuzey 2',ka3,kb1,.5,K),('kuzey 3',kb1,kc1,.55,K,(.5,.8,C)),('2–3',kb1,kb2,.55,K),('2–4',kb3,kb2,.5,K,(.5,.7,C)),('3 güney',kb2,kc3,.55,K,(.4,.7,C)),('3 güney 2',kc3,kc2,.55,K),('3 doğu',kc1,kc2,.5,C),('4 doğu',kb2,kd1,.6,K),('4 doğu 2',kd1,kd2,.6,K),('4 güney',kd3,kd2,.5,K,(.5,.7,C)),('5–6',kc3,ke1,.5,K,(.5,.7,C)),('5 güney',kd2,ke1,.55,K),('6 güney',ke1,ke2,.55,K),('6 doğu',kc2,ke2,.5,C),('7–8',kd2,kg1,.5,K),('8 doğu',ke1,kh1,.5,K,(.6,.8,C)),('7 güney',kg2,kg1,.5,C),('8 güney',kh2,kh1,.5,C),('kule yanı',kb3,kd3,.4,C),('kule yanı 2',kd3,kg2,.4,C)],
 p(K,JP,A7,'2007’de kazılan, bir iki metrelik odalardan bir yığın. Küçük taşlardan örülmüş duvarları bugün de görülür. Biri yuvarlak köşeli.','A cluster of rooms one or two metres across, excavated in 2007. Their walls of small stones can still be seen. One room has a rounded end.'),
 sur=[kar(ka1,ka4,.5),kar(ka4,kb3,.4),kar(kb3,kd3,.5),kar(kd3,kg2,.5)],konum_pm=.3,kor=.9,koy='s. 10',orto=0)
E[-1]['kazi']={'yil':2007,'bugun':True};E[-1]['olcu']['korunan'].update(k=JP,y='Abb. 8',n='fotoğraftan tahmin')
E[-1]['zaman']['n']='Kaynak yalnız Troya VIIb der; alt dönemi yazmaz.'
# ---------------------------------------------------------------- 7) sur disi: bati, guney (kazildi ama planina ulasilamadi)
def kutu_ev(id,ad,tb,h,c,l,w,a,tas,yil,bol=None,g=C,kor=.7,kap=(0,.5),**ek):
    """egri bugru dikdortgen, bolmeli: c merkez, l uzunluk (a yonu), w derinlik"""
    r=random.Random(id);A=math.radians(a);u=(math.cos(A),math.sin(A));v=(-u[1],u[0]);q=lambda s,t:[c[0]+u[0]*s*l/2+v[0]*t*w/2+r.uniform(-.28,.28),c[1]+u[1]*s*l/2+v[1]*t*w/2+r.uniform(-.28,.28)]
    b=bol or [0.0];S=[-1]+list(b)+[1];ust=[q(s,1) for s in S];alt=[q(s,-1) for s in S];od=[];W=[]
    for i in range(len(S)-1):
        od.append((str(i+1),[ust[i],ust[i+1],alt[i+1],alt[i]],{'dh':round(r.uniform(-.18,.18),2)}));W.append((f'kuzey {i+1}',ust[i],ust[i+1],.55,g));W.append((f'güney {i+1}',alt[i],alt[i+1],.55,g)+(((kap[1],1.0,g),) if i==kap[0] else ()))
        if i:W.append((f'ara {i}',ust[i],alt[i],.5,g,(r.uniform(.35,.65),.85,g)))
    W+=[('batı',ust[0],alt[0],.55,g),('doğu',ust[-1],alt[-1],.55,g)];return cok(id,ad,TBV.get(id,tb),h,od,W,tas,yil=yil,kor=kor,**ek)
DB=p(C,JR,'s. 619; Jablonka 2014a, s. 172','Blegen burada başka bir plana göre yapılmış VIIb2 evlerini kısmen kazdı. Çizimine ulaşamadık; biçim ve yer tahmin.','Blegen partly excavated VIIb2 houses of a different plan here. We could not get at his drawing; shape and position are guesses.')
kutu_ev('VIIb.bati.1',T('Batıda, sur dışındaki ev','House west of the wall'),28.9,2.6,[9196.5,10681.5],10.6,6.4,63,DB,(-1118,-1098),[-.15],kap=(0,.5));kutu_ev('VIIb.bati.2',T('Batıda, sur dışındaki ikinci ev','Second house west of the wall'),28.6,2.55,[9186.5,10674.5],8.8,5.8,66,DB,(-1116,-1094),[.1],kap=(1,.5))
DG=p(C,J,'s. 172','Schliemann yarmasının güney ucunda, surun hemen önüne ancak VIIb’de ev yapıldığı kazıyla belli. Planları yayında verilmiyor; bu biçim tahmin.','Excavation shows that houses were first built right in front of the wall in VIIb, at the south end of Schliemann’s trench. Their plans are not given; this shape is a guess.')
kutu_ev('VIIb.D9.1',T('Güney surunun önündeki ev, batı','House in front of the south wall, west'),28.6,2.55,[9262.2,10631.8],9.4,5.6,-21,DG,(-1118,-1096),[.1],kap=(0,.5));kutu_ev('VIIb.D9.2',T('Güney surunun önündeki ev, doğu','House in front of the south wall, east'),28.75,2.5,[9273.2,10627.6],8.6,5.4,-19,DG,(-1115,-1092),[-.1],kap=(1,.5))
exec(open(os.path.join(KOK,'araclar','veri_viib_dolgu.py'),encoding='utf-8').read())
# yeniden kullanilan evlerin acikta kalan ortak kenarlari: komsusu yenilenmediyse oraya bir duvar gerekir
def duv_tum():
    L=[]
    for e in E:
        W=list(e.get('duvarlar',[]))+list(e.get('ekduvar',[]))
        if e.get('yeniden'):W+=[q for q in B[e['yeniden']]['duvarlar'] if q['ad'] not in(e.get('kaldir') or [])]
        L+=[(q['a'],q['b']) for q in W]
    return L
def uzk(p_,a,b):
    l=uz(a,b) or 1e-9;t=max(0,min(1,((p_[0]-a[0])*(b[0]-a[0])+(p_[1]-a[1])*(b[1]-a[1]))/l/l));return math.hypot(p_[0]-a[0]-(b[0]-a[0])*t,p_[1]-a[1]-(b[1]-a[1])*t)
TUM=duv_tum()
for e in E:
    s=B.get(e.get('yeniden') or '')
    if not s or not s.get('pay') or e['cati']!=s['cati']:continue
    C_=e['cati'];ek=[i for i,q in enumerate(s['pay']) if q==0 and sum(min(uzk(kar(C_[i],C_[(i+1)%len(C_)],t),a,b) for a,b in TUM)>.75 for t in(.2,.4,.6,.8))>=2]
    if ek:e['ekkenar']=ek;TUM+=[(C_[i],C_[(i+1)%len(C_)]) for i in ek]
Y=[e for e in Y]+E;V['yapilar']=Y;json.dump(V,open(P,'w',encoding='utf-8'),ensure_ascii=False,indent=1);print('VIIb',len(E),'toplam',len(Y))
