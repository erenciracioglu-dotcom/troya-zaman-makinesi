# Zaman cizgisindeki anlar: oynatirken ve cubugu cekerken cikan kisa yazilar + oynatma hizinin yavasladigi araliklar.
# Son metinleri evre kayitlarindan (son_neden) gelir; burada yalniz baslik, yil araligi ve kesinlik eklenir. Yeni metinlerin her biri yaninda yazan sayfadan alinmistir.
# Ayrica yikim turu yanlis miras alan kayitlari duzeltir (evrenin sonundan cok once biten yapi evrenin sonuyla ayni nedenden bitmis sayilmaz).
import json,os
K=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','veri')+os.sep
E=json.load(open(K+'evreler.json',encoding='utf-8'));D=json.load(open(K+'yapilar.json',encoding='utf-8'));Y=D['yapilar'];KY=json.load(open(K+'kaynaklar.json',encoding='utf-8'))['kaynaklar']
EV={e['id']:e for e in E['evreler']};AL={e['id']:e for e in E['altevreler']}
T=lambda tr,en:{'tr':tr,'en':en}
A=[]
# evre ya da alt evre sonu: metin ve kaynak evreden
def son(id,y0,y1,g,bas,tart=None,s=None):
    e=EV.get(id) or AL[id];n=e['son_neden'];a={'id':'son.'+id,'yil':[y0,y1],'bas':bas,'tr':n['tr'],'en':n['en'],'g':g}
    if e.get('son_k'):a['k']=e['son_k'];a['y']=e['son_y']
    if tart:a['tart']=tart
    if s:a['s']=s
    A.append(a)
def an(id,y0,y1,g,bas,metin,k=None,y=None,tart=None,s=None):
    a={'id':id,'yil':[y0,y1],'bas':bas,**metin,'g':g}
    if k:a['k']=k;a['y']=y
    if tart:a['tart']=tart
    if s:a['s']=s
    A.append(a)
