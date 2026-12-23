"""Ilk veri kurulumu: levhalardan okunan noktalar + kaynaklardaki olculer -> veri/yapilar.json
BIR KEZ calistirildi. Bundan sonra veri/yapilar.json elle duzenlenir; bu betigi yeniden calistirmak elle yapilan duzeltmeleri siler.
Koordinatlar SDK87 (R dogu, H kuzey, metre), kotlar Dorpfeld sistemi."""
import json,os,sys
K=os.path.dirname(os.path.abspath(__file__))+'/../'; SEC=sys.argv[1] if len(sys.argv)>1 else K+'arastirma/ham/secim/'
SUR=json.load(open(SEC+'vi_sur.json')); EVD=json.load(open(SEC+'vi_ev.json'))
Y=[]
def o(d,b,k,y,g='KANITLI',n=None):
    r={'d':d,'b':b,'k':k,'y':y,'g':g}
    if n: r['n']=n
    return r
D='dorpfeld1902'
def ekle(id,evre,tur,tr,en,zaman,parca,**kw):
    e={'id':id,'evre':evre,'tur':tur,'ad':{'tr':tr,'en':en},'zaman':zaman,'parca':parca}; e.update(kw); Y.append(e); return e
def P(g,k,y,tr,en): return {'g':g,'k':k,'y':y,'tr':tr,'en':en}
def z(yb,ye,sb,se): return {'yapim':[yb,ye],'son':[sb,se]}
def dd(ad,a,b,k,g='KANITLI',**kw): r={'ad':ad,'a':a,'b':b,'k':k,'g':g}; r.update(kw); return r
S=SUR['sur']; KU=SUR['kule']; E=EVD
r2=lambda L:[[round(a,2),round(b,2)] for a,b in L]
# =============== TROYA I
T1=z(-2920,-2880,-2520,-2500)
ekle('I.sur','I','sur','Troya I kale duvarı','Troy I citadel wall',T1,
 {'alt':P('ÇIKARIM',D,'s. 42–49; Fig. 7; Levha VIII','Duvar yalnız Schliemann\'ın büyük yarmasında, güney ve kuzeyde birkaç metre görüldü. Halka biçimindeki tamamı tahmindir; Dörpfeld de yerleşmenin Troya II\'den küçük olması gerektiğini söyler (s. 44).','The wall was only seen for a few metres in Schliemann\'s great trench. The full ring is an estimate; Dörpfeld argues the settlement must have been smaller than Troy II (p. 44).'),
  'ust':P('ÇIKARIM',D,'s. 40','Kerpiç üst duvar korunmadı.','The mudbrick superstructure is not preserved.')},
 hat={'n':[[9296,10752],[9278,10756],[9258,10752],[9244,10741],[9238,10726],[9243,10711],[9256,10700.5],[9272,10697.5],[9288,10700],[9301,10709],[9308,10723],[9306,10739],[9296,10752]],'k':D,'y':'Fig. 7; Levha VIII','g':'ÇIKARIM','pm':8},
 olcu={'kalinlik':o(3.0,'m',D,'s. 45–46','KANITLI','genç duvar a; eski duvar c ~2,50 m'),'sev':o(0.5,'m/m',D,'Fig. 7; s. 44','ÇIKARIM','şevli olduğu kesin, eğimi ölçülmedi'),'alt_yukseklik':o(2.5,'m',D,'s. 44','ÇIKARIM','en çok 1 m korunmuş'),'ust_yukseklik':o(2.5,'m',D,'s. 40','ÇIKARIM')},
 taban=25.4, malzeme='moloz tas + kerpic', doku={'alt':'moloz','ust':'kerpic'})
