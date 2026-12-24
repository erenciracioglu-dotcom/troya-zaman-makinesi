# Veri dosyasindan iki belge uretir: belgeler/KAYNAK_BULUNAMAYANLAR.md ve belgeler/KAYNAKLAR_VE_LISANSLAR.md. Kullanim: python araclar/belge_yaz.py
import json,os,collections
KOK=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));oku=lambda p:json.load(open(os.path.join(KOK,p),encoding='utf-8'))
V=oku('veri/yapilar.json')['yapilar'];K=oku('veri/kaynaklar.json');S=K['kaynaklar'];D=oku('veri/doga.json');E_=oku('veri/evreler.json');EV=['I','II','III–V','VI','VIIa','VIIb','VIII','IX','Bugün']
kis=lambda k,y:(S[k]['kisa']+(', '+y if y else '')) if k in S else (k or '—')
def yaz(p,s):
    os.makedirs(os.path.join(KOK,'belgeler'),exist_ok=True);open(os.path.join(KOK,'belgeler',p),'w',encoding='utf-8',newline='\n').write(s);print(p,len(s))
def adlar(L,n=6):
    L=list(dict.fromkeys(L));return '; '.join(L[:n])+(f' ve {len(L)-n} kayıt daha' if len(L)>n else '')
PA={'siper':'siper','kanat':'kapı kanatları','govde':'gövde ve çatı','kapak':'küp kapakları','yol':'yol güzergâhı','tas':'taş duvar','esya':'günlük eşya','kemer':'kemer','sutun':'sütunlar','ust':'üst duvar','direk':'ahşap direk'}
OL={'yukseklik':'yükseklik','tas':'taş bölümün yüksekliği','ust_kalinlik':'üst duvar kalınlığı','siper':'siper yüksekliği','plaka':'döşeme plakasının boyu','sev':'duvar eğimi','sayi':'ev sayısı','kalinlik':'kalınlık','genislik':'genişlik','uzunluk':'uzunluk','derinlik':'derinlik','kerpic_yukseklik':'kerpiç yüksekliği','l':'ev boyu','w':'ev eni','alt_yukseklik':'taş altyapının yüksekliği','ust_yukseklik':'üst bölümün yüksekliği','galeri':'yürüyüş yolunun yüksekliği','avlu':'avlu duvarının yüksekliği','yol_yukseklik':'ahşap surdaki yürüme yolunun yüksekliği','korkuluk_yukseklik':'rampa yan duvarlarının yüksekliği','sira':'oturma sırası sayısı'}
# kalan adlar sitedeki kartlarla ayni yerden gelir (src/metin.js)
import re
_M=open(os.path.join(KOK,'src/metin.js'),encoding='utf-8').read()
for _ad,_h in(('PARCA',PA),('OLCU',OL)):
    _s=_M[_M.index('export const '+_ad+'={'):];_s=_s[:_s.index('};')]
    for _k,_t in re.findall(r"(\w+):\['([^']*)','[^']*'\]",_s):_h.setdefault(_k,_t)
# ---------------- kaynak bulunamayanlar
o=['# Kaynak bulunamayan yerler','','Bu liste `veri/` klasöründeki kayıtlardan üretilir (`python araclar/belge_yaz.py`). Sahnedeki HAYALİ parçaların tümü buradadır. Parantez içindeki kaynak, boşluğu dolduran değil boşluğu anlatan yayındır.','','## 1. Ulaşılamayan yayınlar','','Bunlar okunmadı ve hiçbir ölçü için kaynak gösterilmedi.','']
for u in K['ulasilamayan']:o.append(f"- **{u['ad']}** — {u['neden']}")
o+=['','## 2. Evre evre hayali parçalar','']
for ev in EV:
    G=collections.OrderedDict()
    for e in V:
        if e['evre']!=ev:continue
        for k,p in e['parca'].items():
            if p['g']=='HAYALİ':G.setdefault(p['tr'],{'ad':[],'k':(p.get('k'),p.get('y')),'p':k})['ad'].append(e['ad']['tr'])
    if not G:continue
    o+=[f"### {'Troya '+ev if ev!='Bugün' else 'Bugün'}",'']
    for t,g in G.items():
        n=len(dict.fromkeys(g['ad']));o.append(f"- **{adlar(g['ad'],3)}** ({PA.get(g['p'],g['p'])}): {t} ({kis(*g['k'])})")
    o.append('')
