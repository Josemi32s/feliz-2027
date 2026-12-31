// =========================================================
// CONFIGURACIÓN PRINCIPAL
// =========================================================
const CONFIG = {
  musicUrl: './musica2027.mp3', // déjalo en '' si solo quieres efectos
  targets: {
    'Europe/Madrid': new Date('2027-01-01T00:00:00+01:00').getTime(),
    'America/Argentina/Buenos_Aires': new Date('2027-01-01T00:00:00-03:00').getTime()
  },
  sequence: [
    { text: 'Feliz 2027', colors: ['#fff8c9', '#f9c74f', '#ff9f1c'] },
    { text: 'Mia Te Amo', colors: ['#fff0f5', '#ff5d8f', '#ffd166'] },
    { text: 'Juntos para siempre', colors: ['#e8fbff', '#64dfdf', '#ffe07d'] }
  ],
  delayBetweenTextRockets: 7.4,
  lanternMemories: [
    { title: 'Nuestras charlas', text: 'Gracias por hacer que las noches sean más hermosas con cada conversación.' },
    { title: 'Tu risa', text: 'Uno de mis recuerdos favoritos del 2026 siempre será escuchar cómo te ríes.' },
    { title: 'Estar presentes', text: 'Incluso desde lejos, aprendimos a hacernos sentir cerca cada día.' },
    { title: 'Lo que viene', text: 'Que el 2027 nos encuentre con más calma, más planes y menos kilómetros.' },
    { title: 'Un deseo bonito', text: 'Que nunca te falten motivos para sentirte orgullosa de todo lo que logras.' }
  ],
  letter: {
    badge: 'Después del gran final',
    title: 'Para empezar el 2027',
    text: '“Gracias por cada sonrisa, cada palabra y cada momento que hizo especial el 2026. Mi mayor deseo para este 2027 es que sea un año lleno de paz, metas cumplidas y muchos recuerdos nuevos que nos acerquen cada vez más.”',
    sign: 'Con mucho cariño · Feliz 2027 ✨'
  },
  wishes: {
    badge: '12 intenciones',
    title: '12 deseos para el 2027',
    items: [
      'Salud y tranquilidad cada día',
      'Risas sinceras y contagiosas',
      'Metas que se hagan realidad',
      'Lugares nuevos por descubrir',
      'Abrazos que reconforten el alma',
      'Paz mental en los días difíciles',
      'Buenas charlas hasta tarde',
      'Fuerza para cada reto nuevo',
      'Más tiempo para lo que amas',
      'Sorpresas bonitas sin aviso',
      'Proyectos que den orgullo',
      'Motivos para brindar cada mes'
    ]
  }
};

// =========================================================
// DOM Y ESTADO
// =========================================================
const canvas = document.getElementById('sky-canvas');
const ctx = canvas.getContext('2d');
const entryScreen = document.getElementById('entry-screen');
const enterBtn = document.getElementById('enter-btn');
const hudEl = document.getElementById('hud');
const kickerEl = document.getElementById('kicker');
const tzMiniEl = document.getElementById('tz-mini');
const statusMsgEl = document.getElementById('status-msg');
const letterRevealBtn = document.getElementById('letter-reveal-btn');
const toastBtn = document.getElementById('toast-btn');
const musicBtn = document.getElementById('music-btn');
const sfxBtn = document.getElementById('sfx-btn');
const hideUiBtn = document.getElementById('hide-ui-btn');
const bellOverlay = document.getElementById('bell-overlay');
const bellNumEl = document.getElementById('bell-num');
const champagneOverlay = document.getElementById('champagne-overlay');
const toastEl = document.getElementById('toast');
const modalEl = document.getElementById('modal');
const cardFrameEl = document.getElementById('card-frame');
const cardBodyEl = document.getElementById('card-body');
const closeModalBtn = document.getElementById('close-modal');
const cdD = document.getElementById('cd-d');
const cdH = document.getElementById('cd-h');
const cdM = document.getElementById('cd-m');
const cdS = document.getElementById('cd-s');

SoundEngine.init(CONFIG.musicUrl);

let w = 0;
let h = 0;
let horizonY = 0;

let stars = [];
let buildings = [];
let lanterns = [];
let rockets = [];
let particles = [];
let textParticles = [];
let shockwaves = [];
let smokePuffs = [];

let flashAlpha = 0;
let flashColor = '#ffe9a8';
let flashX = 0;
let flashY = 0;
let shakeMag = 0;

let activeTz = 'Europe/Madrid';
let celebrating = false;
let lastBellSec = null;
let sequenceIndex = 0;
let phrasesLaunched = 0;
let letterUnlocked = false;
let nextSequenceTimer = 0.6;
let ambientTimer = 1.2;

const ROCKET_GRAVITY = 240;
const HEART_PALETTES = [
  ['#fff0f3', '#ff4d6d', '#ff8fa3'],
  ['#fff6e5', '#ff5d8f', '#ffd166'],
  ['#ffeef2', '#e63946', '#ffb3c1'],
  ['#fff0fa', '#ff70a6', '#ffc2d1']
];
const REGULAR_PALETTES = [
  ['#fff7cc', '#f6c445', '#d98a1c'],
  ['#ffffff', '#ffd1dc', '#ff6b8b'],
  ['#e8fbff', '#7ce0ff', '#38a3f1'],
  ['#f3e8ff', '#c792ff', '#8b5cf6']
];

