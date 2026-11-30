/*CORE-START*/
// ------------------------------------------------------------------ oyun kuralları (arayüzden bağımsız)
// Kaydırmalı 3'lü eşleştirme: iki komşu balonun yerini değiştir, aynı renkten 3+ yan yana gelsin.
const COLS = 7, ROWS = 9;
const N4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
let _id = 1;

// goals: {type:'color', color, n} ya da {type:'crate', n}. crateRows: alttan kaç sıra sandık.
// Renkler: 0 kırmızı, 1 sarı, 2 yeşil, 3 mavi, 4 mor, 5 pembe
// Her durak bir burç ve o burcun gezegeni.
const LEVELS = [
  { sign: 'Koç',     planet: 'Mars',    glyph: '♈', colors: 5, moves: 14, goals: [{ type: 'color', color: 0, n: 20 }] },
  { sign: 'Boğa',    planet: 'Dünya',   glyph: '♉', colors: 5, moves: 15, goals: [{ type: 'color', color: 2, n: 25 }, { type: 'color', color: 3, n: 25 }] },
  { sign: 'İkizler', planet: 'Merkür',  glyph: '♊', colors: 5, moves: 16, goals: [{ type: 'color', color: 1, n: 28 }, { type: 'color', color: 4, n: 28 }] },
  { sign: 'Yengeç',  planet: 'Ay',      glyph: '♋', colors: 5, moves: 20, crateRows: 2, goals: [{ type: 'crate', n: 14 }] },
  { sign: 'Aslan',   planet: 'Güneş',   glyph: '♌', colors: 5, moves: 18, goals: [{ type: 'color', color: 0, n: 36 }, { type: 'color', color: 1, n: 36 }] },
  { sign: 'Başak',   planet: 'Ceres',   glyph: '♍', colors: 5, moves: 20, crateRows: 2, goals: [{ type: 'crate', n: 14 }, { type: 'color', color: 2, n: 25 }] },
  { sign: 'Terazi',  planet: 'Venüs',   glyph: '♎', colors: 6, moves: 20, goals: [{ type: 'color', color: 1, n: 18 }, { type: 'color', color: 3, n: 18 }, { type: 'color', color: 5, n: 18 }] },
  { sign: 'Akrep',   planet: 'Plüton',  glyph: '♏', colors: 5, moves: 22, crateRows: 3, goals: [{ type: 'crate', n: 21 }] },
  { sign: 'Yay',     planet: 'Jüpiter', glyph: '♐', colors: 6, moves: 22, goals: [{ type: 'color', color: 0, n: 26 }, { type: 'color', color: 4, n: 26 }] },
  { sign: 'Oğlak',   planet: 'Satürn',  glyph: '♑', colors: 6, moves: 28, crateRows: 2, goals: [{ type: 'crate', n: 14 }, { type: 'color', color: 2, n: 20 }, { type: 'color', color: 5, n: 20 }] },
  { sign: 'Kova',    planet: 'Uranüs',  glyph: '♒', colors: 6, moves: 22, goals: [{ type: 'color', color: 3, n: 22 }, { type: 'color', color: 4, n: 22 }, { type: 'color', color: 1, n: 22 }] },
  { sign: 'Balık',   planet: 'Neptün',  glyph: '♓', colors: 6, moves: 30, crateRows: 3, goals: [{ type: 'crate', n: 21 }, { type: 'color', color: 3, n: 20 }, { type: 'color', color: 5, n: 20 }] },
  // 13-20: ikinci tur, bu kez uydular ve cüce gezegenlerle
  { sign: 'Yılancı', planet: 'Kiron',    glyph: '⛎', colors: 6, moves: 21, goals: [{ type: 'color', color: 0, n: 24 }, { type: 'color', color: 3, n: 24 }] },
  { sign: 'Koç',     planet: 'Fobos',    glyph: '♈', colors: 6, moves: 26, crateRows: 2, goals: [{ type: 'crate', n: 14 }, { type: 'color', color: 1, n: 22 }] },
  { sign: 'Boğa',    planet: 'Titan',    glyph: '♉', colors: 6, moves: 20, goals: [{ type: 'color', color: 2, n: 20 }, { type: 'color', color: 4, n: 20 }, { type: 'color', color: 5, n: 20 }] },
  { sign: 'İkizler', planet: 'İo',       glyph: '♊', colors: 6, moves: 26, crateRows: 3, goals: [{ type: 'crate', n: 21 }] },
  { sign: 'Yengeç',  planet: 'Europa',   glyph: '♋', colors: 6, moves: 26, goals: [{ type: 'color', color: 3, n: 30 }, { type: 'color', color: 1, n: 30 }] },
  { sign: 'Aslan',   planet: 'Ganymede', glyph: '♌', colors: 6, moves: 34, crateRows: 3, goals: [{ type: 'crate', n: 21 }, { type: 'color', color: 0, n: 18 }, { type: 'color', color: 2, n: 18 }] },
  { sign: 'Başak',   planet: 'Vesta',    glyph: '♍', colors: 6, moves: 24, goals: [{ type: 'color', color: 0, n: 22 }, { type: 'color', color: 1, n: 22 }, { type: 'color', color: 3, n: 22 }, { type: 'color', color: 4, n: 22 }] },
  { sign: 'Terazi',  planet: 'Eris',     glyph: '♎', colors: 6, moves: 38, crateRows: 3, goals: [{ type: 'crate', n: 21 }, { type: 'color', color: 5, n: 16 }, { type: 'color', color: 2, n: 16 }, { type: 'color', color: 4, n: 16 }] },
  // 21-60: yıldızlar ve uzay; yeni engeller (buz, zincir) ve hedef (yavru kedi). Hamleler otomatik oyuncuyla ayarlandı.
  { place: 'Sirius Korusu', sign: 'Akrep', planet: 'Sirius', glyph: '♏', colors: 5, moves: 14,
    goals: [{ type: 'lock', n: 9 }, { type: 'color', color: 0, n: 22 }, { type: 'color', color: 3, n: 22 }],
    layout: ['.......', '.......', '...L...', '...L...', '.LLLLL.', '...L...', '...L...', '.......', '.......'] },
  { place: 'Vega Bağları', sign: 'Yay', planet: 'Vega', glyph: '♐', colors: 5, moves: 18,
    goals: [{ type: 'kitten', n: 2 }, { type: 'crate', n: 7 }],
    layout: ['.K...K.', '.......', '.......', '.......', '.......', '.......', '.......', '.......', 'CCCCCCC'] },
  { place: 'Kutup Yıldızı Yolu', sign: 'Oğlak', planet: 'Polaris', glyph: '♑', colors: 5, moves: 22,
    goals: [{ type: 'ice', n: 13 }, { type: 'color', color: 1, n: 22 }],
    layout: ['.......', '.......', '.......', '...I...', '..III..', '.IIIII.', '..III..', '...I...', '.......'] },
  { place: 'Andromeda Koyu', sign: 'Kova', planet: 'Andromeda', glyph: '♒', colors: 5, moves: 14,
    goals: [{ type: 'kitten', n: 1 }, { type: 'lock', n: 7 }],
    layout: ['...K...', '.......', '.......', '.......', 'LLLLLLL', '.......', '.......', '.......', '.......'] },
  { place: 'Regulus Tahtı', sign: 'Balık', planet: 'Regulus', glyph: '♓', colors: 5, moves: 16,
    goals: [{ type: 'lock', n: 6 }, { type: 'color', color: 2, n: 18 }, { type: 'color', color: 4, n: 18 }],
    layout: ['.......', '.L..L..', '.L.....', '.......', '.......', '..L.L..', '.......', '.....L.', '.......'] },
  { place: 'Spika Harmanı', sign: 'Yılancı', planet: 'Spika', glyph: '⛎', colors: 5, moves: 27,
    goals: [{ type: 'kitten', n: 1 }, { type: 'ice', n: 8 }],
    layout: ['...K...', '.......', '.......', '.......', '.......', 'I.....I', 'I.....I', 'I.....I', 'I.....I'] },
  { place: 'Altair Köprüsü', sign: 'Koç', planet: 'Altair', glyph: '♈', colors: 5, moves: 26,
    goals: [{ type: 'lock', n: 6 }, { type: 'ice', n: 14 }],
    layout: ['LL...LL', 'L.....L', '.......', '.......', '.......', '.I.I.I.', 'I.I.I.I', '.I.I.I.', 'I.I.I.I'] },
  { place: 'Antares Vadisi', sign: 'Boğa', planet: 'Antares', glyph: '♉', colors: 5, moves: 20,
    goals: [{ type: 'kitten', n: 2 }, { type: 'lock', n: 3 }, { type: 'crate', n: 7 }],
    layout: ['K.....K', '.......', '.......', '.L.L.L.', '.......', '.......', '.......', '.......', 'CCCCCCC'] },
  { place: 'Nunki Ovası', sign: 'İkizler', planet: 'Nunki', glyph: '♊', colors: 5, moves: 14,
    goals: [{ type: 'lock', n: 9 }, { type: 'color', color: 0, n: 22 }, { type: 'color', color: 3, n: 22 }],
    layout: ['.......', '.......', '...L...', '...L...', '.LLLLL.', '...L...', '...L...', '.......', '.......'] },
  { place: 'Deneb Kayalığı', sign: 'Yengeç', planet: 'Deneb', glyph: '♋', colors: 5, moves: 18,
    goals: [{ type: 'kitten', n: 2 }, { type: 'crate', n: 7 }],
    layout: ['.K...K.', '.......', '.......', '.......', '.......', '.......', '.......', '.......', 'CCCCCCC'] },
  { place: 'Kova Pınarı', sign: 'Aslan', planet: 'Sadalmelik', glyph: '♌', colors: 5, moves: 20,
    goals: [{ type: 'ice', n: 13 }, { type: 'color', color: 1, n: 22 }],
    layout: ['.......', '.......', '.......', '...I...', '..III..', '.IIIII.', '..III..', '...I...', '.......'] },
  { place: 'Mercan Lagünü', sign: 'Başak', planet: 'Alrescha', glyph: '♍', colors: 5, moves: 13,
    goals: [{ type: 'kitten', n: 1 }, { type: 'lock', n: 7 }],
    layout: ['...K...', '.......', '.......', '.......', 'LLLLLLL', '.......', '.......', '.......', '.......'] },
  { place: 'Orion Ormanı', sign: 'Terazi', planet: 'Orion', glyph: '♎', colors: 5, moves: 13,
    goals: [{ type: 'lock', n: 6 }, { type: 'color', color: 2, n: 18 }, { type: 'color', color: 4, n: 18 }],
    layout: ['.......', '....L..', '..L....', '..L....', '...L...', '..LL...', '.......', '.......', '.......'] },
  { place: 'Ülker Tepeleri', sign: 'Akrep', planet: 'Ülker', glyph: '♏', colors: 5, moves: 25,
    goals: [{ type: 'kitten', n: 1 }, { type: 'ice', n: 8 }],
    layout: ['...K...', '.......', '.......', '.......', '.......', 'I.....I', 'I.....I', 'I.....I', 'I.....I'] },
  { place: 'Aldebaran Kalesi', sign: 'Yay', planet: 'Aldebaran', glyph: '♐', colors: 5, moves: 26,
    goals: [{ type: 'lock', n: 6 }, { type: 'ice', n: 14 }],
    layout: ['LL...LL', 'L.....L', '.......', '.......', '.......', '.I.I.I.', 'I.I.I.I', '.I.I.I.', 'I.I.I.I'] },
  { place: 'Kastor Köprüsü', sign: 'Oğlak', planet: 'Kastor', glyph: '♑', colors: 5, moves: 19,
    goals: [{ type: 'kitten', n: 2 }, { type: 'lock', n: 3 }, { type: 'crate', n: 7 }],
    layout: ['K.....K', '.......', '.......', '.L.L.L.', '.......', '.......', '.......', '.......', 'CCCCCCC'] },
  { place: 'Yengeç Bulutsusu', sign: 'Kova', planet: 'Bulutsu', glyph: '♒', colors: 5, moves: 15,
    goals: [{ type: 'lock', n: 9 }, { type: 'color', color: 0, n: 22 }, { type: 'color', color: 3, n: 22 }],
    layout: ['.......', '.......', '...L...', '...L...', '.LLLLL.', '...L...', '...L...', '.......', '.......'] },
  { place: 'Kuyrukluyıldız Yolu', sign: 'Balık', planet: 'Halley', glyph: '♓', colors: 5, moves: 18,
    goals: [{ type: 'kitten', n: 2 }, { type: 'crate', n: 7 }],
    layout: ['.K...K.', '.......', '.......', '.......', '.......', '.......', '.......', '.......', 'CCCCCCC'] },
  { place: 'Hasat Ayı Ovası', sign: 'Yılancı', planet: 'Hasat Ayı', glyph: '⛎', colors: 5, moves: 19,
    goals: [{ type: 'ice', n: 13 }, { type: 'color', color: 1, n: 22 }],
    layout: ['.......', '.......', '.......', '...I...', '..III..', '.IIIII.', '..III..', '...I...', '.......'] },
  { place: 'Gül Bulutsusu', sign: 'Koç', planet: 'Rozet', glyph: '♈', colors: 5, moves: 13,
    goals: [{ type: 'kitten', n: 1 }, { type: 'lock', n: 7 }],
    layout: ['...K...', '.......', '.......', '.......', 'LLLLLLL', '.......', '.......', '.......', '.......'] },
  { place: 'Kızıl Dev Mağarası', sign: 'Boğa', planet: 'Betelgeuse', glyph: '♉', colors: 5, moves: 14,
    goals: [{ type: 'lock', n: 6 }, { type: 'color', color: 2, n: 18 }, { type: 'color', color: 4, n: 18 }],
    layout: ['.......', 'L......', '.......', '.L....L', '...L...', '..L..L.', '.......', '.......', '.......'] },
  { place: 'Samanyolu Patikası', sign: 'İkizler', planet: 'Samanyolu', glyph: '♊', colors: 5, moves: 26,
    goals: [{ type: 'kitten', n: 2 }, { type: 'ice', n: 8 }],
    layout: ['..K.K..', '.......', '.......', '.......', '.......', 'I.....I', 'I.....I', 'I.....I', 'I.....I'] },
  { place: 'Halka Bulutsusu', sign: 'Yengeç', planet: 'Lir', glyph: '♋', colors: 5, moves: 23,
    goals: [{ type: 'lock', n: 6 }, { type: 'ice', n: 14 }],
    layout: ['LL...LL', 'L.....L', '.......', '.......', '.......', '.I.I.I.', 'I.I.I.I', '.I.I.I.', 'I.I.I.I'] },
  { place: 'Kuzey Işıkları', sign: 'Aslan', planet: 'Aurora', glyph: '♌', colors: 5, moves: 21,
    goals: [{ type: 'kitten', n: 2 }, { type: 'lock', n: 3 }, { type: 'ice', n: 3 }, { type: 'crate', n: 7 }],
    layout: ['K.....K', '.......', '.......', '.L.L.L.', '.......', '.......', '.......', '..III..', 'CCCCCCC'] },
  { place: 'Neptün Derinlikleri', sign: 'Başak', planet: 'Triton', glyph: '♍', colors: 6, moves: 22,
    goals: [{ type: 'lock', n: 9 }, { type: 'color', color: 0, n: 26 }, { type: 'color', color: 3, n: 26 }],
    layout: ['.......', '.......', '...L...', '...L...', '.LLLLL.', '...L...', '...L...', '.......', '.......'] },
  { place: 'Meteor Yağmuru', sign: 'Terazi', planet: 'Perseidler', glyph: '♎', colors: 5, moves: 17,
    goals: [{ type: 'kitten', n: 2 }, { type: 'crate', n: 14 }],
    layout: ['.K...K.', '.......', '.......', '.......', '.......', '.......', '.......', 'CCCCCCC', 'CCCCCCC'] },
  { place: 'Mars Kanalları', sign: 'Akrep', planet: 'Deimos', glyph: '♏', colors: 6, moves: 30,
    goals: [{ type: 'ice', n: 13 }, { type: 'color', color: 1, n: 26 }],
    layout: ['.......', '.......', '.......', '...I...', '..III..', '.IIIII.', '..III..', '...I...', '.......'] },
  { place: 'Asteroit Kuşağı', sign: 'Yay', planet: 'Pallas', glyph: '♐', colors: 5, moves: 22,
    goals: [{ type: 'kitten', n: 1 }, { type: 'lock', n: 7 }, { type: 'ice', n: 4 }],
    layout: ['...K...', '.......', '.......', '.......', 'LLLLLLL', '.......', '.......', '.......', 'II...II'] },
  { place: 'Gün Batımı Çölü', sign: 'Oğlak', planet: 'Merkür', glyph: '♑', colors: 5, moves: 15,
    goals: [{ type: 'lock', n: 6 }, { type: 'color', color: 2, n: 18 }, { type: 'color', color: 4, n: 18 }],
    layout: ['.......', '.L.....', '.......', '.L....L', '...L...', '..L....', '.....L.', '.......', '.......'] },
  { place: 'Ay Krateri', sign: 'Kova', planet: 'Selene', glyph: '♒', colors: 5, moves: 24,
    goals: [{ type: 'kitten', n: 2 }, { type: 'ice', n: 8 }],
    layout: ['..K.K..', '.......', '.......', '.......', '.......', 'I.....I', 'I.....I', 'I.....I', 'I.....I'] },
  { place: 'Güneş Tacı', sign: 'Balık', planet: 'Korona', glyph: '♓', colors: 5, moves: 22,
    goals: [{ type: 'lock', n: 6 }, { type: 'ice', n: 14 }],
    layout: ['LL...LL', 'L.....L', '.......', '.......', '.......', '.I.I.I.', 'I.I.I.I', '.I.I.I.', 'I.I.I.I'] },
  { place: 'Yıldız Tozu Tarlası', sign: 'Yılancı', planet: 'Yıldız tozu', glyph: '⛎', colors: 5, moves: 21,
    goals: [{ type: 'kitten', n: 2 }, { type: 'lock', n: 3 }, { type: 'ice', n: 3 }, { type: 'crate', n: 7 }],
    layout: ['K.....K', '.......', '.......', '.L.L.L.', '.......', '.......', '.......', '..III..', 'CCCCCCC'] },
  { place: 'Venüs Bulutları', sign: 'Koç', planet: 'Venüs', glyph: '♈', colors: 6, moves: 22,
    goals: [{ type: 'lock', n: 9 }, { type: 'color', color: 0, n: 26 }, { type: 'color', color: 3, n: 26 }],
    layout: ['.......', '.......', '...L...', '...L...', '.LLLLL.', '...L...', '...L...', '.......', '.......'] },
  { place: 'Kara Delik Kıyısı', sign: 'Boğa', planet: 'Kara delik', glyph: '♉', colors: 5, moves: 17,
    goals: [{ type: 'kitten', n: 2 }, { type: 'crate', n: 14 }],
    layout: ['.K...K.', '.......', '.......', '.......', '.......', '.......', '.......', 'CCCCCCC', 'CCCCCCC'] },
  { place: 'Jüpiter Fırtınası', sign: 'İkizler', planet: 'Büyük Kızıl Leke', glyph: '♊', colors: 6, moves: 30,
    goals: [{ type: 'ice', n: 13 }, { type: 'color', color: 1, n: 26 }],
    layout: ['.......', '.......', '.......', '...I...', '..III..', '.IIIII.', '..III..', '...I...', '.......'] },
  { place: 'Satürn Halkaları', sign: 'Yengeç', planet: 'Satürn', glyph: '♋', colors: 5, moves: 20,
    goals: [{ type: 'kitten', n: 1 }, { type: 'lock', n: 7 }, { type: 'ice', n: 4 }],
    layout: ['...K...', '.......', '.......', '.......', 'LLLLLLL', '.......', '.......', '.......', 'II...II'] },
  { place: 'Uranüs Buzulları', sign: 'Aslan', planet: 'Uranüs', glyph: '♌', colors: 5, moves: 14,
    goals: [{ type: 'lock', n: 6 }, { type: 'color', color: 2, n: 18 }, { type: 'color', color: 4, n: 18 }],
    layout: ['.......', '......L', '.LL....', '......L', '...L...', '..L....', '.......', '.......', '.......'] },
  { place: 'Neptün Rüzgârları', sign: 'Başak', planet: 'Neptün', glyph: '♍', colors: 5, moves: 24,
    goals: [{ type: 'kitten', n: 2 }, { type: 'ice', n: 8 }],
    layout: ['..K.K..', '.......', '.......', '.......', '.......', 'I.....I', 'I.....I', 'I.....I', 'I.....I'] },
  { place: 'Plüton Sınırı', sign: 'Terazi', planet: 'Plüton', glyph: '♎', colors: 5, moves: 23,
    goals: [{ type: 'lock', n: 6 }, { type: 'ice', n: 14 }],
    layout: ['LL...LL', 'L.....L', '.......', '.......', '.......', '.I.I.I.', 'I.I.I.I', '.I.I.I.', 'I.I.I.I'] },
  { place: 'Yıldızlar Kapısı', sign: 'Akrep', planet: 'Kuyruk yıldızı', glyph: '♏', colors: 5, moves: 20,
    goals: [{ type: 'kitten', n: 2 }, { type: 'lock', n: 3 }, { type: 'ice', n: 3 }, { type: 'crate', n: 7 }],
    layout: ['K.....K', '.......', '.......', '.L.L.L.', '.......', '.......', '.......', '..III..', 'CCCCCCC'] },
];
// Durak adları: burcun ve gezegenin ruhunu taşıyan yer adları. Burç ve gezegen durak kartında görünür.
const PLACE_NAMES = ['Kızıl Koç Geçidi', 'Boğa Çayırı', 'İkiz Rüzgâr Tepesi', 'Gümüş Ay Koyu', 'Altın Yele Ovası', 'Başak Tarlaları', 'Venüs Gül Bahçesi', 'Akrep Mağarası', 'Jüpiter Korusu', 'Satürn Yaylası', 'Uranüs Şelalesi', 'Neptün Gölü', 'Yılancı Patikası', 'Fobos Kanyonu', 'Titan Tepeleri', 'İo Ateş Bahçesi', 'Europa Buz Kıyısı', 'Ganymede Kalesi', 'Vesta Ocağı', 'Eris Zirvesi'];
// Tahta şekilleri: '#' boşluk (oynanmaz), '.' oynanır. Bölümler sırayla bu şekilleri kullanır.
const SHAPES = {
  yuvarlak: ['##...##', '#.....#', '.......', '.......', '.......', '.......', '.......', '#.....#', '##...##'],
  kalp:     ['#..#..#', '.......', '.......', '.......', '.......', '.......', '#.....#', '##...##', '###.###'],
  kumsaati: ['.......', '.......', '#.....#', '##...##', '##...##', '##...##', '#.....#', '.......', '.......'],
  arti:     ['##...##', '##...##', '.......', '.......', '.......', '.......', '.......', '##...##', '##...##'],
  adalar:   ['...#...', '...#...', '.......', '.......', '.......', '.......', '.......', '...#...', '...#...'],
  delikli:  ['#.....#', '.......', '.......', '.#...#.', '.......', '.......', '.#...#.', '.......', '#.....#'],
  kemer:    ['.......', '.......', '.......', '.......', '.......', '.......', '...#...', '..###..', '..###..'],
  basamak:  ['......#', '......#', '.......', '.......', '.......', '.......', '.......', '#......', '#......'],
};
const SHAPE_CYCLE = ['yuvarlak', 'kalp', 'kumsaati', 'arti', 'adalar', 'delikli', 'kemer', 'basamak', null];
/** Bölümün yerleşimine şekli uygular; boşluğa düşen yavruyu aşağı kaydırır. */
function shapeLayout(base, shape) {
  const g = base.map(r => r.split(''));
  if (!shape) return base.slice();
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
    if (SHAPES[shape][r][c] !== '#') continue;
    if (g[r][c] === 'K') { for (let y = r + 1; y < ROWS - 1; y++) if (SHAPES[shape][y][c] !== '#' && g[y][c] === '.') { g[y][c] = 'K'; break; } }
    g[r][c] = '#';
  }
  return g.map(r => r.join(''));
}
// Hamle sayıları: tahta şekilleri ve kombo kuralları sonrası otomatik oyuncuyla yeniden ölçüldü.
const LEVEL_MOVES = [11, 15, 16, 11, 24, 18, 21, 24, 23, 29, 19, 28, 26, 25, 25, 29, 28, 27, 18, 25, 16, 16, 31, 18, 17, 25, 25, 27, 14, 16, 26, 15, 18, 27, 28, 29, 12, 15, 20, 16, 21, 25, 29, 22, 29, 16, 25, 12, 15, 21, 21, 25, 32, 29, 28, 19, 14, 21, 23, 18];
// Engeli çok olan bazı duraklar şekilsiz (tam kare) kalır; yoksa fazla uzun sürüyorlar.
const SHAPE_SKIP = [13, 15, 17, 25, 26, 49, 58];
// Yıldız puan eşikleri [1, 2, 3]: otomatik oyuncunun kazandığı oyunların puan dağılımından (2: %20'lik dilim, 3: ortancanın %95'i).
const LEVEL_STARS = [[5000, 12500, 20000], [7000, 17000, 27000], [6500, 16500, 21500], [1500, 4000, 13500], [6000, 14500, 19500], [6000, 15000, 20000], [3500, 9500, 12500], [7000, 17500, 20000], [4500, 10500, 13000], [6000, 15000, 17000], [4500, 11500, 13000], [5500, 13500, 16000], [4500, 11000, 13500], [6500, 16500, 18000], [4500, 12000, 13500], [7000, 18000, 24500], [5000, 12000, 13500], [7000, 18000, 21000], [5000, 13000, 15500], [6500, 16000, 20000], [5000, 13000, 16000], [6000, 15000, 22000], [5000, 13000, 16500], [4500, 11000, 16500], [4000, 10500, 15500], [14000, 35500, 47500], [14500, 36000, 48000], [11500, 28500, 37500], [8000, 20000, 29000], [6000, 15000, 21500], [7000, 17500, 24500], [3500, 9000, 10500], [4500, 11500, 14500], [9500, 24000, 29500], [8500, 21000, 30500], [12000, 30000, 32000], [6500, 16500, 20000], [9500, 24000, 27500], [7000, 18000, 21500], [4000, 10000, 13500], [4500, 11500, 15000], [6000, 14500, 25500], [13000, 32500, 38500], [6000, 15500, 24500], [4500, 11500, 13500], [8000, 20500, 30000], [5500, 14000, 17000], [5500, 14000, 16500], [5000, 13000, 17500], [15500, 38000, 41000], [6000, 15000, 20500], [9000, 22500, 32000], [5000, 13000, 14500], [9500, 24000, 34000], [7000, 17500, 24500], [10000, 24500, 29000], [4500, 11500, 15500], [6000, 15000, 22000], [12000, 30000, 52500], [7500, 18000, 25000]];
// Boss durakları: her 10 durakta bir (0'dan sayılır: 9, 19, ...). Her boss'un kendine özgü bir hilesi var.
// hp ve moves otomatik oyuncuyla ayarlandı (calibb.js), sonra oyuncu geri bildirimiyle kolaylaştırıldı (can %22 az, +1 hamle). Renkler: 0 kırmızı, 1 sarı, 2 yeşil, 3 mavi, 4 mor, 5 pembe.
const BOSS_TRICKS = {
  freeze: { name: 'Dondurur', info: 'balonları buza çevirir' },
  lock:   { name: 'Zincirler', info: 'balonlara zincir vurur' },
  crate:  { name: 'Sandık atar', info: 'balonların yerine sandık atar' },
  quake:  { name: 'Sarsar', info: 'bir sırayı kaydırır' },
  mix:    { name: 'Boyar', info: 'balonları dayanıklı rengine boyar' },
  all:    { name: 'Her şey', info: 'her saldırıda başka bir hile yapar' },
};
const BOSS_STOPS = {
  9:  { name: 'Buzdiş',        title: 'Kış Prensi',      body: '#7fd6ff', weak: 0, resist: 3, trick: 'freeze', hp: 0, moves: 25 },
  19: { name: 'Zincirbaz',     title: 'Demir Usta',      body: '#9aa0b8', weak: 1, resist: 4, trick: 'lock',   hp: 0, moves: 25 },
  29: { name: 'Sandıkçı Dev',  title: 'Kaya Bekçisi',    body: '#c9a36a', weak: 2, resist: 0, trick: 'crate',  hp: 0, moves: 25 },
  39: { name: 'Fırtına Gözü',  title: 'Bulut Lordu',     body: '#ffc61a', weak: 4, resist: 1, trick: 'quake',  hp: 0, moves: 25 },
  49: { name: 'Gölge Kraliçe', title: 'Ay Kraliçesi',    body: '#7b5cff', weak: 3, resist: 2, trick: 'mix',    hp: 0, moves: 25 },
  59: { name: 'Kara Delik',    title: 'Yıldız Yutucu',   body: '#3b2f6e', weak: 0, resist: 4, trick: 'all',    hp: 0, moves: 27 },
};
const BOSS_STOP_HP = { 9: 760, 19: 930, 29: 1010, 39: 1130, 49: 1230, 59: 1240 };
const BOSS_BONUS = 25;   // boss ilk kez yenilince ek elmas
for (const k in BOSS_STOPS) BOSS_STOPS[k].hp = BOSS_STOP_HP[k];
LEVELS.forEach((l, i) => {
  l.name = l.place || PLACE_NAMES[i];
  l.zodiac = l.sign + ' · ' + l.planet;
  l.stars = LEVEL_STARS[i];
  if (typeof LEVEL_MOVES !== 'undefined' && LEVEL_MOVES[i]) l.moves = LEVEL_MOVES[i];
  // yerleşim + şekil; engel hedefleri tahtada kalan sayıya göre düzeltilir
  const base = l.layout || Array.from({ length: ROWS }, (_, r) => (r >= ROWS - (l.crateRows || 0) ? 'C' : '.').repeat(COLS));
  l.shape = i < 2 || SHAPE_SKIP.includes(i) ? null : SHAPE_CYCLE[(i - 2) % SHAPE_CYCLE.length];
  l.layout = shapeLayout(base, l.shape);
  if (BOSS_STOPS[i]) {
    // boss durağı: tam kare tahta, tek hedef boss'un canı
    const b = BOSS_STOPS[i];
    l.bossStop = b; l.shape = null; l.crateRows = 0;
    l.layout = Array.from({ length: ROWS }, () => '.'.repeat(COLS));
    l.moves = b.moves; l.colors = 5; l.stars = null;   // yıldız kalan hamleye göre (Doomies gibi)
    l.goals = [{ type: 'boss', n: b.hp }];
    return;
  }
  const flat = l.layout.join('');
  const count = ch => flat.split(ch).length - 1;
  l.goals = l.goals.map(g => {
    const ch = { crate: 'C', ice: 'I', lock: 'L', kitten: 'K' }[g.type];
    return ch ? { ...g, n: count(ch) } : g;
  }).filter(g => g.n > 0);
});

