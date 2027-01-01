// Las Vegas 3D Dice Game (2D6)
(() => {
  const MODES = {
    under7: { label: 'Меньше 7', chance: '41.7%', chanceNum: 41.7, mult: 2.4, check: (a, b) => (a + b) < 7 },
    exact7: { label: 'Ровно 7',  chance: '16.7%', chanceNum: 16.7, mult: 6, check: (a, b) => (a + b) === 7 },
    over7:  { label: 'Больше 7', chance: '41.7%', chanceNum: 41.7, mult: 2.4, check: (a, b) => (a + b) > 7 },
    double: { label: 'Дубль',    chance: '16.7%', chanceNum: 16.7, mult: 6, check: (a, b) => a === b },
    even:   { label: 'Чётная',   chance: '50.0%', chanceNum: 50.0, mult: 2, check: (a, b) => (a + b) % 2 === 0 },
    odd:    { label: 'Нечётная', chance: '50.0%', chanceNum: 50.0, mult: 2, check: (a, b) => (a + b) % 2 === 1 }
  };

  // Base rotations to bring each face to the front
  const FACE_ROT = {
    1: { x: 0,    y: 0 },
    2: { x: 0,    y: -90 },
    3: { x: -90,  y: 0 },
    4: { x: 90,   y: 0 },
    5: { x: 0,    y: 90 },
    6: { x: 0,    y: 180 }
  };

  const die1El = document.getElementById('die1');
  const die2El = document.getElementById('die2');
  const sumNumEl = document.getElementById('diceSumNum');
  const outcomeEl = document.getElementById('diceOutcomeText');
  const historyEl = document.getElementById('diceHistory');
  const betInput = document.getElementById('diceBetInput');
  const multPreviewEl = document.getElementById('diceMultPreview');
  const winPreviewEl = document.getElementById('diceWinPreview');
  const rollBtn = document.getElementById('diceRollBtn');

  let currentMode = 'under7';
  let rolling = false;
  let spinCount = 0;

  function updatePreview() {
    const m = MODES[currentMode];
    const bet = Math.max(0, Math.floor(Number(betInput.value) || 0));
    multPreviewEl.textContent = `${m.chance} • ×${m.mult.toFixed(2)}`;
    winPreviewEl.textContent = CasinoApp.formatNum(Math.round(bet * m.mult));
  }

  document.querySelectorAll('#diceModesGrid .dice-mode-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      if (rolling) return;
      CasinoAudio.chip();
      currentMode = btn.dataset.mode;
      document.querySelectorAll('#diceModesGrid .dice-mode-btn').forEach(b => b.classList.toggle('active', b === btn));
      updatePreview();
    });
  });

  betInput.addEventListener('input', updatePreview);

  document.querySelectorAll('[data-d-bet]').forEach(btn => {
    btn.addEventListener('click', () => {
      if (rolling) return;
      CasinoAudio.chip();
      const cur = Math.max(1, Math.floor(Number(betInput.value) || 0));
      const bal = CasinoApp.getBalance();
      const act = btn.dataset.dBet;
      if (act === 'half') betInput.value = String(Math.max(1, Math.floor(cur / 2)));
      if (act === 'double') betInput.value = String(Math.min(bal || cur * 2, cur * 2));
      if (act === 'max') betInput.value = String(Math.max(1, bal));
      updatePreview();
    });
  });

  function setDieFace(el, value, extraSpins) {
    const base = FACE_ROT[value];
    const rx = base.x + extraSpins * 360;
    const ry = base.y + extraSpins * 360;
    el.style.transform = `rotateX(${rx}deg) rotateY(${ry}deg)`;
  }

  rollBtn.addEventListener('click', async () => {
    if (rolling) return;
    const bet = Math.floor(Number(betInput.value) || 0);
    if (bet <= 0) {
      CasinoApp.toast('Введите корректную ставку!', 'error');
      return;
    }
    if (bet > CasinoApp.getBalance()) {
      CasinoApp.toast('Недостаточно яиц! 🥚', 'error');
      return;
    }

    rolling = true;
    CasinoApp.setGameActive('dice', true);
    rollBtn.disabled = true;
    outcomeEl.className = 'dice-outcome-text';
    outcomeEl.textContent = 'Кубики в полёте...';
    CasinoAudio.diceShake();

    const mode = MODES[currentMode];
    const round=await window.CasinoCloud?.trade({action:'round',game:'dice',choice:currentMode,bet});
    if(!round){rolling=false;rollBtn.disabled=false;CasinoApp.setGameActive('dice',false);outcomeEl.textContent='Проверьте историю ставок';return}
    const [d1,d2]=round.outcome;

    spinCount += 2;

    // Both dice start spinning simultaneously; die 1 stops first (0.75s), die 2 stops second (1.35s)
    die1El.style.transition = 'transform 0.75s cubic-bezier(0.18, 0.88, 0.28, 1)';
    die2El.style.transition = 'transform 1.35s cubic-bezier(0.16, 0.86, 0.24, 1)';
    setDieFace(die1El, d1, spinCount);
    setDieFace(die2El, d2, spinCount + 2);

    setTimeout(() => {
      CasinoAudio.tick();
      sumNumEl.textContent = `${d1} + ?`;
      outcomeEl.textContent = `Первый кубик: ${d1}… ждём второй!`;
    }, document.documentElement.classList.contains('jlFast')?220:760);

    setTimeout(() => {
      CasinoAudio.tick();
      const sum = d1 + d2;
      const isWin = mode.check(d1, d2);
      const payout = round.payout;

      sumNumEl.textContent = `${sum} (${d1}+${d2})`;

      const pill = document.createElement('span');
      pill.className = `uh-pill ${isWin ? 'win' : 'lose'}`;
      pill.textContent = `${d1}+${d2}=${sum}`;
      historyEl.prepend(pill);
      while (historyEl.children.length > 8) historyEl.lastElementChild.remove();

      if (isWin) {
        // The server committed the payout before returning the result.
        CasinoApp.celebrateWin(mode.chanceNum);
        outcomeEl.className = 'dice-outcome-text win';
        outcomeEl.textContent = `Победа (${mode.label})! +${CasinoApp.formatNum(payout)} яиц`;
        CasinoApp.toast(`Кубики: ${d1} + ${d2} = ${sum}! Выигрыш +${CasinoApp.formatNum(payout)} яиц! 🥚`, 'win');
      } else {
        CasinoAudio.lose();
        outcomeEl.className = 'dice-outcome-text lose';
        outcomeEl.textContent = `Не повезло (${mode.label})`;
      }

      CasinoApp.recordGame('Кубики', `${d1}+${d2}=${sum} (${mode.label})`, bet, payout, true);
      rolling = false;
      CasinoApp.setGameActive('dice', false);
      rollBtn.disabled = false;
    }, document.documentElement.classList.contains('jlFast')?420:1390);
  });

  // Initial pose (3 + 4 = 7)
  setDieFace(die1El, 3, 0);
  setDieFace(die2El, 4, 0);
  updatePreview();
})();