function resizeScene() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  w = window.innerWidth;
  h = window.innerHeight;
  horizonY = h * 0.78;

  canvas.width = w * dpr;
  canvas.height = h * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  stars = Array.from({ length: 120 }, () => ({
    x: Math.random() * w,
    y: Math.random() * (horizonY - 24),
    r: 0.6 + Math.random() * 1.65,
    phase: Math.random() * Math.PI * 2,
    speed: 1.0 + Math.random() * 2.2
  }));

  buildings = [];
  let bx = -10;
  while (bx < w + 20) {
    const bw = 22 + Math.random() * 44;
    const bh = 18 + Math.random() * Math.min(68, h * 0.09);
    const windows = [];
    for (let wy = 7; wy < bh - 8; wy += 9) {
      for (let wx = 5; wx < bw - 6; wx += 8) {
        if (Math.random() < 0.42) {
          windows.push({ ox: wx, oy: wy, alpha: 0.3 + Math.random() * 0.55, phase: Math.random() * Math.PI * 2 });
        }
      }
    }
    buildings.push({ x: bx, w: bw, h: bh, windows });
    bx += bw + (Math.random() * 6 - 1);
  }

  lanterns = CONFIG.lanternMemories.map((mem, idx) => ({
    x: w * (0.14 + (idx / Math.max(1, CONFIG.lanternMemories.length - 1)) * 0.72),
    y: horizonY * (0.28 + Math.random() * 0.55),
    scale: 0.72 + Math.random() * 0.22,
    speedY: 9 + Math.random() * 8,
    drift: 12 + Math.random() * 10,
    phase: Math.random() * Math.PI * 2,
    memory: mem
  }));
}

resizeScene();
window.addEventListener('resize', resizeScene);

// =========================================================
// UTILIDADES DE INTERFAZ Y AUDIO
// =========================================================
let toastTimer = null;
function showToast(msg) {
  clearTimeout(toastTimer);
  toastEl.textContent = msg;
  toastEl.classList.add('show');
  toastTimer = setTimeout(() => toastEl.classList.remove('show'), 3200);
}

enterBtn.addEventListener('click', () => {
  SoundEngine.unlock();
  entryScreen.classList.add('hidden');
  if (!celebrating) {
    statusMsgEl.textContent = 'Todo se encenderá cuando llegue el 2027 ✨';
  }
});

musicBtn.addEventListener('click', () => {
  const on = SoundEngine.toggleMusic();
  musicBtn.classList.toggle('muted', !on);
  showToast(on ? '🎵 Música activada' : '🎵 Música silenciada');
});

sfxBtn.addEventListener('click', () => {
  const on = SoundEngine.toggleSfx();
  sfxBtn.classList.toggle('muted', !on);
  showToast(on ? '💥 Efectos activados' : '💥 Efectos silenciados');
});

hideUiBtn.addEventListener('click', () => {
  const hidden = document.body.classList.toggle('ui-hidden');
  hideUiBtn.textContent = hidden ? '🙈' : '👁️';
});

let clinkTimer = null;
toastBtn.addEventListener('click', () => {
  SoundEngine.unlock();
  SoundEngine.playClink();
  clearTimeout(clinkTimer);
  champagneOverlay.classList.remove('show');
  void champagneOverlay.offsetWidth;
  champagneOverlay.classList.add('show');
  launchHeartShowerAcrossSky(5);
  clinkTimer = setTimeout(() => champagneOverlay.classList.remove('show'), 2100);
});

document.querySelectorAll('.tz-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    activeTz = btn.dataset.tz;
    document.querySelectorAll('.tz-btn').forEach((b) => {
      const isActive = b === btn;
      b.classList.toggle('active', isActive);
      b.setAttribute('aria-selected', String(isActive));
    });
    celebrating = false;
    lastBellSec = null;
    hudEl.classList.remove('celebrating');
    document.body.classList.remove('is-2027');
    kickerEl.textContent = 'Cuenta regresiva para el 2027';
    statusMsgEl.textContent = 'Todo se encenderá cuando llegue el 2027 ✨';
    updateCountdown();
  });
});