// Kediler: elmasla alınan yardımcılar. Kullanmak hamle harcamaz.
// Her kedi kendi eğitim durağında (demoAt, 0'dan sayılır) açılır: eğitimdeki deneme bedava, üstüne CAT_GIFT kadar hediye.
// target: bir balona dokunmak gerekir mi; how: nişan alırken, after: eğitimden sonra söylenen.
const CAT_GIFT = 1;
const CATS = {
  zipzip: { name: 'Çakıl', title: 'Seken Taş', price: 120, target: true,  demoAt: 1,
    info: 'Dokunduğun balondan başlar, aynı renkten 6 balona zıplar; son zıplayışta pati darbesiyle çevresini de patlatır.',
    how: 'Bir balona dokun, 6 balona zıplar', after: '6 balon ve pati darbesi. Hamle harcamadı!' },
  yumak:  { name: 'Tarçın', title: 'Yumak Ustası', price: 160, target: true,  demoAt: 3,
    info: 'Dokunduğun yerden dört çapraza yumak yuvarlar; yolundaki her şey patlar, sandıklar dahil.',
    how: 'Bir balona dokun, çaprazları patlatır', after: 'Çaprazdaki her şey patladı, sandıklar bile!' },
  mirmir: { name: 'Duman', title: 'Mırıl Büyücüsü', price: 220, target: true,  demoAt: 5,
    info: 'Mırlar: dokunduğun balonun çevresindeki balonlar onun rengine döner ve bomba doğar.',
    how: 'Bir balona dokun, çevresi o renge döner', after: 'Hepsi aynı renk oldu ve bomba doğdu!' },
  golge:  { name: 'Kuzgun', title: 'Gece Avcısı', price: 200, target: false, demoAt: 7,
    info: 'Avlanır: 8 pençe atar. Önce engellere (sandık, kül, kor), engel kalmazsa balonlara.',
    how: '', after: '8 pençe: önce engeller, sonra balonlar!' },
  tembel: { name: 'Mışıl', title: 'Uykucu Bilge', price: 280, target: false, demoAt: 10,
    info: 'Tahtanın ortasında uyur; rüyasında zaman geri akar, 3 hamle kazanırsın.',
    how: '', after: 'Mışıl uyudu, sen 3 hamle kazandın. Sıkışınca çağır!' },
  komando: { name: 'Tosun', title: 'Tombik Komando', price: 260, target: false, demoAt: 13,
    info: 'İki taramalıyla rastgele ateş eder: 14 mermi, her biri bir balonu ya da engeli patlatır.',
    how: '', after: '14 mermi! Tombik ama keskin nişancı.' },
  pasa: { name: 'Paşa', title: 'Bıyıklı Paşa', price: 300, target: false, demoAt: 16,
    info: 'Sert bir bakış atar: tahtanın en kalabalık üç yerine bakar, her biri 3x3 patlar.',
    how: '', after: 'Bir bakışla üç yer havaya uçtu!' },
};
// Puan: balon başına 30, zincirin her adımında katlanır; engeller, özel taşlar ve yavrular ek puan verir.
const SCORE = { balloon: 30, block: 60, rescue: 1000, special: { rocketH: 200, rocketV: 200, rocketX: 450, band3H: 600, band3V: 600, bombRain: 1000, giant: 900, charge: 150, bomb: 300, rainbow: 500 }, finaleSpecial: 400, finaleMove: 250 };
const SPAWN_LUCK = 0.2;       // yukarıdan düşen balonun alttakiyle aynı renkte gelme şansı: zincirleri sıklaştırır
const COMBO_GIFT = { 4: 'rocket', 6: 'bomb', 8: 'rainbow' };   // bu zincir uzunluğunda tahtaya hediye özel taş düşer
const DIAMOND_BIG = 10;        // bu duraktan sonra (0'dan sayılır: 11. durak ve sonrası) ödül büyür
const DOOM_DIAMOND_X = 1.5;   // Doomies modunda elmas çarpanı
/** Kazanılan bölümün elması. Her durak verir: ilk 10 durakta az, sonrasında daha çok. first: o etabın ilk kazanılışı mı. */
function diamondsFor(i, stars, doom, first) {
  const base = i < DIAMOND_BIG ? (first ? 2 + stars : 1) : (first ? 8 + 2 * stars : 2);
  return Math.round(base * (doom ? DOOM_DIAMOND_X : 1));
}

