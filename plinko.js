// Classic Plinko — Golden Egg rolling down triangular pegs (~96% RTP)
(() => {
  const canvas = document.getElementById('plinkoCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d', { alpha: false });
  const betInput = document.getElementById('plinkoBetInput');
  const dropBtn = document.getElementById('plinkoDropBtn');
  const recentEl = document.getElementById('plinkoRecent');

  // Calibrated ~99% RTP multiplier tables
  const TABLES = {
    8: {
      low:  [5.6, 2.1, 1.1, 1.0, 0.5, 1.0, 1.1, 2.1, 5.6],
      med:  [13, 3.0, 1.3, 0.7, 0.4, 0.7, 1.3, 3.0, 13],
      high: [29, 4.0, 1.5, 0.3, 0.2, 0.3, 1.5, 4.0, 29]
    },
    12: {
      low:  [10, 3.0, 1.6, 1.4, 1.1, 1.0, 0.5, 1.0, 1.1, 1.4, 1.6, 3.0, 10],
      med:  [33, 11, 4.0, 2.0, 1.1, 0.6, 0.3, 0.6, 1.1, 2.0, 4.0, 11, 33],
      high: [170, 24, 8.1, 2.0, 0.7, 0.2, 0.2, 0.2, 0.7, 2.0, 8.1, 24, 170]
    },
    16: {
      low:  [16, 9.0, 2.0, 1.4, 1.4, 1.2, 1.1, 1.0, 0.5, 1.0, 1.1, 1.2, 1.4, 1.4, 2.0, 9.0, 16],
      med:  [110, 41, 10, 5.0, 3.0, 1.5, 1.0, 0.5, 0.3, 0.5, 1.0, 1.5, 3.0, 5.0, 10, 41, 110],
      high: [1000, 130, 26, 9.0, 4.0, 2.0, 0.2, 0.2, 0.2, 0.2, 0.2, 2.0, 4.0, 9.0, 26, 130, 1000]
    }
  };

  let rows = 12;
  let risk = 'med';
  let balls = [];
  let pegFlashes = new Map();
  let bucketFlashes = new Map();

  const W = canvas.width;
  const H = canvas.height;
  const DPR = (window.innerWidth <= 768) ? 1 : Math.min(1.5, Math.max(1.25, window.devicePixelRatio || 1.25));
  canvas.width = Math.round(W * DPR);
  canvas.height = Math.round(H * DPR);
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);

  function getLayout() {
    const topY = 48;
    const bottomY = H - 62;
    const rowGap = (bottomY - topY) / rows;
    const colGap = Math.min(36, (W - 70) / (rows + 2));
    return { topY, bottomY, rowGap, colGap };
  }

  function pegPos(r, c) {
    const { topY, rowGap, colGap } = getLayout();
    const count = r + 3; // row 0 has 3 pegs -> row (rows-1) has rows+2 pegs
    const startX = W / 2 - ((count - 1) * colGap) / 2;
    return { x: startX + c * colGap, y: topY + r * rowGap };
  }

  function bucketCenter(idx) {
    const { bottomY, colGap } = getLayout();
    const count = rows + 1;
    const startX = W / 2 - ((count - 1) * colGap) / 2;
    return { x: startX + idx * colGap, y: bottomY + 24, w: colGap - 4 };
  }

  function dropEgg() {
    const bet = Math.floor(Number(betInput.value) || 0);
    if (bet <= 0) {
      CasinoApp.toast('Введите корректную ставку', 'error');
      return;
    }
    if (!CasinoApp.spend(bet)) {
      CasinoApp.toast('Недостаточно золотых яиц', 'error');
      return;
    }
    CasinoApp.addBankCommission(bet);

    // Decide path of left(0)/right(1) bounces
    const forceLose = CasinoApp.isForceLose();
    const forceWin = CasinoApp.isForceWin();
    const luck = CasinoApp.consumeLuck();
    const dirs = [];
    if (forceLose) {
      // Steer straight into the lowest-multiplier center bucket!
      const targetIdx = Math.floor(rows / 2);
      for (let r = 0; r < rows; r++) dirs.push(r < targetIdx ? 1 : 0);
      // Shuffle bounces so path looks natural while landing on exact center
      for (let i = dirs.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [dirs[i], dirs[j]] = [dirs[j], dirs[i]];
      }
    } else {
      for (let r = 0; r < rows; r++) {
        if (forceWin) {
          dirs.push(1);
        } else {
          let pRight = 0.5;
          if (luck) {
            const curRight = dirs.reduce((a, b) => a + b, 0);
            pRight = curRight >= r / 2 ? 0.53 : 0.47;
          }
          dirs.push(Math.random() < pRight ? 1 : 0);
        }
      }
    }

    const bucketIdx = dirs.reduce((a, b) => a + b, 0);
    const mult = TABLES[rows][risk][bucketIdx];

    // Precompute waypoints
    const waypoints = [];
    const { topY, rowGap, colGap } = getLayout();
    waypoints.push({ x: W / 2 + (Math.random() - 0.5) * 8, y: 16 });
    let offset = 0;
    for (let r = 0; r < rows; r++) {
      const dir = dirs[r];
      offset += dir ? 0.5 : -0.5;
      waypoints.push({
        x: W / 2 + offset * colGap,
        y: topY + r * rowGap + rowGap * 0.48,
        pegRow: r,
        pegCol: Math.round((r + 2) / 2 + offset - (dir ? 0.5 : -0.5))
      });
    }
    const bc = bucketCenter(bucketIdx);
    waypoints.push({ x: bc.x, y: bc.y - 4 });

    balls.push({
      bet,
      bucketIdx,
      mult,
      rowsAtDrop: rows,
      riskAtDrop: risk,
      waypoints,
      seg: 0,
      segT: 0,
      x: waypoints[0].x,
      y: waypoints[0].y
    });
    CasinoApp.setGameActive('plinko', true);
    CasinoAudio.chip();
  }

  function finishBall(ball) {
    const payout = Math.round(ball.bet * ball.mult);
    bucketFlashes.set(ball.bucketIdx, performance.now());

    if (payout > 0) {
      CasinoApp.credit(payout, ball.mult >= 1);
    }

    if (ball.mult >= 10) {
      CasinoApp.celebrateWin(ball.mult >= 50 ? 2 : 12);
    } else if (ball.mult >= 2) {
      CasinoAudio.winTier(30);
    } else if (ball.mult < 1) {
      CasinoAudio.lose();
    } else {
      CasinoAudio.chip();
    }

    const pill = document.createElement('span');
    pill.className = `uh-pill ${ball.mult >= 1 ? 'win' : 'lose'}`;
    pill.textContent = `×${ball.mult}`;
    recentEl.prepend(pill);
    while (recentEl.children.length > 12) recentEl.lastElementChild.remove();

    CasinoApp.recordGame('Плинко', `×${ball.mult} (${ball.rowsAtDrop} рядов)`, ball.bet, ball.mult >= 1 ? payout : 0);
  }

  function bucketColor(m) {
    if (m >= 20) return '#B91C1C';
    if (m >= 4)  return '#C2410C';
    if (m >= 1.5) return '#A16207';
    if (m >= 1)  return '#15803D';
    return '#2A2520';
  }

  const plinkoPanelEl = document.getElementById('panel-plinko');
  let plinkoDirty = true;
  let plinkoRafId = null;

  function draw(now) {
    if (document.hidden || (balls.length === 0 && plinkoPanelEl && !plinkoPanelEl.classList.contains('active'))) {
      plinkoRafId = null;
      return;
    }
    const hasFlashes = pegFlashes.size > 0 || bucketFlashes.size > 0;
    if (!plinkoDirty && balls.length === 0 && !hasFlashes) {
      plinkoRafId = null;
      return;
    }
    plinkoDirty = false;
    // Prune expired flashes so idle board stops redrawing
    for (const [k, ft] of pegFlashes) { if (now - ft >= 240) pegFlashes.delete(k); }
    for (const [k, ft] of bucketFlashes) { if (now - ft >= 420) bucketFlashes.delete(k); }
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#12100E';
    ctx.fillRect(0, 0, W, H);

    // Draw Pegs
    for (let r = 0; r < rows; r++) {
      const count = r + 3;
      for (let c = 0; c < count; c++) {
        const p = pegPos(r, c);
        const key = `${r}:${c}`;
        const ft = pegFlashes.get(key);
        const flash = ft && now - ft < 220 ? 1 - (now - ft) / 220 : 0;

        if (flash > 0) {
          ctx.beginPath();
          ctx.arc(p.x, p.y, 5 + flash * 6, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(245, 197, 24, ${flash * 0.45})`;
          ctx.fill();
        }
        ctx.beginPath();
        ctx.arc(p.x, p.y, 3.6, 0, Math.PI * 2);
        ctx.fillStyle = flash > 0 ? '#F5C518' : '#78716C';
        ctx.fill();
      }
    }

    // Draw Multiplier Buckets
    const mults = TABLES[rows][risk];
    for (let i = 0; i < mults.length; i++) {
      const b = bucketCenter(i);
      const ft = bucketFlashes.get(i);
      const bump = ft && now - ft < 240 ? Math.sin(((now - ft) / 240) * Math.PI) * 5 : 0;

      ctx.fillStyle = bucketColor(mults[i]);
      ctx.beginPath();
      ctx.roundRect(b.x - b.w / 2, b.y - 12 + bump, b.w, 26, 5);
      ctx.fill();

      ctx.fillStyle = '#fff';
      ctx.font = `700 ${rows >= 16 ? 9 : 11}px "JetBrains Mono", monospace`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`${mults[i]}×`, b.x, b.y + 1 + bump);
    }

    // Update & Draw Falling Golden Eggs (slower, smoother drop)
    const stepSpeed = rows === 16 ? 0.105 : rows === 12 ? 0.088 : 0.072;
    const stillActive = [];
    for (const ball of balls) {
      ball.segT += stepSpeed;
      if (ball.segT >= 1) {
        ball.segT = 0;
        ball.seg++;
        const wp = ball.waypoints[ball.seg];
        if (wp && wp.pegRow !== undefined) {
          pegFlashes.set(`${wp.pegRow}:${wp.pegCol}`, now);
          CasinoAudio.tick();
        }
        if (ball.seg >= ball.waypoints.length - 1) {
          finishBall(ball);
          continue;
        }
      }

      const p0 = ball.waypoints[ball.seg];
      const p1 = ball.waypoints[ball.seg + 1];
      const t = ball.segT;
      // Parabolic bounce arc between pegs
      ball.x = p0.x + (p1.x - p0.x) * t;
      ball.y = p0.y + (p1.y - p0.y) * (t * t) - Math.sin(t * Math.PI) * 8;

      // Draw Golden Egg
      ctx.save();
      ctx.translate(ball.x, ball.y);
      ctx.beginPath();
      ctx.ellipse(0, 0, 6.2, 8.2, 0, 0, Math.PI * 2);
      const grad = ctx.createRadialGradient(-2, -3, 1, 0, 0, 8);
      grad.addColorStop(0, '#fff7cc');
      grad.addColorStop(0.5, '#e4b84d');
      grad.addColorStop(1, '#8c6112');
      ctx.fillStyle = grad;
      ctx.fill();
      ctx.strokeStyle = '#fff4c4';
      ctx.lineWidth = 0.9;
      ctx.stroke();
      ctx.restore();

      stillActive.push(ball);
    }
    const hadBalls = balls.length > 0;
    balls = stillActive;
    if (hadBalls && balls.length === 0) {
      CasinoApp.setGameActive('plinko', false);
    }

    if (balls.length > 0 || pegFlashes.size > 0 || bucketFlashes.size > 0) {
      plinkoRafId = requestAnimationFrame(draw);
    } else {
      plinkoRafId = null;
    }
  }

  function wakePlinko() {
    plinkoDirty = true;
    if (!plinkoRafId) plinkoRafId = requestAnimationFrame(draw);
  }
  window.addEventListener('jelta:tabchange', e => {
    if (e.detail && e.detail.tab === 'plinko') wakePlinko();
  });

  dropBtn.addEventListener('click', () => {
    dropEgg();
    wakePlinko();
  });

  document.querySelectorAll('#plinkoRiskRow .btn-preset').forEach(btn => {
    btn.addEventListener('click', () => {
      if (balls.length > 0) return;
      CasinoAudio.chip();
      risk = btn.dataset.risk;
      wakePlinko();
      document.querySelectorAll('#plinkoRiskRow .btn-preset').forEach(b => b.classList.toggle('active', b === btn));
    });
  });

  document.querySelectorAll('#plinkoRowsRow .btn-preset').forEach(btn => {
    btn.addEventListener('click', () => {
      if (balls.length > 0) return;
      CasinoAudio.chip();
      rows = Number(btn.dataset.rows);
      wakePlinko();
      document.querySelectorAll('#plinkoRowsRow .btn-preset').forEach(b => b.classList.toggle('active', b === btn));
    });
  });

  document.querySelectorAll('[data-p-bet]').forEach(btn => {
    btn.addEventListener('click', () => {
      CasinoAudio.chip();
      const cur = Math.max(1, Math.floor(Number(betInput.value) || 0));
      const bal = CasinoApp.getBalance();
      const act = btn.dataset.pBet;
      if (act === 'half') betInput.value = String(Math.max(1, Math.floor(cur / 2)));
      if (act === 'double') betInput.value = String(Math.min(bal || cur * 2, cur * 2));
      if (act === 'max') betInput.value = String(Math.max(1, bal));
    });
  });

  wakePlinko();
})();
