# Troya Muzesi ve yerleskesi. Butun yerler muzenin kendi ekseninde yazilir: u giris rampasi boyunca doguya, v kuzeye, h giris meydaninin kotundan (metre).
# Kaynaklar: yapi, rampa, avlu, sacak, gise ve otopark cizgileri OpenStreetMap (ODbL); plan, kesit ve kotlar DETAIL'de yayimlanan mimari cizimlerden olculdu;
# parseller, yollar ve isikliklar Murat Germen'in dik hava fotografina bakilarak yerlestirildi. Hicbir cizim ya da fotograf kopyalanmadi.
# veri_ekle_bugun.py ve evre_bugun.py'den sonra calisir. Kullanim: python araclar/veri_ekle_muze.py
import json,os,math
KOK=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));yol=lambda a:os.path.join(KOK,'veri',a)
al=lambda a:json.load(open(yol(a),encoding='utf-8'))
def yaz(a,d,g=0):json.dump(d,open(yol(a),'w',encoding='utf-8'),ensure_ascii=False,indent=g)
K,C,H='KANITLI','ÇIKARIM','HAYALİ'
MC,MA=[10190.4,10366.325],-16.7727
co,si=math.cos(math.radians(MA)),math.sin(math.radians(MA))
S=lambda u,v:[round(MC[0]+u*co-v*si,2),round(MC[1]+u*si+v*co,2)]
def ol(d,b,g,k,y,n=None):
    o={'d':d,'b':b,'k':k,'y':y,'g':g}
    if n:o['n']=n
    return o
def par(g,tr,en,k=None,y=None):
    o={'g':g,'tr':tr,'en':en}
    if k:o['k']=k;o['y']=y or ''
    return o
YENI=[]
def ek(id_,tur,tr,en,uv,yigin,parca,olcu=None,**o):
    e={'id':id_,'ad':{'tr':tr,'en':en},'tur':tur,'evre':'Bugün','zaman':{'yapim':[2013,2018],'n':'Yapım 2013’te başladı, 2015–2017 arasında durdu; müze 10 Ekim 2018’de açıldı.'},'olcu':olcu or {},'parca':parca,'c':S(*uv),'yigin':yigin,**o};e.setdefault('malzeme','beton, celik');YENI.append(e);return e
PL,KE,FO='kat planları','kesit 1-1','hava fotoğrafı'
# yayimlanmis kesit 13,07 piksel/m okundu (32 m'lik kup kenari ile olceklendi); h = alt kat dosemesinden yukseklik - 4,5
KAT=[-4.5,1.28,7.13,13.0,17.4]
ek('B.muze','muze_kup','Troya Müzesi','The Troy Museum',(0,0),'muze-dis',{
 'kup':par(K,'Paslı çelikle kaplı küp. Her cephe 23 dikey şeride bölünmüş, aralarından ince cam yarıklar geçiyor. Mimarlar onu topraktan çıkmış bir buluntuya benzetiyor.','A cube clad in rusted steel. Each façade is divided into 23 vertical strips with narrow glass slits between them. Its architects liken it to an object dug out of the ground.','muzedetail','fotoğraflar; '+PL),
 'pencere':par(C,'Pencereler içerideki rampayla birlikte basamak basamak yükselir. Doğu cephesindekiler fotoğraftan, kuzeydekiler kesitten okundu; batı ve güney cephelerindekilerin yeri tahmin.','The windows climb step by step with the ramp inside. Those on the east façade were read from photographs and those on the north from the section; their places on the west and south façades are a guess.','muzedetail',KE+', fotoğraflar'),
 'teras':par(K,'Çatı terası. Rampa buraya kadar çıkar; ören yeri, Karamenderes ovası ve deniz görünür.','The roof terrace. The ramp climbs all the way up here; the site, the plain of the Scamander and the sea are in view.','muzetan','“roof terrace”')},
 {'kenar':ol(32,'m',K,'muzekayit','ArchDaily, Dezeen'),'yukseklik':ol(16,'m',C,'muzedetail',KE,'kesitte küpün üstü alt kat döşemesinden 22,9 m yukarıda, toprağın üstünde 16 m kadar kalıyor'),'serit':ol(23,'adet',K,'muzedetail','doğu cephesi fotoğrafı'),'kaplama_alt':ol(2.4,'m',K,'muzekayit','arkitektuel.com; DETAIL kesiti','yazıda 2,5 m, çizimde 2,3 m'),'alt_kot':ol(-4.5,'m',K,'muzedetail','bodrum ve çevre planındaki kot'),'kat1':ol(5.78,'m',C,'muzedetail',KE),'kat2':ol(11.63,'m',C,'muzedetail',KE),'kat3':ol(17.5,'m',C,'muzedetail',KE),'teras_kot':ol(21.9,'m',C,'muzedetail',KE)},
 cerceve={'c':MC,'a':MA},sifir=29.0,kat=KAT,ust=18.4,
 cukur=[[-18.8,21.2,-21.2,25.2,'yapı'],[21.2,96.9,15.0,25.2,'giriş rampası'],[-111.1,-18.8,-21.4,-15.0,'çıkış rampası'],[-49.4,-18.8,32.7,40.5,'avlu'],[-69.9,-64.7,14.8,55.0,'servis rampası'],[-18.5,24,40.5,42.3,'kuzey ışıklığı'],[-27.2,-25.3,-3.3,25.3,'batı ışıklığı'],[29.1,31,-20.6,11.9,'doğu ışıklığı'],[-7,21.2,-32,-29.7,'güney ışıklığı']],
 # [cephe, ilk serit, son serit, kat, rampa basi (0 kuzey, 1 bati, 2 guney rampasi), kaynak]; serit 0: K cephesinde dogu ucu, B'de kuzey, G'de bati, D'de guney
 pencere=[['D',7,9,3,'f'],['D',13,21,2,'f'],['D',5,9,1,'f'],['K',6,6,3,'k'],['K',2,4,2,'k'],['K',13,20,2,'k'],['K',6,12,1,'k'],['K',17,19,1,'k'],['B',8,10,1,'t'],['B',13,17,1,'t'],['B',4,6,2,'t'],['B',10,14,2,'t'],['B',17,17,3,'t'],['G',3,8,1,'t'],['G',15,20,2,'t'],['G',9,11,2,'t']],
 cati_oda=[[0.9,4.9,-12.8,-8.9,2.7],[5.5,10.4,-12.8,-8.9,2.5]],malzeme='paslı çelik, cam, beton')
ek('B.muze.ic','muze_ic','Müzenin katları ve rampaları','The museum’s floors and ramps',(0,0),'muze-ic1',{
 'rampa':par(K,'Dört kat merdivensiz gezilir. Rampa küpün kuzey, batı ve güney kenarını dolanıp doğudaki düz koridorda bir üst kata varır. Eğimi kesitten yüzde 7 kadar okunuyor.','All four floors can be visited without stairs. The ramp follows the north, west and south sides of the cube and reaches the next floor at the level corridor on the east. In the section its slope reads as about 7 per cent.','muzedetail',PL+', '+KE),
 'doseme':par(K,'Sergi katları 28 × 28 metre. Kolonların, çekirdeğin ve boşlukların yeri plandan ölçüldü.','The exhibition floors measure 28 by 28 metres. The places of the columns, the core and the openings were measured from the plans.','muzedetail',PL),
 'cekirdek':par(K,'Asansörlerin ve merdivenlerin bulunduğu beton çekirdek, güney kenarda.','The concrete core with the lifts and stairs, on the south side.','muzedetail',PL),
 'duvar':par(C,'Tahta kalıp izli beton duvarlar ve ahşap kaburgalar. Biçimleri fotoğraflardan; aralıkları tahmin.','Board-marked concrete walls and timber ribs. Their look comes from photographs; the spacing is a guess.','muzedetail','fotoğraflar'),
 'tavan':par(C,'Beton kirişlerin arasında beyaz paneller, koyu yarıklar ve spot lambalar. Sayıları tahmin.','White panels, dark slots and spotlights between concrete beams. Their number is a guess.','muzedetail','fotoğraflar')},
 {'salon':ol(26.8,'m',K,'muzedetail',PL),'koridor':ol(2,'m',C,'muzedetail',PL),'egim':ol(7.2,'%',C,'muzedetail',KE)},
 kolon=[-4.4,4.3],bosluk=[0.2,12.8,-7.7,9.2],malzeme='beton, ahşap')
