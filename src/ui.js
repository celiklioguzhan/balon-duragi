
// ------------------------------------------------------------------ arayüz
const $ = s => document.querySelector(s);
const COLOR_NAMES = ['Kırmızı', 'Sarı', 'Yeşil', 'Mavi', 'Mor', 'Pembe'];
const COLOR_HEX = ['#f2606c', '#f5c851', '#4fca92', '#5ea2ef', '#a888ef', '#ef80be'];
const KEY = 'balon-duragi-v4';
const reduced = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
const freshSave = () => ({ stars: LEVELS.map(() => 0), gold: LEVELS.map(() => false), combo: LEVELS.map(() => 0), muted: false, diamonds: 0, cats: { zipzip: 0, yumak: 0, mirmir: 0, golge: 0, tembel: 0, komando: 0, pasa: 0 }, given: {}, demo: {}, diaTip: false, wheel: '', seen: {}, dev: false, spent: 0, tutor: false, tutorPaid: false });
let save = { stars: LEVELS.map(() => 0), gold: LEVELS.map(() => false), combo: LEVELS.map(() => 0), muted: false, diamonds: 0, cats: { zipzip: 0, yumak: 0, mirmir: 0, golge: 0, tembel: 0, komando: 0, pasa: 0 }, given: {}, demo: {}, diaTip: false, wheel: '', seen: {}, dev: false, spent: 0 };
let game = null, levelIndex = 0, hardMode = false, cell = 48, busy = false;
let testMode = false, shownScore = 0, litStars = 0, skipFinale = false, extraBuys = 0;
const EXTRA_MOVES = 5, EXTRA_COST = [3, 5, 8];   // kaybedince yıldızla ek hamle; sonra parayla da alınabilecek
function starWallet() { return save.stars.reduce((a, b) => a + b, 0) - (save.spent || 0); }
const TIPS = {
  kitten: 'Yavruları en alta indir, kurtulsunlar!',
  lock: 'Zincirli balon kaymaz: eşleşmeye kat, zincir kırılsın',
  ice: 'Buz iki vuruşta kırılır: yanında iki kez eşleştir',
};
// Öğretici kartlar: tahtada bir şey ilk kez görününce oyun durur, kart ne işe yaradığını anlatır (her biri bir kez).
const LEARN = {
  rocket:  { title: 'Yıldırım', icon: 'rocketH', text: '4 balonu yan yana getirince doğar. Kaydır ya da iki kez dokun: oklar yönünde bütün sırayı (↔) ya da sütunu (↕) çarpar. İki yıldırımı birbirine kaydır: artı yıldırım! Yıldırım başka bir yıldırıma çarparsa yakındaki bir balon aşırı yüklenir.' },
  bomb:    { title: 'Bomba', icon: 'bomb', text: 'L ya da T şeklinde 5 balon eşleşince doğar. Patlayınca çevresini temizler, sandıklar dahil. İki bomba: gökten dev kedi iner! Bomba + yıldırım: yıldırımın yönünde 3 sıra şimşek ve bomba.' },
  rainbow: { title: 'Gökkuşağı', icon: 'rainbow', text: '5 balonu düz sıra yapınca doğar. Bir balonla kaydır: o renkteki bütün balonlar patlar. Bombayla kaydır: bomba yağmuru!' },
  charged: { title: 'Aşırı yüklü balon', icon: 'charged', text: 'İki yıldırım çarpışınca bir balon elektrikle dolar. Onu patlattığında çevresindeki 8 hücreyi de patlatır.' },
  crate:   { title: 'Sandık', icon: 'crate', text: 'Engel. Yanında eşleşme yap ya da özel taşla vur, kırılır.' },
  ice:     { title: 'Buz', icon: 'ice', text: 'İki vuruşta kırılır: ilk vuruşta çatlar. Yanında iki kez eşleşme yap.' },
  lock:    { title: 'Zincirli balon', icon: 'lock', text: 'Kaydırılamaz. Bir eşleşmeye kat ya da patlamaya denk getir, zinciri kırılır.' },
  kitten:  { title: 'Yavru kedi', icon: 'kitten', text: 'Altındaki balonları patlat, yavru en alt sıraya insin: kurtulur!' },
  ember:   { title: 'Kor', icon: 'ember', text: 'Üstündeki sayı her hamlede 1 azalır. 0 olunca yanar ve 1 hamleni götürür! Yanında eşleşme yap ya da patlat: söner.' },
  ash:     { title: 'Kül', icon: 'ash', text: "Doomie'nin attığı engel. Sandık gibi: yanında eşleşme yapınca kırılır." },
  lava:    { title: 'Lav', icon: 'lava', text: 'Her 5 hamlede alttan bir sıra lava döner (en çok 3 sıra), tahta küçülür. Mavi balonlarla 4 ya da daha uzun eşleşme yap: lav bir sıra geri çekilir.' },
  doom:    { title: 'Doomie', icon: null, text: 'Hedef onun canını bitirmek. Patlayan her balon vurur: zayıf olduğu renk 2 kat, dayanıklı olduğu renk yarım. Sağdaki sayı, saldırısına kaç hamle kaldığını gösterir.' },
  bossStop:{ title: 'Boss savaşı', icon: null, text: 'Hedef boss\'un canını bitirmek. Zayıf olduğu renk 2 kat vurur. Sağdaki sayı saldırısına kalan hamle; saldırınca hilesini yapar. Canı yarıya inince öfkelenir, daha sık saldırır.' },
};
function learnKeyOf(t) {
  if (!t) return null;
  if (t.kind === 'rocketH' || t.kind === 'rocketV' || t.kind === 'rocketX') return 'rocket';
  if (t.kind === 'b') return t.charged ? 'charged' : t.lock ? 'lock' : null;
  return LEARN[t.kind] ? t.kind : null;
}
/** Tahtada ilk kez görülen şeyleri sırayla kartla anlatır. */
async function teachNew() {
  if (!game || testMode || tutor || game.won || game.lost) return;
  const todo = [];
  if (game.boss && !save.seen[game.boss.doom ? 'doom' : 'bossStop']) todo.push({ key: game.boss.doom ? 'doom' : 'bossStop', cells: [] });
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
    const k = learnKeyOf(game.grid[r][c]);
    if (!k || save.seen[k]) continue;
    let item = todo.find(x => x.key === k);
    if (!item) { item = { key: k, cells: [] }; todo.push(item); }
    item.cells.push([r, c]);
  }
  for (const it of todo) {
    save.seen[it.key] = true; storeSave();
    await learnCard(it.key, it.cells);
  }
}
function learnCard(key, cells) {
  return new Promise(res => {
    const L = LEARN[key];
    const spots = [];
    for (const [r, c] of cells.slice(0, 6)) {
      const sp = document.createElement('div');
      sp.className = 'spot';
      sp.style.transform = 'translate(' + c * cell + 'px,' + r * cell + 'px)';
      board.appendChild(sp); spots.push(sp);
    }
    const icon = !L.icon ? '<span class="lc-boss" style="background:' + (game.boss ? (game.boss.doom ? ELEMENTS[game.boss.element].body : game.boss.body) : '#ff5a2e') + '"></span>'
      : L.icon === 'lock' ? '<span class="inner b c4"></span><span class="lockmini"></span>'
      : L.icon === 'kitten' ? '<span class="inner kitten" style="background-image:' + catBg('yavru', false) + '"></span>'
      : L.icon === 'ember' ? '<span class="inner ember" data-fuse="3"></span>'
      : L.icon === 'charged' ? '<span class="inner b c1 charged"></span>'
      : '<span class="' + tileClass({ kind: L.icon, color: -1 }) + '"></span>';
    const card = document.createElement('div');
    card.id = 'learn';
    card.innerHTML = '<div class="lc"><div class="lc-ic" style="--cell:46px">' + icon + '</div><div class="lc-tx"><div class="lc-h"><b>' + L.title + '</b><button class="btn primary">Anladım</button></div><p>' + L.text + '</p></div></div>';
    const low = cells.length && cells.reduce((a, q) => a + q[0], 0) / cells.length > (ROWS - 1) / 2;
    card.classList.toggle('top', low);
    $('#boardWrap').appendChild(card);
    placeLearn(card);
    beep(880, 0.12, 'triangle', 0.08, 1.3);
    card.querySelector('button').addEventListener('click', () => { card.remove(); spots.forEach(s => s.remove()); res(); });
  });
}
/** Bilgi kartı balonların üstünü kapatmasın: tahtanın altındaki boşluğa, sığmazsa üstündeki alana konur.
 *  İkisine de sığmazsa eski davranış: işaretli balonların öbür yarısına. */
function placeLearn(card) {
  try {
    const wrap = $('#boardWrap').getBoundingClientRect(), b = board.getBoundingClientRect();
    // altta: kedi düğmeleri ve boşluk; üstte: başlık, hedefler, puan çubuğu (oyun durduğu için örtülebilir)
    const below = window.innerHeight - b.bottom - 6, above = b.top - 4;
    for (const tight of [false, true]) {
      card.classList.toggle('tight', tight);
      const h = card.offsetHeight;
      if (below >= h) { card.style.top = (b.bottom - wrap.top + 4) + 'px'; card.style.bottom = 'auto'; return; }
      if (above >= h) { card.style.top = (b.top - wrap.top - h - 4) + 'px'; card.style.bottom = 'auto'; return; }
    }
    card.classList.remove('tight');
  } catch (e) { /* yer ölçülemezse varsayılan konum */ }
}
/** Bölümde ilk kez görülen engel ya da hedef varsa Misket anlatır. */
function newTip() {
  if (!game || testMode) return false;
  const t = game.goals.map(g => g.type).find(k => TIPS[k] && !save.seen[k]);
  if (!t) return false;
  save.seen[t] = true; storeSave();
  say(TIPS[t], false, null, false);
  return true;
}
let selected = null, drag = null, hintTimer = null, lastGoals = [], finaleInfo = null, playBest = 0, aim = null, lowWarned = -1, demo = null;
const els = new Map();
const board = $('#board');
const wait = ms => new Promise(r => setTimeout(r, reduced ? Math.min(ms, 30) : ms));

function loadSave() {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (raw && Array.isArray(raw.stars)) {
      save.stars = LEVELS.map((_, i) => raw.stars[i] | 0);
      save.gold = LEVELS.map((_, i) => !!(raw.gold && raw.gold[i]));
      save.combo = LEVELS.map((_, i) => (raw.combo && raw.combo[i]) | 0);
      save.muted = !!raw.muted;
      save.diamonds = raw.diamonds | 0;
      save.given = raw.given && typeof raw.given === 'object' ? raw.given : {};
      save.demo = raw.demo && typeof raw.demo === 'object' ? raw.demo : {};
      save.diaTip = !!raw.diaTip;
      save.wheel = typeof raw.wheel === 'string' ? raw.wheel : '';
      save.seen = raw.seen && typeof raw.seen === 'object' ? raw.seen : {};
      save.dev = !!raw.dev;
      save.spent = raw.spent | 0;
      save.tutor = !!raw.tutor; save.tutorPaid = !!raw.tutorPaid;
      for (const k in save.cats) save.cats[k] = (raw.cats && raw.cats[k]) | 0;
    }
  } catch (e) { /* kayıt yoksa sıfırdan başla */ }
}
function storeSave() { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) { /* yok say */ } }
function unlocked() { const i = save.stars.findIndex(s => s === 0); return i < 0 ? LEVELS.length - 1 : i; }

// ---- ses (ilk dokunuşta açılır)
let audio = null;
function beep(freq, dur, type, vol, slide) {
  if (save.muted) return;
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime;
    o.type = type || 'sine';
    o.frequency.setValueAtTime(freq, t);
    o.frequency.exponentialRampToValueAtTime(freq * (slide || 0.5), t + dur);
    g.gain.setValueAtTime(vol || 0.12, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g); g.connect(audio.destination);
    o.start(t); o.stop(t + dur);
  } catch (e) { /* ses yoksa sessiz oyna */ }
}
const SCALE = [392, 440, 523, 587, 659, 784, 880, 1047];   // zincir uzadıkça yükselen notalar
function buzz(ms) { try { if (navigator.vibrate) navigator.vibrate(ms); } catch (e) { /* yok say */ } }

/** Kedi evinden kedi çıkar ve mesajı söyler. cheer: sevinçli büyük yazı; mood: 'sad' üzgün yüz. */
function say(text, cheer, mood, sticky) {
  const m = $('#msg');
  m.textContent = text;
  m.classList.toggle('cheer', !!cheer);
  m.classList.toggle('long', text.length > 54);
  m.classList.toggle('sad', mood === 'sad');
  houseFace(mood === 'sad' ? 2 : 1);
  $('#strip').classList.add('on');
  clearTimeout(say.timer);
  if (!sticky) say.timer = setTimeout(() => { $('#strip').classList.remove('on'); houseFace(0); }, cheer ? 1800 : 3600);
}
function houseFace(frame) { const hc = $('#houseCat'); if (hc && CAT_IMG.ucrenk) hc.style.backgroundImage = 'url(' + CAT_IMG.ucrenk[frame] + ')'; }
function starSpans(n, of) {
  let out = '';
  for (let i = 0; i < of; i++) out += i < n ? '<span style="animation-delay:' + (0.15 + i * 0.22) + 's">★</span>' : '<i>★</i>';
  return out;
}
function show(id) { document.querySelectorAll('.screen').forEach(s => s.classList.toggle('on', s.id === id)); }

// ------------------------------------------------------------------ piksel kediler
// 16x16 piksel: o kontur, a kürk, w göğüs ve ağız, e göz, n burun, p pati, . boş
const CAT_PIX = [
  '................',
  '..oo......oo....',
  '.oaao....oaao...',
  '.oaaaooooaaao...',
  'oaaaaaaaaaaaao..',
  'oaaaaaaaaaaaao..',
  'oaaeaaaaaaeaao..',
  'oaaeaawwaaeaao..',
  'oaaaawnnwaaaao..',
  '.oaaawwwwaaao.oo',
  '..oaaaaaaaao.oao',
  '.oaawwwwwwaaooao',
  '.oaawwwwwwaaoao.',
  '.oaawwwwwwaaao..',
  '.opaoaaaaoapo...',
  '..oo.oooo.oo....',
];
const CAT_WAVE = { 9: 'poaaawwwwaaao.oo', 10: 'ppoaaaaaaaao.oao' };   // selam: sol pati havada
const CAT_SAD = { 6: 'oaaaaaaaaaaaao..', 8: 'oaatawnnwaaaao..' };                 // üzgün: gözler kısık, bir damla yaş (t)
function stripes(x, y) { return (y === 4 && (x === 5 || x === 7 || x === 9)) || (y === 5 && (x === 6 || x === 8)) || ((y === 11 || y === 13) && (x <= 3 || x >= 10)) || (x >= 13 && y % 2 === 0); }
const CAT_LOOKS = {
  ucrenk: { name: 'Üçrenk', eye: '#2a1a5e', chest: '#ffffff', fur: (x, y) => ((x <= 5 && y <= 6) || (x >= 8 && y >= 10 && y <= 13 && x <= 12) ? '#ff9a3c' : (x >= 9 && y <= 5) || x >= 13 ? '#3b2f3f' : '#fff8ee') },
  zipzip: { name: 'Zıpzıp', eye: '#1c8f4d', chest: '#ffffff', fur: (x, y) => (stripes(x, y) ? '#6f7790' : '#aab1c4') },
  yumak:  { name: 'Yumak',  eye: '#2a1a5e', chest: '#fff3dc', fur: (x, y) => (stripes(x, y) ? '#e07a1c' : '#ffab4a') },
  mirmir: { name: 'Mırmır', eye: '#ffd23f', chest: '#c9cfe6', fur: (x, y) => ((x + y) % 5 === 0 ? '#8d95b8' : '#6b7396') },
  golge:  { name: 'Gölge',  eye: '#7dff9a', chest: '#4a4160', fur: (x, y) => ((x * 3 + y) % 7 === 0 ? '#4a4160' : '#2d2740') },
  tembel: { name: 'Tembel', eye: '#4aa8ff', chest: '#fffaf0', fur: (x, y) => (y <= 3 || x >= 13 || y >= 14 ? '#9a6b4a' : '#f3dfb8') },
  komando: { name: 'Komando', eye: '#2a1a5e', chest: '#f3e6c4', fur: (x, y) => ((x * 7 + y * 3) % 9 < 2 ? '#5d6b34' : (x + y * 2) % 7 === 0 ? '#8a7a45' : '#9fae5c'),
    extra: px => {
      for (let x = 1; x <= 12; x++) px(x, 4, '#e2323f');      // kırmızı alın bandı
      px(13, 4, '#e2323f'); px(14, 5, '#e2323f'); px(14, 3, '#b3202c');
      for (const [x, y] of [[0, 11], [1, 11], [2, 11], [3, 11], [0, 12], [2, 12]]) px(x, y, '#3b3f4a');   // sol taramalı
      for (const [x, y] of [[11, 12], [12, 12], [13, 12], [14, 12], [15, 12], [13, 13]]) px(x, y, '#3b3f4a'); // sağ taramalı
      px(0, 10, '#ffd23f'); px(15, 11, '#ffd23f');
    } },
  pasa:   { name: 'Paşa', eye: '#ffb000', chest: '#ffffff', fur: (x, y) => ((x >= 11 && y >= 10) ? '#e9edf5' : '#ffffff'),
    extra: px => {
      for (const [x, y] of [[2, 4], [3, 5], [4, 5], [11, 4], [10, 5], [9, 5]]) px(x, y, '#2a1a5e');    // çatık kaşlar
      // kocaman burma bıyık: burnun altından iki yana açılıp uçları yukarı kıvrılır
      for (const [x, y] of [[2, 8], [3, 8], [4, 8], [5, 8], [8, 8], [9, 8], [10, 8], [11, 8], [1, 7], [12, 7], [4, 9], [5, 9], [8, 9], [9, 9]]) px(x, y, '#7a5236');
      for (const [x, y] of [[3, 8], [10, 8], [5, 9], [8, 9]]) px(x, y, '#5a3a24');
    } },
  yavru:  { name: 'Yavru', eye: '#4aa8ff', chest: '#ffffff', fur: (x, y) => ((x >= 8 && y <= 5) || (x >= 12 && y >= 9) ? '#c9cfe6' : '#ffffff') },
};
const CAT_IMG = {};
function buildCats() {
  // 32x32 el yapımı piksel kediler (tools/kediler.py -> src/cats.js); eksik olursa eski 16x16 çizim kullanılır
  for (const key in CAT_LOOKS) {
    if (typeof CAT_SPRITES !== 'undefined' && CAT_SPRITES[key]) { CAT_IMG[key] = CAT_SPRITES[key].slice(); continue; }
    const look = CAT_LOOKS[key];
    CAT_IMG[key] = [null, CAT_WAVE, CAT_SAD].map(alt => {
      try {
        const cv = document.createElement('canvas');
        cv.width = cv.height = 16;
        const ctx = cv.getContext('2d');
        for (let y = 0; y < 16; y++) {
          const row = (alt && alt[y]) || CAT_PIX[y];
          for (let x = 0; x < 16; x++) {
            const ch = row[x];
            if (ch === '.') continue;
            ctx.fillStyle = ch === 'o' ? '#2a1a5e' : ch === 'a' ? look.fur(x, y) : ch === 'w' ? look.chest : ch === 'e' ? look.eye : ch === 'n' ? '#ff7aa8' : ch === 't' ? '#4aa8ff' : '#ffffff';
            ctx.fillRect(x, y, 1, 1);
          }
        }
        if (look.extra) look.extra((x, y, col) => { ctx.fillStyle = col; ctx.fillRect(x, y, 1, 1); });
        return cv.toDataURL();
      } catch (e) { return ''; }
    });
  }
}
function catBg(key, wave) { return 'url(' + CAT_IMG[key][wave ? 1 : 0] + ')'; }
function catOpen(key) { return !!save.given[key]; }
/** Kedi eğitimde tanışılınca açılır ve hediyesi verilir. */
function giveCat(key) {
  if (save.given[key]) return false;
  save.given[key] = true;
  save.cats[key] += CAT_GIFT;
  storeSave();
  return true;
}
function meow() { beep(900, 0.12, 'triangle', 0.1, 1.5); setTimeout(() => beep(1250, 0.2, 'triangle', 0.1, 0.6), 110); }

// ---- günlük çark
function today() { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
function wheelReady() { return save.wheel !== today(); }
let wheelAngle = 0, wheelBusy = false;
function wheelLabel(sl) { return sl.cat ? 'Kedi' : sl.dia; }
function buildWheel() {
  const n = WHEEL.length, R = 120, cols = ['#ff4f8b', '#ffc61a', '#3ddc84', '#4aa8ff', '#b57bff', '#ff8a3c', '#37d4c8', '#ff7ac8'];
  let g = '<svg viewBox="-130 -130 260 260" class="wheel-svg"><g id="wheelRot">';
  for (let i = 0; i < n; i++) {
    const a0 = (i / n) * Math.PI * 2 - Math.PI / 2 - Math.PI / n, a1 = a0 + (Math.PI * 2) / n;
    g += '<path d="M0 0 L' + (R * Math.cos(a0)).toFixed(2) + ' ' + (R * Math.sin(a0)).toFixed(2) + ' A' + R + ' ' + R + ' 0 0 1 ' + (R * Math.cos(a1)).toFixed(2) + ' ' + (R * Math.sin(a1)).toFixed(2) + 'Z" fill="' + cols[i] + '" stroke="#2a1a5e" stroke-width="3"/>';
    const am = (i / n) * 360;
    const sl = WHEEL[i];
    g += '<g transform="rotate(' + am + ') translate(0 -80)">' +
      (sl.cat ? '<image href="' + CAT_IMG.zipzip[0] + '" x="-17" y="-22" width="34" height="34" style="image-rendering:pixelated"/>'
        : '<path d="M0 -24 l7 7 -7 7 -7 -7z" fill="#b8f6ff" stroke="#2a1a5e" stroke-width="2"/><text y="12" class="wheel-num">' + sl.dia + '</text>') + '</g>';
  }
  for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2 - Math.PI / 2 - Math.PI / n; g += '<circle cx="' + (R * Math.cos(a)).toFixed(1) + '" cy="' + (R * Math.sin(a)).toFixed(1) + '" r="5" fill="#fff" stroke="#2a1a5e" stroke-width="2"/>'; }
  g += '</g><circle r="22" fill="#fff" stroke="#2a1a5e" stroke-width="4"/><image href="' + CAT_IMG.ucrenk[0] + '" x="-17" y="-19" width="34" height="34" style="image-rendering:pixelated"/>' +
    '<path d="M-13 -134 h26 l-13 26z" fill="#ffc61a" stroke="#2a1a5e" stroke-width="3" stroke-linejoin="round"/></svg>';
  $('#wheelBox').innerHTML = g;
  $('#wheelRot').style.transform = 'rotate(' + wheelAngle + 'deg)';
  const total = WHEEL.reduce((a, sl) => a + sl.p, 0);
  $('#wheelOdds').innerHTML = WHEEL.slice().sort((p, q) => q.p - p.p).map(sl => '<span>' + (sl.cat ? '1 kedi' : sl.dia + ' elmas') + ': %' + (sl.p / total * 100).toLocaleString('tr', { maximumFractionDigits: 1 }) + '</span>').join('');
}
function renderWheelState() {
  const btn = $('#wheelSpin'), ready = wheelReady();
  btn.disabled = !ready || wheelBusy;
  if (!ready && !wheelBusy) {
    const now = new Date(), next = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
    const m = Math.max(1, Math.round((next - now) / 60000));
    btn.innerHTML = 'Yarın tekrar<small>' + Math.floor(m / 60) + ' sa ' + (m % 60) + ' dk sonra</small>';
  } else if (!wheelBusy) btn.innerHTML = 'Çevir<small>Günde bir kez · bedava</small>';
  $('#wheelFab').classList.toggle('ready', ready);
}
function openWheel() {
  buildWheel();
  $('#wheelResult').textContent = wheelReady() ? 'Bugünkü çevirme hakkın hazır.' : 'Bugün çevirdin. Yarın yeni hak gelir.';
  renderWheelState();
  $('#wheel').classList.add('on');
}
function doSpin() {
  if (!wheelReady() || wheelBusy) return;
  wheelBusy = true;
  save.wheel = today(); storeSave();
  renderWheelState();
  const idx = spinWheel(), n = WHEEL.length, slice = 360 / n;
  const jitter = (Math.random() - 0.5) * (slice - 12);
  const target = 360 - idx * slice + jitter;
  const cur = ((wheelAngle % 360) + 360) % 360;
  wheelAngle += (reduced ? 0 : 360 * 6) + ((target - cur + 360) % 360);
  const rot = $('#wheelRot');
  rot.style.transition = reduced ? 'none' : 'transform 5s cubic-bezier(0.12, 0.75, 0.15, 1)';
  rot.style.transform = 'rotate(' + wheelAngle + 'deg)';
  $('#wheelResult').textContent = 'Dönüyor…';
  let tick = 0;
  const ticker = setInterval(() => { tick++; beep(1200, 0.03, 'square', 0.04, 0.8); }, 90);
  setTimeout(() => clearInterval(ticker), 2200);
  const ticker2 = setTimeout(() => { let k = 0; const t2 = setInterval(() => { beep(1000, 0.03, 'square', 0.04, 0.8); if (++k > 8) clearInterval(t2); }, 300); }, 2300);
  setTimeout(() => {
    clearTimeout(ticker2);
    const sl = WHEEL[idx];
    let text;
    if (sl.cat) {
      const opened = Object.keys(CATS).filter(catOpen);
      if (opened.length) { const k = opened[rnd(opened.length)]; save.cats[k]++; text = 'Şanslısın! 1 ' + CATS[k].name + ' kazandın'; }
      else { save.diamonds += 15; text = 'Kedin henüz yok, yerine 15 elmas kazandın'; }
    } else {
      save.diamonds += sl.dia;
      text = sl.dia >= 30 ? 'Büyük ikramiye! ' + sl.dia + ' elmas' : sl.dia + ' elmas kazandın';
    }
    storeSave();
    track('cark_cevirdi', { sonuc: sl.cat ? 'kedi' : 'elmas', elmas: sl.cat ? 0 : sl.dia });
    [523, 659, 784].forEach((f, k) => setTimeout(() => beep(f, 0.22, 'triangle', 0.12, 1), k * 110));
    if (!sl.cat && sl.dia >= 30) setTimeout(() => meow(), 400);
    $('#wheelResult').textContent = text;
    wheelBusy = false;
    renderWheelState();
    renderCounts();
  }, reduced ? 200 : 5100);
}

