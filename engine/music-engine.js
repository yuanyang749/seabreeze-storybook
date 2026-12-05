// engine/music-engine.js — 分书风格化配乐与轻氛围白噪音引擎
import { FeltPianoPlayer } from '../lib/paper-music.js';

const PRESETS = {
  'seaside-piano': {
    score: {
      bpm: 78,
      gain: 0.52,
      seed: 314,
      bars: [
        { beats: 3, chord: [53, 60, 64], bass: [[0, 41]], melody: [[0, 69], [1, 72], [2, 76]] },
        { beats: 3, chord: [50, 57, 60], bass: [[0, 38]], melody: [[0, 74], [1.5, 72], [2, 69]] },
        { beats: 3, chord: [46, 53, 57], bass: [[0, 46]], melody: [[0, 70], [1, 74], [2, 77]] },
        { beats: 3, chord: [48, 55, 60], bass: [[0, 48]], melody: [[0, 76], [2, 72]] },
        { beats: 3, chord: [52, 57, 60], bass: [[0, 45]], melody: [[0, 76], [1, 79], [2, 77]] },
        { beats: 3, chord: [50, 57, 62], bass: [[0, 38]], melody: [[0, 74], [1, 72], [2, 69]] },
        { beats: 3, chord: [43, 55, 58], bass: [[0, 43]], melody: [[0, 70], [1, 69], [2, 67]] },
        { beats: 3, chord: [48, 55, 58], bass: [[0, 48]], melody: [[0, 69], [1.5, 72], [2.5, 74]] },
      ],
    },
    chimeNotes: {
      egg: [72, 76, 79, 84],
      page: [65, 69, 72, 77],
      complete: [65, 69, 72, 76, 77, 81, 84],
    },
  },
  // 预置 D 羽五声调式江南古韵，供阶段 2 青绿水墨绘本使用
  'jiangnan-guzheng': {
    score: {
      bpm: 64,
      gain: 0.48,
      seed: 520,
      bars: [
        { beats: 4, chord: [50, 57, 62], bass: [[0, 38]], melody: [[0, 69], [1.5, 74], [3, 76]] },
        { beats: 4, chord: [47, 54, 59], bass: [[0, 35]], melody: [[0, 74], [1, 71], [2.5, 69]] },
        { beats: 4, chord: [43, 50, 57], bass: [[0, 43]], melody: [[0, 67], [1.5, 69], [3, 74]] },
        { beats: 4, chord: [45, 52, 57], bass: [[0, 45]], melody: [[0, 69], [2, 71], [3, 69]] },
        { beats: 4, chord: [50, 57, 62], bass: [[0, 38]], melody: [[0, 74], [1, 76], [2.5, 79]] },
        { beats: 4, chord: [45, 52, 57], bass: [[0, 45]], melody: [[0, 76], [1.5, 74], [3, 71]] },
      ],
    },
    chimeNotes: {
      egg: [69, 71, 74, 76, 81],
      page: [62, 69, 74],
      complete: [62, 67, 69, 71, 74, 76, 81],
    },
  },
  // 预置北欧冬夜 3/4 拍清澄八音盒韵律，供阶段 3 极光绘本使用
  'nordic-musicbox': {
    score: {
      bpm: 70,
      gain: 0.48,
      seed: 809,
      bars: [
        { beats: 3, chord: [52, 59, 64], bass: [[0, 40]], melody: [[0, 79], [1, 76], [2, 74]] },
        { beats: 3, chord: [48, 55, 60], bass: [[0, 36]], melody: [[0, 76], [1.5, 79], [2, 83]] },
        { beats: 3, chord: [55, 62, 67], bass: [[0, 43]], melody: [[0, 81], [1, 79], [2, 76]] },
        { beats: 3, chord: [54, 59, 66], bass: [[0, 42]], melody: [[0, 78], [2, 74]] },
        { beats: 3, chord: [48, 55, 60], bass: [[0, 36]], melody: [[0, 79], [1, 83], [2, 84]] },
        { beats: 3, chord: [50, 57, 62], bass: [[0, 38]], melody: [[0, 81], [1.5, 78], [2, 74]] },
      ],
    },
      chimeNotes: {
        egg: [76, 79, 83, 88],
        page: [72, 76, 79],
        complete: [72, 76, 79, 83, 86, 88],
      },
    },
  // 预置海岛夏日轻快晴空尤克里里/拨弦韵律，供海风烘焙坊第二集使用
  'island-ukulele': {
    score: {
      bpm: 86,
      gain: 0.50,
      seed: 618,
      bars: [
        { beats: 4, chord: [55, 59, 62], bass: [[0, 43]], melody: [[0, 74], [1, 79], [2, 78], [3, 74]] },
        { beats: 4, chord: [50, 54, 57], bass: [[0, 38]], melody: [[0, 78], [1, 81], [2.5, 79], [3.5, 74]] },
        { beats: 4, chord: [48, 52, 55], bass: [[0, 48]], melody: [[0, 76], [1, 79], [2, 83], [3, 79]] },
        { beats: 4, chord: [50, 57, 62], bass: [[0, 38]], melody: [[0, 81], [1.5, 79], [2.5, 78], [3.5, 74]] },
        { beats: 4, chord: [55, 59, 62], bass: [[0, 43]], melody: [[0, 79], [1, 83], [2, 86], [3, 83]] },
        { beats: 4, chord: [48, 55, 60], bass: [[0, 48]], melody: [[0, 81], [1.5, 79], [3, 76]] },
      ],
    },
    chimeNotes: {
      egg: [74, 79, 83, 86],
      page: [71, 74, 79],
      complete: [71, 74, 76, 79, 83, 86, 91],
    },
  },
  // 预置山涧青竹笛韵，供《雨巷茶馆 Ⅱ · 云雾茶山》使用
  'bamboo-flute': {
    score: {
      bpm: 68,
      gain: 0.49,
      seed: 640,
      bars: [
        { beats: 4, chord: [52, 59, 64], bass: [[0, 40]], melody: [[0, 76], [1, 79], [2.5, 83], [3.5, 79]] },
        { beats: 4, chord: [50, 57, 62], bass: [[0, 38]], melody: [[0, 74], [1.5, 76], [3, 74]] },
        { beats: 4, chord: [47, 54, 59], bass: [[0, 35]], melody: [[0, 71], [1, 74], [2.5, 76], [3.5, 74]] },
        { beats: 4, chord: [45, 52, 57], bass: [[0, 45]], melody: [[0, 69], [1.5, 71], [3, 74]] },
        { beats: 4, chord: [52, 59, 64], bass: [[0, 40]], melody: [[0, 79], [1, 83], [2.5, 81], [3.5, 76]] },
        { beats: 4, chord: [50, 57, 62], bass: [[0, 38]], melody: [[0, 74], [2, 76], [3, 71]] },
      ],
    },
    chimeNotes: {
      egg: [71, 74, 76, 79, 83],
      page: [64, 71, 76],
      complete: [64, 69, 71, 74, 76, 79, 83],
    },
  },
  // 预置极夜冰川钢片琴韵律，供《极光列车 Ⅱ · 冰川灯塔》使用
  'polar-celesta': {
    score: {
      bpm: 72,
      gain: 0.48,
      seed: 912,
      bars: [
        { beats: 3, chord: [54, 61, 66], bass: [[0, 42]], melody: [[0, 81], [1, 78], [2, 76]] },
        { beats: 3, chord: [50, 57, 62], bass: [[0, 38]], melody: [[0, 78], [1.5, 81], [2, 85]] },
        { beats: 3, chord: [57, 64, 69], bass: [[0, 45]], melody: [[0, 83], [1, 81], [2, 78]] },
        { beats: 3, chord: [56, 61, 68], bass: [[0, 44]], melody: [[0, 80], [2, 76]] },
        { beats: 3, chord: [50, 57, 62], bass: [[0, 38]], melody: [[0, 81], [1, 85], [2, 86]] },
        { beats: 3, chord: [52, 59, 64], bass: [[0, 40]], melody: [[0, 83], [1.5, 80], [2, 76]] },
      ],
    },
    chimeNotes: {
      egg: [78, 81, 85, 90],
      page: [74, 78, 81],
      complete: [74, 78, 81, 85, 88, 90],
    },
  },
  // 预置书架大厅 3/4 拍治愈暖调毛毡钢琴华尔兹，默认于书架页播放
  'library-lounge': {
    score: {
      bpm: 62,
      gain: 0.44,
      seed: 204,
      bars: [
        { beats: 3, chord: [53, 57, 60], bass: [[0, 41]], melody: [[0, 69], [1, 72], [2, 74]] },
        { beats: 3, chord: [52, 55, 60], bass: [[0, 48]], melody: [[0, 72], [1.5, 69], [2.5, 67]] },
        { beats: 3, chord: [50, 57, 62], bass: [[0, 38]], melody: [[0, 65], [1, 69], [2, 72]] },
        { beats: 3, chord: [46, 53, 57], bass: [[0, 46]], melody: [[0, 74], [1.5, 72], [2.5, 69]] },
        { beats: 3, chord: [48, 55, 60], bass: [[0, 48]], melody: [[0, 72], [1, 76], [2, 74]] },
        { beats: 3, chord: [50, 57, 60], bass: [[0, 45]], melody: [[0, 72], [1.5, 69], [2.5, 67]] },
        { beats: 3, chord: [46, 53, 58], bass: [[0, 46]], melody: [[0, 69], [1, 70], [2, 69]] },
        { beats: 3, chord: [48, 55, 60], bass: [[0, 48]], melody: [[0, 67], [2, 65]] },
      ],
    },
    chimeNotes: {
      egg: [69, 72, 76, 81],
      page: [65, 69, 72],
      complete: [65, 69, 72, 74, 77, 81],
    },
  },
};

