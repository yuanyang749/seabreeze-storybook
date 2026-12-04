// engine/book-sfx.js — 全局共享 ElevenLabs 实录纸张与精装书拟音引擎

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

const SAMPLE_NAMES = {
  page_turn_1: 'page_turn_1.mp3',
  page_turn_2: 'page_turn_2.mp3',
  cover_open: 'cover_open.mp3',
  book_close: 'book_close.mp3',
  popup_rustle: 'popup_rustle.mp3',
  egg_chime: 'egg_chime.mp3',
};

export function createBookSfx({ baseUrl = './shared/audio' } = {}) {
  const cleanBase = baseUrl.replace(/\/+$/, '');
  const audioFiles = Object.fromEntries(
    Object.entries(SAMPLE_NAMES).map(([k, f]) => [k, `${cleanBase}/${f}`]),
  );

  let ctx = null;
  let masterGain = null;
  let muted = false;
  let eventCount = 0;
  let pageTurnVariant = 0;
  let gestureBound = false;
  const recentEvents = [];

  const rawPromises = new Map();
  const decodedBuffers = new Map();
  const decodingPromises = new Map();

  function fetchRaw(key) {
    if (!rawPromises.has(key)) {
      const url = audioFiles[key];
      const p = fetch(url)
        .then((res) => {
          if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
          return res.arrayBuffer();
        })
        .catch(() => null);
      rawPromises.set(key, p);
    }
    return rawPromises.get(key);
  }

  // 页面加载即后台预拉取 6 条实录音效字节流，首击无需等待网络
  Object.keys(audioFiles).forEach((k) => {
    if (typeof fetch === 'function') fetchRaw(k);
  });

  function ensureGraph() {
    if (ctx) return ctx;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    try {
      ctx = new AC({ sampleRate: 48000, latencyHint: 'interactive' });
    } catch {
      ctx = new AC();
    }

    masterGain = ctx.createGain();
    masterGain.gain.value = muted ? 0 : 0.88;
    masterGain.connect(ctx.destination);
    return ctx;
  }

  function decodeWithContext(decodeCtx, key) {
    if (decodedBuffers.has(key)) return Promise.resolve(decodedBuffers.get(key));
    if (decodingPromises.has(key)) return decodingPromises.get(key);

    const p = fetchRaw(key)
      .then((ab) => {
        if (!ab || ab.byteLength === 0) return null;
        return decodeCtx.decodeAudioData(ab.slice(0));
      })
      .then((audioBuf) => {
        if (audioBuf) decodedBuffers.set(key, audioBuf);
        return audioBuf;
      })
      .catch(() => null)
      .finally(() => {
        decodingPromises.delete(key);
      });

    decodingPromises.set(key, p);
    return p;
  }

  function unlock() {
    const c = ensureGraph();
    if (!c) return null;
    if (c.state === 'suspended') {
      c.resume().catch(() => {});
    }
    Object.keys(audioFiles).forEach((k) => { decodeWithContext(c, k); });
    return c;
  }

  function bindEarlyGestureUnlock() {
    if (gestureBound || typeof window === 'undefined') return;
    gestureBound = true;
    const onFirstGesture = () => { unlock(); };
    window.addEventListener('pointerdown', onFirstGesture, { once: true, capture: true, passive: true });
    window.addEventListener('touchstart', onFirstGesture, { once: true, capture: true, passive: true });
    window.addEventListener('keydown', onFirstGesture, { once: true, capture: true });
  }
  bindEarlyGestureUnlock();

  function playSample(kind, key, {
    gain = 0.75,
    rate = 1.0,
    panStart = 0,
    panEnd = 0,
    panDur = 0.45,
    delaySec = 0,
  } = {}) {
    recentEvents.push({ kind, key, at: Date.now() });
    if (recentEvents.length > 48) recentEvents.shift();
    eventCount += 1;

    if (muted) return true;
    const c = ensureGraph();
    if (!c) return false;

    const startPlayback = async () => {
      if (muted || !c) return;
      if (c.state === 'suspended') {
        await c.resume().catch(() => {});
      }
      if (c.state !== 'running') return;

      const audioBuf = await decodeWithContext(c, key);
      if (!audioBuf || muted) return;

      const src = c.createBufferSource();
      src.buffer = audioBuf;
      src.playbackRate.value = clamp(rate, 0.5, 2.0);

      const g = c.createGain();
      g.gain.value = clamp(gain, 0, 1.5);

      const panner = c.createStereoPanner();
      const t0 = c.currentTime + 0.005 + Math.max(0, delaySec);
      panner.pan.setValueAtTime(clamp(panStart, -1, 1), t0);
      if (panEnd !== panStart) {
        panner.pan.linearRampToValueAtTime(clamp(panEnd, -1, 1), t0 + Math.min(audioBuf.duration, panDur));
      }

      src.connect(g);
      g.connect(panner);
      panner.connect(masterGain);
      src.start(t0);
    };

    startPlayback();
    return true;
  }

  function setMuted(m) {
    muted = Boolean(m);
    if (masterGain && ctx) {
      masterGain.gain.setTargetAtTime(muted ? 0 : 0.88, ctx.currentTime, 0.02);
    }
  }

  function getStats() {
    return {
      state: ctx ? ctx.state : 'uninitialized',
      muted,
      eventCount,
      decodedCount: decodedBuffers.size,
      recentEvents: recentEvents.map((e) => ({ ...e })),
    };
  }

  async function selfTestSamples() {
    let decodeCtx = ctx;
    if (!decodeCtx) {
      const OAC = window.OfflineAudioContext || window.webkitOfflineAudioContext;
      decodeCtx = OAC ? new OAC(2, 48000, 48000) : ensureGraph();
    }
    if (!decodeCtx) return { ok: false, error: 'No Web Audio decode context', checks: {} };

    const checks = {};
    let allOk = true;
    for (const key of Object.keys(audioFiles)) {
      const buf = await decodeWithContext(decodeCtx, key);
      if (!buf || buf.length === 0) {
        checks[key] = { pass: false, reason: 'decode failed' };
        allOk = false;
        continue;
      }
      const ch = buf.getChannelData(0);
      let sumSq = 0;
      let peak = 0;
      let finite = true;
      for (let i = 0; i < ch.length; i++) {
        const v = ch[i];
        if (!Number.isFinite(v)) { finite = false; break; }
        sumSq += v * v;
        const a = Math.abs(v);
        if (a > peak) peak = a;
      }
      const rms = Math.sqrt(sumSq / Math.max(1, ch.length));
      const pass = finite && buf.duration > 0.1 && rms > 0.005 && peak <= 1.05;
      if (!pass) allOk = false;
      checks[key] = {
        duration: Number(buf.duration.toFixed(3)),
        sampleRate: buf.sampleRate,
        channels: buf.numberOfChannels,
        rms: Number(rms.toFixed(4)),
        peak: Number(peak.toFixed(4)),
        pass,
      };
    }
    return { ok: allOk, checks };
  }

  return {
    unlock,
    setMuted,
    getStats,
    selfTestSamples,
    playPageTurn: ({ forward = true } = {}) => {
      const key = pageTurnVariant++ % 2 === 0 ? 'page_turn_1' : 'page_turn_2';
      const jitter = 0.97 + ((eventCount % 5) * 0.015);
      return playSample('pageTurn', key, {
        gain: 0.72,
        rate: jitter,
        panStart: forward ? 0.28 : -0.28,
        panEnd: forward ? -0.28 : 0.28,
        panDur: 0.52,
      });
    },
    playCoverOpen: ({ fromBack = false } = {}) =>
      playSample('coverOpen', 'cover_open', {
        gain: 0.78,
        rate: 0.96,
        panStart: fromBack ? -0.24 : 0.24,
        panEnd: fromBack ? 0.24 : -0.24,
        panDur: 0.72,
      }),
    playBookClose: ({ delaySec = 0.46, panTo = 0 } = {}) =>
      playSample('bookClose', 'book_close', {
        gain: 0.88,
        rate: 1.0,
        panStart: -panTo * 1.5,
        panEnd: panTo,
        panDur: 0.45,
        delaySec,
      }),
    playPopupFold: (up = true) =>
      playSample(up ? 'popupUp' : 'popupDown', 'popup_rustle', {
        gain: up ? 0.36 : 0.26,
        rate: up ? 1.04 : 0.90,
      }),
    playEggTap: () =>
      playSample('eggTap', 'egg_chime', {
        gain: 0.58,
        rate: 1.0,
      }),
    playBookFlipOver: () =>
      playSample('bookFlipOver', 'cover_open', {
        gain: 0.58,
        rate: 1.15,
      }),
  };
}