// ---- dükkân: elmasla kedi alınır
function openShop() {
  if (!save.diaTip) { save.diaTip = true; storeSave(); }
  $('#coach').classList.remove('on');
  $('#diaBtn').classList.remove('pulse');
  $('#shopInfo').innerHTML = 'Elmasın: <span class="gem"></span><b>' + save.diamonds + '</b>. Elmasla kedi alırsın; kediler bölümde hamle harcamadan yardım eder. Her kazandığın bölüm elmas verir, Doomies modu 1,5 kat.';
  const list = $('#shopList');
  list.innerHTML = '';
  for (const key in CATS) {
    const cat = CATS[key], open = catOpen(key), row = document.createElement('div');
    row.className = 'shop-row';
    row.innerHTML = '<span class="pix" style="background-image:' + catBg(key, false) + (open ? '' : ';filter:grayscale(1);opacity:.5') + '"></span><div><b>' + cat.name + (open ? ' · x' + save.cats[key] : '') + '</b><small><i class="cat-title">' + cat.title + '</i>' + (open ? cat.info : (cat.demoAt + 1) + '. durakta tanışırsın: ilk deneme bedava, bir tane de hediye.') + '</small></div>' +
      (open ? '<button class="btn goldb"' + (save.diamonds < cat.price ? ' disabled' : '') + '><span class="gem"></span>' + cat.price + '</button>' : '');
    if (open && save.diamonds < cat.price) row.querySelector('small').append(' ' + (cat.price - save.diamonds) + ' elmas daha lazım.');   // textContent başlığı siliyordu
    if (open) row.querySelector('button').addEventListener('click', () => {
      if (save.diamonds < cat.price) return;
      save.diamonds -= cat.price; save.cats[key]++; storeSave();
      track('kedi_satin_aldi', { kedi: key, fiyat: cat.price, oyun_icinde: game ? 'evet' : 'hayir', ulasilan_durak: unlocked() + 1 });
      meow();
      openShop(); renderCounts();
      if (game) renderCatBar();
    });
    list.appendChild(row);
  }
  $('#shop').classList.add('on');
}
/** Elmas notu her zaman saydam başlığın hemen altında durur. */
function placeCoach() { const head = document.querySelector('#map .map-head'), co = $('#coach'); if (head && co) co.style.top = (head.offsetHeight + 10) + 'px'; }
function renderCounts() {
  requestAnimationFrame(placeCoach);
  $('#totalStars').textContent = '★ ' + starWallet();
  $('#totalGold').textContent = save.gold.filter(Boolean).length + ' / ' + LEVELS.length;
  $('#diaBtn').hidden = false;
  $('#mapSub').textContent = 'Ormandan yıldızlara ' + LEVELS.length + ' durak';
  $('#wheelFab').classList.toggle('ready', wheelReady());
  $('#diaBtn').textContent = save.diamonds;
  // ilk elmastan sonra: ne işe yaradığını göster
  const tip = !save.diaTip && save.diamonds > 0;
  $('#coach').classList.toggle('on', tip);
  $('#diaBtn').classList.toggle('pulse', tip);
}

// ------------------------------------------------------------------ harita: ağaçlı patika
const MAP_W = 360, STEP = 150, MAP_TOP = 250, MAP_BOTTOM = 120, SEG = 24;
const MAP_H = MAP_TOP + MAP_BOTTOM + (LEVELS.length - 1) * STEP;
function nodePos(i) { return { x: 180 + 92 * Math.sin(i * 1.9 + 0.6), y: MAP_H - MAP_BOTTOM - i * STEP }; }
let samples = [], marker = null;
function nodeSample(i) { return (i + 1) * SEG; }

