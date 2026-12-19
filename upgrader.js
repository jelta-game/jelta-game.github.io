// Unified Upgrader — Stake Eggs, NFT, or Both -> Win Eggs or NFT (99% RTP, Fair Play)
(() => {
  const HOUSE_EDGE = 0.99;
  const RADIUS = 118;
  const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

  const arcEl = document.getElementById('upgraderArc');
  const needleEl = document.getElementById('upgraderNeedle');
  const chanceBigEl = document.getElementById('upgraderChanceDisplay');
  const multTagEl = document.getElementById('upgraderMultDisplay');
  const statusEl = document.getElementById('upgraderStatus');
  const historyEl = document.getElementById('upgraderHistory');

  const betInput = document.getElementById('upgraderBetInput');
  const upgOwnedList = document.getElementById('upgOwnedList');
  const upgTotalStakeEl = document.getElementById('upgTotalStakeVal');
  const upgBuyNftBtn = document.getElementById('upgBuyNftBtn');
  const upgToggleAllBtn = document.getElementById('upgToggleAllNftBtn');

  const prizeCoinsBlock = document.getElementById('upgPrizeCoinsBlock');
  const prizeNftBlock = document.getElementById('upgPrizeNftBlock');
  const upgTargetList = document.getElementById('upgTargetList');

  const chanceSlider = document.getElementById('upgraderChanceSlider');
  const chanceInput = document.getElementById('upgraderChanceInput');
  const multBoxEl = document.getElementById('upgraderMultBox');
  const winBoxEl = document.getElementById('upgraderWinBox');
  const flipBtn = document.getElementById('upgraderFlipBtn');
  const spinBtn = document.getElementById('upgraderSpinBtn');

  if (!arcEl || !spinBtn) return;

  let prizeType = 'coins'; // 'coins' | 'nft'
  let chance = 50;
  let flipped = false;
  let spinning = false;
  let currentNeedleDeg = 0;

  const selectedSourceUids = new Set(); // unlimited NFTs staked
  let selectedTargetId = null;          // target NFT when prizeType === 'nft'

  function clearStatusText() {
    if (!statusEl || spinning) return;
    statusEl.className = 'upgrader-status';
    statusEl.textContent = 'ОЖИДАНИЕ';
  }

  function clampChance(v) {
    const n = Math.round((Number(v) || 0.01) * 100) / 100;
    return Math.min(99.9, Math.max(0.01, n));
  }

  function formatChance(ch) {
    if (Number.isInteger(ch)) return `${ch}%`;
    return `${parseFloat(ch.toFixed(2))}%`;
  }

  function getMultiplier(ch) {
    const fairMult = 100 / ch;
    if (ch <= 98) return HOUSE_EDGE * fairMult;
    // For 98.01%..99.9%: keep tiny real profit (>1.00x) while staying strictly <100% EV (no infinite farm)
    return 1 + (fairMult - 1) * 0.85;
  }

  function formatMult(m) {
    if (m < 1.1) return `×${m.toFixed(4)}`;
    if (m < 2) return `×${m.toFixed(3)}`;
    return `×${m.toFixed(2)}`;
  }

  function isLimitedNft(def) {
    return Boolean(def && (def.maxSupply || def.rarity === 'limited' || def.custom || def.crafted));
  }

  function getEligibleOwnedNfts() {
    const st = CasinoApp.getState();
    return (st.nfts || []).filter(x => {
      const d = window.CasinoNFTs ? window.CasinoNFTs.getNftDef(x.id) : null;
      return d && !isLimitedNft(d);
    });
  }

  function getStakeInfo() {
    const st = CasinoApp.getState();
    const coinBet = Math.max(0, Math.floor(Number(betInput?.value) || 0));
    const srcItems = st.nfts.filter(x => {
      if (!selectedSourceUids.has(x.uid)) return false;
      const d = window.CasinoNFTs ? window.CasinoNFTs.getNftDef(x.id) : null;
      return d && !isLimitedNft(d);
    });
    let nftVal = 0;
    const srcDefs = [];
    srcItems.forEach(item => {
      const d = window.CasinoNFTs ? window.CasinoNFTs.getNftDef(item.id) : null;
      if (d) { nftVal += d.price; srcDefs.push(d); }
    });
    const totalStake = coinBet + nftVal;
    return { coinBet, srcItems, srcDefs, nftVal, totalStake };
  }

  function getNftTargetInfo(totalStake) {
    if (!window.CasinoNFTs || totalStake <= 0) return null;
    const tgtDef = window.CasinoNFTs.getNftDef(selectedTargetId);
    if (!tgtDef || tgtDef.maxSupply || tgtDef.rarity === 'limited' || tgtDef.custom || tgtDef.crafted || tgtDef.upgradedBronze || tgtDef.upgradedAmethyst || tgtDef.price <= totalStake) return null;
    if (window.CasinoNFTs.getRemainingSupply && window.CasinoNFTs.getRemainingSupply(tgtDef.id) <= 0) return null;
    const rawChance = (totalStake / tgtDef.price) * HOUSE_EDGE * 100;
    const nftChance = Math.min(95, Math.max(0.01, Math.round(rawChance * 100) / 100));
    const nftMult = +(tgtDef.price / totalStake).toFixed(2);
    return { tgtDef, nftChance, nftMult };
  }

  function renderDial(displayChance, displayMult) {
    chanceBigEl.textContent = displayChance > 0 ? formatChance(displayChance) : '—';
    multTagEl.textContent = displayMult > 0 ? formatMult(displayMult) : '—';

    const rawArcLen = (Math.max(0, displayChance) / 100) * CIRCUMFERENCE;
    const visArcLen = displayChance > 0 ? Math.max(2.5, Math.min(CIRCUMFERENCE - 1.5, rawArcLen)) : 0;
    arcEl.setAttribute('stroke-dasharray', `${visArcLen.toFixed(2)} ${CIRCUMFERENCE.toFixed(2)}`);
    if (!flipped) {
      arcEl.setAttribute('stroke-dashoffset', '0');
    } else {
      arcEl.setAttribute('stroke-dashoffset', `${-(CIRCUMFERENCE - visArcLen).toFixed(2)}`);
    }
  }

  function renderTargetList(totalStake) {
    if (!upgTargetList || !window.CasinoNFTs) return;
    const nonLimited = window.CasinoNFTs.catalog.filter(n =>
      !n.maxSupply && n.rarity !== 'limited' && !n.custom && !n.crafted && !n.upgradedBronze && !n.upgradedAmethyst
      && (!window.CasinoNFTs.getRemainingSupply || window.CasinoNFTs.getRemainingSupply(n.id) > 0)
    );
    const targets = totalStake > 0
      ? nonLimited.filter(n => n.price > totalStake)
      : nonLimited;

    if (!targets.some(t => t.id === selectedTargetId)) {
      selectedTargetId = targets.length > 0 ? targets[0].id : null;
    }

    upgTargetList.innerHTML = '';
    if (totalStake <= 0) {
      upgTargetList.innerHTML = '<div class="subtle-hint" style="grid-column:1/-1;margin:6px 0">Укажите ставку яйцами и/или выберите NFT выше</div>';
      return;
    }
    if (targets.length === 0) {
      upgTargetList.innerHTML = '<div class="subtle-hint" style="grid-column:1/-1;margin:6px 0">Ваша ставка выше всех NFT — уменьшите ставку или выберите приз «Золотые яйца»</div>';
      return;
    }

    targets.forEach(def => {
      const ch = Math.min(95, Math.max(0.01, Math.round((totalStake / def.price) * HOUSE_EDGE * 10000) / 100));
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `nft-pick-item ${def.id === selectedTargetId ? 'active' : ''}`;
      btn.innerHTML = `${window.CasinoNFTs.renderNftSVG(def, 34)}<span>${def.name}</span><small>${CasinoApp.formatNum(def.price)} • ${formatChance(ch)}</small>`;
      btn.addEventListener('click', () => {
        if (spinning) return;
        CasinoAudio.chip();
        clearStatusText();
        selectedTargetId = def.id;
        updateUI(false);
      });
      upgTargetList.appendChild(btn);
    });
  }

  function renderOwnedPicker() {
    if (spinning || !upgOwnedList || !window.CasinoNFTs) return;
    const st = CasinoApp.getState();
    const eligible = getEligibleOwnedNfts();
    const eligibleSet = new Set(eligible.map(x => x.uid));
    for (const uid of [...selectedSourceUids]) {
      if (!eligibleSet.has(uid)) selectedSourceUids.delete(uid);
    }

    upgOwnedList.innerHTML = '';
    if (st.nfts.length === 0) {
      upgOwnedList.innerHTML = '<div class="subtle-hint" style="grid-column:1/-1;margin:4px 0">Нет NFT яиц — нажмите «Купить NFT» или ставьте золотые яйца</div>';
      return;
    }

    st.nfts.forEach(item => {
      const def = window.CasinoNFTs.getNftDef(item.id);
      if (!def) return;
      const locked = isLimitedNft(def);
      const isSel = !locked && selectedSourceUids.has(item.uid);
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `nft-pick-item${isSel ? ' active' : ''}${locked ? ' nft-locked' : ''}`;
      btn.innerHTML = `${window.CasinoNFTs.renderNftSVG(def, 34)}<span>${def.name}</span><small>${locked ? '❄️ Лимитку нельзя' : `#${item.serial || '—'} • ${CasinoApp.formatNum(def.price)}`}</small>`;
      btn.addEventListener('click', () => {
        if (spinning) return;
        if (locked) {
          CasinoAudio.lose();
          CasinoApp.toast('❄️ Лимитные NFT-яйца нельзя ставить в играх казино!', 'error');
          return;
        }
        CasinoAudio.chip();
        clearStatusText();
        if (isSel) selectedSourceUids.delete(item.uid);
        else selectedSourceUids.add(item.uid);
        renderOwnedPicker();
        updateUI(false);
      });
      upgOwnedList.appendChild(btn);
    });
    if (upgToggleAllBtn) {
      const allSel = eligible.length > 0 && selectedSourceUids.size === eligible.length;
      upgToggleAllBtn.textContent = allSel ? 'Снять все' : 'Выбрать все';
    }
  }

  function updateUI(syncInput = true) {
    if (spinning) return;
    const { totalStake } = getStakeInfo();
    if (upgTotalStakeEl) upgTotalStakeEl.textContent = CasinoApp.formatNum(totalStake);

    if (prizeType === 'coins') {
      const mult = getMultiplier(chance);
      const potentialWin = Math.floor(totalStake * mult);
      if (syncInput && chanceInput) chanceInput.value = String(chance);
      chanceSlider.value = String(Math.round(chance * 100));
      multBoxEl.textContent = formatMult(mult);
      winBoxEl.textContent = CasinoApp.formatNum(potentialWin);
      spinBtn.textContent = totalStake > 0
        ? `АПГРЕЙДИТЬ НА ${CasinoApp.formatNum(potentialWin)} 🥚`
        : 'УКАЖИТЕ СТАВКУ';
      renderDial(totalStake > 0 ? chance : 0, totalStake > 0 ? mult : 0);

      document.querySelectorAll('#panel-upgrader .btn-preset[data-chance]').forEach(btn => {
        btn.classList.toggle('active', Math.abs(Number(btn.dataset.chance) - chance) < 0.005);
      });
    } else {
      renderTargetList(totalStake);
      const tgt = getNftTargetInfo(totalStake);
      if (tgt) {
        spinBtn.textContent = `АПГРЕЙДИТЬ В «${tgt.tgtDef.name}»`;
        renderDial(tgt.nftChance, tgt.nftMult);
      } else {
        spinBtn.textContent = 'ВЫБЕРИТЕ СТАВКУ И ЦЕЛЕВОЕ NFT';
        renderDial(0, 0);
      }
    }
  }

  // Prize mode switcher (Золотые яйца vs NFT Яйцо)
  document.querySelectorAll('#upgraderPrizeTabs .subtab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      if (spinning) return;
      CasinoAudio.chip();
      clearStatusText();
      prizeType = btn.dataset.uprize;
      document.querySelectorAll('#upgraderPrizeTabs .subtab-btn').forEach(b => b.classList.toggle('active', b === btn));
      prizeCoinsBlock.classList.toggle('hidden', prizeType !== 'coins');
      prizeNftBlock.classList.toggle('hidden', prizeType !== 'nft');
      updateUI(true);
    });
  });

  if (upgToggleAllBtn) {
    upgToggleAllBtn.addEventListener('click', () => {
      if (spinning) return;
      const eligible = getEligibleOwnedNfts();
      if (eligible.length === 0) {
        const hasAny = (CasinoApp.getState().nfts || []).length > 0;
        if (hasAny) {
          CasinoAudio.lose();
          CasinoApp.toast('❄️ Лимитные NFT-яйца нельзя ставить в играх казино!', 'error');
        }
        return;
      }
      CasinoAudio.chip();
      clearStatusText();
      if (selectedSourceUids.size === eligible.length) {
        selectedSourceUids.clear();
      } else {
        eligible.forEach(x => selectedSourceUids.add(x.uid));
      }
      renderOwnedPicker();
      updateUI(false);
    });
  }

  if (upgBuyNftBtn) {
    upgBuyNftBtn.addEventListener('click', () => {
      CasinoAudio.chip();
      CasinoApp.openModal('nftModal');
      const shopSub = document.querySelector('#nftSubtabs .subtab-btn[data-sub="shop"]');
      if (shopSub) shopSub.click();
    });
  }

  chanceSlider.addEventListener('input', () => {
    if (spinning) return;
    clearStatusText();
    chance = clampChance(Number(chanceSlider.value) / 100);
    updateUI(true);
  });

  if (chanceInput) {
    chanceInput.addEventListener('input', () => {
      if (spinning) return;
      clearStatusText();
      const raw = parseFloat(chanceInput.value);
      if (!isNaN(raw) && raw >= 0.01 && raw <= 99.9) {
        chance = clampChance(raw);
        updateUI(false);
      }
    });
    chanceInput.addEventListener('blur', () => {
      chance = clampChance(chanceInput.value);
      updateUI(true);
    });
  }

  betInput.addEventListener('input', () => {
    clearStatusText();
    updateUI(false);
  });

  document.querySelectorAll('#panel-upgrader .btn-preset[data-chance]').forEach(btn => {
    btn.addEventListener('click', () => {
      if (spinning) return;
      CasinoAudio.chip();
      clearStatusText();
      chance = clampChance(btn.dataset.chance);
      updateUI(true);
    });
  });

  document.querySelectorAll('[data-u-bet]').forEach(btn => {
    btn.addEventListener('click', () => {
      if (spinning) return;
      CasinoAudio.chip();
      clearStatusText();
      const cur = Math.max(0, Math.floor(Number(betInput.value) || 0));
      const bal = CasinoApp.getBalance();
      const act = btn.dataset.uBet;
      if (act === 'zero') betInput.value = '0';
      if (act === 'half') betInput.value = String(Math.max(0, Math.floor(cur / 2)));
      if (act === 'double') betInput.value = String(Math.min(bal || cur * 2, Math.max(10, cur * 2)));
      if (act === 'max') betInput.value = String(Math.max(0, bal));
      updateUI(false);
    });
  });

  flipBtn.addEventListener('click', () => {
    if (spinning) return;
    CasinoAudio.chip();
    clearStatusText();
    flipped = !flipped;
    updateUI(false);
  });

  spinBtn.addEventListener('click', () => {
    if (spinning) return;

    const { coinBet, srcItems, srcDefs, totalStake } = getStakeInfo();
    if (totalStake <= 0) {
      CasinoApp.toast('Укажите ставку яйцами или выберите NFT яйца', 'error');
      return;
    }
    if (coinBet > CasinoApp.getBalance()) {
      CasinoApp.toast('Недостаточно золотых яиц', 'error');
      return;
    }

    let activeChance = chance;
    let activeMult = getMultiplier(chance);
    let targetNftDef = null;

    if (prizeType === 'nft') {
      const tgt = getNftTargetInfo(totalStake);
      if (!tgt) {
        CasinoApp.toast('Выберите целевое NFT яйцо дороже вашей ставки', 'error');
        return;
      }
      activeChance = tgt.nftChance;
      activeMult = tgt.nftMult;
      targetNftDef = tgt.tgtDef;
    }

    // Lock spinning & render dial BEFORE deducting last NFT so sector & % remain visible!
    spinning = true;
    CasinoApp.setGameActive('upgrader', true);
    renderDial(activeChance, activeMult);

    if (coinBet > 0 && !CasinoApp.spend(coinBet)) {
      spinning = false;
      CasinoApp.setGameActive('upgrader', false);
      CasinoApp.toast('Недостаточно золотых яиц', 'error');
      return;
    }

    if (srcItems.length > 0) {
      const st = CasinoApp.getState();
      const removeSet = new Set(srcItems.map(x => x.uid));
      st.nfts = st.nfts.filter(x => !removeSet.has(x.uid));
      st.profile.pinnedNfts = st.profile.pinnedNfts.filter(u => !removeSet.has(u));
      selectedSourceUids.clear();
      CasinoApp.saveState();
      try { window.CasinoNFTs?.refreshAll(); } catch (_) {}
    }

    CasinoApp.addBankCommission(totalStake);

    spinBtn.disabled = true;
    chanceSlider.disabled = true;
    if (chanceInput) chanceInput.disabled = true;
    statusEl.className = 'upgrader-status';
    statusEl.textContent = 'КРУТИМ СТРЕЛКУ...';

    let roll = Math.random() * 100;
    let isWin = flipped ? roll >= (100 - activeChance) : roll < activeChance;

    const hadLuck = CasinoApp.consumeLuck();
    if (!isWin && hadLuck) {
      const extraProb = Math.min(99.9, activeChance * 1.10) - activeChance;
      if (Math.random() * 100 < extraProb) {
        isWin = true;
        const innerOffset = activeChance * (0.12 + Math.random() * 0.76);
        roll = flipped ? (100 - activeChance + innerOffset) : innerOffset;
      }
    }

    const targetDegMod = (roll / 100) * 360;
    const currentMod = ((currentNeedleDeg % 360) + 360) % 360;
    let delta = targetDegMod - currentMod;
    if (delta < 0) delta += 360;
    const spins = (4 + Math.floor(Math.random() * 2)) * 360;
    const startDeg = currentNeedleDeg;
    const endDeg = startDeg + spins + delta;

    const duration = 3100;
    const startTime = performance.now();
    let lastTick = -1;
    let lastTickSoundMs = 0;
    let resolved = false;
    const payload = { totalStake, srcDefs, targetNftDef, activeChance, activeMult, isWin };

    function completeOnce() {
      if (resolved) return;
      resolved = true;
      currentNeedleDeg = endDeg;
      needleEl.style.transform = `rotate(${currentNeedleDeg}deg)`;
      finishUpgrade(payload);
    }

    // Safety timer guarantees prize payout even if Telegram WebView pauses rAF when minimized/switched
    const watchdog = setTimeout(completeOnce, duration + 600);

    function animate(now) {
      if (resolved) return;
      const t = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - t, 3.5);
      currentNeedleDeg = startDeg + (endDeg - startDeg) * eased;
      needleEl.style.transform = `rotate(${currentNeedleDeg}deg)`;

      const tickBucket = Math.floor(currentNeedleDeg / 18);
      if (tickBucket !== lastTick) {
        lastTick = tickBucket;
        if (now - lastTickSoundMs >= 55) {
          lastTickSoundMs = now;
          CasinoAudio.tick();
        }
      }

      if (t < 1) {
        requestAnimationFrame(animate);
      } else {
        clearTimeout(watchdog);
        completeOnce();
      }
    }

    requestAnimationFrame(animate);
  });

  function finishUpgrade({ totalStake, srcDefs, targetNftDef, activeChance, activeMult, isWin }) {
    try {
      const chLabel = formatChance(activeChance);

      const pill = document.createElement('span');
      pill.className = `uh-pill ${isWin ? 'win' : 'lose'}`;
      pill.textContent = `${chLabel} ${isWin ? 'WIN' : 'FAIL'}`;
      historyEl.prepend(pill);
      while (historyEl.children.length > 8) historyEl.lastElementChild.remove();

      if (targetNftDef) {
        if (isWin) {
          const st = CasinoApp.getState();
          const newUid = `${targetNftDef.id}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
          const inst = (window.CasinoNFTs && window.CasinoNFTs.createNftInstance)
            ? window.CasinoNFTs.createNftInstance(targetNftDef.id)
            : { uid: newUid, id: targetNftDef.id, serial: 1 + Math.floor(Math.random() * 10000) };
          st.nfts.push(inst);
          selectedSourceUids.clear();
          selectedSourceUids.add(inst.uid);
          CasinoApp.saveState();
          try { window.CasinoNFTs?.refreshAll(); } catch (_) {}
          CasinoApp.celebrateWin(activeChance);
          statusEl.className = 'upgrader-status win';
          statusEl.textContent = `ПОЛУЧЕНО: ${targetNftDef.name.toUpperCase()}`;
          CasinoApp.toast(`Апгрейд удался! Получено NFT «${targetNftDef.name}»!`, 'win');
          CasinoApp.recordGame('Апгрейдер', `→ NFT ${targetNftDef.name} (${chLabel})`, totalStake, targetNftDef.price);
          setTimeout(() => { try { window.CasinoNFTs?.openHoloInspector(targetNftDef, inst.serial, inst.backdropId || null); } catch (_) {} }, 450);
        } else {
          CasinoAudio.lose();
          statusEl.className = 'upgrader-status lose';
          statusEl.textContent = srcDefs.length === 1
            ? `СГОРЕЛО: ${srcDefs[0].name.toUpperCase()}`
            : srcDefs.length > 1 ? `СГОРЕЛО ${srcDefs.length} NFT` : 'НЕУДАЧА';
          CasinoApp.toast(`Апгрейд не удался (${chLabel})`, 'error');
          CasinoApp.recordGame('Апгрейдер', `неудача → ${targetNftDef.name} (${chLabel})`, totalStake, 0);
        }
      } else {
        const payout = isWin ? Math.floor(totalStake * activeMult) : 0;
        if (isWin) {
          CasinoApp.credit(payout, true);
          CasinoApp.celebrateWin(activeChance);
          statusEl.className = 'upgrader-status win';
          statusEl.textContent = `УСПЕХ! +${CasinoApp.formatNum(payout)}`;
          CasinoApp.toast(`Апгрейдер (${chLabel}): +${CasinoApp.formatNum(payout)} золотых яиц`, 'win');
        } else {
          CasinoAudio.lose();
          statusEl.className = 'upgrader-status lose';
          statusEl.textContent = 'НЕУДАЧА';
        }
        CasinoApp.recordGame('Апгрейдер', `шанс ${chLabel} (${formatMult(activeMult)})`, totalStake, payout);
      }
    } finally {
      spinning = false;
      CasinoApp.setGameActive('upgrader', false);
      spinBtn.disabled = false;
      chanceSlider.disabled = false;
      if (chanceInput) chanceInput.disabled = false;
      try { renderOwnedPicker(); } catch (_) {}
      try { updateUI(false); } catch (_) {}
    }
  }

  document.querySelectorAll('.tab-btn[data-tab="upgrader"]').forEach(btn => {
    btn.addEventListener('click', () => {
      renderOwnedPicker();
      updateUI(false);
    });
  });

  window.CasinoUpgrader = {
    refreshNftMode: () => {
      renderOwnedPicker();
      updateUI(false);
    }
  };
  renderOwnedPicker();
  updateUI(true);
})();
