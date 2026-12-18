// 🎄 Новогоднее ежедневное колесо (1 вращение в день — золотые яйца или любое NFT-яйцо) + Новогодняя атмосфера сайта (гирлянда + снежинки)
(() => {
  const SECTORS = [
    { id: 'eggs_500',   label: '500 🥚',        short: '500 🥚',       type: 'eggs', amount: 500,  weight: 32.0, color: '#991b1b', accent: '#fca5a5', desc: '500 золотых яиц' },
    { id: 'nft_common', label: 'Обычное NFT',   short: '🎁 Обычн.',    type: 'nft',  rarities: ['common'], weight: 9.0,  color: '#14532d', accent: '#86efac', desc: 'Случайное Обычное NFT-яйцо' },
    { id: 'eggs_1000',  label: '1 000 🥚',      short: '1 000 🥚',     type: 'eggs', amount: 1000, weight: 24.0, color: '#1e3a5f', accent: '#93c5fd', desc: '1 000 золотых яиц' },
    { id: 'nft_rare',   label: 'Редкое NFT',    short: '❄️ Редкое',    type: 'nft',  rarities: ['rare'], weight: 5.5,  color: '#166534', accent: '#6ee7b7', desc: 'Случайное Редкое NFT-яйцо' },
    { id: 'eggs_2500',  label: '2 500 🥚',      short: '2 500 🥚',     type: 'eggs', amount: 2500, weight: 15.0, color: '#7f1d1d', accent: '#fecaca', desc: '2 500 золотых яиц' },
    { id: 'nft_epic',   label: 'Эпик NFT',      short: '✨ Эпик',      type: 'nft',  rarities: ['epic'], weight: 3.5,  color: '#4c1d95', accent: '#d8b4fe', desc: 'Случайное Эпическое NFT-яйцо' },
    { id: 'eggs_5000',  label: '5 000 🥚',      short: '5 000 🥚',     type: 'eggs', amount: 5000, weight: 8.0,  color: '#0f4c5c', accent: '#67e8f9', desc: '5 000 золотых яиц' },
    { id: 'nft_leg',    label: 'Легенда NFT',   short: '🌟 Легенда',   type: 'nft',  rarities: ['legendary'], weight: 1.8,  color: '#92400e', accent: '#fde047', desc: 'Легендарное NFT-яйцо' },
    { id: 'nft_myth',   label: 'Мифик+ NFT',    short: '🔥 Мифик+',    type: 'nft',  rarities: ['mythic', 'immortal'], weight: 1.0,  color: '#701a75', accent: '#f0abfc', desc: 'Мифическое или Бессмертное NFT' },
    { id: 'nft_jack',   label: 'Джекпот NFT',   short: '👑 Джекпот',   type: 'nft',  rarities: ['divine', 'secret'], weight: 0.2,  color: '#b45309', accent: '#fffbeb', desc: 'Абсолют JELTA или just an egg!' }
  ];

  const TOTAL_WEIGHT = SECTORS.reduce((s, x) => s + x.weight, 0);
  const SLICE_ANGLE = (Math.PI * 2) / SECTORS.length;

  const canvas = document.getElementById('nyWheelCanvas');
  const claimBtn = document.getElementById('dailyClaimBtn');
  const openBtn = document.getElementById('dailyOpenBtn');
  const openBtnTxt = openBtn ? openBtn.querySelector('.ny-wh-txt') : null;
  const statusEl = document.getElementById('dailyStatusText');
  const badgeEl = document.getElementById('dailyReadyBadge');
  const resultEl = document.getElementById('nyWheelResult');
  const legendEl = document.getElementById('nyWheelLegend');

  let wheelAngle = -Math.PI / 2;
  let spinning = false;
  let lightsPhase = 0;

  function getServerDate() {
    const ms = (window.CasinoCloud && window.CasinoCloud.now) ? window.CasinoCloud.now() : Date.now();
    return new Date(ms);
  }

  function getTodayKey() {
    const d = getServerDate();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  function getTimeUntilTomorrow() {
    const now = getServerDate();
    const next = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 0);
    const ms = Math.max(0, next.getTime() - now.getTime());
    const h = String(Math.floor(ms / 3600000)).padStart(2, '0');
    const m = String(Math.floor((ms % 3600000) / 60000)).padStart(2, '0');
    const s = String(Math.floor((ms % 60000) / 1000)).padStart(2, '0');
    return `${h}:${m}:${s}`;
  }

  function getDailyState() {
    const st = CasinoApp.getState();
    if (!st.daily || typeof st.daily !== 'object') {
      st.daily = { lastDate: '', streak: 0 };
    }
    return st.daily;
  }

  function isClaimedToday() {
    return getDailyState().lastDate === getTodayKey();
  }

  function pickWeightedSector() {
    let r = Math.random() * TOTAL_WEIGHT;
    for (let i = 0; i < SECTORS.length; i++) {
      r -= SECTORS[i].weight;
      if (r <= 0) return i;
    }
    return 0;
  }

  function pickNftForSector(sec) {
    const cat = (window.CasinoNFTs && Array.isArray(window.CasinoNFTs.catalog))
      ? window.CasinoNFTs.catalog.filter(n => !n.maxSupply && n.rarity !== 'limited' && !n.custom && !n.crafted && !n.upgradedBronze && !n.upgradedAmethyst)
      : [];
    if (!cat.length) return null;
    if (sec.id === 'nft_jack') {
      // 85% Абсолют JELTA, 15% just an egg
      const div = cat.find(n => n.rarity === 'divine');
      const secEgg = cat.find(n => n.rarity === 'secret');
      if (div && secEgg) return Math.random() < 0.15 ? secEgg : div;
      return div || secEgg || cat[cat.length - 1];
    }
    const pool = cat.filter(n => sec.rarities.includes(n.rarity));
    if (!pool.length) return cat[0];
    return pool[Math.floor(Math.random() * pool.length)];
  }

  // Sparkle particles painted directly on the festive wheel for rich glitter look
  const WHEEL_SPARKLES = Array.from({ length: 28 }, (_, i) => ({
    angle: (i / 28) * Math.PI * 2 + (i % 3) * 0.17,
    radiusFrac: 0.34 + ((i * 37) % 58) / 100,
    size: 1.8 + (i % 4) * 0.9,
    phase: i * 0.7
  }));

  function drawStarSparkle(ctx, x, y, r, color, alpha) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(x, y - r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.quadraticCurveTo(x, y, x, y + r);
    ctx.quadraticCurveTo(x, y, x - r, y);
    ctx.quadraticCurveTo(x, y, x, y - r);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawWheel(nowTs = performance.now()) {
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const size = canvas.width;
    const cx = size / 2;
    const cy = size / 2;
    const outerR = size / 2 - 12;
    const wheelR = outerR - 12;

    ctx.clearRect(0, 0, size, size);

    // Outer festive golden halo
    const halo = ctx.createRadialGradient(cx, cy, wheelR, cx, cy, outerR + 10);
    halo.addColorStop(0, 'rgba(245, 197, 24, 0.35)');
    halo.addColorStop(1, 'rgba(245, 197, 24, 0)');
    ctx.beginPath();
    ctx.arc(cx, cy, outerR + 10, 0, Math.PI * 2);
    ctx.fillStyle = halo;
    ctx.fill();

    // Outer festive gold/ruby metallic rim
    const rimGrad = ctx.createRadialGradient(cx - 24, cy - 24, wheelR - 6, cx, cy, outerR + 4);
    rimGrad.addColorStop(0, '#fffbeb');
    rimGrad.addColorStop(0.35, '#f5c518');
    rimGrad.addColorStop(0.75, '#b45309');
    rimGrad.addColorStop(1, '#7f1d1d');
    ctx.beginPath();
    ctx.arc(cx, cy, outerR, 0, Math.PI * 2);
    ctx.fillStyle = rimGrad;
    ctx.fill();

    // Sectors with lush radial sheen & glitter
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(wheelAngle);

    for (let i = 0; i < SECTORS.length; i++) {
      const sec = SECTORS[i];
      const a0 = i * SLICE_ANGLE;
      const a1 = a0 + SLICE_ANGLE;

      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, wheelR, a0, a1);
      ctx.closePath();

      const secGrad = ctx.createRadialGradient(0, 0, 14, 0, 0, wheelR);
      secGrad.addColorStop(0, '#181410');
      secGrad.addColorStop(0.35, sec.color);
      secGrad.addColorStop(1, sec.color);
      ctx.fillStyle = secGrad;
      ctx.fill();

      // Glossy outer highlight arc
      ctx.strokeStyle = 'rgba(254, 240, 138, 0.72)';
      ctx.lineWidth = 1.6;
      ctx.stroke();

      // Label with crisp shadow
      ctx.save();
      ctx.rotate(a0 + SLICE_ANGLE / 2);
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      ctx.shadowColor = 'rgba(0,0,0,0.85)';
      ctx.shadowBlur = 4;
      ctx.fillStyle = sec.accent;
      ctx.font = '800 11.8px Inter, system-ui, sans-serif';
      ctx.fillText(sec.short, wheelR - 13, 0);
      ctx.restore();
    }

    // Rotating 4-point star sparkles across the wheel surface
    for (const sp of WHEEL_SPARKLES) {
      const tw = 0.25 + 0.75 * (0.5 + 0.5 * Math.sin(nowTs * 0.005 + sp.phase));
      const sx = Math.cos(sp.angle) * (wheelR * sp.radiusFrac);
      const sy = Math.sin(sp.angle) * (wheelR * sp.radiusFrac);
      drawStarSparkle(ctx, sx, sy, sp.size * (0.85 + tw * 0.55), '#fffbeb', tw * 0.85);
    }
    ctx.restore();

    // Inner bevel ring
    ctx.beginPath();
    ctx.arc(cx, cy, wheelR, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255, 251, 235, 0.55)';
    ctx.lineWidth = 2;
    ctx.stroke();

    // 24 Twinkling Christmas rim lights with soft glow
    const bulbColors = ['#fde047', '#f87171', '#4ade80', '#38bdf8'];
    for (let i = 0; i < 24; i++) {
      const ang = (i / 24) * Math.PI * 2;
      const bx = cx + Math.cos(ang) * (outerR - 5.5);
      const by = cy + Math.sin(ang) * (outerR - 5.5);
      const lit = ((i + lightsPhase) % 2) === 0;
      ctx.save();
      if (lit) {
        ctx.shadowColor = bulbColors[i % bulbColors.length];
        ctx.shadowBlur = 9;
      }
      ctx.beginPath();
      ctx.arc(bx, by, lit ? 3.8 : 2.5, 0, Math.PI * 2);
      ctx.fillStyle = lit ? bulbColors[i % bulbColors.length] : 'rgba(255,255,255,0.25)';
      ctx.fill();
      ctx.restore();
    }

    // Center festive snowflake/gold medallion hub
    ctx.save();
    ctx.shadowColor = 'rgba(245, 197, 24, 0.7)';
    ctx.shadowBlur = 14;
    ctx.beginPath();
    ctx.arc(cx, cy, 26, 0, Math.PI * 2);
    const hubGrad = ctx.createRadialGradient(cx - 6, cy - 6, 3, cx, cy, 26);
    hubGrad.addColorStop(0, '#ffffff');
    hubGrad.addColorStop(0.42, '#fde047');
    hubGrad.addColorStop(0.85, '#d97706');
    hubGrad.addColorStop(1, '#78350f');
    ctx.fillStyle = hubGrad;
    ctx.fill();
    ctx.strokeStyle = '#fffbeb';
    ctx.lineWidth = 2.2;
    ctx.stroke();
    ctx.restore();

    ctx.fillStyle = '#12100e';
    ctx.font = '700 18px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('❄️', cx, cy + 1);
  }

  function renderLegend() {
    if (!legendEl) return;
    legendEl.innerHTML = SECTORS.map(s => `
      <span class="ny-legend-chip" style="border-color:${s.accent}55">
        <i class="ny-legend-dot" style="background:${s.color};border:1px solid ${s.accent}"></i>
        <span>${s.label}</span>
        <small>${s.weight}%</small>
      </span>
    `).join('');
  }

  function updateUI() {
    const claimed = isClaimedToday();
    const timerStr = getTimeUntilTomorrow();
    if (badgeEl) badgeEl.classList.toggle('hidden', claimed);

    if (openBtn) {
      openBtn.classList.toggle('ny-wheel-done', claimed);
      if (openBtnTxt) {
        openBtnTxt.textContent = claimed ? timerStr : 'Колесо';
      }
    }

    if (!claimBtn) return;
    if (spinning) {
      claimBtn.disabled = true;
      claimBtn.textContent = '❄️ КОЛЕСО КРУТИТСЯ…';
      return;
    }

    if (claimed) {
      claimBtn.disabled = true;
      claimBtn.textContent = `Следующее вращение через ${timerStr}`;
      if (statusEl) statusEl.textContent = 'Вы уже крутили Новогоднее колесо сегодня — возвращайтесь завтра!';
    } else {
      claimBtn.disabled = false;
      claimBtn.textContent = '🎄 КРУТИТЬ КОЛЕСО';
      if (statusEl) statusEl.textContent = '1 бесплатное вращение каждый день — золотые яйца или любое NFT-яйцо!';
    }
  }

  function spinWheel() {
    if (spinning || isClaimedToday()) return;

    // Lock today's spin immediately so reload mid-spin cannot re-spin
    const d = getDailyState();
    d.lastDate = getTodayKey();
    d.streak = (Number(d.streak) || 0) + 1;
    CasinoApp.saveState();

    spinning = true;
    if (resultEl) {
      resultEl.classList.add('hidden');
      resultEl.innerHTML = '';
    }
    updateUI();
    CasinoAudio.chip();

    const winIdx = pickWeightedSector();
    const sec = SECTORS[winIdx];

    // Pointer is at -Math.PI / 2 (top). Sector i center is at wheelAngle + (i + 0.5) * SLICE_ANGLE.
    // We want wheelAngle_end + (winIdx + 0.5) * SLICE_ANGLE === -Math.PI / 2 (mod 2π)
    const jitter = (Math.random() - 0.5) * SLICE_ANGLE * 0.62;
    const targetMod = ((-Math.PI / 2 - (winIdx + 0.5) * SLICE_ANGLE + jitter) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2);
    const curMod = ((wheelAngle % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
    let delta = targetMod - curMod;
    if (delta < 0) delta += Math.PI * 2;
    const extraSpins = (6 + Math.floor(Math.random() * 2)) * Math.PI * 2;

    const startAngle = wheelAngle;
    const totalDelta = extraSpins + delta;
    const duration = 4800;
    const t0 = performance.now();
    let lastTickSlice = -1;

    function frame(now) {
      const p = Math.min(1, (now - t0) / duration);
      const ease = 1 - Math.pow(1 - p, 4);
      wheelAngle = startAngle + totalDelta * ease;

      const curSlice = Math.floor((((-Math.PI / 2 - wheelAngle) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2)) / SLICE_ANGLE);
      if (curSlice !== lastTickSlice) {
        lastTickSlice = curSlice;
        CasinoAudio.tick();
      }

      drawWheel();

      if (p < 1) {
        requestAnimationFrame(frame);
      } else {
        spinning = false;
        awardPrize(sec);
        updateUI();
      }
    }

    requestAnimationFrame(frame);
  }

  function awardPrize(sec) {
    if (sec.type === 'eggs') {
      CasinoApp.credit(sec.amount, false);
      CasinoApp.recordGame('Новогоднее колесо', sec.desc, 0, sec.amount);
      CasinoAudio.winTier(sec.amount >= 2500 ? 15 : 35);
      CasinoApp.burstCrystals(sec.amount >= 2500 ? 45 : 26);
      CasinoApp.toast(`🎄 Новогоднее колесо: +${CasinoApp.formatNum(sec.amount)} золотых яиц!`, 'win');
      if (resultEl) {
        resultEl.innerHTML = `
          <div class="ny-res-icon">🥚</div>
          <div class="ny-res-copy">
            <strong>+${CasinoApp.formatNum(sec.amount)} золотых яиц!</strong>
            <small>Зачислено на ваш баланс • С наступающим!</small>
          </div>
        `;
        resultEl.classList.remove('hidden');
      }
      return;
    }

    const nft = pickNftForSector(sec);
    if (!nft) {
      CasinoApp.credit(1000, false);
      return;
    }

    const st = CasinoApp.getState();
    if (!Array.isArray(st.nfts)) st.nfts = [];
    const inst = (window.CasinoNFTs && window.CasinoNFTs.createNftInstance)
      ? window.CasinoNFTs.createNftInstance(nft.id)
      : { uid: `${nft.id}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`, id: nft.id, serial: 1 + Math.floor(Math.random() * 10000) };
    st.nfts.push(inst);
    CasinoApp.saveState();
    if (window.CasinoNFTs && window.CasinoNFTs.refreshAll) window.CasinoNFTs.refreshAll();

    const rarityLabel = (window.CasinoNFTs && window.CasinoNFTs.rarityLabels && window.CasinoNFTs.rarityLabels[nft.rarity]) || nft.rarity;
    CasinoApp.recordGame('Новогоднее колесо', `NFT: ${nft.name}`, 0, nft.price);

    const isBig = ['epic', 'legendary', 'mythic', 'immortal', 'divine', 'secret'].includes(nft.rarity);
    if (isBig) {
      CasinoApp.celebrateWin(0.5, { skipPercent: true, kicker: '🎄 НОВОГОДНЕЕ КОЛЕСО', title: nft.name.toUpperCase() });
      if (window.CasinoCloud && window.CasinoCloud.postFeed) {
        window.CasinoCloud.postFeed(`🎄 выбил NFT «${nft.name}» (${CasinoApp.formatNum(nft.price)} 🥚) в Новогоднем колесе!`, 'nft');
      }
    } else {
      CasinoAudio.winTier(20);
      CasinoApp.burstCrystals(35);
    }

    CasinoApp.toast(`🎄 Выпало NFT-яйцо: ${nft.name} (${CasinoApp.formatNum(nft.price)} 🥚)!`, 'win');
    if (resultEl) {
      const svg = (window.CasinoNFTs && window.CasinoNFTs.renderNftSVG) ? window.CasinoNFTs.renderNftSVG(nft, 58) : '🥚';
      resultEl.innerHTML = `
        <div class="ny-res-nft">${svg}</div>
        <div class="ny-res-copy">
          <strong>🎄 ${nft.name}</strong>
          <small>${rarityLabel} • Стоимость: ${CasinoApp.formatNum(nft.price)} 🥚 (добавлено в Мои NFT)</small>
        </div>
      `;
      resultEl.classList.remove('hidden');
    }
  }

  if (claimBtn) {
    claimBtn.addEventListener('click', spinWheel);
  }

  // Twinkle wheel lights & sparkles smoothly when modal is open
  setInterval(() => {
    lightsPhase = (lightsPhase + 1) % 2;
    updateUI();
  }, 700);

  const dailyModalEl = document.getElementById('dailyModal');
  const dailyOpenBtnEl = document.getElementById('dailyOpenBtn');
  let dailyRafId = null;
  function idleSparkleLoop(nowTs) {
    if (!dailyModalEl || dailyModalEl.classList.contains('hidden') || document.hidden) {
      dailyRafId = null;
      return;
    }
    if (!spinning) drawWheel(nowTs);
    dailyRafId = requestAnimationFrame(idleSparkleLoop);
  }
  function wakeDailyLoop() {
    if (!dailyRafId && dailyModalEl && !dailyModalEl.classList.contains('hidden')) {
      dailyRafId = requestAnimationFrame(idleSparkleLoop);
    }
  }
  dailyOpenBtnEl?.addEventListener('click', () => setTimeout(wakeDailyLoop, 40));

  renderLegend();
  drawWheel();
  updateUI();

  window.CasinoDaily = {
    open: () => {
      updateUI();
      drawWheel();
    },
    refresh: updateUI
  };

  // ==================== GLOBAL NEW YEAR GARLAND & SNOWFALL ====================
  let lastGarlandWidth = 0;
  function initNewYearGarland() {
    const el = document.getElementById('nyGarland');
    if (!el) return;
    const w = window.innerWidth;
    if (Math.abs(w - lastGarlandWidth) < 24 && el.childElementCount > 0) return;
    lastGarlandWidth = w;
    const isMobile = w <= 768;
    const count = isMobile
      ? Math.max(8, Math.min(14, Math.floor(w / 44)))
      : Math.max(12, Math.min(28, Math.floor(w / 56)));
    const colors = ['red', 'gold', 'green', 'blue'];
    let html = '<div class="ny-wire"></div>';
    for (let i = 0; i < count; i++) {
      const col = colors[i % colors.length];
      const delay = ((i % 4) * 0.5).toFixed(2);
      html += `<span class="ny-bulb ny-bulb-${col}" style="animation-delay:${delay}s"></span>`;
    }
    el.innerHTML = html;
  }

  function initSnowfall() {
    const snowCanvas = document.getElementById('snowCanvas');
    if (!snowCanvas) return;
    // Skip full-screen alpha snow overlay on mobile phones so Android WebView / Telegram browser stays locked at 60fps
    if (window.innerWidth <= 768) {
      snowCanvas.style.display = 'none';
      return;
    }
    const sctx = snowCanvas.getContext('2d');
    let W = 0, H = 0;
    let lastW = 0;
    let isMobile = window.innerWidth <= 768;

    function resize(force = false) {
      const nw = window.innerWidth;
      const nh = window.innerHeight;
      if (!force && isMobile && Math.abs(nw - lastW) < 10) return;
      lastW = nw;
      isMobile = nw <= 768;
      if (isMobile) {
        snowCanvas.style.display = 'none';
        return;
      }
      snowCanvas.style.display = '';
      W = snowCanvas.width = nw;
      H = snowCanvas.height = nh;
    }
    resize(true);
    if (isMobile) return; // Zero 60fps rAF overhead on phones!

    let resizeTimer = null;
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        resize(false);
        initNewYearGarland();
      }, 250);
    }, { passive: true });

    const flakeCount = 14;
    const flakes = Array.from({ length: flakeCount }, () => ({
      x: Math.random() * W,
      y: Math.random() * H,
      r: 1.2 + Math.random() * 2.1,
      vy: 0.4 + Math.random() * 0.7,
      vx: (Math.random() - 0.5) * 0.3,
      phase: Math.random() * Math.PI * 2
    }));

    const HEAVY_CANVAS_TABS = new Set(['flappy', 'tower', 'panflip', 'plinko', 'gudetama', 'eggcrash', 'gram']);
    let snowPausedByGame = false;
    function syncSnowPause() {
      const activePanel = document.querySelector('.game-panel.active');
      const tabId = activePanel ? activePanel.id.replace('panel-', '') : '';
      snowPausedByGame = HEAVY_CANVAS_TABS.has(tabId);
      if (snowPausedByGame && sctx) sctx.clearRect(0, 0, W, H);
    }
    window.addEventListener('jelta:tabchange', syncSnowPause);
    syncSnowPause();

    let lastDraw = 0;
    function tick(t) {
      const frameGap = 60;
      if (!isMobile && !snowPausedByGame && !document.hidden && !document.body.classList.contains('has-farm-fs') && (t - lastDraw) >= frameGap) {
        const anyModalOpen = Boolean(document.querySelector('.modal-backdrop:not(.hidden)'));
        if (!anyModalOpen) {
          lastDraw = t;
          sctx.clearRect(0, 0, W, H);
          sctx.fillStyle = 'rgba(241, 245, 249, 0.42)';
          sctx.beginPath();
          const step = 1.8;
          for (const f of flakes) {
            f.y += f.vy * step;
            f.x += (f.vx + Math.sin(t * 0.0008 + f.phase) * 0.24) * step;
            if (f.y > H + 6) {
              f.y = -6;
              f.x = Math.random() * W;
            }
            if (f.x < -6) f.x = W + 6;
            if (f.x > W + 6) f.x = -6;

            sctx.moveTo(f.x + f.r, f.y);
            sctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
          }
          sctx.fill();
        }
      }
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  initNewYearGarland();
  initSnowfall();
})();