// Günlük çark: günde bir kez. Dilimler eşit görünür, olasılıklar (yüzde) farklıdır; çarkın altında yazar.
const WHEEL = [
  { dia: 2,   p: 34 },
  { dia: 15,  p: 6 },
  { dia: 3,   p: 26 },
  { cat: true, p: 5 },
  { dia: 5,   p: 16 },
  { dia: 100, p: 0.5 },
  { dia: 8,   p: 10 },
  { dia: 30,  p: 2.5 },
];
function spinWheel() {
  let x = Math.random() * WHEEL.reduce((a, s) => a + s.p, 0);
  for (let i = 0; i < WHEEL.length; i++) { x -= WHEEL[i].p; if (x < 0) return i; }
  return 0;
}

// Doomies modu (altın etap): durağın burcunun elementinden bir patron. Renkler element sayılır:
// kırmızı ateş, mavi su, yeşil toprak, sarı şimşek. Patron bir renge zayıftır (2 kat hasar), kendi rengine dayanıklıdır (yarım).
const ELEMENTS = {
  fire:  { name: 'Ateş Doomie',   weak: 3, resist: 0, body: '#ff5a2e' },
  earth: { name: 'Toprak Doomie', weak: 0, resist: 2, body: '#3fae49' },
  air:   { name: 'Fırtına Doomie', weak: 2, resist: 1, body: '#ffc61a' },
  water: { name: 'Su Doomie',     weak: 1, resist: 3, body: '#3d8bff' },
};
const SIGN_ELEMENT = ['fire', 'earth', 'air', 'water'];   // burçlar sırayla ateş, toprak, hava, su
// Doomies canları: otomatik oyuncuyla ölçüldü (calibd.js), sonra oyuncu geri bildirimiyle %20 düşürüldü; hamle +4.
const LAVA_EVERY = 5, MAX_LAVA = 3, EMBER_FUSE = 3;
const BOSS_HP = [485, 675, 750, 555, 910, 820, 390, 1010, 500, 990, 410, 590, 490, 530, 505, 485, 555, 570, 425, 1140, 670, 790, 1130, 735, 650, 1145, 1065, 1060, 590, 1005, 1015, 615, 715, 1155, 1105, 1100, 590, 700, 995, 1040, 830, 1165, 1270, 1000, 570, 820, 530, 690, 765, 1295, 1060, 1110, 550, 1170, 650, 925, 725, 1020, 1020, 1120];

