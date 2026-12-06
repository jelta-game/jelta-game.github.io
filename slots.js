// JELTA 3-Reel Slot Machine ("Слоты") — 6 Custom SVG Symbols, Exact 98.95% RTP (1% Bank Commission)
(() => {
  const SYMBOLS = [
    { id: 'seven', name: 'Семёрка',        tripleProb: 1.0, tripleMult: 15,  pairProb: 2.5, pairMult: 1.8 },
    { id: 'melon', name: 'Арбуз',          tripleProb: 1.5, tripleMult: 9,   pairProb: 3.5, pairMult: 1.2 },
    { id: 'apple', name: 'Зелёное яблоко', tripleProb: 2.0, tripleMult: 6.5, pairProb: 4.5, pairMult: 0.85 },
    { id: 'grape', name: 'Виноград',       tripleProb: 3.0, tripleMult: 4.5, pairProb: 5.5, pairMult: 0.6 },
    { id: 'plum',  name: 'Слива',          tripleProb: 4.0, tripleMult: 3.0, pairProb: 6.5, pairMult: 0.45 },
    { id: 'ban',   name: 'Банан',          tripleProb: 6.0, tripleMult: 1.8, pairProb: 8.0, pairMult: 0.3 }
  ];

  function renderSymbolSVG(id, size = 56) {
    if (id === 'seven') {
      return `
        <svg viewBox="0 0 64 64" width="${size}" height="${size}" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="sl7g" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="#fef08a"/>
              <stop offset="45%" stop-color="#f5c518"/>
              <stop offset="100%" stop-color="#dc2626"/>
            </linearGradient>
          </defs>
          <path d="M12 10 H54 L50 21 L32 56 H19 L36 22 H12 Z" fill="url(#sl7g)" stroke="#fffbeb" stroke-width="2.6" stroke-linejoin="round"/>
          <path d="M16 14 H48" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round" opacity="0.7"/>
        </svg>`;
    }
    if (id === 'melon') {
      return `
        <svg viewBox="0 0 64 64" width="${size}" height="${size}" xmlns="http://www.w3.org/2000/svg">
          <path d="M8 24 A24 24 0 0 0 56 24 Z" fill="#16a34a" stroke="#14532d" stroke-width="2.4" stroke-linejoin="round"/>
          <path d="M12 24 A20 20 0 0 0 52 24 Z" fill="#fef3c7"/>
          <path d="M15 24 A17 17 0 0 0 49 24 Z" fill="#ef4444"/>
          <circle cx="24" cy="30" r="2" fill="#18181b"/><circle cx="32" cy="34" r="2" fill="#18181b"/><circle cx="40" cy="30" r="2" fill="#18181b"/>
          <circle cx="28" cy="27" r="1.7" fill="#18181b"/><circle cx="36" cy="27" r="1.7" fill="#18181b"/>
        </svg>`;
    }
    if (id === 'apple') {
      return `
        <svg viewBox="0 0 64 64" width="${size}" height="${size}" xmlns="http://www.w3.org/2000/svg">
          <path d="M32 18 C22 14 11 22 12 36 C13 48 22 55 29 54 C31 53.5 33 53.5 35 54 C42 55 51 48 52 36 C53 22 42 14 32 18 Z"
                fill="#4ade80" stroke="#14532d" stroke-width="2.4"/>
          <path d="M32 18 Q33 9 39 7" fill="none" stroke="#78350f" stroke-width="3" stroke-linecap="round"/>
          <ellipse cx="42" cy="12" rx="7" ry="4" fill="#22c55e" stroke="#14532d" stroke-width="1.6" transform="rotate(-24 42 12)"/>
          <ellipse cx="22" cy="30" rx="4" ry="8" fill="#ffffff" opacity="0.45" transform="rotate(-18 22 30)"/>
        </svg>`;
    }
    if (id === 'grape') {
      return `
        <svg viewBox="0 0 64 64" width="${size}" height="${size}" xmlns="http://www.w3.org/2000/svg">
          <path d="M32 16 Q34 8 42 7" fill="none" stroke="#15803d" stroke-width="3" stroke-linecap="round"/>
          <ellipse cx="25" cy="12" rx="6" ry="3.5" fill="#22c55e" transform="rotate(20 25 12)"/>
          <g fill="#9333ea" stroke="#3b0764" stroke-width="2">
            <circle cx="22" cy="24" r="7.5"/><circle cx="32" cy="24" r="7.5"/><circle cx="42" cy="24" r="7.5"/>
            <circle cx="26" cy="35" r="7.5"/><circle cx="38" cy="35" r="7.5"/>
            <circle cx="32" cy="46" r="7.5"/>
          </g>
          <g fill="#e9d5ff" opacity="0.6">
            <circle cx="20" cy="22" r="2"/><circle cx="30" cy="22" r="2"/><circle cx="40" cy="22" r="2"/>
            <circle cx="24" cy="33" r="2"/><circle cx="36" cy="33" r="2"/><circle cx="30" cy="44" r="2"/>
          </g>
        </svg>`;
    }
    if (id === 'plum') {
      return `
        <svg viewBox="0 0 64 64" width="${size}" height="${size}" xmlns="http://www.w3.org/2000/svg">
          <path d="M32 14 Q35 7 40 7" fill="none" stroke="#78350f" stroke-width="2.8" stroke-linecap="round"/>
          <ellipse cx="41" cy="12" rx="6" ry="3.2" fill="#22c55e" transform="rotate(-20 41 12)"/>
          <ellipse cx="32" cy="36" rx="18" ry="21" fill="#7e22ce" stroke="#3b0764" stroke-width="2.4"/>
          <path d="M32 16 Q26 36 32 56" fill="none" stroke="#581c87" stroke-width="2.2" opacity="0.7"/>
          <ellipse cx="23" cy="29" rx="4.2" ry="9" fill="#e879f9" opacity="0.45" transform="rotate(-16 23 29)"/>
        </svg>`;
    }
    // banana
    return `
      <svg viewBox="0 0 64 64" width="${size}" height="${size}" xmlns="http://www.w3.org/2000/svg">
        <path d="M12 42 C18 54 44 54 52 24 C54 17 50 12 46 13 C45 28 32 39 14 36 C10 35.5 10 39 12 42 Z"
              fill="#facc15" stroke="#854d0e" stroke-width="2.5" stroke-linejoin="round"/>
        <path d="M46 13 L49 9" stroke="#78350f" stroke-width="3.2" stroke-linecap="round"/>
        <path d="M22 44 Q38 43 46 25" fill="none" stroke="#fef9c3" stroke-width="2.4" stroke-linecap="round" opacity="0.75"/>
      </svg>`;
  }

  const reelEls = [
    document.getElementById('slotReel0'),
    document.getElementById('slotReel1'),
    document.getElementById('slotReel2')
  ];
  const betInput = document.getElementById('slotsBetInput');
  const spinBtn = document.getElementById('slotsSpinBtn');
  const fastToggle = document.getElementById('slotsFastToggle');
  const oddsBtn = document.getElementById('slotsOddsBtn');
  const statusEl = document.getElementById('slotsStatus');
  const historyEl = document.getElementById('slotsHistory');
  const paytableEl = document.getElementById('slotsPaytable');
  const cabinetEl = document.getElementById('slotCabinet');

  if (!reelEls[0] || !spinBtn) return;

  if (oddsBtn) {
    oddsBtn.addEventListener('click', () => {
      CasinoAudio.chip();
      CasinoApp.openModal('slotsOddsModal');
    });
  }

  let spinning = false;
  let fastMode = false;
  let currentReels = ['seven', 'melon', 'ban'];

  function renderPaytable() {
    if (!paytableEl) return;
    paytableEl.innerHTML = SYMBOLS.map(s => `
      <div class="slot-pay-row">
        <div class="slot-pay-sym">${renderSymbolSVG(s.id, 28)}<span>${s.name}</span></div>
        <div class="slot-pay-mults">
          <span class="slot-pt-3">3× <strong class="mono-gold">×${s.tripleMult}</strong> <small>(${s.tripleProb}%)</small></span>
          <span class="slot-pt-2">2× <strong>×${s.pairMult}</strong> <small>(${s.pairProb}%)</small></span>
        </div>
      </div>
    `).join('');
  }

  function renderStaticReels(symIds) {
    for (let i = 0; i < 3; i++) {
      reelEls[i].style.transition = 'none';
      reelEls[i].style.transform = 'translateY(0px)';
      reelEls[i].innerHTML = `<div class="slot-symbol-cell">${renderSymbolSVG(symIds[i], 64)}</div>`;
    }
  }

  function rollOutcome() {
    let r = Math.random() * 100;
    for (const s of SYMBOLS) {
      if (r < s.tripleProb) {
        return { kind: 'triple', sym: s, mult: s.tripleMult, prob: s.tripleProb, reels: [s.id, s.id, s.id] };
      }
      r -= s.tripleProb;
    }
    for (const s of SYMBOLS) {
      if (r < s.pairProb) {
        const others = SYMBOLS.filter(x => x.id !== s.id);
        const odd = others[Math.floor(Math.random() * others.length)].id;
        const arr = [s.id, s.id, odd];
        // Shuffle positions so pairs appear in any order!
        for (let i = arr.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [arr[i], arr[j]] = [arr[j], arr[i]];
        }
        return { kind: 'pair', sym: s, mult: s.pairMult, prob: s.pairProb, reels: arr };
      }
      r -= s.pairProb;
    }
    // Losing spin: pick 3 completely distinct symbols so it never looks like a pair or triple!
    const pool = [...SYMBOLS];
    const picked = [];
    for (let i = 0; i < 3; i++) {
      const idx = Math.floor(Math.random() * pool.length);
      picked.push(pool.splice(idx, 1)[0].id);
    }
    return { kind: 'lose', sym: null, mult: 0, prob: 52, reels: picked };
  }

  if (fastToggle) {
    fastToggle.addEventListener('click', () => {
      CasinoAudio.chip();
      fastMode = !fastMode;
      fastToggle.classList.toggle('active', fastMode);
    });
  }

  document.querySelectorAll('[data-s-bet]').forEach(btn => {
    btn.addEventListener('click', () => {
      if (spinning) return;
      CasinoAudio.chip();
      const cur = Math.max(1, Math.floor(Number(betInput.value) || 0));
      const bal = CasinoApp.getBalance();
      const act = btn.dataset.sBet;
      if (act === 'half') betInput.value = String(Math.max(1, Math.floor(cur / 2)));
      if (act === 'double') betInput.value = String(Math.min(bal || cur * 2, cur * 2));
      if (act === 'max') betInput.value = String(Math.max(1, bal));
    });
  });

  function doSpin() {
    if (spinning) return;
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

    spinning = true;
    CasinoApp.setGameActive('slots', true);
    spinBtn.disabled = true;
    if (cabinetEl) cabinetEl.classList.remove('win-flash', 'jackpot-flash', 'near-miss');
    if (statusEl) {
      statusEl.className = 'slot-status';
      statusEl.textContent = 'БАРАБАНЫ КРУТЯТСЯ...';
    }

    let outcome = rollOutcome();
    const hadLuck = CasinoApp.consumeLuck();
    if (hadLuck && outcome.kind === 'lose' && Math.random() < 0.10) {
      outcome = rollOutcome();
    }

    const cellH = 96;
    const stopTimes = fastMode ? [460, 700, 950] : [900, 1450, 2000];
    const counts = fastMode ? [10, 14, 18] : [16, 23, 30];

    CasinoAudio.chip();

    for (let rIdx = 0; rIdx < 3; rIdx++) {
      const strip = reelEls[rIdx];
      const totalCells = counts[rIdx];
      let html = `<div class="slot-symbol-cell">${renderSymbolSVG(currentReels[rIdx], 64)}</div>`;
      for (let c = 1; c < totalCells - 1; c++) {
        const rndSym = SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)].id;
        html += `<div class="slot-symbol-cell">${renderSymbolSVG(rndSym, 64)}</div>`;
      }
      html += `<div class="slot-symbol-cell">${renderSymbolSVG(outcome.reels[rIdx], 64)}</div>`;

      strip.style.transition = 'none';
      strip.style.transform = 'translateY(0px)';
      strip.innerHTML = html;
      void strip.offsetHeight;

      const targetY = -((totalCells - 1) * cellH);
      strip.style.transition = `transform ${stopTimes[rIdx]}ms cubic-bezier(0.14, 0.85, 0.22, 1)`;
      strip.style.transform = `translateY(${targetY}px)`;

      setTimeout(() => CasinoAudio.tick(), stopTimes[rIdx] - 40);
    }

    setTimeout(() => {
      currentReels = outcome.reels;
      renderStaticReels(currentReels);

      const payout = outcome.mult > 0 ? Math.floor(bet * outcome.mult) : 0;
      const isProfit = outcome.mult >= 1;

      if (historyEl) {
        const pill = document.createElement('span');
        pill.className = `uh-pill ${outcome.mult >= 1 ? 'win' : 'lose'}`;
        pill.textContent = outcome.mult > 0 ? `×${outcome.mult}` : '×0';
        historyEl.prepend(pill);
        while (historyEl.children.length > 10) historyEl.lastElementChild.remove();
      }

      if (payout > 0) {
        CasinoApp.credit(payout, isProfit);
        if (outcome.kind === 'triple') {
          if (cabinetEl) cabinetEl.classList.add(outcome.sym.id === 'seven' ? 'jackpot-flash' : 'win-flash');
          CasinoApp.celebrateWin(outcome.prob);
          if (statusEl) {
            statusEl.className = 'slot-status win';
            statusEl.textContent = `${outcome.sym.id === 'seven' ? 'ДЖЕКПОТ 777!' : '3× ' + outcome.sym.name.toUpperCase()} • ×${outcome.mult} (+${CasinoApp.formatNum(payout)} 🥚)`;
          }
          CasinoApp.toast(`Слоты: 3× ${outcome.sym.name} (×${outcome.mult})! +${CasinoApp.formatNum(payout)} 🥚`, 'win');
        } else {
          if (isProfit) {
            if (cabinetEl) cabinetEl.classList.add('win-flash');
            CasinoApp.celebrateWin(outcome.prob);
          } else {
            CasinoAudio.chip();
          }
          if (statusEl) {
            statusEl.className = `slot-status ${isProfit ? 'win' : ''}`;
            statusEl.textContent = `2× ${outcome.sym.name} • ×${outcome.mult} (+${CasinoApp.formatNum(payout)} 🥚)`;
          }
        }
        CasinoApp.recordGame('Слоты', `${outcome.kind === 'triple' ? '3×' : '2×'} ${outcome.sym.name} (×${outcome.mult})`, bet, payout);
      } else {
        CasinoAudio.lose();
        if (statusEl) {
          statusEl.className = 'slot-status lose';
          statusEl.textContent = 'МИМО — ПОПРОБУЙТЕ ЕЩЁ РАЗ';
        }
        CasinoApp.recordGame('Слоты', 'без совпадений', bet, 0);
      }

      spinning = false;
      if (cabinetEl) cabinetEl.classList.remove('near-miss');
      CasinoApp.setGameActive('slots', false);
      spinBtn.disabled = false;
    }, stopTimes[2] + 60);
  }

  spinBtn.addEventListener('click', doSpin);

  renderPaytable();
  renderStaticReels(currentReels);
})();
