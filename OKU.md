# Balon Durağı – prototip (19. sürüm)

Tek dosyalık oynanabilir prototip. `index.html` dosyasına çift tıklayınca tarayıcıda açılır.

## Oynanış
- Bir balonu yanındakiyle kaydır; aynı renkten 3 ya da daha fazlası yan yana gelirse patlar. Eşleşme oluşturmayan hamle geri alınır.
- Kaydırmak yerine önce bir balona, sonra komşusuna dokunabilirsin.
- 4'lü eşleşme: yıldırım (bir sırayı ya da sütunu çarpar; kodda adı `rocket`)
- L ya da T şekli: bomba (çevresini patlatır)
- 5'li eşleşme: gökkuşağı balonu (kaydırdığın balonun rengini tümüyle patlatır)
- Özel taşı bir balonla kaydırınca ya da iki kez dokununca patlar; menzilindeki diğer özel taşları da patlatır.
- **Artı yıldırım:** iki yıldırımı birbirine kaydırınca tek bir ✚ taşına dönüşür; aynı merkezden bir satırı ve bir sütunu temizler.
- **Yıldırım bombası:** yıldırım + bomba. Yatay (↔) yıldırımla 3 yatay sıra, dikey (↕) yıldırımla 3 dikey sütun şimşek, ortada bomba etkisi.
- **Bomba yağmuru:** bomba + gökkuşağı. Tahtada en çok bulunan renkten 8 balon küçük bombaya döner; her biri kendisini ve dört komşusunu patlatır.
- **Aşırı yük:** bir yıldırımın şimşeği başka bir yıldırıma çarparsa, çarpışma yerine en yakın balon elektrikle dolar ve titreyerek parlar. O balon patlayınca çevresindeki 8 hücreyi de patlatır (özel taşlara dokunmaz).
- **Dev kedi:** iki bombayı birbirine kaydırınca gökten dev bir piksel kedi iner; pati darbesi 5x5 alanı, o satırı ve o sütunu temizler (tahtanın yaklaşık yarısı).
- Sandıklar, yanlarında eşleşme olunca ya da özel taşlarla kırılır.
- 7 saniye hamle yapmazsan oyun geçerli bir hamleyi gösterir.
- **Final şovu:** bölümü kazandığında tahtada kalan özel taşlar sırayla patlar ve puana eklenir (özel taş başına +300, artan hamle başına +150, ayrıca patlattıkları).

## Misket'in Okulu (0. durak)
- Haritanın en altında, Misket'in kulübesinin altındaki "🎓 Misket'in Okulu" tabelası. Yeni oyuncu 1. durağa ilk kez dokununca otomatik açılır.
- 9 kısa adım, her biri hazır kurulu bir tahta: 3'lü eşleşme → 4'lü ile yıldırım → yıldırımı kullan → L ile bomba → bombayı kullan → 5'li ile gökkuşağı → gökkuşağını kullan → iki yıldırım (artı yıldırım) → iki bomba (dev kedi).
- Yapılacak hamle parlar; başka hamle kabul edilmez. Hamle sınırı, puan, kombo hediyesi ve kaybetmek yok.
- "Eğitimi geç" ile atlanabilir; bitince ilk seferde 10 elmas (`TUTOR_GIFT`). Adımlar `TUTOR` listesinde.

## Öğretici kartlar
- Tahtada bir şey ilk kez görününce oyun durur, tahtanın altında ya da üstünde bir kart çıkar ve tahtadaki yerleri parlar: yıldırım, bomba, gökkuşağı, aşırı yüklü balon, sandık, buz, zincir, yavru kedi, kor, kül, lav, Doomie ve boss savaşı. "Anladım" deyince oyun devam eder. Her biri bir kez gösterilir (`LEARN`, `save.seen`); Sıfırla ile yeniden görünür.

## Görünüm
- Her renk ayrı bir folyo balon şekli: kırmızı kalp, sarı yıldız, yeşil yuvarlak, mavi damla, mor elmas, pembe çiçek. Renk körleri de şekilden ayırt eder (`art/balloons.py` üretir).
- Düğmeler tombul, parlak ve 3 boyutlu (basınca çöker): mavi geri/ses, altın hamle, mor kombo, yeşil Oyna, lacivert hedef çipleri ve sayaçlar. Harita başlığı saydam lacivert.
- Tahta zemini neredeyse düz, balonlar arasında boşluk var.

## Harita ve etaplar
- Harita, ağaçların arasından kıvrılan bir patika; 60 durak var. İlk 20 durağın her biri, bir burcun ve gezegeninin ruhunu taşıyan bir yer adı:

