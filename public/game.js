/* ==========================================================================
   BEKUNIS – RAHAT ÇIKIŞ
   game.js
   Karakterin hareketi, zıplama, engeller, puanlama, levellar ve oyunun
   çalışma kuralları bu dosyadadır.

   Dosyanın en üstünde yer alan GAME_CONFIG bölümü, oyunu kod bilmeden de
   ayarlayabilmeniz için tek bir yerde toplanmıştır. Her değerin ne işe
   yaradığı yanındaki Türkçe yorum satırında açıklanmıştır.
   ========================================================================== */

/* ============================================================
   BÖLÜM 1 — OYUN AYARLARI (GAME_CONFIG)
   Bu değerleri değiştirerek oyunu kolaylaştırabilir, zorlaştırabilir
   veya süresini değiştirebilirsiniz. Kodun başka hiçbir yerine
   dokunmanıza gerek yoktur.
   ============================================================ */
const GAME_CONFIG = {

  // Her levelın kaç saniye süreceği. Toplamları oyunun toplam süresini
  // belirler (15+20+18+18+20+17 = 108 saniye).
  // NOT: Eğer assets/bekunis-ritmi.mp3 dosyasını eklerseniz, oyun şarkının
  // gerçek uzunluğunu otomatik olarak algılar ve bu süreleri kendi oranlarını
  // koruyarak şarkının tam uzunluğuna göre otomatik olarak yeniden ölçekler.
  // Yani aşağıdaki sayıları elle değiştirmenize çoğu zaman gerek kalmaz.
  levelDurations: {
    level1: 15, // Gece Başlıyor
    level2: 20, // Gece Çalışıyor
    level3: 18, // Gece Derinleşiyor
    level4: 18, // Sabah Yaklaşıyor
    level5: 20, // Gün Doğuyor
    level6: 17  // Günü Kurtar
  },

  // Karakterin ve dünyanın kayma hızı. Sayı büyüdükçe oyun hızlanır.
  levelSpeeds: {
    level1: 5,    // Gece Başlıyor — en yavaş, öğretici
    level2: 5.5,  // Gece Çalışıyor
    level3: 6.2,  // Gece Derinleşiyor
    level4: 7,    // Sabah Yaklaşıyor — en yüksek hız
    level5: 6.5,  // Gün Doğuyor — hafifçe yavaşlar
    level6: 6     // Günü Kurtar — final öncesi biraz daha yavaş
  },

  gravity: 0.7,     // Karakterin yere düşme hızı. Büyürse zıplama daha "sert" biter.
  jumpForce: 13,    // Zıplama gücü. Büyürse karakter daha yükseğe zıplar.

  // İki engel arasındaki mesafe (piksel). obstacleMinGap küçülürse
  // engeller sıklaşır, obstacleMaxGap büyürse aralıklar daha da açılabilir.
  obstacleMinGap: 900,
  obstacleMaxGap: 1700,

  // Oyunun ilk kaç saniyesinde hiç engel çıkmayacağı.
  obstacleStartDelay: 3,

  // Rahat Çıkış kapısına kaç saniye kala engel üretiminin durdurulacağı.
  obstacleStopBeforeFinish: 6,

  // Her level için engel sıklığı çarpanı (1.0 = normal, >1.0 = daha seyrek,
  // <1.0 = daha sık). Level 6'da (final) engeller azaltılır.
  levelObstacleGapMultiplier: {
    level1: 1.35,
    level2: 1.05,
    level3: 0.95,
    level4: 0.85,
    level5: 1.0,
    level6: 1.5
  },

  // Gece Enerjisi (bonus) ortalama kaç saniyede bir belirir.
  energyMinInterval: 1.6,
  energyMaxInterval: 3.0,

  // Puanlama
  survivalScorePerSecond: 10,
  energyScore: 25,
  finishBonus: 250,

  levelBonuses: {
    level1: 50,
    level2: 65,
    level3: 80,
    level4: 100,
    level5: 120,
    level6: 150
  },

  // Rahat Çıkış kapısının ekrana yaklaşma süresi (final öncesi, saniye).
  gateApproachSeconds: 6,

  // Karakter yerdeyken duyulan adım sesi. Sayı küçüldükçe adımlar sıklaşır.
  // Gerçek değer oyunun o anki hızına göre otomatik ayarlanır, bu yalnızca
  // referans/temel değerdir.
  footstepBaseIntervalMs: 300,

  // Arka plan müziği dosyasının yolu. Bu dosyayı assets/ klasörüne siz
  // eklemelisiniz (bkz. README.md). Dosya yoksa oyun sessizce müziksiz devam
  // eder, hata vermez.
  musicSrc: 'assets/bekunis-ritmi.mp3',

  // Toplam oyun süresi, müzik dosyasının gerçek uzunluğuna otomatik olarak
  // ölçeklenirken bu sınırların dışına çıkmaz (saniye). Çok kısa veya çok
  // uzun bir müzik dosyası yüzünden oyunun bozulmasını engeller.
  minTotalDuration: 45,
  maxTotalDuration: 240,

  // Referans ekran genişliği. Bütün hız/boyut değerleri bu genişliğe göre
  // ölçeklenir, böylece oyun her ekranda benzer hissettirir.
  referenceWidth: 900
};

// GELECEKTE API BAĞLANTISI:
// Bu alanda GAME_CONFIG içine sunucu adresi veya API anahtarı gibi
// bağlantı bilgileri eklenebilir.


/* ============================================================
   BÖLÜM 1B — RENKLER
   Canvas (oyun ekranı çizimi) CSS dosyasını okuyamadığı için renkler
   burada ayrıca tanımlanır. style.css'teki değerlerle aynı tutulmalıdır.
   ============================================================ */
const COLORS = {
  nightNavyDeep: '#101A33',
  nightBlue: '#1B2A4A',
  nightPurple: '#473763',
  accentOrange: '#F58220',
  white: '#FFFFFF',
  sunriseOrange: '#F58220',
  sunriseLightOrange: '#F8A44C',
  sunriseYellow: '#FFD166',
  sunriseLightBlue: '#A9D6E5',
  sunriseOffWhite: '#F7F7F5'
};

// BEKU KARAKTER RENKLERİ
// Gerçek Bekunis logosundaki yaprak/güneş ikonundan örneklenen renklerdir.
// Karakterin adı "Beku"dur; logodaki yeşil yaprak biçiminden esinlenerek
// tasarlanmış, sade ve soyut bir maskottur (ambalajın birebir kopyası değildir).
const BEKU_COLORS = {
  leafLight: '#C6DC70',   // Yaprağın açık, sarıya yakın yeşil tonu (üst-sol)
  leafWing: '#EDEA37',    // Arkada beliren küçük vurgu yaprağı (parlak sarı-yeşil)
  leafMid: '#8BC268',     // Orta ton yeşil
  leafDark: '#169A6E'     // Logodaki "Bekunis" yazısıyla aynı koyu marka yeşili
};

// Gökyüzü geçişinde kullanılan renk durakları (t = 0 gece başlangıcı, t = 1 gündüz)
// Not: "top" (gökyüzü tepesi) rengi turuncudan direkt maviye geçmez; bu, ara
// tonların çamurlu/kirli görünmesine yol açar. Bunun yerine top rengi lacivert
// ve mor tonları üzerinden yumuşakça açık maviye geçer. Sıcak turuncu/sarı
// tonlar yalnızca ufuk (horizon) renginde kullanılır.
const SKY_STOPS = [
  { t: 0.00, top: '#080D1E', horizon: COLORS.nightNavyDeep },
  { t: 0.25, top: COLORS.nightNavyDeep, horizon: COLORS.nightBlue },
  { t: 0.50, top: COLORS.nightBlue, horizon: COLORS.nightPurple },
  { t: 0.68, top: COLORS.nightPurple, horizon: COLORS.sunriseOrange },
  { t: 0.84, top: '#7886A4', horizon: COLORS.sunriseYellow },
  { t: 1.00, top: COLORS.sunriseLightBlue, horizon: COLORS.sunriseOffWhite }
];