// =========================================================
// MUESTREO DE TEXTO A PARTÍCULAS
// =========================================================
function sampleTextPoints(text, centerX, centerY) {
  const off = document.createElement('canvas');
  const offCtx = off.getContext('2d');
  const offW = Math.min(1150, Math.max(320, Math.floor(w * 0.92)));
  const offH = Math.max(160, Math.floor(h * 0.3));
  off.width = offW;
  off.height = offH;

  let fontSize = Math.min(98, Math.max(36, offW * 0.135));
  offCtx.font = `700 italic ${fontSize}px "Playfair Display", Georgia, serif`;
  const measured = offCtx.measureText(text).width;
  const maxAllowed = offW * 0.92;
  if (measured > maxAllowed) {
    fontSize = Math.max(24, fontSize * (maxAllowed / measured));
    offCtx.font = `700 italic ${fontSize}px "Playfair Display", Georgia, serif`;
  }

  offCtx.fillStyle = '#ffffff';
  offCtx.textAlign = 'center';
  offCtx.textBaseline = 'middle';
  offCtx.fillText(text, offW / 2, offH / 2);

  const img = offCtx.getImageData(0, 0, offW, offH).data;
  const step = offW < 520 ? 3 : 4;
  const points = [];
  for (let y = 0; y < offH; y += step) {
    for (let x = 0; x < offW; x += step) {
      if (img[(y * offW + x) * 4 + 3] > 140) {
        points.push({ x: centerX + (x - offW / 2), y: centerY + (y - offH / 2) });
      }
    }
  }
  return points;
}

// =========================================================
// COHETES Y EXPLOSIONES REALISTAS
// =========================================================
function pushParticle(p) {
  particles.push(p);
  if (particles.length > 1350) particles.splice(0, particles.length - 1350);
}

function addSmoke(x, y, radius, alpha = 0.16) {
  smokePuffs.push({
    x, y,
    vx: (Math.random() - 0.5) * 18,
    vy: -10 - Math.random() * 14,
    r: radius,
    grow: 24 + Math.random() * 22,
    alpha,
    life: 0,
    maxLife: 1.9 + Math.random() * 1.1
  });
}

function triggerSkyFlash(x, y, color, intensity = 0.32, shake = 4) {
  flashX = x;
  flashY = y;
  flashColor = color;
  flashAlpha = Math.max(flashAlpha, intensity);
  shakeMag = Math.max(shakeMag, shake);
}

function clearPreviousText(fastFade = true) {
  for (let i = rockets.length - 1; i >= 0; i--) {
    if (rockets[i].kind === 'text') {
      rockets.splice(i, 1);
    }
  }

  if (!fastFade) {
    textParticles.length = 0;
    return;
  }

  for (const tp of textParticles) {
    const fadeStart = tp.formTime + tp.holdTime;
    if (tp.life < fadeStart) {
      tp.life = fadeStart;
    }
    tp.fadeTime = Math.min(tp.fadeTime, 0.35);
    if (!tp.falling) {
      tp.falling = true;
      tp.vx = (Math.random() - 0.5) * 40;
      tp.vy = 18 + Math.random() * 25;
    }
  }
}

function launchRocket(tx, ty, options = {}) {
  const clampedX = Math.max(36, Math.min(w - 36, tx));
  const clampedY = Math.max(48, Math.min(horizonY - 58, ty));
  const startX = options.startX ?? clampedX + (Math.random() - 0.5) * Math.min(120, w * 0.15);
  const startY = horizonY + 8;
  const flightTime = options.flightTime ?? (0.58 + Math.random() * 0.22);

  const vx = (clampedX - startX) / flightTime;
  const vy = (clampedY - startY - 0.5 * ROCKET_GRAVITY * flightTime * flightTime) / flightTime;

  rockets.push({
    x: startX, y: startY,
    prevX: startX, prevY: startY,
    vx, vy, life: 0, flightTime,
    palette: options.palette || REGULAR_PALETTES[Math.floor(Math.random() * REGULAR_PALETTES.length)],
    kind: options.kind || 'regular',
    text: options.text || null,
    big: Boolean(options.big),
    sizeScale: options.sizeScale || (options.big ? 1.0 : 0.78),
    trail: []
  });

  SoundEngine.playLaunch(Boolean(options.big), flightTime);
}

function launchHeartShowerAcrossSky(count = 7) {
  for (let i = 0; i < count; i++) {
    const lane = count > 1 ? i / (count - 1) : 0.5;
    const tx = w * (0.09 + lane * 0.82 + (Math.random() - 0.5) * 0.06);
    const ty = h * (0.12 + Math.random() * 0.42);
    const delay = 140 + i * 260 + Math.random() * 140;

    setTimeout(() => {
      launchRocket(tx, ty, {
        startX: tx + (Math.random() - 0.5) * 70,
        flightTime: 0.65 + Math.random() * 0.28,
        palette: HEART_PALETTES[i % HEART_PALETTES.length],
        kind: 'heart',
        big: i % 2 === 0,
        sizeScale: 0.7 + Math.random() * 0.42
      });
    }, delay);
  }
}

function launchTextFinaleStep(entry) {
  const centerX = w * 0.5;
  const centerY = h * (w < 640 ? 0.30 : 0.31);

  launchRocket(centerX, centerY, {
    startX: w * (0.5 + (Math.random() - 0.5) * 0.05),
    flightTime: 0.95,
    palette: entry.colors,
    kind: 'text',
    text: entry.text,
    big: true
  });

  launchHeartShowerAcrossSky(w < 640 ? 6 : 8);

  phrasesLaunched += 1;
  if (phrasesLaunched >= 3 && !letterUnlocked) {
    letterUnlocked = true;
    letterRevealBtn.classList.remove('hidden');
    showToast('💌 Se desbloqueó una carta especial para ti');
  }
}

