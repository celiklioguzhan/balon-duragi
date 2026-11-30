// 21-60 arası duraklar: yerleşim şablonları + hedefler. Hamle sayısı sonra otomatik oyuncuyla ayarlanır.
const fs = require('fs');
eval(fs.readFileSync(__dirname + '/core.js', 'utf8') + `;globalThis.API={createGame,move,botPick,goalLeft,starsFor,hardOf,ROWS,COLS};`);
const SIGNS = [['Koç','♈'],['Boğa','♉'],['İkizler','♊'],['Yengeç','♋'],['Aslan','♌'],['Başak','♍'],['Terazi','♎'],['Akrep','♏'],['Yay','♐'],['Oğlak','♑'],['Kova','♒'],['Balık','♓'],['Yılancı','⛎']];
const PLACES = [
 ['Sirius Korusu','Sirius'],['Vega Bağları','Vega'],['Kutup Yıldızı Yolu','Polaris'],['Andromeda Koyu','Andromeda'],['Regulus Tahtı','Regulus'],
 ['Spika Harmanı','Spika'],['Altair Köprüsü','Altair'],['Antares Vadisi','Antares'],['Nunki Ovası','Nunki'],['Deneb Kayalığı','Deneb'],
 ['Kova Pınarı','Sadalmelik'],['Mercan Lagünü','Alrescha'],['Orion Ormanı','Orion'],['Ülker Tepeleri','Ülker'],['Aldebaran Kalesi','Aldebaran'],
 ['Kastor Köprüsü','Kastor'],['Yengeç Bulutsusu','Bulutsu'],['Kuyrukluyıldız Yolu','Halley'],['Hasat Ayı Ovası','Hasat Ayı'],['Gül Bulutsusu','Rozet'],
 ['Kızıl Dev Mağarası','Betelgeuse'],['Samanyolu Patikası','Samanyolu'],['Halka Bulutsusu','Lir'],['Kuzey Işıkları','Aurora'],['Neptün Derinlikleri','Triton'],
 ['Meteor Yağmuru','Perseidler'],['Mars Kanalları','Deimos'],['Asteroit Kuşağı','Pallas'],['Gün Batımı Çölü','Merkür'],['Ay Krateri','Selene'],
 ['Güneş Tacı','Korona'],['Yıldız Tozu Tarlası','Yıldız tozu'],['Venüs Bulutları','Venüs'],['Kara Delik Kıyısı','Kara delik'],['Jüpiter Fırtınası','Büyük Kızıl Leke'],
 ['Satürn Halkaları','Satürn'],['Uranüs Buzulları','Uranüs'],['Neptün Rüzgârları','Neptün'],['Plüton Sınırı','Plüton'],['Yıldızlar Kapısı','Kuyruk yıldızı'],
];
const blank = () => Array.from({ length: 9 }, () => Array(7).fill('.'));
const put = (g, cells, ch) => { for (const [r, c] of cells) g[r][c] = ch; };
const P = {
  crateFloor: (g, rows) => { for (let r = 9 - rows; r < 9; r++) for (let c = 0; c < 7; c++) g[r][c] = 'C'; },
  iceFloor: (g, rows) => { for (let r = 9 - rows; r < 9; r++) for (let c = 0; c < 7; c++) g[r][c] = 'I'; },
  iceDiamond: g => put(g, [[3,3],[4,2],[4,3],[4,4],[5,1],[5,2],[5,3],[5,4],[5,5],[6,2],[6,3],[6,4],[7,3]], 'I'),
  iceCols: g => { for (let r = 3; r < 9; r++) { g[r][0] = 'I'; g[r][6] = 'I'; } },
  iceCheck: g => { for (let r = 5; r < 9; r++) for (let c = 0; c < 7; c++) if ((r + c) % 2 === 0) g[r][c] = 'I'; },
  lockRow: (g, r) => { for (let c = 0; c < 7; c++) g[r][c] = 'L'; },
  lockCross: g => put(g, [[2,3],[3,3],[4,1],[4,2],[4,3],[4,4],[4,5],[5,3],[6,3]], 'L'),
  lockCorners: g => put(g, [[0,0],[0,1],[1,0],[0,5],[0,6],[1,6],[7,0],[8,0],[8,1],[7,6],[8,5],[8,6]], 'L'),
  lockScatter: (g, n, seed) => { let s = seed; for (let k = 0; k < n; k++) { s = (s * 9301 + 49297) % 233280; const r = 1 + (s % 7), c = (s >> 3) % 7; if (g[r][c] === '.') g[r][c] = 'L'; } },
  kittens: (g, cols) => { for (const c of cols) g[0][c] = 'K'; },
};
const count = (g, ch) => g.flat().filter(x => x === ch).length;
const levels = [];
for (let n = 0; n < 40; n++) {
  const i = 20 + n, g = blank(), seed = 17 + n * 31;
  const kind = n % 8, late = n >= 20;
  const colorGoals = [];
  if (kind === 0) { P.lockCross(g); colorGoals.push(0, 3); }
  else if (kind === 1) { P.crateFloor(g, late ? 2 : 1); P.kittens(g, [1, 5]); }
  else if (kind === 2) { P.iceDiamond(g); colorGoals.push(1); }
  else if (kind === 3) { P.lockRow(g, 4); P.kittens(g, [3]); if (late) put(g, [[8,0],[8,1],[8,5],[8,6]], 'I'); }
  else if (kind === 4) { P.lockScatter(g, 6, seed); colorGoals.push(2, 4); }   // nefes durağı
  else if (kind === 5) { for (let r = 5; r < 9; r++) { g[r][0] = 'I'; g[r][6] = 'I'; } P.kittens(g, late ? [2, 4] : [3]); }
  else if (kind === 6) { P.iceCheck(g); put(g, [[0,0],[0,1],[1,0],[0,5],[0,6],[1,6]], 'L'); }
  else { P.crateFloor(g, 1); put(g, [[3,1],[3,3],[3,5]], 'L'); if (late) put(g, [[7,2],[7,3],[7,4]], 'I'); P.kittens(g, [0, 6]); }
  const goals = [];
  for (const [ch, type] of [['K', 'kitten'], ['L', 'lock'], ['I', 'ice'], ['C', 'crate']]) { const k = count(g, ch); if (k) goals.push({ type, n: k }); }
  for (const col of colorGoals) goals.push({ type: 'color', color: col, n: kind === 4 ? 18 : late ? 26 : 22 });
  const [sign, glyph] = SIGNS[i % 13];
  const target = kind === 4 ? 0.85 : 0.72 - 0.22 * (n / 39);
  levels.push({ i, sign, planet: PLACES[n][1], glyph, name: PLACES[n][0], colors: late && (kind === 0 || kind === 2) ? 6 : 5, moves: 120, goals, layout: g.map(r => r.join('')), target });
}
fs.writeFileSync(__dirname + '/levels_raw.json', JSON.stringify(levels, null, 1));
console.log('ok', levels.length);
