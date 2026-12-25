// JELTA BANK — Financial Instruments & Deposits ("Вклады")
// 5 balanced deposit plans with different terms, yields, and early-withdrawal rules (cloud synced in state.deposits)
(() => {
  const MAX_ACTIVE_DEPOSITS = 5;
  const HOUR_MS = 60 * 60 * 1000;
  const DAY_MS = 24 * HOUR_MS;
  const HOLD_DAILY_PCT = 5;       // 5% per day of NFT shop price
  const HOLD_MAX_DAYS = 7;        // cap accrual at 7 days per claim

  const PLANS = [
    {
      id: 'flex_yolk',
      name: 'Свободный Желток',
      durationHours: 1,
      ratePct: 0.3,
      min: 100,
      max: 500000,
      policy: 'flexible', // can withdraw early with 0% interest (100% principal back)
      badgeText: 'Можно снять',
      badgeCls: 'flex',
      desc: '1 час • досрочное снятие в любой момент без штрафа (без %)'
    },
    {
      id: 'shell_std',
      name: 'Надёжная Скорлупа',
      durationHours: 6,
      ratePct: 2.5,
      min: 500,
      max: 1000000,
      policy: 'penalty', // early withdrawal returns 97% (-3% penalty)
      penaltyPct: 3,
      badgeText: 'Штраф -3%',
      badgeCls: 'warn',
      desc: '6 часов • досрочный вывод со штрафом -3% от суммы'
    },
    {
      id: 'ny_premium',
      name: '🎄 Новогодний Премиум',
      durationHours: 12,
      ratePct: 8,
      min: 500,
      max: 1000000,
      policy: 'locked',
      cooldownHours: 24, // can be opened once every 24h
      badgeText: '🔒 1 раз/день',
      badgeCls: 'festive',
      desc: '12 часов • заморозка на весь срок, праздничный тариф (раз в 24ч)'
    },
    {
      id: 'gold_incubator',
      name: 'Золотой Инкубатор',
      durationHours: 24,
      ratePct: 12,
      min: 1000,
      max: 2500000,
      policy: 'locked',
      badgeText: '🔒 Заморозка',
      badgeCls: 'locked',
      desc: '24 часа • снять досрочно нельзя, повышенный процент'
    },
    {
      id: 'imperial_vault',
      name: 'Императорский Сейф',
      durationHours: 72,
      ratePct: 45,
      min: 5000,
      max: 5000000,
      policy: 'locked',
      badgeText: '🔒 3 дня VIP',
      badgeCls: 'locked',
      desc: '3 дня (72 ч) • жёсткая заморозка, максимальная доходность'
    }
  ];

  const plansGridEl = document.getElementById('depositPlansGrid');
  const amountInput = document.getElementById('depositAmountInput');
  const selNameEl = document.getElementById('depSelectedName');
  const expectedReturnEl = document.getElementById('depExpectedReturn');
  const openBtn = document.getElementById('openDepositBtn');
  const activeListEl = document.getElementById('activeDepositsList');
  const countChipEl = document.getElementById('depositsCountChip');
  const totalLockedEl = document.getElementById('depositsTotalLockedChip');
  const holdListEl = document.getElementById('nftHoldList');
  const holdClaimAllBtn = document.getElementById('holdClaimAllBtn');

  if (!plansGridEl || !openBtn) return;

  let selectedPlanId = PLANS[0].id;

  function getNow() {
    return (window.CasinoCloud && window.CasinoCloud.now) ? window.CasinoCloud.now() : Date.now();
  }

  // ==================== NFT HOLD (5%/DAY PASSIVE YIELD) ====================
  function ensureHoldTimestamps() {
    const st = CasinoApp.getState();
    if (!Array.isArray(st.nfts)) return;
    let changed = false;
    const now = getNow();
    st.nfts.forEach(item => {
      if (item && !Number(item.holdAt)) {
        item.holdAt = now;
        changed = true;
      }
    });
    if (changed) CasinoApp.saveState();
  }

  const STUDIO_CUTOFF = 1798236389059;
  const holdItems = st => [...(st.nfts || []), ...(st.studioAvatars || [])];
  function calcHoldAccrued(item, def, now = getNow()) {
    if (!item || !def) return 0;
    if (def.avatarOnly) return 0;
    if (def.custom) now = Math.min(now, STUDIO_CUTOFF);
    const start = Number(item.holdAt) || now;
    const elapsed = Math.max(0, Math.min(HOLD_MAX_DAYS * DAY_MS, now - start));
    if (def.custom) {
      const customDaily = Math.max(0, Number(def.dailyYield) || 0);
      if (customDaily <= 0) return 0;
      return Math.floor((elapsed / DAY_MS) * customDaily);
    }
    if (!def.price) return 0;
    const dailyRate = def.price * (HOLD_DAILY_PCT / 100);
    return Math.floor((elapsed / DAY_MS) * dailyRate);
  }

  // Keep the SVG and click handler alive while the amount ticks.
  let holdRows = new Map();
  const customHeading = document.createElement('div');
  customHeading.className = 'founder-lb-kicker';
  customHeading.textContent = '✨ Остаток до переноса в аватарки';
  const emptyHold = document.createElement('div');
  emptyHold.className = 'activity-empty';
  emptyHold.textContent = 'У вас пока нет NFT-яиц с доходом. Купите их в магазине NFT, чтобы получать +5% в день!';

  function createHoldRow(item, def) {
    const row = document.createElement('div');
    row.className = 'nft-exp-row nft-hold-row rarity-' + (def.custom ? 'custom' : def.rarity);
    if (def.custom) row.style.borderColor = def.borderColor || '#e2e8f0';
    else row.style.setProperty('--nft-c1', def.c1);
    const daily = def.custom ? Math.floor(def.dailyYield) : Math.round(def.price * HOLD_DAILY_PCT / 100);
    row.innerHTML = `
      <div class="nft-exp-art"></div>
      <div class="nft-exp-main">
        <div class="nft-exp-title"><strong></strong><span class="nft-exp-serial"></span></div>
        <div class="nft-exp-sub"><span></span><span>•</span>
          <span>${def.custom ? 'Разовая выплата' : '+' + CasinoApp.formatNum(Math.max(1,daily)) + ' 🥚/день'}</span>
        </div>
        <div class="nft-hold-accrued">Накоплено: <strong class="mono-gold"></strong></div>
      </div>
      <div class="nft-exp-actions"><button type="button" class="btn-sm hold-claim-btn"></button></div>
    `;
    row.querySelector('.nft-exp-title strong').textContent = def.name;
    row.querySelector('.nft-exp-serial').textContent = '#' + (item.serial || '—');
    row.querySelector('.nft-exp-sub span').textContent = def.custom
      ? def.rarityLabel || 'Эксклюзив'
      : 'Оценка · ' + CasinoApp.formatNum(CasinoNFTs.getInstantSellQuote(item, def).grossPrice) + ' 🥚';
    const button = row.querySelector('button');
    const uid = item.uid;
    button.addEventListener('click', () => claimSingleHold(uid));
    return {row, button, slot:row.firstElementChild, amount:row.querySelector('.nft-hold-accrued strong'), def,
      serial:item.serial, bg:item.backdropId, price:def.price, daily:def.dailyYield};
  }

  function renderNftHold() {
    if (!holdListEl || !window.CasinoNFTs) return;
    ensureHoldTimestamps();
    const now = getNow();
    const regular = [], custom = [], next = new Map();
    let total = 0;
    for (const item of holdItems(CasinoApp.getState())) {
      const def = CasinoNFTs.getNftDef(item?.id);
      if (!def || !((def.custom ? def.dailyYield : def.price) > 0)) continue;
      if (def.custom && calcHoldAccrued(item,def,now)<1) continue;
      let entry = holdRows.get(item.uid);
      if (!entry || entry.def !== def || entry.serial !== item.serial || entry.bg !== item.backdropId ||
          entry.price !== def.price || entry.daily !== def.dailyYield) entry = createHoldRow(item, def);
      next.set(item.uid, entry);
      (def.custom ? custom : regular).push(entry.row);
      const accrued = calcHoldAccrued(item, def, now);
      total += accrued;
      if (entry.accrued === accrued) continue;
      entry.accrued = accrued;
      const formatted = CasinoApp.formatNum(accrued);
      entry.amount.textContent = '+' + formatted + ' 🥚';
      entry.button.disabled = accrued < 1;
      entry.button.classList.toggle('btn-success', accrued >= 1);
      entry.button.classList.toggle('btn-secondary', accrued < 1);
      entry.button.textContent = accrued ? 'Забрать +' + formatted : 'Забрать';
    }
    holdRows = next;
    if (custom.length) {
      customHeading.style.marginTop = regular.length ? '10px' : '0';
      regular.push(customHeading, ...custom);
    }
    if (!regular.length) regular.push(emptyHold);
    const children = holdListEl.children;
    if (children.length !== regular.length || regular.some((row,i) => children[i] !== row)) {
      holdListEl.replaceChildren(...regular);
      CasinoNFTs.watchPreviews(holdListEl, next, 42);
    }
    if (holdClaimAllBtn) {
      holdClaimAllBtn.classList.toggle('hidden', total < 1);
      const text = 'Забрать всё (+' + CasinoApp.formatNum(total) + ' 🥚)';
      if (total && holdClaimAllBtn.textContent !== text) holdClaimAllBtn.textContent = text;
    }
  }

  let isClaimingHold = false;

  async function claimSingleHold(uid) {
    if (isClaimingHold) return;
    isClaimingHold = true;
    try {
      if (window.CasinoCloud && window.CasinoCloud.pull) {
        await window.CasinoCloud.pull();
      }
      const st = CasinoApp.getState();
      const item = holdItems(st).find(x => x.uid === uid);
      const def = item && window.CasinoNFTs ? window.CasinoNFTs.getNftDef(item.id) : null;
      if (!item || !def) { renderNftHold(); return; }
      const now = getNow();
      const accrued = calcHoldAccrued(item, def, now);
      if (accrued < 1) {
        CasinoApp.toast('Пока ещё ничего не накопилось — подождите немного!', 'info');
        renderNftHold();
        return;
      }
      item.holdAt = now;
      CasinoApp.credit(accrued, true);
      const rateNote = def.custom
        ? 'остаток до переноса'
        : `+${HOLD_DAILY_PCT}%/день`;
      CasinoApp.logOperation('Холд NFT', `${def.name} #${item.serial || '—'} (${rateNote})`, accrued);
      CasinoApp.saveState();
      if (window.CasinoCloud && window.CasinoCloud.syncNow) await window.CasinoCloud.syncNow();
      CasinoAudio.winTier(25);
      CasinoApp.burstCrystals(22);
      CasinoApp.toast(`Холд NFT: получено +${CasinoApp.formatNum(accrued)} 🥚 за «${def.name}»!`, 'win');
      renderNftHold();
    } finally {
      isClaimingHold = false;
    }
  }

  holdClaimAllBtn?.addEventListener('click', async () => {
    if (isClaimingHold) return;
    isClaimingHold = true;
    try {
      if (window.CasinoCloud && window.CasinoCloud.pull) {
        await window.CasinoCloud.pull();
      }
      const st = CasinoApp.getState();
      const list = holdItems(st);
      const now = getNow();
      let total = 0;
      let count = 0;
      list.forEach(item => {
        const def = window.CasinoNFTs ? window.CasinoNFTs.getNftDef(item.id) : null;
        if (!def) return;
        const acc = calcHoldAccrued(item, def, now);
        if (acc >= 1) {
          total += acc;
          count++;
          item.holdAt = now;
        }
      });
      if (total < 1) { renderNftHold(); return; }
      CasinoApp.credit(total, true);
      CasinoApp.logOperation('Холд NFT', `Выплата за ${count} NFT (+${HOLD_DAILY_PCT}%/день)`, total);
      CasinoApp.saveState();
      if (window.CasinoCloud && window.CasinoCloud.syncNow) await window.CasinoCloud.syncNow();
      CasinoAudio.winTier(20);
      CasinoApp.burstCrystals(32);
      CasinoApp.toast(`Холд NFT: собрано +${CasinoApp.formatNum(total)} 🥚 с ${count} NFT!`, 'win');
      renderNftHold();
    } finally {
      isClaimingHold = false;
    }
  });

  function getDeposits() {
    const st = CasinoApp.getState();
    if (!Array.isArray(st.deposits)) st.deposits = [];
    return st.deposits;
  }

  function getPlan(id) {
    return PLANS.find(p => p.id === id) || PLANS[0];
  }

  function formatDuration(ms) {
    if (ms <= 0) return 'Готово!';
    const totalSec = Math.ceil(ms / 1000);
    const d = Math.floor(totalSec / 86400);
    const h = Math.floor((totalSec % 86400) / 3600);
    const m = Math.floor((totalSec % 3600) / 60);
    const s = totalSec % 60;
    const pad = n => String(n).padStart(2, '0');
    if (d > 0) return `${d}д ${pad(h)}:${pad(m)}:${pad(s)}`;
    return `${pad(h)}:${pad(m)}:${pad(s)}`;
  }

  function renderPlans() {
    const st = CasinoApp.getState();
    const now = getNow();
    plansGridEl.innerHTML = PLANS.map(p => {
      const active = p.id === selectedPlanId;
      const nyCooldownLeft = p.cooldownHours && st.lastNyDepositAt
        ? Math.max(0, (st.lastNyDepositAt + p.cooldownHours * HOUR_MS) - now)
        : 0;
      return `
        <button type="button" class="deposit-plan-card${active ? ' active' : ''}${p.badgeCls === 'festive' ? ' festive' : ''}" data-plan="${p.id}">
          <div class="dep-plan-top">
            <strong class="dep-plan-name">${p.name}</strong>
            <span class="dep-plan-rate">+${p.ratePct}%</span>
          </div>
          <div class="dep-plan-meta">
            <span class="dep-badge dep-badge-${p.badgeCls}">${p.badgeText}</span>
            <span class="dep-term">${p.durationHours >= 24 ? `${p.durationHours / 24} дн.` : `${p.durationHours} ч`}</span>
          </div>
          <div class="dep-plan-desc">${p.desc}</div>
          <div class="dep-plan-limits">От ${CasinoApp.formatNum(p.min)} до ${CasinoApp.formatNum(p.max)} 🥚${nyCooldownLeft > 0 ? ` • Доступно через ${formatDuration(nyCooldownLeft)}` : ''}</div>
        </button>
      `;
    }).join('');

    plansGridEl.querySelectorAll('.deposit-plan-card').forEach(btn => {
      btn.addEventListener('click', () => {
        CasinoAudio.chip();
        selectedPlanId = btn.dataset.plan;
        const plan = getPlan(selectedPlanId);
        const curVal = Math.floor(Number(amountInput.value) || 0);
        if (curVal < plan.min) amountInput.value = String(plan.min);
        else if (curVal > plan.max) amountInput.value = String(plan.max);
        renderPlans();
        updatePreview();
      });
    });
  }

  function updatePreview() {
    const plan = getPlan(selectedPlanId);
    if (selNameEl) selNameEl.textContent = `${plan.name} (+${plan.ratePct}%)`;
    const amt = Math.max(0, Math.floor(Number(amountInput.value) || 0));
    const profit = Math.floor(amt * (plan.ratePct / 100));
    const total = amt + profit;
    if (expectedReturnEl) expectedReturnEl.textContent = `${CasinoApp.formatNum(total)} (+${CasinoApp.formatNum(profit)})`;
  }

  function tickDeposits() {
    const deps = getDeposits();
    const cards = activeListEl.children;
    const now = getNow();
    if (!deps.length) {
      if (activeListEl.querySelector('.active-deposit-card')) renderActiveDeposits();
      return;
    }
    if (cards.length !== deps.length || !cards[0].classList.contains('active-deposit-card')) return renderActiveDeposits();
    for (let i = 0; i < deps.length; i++) {
      const dep = deps[i], card = cards[i];
      const left = dep.endsAt - now;
      if (card.dataset.deposit !== String(dep.uid) || card.classList.contains('ready') !== (left <= 0)) {
        return renderActiveDeposits();
      }
      if (left <= 0) continue;
      card.querySelector('.ad-timer').textContent = '⏳ ' + formatDuration(left);
      const duration = Math.max(1000,dep.endsAt - dep.startedAt);
      const pct = Math.min(100, Math.round(Math.max(0,now - dep.startedAt) * 100 / duration));
      card.querySelector('.ad-prog-fill').style.width = pct + '%';
    }
  }

  function renderActiveDeposits() {
    const deps = getDeposits();
    const now = getNow();

    if (countChipEl) countChipEl.textContent = `Активных: ${deps.length} / ${MAX_ACTIVE_DEPOSITS}`;
    const totalLocked = deps.reduce((s, d) => s + (Number(d.principal) || 0), 0);
    if (totalLockedEl) totalLockedEl.textContent = `В банке: ${CasinoApp.formatNum(totalLocked)} 🥚`;

    if (deps.length === 0) {
      activeListEl.innerHTML = '<div class="activity-empty">У вас пока нет активных вкладов. Выберите тариф и положите золотые яйца под процент!</div>';
      return;
    }

    activeListEl.innerHTML = deps.map(dep => {
      const plan = getPlan(dep.planId);
      const totalMs = Math.max(1000, dep.endsAt - dep.startedAt);
      const elapsed = Math.min(totalMs, Math.max(0, now - dep.startedAt));
      const pct = Math.min(100, Math.round((elapsed / totalMs) * 100));
      const leftMs = Math.max(0, dep.endsAt - now);
      const isReady = leftMs <= 0;
      const nftDef = dep.isNft && window.CasinoNFTs ? window.CasinoNFTs.getNftDef(dep.nftId) : null;
      const total = dep.principal + dep.profit;

      let actionHtml = '';
      if (isReady) {
        actionHtml = dep.isNft
          ? `<button type="button" class="btn-success btn-sm dep-claim-btn" data-uid="${dep.uid}">Забрать NFT + ${CasinoApp.formatNum(dep.profit)} 🥚</button>`
          : `<button type="button" class="btn-success btn-sm dep-claim-btn" data-uid="${dep.uid}">Забрать +${CasinoApp.formatNum(total)} 🥚</button>`;
      } else if (plan.policy === 'flexible') {
        actionHtml = dep.isNft
          ? `<button type="button" class="btn-secondary btn-sm dep-early-btn" data-uid="${dep.uid}">Забрать NFT досрочно (0%)</button>`
          : `<button type="button" class="btn-secondary btn-sm dep-early-btn" data-uid="${dep.uid}">Снять досрочно (${CasinoApp.formatNum(dep.principal)})</button>`;
      } else if (plan.policy === 'penalty') {
        const fee = Math.max(1, Math.floor(dep.principal * ((plan.penaltyPct || 3) / 100)));
        const back = Math.floor(dep.principal * (1 - (plan.penaltyPct || 3) / 100));
        actionHtml = dep.isNft
          ? `<button type="button" class="btn-secondary btn-sm dep-early-btn" data-uid="${dep.uid}">Забрать NFT (штраф -${CasinoApp.formatNum(fee)} 🥚)</button>`
          : `<button type="button" class="btn-secondary btn-sm dep-early-btn" data-uid="${dep.uid}">Снять (-${plan.penaltyPct}% → ${CasinoApp.formatNum(back)})</button>`;
      } else {
        actionHtml = `<span class="dep-locked-note">🔒 Заморожен до окончания срока</span>`;
      }

      const numsHtml = dep.isNft
        ? `
          <span style="display:inline-flex;align-items:center;gap:6px">
            ${nftDef ? window.CasinoNFTs.renderNftSVG(nftDef, 24) : '🥚'}
            <strong>${nftDef ? nftDef.name : dep.nftId} #${dep.nftSerial || '—'}</strong>
          </span>
          <span>Выплата: <strong class="mono-gold">NFT + ${CasinoApp.formatNum(dep.profit)} 🥚</strong></span>
        `
        : `
          <span>Вклад: <strong>${CasinoApp.formatNum(dep.principal)} 🥚</strong></span>
          <span>Выплата: <strong class="mono-gold">${CasinoApp.formatNum(total)} 🥚</strong> (+${CasinoApp.formatNum(dep.profit)})</span>
        `;

      return `
        <div class="active-deposit-card${isReady ? ' ready' : ''}" data-deposit="${dep.uid}">
          <div class="ad-top">
            <div>
              <strong>${plan.name}</strong>
              <span class="dep-badge dep-badge-${plan.badgeCls}" style="margin-left:6px">+${plan.ratePct}%</span>
            </div>
            <span class="ad-timer">${isReady ? '✅ Готово к выплате' : `⏳ ${formatDuration(leftMs)}`}</span>
          </div>
          <div class="ad-nums">${numsHtml}</div>
          <div class="ad-prog-track"><div class="ad-prog-fill" style="width:${pct}%"></div></div>
          <div class="ad-actions">${actionHtml}</div>
        </div>
      `;
    }).join('');

    activeListEl.querySelectorAll('.dep-claim-btn').forEach(btn => {
      btn.addEventListener('click', () => claimDeposit(btn.dataset.uid));
    });
    activeListEl.querySelectorAll('.dep-early-btn').forEach(btn => {
      btn.addEventListener('click', () => earlyWithdraw(btn.dataset.uid));
    });
  }

  function openDeposit() {
    const deps = getDeposits();
    if (deps.length >= MAX_ACTIVE_DEPOSITS) {
      CasinoApp.toast(`Максимум ${MAX_ACTIVE_DEPOSITS} активных вкладов одновременно!`, 'error');
      return;
    }

    const plan = getPlan(selectedPlanId);
    const st = CasinoApp.getState();

    if (plan.cooldownHours && st.lastNyDepositAt) {
      const left = (st.lastNyDepositAt + plan.cooldownHours * HOUR_MS) - getNow();
      if (left > 0) {
        CasinoApp.toast(`Тариф «${plan.name}» доступен через ${formatDuration(left)}`, 'error');
        return;
      }
    }

    const now = getNow();
    const amt = Math.floor(Number(amountInput.value) || 0);
    if (amt < plan.min || amt > plan.max) {
      CasinoApp.toast(`Сумма для «${plan.name}»: от ${CasinoApp.formatNum(plan.min)} до ${CasinoApp.formatNum(plan.max)} 🥚`, 'error');
      return;
    }

    if (!CasinoApp.spend(amt)) {
      CasinoApp.toast('Недостаточно золотых яиц на балансе!', 'error');
      return;
    }

    const profit = Math.max(1, Math.floor(amt * (plan.ratePct / 100)));
    deps.push({
      uid: `dep_${now}_${Math.random().toString(36).slice(2, 6)}`,
      planId: plan.id,
      principal: amt,
      profit,
      startedAt: now,
      endsAt: now + plan.durationHours * HOUR_MS
    });

    if (plan.cooldownHours) st.lastNyDepositAt = now;
    CasinoApp.logOperation('Вклад открыт', `${plan.name} (+${plan.ratePct}%)`, -amt);
    CasinoApp.saveState();
    if (window.CasinoCloud && window.CasinoCloud.syncNow) window.CasinoCloud.syncNow();
    CasinoAudio.winTier(35);
    CasinoApp.toast(`Вклад «${plan.name}» открыт на ${CasinoApp.formatNum(amt)} 🥚!`, 'win');
    renderPlans();
    renderActiveDeposits();
  }

  const busyDepositUids = new Set();

  async function claimDeposit(uid) {
    if (busyDepositUids.has(uid)) return;
    busyDepositUids.add(uid);
    try {
      // Pull latest cloud state FIRST so the same deposit can NEVER be double-claimed across two devices!
      if (window.CasinoCloud && window.CasinoCloud.pull) {
        await window.CasinoCloud.pull();
      }
      const deps = getDeposits();
      const idx = deps.findIndex(d => d.uid === uid);
      if (idx === -1) {
        CasinoApp.toast('⚠️ Этот вклад уже был забран на другом устройстве!', 'info');
        refreshAll();
        return;
      }
      const dep = deps[idx];
      if (getNow() < dep.endsAt) return;

      const plan = getPlan(dep.planId);
      deps.splice(idx, 1);

      if (dep.isNft) {
        const st = CasinoApp.getState();
        const nftDef = window.CasinoNFTs ? window.CasinoNFTs.getNftDef(dep.nftId) : null;
        const inst = (window.CasinoNFTs && window.CasinoNFTs.createNftInstance)
          ? window.CasinoNFTs.createNftInstance(dep.nftId, dep.nftSerial, dep.nftBackdropId || null)
          : { uid: `${dep.nftId}_${Date.now()}`, id: dep.nftId, serial: dep.nftSerial || 1 };
        st.nfts.push(inst);
        CasinoApp.credit(dep.profit, true);
        CasinoApp.recordGame('Банк (Вклад NFT)', `${nftDef ? nftDef.name : dep.nftId} #${inst.serial} (+${plan.ratePct}%)`, 0, dep.profit);
        CasinoApp.saveState();
        if (window.CasinoCloud && window.CasinoCloud.syncNow) await window.CasinoCloud.syncNow();
        if (window.CasinoNFTs && window.CasinoNFTs.refreshAll) window.CasinoNFTs.refreshAll();
        CasinoAudio.winTier(20);
        CasinoApp.burstCrystals(35);
        CasinoApp.toast(`Вклад закрыт: возвращено NFT «${nftDef ? nftDef.name : dep.nftId}» #${inst.serial} + ${CasinoApp.formatNum(dep.profit)} 🥚!`, 'win');
        refreshAll();
        return;
      }

      const total = dep.principal + dep.profit;
      CasinoApp.credit(total, true);
      CasinoApp.recordGame('Банк (Вклад)', `${plan.name} (+${plan.ratePct}%)`, dep.principal, total);
      CasinoApp.saveState();
      if (window.CasinoCloud && window.CasinoCloud.syncNow) await window.CasinoCloud.syncNow();
      CasinoAudio.winTier(20);
      CasinoApp.burstCrystals(35);
      CasinoApp.toast(`Вклад «${plan.name}» закрыт: получено +${CasinoApp.formatNum(total)} 🥚!`, 'win');
      renderPlans();
      renderActiveDeposits();
    } finally {
      busyDepositUids.delete(uid);
    }
  }

  async function earlyWithdraw(uid) {
    if (busyDepositUids.has(uid)) return;
    busyDepositUids.add(uid);
    try {
      if (window.CasinoCloud && window.CasinoCloud.pull) {
        await window.CasinoCloud.pull();
      }
      const deps = getDeposits();
      const idx = deps.findIndex(d => d.uid === uid);
      if (idx === -1) {
        CasinoApp.toast('⚠️ Этот вклад уже был снят на другом устройстве!', 'info');
        refreshAll();
        return;
      }
      const dep = deps[idx];
      const plan = getPlan(dep.planId);
      if (plan.policy === 'locked') return;

      if (dep.isNft) {
        const nftDef = window.CasinoNFTs ? window.CasinoNFTs.getNftDef(dep.nftId) : null;
        const nftTitle = `${nftDef ? nftDef.name : dep.nftId} #${dep.nftSerial || '—'}`;
        if (plan.policy === 'penalty') {
          const fee = Math.max(1, Math.floor(dep.principal * ((plan.penaltyPct || 3) / 100)));
          if (CasinoApp.getBalance() < fee) {
            CasinoApp.toast(`Для досрочного снятия нужен штраф ${CasinoApp.formatNum(fee)} 🥚 на балансе!`, 'error');
            return;
          }
          if (!confirm(`Досрочно забрать NFT «${nftTitle}»?\nШтраф -${plan.penaltyPct}%: спишется ${CasinoApp.formatNum(fee)} 🥚 (без процентов).`)) return;
          if (!CasinoApp.spend(fee)) return;
        } else {
          if (!confirm(`Досрочно забрать NFT «${nftTitle}» без процентов?`)) return;
        }
        deps.splice(idx, 1);
        const st = CasinoApp.getState();
        const inst = (window.CasinoNFTs && window.CasinoNFTs.createNftInstance)
          ? window.CasinoNFTs.createNftInstance(dep.nftId, dep.nftSerial, dep.nftBackdropId || null)
          : { uid: `${dep.nftId}_${Date.now()}`, id: dep.nftId, serial: dep.nftSerial || 1 };
        st.nfts.push(inst);
        CasinoApp.logOperation('Вклад NFT снят досрочно', nftTitle, 0);
        CasinoApp.saveState();
        if (window.CasinoCloud && window.CasinoCloud.syncNow) await window.CasinoCloud.syncNow();
        if (window.CasinoNFTs && window.CasinoNFTs.refreshAll) window.CasinoNFTs.refreshAll();
        CasinoAudio.chip();
        CasinoApp.toast(`NFT «${nftTitle}» возвращено в Мои NFT`, 'info');
        refreshAll();
        return;
      }

      const back = plan.policy === 'penalty'
        ? Math.floor(dep.principal * (1 - (plan.penaltyPct || 3) / 100))
        : dep.principal;

      const msg = plan.policy === 'penalty'
        ? `Досрочно закрыть вклад «${plan.name}»?\nБудет удержан штраф -${plan.penaltyPct}% — вернётся ${CasinoApp.formatNum(back)} 🥚 (без процентов).`
        : `Досрочно снять вклад «${plan.name}»?\nВернётся ${CasinoApp.formatNum(back)} 🥚 без начисленных процентов.`;
      if (!confirm(msg)) return;

      deps.splice(idx, 1);
      CasinoApp.credit(back, false);
      CasinoApp.logOperation('Вклад снят досрочно', plan.name, back);
      CasinoApp.saveState();
      if (window.CasinoCloud && window.CasinoCloud.syncNow) await window.CasinoCloud.syncNow();
      CasinoAudio.chip();
      CasinoApp.toast(`Вклад снят досрочно: возвращено ${CasinoApp.formatNum(back)} 🥚`, 'info');
      renderPlans();
      renderActiveDeposits();
    } finally {
      busyDepositUids.delete(uid);
    }
  }

  amountInput?.addEventListener('input', updatePreview);
  document.querySelectorAll('[data-dep-pct]').forEach(btn => {
    btn.addEventListener('click', () => {
      CasinoAudio.chip();
      const plan = getPlan(selectedPlanId);
      const pct = Number(btn.dataset.depPct) || 100;
      const raw = Math.floor(CasinoApp.getBalance() * (pct / 100));
      const clamped = Math.min(plan.max, Math.max(plan.min, raw));
      amountInput.value = String(clamped);
      updatePreview();
    });
  });

  openBtn.addEventListener('click', openDeposit);

  const bankReadyDot = document.getElementById('bankReadyDot');

  function updateReadyDot() {
    if (!bankReadyDot) return;
    const now = getNow();
    const hasReady = getDeposits().some(d => now >= (Number(d.endsAt) || 0));
    bankReadyDot.classList.toggle('hidden', !hasReady);
  }

  const panelDep = document.getElementById('panel-deposits');
  const panelHold = document.getElementById('panel-nfthold');
  function refreshAll() {
    ensureHoldTimestamps();
    if (document.hidden) return;
    if (panelDep?.classList.contains('active')) {
      renderPlans();
      updatePreview();
      renderActiveDeposits();
    }
    if (panelHold?.classList.contains('active')) renderNftHold();
    updateReadyDot();
  }

  setInterval(() => {
    if (document.hidden) return;
    updateReadyDot();
    if (panelDep?.classList.contains('active')) tickDeposits();
    if (panelHold?.classList.contains('active')) renderNftHold();
  }, 1000);
  document.addEventListener('visibilitychange', refreshAll);

  window.CasinoDeposits = { refresh: refreshAll };
  refreshAll();
})();