/** Durağın Doomies etabı: hedef yerine canı olan bir patron. */
function hardOf(level) {
  const i = Math.max(0, LEVELS.indexOf(level));
  return { ...level, bossStop: null, colors: LEVELS[i].bossStop ? 5 : level.colors, hard: true, doom: true, crateRows: 0, layout: null, shape: null, element: SIGN_ELEMENT[i % 4], hp: BOSS_HP[i], moves: i >= 20 ? Math.min(32, level.moves + 4) : level.moves + 4,
    goals: [{ type: 'boss', n: BOSS_HP[i] }] };
}

function rnd(n) { return Math.floor(Math.random() * n); }
function inB(r, c) { return r >= 0 && r < ROWS && c >= 0 && c < COLS; }
const SPECIALS = { rocketH: 1, rocketV: 1, rocketX: 1, band3H: 1, band3V: 1, bombRain: 1, giant: 1, bomb: 1, rainbow: 1 };
function isSpecial(t) { return !!t && SPECIALS[t.kind] === 1; }
function canSwap(t) { return !!t && ((t.kind === 'b' && !t.lock) || isSpecial(t) || t.kind === 'kitten'); }
/** Yanında eşleşme olunca ya da patlamayla kırılan engeller. */
function breakable(t) { return !!t && (t.kind === 'crate' || t.kind === 'ash' || t.kind === 'ember' || t.kind === 'ice'); }
function isRocket(t) { return !!t && (t.kind === 'rocketH' || t.kind === 'rocketV'); }
function isVoid(t) { return !!t && t.kind === 'void'; }
function isB(t, color) { return !!t && t.kind === 'b' && (color === undefined || t.color === color); }