/** Durakların içinden geçen yumuşak yol: eğri parçaları ve üzerindeki örnek noktalar. */
function buildRoad() {
  const pts = [{ x: nodePos(0).x - 50, y: MAP_H + 30 }];
  for (let i = 0; i < LEVELS.length; i++) pts.push(nodePos(i));
  pts.push({ x: 180, y: 150 });
  let d = 'M' + pts[0].x.toFixed(1) + ' ' + pts[0].y.toFixed(1);
  samples = [pts[0]];
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
    const c1 = { x: p1.x + (p2.x - p0.x) / 6, y: p1.y + (p2.y - p0.y) / 6 };
    const c2 = { x: p2.x - (p3.x - p1.x) / 6, y: p2.y - (p3.y - p1.y) / 6 };
    d += ' C' + [c1.x, c1.y, c2.x, c2.y, p2.x, p2.y].map(v => v.toFixed(1)).join(' ');
    for (let k = 1; k <= SEG; k++) {
      const t = k / SEG, u = 1 - t;
      samples.push({
        x: u * u * u * p1.x + 3 * u * u * t * c1.x + 3 * u * t * t * c2.x + t * t * t * p2.x,
        y: u * u * u * p1.y + 3 * u * u * t * c1.y + 3 * u * t * t * c2.y + t * t * t * p2.y,
      });
    }
  }
  return d;
}
function seeded(seed) { return () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

// Harita bölgeleri: aşağıdan yukarı orman (1-20), karlı dağ (21-35), bulutlar (36-48), uzay (49-60)
const ZONE_FROM = { kar: 19.5, bulut: 34.5, uzay: 47.5 };
function levelAtY(y) { return (MAP_H - MAP_BOTTOM - y) / STEP; }
function yAtLevel(l) { return MAP_H - MAP_BOTTOM - l * STEP; }
function zoneAt(y) { const l = levelAtY(y); return l < ZONE_FROM.kar ? 'orman' : l < ZONE_FROM.bulut ? 'kar' : l < ZONE_FROM.uzay ? 'bulut' : 'uzay'; }
// Gündüz/gece telefonun saatine göre; hava durumu güne göre (her gün aynı)
function mapHour() { return typeof window.MAP_HOUR === 'number' ? window.MAP_HOUR : new Date().getHours(); }
function dayPart() { const h = mapHour(); return h >= 20 || h < 6 ? 'night' : h >= 18 ? 'dusk' : h < 8 ? 'dawn' : 'day'; }
function rainyToday() { const d = new Date(), k = d.getFullYear() * 400 + d.getMonth() * 32 + d.getDate(); return typeof window.MAP_RAIN === 'boolean' ? window.MAP_RAIN : ((k * 2654435761) >>> 0) % 10 < 2; }
function snowTreeSvg(x, y, s) {
  let o = '<ellipse cx="' + (x + 5 * s) + '" cy="' + (y + 1) + '" rx="' + 17 * s + '" ry="' + 6 * s + '" fill="rgba(60,90,140,0.25)"/>' +
    '<rect x="' + (x - 3 * s) + '" y="' + (y - 13 * s) + '" width="' + 6 * s + '" height="' + 14 * s + '" rx="' + 2 * s + '" fill="#7a4d24"/>';
  for (const [w, b, t] of [[20, -10, -38], [16, -26, -50], [11, -40, -64]]) {
    o += '<polygon points="' + (x - w * s) + ',' + (y + b * s) + ' ' + (x + w * s) + ',' + (y + b * s) + ' ' + x + ',' + (y + t * s) + '" fill="#1d7f5a" stroke="#1d7f5a" stroke-width="' + 4 * s + '" stroke-linejoin="round"/>' +
      '<path d="M' + (x - w * 0.55 * s) + ' ' + (y + (b + (t - b) * 0.45) * s) + ' L' + x + ' ' + (y + t * s) + ' L' + (x + w * 0.55 * s) + ' ' + (y + (b + (t - b) * 0.45) * s) + ' q' + (-w * 0.27 * s) + ' ' + 4 * s + ' ' + (-w * 0.55 * s) + ' 0 q' + (-w * 0.27 * s) + ' ' + 4 * s + ' ' + (-w * 0.55 * s) + ' 0z" fill="#ffffff" stroke="#ffffff" stroke-width="' + 2 * s + '" stroke-linejoin="round"/>';
  }
  return o;
}
function cloudSvg(x, y, k, op) {
  return '<g fill="#fff" opacity="' + (op || 0.95) + '"><ellipse cx="' + x + '" cy="' + y + '" rx="' + 34 * k + '" ry="' + 13 * k + '"/><circle cx="' + (x - 12 * k) + '" cy="' + (y - 9 * k) + '" r="' + 13 * k + '"/><circle cx="' + (x + 9 * k) + '" cy="' + (y - 13 * k) + '" r="' + 16 * k + '"/></g>';
}
function treeSvg(x, y, s, round, tone) {
  const g1 = ['#1fa35a', '#2bb34f', '#17924f', '#ff8fbf'][tone], g2 = ['#63db85', '#7fe57d', '#4fd083', '#ffd0e4'][tone];
  let o = '<ellipse cx="' + (x + 5 * s) + '" cy="' + (y + 1) + '" rx="' + 17 * s + '" ry="' + 6 * s + '" fill="rgba(0,70,30,0.28)"/>' +
    '<rect x="' + (x - 3 * s) + '" y="' + (y - 13 * s) + '" width="' + 6 * s + '" height="' + 14 * s + '" rx="' + 2 * s + '" fill="#96602c"/>';
  if (round) {
    o += '<circle cx="' + (x - 11 * s) + '" cy="' + (y - 24 * s) + '" r="' + 12 * s + '" fill="' + g1 + '"/>' +
      '<circle cx="' + (x + 11 * s) + '" cy="' + (y - 24 * s) + '" r="' + 12 * s + '" fill="' + g1 + '"/>' +
      '<circle cx="' + x + '" cy="' + (y - 37 * s) + '" r="' + 15 * s + '" fill="' + g1 + '"/>' +
      '<circle cx="' + (x - 6 * s) + '" cy="' + (y - 40 * s) + '" r="' + 8 * s + '" fill="' + g2 + '"/>' +
      '<circle cx="' + (x - 13 * s) + '" cy="' + (y - 27 * s) + '" r="' + 5 * s + '" fill="' + g2 + '"/>';
  } else {
    const layers = [[20, -10, -38], [16, -26, -50], [11, -40, -64]];
    for (const [w, b, t] of layers) {
      o += '<polygon points="' + (x - w * s) + ',' + (y + b * s) + ' ' + (x + w * s) + ',' + (y + b * s) + ' ' + x + ',' + (y + t * s) + '" fill="' + g1 + '" stroke="' + g1 + '" stroke-width="' + 4 * s + '" stroke-linejoin="round"/>' +
        '<polygon points="' + (x - w * s) + ',' + (y + b * s) + ' ' + x + ',' + (y + b * s) + ' ' + x + ',' + (y + t * s) + '" fill="' + g2 + '" opacity="0.55"/>';
    }
  }
  return o;
}

/** Hava durumu: ekranda görünen bölgeye göre yağmur (yağmurlu günlerde ormanda), kar, bulut tozu ya da yıldız. */
let weatherRaf = 0;
function updateWeather() {
  const sc = $('#mapScroll'), w = $('#weather');
  if (!sc || !w) return;
  const k = sc.clientWidth / MAP_W || 1;
  const z = zoneAt((sc.scrollTop + sc.clientHeight / 2) / k);
  const kind = z === 'orman' ? (rainyToday() ? 'rain' : dayPart() === 'night' ? 'fireflies' : 'none') : z === 'kar' ? 'snow' : z === 'bulut' ? 'sparkle' : 'stars';
  w.style.top = sc.offsetTop + 'px';
  w.style.height = sc.clientHeight + 'px';
  if (w.dataset.kind !== kind) { w.dataset.kind = kind; w.className = 'w-' + kind; }
}
/** Haritanın hareketsiz kısmı (zemin, ağaçlar, yol, süsler) birkaç resim parçasına çevrilir; canlı SVG'de yalnızca
 *  duraklar, işaret kedisi ve okul kalır. Telefon kaydırırken dev bir SVG'yi yeniden çizmek yerine hazır resimleri kaydırır:
 *  kaydırma akıcı olur, yazılar kararıp kaybolmaz. Resim yapılamazsa harita eskisi gibi tek SVG olarak kalır. */
const MAP_CHUNK = 1200;
let mapRasterKey = '', mapRasterUrls = [];
function mapCss(used) {
  // SVG resmi sayfanın stil dosyasını görmez: haritada kullanılan sınıfların kuralları resme gömülür
  const root = getComputedStyle(document.documentElement), out = ['*{animation:none!important;transition:none!important}'];
  for (const sh of document.styleSheets) {
    let rules; try { rules = sh.cssRules; } catch (e) { continue; }
    for (const r of rules) {
      if (!r.selectorText) continue;
      const cls = r.selectorText.match(/\.[\w-]+/g);
      if (!cls || !cls.some(c => used.has(c.slice(1)))) continue;
      out.push(r.cssText.replace(/#mapSvg/g, 'svg').replace(/var\((--[\w-]+)(?:,[^)]*)?\)/g, (m, v) => root.getPropertyValue(v).trim() || m));
    }
  }
  return out.join('\n');
}
let mapRasterGen = 0;
function rasterizeMap(svg, key) {
  const scroll = $('#mapScroll');
  if (!scroll || typeof Blob === 'undefined' || !window.URL || !URL.createObjectURL) return;
  const gen = ++mapRasterGen;
  const keep = el => el.tagName === 'defs' || (el.classList && el.classList.contains('node')) || el.id === 'marker' || el.id === 'school';
  const stat = [...svg.children].filter(el => !keep(el));
  const strip = () => { if (gen !== mapRasterGen) return; stat.forEach(el => el.remove()); svg.classList.add('rastered'); };
  const old = $('#mapRaster');
  // resimler aynıysa hazır katman kullanılır: canlı SVG hemen hafifler
  if (old && mapRasterKey === key) { strip(); return; }
  try {
    const body = stat.map(el => el.outerHTML).join(''), defs = [...svg.querySelectorAll(':scope > defs')].map(d => d.outerHTML).join('');
    const used = new Set();
    for (const el of stat) for (const e of [el, ...el.querySelectorAll('[class]')]) if (e.classList) e.classList.forEach(c => used.add(c));
    used.add('part-' + dayPart());
    const css = '<style><![CDATA[' + mapCss(used).replace(/\]\]>/g, '') + ']]></style>';
    const layer = document.createElement('div');
    layer.id = 'mapRaster'; layer.setAttribute('aria-hidden', 'true'); layer.style.aspectRatio = MAP_W + ' / ' + MAP_H;
    const urls = [], loads = [];
    for (let y = 0; y < MAP_H; y += MAP_CHUNK) {
      const h = Math.min(MAP_CHUNK, MAP_H - y);
      const doc = '<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" class="part-' + dayPart() + '" viewBox="0 ' + y + ' ' + MAP_W + ' ' + h + '" width="' + MAP_W * 2 + '" height="' + h * 2 + '" preserveAspectRatio="none">' + css + defs + body + '</svg>';
      const url = URL.createObjectURL(new Blob([doc], { type: 'image/svg+xml' }));
      urls.push(url);
      const img = new Image();
      img.alt = ''; img.draggable = false;
      img.style.top = (y / MAP_H * 100) + '%'; img.style.height = (h / MAP_H * 100) + '%';
      img.src = url;
      loads.push(img.decode ? img.decode() : new Promise((ok, no) => { img.onload = ok; img.onerror = no; }));
      layer.appendChild(img);
    }
    // Yeni resimler hazır olana kadar tam SVG ekranda kalır (yeşil boşluk görünmez); hazır olunca yer değiştirilir.
    Promise.all(loads).then(() => {
      if (gen !== mapRasterGen) { urls.forEach(u => URL.revokeObjectURL(u)); return; }
      const prev = $('#mapRaster');
      if (prev) prev.remove();
      mapRasterUrls.forEach(u => URL.revokeObjectURL(u));
      mapRasterUrls = urls; mapRasterKey = key;
      scroll.insertBefore(layer, scroll.firstChild);
      strip();
    }, () => { urls.forEach(u => URL.revokeObjectURL(u)); });
    // eski katman bu arada da altta durur ama tam SVG onu zaten örter
  } catch (e) { /* olmazsa tam SVG kalır */ }
}
function renderMap() {
  const svg = $('#mapSvg');
  const d = buildRoad();
  const open = unlocked();
  const rng = seeded(11);
  let o = '<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4fc3ff"/><stop offset="1" stop-color="#c9f2ff"/></linearGradient>' +
    '<linearGradient id="grass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7cdc62"/><stop offset="1" stop-color="#49bd50"/></linearGradient></defs>';
  // zemin: aşağıda yeşil çayır, sonra kar, bulutlar ve en üstte uzay
  const off = y => (1 - y / MAP_H).toFixed(4);
  const yK = yAtLevel(ZONE_FROM.kar), yB = yAtLevel(ZONE_FROM.bulut), yU = yAtLevel(ZONE_FROM.uzay);
  o += '<defs><linearGradient id="ground" gradientUnits="userSpaceOnUse" x1="0" y1="' + MAP_H + '" x2="0" y2="0">' +
    '<stop offset="0" stop-color="#49bd50"/><stop offset="' + off(yK + 160) + '" stop-color="#7cdc62"/>' +
    '<stop offset="' + off(yK - 60) + '" stop-color="#eaf6ff"/><stop offset="' + off(yB + 160) + '" stop-color="#d4ecff"/>' +
    '<stop offset="' + off(yB - 60) + '" stop-color="#8fd3ff"/><stop offset="' + off(yU + 260) + '" stop-color="#9aa7ff"/>' +
    '<stop offset="' + off(yU - 40) + '" stop-color="#2b1d6b"/><stop offset="1" stop-color="#0c0826"/></linearGradient></defs>';
  o += '<rect width="' + MAP_W + '" height="' + MAP_H + '" fill="url(#ground)"/>';
  // bölge geçişleri: çayırdan kara tepeler, kardan bulutlara bulut sırası
  o += '<path d="M0 ' + (yK + 40) + ' Q60 ' + (yK - 20) + ' 130 ' + (yK + 20) + ' T250 ' + (yK + 10) + ' T360 ' + (yK + 25) + ' V' + (yK + 80) + ' H0Z" fill="#ffffff" opacity="0.6"/>';
  for (let x = -20; x < MAP_W + 40; x += 46) o += cloudSvg(x, yB + 30 + (x % 3) * 8, 1.1, 0.9);
  // uzay: yıldızlar, gezegenler, en tepede halkalı dev gezegen
  for (let i = 0; i < 140; i++) {
    const y = rng() * (yU + 120), x = rng() * MAP_W, r = rng() < 0.15 ? 2.2 : 1.2;
    o += '<circle' + (dl => i % 10 ? '' : ' class="tw" style="animation-delay:' + dl + 's"')((rng() * 3).toFixed(2)) + ' cx="' + x.toFixed(0) + '" cy="' + y.toFixed(0) + '" r="' + r + '" fill="#fff"/>';
  }
  o += '<g transform="translate(280 78)"><circle r="46" fill="#ffb86b" stroke="#2a1a5e" stroke-width="3"/><path d="M-44 -8 q44 14 88 0" stroke="#ff8a3c" stroke-width="7" fill="none"/><path d="M-40 14 q40 12 80 0" stroke="#ff8a3c" stroke-width="5" fill="none"/><ellipse rx="74" ry="15" fill="none" stroke="#ffe3a8" stroke-width="7" transform="rotate(-16)"/><ellipse rx="74" ry="15" fill="none" stroke="#2a1a5e" stroke-width="2" transform="rotate(-16)"/></g>';
  o += '<g transform="translate(60 120)"><circle r="16" fill="#7fd6ff" stroke="#2a1a5e" stroke-width="2.5"/><path d="M-10 -6 q6 -4 10 2 q4 6 10 2" stroke="#3fae49" stroke-width="5" fill="none" stroke-linecap="round"/></g>';
  for (const [x, y, r, c] of [[300, yU - 300, 22, '#ff7ac8'], [50, yU - 650, 14, '#ffd23f'], [310, yU - 1000, 18, '#7fd6ff'], [40, yU - 1350, 26, '#b57bff']]) {
    if (y < 220) continue;
    o += '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + c + '" stroke="#2a1a5e" stroke-width="2.5"/><circle cx="' + (x - r * 0.35) + '" cy="' + (y - r * 0.35) + '" r="' + r * 0.3 + '" fill="#fff" opacity="0.45"/>';
  }
  // ---- zemin dokusu: açık çayır lekeleri
  for (let i = 0; i < 60; i++) {
    const x = rng() * MAP_W, y = 220 + rng() * (MAP_H - 230), z = zoneAt(y);
    const rx = (40 + rng() * 60).toFixed(0), ry = (18 + rng() * 22).toFixed(0);
    if (z === 'uzay') continue;
    o += '<ellipse cx="' + x.toFixed(0) + '" cy="' + y.toFixed(0) + '" rx="' + rx + '" ry="' + ry + '" fill="' + (z === 'orman' ? '#8fe36f' : '#ffffff') + '" opacity="' + (z === 'orman' ? 0.45 : 0.55) + '"/>';
  }
  // yol üzerindeki yön (dik vektör) ve serbest yer kontrolü
  const nrm = j => { const a2 = samples[Math.max(0, j - 1)], b2 = samples[Math.min(samples.length - 1, j + 1)]; const tx = b2.x - a2.x, ty = b2.y - a2.y, l = Math.hypot(tx, ty) || 1; return { x: -ty / l, y: tx / l, a: Math.atan2(ty, tx) }; };
  const nodesXY = LEVELS.map((_, i) => nodePos(i));
  const taken = [];
  const free = (x, y, road, gap) => {
    if (x < 8 || x > MAP_W - 8 || y < 215 || y > MAP_H - 4) return false;
    for (let j = 0; j < samples.length; j += 2) { const dx = samples[j].x - x, dy = samples[j].y - y; if (dx * dx + dy * dy < road * road) return false; }
    for (const p of nodesXY) { const dx = p.x - x, dy = p.y - y; if (Math.abs(dy) < 34 && Math.abs(dx) < 175) { if (dx * dx + dy * dy < 60 * 60) return false; } }
    for (const t of taken) { const dx = t.x - x, dy = t.y - y; if (dx * dx + dy * dy < gap * gap) return false; }
    return true;
  };
  // ---- dereler ve köprüler: iki yerde yolu dik keser
  const bridges = [];
  for (let k = 5; k < LEVELS.length - 1; k += 9) {
    const ry = (nodePos(k).y + nodePos(k + 1).y) / 2, rz = zoneAt(ry);
    if (rz === 'bulut' || rz === 'uzay') continue;
    const icy = rz === 'kar';
    let path = 'M-10 ' + (ry - 14);
    for (let x = -10; x <= MAP_W + 10; x += 30) path += ' Q' + (x + 15) + ' ' + (ry - 14 + (x % 60 ? -9 : 9)) + ' ' + (x + 30) + ' ' + (ry - 14);
    path += ' L' + (MAP_W + 10) + ' ' + (ry + 14);
    for (let x = MAP_W + 10; x >= -10; x -= 30) path += ' Q' + (x - 15) + ' ' + (ry + 14 + (x % 60 ? 9 : -9)) + ' ' + (x - 30) + ' ' + (ry + 14);
    o += '<path d="' + path + 'Z" fill="' + (icy ? '#bfe9ff' : '#4fb8ff') + '" stroke="#2a1a5e" stroke-width="3"/>';
    for (let x = 10; x < MAP_W; x += 46) o += icy ? '<path d="M' + x + ' ' + (ry - 6 + (x % 3) * 4) + ' l14 6" stroke="#ffffff" stroke-width="3" stroke-linecap="round"/>' : '<path d="M' + x + ' ' + (ry - 3 + (x % 3) * 3) + ' q8 -5 16 0" stroke="#c9f0ff" stroke-width="2.5" fill="none" stroke-linecap="round"/>';
    for (let x = 0; x < MAP_W; x += 38 + Math.floor(rng() * 20)) {
      const side = rng() < 0.5 ? -1 : 1;
      o += '<ellipse cx="' + x + '" cy="' + (ry + side * 18) + '" rx="' + (5 + rng() * 4).toFixed(1) + '" ry="4" fill="#b8bfd6" stroke="#2a1a5e" stroke-width="2"/>';
    }
    let best = 0, bd = 1e9;
    for (let j = 0; j < samples.length; j++) { const dd = Math.abs(samples[j].y - ry); if (dd < bd) { bd = dd; best = j; } }
    bridges.push(best);
    taken.push({ x: samples[best].x, y: ry });
    // nilüferler
    for (let n = 0; n < 4; n++) {
      const x = 20 + rng() * (MAP_W - 40);
      if (icy) continue;
      if (Math.abs(x - samples[best].x) < 50) continue;
      o += '<path d="M' + x.toFixed(0) + ' ' + ry + ' m-6 0 a6 4 0 1 0 12 0 l-6 -1z" fill="#3fae49" stroke="#2a1a5e" stroke-width="1.5"/>' + (n % 2 ? '<circle cx="' + (x + 2).toFixed(0) + '" cy="' + (ry - 2) + '" r="2.4" fill="#ff7ac8"/>' : '');
    }
  }
  // ---- göletler
  for (let pn = 0; pn < Math.ceil(LEVELS.length / 10); pn++) {
    let px = 0, py = 0, ok = false;
    for (let tries = 0; tries < 80 && !ok; tries++) { px = 40 + rng() * (MAP_W - 80); py = 400 + rng() * (MAP_H - 600); ok = free(px, py, 85, 90); }
    if (!ok) continue;
    const pz = zoneAt(py);
    if (pz === 'bulut' || pz === 'uzay') continue;
    taken.push({ x: px, y: py });
    if (pz === 'kar') { o += '<ellipse cx="' + px.toFixed(0) + '" cy="' + py.toFixed(0) + '" rx="40" ry="20" fill="#cdeeff" stroke="#2a1a5e" stroke-width="3"/><path d="M' + (px - 22).toFixed(0) + ' ' + (py - 4).toFixed(0) + ' l16 6 M' + (px + 2).toFixed(0) + ' ' + (py - 8).toFixed(0) + ' l14 5" stroke="#fff" stroke-width="3" stroke-linecap="round"/>'; continue; }
    o += '<ellipse cx="' + px.toFixed(0) + '" cy="' + py.toFixed(0) + '" rx="40" ry="20" fill="#4fb8ff" stroke="#2a1a5e" stroke-width="3"/><ellipse cx="' + (px - 10).toFixed(0) + '" cy="' + (py - 5).toFixed(0) + '" rx="16" ry="5" fill="#c9f0ff" opacity="0.8"/>' +
      '<path d="M' + (px + 22).toFixed(0) + ' ' + (py + 2).toFixed(0) + ' m-6 0 a6 4 0 1 0 12 0 l-6 -1z" fill="#3fae49" stroke="#2a1a5e" stroke-width="1.5"/>';
  }
  // ---- çim öbekleri ve çiçek kümeleri
  for (let i = 0; i < LEVELS.length * 9; i++) {
    const x = rng() * MAP_W, y = 220 + rng() * (MAP_H - 228);
    if (zoneAt(y) !== 'orman' || !free(x, y, 30, 0)) continue;
    o += '<path d="M' + (x - 4).toFixed(0) + ' ' + y.toFixed(0) + ' l2 -7 l2 7 l2 -9 l2 9 l2 -6 l1 6" fill="#3fae49"/>';
  }
  for (let i = 0; i < LEVELS.length * 2.4; i++) {
    const x = rng() * MAP_W, y = 220 + rng() * (MAP_H - 228);
    if (zoneAt(y) !== 'orman' || !free(x, y, 32, 14)) continue;
    const col = ['#ff5fa2', '#ffe14d', '#ffffff', '#b57bff', '#ff8a3c'][i % 5];
    for (let k = 0; k < 4; k++) {
      const fx2 = x + (rng() - 0.5) * 18, fy = y + (rng() - 0.5) * 10;
      o += '<path d="M' + fx2.toFixed(0) + ' ' + fy.toFixed(0) + ' v6" stroke="#2f9a45" stroke-width="1.5"/><circle cx="' + fx2.toFixed(0) + '" cy="' + fy.toFixed(0) + '" r="3.4" fill="' + col + '" stroke="#2a1a5e" stroke-width="1"/><circle cx="' + fx2.toFixed(0) + '" cy="' + fy.toFixed(0) + '" r="1.2" fill="#ff9d00"/>';
    }
  }
  // yol: gölge, kontur, yan yüz, üst yüz
  const road = 'fill="none" stroke-linecap="round" stroke-linejoin="round" d="' + d + '"';
  o += '<path ' + road + ' stroke="rgba(0,70,30,0.3)" stroke-width="54" transform="translate(4,14)"/>';
  o += '<path ' + road + ' stroke="#2a1a5e" stroke-width="54" transform="translate(0,4)"/>';
  o += '<path ' + road + ' stroke="#c27a33" stroke-width="48" transform="translate(0,8)"/>';
  o += '<path ' + road + ' stroke="#f2c77a" stroke-width="48"/>';
  // parke taşları: yolun üstünde üç sıra
  const stones = ['#ffe2a6', '#f8d48e', '#ffeec6', '#efc57c'];
  for (let j = 4; j < samples.length - 4; j += 3) {
    const n = nrm(j), sp = samples[j];
    for (let lane = -1; lane <= 1; lane++) {
      const off = lane * 14 + ((j / 3) % 2 ? 4 : -4);
      const x = sp.x + n.x * off, y = sp.y + n.y * off;
      o += '<rect x="' + (x - 6).toFixed(1) + '" y="' + (y - 4.5).toFixed(1) + '" width="12" height="9" rx="3.5" fill="' + stones[(j + lane + 3) % 4] + '" transform="rotate(' + (n.a * 57.3).toFixed(0) + ' ' + x.toFixed(1) + ' ' + y.toFixed(1) + ')"/>';
    }
  }
  // kenar taşları
  for (let j = 2; j < samples.length - 2; j += 4) {
    const n = nrm(j), sp = samples[j];
    for (const side of [-1, 1]) {
      const x = sp.x + n.x * 25 * side, y = sp.y + n.y * 25 * side;
      o += '<ellipse cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" rx="4.6" ry="3.6" fill="' + (j % 8 ? '#cfd3e3' : '#b3b9cf') + '" stroke="#2a1a5e" stroke-width="1.5"/>';
    }
  }
  // köprüler: tahta kalaslar ve korkuluk
  for (const j of bridges) {
    const n = nrm(j), sp = samples[j], deg = (n.a * 57.3 - 90).toFixed(1);
    let g = '<g transform="translate(' + sp.x.toFixed(1) + ' ' + sp.y.toFixed(1) + ') rotate(' + deg + ')">';
    g += '<rect x="-30" y="-24" width="60" height="48" rx="4" fill="#b8742f" stroke="#2a1a5e" stroke-width="3"/>';
    for (let k = -18; k <= 18; k += 9) g += '<line x1="-28" y1="' + k + '" x2="28" y2="' + k + '" stroke="#8a5220" stroke-width="2"/>';
    for (const side of [-1, 1]) g += '<line x1="' + 31 * side + '" y1="-26" x2="' + 31 * side + '" y2="26" stroke="#2a1a5e" stroke-width="7" stroke-linecap="round"/><line x1="' + 31 * side + '" y1="-26" x2="' + 31 * side + '" y2="26" stroke="#d99a55" stroke-width="3.5" stroke-linecap="round"/>';
    o += g + '</g>';
  }
  // kedi patisi izleri: geçilen yol boyunca
  const reached = nodeSample(open);
  for (let j = 8; j < samples.length - 8; j += 6) {
    if (Math.abs((j % SEG) - 0) < 3 || Math.abs((j % SEG) - SEG) < 3) continue;
    const sp = samples[j], n = nrm(j), side = (j / 6) % 2 ? 5 : -5, x = sp.x + n.x * side, y = sp.y + n.y * side;
    if (j <= reached) {
      o += '<g transform="translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ') rotate(' + (n.a * 57.3 + 90).toFixed(0) + ')" fill="#d9822b"><ellipse cx="0" cy="2" rx="3.4" ry="2.8"/><circle cx="-3.4" cy="-2.4" r="1.4"/><circle cx="0" cy="-3.6" r="1.4"/><circle cx="3.4" cy="-2.4" r="1.4"/></g>';
    } else {
      o += '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="1.8" fill="#d9a85e"/>';
    }
  }
  // ---- yol kenarı: fenerler (durakların karşı tarafında) ve çit parçaları
  const deco = [];
  nodesXY.forEach((p, i) => {
    if (i % 2) return;
    const x = p.x < 180 ? p.x - 52 : p.x + 52;
    if (x < 14 || x > MAP_W - 14) return;
    taken.push({ x, y: p.y });
    if (zoneAt(p.y) === 'uzay') { deco.push({ y: p.y, svg: '<g transform="translate(' + x.toFixed(0) + ' ' + (p.y - 26).toFixed(0) + ')"><circle class="glow" r="16" fill="#fff3a6" opacity="0.35"/><path d="M0 -11 L3 -3 L11 -3 L5 2 L7 10 L0 5 L-7 10 L-5 2 L-11 -3 L-3 -3Z" fill="#ffd23f" stroke="#2a1a5e" stroke-width="2" stroke-linejoin="round"/></g>' }); return; }
    deco.push({ y: p.y, svg: '<g transform="translate(' + x.toFixed(0) + ' ' + p.y.toFixed(0) + ')"><ellipse cx="2" cy="1" rx="8" ry="3" fill="rgba(0,70,30,0.3)"/><rect x="-2" y="-40" width="4" height="40" fill="#3b3550" stroke="#2a1a5e" stroke-width="1.5"/><circle class="glow" cx="0" cy="-44" r="12" fill="#fff3a6" opacity="0.45"/><rect x="-6" y="-52" width="12" height="13" rx="3" fill="#ffd23f" stroke="#2a1a5e" stroke-width="2.5"/><path d="M-8 -52 h16 l-3 -5 h-10z" fill="#3b3550" stroke="#2a1a5e" stroke-width="2" stroke-linejoin="round"/></g>' });
  });
  for (let seg = 0; seg < LEVELS.length - 1; seg++) {
    if (seg % 3 !== 1) continue;
    const j0 = nodeSample(seg) + 8, side = seg % 2 ? 1 : -1;
    const pts = [];
    for (let j = j0; j <= j0 + 8; j += 2) { const n = nrm(j), sp = samples[j]; pts.push([sp.x + n.x * 36 * side, sp.y + n.y * 36 * side]); }
    if (pts.some(([x, y]) => x < 6 || x > MAP_W - 6)) continue;
    const fz = zoneAt(pts[0][1]);
    if (fz === 'bulut' || fz === 'uzay') continue;
    let f = '<polyline points="' + pts.map(p => p[0].toFixed(1) + ',' + (p[1] - 8).toFixed(1)).join(' ') + '" fill="none" stroke="#2a1a5e" stroke-width="5"/><polyline points="' + pts.map(p => p[0].toFixed(1) + ',' + (p[1] - 8).toFixed(1)).join(' ') + '" fill="none" stroke="#fff" stroke-width="2.4"/>';
    for (const [x, y] of pts) { f += '<path d="M' + (x - 3).toFixed(1) + ' ' + y.toFixed(1) + ' v-14 l3 -4 l3 4 v14z" fill="#fff" stroke="#2a1a5e" stroke-width="2" stroke-linejoin="round"/>'; taken.push({ x, y }); }
    deco.push({ y: pts[pts.length - 1][1], svg: f });
  }
  // ---- başlangıçta Misket'in kulübesi
  {
    const p = nodesXY[0], x = p.x < 180 ? p.x + 110 : p.x - 110, y = p.y + 64;
    taken.push({ x, y }); taken.push({ x, y: y - 30 });
    deco.push({ y, svg: '<g id="school" role="button" tabindex="0" aria-label="Misket\'in Okulu: eğitim" transform="translate(' + x.toFixed(0) + ' ' + y.toFixed(0) + ')"><rect class="n-plate" x="-74" y="8" width="148" height="26" rx="13"/><text class="n-name" x="0" y="26" text-anchor="middle">🎓 Misket\'in Okulu</text><ellipse cx="4" cy="2" rx="34" ry="8" fill="rgba(0,70,30,0.3)"/><rect x="-26" y="-34" width="52" height="34" fill="#ffe9c4" stroke="#2a1a5e" stroke-width="3"/><path d="M-34 -32 L0 -60 L34 -32Z" fill="#ff4f8b" stroke="#2a1a5e" stroke-width="3" stroke-linejoin="round"/><path d="M-9 0 v-18 a9 9 0 0 1 18 0 v18z" fill="#2a1a5e"/><rect x="12" y="-26" width="10" height="10" fill="#7fd6ff" stroke="#2a1a5e" stroke-width="2"/><path d="M-22 -44 v-12 h8 v6" fill="#c27a33" stroke="#2a1a5e" stroke-width="2"/></g>' });
  }
  // ---- çalılar, mantarlar, kayalar, kütükler
  const kinds = ['bush', 'bush', 'mush', 'rock', 'stump', 'bush', 'mush', 'rock'];
  for (let i = 0; i < LEVELS.length * 6; i++) {
    const x = 10 + rng() * (MAP_W - 20), y = 225 + rng() * (MAP_H - 235), k = kinds[i % kinds.length];
    if (!free(x, y, 40, 30)) continue;
    taken.push({ x, y });
    const X = x.toFixed(0), Y = y.toFixed(0), z = zoneAt(y);
    let g = '';
    if (z === 'kar') {
      if (k === 'mush' || k === 'stump') g = i % 4 ? '<g transform="translate(' + X + ' ' + Y + ')"><ellipse cx="2" cy="1" rx="12" ry="4" fill="rgba(60,90,140,0.25)"/><circle cy="-8" r="9" fill="#fff" stroke="#2a1a5e" stroke-width="2"/><circle cy="-22" r="6.5" fill="#fff" stroke="#2a1a5e" stroke-width="2"/><circle cx="-2" cy="-23" r="1.2" fill="#2a1a5e"/><circle cx="2.5" cy="-23" r="1.2" fill="#2a1a5e"/><path d="M0 -21 l5 1.5 l-5 1z" fill="#ff8a3c"/><path d="M-6 -16 h12" stroke="#ff4d5e" stroke-width="3" stroke-linecap="round"/></g>'
        : '<g transform="translate(' + X + ' ' + Y + ')"><ellipse cx="2" cy="1" rx="12" ry="4" fill="rgba(60,90,140,0.25)"/><rect x="-9" y="-12" width="18" height="12" fill="#a8672c" stroke="#2a1a5e" stroke-width="2"/><ellipse cx="0" cy="-13" rx="10" ry="4.5" fill="#fff" stroke="#2a1a5e" stroke-width="2"/></g>';
      else if (k === 'rock') g = '<g transform="translate(' + X + ' ' + Y + ')"><path d="M-11 0 q-1 -10 7 -13 q9 -3 14 4 q3 5 0 9z" fill="#c3c8da" stroke="#2a1a5e" stroke-width="2.2" stroke-linejoin="round"/><path d="M-8 -9 q6 -7 14 -4 q-6 2 -14 4z" fill="#fff"/></g>';
      else g = '<g transform="translate(' + X + ' ' + Y + ')"><circle cx="-7" cy="-6" r="7" fill="#e8f6ff" stroke="#2a1a5e" stroke-width="2"/><circle cx="6" cy="-6" r="7" fill="#e8f6ff" stroke="#2a1a5e" stroke-width="2"/><circle cy="-11" r="8" fill="#fff" stroke="#2a1a5e" stroke-width="2"/></g>';
      deco.push({ y, svg: g });
      continue;
    }
    if (z === 'bulut') {
      if (i % 5 === 0) g = '<g transform="translate(' + X + ' ' + Y + ')"><path d="M-16 0 a16 16 0 0 1 32 0" fill="none" stroke="#ff4d5e" stroke-width="3"/><path d="M-12 0 a12 12 0 0 1 24 0" fill="none" stroke="#ffd23f" stroke-width="3"/><path d="M-8 0 a8 8 0 0 1 16 0" fill="none" stroke="#3fae49" stroke-width="3"/><path d="M-4 0 a4 4 0 0 1 8 0" fill="none" stroke="#4aa8ff" stroke-width="3"/></g>';
      else if (i % 5 === 1) g = '<g transform="translate(' + X + ' ' + Y + ')"><path d="M0 -6 v-6" stroke="#2a1a5e" stroke-width="1.5"/><ellipse cy="-20" rx="8" ry="10" fill="' + COLOR_HEX[i % 6] + '" stroke="#2a1a5e" stroke-width="2"/><rect x="-3" y="-7" width="6" height="5" fill="#a8672c" stroke="#2a1a5e" stroke-width="1.5"/></g>';
      else g = cloudSvg(x, y, 0.55 + (i % 3) * 0.15, 0.9);
      deco.push({ y, svg: g });
      continue;
    }
    if (z === 'uzay') {
      if (i % 3 === 0) g = '<g transform="translate(' + X + ' ' + Y + ')"><path d="M-9 0 q-3 -9 4 -12 q8 -3 13 3 q3 6 -2 9z" fill="#8a84a8" stroke="#2a1a5e" stroke-width="2" stroke-linejoin="round"/><circle cx="-1" cy="-6" r="2" fill="#6c6790"/><circle cx="4" cy="-3" r="1.4" fill="#6c6790"/></g>';
      else if (i % 3 === 1) g = '<g transform="translate(' + X + ' ' + Y + ') rotate(-30)"><rect x="-3" y="-14" width="6" height="16" rx="3" fill="#fff" stroke="#2a1a5e" stroke-width="1.8"/><path d="M-3 -10 l-5 6 h5z M3 -10 l5 6 h-5z" fill="#ff4d5e" stroke="#2a1a5e" stroke-width="1.5"/><circle cy="-8" r="1.8" fill="#7fd6ff"/><path d="M-2 3 l2 6 l2 -6z" fill="#ffd23f"/></g>';
      else g = '<g transform="translate(' + X + ' ' + Y + ')"><rect x="-4" y="-4" width="8" height="8" fill="#c3c8da" stroke="#2a1a5e" stroke-width="1.5"/><rect x="-16" y="-3" width="10" height="6" fill="#4aa8ff" stroke="#2a1a5e" stroke-width="1.5"/><rect x="6" y="-3" width="10" height="6" fill="#4aa8ff" stroke="#2a1a5e" stroke-width="1.5"/></g>';
      deco.push({ y, svg: g });
      continue;
    }
    if (k === 'bush') g = '<g transform="translate(' + X + ' ' + Y + ')"><ellipse cx="3" cy="1" rx="16" ry="4" fill="rgba(0,70,30,0.28)"/><circle cx="-8" cy="-6" r="8" fill="#2bb34f" stroke="#2a1a5e" stroke-width="2"/><circle cx="7" cy="-6" r="8" fill="#2bb34f" stroke="#2a1a5e" stroke-width="2"/><circle cx="0" cy="-11" r="9" fill="#3fc45c" stroke="#2a1a5e" stroke-width="2"/>' + (i % 3 ? '<circle cx="-4" cy="-10" r="2" fill="#ff4d5e"/><circle cx="4" cy="-6" r="2" fill="#ff4d5e"/><circle cx="-9" cy="-4" r="2" fill="#ff4d5e"/>' : '') + '</g>';
    else if (k === 'mush') g = '<g transform="translate(' + X + ' ' + Y + ')"><rect x="-3" y="-8" width="6" height="8" rx="2" fill="#fff4dc" stroke="#2a1a5e" stroke-width="1.8"/><path d="M-10 -7 a10 8 0 0 1 20 0z" fill="#ff4d5e" stroke="#2a1a5e" stroke-width="2"/><circle cx="-4" cy="-11" r="1.8" fill="#fff"/><circle cx="3" cy="-12" r="1.5" fill="#fff"/><circle cx="6" cy="-8.5" r="1.3" fill="#fff"/></g>';
    else if (k === 'rock') g = '<g transform="translate(' + X + ' ' + Y + ')"><ellipse cx="3" cy="1" rx="13" ry="4" fill="rgba(0,70,30,0.28)"/><path d="M-11 0 q-1 -10 7 -13 q9 -3 14 4 q3 5 0 9z" fill="#c3c8da" stroke="#2a1a5e" stroke-width="2.2" stroke-linejoin="round"/><path d="M-5 -9 q4 -2 7 0" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round"/></g>';
    else g = '<g transform="translate(' + X + ' ' + Y + ')"><ellipse cx="2" cy="1" rx="12" ry="4" fill="rgba(0,70,30,0.28)"/><rect x="-9" y="-12" width="18" height="12" fill="#a8672c" stroke="#2a1a5e" stroke-width="2"/><ellipse cx="0" cy="-12" rx="9" ry="4" fill="#e9b97a" stroke="#2a1a5e" stroke-width="2"/><ellipse cx="0" cy="-12" rx="4" ry="1.8" fill="none" stroke="#a8672c" stroke-width="1.2"/></g>';
    deco.push({ y, svg: g });
  }
  // ---- ağaçlar: yoldan ve duraklardan uzak; arkadakiler önce çizilir
  for (let y = 225; y < MAP_H - 6; y += 19) {
    for (let k = 0; k < 2; k++) {
      const x = 8 + rng() * (MAP_W - 16), s2 = 0.75 + rng() * 0.5;
      if (!free(x, y - 12, 48, 24)) continue;
      taken.push({ x, y: y - 12 });
      const kind = rng(), tz = zoneAt(y);
      if (tz === 'bulut' || tz === 'uzay') continue;
      if (tz === 'kar') { deco.push({ y, svg: snowTreeSvg(+x.toFixed(1), +y.toFixed(1), +s2.toFixed(2)) }); continue; }
      deco.push({ y, svg: treeSvg(+x.toFixed(1), +y.toFixed(1), +s2.toFixed(2), kind < 0.4, kind < 0.12 ? 3 : Math.floor(rng() * 3)) });
    }
  }
  deco.sort((p, q) => p.y - q.y);
  for (const t of deco) o += t.svg;
  // kelebekler ve uçuşan polenler
  for (let i = 0; i < LEVELS.length * 0.7; i++) {
    const x = (rng() * MAP_W).toFixed(0), y = (240 + rng() * (MAP_H - 270)).toFixed(0), col = ['#ff7ac8', '#ffe14d', '#7fd6ff', '#b57bff'][i % 4];
    if (zoneAt(+y) !== 'orman') continue;
    o += '<g transform="translate(' + x + ' ' + y + ')"><g class="bfly" style="animation-delay:' + (rng() * 0.6).toFixed(2) + 's"><path d="M0 0 q-7 -8 -8 -1 q2 5 8 1z M0 0 q7 -8 8 -1 q-2 5 -8 1z" fill="' + col + '" stroke="#2a1a5e" stroke-width="1.3"/></g></g>';
  }
  for (let i = 0; i < LEVELS.length; i++) {
    const fd = (rng() * 2.4).toFixed(2), fxx = (rng() * MAP_W).toFixed(0), fy = 230 + rng() * (MAP_H - 260);
    if (zoneAt(fy) === 'uzay') continue;
    o += '<circle class="fly" style="animation-delay:' + fd + 's" cx="' + fxx + '" cy="' + fy.toFixed(0) + '" r="2" fill="#ffffff"/>';
  }
  // gece, akşam ve sabah: uzay dışındaki her yer saate göre renk alır; gece gökte yıldız çıkar, fenerler parlar
  const part = dayPart();
  if (part !== 'day') {
    const yTop = yAtLevel(ZONE_FROM.uzay) + 120;
    const tint = { night: ['#0b1446', 0.5], dusk: ['#ff7a3c', 0.18], dawn: ['#ffb3d1', 0.14] }[part];
    o += '<defs><linearGradient id="tint" gradientUnits="userSpaceOnUse" x1="0" y1="' + (yTop - 200) + '" x2="0" y2="' + yTop + '"><stop offset="0" stop-color="' + tint[0] + '" stop-opacity="0"/><stop offset="1" stop-color="' + tint[0] + '" stop-opacity="' + tint[1] + '"/></linearGradient></defs>';
    o += '<rect y="' + (yTop - 200) + '" width="' + MAP_W + '" height="200" fill="url(#tint)" pointer-events="none"/>';
    o += '<rect y="' + yTop + '" width="' + MAP_W + '" height="' + (MAP_H - yTop) + '" fill="' + tint[0] + '" opacity="' + tint[1] + '" pointer-events="none"/>';
    if (part === 'night') for (let i = 0; i < 160; i++) o += '<circle' + (dl => i % 10 ? '' : ' class="tw" style="animation-delay:' + dl + 's"')((rng() * 3).toFixed(2)) + ' cx="' + (rng() * MAP_W).toFixed(0) + '" cy="' + (yTop + rng() * (MAP_H - yTop)).toFixed(0) + '" r="' + (rng() < 0.2 ? 1.8 : 1.1) + '" fill="#fff" opacity="0.8" pointer-events="none"/>';
  }
  // duraklar
  LEVELS.forEach((level, i) => {
    const p = nodePos(i);
    const state = save.gold[i] ? 'done gold' : save.stars[i] > 0 ? 'done' : i === open ? 'open' : 'locked';
    const right = p.x < 180;
    const w = 40 + level.name.length * 8;
    // etiket durağın bir yanına sığmazsa öbür yana geçer, o da olmazsa kenara yaslanır
    let px = right ? p.x + 42 : p.x - 42 - w;
    if (px + w > MAP_W - 4) px = p.x - 42 - w;
    if (px < 4) px = p.x + 42 + w <= MAP_W - 4 ? p.x + 42 : Math.max(4, Math.min(MAP_W - 4 - w, px));
    const label = 'Durak ' + (i + 1) + ', ' + level.name + (state === 'locked' ? ', kilitli' : save.gold[i] ? ', altın kazanıldı' : save.stars[i] ? ', ' + save.stars[i] + ' yıldız' : '');
    o += '<g class="node ' + state + (level.bossStop ? ' boss' : '') + '" data-i="' + i + '" role="button" tabindex="' + (state === 'locked' ? -1 : 0) + '" aria-label="' + label + '">' +
      '<ellipse cx="' + (p.x + 3) + '" cy="' + (p.y + 15) + '" rx="35" ry="14" fill="rgba(0,70,30,0.35)"/>' +
      '<ellipse class="n-side" cx="' + p.x + '" cy="' + (p.y + 8) + '" rx="31" ry="23"/>' +
      '<ellipse class="n-top" cx="' + p.x + '" cy="' + p.y + '" rx="31" ry="23"/>' +
      '<ellipse cx="' + (p.x - 9) + '" cy="' + (p.y - 9) + '" rx="12" ry="6" fill="rgba(255,255,255,0.28)"/>' +
      '<text class="n-no" x="' + p.x + '" y="' + (p.y + 8) + '">' + (i + 1) + '</text>' +
      (level.bossStop ? '<path class="n-crown" d="M' + (p.x - 16) + ' ' + (p.y - 22) + ' l4 -16 l7 9 l5 -13 l5 13 l7 -9 l4 16z"/>' : '') +
      (save.stars[i] ? '<text class="n-stars" x="' + p.x + '" y="' + (p.y + 50) + '">' + '★'.repeat(save.stars[i]) + '</text>' : '') +
      '<rect class="n-plate" x="' + px.toFixed(1) + '" y="' + (p.y - 15) + '" width="' + w.toFixed(1) + '" height="28" rx="14"/>' +
      '<text class="n-name" x="' + (px + 12).toFixed(1) + '" y="' + (p.y + 4) + '">' + level.glyph + ' ' + level.name + '</text></g>';
  });
  // işaret: patikada yürüyen üç renkli kedi
  o += '<g id="marker"><ellipse cx="0" cy="-2" rx="15" ry="5" fill="rgba(0,60,20,0.35)"/><g class="bob"><image id="markerImg" href="' + CAT_IMG.ucrenk[0] + '" x="-23" y="-48" width="46" height="46" style="image-rendering:pixelated"/></g></g>';
  svg.setAttribute('viewBox', '0 0 ' + MAP_W + ' ' + MAP_H);
  svg.setAttribute('class', 'part-' + part);
  svg.innerHTML = o;
  // etiketleri gerçek yazı genişliğine göre yerleştir: sağa, sığmazsa sola, o da olmazsa durağın altına
  svg.querySelectorAll('.node').forEach(n => {
    const p = nodePos(+n.dataset.i), plate = n.querySelector('.n-plate'), text = n.querySelector('.n-name');
    let tw = 0;
    try { tw = text.getBBox().width; } catch (e) { return; }
    if (!tw) return;
    const w = tw + 24;
    const pref = p.x < 180 ? [p.x + 40, p.x - 40 - w] : [p.x - 40 - w, p.x + 40];
    let px = pref.find(x => x >= 4 && x + w <= MAP_W - 4), py = p.y - 15;
    if (px === undefined) { px = Math.max(4, Math.min(MAP_W - 4 - w, p.x - w / 2)); py = p.y + (save.stars[+n.dataset.i] ? 56 : 30); }
    plate.setAttribute('x', px.toFixed(1)); plate.setAttribute('y', py.toFixed(1)); plate.setAttribute('width', w.toFixed(1));
    text.setAttribute('x', (px + 12).toFixed(1)); text.setAttribute('y', (py + 19).toFixed(1));
  });
  rasterizeMap(svg, reached + '|' + part);
  marker = svg.querySelector('#marker');
  setMarker(samples[reached]);
  svg.querySelectorAll('.node').forEach(n => {
    const i = +n.dataset.i;
    if (n.classList.contains('locked')) return;
    n.addEventListener('click', () => openLevel(i));
    n.addEventListener('keydown', ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); openLevel(i); } });
  });
  const school = svg.querySelector('#school');
  if (school) { school.style.cursor = 'pointer'; school.addEventListener('click', startTutorial); school.addEventListener('keydown', ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); startTutorial(); } }); }
  renderCounts();
}
function setMarker(p, flip) { if (marker) marker.setAttribute('transform', 'translate(' + p.x.toFixed(1) + ',' + (p.y - 16).toFixed(1) + ')' + (flip ? ' scale(-1,1)' : '')); }
function scrollToY(y) {
  const sc = $('#mapScroll'), k = sc.clientWidth / MAP_W;
  sc.scrollTop = y * k - sc.clientHeight * 0.58;
  updateWeather();
}
/** İşaret balonunu yol boyunca bir duraktan ötekine yürütür. */
function travel(from, to) {
  return new Promise(resolve => {
    const a = nodeSample(from), b = nodeSample(to);
    if (reduced) { setMarker(samples[b]); scrollToY(samples[b].y); resolve(); return; }
    const t0 = performance.now(), dur = 1700;
    let lastStep = -1;
    (function frame(now) {
      const k = Math.min(1, (now - t0) / dur);
      const e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      const f = a + (b - a) * e, j = Math.floor(f), u = f - j;
      const p = samples[j], q = samples[Math.min(samples.length - 1, j + 1)];
      const pos = { x: p.x + (q.x - p.x) * u, y: p.y + (q.y - p.y) * u };
      setMarker(pos, q.x < p.x);
      scrollToY(pos.y);
      const step = Math.floor(f / 4);
      if (step !== lastStep) {
        lastStep = step;
        beep(500 + (step % 5) * 60, 0.05, 'triangle', 0.05);
        const img = document.querySelector('#markerImg');
        if (img) img.setAttribute('href', CAT_IMG.ucrenk[step % 2]);
      }
      if (k < 1) requestAnimationFrame(frame); else resolve();
    })(t0);
  });
}
function showMap(focus) {
  if (tutor) endTutorialState();
  $('#end').classList.remove('on');
  $('#level').classList.remove('on');
  clearHint();
  game = null;
  document.body.classList.remove('doom');
  renderMap();
  show('map');
  scrollToY(nodePos(focus === undefined ? unlocked() : focus).y);
}

