# Olcu testinin (test/olcu.mjs) ortaya cikardigi veri hatalarini duzeltir. Tekrar calistirmak zararsizdir.
import json,math,os
P=os.path.dirname(os.path.abspath(__file__))+'/../veri/yapilar.json';V=json.load(open(P,encoding='utf-8'));E={e['id']:e for e in V['yapilar']}
if V.get('olcu_duzeltme',0)<1:
    # VI B: 11,85 m yapinin degil SALONUN ic genisligi (Dorpfeld 1902 s. 154). Ara duvarin iki ucu bu genisligi zaten veriyor; yan duvarlar ona gore yerlesti.
    e=E['VI.B'];w={d['ad']:d for d in e['duvarlar']};a,b=w['güney']['a'],w['güney']['b'];L=math.hypot(b[0]-a[0],b[1]-a[1]);u=((b[0]-a[0])/L,(b[1]-a[1])/L);n=(u[1],-u[0])
    yer=lambda s,c:[round(a[0]+u[0]*s+n[0]*c,2),round(a[1]+u[1]*s+n[1]*c,2)];s0,s1=1.09,24.35;g0,g1,k0,k1=yer(0,-.51),yer(L,-.51),yer(s0,-13.84),yer(s1,-13.84)
    w['güney']['a'],w['güney']['b']=g0,g1;w['kuzey']['a'],w['kuzey']['b']=k0,k1;w['doğu']['a'],w['doğu']['b']=k1,g1;e['cati']=[k0,k1,g1,g0]
    o=e['olcu'].pop('genislik');o['n']='salonun iç genişliği';e['olcu']['salon_genislik']=o;e['olcu']['salon_uzunluk'].update({'y':'s. 154','n':'VI A’nın oranından hesaplanmış'})
    e['parca']['tas']['tr']='Yalnız temelleri kaldı. Temel duvarları 2,10 m kalın, salon 11,85 m geniş. Uzunluğu VI A’nın oranından hesaplandı.';e['parca']['tas']['en']='Only the foundations remain: walls 2.10 m thick, hall 11.85 m wide. Its length is worked out from the proportions of VI A.'
    # II A: yan duvar 20 m'den uzun korunmus, arka duvarin yeri bilinmiyor (s. 85)
    e=E['II.A'];e['olcu']['salon_uzunluk'].update({'en_az':True,'g':'KANITLI','n':'yan duvar 20 m’den uzun korunmuş; arka duvarın yeri bilinmiyor'});[d.update({'g':'ÇIKARIM'}) for d in e['duvarlar'] if d['ad']=='kuzey']
    for i,k in(('VI.G','salon_genislik'),('VI.G','salon_uzunluk'),('VI.kule.h','genislik'),('VI.asagi.bati1','alan')):E[i]['olcu'][k]['en_az']=True
    E['II.kapi.FO']['olcu']['genislik']['d2']=7.6;E['VI.QP']['olcu']['uzunluk']['n']='tek iç mekân; güney ucu kayıp';E['VI.QP']['olcu']['genislik']['n']='tek iç mekân'
    E['VI.kule.g']['olcu']['genislik']['n']='yaklaşık, taş altyapının dibinde'
    # VIIa teras evi: oda 9 x 6 m (Rose 2014 s. 47); duvarlar odaya gore yeniden cizildi
    e=E['VIIa.teras'];d={q['ad']:q for q in e['duvarlar']};a,b=d['1']['a'],d['1']['b'];L=math.hypot(b[0]-a[0],b[1]-a[1]);u=((b[0]-a[0])/L,(b[1]-a[1])/L);n=(u[1],-u[0]);yr=lambda s,c:[round(a[0]+u[0]*s+n[0]*c,2),round(a[1]+u[1]*s+n[1]*c,2)];G=6.8;A=9.75
    q=[yr(0,0),yr(L,0),yr(L,G),yr(0,G)];d['2'].update({'a':q[1],'b':q[2]});d['3'].update({'a':q[2],'b':q[3]});d['4'].update({'a':q[3],'b':q[0]});d['ara'].update({'a':yr(A,0),'b':yr(A,G)});e['cati']=q
    # kapi yollarinin dosemesi: yol kotu veriden (s. 130 ve 133)
    E['VI.doseme.T']['profil']={'w':4.2,'n':[[9333.6,10634.6,31.15],[9334.2,10631.0,30.72],[9335.6,10626.0,29.90],[9337.0,10618.0,28.60],[9338.1,10613.4,28.15],[9339.2,10606,28.35],[9340.0,10598,28.70]],'k':'dorpfeld1902','y':'s. 133','g':'KANITLI'}
    E['VI.doseme.S']['profil']={'w':3.6,'n':[[9383.8,10703.4,31.10],[9386.2,10700.0,30.62],[9387.9,10697.2,30.60],[9389.0,10694.2,30.60],[9390.0,10691.2,30.55],[9390.8,10687.5,30.05],[9391.1,10683.5,29.50],[9391.3,10679.0,29.25]],'k':'dorpfeld1902','y':'s. 130','g':'KANITLI'}
    V['olcu_duzeltme']=1;json.dump(V,open(P,'w',encoding='utf-8'),ensure_ascii=False,indent=1);print('duzeltildi')