/** (r,c)'ye, solundaki ve üstündeki ikiliyle 3'lü oluşturmayan bir renk seçer. */
function safeColor(grid, r, c, colors) {
  for (let i = 0; i < 20; i++) {
    const k = rnd(colors);
    const h = c >= 2 && isB(grid[r][c - 1], k) && isB(grid[r][c - 2], k);
    const v = r >= 2 && grid[r - 1] && grid[r - 2] && isB(grid[r - 1][c], k) && isB(grid[r - 2][c], k);
    if (!h && !v) return k;
  }
  return rnd(colors);
}

function createGame(level) {
  const grid = [];
  for (let r = 0; r < ROWS; r++) {
    grid.push([]);
    for (let c = 0; c < COLS; c++) {
      // layout: 9 satır × 7 harf. '.' balon, C sandık, I buz (2 vuruş), L zincirli balon, K yavru kedi
      const ch = level.layout ? level.layout[r][c] : r >= ROWS - (level.crateRows || 0) ? 'C' : '.';
      if (ch === '#') grid[r].push({ id: _id++, kind: 'void', color: -1 });
      else if (ch === 'C') grid[r].push({ id: _id++, kind: 'crate', color: -1 });
      else if (ch === 'I') grid[r].push({ id: _id++, kind: 'ice', color: -1, hp: 2 });
      else if (ch === 'K') grid[r].push({ id: _id++, kind: 'kitten', color: -1 });
      else {
        grid[r].push({ id: _id++, kind: 'b', color: safeColor(grid, r, c, level.colors) });
        if (ch === 'L') grid[r][c].lock = true;
      }
    }
  }
  const g = { level, grid, goals: level.goals.map(x => ({ ...x, left: x.n })), moves: level.moves, score: 0, won: false, lost: false, lava: 0, boss: null };
  if (level.doom) {
    const el = ELEMENTS[level.element];
    g.boss = { doom: true, element: level.element, name: el.name, weak: el.weak, resist: el.resist, hp: level.hp, max: level.hp, every: 3, timer: 3, lavaTimer: LAVA_EVERY, rage: false, recede: false, n: 0 };
  } else if (level.bossStop) {
    const d = level.bossStop;
    g.boss = { doom: false, name: d.name, title: d.title, body: d.body, trick: d.trick, weak: d.weak, resist: d.resist, hp: d.hp, max: d.hp, every: 3, timer: 3, lavaTimer: Infinity, rage: false, recede: false, n: 0 };
  }
  ensureMove(g);
  return g;
}

function cloneGame(g) {
  return { level: g.level, grid: g.grid.map(row => row.map(t => (t ? { ...t } : null))), goals: g.goals.map(x => ({ ...x })), moves: g.moves, score: g.score, won: g.won, lost: g.lost, lava: g.lava, boss: g.boss ? { ...g.boss } : null };
}

/** Aynı renkten 3+ balonluk yatay ve dikey diziler. */
function findRuns(grid) {
  const runs = [];
  for (let r = 0; r < ROWS; r++) {
    let c = 0;
    while (c < COLS) {
      const t = grid[r][c];
      if (!isB(t)) { c++; continue; }
      let e = c + 1;
      while (e < COLS && isB(grid[r][e], t.color)) e++;
      if (e - c >= 3) { const cells = []; for (let x = c; x < e; x++) cells.push([r, x]); runs.push({ dir: 'H', cells, color: t.color }); }
      c = e;
    }
  }
  for (let c = 0; c < COLS; c++) {
    let r = 0;
    while (r < ROWS) {
      const t = grid[r][c];
      if (!isB(t)) { r++; continue; }
      let e = r + 1;
      while (e < ROWS && isB(grid[e][c], t.color)) e++;
      if (e - r >= 3) { const cells = []; for (let y = r; y < e; y++) cells.push([y, c]); runs.push({ dir: 'V', cells, color: t.color }); }
      r = e;
    }
  }
  return runs;
}

/** Kesişen dizileri tek eşleşmede toplar (L ve T şekilleri). */
function findClusters(grid) {
  const clusters = [];
  for (const run of findRuns(grid)) {
    const keys = run.cells.map(([r, c]) => r * COLS + c);
    let target = null;
    for (let i = clusters.length - 1; i >= 0; i--) {
      const cl = clusters[i];
      if (!keys.some(k => cl.keys.has(k))) continue;
      if (!target) { target = cl; }
      else { cl.keys.forEach(k => target.keys.add(k)); target.runs.push(...cl.runs); clusters.splice(i, 1); }
    }
    if (!target) { target = { keys: new Set(), runs: [], color: run.color }; clusters.push(target); }
    keys.forEach(k => target.keys.add(k));
    target.runs.push(run);
  }
  return clusters;
}

/** Eşleşmenin vereceği özel taş: 4'lü yıldırım (kodda rocket), L/T bomba, 5'li gökkuşağı. */
function specialFor(cluster, pref) {
  const runs = cluster.runs;
  const longest = runs.reduce((a, b) => (b.cells.length > a.cells.length ? b : a));
  const hasH = runs.some(x => x.dir === 'H'), hasV = runs.some(x => x.dir === 'V');
  let kind = null;
  if (longest.cells.length >= 5) kind = 'rainbow';
  else if (hasH && hasV) kind = 'bomb';
  else if (longest.cells.length === 4) kind = longest.dir === 'H' ? 'rocketV' : 'rocketH';
  if (!kind) return null;
  let pos = null;
  for (const p of pref) if (cluster.keys.has(p[0] * COLS + p[1])) { pos = p; break; }
  if (!pos && hasH && hasV) {
    const hKeys = new Set();
    runs.filter(x => x.dir === 'H').forEach(x => x.cells.forEach(([r, c]) => hKeys.add(r * COLS + c)));
    for (const x of runs.filter(y => y.dir === 'V')) for (const cell of x.cells) if (!pos && hKeys.has(cell[0] * COLS + cell[1])) pos = cell;
  }
  if (!pos) pos = longest.cells[Math.floor(longest.cells.length / 2)];
  return { tile: { id: _id++, kind, color: -1 }, r: pos[0], c: pos[1] };
}

/** Özel taşın patlattığı hücreler. color: gökkuşağının hedef rengi. */
function blastCells(grid, r, c, color) {
  const t = grid[r][c], cells = [[r, c]];
  if (t.kind === 'rocketH') { for (let x = 0; x < COLS; x++) cells.push([r, x]); }
  else if (t.kind === 'rocketV') { for (let y = 0; y < ROWS; y++) cells.push([y, c]); }
  else if (t.kind === 'band3H' || t.kind === 'band3V') {
    for (let d = -1; d <= 1; d++) {
      if (t.kind === 'band3H') { if (r + d >= 0 && r + d < ROWS) for (let x = 0; x < COLS; x++) cells.push([r + d, x]); }
      else if (c + d >= 0 && c + d < COLS) for (let y = 0; y < ROWS; y++) cells.push([y, c + d]);
    }
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) if (Math.abs(dy) + Math.abs(dx) <= 3 && inB(r + dy, c + dx)) cells.push([r + dy, c + dx]);
  }
  else if (t.kind === 'bombRain') {
    // o renkten en çok 8 balon küçük bombaya döner: kendisi ve dört komşusu patlar
    const pool = [];
    for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) if (isB(grid[y][x], color)) pool.push([y, x]);
    for (let n = 0; n < 8 && pool.length; n++) {
      const [y, x] = pool.splice(rnd(pool.length), 1)[0];
      cells.push([y, x]);
      for (const [dy, dx] of N4) if (inB(y + dy, x + dx)) cells.push([y + dy, x + dx]);
    }
  }
  else if (t.kind === 'giant') {
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) if (inB(r + dy, c + dx)) cells.push([r + dy, c + dx]);
    for (let x = 0; x < COLS; x++) cells.push([r, x]);
    for (let y = 0; y < ROWS; y++) cells.push([y, c]);
  }
  else if (t.kind === 'rocketX') { for (let x = 0; x < COLS; x++) cells.push([r, x]); for (let y = 0; y < ROWS; y++) cells.push([y, c]); }
  else if (t.kind === 'bomb') {
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
      const near = Math.abs(dy) <= 1 && Math.abs(dx) <= 1;
      if (!near && Math.abs(dy) + Math.abs(dx) > 2) continue;
      if (inB(r + dy, c + dx)) cells.push([r + dy, c + dx]);
    }
  } else if (t.kind === 'rainbow') {
    for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) if (isB(grid[y][x], color)) cells.push([y, x]);
  }
  return cells;
}