/* ============================================================
   BÖLÜM 2 — EKRAN YÖNETİMİ
   Sayfadaki her "screen" (bölüm) burada açılıp kapatılır.
   ============================================================ */
const screens = {};
document.querySelectorAll('.screen').forEach(el => {
  screens[el.dataset.screen] = el;
});

function showScreen(name) {
  Object.values(screens).forEach(el => el.classList.remove('is-active'));
  if (screens[name]) {
    screens[name].classList.add('is-active');
  }
  // Ekran değişince oyun döngüsü dışında kalan ekranlarda klavye odağını
  // ana başlığa taşımak erişilebilirlik için faydalıdır.
  const heading = screens[name] ? screens[name].querySelector('h1, h2') : null;
  if (heading) {
    heading.setAttribute('tabindex', '-1');
  }
}


/* ============================================================
   BÖLÜM 3 — LOCALSTORAGE YÖNETİMİ (KULLANICI PROFİLİ)
   ============================================================ */
const PROFILE_KEY = 'bekunisRahatCikisProfile';

function getDefaultProfile() {
  return {
    firstName: '',
    lastName: '',
    specialty: '',
    institution: '',
    city: '',
    highScore: 0,
    totalGames: 0,
    completedGames: 0,
    totalNightEnergy: 0,
    highestLevel: 0,
    bestCompletionTime: null,
    lastPlayedAt: ''
  };
}

function loadProfile() {
  try {
    const raw = localStorage.getItem(PROFILE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || !parsed.firstName) return null;
    return parsed;
  } catch (err) {
    console.error('Profil okunamadı:', err);
    return null;
  }
}

function saveProfile(profile) {
  try {
    localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
  } catch (err) {
    console.error('Profil kaydedilemedi:', err);
  }
}

// GELECEKTE API BAĞLANTISI:
// Bu alanda kullanıcı profili ve skor bilgileri güvenli bir sunucuya
// gönderilebilir. Örn: fetch('/api/profil', { method: 'POST', body: ... })

let currentProfile = loadProfile();

function refreshStartScreenProfileUI() {
  const welcomeBox = document.getElementById('user-welcome');
  if (!currentProfile) {
    welcomeBox.hidden = true;
    return;
  }
  welcomeBox.hidden = false;
  document.getElementById('welcome-name').textContent =
    `Dr. ${currentProfile.firstName} ${currentProfile.lastName}`.trim();
  document.getElementById('stat-highscore').textContent = currentProfile.highScore;
  document.getElementById('stat-completed').textContent = currentProfile.completedGames;
  document.getElementById('stat-energy').textContent = currentProfile.totalNightEnergy;
  document.getElementById('stat-level').textContent = currentProfile.highestLevel;
}

function updateProfileAfterGame({ completed, finalScore, energyCollected, highestLevelReached, completionTimeSeconds }) {
  if (!currentProfile) currentProfile = getDefaultProfile();
  currentProfile.totalGames += 1;
  if (completed) currentProfile.completedGames += 1;
  currentProfile.totalNightEnergy += energyCollected;
  currentProfile.highestLevel = Math.max(currentProfile.highestLevel, highestLevelReached);
  currentProfile.highScore = Math.max(currentProfile.highScore, Math.round(finalScore));
  if (completed) {
    currentProfile.bestCompletionTime = (currentProfile.bestCompletionTime === null)
      ? completionTimeSeconds
      : Math.min(currentProfile.bestCompletionTime, completionTimeSeconds);
  }
  currentProfile.lastPlayedAt = new Date().toISOString();
  saveProfile(currentProfile);
  refreshStartScreenProfileUI();
}

function resetProfile() {
  localStorage.removeItem(PROFILE_KEY);
  currentProfile = null;
  refreshStartScreenProfileUI();
}


/* ============================================================
   BÖLÜM 4 — KULLANICI KAYIT YÖNETİMİ
   ============================================================ */
const formRegister = document.getElementById('form-register');
const registerWarning = document.getElementById('register-warning');

formRegister.addEventListener('submit', function (e) {
  e.preventDefault();

  const firstName = document.getElementById('reg-firstname').value.trim();
  const lastName = document.getElementById('reg-lastname').value.trim();
  const specialty = document.getElementById('reg-specialty').value.trim();
  const institution = document.getElementById('reg-institution').value.trim();
  const city = document.getElementById('reg-city').value.trim();

  if (!firstName || !lastName || !specialty || !institution || !city) {
    registerWarning.hidden = false;
    return;
  }
  registerWarning.hidden = true;

  currentProfile = getDefaultProfile();
  currentProfile.firstName = firstName;
  currentProfile.lastName = lastName;
  currentProfile.specialty = specialty;
  currentProfile.institution = institution;
  currentProfile.city = city;
  saveProfile(currentProfile);
  refreshStartScreenProfileUI();

  beginGameSession();
});

// "Geceyi Başlat" tıklanınca: profil zaten varsa doğrudan oyuna başla,
// yoksa önce kayıt ekranını göster.
function goToGameOrRegister() {
  ensureAudioContext();
  if (currentProfile) {
    beginGameSession();
  } else {
    showScreen('register');
  }
}


/* ============================================================
   BÖLÜM 5 — SES YÖNETİMİ (WEB AUDIO API)
   Harici ses dosyası kullanılmaz; kısa sesler anlık olarak üretilir.
   ============================================================ */
let audioCtx = null;
let soundEnabled = true;

function ensureAudioContext() {
  if (audioCtx) return;
  try {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    audioCtx = new AudioContextClass();
  } catch (err) {
    console.error('Web Audio API başlatılamadı:', err);
  }
}

function playTone(freq, durationMs, type, volume, delayMs) {
  if (!soundEnabled || !audioCtx) return;
  const startTime = audioCtx.currentTime + (delayMs || 0) / 1000;
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = type || 'sine';
  osc.frequency.setValueAtTime(freq, startTime);
  gain.gain.setValueAtTime(0.0001, startTime);
  gain.gain.exponentialRampToValueAtTime(volume || 0.18, startTime + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, startTime + durationMs / 1000);
  osc.connect(gain);
  gain.connect(audioCtx.destination);
  osc.start(startTime);
  osc.stop(startTime + durationMs / 1000 + 0.02);
}

function sfxJump() { playTone(520, 110, 'triangle', 0.15); playTone(700, 90, 'triangle', 0.1, 30); }
function sfxEnergy() { playTone(784, 90, 'sine', 0.16); playTone(988, 120, 'sine', 0.14, 70); }
function sfxLevelUp() { playTone(523, 100, 'sine', 0.15); playTone(659, 100, 'sine', 0.15, 90); playTone(784, 160, 'sine', 0.16, 180); }
function sfxSunrise() { playTone(392, 260, 'sine', 0.1); playTone(523, 260, 'sine', 0.12, 120); playTone(659, 380, 'sine', 0.12, 240); }
function sfxHit() { playTone(160, 220, 'square', 0.14); playTone(90, 260, 'square', 0.12, 60); }
function sfxSuccess() { playTone(523, 140, 'sine', 0.16); playTone(659, 140, 'sine', 0.16, 120); playTone(784, 140, 'sine', 0.16, 240); playTone(1046, 320, 'sine', 0.18, 360); }

// Beku yerdeyken duyulan yumuşak adım sesi. İki ayak arasında hafifçe
// değişen bir ton kullanılır, böylece tek düze bir "tık tık" yerine daha
// doğal bir yürüyüş hissi oluşur.
function sfxFootstep(footIndex) {
  const freq = footIndex === 0 ? 145 : 165;
  playTone(freq, 55, 'triangle', 0.05);
}