# alt kat: [u0,v0,u1,v1,yarim kalinlik,h0,h1,doku]; T tahta kalipli beton, B duz beton, W beyaz, A ahsap
TV=-1.1
DU=[[-18.8,25.45,-13.9,25.45,.25,-4.5,2.6,'T'],[-11.7,25.45,-4.6,25.45,.25,-4.5,2.6,'T'],[4.6,25.45,7.2,25.45,.25,-4.5,2.6,'T'],[10.2,25.45,21.2,25.45,.25,-4.5,2.6,'T'],[-13.9,25.45,-11.7,25.45,.25,-1.9,2.6,'B'],[7.2,25.45,10.2,25.45,.25,-1.9,2.6,'B'],[-4.6,25.45,4.6,25.45,.25,TV,2.6,'B'],
 [-18.8,-21.45,8.2,-21.45,.25,-4.5,2.4,'T'],[8.2,-21.45,15.2,-21.45,.25,TV,2.4,'B'],[15.2,-21.45,16.4,-21.45,.25,-4.5,2.4,'T'],[16.4,-21.45,19.2,-21.45,.25,-1.9,2.4,'B'],[19.2,-21.45,21.2,-21.45,.25,-4.5,2.4,'T'],
 [-19.05,-15,-19.05,-9,.25,-4.5,3.2,'T'],[-19.05,-9,-19.05,25.2,.25,TV,3.4,'B'],[-19.05,-21.2,-19.05,-15,.25,-1.0,3.2,'B'],
 [21.45,-21.2,21.45,15,.25,TV,2.4,'B'],
 [31.2,-21.5,31.2,15,.2,-4.5,TV,'T'],[21.7,15.2,31.2,15.2,.2,-4.5,TV,'T'],[22.5,-21.6,31.2,-21.6,.15,-4.5,TV,'A'],[22.8,-4.6,31,-4.6,.1,-4.5,TV,'A'],
 [-10.6,25.7,-10.6,42.3,.15,-4.5,TV,'W'],[10.75,25.7,10.75,42.3,.15,-4.5,TV,'W'],[-10.4,42.45,10.6,42.45,.2,-4.5,2.8,'T'],[-19.4,25.7,-19.4,40.4,.15,-4.5,TV,'W'],[-19.4,40.55,-10.6,40.55,.15,-4.5,TV,'A'],
 [4.2,-21.7,4.2,-32,.15,-4.5,TV,'W'],[27.8,-21.7,27.8,-32,.15,-4.5,TV,'W'],[4.2,-32.15,27.8,-32.15,.2,-4.5,2,'T'],
 [-28.2,-9,-28.2,25.2,.15,-4.5,TV,'W'],[-28.2,-9.1,-19.2,-9.1,.15,-4.5,TV,'W'],[-28.2,25.3,-19.2,25.3,.15,-4.5,TV,'W']]
ek('B.muze.alt','muze_alt','Müzenin alt katı','The museum’s lower level',(0,2),'muze-ic0',{
 'taban':par(K,'Kübün altında ve çevresinde, topraktan 4,5 metre aşağıdaki kat: giriş, geçici sergi, etkinlik salonu, dükkân, kafe ve laboratuvarlar. Bahçenin altına doğru yayılır.','The level 4.5 metres below ground, under and around the cube: entrance, temporary exhibition, event hall, shop, café and laboratories. It spreads beneath the garden.','muzedetail','bodrum planı'),
 'duvar':par(K,'Duvarların, ayakların ve kapıların yeri bodrum planından ölçüldü. Yüksekliği fotoğraflara göre.','The places of the walls, piers and doors were measured from the basement plan. Their height follows photographs.','muzedetail','bodrum planı, fotoğraflar'),
 'tavan':par(C,'Dükkânın, kafenin ve sergi salonunun üstünde ızgara biçimli ahşap tavan var. Göz aralığı tahmin.','A timber grid ceiling hangs above the shop, the café and the exhibition hall. The size of its cells is a guess.','muzedetail','fotoğraflar'),
 'lab':par(C,'Kazıdan gelen parçaların onarıldığı laboratuvarlar cam cephenin ardında: gezenler çalışanları görebiliyor. İçlerindeki masa ve raflar hayali.','The laboratories where finds are repaired stand behind a glass front, so visitors can watch the work. The tables and shelves inside are imagined.','muzekayit','arkitektuel.com, Dezeen'),
 'mobilya':par(H,'Oturma yerleri, dükkân rafları, kafe masaları ve danışma masası. Yerleri planla uyumlu, biçimleri hayali.','Seats, shop shelves, café tables and the information desk. Their places follow the plan, their shapes are imagined.','muzedetail','bodrum planı')},
 {'kot':ol(-4.5,'m',K,'muzedetail','bodrum planı'),'tavan_yuk':ol(3.4,'m',C,'muzedetail','fotoğraflar','kolonların yanındaki insan boyundan')},
 duvar=DU,tavan_h=TV,
 oda=[['dukkan',22,31,-21.5,15],['sergi',-10.4,10.6,25.7,40.5],['etkinlik',-19.25,-10.75,25.7,40.4],['atolye',4.35,27.65,-29.7,-21.7],['lab',-28,-19.3,-9,25.2]],
 ayak=[[21.4,22.9,3.85,4.55],[21.4,22.9,-4.95,-4.25],[21.4,22.9,10.6,15],[21.4,22.9,-13.8,-10.2],[21.4,22.9,-21.2,-19.6]],
 kup_ayak=[[12.4,13.4,-4.75,-4.05],[12.4,13.4,3.95,4.65],[12.4,13.4,12.4,13.4],[-13.4,-12.4,12.4,13.4],[-4.75,-4.05,12.5,13.4],[3.95,4.65,12.5,13.4],[-13.4,-12.5,-4.75,-4.05],[-13.4,-12.5,3.95,4.65]],malzeme='beton, ahşap, cam')
ek('B.muze.cati','muze_cati','Cam çatı','The glass roof',(1,2),'muze-dis',{
 'kiris':par(K,'Küp ile çukurun duvarları arasını örten cam çatı. Paslı levhalar camın altına kadar sarkar; aşağıdan bakınca küp havada asılı gibi durur.','The glass roof that covers the gap between the cube and the walls of its pit. The rusted panels hang down below the glass; from underneath, the cube seems to float.','muzedetail',KE+', hava fotoğrafı'),
 'isiklik':par(C,'Bahçenin içindeki uzun ışıklıklar. Aşağıdaki salonların duvarına gün ışığı düşürür. Yerleri hava fotoğrafından.','Long rooflights in the garden. They let daylight fall on the walls of the halls below. Their places come from the aerial photograph.','muzedetail',FO)},
 {'kot':ol(6.35,'m',C,'muzedetail',KE,'alt kat döşemesinden'),'aralik':ol(2.78,'m',C,'muzedetail','fotoğraflar','her kiriş iki şeritte bir')},cam_h=1.85,malzeme='çelik, cam')