function mostCommonColor(grid, skip) {
  const count = {};
  let best = 0, bestN = -1;
  for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) {
    const t = grid[y][x];
    if (!isB(t) || skip.has(y * COLS + x)) continue;
    count[t.color] = (count[t.color] || 0) + 1;
    if (count[t.color] > bestN) { bestN = count[t.color]; best = t.color; }
  }
  return best;
}

/** (r,c)'deki balon bir 3'lünün parçası mı? */
function matchAt(grid, r, c) {
  const t = grid[r][c];
  if (!isB(t)) return false;
  let h = 1, v = 1;
  for (let x = c - 1; x >= 0 && isB(grid[r][x], t.color); x--) h++;
  for (let x = c + 1; x < COLS && isB(grid[r][x], t.color); x++) h++;
  for (let y = r - 1; y >= 0 && isB(grid[y][c], t.color); y--) v++;
  for (let y = r + 1; y < ROWS && isB(grid[y][c], t.color); y++) v++;
  return h >= 3 || v >= 3;
}

/** Özel taş patlamalarını ve eşleşmeleri, zincirler bitene kadar çözer; adımları döndürür. */
function resolve(g, acts, pref, extra) {
  const steps = [];
  let first = true;
  while (true) {
    const clusters = findClusters(g.grid);
    if (!clusters.length && !(first && (acts.length || (extra && extra.length)))) break;
    const remove = new Map(), created = [], mergeTo = new Map(), blasts = [], hit = new Set(), unlocked = [], cracked = [], sparks = [], charged = [];
    const mark = (y, x) => {
      const k = y * COLS + x, t = g.grid[y][x];
      if (remove.has(k) || hit.has(k) || !t || t.kind === 'lava' || t.kind === 'kitten' || t.kind === 'void') return false;
      if (t.lock) {                       // zincir kırılır, balon yerinde kalır
        hit.add(k); t.lock = false; unlocked.push({ tile: t, r: y, c: x });
        for (const goal of g.goals) if (goal.type === 'lock' && goal.left > 0) goal.left--;
        return false;
      }
      if (t.hp > 1) { hit.add(k); t.hp--; cracked.push({ tile: t, r: y, c: x }); return false; }   // buz çatlar
      remove.set(k, [y, x]);
      return true;
    };
    for (const cl of clusters) {
      for (const k of cl.keys) {
        const y = Math.floor(k / COLS), x = k % COLS;
        mark(y, x);
        // eşleşen balonlara değen sandıklar kırılır
        for (const [dy, dx] of N4) {
          const ny = y + dy, nx = x + dx;
          if (inB(ny, nx) && breakable(g.grid[ny][nx])) mark(ny, nx);
        }
      }
      const sp = specialFor(cl, pref);
      if (sp && !remove.has(sp.r * COLS + sp.c)) {
        // zincirli balonun yerine özel taş konmaz: eşleşmeden başka bir hücre seçilir
        const alt = [...cl.keys].find(k => remove.has(k));
        if (alt === undefined) continue;
        sp.r = Math.floor(alt / COLS); sp.c = alt % COLS;
      }
      if (sp) { created.push(sp); for (const k of cl.keys) mergeTo.set(k, [sp.r, sp.c]); }
    }
    if (first && extra) {
      // kedinin vurduğu hücreler: özel taşa denk gelirse o da patlar
      for (const [y, x] of extra) { if (isSpecial(g.grid[y][x])) acts.push({ r: y, c: x, color: -1 }); else mark(y, x); }
    }
    let blasted = false;
    if (first && acts.length) {
      // özel taşlar: menzildeki diğer özel taşlar da zincirleme patlar
      blasted = true;
      const queue = acts.slice();
      for (const q of queue) mark(q.r, q.c);
      while (queue.length) {
        const q = queue.shift();
        const t = g.grid[q.r][q.c];
        const color = (t.kind === 'rainbow' || t.kind === 'bombRain') && q.color < 0 ? mostCommonColor(g.grid, remove) : q.color;
        blasts.push({ kind: t.kind, r: q.r, c: q.c, color });
        for (const [y, x] of blastCells(g.grid, q.r, q.c, color)) {
          const u = g.grid[y][x];
          if (mark(y, x) && isSpecial(u)) {
            queue.push({ r: y, c: x, color: -1 });
            // yıldırım yıldırıma çarptı: yakındaki bir balon aşırı yüklenir
            if (isRocket(t) && isRocket(u)) sparks.push([y, x]);
          }
        }
      }
    }
    // aşırı yük: çarpışma yerine en yakın, bu adımda patlamayan balon şarj olur
    for (const [y0, x0] of sparks) {
      let best = null, bd = 99;
      for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) {
        const u = g.grid[y][x], d = Math.abs(y - y0) + Math.abs(x - x0);
        if (isB(u) && !u.charged && !u.lock && !remove.has(y * COLS + x) && d < bd) { bd = d; best = [y, x]; }
      }
      if (best) { const u = g.grid[best[0]][best[1]]; u.charged = true; charged.push({ tile: u, r: best[0], c: best[1] }); }
    }
    // patlayan aşırı yüklü balon çevresini (3x3) de patlatır; özel taşlara dokunmaz
    const done = new Set();
    for (let again = true; again;) {
      again = false;
      for (const [k, [y, x]] of [...remove]) {
        const u = g.grid[y][x];
        if (!u || !u.charged || done.has(k)) continue;
        done.add(k); again = true;
        blasts.push({ kind: 'charge', r: y, c: x, color: -1 });
        for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
          const ny = y + dy, nx = x + dx;
          if (inB(ny, nx) && !isSpecial(g.grid[ny][nx])) mark(ny, nx);
        }
      }
    }
    const popped = [];
    let damage = 0;
    for (const [y, x] of remove.values()) {
      const u = g.grid[y][x];
      popped.push({ tile: u, r: y, c: x, to: mergeTo.get(y * COLS + x) || null });
      for (const goal of g.goals) {
        if (goal.left <= 0) continue;
        if (u.kind === 'b' && goal.type === 'color' && goal.color === u.color) goal.left--;
        if (u.kind === 'crate' && goal.type === 'crate') goal.left--;
        if (u.kind === 'ice' && goal.type === 'ice') goal.left--;
      }
      if (g.boss && u.kind === 'b') damage += u.color === g.boss.weak ? 4 : u.color === g.boss.resist ? 1 : 2;
      g.grid[y][x] = null;
    }
    if (g.boss) {
      g.boss.hp = Math.max(0, g.boss.hp - damage);
      g.goals[0].left = g.boss.hp;
      // su (mavi) 4'lü ve üstü eşleşme lavı bir sıra geri iter
      if (g.lava > 0 && clusters.some(cl => cl.color === 3 && cl.keys.size >= 4)) g.boss.recede = true;
    }
    for (const s of created) g.grid[s.r][s.c] = s.tile;
    const { spawned, rescued } = settleBoard(g);
    const mult = steps.length + 1;
    let pts = 0, cy = 0, cx = 0, cn = 0;
    for (const p of popped) {
      pts += p.tile.kind === 'b' ? SCORE.balloon * mult : SCORE.block;
      cy += p.r; cx += p.c; cn++;
    }
    pts += (unlocked.length + cracked.length) * SCORE.block + rescued.length * SCORE.rescue;
    for (const s of created) pts += SCORE.special[s.tile.kind] || 0;
    pts += blasts.filter(x => x.kind === 'charge').length * SCORE.special.charge;
    g.score += pts;
    const at = cn ? [cy / cn, cx / cn] : created.length ? [created[0].r, created[0].c] : [ROWS / 2, COLS / 2];
    steps.push({ popped, created, spawned, rescued, unlocked, cracked, charged, layout: snapshot(g), blasted, blasts, damage, score: pts, mult, at, goals: g.goals.map(x => x.left) });
    first = false;
    pref = [];
  }
  return steps;
}

/**
 * Bölüm kazanılınca: tahtada kalan özel taşlar sırayla patlar, artan her hamle de bonus puan verir.
 * Arayüzün canlandıracağı adımları ve kazanılan bonusu döndürür.
 */
function finale(g) {
  const before = g.score, steps = [];
  let fired = 0;
  for (let guard = 0; guard < 40; guard++) {
    let found = null;
    for (let r = 0; r < ROWS && !found; r++) for (let c = 0; c < COLS && !found; c++) if (isSpecial(g.grid[r][c])) found = [r, c];
    if (!found) break;
    fired++;
    for (const st of resolve(g, [{ r: found[0], c: found[1], color: -1 }], [])) steps.push(st);
  }
  g.score += fired * SCORE.finaleSpecial + g.moves * SCORE.finaleMove;
  return { steps, fired, bonus: g.score - before };
}

/** Uzun zincir ödülü: rastgele bir balon özel taşa dönüşür. */
function comboGift(g, chain) {
  if (g.level.noGift) return null;
  let kind = null;
  for (const k of Object.keys(COMBO_GIFT).map(Number).sort((a, b) => a - b)) if (chain >= k) kind = COMBO_GIFT[k];
  if (!kind) return null;
  const cells = randomBalloons(g, 1);
  if (!cells.length) return null;
  const [r, c] = cells[0];
  const tile = { id: _id++, kind: kind === 'rocket' ? (rnd(2) ? 'rocketH' : 'rocketV') : kind, color: -1 };
  const old = g.grid[r][c];
  g.grid[r][c] = tile;
  return { r, c, tile, old };
}

/**
 * Bir hamle: a ile b'nin yerini değiştirir (b yoksa a'daki özel taşı patlatır).
 * Geçersizse {invalid:true}; değilse arayüzün sırayla canlandıracağı adımları döndürür.
 */