for i,(a,b,g,ad) in enumerate([([9262.5,10738.5],[9272.5,10738.3],'KANITLI','j'),([9263,10731.5],[9272.5,10731.6],'KANITLI','k'),([9262.8,10725],[9273.5,10724.4],'KANITLI','g'),([9264.5,10718.5],[9274.5,10718.2],'KANITLI','e'),([9264,10715],[9274.7,10713.8],'KANITLI','d'),([9264.6,10730],[9264.3,10715],'KANITLI','f')]):
    ekle(f'I.duvar.{ad}','I','duvar',f'Troya I duvarı {ad}',f'Troy I wall {ad}',T1,{'tas':P('KANITLI',D,'s. 43–44, Fig. 7','Büyük yarmanın dibinde bulunan doğu-batı yönlü taş duvar. Bugün çoğu yıkılmış.','East–west stone wall found at the bottom of the great trench. Largely collapsed today.')},
      duvarlar=[dd(ad,a,b,0.75)],olcu={'kalinlik':o(0.75,'m',D,'s. 47','KANITLI','ev duvarları 0,60–0,90 m'),'korunan':o(0.9,'m',D,'s. 44','KANITLI','en çok 1 m')},taban=25.4,malzeme='moloz tas, kil harc',konum_pm=1.5)
for i,(c,l,w,a) in enumerate([([9283,10738],15,6.2,-6),([9284,10729.5],16,6.2,-4),([9284,10721.5],16,6,-3),([9281,10713.5],13,5.6,-3),([9253.5,10736],12,5.8,-10),([9252.5,10727],12,5.8,-6),([9252.5,10717.5],12,5.8,-2),([9258.5,10708],12,5.4,8),([9290.5,10746],11,5.2,-12),([9298,10731.5],8,5.4,-8)]):
    ekle(f'I.ev.{i+1}','I','ev_basit',f'Troya I uzun evi {i+1}',f'Troy I long house {i+1}',T1,{'govde':P('ÇIKARIM' if i<4 else 'HAYALİ',D,'s. 44','Yarmadaki paralel duvarlardan sıra evler tahmin edilir; bu evin kendisi kazılmadı.','Parallel walls in the trench suggest rows of houses; this particular house was not excavated.')},
      dik={'c':c,'l':l,'w':w,'a':a},olcu={'yukseklik':o(2.8,'m',D,'s. 41','HAYALİ')},taban=25.5,malzeme='tas temel, kerpic, duz dam')
# =============== TROYA II (3. donem)
T2=z(-2500,-2450,-2352,-2350)
def sur2(id,tr,en,n,kal,tz,alt,ust,g='KANITLI',y='s. 74–78; Levha IV'):
    ekle(id,'II','sur',tr,en,T2,{'alt':P(g,D,y,'Eğimli taş altyapı. Yüksekliği arazinin eğimine göre 1 ile 8,5 m arasında değişir (s. 53).','Sloping stone base. Its height varies from 1 to 8.5 m with the terrain (p. 53).'),'ust':P('ÇIKARIM' if g=='KANITLI' else g,D,'s. 74','~4 m kalın kerpiç duvar; FO kapısının kuzeydoğusunda 3 m\'ye kadar ayakta bulundu. Tamamı tahmin.','Mudbrick wall about 4 m thick; found standing up to 3 m north-east of gate FO. The full height is an estimate.')},
      hat={'n':n,'k':D,'y':'Levha IV','g':g,'pm':0.6 if g=='KANITLI' else 6},olcu={'kalinlik':o(kal,'m',D,'s. 74' if kal==4 else 'Levha IV',g),'sev':o(0.65,'m/m',D,'s. 61','KANITLI','1. dönem duvarında ölçüldü'),'alt_yukseklik':o(alt,'m',D,'s. 53, 74',g),'ust_yukseklik':o(ust,'m',D,'s. 74','ÇIKARIM','3 m\'ye kadar korunmuş')},taban=tz,ic=1,malzeme='moloz tas altyapi, kerpic',doku={'alt':'moloz','ust':'kerpic'})