function spawnHeartBurst(x, y, palette, sizeScale = 1) {
  const count = Math.round(52 * sizeScale);
  const scale = Math.min(7.8, Math.max(4.4, Math.min(w, h) * 0.0088)) * sizeScale;

  for (let i = 0; i < count; i++) {
    const t = (i / count) * Math.PI * 2;
    const hx = 16 * Math.pow(Math.sin(t), 3);
    const hy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
    const jitter = 0.94 + Math.random() * 0.12;
    pushParticle({
      x, y, prevX: x, prevY: y,
      vx: hx * scale * jitter, vy: hy * scale * jitter,
      r: 2.2 + Math.random() * 1.1,
      gravity: 30, drag: 0.956, life: 0,
      maxLife: 1.7 + Math.random() * 0.65,
      color: i % 3 === 0 ? '#fff5f7' : palette[i % palette.length],
      twinkle: true
    });
  }
}

function explodeText(x, y, text, palette) {
  clearPreviousText(false);
  SoundEngine.playTextExplosion();
  triggerSkyFlash(x, y, palette[1], 0.36, 7.5);
  addSmoke(x, y, 28, 0.18);
  addSmoke(x - 45, y + 10, 22, 0.14);
  addSmoke(x + 45, y + 10, 22, 0.14);

  shockwaves.push({ x, y, r: 10, maxR: Math.min(260, w * 0.42), life: 0, maxLife: 0.85, color: palette[1] });
  shockwaves.push({ x, y, r: 6, maxR: Math.min(160, w * 0.28), life: 0, maxLife: 0.6, color: '#ffffff' });

  for (let i = 0; i < 88; i++) {
    const ang = (i / 88) * Math.PI * 2 + (Math.random() - 0.5) * 0.08;
    const spd = 105 + Math.random() * 140;
    pushParticle({
      x, y, prevX: x, prevY: y,
      vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd,
      r: 1.9 + Math.random() * 1.3,
      gravity: 66, drag: 0.962, life: 0,
      maxLife: 1.45 + Math.random() * 0.65,
      color: palette[i % palette.length],
      twinkle: Math.random() < 0.55
    });
  }

  spawnHeartBurst(x, y - 6, HEART_PALETTES[2], 1.15);

  const pts = sampleTextPoints(text, x, y);
  for (let i = 0; i < pts.length; i++) {
    const target = pts[i];
    textParticles.push({
      x: x + (Math.random() - 0.5) * 34,
      y: y + (Math.random() - 0.5) * 34,
      tx: target.x, ty: target.y, vx: 0, vy: 0,
      r: w < 520 ? 1.55 : 1.95,
      color: palette[i % palette.length],
      life: 0,
      formTime: 1.55 + Math.random() * 0.65,
      holdTime: 3.35,
      fadeTime: 1.65 + Math.random() * 0.65,
      phase: Math.random() * Math.PI * 2,
      falling: false
    });
  }
}

function explodeHeart(x, y, palette, big = false, sizeScale = 0.85) {
  SoundEngine.playBoom(big ? 0.65 : 0.42);
  triggerSkyFlash(x, y, palette[1], big ? 0.2 : 0.13, big ? 3.5 : 2.0);
  addSmoke(x, y, big ? 18 : 14, 0.12);
  shockwaves.push({ x, y, r: 6, maxR: big ? 84 : 56, life: 0, maxLife: 0.56, color: palette[1] });
  spawnHeartBurst(x, y, palette, sizeScale);
}

function explodeRegular(x, y, palette) {
  SoundEngine.playBoom(0.45);
  triggerSkyFlash(x, y, palette[1], 0.12, 2);
  addSmoke(x, y, 14, 0.11);
  shockwaves.push({ x, y, r: 6, maxR: 58, life: 0, maxLife: 0.46, color: palette[1] });

  for (let i = 0; i < 56; i++) {
    const ang = (i / 56) * Math.PI * 2 + (Math.random() - 0.5) * 0.1;
    const spd = 72 + Math.random() * 88;
    pushParticle({
      x, y, prevX: x, prevY: y,
      vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd,
      r: 1.9 + Math.random() * 1.2,
      gravity: 66, drag: 0.96, life: 0,
      maxLife: 1.15 + Math.random() * 0.55,
      color: palette[i % palette.length],
      twinkle: Math.random() < 0.45
    });
  }
}

// =========================================================
// CELEBRACIÓN 0:00 Y LAS 12 CAMPANADAS
// =========================================================
function startCelebration() {
  bellOverlay.classList.remove('show');
  if (!celebrating) {
    celebrating = true;
    hudEl.classList.add('celebrating');
    document.body.classList.add('is-2027');
    SoundEngine.startMusic();
    kickerEl.textContent = '✨ ¡Bienvenido 2027! ✨';
    statusMsgEl.textContent = 'Toca el cielo para lanzar corazones · Toca los farolillos';
  }

  sequenceIndex = 0;
  nextSequenceTimer = CONFIG.delayBetweenTextRockets;
  launchTextFinaleStep(CONFIG.sequence[sequenceIndex]);
  sequenceIndex = (sequenceIndex + 1) % CONFIG.sequence.length;
}