if V.get('olcu_duzeltme')==1:
    # II C: on hol 4,30, arka hol 2,37 m (s. 83): yan duvar uclari kapi duvarinin yuzunden bu kadar uzar
    e=E['II.C'];x=[d for d in e['duvarlar'] if d['ad']=='kapı duvarı'][0];a,b=x['a'],x['b'];L=math.hypot(b[0]-a[0],b[1]-a[1]);u=((b[0]-a[0])/L,(b[1]-a[1])/L);c=lambda p:(p[0]-a[0])*u[1]-(p[1]-a[1])*u[0]
    for d in e['duvarlar']:
        if d is x: continue
        p,q=d['a'],d['b'];cp,cq=c(p),c(q);f=lambda h:[round(p[0]+(q[0]-p[0])*(h-cp)/(cq-cp),2),round(p[1]+(q[1]-p[1])*(h-cp)/(cq-cp),2)];d['a'],d['b']=f(4.30+x['k']/2),f(-2.37-x['k']/2)
    w={d['ad']:d for d in e['duvarlar']};e['cati']=[w['batı']['a'],w['batı']['b'],w['doğu']['b'],w['doğu']['a']]
    E['VI.kuyu.Bb']['olcu']['kenar'].update({'en_az':True,'y':'s. 145','n':'en dar yerinde; üstte biraz daha geniş'});E['VI.kuyu.Bb']['olcu']['derinlik'].update({'y':'s. 145','n':'kule zemininin yaklaşık 10 m altı; 7,50 m’si kayaya oyulu'})
    # VI U: esik kotu 29,75 (s. 137); disaridaki yokus tahmin
    E['VI.kapi.U']['profil']={'w':4.0,'n':[[9226.5,10663.6,30.35],[9221.8,10666.6,29.95],[9218.9,10667.6,29.72],[9215.5,10666.9,29.20],[9212.0,10666.2,28.55],[9204.0,10670.6,27.10],[9196.0,10675.9,25.80],[9184.0,10677.6,24.60]],'k':'dorpfeld1902','y':'s. 137','g':'ÇIKARIM','not':'eşik 29,75 m; surun dışındaki yokuş tahmin'}
    V['olcu_duzeltme']=2;json.dump(V,open(P,'w',encoding='utf-8'),ensure_ascii=False,indent=1);print('duzeltildi 2')
if V.get('olcu_duzeltme')==2:
    # guney kapisi: 1:6 egim (s. 133) + Levha V'te okunan kotlar (29,9 ve 28,9)
    E['VI.doseme.T']['profil']['n']=[[9333.6,10634.6,31.20],[9334.2,10631.0,30.75],[9335.6,10626.0,29.90],[9336.9,10620.0,28.95],[9337.5,10617.0,28.72],[9338.1,10613.0,28.72],[9339.2,10606,28.85],[9340.0,10598,29.0]];E['VI.doseme.T']['profil']['y']='s. 133; Levha V'
    V['olcu_duzeltme']=3;json.dump(V,open(P,'w',encoding='utf-8'),ensure_ascii=False,indent=1);print('duzeltildi 3')