export function createCollectionMusic() {
  let activePresetKey = 'seaside-piano';
  let activeAmbientKind = null;
  let player = new FeltPianoPlayer(PRESETS[activePresetKey].score);
  let started = false;
  let muted = false; // 默认开启配乐与环境音，在用户首次点击或选书时自动解锁播放
  let ambientNodes = null;

  function buildRainBuffer(ctx) {
    const sr = ctx.sampleRate || 48000;
    const len = sr * 3;
    const buf = ctx.createBuffer(1, len, sr);
    const data = buf.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.997 * b0 + white * 0.029;
      b1 = 0.985 * b1 + white * 0.032;
      b2 = 0.950 * b2 + white * 0.048;
      data[i] = (b0 + b1 + b2) * 0.25;
    }
    return buf;
  }

  function buildHearthBuffer(ctx) {
    const sr = ctx.sampleRate || 48000;
    const len = sr * 4;
    const buf = ctx.createBuffer(1, len, sr);
    const data = buf.getChannelData(0);
    let warm = 0;
    let crackleEnv = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      warm = 0.992 * warm + white * 0.022;
      if (Math.random() < 0.0009) crackleEnv = 0.28 + Math.random() * 0.25;
      crackleEnv *= 0.988;
      data[i] = warm * 0.55 + white * crackleEnv * 0.35;
    }
    return buf;
  }

  function buildWavesBuffer(ctx) {
    const sr = ctx.sampleRate || 48000;
    const len = sr * 6;
    const buf = ctx.createBuffer(1, len, sr);
    const data = buf.getChannelData(0);
    let pink = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      pink = 0.991 * pink + white * 0.026;
      const cycle = (i / len) * Math.PI * 2;
      const swell = 0.42 + 0.58 * Math.pow(0.5 + 0.5 * Math.sin(cycle), 1.4);
      data[i] = pink * swell * 0.58;
    }
    return buf;
  }

  function buildMountainStreamBuffer(ctx) {
    const sr = ctx.sampleRate || 48000;
    const len = sr * 4;
    const buf = ctx.createBuffer(1, len, sr);
    const data = buf.getChannelData(0);
    let smooth = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      smooth = 0.96 * smooth + white * 0.055;
      const ripple = 0.72 + 0.28 * Math.sin((i / sr) * Math.PI * 1.4);
      data[i] = smooth * ripple * 0.42;
    }
    return buf;
  }

  function buildWinterWindBuffer(ctx) {
    const sr = ctx.sampleRate || 48000;
    const len = sr * 5;
    const buf = ctx.createBuffer(1, len, sr);
    const data = buf.getChannelData(0);
    let gust = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      gust = 0.993 * gust + white * 0.02;
      const cycle = (i / len) * Math.PI * 2;
      const breeze = 0.48 + 0.52 * Math.sin(cycle) * 0.5 + 0.25;
      data[i] = gust * breeze * 0.46;
    }
    return buf;
  }

  function buildGalleryBreezeBuffer(ctx) {
    const sr = ctx.sampleRate || 48000;
    const len = sr * 5;
    const buf = ctx.createBuffer(1, len, sr);
    const data = buf.getChannelData(0);
    let soft = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      soft = 0.994 * soft + white * 0.018;
      const breath = 0.55 + 0.45 * Math.sin((i / len) * Math.PI * 2);
      data[i] = soft * breath * 0.34;
    }
    return buf;
  }

  const AMBIENT_PROFILES = {
    rain: { filterType: 'bandpass', freq: 920, q: 0.65, gain: 0.035, build: buildRainBuffer },
    hearth: { filterType: 'lowpass', freq: 1280, q: 0.5, gain: 0.042, build: buildHearthBuffer },
    waves: { filterType: 'lowpass', freq: 760, q: 0.5, gain: 0.032, build: buildWavesBuffer },
    mountain_stream: { filterType: 'bandpass', freq: 1180, q: 0.7, gain: 0.028, build: buildMountainStreamBuffer },
    winter_wind: { filterType: 'lowpass', freq: 620, q: 0.55, gain: 0.026, build: buildWinterWindBuffer },
    gallery_breeze: { filterType: 'lowpass', freq: 520, q: 0.5, gain: 0.016, build: buildGalleryBreezeBuffer },
  };

  function stopAmbient() {
    if (!ambientNodes) return;
    const { src, gain, ctx } = ambientNodes;
    try {
      gain.gain.setTargetAtTime(0, ctx.currentTime, 0.05);
      src.stop(ctx.currentTime + 0.18);
    } catch {
      // ignore if already stopped
    }
    ambientNodes = null;
  }

  function syncAmbient() {
    if (!activeAmbientKind || muted || !player?.ctx || player.ctx.state !== 'running') {
      stopAmbient();
      return;
    }
    const profile = AMBIENT_PROFILES[activeAmbientKind];
    if (!profile) {
      stopAmbient();
      return;
    }
    if (ambientNodes && ambientNodes.kind === activeAmbientKind && ambientNodes.ctx === player.ctx) {
      ambientNodes.gain.gain.setTargetAtTime(profile.gain, player.ctx.currentTime, 0.12);
      return;
    }
    stopAmbient();
    const ctx = player.ctx;
    const src = ctx.createBufferSource();
    src.buffer = profile.build(ctx);
    src.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = profile.filterType;
    filter.frequency.value = profile.freq;
    filter.Q.value = profile.q;

    const gain = ctx.createGain();
    gain.gain.value = 0;
    gain.gain.setTargetAtTime(profile.gain, ctx.currentTime, 0.25);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start();
    ambientNodes = { kind: activeAmbientKind, src, gain, ctx };
  }

  function syncPlayerMute() {
    player.setMuted(muted);
    syncAmbient();
  }
  syncPlayerMute();

  async function setPreset(presetKey = 'seaside-piano', { ambient = null } = {}) {
    const key = PRESETS[presetKey] ? presetKey : 'seaside-piano';
    const nextAmbient = ambient || null;
    if (key === activePresetKey && nextAmbient === activeAmbientKind && player) return;
    const prevCtx = player?.ctx || null;
    const wasRunning = player?.running;
    stopAmbient();
    player?.stop();
    activePresetKey = key;
    activeAmbientKind = nextAmbient;
    player = new FeltPianoPlayer(PRESETS[key].score);
    if (prevCtx) player.unlock(prevCtx);
    player.setMuted(muted);
    started = false;
    if (!muted && wasRunning) {
      started = true;
      await player.start();
      syncAmbient();
    }
  }

  function unlock() {
    player.unlock();
  }

  async function ensureStart() {
    const ctx = player.unlock();
    if (!muted) {
      if (ctx?.state === 'suspended') {
        await ctx.resume().catch(() => {});
      }
      if (!started) {
        started = true;
        await player.start();
      }
      syncAmbient();
    }
  }

  function stop() {
    stopAmbient();
    player?.stop();
    started = false;
  }

  async function toggleMute() {
    muted = !muted;
    syncPlayerMute();
    if (!muted) {
      await ensureStart();
    }
    return muted;
  }

  function isRunning() {
    return Boolean(started && !muted && player?.ctx?.state === 'running');
  }

  async function toggleOrStart() {
    if (!muted && !isRunning()) {
      await ensureStart();
      return muted;
    }
    return toggleMute();
  }

  function playChime(kind = 'egg') {
    if (muted || !player.ctx || player.ctx.state !== 'running') return;
    const bank = PRESETS[activePresetKey]?.chimeNotes || PRESETS['seaside-piano'].chimeNotes;
    const notes = bank[kind] || bank.egg;
    const vel = kind === 'complete' ? 0.13 : kind === 'page' ? 0.09 : 0.11;
    player.chime(notes, { vel, step: 0.06 });
  }

  return {
    unlock,
    setPreset,
    ensureStart,
    stop,
    toggleMute,
    toggleOrStart,
    playChime,
    getActivePreset: () => activePresetKey,
    isRunning,
    get muted() { return muted; },
    get preset() { return activePresetKey; },
  };
}