// ---- durak kartı: iki etap
const GOAL_NAMES = { crate: 'sandık', ice: 'buz', lock: 'zincir', kitten: 'yavru kedi', boss: 'can' };
function goalName(g) { return g.type === 'color' ? COLOR_NAMES[g.color].toLowerCase() : GOAL_NAMES[g.type]; }
function goalIcon(g) {
  if (g.type === 'color') return '<span class="inner b c' + g.color + '"></span>';
  if (g.type === 'kitten') return '<span class="inner kitten" style="background-image:' + catBg('yavru', false) + '"></span>';
  if (g.type === 'lock') return '<span class="inner b c4"></span><span class="lockmini"></span>';
  return '<span class="inner ' + g.type + '"></span>';
}
function goalText(level) {
  return level.goals.map(g => g.n + ' ' + goalName(g)).join(' · ');
}
function openLevel(i) {
  if (i === 0 && !save.tutor && save.stars[0] === 0) { startTutorial(); return; }
  const level = LEVELS[i], hard = hardOf(level);
  $('#lvGlyph').textContent = level.glyph;
  $('#lvTitle').textContent = level.name;
  $('#lvGoals').innerHTML = '<span class="lv-zodiac">' + level.zodiac + '</span>' + (level.bossStop ? '<b class="lv-boss">BOSS: ' + level.bossStop.title + ' ' + level.bossStop.name + '</b> ' + BOSS_TRICKS[level.bossStop.trick].info + '. Canını bitir! ' : 'Hedef: ' + goalText(level)) + (save.combo[i] >= 2 ? ' · Kombo rekoru x' + save.combo[i] : '');
  $('#lvStars').innerHTML = save.stars[i] ? starSpans(save.stars[i], 3) : '';
  const play = $('#lvPlay'), hb = $('#lvHard');
  play.innerHTML = (save.stars[i] ? 'Tekrar oyna' : 'Oyna') + '<small>1. etap · ' + level.moves + ' hamle</small>';
  play.onclick = () => startLevel(i, false);
  hb.disabled = save.stars[i] === 0;
  hb.innerHTML = (save.gold[i] ? 'Doomies modu ✓' : 'Doomies modu') + '<small>' + (save.stars[i] === 0 ? 'Önce 1. etabı bitir' : ELEMENTS[hard.element].name + ' · ' + hard.moves + ' hamle · altın için') + '</small>';
  hb.onclick = () => startLevel(i, true);
  $('#level').classList.add('on');
  play.focus();
}

// ------------------------------------------------------------------ efektler (tahtanın üstündeki tuval)
const fx = { items: [], running: false, last: 0, ctx: null, dpr: 1 };
function fxResize() {
  const c = $('#fx');
  fx.dpr = Math.min(2, window.devicePixelRatio || 1);
  c.width = cell * COLS * fx.dpr; c.height = cell * ROWS * fx.dpr;
  fx.ctx = c.getContext('2d');
}
function fxAdd(p) {
  if (reduced || !fx.ctx) return;
  p.t = 0;
  fx.items.push(p);
  if (!fx.running) { fx.running = true; fx.last = performance.now(); requestAnimationFrame(fxTick); }
}
/** Tahtanın gerçek şekli (boşluk hücreleri hariç): efektler bunun dışına taşmaz. */
function fxShape() {
  if (fx.shapeOf === game && fx.shapeCell === cell && fx.shape) return fx.shape;
  const path = new Path2D();
  if (game) for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) if (!isVoid(game.grid[r][c])) path.rect(c * cell - 0.5, r * cell - 0.5, cell + 1, cell + 1);
  fx.shape = path; fx.shapeOf = game; fx.shapeCell = cell;
  return path;
}
function fxTick(now) {
  const dt = Math.min(40, now - fx.last) / 1000, ctx = fx.ctx;
  fx.last = now;
  ctx.setTransform(fx.dpr, 0, 0, fx.dpr, 0, 0);
  ctx.clearRect(0, 0, cell * COLS, cell * ROWS);
  fx.items = fx.items.filter(p => { p.t += dt; return p.t < p.life; });
  // önce şekle kırpılan efektler (şimşek, parça, parlama), sonra serbest yazılar (+puan, kombo)
  ctx.save();
  if (game) ctx.clip(fxShape());
  for (const p of fx.items) if (!p.free) p.draw(ctx, p, p.t / p.life, dt);
  ctx.restore();
  for (const p of fx.items) if (p.free) p.draw(ctx, p, p.t / p.life, dt);
  if (fx.items.length) requestAnimationFrame(fxTick); else fx.running = false;
}
function center(r, c) { return { x: (c + 0.5) * cell, y: (r + 0.5) * cell }; }
function drawShard(ctx, p, k, dt) {
  p.vy += 1100 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
  ctx.save(); ctx.globalAlpha = 1 - k * k; ctx.translate(p.x, p.y); ctx.rotate(p.rot);
  ctx.fillStyle = p.color; ctx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.66); ctx.restore();
}
function fxBurst(r, c, color, n) {
  const o = center(r, c);
  for (let i = 0; i < n; i++) {
    const ang = Math.random() * Math.PI * 2, sp = cell * (2.2 + Math.random() * 3.4);
    fxAdd({ x: o.x, y: o.y, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp - cell * 2, rot: Math.random() * 6, vr: (Math.random() - 0.5) * 16, size: cell * (0.1 + Math.random() * 0.1), color, life: 0.4 + Math.random() * 0.25, draw: drawShard });
  }
  fxAdd({ x: o.x, y: o.y, color: '#ffffff', max: cell * 0.62, life: 0.22, width: 3, draw: drawRing });
}
function drawRing(ctx, p, k) {
  ctx.save(); ctx.globalAlpha = 1 - k; ctx.strokeStyle = p.color; ctx.lineWidth = Math.max(0.5, p.width * (1 - k));
  ctx.beginPath(); ctx.arc(p.x, p.y, p.max * (0.25 + 0.75 * (1 - (1 - k) * (1 - k))), 0, Math.PI * 2); ctx.stroke(); ctx.restore();
}
function fxRing(r, c, color, radius, life, width) { const o = center(r, c); fxAdd({ x: o.x, y: o.y, color, max: radius, life, width: width || 8, draw: drawRing }); }
function fxBeam(r, c, horizontal) {
  const o = center(r, c);
  fxAdd({ life: 0.38, draw(ctx, p, k) {
    const grow = Math.min(1, k * 3.2), thick = cell * 0.62 * (1 - k);
    ctx.save(); ctx.globalAlpha = 0.8 * (1 - k * k); ctx.shadowColor = '#ffcf3f'; ctx.shadowBlur = 10; ctx.fillStyle = '#fff6cf';
    if (horizontal) { const half = cell * COLS * grow; ctx.fillRect(o.x - half, o.y - thick / 2, half * 2, thick); }
    else { const half = cell * ROWS * grow; ctx.fillRect(o.x - thick / 2, o.y - half, thick, half * 2); }
    ctx.restore();
  } });
}
function fxZap(from, to, color) {
  const a = center(from[0], from[1]), b = center(to[0], to[1]);
  const mx = (a.x + b.x) / 2 + (Math.random() - 0.5) * cell, my = (a.y + b.y) / 2 + (Math.random() - 0.5) * cell;
  fxAdd({ life: 0.7, draw(ctx, p, k) {
    ctx.save(); ctx.globalAlpha = 1 - k * k; ctx.strokeStyle = color; ctx.lineWidth = 6 * (1 - k) + 1.5; ctx.shadowColor = color; ctx.shadowBlur = 12; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.quadraticCurveTo(mx, my, b.x, b.y); ctx.stroke(); ctx.restore();
  } });
}

/** Yıldırım: sıra ya da sütun boyunca titreyen sarı şimşek ve kıvılcımlar. */
function fxLightning(r, c, horizontal) {
  const o = center(r, c), len = horizontal ? cell * COLS : cell * ROWS, n = (horizontal ? COLS : ROWS) * 2;
  fxAdd({ life: 0.85, draw(ctx, p, k) {
    ctx.save(); ctx.globalAlpha = 0.85 * (1 - k * k); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.shadowColor = '#ffe94d'; ctx.shadowBlur = 10;
    for (let pass = 0; pass < 3; pass++) {
      ctx.strokeStyle = pass === 2 ? '#ffffff' : '#ffe94d';
      ctx.lineWidth = pass === 2 ? 3 : 9 - pass * 3;
      ctx.beginPath();
      for (let i = 0; i <= n; i++) {
        const along = (i / n) * len, off = (Math.random() - 0.5) * cell * 0.6 * (1 - k * 0.5);
        const x = horizontal ? along : o.x + off, y = horizontal ? o.y + off : along;
        if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y);
      }
      ctx.stroke();
    }
    ctx.restore();
  } });
  for (let i = 0; i < (horizontal ? COLS : ROWS); i++) {
    const q = horizontal ? center(r, i) : center(i, c);
    if (isVoid(game && (horizontal ? game.grid[r][i] : game.grid[i][c]))) continue;
    for (let j = 0; j < 3; j++) {
      const ang = Math.random() * Math.PI * 2, sp = cell * (2 + Math.random() * 3);
      fxAdd({ x: q.x, y: q.y, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp, rot: 0, vr: 0, size: cell * 0.1, color: j % 2 ? '#ffffff' : '#ffe94d', life: 0.5 + Math.random() * 0.5, draw: drawShard });
    }
  }
}
/** Bomba: etrafa saçılan parçalar ve duman. */
function fxDebris(r, c) {
  const o = center(r, c), colors = ['#ffcf3f', '#ff7a1a', '#ffffff', '#ff4d5e', '#3a2b8c'];
  fxFlash('#fff3b8', 0.3);
  for (let i = 0; i < 60; i++) {
    const ang = Math.random() * Math.PI * 2, sp = cell * (3 + Math.random() * 7);
    fxAdd({ x: o.x, y: o.y, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp - cell * 3, rot: Math.random() * 6, vr: (Math.random() - 0.5) * 20, size: cell * (0.1 + Math.random() * 0.14), color: colors[i % colors.length], life: 0.8 + Math.random() * 0.7, draw: drawShard });
  }
  for (let i = 0; i < 10; i++) {
    const ang = Math.random() * Math.PI * 2, dist = cell * (0.4 + Math.random() * 1.4);
    fxAdd({ x: o.x + Math.cos(ang) * dist, y: o.y + Math.sin(ang) * dist, max: cell * (0.6 + Math.random() * 0.8), life: 0.9 + Math.random() * 0.5, draw(ctx, p, k) {
      ctx.save(); ctx.globalAlpha = 0.5 * (1 - k); ctx.fillStyle = '#d9d4e8';
      ctx.beginPath(); ctx.arc(p.x, p.y - k * cell * 0.6, p.max * (0.4 + 0.6 * k), 0, Math.PI * 2); ctx.fill(); ctx.restore();
    } });
  }
}
/** Bütün tahtada kısa bir parlama. */
function fxFlash(color, life) {
  fxAdd({ life, draw(ctx, p, k) { ctx.save(); ctx.globalAlpha = 0.16 * (1 - k); ctx.fillStyle = color; ctx.fillRect(0, 0, cell * COLS, cell * ROWS); ctx.restore(); } });
}
/** Yukarı süzülen kalın yazı (kombo, zıplama sayısı, Zzz, kalp). */
function fxText(r, c, text, color, size, life) {
  const o = center(r, c);
  fxAdd({ free: true, life: life || 0.8, draw(ctx, p, k) {
    const pop = k < 0.2 ? 0.5 + k * 3 : 1.1 - Math.min(0.1, (k - 0.2) * 0.4);
    ctx.save(); ctx.globalAlpha = k < 0.7 ? 1 : 1 - (k - 0.7) / 0.3;
    ctx.font = '800 ' + Math.round(size * pop) + 'px "Baloo 2", "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.lineWidth = Math.max(3, size * 0.16); ctx.lineJoin = 'round'; ctx.strokeStyle = '#2a1a5e';
    ctx.strokeText(text, o.x, o.y - k * cell * 0.9); ctx.fillStyle = color; ctx.fillText(text, o.x, o.y - k * cell * 0.9);
    ctx.restore();
  } });
}
/** Dışa saçılan küçük yıldız kıvılcımları. */
function fxStars(r, c, color, n) {
  const o = center(r, c);
  for (let i = 0; i < n; i++) {
    const ang = (i / n) * Math.PI * 2, sp = cell * (2 + Math.random() * 1.5);
    fxAdd({ x: o.x, y: o.y, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp, life: 0.55, draw(ctx, p, k, dt) {
      p.x += p.vx * dt * (1 - k); p.y += p.vy * dt * (1 - k);
      ctx.save(); ctx.globalAlpha = 1 - k; ctx.fillStyle = color; ctx.translate(p.x, p.y); ctx.rotate(k * 4);
      const s2 = cell * 0.11 * (1 - k * 0.5); ctx.fillRect(-s2, -s2 / 3, s2 * 2, s2 * 0.66); ctx.fillRect(-s2 / 3, -s2, s2 * 0.66, s2 * 2); ctx.restore();
    } });
  }
}
/** Gölge'nin pençesi: üç çapraz beyaz çizgi. */
function fxSlash(r, c) {
  const o = center(r, c);
  fxAdd({ life: 0.4, draw(ctx, p, k) {
    ctx.save(); ctx.globalAlpha = 1 - k; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.shadowColor = '#7dff9a'; ctx.shadowBlur = 10;
    const len = cell * 0.5 * Math.min(1, k * 4);
    for (let i = -1; i <= 1; i++) { ctx.beginPath(); ctx.moveTo(o.x - len + i * cell * 0.2, o.y - len); ctx.lineTo(o.x + len + i * cell * 0.2, o.y + len); ctx.stroke(); }
    ctx.restore();
  } });
}
/** Yumak: merkezden çapraza yuvarlanan yün yumağı ve arkasında bıraktığı ip. */
function fxYarn(r, c, dy, dx, steps, perStep) {
  const o = center(r, c), sz = Math.max(3, Math.round(cell * 0.11));
  fxAdd({ life: steps * perStep + 0.25, draw(ctx, p, k) {
    const d = Math.min(steps, (p.t / perStep)), x = o.x + dx * d * cell, y = o.y + dy * d * cell;
    ctx.save(); ctx.globalAlpha = p.t > steps * perStep ? 1 - (p.t - steps * perStep) / 0.25 : 1;
    ctx.strokeStyle = '#ff7ac8'; ctx.lineWidth = sz; ctx.setLineDash([sz * 2, sz]);
    ctx.beginPath(); ctx.moveTo(o.x, o.y); ctx.lineTo(x, y); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = '#2a1a5e'; ctx.fillRect(Math.round(x - sz * 2.5), Math.round(y - sz * 2.5), sz * 5, sz * 5);
    ctx.fillStyle = '#ff7ac8'; ctx.fillRect(Math.round(x - sz * 1.5), Math.round(y - sz * 1.5), sz * 3, sz * 3);
    ctx.fillStyle = '#ffc4e6'; ctx.fillRect(Math.round(x - sz * 1.5), Math.round(y - sz * 1.5), sz, sz);
    ctx.restore();
  } });
}

