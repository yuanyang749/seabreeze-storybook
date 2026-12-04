// particles.js — 覆盖于立体书跨页之上的 Canvas 2D 氛围粒子引擎（清晨花瓣蒸汽、厨房面粉火星、午后海鸥、集市落英、日落萤火虫与星夜天灯烟火）

export function createStoryParticles(canvas) {
  const ctx = canvas.getContext('2d');
  let mode = 'morning';
  let running = false;
  let rafId = null;
  let lastT = 0;

  const ambient = [];
  const bursts = [];

  function resize() {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = Math.max(1, Math.round(rect.width * dpr));
    const h = Math.max(1, Math.round(rect.height * dpr));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
  }

  function seedAmbient(nextMode) {
    mode = nextMode;
    ambient.length = 0;
    const counts = {
      morning: 20,
      kitchen: 26,
      afternoon: 24,
      market: 28,
      sunset: 26,
      starlight: 32,
      ink_rain: 30,
      tea_mist: 22,
      plum_petals: 28,
      lotus_night: 30,
      nordic_snow: 32,
      hearth_glow: 26,
      aurora_snow: 34,
      sea_breeze: 28,
      citrus_sun: 28,
      osmanthus_gold: 30,
      star_frost: 32,
    };
    const count = counts[mode] ?? 22;

    for (let i = 0; i < count; i++) {
      if (mode === 'morning') {
        const isSteam = i < 7;
        ambient.push(isSteam ? {
          kind: 'steam',
          x: 0.84 + (Math.random() - 0.5) * 0.03,
          y: 0.16 + Math.random() * 0.08,
          age: Math.random(),
          speed: 0.14 + Math.random() * 0.08,
          size: 10 + Math.random() * 14,
          phase: Math.random() * Math.PI * 2,
        } : {
          kind: 'petal',
          x: Math.random(),
          y: Math.random(),
          vx: 0.025 + Math.random() * 0.025,
          vy: 0.03 + Math.random() * 0.03,
          size: 3.5 + Math.random() * 4,
          rot: Math.random() * Math.PI * 2,
          vrot: (Math.random() - 0.5) * 2.2,
          color: i % 2 ? '#FAF2DE' : '#F4C5CE',
        });
      } else if (mode === 'kitchen') {
        const isEmber = i < 10;
        ambient.push(isEmber ? {
          kind: 'ember',
          x: 0.68 + Math.random() * 0.18,
          y: 0.45 + Math.random() * 0.22,
          vy: -(0.04 + Math.random() * 0.05),
          vx: (Math.random() - 0.6) * 0.025,
          phase: Math.random() * Math.PI * 2,
          radius: 1.8 + Math.random() * 2.2,
        } : {
          kind: 'flour',
          x: 0.08 + Math.random() * 0.84,
          y: 0.18 + Math.random() * 0.72,
          vx: 0.008 + (Math.random() - 0.5) * 0.014,
          vy: 0.006 + Math.random() * 0.012,
          radius: 1.4 + Math.random() * 2.2,
          phase: Math.random() * Math.PI * 2,
        });
      } else if (mode === 'afternoon') {
        const isGull = i < 4;
        ambient.push(isGull ? {
          kind: 'gull',
          x: Math.random(),
          y: 0.08 + Math.random() * 0.24,
          vx: 0.04 + Math.random() * 0.025,
          phase: Math.random() * Math.PI * 2,
          scale: 0.7 + Math.random() * 0.4,
        } : {
          kind: 'petal',
          x: Math.random(),
          y: Math.random(),
          vx: 0.04 + Math.random() * 0.035,
          vy: 0.025 + Math.random() * 0.03,
          size: 3.5 + Math.random() * 4,
          rot: Math.random() * Math.PI * 2,
          vrot: (Math.random() - 0.5) * 2.6,
          color: i % 3 === 0 ? '#A9C8EB' : '#FAF3DF',
        });
      } else if (mode === 'market') {
        const palette = ['#F6D455', '#B99EE3', '#FAF3DF', '#F3A9BC'];
        ambient.push({
          kind: 'petal',
          x: Math.random(),
          y: Math.random(),
          vx: -0.02 + Math.random() * 0.05,
          vy: 0.028 + Math.random() * 0.035,
          size: 3.6 + Math.random() * 4.2,
          rot: Math.random() * Math.PI * 2,
          vrot: (Math.random() - 0.5) * 2.8,
          color: palette[i % palette.length],
        });
      } else if (mode === 'starlight') {
        const isLantern = i < 6;
        ambient.push(isLantern ? {
          kind: 'lantern',
          x: 0.14 + Math.random() * 0.62,
          y: 0.12 + Math.random() * 0.42,
          vy: -(0.008 + Math.random() * 0.01),
          phase: Math.random() * Math.PI * 2,
          size: 4.5 + Math.random() * 3.5,
        } : {
          kind: 'firefly',
          x: 0.06 + Math.random() * 0.88,
          y: 0.08 + Math.random() * 0.80,
          phase: Math.random() * Math.PI * 2,
          speed: 0.6 + Math.random() * 0.8,
          radius: 1.8 + Math.random() * 2.4,
          driftX: (Math.random() - 0.5) * 0.016,
          driftY: (Math.random() - 0.5) * 0.012,
          tint: i % 3 === 0 ? 'cool' : 'warm',
        });
      } else if (mode === 'ink_rain') {
        const isRipple = i < 6;
        ambient.push(isRipple ? {
          kind: 'ripple',
          x: 0.10 + Math.random() * 0.80,
          y: 0.66 + Math.random() * 0.26,
          age: Math.random(),
          speed: 0.45 + Math.random() * 0.25,
          size: 14 + Math.random() * 14,
        } : {
          kind: 'rain',
          x: Math.random(),
          y: Math.random(),
          vx: -0.045,
          vy: 0.42 + Math.random() * 0.16,
          len: 14 + Math.random() * 12,
          alpha: 0.22 + Math.random() * 0.2,
        });
      } else if (mode === 'tea_mist') {
        const isSteam = i < 10;
        ambient.push(isSteam ? {
          kind: 'steam',
          x: 0.82 + (Math.random() - 0.5) * 0.08,
          y: 0.45 + Math.random() * 0.08,
          age: Math.random(),
          speed: 0.16 + Math.random() * 0.07,
          size: 10 + Math.random() * 12,
          phase: Math.random() * Math.PI * 2,
          tint: '#E8F3EC',
        } : {
          kind: 'ember',
          x: 0.78 + Math.random() * 0.12,
          y: 0.56 + Math.random() * 0.14,
          vy: -(0.03 + Math.random() * 0.035),
          vx: (Math.random() - 0.5) * 0.016,
          phase: Math.random() * Math.PI * 2,
          radius: 1.5 + Math.random() * 1.8,
        });
      } else if (mode === 'plum_petals') {
        const isLeaf = i < 8;
        const colors = ['#F4C4CC', '#FAE8E4', '#E89AAE'];
        ambient.push(isLeaf ? {
          kind: 'leaf',
          x: Math.random(),
          y: Math.random(),
          vx: 0.025 + Math.random() * 0.02,
          vy: 0.024 + Math.random() * 0.025,
          size: 5.5 + Math.random() * 4.5,
          rot: Math.random() * Math.PI * 2,
          vrot: (Math.random() - 0.5) * 1.8,
          color: i % 2 === 0 ? '#78A382' : '#96BA9B',
        } : {
          kind: 'petal',
          x: Math.random(),
          y: Math.random(),
          vx: 0.015 + Math.random() * 0.03,
          vy: 0.026 + Math.random() * 0.028,
          size: 3.4 + Math.random() * 3.8,
          rot: Math.random() * Math.PI * 2,
          vrot: (Math.random() - 0.5) * 2.4,
          color: colors[i % colors.length],
        });
      } else if (mode === 'lotus_night') {
        const isWaterLantern = i < 7;
        ambient.push(isWaterLantern ? {
          kind: 'water_lantern',
          x: 0.12 + Math.random() * 0.74,
          y: 0.56 + Math.random() * 0.18,
          vx: 0.008 + Math.random() * 0.006,
          phase: Math.random() * Math.PI * 2,
          size: 5 + Math.random() * 3.5,
        } : {
          kind: 'firefly',
          x: 0.06 + Math.random() * 0.88,
          y: 0.08 + Math.random() * 0.76,
          phase: Math.random() * Math.PI * 2,
          speed: 0.55 + Math.random() * 0.7,
          radius: 1.8 + Math.random() * 2.2,
          driftX: (Math.random() - 0.5) * 0.014,
          driftY: (Math.random() - 0.5) * 0.01,
          tint: i % 2 === 0 ? 'cool' : 'warm',
        });
      } else if (mode === 'nordic_snow') {
        const isStarGlow = i < 6;
        ambient.push(isStarGlow ? {
          kind: 'firefly',
          x: 0.08 + Math.random() * 0.84,
          y: 0.14 + Math.random() * 0.68,
          phase: Math.random() * Math.PI * 2,
          speed: 0.45 + Math.random() * 0.5,
          radius: 1.9 + Math.random() * 2,
          driftX: (Math.random() - 0.5) * 0.01,
          driftY: (Math.random() - 0.5) * 0.008,
          tint: i % 2 === 0 ? 'cool' : 'warm',
        } : {
          kind: 'snow',
          x: Math.random(),
          y: Math.random(),
          vx: (Math.random() - 0.35) * 0.014,
          vy: 0.02 + Math.random() * 0.024,
          size: 1.5 + Math.random() * 2.5,
          phase: Math.random() * Math.PI * 2,
          alpha: 0.45 + Math.random() * 0.42,
        });
      } else if (mode === 'hearth_glow') {
        const isEmber = i < 12;
        ambient.push(isEmber ? {
          kind: 'ember',
          x: 0.72 + Math.random() * 0.16,
          y: 0.34 + Math.random() * 0.32,
          vx: (Math.random() - 0.5) * 0.014,
          vy: -0.026 - Math.random() * 0.028,
          radius: 1.8 + Math.random() * 2.2,
          phase: Math.random() * Math.PI * 2,
        } : {
          kind: 'flour',
          x: Math.random(),
          y: 0.18 + Math.random() * 0.7,
          vx: (Math.random() - 0.5) * 0.01,
          vy: -0.008 - Math.random() * 0.012,
          radius: 1.3 + Math.random() * 1.6,
          phase: Math.random() * Math.PI * 2,
        });
      } else if (mode === 'aurora_snow') {
        if (i < 5) {
          ambient.push({
            kind: 'aurora',
            y: 0.07 + i * 0.048,
            phase: i * 1.15,
            amp: 0.022 + (i % 3) * 0.007,
            hue: i % 2 === 0 ? 'emerald' : 'teal',
          });
        } else if (i < 12) {
          ambient.push({
            kind: 'firefly',
            x: 0.06 + Math.random() * 0.88,
            y: 0.08 + Math.random() * 0.56,
            phase: Math.random() * Math.PI * 2,
            speed: 0.55 + Math.random() * 0.65,
            radius: 1.8 + Math.random() * 2.2,
            driftX: (Math.random() - 0.5) * 0.012,
            driftY: (Math.random() - 0.5) * 0.008,
            tint: i % 3 === 0 ? 'warm' : 'cool',
          });
        } else {
          ambient.push({
            kind: 'snow',
            x: Math.random(),
            y: Math.random(),
            vx: (Math.random() - 0.3) * 0.016,
            vy: 0.02 + Math.random() * 0.022,
            size: 1.4 + Math.random() * 2.4,
            phase: Math.random() * Math.PI * 2,
            alpha: 0.42 + Math.random() * 0.4,
          });
        }
      } else if (mode === 'sea_breeze') {
        const isGull = i < 4;
        ambient.push(isGull ? {
          kind: 'gull',
          x: Math.random(),
          y: 0.08 + Math.random() * 0.22,
          vx: 0.036 + Math.random() * 0.025,
          phase: Math.random() * Math.PI * 2,
          scale: 0.68 + Math.random() * 0.35,
        } : i < 12 ? {
          kind: 'firefly',
          x: 0.08 + Math.random() * 0.84,
          y: 0.38 + Math.random() * 0.45,
          phase: Math.random() * Math.PI * 2,
          speed: 0.6 + Math.random() * 0.7,
          radius: 1.7 + Math.random() * 1.8,
          driftX: (Math.random() - 0.5) * 0.015,
          driftY: (Math.random() - 0.5) * 0.008,
          tint: i % 2 === 0 ? 'cool' : 'warm',
        } : {
          kind: 'petal',
          x: Math.random(),
          y: Math.random(),
          vx: 0.03 + Math.random() * 0.028,
          vy: 0.02 + Math.random() * 0.026,
          size: 3.2 + Math.random() * 3.4,
          rot: Math.random() * Math.PI * 2,
          vrot: (Math.random() - 0.5) * 2.4,
          color: i % 3 === 0 ? '#FFF7DF' : '#BDE3F7',
        });
      } else if (mode === 'citrus_sun') {
        const isGoldMote = i < 10;
        const colors = ['#FFF8E4', '#FFE07D', '#FFAE63'];
        ambient.push(isGoldMote ? {
          kind: 'flour',
          x: 0.08 + Math.random() * 0.84,
          y: 0.14 + Math.random() * 0.72,
          vx: (Math.random() - 0.5) * 0.014,
          vy: -0.006 - Math.random() * 0.01,
          radius: 1.5 + Math.random() * 2,
          phase: Math.random() * Math.PI * 2,
        } : {
          kind: 'petal',
          x: Math.random(),
          y: Math.random(),
          vx: 0.018 + Math.random() * 0.026,
          vy: 0.022 + Math.random() * 0.026,
          size: 3.4 + Math.random() * 3.6,
          rot: Math.random() * Math.PI * 2,
          vrot: (Math.random() - 0.5) * 2.2,
          color: colors[i % colors.length],
        });
      } else if (mode === 'osmanthus_gold') {
        const isGlow = i < 10;
        const colors = ['#FFD866', '#FFA947', '#FFEAB5'];
        ambient.push(isGlow ? {
          kind: 'firefly',
          x: 0.08 + Math.random() * 0.84,
          y: 0.14 + Math.random() * 0.68,
          phase: Math.random() * Math.PI * 2,
          speed: 0.5 + Math.random() * 0.65,
          radius: 1.7 + Math.random() * 1.9,
          driftX: (Math.random() - 0.5) * 0.012,
          driftY: (Math.random() - 0.5) * 0.008,
          tint: 'warm',
        } : {
          kind: 'petal',
          x: Math.random(),
          y: Math.random(),
          vx: 0.014 + Math.random() * 0.022,
          vy: 0.022 + Math.random() * 0.024,
          size: 2.6 + Math.random() * 2.4,
          rot: Math.random() * Math.PI * 2,
          vrot: (Math.random() - 0.5) * 2.5,
          color: colors[i % colors.length],
        });
      } else if (mode === 'star_frost') {
        const isStar = i < 12;
        ambient.push(isStar ? {
          kind: 'firefly',
          x: 0.06 + Math.random() * 0.88,
          y: 0.06 + Math.random() * 0.54,
          phase: Math.random() * Math.PI * 2,
          speed: 0.6 + Math.random() * 0.7,
          radius: 1.8 + Math.random() * 2.1,
          driftX: (Math.random() - 0.5) * 0.01,
          driftY: (Math.random() - 0.5) * 0.006,
          tint: i % 2 === 0 ? 'warm' : 'cool',
        } : {
          kind: 'snow',
          x: Math.random(),
          y: Math.random(),
          vx: (Math.random() - 0.25) * 0.016,
          vy: 0.02 + Math.random() * 0.024,
          size: 1.5 + Math.random() * 2.4,
          phase: Math.random() * Math.PI * 2,
          alpha: 0.44 + Math.random() * 0.42,
        });
      } else {
        ambient.push({
          kind: 'firefly',
          x: 0.08 + Math.random() * 0.84,
          y: 0.25 + Math.random() * 0.65,
          phase: Math.random() * Math.PI * 2,
          speed: 0.5 + Math.random() * 0.7,
          radius: 2.2 + Math.random() * 2.8,
          driftX: (Math.random() - 0.5) * 0.018,
          driftY: (Math.random() - 0.5) * 0.012,
          tint: 'warm',
        });
      }
    }
  }

  function spawnBurst(normX, normY, colors = ['#F48EB1', '#F5D66B', '#78C2EE', '#FAF2DC']) {
    for (let i = 0; i < 18; i++) {
      const ang = (i / 18) * Math.PI * 2 + (Math.random() - 0.5) * 0.35;
      const spd = 0.08 + Math.random() * 0.14;
      bursts.push({
        kind: 'confetti',
        x: normX,
        y: normY,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 0.07,
        age: 0,
        life: 0.9 + Math.random() * 0.5,
        size: 3.5 + Math.random() * 4,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 7,
        color: colors[i % colors.length],
      });
    }
  }

  function spawnFireworkBurst(normX = 0.32, normY = 0.26) {
    const rings = [
      { count: 24, speedMin: 0.12, speedMax: 0.22, colors: ['#FFE68A', '#FFA878', '#FF9EC4', '#9AD7FF'] },
      { count: 14, speedMin: 0.05, speedMax: 0.10, colors: ['#FFF7D6', '#F8B4D9', '#FFD166'] },
    ];
    for (const ring of rings) {
      for (let i = 0; i < ring.count; i++) {
        const ang = (i / ring.count) * Math.PI * 2 + (Math.random() - 0.5) * 0.2;
        const spd = ring.speedMin + Math.random() * (ring.speedMax - ring.speedMin);
        bursts.push({
          kind: 'spark',
          x: normX,
          y: normY,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 0.03,
          age: 0,
          life: 1.05 + Math.random() * 0.45,
          size: 2.2 + Math.random() * 2.4,
          rot: 0,
          vrot: 0,
          color: ring.colors[i % ring.colors.length],
        });
      }
    }
  }

  function spawnSteamBurst(normX = null, normY = null) {
    const baseX = normX ?? (mode === 'kitchen' ? 0.78 : mode === 'tea_mist' ? 0.82 : mode === 'hearth_glow' ? 0.82 : 0.84);
    const baseY = normY ?? ((mode === 'kitchen' || mode === 'tea_mist' || mode === 'hearth_glow') ? 0.42 : 0.16);
    for (let i = 0; i < 5; i++) {
      ambient.push({
        kind: 'steam',
        x: baseX + (Math.random() - 0.5) * 0.04,
        y: baseY,
        age: i * 0.06,
        speed: 0.26,
        size: 12 + Math.random() * 14,
        phase: Math.random() * Math.PI * 2,
        tint: mode === 'tea_mist' ? '#E8F3EC' : '#FCF6E8',
        once: true,
      });
    }
  }

  function spawnAuroraBurst(normX = 0.45, normY = 0.24) {
    const colors = ['#6BF0B4', '#86E5FF', '#FFE69E', '#C3A8FF'];
    for (let i = 0; i < 2; i++) {
      bursts.push({
        kind: 'aurora_burst',
        x: normX + (i - 0.5) * 0.14,
        y: normY + i * 0.05,
        age: -i * 0.12,
        life: 1.45,
        size: 72 + i * 26,
        color: colors[i],
      });
    }
    for (let i = 0; i < 20; i++) {
      const ang = (i / 20) * Math.PI * 2 + (Math.random() - 0.5) * 0.28;
      const spd = 0.06 + Math.random() * 0.13;
      bursts.push({
        kind: 'spark',
        x: normX + (Math.random() - 0.5) * 0.24,
        y: normY + (Math.random() - 0.5) * 0.1,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd * 0.65 - 0.02,
        age: 0,
        life: 1.15 + Math.random() * 0.45,
        size: 2.1 + Math.random() * 2.3,
        rot: 0,
        vrot: 0,
        color: colors[i % colors.length],
      });
    }
  }

  function spawnCitrusBurst(normX = 0.28, normY = 0.26) {
    spawnBurst(normX, normY, ['#FFE066', '#FF9F4A', '#FFF6D8', '#8AD89E']);
  }

  function spawnOsmanthusBurst(normX = 0.5, normY = 0.36) {
    spawnBurst(normX, normY, ['#FFD764', '#FFA94D', '#FFF7D6', '#8FC99A']);
  }

  function spawnSolsticeBurst(normX = 0.5, normY = 0.3) {
    spawnAuroraBurst(normX, normY);
    spawnBurst(normX, normY, ['#FFE692', '#82F2C2', '#FFFFFF', '#A5DAFF']);
  }

  function spawnWaterLanternBurst(normX = 0.48, normY = 0.72) {
    for (let i = 0; i < 3; i++) {
      bursts.push({
        kind: 'ripple_burst',
        x: normX + (Math.random() - 0.5) * 0.14,
        y: normY + (Math.random() - 0.5) * 0.06,
        age: -i * 0.12,
        life: 1.35,
        size: 28 + i * 8,
        color: '#FFE0A3',
      });
    }
    const colors = ['#FFD89B', '#F9A9B8', '#BCE8D8', '#FFF4D2'];
    for (let i = 0; i < 16; i++) {
      const ang = -Math.PI * 0.1 - Math.random() * Math.PI * 0.8;
      const spd = 0.05 + Math.random() * 0.11;
      bursts.push({
        kind: 'spark',
        x: normX + (Math.random() - 0.5) * 0.18,
        y: normY,
        vx: Math.cos(ang) * spd * 0.7,
        vy: Math.sin(ang) * spd,
        age: 0,
        life: 1.15 + Math.random() * 0.45,
        size: 2.2 + Math.random() * 2.2,
        rot: 0,
        vrot: 0,
        color: colors[i % colors.length],
      });
    }
  }

  function drawFrame(now) {
    if (!running) return;
    const dt = Math.min(0.05, Math.max(0.001, (now - lastT) / 1000));
    lastT = now;
    resize();

    const w = canvas.width;
    const h = canvas.height;
    const scale = w / 1040;
    ctx.clearRect(0, 0, w, h);

    const t = now / 1000;
    for (let i = ambient.length - 1; i >= 0; i--) {
      const p = ambient[i];
      if (p.kind === 'steam') {
        p.age += dt * p.speed;
        if (p.age >= 1) {
          if (p.once) { ambient.splice(i, 1); continue; }
          p.age = 0;
        }
        const px = (p.x - p.age * 0.04 + Math.sin(t * 2 + p.phase) * 0.008) * w;
        const py = (p.y - p.age * 0.14) * h;
        const alpha = Math.sin(p.age * Math.PI) * 0.58;
        const r = p.size * scale * (0.65 + p.age * 0.85);
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = p.tint || '#FCF6E8';
        ctx.strokeStyle = 'rgba(130, 102, 76, 0.35)';
        ctx.lineWidth = 1.2 * scale;
        ctx.beginPath();
        ctx.arc(px, py, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      } else if (p.kind === 'petal') {
        p.x = (p.x + p.vx * dt + 1) % 1;
        p.y = (p.y + p.vy * dt) % 1;
        p.rot += p.vrot * dt;
        ctx.save();
        ctx.translate(p.x * w, p.y * h);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.globalAlpha = 0.85;
        ctx.beginPath();
        ctx.ellipse(0, 0, p.size * scale, p.size * 0.55 * scale, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else if (p.kind === 'flour') {
        p.x = (p.x + (p.vx + Math.sin(t * 1.1 + p.phase) * 0.008) * dt + 1) % 1;
        p.y = (p.y + p.vy * dt) % 1;
        const glow = 0.3 + 0.5 * (0.5 + 0.5 * Math.sin(t * 1.8 + p.phase));
        ctx.save();
        ctx.globalAlpha = glow;
        ctx.fillStyle = '#FFF7DF';
        ctx.beginPath();
        ctx.arc(p.x * w, p.y * h, p.radius * scale, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else if (p.kind === 'ember') {
        p.x += (p.vx + Math.sin(t * 2.5 + p.phase) * 0.008) * dt;
        p.y += p.vy * dt;
        if (p.y < 0.24) {
          p.x = 0.68 + Math.random() * 0.18;
          p.y = 0.66;
        }
        const px = p.x * w;
        const py = p.y * h;
        const rad = p.radius * scale;
        ctx.save();
        ctx.globalAlpha = 0.72;
        const grad = ctx.createRadialGradient(px, py, 0, px, py, rad * 3);
        grad.addColorStop(0, '#FFF1B8');
        grad.addColorStop(0.5, 'rgba(255, 148, 62, 0.75)');
        grad.addColorStop(1, 'rgba(255, 120, 40, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(px, py, rad * 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else if (p.kind === 'gull') {
        p.x += p.vx * dt;
        if (p.x > 1.08) p.x = -0.08;
        const gx = p.x * w;
        const gy = (p.y + Math.sin(t * 1.4 + p.phase) * 0.015) * h;
        const wing = Math.sin(t * 6.2 + p.phase) * 5.5 * scale * p.scale;
        const span = 12 * scale * p.scale;
        ctx.save();
        ctx.strokeStyle = '#FAF3E4';
        ctx.lineWidth = 2.2 * scale;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(gx - span, gy - wing);
        ctx.quadraticCurveTo(gx - span * 0.45, gy - wing * 1.3, gx, gy);
        ctx.quadraticCurveTo(gx + span * 0.45, gy - wing * 1.3, gx + span, gy - wing);
        ctx.stroke();
        ctx.restore();
      } else if (p.kind === 'lantern') {
        p.y += p.vy * dt;
        p.x += Math.sin(t * 0.8 + p.phase) * 0.005 * dt;
        if (p.y < 0.05) {
          p.y = 0.56;
          p.x = 0.14 + Math.random() * 0.62;
        }
        const lx = p.x * w;
        const ly = p.y * h;
        const ls = p.size * scale;
        ctx.save();
        const aura = ctx.createRadialGradient(lx, ly, 0, lx, ly, ls * 3);
        aura.addColorStop(0, 'rgba(255, 224, 148, 0.85)');
        aura.addColorStop(0.5, 'rgba(255, 174, 88, 0.35)');
        aura.addColorStop(1, 'rgba(255, 150, 60, 0)');
        ctx.fillStyle = aura;
        ctx.beginPath();
        ctx.arc(lx, ly, ls * 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FFE4A3';
        ctx.fillRect(lx - ls * 0.55, ly - ls * 0.75, ls * 1.1, ls * 1.5);
        ctx.restore();
      } else if (p.kind === 'firefly') {
        p.x = (p.x + (p.driftX + Math.sin(t * 0.9 + p.phase) * 0.012) * dt + 1) % 1;
        p.y = Math.min(0.92, Math.max(0.08, p.y + (p.driftY + Math.cos(t * 1.1 + p.phase) * 0.008) * dt));
        const glow = 0.32 + 0.68 * Math.pow(0.5 + 0.5 * Math.sin(t * p.speed * 3 + p.phase), 2);
        const px = p.x * w;
        const py = p.y * h;
        const rad = p.radius * scale * (0.8 + glow * 0.5);
        ctx.save();
        ctx.globalAlpha = glow;
        const grad = ctx.createRadialGradient(px, py, 0, px, py, rad * 3.4);
        if (p.tint === 'cool') {
          grad.addColorStop(0, '#FFFFFF');
          grad.addColorStop(0.4, 'rgba(176, 222, 255, 0.75)');
          grad.addColorStop(1, 'rgba(140, 198, 255, 0)');
        } else {
          grad.addColorStop(0, '#FFF6C8');
          grad.addColorStop(0.4, 'rgba(255, 198, 92, 0.72)');
          grad.addColorStop(1, 'rgba(255, 168, 68, 0)');
        }
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(px, py, rad * 3.4, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else if (p.kind === 'rain') {
        p.x = (p.x + p.vx * dt + 1) % 1;
        p.y = (p.y + p.vy * dt) % 1;
        const rx = p.x * w;
        const ry = p.y * h;
        ctx.save();
        ctx.globalAlpha = p.alpha;
        ctx.strokeStyle = '#DCEBE8';
        ctx.lineWidth = 1.1 * scale;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(rx, ry);
        ctx.lineTo(rx - p.len * 0.14 * scale, ry + p.len * scale);
        ctx.stroke();
        ctx.restore();
      } else if (p.kind === 'ripple') {
        p.age += dt * p.speed;
        if (p.age >= 1) {
          p.age = 0;
          p.x = 0.10 + Math.random() * 0.80;
          p.y = 0.66 + Math.random() * 0.26;
        }
        const rx = p.x * w;
        const ry = p.y * h;
        const rw = p.size * scale * (0.3 + p.age * 1.4);
        ctx.save();
        ctx.globalAlpha = Math.sin(p.age * Math.PI) * 0.38;
        ctx.strokeStyle = '#E8F2EE';
        ctx.lineWidth = 1.1 * scale;
        ctx.beginPath();
        ctx.ellipse(rx, ry, rw, rw * 0.34, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      } else if (p.kind === 'leaf') {
        p.x = (p.x + p.vx * dt + 1) % 1;
        p.y = (p.y + p.vy * dt) % 1;
        p.rot += p.vrot * dt;
        ctx.save();
        ctx.translate(p.x * w, p.y * h);
        ctx.rotate(p.rot);
        ctx.globalAlpha = 0.82;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.ellipse(0, 0, p.size * scale, p.size * 0.28 * scale, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else if (p.kind === 'water_lantern') {
        p.x += p.vx * dt;
        if (p.x > 0.92) p.x = 0.10;
        const wx = p.x * w;
        const wy = (p.y + Math.sin(t * 1.2 + p.phase) * 0.004) * h;
        const ws = p.size * scale;
        ctx.save();
        const glow = ctx.createRadialGradient(wx, wy, 0, wx, wy, ws * 2.8);
        glow.addColorStop(0, 'rgba(255, 224, 152, 0.82)');
        glow.addColorStop(0.55, 'rgba(249, 168, 178, 0.35)');
        glow.addColorStop(1, 'rgba(249, 168, 178, 0)');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(wx, wy, ws * 2.8, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FCD2C5';
        ctx.beginPath();
        ctx.ellipse(wx, wy, ws * 0.95, ws * 0.55, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FFE99D';
        ctx.beginPath();
        ctx.arc(wx, wy - ws * 0.15, ws * 0.32, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else if (p.kind === 'snow') {
        p.x = (p.x + (p.vx + Math.sin(t * 0.85 + p.phase) * 0.008) * dt + 1) % 1;
        p.y = (p.y + p.vy * dt) % 1;
        const sx = p.x * w;
        const sy = p.y * h;
        const sr = p.size * scale;
        ctx.save();
        ctx.globalAlpha = p.alpha * (0.78 + 0.22 * Math.sin(t * 1.4 + p.phase));
        const snowGrad = ctx.createRadialGradient(sx, sy, 0, sx, sy, sr * 1.8);
        snowGrad.addColorStop(0, '#FFFFFF');
        snowGrad.addColorStop(0.55, 'rgba(232, 245, 255, 0.82)');
        snowGrad.addColorStop(1, 'rgba(220, 238, 255, 0)');
        ctx.fillStyle = snowGrad;
        ctx.beginPath();
        ctx.arc(sx, sy, sr * 1.8, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else if (p.kind === 'aurora') {
        const cy = (p.y + Math.sin(t * 0.45 + p.phase) * p.amp) * h;
        const bandH = 38 * scale;
        ctx.save();
        ctx.globalAlpha = 0.14 + 0.06 * Math.sin(t * 0.72 + p.phase);
        const grad = ctx.createLinearGradient(0, cy - bandH, 0, cy + bandH);
        if (p.hue === 'emerald') {
          grad.addColorStop(0, 'rgba(92, 235, 178, 0)');
          grad.addColorStop(0.45, 'rgba(104, 245, 186, 0.72)');
          grad.addColorStop(0.75, 'rgba(136, 224, 255, 0.35)');
          grad.addColorStop(1, 'rgba(104, 245, 186, 0)');
        } else {
          grad.addColorStop(0, 'rgba(122, 228, 255, 0)');
          grad.addColorStop(0.5, 'rgba(126, 236, 212, 0.65)');
          grad.addColorStop(0.8, 'rgba(195, 168, 255, 0.3)');
          grad.addColorStop(1, 'rgba(122, 228, 255, 0)');
        }
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(0, cy - bandH * 0.4);
        ctx.bezierCurveTo(w * 0.28, cy - bandH * 0.9, w * 0.62, cy + bandH * 0.35, w, cy - bandH * 0.3);
        ctx.lineTo(w, cy + bandH);
        ctx.bezierCurveTo(w * 0.66, cy + bandH * 1.25, w * 0.32, cy + bandH * 0.1, 0, cy + bandH * 0.85);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
    }

    for (let i = bursts.length - 1; i >= 0; i--) {
      const b = bursts[i];
      b.age += dt;
      if (b.age < 0) continue;
      if (b.age >= b.life) { bursts.splice(i, 1); continue; }
      const alpha = Math.max(0, 1 - b.age / b.life);

      if (b.kind === 'ripple_burst') {
        const prog = b.age / b.life;
        const rw = b.size * scale * (0.25 + prog * 1.5);
        ctx.save();
        ctx.globalAlpha = (1 - prog) * 0.68;
        ctx.strokeStyle = b.color;
        ctx.lineWidth = 1.6 * scale;
        ctx.beginPath();
        ctx.ellipse(b.x * w, b.y * h, rw, rw * 0.35, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      } else if (b.kind === 'aurora_burst') {
        const prog = b.age / b.life;
        const bw = b.size * scale * (0.6 + prog * 1.4);
        ctx.save();
        ctx.globalAlpha = Math.sin(prog * Math.PI) * 0.42;
        const grad = ctx.createRadialGradient(b.x * w, b.y * h, 0, b.x * w, b.y * h, bw);
        grad.addColorStop(0, b.color);
        grad.addColorStop(0.5, 'rgba(126, 240, 210, 0.32)');
        grad.addColorStop(1, 'rgba(126, 240, 210, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.ellipse(b.x * w, b.y * h, bw * 1.35, bw * 0.55, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else if (b.kind === 'spark') {
        b.vx *= 1 - 1.1 * dt;
        b.vy = b.vy * (1 - 1.1 * dt) + 0.14 * dt;
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        const bx = b.x * w;
        const by = b.y * h;
        const r = b.size * scale;
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = b.color;
        ctx.shadowColor = b.color;
        ctx.shadowBlur = 8 * scale;
        ctx.beginPath();
        ctx.arc(bx, by, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else {
        b.vy += 0.28 * dt;
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        b.rot += b.vrot * dt;
        ctx.save();
        ctx.translate(b.x * w, b.y * h);
        ctx.rotate(b.rot);
        ctx.globalAlpha = alpha;
        ctx.fillStyle = b.color;
        ctx.fillRect(-b.size * scale, -b.size * 0.6 * scale, b.size * 2 * scale, b.size * 1.2 * scale);
        ctx.restore();
      }
    }

    rafId = requestAnimationFrame(drawFrame);
  }

  return {
    setMode(m) { seedAmbient(m); },
    start() {
      if (running) return;
      running = true;
      lastT = performance.now();
      rafId = requestAnimationFrame(drawFrame);
    },
    stop() {
      running = false;
      if (rafId) cancelAnimationFrame(rafId);
      rafId = null;
    },
    spawnBurst,
    spawnFireworkBurst,
    spawnSteamBurst,
    spawnWaterLanternBurst,
    spawnAuroraBurst,
    spawnCitrusBurst,
    spawnOsmanthusBurst,
    spawnSolsticeBurst,
  };
}