ek('B.muze.cam','muze_cam','Müzenin camları','The museum’s glass',(0,0),'muze-cam',{'cam':par(C,'Cam çatı, cephe yarıkları, kapılar ve korkuluklar.','The glass roof, the slits of the façade, the doors and the railings.','muzedetail','fotoğraflar')},{},malzeme='cam')
NIS=[[34.5,37.4,.9,2.6,'heykel'],[39.6,43.2,.55,2.5,'pano'],[47.7,50.2,.5,2.9,'heykel'],[54.6,56.7,.8,2.4,'stel'],[57.5,59.5,.5,2.3,'stel'],[62.3,64.0,.7,2.0,'kap'],[66.8,69.0,.5,1.7,'stel'],[72.4,76.6,.45,1.35,'pano']]
ek('B.muze.giris','muze_rampa','Müzenin giriş rampası','The museum’s entrance ramp',(62,20),'muze-dis',{
 'rampa':par(K,'Toprağın altındaki girişe inen taş döşeli rampa. Yaklaştıkça ova gözden kaybolur, yalnız gökyüzü ve küp kalır.','The paved ramp that leads down to the entrance below ground. As you go down, the landscape drops out of sight until only the sky and the cube are left.','muzekayit','ArchDaily; OSM çizgisi'),
 'duvar':par(K,'Rampanın iki yanındaki beton duvarlar. Yüzlerinde kalıp tahtalarının izi duruyor.','The concrete walls on both sides of the ramp. The marks of the formwork boards are still on their faces.','muzedetail','fotoğraflar'),
 'nis':par(K,'Güney duvarındaki nişler. İçlerinde mezar taşları, heykeller ve Troya’nın katmanlarını anlatan görüntüler var.','The niches in the south wall. They hold gravestones, statues and pictures that explain the layers of Troy.','muzeparlak','s. 8; bodrum planı'),
 'buluntu':par(H,'Nişteki parça. Gerçekte burada mezar taşları ve heykeller sergileniyor; hangisinin nerede durduğunu bulamadık, biçimi bizim.','The piece in the niche. Gravestones and statues really are shown here; we could not find which stands where, and the shape is ours.','muzeparlak','s. 8'),
 'tasbasamak':par(C,'Rampanın kuzey kenarında iri taşlardan geniş basamaklar iner, yanlarında üstü açık bir su kanalı var. Basamak boyu hava fotoğrafından, yüksekliği rampanın eğiminden.','Broad steps of large slabs run down the north side of the ramp, with an open water channel beside them. The length of the steps comes from the aerial photograph, their height from the slope of the ramp.','muzedetail','fotoğraflar, hava fotoğrafı'),
 'tasdizi':par(C,'Basamakların kenarına dizilmiş eski taşlar. Fotoğraflarda birkaçı görünüyor; sayıları ve biçimleri tahmin.','Old stones set along the edge of the steps. A few can be seen in photographs; their number and shapes are a guess.','muzedetail','fotoğraflar'),
 'serit':par(C,'Nişleri birbirine bağlayan renkli şeritler. Fotoğrafta görünüyorlar; renklerin sırası bizim.','Coloured bands that link the niches. They can be seen in a photograph; the order of the colours is ours.','muzedetail','fotoğraflar'),
 'kapi':par(C,'Giriş: koyu bir saçak, cam kapılar ve turnikeler. Yeri plandan, ayrıntısı fotoğraflardan.','The entrance: a dark canopy, glass doors and turnstiles. Its place comes from the plan, the details from photographs.','muzedetail','bodrum planı, fotoğraflar')},
 {'boy':ol(64.9,'m',K,'muzedetail',KE+', OSM','eğimli bölüm; yazılarda rampa 100 m diye geçiyor'),'genislik':ol(10.2,'m',K,'osm','çizgi','yazılarda 10 ve 12 m'),'inis':ol(4.5,'m',K,'muzedetail','çevre planı kotları')},
 bas=96.9,ayak=32.0,v=[15.0,25.2],sacak=26.0,kapi_u=22.0,nis=NIS,basamak=2.66,
 tas_dizi=[[93.6,24.15,1.45,.46],[88.3,24.2,.5,.55],[80.4,24.2,.95,.42],[71.2,24.25,.55,.7],[60.2,24.2,1.1,.4],[52.4,24.25,.6,.6],[44.6,24.2,.9,.45]],malzeme='beton, taş')
ek('B.muze.cikis','muze_cikis','Müzenin çıkış rampası','The museum’s exit ramp',(-68,-18),'muze-dis',{
 'rampa':par(K,'Batıya, ören yerine doğru yükselen çıkış rampası. Uzunluğu haritadan, alt ucunun yeri bodrum planından.','The exit ramp, climbing west towards the site. Its length comes from the map, its lower end from the basement plan.','osm','çizgi; DETAIL bodrum planı'),
 'duvar':par(C,'Rampanın beton duvarları.','The ramp’s concrete walls.','muzedetail','fotoğraflar')},{'boy':ol(85,'m',K,'osm','çizgi'),'genislik':ol(6.4,'m',K,'osm','çizgi')},bas=-111.1,ayak=-26.0,v=[-21.4,-15.0],malzeme='beton')
ek('B.muze.avlu','muze_avlu','Çukur avlu ve servis rampası','Sunken courtyard and service ramp',(-46,36),'muze-dis',{
 'avlu':par(K,'Çalışma odalarına ışık veren çukur avlu. Yeri ve boyu haritadan, tabanı plandan.','The sunken courtyard that gives light to the offices. Its place and size come from the map, its floor from the plan.','osm','çizgi; DETAIL bodrum planı'),
 'servis':par(K,'Depolara inen servis yolu. Ziyaretçiye kapalı.','The service drive down to the stores. Closed to visitors.','osm','çizgi; DETAIL bodrum planı')},{'kot':ol(-4.5,'m',K,'muzedetail','bodrum planı')},malzeme='beton')
# ------------------------------------------------------------------ bahce: [u0,u1,v0,v1,bitki]; v1 bos: yol duvarina kadar
# 0 seyrek ot ve cicek siralari, 1 koyu yesil calilar, 2 gri yesil alcak calilar, 3 koyu kizil, 4 yesil ortu, 5 uzun altin ot, 6 seyrek calilar, 7 tirmiklanmis toprak
P=[[-156,-140.2,15.2,None,6],[-138.8,-95,15.4,None,6],[-83.6,-70.6,17,None,2],[-93.4,-83.6,26,None,2],[-155,-139,-14.6,11.8,0],[-137.4,-115.4,-14.8,12,3],[-113.2,-70.7,-14.6,12.8,0],[-136,-124.4,-36,-21.8,7],[-117.8,-83,-39.4,-21.8,6],[-82,-70.9,-30.6,-21.8,0],[-82,-70.9,-39.4,-32,6],[-117.8,-71,-57.6,-41,1],[-69.6,-19.6,-56.5,-32.2,6],[-69,-26.9,-30.6,-21.8,0],[-69,-27.6,-14.4,-3.8,0],[-69,-27.6,-2.8,14.2,0],[-63.6,-50.8,16.2,40.2,5],[-49.6,-28,15.8,32.2,0],[-24.8,-19.6,-14.6,31.8,5],[-26.4,-14.9,-30.6,-21.8,3],[-13.8,21,-29.4,-21.8,0],[-14.2,21,-44.5,-32.4,4],[-13.8,-7.4,-32,-29.4,0],
 [-64.4,-51,42.4,None,0],[-49.4,-21.6,43.8,None,0],[-20,4.4,44.2,None,6],[5.8,29.8,44.2,None,6],[31.4,74.8,70.6,None,0],[31.4,74.8,45,67.4,1],[76.4,98.9,59,None,0],[76.4,98.9,44.8,57.2,6],[-18.6,30,26,40.2,3],[24.4,30,40.2,42.2,3],[34.6,59,26,41.2,5],[60.2,98.0,26,41.2,2],
 [21.6,28.8,12.6,14.4,0],[31.6,59.4,12.8,14.4,0],[60.6,79.8,1.2,14.4,0],[80.8,95.8,1.2,14.4,5],[21.8,28.6,-20.6,11.6,2],[31.6,59.4,-21.8,11.6,4],[60.8,95.8,-23.2,-.2,3],[31.6,59.4,-35.4,-23.2,3],[60.8,92,-30.6,-24.4,1]]
