# Troya II'nin evre, zemin, kaynak ve tartisma girdileri (tekrar calistirilabilir)
import json,os
K=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/veri/'
al=lambda a:json.load(open(K+a,encoding='utf-8'));yaz=lambda a,v:json.dump(v,open(K+a,'w',encoding='utf-8'),ensure_ascii=False,indent=1)
E=al('evreler.json');e2=next(e for e in E['evreler'] if e['id']=='II')
SUR=lambda o,L:[f'II.{o}sur.{a}' for a in L]
YD=[[9322,664],[9327,655]]
q=lambda *L:[[9000+a,10000+b] for a,b in L]
ALAN=q((-8,424),(14,415),(82,395),(180,392),(252,407),(326,436),(372,465),(405,488),(436,527),(445,572),(436,629),(406,692),(393,713),(361,724),(222,731),(187,737),(146,737),(140,717),(139,654),(135,588),(110,528),(59,476),(22,449))
e2.pop('taslak',None);e2['durak']=-2358
e2['alt']={'tr':'Megaronlar ve hazineler','en':'Megara and treasure'}
e2['cevre']={'kale':SUR('',['guney','dogu','kuzey','kuzeybati','bati']),'basla':-2392,'yasam_bas':-2386,'yasam_son':-2351.2,'alan':ALAN,'gecis':8,
 'yasam':{'yaya':[8,14,24],'esek':[],'nobet':[[q((319.0,667.2))[0],q((324,650))[0]],[q((327.6,672.4))[0],q((332,656))[0]],[q((247.0,694.4))[0],q((238,676))[0]],[q((401.4,476.0))[0],q((412,462))[0]]],'sohbet':16,'sohbet_ic':15,'bicen':6,'suru':8,'suru_yakin':150,'domuz':4,'geyik':6,'kopek':5,'at':[],'duman':[.5,.06],
  'ic_hayvan':[['kopek',q((294.0,711.0))[0]],['koyun',q((331.0,712.6))[0]],['koyun',q((332.4,711.0))[0]],['keci',q((333.4,713.2))[0]],['okuz',q((243.6,741.6))[0]],['kopek',q((318.6,700.0))[0]],['keci',q((273.0,663.0))[0]],['domuz',q((262.4,657.6))[0]],['domuz',q((264.0,656.4))[0]]]}}
e2['bicim']={'blok':{'h':[.07,.17],'l':[.16,.52],'kaba':1,'iri':.02},'tas':[.28,.5],'kerpic':1,'siva':['SIVA','SIVATAS','SIVA','KERPIC','SIVA'],'sur':['SIVA'],'ev':.6,'korkuluk':0,'kanat':'ic','tahmin':1.55}
yas=lambda **a:{'yaya':[6,10,18],'esek':[],'sohbet':12,'sohbet_ic':9,'bicen':5,'suru':6,'suru_yakin':150,'domuz':3,'geyik':6,'kopek':4,'at':[],'duman':[.5,.06],**a}
E['altevreler']=[
 {'id':'IIa','ust':'II','bas':-2500,'son':-2460,'durak':-2468,'ad':{'tr':'Troya IIa','en':'Troy IIa'},'alt':{'tr':'İlk büyük kale','en':'The first great citadel'},'son_neden':{'tr':'Yangın. Sur, iki kapı ve “IIa sarayı” yandı. Kimin çıkardığı bilinmiyor.','en':'Fire. The wall, both gates and the “IIa palace” burned. Nobody knows who started it.'},'son_k':'unlusoy2010','son_y':'s. 131, 149','son_tur':'yangin',
  'cevre':{'kale':SUR('a.',['guney','dogu1','dogu2','kuzeydogu','kuzey1','kuzey2','bati']),'basla':-2498,'yasam_bas':-2484,'yasam_son':-2461.6,'alan':ALAN,'gecis':8,'yasam':yas(nobet=[[q((300.6,669.0))[0],q((299,650))[0]],[q((293.4,667.6))[0],q((295,650))[0]]])}},
 {'id':'IIb','ust':'II','bas':-2460,'son':-2392,'durak':-2411,'ad':{'tr':'Troya IIb','en':'Troy IIb'},'alt':{'tr':'Yangından sonra genişleyen kale','en':'The citadel enlarged after the fire'},'son_neden':{'tr':'Kale son kez büyütüldü: eski sur söküldü, yeni kapılar ve büyük megaronlar yapıldı.','en':'The citadel was enlarged one last time: the old wall was taken down, and new gates and the great megara were built.'},'son_k':'unlusoy2010','son_y':'s. 133–136, 163','son_tur':'yenileme',
  'cevre':{'kale':SUR('b.',['guney','dogu','kuzey','kuzeybati','bati']),'basla':-2458,'yasam_bas':-2448,'yasam_son':-2396,'alan':ALAN,'gecis':8,'yasam':yas(nobet=[[q((303.0,663.0))[0],q((299,650))[0]],[q((319.0,667.2))[0],q((324,650))[0]]])}}]