# g: KANITLI (kazida goruldu), TARTISMALI, BILINMIYOR (nedeni), ANLATI (eski yazarlar), KAYIT (kazi kayitlari)
an('ilk',-2921,-2880,'KANITLI',T('İlk duvar','The first wall'),T('Körfezin kıyısındaki alçak sırta birkaç ev ve onları saran taş bir duvar yapıldı. Kim olduklarını, hangi dili konuştuklarını bilmiyoruz.','On a low ridge above the bay people built a few houses and a stone wall around them. We do not know who they were or what language they spoke.'),'dorpfeld1902','s. 43–47; Kayan 2014, s. 717')
son('Ib',-2793,-2772,'KANITLI',T('Yerleşme büyüyor','The settlement grows'))
son('Ij',-2560.8,-2555,'KANITLI',T('Ambar yanıyor','The granary burns'),s=5)
son('Im',-2532.8,-2528,'KANITLI',T('Büyük salon yanıyor','The great hall burns'))
son('I',-2506,-2497,'BILINMIYOR',T('Yangınsız bir son','An end without a fire'),'i_gecis')
son('IIa',-2462.7,-2456.5,'KANITLI',T('İlk kale yanıyor','The first citadel burns'),s=5.5)
son('IIb',-2405,-2389,'KANITLI',T('Kale son kez büyüyor','The citadel grows one last time'))
an('hazine',-2357,-2353.2,'KANITLI',T('Surun dibinde altın','Gold beside the wall'),T('Schliemann bunları 1873’te bulup “Priamos’un hazinesi” dedi. Oysa Homeros’un anlattığı çağdan bin yıl eskiler.','Schliemann found these in 1873 and called them “Priam’s treasure”. In fact they are a thousand years older than the age Homer describes.'),'unlusoy2010','s. 28')
son('II',-2352.7,-2346,'KANITLI',T('Büyük yangın','The great fire'),'ii_sonu',8.5)
son('III',-2205,-2196,'TARTISMALI',T('Nasıl bitti, bilmiyoruz','How it ended, we do not know'),'iii_son')
son('IV',-1970,-1952,'KANITLI',T('Yeni bir düzen','A new layout'))
son('V',-1759,-1741,'BILINMIYOR',T('Sessiz bir geçiş','A quiet change'))
son('VIe',-1502,-1448,'KANITLI',T('Büyük surlar yükseliyor','The great walls go up'))
son('VI',-1300.8,-1287,'TARTISMALI',T('Deprem mi, savaş mı?','Earthquake or war?'),'vi_sonu',9)
an('viia_kalabalik',-1286.5,-1272,'KANITLI',T('Herkes surların içine','Everyone inside the walls'),T('Yıkılan surlar yamandı, aralarına küçük evler sıkıştı. Erzak, ağzına kadar toprağa gömülen küplerde saklandı.','The broken walls were patched and small houses crowded in between them. Food was kept in jars sunk to their rims in the floors.'),'dorpfeld1902','s. 182–187, 192; Fig. 70')
son('VIIa',-1182.8,-1175,'TARTISMALI',T('Troya Savaşı mı?','The Trojan War?'),'viia_sonu',11)
an('viib_gelen',-1123,-1104,'TARTISMALI',T('Yeni gelenler mi?','Newcomers?'),T('Evlerin dibine dik taşlar konuyor, çanaklar çarksız, elde yapılıyor. Balkanlardakilere benziyorlar; Rose onları Trakyalı yerleşimcilere bağlar.','Upright stones stand along the feet of the houses and pots are made by hand, without a wheel. They resemble those of the Balkans; Rose connects them with settlers from Thrace.'),'pavuk2014','s. 877; Rose 2014k, s. 49','viib_gelenler')
son('VIIb',-1056,-1046,'TARTISMALI',T('Boşalan evler çöküyor','The emptied houses fall in'),'viib_sonu')
an('cember',-714,-695,'KANITLI',T('Kahramanlara şölen','Feasts for the heroes'),T('Yeni gelen Yunanlar yedi yüzyıllık surun dibine 28 taş çember döşedi. Üstlerinde ateş yakıp yiyip içtiler.','The Greek newcomers laid 28 stone circles at the foot of a wall seven centuries old. On them they lit fires, ate and drank.'),'rose2014k','s. 50–51; Fig. 2.4')
son('VIIIg',-655.8,-646,'TARTISMALI',T('Deprem mi, saldırı mı?','Earthquake or attack?'),'viii_650')
son('VIIIa',-504,-496.5,'TARTISMALI',T('Tapınak çöküyor','The temple falls'))
an('xerxes',-481,-479,'ANLATI',T('Xerxes','Xerxes'),T('Pers kralı Yunanistan’a giderken yolundan saptı, tepeye çıktı ve Athena’ya bin sığır kurban etti.','On his way to Greece the Persian king turned off the road, climbed the hill and sacrificed a thousand cattle to Athena.'),'dorpfeld1902','s. 575 (Herodotos 7.43)')
an('alexandros',-335,-333,'ANLATI',T('Alexandros','Alexander'),T('Asya’ya ayak basınca buraya çıktı. Kendi kalkanını Athena’ya bıraktı, tapınakta duran eski kalkanların en sağlamını aldı.','As soon as he landed in Asia he came up here. He left his own shield to Athena and took the strongest of the old shields kept in the temple.'),'dorpfeld1902','s. 576–577')
son('VIIIk',-263,-225,'KANITLI',T('Tepenin başı kesiliyor','The top of the hill is cut away'),'viii_revak')
son('VIII',-86.6,-80,'KANITLI',T('Fimbria','Fimbria'),'ix_yikim',10)
an('caesar',-49,-47,'ANLATI',T('Caesar yıkıntıların arasında','Caesar among the ruins'),T('Pompeius’un peşindeyken kente uğradı. Fimbria’nın yaktığı yerler hâlâ duruyordu. Soyunu Troyalı Aineias’a bağlıyordu; kente toprak ve bağışıklık verdi.','He stopped here while pursuing Pompey. What Fimbria had burned was still lying there. He traced his family back to Aeneas of Troy, and gave the city land and exemptions.'),'dorpfeld1902','s. 589')
son('IXy',-27,-13,'KANITLI',T('Augustus','Augustus'),'ix_augustus')
an('nero',52,55,'ANLATI',T('Romalıların ata toprağı','The Romans’ ancestral land'),T('On altı yaşındaki Nero, Roma senatosunda Troyalılar için konuştu. İmparator Claudius kenti her türlü yükümlülükten bağışladı.','Sixteen-year-old Nero spoke for the Trojans in the Roman senate. The emperor Claudius freed the city from every obligation.'),'dorpfeld1902','s. 591')
an('hadrianus',122.8,126,'ANLATI',T('Hadrianus','Hadrian'),T('Yolculuk eden imparator buraya da uğradı ve kahraman Aias’ın mezarını onarttı. Küçük tiyatronun da ondan sonra yenilendiği yazılıyor.','The travelling emperor came here too and had the tomb of the hero Ajax repaired. The small theatre is said to have been renewed after his visit.'),'dorpfeld1902','s. 591; Zöldföldi 2011')
an('caracalla',213,216,'ANLATI',T('Caracalla','Caracalla'),T('Akhilleus’a özenen imparator, ordusuyla kahramanın mezarı çevresinde silahlı koşular yaptı ve kente onun dev bir tunç heykelini diktirdi.','Imitating Achilles, the emperor ran in arms with his army around the hero’s tomb and set up a great bronze statue of him in the city.'),'dorpfeld1902','s. 592; Schliemann 1881, s. 178–179')
an('gotlar',266.3,270,'ANLATI',T('Gotlar','The Goths'),T('Bir Got akını kenti yağmaladı. Nerelerin yandığını bilmiyoruz; sahnedeki yangınların yeri hayalidir.','A Gothic raid plundered the city. We do not know what burned; the places of the fires in the scene are imagined.'),'dorpfeld1902','s. 592 (Iordanes)')
an('julianus',354,357,'ANLATI',T('Sunaklar hâlâ yanıyor','The altars are still burning'),T('Sonradan imparator olan Julianus kenti gezdi. Hristiyan piskopos ona yağ sürülmüş Hektor heykelini ve hâlâ yanan sunakları gösterdi.','Julian, later emperor, toured the city. The Christian bishop showed him the statue of Hector, freshly anointed, and altars still burning.'),'dorpfeld1902','s. 592–593')
son('IX',495.5,505,'KANITLI',T('Son deprem','The last earthquake'),s=9)
an('bos',640,1500,'ANLATI',T('Unutulan tepe','The forgotten hill'),T('Kentin adı yüzyıllarca yalnız piskopos listelerinde geçti. 1306’dan sonra tepe ıssız kaldı, toprak kalıntıları örttü.','For centuries the city’s name appears only in lists of bishops. After 1306 the hill was deserted and earth covered the ruins.'),'dorpfeld1902','s. 593',s=7)
an('ilkkazma',1869.6,1871.2,'KAYIT',T('Nisan 1870: ilk kazma','April 1870: the first spade'),T('Schliemann kazmaya başladı, tarlanın sahipleriyle çekişince durdu. Ekim 1871’de izinle geri döndü.','Schliemann began to dig, then stopped after a quarrel with the owners of the field. In October 1871 he came back with a permit.'),'dorpfeld1902','s. 2')
an('yarma',1871.3,1873.8,'KAYIT',T('Troya’yı ararken','Searching for Troy'),T('Homeros’un kentini en dipte sanıyordu. Tepeyi kuzeyden güneye yardı, yoluna çıkan duvarları ölçülmeden söktürdü.','He believed Homer’s city lay at the very bottom. He cut the hill from north to south and had the walls in his way torn out unmeasured.'),'dorpfeld1902','s. 2–6; Fig. 1–2')
an('mimar',1881.6,1883.4,'KAYIT',T('Mimar geliyor','The architect arrives'),T('1882’de Wilhelm Dörpfeld kazıya katıldı. Üst üste duran kentler ilk kez düzgün biçimde ayrılmaya başladı.','In 1882 Wilhelm Dörpfeld joined the dig. For the first time the cities lying on top of one another began to be told apart properly.'),'dorpfeld1902','s. 11–13')
an('vi_bulundu',1892.4,1894.8,'KAYIT',T('Homeros çağının surları','The walls of Homer’s age'),T('Schliemann ölmüştü. Dörpfeld tepenin kenarını kazdı ve büyük surları buldu: Homeros’un çağına denk gelen kale en dipte değil, çok daha yukarıdaydı.','Schliemann had died. Dörpfeld dug the edge of the hill and found the great walls: the citadel of Homer’s age lay not at the bottom but far higher up.'),'dorpfeld1902','s. 17–23; Levha V, VIII')
an('blegen',1931.6,1938.6,'KAYIT',T('Blegen’in yedi yılı','Blegen’s seven years'),T('Cincinnati Üniversitesi’nden Carl Blegen’in ekibi 1932–1938 arasında kazdı ve dokuz kenti pek çok alt evreye ayırdı.','From 1932 to 1938 Carl Blegen’s team from the University of Cincinnati dug here and divided the nine cities into many sub-phases.'),'thumm2014','s. 104, 122–129')
an('korfmann',1987.5,2004,'KAYIT',T('Tepenin dışı','Beyond the hill'),T('1988’de Manfred Korfmann kazıları yeniden başlattı. Hendekle çevrili geniş bir aşağı şehir gördü; büyüklüğü bugün de tartışılıyor.','In 1988 Manfred Korfmann reopened the excavations. He saw a wide lower city ringed by a ditch; its size is still debated.'),'jablonka2014a','s. 158; Jablonka ve Rose 2004, s. 620','asagi_sehir')
A.sort(key=lambda a:a['yil'][0]);
for a in A:
    assert a['g'] in('KANITLI','TARTISMALI','BILINMIYOR','ANLATI','KAYIT'),a['id']
    if a.get('k'):assert a['k'] in KY,(a['id'],a['k'])
    for q in('tr','en'):assert len(a[q])<330,(a['id'],q,len(a[q]))
