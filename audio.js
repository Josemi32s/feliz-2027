// =========================================================
// MOTOR DE SONIDO REALISTA (Música y efectos independientes)
// =========================================================
const SoundEngine = (() => {
  let ctx = null;
  let pinkBuffer = null;
  let whiteBuffer = null;
  let reverbNode = null;
  let masterGain = null;
  let bgMusic = null;

  let musicEnabled = true;
  let sfxEnabled = true;
  let unlocked = false;

  function init(url = '') {
    if (url) {
      bgMusic = new Audio(url);
      bgMusic.loop = true;
      bgMusic.volume = 0.35;
    }
  }

  function createNoiseBuffers() {
    const sampleRate = ctx.sampleRate;
    const length = sampleRate * 3;

    whiteBuffer = ctx.createBuffer(1, length, sampleRate);
    const wData = whiteBuffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      wData[i] = Math.random() * 2 - 1;
    }

    pinkBuffer = ctx.createBuffer(1, length, sampleRate);
    const pData = pinkBuffer.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.96900 * b2 + white * 0.1538520;
      b3 = 0.86650 * b3 + white * 0.3104856;
      b4 = 0.55000 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.0168980;
      pData[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.11;
      b6 = white * 0.115926;
    }

    const revLen = Math.floor(sampleRate * 2.2);
    const revBuffer = ctx.createBuffer(2, revLen, sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const chData = revBuffer.getChannelData(ch);
      for (let i = 0; i < revLen; i++) {
        chData[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / revLen, 3.2);
      }
    }
    reverbNode = ctx.createConvolver();
    reverbNode.buffer = revBuffer;

    const revGain = ctx.createGain();
    revGain.gain.value = 0.38;

    masterGain = ctx.createGain();
    masterGain.gain.value = 0.9;

    masterGain.connect(ctx.destination);
    reverbNode.connect(revGain);
    revGain.connect(masterGain);
  }

  function ensureContext() {
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return false;
      ctx = new AudioCtx();
      createNoiseBuffers();
    }
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return true;
  }