/** Kedi vuruşu: balon iri piksellere dağılır. */
function fxPixels(r, c, color) {
  const o = center(r, c), sz = Math.max(3, Math.round(cell * 0.12));
  for (let i = 0; i < 16; i++) {
    const ang = Math.random() * Math.PI * 2, sp = cell * (1.5 + Math.random() * 3.5);
    fxAdd({ x: o.x + (Math.random() - 0.5) * cell * 0.5, y: o.y + (Math.random() - 0.5) * cell * 0.5, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp - cell * 1.5, color: i % 4 === 0 ? '#ffffff' : color, life: 0.45 + Math.random() * 0.3, draw(ctx, p, k, dt) {
      p.vy += 700 * dt; p.x += p.vx * dt; p.y += p.vy * dt;
      ctx.globalAlpha = k < 0.6 ? 1 : 0.5;
      ctx.fillStyle = p.color;
      ctx.fillRect(Math.round(p.x / sz) * sz, Math.round(p.y / sz) * sz, sz, sz);
      ctx.globalAlpha = 1;
    } });
  }
}

// ------------------------------------------------------------------ tahta
function tileClass(t) {
  if (t.kind === 'b') return 'inner b c' + t.color + (t.charged ? ' charged' : '');
  if (t.kind === 'crate' || t.kind === 'ash' || t.kind === 'lava' || t.kind === 'ember' || t.kind === 'kitten') return 'inner ' + t.kind;
  if (t.kind === 'ice') return 'inner ice' + (t.hp === 1 ? ' cracked' : '');
  if (t.kind === 'void') return 'inner';
  return 'inner sp ' + t.kind;
}
function makeEl(t) {
  const el = document.createElement('div');
  el.className = 'tile now';
  const inner = document.createElement('div');
  inner.className = tileClass(t);
  if (t.kind === 'ember') inner.dataset.fuse = t.fuse;
  if (t.kind === 'kitten') inner.style.backgroundImage = catBg('yavru', false);
  if (t.lock) el.classList.add('locked');
  if (t.kind === 'void') el.classList.add('void');
  el.appendChild(inner);
  board.appendChild(el);
  els.set(t.id, el);
  return el;
}
function place(el, r, c) { el._r = r; el._c = c; el.style.transform = 'translate(' + c * cell + 'px,' + r * cell + 'px)'; }
function elAt(r, c) { const t = game.grid[r][c]; return t ? els.get(t.id) : null; }
function flash(el, cls, ms) { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); setTimeout(() => el.classList.remove(cls), ms); }

/** Bir taşı yerçekimiyle yeni hücresine düşürür; süreyi (ms) döndürür. */
function fall(el, r, c, delay) {
  const dist = Math.max(0, r - el._r);
  const dur = dist ? Math.min(560, 170 + dist * 55) : 180;
  el.classList.remove('now');
  const from = el._r;
  // yol boşluk (şekil dışı) hücreden geçiyorsa: balon orada görünmez, kenardan süzülüp çıkar
  const open = y => { const yy = Math.max(0, Math.min(ROWS - 1, Math.round(y))); return !isVoid(game.grid[yy][c]); };
  let gap = false;
  for (let y = Math.floor(from); y <= r; y++) if (!open(y)) { gap = true; break; }
  if (dist && gap && el.animate) {
    for (const a of el.getAnimations()) a.cancel();
    el.style.transitionDuration = '0ms';
    el.style.transitionDelay = '0ms';
    const frames = [];
    const steps = Math.ceil(r - from);
    for (let i = 0; i <= steps; i++) {
      const y = Math.min(r, from + i);
      frames.push({ offset: (y - from) / (r - from), transform: 'translate(' + c * cell + 'px,' + y * cell + 'px)', opacity: open(y) ? 1 : 0 });
    }
    if (frames[frames.length - 1].offset < 1) frames.push({ offset: 1, transform: 'translate(' + c * cell + 'px,' + r * cell + 'px)', opacity: 1 });
    frames[frames.length - 1].opacity = 1;
    place(el, r, c);
    el.animate(frames, { duration: dur, delay: delay || 0, easing: 'cubic-bezier(0.45, 0, 0.85, 0.65)', fill: 'backwards' });
    setTimeout(() => flash(el, 'land', 260), dur + (delay || 0) - 20);
    return dur + (delay || 0);
  }
  el.style.transitionDuration = dur + 'ms';
  el.style.transitionTimingFunction = dist ? 'cubic-bezier(0.45, 0, 0.85, 0.65)' : '';
  el.style.transitionDelay = (delay || 0) + 'ms';
  place(el, r, c);
  if (dist) setTimeout(() => flash(el, 'land', 260), dur + (delay || 0) - 20);
  return dur + (delay || 0);
}
function resetMotion(el) { el.style.transitionDuration = ''; el.style.transitionTimingFunction = ''; el.style.transitionDelay = ''; }

function layoutNow() {
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
    const t = game.grid[r][c];
    if (!t) continue;
    const el = els.get(t.id) || makeEl(t);
    el.classList.add('now');
    place(el, r, c);
  }
  void board.offsetWidth;
  els.forEach(el => el.classList.remove('now'));
}
/** Tahtanın zemini: yalnızca oynanan hücreler çizilir, kenarlarına çizgi çekilir. */
function drawBoardBg() {
  const layer = $('#bgLayer');
  if (!layer || !game) return;
  const live = (r, c) => inB(r, c) && !isVoid(game.grid[r][c]);
  let html = '';
  const ink = 'var(--ink)', w = 3;
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
    if (!live(r, c)) continue;
    const sh = [];
    if (!live(r - 1, c)) sh.push('inset 0 ' + w + 'px 0 ' + ink);
    if (!live(r + 1, c)) sh.push('inset 0 -' + w + 'px 0 ' + ink);
    if (!live(r, c - 1)) sh.push('inset ' + w + 'px 0 0 ' + ink);
    if (!live(r, c + 1)) sh.push('inset -' + w + 'px 0 0 ' + ink);
    const rad = [!live(r - 1, c) && !live(r, c - 1), !live(r - 1, c) && !live(r, c + 1), !live(r + 1, c) && !live(r, c + 1), !live(r + 1, c) && !live(r, c - 1)].map(x => (x ? '12px' : '0')).join(' ');
    html += '<div class="bgc' + ((r + c) % 2 ? ' alt' : '') + '" style="transform:translate(' + c * cell + 'px,' + r * cell + 'px);box-shadow:' + (sh.join(',') || 'none') + ';border-radius:' + rad + '"></div>';
  }
  layer.innerHTML = html;
}
function measure() {
  const box = $('#boardWrap').getBoundingClientRect();
  const sb = $('#scorebar'), st = $('#strip');
  const cb = $('#catbar');
  const used = st.getBoundingClientRect().height + (sb.hidden ? 0 : sb.getBoundingClientRect().height) + (cb.hidden ? 0 : Math.max(52, cb.getBoundingClientRect().height) + 4) + 6 * 3 + 4;
  cell = Math.max(24, Math.floor(Math.min(box.width / COLS, (box.height - used) / ROWS, 110)));
  board.style.width = cell * COLS + 'px';
  board.style.height = cell * ROWS + 'px';
  board.style.setProperty('--cell', cell + 'px');
  fxResize();
  drawBoardBg();
}
function resize() { if (!game) return; measure(); if (!busy) layoutNow(); }

const fmt = n => Math.round(n).toLocaleString('tr');
/** Puan barı: puan arttıkça dolar, eşikleri geçen yıldızlar yanar. */
function renderScore(animate) {
  const t = game && game.level.stars;
  const bar = $('#scorebar');
  bar.hidden = !t || !!game.boss;
  $('#scoreNum').textContent = fmt(shownScore);
  if (bar.hidden) return;
  const max = t[2];
  $('#sFill').style.width = Math.min(100, shownScore / max * 100).toFixed(1) + '%';
  bar.querySelectorAll('.sstar').forEach((st, k) => {
    st.style.left = (t[k] / max * 100).toFixed(1) + '%';
    const on = shownScore >= t[k];
    st.classList.toggle('on', on);
    if (on && k >= litStars && animate) {
      flash(st, 'pop', 600);
      beep([784, 988, 1175][k], 0.3, 'triangle', 0.13, 1.3);
      if (k > 0) say(k === 2 ? 'Üçüncü yıldız! Süpersin' : 'İkinci yıldız!', true);
    }
  });
  litStars = t.filter(v => shownScore >= v).length;
}
/** Puanı ekrana ekler: sayı akarak artar, bar dolar. */
function addScore(pts, r, c, big) {
  if (!pts) return;
  const from = shownScore;
  shownScore += pts;
  const to = shownScore, t0 = performance.now(), dur = reduced ? 1 : 380;
  (function tick(now) {
    const k = Math.min(1, (now - t0) / dur);
    $('#scoreNum').textContent = fmt(from + (to - from) * k);
    if (k < 1) requestAnimationFrame(tick);
  })(t0);
  renderScore(true);
  $('#scoreNum').textContent = fmt(from);
  flash($('#scoreNum'), 'bump', 320);
  if (r !== undefined) fxText(r, c, '+' + fmt(pts), big ? '#ffcf3f' : '#ffffff', cell * (big ? 0.62 : 0.46), 0.95);
}
function renderHud(lefts) {
  $('#moves').textContent = game.moves;
  $('#movesBox').classList.toggle('low', game.moves <= 3 && !game.won);
  const box = $('#goals');
  const now = game.goals.map((g, i) => (lefts ? lefts[i] : g.left));
  $('#comboNow').textContent = 'x' + playBest;
  $('#comboBest').textContent = 'rekor x' + save.combo[levelIndex];
  if (game.boss) {
    const b = game.boss, hp = now[0];
    $('#hpFill').style.width = (hp / b.max * 100).toFixed(1) + '%';
    $('#hpText').textContent = hp + ' / ' + b.max;
    $('#hpBar').setAttribute('aria-label', b.name + ' canı: ' + hp + ' / ' + b.max);
    $('#bossTimer').textContent = b.timer;
    $('#doomie').classList.toggle('rage', b.rage);
    $('#doomie').classList.toggle('dead', hp <= 0);
    lastGoals = now;
    return;
  }
  box.innerHTML = '';
  game.goals.forEach((goal, i) => {
    const left = now[i];
    const d = document.createElement('div');
    d.className = 'goal' + (left <= 0 ? ' ok' : '') + (lastGoals[i] !== undefined && lastGoals[i] !== left ? ' bump' : '');
    const what = goal.type === 'color' ? COLOR_NAMES[goal.color] + ' balon' : goalName(goal);
    d.setAttribute('aria-label', what + ': ' + (left <= 0 ? 'tamam' : left + ' kaldı'));
    d.innerHTML = '<span class="mini" style="--cell:28px">' + goalIcon(goal) + '</span>' + (left <= 0 ? '✓' : left);
    box.appendChild(d);
  });
  lastGoals = now;
}

async function startLevel(i, hard, testLv, setup) {
  if (!setup && tutor) endTutorialState();
  levelIndex = i; hardMode = !!hard; testMode = !!testLv && !setup;
  game = createGame(testLv || (hard ? hardOf(LEVELS[i]) : LEVELS[i]));
  if (setup) setup(game);
  if (!setup && !testMode) trackLevelStart(i, hardMode);
  els.forEach(el => el.remove());
  els.clear();
  fx.items = [];
  busy = true; selected = null; drag = null; lastGoals = []; finaleInfo = null; playBest = 0;
  aim = null; lowWarned = -1; demo = null; shownScore = 0; litStars = 0; skipFinale = false; extraBuys = 0;
  $('#finalSum').hidden = true; $('#skipBtn').hidden = true;
  renderCatBar();
  houseFace(0);
  document.body.classList.toggle('doom', !!hard);
  const hasBoss = !!game.boss;
  $('#goals').hidden = hasBoss;
  $('#goals').style.display = hasBoss ? 'none' : '';
  $('#boss').hidden = !hasBoss;
  if (hasBoss) {
    const b = game.boss;
    $('#bossName').textContent = b.name;
    $('#doomie').style.setProperty('--body', b.doom ? ELEMENTS[b.element].body : b.body);
    $('#doomie').className = 'doomie' + (b.doom ? '' : ' royal trick-' + b.trick);
    $('#bossInfo').innerHTML = 'Zayıf <i style="background:' + COLOR_HEX[b.weak] + '"></i> · Dayanıklı <i style="background:' + COLOR_HEX[b.resist] + '"></i>' + (b.doom ? '' : ' · ' + BOSS_TRICKS[b.trick].name);
  }
  $('#stName').textContent = tutor ? '🎓 Misket\'in Okulu' : testMode ? 'Editör denemesi' : LEVELS[i].glyph + ' ' + LEVELS[i].name;
  const bossStop = !hard && !testMode && !!LEVELS[i].bossStop;
  $('#stNo').textContent = testMode ? 'Editör denemesi' : hard ? 'Doomies modu' : bossStop ? 'Boss savaşı' : '';
  $('#stNo').hidden = !testMode && !hard && !bossStop;
  $('#stNo').classList.toggle('hard', !!hard || bossStop);
  $('#end').classList.remove('on');
  $('#level').classList.remove('on');
  $('#strip').classList.remove('on');
  show('game');
  renderHud();
  renderScore(false);
  measure();
  // açılış: balonlar sütun sütun yukarıdan düşer
  let longest = 0;
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
    const t = game.grid[r][c], el = makeEl(t);
    place(el, r - ROWS - 1, c);
    el._r = r - ROWS - 1;
  }
  void board.offsetWidth;
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
    const el = elAt(r, c);
    el._r = r - 5;
    longest = Math.max(longest, fall(el, r, c, c * 45 + (ROWS - 1 - r) * 22));
  }
  beep(300, 0.4, 'sine', 0.06, 2.2);
  await wait(longest + 240);
  els.forEach(resetMotion);
  if (tutor) { busy = false; tutShow(); return; }
  await teachNew();
  busy = false;
  if (hard) say(game.boss.name + ': ' + COLOR_NAMES[game.boss.weak].toLowerCase() + ' balonlar 2 kat vurur');
  else if (game.boss) say(game.boss.title + ' ' + game.boss.name + ' ' + BOSS_TRICKS[game.boss.trick].info + '! ' + COLOR_NAMES[game.boss.weak] + ' balonlar 2 kat vurur', true, null, true);
  else if (i === 0 && save.stars[0] === 0) say('Selam, ben Misket! Bir balonu kaydır, 3 tane yan yana getir');
  else if (newTip()) { /* yeni engel ya da hedef ilk kez görülüyor: Misket anlattı */ }
  else if (LEVELS[i].crateRows && save.stars[i] === 0) say('Sandıkları kırmak için yanlarında eşleşme yap');
  else say('Hadi başlayalım, sana güveniyorum', false);
  armHint();
  if (!hard && !testMode) startDemo(i);
}

// ---- ipucu: bir süre hamle yapılmazsa geçerli bir hamleyi gösterir
function clearHint() {
  clearTimeout(hintTimer);
  board.querySelectorAll('.hint').forEach(el => el.classList.remove('hint'));
}
function armHint() {
  clearHint();
  if (tutor) { tutShow(); return; }
  hintTimer = setTimeout(() => {
    if (!game || busy || game.won || game.lost) return;
    const m = listMoves(game, true)[0];
    if (!m) return;
    const [a, b] = m, ea = elAt(a[0], a[1]), eb = elAt(b[0], b[1]);
    if (!ea || !eb) return;
    ea.style.setProperty('--hx', (b[1] - a[1]) * 16 + '%'); ea.style.setProperty('--hy', (b[0] - a[0]) * 16 + '%');
    eb.style.setProperty('--hx', (a[1] - b[1]) * 16 + '%'); eb.style.setProperty('--hy', (a[0] - b[0]) * 16 + '%');
    ea.classList.add('hint'); eb.classList.add('hint');
    say('Bak, şurada bir hamle var');
  }, 7000);
}
function setSelected(rc) {
  board.querySelectorAll('.sel').forEach(el => el.classList.remove('sel'));
  selected = rc;
  if (rc) { const el = elAt(rc[0], rc[1]); if (el) el.classList.add('sel'); }
}

// ---- girdi: kaydır, ya da önce bir balona sonra komşusuna dokun
function cellFrom(ev) {
  const rect = board.getBoundingClientRect();
  return [Math.floor((ev.clientY - rect.top) / cell), Math.floor((ev.clientX - rect.left) / cell)];
}
function onDown(ev) {
  if (!game || busy) return;
  const [r, c] = cellFrom(ev);
  if (!inB(r, c)) return;
  clearHint();
  if (aim) { if (!demo || isB(game.grid[r][c])) runCat(aim, r, c); return; }
  if (demo) return;                       // gösteri sırasında yalnızca kedi düğmesi ve balon seçimi
  drag = { r, c, x: ev.clientX, y: ev.clientY };
  try { board.setPointerCapture(ev.pointerId); } catch (e) { /* yok say */ }
}
function onMove(ev) {
  if (!drag || busy) return;
  const dx = ev.clientX - drag.x, dy = ev.clientY - drag.y;
  if (Math.max(Math.abs(dx), Math.abs(dy)) < cell * 0.32) return;
  const to = Math.abs(dx) > Math.abs(dy) ? [drag.r, drag.c + Math.sign(dx)] : [drag.r + Math.sign(dy), drag.c];
  const from = [drag.r, drag.c];
  drag = null;
  setSelected(null);
  if (inB(to[0], to[1])) attempt(from, to); else armHint();
}
function onUp() {
  if (!drag || busy) { drag = null; return; }
  const here = [drag.r, drag.c];
  drag = null;
  const t = game.grid[here[0]][here[1]];
  if (selected && Math.abs(selected[0] - here[0]) + Math.abs(selected[1] - here[1]) === 1) {
    const from = selected;
    setSelected(null);
    attempt(from, here);
  } else if (isSpecial(t) && selected && selected[0] === here[0] && selected[1] === here[1]) {
    setSelected(null);
    attempt(here, null);            // seçili özel taşa ikinci dokunuş: patlat
  } else if (canSwap(t)) {
    setSelected(here);
    beep(700, 0.04, 'sine', 0.05);
    armHint();
  }
}

