# Troya Zaman Makinesi

**[Siteyi aç](https://erenciracioglu-dotcom.github.io/troya-zaman-makinesi/)** · [English below](#troy-time-machine)

![Troya VI, MÖ 1310 dolayları](belgeler/gorsel/kapak.jpg)

Tarayıcıda gezilen bir Troya: aynı tepe, yaklaşık 3500 yıl. Zaman çubuğunu çektikçe surlar yükselir, şehir yanar, üstüne yenisi kurulur ve deniz geri çekilir. Herhangi bir duvara tıklayınca nereden bilindiği ve ne kadar emin olunduğu çıkar.

**Şu anki durum:** Troya I'den Roma kentine (IX) kadar bütün evreler son hâlinde. Bugünkü ören yeri gezilebilir ama taslak; üzerinde çalışılıyor. Ayrıntı: [DURUM.md](DURUM.md).

| | |
|---|---|
| ![Doğu suru](belgeler/gorsel/dogu-suru.jpg) | ![Güney kapısı](belgeler/gorsel/guney-kapisi.jpg) |
| ![Aşağı şehir](belgeler/gorsel/asagi-sehir.jpg) | ![Kanıt modu](belgeler/gorsel/kanit-modu.jpg) |
| ![Athena Tapınağı, MÖ 110](belgeler/gorsel/athena-tapinagi.jpg) | ![İlion ve agorası](belgeler/gorsel/ilion.jpg) |
| ![Yakılmış tapınakta ayakta kalan Athena, MÖ 48](belgeler/gorsel/yikinti.jpg) | ![Odeion ve kutsal alan, MS 150](belgeler/gorsel/roma.jpg) |

## Üç güven düzeyi

- **Kanıtlı:** kazıda bulundu.
- **Çıkarım:** kalıntıdan veya benzer yerleşimlerden makul tahmin.
- **Hayali:** boşluğu doldurmak için kondu, kanıtı yok.

Kanıt modu (K tuşu) bunları ayırır: kanıtlı parçalar dolu, çıkarım yarı saydam, hayali olanlar tel çerçeve. Tartışmalı konularda (aşağı şehrin büyüklüğü, VI. evrenin sonu, Troya Savaşı) görüşler yan yana verilir.

## Kendi bilgisayarında açmak

Windows'ta `Troya Zaman Makinesi.bat` dosyasına çift tıkla (Node.js ister). Başka sistemde: `node araclar/sunucu.mjs --ac`.

Yapılar elle çizilmez; `veri/yapilar.json` dosyasındaki ölçülerden üretilir. `node test/olcu.mjs` sahnedeki ölçüleri bu dosyayla karşılaştırır.

## Kaynaklar ve lisanslar

- Okunan yayınlar ve lisanslar: [belgeler/KAYNAKLAR_VE_LISANSLAR.md](belgeler/KAYNAKLAR_VE_LISANSLAR.md)
- Kaynağı bulunamayanlar: [belgeler/KAYNAK_BULUNAMAYANLAR.md](belgeler/KAYNAK_BULUNAMAYANLAR.md)
- Arazi: Copernicus DEM GLO-30, bu proje için değiştirildi. *produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved*
- Dokular ve bitkiler: Poly Haven (CC0). three.js (MIT). Alegreya ve Alegreya Sans (SIL OFL 1.1).

---

# Troy Time Machine

**[Open the site](https://erenciracioglu-dotcom.github.io/troya-zaman-makinesi/?dil=en)**

A walk through Troy in the browser: one hill, about 3,500 years. Drag the time bar and walls rise, the city burns, a new one is built on top and the sea draws back. Click any wall to see how it is known and how certain that is.

**Current state:** every phase from Troy I to the Roman city (IX) is finished. The site as it is today can be visited but is still a draft.

Every part is marked **proven** (found in excavation), **inferred** (a reasonable guess) or **imagined** (fills a gap, no evidence). Evidence mode (key K) shows them as solid, translucent and wireframe.

To run it locally: `node araclar/sunucu.mjs --ac`. Sources and licences: [belgeler/KAYNAKLAR_VE_LISANSLAR.md](belgeler/KAYNAKLAR_VE_LISANSLAR.md) (in Turkish) and the Help panel of the site.