ol=[o for o in E['olaylar'] if not (-2500<o['yil']<-2351)];E['olaylar']=sorted(ol+[{'yil':-2480,'tur':'yangin','sure':1.5},{'yil':-2460,'tur':'yangin','sure':2.5},{'yil':-2440,'tur':'yangin','sure':2},{'yil':-2424,'tur':'yangin','sure':1.5},{'yil':-2405,'tur':'yangin','sure':1.5}],key=lambda o:o['yil'])
yaz('evreler.json',E)
# ---------------------------------------------------------------- zemin
Z=al('zemin.json');S=Z['yuzeyler'];n=lambda t,*L:[[9000+a,10000+b,c,t] for a,b,c in L]
S['IIa']={'yil':-2480,'taban':'dogal','duzle':'IIa','n':
 n('plan',(300,728,29.65),(312,727,29.5),(322,728,29.3),(306,718,29.65),(277,727,29.7),(268,718,29.6),(262,728,29.5),(272,735,29.4),(283,734,29.6),(297,738,29.1),(311,739,28.3),(309,749,26.95))+
 n('tahmin',(256,732,29.3),(288,742,28.6),(305,739,28.6),(318,742,27.9),(316,752,26.7),(302,752,27.1),(290,752,27.3),(276,752,27.4),(264,748,27.8),(258,745,28.2),(246,741,28.4),(244,728,29.0),(246,718,29.3),(250,710,29.2),(258,704,29.5),(270,700,29.5),(282,697,29.5),(289,700,29.55),(285,706,29.6),(305,694,29.4),(312,700,29.45),(325,708,29.4),(331,718,29.2),(318,712,29.5),(328,728,28.9),(327,738,28.3),(328,745,27.6))+
 n('plan',(240,692,23.1),(229,692,22.9),(226,703,22.3),(231,716,22.3))+
 n('tahmin',(251,691,24.7),(264,684,25.4),(278,681,25.6),(288,676,25.3),(297,664,25.0),(297,655,24.9),(308,678,25.8),(320,688,26.5),(333,696,27.2),(342,708,27.5),(346,722,26.3),(345,735,24.8),(343,745,23.2),(331,757,21.2),(318,764,19.9),(297,772,18.7),(271,770.5,18.7),(254,765,19.9),(245,757,21.4),(233,738,21.6),(230,728,21.9))}