function unlock() {
    if (!ensureContext()) return;
    unlocked = true;
    // No iniciamos bgMusic aquí para que no suene antes de las 0:00
  }

  function startMusic() {
    if (!unlocked) ensureContext();
    unlocked = true;
    if (bgMusic && musicEnabled && bgMusic.paused) {
      bgMusic.play().catch((err) => console.warn('Música no disponible:', err.message));
    }
  }

  function toggleMusic() {
    ensureContext();
    musicEnabled = !musicEnabled;
    if (bgMusic) {
      if (musicEnabled) bgMusic.play().catch(() => {});
      else bgMusic.pause();
    }
    return musicEnabled;
  }

  function toggleSfx() {
    ensureContext();
    sfxEnabled = !sfxEnabled;
    return sfxEnabled;
  }

  function playLaunch(isBig = false, duration = 0.65) {
    if (!unlocked || !sfxEnabled || !ctx || !whiteBuffer || !pinkBuffer) return;
    const now = ctx.currentTime;
    const dur = Math.max(0.35, Math.min(1.3, duration));

    const thump = ctx.createBufferSource();
    thump.buffer = pinkBuffer;
    const thumpFilter = ctx.createBiquadFilter();
    thumpFilter.type = 'lowpass';
    thumpFilter.frequency.setValueAtTime(isBig ? 220 : 180, now);
    thumpFilter.frequency.exponentialRampToValueAtTime(55, now + 0.14);

    const thumpGain = ctx.createGain();
    thumpGain.gain.setValueAtTime(isBig ? 0.55 : 0.3, now);
    thumpGain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);

    thump.connect(thumpFilter);
    thumpFilter.connect(thumpGain);
    thumpGain.connect(masterGain);
    thump.start(now);
    thump.stop(now + 0.2);

    const hiss = ctx.createBufferSource();
    hiss.buffer = whiteBuffer;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.Q.setValueAtTime(isBig ? 1.4 : 2.2, now);
    bp.frequency.setValueAtTime(900 + Math.random() * 250, now);
    bp.frequency.exponentialRampToValueAtTime(2400 + Math.random() * 600, now + dur * 0.78);
    bp.frequency.exponentialRampToValueAtTime(1600, now + dur);

    const hissGain = ctx.createGain();
    hissGain.gain.setValueAtTime(0.001, now);
    hissGain.gain.linearRampToValueAtTime(isBig ? 0.14 : 0.08, now + 0.05);
    hissGain.gain.exponentialRampToValueAtTime(0.001, now + dur);

    hiss.connect(bp);
    bp.connect(hissGain);
    hissGain.connect(masterGain);
    hissGain.connect(reverbNode);
    hiss.start(now);
    hiss.stop(now + dur + 0.05);
  }

  function playBoom(intensity = 0.65) {
    if (!unlocked || !sfxEnabled || !ctx || !pinkBuffer || !whiteBuffer) return;
    const now = ctx.currentTime;
    const dur = 0.9 + intensity * 1.15;

    const body = ctx.createBufferSource();
    body.buffer = pinkBuffer;
    const low = ctx.createBiquadFilter();
    low.type = 'lowpass';
    low.frequency.setValueAtTime(420 + intensity * 500, now);
    low.frequency.exponentialRampToValueAtTime(55, now + dur);

    const bodyGain = ctx.createGain();
    bodyGain.gain.setValueAtTime(0.001, now);
    bodyGain.gain.linearRampToValueAtTime(0.9 * intensity, now + 0.012);
    bodyGain.gain.exponentialRampToValueAtTime(0.001, now + dur);

    body.connect(low);
    low.connect(bodyGain);
    bodyGain.connect(masterGain);
    bodyGain.connect(reverbNode);
    body.start(now, Math.random() * 1.2);
    body.stop(now + dur + 0.1);

    const snap = ctx.createBufferSource();
    snap.buffer = whiteBuffer;
    const snapFilter = ctx.createBiquadFilter();
    snapFilter.type = 'bandpass';
    snapFilter.frequency.setValueAtTime(1400, now);
    snapFilter.Q.value = 0.8;

    const snapGain = ctx.createGain();
    snapGain.gain.setValueAtTime(0.45 * intensity, now);
    snapGain.gain.exponentialRampToValueAtTime(0.001, now + 0.085);

    snap.connect(snapFilter);
    snapFilter.connect(snapGain);
    snapGain.connect(masterGain);
    snap.start(now, Math.random());
    snap.stop(now + 0.1);
  }

  function playCrackle() {
    if (!unlocked || !sfxEnabled || !ctx || !whiteBuffer) return;
    const now = ctx.currentTime;
    for (let i = 0; i < 12; i++) {
      const t = now + 0.28 + Math.random() * 1.1;
      const src = ctx.createBufferSource();
      src.buffer = whiteBuffer;
      const hp = ctx.createBiquadFilter();
      hp.type = 'bandpass';
      hp.frequency.setValueAtTime(2200 + Math.random() * 2600, t);
      hp.Q.value = 1.6;

      const g = ctx.createGain();
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.08 + Math.random() * 0.08, t + 0.004);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.035 + Math.random() * 0.04);

      src.connect(hp);
      hp.connect(g);
      g.connect(masterGain);
      g.connect(reverbNode);
      src.start(t, Math.random() * 1.5);
      src.stop(t + 0.09);
    }
  }

  function playTextExplosion() {
    playBoom(1.0);
    playCrackle();
  }

  // Campanada suave para los últimos 12 segundos
  function playChime() {
    if (!unlocked || !sfxEnabled || !ctx) return;
    const now = ctx.currentTime;
    const freqs = [523.25, 1046.5, 1568];
    freqs.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now);

      const g = ctx.createGain();
      const vol = idx === 0 ? 0.14 : idx === 1 ? 0.06 : 0.025;
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(vol, now + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0008, now + (idx === 0 ? 1.8 : 1.0));

      osc.connect(g);
      g.connect(reverbNode);
      g.connect(masterGain);
      osc.start(now);
      osc.stop(now + 1.9);
    });
  }

  // Tintineo de copas al brindar
  function playClink() {
    if (!unlocked || !sfxEnabled || !ctx) return;
    const now = ctx.currentTime;
    [2640, 3960, 5280].forEach((f, idx) => {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now);

      const g = ctx.createGain();
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(idx === 0 ? 0.1 : 0.04, now + 0.005);
      g.gain.exponentialRampToValueAtTime(0.0008, now + 0.75);

      osc.connect(g);
      g.connect(reverbNode);
      g.connect(masterGain);
      osc.start(now);
      osc.stop(now + 0.8);
    });
  }

return {
    init,
    unlock,
    startMusic,
    toggleMusic,
    toggleSfx,
    playLaunch,
    playBoom,
    playTextExplosion,
    playChime,
    playClink
  };
})();