async function attempt(a, b) {
  if (tutor && !tutAllows(a, b)) {
    const el = elAt(a[0], a[1]);
    if (el) flash(el, 'nope', 260);
    beep(150, 0.1, 'square', 0.05);
    tutShow();
    return;
  }
  const elA = elAt(a[0], a[1]), elB = b ? elAt(b[0], b[1]) : null;
  const res = move(game, a, b);
  if (!res) { armHint(); return; }
  busy = true;
  if (b && elA && elB) {
    elA.classList.add('lift');
    place(elA, b[0], b[1]); place(elB, a[0], a[1]);
    beep(520, 0.07, 'sine', 0.06, 1.4);
    await wait(190);
    elA.classList.remove('lift');
  }
  if (res.cross === 'giant' && elA && elB) {
    // iki bomba birleşir, gökten dev bir kedi iner ve pati vurur
    elB.classList.add('merge'); place(elB, b[0], b[1]);
    for (const [id, el] of els) if (el === elB) els.delete(id);
    await wait(200);
    elB.remove();
    flash(elA, 'born', 440);
    const looks = Object.keys(CATS);
    const giant = document.createElement('div');
    giant.className = 'giant-cat';
    giant.innerHTML = '<span class="pix" style="background-image:' + catBg(looks[rnd(looks.length)], true) + '"></span>';
    const gx = (b[1] - 1.5) * cell, gy = (b[0] - 2.6) * cell;
    giant.style.transform = 'translate(' + gx + 'px,' + (-5 * cell) + 'px)';
    board.appendChild(giant);
    beep(1200, 0.6, 'sine', 0.06, 0.25);
    fxText(b[0] - 1.2, b[1], 'DEV KEDİ!', '#ffe94d', cell * 0.6, 1.1);
    void giant.offsetWidth;
    giant.classList.add('drop');
    giant.style.transform = 'translate(' + gx + 'px,' + gy + 'px)';
    await wait(560);
    // pati darbesi
    beep(70, 0.6, 'sawtooth', 0.22, 0.4); setTimeout(() => meow(), 80); buzz(120);
    if (!reduced) flash($('#game'), 'shake', 470);
    fxRing(b[0], b[1], '#ffffff', cell * 3.4, 0.6, 12); fxRing(b[0], b[1], '#ffcf3f', cell * 4.2, 0.8, 8);
    fxDebris(b[0], b[1]); fxStars(b[0], b[1], '#ffe94d', 18);
    giant.classList.add('stomp');
    setTimeout(() => { giant.classList.add('leave'); setTimeout(() => giant.remove(), 450); }, 520);
  } else if (res.cross && elA && elB) {
    // iki özel taş birleşir: ikincisi birincinin içine kayar, tek bir birleşik taş doğar
    elB.classList.add('merge'); place(elB, b[0], b[1]);
    for (const [id, el] of els) if (el === elB) els.delete(id);
    await wait(200);
    elB.remove();
    const kind = res.crossKind || 'rocketX';
    elA.firstChild.className = tileClass({ kind, color: -1 });
    flash(elA, 'born', 440);
    const m = b;
    fxRing(m[0], m[1], '#ffe94d', cell * 1.6, 0.5, 8); fxStars(m[0], m[1], '#ffe94d', 12);
    fxText(m[0] - 0.6, m[1], { rain: 'BOMBA YAĞMURU!', band: 'YILDIRIM BOMBASI!' }[res.cross] || 'ARTI YILDIRIM!', '#ffe94d', cell * 0.55, 0.9);
    beep(988, 0.12, 'square', 0.08, 1.3);
    await wait(260);
  }
  if (res.invalid) {
    beep(150, 0.1, 'square', 0.05);
    place(elA, a[0], a[1]); place(elB, b[0], b[1]);
    flash(elA, 'nope', 260); flash(elB, 'nope', 260);
    await wait(230);
    busy = false;
    armHint();
    return;
  }
  $('#moves').textContent = game.moves;
  let combo = 0;
  for (const step of res.steps) {
    combo++;
    if (combo >= 2) { $('#comboNow').textContent = 'x' + combo; flash($('#combo'), 'bump', 320); fxText(ROWS / 2 - 0.5, COLS / 2 - 0.5, 'x' + combo, '#ffcf3f', cell * (0.9 + Math.min(combo, 6) * 0.22), 0.9); }
    await playStep(step, combo);
  }
  if (combo >= 2 && !tutor) {
    // kombo: bu oyunun en iyisi ve durağın rekoru
    playBest = Math.max(playBest, combo);
    const record = !testMode && !tutor && combo > save.combo[levelIndex];
    if (record) { save.combo[levelIndex] = combo; storeSave(); }
    say(record ? 'Yeni rekor! ' + combo + ' kombo' : ['', '', 'Aferin!', 'Harikasın!', 'Süpersin!', 'Efsanesin!'][Math.min(combo, 5)] + ' ' + combo + ' kombo · rekor x' + save.combo[levelIndex], true);
    if (record) beep(1047, 0.3, 'triangle', 0.14, 1.5);
  }
  $('#comboNow').textContent = 'x' + playBest;
  $('#comboBest').textContent = 'rekor x' + save.combo[levelIndex];
  if (res.gift) await playGift(res.gift, combo);
  if (res.boss) await playBoss(res.boss);
  await settle(res, combo);
}

/** Hamle ya da kedi sonrası: karıştırma, final şovu, bölüm sonu. */
/** Uzun zincir hediyesi: bir balon parlayıp özel taşa dönüşür. */
async function playGift(gift, combo) {
  const old = els.get(gift.old.id);
  if (old) { els.delete(gift.old.id); old.classList.add('pop'); setTimeout(() => old.remove(), 230); }
  const el = makeEl(gift.tile);
  place(el, gift.r, gift.c);
  el.classList.remove('now');
  flash(el, 'born', 440);
  fxRing(gift.r, gift.c, '#ffcf3f', cell * 1.6, 0.7, 7); fxStars(gift.r, gift.c, '#ffe94d', 14);
  beep(988, 0.3, 'triangle', 0.12, 1.4);
  const name = { rocketH: 'yıldırım', rocketV: 'yıldırım', rocketX: 'artı yıldırım', giant: 'dev kedi', bomb: 'bomba', rainbow: 'gökkuşağı' }[gift.tile.kind];
  say(combo + ' kombo hediyesi: ' + name + '!', true);
  await wait(500);
}

async function settle(res, combo) {
  if (res.shuffled) {
    for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
      const t = game.grid[r][c], el = t && els.get(t.id);
      if (el) { el.firstChild.className = tileClass(t); flash(el, 'born', 440); }
    }
    say('Hamle kalmadı, balonlar karıştırıldı');
    await wait(380);
  }
  renderHud();
  if (game.won) {
    // final şovu: kullanılmamış özel taşlar patlar, kalan hamleler puana döner; "Geç" ile atlanabilir
    const movesLeft = game.moves, before = shownScore;
    const fin = finale(game);
    finaleInfo = fin;
    const showy = fin.steps.length || movesLeft > 0;
    if (showy) { skipFinale = false; $('#skipBtn').hidden = false; }
    if (fin.steps.length) {
      say('Final şovu! Özel taşlar patlıyor', true, null, true);   // final boyunca yazı ekranda kalır
      await wait(500);
      let n = combo;
      for (const step of fin.steps) { if (skipFinale) break; n++; await playStep(step, n); }
      if (!skipFinale) await wait(250);
    }
    if (movesLeft > 0 && !skipFinale) {
      say('Kalan hamleler puana dönüşüyor', true, null, true);
      const gap = Math.max(60, Math.min(160, 1800 / movesLeft));
      for (let m = movesLeft - 1; m >= 0 && !skipFinale; m--) {
        $('#moves').textContent = m;
        const r = rnd(ROWS), c = rnd(COLS);
        fxStars(r, c, '#ffe94d', 6);
        addScore(SCORE.finaleMove, r, c, true);
        beep(660 + (movesLeft - m) * 25, 0.07, 'square', 0.05, 1.2);
        await wait(gap);
      }
      if (!skipFinale) await wait(300);
    }
    $('#skipBtn').hidden = true;
    if (skipFinale) {
      // atlandı: tahtayı son hâline getir, kazanılanları tek kartta göster
      els.forEach(el => el.remove()); els.clear(); fx.items = [];
      layoutNow();
      $('#moves').textContent = 0;
      const specialPts = fin.steps.reduce((a, st) => a + st.score, 0) + fin.fired * SCORE.finaleSpecial;
      const box = $('#finalSum');
      box.innerHTML = '<b>Final bonusu</b>' +
        (fin.fired ? '<div><span>' + fin.fired + ' özel taş</span><span>+' + fmt(specialPts) + '</span></div>' : '') +
        (movesLeft ? '<div><span>' + movesLeft + ' kalan hamle</span><span>+' + fmt(movesLeft * SCORE.finaleMove) + '</span></div>' : '') +
        '<div class="total"><span>Toplam puan</span><span>' + fmt(game.score) + '</span></div>';
      box.hidden = false;
      shownScore = game.score;
      renderScore(true);
      beep(988, 0.3, 'triangle', 0.12, 1.3);
      await new Promise(res => setTimeout(res, 1700));
      box.hidden = true;
    } else {
      if (fin.fired) addScore(fin.fired * SCORE.finaleSpecial, ROWS / 2, COLS / 2 - 0.5, true);
      shownScore = game.score;
      renderScore(true);
    }
  }
  if (tutor) { busy = false; tutAfter(); return; }
  if (!game.won && !game.lost) await teachNew();
  busy = false;
  if (game.won || game.lost) { finish(); return; }
  armHint();
  // hamle azalınca kedi üzülür ve yardım önerir
  if (game.moves !== lowWarned && (game.moves === 5 || game.moves === 2)) {
    lowWarned = game.moves;
    const haveCat = Object.keys(CATS).some(k => catOpen(k) && save.cats[k] > 0);
    const line = game.moves === 5 ? 'Az hamle kaldı, dikkatli oyna' : haveCat ? 'Son 2 hamle! Aşağıdaki kedilerden yardım iste' : 'Son 2 hamle… hadi, yaparsın';
    setTimeout(() => { if (game && !busy && !game.won && !game.lost) say(line, false, 'sad'); }, combo >= 2 ? 1500 : 0);
  }
}

// ---- kediler: alttaki çubuktan seçilir, bir balona dokununca çalışır
function renderCatBar() {
  const bar = $('#catbar');
  bar.hidden = !Object.keys(CATS).some(catOpen);
  bar.innerHTML = '';
  for (const key in CATS) {
    if (!catOpen(key)) continue;
    const isDemo = demo && demo.key === key;
    const btn = document.createElement('button');
    btn.className = 'catbtn' + (save.cats[key] <= 0 && !isDemo ? ' empty' : '') + (aim === key ? ' aim' : '') + (isDemo && !aim ? ' pulse' : '');
    btn.disabled = !!demo && !isDemo;
    btn.setAttribute('aria-label', CATS[key].name + ', ' + save.cats[key] + ' adet. ' + CATS[key].info);
    btn.innerHTML = '<span class="pix" style="background-image:' + catBg(key, aim === key) + '"></span><em>' + (isDemo ? '★' : save.cats[key]) + '</em>';
    btn.addEventListener('click', () => {
      if (!game || busy) return;
      if (save.cats[key] <= 0 && !isDemo) { say(CATS[key].name + ' kalmadı. Elmasla yenisini alabilirsin', false, 'sad'); openShop(); return; }
      if (!CATS[key].target) { aim = null; runCat(key, -1, -1); return; }
      if (isDemo) {
        if (aim) return;
        aim = key;
        meow();
        const [r, c] = demo.cell, el = elAt(r, c);
        if (el) el.classList.add('pick');
        say('Şimdi parlayan balona dokun', false, null, true);
      } else {
        aim = aim === key ? null : key;
        if (aim) { meow(); say(CATS[key].name + ' hazır. ' + CATS[key].how); }
      }
      setSelected(null);
      renderCatBar();
    });
    bar.appendChild(btn);
  }
}

/** Sıradaki gösteri: bu durakta ilk kez tanıtılacak kedi varsa oyuncuya uygulamalı denetir. */
function startDemo(i) {
  let key = null;
  for (const k in CATS) if (!save.demo[k] && CATS[k].demoAt <= i) { key = k; break; }
  if (!key) return;
  clearHint();
  // gösteri için uygun bir balon: tahtanın ortasına en yakın balon
  let cellPick = null, best = 99;
  const midR = (ROWS - (game.level.crateRows || 0)) / 2 - 0.5;
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
    const d = Math.abs(r - midR) + Math.abs(c - 3);
    if (isB(game.grid[r][c]) && d < best) { best = d; cellPick = [r, c]; }
  }
  giveCat(key);
  demo = { key, cell: cellPick };
  renderCatBar();
  say('Yeni dostun ' + CATS[key].name + '! Parlayan kediye bas, deneme bedava', false, null, true);
  meow();
}

/** Kedinin adı ve resmi tahtanın ortasından şerit hâlinde geçer. */
async function cutIn(kind) {
  const band = document.createElement('div');
  band.className = 'cutin';
  band.innerHTML = '<span class="pix" style="background-image:' + catBg(kind, true) + '"></span><b>' + CATS[kind].name.toLocaleUpperCase('tr') + '!<small>' + CATS[kind].title + '</small></b>';
  board.appendChild(band);
  beep(523, 0.12, 'square', 0.08, 1); setTimeout(() => beep(784, 0.25, 'square', 0.08, 1.2), 120);
  await wait(950);
  band.remove();
}

/** Karartma yalnızca tahtanın oynanan hücrelerini kaplar (şekilli tahtalarda boş köşeler açık kalır). */
function shapeShade(el) {
  let any = false;
  for (let r = 0; r < ROWS && !any; r++) for (let c = 0; c < COLS; c++) if (isVoid(game.grid[r][c])) { any = true; break; }
  if (!any) return;
  el.classList.add('cells');
  let h = '';
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
    if (isVoid(game.grid[r][c])) continue;
    h += '<i style="left:' + c * cell + 'px;top:' + r * cell + 'px"></i>';
  }
  el.insertAdjacentHTML('afterbegin', h);
}

async function runCat(kind, r, c) {
  const isDemo = !!demo && demo.key === kind;
  const res = useCat(game, kind, r, c);
  if (!res) { say('Kedi yalnızca balona gider: bir balona dokun'); renderCatBar(); return; }
  if (c < 0) { c = 3; r = 4; }
  busy = true; aim = null;
  board.querySelectorAll('.pick').forEach(el => el.classList.remove('pick'));
  if (isDemo) { save.demo[kind] = true; demo = null; } else save.cats[kind]--;
  track('kedi_kullandi', { kedi: kind, ilk_deneme: isDemo ? 'evet' : 'hayir', durak: levelIndex + 1, kalan_hamle: game ? game.moves | 0 : 0 });
  storeSave();
  renderCatBar();
  setSelected(null);
  clearHint();
  $('#strip').classList.remove('on');
  await cutIn(kind);

  const cat = document.createElement('div');
  cat.className = 'cat-run';
  cat.innerHTML = '<span class="pix"></span>';
  const face = wave => { cat.firstChild.style.backgroundImage = catBg(kind, wave); };
  face(false);
  const moveTo = (y, x, ms) => { cat.style.transitionDuration = ms + 'ms'; cat.style.transform = 'translate(' + x * cell + 'px,' + (y - 0.3) * cell + 'px)'; };
  const jump = (y, x, ms) => { moveTo(y, x, ms); cat.firstChild.style.animationDuration = ms + 'ms'; flash(cat.firstChild, 'jump', ms); };
  cat.style.transform = 'translate(' + c * cell + 'px,' + ROWS * cell + 'px)';
  board.appendChild(cat);
  void cat.offsetWidth;
  meow();

  const first = res.steps[0];
  const at = new Map();
  if (first) for (const p of first.popped) at.set(p.r * COLS + p.c, p);
  const hit = (y, x) => {
    const p = at.get(y * COLS + x), el = p && els.get(p.tile.id);
    if (!el) return;
    els.delete(p.tile.id);
    el.remove();
    fxPixels(y, x, p.tile.kind === 'b' ? COLOR_HEX[p.tile.color] : p.tile.kind === 'ember' ? '#ff7a1a' : p.tile.kind === 'ash' ? '#b9b4c4' : '#c9a36a');
    fxRing(y, x, '#ffffff', cell * 0.7, 0.3, 3);
  };

  if (kind === 'zipzip') {
    let n = 0;
    for (const [y, x] of res.targets) {
      jump(y, x, 300); await wait(300);
      n++;
      hit(y, x);
      fxText(y - 0.5, x, String(n), '#ffffff', cell * 0.6, 0.7);
      beep(SCALE[Math.min(n, SCALE.length - 1)], 0.14, 'square', 0.07, 0.9);
      await wait(130);
    }
    // son pati darbesi
    const [ly, lx] = res.targets[res.targets.length - 1];
    face(true);
    fxRing(ly, lx, '#ffcf3f', cell * 1.7, 0.5, 8); fxStars(ly, lx, '#ffe94d', 12);
    for (const [y, x] of res.splash || []) hit(y, x);
    beep(200, 0.3, 'sawtooth', 0.12, 0.4); buzz(40);
    if (!reduced) flash(board, 'shake', 340);
    await wait(420);
  } else if (kind === 'yumak') {
    jump(r, c, 320); await wait(340);
    face(true);
    hit(r, c);
    const far = res.targets.reduce((m, q) => Math.max(m, Math.abs(q[0] - r)), 0);
    for (const [dy, dx] of [[-1, -1], [-1, 1], [1, -1], [1, 1]]) fxYarn(r, c, dy, dx, far, 0.11);
    beep(600, 0.12, 'triangle', 0.08, 1.3);
    for (let d = 1; d <= far; d++) {
      await wait(110);
      for (const [y, x] of res.targets) if (Math.abs(y - r) === d) hit(y, x);
      beep(700 + d * 70, 0.07, 'square', 0.05, 0.8);
    }
    await wait(300);
  } else if (kind === 'mirmir') {
    jump(r, c, 320); await wait(340);
    face(true);
    for (let i = 0; i < 3; i++) {
      fxRing(r, c, i % 2 ? '#ffffff' : '#c9a8ff', cell * (1.6 + i * 0.5), 0.8, 7);
      fxText(r - 0.4 + Math.random() * 0.4, c - 0.6 + Math.random() * 1.2, '♥', '#ff7ac8', cell * 0.5, 0.9);
      beep(95 + i * 8, 0.3, 'sawtooth', 0.07, 1.05);
      await wait(260);
    }
    for (const it of res.recolor) {
      const el = els.get(it.tile.id);
      if (el) { el.firstChild.className = tileClass(it.tile); flash(el, 'born', 440); fxStars(it.r, it.c, COLOR_HEX[it.tile.color], 6); }
      beep(800 + Math.random() * 300, 0.06, 'triangle', 0.06, 1.2);
      await wait(110);
    }
    await wait(350);
  } else if (kind === 'golge') {
    const shade = document.createElement('div');
    shade.className = 'shade';
    shapeShade(shade);
    board.appendChild(shade);
    await wait(260);
    for (const [y, x] of res.targets) {
      moveTo(y, x, 70); face(true);
      await wait(90);
      fxSlash(y, x); hit(y, x);
      beep(1500, 0.07, 'sawtooth', 0.07, 0.3); buzz(15);
      await wait(150);
    }
    shade.classList.add('out');
    setTimeout(() => shade.remove(), 300);
    await wait(200);
  } else if (kind === 'komando') {
    // Tosun alttan zıplar, iki taramalıyla tahtayı tarar
    jump(ROWS - 1.2, c, 320); await wait(340);
    face(true);
    cat.classList.add('recoil');
    say('Tosun: Ateş serbest!', true);
    let side = 0;
    for (const [y, x] of res.targets) {
      side = 1 - side;
      const from = [ROWS - 1.4, c + (side ? 0.45 : -0.45)];
      fxZap(from, [y, x], '#ffd23f');
      fxStars(from[0], from[1], '#fff3a6', 3);
      beep(side ? 1400 : 1200, 0.05, 'square', 0.06, 0.4);
      await wait(70);
      hit(y, x);
      fxRing(y, x, '#ffd23f', cell * 0.6, 0.25, 3);
      await wait(45);
    }
    cat.classList.remove('recoil');
    buzz(40);
    await wait(300);
  } else if (kind === 'pasa') {
    // Paşa ortaya gelir, bıyığını burar, sert bakar: baktığı üç yer patlar
    moveTo(ROWS / 2 - 0.5, 3, 700); await wait(720);
    cat.classList.add('glare');
    fxText(ROWS / 2 - 1.4, 3, 'Hmm…', '#ffffff', cell * 0.5, 0.9);
    beep(110, 0.5, 'sawtooth', 0.08, 0.7);
    await wait(550);
    for (const [cy, cx] of res.splash || []) {
      const eye = [ROWS / 2 - 0.85, 3];
      fxZap([eye[0], eye[1] - 0.15], [cy, cx], '#ff3b3b');
      fxZap([eye[0], eye[1] + 0.15], [cy, cx], '#ff7a7a');
      await wait(180);
      fxRing(cy, cx, '#ff3b3b', cell * 2.2, 0.55, 9); fxDebris(cy, cx);
      for (const [y, x] of res.targets) if (Math.abs(y - cy) <= 1 && Math.abs(x - cx) <= 1) hit(y, x);
      beep(80, 0.35, 'sawtooth', 0.16, 0.4); buzz(60);
      if (!reduced) flash(board, 'shake', 340);
      await wait(320);
    }
    cat.classList.remove('glare');
    await wait(200);
  } else if (kind === 'tembel') {
    // Mışıl ağır ağır yürür, yastığına kıvrılır; gece çöker, rüyasında kum saati geri döner,
    // her horlamada bir ay ışığı hamle sayacına uçar
    moveTo(r, c, 900); await wait(950);
    fxText(r - 0.7, c + 0.1, 'Haaav~', '#fff3c4', cell * 0.42, 1.1);
    beep(260, 0.5, 'sine', 0.08, 0.6);
    await wait(520);
    cat.classList.add('sleep');
    const night = document.createElement('div');
    night.className = 'shade night';
    night.innerHTML = '<span class="moon"></span>';
    shapeShade(night);
    board.appendChild(night);
    const dream = document.createElement('div');
    dream.className = 'dream';
    dream.style.transform = 'translate(' + (c + 0.55) * cell + 'px,' + (r - 1.9) * cell + 'px)';
    dream.innerHTML = '<i></i><i></i><b><span class="glass">⏳</span></b>';
    board.appendChild(dream);
    for (let k = 0; k < 6; k++) setTimeout(() => fxStars(Math.random() * ROWS * 0.6, Math.random() * COLS, '#fff3c4', 3), k * 140);
    await wait(500);
    const box = $('#movesBox');
    for (let i = 0; i < 3; i++) {
      fxText(r - 0.5 - i * 0.25, c + 0.45 + i * 0.25, 'Z', '#cfe4ff', cell * (0.4 + i * 0.12), 1.1);
      beep(150 - i * 12, 0.45, 'sine', 0.1, 0.7);
      const from = cat.getBoundingClientRect(), to = box.getBoundingClientRect();
      const orb = document.createElement('div');
      orb.className = 'moon-orb';
      orb.textContent = '+1';
      orb.style.left = (from.left + from.width / 2) + 'px';
      orb.style.top = (from.top + from.height * 0.3) + 'px';
      document.body.appendChild(orb);
      void orb.offsetWidth;
      orb.style.transform = 'translate(' + (to.left + to.width / 2 - from.left - from.width / 2) + 'px,' + (to.top + to.height / 2 - from.top - from.height * 0.3) + 'px) scale(0.6)';
      await wait(620);
      orb.remove();
      $('#moves').textContent = game.moves - 2 + i;
      flash(box, 'bump', 320);
      beep(660 + i * 120, 0.18, 'triangle', 0.09, 1.2);
      await wait(260);
    }
    // sabah: gerinir, uyanır
    night.classList.add('out'); dream.classList.add('out');
    setTimeout(() => { night.remove(); dream.remove(); }, 320);
    cat.classList.remove('sleep');
    face(true);
    jump(r, c, 360);
    fxText(r - 0.8, c, 'Mırr!', '#ffe94d', cell * 0.5, 0.8);
    beep(523, 0.1, 'square', 0.07, 1); setTimeout(() => beep(784, 0.18, 'square', 0.07, 1.2), 110);
    $('#movesBox').classList.toggle('low', game.moves <= 3);
    await wait(450);
  }
  moveTo(ROWS + 0.6, c, 260);
  setTimeout(() => cat.remove(), 320);
  let n = 0;
  for (const step of res.steps) await playStep(step, ++n);
  if (isDemo) say(CATS[kind].after + ' +1 hediye!');
  else if (kind === 'tembel') say('Mışıl zamanı geri sardı: +3 hamle', true);
  await settle(res, isDemo ? 0 : n);
}

