// JELTA — Yolk & White ("Желток и Белок") 3D Coin Flip — Eggs (x1.98) or Unlimited NFTs (x2), Exact 99% RTP + 1% Bank
(() => {
  const MULT = 1.98;
  const coinWrap = document.getElementById('coinFlipWrap');
  const coin3D = document.getElementById('coinFlip3D');
  const statusEl = document.getElementById('coinStatus');
  const betInput = document.getElementById('coinBetInput');
  const eggsBlockEl = document.getElementById('coinEggsBlock');
  const nftBlockEl = document.getElementById('coinNftBlock');
  const nftPickerEl = document.getElementById('coinNftPicker');
  const toggleAllBtn = document.getElementById('coinToggleAllNftBtn');
  const yolkMultEl = document.getElementById('coinYolkMult');
  const whiteMultEl = document.getElementById('coinWhiteMult');
  const flipBtn = document.getElementById('coinFlipBtn');
  const historyEl = document.getElementById('coinHistory');

  if (!coin3D || !flipBtn) return;

  // Build a true 36-facet 3D cylinder rim with balanced studio metallic lighting
  if (!coin3D.querySelector('.coin-rim-seg')) {
    const SEGMENTS = 36;
    for (let i = 0; i < SEGMENTS; i++) {
      const deg = (i / SEGMENTS) * 360;
      const rad = (deg * Math.PI) / 180;
      // Balanced studio metal lighting: crisp top-left highlight (1.18), rich shadow (0.56), subtle bottom bounce
      const topLight = -Math.sin(rad);
      const sideLight = -Math.cos(rad);
      const bounce = Math.max(0, Math.sin(rad)) * 0.12;
      const light = Math.max(0.56, Math.min(1.2, 0.82 + 0.28 * topLight + 0.14 * sideLight + bounce));
      const seg = document.createElement('div');
      seg.className = 'coin-rim-seg';
      seg.style.transform = `rotateZ(${deg}deg) translateX(var(--coin-r, 72.5px)) rotateY(90deg)`;
      seg.style.filter = `brightness(${light.toFixed(2)})`;
      coin3D.appendChild(seg);
    }
  }

  let chosenSide = 'yolk'; // 'yolk' | 'white'
  let stakeMode = 'eggs';  // 'eggs' | 'nft'
  const selectedNftUids = new Set();
  let flipping = false;
  let currentRotY = 0;

  // Interactive horizontal drag-to-spin on the 3D coin
  let isDraggingCoin = false;
  let dragLastX = 0;
  let dragVelocity = 0;

  coinWrap.addEventListener('pointerdown', e => {
    if (flipping) return;
    isDraggingCoin = true;
    dragLastX = e.clientX;
    dragVelocity = 0;
    coinWrap.classList.add('dragging');
    coin3D.style.transition = 'none';
    if (coinWrap.setPointerCapture) {
      try { coinWrap.setPointerCapture(e.pointerId); } catch (_) {}
    }
  });

  window.addEventListener('pointermove', e => {
    if (!isDraggingCoin || flipping) return;
    const dx = e.clientX - dragLastX;
    dragLastX = e.clientX;
    dragVelocity = dx;
    currentRotY += dx * 1.25;
    coin3D.style.transform = `rotateY(${currentRotY}deg)`;
  });

  function endCoinDrag() {
    if (!isDraggingCoin) return;
    isDraggingCoin = false;
    coinWrap.classList.remove('dragging');
    coin3D.style.transition = 'transform 0.55s cubic-bezier(0.22, 1, 0.36, 1)';
    if (Math.abs(dragVelocity) > 2) {
      currentRotY += dragVelocity * 6;
      coin3D.style.transform = `rotateY(${currentRotY}deg)`;
      if (CasinoAudio.coinSpinTick) CasinoAudio.coinSpinTick();
    }
  }
  window.addEventListener('pointerup', endCoinDrag);
  window.addEventListener('pointercancel', endCoinDrag);

  function isLimitedNft(def) {
    return Boolean(def && (def.maxSupply || def.rarity === 'limited' || def.custom || def.crafted));
  }

  function getEligibleOwnedNfts() {
    const st = CasinoApp.getState();
    const list = Array.isArray(st.nfts) ? st.nfts : [];
    return list.filter(item => {
      const def = window.CasinoNFTs?.getNftDef?.(item.id);
      return def && !isLimitedNft(def);
    });
  }

  function updateModeLabels() {
    const lbl = stakeMode === 'nft' ? '×2 NFT' : `×${MULT}`;
    if (yolkMultEl) yolkMultEl.textContent = lbl;
    if (whiteMultEl) whiteMultEl.textContent = lbl;
    if (stakeMode === 'nft') {
      const n = selectedNftUids.size;
      flipBtn.textContent = n > 0 ? `ПОДБРОСИТЬ (${n} NFT → ${n * 2} NFT)` : 'ПОДБРОСИТЬ НА ×2 NFT';
    } else {
      flipBtn.textContent = 'ПОДБРОСИТЬ МОНЕТУ';
    }
  }

  function renderNftPicker() {
    if (!nftPickerEl || !window.CasinoNFTs) return;
    const st = CasinoApp.getState();
    const list = Array.isArray(st.nfts) ? st.nfts : [];
    const eligible = getEligibleOwnedNfts();
    const eligibleSet = new Set(eligible.map(x => x.uid));
    for (const uid of [...selectedNftUids]) {
      if (!eligibleSet.has(uid)) selectedNftUids.delete(uid);
    }

    nftPickerEl.innerHTML = '';
    if (list.length === 0) {
      nftPickerEl.innerHTML = '<div class="subtle-hint" style="grid-column:1/-1;margin:4px 0">У вас нет NFT яиц — купите их в магазине NFT</div>';
    } else {
      list.forEach(item => {
        const def = window.CasinoNFTs.getNftDef(item.id);
        if (!def) return;
        const locked = isLimitedNft(def);
        const isSel = !locked && selectedNftUids.has(item.uid);
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `nft-pick-item${isSel ? ' active' : ''}${locked ? ' nft-locked' : ''}`;
        btn.innerHTML = `${window.CasinoNFTs.renderNftSVG(def, 34)}<span>${def.name}</span><small>${locked ? '❄️ НГ нельзя' : `#${item.serial || '—'} • ${CasinoApp.formatNum(def.price)}`}</small>`;
        btn.addEventListener('click', () => {
          if (flipping) return;
          if (locked) {
            CasinoAudio.lose();
            CasinoApp.toast('❄️ Новогодние лимитки нельзя ставить в «Желток и Белок»!', 'error');
            statusEl.className = 'slot-status lose';
            statusEl.textContent = '❄️ НОВОГОДНИЕ ЛИМИТКИ НЕЛЬЗЯ СТАВИТЬ В МОНЕТКЕ!';
            return;
          }
          CasinoAudio.chip();
          if (isSel) selectedNftUids.delete(item.uid);
          else selectedNftUids.add(item.uid);
          renderNftPicker();
        });
        nftPickerEl.appendChild(btn);
      });
    }

    if (toggleAllBtn) {
      const allSel = eligible.length > 0 && selectedNftUids.size === eligible.length;
      toggleAllBtn.textContent = allSel ? 'Снять все' : 'Выбрать все';
    }
    updateModeLabels();
  }

  toggleAllBtn?.addEventListener('click', () => {
    if (flipping) return;
    const eligible = getEligibleOwnedNfts();
    if (eligible.length === 0) {
      CasinoAudio.lose();
      const hasAny = (CasinoApp.getState().nfts || []).length > 0;
      CasinoApp.toast(hasAny ? '❄️ Новогодние лимитки нельзя ставить в «Желток и Белок»!' : 'У вас нет NFT яиц для ставки!', 'error');
      return;
    }
    CasinoAudio.chip();
    if (selectedNftUids.size === eligible.length) {
      selectedNftUids.clear();
    } else {
      eligible.forEach(x => selectedNftUids.add(x.uid));
    }
    renderNftPicker();
  });

  document.querySelectorAll('#coinStakeTabs .subtab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      if (flipping) return;
      CasinoAudio.chip();
      stakeMode = btn.dataset.fmode === 'nft' ? 'nft' : 'eggs';
      document.querySelectorAll('#coinStakeTabs .subtab-btn').forEach(b => b.classList.toggle('active', b === btn));
      eggsBlockEl?.classList.toggle('hidden', stakeMode !== 'eggs');
      nftBlockEl?.classList.toggle('hidden', stakeMode !== 'nft');
      if (stakeMode === 'nft') renderNftPicker();
      updateModeLabels();
    });
  });

  document.querySelectorAll('#coinSidePicker .coin-pick-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      if (flipping) return;
      CasinoAudio.chip();
      chosenSide = btn.dataset.side === 'white' ? 'white' : 'yolk';
      document.querySelectorAll('#coinSidePicker .coin-pick-btn').forEach(b => b.classList.toggle('active', b === btn));
    });
  });

  document.querySelectorAll('[data-coin-bet]').forEach(btn => {
    btn.addEventListener('click', () => {
      if (flipping) return;
      CasinoAudio.chip();
      const bal = CasinoApp.getBalance();
      let v = Math.floor(Number(betInput.value) || 0);
      const act = btn.dataset.coinBet;
      if (act === 'half') v = Math.max(1, Math.floor(v / 2));
      else if (act === 'double') v = bal > 0 ? Math.min(bal, Math.max(1, v * 2)) : Math.max(1, v * 2);
      else if (act === 'max') v = Math.max(1, bal);
      betInput.value = String(v);
    });
  });

  flipBtn.addEventListener('click', () => {
    if (flipping) return;

    let stakedNfts = [];
    let bet = 0;

    if (stakeMode === 'nft') {
      const st = CasinoApp.getState();
      const picked = (st.nfts || []).filter(x => selectedNftUids.has(x.uid));
      if (picked.length === 0) {
        CasinoApp.toast('Выберите хотя бы одно NFT-яйцо для ставки!', 'error');
        return;
      }
      for (const item of picked) {
        const def = window.CasinoNFTs ? window.CasinoNFTs.getNftDef(item.id) : null;
        if (!def) continue;
        if (isLimitedNft(def)) {
          CasinoAudio.lose();
          CasinoApp.toast('❄️ Новогодние лимитки нельзя ставить в «Желток и Белок»!', 'error');
          statusEl.className = 'slot-status lose';
          statusEl.textContent = '❄️ НОВОГОДНИЕ ЛИМИТКИ НЕЛЬЗЯ СТАВИТЬ В МОНЕТКЕ!';
          return;
        }
        stakedNfts.push({ uid: item.uid, backdropId: item.backdropId || null, id: item.id, serial: Number(item.serial) || 0, name: def.name, price: def.price });
        bet += def.price;
      }
      if (stakedNfts.length === 0) return;
      const removeSet = new Set(stakedNfts.map(x => x.uid));
      st.nfts = st.nfts.filter(x => !removeSet.has(x.uid));
      st.profile.pinnedNfts = (st.profile.pinnedNfts || []).filter(u => !removeSet.has(u));
      selectedNftUids.clear();
      CasinoApp.addBankCommission(bet);
      CasinoApp.saveState();
      if (window.CasinoCloud && window.CasinoCloud.syncNow) window.CasinoCloud.syncNow();
      if (window.CasinoNFTs && window.CasinoNFTs.refreshAll) window.CasinoNFTs.refreshAll();
    } else {
      bet = Math.floor(Number(betInput.value) || 0);
      if (bet <= 0) {
        CasinoApp.toast('Введите корректную ставку!', 'error');
        return;
      }
      if (!CasinoApp.spend(bet)) {
        CasinoApp.toast('Недостаточно золотых яиц!', 'error');
        return;
      }
      CasinoApp.addBankCommission(bet);
    }

    flipping = true;
    flipBtn.disabled = true;
    CasinoApp.setGameActive('coinflip', true);
    statusEl.className = 'slot-status';
    statusEl.textContent = 'МОНЕТА В ВОЗДУХЕ…';
    CasinoAudio.coinToss();

    const isNftRound = stakedNfts.length > 0;
    let isWin = false;
    let resultSide = 'yolk';
    if (isNftRound) {
      // Exact 99% RTP for x2 NFT payout (0.495 * 2 = 0.99)
      isWin = Math.random() < 0.495;
      resultSide = isWin ? chosenSide : (chosenSide === 'yolk' ? 'white' : 'yolk');
    } else {
      resultSide = Math.random() < 0.5 ? 'yolk' : 'white';
      isWin = resultSide === chosenSide;
    }

    const targetMod = resultSide === 'yolk' ? 0 : 180;
    const baseTurns = Math.floor(currentRotY / 360) * 360 + 360 * 6;
    currentRotY = baseTurns + targetMod;

    coinWrap.classList.remove('tossing', 'dragging');
    void coinWrap.offsetWidth;
    coin3D.style.transition = '';
    coinWrap.classList.add('tossing');
    coin3D.style.transform = `rotateY(${currentRotY}deg)`;

    setTimeout(() => {
      CasinoAudio.tick();
      const sideRu = resultSide === 'yolk' ? 'Желток' : 'Белок';

      const pill = document.createElement('span');
      pill.className = `uh-pill ${isWin ? 'win' : 'lose'}`;
      pill.textContent = resultSide === 'yolk' ? '🟡 Желток' : '⚪ Белок';
      historyEl?.prepend(pill);
      while (historyEl && historyEl.children.length > 10) historyEl.lastElementChild.remove();

      if (isNftRound) {
        const count = stakedNfts.length;
        const payoutVal = isWin ? bet * 2 : 0;
        const label = count === 1 ? stakedNfts[0].name : `${count} NFT`;
        if (isWin) {
          const st = CasinoApp.getState();
          const createInst = (window.CasinoNFTs && window.CasinoNFTs.createNftInstance)
            ? window.CasinoNFTs.createNftInstance
            : (id, ser) => ({ uid: `${id}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`, id, serial: ser || (1 + Math.floor(Math.random() * 10000)) });
          stakedNfts.forEach(item => {
            st.nfts.push(createInst(item.id, item.serial, item.backdropId));
            st.nfts.push(createInst(item.id));
          });
          CasinoApp.saveState();
          if (window.CasinoCloud && window.CasinoCloud.syncNow) window.CasinoCloud.syncNow();
          if (window.CasinoNFTs && window.CasinoNFTs.refreshAll) window.CasinoNFTs.refreshAll();
          CasinoApp.celebrateWin(49.5);
          statusEl.className = 'slot-status win';
          statusEl.textContent = `ВЫПАЛ ${sideRu.toUpperCase()}! ПОЛУЧЕНО ${count * 2} NFT (×2)!`;
          CasinoApp.toast(`Желток и Белок: выиграно ${count * 2} NFT (×2)!`, 'win');
        } else {
          CasinoAudio.lose();
          statusEl.className = 'slot-status lose';
          statusEl.textContent = `ВЫПАЛ ${sideRu.toUpperCase()} — ${label} сгорело!`;
        }
        CasinoApp.recordGame('Желток и Белок (NFT)', `${label} • ${sideRu} (${isWin ? '×2 NFT' : 'мимо'})`, bet, payoutVal);
        renderNftPicker();
      } else {
        const payout = isWin ? Math.floor(bet * MULT) : 0;
        if (isWin) {
          CasinoApp.credit(payout, true);
          CasinoApp.celebrateWin(50);
          statusEl.className = 'slot-status win';
          statusEl.textContent = `ВЫПАЛ ${sideRu.toUpperCase()}! +${CasinoApp.formatNum(payout)} 🥚`;
          CasinoApp.toast(`Желток и Белок: выпал ${sideRu}! +${CasinoApp.formatNum(payout)} 🥚`, 'win');
        } else {
          CasinoAudio.lose();
          statusEl.className = 'slot-status lose';
          statusEl.textContent = `ВЫПАЛ ${sideRu.toUpperCase()} — МИМО!`;
        }
        CasinoApp.recordGame('Желток и Белок', `${sideRu} (${isWin ? '×1.98' : 'мимо'})`, bet, payout);
      }

      flipping = false;
      CasinoApp.setGameActive('coinflip', false);
      flipBtn.disabled = false;
    }, 1220);
  });

  window.CasinoCoinFlip = { refresh: renderNftPicker };
  renderNftPicker();
  updateModeLabels();
})();