sur2('II.sur.guneybati','Troya II suru, FM kapısı ile güney burnu arası','Troy II wall, gate FM to the south bastion',[[9254.2,10686.2],[9262,10683],[9287.5,10672.4],[9290.6,10662.6],[9307,10666.4],[9317,10670.8]],3.6,27.6,2.9,3.5)
sur2('II.sur.dogu','Troya II suru, FO kapısından kuzeydoğuya','Troy II wall, north-east from gate FO',[[9326.3,10678.2],[9333,10686.4],[9341.5,10696.4],[9347,10701.5],[9347,10712.5],[9344.6,10725],[9337,10738.8],[9328.4,10749.6]],4,29.9,1.0,4.0)
sur2('II.sur.bati','Troya II suru, batı','Troy II wall, west',[[9232.6,10731],[9234.6,10723.5],[9238.6,10713],[9237.6,10704.5],[9242.4,10697.6],[9247.4,10693.4]],3.2,26.5,4.0,3.5)
sur2('II.sur.kuzeybati','Troya II suru, kuzeybatı','Troy II wall, north-west',[[9249.2,10757.6],[9240.6,10742.6],[9232.6,10731]],2.8,26.0,4.4,3.5)
sur2('II.sur.kuzey','Troya II suru, kuzey (kayıp)','Troy II wall, north (lost)',[[9328.4,10749.6],[9320,10757.0],[9309,10762.5],[9296,10763.5],[9280,10760.0],[9266,10756.5],[9257,10757.8],[9249.2,10757.6]],4,22.5,8.0,3.5,'ÇIKARIM','s. 53; Levha IV, VIII')
for i,(R,H,a) in enumerate([(9333.6,10684.6,42),(9339.6,10692.4,42),(9346.2,10699.2,42)]):
    ekle(f'II.kule.{"ab"[0] if i==0 else ("c" if i==1 else "d")}','II','kule_basit',f'Troya II suru, kule b{"acd"[i]}',f'Troy II wall, tower b{"acd"[i]}',T2,{'alt':P('KANITLI',D,'s. 74–75; Levha IV','Duvara bitişik küçük kule.','Small tower set against the wall.'),'ust':P('ÇIKARIM',D,'s. 75','Kulenin üstü korunmadı.','Its upper part is lost.')},
      dik={'c':[R,H],'l':2.25,'w':3.30,'a':a},olcu={'w':o(3.30,'m',D,'s. 75'),'l':o(2.25,'m',D,'s. 75'),'alt_yukseklik':o(1.6,'m',D,'s. 74','ÇIKARIM'),'ust_yukseklik':o(5.0,'m',D,'s. 75','ÇIKARIM')},taban=29.6,malzeme='tas temel, kerpic')
def ev2(id,tr,en,W,tz,h,cati,acik,ek={},ol={},y='Levha IV',korunan=0.4,**kw):
    pr={'tas':P('KANITLI',D,y,ek.get('tas_tr','Taş temel ve kerpiç duvarın alt sıraları.'),ek.get('tas_en','Stone foundation and lowest brick courses.')),'govde':P('ÇIKARIM',D,ek.get('gy','s. 39–41'),ek.get('g_tr','Kerpiç ve ahşap duvarın üst bölümü, dam.'),ek.get('g_en','Upper mudbrick-and-timber walls and roof.'))}
    if 'ocak' in kw: pr['ocak']=P('KANITLI',D,'s. 86','Salonun ortasındaki yuvarlak kil ocak, tabandan 7 cm yüksek.','Round clay hearth in the middle of the hall, 7 cm above the floor.')
    oo={'yukseklik':o(h,'m',D,'s. 39–41','ÇIKARIM'),'korunan':o(korunan,'m',D,y)}; oo.update(ol)
    ekle(id,'II','ev',tr,en,T2,pr,duvarlar=W,cati=cati,acik=acik,olcu=oo,taban=tz,malzeme='tas temel, ahsap hatilli kerpic, duz toprak dam',konum_pm=0.5,**kw)