KZ=[[-157,41.2],[-97,50.6],[-66,55.9],[-46,60.4],[-33.4,66.9],[0,77.4],[30,86.2],[62,96.0],[99.5,106.6]]
# bahce yollari ve tas dosemeli alanlar: [u0,u1,v0,v1]
BY=[[-157,-70,12.6,14.6],[-140.2,-138.8,14.6,None],[-95,-93.4,14.6,None],[-139,-137.4,-14.8,12.6],[-115.4,-113.2,-14.8,12.6],[-70.7,-69,-31,14.6],[-156,-111.1,-21.2,-15.2],[-121.4,-117.8,-58,-21.4],[-117.8,-71,-41,-39.4],[-83,-82,-31.6,-21.4],[-82,-14.9,-32.2,-30.6],[-71,-69.6,-57,-32.2],[-69,-27.6,-3.8,-2.8],[-69,-19.4,14.2,15.4],[-50.8,-49.6,15.4,32.4],[-14.9,-13.8,-45,-21.8],[-64.4,98.4,42.4,43.8],[-51,-49.4,43.8,None],[-21.6,-20,43.8,None],[4.4,5.8,43.8,None],[29.8,31.4,43.8,None],[31.4,74.8,67.4,70.6],[74.8,76.4,43.8,None],[76.4,98,57.2,59],[30.0,31.4,26,42.4],[59,60.2,26,42.4],[59.4,60.8,-23.2,14.6],[60.8,95.8,-.2,1.2],[31.2,95.8,-24.4,-23.2],[29,31.4,11.9,14.4],[79.8,80.8,1.2,14.4],[21.2,21.8,-21.6,14.6],[30.0,31.4,-36,-23.2],[95.8,98.4,-41,-14.7]]
DS=[[-93.4,-83.6,15.4,26],[-96.5,-85.5,-64.5,-53],[-133,-124.4,-45,-37],[31.4,34.6,26,41.2]]
AG=[[2,-116,25,7.0],[0,-85.5,45,4.6],[0,-84,28,5.6],[0,-150,31,5.8],[0,-148,-8,6.4],[0,-138.5,7,3.2],[1,-135.5,-10,5.4],[1,-147,-43,5.6],[1,-141,-46,5.0],[1,-136.5,-38,4.6],[1,-140,-62,5.2],[1,-133,-64,5.0],[1,-126,-61,4.4],[0,-66,-61,9.5],[0,-54,-74,6.0],[0,-60,-104,9.0],[0,-126,47.4,3.4],[4,-44,-37,1.6],[0,20,53,3.6]]
# bahcedeki metal kutular (hava fotografindan): u,v,en,boy
BC=[[-57.8,10.4,1.5,1.5],[-63.9,5.3,.9,.9],[-59.4,4.25,2.9,1.5],[-64,-1.9,1.9,1.1],[-59.6,-1.9,3.0,1.3],[-37.5,-7,1.5,1.5],[-21.4,5.3,1.4,1.5],[-23.4,8.4,.9,1.9],[-23.4,1.6,.9,1.1],[-71.9,-13.2,1.6,1.2],[-68.0,-24.5,1.5,1.5],[-66.6,-29.4,1.8,1.6],[-56.4,-23.6,1.2,2.6],[-54.8,-23.6,1.2,2.6],[-56.4,-29.2,1.3,2.4],[-53.6,-29.3,1.2,2.2],[-46.2,-25.6,.9,.9],[-23.6,-29,1.4,1.7],[-11.1,-25.9,1.4,1.5],[-13,-28.4,1.4,1.4],[-4.5,-26.5,1.3,1.6]]
ek('B.muze.bahce','muze_bahce','Müzenin bahçesi','The museum’s garden',(-20,20),'muze-bahce',{
 'parsel':par(C,'Müzenin büyük bölümü toprağın altında, bahçe de onun çatısını örtüyor. Parselleri taş yollar ayırır; her birinde başka bir bitki var. Sınırları hava fotoğrafından. O fotoğrafta bitkiler yeni dikilmişti; Eylül 2026 tarihli bir fotoğrafta ise çalılar büyüyüp birbirine değmiş, biz de böyle çizdik. Türlerini bilmiyoruz.','Most of the museum lies below ground, and the garden covers its roof. Stone paths divide it into plots, each with a different plant. The outlines come from the aerial photograph, where the plants had only just been put in. A photograph from September 2026 shows the bushes grown until they touch, so we drew them that way. We do not know the species.','muzedetail',FO),
 'yol':par(C,'Parsellerin arasındaki taş yollar. Çizgileri hava fotoğrafından.','The stone paths between the plots. Their lines come from the aerial photograph.','muzedetail',FO),
 'duvar':par(C,'Köy yolunun kenarındaki alçak istinat duvarı. Çizgisi haritadan ve hava fotoğrafından, yüksekliği tahmin.','The low retaining wall beside the village road. Its line comes from the map and the aerial photograph, its height is a guess.','osm','çim alanı çizgisi'),
 'telcit':par(C,'Rampaların ve ışıklıkların çevresindeki tel korkuluklar.','The mesh railings around the ramps and rooflights.','muzedetail','fotoğraflar'),
 'baca':par(C,'Bahçeye çıkan metal kutular. Alt kattaki odaların üstündeler; havalandırma olmalı. Yerleri hava fotoğrafından, yükseklikleri gölgelerinden.','Metal boxes that rise out of the garden. They stand above the rooms of the lower level and are probably ventilation. Their places come from the aerial photograph, their height from their shadows.','muzedetail',FO),
 'saklama':par(H,'Hava fotoğrafında burada iki sıra yuvarlak nesne görünüyor. Biz onları büyük saklama küpü olarak gösterdik; ne olduklarını doğrulayamadık.','The aerial photograph shows two rows of round objects here. We drew them as large storage jars; we could not confirm what they are.','muzedetail',FO)},
 {'alan':ol(37250,'m²',K,'muzeparlak','s. 7','yayındaki açık alan; buradaki parseller onun müze çevresindeki bölümü')},
 baca=BC,parsel=P,kuzey=KZ,tas_yol=BY,doseli=DS,kup_sira=[[-122.9,-23,-35.6,1.45],[-121.9,-23,-35.6,1.45]],
 cit=[[[22,11.9],[60,11.9]],[[22,28.6],[58,28.6]],[[-28,-11],[-100,-11]],[[-28,-25.2],[-83,-25.2]]],
 kapsam=[[-157,-58],[-19.6,-57],[-14,-45],[21,-36.5],[60,-36.5],[98.4,-41],[112,-31],[112,-14.8],[113.6,-14.8],[113.6,111],[99.5,106.6],[62,96],[30,86.2],[0,77.4],[-33.4,66.9],[-46,60.4],[-66,55.9],[-97,50.6],[-157,41.2]],malzeme='toprak, bitki, taş')