function formatOtherTzStatus(nowMs) {
  const otherTz = activeTz === 'Europe/Madrid' ? 'America/Argentina/Buenos_Aires' : 'Europe/Madrid';
  const label = otherTz === 'Europe/Madrid' ? 'España' : 'Argentina';
  const diff = CONFIG.targets[otherTz] - nowMs;
  if (diff <= 0) return `En ${label}: ¡ya es 2027!`;
  const totalSec = Math.floor(diff / 1000);
  const hh = String(Math.floor(totalSec / 3600)).padStart(2, '0');
  const mm = String(Math.floor((totalSec % 3600) / 60)).padStart(2, '0');
  return `En ${label} faltan ${hh}h ${mm}m`;
}

function updateCountdown() {
  const nowMs = Date.now();
  tzMiniEl.textContent = formatOtherTzStatus(nowMs);

  if (celebrating) return;

  const diff = CONFIG.targets[activeTz] - nowMs;
  if (diff <= 0) {
    startCelebration();
    return;
  }

  const totalSec = Math.ceil(diff / 1000);
  if (totalSec <= 12 && totalSec >= 1) {
    if (lastBellSec !== totalSec) {
      lastBellSec = totalSec;
      bellNumEl.textContent = String(totalSec);
      bellOverlay.classList.add('show');
      SoundEngine.playChime();
    }
  } else {
    bellOverlay.classList.remove('show');
  }

  const secFloor = Math.floor(diff / 1000);
  cdD.textContent = String(Math.floor(secFloor / 86400)).padStart(2, '0');
  cdH.textContent = String(Math.floor((secFloor % 86400) / 3600)).padStart(2, '0');
  cdM.textContent = String(Math.floor((secFloor % 3600) / 60)).padStart(2, '0');
  cdS.textContent = String(secFloor % 60).padStart(2, '0');
}

updateCountdown();
setInterval(updateCountdown, 250);

// =========================================================
// MODALES: CARTA, MENSAJE PROPIO, 12 DESEOS Y LINTERNAS
// =========================================================
let litWishes = [];
try {
  litWishes = JSON.parse(localStorage.getItem('mia_2027_deseos') || '[]');
} catch {
  litWishes = [];
}

function openModal(type, extra = null) {
  SoundEngine.unlock();

  if (type === 'lantern' && extra) {
    cardBodyEl.innerHTML = `
      <p class="card-badge">Farolillo de 2026</p>
      <h2 class="card-title">${extra.title}</h2>
      <p class="card-text">“${extra.text}”</p>
    `;
  } else if (type === 'letter') {
    const d = CONFIG.letter;
    cardBodyEl.innerHTML = `
      <p class="card-badge">${d.badge}</p>
      <h2 class="card-title">${d.title}</h2>
      <p class="card-text">${d.text}</p>
      <p class="card-sign">${d.sign}</p>
    `;
  } else if (type === 'message') {
    cardBodyEl.innerHTML = `
      <p class="card-badge">Lánzalo al cielo</p>
      <h2 class="card-title">Tu mensaje en fuegos artificiales</h2>
      <p class="card-text">Escribe una palabra o frase corta y mírala explotar en el cielo.</p>
      <input id="custom-msg-input" class="msg-input" type="text" maxlength="22" placeholder="Ej: Te amo, Paz, 2027..." autocomplete="off" />
      <button id="custom-msg-send" class="msg-send-btn" type="button">Lanzar cohete ✨</button>
    `;
    const input = document.getElementById('custom-msg-input');
    const send = () => {
      const txt = input.value.trim();
      if (!txt) return;
      closeModal();

      clearPreviousText(true);
      nextSequenceTimer = CONFIG.delayBetweenTextRockets + 2.0;

      launchRocket(w * 0.5, h * 0.3, {
        startX: w * 0.5,
        flightTime: 0.9,
        palette: ['#fff8c9', '#f9c74f', '#ff758f'],
        kind: 'text',
        text: txt,
        big: true
      });
      launchHeartShowerAcrossSky(4);
    };
    document.getElementById('custom-msg-send').addEventListener('click', send);
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') send();
    });
  } else if (type === 'wishes') {
    const d = CONFIG.wishes;
    const chips = d.items
      .map((txt, i) => `
        <button type="button" class="wish-chip ${litWishes.includes(i) ? 'lit' : ''}" data-idx="${i}">
          <span class="chip-num">${i + 1}.</span>
          <span>${txt}</span>
        </button>
      `)
      .join('');
    cardBodyEl.innerHTML = `
      <p class="card-badge">${d.badge}</p>
      <h2 class="card-title">${d.title}</h2>
      <p id="wishes-progress" class="wishes-progress">Encendidos: ${litWishes.length} / ${d.items.length}</p>
      <div class="wishes-grid">${chips}</div>
    `;
    const prog = document.getElementById('wishes-progress');
    cardBodyEl.querySelectorAll('.wish-chip').forEach((chip) => {
      chip.addEventListener('click', () => {
        const idx = Number(chip.dataset.idx);
        if (litWishes.includes(idx)) {
          litWishes = litWishes.filter((x) => x !== idx);
          chip.classList.remove('lit');
        } else {
          litWishes.push(idx);
          chip.classList.add('lit');
          if (litWishes.length === d.items.length) {
            closeModal();
            showToast('✨ ¡Encendiste los 12 deseos del 2027! ✨');
            launchHeartShowerAcrossSky(9);
          }
        }
        prog.textContent = `Encendidos: ${litWishes.length} / ${d.items.length}`;
        try {
          localStorage.setItem('mia_2027_deseos', JSON.stringify(litWishes));
        } catch {}
      });
    });
  }

  modalEl.classList.add('active');
  modalEl.setAttribute('aria-hidden', 'false');
  requestAnimationFrame(() => cardFrameEl.classList.add('visible'));
}