ev2('II.A','Megaron II A','Megaron II A',[dd('batı',[9262.7,10735.4],[9283.0,10708.0],1.44),dd('kuzey',[9262.7,10735.4],[9270.9,10742.0],1.44),dd('doğu',[9270.9,10742.0],[9285.9,10723.1],1.44),dd('kapı duvarı',[9276.6,10716.5],[9285.9,10723.1],1.3,'KANITLI',kapi={'t':0.5,'w':4.0,'g':'ÇIKARIM'}),dd('doğu, ön salon',[9285.9,10723.1],[9292.9,10714.6],1.3)],30.88,6.5,[[9262.7,10735.4],[9270.9,10742.0],[9292.9,10714.6],[9283.0,10708.0]],2,
 {'tas_tr':'Kalenin en büyük yapısı. 10,20 m genişliğindeki salon, girişi avluya bakan bir ön salonla başlar.','tas_en':'The largest building of the citadel: a hall 10.20 m wide behind a porch facing the court.','gy':'s. 85–92'},
 {'salon_genislik':o(10.20,'m',D,'s. 85'),'salon_uzunluk':o(20.0,'m',D,'s. 85','ÇIKARIM','arka duvarın yeri kesin değil'),'duvar':o(1.44,'m',D,'s. 85–90; Levha IV')},'s. 85–92; Levha IV',0.8,ocak={'c':[9275.6,10726.9],'cap':o(4.0,'m',D,'s. 86'),'h':o(0.07,'m',D,'s. 86')})
ev2('II.B','Megaron II B','Megaron II B',[dd('batı',[9275.0,10739.9],[9290.4,10720.2],1.25),dd('doğu',[9280.6,10743.4],[9294.7,10724.0],1.25),dd('kuzey',[9275.0,10739.9],[9280.6,10743.4],1.25),dd('ara 1',[9282.2,10730.9],[9287.6,10734.0],1.0,'KANITLI',kapi={'t':0.5,'w':1.8,'g':'ÇIKARIM'}),dd('ara 2',[9286.8,10725.0],[9291.6,10728.6],1.0,'KANITLI',kapi={'t':0.5,'w':1.8,'g':'ÇIKARIM'})],30.83,5.5,[[9275.0,10739.9],[9280.6,10743.4],[9294.7,10724.0],[9290.4,10720.2]],2,
 {'tas_tr':'Büyük megaronun yanında, ona paralel, daha dar yapı. Ön salon 4,55 × 6,10 m.','tas_en':'A narrower building parallel to the great megaron. Porch 4.55 × 6.10 m.','gy':'s. 92–96'},{'on_genislik':o(4.55,'m',D,'s. 93'),'on_derinlik':o(6.10,'m',D,'s. 93')},'s. 92–96; Levha IV',0.5)