/** Bir zincir adımını canlandırır: özel taş efekti, patlama, yeni taşlar, düşüş. */
async function playStep(step, combo) {
  // 1) özel taşlar
  let origin = null;
  for (const bl of step.blasts) {
    origin = origin || bl;
    if (bl.kind === 'rocketH') fxLightning(bl.r, bl.c, true);
    else if (bl.kind === 'rocketV') fxLightning(bl.r, bl.c, false);
    else if (bl.kind === 'giant') { for (const [y, x] of [[bl.r, bl.c]]) { fxLightning(y, x, true); fxLightning(y, x, false); } fxDebris(bl.r, bl.c); }
    else if (bl.kind === 'band3H' || bl.kind === 'band3V') {
      const hz = bl.kind === 'band3H';
      for (let d = -1; d <= 1; d++) setTimeout(() => fxLightning(hz ? bl.r + d : bl.r, hz ? bl.c : bl.c + d, hz), (d + 1) * 70);
      fxRing(bl.r, bl.c, '#ffcf3f', cell * 3, 0.7, 12); fxDebris(bl.r, bl.c);
      if (!reduced) flash($('#game'), 'shake', 470);
    }
    else if (bl.kind === 'bombRain') {
      fxFlash('#ffffff', 0.25);
      const hits = step.popped.filter(p => p.tile.kind === 'b' && p.tile.color === bl.color);
      hits.forEach((p, n) => setTimeout(() => { fxZap([bl.r, bl.c], [p.r, p.c], COLOR_HEX[bl.color]); fxRing(p.r, p.c, '#ffcf3f', cell * 1.4, 0.5, 6); }, n * 45));
      if (!reduced) flash($('#game'), 'shake', 470);
    }
    else if (bl.kind === 'charge') {
      fxRing(bl.r, bl.c, '#ffe94d', cell * 1.7, 0.5, 8); fxStars(bl.r, bl.c, '#fff6a8', 10);
      fxText(bl.r - 0.4, bl.c, '⚡', '#ffe94d', cell * 0.6, 0.6);
    }
    else if (bl.kind === 'rocketX') { fxLightning(bl.r, bl.c, true); fxLightning(bl.r, bl.c, false); fxRing(bl.r, bl.c, '#ffe94d', cell * 1.5, 0.45, 8); }
    else if (bl.kind === 'bomb') {
      fxRing(bl.r, bl.c, '#ffcf3f', cell * 3, 0.7, 12); fxRing(bl.r, bl.c, '#ffffff', cell * 2, 0.5, 7);
      setTimeout(() => fxRing(bl.r, bl.c, '#ff7a1a', cell * 3.6, 0.7, 6), 160);
      fxDebris(bl.r, bl.c);
      if (!reduced) flash($('#game'), 'shake', 470);     // bütün ekran sarsılır
    }
    else if (bl.kind === 'rainbow') {
      fxRing(bl.r, bl.c, '#ffffff', cell * 1.8, 0.6, 7); fxFlash('#ffffff', 0.25);
      for (const p of step.popped) if (p.tile.kind === 'b' && p.tile.color === bl.color) fxZap([bl.r, bl.c], [p.r, p.c], COLOR_HEX[bl.color]);
    }
  }
  if (step.blasts.length) {
    const kind = step.blasts[0].kind;
    if (kind === 'bomb') beep(110, 0.45, 'sawtooth', 0.2, 0.3);
    else if (kind === 'rainbow') beep(400, 0.5, 'triangle', 0.14, 3);
    else { beep(1400, 0.08, 'square', 0.07, 0.4); setTimeout(() => beep(700, 0.25, 'sawtooth', 0.09, 0.3), 60); }
    buzz(kind === 'bomb' ? 90 : 45);
    await wait(kind === 'bomb' ? 300 : 260);
  } else {
    beep(SCALE[Math.min(combo - 1, SCALE.length - 1)], 0.16, 'sine', 0.15, 0.8);
    buzz(10);
  }
  // 2) patlat: özel taşa dönüşen eşleşme merkezde toplanır, diğerleri parçalanır
  let maxDelay = 0;
  for (const p of step.popped) {
    const el = els.get(p.tile.id);
    els.delete(p.tile.id);
    if (!el) continue;
    const delay = origin ? Math.min(460, (Math.abs(p.r - origin.r) + Math.abs(p.c - origin.c)) * 42) : 0;
    maxDelay = Math.max(maxDelay, delay);
    setTimeout(() => {
      if (p.to) { el.classList.add('merge'); place(el, p.to[0], p.to[1]); setTimeout(() => el.remove(), 210); }
      else {
        el.classList.add('pop');
        fxBurst(p.r, p.c, p.tile.kind === 'b' ? COLOR_HEX[p.tile.color] : p.tile.kind === 'crate' ? '#c98a4b' : p.tile.kind === 'ash' ? '#b9b4c4' : p.tile.kind === 'ember' ? '#ff7a1a' : '#ffcf3f', p.tile.kind === 'b' ? 7 : 9);
        setTimeout(() => el.remove(), 230);
      }
    }, delay);
  }
  for (const u of step.unlocked || []) {
    const el = els.get(u.tile.id);
    if (el) { el.classList.remove('locked'); flash(el, 'born', 440); }
    fxBurst(u.r, u.c, '#8c93ad', 10); fxRing(u.r, u.c, '#ffffff', cell * 0.8, 0.35, 4);
  }
  for (const u of step.cracked || []) {
    const el = els.get(u.tile.id);
    if (el) { el.firstChild.className = tileClass(u.tile); flash(el, 'nope', 260); }
    fxBurst(u.r, u.c, '#b8f0ff', 8);
  }
  if ((step.unlocked || []).length || (step.cracked || []).length) beep(1300, 0.12, 'triangle', 0.08, 0.6);
  for (const ch of step.charged || []) {
    const el = els.get(ch.tile.id);
    if (el) { el.firstChild.className = tileClass(ch.tile); flash(el, 'born', 440); }
    fxText(ch.r - 0.4, ch.c, 'AŞIRI YÜK!', '#ffe94d', cell * 0.4, 0.9);
    beep(1600, 0.2, 'sawtooth', 0.06, 0.5);
  }
  renderHud(step.goals);
  addScore(step.score, step.at[0], step.at[1], step.mult > 1 || step.score >= 500);
  if (game.boss && step.damage > 0) {
    flash($('#doomie'), 'hit', 320);
    const d = document.createElement('span');
    d.className = 'dmg';
    d.textContent = '-' + step.damage;
    $('#boss').appendChild(d);
    setTimeout(() => d.remove(), 820);
  }
  await wait(220 + maxDelay);
  // 3) yeni özel taşlar
  for (const s of step.created) {
    const el = makeEl(s.tile);
    place(el, s.r, s.c);
    el.classList.remove('now');
    flash(el, 'born', 440);
    fxRing(s.r, s.c, '#ffcf3f', cell * 1.3, 0.6, 6); fxStars(s.r, s.c, '#ffe94d', 10);
  }
  if (step.created.length) beep(880, 0.25, 'triangle', 0.12, 1.5);
  // 4) düşüş
  for (const s of step.spawned) { const el = makeEl(s.tile); place(el, s.from, s.c); }
  void board.offsetWidth;
  let longest = 0;
  const moved = [];
  for (const item of step.layout) {
    const el = els.get(item.tile.id);
    if (!el || (el._r === item.r && el._c === item.c)) continue;
    longest = Math.max(longest, fall(el, item.r, item.c, 0));
    moved.push(el);
  }
  // en alta inen yavru kediler kurtarılır: kalp saçıp yukarı uçar
  for (const p of step.rescued || []) {
    const el = els.get(p.tile.id);
    els.delete(p.tile.id);
    if (!el) continue;
    const t = fall(el, p.r, p.c, 0);
    longest = Math.max(longest, t + 650);
    setTimeout(() => {
      el.classList.add('saved');
      fxText(p.r - 0.3, p.c, '♥', '#ff4f8b', cell * 0.7, 0.9); fxStars(p.r, p.c, '#ff7ac8', 10);
      meow();
      setTimeout(() => el.remove(), 650);
    }, t);
  }
  if ((step.rescued || []).length) say(step.rescued.length > 1 ? step.rescued.length + ' yavru kurtuldu!' : 'Bir yavru kurtuldu!', true);
  await wait(longest + 150);
  moved.forEach(resetMotion);
}

/** Tahtayı verilen duruma getirir: yeni taşlar belirir, kaybolanlar patlar, yeri değişenler kayar. */
function syncTo(layout) {
  const keep = new Set();
  let longest = 0;
  for (const item of layout) {
    keep.add(item.tile.id);
    let el = els.get(item.tile.id);
    if (!el) {
      el = makeEl(item.tile);
      place(el, item.r, item.c);
      el.classList.remove('now');
      flash(el, 'born', 440);
    } else if (el._r !== item.r || el._c !== item.c) {
      longest = Math.max(longest, fall(el, item.r, item.c, 0));
    }
    if (item.tile.kind === 'ember') el.firstChild.dataset.fuse = item.tile.fuse;
  }
  for (const [id, el] of els) {
    if (keep.has(id)) continue;
    els.delete(id);
    el.classList.add('pop');
    setTimeout(() => el.remove(), 230);
  }
  return longest;
}

/** Patronun sırası: olayları duyurur, tahtayı günceller, doğan zincirleri oynatır. */
async function playBoss(bt) {
  const msgs = [];
  let attack = false, quake = false;
  for (const ev of bt.events) {
    if (ev.type === 'burn') { msgs.push('Kor yandı: 1 hamle gitti'); fxBurst(ev.r, ev.c, '#ff7a1a', 12); }
    else if (ev.type === 'recede') msgs.push('Su lavı geri itti');
    else if (ev.type === 'rage') { msgs.push('Doomie öfkelendi: kaya yağıyor'); quake = true; attack = true; }
    else if (ev.type === 'lava') { msgs.push('Lav yükseldi'); quake = true; }
    else if (ev.type === 'ember') { msgs.push('Kor: ' + EMBER_FUSE + ' hamlede söndür'); attack = true; }
    else if (ev.type === 'ash') { msgs.push('Kül yağdı'); attack = true; }
    else if (ev.type === 'quake') { msgs.push(game.boss.doom ? 'Deprem: bir sıra kaydı' : game.boss.name + ' bir sırayı kaydırdı'); quake = true; attack = true; }
    else if (ev.type === 'freeze') { msgs.push(game.boss.name + ' balonları dondurdu'); attack = true; for (const [r, c] of ev.cells) fxBurst(r, c, '#b8f0ff', 10); }
    else if (ev.type === 'lock') { msgs.push(game.boss.name + ' zincir vurdu'); attack = true; for (const [r, c] of ev.cells) fxBurst(r, c, '#c9ccd8', 8); }
    else if (ev.type === 'crate') { msgs.push(game.boss.name + ' sandık attı'); attack = true; quake = true; for (const [r, c] of ev.cells) fxBurst(r, c, '#c9a36a', 10); }
    else if (ev.type === 'mix') { msgs.push(game.boss.name + ' balonları boyadı'); attack = true; for (const [r, c] of ev.cells) fxBurst(r, c, COLOR_HEX[game.boss.resist], 10); }
  }
  if (!game.boss.doom) for (const ev of bt.events) if (ev.type === 'rage') { msgs.splice(msgs.indexOf('Doomie öfkelendi: kaya yağıyor'), 1, game.boss.name + ' öfkelendi: daha sık saldıracak'); }
  if (bt.events.length) {
    if (attack) { flash($('#doomie'), 'atk', 460); beep(140, 0.4, 'sawtooth', 0.14, 0.5); }
    if (quake && !reduced) { flash(board, 'shake', 340); buzz(60); }
    say(msgs.join(' · '));
    const longest = syncTo(bt.layout);
    // boyanan ya da zincirlenen taşlar yerinde değişir
    for (const it of bt.layout) {
      const el = els.get(it.tile.id);
      if (!el) continue;
      const cls = tileClass(it.tile);
      if (el.firstChild.className !== cls) { el.firstChild.className = cls; flash(el, 'born', 440); }
      if (!!it.tile.lock !== el.classList.contains('locked')) { el.classList.toggle('locked', !!it.tile.lock); flash(el, 'born', 440); }
    }
    await wait(Math.max(longest, 320) + 160);
    els.forEach(resetMotion);
  }
  let n = 0;
  for (const step of bt.steps) await playStep(step, ++n);
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
    const t = game.grid[r][c], el = t && els.get(t.id);
    if (el && t.kind === 'ember') el.firstChild.dataset.fuse = t.fuse;
  }
  $('#moves').textContent = game.moves;
}

// ------------------------------------------------------------------ bölüm editörü
const ED_TOOLS = [['.', 'Balon'], ['C', 'Sandık'], ['I', 'Buz'], ['L', 'Zincir'], ['K', 'Yavru'], ['#', 'Boşluk']];
let ed = null, edTool = 'C', edPaint = false, edTesting = false;
function edDefault() { return { colors: 5, moves: 20, layout: Array.from({ length: ROWS }, () => '.'.repeat(COLS)), goals: [{ type: 'color', color: 0, n: 20 }] }; }
function edLoad() { try { const v = JSON.parse(localStorage.getItem('balon-editor') || 'null'); if (v && v.layout) return v; } catch (e) { /* yok */ } return edDefault(); }
function edStore() { try { localStorage.setItem('balon-editor', JSON.stringify(ed)); } catch (e) { /* yok say */ } }
function edLevel() { return { name: 'Editör', sign: '', planet: '', glyph: '✎', colors: ed.colors, moves: ed.moves, layout: ed.layout.slice(), goals: ed.goals.map(g => ({ ...g })) }; }
function edCellHtml(ch) {
  if (ch === 'C') return '<span class="inner crate"></span>';
  if (ch === 'I') return '<span class="inner ice"></span>';
  if (ch === 'K') return '<span class="inner kitten" style="background-image:' + catBg('yavru', false) + '"></span>';
  if (ch === 'L') return '<span class="inner b c4"></span><span class="lockmini"></span>';
  if (ch === '#') return '<span class="ed-void"></span>';
  return '<span class="ed-dot"></span>';
}
function renderEditor() {
  $('#edColors').value = ed.colors; $('#edMoves').value = ed.moves;
  $('#edTools').innerHTML = ED_TOOLS.map(([ch, name]) => '<button class="ed-tool' + (edTool === ch ? ' on' : '') + '" data-ch="' + ch + '"><span class="ed-ic" style="--cell:26px">' + edCellHtml(ch) + '</span>' + name + '</button>').join('');
  $('#edTools').querySelectorAll('button').forEach(b => b.addEventListener('click', () => { edTool = b.dataset.ch; renderEditor(); }));
  let g = '';
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) g += '<div class="ed-cell" data-r="' + r + '" data-c="' + c + '" style="--cell:38px">' + edCellHtml(ed.layout[r][c]) + '</div>';
  $('#edGrid').innerHTML = g;
  const types = [['color', 'Renk'], ['crate', 'Sandık'], ['ice', 'Buz'], ['lock', 'Zincir'], ['kitten', 'Yavru kedi']];
  $('#edGoals').innerHTML = ed.goals.map((goal, k) => '<div class="ed-goal" data-k="' + k + '"><select class="g-type" aria-label="Hedef türü">' + types.map(([v, n]) => '<option value="' + v + '"' + (goal.type === v ? ' selected' : '') + '>' + n + '</option>').join('') + '</select>' +
    (goal.type === 'color' ? '<select class="g-color" aria-label="Renk">' + COLOR_NAMES.map((n, ci) => '<option value="' + ci + '"' + (goal.color === ci ? ' selected' : '') + '>' + n + '</option>').join('') + '</select>' : '') +
    '<input class="g-n" type="number" min="1" max="99" value="' + goal.n + '" aria-label="Adet"><button class="g-del" aria-label="Hedefi sil">×</button></div>').join('');
  $('#edGoals').querySelectorAll('.ed-goal').forEach(row => {
    const goal = ed.goals[+row.dataset.k];
    row.querySelector('.g-type').addEventListener('change', e => { goal.type = e.target.value; if (goal.type === 'color') goal.color = goal.color || 0; else delete goal.color; edStore(); renderEditor(); });
    const cs = row.querySelector('.g-color');
    if (cs) cs.addEventListener('change', e => { goal.color = +e.target.value; edStore(); });
    row.querySelector('.g-n').addEventListener('change', e => { goal.n = Math.max(1, Math.min(99, +e.target.value || 1)); edStore(); });
    row.querySelector('.g-del').addEventListener('click', () => { ed.goals.splice(+row.dataset.k, 1); edStore(); renderEditor(); });
  });
  edStore();
}
function edPaintAt(ev) {
  const cellEl = ev.target.closest && ev.target.closest('.ed-cell');
  if (!cellEl) return;
  const r = +cellEl.dataset.r, c = +cellEl.dataset.c;
  if (ed.layout[r][c] === edTool) return;
  if (edTool === 'K' && r === ROWS - 1) { $('#edStatus').textContent = 'Yavru kedi en alt sıraya konmaz: başta kurtulmuş sayılır.'; return; }
  ed.layout[r] = ed.layout[r].slice(0, c) + edTool + ed.layout[r].slice(c + 1);
  cellEl.innerHTML = edCellHtml(edTool);
  edStore();
}
/** Hedefleri yerleşimden doldurur: sandık, buz, zincir, yavru sayıları. */
function edAutoGoals() {
  const flat = ed.layout.join('');
  const keep = ed.goals.filter(g => g.type === 'color');
  for (const [ch, type] of [['K', 'kitten'], ['L', 'lock'], ['I', 'ice'], ['C', 'crate']]) { const n = flat.split(ch).length - 1; if (n) keep.unshift({ type, n }); }
  ed.goals = keep.length ? keep : [{ type: 'color', color: 0, n: 20 }];
  renderEditor();
}
function edCheck() {
  if (!ed.goals.length) return 'En az bir hedef ekle.';
  const flat = ed.layout.join('');
  for (const [ch, type, name] of [['C', 'crate', 'sandık'], ['I', 'ice', 'buz'], ['L', 'lock', 'zincir'], ['K', 'kitten', 'yavru']]) {
    const have = flat.split(ch).length - 1, goal = ed.goals.find(g => g.type === type);
    if (goal && goal.n > have && type !== 'crate') return 'Hedefte ' + goal.n + ' ' + name + ' var ama tahtada ' + have + ' tane var.';
    if (goal && goal.n > have && type === 'crate') return 'Hedefte ' + goal.n + ' sandık var ama tahtada ' + have + ' tane var.';
  }
  return '';
}
function openEditor() {
  if (!ed) ed = edLoad();
  testMode = false; game = null;
  clearHint();
  document.body.classList.remove('doom');
  $('#end').classList.remove('on');
  $('#edLoad').innerHTML = '<option value="">Durak yükle…</option>' + LEVELS.map((l, i) => '<option value="' + i + '">' + (i + 1) + '. ' + l.name + '</option>').join('');
  show('editor');
  renderEditor();
}
async function edMeasure() {
  const err = edCheck();
  if (err) { $('#edStatus').textContent = err; return; }
  if (edTesting) return;
  edTesting = true;
  const lv = edLevel(), N = 30;
  let won = 0, stars = 0;
  for (let k = 0; k < N; k++) {
    const r = simulate(lv, 1);
    won += r.win; stars += r.stars * r.win;
    $('#edStatus').textContent = 'Otomatik oyuncu oynuyor: ' + (k + 1) + ' / ' + N;
    await new Promise(res => setTimeout(res, 0));
  }
  edTesting = false;
  const pct = Math.round(won / N * 100);
  $('#edStatus').textContent = 'Otomatik oyuncu ' + N + ' oyunun ' + won + '\'ini kazandı (%' + pct + ')' + (won ? ', ortalama ' + (stars / won).toFixed(1) + ' yıldız' : '') + '. ' + (pct >= 90 ? 'Çok kolay: hamleyi azalt.' : pct >= 60 ? 'İyi bir ara.' : pct >= 35 ? 'Zor: son duraklar için uygun.' : 'Çok zor: hamleyi artır.');
}
function edExport() {
  const lv = { colors: ed.colors, moves: ed.moves, goals: ed.goals, layout: ed.layout };
  const text = JSON.stringify(lv);
  $('#edCode').value = text;
  try { navigator.clipboard.writeText(text).then(() => { $('#edStatus').textContent = 'Kod kopyalandı. Bana yapıştırırsan oyuna eklerim.'; }, () => { $('#edStatus').textContent = 'Kod aşağıda; seçip kopyala.'; }); }
  catch (e) { $('#edStatus').textContent = 'Kod aşağıda; seçip kopyala.'; }
}
function edImport() {
  try {
    const v = JSON.parse($('#edCode').value);
    if (!Array.isArray(v.layout) || v.layout.length !== ROWS || v.layout.some(r => typeof r !== 'string' || r.length !== COLS) || !Array.isArray(v.goals)) throw new Error('biçim');
    ed = { colors: Math.max(3, Math.min(6, v.colors | 0 || 5)), moves: Math.max(5, Math.min(60, v.moves | 0 || 20)), layout: v.layout, goals: v.goals };
    renderEditor();
    $('#edStatus').textContent = 'Kod yüklendi.';
  } catch (e) { $('#edStatus').textContent = 'Kod okunamadı. Editörden kopyalanmış kodu yapıştır.'; }
}
function initEditor() {
  $('#edBack').addEventListener('click', () => showMap());
  $('#edColors').addEventListener('change', e => { ed.colors = Math.max(3, Math.min(6, +e.target.value || 5)); edStore(); });
  $('#edMoves').addEventListener('change', e => { ed.moves = Math.max(5, Math.min(60, +e.target.value || 20)); edStore(); });
  $('#edAddGoal').addEventListener('click', () => { ed.goals.push({ type: 'color', color: 1, n: 15 }); renderEditor(); });
  $('#edAuto').addEventListener('click', edAutoGoals);
  $('#edClear').addEventListener('click', () => { ed.layout = edDefault().layout; renderEditor(); });
  $('#edLoad').addEventListener('change', e => {
    const i = e.target.value; if (i === '') return;
    const l = LEVELS[+i];
    const lay = l.layout ? l.layout.slice() : Array.from({ length: ROWS }, (_, r) => (r >= ROWS - (l.crateRows || 0) ? 'C' : '.').repeat(COLS));
    ed = { colors: l.colors, moves: l.moves, layout: lay, goals: l.goals.map(g => ({ ...g })) };
    renderEditor();
    $('#edStatus').textContent = (+i + 1) + '. durak yüklendi: ' + l.name;
  });
  $('#edTest').addEventListener('click', () => { const err = edCheck(); if (err) { $('#edStatus').textContent = err; return; } startLevel(0, false, edLevel()); });
  $('#edMeasure').addEventListener('click', edMeasure);
  $('#edExport').addEventListener('click', edExport);
  $('#edImport').addEventListener('click', edImport);
  const grid = $('#edGrid');
  grid.addEventListener('pointerdown', ev => { edPaint = true; edPaintAt(ev); });
  grid.addEventListener('pointerover', ev => { if (edPaint) edPaintAt(ev); });
  window.addEventListener('pointerup', () => { edPaint = false; });
}
/** Kaybedince: yıldız harcayıp ek hamleyle aynı bölüme devam. */
function buyExtraMoves() {
  if (!game || game.won) return;
  const cost = EXTRA_COST[Math.min(extraBuys, EXTRA_COST.length - 1)];
  if (starWallet() < cost) return;
  save.spent = (save.spent || 0) + cost;
  storeSave();
  extraBuys++;
  track('ek_hamle_aldi', { durak: levelIndex + 1, kacinci: extraBuys, maliyet: cost });
  trackLevelResume();
  game.lost = false;
  game.moves += EXTRA_MOVES;
  $('#end').classList.remove('on');
  $('#movesBox').classList.remove('low');
  renderHud();
  flash($('#movesBox'), 'bump', 320);
  beep(784, 0.25, 'triangle', 0.12, 1.4);
  say('+' + EXTRA_MOVES + ' hamle! Hadi bitirelim', true);
  lowWarned = -1;
  busy = false;
  armHint();
}
function finishTest() {
  const won = game.won;
  $('#endMedal').innerHTML = '';
  $('#endTitle').textContent = won ? 'Deneme kazanıldı' : 'Deneme kaybedildi';
  $('#endStars').innerHTML = won ? starSpans(starsFor(game), 3) : '';
  $('#endStars').style.display = won ? '' : 'none';
  $('#endText').textContent = won ? game.moves + ' hamle arttı. Puan: ' + game.score : 'Kalan hedef: ' + game.goals.filter(g => g.left > 0).map(g => g.left + ' ' + goalName(g)).join(', ');
  $('#endGain').innerHTML = '';
  $('#endCat').style.backgroundImage = 'url(' + CAT_IMG.ucrenk[won ? 1 : 2] + ')';
  $('#endSay').textContent = 'Editör denemesi: kayıt tutulmadı';
  const main = $('#endMain');
  main.textContent = 'Tekrar dene';
  main.onclick = () => startLevel(0, false, edLevel());
  $('#endHard').style.display = 'none';
  $('#endExtra').hidden = true;
  $('#endMap').textContent = 'Editöre dön';
  $('#end').classList.add('on');
  main.focus();
}