| # | Durak | Burç · gezegen |
|---|---|---|
| 1 | Kızıl Koç Geçidi | Koç · Mars |
| 2 | Boğa Çayırı | Boğa · Dünya |
| 3 | İkiz Rüzgâr Tepesi | İkizler · Merkür |
| 4 | Gümüş Ay Koyu | Yengeç · Ay |
| 5 | Altın Yele Ovası | Aslan · Güneş |
| 6 | Başak Tarlaları | Başak · Ceres |
| 7 | Venüs Gül Bahçesi | Terazi · Venüs |
| 8 | Akrep Mağarası | Akrep · Plüton |
| 9 | Jüpiter Korusu | Yay · Jüpiter |
| 10 | Satürn Yaylası | Oğlak · Satürn |
| 11 | Uranüs Şelalesi | Kova · Uranüs |
| 12 | Neptün Gölü | Balık · Neptün |
| 13 | Yılancı Patikası | Yılancı · Kiron |
| 14 | Fobos Kanyonu | Koç · Fobos |
| 15 | Titan Tepeleri | Boğa · Titan |
| 16 | İo Ateş Bahçesi | İkizler · İo |
| 17 | Europa Buz Kıyısı | Yengeç · Europa |
| 18 | Ganymede Kalesi | Aslan · Ganymede |
| 19 | Vesta Ocağı | Başak · Vesta |
| 20 | Eris Zirvesi | Terazi · Eris |

- 21-60 arası duraklar yıldızlara ve uzaya doğru ilerler: Sirius Korusu, Vega Bağları … Satürn Halkaları, Plüton Sınırı, Yıldızlar Kapısı.
- Haritada yer adı ve burç simgesi görünür; burç ve gezegen durak kartında, adın altında yazar. Adlar `PLACE_NAMES` listesinde.
- Bir durağı ilk kez bitirince Misket patikadan sonraki durağa yürür.
- Her durakta iki etap var:
  1. **1. etap:** normal. Yıldızlar puandan gelir (aşağıya bak). Sonraki durağı bu açar.
  2. **Doomies modu:** isteğe bağlı patron dövüşü. Kazanınca durak altına döner.

## Puan ve yıldızlar
- Tahtanın üstünde puan barı var; puan arttıkça dolar, üç yıldız eşiği geçildikçe yanar. Bar 3. yıldızda biter. Bölümü kazanınca en az 1 yıldız; 2 ve 3. yıldız puan eşiklerine bağlı.
- Puanlar:
  - Balon başına 30 puan; zincirin her adımında katlanır (2. adımda 60, 3. adımda 90…).
  - Engel (sandık, buz, kül, kor, zincir) başına 60.
  - Özel taş yapmak: yıldırım 200, bomba 300, gökkuşağı 500. Birleşimler: artı yıldırım 450, yıldırım bombası 600, dev kedi 900, bomba yağmuru 1.000; aşırı yüklü balonun patlaması 150.
  - Kurtarılan yavru kedi 1.000.
  - Final: kalan özel taş başına 400 (ayrıca patlattıkları), kalan hamle başına 250. Hamleler tek tek puana dönüşür. Tahtanın sağ üstündeki **Geç** düğmesi gösteriyi atlar ve kazanılanları tek kartta gösterir.
- Her patlamada kazanılan puan tahtada yukarı süzülür.
- Eşikler her durak için otomatik oyuncunun puanlarından çıkarıldı (`LEVEL_STARS`): 2. yıldız kazanan oyunların en düşük %20'lik diliminde, 3. yıldız ortanca puanın biraz altında.

## Daha çok kombo
- Yukarıdan düşen balon %20 ihtimalle altındaki balonla aynı renkte gelir (`SPAWN_LUCK`); zincirler sıklaşır.
- **Kombo hediyesi:** 4'lü zincirde tahtaya bir yıldırım, 6'lıda bomba, 8'lide gökkuşağı düşer (`COMBO_GIFT`).
- Bunlar oyunu kolaylaştırdığı için 21-60 arası hamleler ve bütün Doomies canları yeniden ölçüldü.

