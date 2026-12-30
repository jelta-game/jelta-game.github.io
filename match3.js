// JELTA GAMES — Match-3 Eggs ("Три в ряд • Яйца") Farm Mini-Game
// 7x7 board, 5 JELTA NFT eggs, smooth swap animation, click & touch-swipe, 1-min shuffle cooldown, unlimited
(() => {
  const SIZE = 7;
  const SHUFFLE_COOLDOWN_MS = 60 * 1000; // 1 minute cooldown on manual shuffle

  // 5 random JELTA NFT Eggs (re-rolled on every new board / shuffle!)
  const FALLBACK_NFT_IDS = [
    'faberge_royal',
    'sapphire_ornate',
    'dragon_sovereign',
    'amethyst_glass',
    'jelta_omniverse'
  ];
  let NFT_IDS = FALLBACK_NFT_IDS.slice();

  function pickRandomMatch3Eggs() {
    const cat = (window.CasinoNFTs && Array.isArray(window.CasinoNFTs.catalog))
      ? window.CasinoNFTs.catalog.filter(n => n && !n.custom && n.id)
      : [];
    if (cat.length < 5) {
      NFT_IDS = FALLBACK_NFT_IDS.slice();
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
    NFT_IDS = pool.slice(0, 5).map(d => d.id);
  }

  const boardEl = document.getElementById('match3Board');
  const floatsEl = document.getElementById('match3Floats');
  const statusEl = document.getElementById('match3Status');
  const totalEarnedEl = document.getElementById('match3TotalEarned');
  const shuffleBtn = document.getElementById('match3ShuffleBtn');

  if (!boardEl) return;

  let grid = [];
  let selected = null; // { r, c }
  let busy = false;
  let nextShuffleAt = 0;

  function renderEggMarkup(typeIdx) {
    const nftId = NFT_IDS[typeIdx];
    if (window.CasinoNFTs && window.CasinoNFTs.getNftDef && window.CasinoNFTs.renderNftSVG) {
      const def = window.CasinoNFTs.getNftDef(nftId);
      if (def) {
        return `<div class="m3-egg-wrap">${window.CasinoNFTs.renderNftSVG(def, 44)}</div>`;
      }
    }
    return '<div class="m3-egg-wrap">🥚</div>';
  }

  function updateTotalUI() {
    const st = CasinoApp.getState();
    const total = Math.max(0, Math.round(Number(st.match3TotalEarned) || 0));
    if (totalEarnedEl) {
      totalEarnedEl.textContent = CasinoApp.formatNum(total);
    }
  }

  function updateShuffleBtnUI() {
    if (!shuffleBtn) return;
    const leftMs = nextShuffleAt - Date.now();
    if (leftMs > 0) {
      const sec = Math.ceil(leftMs / 1000);
      shuffleBtn.disabled = true;
      shuffleBtn.textContent = `↻ ${sec}с`;
    } else {
      shuffleBtn.disabled = false;
      shuffleBtn.textContent = '↻ Перемешать';
    }
  }

  setInterval(()=>{
    if(!document.hidden && shuffleBtn?.disabled && boardEl.closest('.game-panel.active'))updateShuffleBtnUI();
  }, 500);

  function randEgg() {
    return Math.floor(Math.random() * NFT_IDS.length);
  }

  function findMatchGroups(g) {
    const groups = [];
    for (let r = 0; r < SIZE; r++) {
      let c = 0;
      while (c < SIZE) {
        const t = g[r][c];
        if (t < 0) { c++; continue; }
        let end = c + 1;
        while (end < SIZE && g[r][end] === t) end++;
        const len = end - c;
        if (len >= 3) {
          const cells = [];
          for (let k = c; k < end; k++) cells.push([r, k]);
          groups.push({ type: t, len, cells });
        }
        c = end;
      }
    }
    for (let c = 0; c < SIZE; c++) {
      let r = 0;
      while (r < SIZE) {
        const t = g[r][c];
        if (t < 0) { r++; continue; }
        let end = r + 1;
        while (end < SIZE && g[end][c] === t) end++;
        const len = end - r;
        if (len >= 3) {
          const cells = [];
          for (let k = r; k < end; k++) cells.push([k, c]);
          groups.push({ type: t, len, cells });
        }
        r = end;
      }
    }
    return groups;
  }

  function hasValidMove(g) {
    for (let r = 0; r < SIZE; r++) {
      for (let c = 0; c < SIZE; c++) {
        if (c + 1 < SIZE && g[r][c] !== g[r][c + 1]) {
          [g[r][c], g[r][c + 1]] = [g[r][c + 1], g[r][c]];
          const ok = findMatchGroups(g).length > 0;
          [g[r][c], g[r][c + 1]] = [g[r][c + 1], g[r][c]];
          if (ok) return true;
        }
        if (r + 1 < SIZE && g[r][c] !== g[r + 1][c]) {
          [g[r][c], g[r + 1][c]] = [g[r + 1][c], g[r][c]];
          const ok = findMatchGroups(g).length > 0;
          [g[r][c], g[r + 1][c]] = [g[r + 1][c], g[r][c]];
          if (ok) return true;
        }
      }
    }
    return false;
  }

  function generateBoard() {
    for (let attempt = 0; attempt < 40; attempt++) {
      const g = Array.from({ length: SIZE }, () => Array(SIZE).fill(0));
      for (let r = 0; r < SIZE; r++) {
        for (let c = 0; c < SIZE; c++) {
          let t = randEgg();
          let guard = 0;
          while (
            guard < 20 &&
            ((c >= 2 && g[r][c - 1] === t && g[r][c - 2] === t) ||
             (r >= 2 && g[r - 1][c] === t && g[r - 2][c] === t))
          ) {
            t = randEgg();
            guard++;
          }
          g[r][c] = t;
        }
      }
      if (hasValidMove(g)) return g;
    }
    return Array.from({ length: SIZE }, () => Array.from({ length: SIZE }, () => randEgg()));
  }

  const cells=[];
  function renderBoard(popSet = null, dropSet = null) {
    for (let r = 0; r < SIZE; r++) {
      for (let c = 0; c < SIZE; c++) {
        const index=r*SIZE+c;
        let cell=cells[index];
        if(!cell){
          cell=cells[index]=document.createElement('button');
          cell.type='button';
          cell.dataset.r=String(r);cell.dataset.c=String(c);
          boardEl.appendChild(cell);
        }
        const t = grid[r][c];
        const key = `${r},${c}`;
        const cls='m3-cell'+(selected?.r===r&&selected.c===c?' selected':'')+
          (popSet?.has(key)?' popping':'')+(dropSet?.has(key)?' dropping':'');
        if(cell.className!==cls)cell.className=cls;
        const art=t>=0?NFT_IDS[t]:'';
        if(cell.eggArt!==art||cell.style.zIndex){
          cell.style.zIndex='';
          cell.eggArt=art;
          cell.innerHTML=t>=0?renderEggMarkup(t):'';
        }
      }
    }
  }

  function getCellEl(r, c) {
    return cells[r*SIZE+c];
  }

  function spawnFloat(r, c, text) {
    if (!floatsEl) return;
    const el = document.createElement('div');
    el.className = 'm3-float';
    el.textContent = text;
    el.style.left = `${((c + 0.5) / SIZE) * 100}%`;
    el.style.top = `${((r + 0.35) / SIZE) * 100}%`;
    floatsEl.appendChild(el);
    setTimeout(() => el.remove(), 900);
  }

  function calcGroupReward(group) {
    if (group.len >= 5) return 80;
    if (group.len === 4) return 60;
    return 50;
  }

  const sleep = ms => new Promise(res => setTimeout(res, ms));

  async function animateSlide(r1, c1, r2, c2, durationMs = 175) {
    const cell1 = getCellEl(r1, c1);
    const cell2 = getCellEl(r2, c2);
    if (!cell1 || !cell2) return;
    const svg1 = cell1.querySelector('.m3-egg-wrap');
    const svg2 = cell2.querySelector('.m3-egg-wrap');
    if (!svg1 || !svg2) return;

    const rect1 = cell1.getBoundingClientRect();
    const rect2 = cell2.getBoundingClientRect();
    const dx = rect2.left - rect1.left;
    const dy = rect2.top - rect1.top;

    cell1.style.zIndex = '3';
    cell2.style.zIndex = '2';
    svg1.style.transition = `transform ${durationMs}ms cubic-bezier(0.22, 1, 0.36, 1)`;
    svg2.style.transition = `transform ${durationMs}ms cubic-bezier(0.22, 1, 0.36, 1)`;
    svg1.style.transform = `translate(${dx}px, ${dy}px)`;
    svg2.style.transform = `translate(${-dx}px, ${-dy}px)`;

    await sleep(durationMs + 10);
  }

  async function resolveMatches() {
    let totalTurnReward = 0;

    while (true) {
      const groups = findMatchGroups(grid);
      if (groups.length === 0) break;

      const popSet = new Set();
      let stepReward = 0;

      for (const grp of groups) {
        const rew = calcGroupReward(grp);
        stepReward += rew;
        for (const [r, c] of grp.cells) popSet.add(`${r},${c}`);
        const mid = grp.cells[Math.floor(grp.cells.length / 2)];
        spawnFloat(mid[0], mid[1], `+${rew}`);
      }

      if (stepReward > 0) {
        const st = CasinoApp.getState();
        st.match3TotalEarned = (Number(st.match3TotalEarned) || 0) + stepReward;
        totalTurnReward += stepReward;
        CasinoApp.credit(stepReward, false, true);
        if (CasinoApp.addFarmQuestProgress) CasinoApp.addFarmQuestProgress(stepReward);
      }
      updateTotalUI();

      const maxLen = groups.reduce((m, g) => Math.max(m, g.len), 3);
      CasinoAudio.matchPop(maxLen);
      renderBoard(popSet, null);
      await sleep(230);

      for (const key of popSet) {
        const [r, c] = key.split(',').map(Number);
        grid[r][c] = -1;
      }

      const dropSet = new Set();
      for (let c = 0; c < SIZE; c++) {
        let writeRow = SIZE - 1;
        for (let r = SIZE - 1; r >= 0; r--) {
          if (grid[r][c] >= 0) {
            if (writeRow !== r) {
              grid[writeRow][c] = grid[r][c];
              grid[r][c] = -1;
              dropSet.add(`${writeRow},${c}`);
            }
            writeRow--;
          }
        }
        for (let r = writeRow; r >= 0; r--) {
          grid[r][c] = randEgg();
          dropSet.add(`${r},${c}`);
        }
      }

      renderBoard(null, dropSet);
      await sleep(210);
    }

    if (totalTurnReward > 0) {
      statusEl.textContent = `Собрано +${totalTurnReward} 🥚`;
      statusEl.className = 'match3-status win';
    }

    // Automatic reshuffle if genuinely zero valid moves left
    if (!hasValidMove(grid)) {
      await sleep(240);
      grid = generateBoard();
      renderBoard(null, null);
      CasinoApp.toast('Нет доступных ходов — поле перемешано!', 'info');
    }
  }

  async function trySwap(r1, c1, r2, c2) {
    if (busy) return;
    if (r2 < 0 || r2 >= SIZE || c2 < 0 || c2 >= SIZE) return;
    if (Math.abs(r1 - r2) + Math.abs(c1 - c2) !== 1) return;

    busy = true;
    selected = null;
    // Remove selection highlight before sliding
    boardEl.querySelectorAll('.m3-cell.selected').forEach(el => el.classList.remove('selected'));

    // Smooth visual slide first
    await animateSlide(r1, c1, r2, c2, 175);

    // Perform logical swap
    [grid[r1][c1], grid[r2][c2]] = [grid[r2][c2], grid[r1][c1]];
    renderBoard();

    const groups = findMatchGroups(grid);
    if (groups.length === 0) {
      // Invalid swap: smoothly slide them back!
      CasinoAudio.tick();
      await animateSlide(r1, c1, r2, c2, 165);
      [grid[r1][c1], grid[r2][c2]] = [grid[r2][c2], grid[r1][c1]];
      renderBoard();
      busy = false;
      return;
    }

    await resolveMatches();
    busy = false;
  }

  // Click + Touch-Swipe Pointer Handling
  let dragStart = null;

  boardEl.addEventListener('pointerdown', e => {
    if (busy) return;
    const cell = e.target.closest('.m3-cell');
    if (!cell) return;
    const r = Number(cell.dataset.r);
    const c = Number(cell.dataset.c);
    dragStart = { r, c, x: e.clientX, y: e.clientY, swiped: false };
  });

  boardEl.addEventListener('pointermove', e => {
    if (!dragStart || dragStart.swiped || busy) return;
    const dx = e.clientX - dragStart.x;
    const dy = e.clientY - dragStart.y;
    if (Math.hypot(dx, dy) < 20) return;

    dragStart.swiped = true;
    let dr = 0, dc = 0;
    if (Math.abs(dx) > Math.abs(dy)) dc = dx > 0 ? 1 : -1;
    else dr = dy > 0 ? 1 : -1;

    const { r, c } = dragStart;
    dragStart = null;
    trySwap(r, c, r + dr, c + dc);
  });

  boardEl.addEventListener('pointerup', e => {
    if (!dragStart) return;
    const { r, c, swiped } = dragStart;
    dragStart = null;
    if (swiped || busy) return;

    if (!selected) {
      selected = { r, c };
      CasinoAudio.tick();
      renderBoard();
    } else if (selected.r === r && selected.c === c) {
      selected = null;
      renderBoard();
    } else if (Math.abs(selected.r - r) + Math.abs(selected.c - c) === 1) {
      trySwap(selected.r, selected.c, r, c);
    } else {
      selected = { r, c };
      CasinoAudio.tick();
      renderBoard();
    }
  });

  boardEl.addEventListener('pointercancel', () => { dragStart = null; });

  if (shuffleBtn) {
    shuffleBtn.addEventListener('click', () => {
      if (busy) return;
      if (Date.now() < nextShuffleAt) return;
      CasinoAudio.chip();
      nextShuffleAt = Date.now() + SHUFFLE_COOLDOWN_MS;
      updateShuffleBtnUI();
      selected = null;
      pickRandomMatch3Eggs();
      grid = generateBoard();
      renderBoard();
      statusEl.textContent = 'Поле перемешано с новыми NFT-яйцами! Следующее перемешивание через 1 минуту';
      statusEl.className = 'match3-status';
    });
  }

  window.CasinoMatch3 = { refresh: updateTotalUI };

  pickRandomMatch3Eggs();
  grid = generateBoard();
  function showBoard(){
    if(!cells.length)renderBoard();
    updateShuffleBtnUI();
  }
  window.addEventListener('jelta:tabchange',e=>{if(e.detail.tab==='match3')showBoard()});
  if(boardEl.closest('.game-panel.active'))showBoard();
  updateTotalUI();
  updateShuffleBtnUI();
})();
