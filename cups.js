// JELTA — Shell Game ("Напёрстки") Casino Game — 3 Cracked Eggshells, Eggs (x2.97) or Unlimited NFTs (x3), Exact 99% RTP + 1% Bank
(() => {
  const MULT = 2.97; // 1/3 * 2.97 = 0.99 (99% RTP + 1% Bank commission)
  const stageEl = document.getElementById('cupsStage');
  const betInput = document.getElementById('cupsBetInput');
  const eggsBlockEl = document.getElementById('cupsEggsBlock');
  const nftBlockEl = document.getElementById('cupsNftBlock');
  const nftPickerEl = document.getElementById('cupsNftPicker');
  const toggleAllBtn = document.getElementById('cupsToggleAllNftBtn');
  const playBtn = document.getElementById('cupsPlayBtn');
  const statusEl = document.getElementById('cupsStatus');
  const historyEl = document.getElementById('cupsHistory');

  if (!stageEl || !playBtn) return;

  const slots = Array.from(stageEl.querySelectorAll('.cup-slot'));
  let phase = 'idle'; // 'idle' | 'shuffling' | 'picking'
  let stakeMode = 'eggs'; // 'eggs' | 'nft'
  const selectedNftUids = new Set();
  let currentBet = 0;
  let stakedNfts = []; // array of { id, serial, name, price }

  const sleep = ms => new Promise(res => setTimeout(res, ms));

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

  function updatePlayBtnLabel() {
    if (stakeMode === 'nft') {
      const n = selectedNftUids.size;
      playBtn.textContent = n > 0 ? `ИГРАТЬ (${n} NFT → ${n * 3} NFT)` : 'ИГРАТЬ НА ×3 NFT';
    } else {
      playBtn.textContent = `ИГРАТЬ (×${MULT})`;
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
          if (phase !== 'idle') return;
          if (locked) {
            CasinoAudio.lose();
            CasinoApp.toast('❄️ Новогодние лимитки нельзя ставить в Напёрстках!', 'error');
            setStatus('❄️ НОВОГОДНИЕ ЛИМИТКИ НЕЛЬЗЯ СТАВИТЬ В НАПЁРСТКАХ!', 'lose');
            return;
          }
          CasinoAudio.cupLift();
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
    updatePlayBtnLabel();
  }

  toggleAllBtn?.addEventListener('click', () => {
    if (phase !== 'idle') return;
    const eligible = getEligibleOwnedNfts();
    if (eligible.length === 0) {
      CasinoAudio.lose();
      const hasAny = (CasinoApp.getState().nfts || []).length > 0;
      CasinoApp.toast(hasAny ? '❄️ Новогодние лимитки нельзя ставить в Напёрстках!' : 'У вас нет NFT яиц для ставки!', 'error');
      return;
    }
    CasinoAudio.cupLift();
    if (selectedNftUids.size === eligible.length) {
      selectedNftUids.clear();
    } else {
      eligible.forEach(x => selectedNftUids.add(x.uid));
    }
    renderNftPicker();
  });

  document.querySelectorAll('#cupsStakeTabs .subtab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      if (phase !== 'idle') return;
      CasinoAudio.cupLift();
      stakeMode = btn.dataset.cmode === 'nft' ? 'nft' : 'eggs';
      document.querySelectorAll('#cupsStakeTabs .subtab-btn').forEach(b => b.classList.toggle('active', b === btn));
      eggsBlockEl?.classList.toggle('hidden', stakeMode !== 'eggs');
      nftBlockEl?.classList.toggle('hidden', stakeMode !== 'nft');
      if (stakeMode === 'nft') renderNftPicker();
      updatePlayBtnLabel();
    });
  });

  // Quick bet buttons
  document.querySelectorAll('[data-cups-bet]').forEach(btn => {
    btn.addEventListener('click', () => {
      if (phase !== 'idle') return;
      CasinoAudio.cupLift();
      const bal = CasinoApp.getBalance();
      let v = Math.floor(Number(betInput.value) || 0);
      const act = btn.dataset.cupsBet;
      if (act === 'half') v = Math.max(1, Math.floor(v / 2));
      else if (act === 'double') v = bal > 0 ? Math.min(bal, Math.max(1, v * 2)) : Math.max(1, v * 2);
      else if (act === 'max') v = Math.max(1, bal);
      betInput.value = String(v);
    });
  });

  function setStatus(text, cls = '') {
    if (!statusEl) return;
    statusEl.textContent = text;
    statusEl.className = `slot-status${cls ? ' ' + cls : ''}`;
  }

  function resetCupsVisual() {
    slots.forEach(s => {
      s.classList.remove('lifted', 'pickable', 'winner', 'loser');
      s.style.transform = '';
      s.querySelector('.cup-yolk')?.classList.add('hidden');
    });
  }

  async function animateShuffle() {
    const order = [0, 1, 2];
    const colW = (slots[1].offsetLeft - slots[0].offsetLeft) || (stageEl.clientWidth / 3);
    for (let step = 0; step < 6; step++) {
      const a = Math.floor(Math.random() * 3);
      let b = (a + 1 + Math.floor(Math.random() * 2)) % 3;
      [order[a], order[b]] = [order[b], order[a]];
      slots.forEach((slotEl, origIdx) => {
        const pos = order.indexOf(origIdx);
        const dx = (pos - origIdx) * colW;
        slotEl.style.transform = `translateX(${dx}px)`;
      });
      CasinoAudio.cupShuffle();
      await sleep(165);
    }
    slots.forEach(s => { s.style.transform = ''; });
    await sleep(140);
  }

  playBtn.addEventListener('click', async () => {
    if (phase !== 'idle') return;
    stakedNfts = [];

    if (stakeMode === 'nft') {
      const st = CasinoApp.getState();
      const picked = (st.nfts || []).filter(x => selectedNftUids.has(x.uid));
      if (picked.length === 0) {
        CasinoApp.toast('Выберите хотя бы одно NFT-яйцо для ставки!', 'error');
        return;
      }
      let totalVal = 0;
      for (const item of picked) {
        const def = window.CasinoNFTs ? window.CasinoNFTs.getNftDef(item.id) : null;
        if (!def) continue;
        if (isLimitedNft(def)) {
          CasinoAudio.lose();
          CasinoApp.toast('❄️ Новогодние лимитки нельзя ставить в Напёрстках!', 'error');
          setStatus('❄️ НОВОГОДНИЕ ЛИМИТКИ НЕЛЬЗЯ СТАВИТЬ В НАПЁРСТКАХ!', 'lose');
          return;
        }
        stakedNfts.push({ uid: item.uid, backdropId: item.backdropId || null, id: item.id, serial: Number(item.serial) || 0, name: def.name, price: def.price });
        totalVal += def.price;
      }
      if (stakedNfts.length === 0) return;
      const removeSet = new Set(stakedNfts.map(x => x.uid));
      st.nfts = st.nfts.filter(x => !removeSet.has(x.uid));
      st.profile.pinnedNfts = (st.profile.pinnedNfts || []).filter(u => !removeSet.has(u));
      selectedNftUids.clear();
      currentBet = totalVal;
      CasinoApp.addBankCommission(totalVal);
      CasinoApp.saveState();
      if (window.CasinoCloud && window.CasinoCloud.syncNow) window.CasinoCloud.syncNow();
      if (window.CasinoNFTs && window.CasinoNFTs.refreshAll) window.CasinoNFTs.refreshAll();
    } else {
      const bet = Math.floor(Number(betInput.value) || 0);
      if (bet <= 0) {
        CasinoApp.toast('Введите корректную ставку!', 'error');
        return;
      }
      if (!CasinoApp.spend(bet)) {
        CasinoApp.toast('Недостаточно золотых яиц!', 'error');
        return;
      }
      CasinoApp.addBankCommission(bet);
      currentBet = bet;
    }

    phase = 'shuffling';
    playBtn.disabled = true;
    CasinoApp.setGameActive('cups', true);
    resetCupsVisual();

    slots[1].querySelector('.cup-yolk')?.classList.remove('hidden');
    slots[1].classList.add('lifted');
    setStatus('СЛЕДИТЕ ЗА ЗОЛОТЫМ ЯЙЦОМ…');
    CasinoAudio.cupLift();
    await sleep(460);

    slots[1].classList.remove('lifted');
    await sleep(190);
    slots[1].querySelector('.cup-yolk')?.classList.add('hidden');

    setStatus('ПЕРЕМЕШИВАЕМ СКОРЛУПКИ…');
    await animateShuffle();

    phase = 'picking';
    slots.forEach(s => s.classList.add('pickable'));
    setStatus('ВЫБЕРИТЕ 1 ИЗ 3 СКОРЛУПОК!');
  });

  slots.forEach((slotEl, idx) => {
    slotEl.addEventListener('click', () => {
      if (phase !== 'picking') return;
      phase = 'idle';
      slots.forEach(s => s.classList.remove('pickable'));

      const isNftRound = stakedNfts.length > 0;
      let isWin = false;
      let winIdx = 0;
      if (isNftRound) {
        // Exact 99% RTP for x3 NFT payout (0.33 * 3 = 0.99)
        isWin = Math.random() < 0.33;
        if (isWin) {
          winIdx = idx;
        } else {
          const others = [0, 1, 2].filter(i => i !== idx);
          winIdx = others[Math.floor(Math.random() * others.length)];
        }
      } else {
        // Exact 99% RTP for x2.97 Eggs payout (1/3 * 2.97 = 0.99)
        winIdx = Math.floor(Math.random() * 3);
        isWin = idx === winIdx;
      }

      slots.forEach((s, i) => {
        s.classList.add('lifted');
        if (i === winIdx) {
          s.querySelector('.cup-yolk')?.classList.remove('hidden');
          s.classList.add('winner');
        }
      });

      const pill = document.createElement('span');
      pill.className = `uh-pill ${isWin ? 'win' : 'lose'}`;

      if (isNftRound) {
        const count = stakedNfts.length;
        const payoutVal = isWin ? currentBet * 3 : 0;
        const label = count === 1 ? stakedNfts[0].name : `${count} NFT`;
        pill.textContent = isWin ? `×3 (${count * 3} NFT)` : 'Мимо';
        historyEl?.prepend(pill);
        while (historyEl && historyEl.children.length > 10) historyEl.lastElementChild.remove();

        if (isWin) {
          const st = CasinoApp.getState();
          const createInst = (window.CasinoNFTs && window.CasinoNFTs.createNftInstance)
            ? window.CasinoNFTs.createNftInstance
            : (id, ser) => ({ uid: `${id}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`, id, serial: ser || (1 + Math.floor(Math.random() * 10000)) });
          stakedNfts.forEach(item => {
            st.nfts.push(createInst(item.id, item.serial, item.backdropId));
            st.nfts.push(createInst(item.id));
            st.nfts.push(createInst(item.id));
          });
          CasinoApp.saveState();
          if (window.CasinoCloud && window.CasinoCloud.syncNow) window.CasinoCloud.syncNow();
          if (window.CasinoNFTs && window.CasinoNFTs.refreshAll) window.CasinoNFTs.refreshAll();
          CasinoApp.celebrateWin(33);
          setStatus(`УГАДАЛИ! ПОЛУЧЕНО ${count * 3} NFT (×3)!`, 'win');
          CasinoApp.toast(`Напёрстки: выиграно ${count * 3} NFT (×3)!`, 'win');
        } else {
          slotEl.classList.add('loser');
          CasinoAudio.lose();
          setStatus(`МИМО! ${label} сгорело (было под #${winIdx + 1})`, 'lose');
        }
        CasinoApp.recordGame('Напёрстки (NFT)', `${label} (${isWin ? '×3 NFT' : 'мимо'})`, currentBet, payoutVal);
        stakedNfts = [];
        renderNftPicker();
      } else {
        const payout = isWin ? Math.floor(currentBet * MULT) : 0;
        pill.textContent = isWin ? `×${MULT}` : 'Мимо';
        historyEl?.prepend(pill);
        while (historyEl && historyEl.children.length > 10) historyEl.lastElementChild.remove();

        if (isWin) {
          CasinoApp.credit(payout, true);
          CasinoApp.celebrateWin(33.3);
          setStatus(`УГАДАЛИ! +${CasinoApp.formatNum(payout)} 🥚 (×${MULT})`, 'win');
          CasinoApp.toast(`Напёрстки: победа +${CasinoApp.formatNum(payout)} 🥚!`, 'win');
        } else {
          slotEl.classList.add('loser');
          CasinoAudio.lose();
          setStatus(`МИМО! Золотое яйцо было под #${winIdx + 1}`, 'lose');
        }
        CasinoApp.recordGame('Напёрстки', isWin ? `×${MULT} (угадал)` : 'мимо', currentBet, payout);
      }

      CasinoApp.setGameActive('cups', false);
      playBtn.disabled = false;
    });
  });

  window.CasinoCups = { refresh: renderNftPicker };
  renderNftPicker();
  updatePlayBtnLabel();
})();