ek('B.muze.meydan','muze_meydan','Müze meydanı','The museum’s forecourt',(106,45),'muze-meydan',{
 'doseme':par(K,'Rampanın önündeki taş döşeli meydan. Sınırı haritadan, iri ve düzensiz taşları fotoğraflardan.','The paved forecourt in front of the ramp. Its outline comes from the map, its large irregular slabs from photographs.','osm','alan çizgisi'),
 'sacak':par(K,'Otoparkla meydanı ayıran 108 metrelik uzun saçak: üstü metal, altı ahşap. Kesitte burası “pazar alanı” diye geçer.','The 108-metre canopy between the car park and the forecourt, metal above and timber below. The section labels this strip “market area”.','osm','çatı çizgisi; DETAIL kesiti'),
 'sacakdirek':par(C,'Saçağı taşıyan ince direkler. Fotoğraftan; aralarındaki açıklık tahmin.','The slim posts that carry the canopy. From a photograph; the distance between them is a guess.','muzefoto','meydan fotoğrafı'),
 'lahit':par(C,'Saçağın altına dizilmiş çelenk kabartmalı mermer lahitler. Fotoğrafta yedi tanesi görünüyor. Kabartmaları ve yerleri bizim, kopya değiller.','Marble sarcophagi with carved garlands, lined up under the canopy. Seven can be seen in the photograph. Their reliefs and exact places are ours; they are not copies.','muzefoto','meydan fotoğrafı'),
 'karsilama':par(C,'Rampanın yanında, üstünde müzeyi tanıtan yazılar olan taraklı taş duvar. Yeri ve boyu fotoğraftan; yazıları okunur biçimde çizmedik.','A tooled stone wall beside the ramp, with panels that introduce the museum. Its place and size come from a photograph; we did not draw the texts legibly.','muzedetail','fotoğraflar'),
 'gise':par(K,'Gişe yapısı. Yeri ve tabanı haritadan, cephesi tahmin.','The ticket building. Its place and plan come from the map, its façade is a guess.','osm','yapı çizgisi'),
 'eskitas':par(C,'Meydanın kenarına dizilmiş eski taşlar: sütun kaidesi, sunaklar ve bloklar. Yerleri hava fotoğrafından, biçimleri tahmin.','Ancient stones set along the edge of the forecourt: a column base, altars and blocks. Their places come from the aerial photograph, their shapes are a guess.','muzedetail','hava fotoğrafı, fotoğraflar'),
 'yazi':par(C,'Yol kenarındaki taş duvarın üstünde “TROYA MÜZESİ” yazan metal harfler. Yeri tahmin: hava fotoğrafında bu duvarın üstünde harfe benzeyen gölgeler var. Müzenin amblemini çizmedik.','Metal letters reading “TROYA MÜZESİ” on a stone wall beside the road. Their place is a guess: the aerial photograph shows letter-like shadows on this wall. We left out the museum’s emblem.','muzefoto','“Troya Müzesi” yazısı; hava fotoğrafı')},
 {'sacak_boy':ol(107.7,'m',K,'osm','çizgi'),'sacak_en':ol(3.9,'m',K,'osm','çizgi'),'sacak_h':ol(3.5,'m',C,'muzedetail','fotoğraflar'),'gise_boy':ol(16.7,'m',K,'osm','çizgi'),'gise_en':ol(11.6,'m',K,'osm','çizgi')},
 alan=None,doseme=[[96.9,99.4,-14.7,25.2],[99.4,102,-14.7,1.9],[99.4,112,-23.8,-14.7],[99.1,111.4,1.9,112]],
 direkler=[110.95,111.27,5.75,7.7,14],lahitler=[[110.05,round(48.1+7.7*i,2)] for i in range(8)],karsila=[98.55,27.6,3.2,1.2],sacak=[109.7,113.6,1.9,109.6],gise=[102,113.6,-14.7,1.9],
 taslar=[[97.6,90,'blok'],[97.6,85.4,'sunak'],[97.6,80.5,'blok'],[97.6,75.5,'sunak'],[97.6,71,'sutun'],[97.6,66,'blok'],[97.6,61.4,'sunak'],[97.6,55,'baslik'],[97.6,50,'blok'],[97.6,45.8,'sutun'],[97.6,37.4,'sunak'],[95.1,12,'kaide'],[95.1,6.8,'blok'],[95.1,-2.6,'sunak'],[95.1,-8,'blok'],[95.1,-14,'sutun'],[95.1,-19.6,'blok']],
 yazi=[128.6,114.6,14.6,15.4],bayrak=[[126.2,112.7],[128.6,113.3],[131.0,113.9]],kazik=[[100.6,108.4],[102.4,108.9],[104.2,109.4],[106,109.9],[107.8,110.4]],malzeme='taş, beton, çelik, ahşap')
# otopark: sira, cit ve agac yerleri hava fotografindan okundu (m, +-1,5). Araclar hayali, yerleri sabit bir rastgele diziden
import random
OA=[[182.2,60.7],[178.6,100.1],[171.4,104],[113.7,103.9],[113.6,-14.8],[133.9,-14.7]]
def oic(u,v,m=0):
    # sinirin icinde ve kenarindan m uzakta mi
    ic=False;en=1e9
    for i in range(len(OA)):
        a,b=OA[i],OA[i-1]
        if (a[1]>v)!=(b[1]>v) and u<(b[0]-a[0])*(v-a[1])/(b[1]-a[1])+a[0]:ic=not ic
        l=math.hypot(b[0]-a[0],b[1]-a[1]);t=max(0,min(1,((u-a[0])*(b[0]-a[0])+(v-a[1])*(b[1]-a[1]))/l/l));en=min(en,math.hypot(a[0]+t*(b[0]-a[0])-u,a[1]+t*(b[1]-a[1])-v))
    return ic and en>=m
OC,OS,OT_,OV=[],[],[],[];rn=random.Random(2018)
# [v0,v1,ilk cit,aralik,aradaki arac,arac siralari]
for v0,v1,u0,ar,n,L in [(90.6,101.2,126.1,7.2,3,[98.6]),(63.4,76.2,117.8,7.35,3,[]),(56.9,61.4,117.7,5.32,2,[59.2]),(40.8,50.4,117.7,5.32,2,[48.1,43.2]),(24.3,34.7,117.7,5.32,2,[32.3,26.8]),(7.2,18.0,117.7,5.32,2,[15.5,9.9])]:
    U=[];u=u0
    while oic(u,v0,2.2) and oic(u,v1,2.2) and u<176:U.append(round(u,2));u+=ar
    if v0>90:U=[119.6]+U
    OS.append([U[0]-.4,round(U[-1]+.4,2),v0,v1])
    for k,u in enumerate(U):
        if v0<90 or k:OC.append([round(u-.36,2),round(u+.36,2),v0,v1])
        for t in ([v0+.8,v1-.8] if v1-v0>6 else [v0+.8]):
            if rn.random()<.72:OT_.append([2,u,round(t+rn.uniform(-.3,.3),2),round(rn.uniform(3.3,4.7),1)])
        if k<len(U)-1:
            for v in L:
                for q in range(n):
                    if rn.random()<.34:OV.append([round(u+(U[k+1]-u)*(q+.5)/n,2),round(v+rn.uniform(-.25,.25),2),rn.choice([1,-1]),rn.choices(['oto','minibus'],[.92,.08])[0],rn.choices([0,1,2,3,4,5,6],[.34,.2,.16,.08,.08,.09,.05])[0]])
OV+=[[129.0,69.8,1,'minibus',0],[143.4,69.9,-1,'otobus',0],[150.7,69.8,-1,'otobus',1],[165.4,69.8,1,'otobus',6]]
OC.append([117.4,round(OS[1][1],2),61.9,62.8])
AG+=OT_
ek('B.muze.otopark','muze_otopark','Müzenin otoparkı','The museum’s car park',(150,50),'muze-otopark',{
 'asfalt':par(K,'Otoparkın ve giriş yolunun sınırı haritadan, açık renkli yüzeyi ve park sıraları hava fotoğrafından.','The outline of the car park and its drive comes from the map, the pale surface and the rows of bays from the aerial photograph.','osm','alan çizgisi; hava fotoğrafı'),
 'yesilcit':par(C,'Park yerlerini ikişer üçer ayıran çitler ve aralarındaki genç ağaçlar. Sıraları hava fotoğrafından; türlerini bilmiyoruz.','The hedges that divide the bays into twos and threes, with young trees between them. Their rows come from the aerial photograph; we do not know the species.','muzedetail',FO),
 'arac':par(H,'Park etmiş araçlar ve lambalar hayali.','The parked vehicles and the lamp posts are imagined.','muzedetail',FO),
 'teknik':par(C,'Soğutma birimlerinin ve jeneratörlerin durduğu teknik avlu. Yeri hava fotoğrafından, biçimi tahmin.','The service yard with the cooling units and generators. Its place comes from the aerial photograph, its shape is a guess.','muzedetail',FO)},{},
 seritU=[111.35,113.75,1.9,104],alan2=OA,giris=[[113.7,103.9],[122.4,103.9],[121.0,128.5],[112.6,126]],sira=OS,citler=OC,araclar=OV,lambalar=[[116.2,86],[142,85],[168,84],[116.2,53.8],[142,53.6],[116.2,21],[138,20.8]],teknik=[115.2,137.0,-14.0,-1.4],duvarcik=[[120.4,104.2,170.6,104.4]],malzeme='beton, çit')