o+=['## 3. Sayısı bizim olan ölçüler','','Kaynakta sayı verilmediği için bunlar tahmindir; kartta mavi görünür.','']
for ev in EV:
    G=collections.OrderedDict()
    for e in V:
        if e['evre']!=ev:continue
        for k,m in (e.get('olcu') or {}).items():
            if m['g']=='HAYALİ':G.setdefault((k,m.get('n','')),{'ad':[],'d':[],'b':m['b'],'k':(m.get('k'),m.get('y'))});g=G[(k,m.get('n',''))];g['ad'].append(e['ad']['tr']);g['d'].append(m['d'])
    if not G:continue
    o+=[f"### {'Troya '+ev if ev!='Bugün' else 'Bugün'}",'']
    for (k,n),g in G.items():
        a,b=min(g['d']),max(g['d']);f=lambda x:f'{x:g}'.replace('.',',');o.append(f"- {OL.get(k,k.replace('_',' '))}: {f(a) if a==b else f(a)+'–'+f(b)} {g['b']}{' ('+n+')' if n else ''} — {adlar(g['ad'],3)}")
    o.append('')
o+=['## 4. Canlılar, bitkiler, tarlalar','','Tek tek hepsi hayalidir. Aşağıda, türü için de kanıt bulunamayanlar var; türü kanıtlı olanlar kartlarında yazılı.','']
G=collections.OrderedDict()
for k,y in D['yasam'].items():
    if y['tur_g']=='HAYALİ':G.setdefault(y['tr'],[]).append(y['ad']['tr'])
for t,a in G.items():o.append(f"- **{', '.join(dict.fromkeys(a))}**: {t}")
o+=[f"- **Tarla sınırları**: {D['tarim']['tr']}"]+[f"- **{r['ad']['tr']}** ({r['g']}): {r['tr']}" for r in D['irmaklar']]+['']
o+=['## 5. Kaynakta olup sahnede gösterilmeyenler','','Bunlar için kaynak var; çelişki, belirsizlik ya da sadelik yüzünden çizilmediler.','']+[f"- **{g['ad']}** ({'Troya '+g['evre'] if g['evre']!='Bugün' else 'Bugün'}): {g['neden']} ({kis(g['k'],g['y'])})" for g in K['gosterilmeyen']]+['']
o+=['## 6. Geçişlerde bizim kurduğumuz ayrıntılar','','Neyin yandığı, neyin çöktüğü ve neyin bırakıldığı kaynaktan geliyor. Nasıl olduğu ise şu noktalarda hayalidir:','',
 '- **Yangının başladığı yer ve yönü**: Kaynaklar yanık tabakanın nerede bulunduğunu söyler, ateşin nereden geldiğini söylemez. Sahnede alev rüzgâr yönünde ilerler.',
 '- **Evlerin yıkılma sırası**: Hangi evin önce çöktüğü bilinmiyor; sıra hayalidir.',
 '- **Moloz**: Düşen taşların, sütun parçalarının ve heykellerin nereye düştüğü, nasıl yattığı ve ne zaman toprağa gömüldüğü hayalidir.',
 '- **Süre**: Bir yangın saatler, bir deprem dakikalar sürer; sahnede birkaç yıla yayılır. Zaman çubuğu yılla ilerlediği için başka türlü görünmezdi; tarihlerin kendisi de onlarca yıl oynayabilir.',
 '- **Evlerin yapım sırası**: Surların sırası biliniyor (Dörpfeld 1902, s. 124–125); evlerinki hayalidir. Yarım kalmış duvarların o yıl hangi yükseklikte olduğu da öyle.',
 '- **Toprağın kalıntıyı örtme hızı**: Kaynakta yok, hayalidir.','','Sonu tartışmalı olan ya da bilinmeyen evreler (sahnede yazıyla da belirtilir):','']
