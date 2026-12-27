// European Casino Roulette — Drag & Drop Chips + Full Croupier Menu + Animated Wheel
(() => {
  const WHEEL_ORDER = [
    0, 32, 15, 19, 4, 21, 2, 25, 17, 34, 6, 27, 13, 36, 11, 30, 8, 23, 10,
    5, 24, 16, 33, 1, 20, 14, 31, 9, 22, 18, 29, 7, 28, 12, 35, 3, 26
  ];
  const RED_NUMS = new Set([1,3,5,7,9,12,14,16,18,19,21,23,25,27,30,32,34,36]);

  function getColor(n) {
    if (n === 0) return 'green';
    return RED_NUMS.has(n) ? 'red' : 'black';
  }

  const canvas = document.getElementById('rouletteCanvas');
  const ctx = canvas.getContext('2d');
  const feltTable = document.getElementById('rouletteFeltTable');
  const gridEl = document.getElementById('rouletteNumbersGrid');
  const totalBetEl = document.getElementById('rouletteTotalBet');
  const lastWinEl = document.getElementById('rouletteLastWin');
  const historyEl = document.getElementById('rouletteHistory');
  const resultBadge = document.getElementById('rouletteResultBadge');

  const spinBtn = document.getElementById('rouletteSpinBtn');
  const clearBtn = document.getElementById('rouletteClearBtn');
  const doubleBtn = document.getElementById('rouletteDoubleBtn');
  const undoBtn = document.getElementById('rouletteUndoBtn');
  const rebetBtn = document.getElementById('rouletteRebetBtn');

  let selectedChip = 10;
  let bets = new Map();       // key: "type:val" -> amount
  let betHistoryStack = [];   // [{ key, amount }] for Undo
  let lastRoundBets = null;   // Map snapshot for Rebet
  let spinning = false;
  let wheelAngle = 0;

  // Build 1-36 table (3 rows x 12 cols: top row 3,6..36; mid 2,5..35; bot 1,4..34)
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 12; col++) {
      const num = col * 3 + (3 - row);
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `r-cell r-${getColor(num)}`;
      btn.dataset.betType = 'number';
      btn.dataset.betVal = String(num);
      btn.innerHTML = `<span>${num}</span>`;
      gridEl.appendChild(btn);
    }
  }

  function totalBetAmount() {
    let sum = 0;
    bets.forEach(v => sum += v);
    return sum;
  }

  function chipColorClass(amt) {
    if (amt >= 100000) return 'chip-100k';
    if (amt >= 50000) return 'chip-50k';
    if (amt >= 25000) return 'chip-25k';
    if (amt >= 10000) return 'chip-10k';
    if (amt >= 5000) return 'chip-5k';
    if (amt >= 1000) return 'chip-1000';
    if (amt >= 500) return 'chip-500';
    if (amt >= 100) return 'chip-100';
    if (amt >= 50) return 'chip-50';
    if (amt >= 25) return 'chip-25';
    return 'chip-10';
  }

  function formatChipLabel(amt) {
    if (amt >= 1000000) return `${(amt / 1000000).toFixed(amt % 1000000 === 0 ? 0 : 1)}M`;
    if (amt >= 1000) return `${(amt / 1000).toFixed(amt % 1000 === 0 ? 0 : 1)}K`;
    return String(amt);
  }

  function renderBets() {
    const tBet = totalBetAmount();
    totalBetEl.textContent = CasinoApp.formatNum(tBet);
    CasinoApp.setGameActive('roulette', spinning || tBet > 0);
    feltTable.querySelectorAll('.r-cell').forEach(cell => {
      const key = `${cell.dataset.betType}:${cell.dataset.betVal}`;
      const existing = cell.querySelector('.bet-chip-badge');
      const amt = bets.get(key) || 0;
      if (amt > 0) {
        const label = formatChipLabel(amt);
        const cls = `bet-chip-badge ${chipColorClass(amt)}`;
        if (existing) {
          existing.textContent = label;
          existing.className = cls;
        } else {
          const badge = document.createElement('span');
          badge.className = cls;
          badge.textContent = label;
          cell.appendChild(badge);
        }
      } else if (existing) {
        existing.remove();
      }
    });
  }

  function placeBetOnCell(cell, amount) {
    if (spinning || !cell) return false;
    if (CasinoApp.getBalance() < amount) {
      CasinoApp.toast('Недостаточно яиц для этой фишки! 🥚', 'error');
      return false;
    }
    if (!CasinoApp.spend(amount)) return false;

    CasinoAudio.chip();
    const key = `${cell.dataset.betType}:${cell.dataset.betVal}`;
    bets.set(key, (bets.get(key) || 0) + amount);
    betHistoryStack.push({ key, amount });
    renderBets();

    // Quick pop animation on cell
    cell.classList.remove('chip-landed');
    void cell.offsetWidth;
    cell.classList.add('chip-landed');
    return true;
  }

  // ==================== DRAG & DROP CHIPS (POINTER EVENTS) ====================
  let dragging = null; // { val, ghostEl, startX, startY, moved, hoveredCell }

  function clearDropHighlight() {
    if (dragging && dragging.hoveredCell) {
      dragging.hoveredCell.classList.remove('drop-target');
      dragging.hoveredCell = null;
    }
  }

  function findCellAtPoint(x, y) {
    const el = document.elementFromPoint(x, y);
    if (!el) return null;
    return el.closest('#rouletteFeltTable .r-cell');
  }

  function selectChipUI(val) {
    selectedChip = val;
    document.querySelectorAll('#chipRack .chip').forEach(c => {
      c.classList.toggle('active', Number(c.dataset.val) === val);
    });
  }

  // Switch between Standard (10–1K) and VIP (5K–100K) chip sets
  document.querySelectorAll('#chipSetTabs .chip-set-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const targetSet = btn.dataset.set;
      CasinoAudio.chip();
      document.querySelectorAll('#chipSetTabs .chip-set-btn').forEach(b => b.classList.toggle('active', b === btn));
      let firstVal = null;
      document.querySelectorAll('#chipRack .chip').forEach(c => {
        const show = c.dataset.set === targetSet;
        c.classList.toggle('hidden', !show);
        if (show && firstVal === null) firstVal = Number(c.dataset.val);
      });
      if (firstVal !== null) selectChipUI(firstVal);
    });
  });

  document.querySelectorAll('#chipRack .chip').forEach(ch => {
    ch.addEventListener('pointerdown', e => {
      if (spinning) return;
      e.preventDefault();
      const val = parseInt(ch.dataset.val, 10);
      selectChipUI(val);
      CasinoAudio.chip();

      const ghost = document.createElement('div');
      ghost.className = `drag-chip-ghost chip ${chipColorClass(val)}`;
      ghost.textContent = formatChipLabel(val);
      ghost.style.left = `${e.clientX}px`;
      ghost.style.top = `${e.clientY}px`;
      ghost.style.opacity = '0';
      document.body.appendChild(ghost);

      dragging = {
        val,
        ghostEl: ghost,
        startX: e.clientX,
        startY: e.clientY,
        moved: false,
        hoveredCell: null
      };
    });
  });

  window.addEventListener('pointermove', e => {
    if (!dragging) return;
    const dist = Math.hypot(e.clientX - dragging.startX, e.clientY - dragging.startY);
    if (!dragging.moved && dist > 6) {
      dragging.moved = true;
      dragging.ghostEl.style.opacity = '1';
    }
    if (!dragging.moved) return;

    dragging.ghostEl.style.left = `${e.clientX}px`;
    dragging.ghostEl.style.top = `${e.clientY}px`;

    const cell = findCellAtPoint(e.clientX, e.clientY);
    if (cell !== dragging.hoveredCell) {
      clearDropHighlight();
      if (cell) {
        cell.classList.add('drop-target');
        dragging.hoveredCell = cell;
      }
    }
  });

  window.addEventListener('pointerup', e => {
    if (!dragging) return;
    const d = dragging;
    dragging = null;
    if (d.hoveredCell) d.hoveredCell.classList.remove('drop-target');
    d.ghostEl.remove();

    if (d.moved) {
      const targetCell = findCellAtPoint(e.clientX, e.clientY);
      if (targetCell) {
        placeBetOnCell(targetCell, d.val);
      }
    }
  });

  window.addEventListener('pointercancel', () => {
    if (!dragging) return;
    if (dragging.hoveredCell) dragging.hoveredCell.classList.remove('drop-target');
    dragging.ghostEl.remove();
    dragging = null;
  });

  // Also support direct CLICK on any table cell (Event Delegation — 100% reliable!)
  feltTable.addEventListener('click', e => {
    const cell = e.target.closest('.r-cell');
    if (!cell || spinning) return;
    placeBetOnCell(cell, selectedChip);
  });

  // Right-click on cell removes & refunds its bet
  feltTable.addEventListener('contextmenu', e => {
    const cell = e.target.closest('.r-cell');
    if (!cell) return;
    e.preventDefault();
    if (spinning) return;
    const key = `${cell.dataset.betType}:${cell.dataset.betVal}`;
    const amt = bets.get(key) || 0;
    if (amt > 0) {
      bets.delete(key);
      betHistoryStack = betHistoryStack.filter(item => item.key !== key);
      CasinoApp.credit(amt, false);
      CasinoAudio.chip();
      renderBets();
    }
  });

  // ==================== CASINO DOCK ACTIONS ====================
  undoBtn.addEventListener('click', () => {
    if (spinning || betHistoryStack.length === 0) return;
    const last = betHistoryStack.pop();
    const cur = bets.get(last.key) || 0;
    const next = Math.max(0, cur - last.amount);
    if (next === 0) bets.delete(last.key);
    else bets.set(last.key, next);
    CasinoApp.credit(last.amount, false);
    CasinoAudio.chip();
    renderBets();
  });

  rebetBtn.addEventListener('click', () => {
    if (spinning) return;
    if (!lastRoundBets || lastRoundBets.size === 0) {
      CasinoApp.toast('Нет прошлой ставки для повтора!', 'error');
      return;
    }
    let need = 0;
    lastRoundBets.forEach(v => need += v);
    if (CasinoApp.getBalance() < need) {
      CasinoApp.toast('Недостаточно яиц для повтора ставки! 🥚', 'error');
      return;
    }
    if (!CasinoApp.spend(need)) return;
    lastRoundBets.forEach((v, k) => {
      bets.set(k, (bets.get(k) || 0) + v);
      betHistoryStack.push({ key: k, amount: v });
    });
    CasinoAudio.chip();
    renderBets();
  });

  clearBtn.addEventListener('click', () => {
    if (spinning) return;
    const refund = totalBetAmount();
    if (refund > 0) {
      bets.clear();
      betHistoryStack = [];
      CasinoApp.credit(refund, false);
      CasinoAudio.chip();
      renderBets();
    }
  });

  doubleBtn.addEventListener('click', () => {
    if (spinning) return;
    const need = totalBetAmount();
    if (need === 0) return;
    if (CasinoApp.getBalance() < need) {
      CasinoApp.toast('Недостаточно яиц для удвоения ставок! 🥚', 'error');
      return;
    }
    if (!CasinoApp.spend(need)) return;
    bets.forEach((v, k) => {
      bets.set(k, v * 2);
      betHistoryStack.push({ key: k, amount: v });
    });
    CasinoAudio.chip();
    renderBets();
  });

  // ==================== WHEEL RENDERING ====================
  function drawWheel(angle) {
    const w = canvas.width;
    const h = canvas.height;
    const cx = w / 2;
    const cy = h / 2;
    const outerR = w / 2 - 4;
    const slice = (Math.PI * 2) / WHEEL_ORDER.length;

    ctx.clearRect(0, 0, w, h);

    // Outer wooden/chocolate rim
    const woodGrad = ctx.createRadialGradient(cx, cy, outerR - 26, cx, cy, outerR);
    woodGrad.addColorStop(0, '#6e3b1e');
    woodGrad.addColorStop(0.55, '#4a2e1b');
    woodGrad.addColorStop(1, '#26140a');
    ctx.beginPath();
    ctx.arc(cx, cy, outerR, 0, Math.PI * 2);
    ctx.fillStyle = woodGrad;
    ctx.fill();

    // Golden rim
    ctx.beginPath();
    ctx.arc(cx, cy, outerR - 18, 0, Math.PI * 2);
    ctx.strokeStyle = '#ffd43b';
    ctx.lineWidth = 3;
    ctx.stroke();

    const pocketOuter = outerR - 22;
    const pocketInner = outerR - 76;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(angle);

    for (let i = 0; i < WHEEL_ORDER.length; i++) {
      const num = WHEEL_ORDER[i];
      const start = i * slice - slice / 2 - Math.PI / 2;
      const end = start + slice;
      const col = getColor(num);

      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, pocketOuter, start, end);
      ctx.closePath();
      ctx.fillStyle = col === 'green' ? '#16a34a' : col === 'red' ? '#dc2626' : '#18181b';
      ctx.fill();
      ctx.strokeStyle = '#ffd43b';
      ctx.lineWidth = 1.2;
      ctx.stroke();

      ctx.save();
      ctx.rotate(start + slice / 2);
      ctx.translate(pocketOuter - 17, 0);
      ctx.rotate(Math.PI / 2);
      ctx.fillStyle = '#fffdf6';
      ctx.font = 'bold 11px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(num), 0, 0);
      ctx.restore();
    }

    // Inner cone
    const coneGrad = ctx.createRadialGradient(0, 0, 10, 0, 0, pocketInner);
    coneGrad.addColorStop(0, '#ffe066');
    coneGrad.addColorStop(0.6, '#d97706');
    coneGrad.addColorStop(1, '#4a2e1b');
    ctx.beginPath();
    ctx.arc(0, 0, pocketInner, 0, Math.PI * 2);
    ctx.fillStyle = coneGrad;
    ctx.fill();
    ctx.strokeStyle = '#ffd43b';
    ctx.lineWidth = 3;
    ctx.stroke();

    // Turret cross
    ctx.strokeStyle = '#fff4cc';
    ctx.lineWidth = 4;
    for (let k = 0; k < 4; k++) {
      const a = (k * Math.PI) / 2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * 14, Math.sin(a) * 14);
      ctx.lineTo(Math.cos(a) * 44, Math.sin(a) * 44);
      ctx.stroke();
    }

    // Cute yolk hub
    const hubGrad = ctx.createRadialGradient(-4, -4, 3, 0, 0, 18);
    hubGrad.addColorStop(0, '#fff7cc');
    hubGrad.addColorStop(0.6, '#ffc312');
    hubGrad.addColorStop(1, '#b45309');
    ctx.beginPath();
    ctx.arc(0, 0, 17, 0, Math.PI * 2);
    ctx.fillStyle = hubGrad;
    ctx.fill();
    ctx.strokeStyle = '#4a2e1b';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.restore();
  }

  // ==================== BET EVALUATION ====================
  function evaluateBets(winNum) {
    let payout = 0;
    const col = getColor(winNum);
    bets.forEach((amt, key) => {
      const [type, val] = key.split(':');
      if (winNum===0 && type!=='number') payout += amt;
      else if (type === 'number' && parseInt(val, 10) === winNum) payout += amt * 37;
      else if (type === 'color' && val === col) payout += amt * 2;
      else if (type === 'even' && winNum !== 0 && winNum % 2 === 0) payout += amt * 2;
      else if (type === 'odd' && winNum % 2 === 1) payout += amt * 2;
      else if (type === 'low' && winNum >= 1 && winNum <= 18) payout += amt * 2;
      else if (type === 'high' && winNum >= 19 && winNum <= 36) payout += amt * 2;
      else if (type === 'dozen') {
        const d = parseInt(val, 10);
        if (d === 1 && winNum >= 1 && winNum <= 12) payout += amt * 3;
        if (d === 2 && winNum >= 13 && winNum <= 24) payout += amt * 3;
        if (d === 3 && winNum >= 25 && winNum <= 36) payout += amt * 3;
      } else if (type === 'column' && winNum !== 0) {
        const c = parseInt(val, 10); // 1 -> 1,4,7..; 2 -> 2,5,8..; 3 -> 3,6,9..
        const mod = winNum % 3 === 0 ? 3 : winNum % 3;
        if (mod === c) payout += amt * 3;
      }
    });
    return payout;
  }

  function setControlsDisabled(disabled) {
    spinBtn.disabled = disabled;
    clearBtn.disabled = disabled;
    doubleBtn.disabled = disabled;
    undoBtn.disabled = disabled;
    rebetBtn.disabled = disabled;
  }

  spinBtn.addEventListener('click', () => {
    if (spinning) return;
    const betTotal = totalBetAmount();
    if (betTotal === 0) {
      CasinoApp.toast('Перетащите хотя бы одну фишку на стол! 🎰', 'error');
      return;
    }

    lastRoundBets = new Map(bets);
    spinning = true;
    setControlsDisabled(true);

    let winningIndices = [];
    let bestPayout = 0;
    let bestIndices = [];
    let worstPayout = Infinity;
    let worstIndices = [];
    for (let i = 0; i < WHEEL_ORDER.length; i++) {
      const p = evaluateBets(WHEEL_ORDER[i]);
      if (p > 0) {
        winningIndices.push(i);
        if (p > bestPayout) {
          bestPayout = p;
          bestIndices = [i];
        } else if (p === bestPayout) {
          bestIndices.push(i);
        }
      }
      if (p < worstPayout) {
        worstPayout = p;
        worstIndices = [i];
      } else if (p === worstPayout) {
        worstIndices.push(i);
      }
    }
    const winChancePct = Math.max(2.7, (winningIndices.length / WHEEL_ORDER.length) * 100);

    let winIndex = Math.floor(Math.random() * WHEEL_ORDER.length);

    const winNum = WHEEL_ORDER[winIndex];
    const slice = (Math.PI * 2) / WHEEL_ORDER.length;

    const targetMod = ((-winIndex * slice) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2);
    const currentMod = ((wheelAngle % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
    let delta = targetMod - currentMod;
    if (delta < 0) delta += Math.PI * 2;
    const fullSpins = (5 + Math.floor(Math.random() * 3)) * Math.PI * 2;
    const startAngle = wheelAngle;
    const endAngle = startAngle + fullSpins + delta;

    const duration = document.documentElement.classList.contains('jlFast')?850:4000;
    const startTime = performance.now();
    let lastTickSlot = -1;

    function animate(now) {
      const t = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - t, 3.3);
      wheelAngle = startAngle + (endAngle - startAngle) * eased;
      drawWheel(wheelAngle);

      const slot = Math.floor(wheelAngle / slice);
      if (slot !== lastTickSlot) {
        lastTickSlot = slot;
        CasinoAudio.tick();
      }

      if (t < 1) {
        requestAnimationFrame(animate);
      } else {
        finishSpin(winNum, betTotal, winChancePct);
      }
    }

    requestAnimationFrame(animate);
  });

  function finishSpin(winNum, betTotal, winChancePct) {
    const col = getColor(winNum);
    const payout = evaluateBets(winNum);

    let numEl = resultBadge.querySelector('.res-num');
    const subEl = resultBadge.querySelector('.res-sub');
    if (!numEl) {
      numEl = document.createElement('span');
      resultBadge.prepend(numEl);
    }
    numEl.textContent = String(winNum);
    numEl.className = `res-num ${col}`;
    const colRu = col === 'green' ? 'Зеро' : col === 'red' ? 'Красное' : 'Чёрное';

    const emptyHint = historyEl.querySelector('.rh-empty');
    if (emptyHint) emptyHint.remove();
    const pill = document.createElement('span');
    pill.className = `rh-pill ${col}`;
    pill.textContent = String(winNum);
    historyEl.prepend(pill);
    while (historyEl.children.length > 14) historyEl.lastElementChild.remove();

    const winCell = feltTable.querySelector(`.r-cell[data-bet-type="number"][data-bet-val="${winNum}"]`);
    if (winCell) {
      winCell.classList.remove('winning-flash');
      void winCell.offsetWidth;
      winCell.classList.add('winning-flash');
    }

    if (lastWinEl) lastWinEl.textContent = CasinoApp.formatNum(payout);

    if (winNum===0 && payout===betTotal && !bets.has('number:0')) {
      CasinoApp.credit(payout, false);
      subEl.textContent = 'Зеро • возврат групповых ставок';
    } else if (payout > 0) {
      CasinoApp.credit(payout, true);
      CasinoApp.celebrateWin(winChancePct);
      subEl.textContent = `${colRu} • Выигрыш +${CasinoApp.formatNum(payout)}`;
      CasinoApp.toast(`Рулетка: выпало ${winNum} (${colRu})! Выигрыш +${CasinoApp.formatNum(payout)} яиц! 🥚`, 'win');
    } else {
      CasinoAudio.lose();
      subEl.textContent = `${colRu} • Ставка не сыграла`;
    }

    CasinoApp.recordGame('Рулетка', `выпало ${winNum} (${colRu})`, betTotal, payout);

    bets.clear();
    betHistoryStack = [];
    renderBets();
    spinning = false;
    CasinoApp.setGameActive('roulette', false);
    setControlsDisabled(false);
  }

  drawWheel(0);
})();