S['IIb']={'yil':-2425,'taban':'dogal','duzle':'IIb','n':
 n('plan',(300,728,30.2),(277,727,30.1),(283,734,30.15),(288,742,29.85),(297,738,29.85),(305,739,29.5),(311,739,29.35),(309,749,29.05),(302,752,29.1),(246,718,29.8),(250,710,29.8),(244,728,29.75))+
 n('tahmin',(312,727,30.1),(306,718,30.15),(268,718,30.0),(262,728,30.0),(254,734,29.8),(316,752,28.9),(290,752,29.3),(276,752,29.2),(262,746,29.3),(246,741,29.2),(258,700,29.8),(270,695,29.8),(281,691,29.8),(285,703,29.85),(305,694,29.95),(314,700,30.0),(326,708,29.95),(335,716,29.8),(333,725,29.7),(322,735,29.6),(327,742,29.2))+
 n('plan',(240,690,23.1),(229,692,22.8),(226,703,22.3),(231,713,22.4),(225,717,22.2),(221,730,22.1))+
 n('tahmin',(252,681,24.9),(262,677,25.3),(276,675,25.4),(284,668,25.2),(291,657,24.8),(298,658,24.8),(309,661,25.2),(312,671,26.8),(321,664,27.9),(327,655,27.1),(333,674,27.9),(345,690,28.0),(352,705,27.9),(350,722,26.5),(345,735,24.8),(335,750,22.5),(318,764,20.1),(297,772,18.8),(271,771,18.8),(253,766,19.9),(244,758,21.4),(232,740,21.8))}
S['II']={'yil':-2365,'taban':'dogal','duzle':'II','n':
 n('plan',(276,727,30.28),(268,716,30.28),(287,731,30.28),(283,740,30.2),(296,738,30.15),(308,740,30.15),(290,705,30.32),(300,715,30.3),(312,725,30.3),(262,703,30.2),(270,694,30.25),(297,697,30.4),(310,703,30.45),(313,696,30.42),(246,731,30.12),(252,717,30.15),(250,705,30.1),(244,722,30.15))+
 n('tahmin',(283,694,30.32),(322,710,30.38),(330,700,30.38),(336,715,30.28),(334,726,30.15),(322,736,30.1),(327,745,29.95),(312,752,29.75),(300,757,29.65),(284,757,29.6),(268,754,29.65),(258,748,29.7),(250,738,29.95),(246,741,29.85),(258.5,702,30.0),(251,694,29.8),(312,692,30.42),(316,684,30.38),(321.5,672,30.2),(322.3,671.5,30.42),(323.4,669.3,29.9))+
 n('plan',(238,673,24.5),(270,664.5,26.38),(276,667,26.4),(268,657,25.7),(280,660,25.9),(270,672.5,26.8),(236,697,26.3),(229,724,28.7))+
 n('tahmin',(324,664,27.9),(328,655,26.9),(233,666,24.0),(256,679,26.7),(263,676,26.8),(285,666,26.5),(290,658,26.2),(300,660,26.5),(308,662,26.9),(313,668,28.3),(318,664,27.6),(231,690,24.4),(233,706,26.4),(234,715,28.2),(226,728.5,27.6),(221,722,25.0),(222,710,23.9),(221,700,23.5),(224,734,25.0),(233,740,25.2),(333,676,29.4),(345,692,29.5),(352,706,29.4),(351,722,28.6),(347,736,27.0),(338,748,25.0),(325,761,22.7),(310,768.5,21.5),(296,772,20.7),(271,770,20.7),(255,765,21.7),(246,757,23.1),(213,734,20.75),(206,729,20.1))}
yaz('zemin.json',Z)
# ---------------------------------------------------------------- kaynaklar
KJ=al('kaynaklar.json');L=KJ['kaynaklar']
L['unlusoy2010']={'kisa':'Ünlüsoy 2010','tam':'S. Ünlüsoy, Die Stratigraphie der Burg von Troia II. Doktora tezi, Eberhard Karls Universität Tübingen 2010. Band I: metin, Band II: planlar ve levhalar.','url':'http://hdl.handle.net/10900/46577','lisans':'açık erişim (Tübingen)','erisim':'Band I, s. 19–28, 57–178, 183–185, 213; Band II, Plan 4–13, Taf. 99–120. Dosyalar Internet Archive kopyasından okundu. İçinde aktarılan yayınlar (Easton 2002, Mansfeld 2001, Sazcı 2005, Jablonka 2001, Blegen vd. 1950) ayrıca okunmadı.','kisa_en':'Ünlüsoy 2010'}
L['blum2014']['erisim']='tarihlendirme bölümü (s. 787–790) ve s. 812'
GY=[{'evre':'II','ad':'Yapı II S','neden':'FO kapısının güneybatısındaki yanmış yapı. Dörpfeld onu Troya III’e, Blegen Troya II’nin sonuna verir; içinde ev eşyası çıkmadı.','k':'unlusoy2010','y':'s. 136–138'},
 {'evre':'II','ad':'Kuzeydoğudaki olası üçüncü kapı','neden':'Dörpfeld eğimli bir istinat duvarına bakarak burada bir rampa ile kapı olabileceğini yazar, ama kapının izini bulmadı. Sahnede yalnız duvar var.','k':'dorpfeld1902','y':'s. 59'}]