# ------------------------------------------------------------------ sergi. Vitrin yerleri kat planlarindan olculdu: [tur,u,v,boy u,boy v]
VT=lambda tr,en:par(C,tr,en,'muzedetail','sergi planları')
VI=VT('Vitrinin yeri ve boyu yayımlanan kat planından ölçüldü. İçindekiler temsili: o vitrinde tam olarak ne durduğunu bilmiyoruz.','The place and size of this showcase were measured from the published floor plan. What is inside is only representative: we do not know exactly what stands in it.')
HY=lambda tr,en:par(H,tr,en)
ek('B.muze.sergi0','muze_sergi','Zemin kat: Troas ve kentleri','Ground floor: the Troad and its cities',(0,3),'muze-ic0',{'vitrin':VI,
 'altikulac':par(C,'Altıkulaç lahdi, MÖ 5. yüzyıl. Müzenin bu katında olduğu yazıyor; vitrini planda. Buradaki biçim bizim, kopya değil.','The Altıkulaç sarcophagus, 5th century BCE. It is recorded on this floor and its case is on the plan. The shape here is ours, not a copy.','muzebrosur','zemin kat'),
 'dedetepe':par(C,'Dedetepe tümülüsündeki mezar odası bu katta canlandırılmış. Planda oda biçimli bir vitrin var; ikisini biz eşleştirdik.','The burial chamber of the Dedetepe tumulus is recreated on this floor. The plan shows a room-like case; matching the two is our guess.','muzetan','zemin kat'),
 'altin':par(C,'“Troya altınları” bu katta sergileniyor. Aralarında 2012’de geri gelen 24 parça da var. Buradaki takılar temsili.','The “Troy gold” is shown on this floor, including 24 pieces that came back in 2012. The jewellery here is only representative.','muzetan','zemin kat'),
 'muzisyen':par(C,'Assos’ta bulunan pişmiş toprak müzisyenler, MÖ 4. yüzyıl. Bu katta sergileniyorlar; hangi vitrinde olduklarını bilmiyoruz.','Terracotta musicians found at Assos, 4th century BCE. They are shown on this floor; we do not know in which case.','muzebrosur','zemin kat'),
 'heykel':par(C,'Kübün güney duvarında, cam döşemenin üstünde heykeller asılı. Fotoğrafta üç tanesi görünüyor; biçimleri bizim.','Statues are mounted on the south wall of the cube, above the glass floor. A photograph shows three of them; the shapes are ours.','muzefoto','alt kat fotoğrafları'),
 'nis_stel':par(C,'Etkinlik salonunun yanındaki nişte mezar stelleri ve küçük lahitler. Fotoğraftan; kabartmaları bizim.','Grave stelae and small sarcophagi in the niche beside the event hall. From a photograph; the reliefs are ours.','muzedetail','fotoğraflar'),
 'nis_baslik':par(C,'Geçici serginin yanındaki nişte İyon sütun başlıkları. Fotoğrafta dokuz tane sayılıyor.','Ionic column capitals in the niche beside the temporary exhibition. Nine can be counted in the photograph.','muzefoto','alt kat fotoğrafları'),
 'cam_doseme':par(C,'Kübün altında, cam döşemenin altına çanak çömlek parçaları serilmiş. Fotoğraflardan.','Potsherds are spread beneath a glass floor at the foot of the cube. From photographs.','muzedetail','fotoğraflar'),
 'gemi':par(C,'Alt katta ahşap bir gemi modeli sergileniyor. Buradaki gemi bizim üreticimizden çıktı; müzedekinin kopyası değil, yeri tahmin.','A wooden ship model is on show on the lower level. This one was made by our own ship generator; it is not a copy, and its place is a guess.','muzefoto','alt kat fotoğrafları')},{},
 kat=0,vitrin=[['masa',-8.8,-6.4,2.8,1.6],['masa',-3.3,-6.4,6.2,1.6],['masa',3.8,-6.4,6.2,1.6],['pano',9.4,-6.8,3.2,.45],['masa',-11.3,-2.5,1.0,5.2],['masa',-11.3,3.3,1.0,5.3,'muzisyen'],['masa',-11.3,7.8,1.0,3.3],['masa',-7.8,11.0,5.2,1.6],['masa',-.2,11.0,6,1.6],['masa',8.2,11.0,5.6,1.6],['duvar',-.4,.2,8.6,2.7,'altin'],['duvar',.95,5.3,5.9,1.4],['altikulac',-4.4,4.4,4.2,2.8],['dedetepe',6.1,2.7,3.7,5.9]],
 oturak=[[-8.2,.5,.85,2.5],[13.9,-6,.85,1.7],[18.4,2.2,.85,1.7],[18.4,4,.85,1.7,1],[18.4,-8,.85,1.7],[-14.2,20.6,1.7,.85],[-12.4,20.6,1.7,.85,1],[1,19.4,1.7,.85],[2.8,19.4,1.7,.85,1],[-15,-18.6,1.7,.85]],
 heykeller=[[-10.4,'yurttas',1.7],[-5.6,'kadin',1.35],[-.6,'kadin',1.7],[4.8,'yurttas',1.7],[9.6,'zirhli',1.6]],stel=[8.4,15.0],baslik=[-4.4,4.4],kupler=[8.2,20.4],gemi=[-4.8,-18.9,8.6],malzeme='metal, cam, taş')
ek('B.muze.sergi1','muze_sergi','Birinci kat: Tunç Çağı’nda Troya','First floor: Troy in the Bronze Age',(0,0),'muze-ic1',{'vitrin':VI,
 'katman':par(C,'Bu katta Troya’nın katmanları anlatılıyor. Buradaki katman bloğu kendi arazi verimizden: renkler kesit modundakiyle aynı.','This floor explains the layers of Troy. The block of layers here comes from our own terrain data: its colours match the cross-section view.','muzetan','1. kat'),
 'tezgah':par(C,'Dokuma tezgâhı canlandırması. Bu katta olduğu yazıyor; planda iki direkli bir çerçeve var.','A reconstruction of a loom. It is recorded on this floor, and the plan shows a frame with two posts.','muzetan','1. kat; DETAIL planı'),
 'asma':par(C,'Planda mercek biçiminde dizilmiş, tavandan asılı küçük parçalar görünüyor. Ne olduklarını bilmiyoruz; ağırşak olarak gösterdik.','The plan shows small pieces hung from the ceiling in a lens-shaped cloud. We do not know what they are; we drew them as spindle whorls.','muzedetail','sergi planları')},{},
 kat=1,vitrin=[['katman',-9.5,-6.4,3.1,1.6],['oda',-5,-5.9,4.8,2.6],['duvar',.35,-5.65,5.3,3.1],['pano',5.3,-7,3.8,.5],['duvar',8.5,-5.4,1.5,3.6],['duvar',-8.85,4.45,1.5,10.7],['duvar',-4.4,-.05,6.8,1.7],['duvar',1.6,.25,4.8,1.7],['kupler',6.3,1.45,3.8,2.3],['duvar',.6,4.1,2.4,5.8],['tezgah',.6,9.5,2.4,5.1],['asma',-4.3,6,2.2,5.8],['oda',10.3,5,4,6.6],['pano',-2,12,2.4,.5],['pano',10,12,4,.5]],
 oturak=[[-8.8,-1.2,1.4,.85],[5.4,-4.2,1.7,1.6],[12.9,-2.5,.85,2.6],[-6.6,11.4,1.7,.85],[6.6,11.4,2.5,.85]],tabure=[[4.3,5.9],[4.3,7.5],[6,5.9],[6,7.5]],malzeme='metal, cam')