ev2('II.H','Yapı II H','Building II H',[dd('batı',[9287.6,10741.8],[9294.0,10732.7],1.2),dd('kuzey',[9287.6,10741.8],[9295.0,10746.2],1.2),dd('doğu',[9295.0,10746.2],[9305.4,10713.4],1.1),dd('güney',[9294.0,10732.7],[9299.8,10736.4],1.0)],30.7,4.5,[[9287.6,10741.8],[9295.0,10746.2],[9299.8,10736.4],[9294.0,10732.7]],2,{},{},'Levha IV')
ev2('II.R','Yapı II R','Building II R',[dd('batı',[9299.4,10753.2],[9307.6,10743.8],1.45),dd('doğu',[9306.5,10761.0],[9318.8,10745.2],1.45),dd('güney',[9307.6,10743.8],[9317.6,10748.4],1.3)],30.0,5.0,[[9299.4,10753.2],[9306.5,10761.0],[9318.8,10745.2],[9307.6,10743.8]],0,{'tas_tr':'Paralel iki duvar; büyük megarona benzer bir yapı sayılır.','tas_en':'Two parallel walls, thought to be a building like the great megaron.'},{'aralik':o(8.25,'m',D,'s. 96'),'duvar':o(1.45,'m',D,'s. 96')},'s. 96; Levha IV')
ev2('II.K','Yapı II K','Building II K',[dd('batı',[9310.4,10745.6],[9314.8,10733.6],1.1),dd('kuzey',[9312.6,10741.6],[9316.6,10743.6],1.0),dd('doğu',[9316.6,10743.6],[9320.6,10736.0],1.1)],30.42,4.5,[[9311.6,10741.8],[9316.6,10743.6],[9320.6,10736.0],[9314.8,10733.6]],2,{},{},'Levha IV')
ev2('II.D','Yapı II D','Building II D',[dd('batı',[9240.2,10725.6],[9253.6,10703.4],1.0),dd('kuzey',[9240.2,10725.6],[9246.4,10729.8],1.0),dd('doğu',[9246.4,10729.8],[9260.0,10706.6],1.0),dd('ara',[9244.4,10718.8],[9250.8,10722.6],0.9,'KANITLI',kapi={'t':0.5,'w':1.4,'g':'ÇIKARIM'})],30.34,4.5,[[9240.2,10725.6],[9246.4,10729.8],[9260.0,10706.6],[9253.6,10703.4]],2,{},{},'s. 96–97; Levha IV')
ev2('II.E','Yapı II E','Building II E',[dd('batı',[9243.0,10733.6],[9256.0,10721.0],0.9),dd('kuzey',[9243.0,10733.6],[9249.0,10739.0],0.9),dd('doğu',[9249.0,10739.0],[9259.4,10727.4],0.9)],30.5,4.2,[[9243.0,10733.6],[9249.0,10739.0],[9259.4,10727.4],[9254.4,10722.4]],2,{},{},'s. 97; Levha IV')
ev2('II.F','Yapı II F','Building II F',[dd('batı',[9263.8,10691.4],[9271.8,10697.6],0.9),dd('doğu',[9268.4,10686.4],[9276.0,10692.6],0.9),dd('güney',[9263.8,10691.4],[9268.4,10686.4],0.9)],30.66,4.0,[[9263.8,10691.4],[9271.8,10697.6],[9276.0,10692.6],[9268.4,10686.4]],1,{},{},'s. 97; Levha IV')
ekle('II.C','II','kapi_yapi','Avlu kapısı II C (propylon)','Court gateway II C (propylon)',T2,{'tas':P('KANITLI',D,'s. 80–84; Levha IV','İç avluya açılan anıtsal kapı. Eşik taşı ve ahşap ayakların kaide taşları yerinde bulundu.','Monumental entrance to the inner court. The threshold and the base stones of its timber posts were found in place.'),'govde':P('ÇIKARIM',D,'s. 83','Duvarlar, çatı ve ahşap ayaklar.','Walls, roof and timber posts.')},
 duvarlar=[dd('batı',[9292.8,10702.6],[9296.6,10706.8],0.95),dd('doğu',[9297.4,10698.6],[9301.6,10703.0],0.95),dd('kapı duvarı',[9295.4,10705.4],[9300.2,10701.4],0.9,'KANITLI',kapi={'t':0.5,'w':1.82,'g':'KANITLI'})],cati=[[9292.8,10702.6],[9296.6,10706.8],[9301.6,10703.0],[9297.4,10698.6]],acik=None,
 olcu={'kapi':o(1.82,'m',D,'s. 83'),'on_derinlik':o(4.30,'m',D,'s. 83'),'arka_derinlik':o(2.37,'m',D,'s. 83'),'yukseklik':o(4.5,'m',D,'s. 84','ÇIKARIM'),'korunan':o(0.5,'m',D,'s. 83')},taban=30.79,malzeme='tas esik, kerpic, ahsap',konum_pm=0.5)
