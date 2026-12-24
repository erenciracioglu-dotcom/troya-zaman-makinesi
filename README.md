# Troya Zaman Makinesi

**[Siteyi aç](https://erenciracioglu-dotcom.github.io/troya-zaman-makinesi/)** · [English below](#troy-time-machine)

![Troya VI, MÖ 1310 dolayları](belgeler/gorsel/kapak.jpg)

Tarayıcıda gezilen bir Troya: aynı tepe, yaklaşık 3500 yıl. Zaman çubuğunu çektikçe surlar yükselir, şehir yanar, üstüne yenisi kurulur ve deniz geri çekilir. Herhangi bir duvara tıklayınca nereden bilindiği ve ne kadar emin olunduğu çıkar.

**Neler var:** Troya I'den bugünkü ören yerine kadar bütün evreler, aralarındaki yapım, yangın, deprem ve terk; 1870'te el değmemiş tepe, 1873'te Schliemann'ın yarması, 1894'te Dörpfeld'in kazısı. Bugün'e gelince Troya Müzesi de geziliyor: rampadan alt kata iniliyor, girişte höyüğün dokuz katmanını gösteren pano duruyor, üç sergi katı ve teras dolaşılıyor. Duvarlar taş taş örülür, düşen taş moloz olur. Sokaklarda insanlar konuşur, yük taşır, nöbet tutar; yanından geçtiğin dönüp bakar. Zaman akarken her olayın kısa bir yazısı ve kaynağı çıkar. **Anlatımlı tur** düğmesi, seslendirilmiş 8 dakikalık bir hikâyeyle bütün tepeyi gezdirir (Türkçe ve İngilizce).

**Tuşlar:** 1 kuşbakışı, 2 uçuş, 3 yürüyüş, K kanıt modu, X kesit, C iki dönemi yan yana, O oynat, T tur, Shift+← ve Shift+→ olaydan olaya. Ayrıntı: [DURUM.md](DURUM.md).

| | |
|---|---|
| ![Doğu suru](belgeler/gorsel/dogu-suru.jpg) | ![Güney kapısı](belgeler/gorsel/guney-kapisi.jpg) |
| ![Troya VIIa'da bir sokak](belgeler/gorsel/sokak-viia.jpg) | ![Troya VI'nın batı kapısında nöbetçi](belgeler/gorsel/nobetci.jpg) |
| ![Troya VI'nın aşağı şehrinde akşamüstü](belgeler/gorsel/sokak-vi.jpg) | ![Roma çağında agora](belgeler/gorsel/agora-roma.jpg) |
| ![Troya VIIa yanıyor, MÖ 1180 dolayları](belgeler/gorsel/yangin.jpg) | ![Anlatımlı turdan bir an](belgeler/gorsel/tur.jpg) |
| ![Troya VI'nın surları örülürken, MÖ 1470 dolayları](belgeler/gorsel/surlar-orulurken.jpg) | ![Troya VIIb'nin yeni evleri yükseliyor](belgeler/gorsel/yeni-evler.jpg) |
| ![Son deprem, MS 500 dolayları](belgeler/gorsel/son-deprem.jpg) | ![Yirmi kürekli kadırga](belgeler/gorsel/kadirga.jpg) |
| ![Aşağı şehir](belgeler/gorsel/asagi-sehir.jpg) | ![Kanıt modu](belgeler/gorsel/kanit-modu.jpg) |
| ![Athena Tapınağı, MÖ 110](belgeler/gorsel/athena-tapinagi.jpg) | ![İlion ve agorası](belgeler/gorsel/ilion.jpg) |
| ![Yakılmış tapınakta ayakta kalan Athena, MÖ 48](belgeler/gorsel/yikinti.jpg) | ![Odeion ve kutsal alan, MS 150](belgeler/gorsel/roma.jpg) |
| ![Schliemann’ın yarması, 1873](belgeler/gorsel/yarma-1873.jpg) | ![Bugünkü ören yeri](belgeler/gorsel/bugun.jpg) |
| ![Troya Müzesi, yazın](belgeler/gorsel/muze.jpg) | ![Troya Müzesi’nin ikinci katı](belgeler/gorsel/muze-ic.jpg) |
| ![Müzenin girişi, akşamüstü](belgeler/gorsel/muze-giris.jpg) | ![Girişteki katman panosu](belgeler/gorsel/muze-katman.jpg) |

## Üç güven düzeyi

- **Kanıtlı:** kazıda bulundu.
- **Çıkarım:** kalıntıdan veya benzer yerleşimlerden makul tahmin.
- **Hayali:** boşluğu doldurmak için kondu, kanıtı yok.

Kanıt modu (K tuşu) bunları ayırır: kanıtlı parçalar dolu, çıkarım yarı saydam, hayali olanlar tel çerçeve. Tartışmalı konularda (aşağı şehrin büyüklüğü, VI. evrenin sonu, Troya Savaşı) görüşler yan yana verilir.

## Kendi bilgisayarında açmak

Windows'ta `Troya Zaman Makinesi.bat` dosyasına çift tıkla (Node.js ister). Başka sistemde: `node araclar/sunucu.mjs --ac`.

Yapılar elle çizilmez; `veri/yapilar.json` dosyasındaki ölçülerden üretilir. `node test/olcu.mjs` sahnedeki ölçüleri bu dosyayla karşılaştırır.

## Lisans

© 2026 Eren Çıracıoğlu, [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/deed.tr). Bu projeyi ücretsiz kullanabilir, paylaşabilir ve değiştirebilirsin. Adımı an, para kazanmak için kullanma, değiştirdiğini aynı lisansla paylaş. Siteyi anlatan video, haber ve dersler serbesttir, reklam geliri olsa da. Harita verisi, yükseklik verisi, dokular, yazı tipleri ve three.js kendi lisanslarında kalır. Tam metin: [LICENSE](LICENSE).

## Kaynaklar ve lisanslar

- Okunan yayınlar ve lisanslar: [belgeler/KAYNAKLAR_VE_LISANSLAR.md](belgeler/KAYNAKLAR_VE_LISANSLAR.md)
- Kaynağı bulunamayanlar: [belgeler/KAYNAK_BULUNAMAYANLAR.md](belgeler/KAYNAK_BULUNAMAYANLAR.md)
- Arazi: Copernicus DEM GLO-30, bu proje için değiştirildi. *produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved*
- Troya Müzesi: ölçüler ve kat planı mimarların DETAIL dergisinde yayımlanan çizimlerinden okundu, hiçbir çizim ya da fotoğraf kopyalanmadı. Vitrinlerin içindekiler temsilidir. Girişteki katman panosu müzedekinin kopyası değildir: yeri ve boyu Kültür ve Turizm Bakanlığı'nın sanal turundan ölçüldü, çizimi bu projenin kendi katman verisinden hesaplanır.
- Bugünkü ören yerinin yolları, panoları, ağaçları, duvar çizgileri ve köy: © [OpenStreetMap](https://www.openstreetmap.org/copyright) katkıcıları. Bu veriden türetilen `veri/osm_bugun.json` da aynı lisansla, [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/) ile paylaşılıyor.
- Turun sesi yapay zekâ ile üretildi (MiniMax Speech 2.8 HD).
- Dokular ve bitkiler: Poly Haven (CC0). three.js (MIT). Alegreya ve Alegreya Sans (SIL OFL 1.1).

---

# Troy Time Machine

**[Open the site](https://erenciracioglu-dotcom.github.io/troya-zaman-makinesi/?dil=en)**

A walk through Troy in the browser: one hill, about 3,500 years. Drag the time bar and walls rise, the city burns, a new one is built on top and the sea draws back. Click any wall to see how it is known and how certain that is.

**What is in it:** every phase from Troy I to the site as it is today, and the building, burning, shaking and abandonment in between; the untouched hill in 1870, Schliemann's trench in 1873, Dörpfeld's dig in 1894. At the present day you can also walk through the Troy Museum, down its ramp and up through three exhibition floors to the roof terrace. People talk, carry loads and stand guard in the streets, and turn to look as you pass. As time runs, each event gets a short caption with its source. The **Guided tour** button tells the whole story in 8 narrated minutes, in English or Turkish.

**Keys:** 1 bird's-eye view, 2 fly, 3 walk, K evidence mode, X cross-section, C two periods side by side, O play, T tour, Shift+← and Shift+→ jump from event to event.

Every part is marked **proven** (found in excavation), **inferred** (a reasonable guess) or **imagined** (fills a gap, no evidence). Evidence mode (key K) shows them as solid, translucent and wireframe.

To run it locally: `node araclar/sunucu.mjs --ac`. The tour's voice is synthetic (MiniMax Speech 2.8 HD). Sources and licences: [belgeler/KAYNAKLAR_VE_LISANSLAR.md](belgeler/KAYNAKLAR_VE_LISANSLAR.md) (in Turkish) and the Help panel of the site. Map data for today's site © [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors; the filtered copy in `veri/osm_bugun.json` is shared under the [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/).

**Licence:** © 2026 Eren Çıracıoğlu, [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/deed.en). You may use, share and change this project for free. Credit me, don't use it to make money, and share what you change under the same licence. Videos, news pieces and lessons about the site are welcome, even if they earn advertising money. The map data, elevation data, textures, fonts and three.js stay under their own licences. Full text: [LICENSE](LICENSE).
