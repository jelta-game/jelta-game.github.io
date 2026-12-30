// JELTA — Simon Says with 5 NFT Eggs ("Саймон • 5 NFT") Farm Mini-Game
// Watch 5 iconic NFT eggs flash in sequence, repeat the order to earn escalating golden eggs!
(() => {
  const FALLBACK_PADS = [
    { id: 'faberge_royal',    glow: '#ef4444' },
    { id: 'sapphire_ornate',  glow: '#38bdf8' },
    { id: 'dragon_sovereign', glow: '#22c55e' },
    { id: 'amethyst_glass',   glow: '#c084fc' },
    { id: 'jelta_crown',      glow: '#f5c518' }
  ];
  let NFT_PADS = FALLBACK_PADS.slice();

  function pickRandomSimonPads() {
    const cat = (window.CasinoNFTs && Array.isArray(window.CasinoNFTs.catalog))
      ? window.CasinoNFTs.catalog.filter(n => n && !n.custom && n.id)
      : [];
    if (cat.length < 5) {
      NFT_PADS = FALLBACK_PADS.slice();
      return;
    }
    const isBronze = n => Boolean(n.upgradeBase || ['bronze_stripe','amethyst_glass','obsidian_gold','faberge_royal'].includes(n.id));
    const nonBronze = cat.filter(n => !isBronze(n));
    const bronzePool = cat.filter(isBronze);
    const pool = nonBronze.slice();
    if (bronzePool.length > 0) {
      pool.push(bronzePool[Math.floor(Math.random() * bronzePool.length)]);
    }
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    NFT_PADS = pool.slice(0, 5).map(def => ({
      id: def.id,
      glow: def.borderColor || def.c1 || '#f5c518'
    }));
  }

  const gridEl = document.getElementById('simonGrid');
  const statusEl = document.getElementById('simonStatus');
  const startBtn = document.getElementById('simonStartBtn');
  const totalEl = document.getElementById('simonTotalEarned');
  const roundChipEl = document.getElementById('simonRoundChip');

  if (!gridEl || !startBtn) return;

  let sequence = [];
  let userStep = 0;
  let round = 0;
  let phase = 'idle'; // 'idle' | 'showing' | 'input'

  const sleep = ms => new Promise(res => setTimeout(res, ms));

  const bestChipEl = document.getElementById('simonBestChip');

  function updateStats() {
    const st = CasinoApp.getState();
    const total = Math.max(0, Math.round(Number(st.simonTotalEarned) || 0));
    const best = Math.max(0, Math.round(Number(st.simonBest) || 0));
    if (totalEl) totalEl.textContent = CasinoApp.formatNum(total);
    if (bestChipEl) bestChipEl.textContent = String(best);
    if (roundChipEl) roundChipEl.textContent = `Раунд: ${round}`;
  }

  function calcRoundReward(r) {
    if (r <= 1) return 80;
    if (r === 2) return 130;
    if (r === 3) return 200;
    if (r === 4) return 300;
    if (r === 5) return 440;
    if (r === 6) return 620;
    return 800 + (r - 7) * 200; // progressive without cap
  }

  function renderPads() {
    gridEl.innerHTML = '';
    NFT_PADS.forEach((pad, idx) => {
      const def = window.CasinoNFTs?.getNftDef?.(pad.id);
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'simon-pad';
      btn.dataset.idx = String(idx);
      btn.style.setProperty('--pad-glow', pad.glow);
      btn.innerHTML = `
        <div class="simon-pad-art">${def ? window.CasinoNFTs.renderNftSVG(def, 56) : '🥚'}</div>
        <span class="simon-pad-num">${idx + 1}</span>
      `;
      btn.addEventListener('click', () => handlePadClick(idx));
      gridEl.appendChild(btn);
    });
  }

  async function flashPad(idx, ms = 360) {
    const el = gridEl.querySelector(`.simon-pad[data-idx="${idx}"]`);
    if (!el) return;
    el.classList.add('lit');
    CasinoAudio.tick();
    await sleep(ms);
    el.classList.remove('lit');
  }

  async function playSequence() {
    phase = 'showing';
    startBtn.disabled = true;
    if (statusEl) {
      statusEl.style.color = '';
      statusEl.textContent = `Запоминайте последовательность (${sequence.length} шт.)…`;
      statusEl.className = 'match3-status';
    }
    await sleep(420);
    const speed = round >= 6 ? Math.max(130, 390 - round * 30) : Math.max(210, 390 - round * 22);
    const gap = round >= 6 ? Math.max(70, 140 - (round - 5) * 14) : 140;
    for (let i = 0; i < sequence.length; i++) {
      await flashPad(sequence[i], speed);
      await sleep(gap);
    }
    userStep = 0;
    phase = 'input';
    if (statusEl) {
      statusEl.textContent = `Ваш ход! Повторите ${sequence.length} нажатий по порядку`;
      statusEl.className = 'match3-status';
    }
  }

  let hasStartedOnce = false;

  async function startGame() {
    if (phase === 'showing') return;
    CasinoAudio.chip();
    if (hasStartedOnce) {
      pickRandomSimonPads();
      renderPads();
    } else {
      hasStartedOnce = true;
    }
    round = 1;
    sequence = [
      Math.floor(Math.random() * NFT_PADS.length),
      Math.floor(Math.random() * NFT_PADS.length)
    ];
    updateStats();
    await playSequence();
  }

  async function handlePadClick(idx) {
    if (phase !== 'input') return;
    const expected = sequence[userStep];
    const el = gridEl.querySelector(`.simon-pad[data-idx="${idx}"]`);

    if (idx !== expected) {
      phase = 'idle';
      startBtn.disabled = false;
      startBtn.textContent = 'ИГРАТЬ СНОВА';
      if (el) {
        el.classList.add('wrong');
        setTimeout(() => el.classList.remove('wrong'), 450);
      }
      CasinoAudio.lose();
      if (statusEl) {
        statusEl.textContent = `✕ Ошибка на раунде ${round}! Нажмите «ИГРАТЬ СНОВА»`;
        statusEl.className = 'match3-status';
        statusEl.style.color = '#f87171';
      }
      setTimeout(() => { if (statusEl) statusEl.style.color = ''; }, 900);
      return;
    }

    // Correct tap!
    if (el) {
      el.classList.add('lit');
      setTimeout(() => el.classList.remove('lit'), 180);
    }
    CasinoAudio.chip();
    userStep++;

    if (userStep >= sequence.length) {
      phase = 'showing';
      const reward = calcRoundReward(round);
      const st = CasinoApp.getState();
      st.simonTotalEarned = (Number(st.simonTotalEarned) || 0) + reward;
      if (round > (Number(st.simonBest) || 0)) st.simonBest = round;
      CasinoApp.credit(reward, false, true);
      CasinoApp.logOperation('Саймон (5 NFT)', `Пройден раунд ${round} (${sequence.length} шт.)`, reward);
      CasinoApp.saveState();
      updateStats();
      CasinoAudio.winTier(30);
      if (statusEl) {
        statusEl.textContent = `✅ Раунд ${round} пройден! +${reward} 🥚`;
        statusEl.className = 'match3-status win';
      }
      round++;
      sequence.push(Math.floor(Math.random() * NFT_PADS.length));
      updateStats();
      await sleep(750);
      await playSequence();
    }
  }

  startBtn.addEventListener('click', startGame);

  window.CasinoSimon = { refresh: updateStats };
  pickRandomSimonPads();
  renderPads();
  updateStats();
})();