ekle('II.avlu.dogu','II','duvar','Avlu duvarı, doğu','Court wall, east',T2,{'tas':P('KANITLI',D,'s. 81–82; Levha IV','İç avluyu çeviren duvar. İç yüzünde düzenli aralıklı payandalar var; üstünde ahşap bir revak düşünülür.','Wall round the inner court with regular buttresses on its inner face; a timber portico is assumed above them.')},duvarlar=[dd('a',[9300.6,10703.6],[9313.8,10716.4],1.1),dd('b',[9306.2,10712.6],[9311.6,10717.6],0.9)],olcu={'kalinlik':o(1.1,'m',D,'Levha IV'),'korunan':o(0.8,'m',D,'s. 81')},taban=30.6,malzeme='tas temel, kerpic',ust={'h':3.0,'g':'ÇIKARIM'},konum_pm=0.5)
ekle('II.avlu.bati','II','duvar','Avlu duvarı, batı','Court wall, west',T2,{'tas':P('KANITLI',D,'s. 81–82; Levha IV','İç avlu duvarının batı parçası.','Western part of the inner court wall.')},duvarlar=[dd('a',[9293.4,10702.4],[9287.4,10696.0],1.1),dd('b',[9285.6,10699.2],[9280.8,10700.6],1.1)],olcu={'kalinlik':o(1.1,'m',D,'Levha IV'),'korunan':o(0.6,'m',D,'s. 81')},taban=30.6,malzeme='tas temel, kerpic',ust={'h':3.0,'g':'ÇIKARIM'},konum_pm=0.6)
def kapi2(id,tr,en,W,cati,tz,ol,y):
    ekle(id,'II','kapi_yapi',tr,en,T2,{'tas':P('KANITLI',D,y,'Üç bölümlü kapı yapısı: ön salon, kapı odası, iç salon. Taş temeller ve ahşap kaplı kerpiç yan duvarların izleri bulundu.','Three-part gatehouse: porch, gate chamber, inner porch. Stone footings and traces of timber-clad brick side walls were found.'),'govde':P('ÇIKARIM',D,'s. 72','Dörpfeld kapının görünüşü için "bir taslak çizmeye yetecek veri bile yok" der; kesin saydığı tek şey ahşap örtü ve düz toprak damdır.','Dörpfeld says there is not even enough evidence for a sketch of its elevation; he only considers a timber ceiling and flat earth roof certain.')},
      duvarlar=W,cati=cati,acik=None,olcu=ol,taban=tz,malzeme='tas temel, ahsap kapli kerpic',konum_pm=0.5)
kapi2('II.kapi.FM','Güneybatı kapısı FM','South-west gate FM',[dd('batı',[9246.9,10690.6],[9255.0,10704.4],1.2),dd('doğu',[9252.6,10687.6],[9260.6,10701.4],1.2),dd('kapı 1',[9249.6,10695.2],[9255.2,10692.2],1.2,'KANITLI',kapi={'t':0.5,'w':4.0,'g':'KANITLI'}),dd('kapı 2',[9252.2,10699.6],[9257.8,10696.6],1.2,'KANITLI',kapi={'t':0.5,'w':4.0,'g':'KANITLI'})],[[9248.4,10693.2],[9255.0,10704.4],[9260.6,10701.4],[9254.0,10690.2]],29.85,{'genislik':o(5.25,'m',D,'s. 72'),'bolum':o(4.10,'m',D,'s. 72'),'kapi':o(4.0,'m',D,'s. 72'),'yukseklik':o(5.0,'m',D,'s. 72','ÇIKARIM'),'korunan':o(0.7,'m',D,'s. 72','ÇIKARIM')},'s. 70–72; Levha IV')
kapi2('II.kapi.FO','Güneydoğu kapısı FO','South-east gate FO',[dd('batı',[9307.6,10690.4],[9319.6,10669.0],2.0),dd('doğu',[9316.4,10694.6],[9327.6,10674.6],2.0),dd('kapı 1',[9310.8,10684.8],[9319.4,10689.2],2.5,'KANITLI',kapi={'t':0.5,'w':4.4,'g':'KANITLI'}),dd('kapı 2',[9315.6,10676.2],[9324.2,10680.6],2.5,'KANITLI',kapi={'t':0.5,'w':4.4,'g':'KANITLI'})],[[9307.6,10690.4],[9316.4,10694.6],[9325.4,10678.6],[9316.8,10674.0]],30.25,{'genislik':o(7.20,'m',D,'s. 72','KANITLI','7,20 ve 7,60 m'),'on':o(4.80,'m',D,'s. 72'),'orta':o(7.15,'m',D,'s. 72'),'arka':o(6.80,'m',D,'s. 72'),'yan_duvar':o(2.0,'m',D,'s. 72'),'ara_duvar':o(2.5,'m',D,'s. 72'),'kapi':o(4.40,'m',D,'s. 72'),'yukseklik':o(5.5,'m',D,'s. 72','ÇIKARIM'),'korunan':o(0.9,'m',D,'s. 72','ÇIKARIM')},'s. 72–73; Levha IV')
ekle('II.rampa','II','rampa','FM kapısının taş rampası','Paved ramp of gate FM',T2,{'tas':P('KANITLI',D,'s. 68–69; Levha IV','İri düz taşlarla döşeli rampa. Bugün de yerindedir.','Ramp paved with large flat slabs, still in place today.'),'korkuluk':P('ÇIKARIM',D,'s. 68','Yan korkuluk duvarları yıkılmış, yalnız temelleri var.','The side parapets are destroyed; only their footings remain.')},
 rampa={'a':[9239.8,10674.6],'b':[9250.6,10690.6],'za':24.6,'zb':29.6},olcu={'genislik':o(7.55,'m',D,'s. 68'),'yol':o(5.35,'m',D,'s. 68'),'korkuluk':o(1.10,'m',D,'s. 68')},malzeme='tas doseme',konum_pm=0.7)
