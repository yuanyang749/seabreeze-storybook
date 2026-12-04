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
    if (ambientNodes && ambientNodes.kind === activeAmbientKind && ambientNodes.ctx === player.ctx) {
      const targetGain = activeAmbientKind === 'hearth' ? 0.042 : activeAmbientKind === 'waves' ? 0.032 : 0.035;
      ambientNodes.gain.gain.setTargetAtTime(targetGain, player.ctx.currentTime, 0.12);
      return;
    }
    stopAmbient();
    if (activeAmbientKind === 'rain' || activeAmbientKind === 'hearth' || activeAmbientKind === 'waves') {
      const ctx = player.ctx;
      const src = ctx.createBufferSource();
      const isHearth = activeAmbientKind === 'hearth';
      const isWaves = activeAmbientKind === 'waves';
      src.buffer = isHearth ? buildHearthBuffer(ctx) : isWaves ? buildWavesBuffer(ctx) : buildRainBuffer(ctx);
      src.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = isHearth || isWaves ? 'lowpass' : 'bandpass';
      filter.frequency.value = isHearth ? 1280 : isWaves ? 760 : 920;
      filter.Q.value = isHearth || isWaves ? 0.5 : 0.65;

      const gain = ctx.createGain();
      gain.gain.value = 0;
      gain.gain.setTargetAtTime(isHearth ? 0.042 : isWaves ? 0.032 : 0.035, ctx.currentTime, 0.25);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      src.start();
      ambientNodes = { kind: activeAmbientKind, src, gain, ctx };
    }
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
    playChime,
    get muted() { return muted; },
    get preset() { return activePresetKey; },
  };
}
