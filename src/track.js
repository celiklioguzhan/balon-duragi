
// ------------------------------------------------------------------ oyuncu takibi (Firebase / Google Analytics)
// Oyuncuların nerede takıldığını, hangi durakta bıraktığını görmek için olay gönderir.
// Kişisel bilgi toplanmaz: yalnızca oyun içi olaylar (durak, sonuç, puan, süre...).
// İnternet yoksa, oyun dosyadan açıldıysa ya da yönetici modundaysa hiçbir şey gönderilmez; oyun etkilenmez.
// Panel: console.firebase.google.com -> Balon Duragi -> Analytics (Olaylar, DebugView)
const GA_ID = 'G-0Q36DWY533';
const TRACK_KEY = 'balon-duragi-istatistik';
let trackOn = false, trackStats = { tries: {}, sessions: 0 };
const trackLevel = { at: 0, id: -1, mode: '', ended: true, hidSent: false };

function trackInit() {
  try {
    if (typeof window === 'undefined' || !/^https?:$/.test(location.protocol)) return;
    if (/^(localhost|127\.|192\.168\.)/.test(location.hostname)) return;
    if (window.claude && window.claude.hot) return;
    try { const raw = JSON.parse(localStorage.getItem(TRACK_KEY) || 'null'); if (raw && raw.tries) trackStats = raw; } catch (e) { /* yok say */ }
    trackStats.sessions = (trackStats.sessions | 0) + 1;
    trackStore();
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    const debug = /[?&]debug\b/.test(location.search);
    window.gtag('config', GA_ID, Object.assign({ send_page_view: true, app_name: 'Balon Durağı' }, debug ? { debug_mode: true } : {}));
    const s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_ID;
    document.head.appendChild(s);
    trackOn = true;
    // oyuncu oyunu kapatınca ya da arka plana alınca: bir bölümün ortasındaysa "bıraktı" sayılır
    // (telefonda uygulamayı kapatmak da önce "arka plana alma" olarak gelir)
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') trackLeave('arka_plan'); });
  } catch (e) { trackOn = false; }
}
function trackStore() { try { localStorage.setItem(TRACK_KEY, JSON.stringify(trackStats)); } catch (e) { /* yok say */ } }

/** Tek bir olay gönderir. Yönetici modundaki denemeler sayılmaz. */
function track(name, params) {
  if (!trackOn || (typeof save !== 'undefined' && save.dev)) return;
  try { window.gtag('event', name, params || {}); } catch (e) { /* yok say */ }
}
/** Oyuncunun ilerlemesi: panelde oyuncuları "en son açtığı durak"a göre ayırmak için. */
function trackProgress() {
  if (!trackOn || typeof save === 'undefined') return;
  try {
    const reached = save.stars.filter(s => s > 0).length;
    window.gtag('set', 'user_properties', { ulasilan_durak: reached, egitim_bitti: save.tutor ? 'evet' : 'hayir', oturum_sayisi: trackStats.sessions });
  } catch (e) { /* yok say */ }
}
function trackModeName(hard, i) { return hard ? 'doomies' : (LEVELS[i] && LEVELS[i].bossStop ? 'boss' : 'normal'); }
function trackLevelParams(extra) {
  const i = trackLevel.id;
  return Object.assign({
    durak: i + 1,
    durak_adi: LEVELS[i] ? LEVELS[i].name : '',
    mod: trackLevel.mode,
    deneme: trackStats.tries[trackLevel.mode + i] | 0,
    sure_sn: Math.round((Date.now() - trackLevel.at) / 1000),
  }, extra || {});
}
function trackLevelStart(i, hard) {
  if (!trackOn) return;
  const mode = trackModeName(hard, i), k = mode + i;
  trackStats.tries[k] = (trackStats.tries[k] | 0) + 1;
  trackStore();
  Object.assign(trackLevel, { at: Date.now(), id: i, mode, ended: false, hidSent: false });
  track('durak_basladi', trackLevelParams({ yildiz_onceden: save.stars[i] | 0 }));
}
function trackLevelEnd(won, stars, extra) {
  if (!trackOn || trackLevel.ended || trackLevel.id < 0) return;
  trackLevel.ended = true;
  const g = game || {};
  track(won ? 'durak_kazandi' : 'durak_kaybetti', trackLevelParams(Object.assign({
    yildiz: won ? stars : 0,
    puan: g.score | 0,
    kalan_hamle: g.moves | 0,
    kalan_hedef: g.goals ? g.goals.reduce((a, x) => a + Math.max(0, x.left | 0), 0) : 0,
  }, extra || {})));
  trackProgress();
}
/** Kaybettikten sonra yıldızla ek hamle alınca bölüm yeniden "açık" sayılır. */
function trackLevelResume() { if (trackOn && trackLevel.id >= 0) trackLevel.ended = false; }
/** Bölüm bitmeden ayrıldı: geri düğmesi, uygulamayı kapatma ya da arka plana alma. */
function trackLeave(how) {
  if (!trackOn || trackLevel.ended || trackLevel.id < 0 || !game) return;
  if (how === 'arka_plan') {
    // arka plana almak her zaman bırakmak değildir: bir kez kaydedilir, bölüm açık kalır.
    // Oyuncu sonra dönüp bitirirse aynı durak için "kazandı/kaybetti" de gelir.
    if (trackLevel.hidSent) return;
    trackLevel.hidSent = true;
    track('durak_birakildi', Object.assign(trackLevelParams({ nasil: how, kalan_hamle: game.moves | 0, puan: game.score | 0 }), { transport_type: 'beacon' }));
    return;
  }
  trackLevel.ended = true;
  track('durak_birakildi', trackLevelParams({ nasil: how, kalan_hamle: game.moves | 0, puan: game.score | 0 }));
}