# =============== TROYA III-V
T3=z(-2350,-2320,-2180,-2150); T4=z(-2150,-2120,-1980,-1950); T5=z(-1950,-1920,-1770,-1750)
BL='blum2012'
def evb(id,evre,tr,en,zm,c,l,w,a,tz,h,g,k,y,ptr,pen,**kw):
    ekle(id,evre,'ev_basit',tr,en,zm,{'govde':P(g,k,y,ptr,pen)},dik={'c':c,'l':l,'w':w,'a':a},olcu={'l':o(l,'m',k,y,'KANITLI' if g=='KANITLI' else g),'w':o(w,'m',k,y,'KANITLI' if g=='KANITLI' else g),'yukseklik':o(h,'m',k,y,'HAYALİ')},taban=tz,malzeme='moloz tas temel, kerpic, duz dam',**kw)
evb('IV.456','III–V','Ev 456 (Troya IVa)','House 456 (Troy IVa)',T4,[9290,10690],7.2,3.5,35,34.4,2.6,'KANITLI',BL,'s. 95','E 6 karesinde bitişik sıra evlerden biri. Tek odası 25,2 m²; ortasında 1 m çapında ocak. Yeri kare düzeyinde biliniyor.','One of a row of adjoining houses in square E 6. Single room of 25.2 m² with a 1 m hearth. Location known to the square only.',konum_pm=5)
evb('IV.455','III–V','Ev 455 (Troya IVa)','House 455 (Troy IVa)',T4,[9286.4,10693.2],6.3,3.0,35,34.4,2.6,'KANITLI',BL,'s. 93','6,3 m uzunluğu korunmuş, genişliği 3,4 m\'den 2,5 m\'ye daralan oda. Yeri kare düzeyinde biliniyor.','A room preserved for 6.3 m, narrowing from 3.4 to 2.5 m. Location known to the square only.',konum_pm=5)
evb('V.501','III–V','Ev 501 (Troya Va–Vc)','House 501 (Troy Va–Vc)',T5,[9309,10658],10,4.0,-50,33.5,2.8,'KANITLI',BL,'s. 77–87','F 7/8 karelerinde uzun dikdörtgen ev: 3,90–4,10 m geniş, en az 10 m uzun. İç duvarları kireç badanalı. Yeri kare düzeyinde biliniyor.','Long rectangular house in squares F 7/8: 3.90–4.10 m wide, at least 10 m long, with whitewashed inner walls. Location known to the square only.',konum_pm=5)
import random; rg=random.Random(35)
def dolgu(evre,on,zm,tz,n,kutu,g,ek):
    k=0;i=0; yer=[]
    while k<n and i<6000:
        i+=1; R=rg.uniform(*kutu[0]); H=rg.uniform(*kutu[1]); d=((R-9293)/56)**2+((H-10718)/40)**2
        if d>1: continue
        l=rg.uniform(6,9.5); w=rg.uniform(3.4,4.6); a=rg.choice([-52,38])+rg.uniform(-6,6)
        if any((R-r)**2+(H-h)**2<(0.42*(l+q)+0.6)**2 for r,h,q in yer): continue
        yer.append((R,H,l)); k+=1
        evb(f'{on}.ev.{k}','III–V',f'{ek} evi {k} (tahmini)',f'{ek.replace("Troya","Troy")} house {k} (conjectural)',zm,[round(R,1),round(H,1)],round(l,1),round(w,1),round(a,1),tz,2.5,g,D,'s. 105–107','Bu katmanlar hakkında az şey biliniyor: küçük moloz taş evler. Bu ev boşluğu doldurmak için kondu.','Little is known about these layers: small rubble-built houses. This one only fills a gap.')
