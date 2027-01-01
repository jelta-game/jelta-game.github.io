// Mines — Egg Peeling Game (5x5: Peel boiled golden eggs, avoid raw eggs that splatter!)
(() => {
  const TOTAL = 25;
  const RTP = 1;

  const gridEl = document.getElementById('minesGrid');
  if (!gridEl) return;
  const betInput = document.getElementById('minesBetInput');
  const countLabel = document.getElementById('minesCountLabel');
  const multDisplay = document.getElementById('minesMultDisplay');
  const cashoutAmtEl = document.getElementById('minesCashoutAmount');
  const startBtn = document.getElementById('minesStartBtn');
  const cashoutBtn = document.getElementById('minesCashoutBtn');
  const hintEl = document.getElementById('minesHint');

  let mineCount = 5;
  let active = false;
  let currentBet = 0;
  let rawSet = new Set();
  let revealed = new Set();

  function calcMultiplier(opened, mines) {
    if (opened === 0) return 1;
    let prob = 1;
    for (let i = 0; i < opened; i++) {
      prob *= (TOTAL - mines - i) / (TOTAL - i);
    }
    return RTP / prob;
  }

  function updateControlsUI() {
    countLabel.textContent = String(mineCount);
    const curMult = calcMultiplier(revealed.size, mineCount);
    const nextMult = revealed.size < TOTAL - mineCount ? calcMultiplier(revealed.size + 1, mineCount) : curMult;
    multDisplay.textContent = `×${curMult.toFixed(2)} → ×${nextMult.toFixed(2)}`;
    const payout = active && revealed.size > 0 ? Math.floor(currentBet * curMult) : 0;
    cashoutAmtEl.textContent = CasinoApp.formatNum(payout);
    cashoutBtn.textContent = revealed.size > 0
      ? `ЗАБРАТЬ ${CasinoApp.formatNum(payout)}`
      : 'ОТКРОЙТЕ ХОТЯ БЫ 1 ЯЙЦО';
    cashoutBtn.disabled = revealed.size === 0;
  }

  function buildBoard() {
    gridEl.innerHTML = '';
    for (let i = 0; i < TOTAL; i++) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'mine-tile';
      btn.dataset.idx = String(i);
      btn.innerHTML = '🥚';
      btn.disabled = !active;
      btn.addEventListener('click', () => handleTileClick(i, btn));
      gridEl.appendChild(btn);
    }
  }

  let runId=null,pending=false;
  async function submit(game,choice,bet){
    if(pending)return;
    pending=true;
    try{return await window.CasinoCloud?.trade({action:'round',game,choice,bet})}
    finally{pending=false}
  }

  // Clean broken egg lying flat (no frying pan)
  const BROKEN_EGG_SVG = `
    <svg class="broken-egg-svg" viewBox="0 0 64 52" width="38" height="32" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path d="M8 33 C12 24 24 22 33 25 C43 22 54 25 57 34 C59 42 46 47 32 46 C17 47 5 41 8 33 Z"
            fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.6"/>
      <ellipse cx="33" cy="34" rx="10.5" ry="7.8" fill="#f59e0b" stroke="#d97706" stroke-width="1.3"/>
      <ellipse cx="29.5" cy="31.5" rx="3.4" ry="1.9" fill="#fef08a" opacity="0.85" transform="rotate(-14 29.5 31.5)"/>
      <path d="M12 29 L18 17 L24 23 L29 15 L31 25 C25 27 18 28 12 29 Z"
            fill="#fef3c7" stroke="#b45309" stroke-width="1.5" stroke-linejoin="round"/>
      <path d="M52 29 L47 16 L41 22 L37 16 L35 25 C41 27 47 28 52 29 Z"
            fill="#fef3c7" stroke="#b45309" stroke-width="1.5" stroke-linejoin="round"/>
    </svg>
  `;

  async function handleTileClick(idx, tileEl) {
    if (!active||pending||revealed.has(idx)) return;
    tileEl.disabled=true;
    const round=await submit('minesTile',{id:runId,idx});
    if(!round){tileEl.disabled=false;return}
    rawSet=new Set(round.outcome.raw||[]);

    if (rawSet.has(idx)) {
      // SPLAT! Raw egg!
      active = false;
      tileEl.classList.add('raw-hit');
      tileEl.innerHTML = BROKEN_EGG_SVG;
      CasinoAudio.lose();
      revealAll(idx);
      CasinoApp.recordGame('Мины', `сырое яйцо (${mineCount} мин)`, currentBet, 0, true);
      CasinoApp.toast('Сырое яйцо растеклось! Ставка сгорела.', 'error');
      hintEl.textContent = 'Попалось сырое яйцо — оно растеклось. Попробуйте снова.';
      endRoundUI();
      return;
    }

    // Safe boiled golden egg!
    revealed.add(idx);
    const mult = calcMultiplier(revealed.size, mineCount);
    tileEl.classList.add('safe');
    tileEl.disabled = true;
    tileEl.innerHTML = `✨<small>×${mult.toFixed(2)}</small>`;
    CasinoAudio.chip();
    updateControlsUI();

    // Auto-cashout if all safe eggs peeled
    if (revealed.size >= TOTAL - mineCount) {
      cashout(round);
    }
  }

  function revealAll(hitIdx = -1) {
    gridEl.querySelectorAll('.mine-tile').forEach(tile => {
      const i = Number(tile.dataset.idx);
      tile.disabled = true;
      if (i === hitIdx) return;
      if (rawSet.has(i)) {
        tile.classList.add('raw-reveal');
        tile.innerHTML = BROKEN_EGG_SVG;
      } else if (!revealed.has(i)) {
        tile.classList.add('safe-reveal');
      }
    });
  }

  function endRoundUI() {
    startBtn.classList.remove('hidden');
    cashoutBtn.classList.add('hidden');
    CasinoApp.setGameActive('mines', false);
    betInput.disabled = false;
    document.querySelectorAll('#minesPresets .btn-preset').forEach(b => b.disabled = false);
  }

  async function cashout(completed) {
    if(!active||!revealed.size||pending)return;
    const round=completed?.outcome?completed:await submit('minesTake',{id:runId});
    if(!round)return;
    rawSet=new Set(round.outcome.raw);
    const mult=calcMultiplier(revealed.size,mineCount);
    const payout=round.payout;
    const winProbPct = (RTP / mult) * 100;

    active = false;
    revealAll(-1);
    CasinoApp.celebrateWin(winProbPct);
    CasinoApp.recordGame('Мины', `${revealed.size} яиц (×${mult.toFixed(2)})`, currentBet, payout, true);
    CasinoApp.toast(`Мины: забрано +${CasinoApp.formatNum(payout)} золотых яиц (×${mult.toFixed(2)})`, 'win');
    hintEl.textContent = `Выигрыш забран: +${CasinoApp.formatNum(payout)} золотых яиц.`;
    endRoundUI();
  }

  startBtn.addEventListener('click', async () => {
    if (active) return;
    const bet = Math.floor(Number(betInput.value) || 0);
    if (bet <= 0) {
      CasinoApp.toast('Введите корректную ставку', 'error');
      return;
    }
    if(pending)return;
    const round=await submit('minesStart',mineCount,bet);
    if(round)resumeBoard(round.outcome.run);
  });
  function resumeBoard(run){
    runId=run.id;mineCount=run.mines;currentBet=run.bet;
    rawSet.clear();
    revealed=new Set(run.opened||[]);
    active = true;
    CasinoApp.setGameActive('mines', true);

    startBtn.classList.add('hidden');
    cashoutBtn.classList.remove('hidden');
    betInput.disabled = true;
    document.querySelectorAll('#minesPresets .btn-preset').forEach(b => b.disabled = true);
    hintEl.textContent = 'Нажимайте на яйца, чтобы очистить их.';
    buildBoard();
    for(const idx of revealed){
      const tile=gridEl.children[idx];
      tile.disabled=true;tile.classList.add('safe');tile.textContent='✨';
    }
    updateControlsUI();
  }
  window.resumeMines=resumeBoard;

  cashoutBtn.addEventListener('click', cashout);

  document.querySelectorAll('#minesPresets .btn-preset').forEach(btn => {
    btn.addEventListener('click', () => {
      if (active) return;
      CasinoAudio.chip();
      mineCount = Number(btn.dataset.mines);
      document.querySelectorAll('#minesPresets .btn-preset').forEach(b => b.classList.toggle('active', b === btn));
      updateControlsUI();
    });
  });

  document.querySelectorAll('[data-m-bet]').forEach(btn => {
    btn.addEventListener('click', () => {
      if (active) return;
      CasinoAudio.chip();
      const cur = Math.max(1, Math.floor(Number(betInput.value) || 0));
      const bal = CasinoApp.getBalance();
      const act = btn.dataset.mBet;
      if (act === 'half') betInput.value = String(Math.max(1, Math.floor(cur / 2)));
      if (act === 'double') betInput.value = String(Math.min(bal || cur * 2, cur * 2));
      if (act === 'max') betInput.value = String(Math.max(1, bal));
    });
  });

  buildBoard();
  updateControlsUI();
})();
