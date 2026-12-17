// JELTA — Flip the Omelette ("Переверни Омлет") Farm Mini-Game
// Rectangular brick-shaped Gudetama omelette (random omelette shade every session!).
// Progressive reward: 1st hit = +50 🥚, every next hit +10 🥚 more (50, 60, 70, 80...), while the hit zone shrinks!
(() => {
  const BASE_REWARD = 50;
  const REWARD_STEP = 10;

  const canvas = document.getElementById('panflipCanvas');
  const statusEl = document.getElementById('panflipStatus');
  const bestChipEl = document.getElementById('panflipBestChip');
  const totalEarnedEl = document.getElementById('panflipTotalEarned');

  if (!canvas) return;
  const ctx = canvas.getContext('2d', { alpha: false });
  const W = canvas.width;   // 360
  const H = canvas.height;  // 420
  const IS_MOBILE = window.innerWidth <= 768;
  const DPR = IS_MOBILE ? 1 : Math.min(1.5, Math.max(1.25, window.devicePixelRatio || 1.25));
  canvas.width = Math.round(W * DPR);
  canvas.height = Math.round(H * DPR);
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);

  // Same warm omelette shades as Tower (every session gets a fresh random omelette color!)
  const OMELETTE_PALETTE = [
    { name: 'Белковый',   top: '#ffffff', main: '#f8fafc', side: '#cbd5e1', stroke: '#94a3b8' },
    { name: 'Сливочный',  top: '#fffbeb', main: '#fef3c7', side: '#fde68a', stroke: '#b45309' },
    { name: 'Масляный',   top: '#fef9c3', main: '#fde047', side: '#eab308', stroke: '#854d0e' },
    { name: 'Желтковый',  top: '#fde047', main: '#facc15', side: '#ca8a04', stroke: '#713f12' },
    { name: 'Тамагояки',  top: '#fed7aa', main: '#fbbf24', side: '#d97706', stroke: '#78350f' },
    { name: 'Бежевый',    top: '#f5efe6', main: '#e7cfa5', side: '#c8a878', stroke: '#6b4c2a' },
    { name: 'Поджаристый',top: '#e6ccb2', main: '#d4a373', side: '#a97142', stroke: '#5c3a21' },
    { name: 'Карамельный',top: '#ddb892', main: '#b07d4f', side: '#7f4f24', stroke: '#432818' }
  ];

  let phase = 'idle'; // 'idle' | 'playing' | 'dead'
  let sessionPalIdx = 2;
  let sessionFace = 0;
  let streak = 0;
  let runEarned = 0;
  let lastTs = 0;
  let deadAt = 0;
  let lastHitAt = 0;

  // Timing bar state (normalized 0..1)
  let cursorPos = 0.15;
  let cursorDir = 1;
  let zoneStart = 0.36;
  let zoneWidth = 0.28;

  // Omelette brick animation state
  let flipAnim = 0;    // 0 = resting on pan, >0..1 = flipping up & landing
  let panDip = 0;      // pan recoil when catching
  let missAnim = null; // { x, y, vx, vy, rot, vrot }
  let sparks = [];
  let floats = [];

  function updateStatsUI() {
    const st = CasinoApp.getState();
    const best = Math.max(0, Math.round(Number(st.panflipBest) || 0));
    const total = Math.max(0, Math.round(Number(st.panflipTotalEarned) || 0));
    if (bestChipEl) bestChipEl.textContent = String(best);
    if (totalEarnedEl) totalEarnedEl.textContent = CasinoApp.formatNum(total);
  }

  function setupZoneForStreak(s) {
    // Gradually shrinks from 25% down to 6%
    zoneWidth = Math.max(0.06, 0.25 - s * 0.017);
    const minStart = 0.08;
    const maxStart = 0.92 - zoneWidth;
    let candidate = minStart + Math.random() * Math.max(0.01, maxStart - minStart);
    // Avoid spawning the next zone directly under the current cursor (prevents double-tap spam)
    for (let tries = 0; tries < 8; tries++) {
      const center = candidate + zoneWidth / 2;
      if (Math.abs(center - cursorPos) >= 0.18) break;
      candidate = minStart + Math.random() * Math.max(0.01, maxStart - minStart);
    }
    zoneStart = candidate;
  }

  function pickNewSessionOmelette() {
    let next = Math.floor(Math.random() * OMELETTE_PALETTE.length);
    if (next === sessionPalIdx) next = (next + 1 + Math.floor(Math.random() * 5)) % OMELETTE_PALETTE.length;
    sessionPalIdx = next;
    sessionFace = Math.floor(Math.random() * 6);
  }

  // 10 Nature / Camping Backdrops for the Portable Gas Stove Omelette Game (ultra-fast 60fps!)
  const PANFLIP_NATURES = [
    { name: 'Хвойный лес',     s0: '#041410', s1: '#0b2e24', s2: '#134e3a', hill: '#052018', kind: 'forest',   pCol: '#bef264' },
    { name: 'Зимний лес',      s0: '#08172e', s1: '#143359', s2: '#29507a', hill: '#dbeafe', kind: 'winter',   pCol: '#ffffff' },
    { name: 'Тропический пляж',s0: '#0f172a', s1: '#0e7490', s2: '#f59e0b', hill: '#0c4a6e', kind: 'tropics',  pCol: '#fef08a' },
    { name: 'Альпийские горы', s0: '#0b1830', s1: '#1d4ed8', s2: '#60a5fa', hill: '#1e293b', kind: 'alpine',   pCol: '#e0f2fe' },
    { name: 'Пустыня Сахара',  s0: '#1c1026', s1: '#7c2d12', s2: '#d97706', hill: '#92400e', kind: 'desert',   pCol: '#fde68a' },
    { name: 'Сад Сакуры',      s0: '#1f1024', s1: '#581c57', s2: '#be185d', hill: '#3b0745', kind: 'sakura',   pCol: '#fbcfe8' },
    { name: 'Осенний лес',     s0: '#1a1014', s1: '#7c2d12', s2: '#b45309', hill: '#451a03', kind: 'autumn',   pCol: '#fb923c' },
    { name: 'Тундра и Аврора', s0: '#020617', s1: '#0c4a6e', s2: '#065f46', hill: '#1e293b', kind: 'aurora',   pCol: '#67e8f9' },
    { name: 'Вулкан',          s0: '#090507', s1: '#450a0a', s2: '#991b1b', hill: '#18181b', kind: 'volcano',  pCol: '#fb923c' },
    { name: 'Летний рассвет',  s0: '#1e293b', s1: '#4d7c0f', s2: '#ca8a04', hill: '#14532d', kind: 'meadow',   pCol: '#fef9c3' }
  ];
  let bgThemeIdx = Math.floor(Math.random() * PANFLIP_NATURES.length);

  function pickNextNature(prev) {
    let idx = Math.floor(Math.random() * PANFLIP_NATURES.length);
    if (idx === prev) idx = (idx + 1 + Math.floor(Math.random() * (PANFLIP_NATURES.length - 1))) % PANFLIP_NATURES.length;
    return idx;
  }

  function drawNatureBackdrop(nowTs) {
    const nat = PANFLIP_NATURES[bgThemeIdx] || PANFLIP_NATURES[0];
    const t = (nowTs || 0) * 0.001;
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, nat.s0);
    bg.addColorStop(0.58, nat.s1);
    bg.addColorStop(1, nat.s2);
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    ctx.save();
    if (nat.kind === 'aurora') {
      for (let b = 0; b < 2; b++) {
        ctx.beginPath();
        for (let x = 0; x <= W; x += 24) {
          const y = 62 + b * 34 + Math.sin(x * 0.02 + t + b) * 14;
          if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = b === 0 ? 'rgba(52,211,153,0.24)' : 'rgba(56,189,248,0.2)';
        ctx.lineWidth = 16; ctx.lineCap = 'round'; ctx.stroke();
      }
    } else if (nat.kind === 'tropics' || nat.kind === 'meadow' || nat.kind === 'desert') {
      ctx.fillStyle = 'rgba(254, 240, 138, 0.42)';
      ctx.beginPath(); ctx.arc(W * 0.78, 72, 22, 0, Math.PI * 2); ctx.fill();
    }

    // Background hills / mountains / dunes
    ctx.fillStyle = nat.hill;
    if (nat.kind === 'alpine' || nat.kind === 'volcano') {
      ctx.beginPath();
      ctx.moveTo(0, 310); ctx.lineTo(72, 165); ctx.lineTo(155, 255); ctx.lineTo(245, 145); ctx.lineTo(360, 275); ctx.lineTo(360, H); ctx.lineTo(0, H);
      ctx.closePath(); ctx.fill();
      if (nat.kind === 'alpine') {
        ctx.fillStyle = 'rgba(255,255,255,0.65)';
        ctx.beginPath(); ctx.moveTo(72, 165); ctx.lineTo(54, 202); ctx.lineTo(90, 198); ctx.closePath(); ctx.fill();
        ctx.beginPath(); ctx.moveTo(245, 145); ctx.lineTo(222, 188); ctx.lineTo(268, 184); ctx.closePath(); ctx.fill();
      } else {
        ctx.fillStyle = 'rgba(239,68,68,0.55)';
        ctx.beginPath(); ctx.arc(245, 148, 16, 0, Math.PI * 2); ctx.fill();
      }
    } else {
      ctx.beginPath();
      ctx.moveTo(0, 278);
      ctx.quadraticCurveTo(95, 236, 185, 268);
      ctx.quadraticCurveTo(280, 294, W, 256);
      ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath(); ctx.fill();
    }

    // Pine trees / palm trees silhouettes
    if (nat.kind === 'forest' || nat.kind === 'winter' || nat.kind === 'autumn') {
      const treeCol = nat.kind === 'winter' ? '#1e3a5f' : (nat.kind === 'autumn' ? '#9a3412' : '#022c22');
      const trees = [22, 58, 295, 334];
      trees.forEach((tx, idx) => {
        const ty = 266 + (idx % 2) * 10;
        ctx.fillStyle = treeCol;
        ctx.beginPath(); ctx.moveTo(tx, ty - 68); ctx.lineTo(tx + 22, ty); ctx.lineTo(tx - 22, ty); ctx.closePath(); ctx.fill();
        if (nat.kind === 'winter') {
          ctx.fillStyle = 'rgba(255,255,255,0.75)';
          ctx.beginPath(); ctx.moveTo(tx, ty - 68); ctx.lineTo(tx + 10, ty - 38); ctx.lineTo(tx - 10, ty - 38); ctx.closePath(); ctx.fill();
        }
      });
    } else if (nat.kind === 'tropics') {
      // Palm tree silhouettes left & right
      ctx.strokeStyle = '#1e1b18'; ctx.lineWidth = 6; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(24, 300); ctx.quadraticCurveTo(38, 230, 56, 182); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(336, 300); ctx.quadraticCurveTo(320, 235, 304, 190); ctx.stroke();
      ctx.fillStyle = '#064e3b';
      [[56,182],[304,190]].forEach(([px, py]) => {
        for (let a = 0; a < 5; a++) {
          const ang = -2.6 + a * 0.9;
          ctx.beginPath(); ctx.ellipse(px + Math.cos(ang)*18, py + Math.sin(ang)*10, 18, 5, ang, 0, Math.PI * 2); ctx.fill();
        }
      });
    }

    // Lightweight drifting nature particles (snow / fireflies / petals / sparks)
    ctx.fillStyle = nat.pCol;
    for (let i = 0; i < 12; i++) {
      const seed = (i + 1) * 73.1;
      let px = ((Math.sin(seed) * 0.5 + 0.5) * W);
      let py = ((Math.cos(seed * 1.4) * 0.5 + 0.5) * 260);
      if (nat.kind === 'winter' || nat.kind === 'sakura' || nat.kind === 'autumn') {
        py = (py + t * (16 + (i % 4) * 5)) % 280;
        px = (px + Math.sin(t + i) * 10 + W) % W;
      } else if (nat.kind === 'volcano') {
        py = ((py - t * (18 + (i % 4) * 5)) % 280 + 280) % 280;
      }
      ctx.globalAlpha = 0.25 + 0.4 * (0.5 + 0.5 * Math.sin(t * 2 + seed));
      ctx.fillRect(px, py, 2.5, 2.5);
    }
    ctx.restore();
  }

  function resetRun() {
    if (phase === 'dead') {
      bgThemeIdx = pickNextNature(bgThemeIdx);
    }
    streak = 0;
    runEarned = 0;
    flipAnim = 0;
    panDip = 0;
    missAnim = null;
    sparks = [];
    floats = [];
    cursorPos = 0.12;
    cursorDir = 1;
    pickNewSessionOmelette();
    setupZoneForStreak(0);
  }

  function startGame() {
    resetRun();
    phase = 'playing';
    CasinoAudio.chip();
    if (statusEl) {
      statusEl.className = 'match3-status';
      statusEl.textContent = 'Ловите бегунок в зелёной зоне! 1-й бросок +50 🥚, далее +10 🥚 каждый раз';
    }
  }

  function triggerMiss() {
    if (phase === 'dead') return;
    phase = 'dead';
    deadAt = performance.now();
    const dir = cursorPos < zoneStart ? -1 : 1;
    missAnim = {
      x: 158, y: 214,
      vx: dir * 165, vy: -310,
      rot: 0, vrot: dir * 7.5
    };
    CasinoAudio.panMiss();

    const st = CasinoApp.getState();
    if (streak > (Number(st.panflipBest) || 0)) st.panflipBest = streak;
    if (runEarned > 0) {
      CasinoApp.logOperation('Переверни Омлет', `Успешных бросков: ${streak}`, runEarned);
    }
    CasinoApp.saveState();
    if (window.CasinoCloud && window.CasinoCloud.syncNow) window.CasinoCloud.syncNow();
    updateStatsUI();

    if (statusEl) {
      statusEl.className = runEarned > 0 ? 'match3-status win' : 'match3-status';
      statusEl.textContent = runEarned > 0
        ? `🍳 Омлет улетел! Бросков: ${streak} • Заработано +${CasinoApp.formatNum(runEarned)} 🥚`
        : '💥 Мимо зоны! Нажмите РЕСТАРТ или Пробел для новой попытки';
    }
  }

  function onAction() {
    if (phase === 'idle') {
      startGame();
      return;
    }
    if (phase === 'dead') {
      if (performance.now() - deadAt < 380) return;
      startGame();
      return;
    }

    if (performance.now() - lastHitAt < 180) return;

    // Check hit inside target zone (small forgiving 0.012 edge grace)
    const hit = cursorPos >= (zoneStart - 0.012) && cursorPos <= (zoneStart + zoneWidth + 0.012);
    if (!hit) {
      triggerMiss();
      return;
    }

    lastHitAt = performance.now();
    streak++;
    const gain = BASE_REWARD + (streak - 1) * REWARD_STEP;
    runEarned += gain;

    const st = CasinoApp.getState();
    st.panflipTotalEarned = (Number(st.panflipTotalEarned) || 0) + gain;
    if (streak > (Number(st.panflipBest) || 0)) st.panflipBest = streak;
    CasinoApp.credit(gain, false, true);
    updateStatsUI();

    flipAnim = 1.0;
    panDip = 1.0;

    // Butter / sizzle sparks
    for (let i = 0; i < 12; i++) {
      const ang = -Math.PI * 0.15 - Math.random() * Math.PI * 0.7;
      const spd = 70 + Math.random() * 110;
      sparks.push({
        x: 158 + (Math.random() - 0.5) * 70,
        y: 224,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        r: 2 + Math.random() * 2.5,
        col: i % 2 === 0 ? '#fde047' : '#ffffff',
        life: 0.7 + Math.random() * 0.35
      });
    }

    const isBig = streak % 5 === 0;
    floats.push({
      x: 158,
      y: 165,
      text: `+${gain} 🥚`,
      col: isBig ? '#4ade80' : '#fde047',
      life: 1.0
    });

    if (isBig) {
      CasinoAudio.panFlip(streak);
      CasinoAudio.winTier(25);
      CasinoApp.burstCrystals(18);
    } else {
      CasinoAudio.panFlip(streak);
    }

    setupZoneForStreak(streak);
  }

  function drawBrickFace(cx, cy, faceId, isDead, isFlipping) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.fillStyle = '#1c0d04';
    ctx.strokeStyle = '#1c0d04';
    ctx.lineCap = 'round';

    if (isDead) {
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-16, -5); ctx.lineTo(-10, 1); ctx.moveTo(-10, -5); ctx.lineTo(-16, 1);
      ctx.moveTo(10, -5); ctx.lineTo(16, 1); ctx.moveTo(16, -5); ctx.lineTo(10, 1);
      ctx.stroke();
      ctx.beginPath(); ctx.ellipse(0, 7, 5, 2.5, 0, 0, Math.PI * 2); ctx.stroke();
    } else if (isFlipping) {
      // Excited/surprised mid-air flip face!
      ctx.beginPath(); ctx.arc(-13, -3, 3.2, 0, Math.PI * 2); ctx.arc(13, -3, 3.2, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(-14, -4, 1, 0, Math.PI * 2); ctx.arc(12, -4, 1, 0, Math.PI * 2); ctx.fill();
      ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.ellipse(0, 6, 4.5, 3.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    } else if (faceId % 3 === 0) {
      // Classic lazy Gudetama
      ctx.beginPath();
      ctx.ellipse(-13, -3, 4.2, 1.9, -0.1, 0, Math.PI * 2);
      ctx.ellipse(13, -3, 4.2, 1.9, 0.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.ellipse(0, 5.5, 5.8, 2.8, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    } else if (faceId % 3 === 1) {
      // Blushing chill Gudetama
      ctx.fillStyle = 'rgba(244, 63, 94, 0.35)';
      ctx.beginPath(); ctx.ellipse(-20, 3, 4.6, 2.3, 0, 0, Math.PI * 2); ctx.ellipse(20, 3, 4.6, 2.3, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#1c0d04';
      ctx.beginPath(); ctx.ellipse(-12, -2.5, 3.3, 1.8, 0, 0, Math.PI * 2); ctx.ellipse(12, -2.5, 3.3, 1.8, 0, 0, Math.PI * 2); ctx.fill();
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(-4, 4.5); ctx.quadraticCurveTo(0, 8.5, 4, 4.5); ctx.stroke();
    } else {
      // Sleepy (- _ -)
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(-17, -2); ctx.lineTo(-8, -2);
      ctx.moveTo(8, -2); ctx.lineTo(17, -2);
      ctx.moveTo(-4, 5.5); ctx.quadraticCurveTo(0, 7.5, 4, 5.5);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawOmeletteBrick(cx, cy, rot, isDead, isFlipping) {
    const pal = OMELETTE_PALETTE[sessionPalIdx] || OMELETTE_PALETTE[2];
    const bw = 114;
    const bh = 44;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rot);

    // Subtle 3D thickness lip at bottom of brick
    ctx.fillStyle = pal.side;
    ctx.beginPath();
    ctx.roundRect(-bw / 2, -bh / 2 + 5, bw, bh, 10);
    ctx.fill();

    // Main rectangular omelette brick
    const grad = ctx.createLinearGradient(0, -bh / 2, 0, bh / 2);
    grad.addColorStop(0, pal.top);
    grad.addColorStop(0.55, pal.main);
    grad.addColorStop(1, pal.side);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.roundRect(-bw / 2, -bh / 2, bw, bh, 10);
    ctx.fill();

    // Glossy cooked top highlight
    ctx.fillStyle = 'rgba(255, 255, 255, 0.32)';
    ctx.beginPath();
    ctx.roundRect(-bw / 2 + 7, -bh / 2 + 4, bw - 14, 8, 4);
    ctx.fill();

    // Crisp brick outline
    ctx.strokeStyle = pal.stroke;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.roundRect(-bw / 2 + 0.5, -bh / 2 + 0.5, bw - 1, bh - 1, 10);
    ctx.stroke();

    drawBrickFace(0, 1, sessionFace, isDead, isFlipping);
    ctx.restore();
  }

  function update(dt) {
    if (phase === 'playing') {
      const speed = Math.min(2.15, 0.88 + streak * 0.055);
      cursorPos += cursorDir * speed * dt;
      if (cursorPos >= 1) { cursorPos = 1; cursorDir = -1; }
      else if (cursorPos <= 0) { cursorPos = 0; cursorDir = 1; }
    }

    if (flipAnim > 0) {
      flipAnim = Math.max(0, flipAnim - dt * 1.75);
    }
    if (panDip > 0) {
      panDip = Math.max(0, panDip - dt * 3.8);
    }
    if (missAnim) {
      missAnim.vy += 880 * dt;
      missAnim.x += missAnim.vx * dt;
      missAnim.y += missAnim.vy * dt;
      missAnim.rot += missAnim.vrot * dt;
    }

    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i];
      s.vy += 260 * dt;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.life -= dt * 1.6;
      if (s.life <= 0) sparks.splice(i, 1);
    }

    for (let i = floats.length - 1; i >= 0; i--) {
      floats[i].y -= 38 * dt;
      floats[i].life -= dt * 1.15;
      if (floats[i].life <= 0) floats.splice(i, 1);
    }
  }

  function draw(nowTs) {
    // 10 nature / camping backdrops (random every run!)
    drawNatureBackdrop(nowTs);

    // Subtle blue-orange gas burner glow under pan
    const glow = ctx.createRadialGradient(158, 250, 8, 158, 250, 92);
    glow.addColorStop(0, 'rgba(56, 189, 248, 0.36)');
    glow.addColorStop(0.55, 'rgba(249, 115, 22, 0.22)');
    glow.addColorStop(1, 'rgba(249, 115, 22, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(40, 175, 240, 140);

    // Japanese portable cassette gas stove (brushed silver deck + black canister compartment + blue gas flame ring)
    ctx.save();
    const stoveX = 56;
    const stoveY = 266;
    const stoveW = 248;
    const burnerCx = 158;

    // Animated blue-tipped gas burner flames under the pan
    const flameBaseY = 264;
    for (let i = -3; i <= 3; i++) {
      const fx = burnerCx + i * 10.5;
      const flick = Math.sin(nowTs * 0.026 + i * 1.7) * 2.5 + Math.cos(nowTs * 0.04 - i) * 1.5;
      const fh = 13 + (3 - Math.abs(i)) * 1.8 + flick;

      // Blue gas flame outer
      ctx.fillStyle = 'rgba(56, 189, 248, 0.9)';
      ctx.beginPath();
      ctx.moveTo(fx - 4.5, flameBaseY);
      ctx.quadraticCurveTo(fx - 3, flameBaseY - fh * 0.65, fx + flick * 0.18, flameBaseY - fh);
      ctx.quadraticCurveTo(fx + 3, flameBaseY - fh * 0.65, fx + 4.5, flameBaseY);
      ctx.closePath();
      ctx.fill();

      // Bright cyan-white inner core + tiny orange heat tip
      ctx.fillStyle = '#e0f2fe';
      ctx.beginPath();
      ctx.moveTo(fx - 2.2, flameBaseY);
      ctx.quadraticCurveTo(fx - 1.2, flameBaseY - fh * 0.5, fx, flameBaseY - fh * 0.68);
      ctx.quadraticCurveTo(fx + 1.2, flameBaseY - fh * 0.5, fx + 2.2, flameBaseY);
      ctx.closePath();
      ctx.fill();

      if (Math.abs(i) <= 1) {
        ctx.fillStyle = 'rgba(251, 146, 60, 0.85)';
        ctx.beginPath();
        ctx.arc(fx + flick * 0.18, flameBaseY - fh + 1, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Silver burner ring & metallic pot-support prongs
    ctx.fillStyle = '#94a3b8';
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.roundRect(burnerCx - 34, 260, 68, 7, 3); ctx.fill(); ctx.stroke();

    // Left & right silver prongs supporting pan
    ctx.fillStyle = '#cbd5e1';
    ctx.strokeStyle = '#475569';
    ctx.beginPath();
    ctx.moveTo(burnerCx - 58, 267); ctx.lineTo(burnerCx - 52, 248); ctx.lineTo(burnerCx - 43, 248); ctx.lineTo(burnerCx - 46, 267);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(burnerCx + 58, 267); ctx.lineTo(burnerCx + 52, 248); ctx.lineTo(burnerCx + 43, 248); ctx.lineTo(burnerCx + 46, 267);
    ctx.closePath(); ctx.fill(); ctx.stroke();

    // Lower matte-black stove chassis
    ctx.fillStyle = '#18181b';
    ctx.strokeStyle = '#3f3f46';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.roundRect(stoveX, stoveY + 6, stoveW, 28, 6);
    ctx.fill();
    ctx.stroke();

    // Rubber feet
    ctx.fillStyle = '#09090b';
    ctx.fillRect(stoveX + 12, stoveY + 34, 14, 4);
    ctx.fillRect(stoveX + stoveW - 26, stoveY + 34, 14, 4);

    // Left brushed-silver top deck
    const silverGrad = ctx.createLinearGradient(stoveX, stoveY, stoveX + 184, stoveY + 10);
    silverGrad.addColorStop(0, '#f1f5f9');
    silverGrad.addColorStop(0.5, '#cbd5e1');
    silverGrad.addColorStop(1, '#94a3b8');
    ctx.fillStyle = silverGrad;
    ctx.beginPath();
    ctx.roundRect(stoveX, stoveY, 184, 10, [5, 2, 2, 2]);
    ctx.fill();
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 1;
    ctx.stroke();

    // Right raised glossy-black gas canister compartment
    const blkGrad = ctx.createLinearGradient(stoveX + 182, stoveY - 6, stoveX + 182, stoveY + 12);
    blkGrad.addColorStop(0, '#3f3f46');
    blkGrad.addColorStop(0.45, '#18181b');
    blkGrad.addColorStop(1, '#09090b');
    ctx.fillStyle = blkGrad;
    ctx.beginPath();
    ctx.roundRect(stoveX + 182, stoveY - 5, 66, 15, [4, 6, 2, 2]);
    ctx.fill();
    ctx.strokeStyle = '#52525b';
    ctx.stroke();

    // Ventilation dots on black canister cover
    ctx.fillStyle = '#09090b';
    for (let d = 0; d < 4; d++) {
      ctx.beginPath();
      ctx.arc(stoveX + 194 + d * 13, stoveY + 1, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }

    // Red/white "2.5kW" front badge (just like Iwatani stove!)
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(stoveX + 16, stoveY + 16, 14, 10);
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 8.5px Inter, system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('2.5kW', stoveX + 35, stoveY + 24);

    // Rotary gas regulator knob on right front panel + white arc
    const knobX = stoveX + 216;
    const knobY = stoveY + 21;
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(knobX, knobY, 10, Math.PI * 0.85, Math.PI * 1.45);
    ctx.stroke();
    ctx.fillStyle = '#27272a';
    ctx.strokeStyle = '#71717a';
    ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.arc(knobX, knobY, 7.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    // Knob ridge
    ctx.fillStyle = '#09090b';
    ctx.fillRect(knobX - 2, knobY - 7, 4, 14);
    ctx.restore();

    // Rising steam wisps
    ctx.save();
    for (let i = 0; i < 3; i++) {
      const p = ((nowTs * 0.0005 + i * 0.33) % 1);
      const sx = 122 + i * 36 + Math.sin(nowTs * 0.003 + i) * 7;
      const sy = 192 - p * 85;
      ctx.globalAlpha = Math.sin(p * Math.PI) * 0.28;
      ctx.strokeStyle = '#fef3c7';
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.quadraticCurveTo(sx + 6, sy - 10, sx - 2, sy - 20);
      ctx.stroke();
    }
    ctx.restore();

    // Frying Pan (recoil dip when flipping)
    const dipY = Math.sin(panDip * Math.PI) * 9;
    const panTilt = Math.sin(panDip * Math.PI) * -0.08;
    ctx.save();
    ctx.translate(158, 232 + dipY);
    ctx.rotate(panTilt);

    // Pan handle
    ctx.fillStyle = '#3f3f46';
    ctx.strokeStyle = '#18181b';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(76, -8, 92, 14, 7);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#18181b';
    ctx.beginPath(); ctx.arc(154, -1, 3.5, 0, Math.PI * 2); ctx.fill();

    // Pan body
    const panGrad = ctx.createLinearGradient(-84, -14, -84, 18);
    panGrad.addColorStop(0, '#52525b');
    panGrad.addColorStop(0.4, '#27272a');
    panGrad.addColorStop(1, '#09090b');
    ctx.fillStyle = panGrad;
    ctx.beginPath();
    ctx.moveTo(-88, -12);
    ctx.lineTo(88, -12);
    ctx.lineTo(74, 16);
    ctx.lineTo(-74, 16);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#71717a';
    ctx.lineWidth = 1.6;
    ctx.stroke();

    // Rim highlight
    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    ctx.fillRect(-84, -11, 168, 3);
    ctx.restore();

    // Rectangular Brick Omelette
    if (missAnim) {
      drawOmeletteBrick(missAnim.x, missAnim.y, missAnim.rot, true, false);
    } else {
      const fProg = 1 - flipAnim; // 0 -> 1 during flip
      const arcY = flipAnim > 0 ? Math.sin(fProg * Math.PI) * 112 : 0;
      const rot = flipAnim > 0 ? fProg * Math.PI * 2 : 0;
      const idleSizzle = phase === 'playing' && flipAnim === 0 ? Math.sin(nowTs * 0.018) * 1.1 : 0;
      drawOmeletteBrick(158, 200 + dipY - arcY + idleSizzle, rot, false, flipAnim > 0.08);
    }

    // Sparks
    for (const s of sparks) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, s.life);
      ctx.fillStyle = s.col;
      ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }

    // Floating +50 / +55 popups
    for (const f of floats) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, f.life);
      ctx.font = '800 16px Inter, system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(0,0,0,0.75)';
      ctx.fillText(f.text, f.x + 1, f.y + 1.5);
      ctx.fillStyle = f.col;
      ctx.fillText(f.text, f.x, f.y);
      ctx.restore();
    }

    // Timing Bar (always visible during playing)
    const barX = 32;
    const barY = 316;
    const barW = W - 64;
    const barH = 26;

    ctx.save();
    ctx.fillStyle = '#14110f';
    ctx.beginPath(); ctx.roundRect(barX, barY, barW, barH, 13); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.14)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Target green-gold hit zone
    const zx = barX + zoneStart * barW;
    const zw = zoneWidth * barW;
    const zGrad = ctx.createLinearGradient(zx, barY, zx, barY + barH);
    zGrad.addColorStop(0, '#4ade80');
    zGrad.addColorStop(1, '#16a34a');
    ctx.fillStyle = zGrad;
    ctx.beginPath(); ctx.roundRect(zx, barY + 2, zw, barH - 4, 10); ctx.fill();

    // Moving pointer needle
    const px = barX + cursorPos * barW;
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = 'rgba(0,0,0,0.45)';
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.roundRect(px - 3, barY - 5, 6, barH + 10, 3); ctx.fill(); ctx.stroke();
    ctx.restore();

    // Next reward hint below timing bar
    if (phase === 'playing') {
      const nextReward = BASE_REWARD + streak * REWARD_STEP;
      const label = `Следующий бросок: +${nextReward} 🥚`;
      ctx.save();
      ctx.font = '800 12.5px Inter, system-ui, sans-serif';
      const tw = ctx.measureText(label).width;
      const pillW = tw + 24;
      const pillH = 24;
      const pillX = W / 2 - pillW / 2;
      const pillY = barY + barH + 10;
      ctx.fillStyle = 'rgba(15, 12, 10, 0.78)';
      ctx.strokeStyle = 'rgba(245, 197, 24, 0.45)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.roundRect(pillX, pillY, pillW, pillH, 999);
      ctx.fill();
      ctx.stroke();
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#fef08a';
      ctx.fillText(label, W / 2, pillY + pillH / 2 + 0.5);
      ctx.restore();
    }

    // Top streak HUD
    ctx.save();
    ctx.font = '900 34px JetBrains Mono, monospace';
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(0,0,0,0.65)';
    ctx.fillText(String(streak), W / 2 + 1.5, 50);
    ctx.fillStyle = '#ffffff';
    ctx.fillText(String(streak), W / 2, 48);
    ctx.restore();

    // Clean JELTA yellow Start / Restart overlay
    if (phase === 'idle' || phase === 'dead') {
      const isIdle = phase === 'idle';
      ctx.save();

      if (!isIdle) {
        const cardW = 248, cardH = 82;
        const cardX = W / 2 - cardW / 2;
        const cardY = 82;
        const cardGrad = ctx.createLinearGradient(cardX, cardY, cardX, cardY + cardH);
        cardGrad.addColorStop(0, 'rgba(28, 24, 20, 0.94)');
        cardGrad.addColorStop(1, 'rgba(14, 12, 10, 0.96)');
        ctx.fillStyle = cardGrad;
        ctx.beginPath(); ctx.roundRect(cardX, cardY, cardW, cardH, 16); ctx.fill();
        ctx.strokeStyle = 'rgba(245, 197, 24, 0.42)';
        ctx.lineWidth = 1.5; ctx.stroke();

        ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)'; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(W / 2, cardY + 14); ctx.lineTo(W / 2, cardY + cardH - 14); ctx.stroke();

        ctx.textAlign = 'center';
        ctx.fillStyle = '#9ca3af'; ctx.font = '700 10.5px Inter, system-ui, sans-serif';
        ctx.fillText('БРОСКОВ', cardX + cardW * 0.25, cardY + 30);
        ctx.fillText('ЗАРАБОТАНО', cardX + cardW * 0.75, cardY + 30);

        ctx.fillStyle = '#ffffff'; ctx.font = '900 24px JetBrains Mono, monospace';
        ctx.fillText(String(streak), cardX + cardW * 0.25, cardY + 62);
        ctx.fillStyle = '#fde047'; ctx.font = '900 20px JetBrains Mono, monospace';
        ctx.fillText(`+${CasinoApp.formatNum(runEarned)} 🥚`, cardX + cardW * 0.75, cardY + 61);
      }

      const btnW = 224, btnH = 42;
      const btnX = W / 2 - btnW / 2;
      const btnY = 352;
      ctx.fillStyle = '#f5c518';
      ctx.beginPath(); ctx.roundRect(btnX, btnY, btnW, btnH, 10); ctx.fill();

      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillStyle = '#12100e'; ctx.font = '800 14px Inter, system-ui, sans-serif';
      ctx.fillText(isIdle ? 'НАЧАТЬ ИГРАТЬ' : 'РЕСТАРТ', W / 2, btnY + btnH / 2 + 0.5);

      ctx.textBaseline = 'alphabetic';
      ctx.fillStyle = 'rgba(226, 232, 240, 0.78)'; ctx.font = '600 10.5px Inter, system-ui, sans-serif';
      ctx.fillText('Тап по экрану или Пробел', W / 2, btnY + btnH + 15);
      ctx.restore();
    }
  }

  const panflipPanelEl = document.getElementById('panel-panflip');
  let rafId = null;
  function loop(ts) {
    if (!panflipPanelEl || !panflipPanelEl.classList.contains('active') || document.hidden) {
      rafId = null;
      lastTs = 0;
      return;
    }
    const dt = lastTs ? Math.min(0.04, (ts - lastTs) / 1000) : 0.016;
    lastTs = ts;
    update(dt);
    draw(ts);
    rafId = requestAnimationFrame(loop);
  }
  function syncPanflipLoop() {
    const active = panflipPanelEl && panflipPanelEl.classList.contains('active') && !document.hidden;
    if (active && !rafId) {
      lastTs = 0;
      rafId = requestAnimationFrame(loop);
    } else if (!active && rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
      lastTs = 0;
    }
  }
  window.addEventListener('jelta:tabchange', syncPanflipLoop);
  document.addEventListener('visibilitychange', syncPanflipLoop);

  canvas.addEventListener('touchstart', e => { e.preventDefault(); }, { passive: false });
  canvas.addEventListener('touchend', e => { e.preventDefault(); }, { passive: false });
  canvas.addEventListener('dblclick', e => { e.preventDefault(); });
  canvas.addEventListener('pointerdown', e => {
    e.preventDefault();
    onAction();
  });

  window.addEventListener('keydown', e => {
    if (e.repeat) return;
    if (e.code !== 'Space' && e.code !== 'ArrowUp') return;
    const panel = document.getElementById('panel-panflip');
    if (!panel || !panel.classList.contains('active')) return;
    if (document.activeElement && ['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName)) return;
    e.preventDefault();
    onAction();
  });

  window.CasinoPanFlip = { refresh: updateStatsUI };
  updateStatsUI();
  resetRun();
  syncPanflipLoop();
})();