if V.get('olcu_duzeltme')==3:
    # Troya VI atif denetimi (araclar/atif_denetle.py + sayfa sayfa okuma): sayfa numaralari, guven duzeyleri, eksik kalinti
    D='dorpfeld1902';JP='jablonkapernicka2009'
    def O(i,ad,**k):
        o=E[i]['olcu'].setdefault(ad,{'b':'m','k':D});o.update(k)
        if o.get('n') is None:o.pop('n',None)
    def Q(i,ad,**k):E[i]['parca'][ad].update(k)
    # --- surlar
    O('VI.sur.bati','kalinlik',y='s. 114',n='şevin üst ucunda ölçülmüş');O('VI.sur.bati','sev',y='s. 114');O('VI.sur.bati','korunan_ust',y='s. 113–115')
    i='VI.sur.guneybati';O(i,'kalinlik',y='s. 123',n='üstte');O(i,'sev',y='s. 121');O(i,'ust_kalinlik',g='ÇIKARIM',y='s. 117, 123',n='doğu surundaki gibi varsayıldı')
    O(i,'korunan_ust',d=0.0,g='ÇIKARIM',y='s. 123',n='üst duvar burada korunmadı');Q(i,'ust_alt',g='ÇIKARIM',y='s. 123',tr='Üst duvar burada korunmadı. Dörpfeld onu doğu surunu örnek alarak noktalı çizgiyle tamamlıyor.',en='The upper wall did not survive here. Dörpfeld restores it with dotted lines, after the example of the east wall.')
    i='VI.sur.guneydogu';O(i,'kalinlik',y='s. 117–118',n='4,60–5,00 m');O(i,'sev',y='s. 117–118');O(i,'ust_kalinlik',y='s. 117–118',n='1,80–2,00 m')
    O(i,'korunan_ust',g='ÇIKARIM',y='s. 117–118',n='yüksekliği yalnız K 5 karesi için verilir: 2 m’ye yakın');Q(i,'ust_alt',y='s. 117–118',tr='Üst duvarın ayakta kalan alt kısmı: tuğla biçimli küçük taşlardan. Doğu suru boyunca aynı yapı izlendi; burada ne kadar yüksek kaldığı yazılmıyor.',en='The surviving lower part of the upper wall, of small brick-shaped stones. The same build was traced along the whole east wall; how high it stands here is not recorded.')
    for i in('VI.sur.dogu','VI.sur.dogukuzey'):
        O(i,'kalinlik',y='s. 117',n='4,60–5,00 m');O(i,'sev',y='s. 117');O(i,'ust_kalinlik',y='s. 117',n='1,80–2,00 m');O(i,'korunan_ust',y='s. 117',n='“fast 2 m”: 2 m’ye yakın');Q(i,'ust_alt',y='s. 116–118')
    i='VI.sur.kuzeybati';E[i]['hat'].update({'k':JP,'y':'Abb. 20 (s. 18)','pm':1.0});O(i,'kalinlik',k=JP,y='Abb. 20 (s. 18)',n='plandan ölçüldü');O(i,'sev',g='ÇIKARIM',y='s. 114',n='batı surunun şevi alındı')
    Q(i,'alt',k=JP,y='Abb. 20 (s. 18); Dörpfeld 1902 s. 153–154',tr='Dörpfeld bu duvarı VI B evinin uzun kuzeybatı duvarı sanmıştı. 2009 planı onu kale surunun parçası olarak çiziyor.',en='Dörpfeld took this for the long north-west wall of house VI B. The 2009 plan draws it as part of the citadel wall.')
    i='VI.sur.kuzey';Q(i,'alt',y='s. 112, 115–116; Levha VIII',tr='Kuzey surundan tek taş bulunamadı. Dörpfeld, Strabon’a dayanarak taşların MÖ 6. yüzyılda başka bir kentin duvarı için götürüldüğünü düşünür. Yönü 2009 planındaki kesikli çizgiden, eğimi Dörpfeld’in kesitinden.',en='Not one stone of the north wall was found. Following Strabo, Dörpfeld thought the stones were carried off in the 6th century BC to wall another town. Line from the dashed course on the 2009 plan, slope from Dörpfeld’s section.')
    Q(i,'ust_alt',y='s. 115–116',tr='Kuzeyde surun hiçbir parçası korunmadı; üst duvar tahmin.',en='No part of the wall survives in the north; the upper wall is a guess.');O(i,'kalinlik',y='s. 117; Levha VIII',n='doğu surundaki gibi');O(i,'sev',y='Levha VIII');O(i,'korunan_ust',y='s. 115')
    # --- kuleler
    i='VI.kule.h';O(i,'genislik',y='s. 139');O(i,'cikma',y='s. 139',n='yaklaşık');O(i,'duvar_dogu',y='s. 140',n='yaklaşık');O(i,'duvar_yan',y='s. 140',n='yaklaşık');O(i,'sev',y='s. 140',n='0,07–0,08');O(i,'alt_kat',y='s. 141');O(i,'ust_kalinlik',y='s. 141');O(i,'korunan_ust',g='ÇIKARIM',y='s. 139, 141',n='üst kat duvarları bulundu; yüksekliği yazılmıyor')
    Q(i,'alt',y='s. 139–141; Levha V');Q(i,'ust_alt',y='s. 141–142; Fig. 50');Q(i,'ust',y='s. 142')
    i='VI.kule.i';q=E[i]['olcu'];q['oda_uzunluk']=q.pop('oda');q['oda_genislik']=q.pop('oda2');O(i,'oda_uzunluk',y='s. 133',n=None);O(i,'oda_genislik',y='s. 133',n='ortalama');O(i,'on_duvar',y='s. 134');O(i,'ust_kalinlik',d=2.2,y='s. 134',n='yan duvarlar 4,40 m’lik ön duvarın yarısı kadar');O(i,'sev',g='ÇIKARIM',y='s. 140',n='VI h kulesinin şevi alındı');O(i,'korunan_ust',d=0.0,y='s. 134',n='duvarlar 2 m’ye kadar ayakta; üstü tümüyle yıkık')
    Q(i,'alt',y='s. 133–134; Fig. 44; Levha V',tr='Güney kapısını koruyan kule. Kapıyla birlikte değil, sonradan yapıldı. Duvarları yalnız 2 m yüksekliğe kadar ayakta.',en='The tower guarding the South Gate. It was added after the gate itself. Its walls survive only to a height of 2 m.')
    Q(i,'ust_alt',g='ÇIKARIM',y='s. 134',tr='Kulenin üstü korunmadı; biçimi tahmin.',en='Nothing of the upper tower survives; its form is a guess.');Q(i,'ust',y='s. 134',tr='Dörpfeld kulenin üst yapısı hakkında bilgi olmadığını yazar. Biçimi VI h kulesinden alındı.',en='Dörpfeld writes that nothing is known of the upper part. Its form is borrowed from tower VI h.')
    i='VI.kule.g';O(i,'genislik',y='s. 147, 150');O(i,'cikma',y='s. 147');O(i,'alt_yukseklik',y='s. 147–148, Fig. 54',n='kuzey köşesinde 9 m’ye yakın; güney ucunda yalnız 2 m');O(i,'duvar',y='s. 143',n='doğu ve güney duvarı');O(i,'ust_kalinlik',y='s. 143',n='kuzey duvarı ortalama 3 m; doğu ve güney duvarları 4,50 m')
    O(i,'sev',d=.217,y='s. 148, Fig. 54',n='22 m kotunun üstünde: 6 m’de 1,30 m (kuzeydoğu yüzü)');O(i,'sev_alt',d=.314,b='m/m',g='KANITLI',y='s. 148, Fig. 54',n='altta 2,96 m’de 0,93 m; kuzeybatı yüzü daha dik');E[i]['kirik']=22.0
    O(i,'korunan_ust',g='ÇIKARIM',y='s. 149–150',n='birkaç sıra kerpiç; yüksekliği yazılmıyor');Q(i,'alt',y='s. 144–150; Fig. 54; Levha V');Q(i,'ust_alt',y='s. 147, 149–150',tr='Taş kaidenin üstünde birkaç sıra kerpiç yerinde kaldı.',en='A few courses of mudbrick survive on top of the stone base.')
    Q(i,'ust',y='s. 149',tr='Kerpiç kulenin ne kadar yükseldiği ve nasıl bittiği hiç bilinmiyor.',en='How high the mudbrick tower rose, and how it ended, is not known at all.')
    Q('VI.kuyu.Bb','tas',y='s. 144–147; Fig. 53')
    # --- kapilar
    i='VI.kapi.S';Q(i,'tas',y='s. 126–129; Fig. 40; Levha V');Q(i,'kanat',y='s. 128',tr='Kapının iki taş ayağı bulundu, ama nasıl kapandığına ve üstünün nasıl örtüldüğüne dair iz yok. Ahşap kanatlar tahmin.',en='The two stone piers of the door were found, but nothing shows how it was closed or roofed. The timber leaves are a guess.');O(i,'genislik',y='s. 128');O(i,'duvar',y='s. 128');O(i,'yukseklik',y='s. 128',n='bilinmiyor')
    i='VI.kapi.T';Q(i,'tas',y='s. 131–135, 138; Fig. 44; Levha V',tr='Dörpfeld’e göre kalenin ana girişi. Taş döşeli yol yukarı doğru çıkar, altından örme bir su kanalı geçer.',en='According to Dörpfeld, the main entrance of the citadel. The paved road climbs towards it with a built drain underneath.')
    Q(i,'kanat',g='HAYALİ',y='s. 133',tr='Kapının tam nerede kapandığını ve nasıl göründüğünü Dörpfeld de bilmiyordu. Kanatlar hayalidir.',en='Dörpfeld himself did not know where exactly the gate was closed or what it looked like. The leaves are imaginary.')
    O(i,'genislik',y='s. 132',n='3,20–3,35 m');O(i,'duvar',g='ÇIKARIM',y='s. 128',n='doğu kapısındaki gibi varsayıldı');O(i,'yukseklik',g='HAYALİ',y='s. 133',n='bilinmiyor');O(i,'kanal',y='s. 132');O(i,'egim',d=.13,y='s. 133, Fig. 44',n='metin “yaklaşık 1:6” der; çizimdeki kotlar 1:8’e yakın')
    i='VI.kapi.U';Q(i,'tas',y='s. 135–137; Fig. 46; Levha V');Q(i,'kanat',y='s. 136',tr='Eşik duvarı ve bir kapı ayağı taşı bulundu; ahşap kanatlar ve lento tahmin.',en='A threshold wall and one stone of a door pier were found; the timber leaves and lintel are a guess.');O(i,'genislik',y='s. 136',n='Dörpfeld’in tahmini');O(i,'duvar',g='ÇIKARIM',y='s. 128',n='doğu kapısındaki gibi varsayıldı');O(i,'yukseklik',y='s. 136',n='bilinmiyor')
    i='VI.doseme.T';O(i,'egim',d=.13,y='s. 133, Fig. 44',n='metin “yaklaşık 1:6” der; çizimdeki kotlar 1:8’e yakın');O(i,'plaka',d=.45,g='ÇIKARIM',y='s. 133, Fig. 44',n='çizimdeki taşlardan');Q(i,'tas',y='s. 132–133; Fig. 44')
    E[i]['profil'].update({'n':[[9333.6,10634.6,31.30],[9334.2,10631.0,30.82],[9334.4,10630.1,30.68],[9336.3,10623.6,29.88],[9336.9,10620.5,29.57],[9337.5,10617.0,29.40],[9338.1,10613.0,29.25],[9339.2,10606,29.08],[9340.0,10598,29.0]],'y':'s. 133, Fig. 44; Levha V'})
    # --- evler
    O('VI.A','on_derinlik',y='s. 152');O('VI.M','istinat',y='s. 155',n='en yüksek yerinde');O('VI.F','kapi2',y='s. 164');O('VI.E','genislik',y='s. 164');O('VI.E','uzunluk',y='s. 164');[O('VI.C',a,y='s. 171') for a in('kolon_cap','kaide_cap','kaide_h')]
    # --- guney kulesinin onundeki dikili taslar (s. 134–135, Fig. 44–45)
    ort_={'evre':'VI','tur':'dikili','zaman':{'yapim':[-1370,-1330],'son':[-1180,-1175],'n':'kule VI i ile birlikte ya da ondan sonra; Dörpfeld yalnız VI. evreye verir'},'malzeme':'kirectasi','kazi':{'yil':1894,'bugun':True}}
    TR='Güney kulesinin dibinde dikili duran iki iri taştan biri. Ne işe yaradıkları bilinmiyor. Dörpfeld, Kıbrıs’taki örneklere bakıp kutsal taşlar olabileceklerini düşünmüştü.';EN='One of two big stones set upright at the foot of the south tower. Their purpose is unknown. Looking at examples from Cyprus, Dörpfeld wondered whether they were sacred stones.'
    P1=lambda y,a,b:{'g':'KANITLI','k':D,'y':y,'tr':a,'en':b};M=lambda d,y,g='KANITLI',n=None,**k:{**{'d':d,'b':'m','k':D,'y':y,'g':g},**({'n':n} if n else {}),**k}
    yeni=[{'id':'VI.dikili.m',**ort_,'ad':{'tr':'Güney kapısının dikili taşı (doğudaki)','en':'Standing stone at the South Gate (east)'},'parca':{'dikilitas':P1('s. 134–135, Fig. 44–45',TR,EN),'kaide':P1('s. 135, Fig. 45','Taşın üstünde durduğu büyük blok. Dibine kadar kazılmadı.','The large block the stone stands on. It was not dug down to its base.')},'c':[9334.16,10619.11],'yon':[9.84,1.98],'yas':.075,'kaide':{'c':[9334.24,10618.86],'ust':30.46},
        'olcu':{'genislik':M(.78,'s. 135'),'derinlik':M(.51,'s. 135',n='altta 0,59 m (Fig. 45)'),'yukseklik':M(1.05,'s. 135',n='korunan yükseklik; aslı bilinmiyor',en_az=True),'kaide_uzunluk':M(1.8,'s. 135'),'kaide_genislik':M(1.2,'s. 135, Fig. 44',n='1 m’den geniş'),'uzaklik':M(.12,'s. 135',n='kule duvarından')}},
       {'id':'VI.dikili.n',**ort_,'ad':{'tr':'Güney kapısının dikili taşı (batıdaki)','en':'Standing stone at the South Gate (west)'},'parca':{'dikilitas':P1('s. 134–135, Fig. 44',TR+' Bu taş çok aşınmıştı ve ölçüleri tam alınamadı.',EN+' This one was badly worn and could not be measured well.')},'c':[9330.99,10618.36],'yon':[9.84,1.98],'yas':.05,'ust':30.80,
        'olcu':{'genislik':M(1.0,'Fig. 44 (s. 133)',n='çizimden'),'derinlik':M(.62,'Fig. 44 (s. 133)',n='çizimden'),'yukseklik':M(1.35,'Fig. 44 (s. 133)','ÇIKARIM','30,80 m kotu taşın üstü sayıldı')}}]
    k=[e['id'] for e in V['yapilar']].index('VI.kule.i')+1;V['yapilar'][k:k]=[y for y in yeni if y['id'] not in E]
    # --- guney kapisi onundeki zemin: Fig. 44 kotlari
    ZP=os.path.dirname(os.path.abspath(__file__))+'/../veri/zemin.json';Z=json.load(open(ZP,encoding='utf-8'));N=Z['yuzeyler']['VI']['n'];at={(9337,10626),(9337,10618),(9327,10611),(9331,10601),(9349,10618),(9351,10605)}
    N[:]=[p for p in N if (p[0],p[1]) not in at]+[[9336.3,10623.6,29.88,'Fig. 44'],[9335.6,10620.5,29.57,'Fig. 44'],[9331,10616,29.45,'tahmin'],[9325,10614,29.1,'tahmin'],[9331,10604,29.05,'tahmin'],[9349,10618,29.3,'tahmin'],[9351,10605,29.05,'tahmin']];json.dump(Z,open(ZP,'w',encoding='utf-8'),ensure_ascii=False,indent=1)
    V['olcu_duzeltme']=4;json.dump(V,open(P,'w',encoding='utf-8'),ensure_ascii=False,indent=1);print('duzeltildi 4')