ek('B.muze.sergi2','muze_sergi','İkinci kat: Antik Çağ ve Homeros','Second floor: antiquity and Homer',(0,0),'muze-ic2',{'vitrin':VI,
 'polyksena':par(C,'Polyksena lahdi, MÖ 6. yüzyıl. Üstünde 37 figür var; biz de 37 figür koyduk ama yüzleri ve hareketleri bizim. Yeri plandaki kaideden.','The Polyxena sarcophagus, 6th century BCE. It carries 37 figures; we made 37 too, but their faces and gestures are ours. Its place comes from the plinth on the plan.','muzebrosur','2. kat; DETAIL planı'),
 'hadrianus':par(C,'İmparator Hadrianus’un heykeli, 117–138. Bu katta sergileniyor. Buradaki zırhlı figür genel bir biçimdir, heykelin kopyası değil.','A statue of the emperor Hadrian, 117–138 CE. It is shown on this floor. The armoured figure here is a generic shape, not a copy.','muzebrosur','2. kat'),
 'bas':par(C,'Kaideler üstünde taş başlar. Aralarında Augustus’un başı da var. Biçimleri bizim.','Stone heads on pedestals, Augustus among them. The shapes are ours.','muzetan','2. kat'),
 'savas':par(C,'Troya Savaşı’nı anlatan model masası. Planda kare bir kaide, fotoğrafta çevresinde toplanmış ziyaretçiler var.','The model table that tells the story of the Trojan War. The plan shows a square plinth, a photograph the visitors gathered around it.','muzetan','2. kat; DETAIL planı'),
 'tup':par(C,'Çift katlı boşlukta tavandan sarkan bronz renkli çubuk lambalar. Sayıları tahmin.','Bronze-coloured rod lamps hanging in the double-height space. Their number is a guess.','muzedetail','fotoğraflar')},{'figur':ol(37,'adet',K,'muzebrosur','2. kat')},
 kat=2,vitrin=[['silindir',-8.1,-4.25,5.1,5.1],['duvar',-8.5,1.3,3.5,1.1],['duvar',-8.5,6.4,3.5,1.05],['duvar',-8.5,11.2,3.5,.7],['duvar',-2.1,-6.9,3.6,.6],['duvar',-2.1,1.3,3.6,1.1],['duvar',-2.1,6.4,3.6,1.05],['duvar',-2.1,11.2,3.6,.7],['uzun',6.4,1.25,11.3,1.5],['polyksena',5.6,6.1,2.9,4.6],['savas',2.7,-3.3,2.5,2.7],['bas',10,4.9,.4,.4],['bas',10,6.1,.4,.4],['bas',9.9,7.3,.4,.4],['bas',12,6.8,.4,.4],['pano',3,-7.2,4.8,.6],['pano',10.2,-7.2,3.8,.6],['duvar',4.2,11.3,3.1,.7],['duvar',8.2,11.3,3.3,.7],['sunak',2.2,7.3,.9,.9],['sunak',2.1,3.9,.7,.7]],
 oturak=[[-11.6,-6.6,1.0,2.6],[-11.6,0,1.0,2.6],[-11.6,7,1.0,2.6]],tabure=[[6,-3.9],[6,-2.4],[7.6,-3.9],[7.6,-2.4]],malzeme='metal, cam, mermer')
ek('B.muze.sergi3','muze_sergi','Üçüncü kat: kazıların öyküsü','Third floor: the story of the digs',(0,0),'muze-ic3',{'vitrin':VT('Bu katın planı yayımlanmamış. Adanın ve panoların yeri fotoğraflardan tahmin edildi.','No plan of this floor has been published. The places of the island and the panels were estimated from photographs.'),
 'kasa':par(C,'Kazılardan çıkan çanak çömlek parçaları ahşap kasalarla yere serilmiş. Kasaların sayısı tahmin.','Potsherds from the digs, laid out on the floor in wooden crates. The number of crates is a guess.','muzefoto','3. kat fotoğrafları'),
 'delikli':par(C,'Yurt dışındaki Troya eserlerini anlatan koyu duvar. Üstündeki deliklerden küçük resimlere bakılıyor. Fotoğraftan.','The dark wall about Trojan objects held abroad. Visitors look at small pictures through its openings. From a photograph.','muzefoto','3. kat fotoğrafları'),
 'korkuluk':par(C,'Alttaki salona bakan cam korkuluk.','The glass railing that looks down on the hall below.','muzedetail','fotoğraflar')},{},
 kat=3,vitrin=[['ada',-6.6,1.8,9.4,14.6],['delikli',-1.5,-9.55,21,.5],['pano',-12,9,2.6,.45],['pano',10,11.9,4,.45]],oturak=[[-12,-6,.85,2.6],[13.9,3,.85,2.6]],malzeme='metal, ahşap')