## Tahta şekilleri
- 3. duraktan itibaren bölümler farklı şekillerde: yuvarlak, kalp, kum saati, artı, iki ada, delikli, kemer, basamak; arada tam kare de var (`SHAPES`, `SHAPE_CYCLE`).
- Boşluklar oynanmaz; balonlar boşlukların üstünden aşağı düşer ama boşluktan geçerken görünmez, kenardan süzülüp çıkar. Kuzgun ve Paşa'nın karartmaları da yalnızca tahtanın şeklini kaplar. Yavru kedi, kendi sütununun en alt oynanan hücresine inince kurtulur.
- Engeli çok olan 7 durak şekilsiz kaldı (`SHAPE_SKIP`); şekilli hâlleri fazla uzun sürüyordu.
- Şekiller zorluğu değiştirdiği için 60 durağın hamleleri yeniden ölçüldü (`LEVEL_MOVES`, 11-32 hamle) ve yıldız eşikleri yeniden hesaplandı.
- Editörde "Boşluk" fırçası var; kendi şeklini çizebilirsin.

## Ek hamle
- Hamle bitince "+5 hamle ile devam et" düğmesi çıkar; yıldız harcanır: ilk seferde 3, sonra 5, sonra 8 yıldız.
- Haritadaki yıldız sayısı harcanabilir yıldızdır (kazanılan toplam eksi harcanan). Durak kilitleri harcamadan etkilenmez.
- Gerçek parayla ek hamle Android paketiyle eklenecek.

## Yeni engeller ve hedefler (21. duraktan itibaren)
- **Yavru kedi:** balonun içine sıkışmış yavrular. Altlarındaki balonları patlatıp en alt sıraya indirince kurtulurlar. Kaydırılabilirler ama eşleşmezler, patlamalardan etkilenmezler.
- **Zincirli balon:** kaydırılamaz. Bir eşleşmeye katılınca ya da bir patlamaya denk gelince zinciri kırılır, balon yerinde kalır.
- **Buz:** sandık gibi engel ama iki vuruşta kırılır; ilk vuruşta çatlar.
- Her biri ilk göründüğü bölümde Misket kısaca anlatır.
- Hamle sayıları otomatik oyuncuyla ayarlandı: 21. duraklarda otomatik oyuncu yaklaşık %75, son duraklarda %55 kazanacak şekilde; her 8 durakta bir daha kolay bir "nefes durağı" var. Bölümler 13-30 hamle.

## Bölüm editörü
- Yönetici modu haritanın üstüne ✎ düğmesini getirir.
- Renk ve hamle sayısı seçilir, fırçayla tahtaya sandık, buz, zincir, yavru kedi boyanır, hedefler eklenir ("Tahtadan doldur" engelleri sayıp hedefe yazar).
- **Dene:** bölümü hemen oynatır; kayıt tutulmaz, bitince editöre döner.
- **Otomatik oyuncuyla ölç:** bölümü 30 kez oynatıp kazanma oranını söyler (%60-90 iyi aralık).
- **Kodu kopyala:** bölümü kısa bir metin olarak verir; bana yapıştırırsan oyuna eklerim. **Kodu yükle** ile bir kod geri yüklenir. Var olan bir durak da üstteki listeden yüklenip değiştirilebilir.
- Yerleşim kodu: her satır 7 harf, 9 satır. `.` balon, `C` sandık, `I` buz, `L` zincirli balon, `K` yavru kedi.

## Boss savaşları
- 10, 20, 30, 40, 50 ve 60. durakların 1. etabı boss savaşıdır. Haritada bu durakların üstünde taç var, kartta "BOSS" yazar.
- Tahta tam kare, tek hedef boss'un canı. Zayıf rengi 2 kat, dayanıklı rengi yarım vurur. Boss 3 hamlede bir hilesini yapar; canı yarıya inince öfkelenir, 2 hamlede bir saldırır.

| Durak | Boss | Hilesi |
|---|---|---|
| 10 | Kış Prensi Buzdiş | balonları buza çevirir |
| 20 | Demir Usta Zincirbaz | balonlara zincir vurur |
| 30 | Kaya Bekçisi Sandıkçı Dev | balonların yerine sandık atar |
| 40 | Bulut Lordu Fırtına Gözü | bir sırayı kaydırır |
| 50 | Ay Kraliçesi Gölge Kraliçe | balonları dayanıklı rengine boyar |
| 60 | Yıldız Yutucu Kara Delik | her saldırıda başka bir hile |

- Yıldız kalan hamleye göre (5+ hamle 3 yıldız, 2+ hamle 2 yıldız). İlk zaferde +25 elmas (`BOSS_BONUS`).
- Oyuncu geri bildirimiyle kolaylaştırıldı: 25 hamle (Kara Delik 27), canlar 760-1.240. Otomatik oyuncu ilk beş boss'u yaklaşık %90, Kara Delik'i %75 yeniyor (`BOSS_STOPS`, `BOSS_STOP_HP`).
- Bu durakların Doomies etabı da durur.