if V.get('olcu_duzeltme')==4:
    # hendek: ic hendegin olculeri s. 21; dis hendek icin acik kaynaklarda olcu yok
    for i,e in E.items():
        if i.startswith('VI.hendek.ic'):
            for a in('genislik','derinlik'):e['olcu'][a].update({'y':'s. 21','n':'genellikle 4 m geniş, 2 m’ye kadar derin; Kolb 2004 s. 602: 2–3 m geniş, 1–1,5 m derin'})
        if i.startswith('VI.hendek.dis'):
            for a in('genislik','derinlik'):e['olcu'][a].update({'g':'ÇIKARIM','k':'kolb2004','y':'s. 602','n':'ölçüsü yazılmıyor; iç hendeğe benzer denir'})
    V['olcu_duzeltme']=5;json.dump(V,open(P,'w',encoding='utf-8'),ensure_ascii=False,indent=1);print('duzeltildi 5')
if V.get('olcu_duzeltme')==5:
    # dogu suru: cikintilar Levha V'te 9 m kadar arayla; onceki veride arada olmayan koseler vardi (s. 119 ve Beilage 16 ile de uyusur)
    e=E['VI.sur.dogu'];e['hat']['n']=[[9376.32,10666.42],[9379.07,10671.95],[9381.74,10679.74],[9384.25,10688.72],[9386.39,10697.07]];e['taban']=[28.3,28.4,28.55,28.83,29.3];e['tepe']=[34,34,34,34.03,33.9]
    e=E['VI.sur.guneydogu'];n=e['hat']['n'];tb,tp=e['taban'],e['tepe'];assert len(n)==8
    e['hat']['n']=[*n[:5],[9366.10,10647.67],n[7]];e['taban']=[*tb[:5],round((tb[5]+tb[6])/2,2),tb[7]] if isinstance(tb,list) else tb;e['tepe']=[*tp[:5],round((tp[5]+tp[6])/2,2),tp[7]] if isinstance(tp,list) else tp
    V['olcu_duzeltme']=6;json.dump(V,open(P,'w',encoding='utf-8'),ensure_ascii=False,indent=1);print('duzeltildi 6')