function closeModal() {
  cardFrameEl.classList.remove('visible');
  modalEl.classList.remove('active');
  modalEl.setAttribute('aria-hidden', 'true');
}

document.querySelectorAll('.dock-btn').forEach((btn) => {
  btn.addEventListener('click', () => openModal(btn.dataset.modal));
});
letterRevealBtn.addEventListener('click', () => openModal('letter'));
closeModalBtn.addEventListener('click', closeModal);
modalEl.addEventListener('click', (e) => {
  if (e.target === modalEl) closeModal();
});

canvas.addEventListener('pointerdown', (e) => {
  SoundEngine.unlock();
  if (!celebrating) return; // Nada de fuegos ni farolillos antes de las 0:00

  const px = e.clientX;
  const py = e.clientY;

  for (const l of lanterns) {
    if (Math.hypot(px - l.renderX, py - l.y) < 34 * l.scale) {
      openModal('lantern', l.memory);
      return;
    }
  }

  const isHeart = Math.random() < 0.7;
  launchRocket(px, py, {
    kind: isHeart ? 'heart' : 'regular',
    sizeScale: 0.8 + Math.random() * 0.35,
    palette: isHeart
      ? HEART_PALETTES[Math.floor(Math.random() * HEART_PALETTES.length)]
      : REGULAR_PALETTES[Math.floor(Math.random() * REGULAR_PALETTES.length)]
  });
});

// =========================================================
// RENDERIZADO PRINCIPAL
// =========================================================
function drawLantern(x, y, scale, elapsed, phase) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(Math.sin(elapsed * 1.4 + phase) * 0.08);
  ctx.scale(scale, scale);

  const halo = ctx.createRadialGradient(0, 0, 2, 0, 0, 34);
  halo.addColorStop(0, 'rgba(255, 224, 130, 0.72)');
  halo.addColorStop(0.55, 'rgba(255, 152, 56, 0.25)');
  halo.addColorStop(1, 'rgba(255, 152, 56, 0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(0, 0, 34, 0, Math.PI * 2);
  ctx.fill();

  const body = ctx.createLinearGradient(0, -16, 0, 14);
  body.addColorStop(0, '#ffae42');
  body.addColorStop(0.55, '#ffd875');
  body.addColorStop(1, '#fff6c2');
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.moveTo(-8, 12);
  ctx.quadraticCurveTo(-15, -4, -9, -14);
  ctx.quadraticCurveTo(0, -19, 9, -14);
  ctx.quadraticCurveTo(15, -4, 8, 12);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#5c2b10';
  ctx.fillRect(-7, 11, 14, 2.4);
  ctx.restore();
}