## Doomies modu
- Hedef yerine canı olan bir patron (Doomie) var. Patlayan her balon hasar verir.
- Patronun elementi durağın burcundan gelir: ateş, toprak, fırtına, su. Bir renge zayıftır (2 kat hasar), kendi rengine dayanıklıdır (yarım hasar). Panelde renkli noktalarla gösterilir.
- Patron her 3 hamlede saldırır (sayaç panelde): sırayla kor, kül, deprem.
  - **Kor:** 3 hamle içinde yanında eşleşme yapıp söndürmezsen 1 hamle yakar.
  - **Kül:** sandık gibi engel; yanında eşleşme yapınca kırılır.
  - **Deprem:** rastgele bir sıra bir hücre kayar.
- **Lav:** her 5 hamlede alt sıra lava döner (en çok 3 sıra). Mavi 4'lü ya da daha büyük eşleşme lavı bir sıra geri iter.
- **Öfke:** patronun canı yarıya inince 4 kaya yağar ve saldırılar 2 hamlede bire iner.
- Doomies 1. etaptan 4 hamle fazla verir. Canlar (`BOSS_HP`) oyuncu geri bildirimiyle %20 düşürüldü: otomatik oyuncu artık yaklaşık %70-80 kazanır.

## Kombo
- Bir hamlenin başlattığı zincir sayısı kombodur. Sağ üstteki sayaç bu oyundaki en iyi komboyu ve o durağın rekorunu gösterir.
- Kombo yapınca alttaki şeritte kombo ve durağın rekoru yazar; rekor kırılınca "Yeni rekor" çıkar. Rekor durak kartında da görünür.

## Elmas ve kediler
- Her kazanılan bölüm elmas verir. İlk 10 durakta az: ilk kazanışta 2 + yıldız sayısı (3-5), tekrar oynayışta 1. 11. duraktan itibaren: ilk kazanışta 8 + yıldız başına 2, tekrarda 2. Doomies modunda 1,5 kat. Değerler `diamondsFor` fonksiyonunda.
- İlk elmastan sonra haritada elmas düğmesi parlar ve bir not ne işe yaradığını söyler; dokununca Kedi Dükkânı açılır. Bölüm içinde biten bir kedinin düğmesine basınca da dükkân açılır.
- Konuşan kedi ve puan barı tahtanın hemen üstünde durur.
- Kediler bölüm içinde tahtanın altındaki çubuktan seçilir. Hamle harcamaz. Vurdukları balon iri piksellere dağılır.

| Kedi | Unvan | Eğitim durağı | Fiyat | Yetenek |
|---|---|---|---|---|
| Çakıl | Seken Taş | 2. durak | 120 | Aynı renkten 6 balona zıplar; son zıplayışta pati darbesiyle çevresini de patlatır. |
| Tarçın | Yumak Ustası | 4. durak | 160 | Dört çapraza yumak yuvarlar; sandıklar dahil her şeyi patlatır. |
| Duman | Mırıl Büyücüsü | 6. durak | 220 | Çevredeki balonları dokunduğun balonun rengine çevirir; bomba doğar. |
| Kuzgun | Gece Avcısı | 8. durak | 200 | 8 pençe atar: önce engellere, engel kalmazsa balonlara. |
| Mışıl | Uykucu Bilge | 11. durak | 280 | Tahtanın ortasında uyur; gece çöker, rüyasında zaman geri akar, 3 hamle verir. |
| Tosun | Tombik Komando | 14. durak | 260 | Kırmızı bandanalı, kamuflaj tüylü tombik kedi; iki taramalıyla rastgele 14 mermi atar, her mermi bir balonu ya da engeli patlatır. |
| Paşa | Bıyıklı Paşa | 17. durak | 300 | Beyaz, bıyıklı, sert bakışlı kedi; tahtanın en kalabalık (engel öncelikli) üç yerine bakar, her biri 3x3 patlar. |

Kedi evindeki rehber kedinin adı Misket.