if V.get('olcu_duzeltme')==6:
    # tas isciligi (d: 0 duzgun kesme .. 1 kaba): bati en kaba (s. 113-114), dogu orta (s. 116-117, Beilage 16), guney ve kuleler en duzgun (s. 121-122)
    for i,d in(('VI.sur.bati',.95),('VI.sur.kuzeybati',.95),('VI.sur.kuzey',.8),('VI.sur.dogu',.8),('VI.sur.dogukuzey',.8),('VI.sur.guneydogu',.8),('VI.sur.guneybati',.12)):E[i]['blok']['d']=d
    for i in('VI.sur.dogu','VI.sur.dogukuzey','VI.sur.guneydogu'):E[i]['blok']['l']=[.27,.64]
    V['olcu_duzeltme']=7;json.dump(V,open(P,'w',encoding='utf-8'),ensure_ascii=False,indent=1);print('duzeltildi 7')
if V.get('olcu_duzeltme')==7:
    # guneydogu kosesi: Levha V'te tek kose var, 2,2 m arayla iki kose degil
    e=E['VI.sur.guneydogu'];k=[i for i,p in enumerate(e['hat']['n']) if p==[9355.34,10634.26]][0]
    for a in(e['hat']['n'],e['taban'],e['tepe']):a.pop(k)
    V['olcu_duzeltme']=8;json.dump(V,open(P,'w',encoding='utf-8'),ensure_ascii=False,indent=1);print('duzeltildi 8')
