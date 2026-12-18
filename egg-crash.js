// Rolling Egg Crash ("Яйцо-краш") — Unified % Slider + NFT Stake, Live NFT Tier Conversion, Lightweight Canvas Animation (99% RTP)
(() => {
  const canvas = document.getElementById('eggCrashCanvas');
  const multEl = document.getElementById('crashMultDisplay');
  const statusEl = document.getElementById('crashStatusText');
  const livePrizeEl = document.getElementById('crashLivePrize');
  const historyEl = document.getElementById('crashHistory');
  const pctSlider = document.getElementById('crashPctSlider');
  const pctLabel = document.getElementById('crashPctLabel');
  const eggsAmountLabel = document.getElementById('crashEggsAmount');
  const totalStakeLabel = document.getElementById('crashTotalStake');
  const nftPicker = document.getElementById('crashNftPicker');
  const actionBtn = document.getElementById('crashActionBtn');
  const watchBtn = document.getElementById('crashWatchBtn');
  const buyNftBtn = document.getElementById('crashBuyNftBtn');
  const toggleAllNftBtn = document.getElementById('crashToggleAllNftBtn');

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

  if (toggleAllNftBtn) {
    toggleAllNftBtn.addEventListener('click', () => {
      if (phase === 'running') return;
      const eligible = getEligibleOwnedNfts();
      if (eligible.length === 0) {
        const hasAny = (CasinoApp.getState().nfts || []).length > 0;
        if (hasAny) {
          CasinoAudio.eggCrack();
          CasinoApp.toast('❄️ Лимитные NFT-яйца нельзя ставить в играх казино!', 'error');
        }
        return;
      }
      CasinoAudio.chip();
      if (selectedNftUids.size === eligible.length) {
        selectedNftUids.clear();
      } else {
        eligible.forEach(x => selectedNftUids.add(x.uid));
      }
      renderNftPicker();
      updateBetSummary();
    });
  }

  if (buyNftBtn) {
    buyNftBtn.addEventListener('click', () => {
      CasinoAudio.chip();
      CasinoApp.openModal('nftModal');
      const shopSub = document.querySelector('#nftSubtabs .subtab-btn[data-sub="shop"]');
      if (shopSub) shopSub.click();
    });
  }

  if (!canvas || !actionBtn) return;
  const ctx = canvas.getContext('2d');
  const LOGICAL_W = canvas.width;
  const LOGICAL_H = canvas.height;
  const DPR = (window.innerWidth <= 768) ? 1 : Math.min(1.5, Math.max(1.25, window.devicePixelRatio || 1.25));
  canvas.width = Math.round(LOGICAL_W * DPR);
  canvas.height = Math.round(LOGICAL_H * DPR);
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);

  let phase = 'idle'; // 'idle' | 'running' | 'crashed' | 'cashed' | 'watching'
  const selectedNftUids = new Set();
  let betPct = 20;
  let activeStake = 0;
  let crashPoint = 2.0;
  let cashedAtMult = 1.0;
  let currentMult = 1.0;
  let runStartTime = 0;
  // 10 Distinct Cosmic / Space Backdrops for Egg Crash (ultra-fast 60fps!)
  const CRASH_SPACES = [
    { name: 'Глубокий космос',   c0: '#050814', c1: '#0d152b', c2: '#14111c', kind: 'deep',    acc: '#38bdf8' },
    { name: 'Туманность Ориона', c0: '#0b0418', c1: '#2e1065', c2: '#500724', kind: 'nebula',  acc: '#e879f9' },
    { name: 'Кольца Сатурна',    c0: '#0c0806', c1: '#291a0d', c2: '#422006', kind: 'saturn',  acc: '#fde047' },
    { name: 'Чёрная Дыра',       c0: '#020204', c1: '#09090b', c2: '#1c0a04', kind: 'bh',      acc: '#f97316' },
    { name: 'Метеоритный дождь', c0: '#040b1a', c1: '#0f172a', c2: '#1e1b4b', kind: 'meteor',  acc: '#7dd3fc' },
    { name: 'Орбита Марса',      c0: '#0a0406', c1: '#3b0a0a', c2: '#7f1d1d', kind: 'mars',    acc: '#fb7185' },
    { name: 'Квазар-Импульс',    c0: '#020c18', c1: '#082f49', c2: '#164e63', kind: 'quasar',  acc: '#22d3ee' },
    { name: 'Изумрудная Галактика', c0: '#02120e', c1: '#064e3b', c2: '#0f172a', kind: 'emerald', acc: '#34d399' },
    { name: 'Солнечная корона',  c0: '#060408', c1: '#2b0d06', c2: '#7c2d12', kind: 'corona',  acc: '#fbbf24' },
    { name: 'Призма Вселенной',  c0: '#09061a', c1: '#1e1b4b', c2: '#312e81', kind: 'prism',   acc: '#c084fc' }
  ];
  let bgThemeIdx = Math.floor(Math.random() * CRASH_SPACES.length);
  let hasPlayedFirstRun = false;

  function pickNextSpace(prev) {
    let idx = Math.floor(Math.random() * CRASH_SPACES.length);
    if (idx === prev) idx = (idx + 1 + Math.floor(Math.random() * (CRASH_SPACES.length - 1))) % CRASH_SPACES.length;
    return idx;
  }

  function drawSpaceBackdrop(w, h, nowTs) {
    const sp = CRASH_SPACES[bgThemeIdx] || CRASH_SPACES[0];
    const t = nowTs * 0.001;
    const bgGrad = ctx.createLinearGradient(0, 0, 0, h);
    bgGrad.addColorStop(0, sp.c0);
    bgGrad.addColorStop(0.55, sp.c1);
    bgGrad.addColorStop(1, sp.c2);
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, w, h);

    ctx.save();
    if (sp.kind === 'saturn') {
      ctx.strokeStyle = 'rgba(253, 224, 71, 0.32)'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.ellipse(w * 0.78, h * 0.28, 52, 13, -0.32, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = 'rgba(217, 119, 6, 0.42)';
      ctx.beginPath(); ctx.arc(w * 0.78, h * 0.28, 22, 0, Math.PI * 2); ctx.fill();
    } else if (sp.kind === 'bh') {
      ctx.strokeStyle = 'rgba(249, 115, 22, 0.48)'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.ellipse(w * 0.74, h * 0.34, 46, 12, -0.25, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = '#000000';
      ctx.beginPath(); ctx.arc(w * 0.74, h * 0.34, 20, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(254, 240, 138, 0.65)'; ctx.lineWidth = 1.6; ctx.stroke();
    } else if (sp.kind === 'mars' || sp.kind === 'corona') {
      ctx.fillStyle = sp.kind === 'mars' ? 'rgba(185, 28, 28, 0.36)' : 'rgba(245, 158, 11, 0.28)';
      ctx.beginPath(); ctx.arc(w * 0.5, h + 115, 165, 0, Math.PI * 2); ctx.fill();
    } else if (sp.kind === 'quasar') {
      ctx.strokeStyle = 'rgba(34, 211, 238, 0.2)'; ctx.lineWidth = 10;
      ctx.beginPath(); ctx.moveTo(w * 0.15, h * 0.12); ctx.lineTo(w * 0.85, h * 0.88); ctx.stroke();
      ctx.fillStyle = 'rgba(103, 232, 249, 0.45)';
      ctx.beginPath(); ctx.arc(w * 0.5, h * 0.5, 14, 0, Math.PI * 2); ctx.fill();
    } else if (sp.kind === 'meteor') {
      ctx.strokeStyle = 'rgba(186, 230, 253, 0.45)'; ctx.lineWidth = 1.6; ctx.lineCap = 'round';
      for (let m = 0; m < 4; m++) {
        const mx = ((m * 150 + t * 140) % (w + 80)) - 40;
        const my = ((m * 67 + t * 90) % (h + 40)) - 20;
        ctx.beginPath(); ctx.moveTo(mx, my); ctx.lineTo(mx - 26, my - 16); ctx.stroke();
      }
    } else if (sp.kind === 'nebula' || sp.kind === 'emerald' || sp.kind === 'prism') {
      ctx.fillStyle = sp.kind === 'emerald' ? 'rgba(52,211,153,0.14)' : (sp.kind === 'prism' ? 'rgba(56,189,248,0.14)' : 'rgba(232,121,249,0.16)');
      ctx.beginPath(); ctx.ellipse(w * 0.35, h * 0.35, 110, 48, -0.3, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = sp.kind === 'prism' ? 'rgba(244,114,182,0.14)' : 'rgba(99,102,241,0.14)';
      ctx.beginPath(); ctx.ellipse(w * 0.72, h * 0.62, 95, 42, 0.25, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }
  let animFrame = null;
  let eggAngle = 0;
  let crashAnimT = 0;
  const sparks = [];
  const bgStars = Array.from({ length: 34 }, (_, i) => ({
    x: ((i * 73) % 100) / 100,
    y: ((i * 41) % 100) / 100,
    r: 0.9 + (i % 3) * 0.65,
    tw: i * 0.9,
    col: i % 5 === 0 ? '#7dd3fc' : (i % 7 === 0 ? '#fde047' : '#ffffff')
  }));

  function getSortedCatalog() {
    if (!window.CasinoNFTs || !Array.isArray(window.CasinoNFTs.catalog)) return [];
    return window.CasinoNFTs.catalog
      .filter(n => n && !n.maxSupply && n.rarity !== 'limited' && !n.custom && !n.crafted && !n.upgradedBronze && !n.upgradedAmethyst)
      .sort((a, b) => a.price - b.price);
  }

  function convertValueToPrize(val) {
    const sorted = getSortedCatalog();
    if (sorted.length === 0 || val < sorted[0].price) {
      return { nft: null, eggs: Math.max(0, Math.round(val)) };
    }
    let best = sorted[0];
    for (let i = 0; i < sorted.length; i++) {
      if (sorted[i].price <= val) best = sorted[i];
      else break;
    }
    return { nft: best, eggs: Math.max(0, Math.round(val - best.price)) };
  }

  function getPendingStake() {
    const bal = CasinoApp.getBalance();
    const coinStake = Math.floor((bal * betPct) / 100);
    const st = CasinoApp.getState();
    const nftItems = st.nfts.filter(x => {
      if (!selectedNftUids.has(x.uid)) return false;
      const d = window.CasinoNFTs ? window.CasinoNFTs.getNftDef(x.id) : null;
      return d && !isLimitedNft(d);
    });
    let nftVal = 0;
    nftItems.forEach(item => {
      const d = window.CasinoNFTs ? window.CasinoNFTs.getNftDef(item.id) : null;
      if (d) nftVal += d.price;
    });
    return { coinStake, nftItems, total: coinStake + nftVal };
  }

  function renderLivePrize(val) {
    if (!livePrizeEl) return;
    if (phase !== 'running' && phase !== 'watching') {
      livePrizeEl.classList.add('hidden');
      return;
    }
    livePrizeEl.classList.remove('hidden');
    if (val <= 0) {
      livePrizeEl.innerHTML = '';
      return;
    }
    const prize = convertValueToPrize(val);
    if (prize.nft && window.CasinoNFTs) {
      const extra = prize.eggs > 0 ? ` <span class="mono-gold">+ ${CasinoApp.formatNum(prize.eggs)} 🥚</span>` : '';
      livePrizeEl.innerHTML = `
        <div class="crash-prize-chip">
          ${window.CasinoNFTs.renderNftSVG(prize.nft, 34)}
          <span>NFT <strong>«${prize.nft.name}»</strong>${extra}</span>
        </div>
      `;
    } else {
      livePrizeEl.innerHTML = `
        <div class="crash-prize-chip">
          <svg width="20" height="20"><use href="#icon-crystal"/></svg>
          <strong class="mono-gold">${CasinoApp.formatNum(prize.eggs)} золотых яиц</strong>
        </div>
      `;
    }
  }

  function renderNftPicker() {
    if (!nftPicker || !window.CasinoNFTs) return;
    const st = CasinoApp.getState();
    const eligible = getEligibleOwnedNfts();
    const eligibleSet = new Set(eligible.map(x => x.uid));
    for (const uid of [...selectedNftUids]) {
      if (!eligibleSet.has(uid)) selectedNftUids.delete(uid);
    }
    nftPicker.innerHTML = '';
    if (st.nfts.length === 0) {
      nftPicker.innerHTML = '<div class="subtle-hint" style="grid-column:1/-1;margin:4px 0">У вас нет NFT яиц — ставьте золотые яйца ползунком выше</div>';
      return;
    }
    st.nfts.forEach(item => {
      const def = window.CasinoNFTs.getNftDef(item.id);
      if (!def) return;
      const locked = isLimitedNft(def);
      const isSel = !locked && selectedNftUids.has(item.uid);
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `nft-pick-item${isSel ? ' active' : ''}${locked ? ' nft-locked' : ''}`;
      btn.disabled = phase === 'running';
      btn.innerHTML = `${window.CasinoNFTs.renderNftSVG(def, 34)}<span>${def.name}</span><small>${locked ? '❄️ Лимитку нельзя' : `#${item.serial || '—'} • ${CasinoApp.formatNum(def.price)}`}</small>`;
      btn.addEventListener('click', () => {
        if (phase === 'running') return;
        if (locked) {
          CasinoAudio.eggCrack();
          CasinoApp.toast('❄️ Лимитные NFT-яйца нельзя ставить в играх казино!', 'error');
          return;
        }
        CasinoAudio.chip();
        if (isSel) selectedNftUids.delete(item.uid);
        else selectedNftUids.add(item.uid);
        renderNftPicker();
        updateBetSummary();
      });
      nftPicker.appendChild(btn);
    });
    if (toggleAllNftBtn) {
      const allSel = eligible.length > 0 && selectedNftUids.size === eligible.length;
      toggleAllNftBtn.textContent = allSel ? 'Снять все' : 'Выбрать все';
    }
  }

  function updateBetSummary() {
    const { coinStake, total } = getPendingStake();
    if (pctLabel) pctLabel.textContent = `${betPct}%`;
    if (eggsAmountLabel) eggsAmountLabel.textContent = CasinoApp.formatNum(coinStake);
    if (totalStakeLabel) totalStakeLabel.textContent = CasinoApp.formatNum(total);
    if (phase !== 'running') {
      if (livePrizeEl && phase !== 'watching') livePrizeEl.classList.add('hidden');
      actionBtn.textContent = total > 0 ? `ЗАПУСТИТЬ ЯЙЦО (${CasinoApp.formatNum(total)} 🥚)` : 'ВЫБЕРИТЕ СТАВКУ';
      actionBtn.className = 'btn-primary btn-large';
    }
  }

  function pushCrashHistory(mult, win) {
    if (!historyEl) return;
    const pill = document.createElement('span');
    pill.className = `uh-pill ${win ? 'win' : 'lose'}`;
    pill.textContent = `×${mult.toFixed(2)}`;
    historyEl.prepend(pill);
    while (historyEl.children.length > 10) historyEl.lastElementChild.remove();
  }

  // ==================== SPACE EGG-ROCKET & FRIED EGG CRASH RENDERER ====================
  function drawScene() {
    const w = LOGICAL_W;
    const h = LOGICAL_H;
    const nowTs = performance.now();
    ctx.clearRect(0, 0, w, h);

    // 10 distinct cosmic/space backdrops (random every flight!)
    drawSpaceBackdrop(w, h, nowTs);

    // Subtle horizontal grid lines
    ctx.strokeStyle = 'rgba(125, 211, 252, 0.055)';
    ctx.lineWidth = 1;
    for (let i = 1; i < 4; i++) {
      const y = (h / 4) * i;
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
    }

    // Twinkling space stars (scroll gently during flight)
    const starDrift = (phase === 'running' || phase === 'watching') ? ((nowTs - runStartTime) * 0.025) : 0;
    for (const s of bgStars) {
      const sx = ((s.x * w - starDrift * s.r) % w + w) % w;
      const sy = ((s.y * h + starDrift * 0.35 * s.r) % h + h) % h;
      const alpha = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(nowTs * 0.004 + s.tw));
      ctx.globalAlpha = alpha;
      ctx.fillStyle = s.col;
      ctx.beginPath();
      ctx.arc(sx, sy, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Progress along ascending curve (0..1)
    const prog = phase === 'idle' ? 0.08 : Math.min(0.86, Math.log(Math.max(1, currentMult)) / Math.log(12) + 0.1);
    const startX = 34, startY = h - 34;
    const endX = startX + (w - 94) * prog;
    const endY = startY - (h - 92) * Math.pow(prog, 1.15);

    const cpX = startX + (endX - startX) * 0.56;
    const cpY = startY;

    // Glowing plasma-gold trajectory curve
    const lineGrad = ctx.createLinearGradient(startX, startY, endX, endY);
    if (phase === 'crashed') {
      lineGrad.addColorStop(0, '#7f1d1d');
      lineGrad.addColorStop(1, '#ef4444');
    } else {
      lineGrad.addColorStop(0, '#2563eb');
      lineGrad.addColorStop(0.55, '#38bdf8');
      lineGrad.addColorStop(1, '#fde047');
    }

    ctx.beginPath();
    ctx.moveTo(startX, startY);
    ctx.quadraticCurveTo(cpX, cpY, endX, endY);
    ctx.strokeStyle = lineGrad;
    ctx.lineWidth = 3.6;
    ctx.lineCap = 'round';
    ctx.stroke();

    // Soft area fill under curve
    ctx.lineTo(endX, startY);
    ctx.lineTo(startX, startY);
    ctx.closePath();
    const areaGrad = ctx.createLinearGradient(0, endY, 0, startY);
    if (phase === 'crashed') {
      areaGrad.addColorStop(0, 'rgba(239, 68, 68, 0.24)');
      areaGrad.addColorStop(1, 'rgba(239, 68, 68, 0)');
    } else {
      areaGrad.addColorStop(0, 'rgba(56, 189, 248, 0.22)');
      areaGrad.addColorStop(1, 'rgba(56, 189, 248, 0)');
    }
    ctx.fillStyle = areaGrad;
    ctx.fill();

    // Emit live plasma sparks while flying
    if ((phase === 'running' || phase === 'watching') && sparks.length < 36) {
      sparks.push({
        x: endX - 10 + (Math.random() - 0.5) * 6,
        y: endY + 4 + (Math.random() - 0.5) * 6,
        vx: -1.8 - Math.random() * 2.2,
        vy: 0.8 + Math.random() * 1.8,
        r: 1.5 + Math.random() * 2.3,
        life: 0.9,
        col: Math.random() < 0.5 ? '#38bdf8' : (Math.random() < 0.6 ? '#e0f2fe' : '#fde047')
      });
    }

    // Draw trail sparks
    for (let i = sparks.length - 1; i >= 0; i--) {
      const sp = sparks[i];
      sp.x += sp.vx;
      sp.y += sp.vy;
      sp.life -= 0.04;
      if (sp.life <= 0) { sparks.splice(i, 1); continue; }
      ctx.globalAlpha = sp.life;
      ctx.fillStyle = sp.col;
      ctx.beginPath();
      ctx.arc(sp.x, sp.y, sp.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    const shipX = endX;
    const shipY = endY - 8;

    if (phase === 'crashed') {
      // ==================== BOOM -> SIZZLING FRIED EGG ("ЯИЧНИЦА") ====================
      const spread = Math.min(1, crashAnimT);

      // Expanding fiery explosion flash ring
      if (spread < 0.95) {
        ctx.save();
        ctx.globalAlpha = Math.max(0, 1 - spread);
        const boomR = 14 + spread * 58;
        const boomGrad = ctx.createRadialGradient(shipX, shipY, 2, shipX, shipY, boomR);
        boomGrad.addColorStop(0, '#ffffff');
        boomGrad.addColorStop(0.35, '#fde047');
        boomGrad.addColorStop(0.7, '#f97316');
        boomGrad.addColorStop(1, 'rgba(239, 68, 68, 0)');
        ctx.fillStyle = boomGrad;
        ctx.beginPath();
        ctx.arc(shipX, shipY, boomR, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Two red rocket boosters flying off to the sides
      ctx.save();
      ctx.translate(shipX - 18 - spread * 26, shipY - 6 - spread * 14);
      ctx.rotate(-0.6 - spread * 1.2);
      ctx.globalAlpha = Math.max(0.25, 1 - spread * 0.6);
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(-3.5, -9, 7, 18);
      ctx.restore();

      ctx.save();
      ctx.translate(shipX + 18 + spread * 26, shipY - 4 - spread * 12);
      ctx.rotate(0.6 + spread * 1.2);
      ctx.globalAlpha = Math.max(0.25, 1 - spread * 0.6);
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(-3.5, -9, 7, 18);
      ctx.restore();

      // Sizzling sunny-side-up Fried Egg ("Яичница")
      const sc = 0.65 + 0.35 * Math.min(1, spread * 1.4);
      ctx.save();
      ctx.translate(shipX, shipY + 4);
      ctx.scale(sc, sc);

      // Organic wavy white egg-white puddle
      ctx.beginPath();
      ctx.moveTo(-30, 2);
      ctx.bezierCurveTo(-34, -12, -16, -22, -2, -18);
      ctx.bezierCurveTo(10, -24, 30, -16, 32, -2);
      ctx.bezierCurveTo(36, 12, 20, 22, 4, 19);
      ctx.bezierCurveTo(-12, 24, -32, 16, -30, 2);
      ctx.closePath();
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 2.2;
      ctx.fill();
      ctx.stroke();

      // Soft inner egg-white sheen
      ctx.fillStyle = '#f1f5f9';
      ctx.beginPath();
      ctx.ellipse(2, 5, 22, 11, 0.1, 0, Math.PI * 2);
      ctx.fill();

      // Plump glossy golden yolk in the center
      const yolkGrad = ctx.createRadialGradient(-4, -5, 2, 0, -1, 15);
      yolkGrad.addColorStop(0, '#fef08a');
      yolkGrad.addColorStop(0.45, '#facc15');
      yolkGrad.addColorStop(1, '#ea580c');
      ctx.fillStyle = yolkGrad;
      ctx.strokeStyle = '#c2410c';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(0, -1, 13.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Glossy yolk highlight
      ctx.fillStyle = 'rgba(255,255,255,0.75)';
      ctx.beginPath();
      ctx.ellipse(-5, -6, 3.8, 2.1, -0.5, 0, Math.PI * 2);
      ctx.fill();

      // Stunned cute Gudetama face on the fried egg yolk (x_x)
      ctx.strokeStyle = '#1c1917';
      ctx.lineWidth = 1.6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-6, -2); ctx.lineTo(-3, 1); ctx.moveTo(-3, -2); ctx.lineTo(-6, 1);
      ctx.moveTo(3, -2); ctx.lineTo(6, 1); ctx.moveTo(6, -2); ctx.lineTo(3, 1);
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.ellipse(0, 4.5, 3.6, 2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Continuously rising, swaying & fading hot steam wisps above the fried egg
      ctx.lineWidth = 1.8;
      ctx.lineCap = 'round';
      const steamOffsets = [-12, 0, 12];
      steamOffsets.forEach((ox, idx) => {
        const cycle = ((nowTs * 0.00075 + idx * 0.34) % 1); // 0 -> 1 rising loop
        const rise = cycle * 18;
        const alpha = Math.sin(cycle * Math.PI) * 0.68;
        const sway1 = Math.sin(nowTs * 0.006 + idx * 2.1) * 4.5;
        const sway2 = Math.cos(nowTs * 0.005 + idx * 1.7) * 4.5;
        ctx.strokeStyle = `rgba(226, 232, 240, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.moveTo(ox, -18 - rise);
        ctx.bezierCurveTo(
          ox + sway1, -24 - rise,
          ox - sway2, -31 - rise,
          ox + sway1 * 0.6, -37 - rise
        );
        ctx.stroke();
      });

      ctx.restore();
    } else {
      // ==================== VARIANT #2: GUDETAMA SPACE CAPSULE ROCKET ====================
      // Compute tangent angle along quadratic curve at t=1 (derivative = 2*(end - cp))
      const dx = Math.max(1, endX - cpX);
      const dy = endY - cpY;
      const flightAngle = phase === 'idle' ? 0.52 : (Math.atan2(dy, dx) + Math.PI / 2);

      ctx.save();
      ctx.translate(shipX, shipY);
      ctx.rotate(flightAngle);
      ctx.scale(0.76, 0.76);

      // Animated Blue-White Plasma Exhaust Flame
      const flicker = (phase === 'running' || phase === 'watching')
        ? (0.85 + Math.random() * 0.45)
        : 0.45;
      const flameLen = 28 + 26 * flicker;
      const fGrad = ctx.createLinearGradient(0, 26, 0, 26 + flameLen);
      fGrad.addColorStop(0, '#ffffff');
      fGrad.addColorStop(0.35, '#38bdf8');
      fGrad.addColorStop(1, 'rgba(37, 99, 235, 0)');
      ctx.fillStyle = fGrad;
      ctx.beginPath();
      ctx.moveTo(-11, 28);
      ctx.quadraticCurveTo(0, 28 + flameLen, 11, 28);
      ctx.quadraticCurveTo(0, 36, -11, 28);
      ctx.closePath();
      ctx.fill();

      // Left & Right Red Side Boosters
      ctx.fillStyle = '#ef4444';
      ctx.strokeStyle = '#fecaca';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.roundRect(-29, 2, 9, 27, 4);
      ctx.roundRect(20, 2, 9, 27, 4);
      ctx.fill();
      ctx.stroke();

      // Pearlescent White NASA Egg Capsule Hull
      const hullGrad = ctx.createLinearGradient(-22, -30, 22, 30);
      hullGrad.addColorStop(0, '#ffffff');
      hullGrad.addColorStop(0.55, '#e2e8f0');
      hullGrad.addColorStop(1, '#64748b');
      ctx.fillStyle = hullGrad;
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, -37);
      ctx.bezierCurveTo(17, -37, 24, -12, 23, 12);
      ctx.bezierCurveTo(22, 25, 14, 30, 0, 30);
      ctx.bezierCurveTo(-14, 30, -22, 25, -23, 12);
      ctx.bezierCurveTo(-24, -12, -17, -37, 0, -37);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Panoramic Dark Glass Dome Cockpit
      ctx.fillStyle = '#0f172a';
      ctx.strokeStyle = '#f5c518';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(-16, -4);
      ctx.bezierCurveTo(-16, -22, -8, -31, 0, -31);
      ctx.bezierCurveTo(8, -31, 16, -22, 16, -4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Lazy Gudetama Astronaut inside glass dome
      ctx.fillStyle = '#fbbf24';
      ctx.beginPath();
      ctx.moveTo(-9, -4);
      ctx.bezierCurveTo(-9, -16, -5, -22, 0, -22);
      ctx.bezierCurveTo(5, -22, 9, -16, 9, -4);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#1c1917';
      ctx.beginPath();
      ctx.ellipse(-3.2, -13, 2, 1, -0.15, 0, Math.PI * 2);
      ctx.ellipse(3.2, -13, 2, 1, 0.15, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#1c1917';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.ellipse(0, -9.5, 3, 1.3, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Cyan Glass Glare Highlight
      ctx.strokeStyle = 'rgba(125, 211, 252, 0.8)';
      ctx.lineWidth = 2.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-12, -14);
      ctx.quadraticCurveTo(-10, -24, -1, -28);
      ctx.stroke();

      // Golden JELTA Stripe across lower hull
      ctx.fillStyle = '#f5c518';
      ctx.beginPath();
      ctx.roundRect(-21, 10, 42, 5.5, 2.5);
      ctx.fill();

      ctx.restore();
    }
  }

  function startRun() {
    if (animFrame) { cancelAnimationFrame(animFrame); animFrame = null; }
    if (watchBtn) watchBtn.classList.add('hidden');
    const { coinStake, nftItems, total } = getPendingStake();
    if (total <= 0) {
      CasinoApp.toast('Выберите ставку ползунком или NFT яйца', 'error');
      return;
    }
    if (coinStake > 0 && !CasinoApp.spend(coinStake)) {
      CasinoApp.toast('Недостаточно золотых яиц', 'error');
      return;
    }
    if (nftItems.length > 0) {
      const st = CasinoApp.getState();
      const removeSet = new Set(nftItems.map(x => x.uid));
      st.nfts = st.nfts.filter(x => !removeSet.has(x.uid));
      st.profile.pinnedNfts = st.profile.pinnedNfts.filter(u => !removeSet.has(u));
      selectedNftUids.clear();
      CasinoApp.saveState();
      window.CasinoNFTs?.refreshAll();
    }

    CasinoApp.addBankCommission(total);

    activeStake = total;
    // Fair 99% RTP crash distribution
    const r = Math.random();
    crashPoint = Math.max(1.00, Math.min(250, Math.floor((0.99 / Math.max(0.0001, 1 - r)) * 100) / 100));
    if (CasinoApp.consumeLuck()) {
      crashPoint = +(crashPoint * 1.10).toFixed(2);
    }

    phase = 'running';
    CasinoApp.setGameActive('eggcrash', true);
    currentMult = 1.0;
    runStartTime = performance.now();
    if (hasPlayedFirstRun) {
      bgThemeIdx = pickNextSpace(bgThemeIdx);
    } else {
      hasPlayedFirstRun = true;
    }
    eggAngle = 0;
    crashAnimT = 0;
    sparks.length = 0;

    const autoInput = document.getElementById('crashAutoCashoutInput');
    const lockedAutoTarget = Math.max(0, Number(autoInput?.value) || 0);
    if (autoInput) autoInput.disabled = true;

    if (pctSlider) pctSlider.disabled = true;
    renderNftPicker();
    if (statusEl) {
      statusEl.style.color = '#F5C518';
      statusEl.textContent = 'ЯЙЦО КАТИТСЯ — УСПЕЙТЕ ЗАБРАТЬ!';
    }
    actionBtn.className = 'btn-primary btn-large crash-cashout-btn';
    CasinoAudio.chip();

    function tick(now) {
      if (phase !== 'running') return;
      const elapsedSec = (now - runStartTime) / 1000;
      currentMult = Math.max(1.0, Math.exp(0.11 * elapsedSec));
      eggAngle += 0.08 + Math.min(0.28, elapsedSec * 0.025);

      if (sparks.length < 10 && Math.random() < 0.35) {
        const w = LOGICAL_W, h = LOGICAL_H;
        const prog = Math.min(0.88, Math.log(Math.max(1, currentMult)) / Math.log(12) + 0.08);
        sparks.push({
          x: 36 + (w - 92) * prog - 8,
          y: (h - 38) - (h - 86) * Math.pow(prog, 1.15) - 4,
          vx: -(1 + Math.random() * 1.5),
          vy: (Math.random() - 0.5) * 1.2,
          r: 1.5 + Math.random() * 2,
          life: 1,
          col: '#FDE047'
        });
      }

      if (currentMult >= crashPoint) {
        currentMult = crashPoint;
        triggerCrash();
        return;
      }

      if (lockedAutoTarget >= 1.05 && lockedAutoTarget < crashPoint && currentMult >= lockedAutoTarget) {
        currentMult = lockedAutoTarget;
        cashOut();
        return;
      }

      const curVal = Math.round(activeStake * currentMult);
      if (multEl) {
        multEl.style.color = '#F5C518';
        multEl.textContent = `×${currentMult.toFixed(2)}`;
      }
      renderLivePrize(curVal);
      actionBtn.textContent = `ЗАБРАТЬ • ${CasinoApp.formatNum(curVal)} 🥚`;
      drawScene();
      animFrame = requestAnimationFrame(tick);
    }

    animFrame = requestAnimationFrame(tick);
  }

  function triggerCrash() {
    phase = 'crashed';
    CasinoApp.setGameActive('eggcrash', false);
    if (animFrame) cancelAnimationFrame(animFrame);
    CasinoAudio.eggCrack();

    if (multEl) {
      multEl.style.color = '#EF4444';
      multEl.textContent = `×${crashPoint.toFixed(2)}`;
    }
    if (statusEl) {
      statusEl.style.color = '#F87171';
      statusEl.textContent = `ЯЙЦО РАЗБИЛОСЬ НА ×${crashPoint.toFixed(2)}!`;
    }
    pushCrashHistory(crashPoint, false);
    CasinoApp.recordGame('Яйцо-краш', `разбилось на ×${crashPoint.toFixed(2)}`, activeStake, 0);
    CasinoApp.toast(`Яйцо разбилось на ×${crashPoint.toFixed(2)}`, 'error');

    if (pctSlider) pctSlider.disabled = false;
    const autoInputEnd = document.getElementById('crashAutoCashoutInput');
    if (autoInputEnd) autoInputEnd.disabled = false;
    renderNftPicker();
    updateBetSummary();

    const startT = performance.now();
    function animBreak(now) {
      if (phase !== 'crashed') return;
      crashAnimT = Math.min(1, (now - startT) / 380);
      const panel = document.getElementById('panel-eggcrash');
      if (!document.hidden && panel && panel.classList.contains('active')) {
        drawScene();
      }
      animFrame = requestAnimationFrame(animBreak);
    }
    animFrame = requestAnimationFrame(animBreak);
  }

  function cashOut() {
    if (phase !== 'running') return;
    phase = 'cashed';
    CasinoApp.setGameActive('eggcrash', false);
    cashedAtMult = currentMult;
    if (animFrame) { cancelAnimationFrame(animFrame); animFrame = null; }

    const winVal = Math.round(activeStake * currentMult);
    const prize = convertValueToPrize(winVal);

    if (prize.nft) {
      const st = CasinoApp.getState();
      const inst = (window.CasinoNFTs && window.CasinoNFTs.createNftInstance)
        ? window.CasinoNFTs.createNftInstance(prize.nft.id)
        : { uid: `${prize.nft.id}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`, id: prize.nft.id, serial: 1 + Math.floor(Math.random() * 10000) };
      st.nfts.push(inst);
      CasinoApp.saveState();
      if (prize.eggs > 0) CasinoApp.credit(prize.eggs, true);
      window.CasinoNFTs?.refreshAll();
      CasinoApp.toast(`Забрано на ×${currentMult.toFixed(2)}: NFT «${prize.nft.name}»${prize.eggs > 0 ? ' + ' + CasinoApp.formatNum(prize.eggs) + ' 🥚' : ''}!`, 'win');
      setTimeout(() => window.CasinoNFTs?.openHoloInspector(prize.nft), 350);
    } else {
      CasinoApp.credit(prize.eggs, true);
      CasinoApp.toast(`Забрано на ×${currentMult.toFixed(2)}: +${CasinoApp.formatNum(prize.eggs)} золотых яиц!`, 'win');
    }

    const effChance = Math.min(99, 99 / currentMult);
    CasinoApp.celebrateWin(effChance);
    pushCrashHistory(currentMult, true);
    CasinoApp.recordGame('Яйцо-краш', `забрано на ×${currentMult.toFixed(2)}`, activeStake, winVal);

    if (multEl) {
      multEl.style.color = '#4ADE80';
      multEl.textContent = `×${currentMult.toFixed(2)}`;
    }
    if (statusEl) {
      statusEl.style.color = '#4ADE80';
      statusEl.textContent = `ЗАБРАНО НА ×${currentMult.toFixed(2)}!`;
    }
    drawScene();

    if (pctSlider) pctSlider.disabled = false;
    const autoInputEnd = document.getElementById('crashAutoCashoutInput');
    if (autoInputEnd) autoInputEnd.disabled = false;
    renderNftPicker();
    updateBetSummary();
    if (watchBtn && crashPoint > cashedAtMult) {
      watchBtn.classList.remove('hidden');
      watchBtn.disabled = false;
      watchBtn.textContent = '👀 ДОСМОТРЕТЬ ДО КРАША';
    }
  }

  function startWatchToCrash() {
    if (phase !== 'cashed' || crashPoint <= cashedAtMult) return;
    phase = 'watching';
    if (watchBtn) watchBtn.classList.add('hidden');
    if (statusEl) {
      statusEl.style.color = '#F5C518';
      statusEl.textContent = `ВЫ ЗАБРАЛИ НА ×${cashedAtMult.toFixed(2)} • СМОТРИМ ДО КРАША...`;
    }
    // Resume smooth exponential climb from cashedAtMult
    const resumeElapsed = Math.log(Math.max(1, cashedAtMult)) / 0.11;
    const watchStart = performance.now();

    function watchTick(now) {
      if (phase !== 'watching') return;
      const elapsedSec = resumeElapsed + (now - watchStart) / 1000;
      currentMult = Math.max(cashedAtMult, Math.exp(0.11 * elapsedSec));
      eggAngle += 0.08 + Math.min(0.28, elapsedSec * 0.025);

      if (currentMult >= crashPoint) {
        currentMult = crashPoint;
        phase = 'crashed';
        CasinoAudio.eggCrack();
        if (multEl) {
          multEl.style.color = '#EF4444';
          multEl.textContent = `×${crashPoint.toFixed(2)}`;
        }
        if (statusEl) {
          statusEl.style.color = '#F87171';
          statusEl.textContent = `РАЗБИЛОСЬ НА ×${crashPoint.toFixed(2)} (вы забрали на ×${cashedAtMult.toFixed(2)})`;
        }
        const startT = performance.now();
        function animBreak(tNow) {
          if (phase !== 'crashed') return;
          crashAnimT = Math.min(1, (tNow - startT) / 380);
          drawScene();
          if (crashAnimT < 1) animFrame = requestAnimationFrame(animBreak);
        }
        animFrame = requestAnimationFrame(animBreak);
        return;
      }

      if (multEl) {
        multEl.style.color = '#F5C518';
        multEl.textContent = `×${currentMult.toFixed(2)}`;
      }
      renderLivePrize(Math.round(activeStake * currentMult));
      drawScene();
      animFrame = requestAnimationFrame(watchTick);
    }

    animFrame = requestAnimationFrame(watchTick);
  }

  if (watchBtn) {
    watchBtn.addEventListener('click', () => {
      CasinoAudio.chip();
      startWatchToCrash();
    });
  }

  actionBtn.addEventListener('click', () => {
    if (phase === 'running') cashOut();
    else startRun();
  });

  if (pctSlider) {
    pctSlider.addEventListener('input', () => {
      if (phase === 'running') return;
      betPct = Number(pctSlider.value) || 0;
      updateBetSummary();
    });
  }

  document.querySelectorAll('[data-crash-pct]').forEach(btn => {
    btn.addEventListener('click', () => {
      if (phase === 'running') return;
      CasinoAudio.chip();
      betPct = Number(btn.dataset.crashPct) || 0;
      if (pctSlider) pctSlider.value = String(betPct);
      updateBetSummary();
    });
  });

  document.querySelectorAll('.tab-btn[data-tab="eggcrash"]').forEach(btn => {
    btn.addEventListener('click', () => {
      renderNftPicker();
      updateBetSummary();
      drawScene();
    });
  });

  window.CasinoEggCrash = {
    refresh: () => {
      renderNftPicker();
      updateBetSummary();
    }
  };

  renderNftPicker();
  updateBetSummary();
  drawScene();
})();