- Oyun başında hiç kedi yok. Her kedi kendi eğitim durağının başında açılır: eğitimdeki deneme bedavadır, üstüne 1 tane hediye gelir (`CAT_GIFT`). Sonrası elmasla alınır.
- Eğitim durağından bir önceki durağın sonunda "Sonraki durakta yeni kedi: …" yazar.
- **Uygulamalı eğitim:** kedi evi "Yeni dostun …" der, kedi düğmesi parlar; basınca bir balon parlar, ona dokununca yetenek çalışır ve kedi ne olduğunu açıklar.
- Her yetenek başlamadan kedinin adı tahtanın ortasından şerit hâlinde geçer.
- Eğitim durağı (`demoAt`) ve fiyatlar `CATS` listesinde.
- Haritadaki elmas düğmesi Kedi Dükkânı'nı açar.
- **Kedi evi:** tahtanın üstünde. Üç renkli kedi kapıdan çıkıp konuşur: komboda över, 5 ve 2 hamle kalınca üzülüp uyarır, ipucu verir, Doomie saldırılarını haber verir. Bölüm sonu kartında da kazanınca kutlar, kaybedince "vah vah" der.
- **Geliştirici düğmeleri** (haritanın en altındaki koyu şerit; yayından önce kaldırılacak):
  - **Yönetici:** açınca asıl kayıt saklanır; bütün duraklar ve kediler açılır, 300 elmas gelir, editör düğmesi görünür. Kapatınca asıl kayıt geri gelir (yönetici modundaki ilerleme silinir).
  - **Sıfırla:** iki kez basınca oyun baştan başlar; eski kayıt kenara konur. Düğme "Eski kaydı geri getir" olur; basınca eski kayıt aynen döner.

## Günlük Çark
- Haritanın sağ altındaki "Çark" düğmesi. Günde bir kez bedava çevrilir (cihazın tarihine göre); hak varken düğme sarı yanar.
- Dilimler eşit görünür ama olasılıklar farklıdır; çarkın altındaki "Olasılıklar" bölümünde yazar:
  2 elmas %34 · 3 elmas %26 · 5 elmas %16 · 8 elmas %10 · 15 elmas %6 · 1 kedi %5 · 30 elmas %2,5 · 100 elmas %0,5.
- Kedi çıkarsa açılmış kedilerden biri gelir; hiç kedi açılmamışsa yerine 15 elmas verilir.
- Dilimler ve olasılıklar `WHEEL` listesinde.

## Harita
- Parke taşlı patika, kenar taşları, geçilen yolda kedi patisi izleri, Misket'in başlangıçtaki kulübesi.
- Yukarı çıktıkça dört bölgeden geçilir:
  - **Orman (1-20):** çayır, dereler ve tahta köprüler, nilüferli göletler, çiçekler, mantarlar, pembe çiçekli ağaçlar, kelebekler.
  - **Karlı dağ (21-35):** karlı çamlar, kardan adamlar, donmuş dere ve göletler; durmadan kar yağar.
  - **Bulutlar (36-48):** bulut zemin, gökkuşakları, sıcak hava balonları; havada parıltılar uçuşur.
  - **Uzay (49-60):** yıldızlar, gezegenler, göktaşları, roketler ve uydular; fenerler yıldıza dönüşür. En tepede halkalı dev gezegen.
- **Gündüz/gece:** telefonun saatine göre. 18-20 arası akşam (turuncu), 20-06 gece (lacivert, gökte yıldızlar, fenerler parlar, ormanda ateş böcekleri), 6-8 sabah (pembe).
- **Hava durumu:** ormanda bazı günler (yaklaşık 10 günde 3) yağmur yağar; o gün her açılışta aynıdır. Yağmur, kar, parıltı ve yıldız katmanı ekranda görünen bölgeye göre değişir.

## Bölümleri değiştirmek
`index.html` içinde `LEVELS` listesi var. Her satır bir durak:
- `sign`, `planet`, `glyph`: burç, gezegen, simge
- `colors`: kaç renk balon (5-6) – renk arttıkça zorlaşır
- `moves`: 1. etabın hamle sayısı (Doomies modunda +4 hamle; patron canları `BOSS_HP` listesinde)
- `goals`: hedefler (`color` 0 kırmızı, 1 sarı, 2 yeşil, 3 mavi, 4 mor, 5 pembe; `n` adet)
- `crateRows`: alttan kaç sıra sandık

Zorluk, her hamlede en çok ilerleme sağlayan hamleyi seçen bir otomatik oyuncuyla denenerek ayarlandı.

## iPhone (ana ekran uygulaması)
- iPhone'da Safari ile https://celiklioguzhan.github.io/balon-duragi/ aç → Paylaş → "Ana Ekrana Ekle". Simgeden tam ekran açılır, internetsiz de çalışır, güncellemeler kendiliğinden gelir.
- Depodaki `manifest.webmanifest`, `sw.js` (önbellek) ve `icons/` bu iş için. App Store sürümü için Apple Developer hesabı (yıllık 99 $) gerekir.

## Henüz yok
Reklam, gerçek parayla elmas/kedi satışı, kayıt/online sıralama, Play Store yayını, günlük görevler, müzik.
