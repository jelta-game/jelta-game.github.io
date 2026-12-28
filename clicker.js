// Golden Egg Clicker — Click Anywhere on the Egg + 1,000 Clicks/Hour Cap + 10 Evolving Skins
(() => {
  const CLICK_HOURLY_LIMIT = 1000;
  const HOUR_MS = 60 * 60 * 1000;

  const CLICKER_LEVELS = [
    { level: 1,  perClick: 1,  cost: 0,      name: 'Обычный клик' },
    { level: 2,  perClick: 2,  cost: 150,    name: 'Полировка скорлупы' },
    { level: 3,  perClick: 3,  cost: 500,    name: 'Золотое напыление' },
    { level: 4,  perClick: 5,  cost: 1500,   name: 'Ювелирный пресс' },
    { level: 5,  perClick: 8,  cost: 4500,   name: 'Инкубатор JELTA' },
    { level: 6,  perClick: 12, cost: 12000,  name: 'Императорский штамп' },
    { level: 7,  perClick: 18, cost: 30000,  name: 'Плазменная скорлупа' },
    { level: 8,  perClick: 25, cost: 70000,  name: 'Квантовая наседка' },
    { level: 9,  perClick: 35, cost: 160000, name: 'Мифический реактор' },
    { level: 10, perClick: 50, cost: 350000, name: 'Абсолютное Яйцо' }
  ];

  const eggBtn = document.getElementById('clickerEggBtn');
  const arenaEl = document.getElementById('clickerArena');
  let sheenRect = document.getElementById('clickerSheenRect');
  const countEl = document.getElementById('clickerCountDisplay');
  const perClickChip = document.getElementById('clickerPerClickChip');
  if (!eggBtn || !arenaEl) return;

  const SKIN_CONFIGS = {
    1:  { c0: '#ffffff', c1: '#fff4bf', c2: '#f5c518', c3: '#9e7408', c4: '#5a3f03', stroke: '#f5c518', glow: 'rgba(245,197,24,0.28)', decor: '' },
    2:  { c0: '#ffffff', c1: '#fef3c7', c2: '#fbbf24', c3: '#b45309', c4: '#451a03', stroke: '#fde68a', glow: 'rgba(251,191,36,0.36)', decor: '<ellipse cx="90" cy="128" rx="58" ry="12" fill="none" stroke="#fffbeb" stroke-width="2" opacity="0.45"/>' },
    3:  { c0: '#ffffff', c1: '#fef08a', c2: '#eab308', c3: '#a16207', c4: '#422006', stroke: '#fef08a', glow: 'rgba(234,179,8,0.45)', decor: '<path d="M22 108 L158 88 M18 142 L162 122" stroke="#fffbeb" stroke-width="3.5" opacity="0.35"/><circle cx="128" cy="70" r="3" fill="#fff"/><circle cx="52" cy="154" r="2.5" fill="#fff"/>' },
    4:  { c0: '#fff1f2', c1: '#fda4af', c2: '#e11d48', c3: '#881337', c4: '#3b0718', stroke: '#f5c518', glow: 'rgba(225,29,72,0.45)', decor: '<path d="M18 122 Q90 144 162 122" fill="none" stroke="#f5c518" stroke-width="7"/><circle cx="54" cy="130" r="4" fill="#fff"/><circle cx="90" cy="134" r="5" fill="#38bdf8" stroke="#fff" stroke-width="1.2"/><circle cx="126" cy="130" r="4" fill="#fff"/>' },
    5:  { c0: '#ecfdf5', c1: '#6ee7b7', c2: '#10b981', c3: '#047857', c4: '#022c22', stroke: '#34d399', glow: 'rgba(16,185,129,0.5)', decor: '<path d="M40 72 L90 98 L140 72 M24 128 L90 156 L156 128" fill="none" stroke="#a7f3d0" stroke-width="2.2" opacity="0.65"/><circle cx="90" cy="98" r="5" fill="#fef08a"/><circle cx="90" cy="156" r="5" fill="#fef08a"/>' },
    6:  { c0: '#eff6ff', c1: '#93c5fd', c2: '#2563eb', c3: '#1e3a8a', c4: '#0f172a', stroke: '#f5c518', glow: 'rgba(59,130,246,0.52)', decor: '<path d="M22 115 L55 135 L90 115 L125 135 L158 115" fill="none" stroke="#f5c518" stroke-width="3.5"/>', topDecor: '<polygon points="62,28 70,8 82,20 90,4 98,20 110,8 118,28" fill="#f5c518" stroke="#12100e" stroke-width="2" stroke-linejoin="round"/>' },
    7:  { c0: '#faf5ff', c1: '#e879f9', c2: '#9333ea', c3: '#581c87', c4: '#1e0538', stroke: '#f0abfc', glow: 'rgba(192,132,252,0.58)', decor: '<polyline points="94,30 76,78 102,82 78,136 108,130 82,188" fill="none" stroke="#fef08a" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" opacity="0.9"/><polyline points="42,96 64,114 48,144" fill="none" stroke="#38bdf8" stroke-width="2.5" opacity="0.8"/>' },
    8:  { c0: '#ecfeff', c1: '#67e8f9', c2: '#06b6d4', c3: '#1d4ed8', c4: '#0f172a', stroke: '#67e8f9', glow: 'rgba(34,211,238,0.62)', decor: '<ellipse cx="90" cy="116" rx="68" ry="22" fill="none" stroke="#f0abfc" stroke-width="2.4" transform="rotate(-24 90 116)" opacity="0.85"/><ellipse cx="90" cy="116" rx="68" ry="22" fill="none" stroke="#67e8f9" stroke-width="2.4" transform="rotate(24 90 116)" opacity="0.85"/><circle cx="90" cy="116" r="10" fill="#fef08a" opacity="0.9"/>' },
    9:  { c0: '#fff7ed', c1: '#fb923c', c2: '#dc2626', c3: '#292524', c4: '#0c0a09', stroke: '#f97316', glow: 'rgba(249,115,22,0.68)', decor: '<path d="M90 22 L82 68 L104 94 L76 138 L98 176 L88 202" fill="none" stroke="#fde047" stroke-width="4" stroke-linecap="round"/><path d="M40 88 L82 104 M142 98 L102 122 M46 156 L84 146" fill="none" stroke="#fb923c" stroke-width="3" stroke-linecap="round"/><circle cx="90" cy="118" r="14" fill="#f97316" opacity="0.45"/>' },
    10: { c0: '#ffffff', c1: '#fef08a', c2: '#f5c518', c3: '#c026d3', c4: '#1e1b4b', stroke: '#fffbeb', glow: 'rgba(245,197,24,0.8)', decor: '<circle cx="52" cy="86" r="3" fill="#fff"/><circle cx="132" cy="96" r="3.5" fill="#fef08a"/><circle cx="64" cy="156" r="3" fill="#67e8f9"/><circle cx="122" cy="148" r="2.8" fill="#f0abfc"/><path d="M90 66 L98 92 L124 98 L98 106 L90 134 L82 106 L56 98 L82 92 Z" fill="#fffbeb" opacity="0.9"/>', topDecor: '<ellipse cx="90" cy="10" rx="40" ry="6.5" fill="none" stroke="#fde047" stroke-width="3.2"/><polygon points="62,28 70,11 82,20 90,6 98,20 110,11 118,28" fill="#f5c518" stroke="#fffbeb" stroke-width="1.6" stroke-linejoin="round"/>' }
  };

  function renderEggSkin(level) {
    const sk = SKIN_CONFIGS[level] || SKIN_CONFIGS[1];
    eggBtn.style.setProperty('--egg-glow', `drop-shadow(0 0 ${14 + level * 2}px ${sk.glow})`);
    eggBtn.innerHTML = `
      <svg class="clicker-egg-svg" id="clickerEggSvg" viewBox="0 0 180 220" width="180" height="220">
        <defs>
          <radialGradient id="bigClickEgg" cx="34%" cy="24%" r="72%">
            <stop offset="0%" stop-color="${sk.c0}" />
            <stop offset="18%" stop-color="${sk.c1}" />
            <stop offset="50%" stop-color="${sk.c2}" />
            <stop offset="85%" stop-color="${sk.c3}" />
            <stop offset="100%" stop-color="${sk.c4}" />
          </radialGradient>
          <clipPath id="clickEggClip">
            <path d="M90 18 C136 18 164 72 164 130 C164 176 132 208 90 208 C48 208 16 176 16 130 C16 72 44 18 90 18 Z"/>
          </clipPath>
        </defs>
        <path d="M90 18 C136 18 164 72 164 130 C164 176 132 208 90 208 C48 208 16 176 16 130 C16 72 44 18 90 18 Z"
              fill="url(#bigClickEgg)" stroke="${sk.stroke}" stroke-width="${level >= 7 ? 3 : 2.2}"/>
        <g clip-path="url(#clickEggClip)">
          ${sk.decor}
          <rect id="clickerSheenRect" x="-160" y="0" width="70" height="220" fill="rgba(255,255,255,0.55)" transform="skewX(-24)"/>
        </g>
        ${sk.topDecor || ''}
        <ellipse cx="64" cy="72" rx="14" ry="30" fill="#ffffff" opacity="0.45" transform="rotate(-18 64 72)"/>
      </svg>
    `;
    sheenRect = document.getElementById('clickerSheenRect');
  }

  const limitEl = document.createElement('div');
  limitEl.className = 'subtle-hint';
  arenaEl.appendChild(limitEl);

  const upgradeCard = document.createElement('div');
  upgradeCard.className = 'clicker-upgrade-box';
  upgradeCard.id = 'clickerUpgradeBox';
  arenaEl.appendChild(upgradeCard);

  let sheenAnim = null;
  let resetTimer = null;

  function getClickWindow() {
    const st = CasinoApp.getState();
    const now = Date.now();
    if (!st.clickerClicksHourly || typeof st.clickerClicksHourly !== 'object' || (now - (Number(st.clickerClicksHourly.windowStart) || 0)) >= HOUR_MS) {
      st.clickerClicksHourly = { windowStart: now, clicks: 0 };
    }
    return st.clickerClicksHourly;
  }

  function updateLimitUI() {
    clearTimeout(resetTimer);
    const w = getClickWindow();
    const used = Math.max(0, Number(w.clicks) || 0);
    const capped = used >= CLICK_HOURLY_LIMIT;
    if (eggBtn.disabled !== capped) eggBtn.disabled = capped;
    const remaining = Math.max(0, HOUR_MS - (Date.now() - w.windowStart));
    if (capped) {
      if (sheenAnim !== null) {
        cancelAnimationFrame(sheenAnim);
        sheenAnim = null;
        sheenRect?.setAttribute('x', '-160');
      }
      const seconds = Math.ceil(remaining / 1000);
      const mins = Math.floor(seconds / 60);
      const secs = seconds % 60;
      limitEl.style.color = '#F87171';
      limitEl.textContent = `Лимит 1 000 кликов / час достигнут. Сброс через ${mins}м ${secs}с`;
    } else {
      limitEl.style.color = '';
      limitEl.textContent = `Кликов за этот час: ${CasinoApp.formatNum(used)} / ${CasinoApp.formatNum(CLICK_HOURLY_LIMIT)}`;
    }
    if (used && !document.hidden) {
      const countdown = capped && clickerPanelEl?.classList.contains('active');
      resetTimer = setTimeout(updateLimitUI, countdown ? Math.min(1000, remaining) : remaining);
    }
    return capped;
  }

  function getCurrentLevelDef() {
    const st = CasinoApp.getState();
    const lv = Math.min(CLICKER_LEVELS.length, Math.max(1, Number(st.clickerLevel) || 1));
    return CLICKER_LEVELS[lv - 1];
  }

  function renderUpgradeUI() {
    const st = CasinoApp.getState();
    if (countEl) countEl.textContent = CasinoApp.formatNum(st.clicks || 0);
    const cur = getCurrentLevelDef();
    if (perClickChip) perClickChip.textContent = `1 клик = +${cur.perClick} 🥚 (Ур. ${cur.level})`;
    renderEggSkin(cur.level);
    const next = CLICKER_LEVELS[cur.level] || null;

    if (!next) {
      upgradeCard.innerHTML = `
        <div class="cu-info">
          <span class="cu-lvl">УР. ${cur.level} / ${CLICKER_LEVELS.length} • MAX</span>
          <strong>${cur.name}</strong>
          <small>Доход: <span class="mono-gold">+${cur.perClick}</span> золотых яиц за клик</small>
        </div>
        <span class="meta-chip" style="color:#4ADE80;border-color:rgba(74,222,128,0.4)">МАКСИМУМ</span>
      `;
      return;
    }

    upgradeCard.innerHTML = `
      <div class="cu-info">
        <span class="cu-lvl">УР. ${cur.level} / ${CLICKER_LEVELS.length} • ${cur.name}</span>
        <strong>+${cur.perClick} → <span class="mono-gold">+${next.perClick}</span> яиц/клик</strong>
        <small>Следующий уровень: ${next.name}</small>
      </div>
      <button type="button" class="btn-primary btn-sm" id="clickerUpgradeBtn">
        Улучшить • ${CasinoApp.formatNum(next.cost)}
      </button>
    `;

    upgradeCard.querySelector('#clickerUpgradeBtn').addEventListener('click', () => {
      const s = CasinoApp.getState();
      const c = getCurrentLevelDef();
      const n = CLICKER_LEVELS[c.level];
      if (!n) return;
      if (!CasinoApp.spend(n.cost)) {
        CasinoApp.toast(`Недостаточно золотых яиц (нужно ${CasinoApp.formatNum(n.cost)})`, 'error');
        return;
      }
      s.clickerLevel = n.level;
      CasinoApp.logOperation('Улучшение кликера', `Ур. ${n.level} (+${n.perClick} 🥚/клик)`, -n.cost);
      CasinoApp.saveState();
      CasinoAudio.winTier(30);
      CasinoApp.burstCrystals(18);
      CasinoApp.toast(`Кликер улучшен до Ур. ${n.level} (+${n.perClick} яиц/клик)!`, 'win');
      renderUpgradeUI();
    });
  }

  function playSheenSweep() {
    if (!sheenRect) return;
    if (sheenAnim) cancelAnimationFrame(sheenAnim);
    const start = performance.now();
    const dur = 340;
    function step(now) {
      const p = Math.min(1, (now - start) / dur);
      const x = -140 + p * 380;
      sheenRect.setAttribute('x', String(x));
      if (p < 1) sheenAnim = requestAnimationFrame(step);
      else sheenRect.setAttribute('x', '-160');
    }
    sheenAnim = requestAnimationFrame(step);
  }

  const clickerPanelEl = document.getElementById('panel-clicker');
  let saveDebounceTimer = null;
  let clickBounceTimer = null;
  let lastLimitToastMs = 0;

  function scheduleClickerSave() {
    if (saveDebounceTimer) return;
    saveDebounceTimer = setTimeout(() => {
      saveDebounceTimer = null;
      CasinoApp.saveState();
    }, 350);
  }

  function handleSingleTap(clientX, clientY, arenaRect) {
    const w = getClickWindow();
    if (w.clicks >= CLICK_HOURLY_LIMIT) {
      if (!eggBtn.disabled) updateLimitUI();
      const now = Date.now();
      if (now - lastLimitToastMs > 2500) {
        lastLimitToastMs = now;
        CasinoApp.toast('Достигнут лимит 1 000 кликов за час', 'error');
      }
      return;
    }

    w.clicks = (Number(w.clicks) || 0) + 1;

    const cur = getCurrentLevelDef();
    const gain = cur.perClick;

    const st = CasinoApp.getState();
    CasinoApp.credit(gain, false, true);
    if (CasinoApp.addFarmQuestProgress) CasinoApp.addFarmQuestProgress(gain);
    st.clicks = (st.clicks || 0) + gain;
    scheduleClickerSave();
    if (countEl) countEl.textContent = CasinoApp.formatNum(st.clicks);
    const capped = updateLimitUI();
    CasinoAudio.clickEgg(cur.level);
    if (!capped && window.innerWidth > 768) playSheenSweep();

    eggBtn.classList.add('clicked');
    if (clickBounceTimer) clearTimeout(clickBounceTimer);
    clickBounceTimer = setTimeout(() => eggBtn.classList.remove('clicked'), 65);

    const x = clientX ? clientX - arenaRect.left : arenaRect.width / 2;
    const y = clientY ? clientY - arenaRect.top - 10 : arenaRect.height / 2;

    const fl = document.createElement('div');
    fl.className = 'clicker-float';
    fl.textContent = `+${gain}`;
    fl.style.left = `${x}px`;
    fl.style.top = `${y}px`;
    arenaEl.appendChild(fl);
    setTimeout(() => fl.remove(), 580);
  }

  eggBtn.addEventListener('dblclick', e => e.preventDefault());

  // Multi-touch instant tapping (supports 2, 3, 4+ fingers simultaneously with 0ms delay!)
  eggBtn.addEventListener('touchstart', e => {
    e.preventDefault();
    const rect = arenaEl.getBoundingClientRect();
    const touches = e.changedTouches;
    for (let i = 0; i < touches.length; i++) {
      handleSingleTap(touches[i].clientX, touches[i].clientY, rect);
    }
  }, { passive: false });

  // Desktop mouse / pen instant tap (ignores touch so it never double-fires)
  eggBtn.addEventListener('pointerdown', e => {
    if (e.pointerType === 'touch') return;
    if (e.button !== 0) return;
    const rect = arenaEl.getBoundingClientRect();
    handleSingleTap(e.clientX, e.clientY, rect);
  });

  window.CasinoClicker = { refresh: () => { renderUpgradeUI(); updateLimitUI(); } };
  renderUpgradeUI();
  updateLimitUI();
  window.addEventListener('jelta:tabchange', e => {
    if (e.detail?.tab === 'clicker' || eggBtn.disabled) updateLimitUI();
  });
  document.addEventListener('visibilitychange', updateLimitUI);
  window.addEventListener('pageshow', updateLimitUI);
})();