if __name__=='__main__':
    V=al('yapilar.json');V['yapilar']=[e for e in V['yapilar'] if not e['id'].startswith('B.muze')]+YENI;yaz('yapilar.json',V)
    KJ=al('kaynaklar.json');L=KJ['kaynaklar']
    L['muzekayit'].update({'tam':'Troya Müzesi üstüne yazılar: ArchDaily (15 Şubat 2019), Dezeen (2013 ve 2019), Arkitektuel ve Wikipedia.','tam_en':'Articles on the Troy Museum: ArchDaily (15 February 2019), Dezeen (2013 and 2019), Arkitektuel and Wikipedia.','url':'https://www.archdaily.com/911479/museum-of-troy-yalin-architectural-design','lisans':'yalnız bilgi alındı; görsel alınmadı','erisim':'sayfa metinleri'})
    L['muzedetail']={'kisa':'DETAIL 2019','tam':'L. Schuster, A Loosened Façade of Corten Steel: Museum of Troy near Çanakkale. DETAIL, 15 Ekim 2019. Mimarların planları, kesiti ve kotları; Emre Dörter ile Murat Germen’in fotoğrafları.','tam_en':'L. Schuster, A Loosened Façade of Corten Steel: Museum of Troy near Çanakkale. DETAIL, 15 October 2019. With the architects’ plans, section and levels and photographs by Emre Dörter and Murat Germen.','url':'https://www.detail.de/de_en/a-loosened-facade-of-corten-steel-museum-of-troy-near-canakkale-34790','lisans':'telifli; ölçü ve biçim için bakıldı, çizim ve fotoğraf kopyalanmadı','erisim':'planlar, kesit, 19 fotoğraf'}
    L['muzeparlak']={'kisa':'Parlak – Şeker','tam':'M. Parlak – Ç. Şeker, Troya Müzesi üstüne makale. Çukurova Üniversitesi Sosyal Bilimler Enstitüsü Dergisi. DOI 10.35379/cusosbil.1604229.','tam_en':'M. Parlak – Ç. Şeker, article on the Troy Museum. Çukurova University Journal of the Social Sciences Institute. DOI 10.35379/cusosbil.1604229.','url':'https://doi.org/10.35379/cusosbil.1604229','lisans':'açık erişim (DergiPark)','erisim':'s. 7–8'}
    L['muzebrosur']={'kisa':'Müze broşürü','kisa_en':'Museum brochure','tam':'Kültür ve Turizm Bakanlığı, Troya Müzesi broşürü (hangi eserin hangi katta olduğu, tarihleri).','tam_en':'Ministry of Culture and Tourism, brochure of the Troy Museum (which object is on which floor, and dates).','url':'https://kvmgm.ktb.gov.tr/Eklenti/92557','lisans':'yalnız bilgi alındı','erisim':'broşür metni'}
    L['muzetan']={'kisa':'Turkish Archaeological News','tam':'Turkish Archaeological News, Troy Museum sayfası (katların içeriği).','tam_en':'Turkish Archaeological News, page on the Troy Museum (contents of each floor).','url':'https://turkisharchaeonews.net/node/876','lisans':'yalnız bilgi alındı','erisim':'sayfa metni'}
    L['muzefoto']={'kisa':'Müze fotoğrafları','kisa_en':'Photographs of the museum','tam':'Wikimedia Commons, Troya Müzesi fotoğrafları (27 fotoğrafa bakıldı).','tam_en':'Wikimedia Commons, photographs of the Troy Museum (27 were looked at).','url':'https://commons.wikimedia.org/wiki/Category:Troy_Museum','lisans':'yalnız bakıldı; hiçbir fotoğraf kopyalanmadı','erisim':'biçim, renk ve yerleşim için'}
    GM=[{'evre':'Bugün','ad':'Müzenin amblemi, afişleri ve geçici sergideki çağdaş yapıtlar','neden':'Telifli oldukları için çizmedik. Duvarlardaki resimler bizim ürettiğimiz soyut desenler.','k':'muzefoto','y':''},
        {'evre':'Bugün','ad':'Müzenin depoları, çalışma odaları ve teknik bölümleri','neden':'Ziyaretçiye kapalı; planda yerleri var, sahnede içlerini göstermiyoruz.','k':'muzedetail','y':'bodrum planı'}]
    KJ['gosterilmeyen']=[g for g in KJ['gosterilmeyen'] if 'Müzenin' not in g['ad']]+GM;yaz('kaynaklar.json',KJ,1)
    NE=al('notlar_en.json');NE['notlar'].update({
     'Yapım 2013’te başladı, 2015–2017 arasında durdu; müze 10 Ekim 2018’de açıldı.':'Building began in 2013 and stood still between 2015 and 2017; the museum opened on 10 October 2018.',
     'kesitte küpün üstü alt kat döşemesinden 22,9 m yukarıda, toprağın üstünde 16 m kadar kalıyor':'in the section the top of the cube is 22.9 m above the lower floor, which leaves about 16 m above ground',
     'yazıda 2,5 m, çizimde 2,3 m':'2.5 m in the text, 2.3 m in the drawing','kolonların yanındaki insan boyundan':'judged from people standing beside the piers','alt kat döşemesinden':'measured from the lower floor','her kiriş iki şeritte bir':'one beam for every two strips',
     'eğimli bölüm; yazılarda rampa 100 m diye geçiyor':'the sloping part; the texts speak of a 100 m ramp','yazılarda 10 ve 12 m':'10 and 12 m in the texts','yayındaki açık alan; buradaki parseller onun müze çevresindeki bölümü':'the open area given in print; the plots here are the part of it around the museum'})
    yaz('notlar_en.json',NE,1)
    E=al('evreler.json');B=[e for e in E['evreler'] if e['id']=='Bugün'][0]['cevre'];G=B['bugun'];G['tek']=[[t,*S(u,v),h] for t,u,v,h in AG]
    kor=lambda p,ara,pay,tur,boy,**o:{'p':[S(*q) for q in p],'ara':ara,'pay':pay,'tur':tur,'boy':boy,'muze':1,**o}
    G['koru']=[k for k in G['koru'] if not k.get('muze')]+[kor([[-24,-60],[6,-46],[34,-41],[60,-41],[95,-44],[95,-124],[-28,-124],[-28,-70]],9.2,.8,[[1,.94],[4,.06]],[4.2,6.4]),kor([[104,-34],[132,-20],[150,-40],[150,-90],[104,-90]],9.6,.74,[[1,1]],[4.0,6.0]),
      kor([[-118,-72],[-50,-78],[-52,-122],[-118,-112]],7,.4,[[3,.4],[5,.4],[4,.2]],[2,3],cali=1),kor([[124,106],[166,106],[150,117],[126,111]],7.2,.6,[[2,.8],[0,.2]],[3.2,4.6]),
      # koy bahceleri: hava fotografinda evlerin arasinda sik agac var; tek tek yerleri hayali
      *[{'p':[[a,s],[z,s],[z,t],[a,t]],'ara':8.4,'pay':.64,'tur':[[2,.36],[1,.34],[0,.30]],'boy':[3.6,7.2],'muze':1,'ev':16} for a,z,s,t in((10030,10850,10465,10960),(11010,11120,10085,10285))]]
    YY=G.setdefault('asfalt',[]);G['asfalt']=[[S(*q) for q in [[-157,42.0],[-97,51.4],[-66,56.7],[-46,61.2],[-33.4,67.7],[0,78.2],[30,87],[62,96.8],[99.5,107.4],[112,111.5],[112,122],[26.3,97],[-67,68],[-157,52.5]]]]
    G['muze_kapsam']=[S(*q) for q in [e for e in YENI if e['id']=='B.muze.bahce'][0]['kapsam']]
    # gezenler: [tip,[R,H],yon,durus,kot]; yon matematik açısı: 0 +u (doğu), 90 +v (kuzey), 180 batı, -90 güney
    Y=B['yasam'];ky=lambda h:round(29.0+h,2)
    RB=-.25;RK=lambda u:RB+(-4.5-RB)*(96.9-u)/64.9  # rampanın başı toprağın kotunda: meydan orada -0,25 (src/uretec/muze.js, muze_rampa)
    DR=[('gezgin',100.6,19.2,175,0,None),('gezginK',101.4,20.4,178,5,None),('gezgin2',98.2,30.9,95,5,None),('gezginE',107.4,46,200,0,None),('gezginK',108.2,46.8,210,5,None),('gezgin',99.2,72.4,180,2,None),
     ('gezgin2',42.6,17.4,-88,5,RK(42.6)),('gezginK',41.2,17.6,-80,0,RK(41.2)),('gezginE',13.8,23.3,-90,0,-4.5),('gezgin',-1.2,23.4,88,5,-4.5),('gezginK',.4,23.2,95,0,-4.5),('gezgin2',11.4,-19.6,-92,5,-4.5),('gezginE',-2,-16.8,-100,5,-4.5),('gezgin',25.4,8.8,90,5,-4.5),('gezginK',26.2,3,-90,0,-4.5),
     ('gezgin',-2.4,2.6,-90,5,-4.5),('gezginK',.6,2.9,-95,0,-4.5),('gezgin2',-4.2,6.9,-90,5,-4.5),('gezginE',-7.6,9.4,85,5,-4.5),
     ('gezgin',-9.6,-4.6,-95,5,1.28),('gezginK',-3.6,1.6,-90,5,1.28),('gezginE',3.2,9.4,180,0,1.28),('gezgin2',9,-2.6,-90,5,1.28),('gezgin',-7,2.6,120,5,1.28),
     ('gezginK',5.6,9.2,-90,5,7.13),('gezgin',3.2,8.6,-60,0,7.13),('gezgin2',5,-3.2,170,5,7.13),('gezginE',3,-5.4,85,5,7.13),('gezginK',8.4,2.9,-90,5,7.13),('gezgin',-8.6,4,90,5,7.13),
     ('gezgin',-.7,2,180,5,13.0),('gezginK',-7,-6.6,88,0,13.0),('gezgin2',-3,-8.2,-90,5,13.0),('gezginE',14.3,6,0,5,13.0),('gezgin',14.6,7.2,10,0,17.4),('gezginK',-11.8,6,180,5,17.4),('gezginE',-11.6,7,175,0,17.4)]
    Y['duran']=[d for d in Y['duran'] if len(d)<6]+[[t,S(u,v),round(MA+b,1),d,None if h is None else ky(h),1] for t,u,v,b,d,h in DR]
    y0=29.0;IC=lambda L:{'n':[S(*q[:2]) for q in L],'h':[None if q[2] is None else ky(q[2]) for q in L],**({'b':[q[3] if len(q)>3 else None for q in L]} if any(len(q)>3 for q in L) else {})}  # [u,v,kot, iki yana açılma]
    Y['yollar']=[{**IC([(104,60,None),(103,34,None),(101,20,None),(96.9,19,RB),(32,18.9,-4.5),(24.6,19,-4.5,.45),(23,19,-4.5,.2),(21.3,19.02,-4.5,.2),(20.3,19.75,-4.5,.3),(18.6,19.6,-4.5,.6),(14,18.1,-4.5,.9),(11,17.3,-4.5,.9),(-1,17.2,-4.5,.9),(-6,18.1,-4.5,1.1),(-10,18.1,-4.5,1.1),(-16.6,17,-4.5,1.1),(-16.7,2,-4.5,1.1),(-16.6,-12,-4.5,1.1)]),'w':3.4,'kisi':['gezgin','gezginK','gezgin2','gezginE','gezgin','gezginK','gezgin2'],'muze':1},
      {**IC([(17,17.6,-4.5),(16.3,6,-4.5),(16.3,-6,-4.5),(16.4,-16.3,-4.5),(9,-17.2,-4.5),(1,-16.8,-4.5),(-12,-16.8,-4.5)]),'w':1.6,'kisi':['gezginK','gezgin','gezginE'],'muze':1},
      {**IC([(14.4,-11,1.28),(14.4,14.4,1.28),(13.4,14.5,1.28),(-13.4,14.5,3.23),(-14.5,14.3,3.23),(-14.5,13.4,3.23),(-14.5,-13.4,5.18),(-14.4,-14.5,5.18),(-13.4,-14.5,5.18),(13.4,-14.5,7.13),(14.4,-14.3,7.13),(14.4,10,7.13)]),'w':1.0,'kisi':['gezgin2','gezginK','gezgin'],'muze':1},
      {**IC([(107,8,None),(106.4,40,None),(105,80,None),(104,104,None)]),'w':3.0,'kisi':['gezgin','gezginK','gezginE','gezgin2'],'muze':1}]
    yaz('evreler.json',E,1)
    print('muze kaydi',len(YENI),'toplam',len(V['yapilar']))
