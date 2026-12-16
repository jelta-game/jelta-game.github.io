// JELTA — Flappy Gudetama ("Флэппи Гудетама") Skill Farm Mini-Game
// Progressive reward: 50 golden eggs for the 1st pipe, +3 more for every next pipe (50, 53, 56, 59...) with no cap. Frame-rate independent.
(() => {
  const BASE_REWARD = 50;
  const REWARD_STEP = 3;

  const canvas = document.getElementById('flappyCanvas');
  const statusEl = document.getElementById('flappyStatus');
  const bestChipEl = document.getElementById('flappyBestChip');
  const totalEarnedEl = document.getElementById('flappyTotalEarned');

  if (!canvas) return;
  const ctx = canvas.getContext('2d', { alpha: false });
  const W = canvas.width;   // 360
  const H = canvas.height;  // 460
  const IS_MOBILE = window.innerWidth <= 768;
  const DPR = IS_MOBILE ? 1 : Math.min(1.5, Math.max(1.25, window.devicePixelRatio || 1.25));
  canvas.width = Math.round(W * DPR);
  canvas.height = Math.round(H * DPR);
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  const GROUND_H = 42;
  const PLAY_H = H - GROUND_H;

  // Offscreen static backdrop cache so we don't recompute full-canvas radial/linear gradients 60x/sec
  const bgCache = document.createElement('canvas');
  bgCache.width = W;
  bgCache.height = PLAY_H;
  const bgCacheCtx = bgCache.getContext('2d', { alpha: false });
  let cachedBgThemeIdx = -999;
  function ensureBgCache(idx) {
    if (cachedBgThemeIdx === idx) return;
    cachedBgThemeIdx = idx;
    if (CasinoApp.drawGameBackdrop) {
      CasinoApp.drawGameBackdrop(bgCacheCtx, W, PLAY_H, idx, 0);
    } else {
      const sky = bgCacheCtx.createLinearGradient(0, 0, 0, PLAY_H);
      sky.addColorStop(0, '#090d1e');
      sky.addColorStop(0.65, '#151b32');
      sky.addColorStop(1, '#261b18');
      bgCacheCtx.fillStyle = sky;
      bgCacheCtx.fillRect(0, 0, W, PLAY_H);
    }
  }

  const GRAVITY = 1080;     // px/s^2
  const FLAP_VEL = -355;    // px/s
  const PIPE_W = 54;
  const PIPE_GAP = 124;     // genuinely challenging gap
  const PIPE_SPACING = 196; // px between pipes

  let phase = 'idle'; // 'idle' | 'playing' | 'dead'
  let bird = { x: 96, y: PLAY_H * 0.45, vy: 0, r: 15, wingPhase: 0 };
  let pipes = [];
  let floats = [];
  let score = 0;
  let runEarned = 0;
  let groundOffset = 0;
  let lastTs = 0;
  let deadAt = 0;

  const stars = Array.from({ length: 28 }, (_, i) => ({
    x: ((i * 67) % W),
    y: 16 + ((i * 43) % (PLAY_H - 90)),
    r: 0.9 + (i % 3) * 0.6,
    tw: i * 0.8
  }));

  function updateStatsUI() {
    const st = CasinoApp.getState();
    const best = Math.max(0, Math.round(Number(st.flappyBest) || 0));
    const total = Math.max(0, Math.round(Number(st.flappyTotalEarned) || 0));
    if (bestChipEl) bestChipEl.textContent = String(best);
    if (totalEarnedEl) totalEarnedEl.textContent = CasinoApp.formatNum(total);
  }

  function spawnPipe(startX) {
    const minTop = 54;
    const maxTop = PLAY_H - PIPE_GAP - 54;
    const gapTop = minTop + Math.random() * (maxTop - minTop);
    pipes.push({ x: startX, gapTop, passed: false });
  }

  let bgThemeIdx = CasinoApp.pickRandomBackdrop ? CasinoApp.pickRandomBackdrop(-1) : 0;

  function resetRun() {
    if (phase === 'dead') {
      bgThemeIdx = CasinoApp.pickRandomBackdrop ? CasinoApp.pickRandomBackdrop(bgThemeIdx) : 0;
    }
    bird = { x: 96, y: PLAY_H * 0.45, vy: 0, r: 15, wingPhase: 0 };
    pipes = [];
    floats = [];
    score = 0;
    runEarned = 0;
    spawnPipe(W + 90);
    spawnPipe(W + 90 + PIPE_SPACING);
    spawnPipe(W + 90 + PIPE_SPACING * 2);
  }

  function flap() {
    if (phase === 'dead') {
      if (performance.now() - deadAt < 140) return; // instant snappy restart without accidental double-tap
      resetRun();
      phase = 'playing';
      bird.vy = FLAP_VEL;
      CasinoAudio.chip();
      if (statusEl) {
        statusEl.className = 'match3-status';
        statusEl.textContent = 'Летим! 1-я труба +50 🥚, каждая следующая на +3 больше (53, 56, 59…)';
      }
      return;
    }
    if (phase === 'idle') {
      resetRun();
      phase = 'playing';
      if (statusEl) {
        statusEl.className = 'match3-status';
        statusEl.textContent = 'Летим! 1-я труба +50 🥚, каждая следующая на +3 больше (53, 56, 59…)';
      }
    }
    bird.vy = FLAP_VEL;
    bird.wingPhase = 1;
    CasinoAudio.flap();
  }

  function triggerGameOver() {
    if (phase === 'dead') return;
    phase = 'dead';
    deadAt = performance.now();
    CasinoAudio.lose();

    const st = CasinoApp.getState();
    const prevBest = Number(st.flappyBest) || 0;
    if (score > prevBest) {
      st.flappyBest = score;
    }
    if (runEarned > 0) {
      CasinoApp.logOperation('Флэппи Гудетама', `Пройдено труб: ${score}`, runEarned);
    }
    CasinoApp.saveState();
    if (window.CasinoCloud && window.CasinoCloud.syncNow) window.CasinoCloud.syncNow();
    updateStatsUI();

    if (statusEl) {
      statusEl.className = runEarned > 0 ? 'match3-status win' : 'match3-status';
      statusEl.textContent = runEarned > 0
        ? `💥 Финиш! Труб: ${score} • Заработано +${CasinoApp.formatNum(runEarned)} 🥚 (тапните для новой попытки)`
        : '💥 Врезались! Тапните по полю или нажмите Пробел, чтобы попробовать снова';
    }
  }

  function update(dt) {
    if (phase === 'idle') {
      bird.y = PLAY_H * 0.45 + Math.sin(performance.now() * 0.0045) * 9;
      groundOffset = (groundOffset + 70 * dt) % 28;
      return;
    }
    if (phase === 'dead') {
      // Fall to ground cleanly
      if (bird.y + bird.r < PLAY_H) {
        bird.vy += GRAVITY * dt;
        bird.y = Math.min(PLAY_H - bird.r, bird.y + bird.vy * dt);
      }
      return;
    }

    // Playing physics
    const speed = Math.min(215, 148 + score * 2.4);
    groundOffset = (groundOffset + speed * dt) % 28;

    bird.vy += GRAVITY * dt;
    bird.y += bird.vy * dt;
    bird.wingPhase = Math.max(0, bird.wingPhase - dt * 4.5);

    // Ceiling / Ground collision
    if (bird.y - bird.r <= 0) {
      bird.y = bird.r;
      bird.vy = 0;
    }
    if (bird.y + bird.r >= PLAY_H) {
      bird.y = PLAY_H - bird.r;
      triggerGameOver();
      return;
    }

    // Update pipes & check collisions
    for (let i = pipes.length - 1; i >= 0; i--) {
      const p = pipes[i];
      p.x -= speed * dt;

      // Forgiving inner hitbox (radius - 3px)
      const hitR = bird.r - 3;
      if (bird.x + hitR > p.x && bird.x - hitR < p.x + PIPE_W) {
        if (bird.y - hitR < p.gapTop || bird.y + hitR > p.gapTop + PIPE_GAP) {
          triggerGameOver();
          return;
        }
      }

      // Passed pipe!
      if (!p.passed && p.x + PIPE_W < bird.x) {
        p.passed = true;
        score++;
        const gain = BASE_REWARD + (score - 1) * REWARD_STEP;

        runEarned += gain;
        const st = CasinoApp.getState();
        st.flappyTotalEarned = (Number(st.flappyTotalEarned) || 0) + gain;
        if (score > (Number(st.flappyBest) || 0)) st.flappyBest = score;
        CasinoApp.credit(gain, false, true);
        updateStatsUI();

        const isBig = score % 10 === 0;
        floats.push({
          x: bird.x + 8,
          y: bird.y - 18,
          text: `+${gain} 🥚`,
          col: isBig ? '#4ade80' : '#fde047',
          life: 1.0
        });

        if (isBig) {
          CasinoAudio.winTier(20);
          CasinoApp.burstCrystals(18);
        } else {
          CasinoAudio.pipePass(score);
        }
      }

      if (p.x + PIPE_W < -20) {
        pipes.splice(i, 1);
      }
    }

    // Maintain pipe stream
    const rightmost = pipes.length ? pipes[pipes.length - 1].x : W;
    if (rightmost < W + 40) {
      spawnPipe(rightmost + PIPE_SPACING);
    }

    // Update floating reward popups
    for (let i = floats.length - 1; i >= 0; i--) {
      floats[i].y -= 38 * dt;
      floats[i].life -= dt * 1.15;
      if (floats[i].life <= 0) floats.splice(i, 1);
    }
  }

  function drawPipe(x, gapTop) {
    const grad = ctx.createLinearGradient(x, 0, x + PIPE_W, 0);
    grad.addColorStop(0, '#a16207');
    grad.addColorStop(0.32, '#fef08a');
    grad.addColorStop(0.68, '#d97706');
    grad.addColorStop(1, '#713f12');

    const capH = 18;
    const capPad = 4;

    // Top pipe body + cap
    ctx.fillStyle = grad;
    ctx.strokeStyle = '#451a03';
    ctx.lineWidth = 2;
    ctx.fillRect(x, 0, PIPE_W, Math.max(0, gapTop - capH));
    ctx.strokeRect(x, -2, PIPE_W, Math.max(0, gapTop - capH + 2));

    ctx.fillRect(x - capPad, gapTop - capH, PIPE_W + capPad * 2, capH);
    ctx.strokeRect(x - capPad, gapTop - capH, PIPE_W + capPad * 2, capH);

    // Bottom pipe cap + body
    const botY = gapTop + PIPE_GAP;
    ctx.fillRect(x - capPad, botY, PIPE_W + capPad * 2, capH);
    ctx.strokeRect(x - capPad, botY, PIPE_W + capPad * 2, capH);

    ctx.fillRect(x, botY + capH, PIPE_W, Math.max(0, PLAY_H - (botY + capH)));
    ctx.strokeRect(x, botY + capH, PIPE_W, Math.max(0, PLAY_H - (botY + capH) + 2));
  }

  function drawWingShape(angle, scale = 1, isFar = false) {
    ctx.save();
    ctx.translate(isFar ? -5 : -6, isFar ? -5 : 1);
    ctx.rotate(angle);
    ctx.scale(scale, scale);
    ctx.fillStyle = isFar ? '#e2e8f0' : '#ffffff';
    ctx.strokeStyle = isFar ? '#475569' : '#1c0d04';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(4, 0);
    ctx.quadraticCurveTo(-5, -9, -15, -3);
    ctx.quadraticCurveTo(-13, 3, -7, 4);
    ctx.quadraticCurveTo(-10, 7, -3, 6);
    ctx.quadraticCurveTo(3, 5, 4, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  function drawGudetamaBird(nowTs) {
    ctx.save();
    ctx.translate(bird.x, bird.y);
    const tilt = phase === 'idle' ? 0 : Math.max(-0.48, Math.min(1.1, bird.vy / 460));
    ctx.rotate(tilt);

    // Smooth animated wing angle: gentle continuous flutter in idle, energetic power-flap on tap
    let wingAngle = 0.25;
    if (phase === 'idle') {
      wingAngle = Math.sin(nowTs * 0.015) * 0.65;
    } else if (phase === 'playing') {
      if (bird.wingPhase > 0) {
        wingAngle = Math.sin(bird.wingPhase * Math.PI * 2.2) * 0.95;
      } else {
        wingAngle = Math.sin(nowTs * 0.012) * 0.35 - 0.15;
      }
    } else {
      wingAngle = -0.7; // limp wing when crashed
    }

    // Far-side wing behind body
    drawWingShape(-wingAngle * 0.85 - 0.25, 0.85, true);

    // Plump golden Gudetama body
    const g = ctx.createRadialGradient(-4, -5, 2, 0, 0, 18);
    g.addColorStop(0, '#fef08a');
    g.addColorStop(0.48, '#fbbf24');
    g.addColorStop(1, '#d97706');
    ctx.fillStyle = g;
    ctx.strokeStyle = '#1c0d04';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(0, 0, 17, 14, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Glossy forehead highlight
    ctx.fillStyle = 'rgba(255,255,255,0.82)';
    ctx.beginPath();
    ctx.ellipse(-6, -6, 4.5, 2.2, -0.4, 0, Math.PI * 2);
    ctx.fill();

    // Face
    if (phase === 'dead') {
      ctx.strokeStyle = '#1c0d04';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(2, -4); ctx.lineTo(6, 0); ctx.moveTo(6, -4); ctx.lineTo(2, 0);
      ctx.moveTo(9, -4); ctx.lineTo(13, 0); ctx.moveTo(13, -4); ctx.lineTo(9, 0);
      ctx.stroke();
    } else {
      ctx.fillStyle = '#1c0d04';
      ctx.beginPath();
      ctx.ellipse(4, -2, 2.4, 1.3, -0.15, 0, Math.PI * 2);
      ctx.ellipse(11, -2, 2.4, 1.3, 0.15, 0, Math.PI * 2);
      ctx.fill();
    }

    // Lazy open oval mouth
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#1c0d04';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(7.5, 3.2, 3.6, 1.8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Front animated feathered wing on Gudetama's side
    drawWingShape(wingAngle, 1.0, false);

    ctx.restore();
  }

  function draw(nowTs) {
    // Fast cached backdrop blit (zero per-frame radial/linear gradient fill cost on mobile!)
    ensureBgCache(bgThemeIdx);
    ctx.drawImage(bgCache, 0, 0, W, PLAY_H);

    // Lightweight stars (single path batch on mobile)
    if (!IS_MOBILE) {
      for (const s of stars) {
        const alpha = 0.25 + 0.6 * (0.5 + 0.5 * Math.sin(nowTs * 0.004 + s.tw));
        ctx.globalAlpha = alpha;
        ctx.fillStyle = '#fef08a';
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    } else {
      ctx.fillStyle = 'rgba(254, 240, 138, 0.55)';
      ctx.beginPath();
      for (let i = 0; i < stars.length; i += 2) {
        const s = stars[i];
        ctx.moveTo(s.x + s.r, s.y);
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      }
      ctx.fill();
    }

    // Pipes
    for (const p of pipes) drawPipe(p.x, p.gapTop);

    // Moving golden ground strip
    ctx.fillStyle = '#1f1914';
    ctx.fillRect(0, PLAY_H, W, GROUND_H);
    ctx.fillStyle = '#f5c518';
    ctx.fillRect(0, PLAY_H, W, 4);
    ctx.strokeStyle = 'rgba(245, 197, 24, 0.22)';
    ctx.lineWidth = 2;
    for (let x = -groundOffset; x < W + 28; x += 28) {
      ctx.beginPath();
      ctx.moveTo(x, PLAY_H + 4);
      ctx.lineTo(x - 14, H);
      ctx.stroke();
    }

    // Gudetama
    drawGudetamaBird(nowTs);

    // Floating +50 / +1000 popups
    for (const f of floats) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, f.life);
      ctx.font = '800 15px Inter, system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(0,0,0,0.75)';
      ctx.fillText(f.text, f.x + 1, f.y + 1.5);
      ctx.fillStyle = f.col;
      ctx.fillText(f.text, f.x, f.y);
      ctx.restore();
    }

    // Live big score HUD
    ctx.save();
    ctx.font = '900 34px JetBrains Mono, monospace';
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(0,0,0,0.65)';
    ctx.fillText(String(score), W / 2 + 1.5, 50);
    ctx.fillStyle = '#ffffff';
    ctx.fillText(String(score), W / 2, 48);
    ctx.restore();

    // Sleek Start / Game Over overlay with glossy 3D arcade button
    if (phase === 'idle' || phase === 'dead') {
      const pulse = 0.5 + 0.5 * Math.sin(nowTs * 0.005);
      const isIdle = phase === 'idle';
      ctx.save();

      if (!isIdle) {
        // Compact frosted glass score summary card above the button
        const cardW = 248;
        const cardH = 82;
        const cardX = W / 2 - cardW / 2;
        const cardY = PLAY_H / 2 - 48;

        const cardGrad = ctx.createLinearGradient(cardX, cardY, cardX, cardY + cardH);
        cardGrad.addColorStop(0, 'rgba(28, 24, 20, 0.94)');
        cardGrad.addColorStop(1, 'rgba(14, 12, 10, 0.96)');
        ctx.fillStyle = cardGrad;
        ctx.beginPath();
        ctx.roundRect(cardX, cardY, cardW, cardH, 16);
        ctx.fill();

        ctx.strokeStyle = 'rgba(245, 197, 24, 0.42)';
        ctx.lineWidth = 1.5;
        ctx.stroke();

        // Divider line inside score card
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(W / 2, cardY + 14);
        ctx.lineTo(W / 2, cardY + cardH - 14);
        ctx.stroke();

        ctx.textAlign = 'center';
        ctx.fillStyle = '#9ca3af';
        ctx.font = '700 10.5px Inter, system-ui, sans-serif';
        ctx.fillText('ТРУБ ПРОЙДЕНО', cardX + cardW * 0.25, cardY + 30);
        ctx.fillText('ЗАРАБОТАНО', cardX + cardW * 0.75, cardY + 30);

        ctx.fillStyle = '#ffffff';
        ctx.font = '900 24px JetBrains Mono, monospace';
        ctx.fillText(String(score), cardX + cardW * 0.25, cardY + 62);

        ctx.fillStyle = '#fde047';
        ctx.font = '900 20px JetBrains Mono, monospace';
        ctx.fillText(`+${CasinoApp.formatNum(runEarned)} 🥚`, cardX + cardW * 0.75, cardY + 61);
      }

      // Clean JELTA .btn-primary style button (exact site-wide yellow #f5c518)
      const btnW = 224;
      const btnH = 46;
      const btnX = W / 2 - btnW / 2;
      const btnY = isIdle ? PLAY_H / 2 + 44 : PLAY_H / 2 + 52;

      ctx.fillStyle = '#f5c518';
      ctx.beginPath();
      ctx.roundRect(btnX, btnY, btnW, btnH, 10);
      ctx.fill();

      // Button label
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#12100e';
      ctx.font = '800 14.5px Inter, system-ui, sans-serif';
      ctx.fillText(isIdle ? 'НАЧАТЬ ИГРАТЬ' : 'РЕСТАРТ', W / 2, btnY + btnH / 2 + 0.5);

      // Subtle hint below button
      ctx.textBaseline = 'alphabetic';
      ctx.fillStyle = 'rgba(226, 232, 240, 0.72)';
      ctx.font = '600 11px Inter, system-ui, sans-serif';
      ctx.fillText(isIdle ? 'Тап по экрану или Пробел' : 'Тапни или нажми Пробел', W / 2, btnY + btnH + 20);

      ctx.restore();
    }
  }

  const flappyPanelEl = document.getElementById('panel-flappy');
  let rafId = null;
  function loop(ts) {
    if (!flappyPanelEl || !flappyPanelEl.classList.contains('active') || document.hidden) {
      rafId = null;
      lastTs = 0;
      return;
    }
    const dt = lastTs ? Math.min(0.06, (ts - lastTs) / 1000) : 0.016;
    lastTs = ts;
    update(dt);
    draw(ts);
    rafId = requestAnimationFrame(loop);
  }
  function syncFlappyLoop() {
    const active = flappyPanelEl && flappyPanelEl.classList.contains('active') && !document.hidden;
    if (active && !rafId) {
      lastTs = 0;
      rafId = requestAnimationFrame(loop);
    } else if (!active && rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
      lastTs = 0;
    }
  }
  window.addEventListener('jelta:tabchange', syncFlappyLoop);
  document.addEventListener('visibilitychange', syncFlappyLoop);

  // Controls: pointerdown + iOS touchstart/touchend/dblclick preventDefault (stops iPhone scroll/zoom on rapid taps!)
  canvas.addEventListener('touchstart', e => { e.preventDefault(); }, { passive: false });
  canvas.addEventListener('touchend', e => { e.preventDefault(); }, { passive: false });
  canvas.addEventListener('dblclick', e => { e.preventDefault(); });
  canvas.addEventListener('pointerdown', e => {
    e.preventDefault();
    flap();
  });

  window.addEventListener('keydown', e => {
    if (e.repeat) return;
    if (e.code !== 'Space' && e.code !== 'ArrowUp') return;
    const panel = document.getElementById('panel-flappy');
    if (!panel || !panel.classList.contains('active')) return;
    if (document.activeElement && ['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName)) return;
    e.preventDefault();
    flap();
  });

  window.CasinoFlappy = { refresh: updateStatsUI };
  updateStatsUI();
  resetRun();
  syncFlappyLoop();
})();
