// JELTA — Gudetama Omelette Tower ("Башня Гудетамы") Farm Mini-Game
// Progressive reward: 1st floor = +15 🥚, every next floor +3 🥚 more (15, 18, 21, 24...).
// Every floor is an omelette shade (white, cream, yellow, beige, toasted brown) with a different Gudetama face!
(() => {
  const BASE_REWARD = 15;
  const REWARD_STEP = 3;
  const MAX_REWARD = 60;
  const MAX_PAID_FLOORS = 35;

  const canvas = document.getElementById('towerCanvas');
  const statusEl = document.getElementById('towerStatus');
  const bestChipEl = document.getElementById('towerBestChip');
  const totalEarnedEl = document.getElementById('towerTotalEarned');

  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const W = canvas.width;   // 360
  const H = canvas.height;  // 460
  const BLOCK_H = 34;
  const BASE_Y = H - 52;

  // Warm omelette color palette: white, cream, butter, yolk yellow, tamago gold, beige, toasted caramel, roasted brown
  const OMELETTE_PALETTE = [
    { top: '#ffffff', main: '#f8fafc', side: '#cbd5e1', stroke: '#94a3b8' }, // Egg white
    { top: '#fffbeb', main: '#fef3c7', side: '#fde68a', stroke: '#b45309' }, // Cream omelette
    { top: '#fef9c3', main: '#fde047', side: '#eab308', stroke: '#854d0e' }, // Butter yellow
    { top: '#fde047', main: '#facc15', side: '#ca8a04', stroke: '#713f12' }, // Golden yolk
    { top: '#fed7aa', main: '#fbbf24', side: '#d97706', stroke: '#78350f' }, // Tamagoyaki gold
    { top: '#f5efe6', main: '#e7cfa5', side: '#c8a878', stroke: '#6b4c2a' }, // Soft beige
    { top: '#e6ccb2', main: '#d4a373', side: '#a97142', stroke: '#5c3a21' }, // Toasted beige
    { top: '#ddb892', main: '#b07d4f', side: '#7f4f24', stroke: '#432818' }  // Roasted brown omelette
  ];

  let phase = 'idle'; // 'idle' | 'playing' | 'dead'
  let stack = [];
  let activeBlock = null;
  let fallingPieces = [];
  let floats = [];
  let flashes = [];
  let floors = 0;
  let runEarned = 0;
  let camY = 0;
  let targetCamY = 0;
  let lastTs = 0;
  let deadAt = 0;

  function updateStatsUI() {
    const st = CasinoApp.getState();
    const best = Math.max(0, Math.round(Number(st.towerBest) || 0));
    const total = Math.max(0, Math.round(Number(st.towerTotalEarned) || 0));
    if (bestChipEl) bestChipEl.textContent = String(best);
    if (totalEarnedEl) totalEarnedEl.textContent = CasinoApp.formatNum(total);
  }

  function pickPalette(idx) {
    return OMELETTE_PALETTE[idx % OMELETTE_PALETTE.length];
  }

  function pickFaceVariant(prevFace) {
    let f = Math.floor(Math.random() * 8);
    if (f === prevFace) f = (f + 1 + Math.floor(Math.random() * 6)) % 8;
    return f;
  }

  function spawnNextBlock() {
    const top = stack[stack.length - 1];
    const dir = (floors >= 4 && Math.random() < 0.5) ? 1 : ((stack.length % 2 === 1) ? 1 : -1);
    const baseSpeed = Math.min(460, 195 + floors * 13);
    const speedJitter = floors >= 3 ? (0.84 + Math.random() * 0.34) : 1;
    const speed = Math.round(baseSpeed * speedJitter);
    const startPad = floors >= 3 ? (6 + Math.floor(Math.random() * 28)) : 10;
    const palIdx = (top.palIdx + 1 + Math.floor(Math.random() * 2)) % OMELETTE_PALETTE.length;
    activeBlock = {
      x: dir === 1 ? startPad : Math.max(6, W - top.w - startPad),
      y: top.y - BLOCK_H,
      w: top.w,
      h: BLOCK_H,
      dir,
      speed,
      phase: Math.random() * Math.PI * 2,
      palIdx,
      face: pickFaceVariant(top.face)
    };
  }

  function resetRun() {
    floors = 0;
    runEarned = 0;
    fallingPieces = [];
    floats = [];
    flashes = [];
    camY = 0;
    targetCamY = 0;
    const baseW = 148;
    stack = [{
      x: (W - baseW) / 2,
      y: BASE_Y,
      w: baseW,
      h: BLOCK_H,
      palIdx: Math.floor(Math.random() * OMELETTE_PALETTE.length),
      face: 0
    }];
    activeBlock = null;
  }

  function startGame() {
    resetRun();
    phase = 'playing';
    spawnNextBlock();
    CasinoAudio.chip();
    if (statusEl) {
      statusEl.className = 'match3-status';
      statusEl.textContent = 'Ставьте омлеты ровно! 1-й этаж +15 🥚, каждый следующий +3 🥚 больше';
    }
  }

  function triggerGameOver() {
    if (phase === 'dead') return;
    phase = 'dead';
    deadAt = performance.now();
    activeBlock = null;
    CasinoAudio.lose();

    const st = CasinoApp.getState();
    if (floors > (Number(st.towerBest) || 0)) st.towerBest = floors;
    if (runEarned > 0) {
      CasinoApp.logOperation('Башня Гудетамы', `Построено этажей: ${floors}`, runEarned);
    }
    CasinoApp.saveState();
    if (window.CasinoCloud && window.CasinoCloud.syncNow) window.CasinoCloud.syncNow();
    updateStatsUI();

    if (statusEl) {
      statusEl.className = runEarned > 0 ? 'match3-status win' : 'match3-status';
      statusEl.textContent = runEarned > 0
        ? `🗼 Башня завершена! Этажей: ${floors} • Заработано +${CasinoApp.formatNum(runEarned)} 🥚`
        : '💥 Промах! Нажмите РЕСТАРТ или Пробел, чтобы попробовать снова';
    }
  }

  function dropBlock() {
    if (phase === 'idle') {
      startGame();
      return;
    }
    if (phase === 'dead') {
      if (performance.now() - deadAt < 380) return;
      startGame();
      return;
    }
    if (!activeBlock) return;

    const prev = stack[stack.length - 1];
    const cur = activeBlock;
    const delta = cur.x - prev.x;
    const PERFECT_TOL = 3.5;

    let newX = cur.x;
    let newW = cur.w;
    let isPerfect = false;

    if (Math.abs(delta) <= PERFECT_TOL) {
      // Perfect snap!
      newX = prev.x;
      newW = prev.w;
      isPerfect = true;
    } else {
      const overlapLeft = Math.max(cur.x, prev.x);
      const overlapRight = Math.min(cur.x + cur.w, prev.x + prev.w);
      const overlapW = overlapRight - overlapLeft;

      if (overlapW <= 10) {
        // Complete miss — drop entire block
        fallingPieces.push({
          x: cur.x, y: cur.y, w: cur.w, h: cur.h,
          vx: cur.dir * 35, vy: -30, rot: 0, vrot: cur.dir * 2.4,
          palIdx: cur.palIdx, face: cur.face
        });
        triggerGameOver();
        return;
      }

      newX = overlapLeft;
      newW = overlapW;

      // Spawn sliced falling overhang piece
      const cutW = cur.w - overlapW;
      const cutX = delta > 0 ? overlapRight : cur.x;
      fallingPieces.push({
        x: cutX, y: cur.y, w: cutW, h: cur.h,
        vx: delta > 0 ? 55 : -55, vy: -40, rot: 0, vrot: delta > 0 ? 3.2 : -3.2,
        palIdx: cur.palIdx, face: -1
      });
    }

    // Place block on stack
    stack.push({
      x: newX,
      y: cur.y,
      w: newW,
      h: BLOCK_H,
      palIdx: cur.palIdx,
      face: cur.face
    });

    floors++;
    const gain = floors <= MAX_PAID_FLOORS
      ? Math.min(MAX_REWARD, BASE_REWARD + (floors - 1) * REWARD_STEP)
      : 0;
    runEarned += gain;

    const st = CasinoApp.getState();
    if (gain > 0) st.towerTotalEarned = (Number(st.towerTotalEarned) || 0) + gain;
    if (floors > (Number(st.towerBest) || 0)) st.towerBest = floors;
    if (gain > 0) CasinoApp.credit(gain, false, true);
    updateStatsUI();

    floats.push({
      x: newX + newW / 2,
      y: cur.y - 8,
      text: gain > 0 ? (isPerfect ? `✨ ИДЕАЛЬНО! +${gain} 🥚` : `+${gain} 🥚`) : `🏆 Этаж ${floors}`,
      col: isPerfect ? '#4ade80' : '#fde047',
      life: 1.0
    });

    if (isPerfect) {
      flashes.push({ x: newX, y: cur.y, w: newW, h: BLOCK_H, life: 1.0 });
      CasinoAudio.towerPlace(floors, true);
      CasinoApp.burstCrystals(14);
    } else {
      CasinoAudio.towerPlace(floors, false);
    }

    // Scroll camera up smoothly once tower grows above mid-screen
    const topWorldY = cur.y;
    const desiredScreenY = H * 0.46;
    if (topWorldY - targetCamY < desiredScreenY) {
      targetCamY = topWorldY - desiredScreenY;
    }

    spawnNextBlock();
  }

  function drawGudetamaFace(cx, cy, maxW, faceId) {
    if (maxW < 34 || faceId < 0) return;
    const s = Math.min(1, maxW / 76);
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(s, s);
    ctx.fillStyle = '#1c0d04';
    ctx.strokeStyle = '#1c0d04';
    ctx.lineCap = 'round';

    if (faceId === 0) {
      // Classic lazy Gudetama
      ctx.beginPath();
      ctx.ellipse(-11, -3, 3.8, 1.8, -0.1, 0, Math.PI * 2);
      ctx.ellipse(11, -3, 3.8, 1.8, 0.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.ellipse(0, 4.5, 5.2, 2.6, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    } else if (faceId === 1) {
      // Sleepy closed eyes (- _ -)
      ctx.lineWidth = 2.1;
      ctx.beginPath();
      ctx.moveTo(-15, -2); ctx.lineTo(-7, -2);
      ctx.moveTo(7, -2); ctx.lineTo(15, -2);
      ctx.moveTo(-4, 4.5); ctx.quadraticCurveTo(0, 6.5, 4, 4.5);
      ctx.stroke();
    } else if (faceId === 2) {
      // Surprised wide eyes + small o mouth
      ctx.beginPath();
      ctx.arc(-11, -2.5, 2.8, 0, Math.PI * 2);
      ctx.arc(11, -2.5, 2.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(-11.8, -3.3, 0.9, 0, Math.PI * 2); ctx.arc(10.2, -3.3, 0.9, 0, Math.PI * 2); ctx.fill();
      ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.arc(0, 4.5, 3, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    } else if (faceId === 3) {
      // Cheeky wink + smile
      ctx.beginPath(); ctx.ellipse(-11, -2.5, 3.4, 2, 0, 0, Math.PI * 2); ctx.fill();
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(7, -3.5); ctx.lineTo(14, -1.5); ctx.lineTo(7, 0.5);
      ctx.moveTo(-5, 4); ctx.quadraticCurveTo(0, 8, 5, 4);
      ctx.stroke();
    } else if (faceId === 4) {
      // Annoyed > <
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-14, -5); ctx.lineTo(-8, -2); ctx.lineTo(-14, 1);
      ctx.moveTo(14, -5); ctx.lineTo(8, -2); ctx.lineTo(14, 1);
      ctx.moveTo(-5, 5.5); ctx.quadraticCurveTo(0, 2.5, 5, 5.5);
      ctx.stroke();
    } else if (faceId === 5) {
      // Blushing cute Gudetama
      ctx.fillStyle = 'rgba(244, 63, 94, 0.38)';
      ctx.beginPath(); ctx.ellipse(-17, 2.5, 4.2, 2.2, 0, 0, Math.PI * 2); ctx.ellipse(17, 2.5, 4.2, 2.2, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#1c0d04';
      ctx.beginPath(); ctx.ellipse(-10, -2.5, 3, 1.7, 0, 0, Math.PI * 2); ctx.ellipse(10, -2.5, 3, 1.7, 0, 0, Math.PI * 2); ctx.fill();
      ctx.lineWidth = 1.9;
      ctx.beginPath(); ctx.moveTo(-4, 3.5); ctx.quadraticCurveTo(-2, 6, 0, 3.8); ctx.quadraticCurveTo(2, 6, 4, 3.5); ctx.stroke();
    } else if (faceId === 6) {
      // Cool sunglasses Gudetama
      ctx.fillStyle = '#18181b';
      ctx.beginPath(); ctx.roundRect(-18, -6.5, 14, 8, 2.5); ctx.roundRect(4, -6.5, 14, 8, 2.5); ctx.fill();
      ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-4, -3); ctx.lineTo(4, -3); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(-15, -4); ctx.lineTo(-10, -4); ctx.moveTo(7, -4); ctx.lineTo(12, -4); ctx.stroke();
      ctx.strokeStyle = '#1c0d04'; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.moveTo(-4, 5.5); ctx.quadraticCurveTo(1, 7, 5, 4); ctx.stroke();
    } else {
      // Drooling ultra-lazy Gudetama
      ctx.beginPath();
      ctx.ellipse(-11, -3, 3.8, 1.6, 0.15, 0, Math.PI * 2);
      ctx.ellipse(11, -3, 3.8, 1.6, -0.15, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.ellipse(0, 4, 4.8, 2.4, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#7dd3fc';
      ctx.beginPath(); ctx.ellipse(3.5, 8.2, 2, 3.2, 0, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  function drawOmeletteBlock(x, y, w, h, palIdx, faceId) {
    const pal = pickPalette(palIdx);
    ctx.save();
    // Main omelette brick gradient
    const grad = ctx.createLinearGradient(x, y, x, y + h);
    grad.addColorStop(0, pal.top);
    grad.addColorStop(0.55, pal.main);
    grad.addColorStop(1, pal.side);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 8);
    ctx.fill();

    // Soft glossy omelette top strip
    ctx.fillStyle = 'rgba(255, 255, 255, 0.28)';
    ctx.beginPath();
    ctx.roundRect(x + 4, y + 3, Math.max(0, w - 8), 6, 4);
    ctx.fill();

    ctx.strokeStyle = pal.stroke;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(x + 0.5, y + 0.5, w - 1, h - 1, 8);
    ctx.stroke();

    drawGudetamaFace(x + w / 2, y + h / 2 + 1, w, faceId);
    ctx.restore();
  }

  function update(dt) {
    // Smooth camera
    camY += (targetCamY - camY) * Math.min(1, dt * 8);

    if (phase === 'playing' && activeBlock) {
      const wave = floors >= 10 ? (1 + 0.28 * Math.sin(performance.now() * 0.0042 + (activeBlock.phase || 0))) : 1;
      activeBlock.x += activeBlock.dir * activeBlock.speed * wave * dt;
      if (activeBlock.x <= 8) {
        activeBlock.x = 8;
        activeBlock.dir = 1;
      } else if (activeBlock.x + activeBlock.w >= W - 8) {
        activeBlock.x = W - 8 - activeBlock.w;
        activeBlock.dir = -1;
      }
    }

    for (let i = fallingPieces.length - 1; i >= 0; i--) {
      const f = fallingPieces[i];
      f.vy += 980 * dt;
      f.x += f.vx * dt;
      f.y += f.vy * dt;
      f.rot += f.vrot * dt;
      if (f.y - camY > H + 100) fallingPieces.splice(i, 1);
    }

    for (let i = floats.length - 1; i >= 0; i--) {
      floats[i].y -= 36 * dt;
      floats[i].life -= dt * 1.15;
      if (floats[i].life <= 0) floats.splice(i, 1);
    }

    for (let i = flashes.length - 1; i >= 0; i--) {
      flashes[i].life -= dt * 2.8;
      if (flashes[i].life <= 0) flashes.splice(i, 1);
    }
  }

  function draw() {
    // Warm twilight-kitchen gradient background
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, '#12101a');
    bg.addColorStop(0.65, '#1d1714');
    bg.addColorStop(1, '#291e16');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Subtle height grid lines
    ctx.save();
    ctx.strokeStyle = 'rgba(245, 197, 24, 0.06)';
    ctx.lineWidth = 1;
    const gridOffset = ((-camY) % 44 + 44) % 44;
    for (let y = gridOffset; y < H; y += 44) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
    }
    ctx.restore();

    // World space
    ctx.save();
    ctx.translate(0, -camY);

    // Kitchen plate/table under base block
    ctx.fillStyle = '#332922';
    ctx.beginPath();
    ctx.roundRect(40, BASE_Y + BLOCK_H, W - 80, 14, 7);
    ctx.fill();
    ctx.fillStyle = '#f5c518';
    ctx.fillRect(54, BASE_Y + BLOCK_H, W - 108, 3);

    // Stacked omelette floors
    for (const b of stack) {
      if (b.y - camY > H + 50 || b.y - camY < -60) continue;
      drawOmeletteBlock(b.x, b.y, b.w, b.h, b.palIdx, b.face);
    }

    // Active gliding block
    if (activeBlock) {
      drawOmeletteBlock(activeBlock.x, activeBlock.y, activeBlock.w, activeBlock.h, activeBlock.palIdx, activeBlock.face);
    }

    // Perfect placement golden flash
    for (const fl of flashes) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, fl.life * 0.75);
      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.roundRect(fl.x - (1 - fl.life) * 8, fl.y - (1 - fl.life) * 4, fl.w + (1 - fl.life) * 16, fl.h + (1 - fl.life) * 8, 10);
      ctx.stroke();
      ctx.restore();
    }

    // Falling cut slices
    for (const fp of fallingPieces) {
      ctx.save();
      ctx.translate(fp.x + fp.w / 2, fp.y + fp.h / 2);
      ctx.rotate(fp.rot);
      drawOmeletteBlock(-fp.w / 2, -fp.h / 2, fp.w, fp.h, fp.palIdx, fp.face);
      ctx.restore();
    }

    // Floating popups
    for (const f of floats) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, f.life);
      ctx.font = '800 14.5px Inter, system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = f.col;
      ctx.shadowColor = 'rgba(0,0,0,0.85)';
      ctx.shadowBlur = 4;
      ctx.fillText(f.text, f.x, f.y);
      ctx.restore();
    }

    ctx.restore();

    // Big score HUD
    ctx.save();
    ctx.font = '900 34px JetBrains Mono, monospace';
    ctx.textAlign = 'center';
    ctx.shadowColor = 'rgba(0,0,0,0.85)';
    ctx.shadowBlur = 8;
    ctx.fillStyle = '#ffffff';
    ctx.fillText(String(floors), W / 2, 48);
    ctx.restore();

    // JELTA yellow Start / Restart overlay
    if (phase === 'idle' || phase === 'dead') {
      const isIdle = phase === 'idle';
      ctx.save();

      if (!isIdle) {
        const cardW = 248, cardH = 82;
        const cardX = W / 2 - cardW / 2;
        const cardY = H / 2 - 58;
        ctx.shadowColor = 'rgba(0, 0, 0, 0.65)';
        ctx.shadowBlur = 18;
        ctx.shadowOffsetY = 8;
        const cardGrad = ctx.createLinearGradient(cardX, cardY, cardX, cardY + cardH);
        cardGrad.addColorStop(0, 'rgba(28, 24, 20, 0.92)');
        cardGrad.addColorStop(1, 'rgba(14, 12, 10, 0.95)');
        ctx.fillStyle = cardGrad;
        ctx.beginPath(); ctx.roundRect(cardX, cardY, cardW, cardH, 16); ctx.fill();
        ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
        ctx.strokeStyle = 'rgba(245, 197, 24, 0.42)';
        ctx.lineWidth = 1.5; ctx.stroke();

        ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)'; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(W / 2, cardY + 14); ctx.lineTo(W / 2, cardY + cardH - 14); ctx.stroke();

        ctx.textAlign = 'center';
        ctx.fillStyle = '#9ca3af'; ctx.font = '700 10.5px Inter, system-ui, sans-serif';
        ctx.fillText('ЭТАЖЕЙ', cardX + cardW * 0.25, cardY + 30);
        ctx.fillText('ЗАРАБОТАНО', cardX + cardW * 0.75, cardY + 30);

        ctx.fillStyle = '#ffffff'; ctx.font = '900 24px JetBrains Mono, monospace';
        ctx.fillText(String(floors), cardX + cardW * 0.25, cardY + 62);
        ctx.fillStyle = '#fde047'; ctx.font = '900 20px JetBrains Mono, monospace';
        ctx.fillText(`+${CasinoApp.formatNum(runEarned)} 🥚`, cardX + cardW * 0.75, cardY + 61);
      }

      const btnW = 224, btnH = 46;
      const btnX = W / 2 - btnW / 2;
      const btnY = isIdle ? H / 2 - 12 : H / 2 + 40;
      ctx.shadowColor = 'rgba(0, 0, 0, 0.42)';
      ctx.shadowBlur = 12; ctx.shadowOffsetY = 4;
      ctx.fillStyle = '#f5c518';
      ctx.beginPath(); ctx.roundRect(btnX, btnY, btnW, btnH, 10); ctx.fill();
      ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;

      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillStyle = '#12100e'; ctx.font = '800 14.5px Inter, system-ui, sans-serif';
      ctx.fillText(isIdle ? 'НАЧАТЬ ИГРАТЬ' : 'РЕСТАРТ', W / 2, btnY + btnH / 2 + 0.5);

      ctx.textBaseline = 'alphabetic';
      ctx.fillStyle = 'rgba(226, 232, 240, 0.72)'; ctx.font = '600 11px Inter, system-ui, sans-serif';
      ctx.fillText('Тап по экрану или Пробел', W / 2, btnY + btnH + 20);
      ctx.restore();
    }
  }

  function loop(ts) {
    const panel = document.getElementById('panel-tower');
    const isActive = panel && panel.classList.contains('active') && !document.hidden;
    if (isActive) {
      const dt = lastTs ? Math.min(0.04, (ts - lastTs) / 1000) : 0.016;
      lastTs = ts;
      update(dt);
      draw();
    } else {
      lastTs = 0;
    }
    requestAnimationFrame(loop);
  }

  canvas.addEventListener('touchstart', e => { e.preventDefault(); }, { passive: false });
  canvas.addEventListener('touchend', e => { e.preventDefault(); }, { passive: false });
  canvas.addEventListener('dblclick', e => { e.preventDefault(); });
  canvas.addEventListener('pointerdown', e => {
    if (e.isTrusted === false) return;
    e.preventDefault();
    dropBlock();
  });

  window.addEventListener('keydown', e => {
    if (e.isTrusted === false || e.repeat) return;
    if (e.code !== 'Space' && e.code !== 'ArrowDown') return;
    const panel = document.getElementById('panel-tower');
    if (!panel || !panel.classList.contains('active')) return;
    if (document.activeElement && ['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName)) return;
    e.preventDefault();
    dropBlock();
  });

  window.CasinoTower = { refresh: updateStatsUI };
  updateStatsUI();
  resetRun();
  requestAnimationFrame(loop);
})();