if V.get('olcu_duzeltme')==8:
    # gorunen metinlerde kaynak anahtari yerine kisa ad ("dorpfeld1902 s. 230" -> "Dörpfeld 1902, s. 230"); Ingilizce notlarin anahtari da degisir
    import re,os
    KK=json.load(open(os.path.join(os.path.dirname(os.path.abspath(P)),'kaynaklar.json'),encoding='utf-8'))['kaynaklar'];ND=os.path.join(os.path.dirname(os.path.abspath(P)),'notlar_en.json');NE=json.load(open(ND,encoding='utf-8'))
    ad=sorted(KK,key=len,reverse=True)
    def cev(s):
        for a in ad:s=re.sub(r'\b'+a+r'\b(?=\s+(s\.|Levha|Abb\.|Fig\.|Şekil))',KK[a]['kisa']+',',s);s=re.sub(r'\b'+a+r'\b',KK[a]['kisa'],s)
        return s
    def gez(o):
        for a,b in (o.items() if isinstance(o,dict) else enumerate(o)):
            if a=='k':continue
            if isinstance(b,str) and a in('n','y'):
                c=cev(b)
                if c!=b:
                    o[a]=c
                    if b in NE['notlar']:NE['notlar'][c]=NE['notlar'].pop(b)
            elif isinstance(b,(dict,list)):gez(b)
    gez(V['yapilar']);json.dump(NE,open(ND,'w',encoding='utf-8'),ensure_ascii=False,indent=1)
    V['olcu_duzeltme']=9;json.dump(V,open(P,'w',encoding='utf-8'),ensure_ascii=False,indent=1);print('duzeltildi 9')
if V.get('olcu_duzeltme')==9:
    # dogu suru: Beilage 16'da taslar kareye yakin (en boy orani ~1-1,6), ust duvar da duzgun sirali degil
    for i in('VI.sur.dogu','VI.sur.dogukuzey','VI.sur.guneydogu'):
        E[i]['blok']['l']=[.25,.50]
        if E[i].get('ublok'):E[i]['ublok']['d']=.45
    V['olcu_duzeltme']=10;json.dump(V,open(P,'w',encoding='utf-8'),ensure_ascii=False,indent=1);print('duzeltildi 10')