function finish() {
  clearHint();
  if (testMode) { finishTest(); return; }
  const won = game.won, stars = starsFor(game), i = levelIndex;
  const last = i === LEVELS.length - 1;
  const firstWin = won && !hardMode && save.stars[i] === 0;
  let gain = 0;
  if (won) {
    gain = diamondsFor(i, stars, hardMode, hardMode ? !save.gold[i] : save.stars[i] === 0);
    if (!hardMode && LEVELS[i].bossStop && save.stars[i] === 0) gain += BOSS_BONUS;
    save.diamonds += gain;
    if (hardMode) save.gold[i] = true; else save.stars[i] = Math.max(save.stars[i], stars);
    storeSave();
    [523, 659, 784, 1047].forEach((f, n) => setTimeout(() => beep(f, 0.3, 'triangle', 0.14, 1), n * 140));
  } else {
    beep(220, 0.5, 'sawtooth', 0.1, 0.4);
  }
  trackLevelEnd(won, stars, { elmas: gain, ilk_kez: firstWin ? 'evet' : 'hayir', ek_hamle_alimi: extraBuys, en_yuksek_kombo: playBest | 0, doomies_teklif: won && !hardMode && !save.gold[i] ? 'evet' : 'hayir' });
  $('#endMedal').innerHTML = won && hardMode ? '<div class="medal">ALTIN</div>' : '';
  $('#endTitle').textContent = !won ? (hardMode ? 'Doomie kazandı' : 'Hamle bitti') : hardMode ? 'Doomie yenildi' : last ? 'Yol tamamlandı' : LEVELS[i].name + ' tamam';
  $('#endStars').innerHTML = won && !hardMode ? starSpans(stars, 3) : '';
  $('#endStars').style.display = won && !hardMode ? '' : 'none';
  $('#endText').textContent = won
    ? 'Puan: ' + fmt(game.score) + (finaleInfo && finaleInfo.bonus > 0 ? ' (final bonusu +' + fmt(finaleInfo.bonus) + ')' : '') + (!hardMode && game.level.stars && stars < 3 ? ' · ' + (stars + 1) + '. yıldız için ' + fmt(game.level.stars[stars]) + ' puan' : '')
    : 'Kalan hedef: ' + game.goals.filter(g => g.left > 0).map(g => g.left + ' ' + goalName(g)).join(', ');
  if (playBest >= 2) $('#endText').textContent += ' · En yüksek kombo x' + playBest;
  $('#endGain').innerHTML = (gain ? '<span class="gem"></span>+' + gain + ' elmas' + (hardMode ? ' (Doomies x' + DOOM_DIAMOND_X + ')' : '') : '') +
    '';
  const next = won && !hardMode && i + 1 < LEVELS.length ? Object.keys(CATS).find(k => CATS[k].demoAt === i + 1 && !save.given[k]) : null;
  if (next) $('#endGain').innerHTML += (gain ? '<br>' : '') + 'Sonraki durakta yeni kedi: ' + CATS[next].name;
  $('#endCat').style.backgroundImage = 'url(' + CAT_IMG.ucrenk[won ? 1 : 2] + ')';
  $('#endSay').textContent = won && gain && !save.diaTip ? 'Elmas kazandın! Haritada elmasla kedi alabilirsin' : won ? (hardMode ? 'Doomie\'yi devirdin, efsanesin!' : stars === 3 ? 'Süpersin! Üç yıldız' : 'Aferin, geçtin!') : 'Vah vah… olmadı. Bir daha deneriz, bu sefer olacak';
  $('#endMap').textContent = 'Haritaya dön';
  const ex = $('#endExtra');
  ex.hidden = won;
  if (!won) {
    const cost = EXTRA_COST[Math.min(extraBuys, EXTRA_COST.length - 1)], have = starWallet();
    ex.disabled = have < cost;
    ex.innerHTML = '+' + EXTRA_MOVES + ' hamle ile devam et<small>' + cost + ' yıldız harca · elinde ' + have + ' ★' + (have < cost ? ' (yetmiyor)' : '') + '</small>';
  }
  const main = $('#endMain'), hb = $('#endHard');
  if (!won) {
    main.textContent = 'Tekrar dene';
    main.onclick = () => startLevel(i, hardMode);
  } else if (last) {
    main.textContent = 'Haritayı gör';
    main.onclick = () => showMap(i);
  } else {
    main.innerHTML = 'Sonraki durak<small>' + LEVELS[i + 1].glyph + ' ' + LEVELS[i + 1].name + '</small>';
    main.onclick = () => goNext(i, firstWin);
  }
  const offerHard = won && !hardMode && !save.gold[i];
  hb.style.display = offerHard ? '' : 'none';
  if (offerHard) {
    hb.innerHTML = 'Doomies modunu dene<small>' + ELEMENTS[hardOf(LEVELS[i]).element].name + ' ile dövüş · altın için · isteğe bağlı</small>';
    hb.onclick = () => startLevel(i, true);
  }
  const end = $('#end');
  end.querySelectorAll('.floaty').forEach(f => f.remove());
  if (won && !reduced) {
    for (let n = 0; n < 12; n++) {
      const f = document.createElement('div');
      f.className = 'floaty';
      f.style.cssText = '--cell:46px;left:' + (4 + rnd(88)) + '%;animation-duration:' + (2.4 + Math.random() * 2) + 's;animation-delay:' + (Math.random() * 0.8) + 's';
      f.innerHTML = '<span class="inner b c' + rnd(6) + '"></span>';
      end.insertBefore(f, end.firstChild);
    }
  }
  end.classList.add('on');
  main.focus();
}

/** Haritaya döner, işaret balonu patikadan sonraki durağa yürür, o durağın kartı açılır. */
async function goNext(i, animate) {
  $('#end').classList.remove('on');
  game = null;
  clearHint();
  document.body.classList.remove('doom');
  renderMap();
  show('map');
  if (animate) {
    setMarker(samples[nodeSample(i)]);
    scrollToY(nodePos(i).y);
    await wait(350);
    await travel(i, i + 1);
    beep(784, 0.25, 'triangle', 0.12, 1.5);
    await wait(250);
  } else {
    scrollToY(nodePos(i + 1).y);
  }
  // yolculuk sürerken oyuncu durağa dokunup oyuna girdiyse kart açılmaz
  if (game || !$('#map').classList.contains('on') || $('#level').classList.contains('on')) return;
  openLevel(i + 1);
}

// ---- Misket'in Okulu: 0. durak, yönlendirmeli eğitim
// Her adım hazır kurulu bir tahta (fixed: 'satır,sütun' -> renk ya da özel taş) ve tek bir hamle ister.
// make: bu hamle bir özel taş doğurur; use: tahtadaki özel taşı kullan.
const TUTOR = [
  { key: 0, fixed: { '4,0': 0, '4,1': 0, '3,2': 0 }, move: [[3, 2], [4, 2]], say: 'Parlayan balonu aşağı kaydır: 3 kırmızı yan yana gelsin' },
  { key: 1, fixed: { '4,0': 1, '4,1': 1, '4,3': 1, '3,2': 1 }, move: [[3, 2], [4, 2]], make: 'rocket', say: '4 sarıyı yan yana getir: yıldırım doğar!' },
  { use: 'rocket', say: 'Yıldırımı yanındaki bir balonla kaydır: bütün sırayı çarpar' },
  { key: 3, fixed: { '4,0': 3, '4,1': 3, '3,2': 3, '5,2': 3, '6,2': 3 }, move: [[3, 2], [4, 2]], make: 'bomb', say: 'L şekli yap: 5 mavi köşeden birleşince bomba doğar' },
  { use: 'bomb', say: 'Bombayı bir balonla kaydır: çevresini havaya uçurur' },
  { key: 4, fixed: { '4,0': 4, '4,1': 4, '4,3': 4, '4,4': 4, '3,2': 4 }, move: [[3, 2], [4, 2]], make: 'rainbow', say: '5 moru düz sıra yap: gökkuşağı doğar' },
  { use: 'rainbow', say: 'Gökkuşağını bir balonla kaydır: o renkteki bütün balonlar patlar' },
  { fixed: { '4,2': 'rocketH', '4,3': 'rocketV' }, move: [[4, 2], [4, 3]], say: 'İki yıldırımı birbirine kaydır: artı yıldırım!' },
  { fixed: { '4,2': 'bomb', '4,3': 'bomb' }, move: [[4, 2], [4, 3]], say: 'Ve en güzeli: iki bombayı birbirine kaydır!' },
];
const TUTOR_GIFT = 10;
let tutor = null;
const tutKind = (t, use) => !!t && (use === 'rocket' ? (t.kind === 'rocketH' || t.kind === 'rocketV') : t.kind === use);
function tutBuild(st) {
  // sabit hücreler, sonra eşleşme oluşturmayan rastgele dolgu (adımın rengi dolguda kullanılmaz)
  for (let tries = 0; tries < 200; tries++) {
    const grid = [];
    for (let r = 0; r < ROWS; r++) {
      grid.push([]);
      for (let c = 0; c < COLS; c++) {
        const f = st.fixed[r + ',' + c];
        if (f === undefined) { grid[r].push(null); continue; }
        grid[r].push(typeof f === 'number' ? { id: _id++, kind: 'b', color: f } : { id: _id++, kind: f, color: -1 });
      }
    }
    const pal = [0, 1, 2, 3, 4].filter(k => k !== st.key);
    const runAt = (r, c, k) => {
      const at = (y, x) => inB(y, x) && isB(grid[y][x], k);
      for (const [dy, dx] of [[0, 1], [1, 0]]) {
        let n = 1;
        for (let s = 1; at(r + dy * s, c + dx * s); s++) n++;
        for (let s = 1; at(r - dy * s, c - dx * s); s++) n++;
        if (n >= 3) return true;
      }
      return false;
    };
    let ok = true;
    for (let r = 0; r < ROWS && ok; r++) for (let c = 0; c < COLS; c++) {
      if (grid[r][c]) continue;
      const cand = pal.filter(k => !runAt(r, c, k));
      if (!cand.length) { ok = false; break; }
      grid[r][c] = { id: _id++, kind: 'b', color: cand[rnd(cand.length)] };
    }
    if (ok && !findRuns(grid).length) return grid;
  }
  return null;
}
function tutSetup(g) { const st = TUTOR[tutor.step]; g.grid = tutBuild(st); g.moves = 999; }
function tutLevel() { return { name: "Misket'in Okulu", glyph: '🎓', sign: '', planet: '', colors: 5, moves: 999, layout: null, noGift: true, goals: [{ type: 'color', color: 0, n: 9999 }] }; }
function startTutorial() {
  tutor = { step: 0 };
  track('egitim_basladi');
  document.body.classList.add('tutor');
  $('#level').classList.remove('on');
  $('#tutSkip').hidden = false;
  startLevel(0, false, tutLevel(), tutSetup);
}
function endTutorialState() {
  tutor = null;
  document.body.classList.remove('tutor');
  $('#tutSkip').hidden = true;
  board.querySelectorAll('.spot').forEach(el => el.remove());
}
function tutCells() {
  const st = TUTOR[tutor.step];
  if (st.move) return st.move;
  const out = [];
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) if (tutKind(game.grid[r][c], st.use)) out.push([r, c]);
  return out;
}
function tutShow() {
  if (!tutor) return;
  board.querySelectorAll('.spot').forEach(el => el.remove());
  for (const [r, c] of tutCells()) {
    const sp = document.createElement('div');
    sp.className = 'spot';
    sp.style.transform = 'translate(' + c * cell + 'px,' + r * cell + 'px)';
    board.appendChild(sp);
  }
  const st = TUTOR[tutor.step];
  say((tutor.step + 1) + '/' + TUTOR.length + ' · ' + st.say, true, null, true);
}
function tutAllows(a, b) {
  const st = TUTOR[tutor.step];
  const same = (p, q) => p && q && p[0] === q[0] && p[1] === q[1];
  if (st.move) return !!b && ((same(a, st.move[0]) && same(b, st.move[1])) || (same(a, st.move[1]) && same(b, st.move[0])));
  return [a, b].some(p => p && tutKind(game.grid[p[0]][p[1]], st.use));
}
async function tutAfter() {
  busy = true;                      // tahta değişirken dokunulmasın
  board.querySelectorAll('.spot').forEach(el => el.remove());
  const st = TUTOR[tutor.step];
  if (st.make) {
    let found = false;
    for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) if (tutKind(game.grid[r][c], st.make)) found = true;
    if (!found) { await tutLoad(tutor.step); return; }   // olmadıysa aynı adım yeniden
  }
  tutor.step++;
  track('egitim_adim', { adim: tutor.step });
  if (tutor.step >= TUTOR.length) { tutFinish(); return; }
  if (TUTOR[tutor.step].fixed) { await wait(450); if (tutor) await tutLoad(tutor.step); } else { busy = false; tutShow(); }
}
async function tutLoad(step) {
  if (!tutor) return;
  busy = true;
  tutor.step = step;
  els.forEach(el => el.remove()); els.clear(); fx.items = [];
  tutSetup(game);
  layoutNow();
  for (const el of els.values()) flash(el, 'born', 440);
  await wait(300);
  busy = false;
  tutShow();
}
function tutFinish() {
  $('#tutSkip').hidden = true;
  const first = !save.tutorPaid;
  track('egitim_bitti', { ilk_kez: first ? 'evet' : 'hayir' });
  save.tutor = true;
  for (const k of ['rocket', 'bomb', 'rainbow']) save.seen[k] = true;
  if (first) { save.tutorPaid = true; save.diamonds += TUTOR_GIFT; }
  storeSave();
  [523, 659, 784, 1047].forEach((f, n) => setTimeout(() => beep(f, 0.3, 'triangle', 0.14, 1), n * 140));
  const card = document.createElement('div');
  card.id = 'learn';
  card.innerHTML = '<div class="lc"><div class="lc-ic" style="--cell:46px"><span class="inner sp rainbow"></span></div><div><b>Okulu bitirdin!</b><p>Artık bütün özel taşları biliyorsun.' + (first ? ' Hediye: ' + TUTOR_GIFT + ' elmas!' : '') + ' Sandık, buz, kor gibi şeyler ilk çıktıklarında ayrıca anlatılacak.</p></div></div><button class="btn primary">1. durağa git</button>';
  $('#boardWrap').appendChild(card);
  placeLearn(card);
  say('Aferin! Okul bitti, yola çıkalım', true, null, true);
  card.querySelector('button').addEventListener('click', () => { card.remove(); busy = false; showMap(0); openLevel(0); });
}

// ---- geliştirici düğmeleri
// Yönetici modu: açınca asıl kayıt saklanır, bütün duraklar/kediler açılır, 300 elmas gelir.
// Kapatınca asıl kayıt geri yüklenir (yönetici modundaki ilerleme silinir).
// Sıfırla: kayıt (ve varsa yönetici yedeği) bir kenara konur, oyun baştan başlar; tekrar basınca eski kayıt geri gelir.
const ADMIN_KEY = KEY + '-admin-yedek', RESET_KEY = KEY + '-sifir-yedek';
function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
function lsSet(k, v) { try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { /* yok say */ } }
function reloadSave() {
  const muted = save.muted;
  save = freshSave();
  loadSave();
  save.muted = muted;
  storeSave();
  $('#edOpen').hidden = !save.dev;
  showMap(0);
  renderDevBar();
}
function renderDevBar() {
  const adm = lsGet(ADMIN_KEY) !== null, rst = lsGet(RESET_KEY) !== null;
  $('#devAdmin').textContent = adm ? 'Yönetici: AÇIK' : 'Yönetici: kapalı';
  $('#devAdmin').classList.toggle('on', adm);
  $('#devReset').textContent = rst ? 'Eski kaydı geri getir' : 'Sıfırla';
  $('#devReset').classList.toggle('on', rst);
}
// Gizli giriş: haritadaki yıldız sayısına 2 saniye içinde 5 kez dokununca şifre sorulur.
// Not: şifre oyunun içinde durur; oyuncuların rastgele açmasını engeller ama gerçek bir güvenlik değildir.
const DEV_PIN = '0911';
function setDevVisible(on) {
  $('#map').classList.toggle('dev-on', !!on);
  updateWeather(); placeCoach();
}
function askDevPin() {
  if ($('#pinBox')) return;
  const box = document.createElement('div');
  box.id = 'pinBox';
  box.innerHTML = '<form class="pin-card"><b>Yönetici girişi</b><input id="pinIn" type="password" inputmode="numeric" autocomplete="off" maxlength="8" aria-label="Şifre" placeholder="Şifre"><small id="pinMsg"></small><div class="pin-row"><button type="button" class="btn ghost" id="pinNo">Vazgeç</button><button type="submit" class="btn primary">Aç</button></div></form>';
  document.body.appendChild(box);
  const close = () => box.remove();
  box.querySelector('#pinNo').addEventListener('click', close);
  box.addEventListener('click', ev => { if (ev.target === box) close(); });
  box.querySelector('form').addEventListener('submit', ev => {
    ev.preventDefault();
    const inp = box.querySelector('#pinIn');
    if (inp.value === DEV_PIN) { close(); setDevVisible(true); meow(); }
    else { inp.value = ''; box.querySelector('#pinMsg').textContent = 'Şifre yanlış'; buzz(80); inp.focus(); }
  });
  setTimeout(() => box.querySelector('#pinIn').focus(), 50);
}
function initDevBar() {
  renderDevBar();
  // yönetici modu açık bırakıldıysa düğmeler görünür kalsın ki kapatılabilsin
  setDevVisible(lsGet(ADMIN_KEY) !== null);
  let taps = [];
  $('#totalStars').addEventListener('click', () => {
    const now = Date.now();
    taps = taps.filter(t => now - t < 2000);
    taps.push(now);
    if (taps.length >= 5) { taps = []; if ($('#map').classList.contains('dev-on')) setDevVisible(false); else askDevPin(); }
  });
  $('#devAdmin').addEventListener('click', () => {
    const backup = lsGet(ADMIN_KEY);
    if (backup === null) {
      lsSet(ADMIN_KEY, JSON.stringify(save));
      save.stars = save.stars.map(v => Math.max(v, 1));
      save.diamonds += 300;
      for (const k in CATS) { giveCat(k); save.demo[k] = true; }
      save.wheel = ''; save.dev = true;
      storeSave();
      meow();
    } else {
      lsSet(KEY, backup);
      lsSet(ADMIN_KEY, null);
    }
    reloadSave();
  });
  let armed = 0;
  $('#devReset').addEventListener('click', () => {
    const backup = lsGet(RESET_KEY);
    if (backup === null) {
      // yanlışlıkla basılmasın: ilk dokunuş onay ister
      if (Date.now() - armed > 3000) { armed = Date.now(); $('#devReset').textContent = 'Emin misin? Tekrar bas'; setTimeout(renderDevBar, 3000); return; }
      armed = 0;
      lsSet(RESET_KEY, JSON.stringify({ save: lsGet(KEY) || JSON.stringify(save), admin: lsGet(ADMIN_KEY) }));
      lsSet(KEY, JSON.stringify(Object.assign(freshSave(), { muted: save.muted })));
      lsSet(ADMIN_KEY, null);
    } else {
      try {
        const b = JSON.parse(backup);
        lsSet(KEY, b.save);
        lsSet(ADMIN_KEY, b.admin);
      } catch (e) { /* bozuk yedek */ }
      lsSet(RESET_KEY, null);
    }
    reloadSave();
  });
}

function start(data) {
  loadSave();
  if (data && data.save && Array.isArray(data.save.stars) && data.save.stars.length === LEVELS.length && data.save.cats) save = data.save;
  trackInit();
  trackProgress();
  $('#muteBtn').textContent = save.muted ? '×' : '♪';
  buildCats();
  showMap();
  $('#diaBtn').addEventListener('click', openShop);
  $('#coach').addEventListener('click', openShop);
  initEditor();
  $('#skipBtn').addEventListener('click', () => { skipFinale = true; $('#skipBtn').hidden = true; });
  $('#endExtra').addEventListener('click', buyExtraMoves);
  $('#edOpen').addEventListener('click', openEditor);
  $('#edOpen').hidden = !save.dev;
  $('#wheelFab').addEventListener('click', openWheel);
  $('#wheelSpin').addEventListener('click', doSpin);
  $('#wheelClose').addEventListener('click', () => { if (!wheelBusy) $('#wheel').classList.remove('on'); });
  $('#wheel').addEventListener('click', ev => { if (ev.target.id === 'wheel' && !wheelBusy) $('#wheel').classList.remove('on'); });
  $('#shopClose').addEventListener('click', () => $('#shop').classList.remove('on'));
  $('#shop').addEventListener('click', ev => { if (ev.target.id === 'shop') $('#shop').classList.remove('on'); });
  // yönetici modu ve sıfırlama (şimdilik herkese açık geliştirici düğmeleri)
  initDevBar();
  $('#tutSkip').addEventListener('click', () => { if (busy) return; track('egitim_gecildi', { adim: tutor ? tutor.step + 1 : 0, nasil: 'gec_dugmesi' }); save.tutor = true; storeSave(); showMap(0); openLevel(0); });
  $('#mapScroll').addEventListener('scroll', () => { if (!weatherRaf) weatherRaf = requestAnimationFrame(() => { weatherRaf = 0; updateWeather(); }); }, { passive: true });
  addEventListener('resize', () => { updateWeather(); placeCoach(); });
  board.addEventListener('pointerdown', onDown);
  board.addEventListener('pointermove', onMove);
  board.addEventListener('pointerup', onUp);
  board.addEventListener('pointercancel', () => { drag = null; });
  $('#backBtn').addEventListener('click', () => { if (testMode) { openEditor(); return; } if (tutor) track('egitim_gecildi', { adim: tutor.step + 1, nasil: 'geri_dugmesi' }); else trackLeave('geri_dugmesi'); showMap(levelIndex); });
  $('#endMap').addEventListener('click', () => (testMode ? openEditor() : showMap(levelIndex)));
  $('#lvClose').addEventListener('click', () => $('#level').classList.remove('on'));
  $('#level').addEventListener('click', ev => { if (ev.target.id === 'level') $('#level').classList.remove('on'); });
  $('#muteBtn').addEventListener('click', () => {
    save.muted = !save.muted;
    storeSave();
    $('#muteBtn').textContent = save.muted ? '×' : '♪';
    if (!save.muted) beep(660, 0.1);
  });
  window.addEventListener('resize', resize);
}

if (typeof window !== 'undefined') {
  // ana ekrana eklenen uygulama: oyun telefona kaydedilir, internetsiz de açılır
  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol) && !(window.claude && window.claude.hot)) {
    navigator.serviceWorker.register('sw.js').catch(() => { /* yok say */ });
  }
  const hot = window.claude && window.claude.hot;
  if (hot && hot.snapshot) hot.snapshot(() => ({ save }));
  if (hot && hot.ready) hot.ready(start); else start((hot && hot.data) || {});
}