function updateSoundToggleButtons() {
  const buttons = [document.getElementById('btn-sound-toggle'), document.getElementById('btn-sound-toggle-game')];
  buttons.forEach(btn => {
    if (!btn) return;
    btn.setAttribute('aria-pressed', String(soundEnabled));
    btn.setAttribute('aria-label', soundEnabled ? 'Sesi kapat' : 'Sesi aç');
    const icon = btn.querySelector('.sound-icon');
    if (icon) icon.textContent = soundEnabled ? '🔊' : '🔇';
    const text = btn.querySelector('.sound-text');
    if (text) text.textContent = soundEnabled ? 'Ses açık' : 'Ses kapalı';
  });
}

function toggleSound() {
  soundEnabled = !soundEnabled;
  ensureAudioContext();
  updateSoundToggleButtons();
  if (soundEnabled) {
    if (state && state.running && !state.finishing) playMusic();
  } else {
    bgMusic.pause();
  }
}

document.getElementById('btn-sound-toggle').addEventListener('click', toggleSound);
document.getElementById('btn-sound-toggle-game').addEventListener('click', toggleSound);


/* ============================================================
   BÖLÜM 5B — ARKA PLAN MÜZİĞİ
   Bu bölüm, kendi oluşturduğunuz bir şarkıyı (örneğin Suno ile
   üretilmiş "Bekunis Ritmi") oyun boyunca arka planda çalar.
   ÖNEMLİ: Şarkı dosyasını buraya Claude otomatik ekleyemez; dosyayı
   kendi Suno hesabınızdan indirip assets/bekunis-ritmi.mp3 olarak
   kaydetmeniz gerekir (adımlar için README.md'ye bakın). Dosya orada
   değilse oyun hiçbir hataya düşmeden, yalnızca müziksiz çalışmaya
   devam eder.
   ============================================================ */
const bgMusic = new Audio();
bgMusic.src = GAME_CONFIG.musicSrc;
bgMusic.loop = true;
bgMusic.preload = 'auto';
bgMusic.volume = 0.55;
let musicFadeInterval = null;

// Şarkının gerçek uzunluğu öğrenilince, level sürelerini kendi oranlarını
// koruyarak bu uzunluğa göre otomatik yeniden ölçekler.
bgMusic.addEventListener('loadedmetadata', function () {
  const songSeconds = bgMusic.duration;
  if (isFinite(songSeconds) && songSeconds > 0) {
    rescaleLevelDurationsToMusic(songSeconds);
  }
});

bgMusic.addEventListener('error', function (event) {
  console.error(
    'Müzik dosyası yüklenemedi:',
    GAME_CONFIG.musicSrc,
    bgMusic.error,
    event
  );
});

function rescaleLevelDurationsToMusic(songSeconds) {
  const target = clamp(songSeconds, GAME_CONFIG.minTotalDuration, GAME_CONFIG.maxTotalDuration);
  const currentTotal = getTotalDuration();
  if (currentTotal <= 0) return;
  const scale = target / currentTotal;
  for (let i = 1; i <= LEVEL_COUNT; i++) {
    const key = 'level' + i;
    GAME_CONFIG.levelDurations[key] = Math.max(4, GAME_CONFIG.levelDurations[key] * scale);
  }
  recomputeLevelInfo();
}

function playMusic() {
  if (!soundEnabled) return;
  try {
    bgMusic.volume = 0.55;
    bgMusic.currentTime = 0;
    const playPromise = bgMusic.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(function (error) {
  console.error('Müzik çalınamadı:', error);
});
    }
  } catch (err) {
    console.error('Müzik başlatılamadı:', err);
  }
}

function stopMusic() {
  if (musicFadeInterval) { clearInterval(musicFadeInterval); musicFadeInterval = null; }
  bgMusic.pause();
  bgMusic.currentTime = 0;
  bgMusic.volume = 0.55;
}

function fadeOutMusic(durationMs) {
  if (musicFadeInterval) clearInterval(musicFadeInterval);
  const steps = 20;
  const stepTime = durationMs / steps;
  const startVolume = bgMusic.volume || 0.55;
  let stepCount = 0;
  musicFadeInterval = setInterval(function () {
    stepCount++;
    bgMusic.volume = Math.max(0, startVolume * (1 - stepCount / steps));
    if (stepCount >= steps) {
      clearInterval(musicFadeInterval);
      musicFadeInterval = null;
      bgMusic.pause();
      bgMusic.currentTime = 0;
      bgMusic.volume = startVolume;
    }
  }, stepTime);
}


/* ============================================================
   BÖLÜM 6 — CANVAS KURULUMU VE BOYUTLANDIRMA
   ============================================================ */
const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');
let dpr = Math.max(1, window.devicePixelRatio || 1);
let viewW = 0, viewH = 0;
let scaleFactor = 1; // referenceWidth'e göre ölçek