dolgu('III–V','III',T3,31.6,16,((9240,9346),(10680,10756)),'HAYALİ','Troya III')
dolgu('III–V','IV',T4,33.0,18,((9238,9346),(10680,10756)),'HAYALİ','Troya IV')
dolgu('III–V','V',T5,34.6,18,((9238,9348),(10680,10756)),'HAYALİ','Troya V')
exec(open(os.path.dirname(os.path.abspath(__file__))+'/ilk_veri_vi.py',encoding='utf-8').read())
exec(open(os.path.dirname(os.path.abspath(__file__))+'/ilk_veri_son.py',encoding='utf-8').read())
def yaz(p,L,bas):
    with open(p,'w',encoding='utf-8') as f:
        f.write('{\n "aciklama": '+json.dumps(bas,ensure_ascii=False)+',\n "yapilar": [\n')
        f.write(',\n'.join('  '+json.dumps(e,ensure_ascii=False,separators=(',',':')).replace('"parca":','\n   "parca":').replace('"olcu":','\n   "olcu":').replace('"duvarlar":','\n   "duvarlar":').replace('"hat":','\n   "hat":') for e in L)); f.write('\n ]\n}\n')
ids=[e['id'] for e in Y]; assert len(ids)==len(set(ids)),[i for i in ids if ids.count(i)>1]
yaz(K+'veri/yapilar.json',Y,{'koordinat':'SDK87 kazı ızgarası (R doğu, H kuzey), metre. Kotlar Dörpfeld sistemi (ulusal kottan 0,59 m düşük).','guven':'KANITLI: kazıda bulunmuş. ÇIKARIM: kalıntıdan ya da benzer yerleşimlerden makul tahmin. HAYALİ: boşluğu doldurmak için konmuş.','olcu':'d değer, b birim, k kaynak, y sayfa/şekil, g güven, n not. pm: konum belirsizliği (± m).','zaman':'yapim [başlangıç, bitiş], son [başlangıç, bitiş]; eksi yıllar MÖ.'})
from collections import Counter
print(len(Y),Counter(e['evre'] for e in Y)); print(Counter(p['g'] for e in Y for p in e['parca'].values()))
# ---- veri duzeltmeleri: tek tek yayimlanmamis boyutlar
for e in Y:
    if e['id']=='IV.456':
        for a in('l','w'): e['olcu'][a]['g']='ÇIKARIM'
        e['olcu']['alan']=o(25.2,'m²',BL,'s. 95'); e['olcu']['l']['n']='yalnız alan yayımlanmış'
    if e['id']=='IV.455': e['olcu']['w']['n']='3,4 m\'den 2,5 m\'ye daralıyor'
    if e['id']=='V.501': e['olcu']['w']['n']='3,90–4,10 m'; e['olcu']['l']['n']='en az 10 m'
yaz(K+'veri/yapilar.json',Y,{'koordinat':'SDK87 kazı ızgarası (R doğu, H kuzey), metre. Kotlar Dörpfeld sistemi (ulusal kottan 0,59 m düşük).','guven':'KANITLI: kazıda bulunmuş. ÇIKARIM: kalıntıdan ya da benzer yerleşimlerden makul tahmin. HAYALİ: boşluğu doldurmak için konmuş.','olcu':'d değer, b birim, k kaynak, y sayfa/şekil, g güven, n not. pm: konum belirsizliği (± m).','zaman':'yapim [başlangıç, bitiş], son [başlangıç, bitiş]; eksi yıllar MÖ.'})
KY=json.load(open(K+'veri/kaynaklar.json'))['kaynaklar']
for e in Y:
    for p in e['parca'].values(): assert p['k'] in KY,(e['id'],p['k'])
    for a,m in e['olcu'].items(): assert m['k'] in KY and m['y'] and m['g'] in('KANITLI','ÇIKARIM','HAYALİ'),(e['id'],a)
    if 'hat' in e: assert e['hat']['k'] in KY
print('kaynak denetimi tamam')