function move(g, a, b) {
  if (g.won || g.lost) return null;
  const ta = g.grid[a[0]][a[1]], tb = b ? g.grid[b[0]][b[1]] : null;
  if (!canSwap(ta)) return null;
  if (b && (!canSwap(tb) || Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) !== 1)) return null;
  if (!b && !isSpecial(ta)) return null;
  const acts = [];
  let cross = false;
  if (b) {
    g.grid[a[0]][a[1]] = tb; g.grid[b[0]][b[1]] = ta;
    // iki roket birleşince artı roket olur: biri satırı, öteki sütunu temizler (yatay+yatay da)
    if (ta.kind === 'bomb' && tb.kind === 'bomb') {
      // iki bomba: gökten dev kedi iner, pati darbesi 5x5 alanı ve iki çizgiyi temizler
      ta.kind = 'giant'; g.grid[a[0]][a[1]] = null; cross = 'giant';
      acts.push({ r: b[0], c: b[1], color: -1 });
    } else if ((isRocket(ta) && tb.kind === 'bomb') || (ta.kind === 'bomb' && isRocket(tb))) {
      // yıldırım + bomba: yıldırımın yönünde 3 sıra (ya da 3 sütun) şimşek ve bomba etkisi
      const rk = isRocket(ta) ? ta.kind : tb.kind;
      ta.kind = rk === 'rocketH' ? 'band3H' : 'band3V'; g.grid[a[0]][a[1]] = null; cross = 'band';
      acts.push({ r: b[0], c: b[1], color: -1 });
    } else if ((ta.kind === 'bomb' && tb.kind === 'rainbow') || (ta.kind === 'rainbow' && tb.kind === 'bomb')) {
      // bomba + gökkuşağı: en çok bulunan renkteki her balon küçük bir bomba olup patlar
      ta.kind = 'bombRain'; g.grid[a[0]][a[1]] = null; cross = 'rain';
      acts.push({ r: b[0], c: b[1], color: -1 });
    } else if (isRocket(ta) && isRocket(tb)) {
      // iki roket tek taşta birleşir: artı roket, aynı merkezden hem satırı hem sütunu temizler
      ta.kind = 'rocketX'; g.grid[a[0]][a[1]] = null; cross = true;
      acts.push({ r: b[0], c: b[1], color: -1 });
    } else {
      if (isSpecial(ta)) acts.push({ r: b[0], c: b[1], color: isB(tb) ? tb.color : -1 });
      if (isSpecial(tb)) acts.push({ r: a[0], c: a[1], color: isB(ta) ? ta.color : -1 });
    }
    if (!acts.length && !matchAt(g.grid, a[0], a[1]) && !matchAt(g.grid, b[0], b[1])) {
      g.grid[a[0]][a[1]] = ta; g.grid[b[0]][b[1]] = tb;
      return { invalid: true, swapped: [a, b] };
    }
  } else {
    acts.push({ r: a[0], c: a[1], color: -1 });
  }
  g.moves--;
  const steps = resolve(g, acts, b ? [a, b] : [a]);
  g.won = g.goals.every(x => x.left <= 0);
  const gift = g.won ? null : comboGift(g, steps.length);
  let boss = null;
  if (g.boss && !g.won) { boss = bossTurn(g); g.won = g.goals.every(x => x.left <= 0); }
  g.lost = !g.won && g.moves <= 0;
  const shuffled = !g.won && !g.lost ? ensureMove(g) : false;
  return { steps, gift, boss, shuffled, swapped: b ? [a, b] : null, cross, crossKind: cross ? ta.kind : null };
}

/**
 * Kedi yeteneği. Bir balona uygulanır, hamle harcamaz.
 * targets: kedinin sırayla vurduğu hücreler; recolor: rengi değişen taşlar; steps: ardından gelen zincirler.
 */
function useCat(g, kind, r, c) {
  if (g.won || g.lost || !CATS[kind]) return null;
  if (CATS[kind].target && (!inB(r, c) || !isB(g.grid[r][c]))) return null;
  const t = CATS[kind].target ? g.grid[r][c] : null;
  let targets = t ? [[r, c]] : [], recolor = null, splash = null, steps;
  if (kind === 'golge') {
    const blocks = [], balloons = [];
    for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) {
      if (breakable(g.grid[y][x])) blocks.push([y, x]); else if (isB(g.grid[y][x])) balloons.push([y, x]);
    }
    while (targets.length < 8 && blocks.length) targets.push(blocks.splice(rnd(blocks.length), 1)[0]);
    while (targets.length < 8 && balloons.length) targets.push(balloons.splice(rnd(balloons.length), 1)[0]);
    steps = resolve(g, [], [], targets);
  } else if (kind === 'tembel') {
    g.moves += 3;
    steps = [];
  } else if (kind === 'komando') {
    const pool = [];
    for (let y = 0; y < ROWS - g.lava; y++) for (let x = 0; x < COLS; x++) { const u = g.grid[y][x]; if (isB(u) || breakable(u)) pool.push([y, x]); }
    while (targets.length < 14 && pool.length) targets.push(pool.splice(rnd(pool.length), 1)[0]);
    steps = resolve(g, [], [], targets);
  } else if (kind === 'pasa') {
    // en kalabalık üç 3x3 alan: engel 3 puan, balon 1 puan; merkezler birbirinden uzak
    const worth = (y, x) => { const u = inB(y, x) ? g.grid[y][x] : null; return breakable(u) ? 3 : isB(u) ? 1 : 0; };
    const cand = [];
    for (let y = 1; y < ROWS - 1 - g.lava; y++) for (let x = 1; x < COLS - 1; x++) {
      let v = 0;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) v += worth(y + dy, x + dx);
      cand.push({ y, x, v: v + Math.random() * 0.5 });
    }
    cand.sort((p, q) => q.v - p.v);
    const centers = [];
    for (const p of cand) { if (centers.length < 3 && centers.every(([cy, cx]) => Math.max(Math.abs(cy - p.y), Math.abs(cx - p.x)) >= 3)) centers.push([p.y, p.x]); }
    for (const [cy, cx] of centers) for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      const y = cy + dy, x = cx + dx, u = inB(y, x) ? g.grid[y][x] : null;
      if (u && u.kind !== 'lava' && u.kind !== 'kitten' && !isVoid(u)) targets.push([y, x]);
    }
    splash = centers;
    steps = resolve(g, [], [], targets);
  } else if (kind === 'zipzip') {
    const same = [];
    for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) if (isB(g.grid[y][x], t.color) && !(y === r && x === c)) same.push([y, x]);
    while (targets.length < 6 && same.length) targets.push(same.splice(rnd(same.length), 1)[0]);
    // son zıplayışta pati darbesi: çevresindeki 4 hücre de patlar
    const [ly, lx] = targets[targets.length - 1];
    splash = [];
    for (const [dy, dx] of N4) {
      const y = ly + dy, x = lx + dx;
      if (inB(y, x) && g.grid[y][x] && g.grid[y][x].kind !== 'lava' && !isVoid(g.grid[y][x]) && !targets.some(q => q[0] === y && q[1] === x)) splash.push([y, x]);
    }
    steps = resolve(g, [], [], targets.concat(splash));
  } else if (kind === 'yumak') {
    for (let d = 1; d < ROWS; d++) for (const [dy, dx] of [[-1, -1], [-1, 1], [1, -1], [1, 1]]) {
      const y = r + dy * d, x = c + dx * d;
      if (inB(y, x) && g.grid[y][x] && g.grid[y][x].kind !== 'lava' && !isVoid(g.grid[y][x])) targets.push([y, x]);
    }
    steps = resolve(g, [], [], targets);
  } else if (kind === 'mirmir') {
    recolor = [];
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      const y = r + dy, x = c + dx;
      if (inB(y, x) && isB(g.grid[y][x]) && g.grid[y][x].color !== t.color) { g.grid[y][x].color = t.color; recolor.push({ tile: g.grid[y][x], r: y, c: x }); }
    }
    steps = resolve(g, [], []);
  } else return null;
  g.won = g.goals.every(x => x.left <= 0);
  const shuffled = !g.won ? ensureMove(g) : false;
  return { kind, targets, recolor, splash, steps, shuffled };
}

function snapshot(g) {
  const out = [];
  for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) if (g.grid[y][x]) out.push({ tile: g.grid[y][x], r: y, c: x });
  return out;
}
function randomBalloons(g, n) {
  const cells = [];
  for (let r = 0; r < ROWS - g.lava; r++) for (let c = 0; c < COLS; c++) if (isB(g.grid[r][c]) && !g.grid[r][c].lock) cells.push([r, c]);
  const out = [];
  while (out.length < n && cells.length) out.push(cells.splice(rnd(cells.length), 1)[0]);
  return out;
}

/**
 * Oyuncunun hamlesinden sonra patronun sırası: korlar yanar, lav yükselir ya da çekilir, patron saldırır.
 * Olayları (arayüz için), olaylardan sonraki tahtayı ve doğan zincir adımlarını döndürür.
 */