function resizeCanvas() {
  const wrap = canvas.parentElement;
  viewW = wrap.clientWidth;
  viewH = wrap.clientHeight;
  dpr = Math.max(1, window.devicePixelRatio || 1);
  canvas.width = Math.round(viewW * dpr);
  canvas.height = Math.round(viewH * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  scaleFactor = viewW / GAME_CONFIG.referenceWidth;

  // Dar/kısa ekranlarda (yatay mod önerisi) ipucu göster.
  const hint = document.getElementById('landscape-hint');
  if (hint) {
    const isPortraitPhone = window.innerWidth < 520 && window.innerHeight > window.innerWidth;
    hint.hidden = !(isPortraitPhone && screens.game.classList.contains('is-active'));
  }
}
window.addEventListener('resize', resizeCanvas);
window.addEventListener('orientationchange', () => setTimeout(resizeCanvas, 200));


/* ============================================================
   BÖLÜM 7 — OYUN DURUMU (STATE)
   ============================================================ */
const GROUND_HEIGHT_RATIO = 0.16; // Yerin ekran yüksekliğine oranı

let state = null; // beginGameSession() içinde doldurulur

function getGroundY() {
  return viewH - viewH * GROUND_HEIGHT_RATIO;
}

function getTotalDuration() {
  let sum = 0;
  for (let i = 1; i <= LEVEL_COUNT; i++) sum += GAME_CONFIG.levelDurations['level' + i];
  return sum;
}

function createInitialState() {
  return {
    running: false,
    finishing: false,
    elapsed: 0,          // saniye
    totalDuration: getTotalDuration(),
    level: 1,
    score: 0,
    energyCollected: 0,
    seenObstacleTypes: new Set(),
    player: {
      x: 0, y: 0, vy: 0, radius: 0, onGround: true
    },
    obstacles: [],
    energyOrbs: [],
    floatingTexts: [],
    distanceSinceLastObstacle: 0,
    nextObstacleGap: 0,
    nextEnergyIn: 0,
    parallaxOffset: 0,
    lastLevelShown: 0,
    interstitialUntil: 0,
    interstitialText: '',
    nextFootstepIn: 0,
    footstepFoot: 0
  };
}


/* ============================================================
   BÖLÜM 8 — LEVEL BİLGİLERİ
   LEVEL_INFO, "recomputeLevelInfo()" çağrılarak GAME_CONFIG'ten yeniden
   hesaplanır. Bu sayede müzik dosyasının gerçek uzunluğu öğrenildiğinde
   (bkz. BÖLÜM 5B) level süreleri otomatik olarak yeniden ölçeklenebilir.
   ============================================================ */
const LEVEL_COUNT = 6;

const LEVEL_META = {
  1: { title: 'Gece Başlıyor', sub: 'Engelleri aş ve ritmi yakala.' },
  2: { title: 'Gece Çalışıyor', sub: 'Akışı koru ve enerjileri topla.' },
  3: { title: 'Gece Derinleşiyor', sub: 'Ritmini kaybetme, gece daha sürüyor.' },
  4: { title: 'Sabah Yaklaşıyor', sub: 'Biraz daha ilerle, gün doğmak üzere.' },
  5: { title: 'Gün Doğuyor', sub: 'Ufuk aydınlanıyor, az kaldı.' },
  6: { title: 'Günü Kurtar', sub: "Rahat Çıkış'a ulaş." }
};

let LEVEL_INFO = {};

function recomputeLevelInfo() {
  let cumulative = 0;
  const info = {};
  for (let i = 1; i <= LEVEL_COUNT; i++) {
    cumulative += GAME_CONFIG.levelDurations['level' + i];
    info[i] = {
      title: LEVEL_META[i].title,
      sub: LEVEL_META[i].sub,
      speed: GAME_CONFIG.levelSpeeds['level' + i],
      end: (i === LEVEL_COUNT) ? Infinity : cumulative
    };
  }
  LEVEL_INFO = info;
}
recomputeLevelInfo();

const OBSTACLE_TYPES_BY_LEVEL = {
  1: ['routine', 'inactivity'],
  2: ['routine', 'inactivity', 'travel'],
  3: ['routine', 'inactivity', 'travel', 'workload'],
  4: ['routine', 'inactivity', 'travel', 'workload'],
  5: ['routine', 'inactivity', 'travel', 'workload'],
  6: ['routine', 'inactivity', 'travel', 'workload']
};

const OBSTACLE_LABELS = {
  routine: 'Rutin Değişikliği',
  inactivity: 'Hareketsizlik',
  travel: 'Seyahat',
  workload: 'Günlük Yoğunluk'
};

function getLevelForElapsed(elapsed) {
  for (let i = 1; i < LEVEL_COUNT; i++) {
    if (elapsed < LEVEL_INFO[i].end) return i;
  }
  return LEVEL_COUNT;
}


/* ============================================================
   BÖLÜM 9 — OYUN BAŞLATMA
   ============================================================ */
function beginGameSession() {
  showScreen('game');
  resizeCanvas();
  resetGameState();
  showLevelBanner(LEVEL_INFO[1].title, LEVEL_INFO[1].sub);
  state.running = true;
  lastFrameTime = performance.now();
  requestAnimationFrame(gameLoop);
  playMusic();
}

/* ============================================================
   BÖLÜM 10 — OYUN SIFIRLAMA
   ============================================================ */
function resetGameState() {
  state = createInitialState();
  const groundY = getGroundY();
  state.player.radius = Math.max(16, 22 * scaleFactor);
  state.player.x = viewW * 0.18;
  state.player.y = groundY - state.player.radius;
  state.player.vy = 0;
  state.player.onGround = true;
  state.nextObstacleGap = randomBetween(GAME_CONFIG.obstacleMinGap, GAME_CONFIG.obstacleMaxGap) * scaleFactor;
  state.nextEnergyIn = randomBetween(GAME_CONFIG.energyMinInterval, GAME_CONFIG.energyMaxInterval);
  state.nextFootstepIn = GAME_CONFIG.footstepBaseIntervalMs / 1000;
  state.footstepFoot = 0;
  updateHud();
}

function randomBetween(min, max) { return min + Math.random() * (max - min); }


/* ============================================================
   BÖLÜM 11 — GİRİŞ (ZIPLAMA) YÖNETİMİ
   ============================================================ */
function handleJumpInput() {
  if (!state || !state.running || state.finishing) return;
  if (state.player.onGround) {
    const jumpVelocityPerSecond = GAME_CONFIG.jumpForce * 60;
    state.player.vy = -jumpVelocityPerSecond;
    state.player.onGround = false;
    sfxJump();
  }
}

window.addEventListener('keydown', function (e) {
  if (e.code === 'Space' || e.code === 'ArrowUp') {
    e.preventDefault();
    handleJumpInput();
  }
});

canvas.addEventListener('mousedown', handleJumpInput);
canvas.addEventListener('touchstart', function (e) {
  e.preventDefault();
  handleJumpInput();
}, { passive: false });


/* ============================================================
   BÖLÜM 12 — ANA OYUN DÖNGÜSÜ
   ============================================================ */
let lastFrameTime = 0;

function gameLoop(now) {
  if (!state || !state.running) return;
  let dt = (now - lastFrameTime) / 1000;
  lastFrameTime = now;
  dt = Math.min(dt, 0.05); // Sekme arka plandayken büyük sıçramaları engelle

  update(dt);
  render();

  if (state.running) {
    requestAnimationFrame(gameLoop);
  }
}

function update(dt) {
  if (state.finishing) {
    updateFloatingTexts(dt);
    return;
  }

  state.elapsed += dt;

  const newLevel = getLevelForElapsed(state.elapsed);
  if (newLevel !== state.level) {
    onLevelChange(state.level, newLevel);
    state.level = newLevel;
  }

  updatePlayerPhysics(dt);
  updateWorldObjects(dt);
  updateFootsteps(dt);
  spawnObstacleIfNeeded(dt);
  spawnEnergyIfNeeded(dt);
  checkCollisions();
  updateScore(dt);
  updateFloatingTexts(dt);
  updateHud();

  if (state.elapsed >= state.totalDuration && !state.finishing) {
    beginFinishSequence();
  }
}


/* ============================================================
   BÖLÜM 13 — KARAKTER HAREKETİ VE YER ÇEKİMİ
   ============================================================ */
function updatePlayerPhysics(dt) {
  const groundY = getGroundY();
  const p = state.player;
  const gravityPerSecondSq = GAME_CONFIG.gravity * 60 * 60;

  if (!p.onGround) {
    p.vy += gravityPerSecondSq * dt;
    p.y += p.vy * dt;
    const floorY = groundY - p.radius;
    if (p.y >= floorY) {
      p.y = floorY;
      p.vy = 0;
      p.onGround = true;
    }
  } else {
    p.y = groundY - p.radius;
  }
}

// Beku yerdeyken düzenli aralıklarla adım sesi çalar. Aralık, o anki level
// hızına göre otomatik ayarlanır (oyun hızlandıkça adımlar da sıklaşır).
function updateFootsteps(dt) {
  if (!state.player.onGround) return;
  state.nextFootstepIn -= dt;
  if (state.nextFootstepIn <= 0) {
    sfxFootstep(state.footstepFoot);
    state.footstepFoot = state.footstepFoot === 0 ? 1 : 0;
    const speedRatio = LEVEL_INFO[state.level].speed / GAME_CONFIG.levelSpeeds.level1;
    const interval = (GAME_CONFIG.footstepBaseIntervalMs / 1000) / speedRatio;
    state.nextFootstepIn = interval;
  }
}


/* ============================================================
   BÖLÜM 14 — DÜNYANIN KAYMASI (ENGEL / ENERJİ HAREKETİ)
   ============================================================ */
function getCurrentSpeedPxPerSecond() {
  const levelSpeed = LEVEL_INFO[state.level].speed;
  return levelSpeed * 60 * scaleFactor;
}

function updateWorldObjects(dt) {
  const speed = getCurrentSpeedPxPerSecond();
  const dx = speed * dt;

  state.parallaxOffset += dx;

  state.obstacles.forEach(o => { o.x -= dx; });
  state.obstacles = state.obstacles.filter(o => o.x + o.width > -40);

  state.energyOrbs.forEach(o => { o.x -= dx; });
  state.energyOrbs = state.energyOrbs.filter(o => o.x > -40 && !o.collected);

  state.distanceSinceLastObstacle += dx;
}


/* ============================================================
   BÖLÜM 15 — ENGEL ÜRETİMİ
   ============================================================ */
function spawnObstacleIfNeeded(dt) {
  if (state.elapsed < GAME_CONFIG.obstacleStartDelay) return;
  if (state.totalDuration - state.elapsed <= GAME_CONFIG.obstacleStopBeforeFinish) return;

  if (state.distanceSinceLastObstacle >= state.nextObstacleGap) {
    spawnObstacle();
    state.distanceSinceLastObstacle = 0;
    const levelKey = 'level' + state.level;
    const multiplier = GAME_CONFIG.levelObstacleGapMultiplier[levelKey] || 1;
    state.nextObstacleGap = randomBetween(GAME_CONFIG.obstacleMinGap, GAME_CONFIG.obstacleMaxGap) * multiplier * scaleFactor;
  }
}

function spawnObstacle() {
  const types = OBSTACLE_TYPES_BY_LEVEL[state.level];
  const type = types[Math.floor(Math.random() * types.length)];
  const groundY = getGroundY();

  const width = Math.round(randomBetween(34, 42) * scaleFactor);
  const height = Math.round(randomBetween(38, 50) * scaleFactor);

  const isFirstOfType = !state.seenObstacleTypes.has(type);
  if (isFirstOfType) state.seenObstacleTypes.add(type);

  state.obstacles.push({
    type,
    x: viewW + width,
    y: groundY - height,
    width,
    height,
    labelUntil: isFirstOfType ? performance.now() + 1000 : 0
  });
}


/* ============================================================
   BÖLÜM 16 — GECE ENERJİSİ ÜRETİMİ
   ============================================================ */
function spawnEnergyIfNeeded(dt) {
  state.nextEnergyIn -= dt;
  if (state.nextEnergyIn <= 0) {
    spawnEnergyOrb();
    state.nextEnergyIn = randomBetween(GAME_CONFIG.energyMinInterval, GAME_CONFIG.energyMaxInterval);
  }
}

function spawnEnergyOrb() {
  const groundY = getGroundY();
  const jumpVelocityPerSecond = GAME_CONFIG.jumpForce * 60;
  const gravityPerSecondSq = GAME_CONFIG.gravity * 60 * 60;
  const maxJumpHeight = (jumpVelocityPerSecond * jumpVelocityPerSecond) / (2 * gravityPerSecondSq);

  // Enerji, karakterin ya yerden ya da hafif bir zıplamayla ulaşabileceği
  // bir yükseklikte belirir.
  const heightAboveGround = randomBetween(0.15, 0.55) * maxJumpHeight;
  const radius = Math.max(9, 12 * scaleFactor);

  // Yaklaşan bir engelle çakışmasın diye, en son üretilen engelin çok
  // yakınına enerji koymuyoruz.
  const lastObstacle = state.obstacles[state.obstacles.length - 1];
  let spawnX = viewW + 60;
  if (lastObstacle && Math.abs((lastObstacle.x) - spawnX) < 120 * scaleFactor) {
    spawnX += 140 * scaleFactor;
  }

  state.energyOrbs.push({
    x: spawnX,
    y: groundY - radius - heightAboveGround,
    radius,
    collected: false,
    pulse: Math.random() * Math.PI * 2
  });
}


/* ============================================================
   BÖLÜM 17 — ÇARPIŞMA KONTROLÜ
   ============================================================ */
function checkCollisions() {
  const p = state.player;

  // Engellerle çarpışma (dikdörtgen - daire yaklaşık kontrolü)
  // Not: Çarpışma kutusu, engelin göründüğü boyuttan kasıtlı olarak biraz
  // küçük tutulur (forgiving hitbox). Bu, oyuncu tam zamanında zıplamasa
  // bile "haksız" bir çarpışma hissi yaşanmasını engeller ve Level 1'in
  // kolay ve öğretici kalmasını sağlar.
  const hitboxPadX = p.radius * 0.9;
  const hitboxPadTop = p.radius * 0.7;
  const effectivePlayerRadius = p.radius * 0.72;

  for (const o of state.obstacles) {
    const hx = o.x + hitboxPadX * 0.5;
    const hy = o.y + hitboxPadTop;
    const hw = Math.max(4, o.width - hitboxPadX);
    const hh = Math.max(4, o.height - hitboxPadTop * 0.5);

    const closestX = clamp(p.x, hx, hx + hw);
    const closestY = clamp(p.y, hy, hy + hh);
    const dx = p.x - closestX;
    const dy = p.y - closestY;
    if ((dx * dx + dy * dy) < (effectivePlayerRadius * effectivePlayerRadius)) {
      onPlayerHit();
      return;
    }
  }

  // Gece Enerjisi toplama (daire - daire kontrolü)
  for (const orb of state.energyOrbs) {
    if (orb.collected) continue;
    const dx = p.x - orb.x;
    const dy = p.y - orb.y;
    const distSq = dx * dx + dy * dy;
    const r = p.radius + orb.radius;
    if (distSq < r * r) {
      collectEnergyOrb(orb);
    }
  }
}

function clamp(val, min, max) { return Math.max(min, Math.min(max, val)); }

function collectEnergyOrb(orb) {
  orb.collected = true;
  state.energyCollected += 1;
  state.score += GAME_CONFIG.energyScore;
  sfxEnergy();
  addFloatingText('+' + GAME_CONFIG.energyScore, orb.x, orb.y, COLORS.sunriseYellow);
}


/* ============================================================
   BÖLÜM 18 — LEVEL YÖNETİMİ VE GEÇİŞLERİ
   ============================================================ */
let pendingLevelBannerTimeout = null;

function onLevelChange(oldLevel, newLevel) {
  const levelKey = 'level' + oldLevel;
  state.score += GAME_CONFIG.levelBonuses[levelKey] || 0;
  addFloatingText('+' + (GAME_CONFIG.levelBonuses[levelKey] || 0) + ' level bonusu', viewW / 2, viewH * 0.3, COLORS.sunriseYellow);

  if (pendingLevelBannerTimeout) { clearTimeout(pendingLevelBannerTimeout); pendingLevelBannerTimeout = null; }

  if (oldLevel === 1 && newLevel === 2) {
    showInterstitial('Gece ilerliyor.', 900);
    pendingLevelBannerTimeout = setTimeout(() => {
      showLevelBanner(LEVEL_INFO[2].title, LEVEL_INFO[2].sub);
    }, 900);
  } else {
    showLevelBanner(LEVEL_INFO[newLevel].title, LEVEL_INFO[newLevel].sub);
  }

  // Not: Genel "level yükseldi" sesi zaten showLevelBanner() içinde otomatik
  // çalar. Burada yalnızca gerçek gün doğumu anına (Level 5 — Gün Doğuyor)
  // özel, daha sıcak bir ton ekleniyor.
  if (newLevel === 5) sfxSunrise();
}

let levelBannerTimeout = null;
function showLevelBanner(title, sub) {
  const banner = document.getElementById('level-banner');
  document.getElementById('level-banner-title').textContent = title;
  document.getElementById('level-banner-sub').textContent = sub;
  banner.hidden = false;
  document.getElementById('level-label').textContent = title;
  if (levelBannerTimeout) clearTimeout(levelBannerTimeout);
  levelBannerTimeout = setTimeout(() => { banner.hidden = true; }, 1600);
  if (title !== LEVEL_INFO[1].title) sfxLevelUp();
}

function showInterstitial(text, durationMs) {
  const banner = document.getElementById('level-banner');
  document.getElementById('level-banner-title').textContent = text;
  document.getElementById('level-banner-sub').textContent = '';
  banner.hidden = false;
  if (levelBannerTimeout) clearTimeout(levelBannerTimeout);
  levelBannerTimeout = setTimeout(() => { banner.hidden = true; }, durationMs);
}


/* ============================================================
   BÖLÜM 19 — SKOR HESAPLAMA
   ============================================================ */
function updateScore(dt) {
  state.score += GAME_CONFIG.survivalScorePerSecond * dt;
}

function updateHud() {
  document.getElementById('hud-score').textContent = Math.round(state.score);
  document.getElementById('hud-energy').textContent = state.energyCollected;

  const progress = clamp(state.elapsed / state.totalDuration, 0, 1);
  document.getElementById('progress-fill').style.width = (progress * 100) + '%';
  document.getElementById('progress-dot').style.left = (progress * 100) + '%';
}


/* ============================================================
   BÖLÜM 20 — YÜZEN PUAN YAZILARI (+25 vb.)
   ============================================================ */
function addFloatingText(text, x, y, color) {
  state.floatingTexts.push({ text, x, y, color, age: 0, life: 700 });
}

function updateFloatingTexts(dt) {
  state.floatingTexts.forEach(ft => { ft.age += dt * 1000; });
  state.floatingTexts = state.floatingTexts.filter(ft => ft.age < ft.life);
}


/* ============================================================
   BÖLÜM 21 — ÇARPIŞMA SONRASI (BAŞARISIZLIK)
   ============================================================ */
function onPlayerHit() {
  if (!state.running) return;
  state.running = false;
  sfxHit();
  fadeOutMusic(500);

  updateProfileAfterGame({
    completed: false,
    finalScore: state.score,
    energyCollected: state.energyCollected,
    highestLevelReached: state.level,
    completionTimeSeconds: null
  });

  showFailScreen();
}

function showFailScreen() {
  document.getElementById('fail-level').textContent = state.level + ' / ' + LEVEL_COUNT;
  document.getElementById('fail-score').textContent = Math.round(state.score);
  document.getElementById('fail-energy').textContent = state.energyCollected;
  document.getElementById('fail-highscore').textContent = currentProfile ? currentProfile.highScore : 0;
  showScreen('fail');
}


/* ============================================================
   BÖLÜM 22 — RAHAT ÇIKIŞ / BAŞARI EKRANI
   ============================================================ */
function beginFinishSequence() {
  state.finishing = true;
  state.finishStartedAt = performance.now();
  raceFinish(currentProfile.firstName + " " + currentProfile.lastName);
  sfxSuccess();
  fadeOutMusic(1200);
}

function completeFinishSequence() {
  state.running = false;
  state.score += GAME_CONFIG.finishBonus;

  updateProfileAfterGame({
    completed: true,
    finalScore: state.score,
    energyCollected: state.energyCollected,
    highestLevelReached: LEVEL_COUNT,
    completionTimeSeconds: Math.round(state.elapsed)
  });

  showSuccessScreen();
}

function showSuccessScreen() {
  document.getElementById('success-score').textContent = Math.round(state.score);
  document.getElementById('success-energy').textContent = state.energyCollected;
  document.getElementById('success-time').textContent = Math.round(state.elapsed) + ' sn';
  document.getElementById('success-highscore').textContent = currentProfile ? currentProfile.highScore : 0;
  document.getElementById('success-levels').textContent = LEVEL_COUNT + '/' + LEVEL_COUNT;
  showScreen('success');
}


/* ============================================================
   BÖLÜM 23 — GECE-GÜNDÜZ GEÇİŞİ VE ÇİZİM (RENDER)
   ============================================================ */
function hexToRgb(hex) {
  const v = hex.replace('#', '');
  return {
    r: parseInt(v.substring(0, 2), 16),
    g: parseInt(v.substring(2, 4), 16),
    b: parseInt(v.substring(4, 6), 16)
  };
}
function rgbToCss(rgb) { return `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`; }
function lerpColor(hexA, hexB, t) {
  const a = hexToRgb(hexA), b = hexToRgb(hexB);
  return rgbToCss({
    r: Math.round(a.r + (b.r - a.r) * t),
    g: Math.round(a.g + (b.g - a.g) * t),
    b: Math.round(a.b + (b.b - a.b) * t)
  });
}

function getSkyColors(t) {
  for (let i = 0; i < SKY_STOPS.length - 1; i++) {
    const cur = SKY_STOPS[i], next = SKY_STOPS[i + 1];
    if (t >= cur.t && t <= next.t) {
      const localT = (t - cur.t) / (next.t - cur.t || 1);
      return { top: lerpColor(cur.top, next.top, localT), horizon: lerpColor(cur.horizon, next.horizon, localT) };
    }
  }
  const last = SKY_STOPS[SKY_STOPS.length - 1];
  return { top: last.top, horizon: last.horizon };
}

function render() {
  const t = clamp(state.elapsed / state.totalDuration, 0, 1);
  drawSky(t);
  drawParallaxHills(t);
  drawGround(t);
  drawObstacles();
  drawEnergyOrbs();
  drawPlayer(t);
  drawFloatingTexts();
  if (state.finishing) {
    drawGate(t);
  }
  if (state.finishing) {
    const elapsedSinceFinish = performance.now() - state.finishStartedAt;
    if (elapsedSinceFinish > 550) {
      completeFinishSequence();
    }
  }
}

function drawSky(t) {
  const { top, horizon } = getSkyColors(t);
  const grad = ctx.createLinearGradient(0, 0, 0, viewH);
  grad.addColorStop(0, top);
  grad.addColorStop(1, horizon);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, viewW, viewH);

  drawStars(t);
  drawMoon(t);
  drawSun(t);
}

