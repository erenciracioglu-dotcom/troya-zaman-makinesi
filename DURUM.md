# Troya Zaman Makinesi — durum

Son güncelleme: 23 Aralık 2026. Aşama: **Troya I, II, VI, VIIa ve VIIb son kalitede; öteki evreler sırayla çıkarılıyor.**

Yayında: https://erenciracioglu-dotcom.github.io/troya-zaman-makinesi/ (23 Aralık 2026'dan beri, istek üzerine).

Açmak için `Troya Zaman Makinesi.bat` dosyasına çift tıkla. Siyah pencere sunucudur, tarayıcıyı kendi açar; o pencereyi kapatırsan site de kapanır.

## Biten

1. **Araştırma ve veri.** 24 yayın, ören yeri panosu ve 2025 kazı haberleri okundu; ulaşılamayan 10 yayın ayrı listede. `veri/yapilar.json` içinde 837 kayıt var: evre, tarih aralığı, konum, ölçü, malzeme, kaynak, sayfa, güven düzeyi.
2. **Arazi.** Copernicus GLO-30 yükseklikleri, kazıcıların kotlarından geçirilen tepe yüzeyi, her dönem için ayrı kıyı ve ova. Kayan ve Kraft kıyıları arasında geçilebiliyor.
3. **Bütün evreler gri kutu düzeyinde.** Troya I, II, III–V, VI, VIIa, VIIb, VIII, IX ve bugün. Zaman çubuğu hepsini geziyor.
4. **Troya VI son kalitede.** Sur, üç kule, üç kapı, teraslar, evler, aşağı şehir, hendek ve palisat; ışık, hava, deniz, tarlalar, ağaçlar, insanlar, hayvanlar, tekneler, duman. Günün saati ve mevsim değişiyor.
5. **Troya VIIa son kalitede.** Depremde ya da savaşta yıkılan üst sur kabaca onarılıyor, doğu kapısı iki metre yukarıda yeniden kuruluyor, batı kapısı örülüyor. Surun içine ortak duvarlı sıra evler yaslanıyor: Dörpfeld'in α–υ evleri tek tek planından, güneydekiler Blegen'in planından. 60 küp yerinde, kuyu meydanı döşeli. Kuzey sırası ve ikinci halka tahmin, tepenin ortası hayal; iki görüş tartışma penceresinde.
6. **Troya VIIb son kalitede.** Eski evlerin çoğu onarılıp yeniden kullanılıyor: ayakta kalan taşın üstüne yeni duvar çıkıyor. Yanlarına dibine dik taş konmuş, küçük ve eğri odalı yeni evler geliyor; doğudaki on bir odalı ev Dörpfeld'in planından. Doğu kapısının yolu evlerle kapanıyor, köy surun dışına taşıyor. Aşağı şehirde dal örgülü kulübeler var. Kimlerin geldiği ve evrenin nasıl bittiği tartışma penceresinde.
7. **Troya II son kalitede.** 150 yıl üç ayrı kaleyle gösteriliyor. Önce burçlu ilk sur, FN ve FL kapıları, “IIa sarayı”. Yangından sonra genişleyen ikinci kale ve köşe kulesi FH. En sonda büyük megaronlar, avlu kapısı, taş rampa ve kerpiç doğu suru. Altı yangının her biri kendi yılında ve yalnız kaynakta yandığı yazan yapıda çıkıyor. Dışarıda ahşap surlu 8 hektarlık yerleşme var; 40 metresi kazılmış, gerisi tahmin. Hazine A, şölen çukurları ve boynuzlu sunak yerinde.
8. **Troya I son kalitede.** 420 yıl beş ayrı görünümle gösteriliyor: surdan önceki ilk iki ev (103'ün arkası yuvarlak), balıksırtı duvarlı Ev 102, iki kuleli güney kapısı ve Schliemann yarmasındaki uzun evler, içinde yanmış buğday bulunan ambar, en sonda kerpiç platform üstündeki büyük salon. Kapının önünde yüz kabartmalı dikilitaş duruyor. Tepenin eteğinde koy var; kıyıda kürekli uzun kayıklar, ağlar, midye yığınları (hepsi hayali ve öyle yazıyor).
9. **Arayüz.** Kuşbakışı, serbest uçuş, yürüyüş; kanıt modu; kesit; iki dönemi yan yana gösterme; tartışmalar; Türkçe ve İngilizce. Duvar, insan, hayvan, ağaç, tekne, ırmak, tarla: neye tıklasan kaynağı ve güven düzeyi çıkıyor.
10. **Testler.**
   - `node test/olcu.mjs`: sahnedeki ölçüleri veri dosyasıyla karşılaştırır. 837 kayıt, 3949 ölçüm, hepsi tutuyor; havada duran duvar yok.
   - `node test/tikla.mjs`: 27 canlı ve zemin türünü ekranda tıklar, kartını denetler. Yapı parçalarının kaynağını da sayar.
   - `node test/kapi.mjs`: her evin kapısına yürüyüp içeri girmeyi dener. I'de 107'nin, II'de 199'un hepsi, VI'da 965'in 961'i, VIIa'da 124'ün 122'si, VIIb'de 138'in hepsi geçiliyor.
   - `node test/denetim.mjs`: bakış yönü, ters çevirme, zıplama ve fare kilidini gerçek sayfada dener.
   - `node test/hiz.mjs`: kare hızını ölçer. Sonuçlar `test/sonuc/hiz.json`.
   - `node test/oynat.mjs`: zamanı baştan sona oynatır, takılan kareleri yazar.
   - `python araclar/atif_denetle.py`: KANITLI ölçüleri kaynağın sayfa metninde arar (Dörpfeld, Ünlüsoy). Metinde bulunamayanlar sayfası açılıp gözle denetlendi; gerekçeleri `araclar/atif_gozle.json` içinde.

## Kare hızı

Troya VI'nın altı sabit görüntüsünde, sayfa kullanıcıdaki gibi çalışırken ölçüldü. Tarayıcı saniyede 60 kareyle sınırlı.

| Ekran kartı | Ayar | Saniyedeki kare | Not |
|---|---|---|---|
| Intel tümleşik grafik | orta, 1920×1080 | 53–60 | Görüntü çözünürlüğü kendiliğinden %50–65'e iniyor |
| RTX 5080 (dizüstü) | yüksek, 2560×1600 | 60 | Sınır kaldırılınca 91–198 |

Troya VIIa: Intel tümleşik grafikte 47–58, RTX 5080'de 1920×1080'de sınırsız 134–425 kare (`node test/hiz.mjs --yil=-1220`).
Troya VIIb: Intel'de 47–60, RTX 5080'de sınırsız 163–467 kare.
Troya II: Intel'de 54–60, RTX 5080'de sınırsız 115–327 kare (`--yil=-2358`).
Troya I: Intel'de 52–60, RTX 5080'de sınırsız 91–198 kare (`--yil=-2700`).

- "Orta güçte dizüstü" yerine bu bilgisayarın Intel tümleşik grafiği kullanıldı; başka bir makinede denenmedi.
- RTX'te sınırsız ölçüm son düzeltmelerden önce, 02:44'te alındı. 04:56'daki tekrarında arka planda çalışan başka bir Python işi ekran kartını %98 dolduruyordu; o koşulda 58–118 çıktı.
- Zaman oynatma (`node test/oynat.mjs`, RTX 5080): MÖ 2920'den MS 1942'ye kadar iki parça hâlinde izlendi, hata vermeden 120 kareyle aktı. 50 ms'yi aşan 9 kare var; çoğu MÖ 570 dolayında, en uzunu 185 ms.

## Kalan

1. Diğer evreleri son kaliteye çıkarma: III–V, VIII, IX, bugün.
2. Geçişler: yapım, yangın, yıkım, terk, yeniden kurulma. Şimdi yalnız kaba hâli var.
3. 8 dakikalık anlatımlı tur ve metinleri, iki dilde.
4. Troya IX'un bir ölçüsünde sayfa denetimi. Troya I'de 47 kanıtlı ölçünün 24'ü metinde, 6'sı sayfada gözle, 6'sı planda ölçülerek, 11'i başka yayınlarda doğrulandı. Troya II'de 190 kanıtlı ölçünün 130'u metinde, 32'si sayfada gözle, 28'i planda ölçülerek doğrulandı. Troya VI'da denetlenmemiş ölçü kalmadı: 57'si metinde, 34'ü sayfada gözle, 19'u levhada ölçülerek, 22'si başka yayınlarda doğrulandı.

## Bilinen hatalar

- Zaman oynatılırken MÖ 570 dolayında (Troya VIII'in yüzeyi hazırlanırken) kısa bir takılma var.
- Bugünkü kesitte Schliemann yarmasının kenarı dişli görünüyor.
- VIII ve IX tiyatroları üst üste biniyor; "bugün" görünümünde IX temelleri fazla yüksek.
- VIII'de VI surunun kalıntıları henüz elden geçmedi.
- VIIb'den kalanların çok azı bugün görülür; "bugün" sahnesinde yalnız kuzeydoğu kulesinin önündeki odalar duruyor.
- Güney kapısı VI T'nin su kanalı veride var, sahnede çizilmiyor.
- Kuzeydoğu kulesi VI g'nin kuzeybatı yüzü gerçekte daha dik; sahnede iki yüz aynı eğimde.
- Kuyu Bb'nin yalnız üst 4 metresi görünüyor (kayıtta yaklaşık 10 m).
- Yürüyenler 1959 yol noktasının 27'sinde bir avlu duvarına ya da kapıya değiyor.
- Güney kapısı yolunun eğimi: Dörpfeld'in metni "yaklaşık 1:6" diyor, çizimindeki kotlar 1:8'e yakın. Sahne kotları izliyor.

## Alınan kararlar

- **Troya I'in alt evreleri** Blegen'in ve Ünlüsoy'un tabaka sırasını izliyor. Kaynak bu ara evrelere yıl vermiyor; sahnedeki yıllar tahmin ve kartlarda böyle yazıyor.
- **Troya I'in ortası az kazıldı.** Yarmadaki evler Dörpfeld'in planından; kalenin doğu yarısındaki uzun ev sıraları hayali. Kanıt modunda bu fark açıkça görünüyor.
- **Troya I çanak çömleği** çarktan önce, elde yapılmış ve koyu perdahlı. Kapların biçimi yalınlaştırıldı.
- **Kıyıdaki kayıklar** (Troya I–III) yelkensiz, kürekli ve uzun. Troya'da bu dönemden tekne kalıntısı bulunmadı; biçimleri hayali.

- **Troya II'nin alt evreleri** (IIa, IIb, IIc) Ünlüsoy 2010'un sırasını izliyor. Kaynak yıl vermiyor; sahnedeki ara yıllar tahmin ve kartlarda böyle yazıyor.
- **Troya II'nin kuzey suru** Dörpfeld'in değil Easton'ın hattında: yükseklik verisine o uyuyor. İki görüş de tartışma penceresinde.
- **Troya II surunun dışı** kil sıvalı ve açık renk. Sıva kazıda bulundu (Dörpfeld s. 77), rengi tahmin.
- **Aşağı yerleşme Troya II'nin sonunda yanmıyor**, terk ediliyor: okuduğumuz kaynaklar yangının oraya ulaştığını söylemiyor.
- **Yanık duvarlar** artık is karası ile kızarmış kerpiç karışımı (Dörpfeld s. 76); eskiden iri lekeli görünüyordu. Bütün evrelerde değişti.
- **Troya VIIb'nin sonu** sahnede ne sarsıntı ne yangınla gösteriliyor: kaynaklar terk, deprem ve yangın diye ayrılıyor. Evler MÖ 1062'den sonra boş, 1050 dolaylarında çöküyor.
- **VIIa'nın güneybatı kotları düzeltildi (23 Aralık 2026).** Fig. 39'da VII μ'nün tabanı 30,33 m, önündeki sokak 31,15–31,27 m. Taban artık sokaktan alçakta; kapının içinde aşağı inen basamak var.
- **Kuzey suru** VIIa'dan sonra da ayakta kalıyor ve MÖ 6. yüzyılın ortasında sökülüyor (Dörpfeld s. 112, 206). Doğu ucu kuleye bağlandı; aradaki bölüm tahmin.
- **Kuzeydoğu kulesinin önündeki zemin** 2007 kazısının kotlarına indirildi; kulenin taş yüzü artık Dörpfeld'in yazdığı gibi kuzey köşesinde 9 m'ye yakın görünüyor (s. 147–148).
- **Karşılaştırmada göz hizası** her dönemin kendi zeminine göre ayarlanıyor; nokta bir evin içine düşüyorsa etiket bunu yazıyor.
- **Gün batımından sonra** sahne artık gerçekten kararıyor; evlerin yaklaşık yarısında pencereden ocak ışığı görünüyor (pencereler zaten hayali kayıtlı).
- **Troya VI doğu surunun yüksekliği düzeltildi (23 Aralık 2026).** Bir levha kotu yanlış okunmuştu (34,03 değil 34,93). Taş altyapı 34 m'de değil 33,2 m'de bitiyor; kuzeyde 31,9 m. Surun ardındaki basamak artık metindeki gibi yaklaşık 1–1,5 m yüksek (Dörpfeld 1902, s. 118, 130, Levha VIII).
- Troya VIIa'da Dörpfeld ile Blegen'in planları çelişince doğuda Dörpfeld, güneyde Blegen izlendi; farklar `belgeler/KAYNAK_BULUNAMAYANLAR.md` 5. bölümde.
- VIIa duvarları VI'dakinden bilerek kaba: sıraya dizilmemiş moloz taş, arada VI'dan sökülmüş iri bloklar (Dörpfeld s. 190–191; Mylonas 1964, s. 355).
- VI'nın sonunda surun yalnız üst duvarı düşüyor, taş altyapı ayakta kalıyor (Dörpfeld s. 182, 185).
- Yürüyüşte bakış fareyi izler: sağa sürükleyince sağa, yukarı sürükleyince yukarı bakılır. İki yön de "Işık ve ayarlar" penceresinden ters çevrilebilir (23 Aralık 2026, istek üzerine).
- Eşiği yüksek kapıların önünde taş basamak var; basamaklar hayalidir.
- Yeri bilinmeyen kapılar, dışarıdaki zemine en yakın kenara konur.
- Koordinat ve kotlar Dörpfeld / SDK87 sistemindedir. Dörpfeld kotları ulusal kotlardan yaklaşık 0,59 m düşüktür (Messmer 2014, s. 415).
- Yapılar tek tek çizilmez, `veri/yapilar.json` dosyasından üretilir. Bir ölçü düzelince sahne de düzelir.
- Surun üst duvarı önce kerpiçti, sonra taşla yenilendi (Dörpfeld 1902, s. 111, 124–125); sahne son hâlini gösterir. Yüksekliği ÇIKARIM: Dörpfeld "en az 4–5 m" der, 4,5 m alındı. Mazgal dişi yapılmadı, çünkü kazıda bulunmadı.
- Tepenin ortası bütünüyle HAYALİ: Romalılar orayı kazıyıp düzledi.
- Aşağı şehir iki görüşle de gösterilebiliyor. Açılışta geniş görüş görünür; tartışma penceresinden dar görüşe geçilir.
- Troya VI'nın sonu "deprem" diye kesin yazılmaz; iki görüş de tartışma penceresinde durur.
- Hayvan türleri kemik buluntularından seçildi: sığır, koyun, keçi, domuz, at, alageyik. Eşek ve köpek için Troya VI buluntusu okunan kaynaklarda yok, kartlarında yazıyor.
- Kanıt modunda KANITLI parçalar soluk taş rengi, ÇIKARIM kehribar cam, HAYALİ mavi çizgi. İnsan, hayvan ve ağaçlar da mavi çizgiye döner.
- Doğu surunun taş işçiliği 1902'de basılan kazı fotoğrafına (Dörpfeld 1902, Beilage 16) bakılarak ayarlandı.
- GitHub'da herkese açık (23 Aralık 2026'da istendi). Bitmemiş evrelerde "taslak" notu görünür.
- Arazi ve model dosyaları sıkıştırılmış olarak iner; telefonda ve "Hızlı" ayarda dokular yarım boydur (`python araclar/yayin_hazirla.py`). İlk açılış telefonda yaklaşık 21 MB, bilgisayarda yaklaşık 60 MB.
- Telefonda çözünürlük ve ayrıntı kendiliğinden düşer; yürüyüş ve uçuşta ekranda çubuk çıkar. Gerçek bir telefonda henüz ölçülmedi.

## Belgeler

- `belgeler/KAYNAK_BULUNAMAYANLAR.md`: kaynağı olmayan ya da ulaşılamayan her şey.
- `belgeler/KAYNAKLAR_VE_LISANSLAR.md`: okunan yayınlar, arazi verisinin ve dokuların lisansı.
- `arastirma/notlar/kaynak_notlari.md`: sayfa numaralı araştırma notları.

## Sıradaki adım

Troya III–V: az bilinen 600 yıl. Kazılmış köşeler gerçek malzemeyle, geri kalanı maket gibi gösterilecek.