for a in E_['anlar']:
    if a['g'] in('BILINMIYOR','TARTISMALI') and a['id'].startswith('son.'):o.append(f"- **{a['bas']['tr']}** ({a['id'][4:]}): {a['tr']} ({kis(a['k'],a['y'])})")
o.append('')
yaz('KAYNAK_BULUNAMAYANLAR.md','\n'.join(o))
# ---------------- kaynaklar ve lisanslar
o=['# Kaynaklar ve lisanslar','','`python araclar/belge_yaz.py` ile `veri/kaynaklar.json` dosyasından üretilir.','','## Bu projenin lisansı','','© 2026 Eren Çıracıoğlu, [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/deed.tr). Bu projeyi ücretsiz kullanabilir, paylaşabilir ve değiştirebilirsin. Adımı an, para kazanmak için kullanma, değiştirdiğini aynı lisansla paylaş. Siteyi anlatan video, haber ve dersler serbesttir, reklam geliri olsa da. Harita verisi, yükseklik verisi, dokular, yazı tipleri ve three.js kendi lisanslarında kalır. Tam metin: [LICENSE](../LICENSE).','','## Okunan yayınlar','','"Ne kadarı okundu" sütunu gerçekten açılıp okunan bölümü söyler.','','| Kısa ad | Künye | Ne kadarı okundu | Lisans |','|---|---|---|---|']
for k,a in S.items():
    if k=='copdem':continue
    u=f"[{a['kisa']}]({a['url']})" if a.get('url') else a['kisa'];o.append(f"| {u} | {a['tam']} | {a['erisim']} | {a.get('lisans') or '—'} |")
B=oku('varlik/bitki/bitki.json')['kaynak'];T=oku('varlik/doku/doku.json')['kaynak']
o+=['','Telifli yayınlardan ölçü ve bilgi alındı; metin, plan ya da fotoğraf kopyalanmadı. Dörpfeld 1902, Schliemann 1881 ve 1884 kamu malıdır.','','## Arazi verisi','','Yükseklikler **Copernicus DEM GLO-30** modelinden gelir (karolar N39–40 / E25–26, DOI [10.5270/ESA-c5d3d65](https://doi.org/10.5270/ESA-c5d3d65)). Ücretsiz kullanım ve değiştirme serbest, kaynak belirtmek zorunlu. İstenen metin:','','> '+S['copdem']['lisans'],'','Kıyı çizgileri Jablonka 2014b, Abb. 10 haritalarından bu proje için elle sayısallaştırıldı (piksel başına yaklaşık 16 m); haritanın kendisi dağıtılmaz.','','## Dokular ve modeller','',f'- Dokular: {T}. Kamu malı sayılır (CC0), kaynak belirtmek gerekmez.',f'- Ağaç ve çalılar: {B}. Modeller bu projede sadeleştirildi.','- İnsan, hayvan ve tekne modelleri bu projede üretildi (`araclar/insan_uret.py`, `araclar/canli_uret.py`, `src/uretec/gemi.js`, `src/hava.js`).','- Yapıların tümü veri dosyasından üretilir (`src/uretec/`).','','## Anlatımlı turun sesi','','- Metin bu proje için, yukarıdaki yayınlardan yazıldı; her durağın kaynağı ve sayfası `araclar/tur_metin.py` içinde.','- Ses yapay zekâ ile üretildi: MiniMax Speech 2.8 HD, hazır sesler Turkish_CalmWoman ve English_CalmWoman (`araclar/tur_ses.py`). Dosyalar `varlik/ses/` altında.','','## Yazılım ve yazı tipleri','','- three.js r188 — MIT (`varlik/kutuphane/three-LISANS.txt`).','- Alegreya ve Alegreya Sans — SIL Open Font License 1.1 (`varlik/yazi/`).','- Sınamalar için puppeteer-core — Apache 2.0; yalnız geliştirme sırasında kullanılır, projeyle dağıtılmaz.','']
yaz('KAYNAKLAR_VE_LISANSLAR.md','\n'.join(o))