// Yıldızlar sabit bir desene sahiptir, her karede yeniden hesaplanmaz.
let starField = null;
function ensureStarField() {
  if (starField && starField.w === viewW && starField.h === viewH) return;
  const stars = [];
  for (let i = 0; i < 40; i++) {
    stars.push({
      x: Math.random() * viewW,
      y: Math.random() * viewH * 0.55,
      r: Math.random() * 1.6 + 0.5
    });
  }
  starField = { w: viewW, h: viewH, stars };
}
function drawStars(t) {
  const opacity = clamp(1 - t / 0.5, 0, 1);
  if (opacity <= 0) return;
  ensureStarField();
  ctx.save();
  ctx.globalAlpha = opacity;
  ctx.fillStyle = COLORS.white;
  starField.stars.forEach(s => {
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.restore();
}

function drawMoon(t) {
  const opacity = clamp(1 - (t - 0.32) / 0.24, 0, 1);
  if (opacity <= 0) return;
  const x = viewW * 0.78;
  const y = viewH * 0.16;
  const r = Math.max(18, 26 * scaleFactor);
  ctx.save();
  ctx.globalAlpha = opacity;
  ctx.fillStyle = COLORS.sunriseOffWhite;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalCompositeOperation = 'destination-out';
  ctx.globalAlpha = opacity * 0.9;
  ctx.beginPath();
  ctx.arc(x - r * 0.35, y - r * 0.15, r * 0.85, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawSun(t) {
  const opacity = clamp((t - 0.48) / 0.28, 0, 1);
  if (opacity <= 0) return;
  const groundY = getGroundY();
  const riseProgress = clamp((t - 0.48) / 0.5, 0, 1);
  const x = viewW * 0.72;
  const y = groundY - riseProgress * viewH * 0.62;
  const r = Math.max(30, 46 * scaleFactor);
  ctx.save();
  ctx.globalAlpha = opacity;
  const glow = ctx.createRadialGradient(x, y, r * 0.2, x, y, r * 2.2);
  glow.addColorStop(0, COLORS.sunriseYellow);
  glow.addColorStop(1, 'rgba(255, 209, 102, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(x, y, r * 2.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = COLORS.sunriseYellow;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawParallaxHills(t) {
  const groundY = getGroundY();
  const hillColor = lerpColor(COLORS.nightBlue, COLORS.sunriseLightOrange, t);
  const offset = (state.parallaxOffset * 0.25) % (viewW * 2);
  ctx.save();
  ctx.globalAlpha = 0.5;
  ctx.fillStyle = hillColor;
  for (let i = -1; i < 3; i++) {
    const baseX = i * viewW * 0.8 - offset;
    ctx.beginPath();
    ctx.moveTo(baseX, groundY);
    ctx.quadraticCurveTo(baseX + viewW * 0.4, groundY - viewH * 0.14, baseX + viewW * 0.8, groundY);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

function drawGround(t) {
  const groundY = getGroundY();
  const groundColor = lerpColor(COLORS.nightNavyDeep, COLORS.sunriseLightOrange, Math.min(1, t * 1.1));
  ctx.fillStyle = groundColor;
  ctx.fillRect(0, groundY, viewW, viewH - groundY);

  // İnce ritim çizgisi (yol çizgisi), yolun akışını hissettirir
  const lineColor = lerpColor(COLORS.nightPurple, COLORS.sunriseOrange, t);
  ctx.save();
  ctx.globalAlpha = 0.5;
  ctx.strokeStyle = lineColor;
  ctx.lineWidth = Math.max(2, 3 * scaleFactor);
  const dashLen = 26 * scaleFactor;
  const gapLen = 22 * scaleFactor;
  const cycle = dashLen + gapLen;
  const offset = state.parallaxOffset % cycle;
  ctx.beginPath();
  for (let x = -offset; x < viewW; x += cycle) {
    ctx.moveTo(x, groundY + 10 * scaleFactor);
    ctx.lineTo(x + dashLen, groundY + 10 * scaleFactor);
  }
  ctx.stroke();
  ctx.restore();
}


/* ============================================================
   BÖLÜM 24 — KARAKTER ÇİZİMİ (BEKU)
   Beku, gerçek Bekunis logosundaki yaprak ve güneş ikonundan esinlenen,
   sade ve soyut oyun karakteridir. Ambalajın birebir kopyası değildir;
   logodaki renk paletiyle uyumlu, oyun boyutunda okunaklı hâle
   sadeleştirilmiş bir maskot yorumudur.
   ============================================================ */
function drawPlayer(t) {
  const p = state.player;
  // Güneş parıltısı, logodaki turuncu-sarı güneşle aynı renk ailesindendir.
  const glowColor = lerpColor(COLORS.accentOrange, COLORS.sunriseYellow, t * 0.6);
  const r = p.radius;

  ctx.save();

  // Hareket izi (Beku'nun taşıdığı güneş ışığının arkada bıraktığı iz)
  ctx.globalAlpha = 0.32;
  ctx.fillStyle = glowColor;
  ctx.beginPath();
  ctx.ellipse(p.x - r * 1.6, p.y + r * 0.3, r * 0.9, r * 0.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;

  // Zıplarken hafif sıkışma/gerilme efekti
  const squashY = p.onGround ? 1 : clamp(1 - Math.abs(p.vy) / 900, 0.82, 1.08);
  const squashX = 2 - squashY;

  ctx.translate(p.x, p.y);
  ctx.scale(squashX, squashY);
  ctx.rotate(-0.16); // Hafif ileri yatış: hareket hissi verir

  // --- Arkadaki küçük vurgu yaprağı (logodaki ikinci, daha küçük kanat) ---
  ctx.save();
  ctx.translate(-r * 0.28, r * 0.12);
  ctx.rotate(0.35);
  ctx.fillStyle = BEKU_COLORS.leafWing;
  ctx.globalAlpha = 0.9;
  drawLeafPath(ctx, r * 0.62);
  ctx.fill();
  ctx.restore();
  ctx.globalAlpha = 1;

  // --- Ana Beku gövdesi (yaprak formu) ---
  const bodyGrad = ctx.createLinearGradient(-r * 0.6, -r * 0.8, r * 0.5, r * 0.8);
  bodyGrad.addColorStop(0, BEKU_COLORS.leafLight);
  bodyGrad.addColorStop(0.55, BEKU_COLORS.leafMid);
  bodyGrad.addColorStop(1, BEKU_COLORS.leafDark);
  ctx.fillStyle = bodyGrad;
  ctx.shadowColor = glowColor;
  ctx.shadowBlur = 16 * scaleFactor;
  drawLeafPath(ctx, r);
  ctx.fill();
  ctx.shadowBlur = 0;

  // İnce bir marka-yeşili kontur, forma netlik katar
  ctx.strokeStyle = 'rgba(22,90,64,0.35)';
  ctx.lineWidth = Math.max(1, 1.2 * scaleFactor);
  drawLeafPath(ctx, r);
  ctx.stroke();

  // --- Beku'nun yüzü: gözler ve gülümseme ---
  // Göz aralığı yaprağın üst-orta kısmında, simetrik olarak yerleşir.
  const eyeY = -r * 0.28;
  const eyeSpacing = r * 0.26;
  const eyeR = r * 0.17;

  // Doğal bir canlılık için Beku zaman zaman kısa bir süreliğine göz kırpar.
  const blinkCycle = performance.now() % 3400;
  const isBlinking = blinkCycle > 3250;

  [-1, 1].forEach(side => {
    const ex = side * eyeSpacing;
    ctx.fillStyle = COLORS.white;
    if (isBlinking) {
      // Kapalı göz: ince bir çizgi
      ctx.strokeStyle = BEKU_COLORS.leafDark;
      ctx.lineWidth = Math.max(1, 1.4 * scaleFactor);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(ex - eyeR * 0.8, eyeY);
      ctx.lineTo(ex + eyeR * 0.8, eyeY);
      ctx.stroke();
    } else {
      // Açık göz: beyaz göz + koyu yeşil göz bebeği + küçük parlama
      ctx.beginPath();
      ctx.ellipse(ex, eyeY, eyeR, eyeR * 1.1, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = BEKU_COLORS.leafDark;
      ctx.beginPath();
      ctx.arc(ex + side * eyeR * 0.15, eyeY + eyeR * 0.15, eyeR * 0.58, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.9)';
      ctx.beginPath();
      ctx.arc(ex + side * eyeR * 0.35, eyeY - eyeR * 0.25, eyeR * 0.2, 0, Math.PI * 2);
      ctx.fill();
    }
  });

  // Gülümseme
  ctx.strokeStyle = 'rgba(22,90,64,0.7)';
  ctx.lineWidth = Math.max(1.2, 1.6 * scaleFactor);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(0, eyeY + r * 0.42, r * 0.24, Math.PI * 0.18, Math.PI * 0.82);
  ctx.stroke();

  // Parlak, cilalı görünüm için küçük bir ışık vurgusu
  ctx.globalAlpha = 0.55;
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.beginPath();
  ctx.ellipse(-r * 0.32, -r * 0.62, r * 0.14, r * 0.08, -0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;

  ctx.restore();
}

// Beku'nun yaprak formunu (0,0) merkezli, verilen yarıçapa göre çizen yardımcı
// fonksiyon. Üstte yuvarlak, altta sivri uçlu klasik bir yaprak silüetidir.
function drawLeafPath(context, r) {
  context.beginPath();
  context.moveTo(0, -r * 0.98);
  context.bezierCurveTo(r * 0.68, -r * 0.9, r * 0.62, r * 0.05, r * 0.06, r * 0.92);
  context.bezierCurveTo(-r * 0.6, r * 0.1, -r * 0.66, -r * 0.9, 0, -r * 0.98);
  context.closePath();
}


/* ============================================================
   BÖLÜM 25 — ENGEL ÇİZİMİ (İKONLAR)
   ============================================================ */
function drawObstacles() {
  state.obstacles.forEach(o => {
    ctx.save();
    ctx.translate(o.x, o.y);

    ctx.fillStyle = COLORS.nightPurple;
    ctx.strokeStyle = COLORS.accentOrange;
    ctx.lineWidth = Math.max(1.5, 2 * scaleFactor);

    roundRectPath(0, 0, o.width, o.height, 8 * scaleFactor);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = COLORS.white;
    ctx.fillStyle = COLORS.white;
    ctx.lineWidth = Math.max(1.2, 1.8 * scaleFactor);
    const cx = o.width / 2, cy = o.height / 2;

    if (o.type === 'routine') {
      // Saat ikonu
      ctx.beginPath();
      ctx.arc(cx, cy, o.width * 0.32, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx, cy - o.width * 0.22);
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + o.width * 0.16, cy);
      ctx.stroke();
    } else if (o.type === 'inactivity') {
      // Sandalye / oturma ikonu
      ctx.beginPath();
      ctx.moveTo(cx - o.width * 0.24, cy - o.height * 0.28);
      ctx.lineTo(cx - o.width * 0.24, cy + o.height * 0.28);
      ctx.lineTo(cx + o.width * 0.24, cy + o.height * 0.28);
      ctx.lineTo(cx + o.width * 0.24, cy);
      ctx.lineTo(cx - o.width * 0.02, cy);
      ctx.stroke();
    } else if (o.type === 'travel') {
      // Valiz ikonu
      roundRectPath(cx - o.width * 0.26, cy - o.height * 0.2, o.width * 0.52, o.height * 0.4, 3 * scaleFactor);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx - o.width * 0.1, cy - o.height * 0.2);
      ctx.lineTo(cx - o.width * 0.1, cy - o.height * 0.32);
      ctx.lineTo(cx + o.width * 0.1, cy - o.height * 0.32);
      ctx.lineTo(cx + o.width * 0.1, cy - o.height * 0.2);
      ctx.stroke();
    } else if (o.type === 'workload') {
      // Dosya yığını ikonu
      for (let i = 0; i < 3; i++) {
        ctx.strokeRect(cx - o.width * 0.26, cy - o.height * 0.05 + i * 6 * scaleFactor - o.height * 0.12, o.width * 0.52, o.height * 0.18);
      }
    }

    // İlk karşılaşmada kısa bilgi etiketi
    if (o.labelUntil && performance.now() < o.labelUntil) {
      ctx.save();
      ctx.fillStyle = 'rgba(10,14,28,0.82)';
      const label = OBSTACLE_LABELS[o.type];
      ctx.font = `${Math.max(11, 12 * scaleFactor)}px ${getComputedStyle(document.body).fontFamily}`;
      const textWidth = ctx.measureText(label).width;
      const padding = 8 * scaleFactor;
      roundRectPath(cx - textWidth / 2 - padding, -o.height * 0.55 - 20 * scaleFactor, textWidth + padding * 2, 24 * scaleFactor, 6 * scaleFactor);
      ctx.fill();
      ctx.fillStyle = COLORS.white;
      ctx.textAlign = 'center';
      ctx.fillText(label, cx, -o.height * 0.55 - 20 * scaleFactor + 16 * scaleFactor);
      ctx.restore();
    }

    ctx.restore();
  });
}

function roundRectPath(x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}


/* ============================================================
   BÖLÜM 26 — GECE ENERJİSİ ÇİZİMİ
   Not: Toplanabilir "Gece Enerjisi" öğeleri, kullanıcı isteği doğrultusunda
   turuncu bir parıltı yerine 💩 emojisi ile gösterilir. Puanlama ve
   toplama mekaniği (25 puan, +25 animasyonu vb.) değişmemiştir.
   ============================================================ */
function drawEnergyOrbs() {
  // Level 5-6'da (gün doğduktan sonra) parıltı sarıya döner, gece-gündüz
  // hikâyesini desteklemeye devam eder.
  const glowColor = state.level >= 5 ? COLORS.sunriseYellow : COLORS.accentOrange;

  state.energyOrbs.forEach(o => {
    if (o.collected) return;
    o.pulse += 0.12;
    const pulseScale = 1 + Math.sin(o.pulse) * 0.12;

    ctx.save();
    ctx.globalAlpha = 0.95;
    ctx.shadowColor = glowColor;
    ctx.shadowBlur = 16 * scaleFactor;
    const fontSize = Math.max(14, o.radius * 2.3 * pulseScale);
    ctx.font = fontSize + 'px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('💩', o.x, o.y);
    ctx.shadowBlur = 0;
    ctx.restore();
  });
}


/* ============================================================
   BÖLÜM 27 — YÜZEN YAZI ÇİZİMİ
   ============================================================ */
function drawFloatingTexts() {
  state.floatingTexts.forEach(ft => {
    const progress = ft.age / ft.life;
    ctx.save();
    ctx.globalAlpha = clamp(1 - progress, 0, 1);
    ctx.fillStyle = ft.color;
    ctx.font = `700 ${Math.max(13, 15 * scaleFactor)}px ${getComputedStyle(document.body).fontFamily}`;
    ctx.textAlign = 'center';
    ctx.fillText(ft.text, ft.x, ft.y - progress * 30 * scaleFactor);
    ctx.restore();
  });
}


/* ============================================================
   BÖLÜM 28 — RAHAT ÇIKIŞ KAPISI ÇİZİMİ
   ============================================================ */
function drawGate(t) {
  const groundY = getGroundY();
  const elapsedSinceFinish = performance.now() - state.finishStartedAt;
  const approachProgress = clamp(elapsedSinceFinish / 550, 0, 1);

  const gateW = Math.max(70, 110 * scaleFactor);
  const gateH = Math.max(120, 190 * scaleFactor);
  const startX = viewW + gateW;
  const endX = viewW * 0.5;
  const x = startX + (endX - startX) * easeOutCubic(approachProgress);
  const y = groundY - gateH;

  ctx.save();
  ctx.globalAlpha = 0.95;

  const glow = ctx.createRadialGradient(x, y + gateH / 2, gateW * 0.2, x, y + gateH / 2, gateW * 1.6);
  glow.addColorStop(0, 'rgba(255, 209, 102, 0.55)');
  glow.addColorStop(1, 'rgba(255, 209, 102, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(x, y + gateH / 2, gateW * 1.6, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = COLORS.sunriseYellow;
  ctx.lineWidth = Math.max(4, 6 * scaleFactor);
  roundRectPath(x - gateW / 2, y, gateW, gateH, 18 * scaleFactor);
  ctx.stroke();

  ctx.fillStyle = 'rgba(255,255,255,0.18)';
  roundRectPath(x - gateW / 2 + 6 * scaleFactor, y + 6 * scaleFactor, gateW - 12 * scaleFactor, gateH - 12 * scaleFactor, 12 * scaleFactor);
  ctx.fill();

  ctx.fillStyle = COLORS.white;
  ctx.font = `700 ${Math.max(11, 13 * scaleFactor)}px ${getComputedStyle(document.body).fontFamily}`;
  ctx.textAlign = 'center';
  ctx.fillText('Rahat Çıkış', x, y - 12 * scaleFactor);

  ctx.restore();
}

function easeOutCubic(x) { return 1 - Math.pow(1 - x, 3); }


/* ============================================================
   BÖLÜM 29 — PROFİL SIFIRLAMA ONAYI (MODAL)
   ============================================================ */
const modalReset = document.getElementById('modal-reset-confirm');
document.getElementById('btn-reset-profile').addEventListener('click', () => { modalReset.hidden = false; });
document.getElementById('btn-cancel-reset').addEventListener('click', () => { modalReset.hidden = true; });
document.getElementById('btn-confirm-reset').addEventListener('click', () => {
  resetProfile();
  modalReset.hidden = true;
});


/* ============================================================
   BÖLÜM 30 — EKRAN GEÇİŞ BUTONLARI
   ============================================================ */
document.getElementById('btn-start-night').addEventListener('click', goToGameOrRegister);
document.getElementById('btn-how-to-play').addEventListener('click', () => { showScreen('howto'); });
document.getElementById('btn-howto-back').addEventListener('click', () => { showScreen('start'); });
document.getElementById('btn-howto-start').addEventListener('click', goToGameOrRegister);

document.getElementById('btn-retry').addEventListener('click', beginGameSession);
document.getElementById('btn-fail-menu').addEventListener('click', () => { stopMusic(); showScreen('start'); });

document.getElementById('btn-replay').addEventListener('click', beginGameSession);
document.getElementById('btn-success-menu').addEventListener('click', () => { stopMusic(); showScreen('start'); });


/* ============================================================
   BÖLÜM 31 — BAŞLANGIÇ (SAYFA İLK AÇILDIĞINDA)
   ============================================================ */
function init() {
  resizeCanvas();
  refreshStartScreenProfileUI();
  updateSoundToggleButtons();
  showScreen('start');
}

init();

// GELECEKTE EKLENEBİLECEK ÖZELLİKLER:
// - Ulusal / il bazlı / branş bazlı skor tablosu için sunucudan veri çekme
// - KVKK onay kutusu ve iletişim izni toplama adımı
// - QR kod ile paylaşım ve temsilci kodu takibi
// Bu prototipte bu özellikler kasıtlı olarak devre dışı bırakılmıştır.