for a,b in zip(A,A[1:]):assert a['yil'][1]<=b['yil'][0],(a['id'],b['id'])
E['anlar']=A
# --- yikim turu: alt evrenin sonu ya da duzeltilen neden. Yalniz evrenin kendi sonundan uzak bitenler
ANA=[e['son'] for e in E['evreler']];SON={e['id']:e.get('son_tur') for e in E['evreler']};n=0
for e in Y:
    z=e['zaman'].get('son')
    if not z or e.get('son_tur') or e['evre'] not in('VI','VIII','IX') or e['tur']=='hendek':continue
    if any(abs(z[0]-s)<=6 or z[0]<=s<=z[1] for s in ANA if s!=2027):
        if e['evre']=='VIII' and z[0]>0:e['son_tur']='deprem';n+=1
        continue
    a=[q for q in E['altevreler'] if q['ust']==e['evre'] and abs(q['son']-z[0])<=8];e['son_tur']=a[0]['son_tur'] if a and a[0]['son_tur'] in('deprem_tartismali','deprem','yangin') else 'yeniden_kurulus';n+=1
# --- yasam, yikim baslarken biter: yanan kentte gezinen kimse kalmaz
for e in E['evreler']+E['altevreler']:
    if e.get('son_tur') not in('yangin','savas','deprem','deprem_tartismali') or not e.get('cevre'):continue
    ust=e.get('ust',e['id']);z=sorted(q['zaman']['son'][0] for q in Y if q['evre']==ust and q['zaman'].get('son') and e['son']-9<=q['zaman']['son'][0]<=e['son']+1 and q['tur']!='hendek')
    if len(z)>=3 and isinstance(e['cevre'],dict) and e['cevre'].get('yasam'):e['cevre']['yasam_son']=round(z[len(z)//4]+.1,2)
json.dump(E,open(K+'evreler.json','w',encoding='utf-8'),ensure_ascii=False,indent=1);json.dump(D,open(K+'yapilar.json','w',encoding='utf-8'),ensure_ascii=False,indent=0)
print(len(A),'an,',n,'yikim turu')