function render(elapsed, dt) {
  if (celebrating) {
    nextSequenceTimer -= dt;
    if (nextSequenceTimer <= 0) {
      launchTextFinaleStep(CONFIG.sequence[sequenceIndex]);
      sequenceIndex = (sequenceIndex + 1) % CONFIG.sequence.length;
      nextSequenceTimer = CONFIG.delayBetweenTextRockets;
    }

    ambientTimer -= dt;
    if (ambientTimer <= 0) {
      launchRocket(w * (0.08 + Math.random() * 0.84), h * (0.12 + Math.random() * 0.44), {
        kind: 'heart',
        big: Math.random() < 0.4,
        sizeScale: 0.65 + Math.random() * 0.4,
        palette: HEART_PALETTES[Math.floor(Math.random() * HEART_PALETTES.length)]
      });
      ambientTimer = 1.0 + Math.random() * 0.8;
    }
  }

  let sx = 0;
  let sy = 0;
  if (shakeMag > 0.1) {
    sx = (Math.random() - 0.5) * shakeMag * 2;
    sy = (Math.random() - 0.5) * shakeMag * 2;
    shakeMag *= Math.pow(0.84, dt * 60);
  } else {
    shakeMag = 0;
  }

  ctx.save();
  ctx.translate(sx, sy);

  const skyGrad = ctx.createLinearGradient(0, 0, 0, horizonY);
  skyGrad.addColorStop(0, '#020510');
  skyGrad.addColorStop(0.48, '#07142e');
  skyGrad.addColorStop(0.86, '#132448');
  skyGrad.addColorStop(1, '#232a4c');
  ctx.fillStyle = skyGrad;
  ctx.fillRect(-12, -12, w + 24, horizonY + 14);

  const glow = ctx.createRadialGradient(w * 0.5, horizonY, 18, w * 0.5, horizonY, Math.max(w * 0.55, 300));
  glow.addColorStop(0, 'rgba(245, 192, 92, 0.2)');
  glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, horizonY);

  if (flashAlpha > 0.01) {
    const fg = ctx.createRadialGradient(flashX, flashY, 10, flashX, flashY, Math.max(w, h) * 0.58);
    fg.addColorStop(0, flashColor);
    fg.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.save();
    ctx.globalAlpha = flashAlpha;
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = fg;
    ctx.fillRect(0, 0, w, horizonY);
    ctx.restore();
    flashAlpha *= Math.pow(0.86, dt * 60);
  }

  for (const s of stars) {
    const a = 0.28 + 0.72 * (0.5 + 0.5 * Math.sin(elapsed * s.speed + s.phase));
    ctx.fillStyle = `rgba(255, 249, 232, ${a})`;
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fill();
  }

  if (celebrating) {
    for (const l of lanterns) {
      l.y -= l.speedY * dt;
      l.renderX = l.x + Math.sin(elapsed * 0.65 + l.phase) * l.drift;
      if (l.y < -36) {
        l.y = horizonY - 6;
        l.x = w * (0.1 + Math.random() * 0.8);
      }
      drawLantern(l.renderX, l.y, l.scale, elapsed, l.phase);
    }
  }

  for (let i = smokePuffs.length - 1; i >= 0; i--) {
    const sm = smokePuffs[i];
    sm.life += dt;
    const p = sm.life / sm.maxLife;
    if (p >= 1) {
      smokePuffs.splice(i, 1);
      continue;
    }
    sm.x += sm.vx * dt;
    sm.y += sm.vy * dt;
    sm.r += sm.grow * dt;
    const alpha = sm.alpha * (1 - p);
    const sg = ctx.createRadialGradient(sm.x, sm.y, 2, sm.x, sm.y, sm.r);
    sg.addColorStop(0, `rgba(180, 192, 215, ${alpha})`);
    sg.addColorStop(1, 'rgba(180, 192, 215, 0)');
    ctx.fillStyle = sg;
    ctx.beginPath();
    ctx.arc(sm.x, sm.y, sm.r, 0, Math.PI * 2);
    ctx.fill();
  }

  for (let i = rockets.length - 1; i >= 0; i--) {
    const r = rockets[i];
    r.prevX = r.x;
    r.prevY = r.y;
    r.life += dt;
    r.vy += ROCKET_GRAVITY * dt;
    r.x += r.vx * dt;
    r.y += r.vy * dt;
    r.trail.push({ x: r.x, y: r.y });
    if (r.trail.length > 14) r.trail.shift();

    if (Math.random() < (r.big ? 0.95 : 0.65)) {
      pushParticle({
        x: r.x, y: r.y, prevX: r.x, prevY: r.y,
        vx: (Math.random() - 0.5) * 32, vy: 30 + Math.random() * 45,
        r: 1.2 + Math.random() * 0.9, gravity: 90, drag: 0.96, life: 0,
        maxLife: 0.38 + Math.random() * 0.25, color: '#ffd980', twinkle: false
      });
    }

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let t = 1; t < r.trail.length; t++) {
      const ratio = t / r.trail.length;
      ctx.strokeStyle = `rgba(255, 224, 145, ${ratio * 0.9})`;
      ctx.lineWidth = ratio * (r.big ? 3.8 : 2.6);
      ctx.beginPath();
      ctx.moveTo(r.trail[t - 1].x, r.trail[t - 1].y);
      ctx.lineTo(r.trail[t].x, r.trail[t].y);
      ctx.stroke();
    }
    ctx.fillStyle = '#fffef4';
    ctx.beginPath();
    ctx.arc(r.x, r.y, r.big ? 3.8 : 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    if (r.life >= r.flightTime) {
      if (r.kind === 'text') explodeText(r.x, r.y, r.text, r.palette);
      else if (r.kind === 'heart') explodeHeart(r.x, r.y, r.palette, r.big, r.sizeScale);
      else explodeRegular(r.x, r.y, r.palette);
      rockets.splice(i, 1);
    }
  }

  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (let i = shockwaves.length - 1; i >= 0; i--) {
    const sw = shockwaves[i];
    sw.life += dt;
    const p = sw.life / sw.maxLife;
    if (p >= 1) {
      shockwaves.splice(i, 1);
      continue;
    }
    ctx.strokeStyle = sw.color;
    ctx.globalAlpha = (1 - p) * 0.34;
    ctx.lineWidth = Math.max(0.8, 2.8 * (1 - p));
    ctx.beginPath();
    ctx.arc(sw.x, sw.y, sw.r + p * sw.maxR, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();

  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.life += dt;
    if (p.life >= p.maxLife) {
      particles.splice(i, 1);
      continue;
    }
    p.prevX = p.x;
    p.prevY = p.y;
    p.vx *= Math.pow(p.drag, dt * 60);
    p.vy *= Math.pow(p.drag, dt * 60);
    p.vy += p.gravity * dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;

    const rem = 1 - p.life / p.maxLife;
    const flicker = p.twinkle ? 0.65 + 0.35 * Math.sin(elapsed * 26 + i) : 1;
    const alpha = Math.max(0, rem * flicker);

    ctx.globalAlpha = alpha * 0.72;
    ctx.strokeStyle = p.color;
    ctx.lineWidth = Math.max(0.8, p.r * 1.1 * rem);
    ctx.beginPath();
    ctx.moveTo(p.prevX, p.prevY);
    ctx.lineTo(p.x, p.y);
    ctx.stroke();

    ctx.globalAlpha = alpha;
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, Math.max(0.6, p.r * (0.45 + 0.55 * rem)), 0, Math.PI * 2);
    ctx.fill();
  }

  for (let i = textParticles.length - 1; i >= 0; i--) {
    const tp = textParticles[i];
    tp.life += dt;
    const totalHold = tp.formTime + tp.holdTime;
    const totalLife = totalHold + tp.fadeTime;
    if (tp.life >= totalLife) {
      textParticles.splice(i, 1);
      continue;
    }

    let alpha = 1;
    if (tp.life < totalHold) {
      const formProgress = Math.min(1, tp.life / tp.formTime);
      const lerp = Math.min(1, dt * (2.6 + formProgress * 1.8));
      tp.x += (tp.tx - tp.x) * lerp;
      tp.y += (tp.ty - tp.y) * lerp;
      alpha = Math.min(1, tp.life / 0.55) * (0.8 + 0.2 * Math.sin(elapsed * 18 + tp.phase));
    } else {
      if (!tp.falling) {
        tp.falling = true;
        tp.vx = (Math.random() - 0.5) * 22;
        tp.vy = -8 + Math.random() * 18;
      }
      tp.vy += 32 * dt;
      tp.x += tp.vx * dt;
      tp.y += tp.vy * dt;
      alpha = Math.max(0, 1 - (tp.life - totalHold) / tp.fadeTime);
    }

    ctx.globalAlpha = alpha;
    ctx.fillStyle = tp.color;
    ctx.beginPath();
    ctx.arc(tp.x, tp.y, tp.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  const waterGrad = ctx.createLinearGradient(0, horizonY, 0, h);
  waterGrad.addColorStop(0, '#131d38');
  waterGrad.addColorStop(0.55, '#081022');
  waterGrad.addColorStop(1, '#03060f');
  ctx.fillStyle = waterGrad;
  ctx.fillRect(-12, horizonY, w + 24, h - horizonY + 14);

  ctx.save();
  ctx.beginPath();
  ctx.rect(0, horizonY, w, h - horizonY);
  ctx.clip();
  ctx.globalCompositeOperation = 'lighter';

  for (let i = 0; i < particles.length; i += 3) {
    const p = particles[i];
    if (p.y >= horizonY) continue;
    const ry = horizonY + (horizonY - p.y) * 0.34;
    if (ry > h) continue;
    const rem = 1 - p.life / p.maxLife;
    const wave = Math.sin(elapsed * 4.0 + ry * 0.28) * 5;
    ctx.globalAlpha = rem * 0.22;
    ctx.fillStyle = p.color;
    ctx.fillRect(p.x + wave - p.r * 1.4, ry, p.r * 2.8, 2);
  }

  for (let i = 0; i < textParticles.length; i += 4) {
    const tp = textParticles[i];
    if (tp.y >= horizonY) continue;
    const ry = horizonY + (horizonY - tp.y) * 0.28;
    if (ry > h) continue;
    const wave = Math.sin(elapsed * 3.4 + ry * 0.25) * 4;
    ctx.globalAlpha = 0.14;
    ctx.fillStyle = tp.color;
    ctx.fillRect(tp.x + wave, ry, 2.5, 1.8);
  }
  ctx.restore();

  ctx.fillStyle = '#040914';
  for (const b of buildings) {
    ctx.fillRect(b.x, horizonY - b.h, b.w, b.h + 2);
    for (const win of b.windows) {
      const wa = win.alpha * (0.72 + 0.28 * Math.sin(elapsed * 1.1 + win.phase));
      ctx.fillStyle = `rgba(255, 224, 146, ${wa})`;
      ctx.fillRect(b.x + win.ox, horizonY - b.h + win.oy, 2.8, 3.6);
    }
    ctx.fillStyle = '#040914';
  }

  ctx.fillStyle = 'rgba(245, 204, 106, 0.3)';
  ctx.fillRect(0, horizonY, w, 1.5);
  ctx.restore();
}

let lastTime = performance.now();
const startTime = lastTime;

function loop(now) {
  const dt = Math.min((now - lastTime) / 1000, 0.05);
  const elapsed = (now - startTime) / 1000;
  lastTime = now;
  render(elapsed, dt);
  requestAnimationFrame(loop);
}

requestAnimationFrame(loop);