KJ['gosterilmeyen']=[g for g in KJ['gosterilmeyen'] if g['ad'] not in {x['ad'] for x in GY}]+GY
yaz('kaynaklar.json',KJ)
# ---------------------------------------------------------------- tartismalar
TJ=al('tartismalar.json');T=[t for t in TJ['tartismalar'] if t['id'] not in('ii_sonu','ii_kuzey')]
T=[{'id':'ii_sonu','soru':{'tr':'Troya II ne zaman bitti?','en':'When did Troy II end?'},'evre':['II'],'gorusler':[
  {'id':'erken','ad':{'tr':'MÖ 2350 dolaylarında','en':'Around 2350 BC'},'tr':'Blum ve arkadaşları dönemi MÖ 2500 ile 2350 arasına koyar. Sahnedeki takvim bu görüşü izliyor.','en':'Blum and colleagues place the period between 2500 and 2350 BC. The calendar in this scene follows them.','k':[['blum2014','s. 789']]},
  {'id':'gec','ad':{'tr':'MÖ 2300–2250 dolaylarında','en':'Around 2300–2250 BC'},'tr':'Ünlüsoy yanmış tahıllardan alınan ölçümlere dayanarak sonu elli ile yüz yıl daha geç sayar. Troya III’ün bitişini de 2200 dolaylarına indirir.','en':'Going by measurements on burnt grain, Ünlüsoy puts the end fifty to a hundred years later, and the end of Troy III around 2200.','k':[['unlusoy2010','s. 177–178, 213']]}],
  'sahne':{'tr':'Bütün kaynaklar sonun büyük bir yangın olduğunda birleşir. Alt bölümlerin yılları tahmindir.','en':'All sources agree that the end was a great fire. The years of the sub-phases are guesses.'}},
 {'id':'ii_kuzey','soru':{'tr':'Kuzeydeki sur nereden geçiyordu?','en':'Where did the north wall run?'},'evre':['II'],'gorusler':[
  {'id':'dorpfeld','ad':{'tr':'Yamacın dışında, 10 m kuzeyde','en':'Further out, 10 m to the north'},'tr':'Dörpfeld kuzeyde surun hiçbir parçasını bulamadı; kaybolan kısmı yamacın kenarından geçen kesik bir çizgiyle tamamladı.','en':'Dörpfeld found no piece of the wall on the north; he completed the lost part with a dashed line along the edge of the slope.','k':[['dorpfeld1902','s. 79; Levha IV']]},
  {'id':'easton','ad':{'tr':'10 m güneyde','en':'10 m to the south'},'tr':'Easton, Schliemann’ın söktüğü bir duvarı notlarından yeniden kurdu ve hattı 10 m güneye aldı: tepenin dik yamacı daha kuzeyine izin vermiyordu.','en':'Easton worked out from Schliemann’s notes a wall that had been dug away and moved the line 10 m south: the steep slope left no room further out.','k':[['unlusoy2010','s. 131']]}],
  'sahne':{'tr':'Sahnede Easton’ın hattı kullanıldı, çünkü gerçek yükseklik verisine o uyuyor.','en':'The scene uses Easton’s line, because it fits the real elevation data.'}}]+T
TJ['tartismalar']=T;yaz('tartismalar.json',TJ);print('evre, zemin, kaynak, tartisma tamam')