function bossTurn(g) {
  const b = g.boss, events = [];
  // su: lav bir sıra çekilir
  if (b.recede) {
    b.recede = false;
    if (g.lava > 0) {
      const row = ROWS - g.lava;
      for (let c = 0; c < COLS; c++) g.grid[row][c] = null;
      g.lava--;
      b.lavaTimer = LAVA_EVERY;
      gravity(g);
      events.push({ type: 'recede' });
    }
  }
  // korlar: süresi biten kor bir hamle yakar
  let burned = false;
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
    const t = g.grid[r][c];
    if (!t || t.kind !== 'ember') continue;
    if (--t.fuse <= 0) { g.grid[r][c] = null; g.moves = Math.max(0, g.moves - 1); burned = true; events.push({ type: 'burn', r, c }); }
  }
  if (burned) gravity(g);
  if (!b.doom) return stopBossTurn(g, events);
  // can yarıya inince patron öfkelenir: kaya yağar, daha sık saldırır
  if (!b.rage && b.hp <= b.max / 2) {
    b.rage = true; b.every = 2; b.timer = Math.min(b.timer, 2);
    const cells = randomBalloons(g, 4);
    for (const [r, c] of cells) g.grid[r][c] = { id: _id++, kind: 'ash', color: -1 };
    events.push({ type: 'rage', cells });
  }
  // lav yükselir
  if (--b.lavaTimer <= 0) {
    b.lavaTimer = LAVA_EVERY;
    if (g.lava < MAX_LAVA) {
      const row = ROWS - 1 - g.lava;
      for (let c = 0; c < COLS; c++) g.grid[row][c] = { id: _id++, kind: 'lava', color: -1 };
      g.lava++;
      events.push({ type: 'lava', row });
    }
  }
  // saldırı: kor, kül, deprem sırayla
  if (--b.timer <= 0) {
    b.timer = b.every;
    const kind = ['ember', 'ash', 'quake'][b.n++ % 3];
    if (kind === 'ember') {
      const cells = randomBalloons(g, b.rage ? 2 : 1);
      for (const [r, c] of cells) g.grid[r][c] = { id: _id++, kind: 'ember', color: -1, fuse: EMBER_FUSE };
      events.push({ type: 'ember', cells });
    } else if (kind === 'ash') {
      const cells = randomBalloons(g, 3);
      for (const [r, c] of cells) g.grid[r][c] = { id: _id++, kind: 'ash', color: -1 };
      events.push({ type: 'ash', cells });
    } else {
      const row = rnd(ROWS - g.lava);
      g.grid[row].unshift(g.grid[row].pop());     // sıra bir hücre sağa kayar
      events.push({ type: 'quake', row });
    }
  }
  const rescued = settleBoard(g).rescued;          // lav yükselince alta inen yavrular
  const layout = snapshot(g);
  const steps = resolve(g, [], []);                // kaymadan ve düşüşten doğan eşleşmeler
  return { events, layout, rescued, steps, timer: b.timer, lavaTimer: b.lavaTimer };
}

/** Yerçekimi; en alta inen yavru kediler kurtarılır, yerleri dolar. Tekrar eder. */
function settleBoard(g) {
  let spawned = gravity(g);
  const rescued = [];
  for (let guard = 0; guard < 10; guard++) {
    let found = false;
    for (let c = 0; c < COLS; c++) {
      let bottom = ROWS - 1 - (g.lava || 0);
      while (bottom > 0 && isVoid(g.grid[bottom][c])) bottom--;
      const t = g.grid[bottom][c];
      if (!t || t.kind !== 'kitten') continue;
      rescued.push({ tile: t, r: bottom, c });
      g.grid[bottom][c] = null;
      for (const goal of g.goals) if (goal.type === 'kitten' && goal.left > 0) goal.left--;
      found = true;
    }
    if (!found) break;
    spawned = spawned.concat(gravity(g));
  }
  return { spawned, rescued };
}

/** Boss durağındaki boss'un sırası: yarı canda öfkelenir, her saldırıda hilesini yapar. */
function stopBossTurn(g, events) {
  const b = g.boss;
  if (!b.rage && b.hp <= b.max / 2) {
    b.rage = true; b.every = 2; b.timer = Math.min(b.timer, 1);
    events.push({ type: 'rage' });
  }
  if (--b.timer <= 0) {
    b.timer = b.every;
    const kind = b.trick === 'all' ? ['freeze', 'lock', 'crate', 'quake', 'mix'][b.n % 5] : b.trick;
    b.n++;
    const n = b.rage ? 4 : 3;
    if (kind === 'quake') {
      const row = rnd(ROWS);
      g.grid[row].unshift(g.grid[row].pop());
      events.push({ type: 'quake', row });
    } else {
      const cells = randomBalloons(g, kind === 'mix' ? n + 2 : n);
      for (const [r, c] of cells) {
        const t = g.grid[r][c];
        if (kind === 'freeze') g.grid[r][c] = { id: _id++, kind: 'ice', color: -1, hp: 2 };
        else if (kind === 'crate') g.grid[r][c] = { id: _id++, kind: 'crate', color: -1 };
        else if (kind === 'lock') t.lock = true;
        else if (kind === 'mix') t.color = b.resist;
      }
      events.push({ type: kind, cells });
    }
  }
  const rescued = settleBoard(g).rescued;
  const layout = snapshot(g);
  const steps = resolve(g, [], []);
  return { events, layout, rescued, steps, timer: b.timer, lavaTimer: b.lavaTimer };
}

/** Hedeflerde kalan toplam. */
function goalLeft(g) { return g.goals.reduce((a, x) => a + Math.max(0, x.left), 0); }
/** Otomatik oyuncu: çoğunlukla en çok ilerleten hamleyi, bazen rastgele birini seçer. */
function botPick(g, skill) {
  const ms = listMoves(g);
  if (!ms.length) return null;
  if (Math.random() > (skill === undefined ? 0.8 : skill)) return ms[rnd(ms.length)];
  const kitDepth = gg => { let s = 0; for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) if (gg.grid[r][c] && gg.grid[r][c].kind === 'kitten') s += r; return s; };
  const hasKit = g.goals.some(x => x.type === 'kitten' && x.left > 0);
  let best = null, bs = -1e9;
  for (const m of ms) {
    const cg = cloneGame(g), before = goalLeft(cg), kd = hasKit ? kitDepth(cg) : 0;
    const r = move(cg, m[0], m[1]);
    let s = before - goalLeft(cg) + 0.4 * r.steps.reduce((a, st) => a + st.created.length, 0) + Math.random() * 0.2;
    if (hasKit) s += 0.5 * (kitDepth(cg) - kd);
    if (cg.won) s += 1000;
    if (s > bs) { bs = s; best = m; }
  }
  return best;
}
/** Bir bölümü n kez otomatik oynatır: kazanma oranı ve ortalama yıldız. */
function simulate(level, n, skill) {
  let won = 0, stars = 0;
  const scores = [];
  for (let k = 0; k < n; k++) {
    const g = createGame(level);
    let guard = 0;
    while (!g.won && !g.lost && guard++ < 200) { const m = botPick(g, skill); if (!m) break; move(g, m[0], m[1]); }
    if (g.won) { finale(g); won++; stars += starsFor(g); scores.push(g.score); }
  }
  return { win: won / n, stars: won ? stars / won : 0, scores };
}

/** Taşlar aşağı düşer, boşalan yerlere üstten yeni balon gelir. */
function gravity(g) {
  const spawned = [];
  for (let c = 0; c < COLS; c++) {
    // sütunun oynanan hücreleri, aşağıdan yukarıya (boşluklar ve lav sıraları atlanır)
    const cells = [];
    for (let r = ROWS - 1 - (g.lava || 0); r >= 0; r--) if (!isVoid(g.grid[r][c])) cells.push(r);
    const tiles = [];
    for (const r of cells) { if (g.grid[r][c]) tiles.push(g.grid[r][c]); g.grid[r][c] = null; }
    let k = 0;
    cells.forEach((r, n) => {
      if (n < tiles.length) { g.grid[r][c] = tiles[n]; return; }
      const below = n > 0 ? g.grid[cells[n - 1]][c] : null;
      const color = isB(below) && Math.random() < SPAWN_LUCK ? below.color : rnd(g.level.colors);
      const t = { id: _id++, kind: 'b', color };
      g.grid[r][c] = t;
      spawned.push({ tile: t, c, from: -(++k) });
    });
  }
  return spawned;
}

/** Yapılabilecek tüm hamleler: [[r,c],[r,c]] çiftleri. */
function listMoves(g, firstOnly) {
  const out = [], grid = g.grid;
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
    const t = grid[r][c];
    if (!canSwap(t)) continue;
    for (const [dr, dc] of [[0, 1], [1, 0]]) {
      const r2 = r + dr, c2 = c + dc;
      if (!inB(r2, c2)) continue;
      const u = grid[r2][c2];
      if (!canSwap(u)) continue;
      let ok = isSpecial(t) || isSpecial(u);
      if (!ok) {
        grid[r][c] = u; grid[r2][c2] = t;
        ok = matchAt(grid, r, c) || matchAt(grid, r2, c2);
        grid[r][c] = t; grid[r2][c2] = u;
      }
      if (ok) { out.push([[r, c], [r2, c2]]); if (firstOnly) return out; }
    }
  }
  return out;
}

/** Hamle kalmadıysa balonların renklerini (eşleşme oluşturmadan) karıştırır. Karıştırdıysa true. */
function ensureMove(g) {
  let shuffled = false, guard = 0;
  while (!listMoves(g, true).length && guard++ < 300) {
    shuffled = true;
    for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
      const t = g.grid[r][c];
      if (isB(t)) { t.color = -2; t.color = safeColor(g.grid, r, c, g.level.colors); }
    }
  }
  return shuffled;
}

/** Yıldızlar puandan gelir: kazanınca en az 1; puan eşiklerini geçtikçe 2 ve 3. */
function starsFor(g) {
  if (!g.won) return 0;
  const t = g.level.stars;
  if (!t) return g.moves >= 5 ? 3 : g.moves >= 2 ? 2 : 1;
  return g.score >= t[2] ? 3 : g.score >= t[1] ? 2 : 1;
}
/*CORE-END*/
