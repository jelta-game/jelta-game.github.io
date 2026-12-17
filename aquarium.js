// Animated Las Vegas Wooden Aquarium with Fish, Feeding, Drag-Out Angry Fish Penalty & Luck x2
(() => {
  const FEED_PERCENT = 10; // 1 feed = 10% of total net worth (balance + NFTs), min 100 -> +10% luck on next 1 game
  const FEED_STEP = 100;
  function getFeedCost() {
    const st = CasinoApp.getState();
    const bal = Number(st.balance) || 0;
    let nftWorth = 0;
    if (window.CasinoNFTs && window.CasinoNFTs.getNftDef) {
      nftWorth = (st.nfts || []).reduce((s, item) => s + (window.CasinoNFTs.getNftDef(item.id)?.price || 0), 0);
    }
    return Math.max(100, Math.round((bal + nftWorth) * (FEED_PERCENT / 100)));
  }

  const canvas = document.getElementById('aquariumCanvas');
  const ctx = canvas.getContext('2d');
  const feedBtn = document.getElementById('feedFishBtn');
  const barFill = document.getElementById('fishHungerBar');
  const barText = document.getElementById('fishHungerText');
  const statusLabel = document.getElementById('fishStatusLabel');
  const rewardPreview = document.getElementById('aqRewardPreview');
  const overlayEl = document.getElementById('fishOverlay');
  const drawerEl = document.getElementById('aquariumDrawer');
  const toggleBtn = document.getElementById('aquariumToggleBtn');
  const closeDrawerBtn = document.getElementById('aquariumCloseBtn');
  const bonusBtnTitle = document.getElementById('bonusBtnTitle');
  const bonusBtnSub = document.getElementById('bonusBtnSub');

  if (toggleBtn && drawerEl) {
    toggleBtn.addEventListener('click', () => {
      CasinoAudio.chip();
      drawerEl.classList.toggle('hidden');
    });
  }
  if (closeDrawerBtn && drawerEl) {
    closeDrawerBtn.addEventListener('click', () => drawerEl.classList.add('hidden'));
  }

  const W = canvas.width;
  const H = canvas.height;

  let hunger = 0; // 0..100
  let overlayTimer = null;
  let partyUntil = 0;
  let partyEmojis = [];
  const aqTitleEl = document.querySelector('.aq-title');

  function startParty(durationMs = 8500) {
    partyUntil = performance.now() + durationMs;
    if (aqTitleEl) aqTitleEl.textContent = '🎉 РЫБЫ ЛИКУЮТ!';
    // Spawn initial burst of clapping & music emojis in aquarium
    const icons = ['👏', '🎵', '🎶', '💎', '✨', '🎉'];
    for (let i = 0; i < 16; i++) {
      partyEmojis.push({
        x: 20 + Math.random() * (W - 40),
        y: 60 + Math.random() * (H - 90),
        vy: 0.55 + Math.random() * 0.65,
        icon: icons[Math.floor(Math.random() * icons.length)],
        alpha: 1
      });
    }
  }

  window.CasinoAquarium = { startParty };

  // Fish definitions
  const fishes = [
    { id: 0, x: 55,  y: 75,  vx: 0.65, size: 15, body: '#f97316', fin: '#fde047', stripe: '#fff7ed', phase: 0, grabbed: false },
    { id: 1, x: 140, y: 125, vx: -0.55, size: 13, body: '#38d9ff', fin: '#0284c7', stripe: '#e0faff', phase: 1.5, grabbed: false },
    { id: 2, x: 80,  y: 175, vx: 0.48, size: 12, body: '#f43f5e', fin: '#fda4af', stripe: '#ffe4e6', phase: 3.1, grabbed: false },
    { id: 3, x: 155, y: 60,  vx: -0.72, size: 10, body: '#facc15', fin: '#ea580c', stripe: '#fef9c3', phase: 4.2, grabbed: false }
  ];

  // Rising bubbles
  const bubbles = Array.from({ length: 14 }, () => ({
    x: 15 + Math.random() * (W - 30),
    y: Math.random() * H,
    r: 1.5 + Math.random() * 3.2,
    vy: 0.35 + Math.random() * 0.55
  }));

  // Falling food pellets
  let pellets = [];

  // ==================== DRAG & ANGRY FISH MECHANIC ====================
  let draggedFish = null;
  let flyingBack = false;
  let floatingEl = null;

  function buildFishHTML(fish, angry = false, penaltyText = '') {
    const bodyCol = angry ? '#ef4444' : fish.body;
    const finCol = angry ? '#991b1b' : fish.fin;
    return `
      ${penaltyText ? `<div class="angry-penalty-tag">${penaltyText}</div>` : ''}
      <svg viewBox="0 0 180 130" width="130" height="94" class="dragged-fish-svg ${angry ? 'angry' : 'wriggle'}">
        <!-- Tail -->
        <path d="M46 68 L14 40 Q24 68 14 96 Z" fill="${finCol}" stroke="#ffe08a" stroke-width="3" stroke-linejoin="round"/>
        <!-- Fins -->
        <path d="M68 38 Q90 12 110 40 Z" fill="${finCol}" stroke="#ffe08a" stroke-width="2.5"/>
        <!-- Body -->
        <ellipse cx="90" cy="68" rx="46" ry="32" fill="${bodyCol}" stroke="${angry ? '#fecaca' : '#ffe08a'}" stroke-width="3"/>
        <!-- Eye -->
        <circle cx="116" cy="58" r="10" fill="#fff" stroke="#111" stroke-width="2"/>
        <circle cx="119" cy="58" r="4.5" fill="#111"/>
        ${angry ? `
          <!-- Furious Eyebrow -->
          <line x1="103" y1="45" x2="128" y2="54" stroke="#450a0a" stroke-width="5" stroke-linecap="round"/>
          <!-- Gritted Angry Mouth -->
          <path d="M108 82 Q122 74 132 82" fill="none" stroke="#450a0a" stroke-width="4" stroke-linecap="round"/>
          <!-- Rage vein -->
          <text x="74" y="34" font-size="22">💢</text>
          <!-- Giant Middle Finger Fin -->
          <text x="128" y="88" font-size="44" style="filter:drop-shadow(0 3px 6px rgba(0,0,0,0.6))">🖕</text>
        ` : `
          <circle cx="121" cy="55" r="2" fill="#fff"/>
          <path d="M114 78 Q122 83 128 77" fill="none" stroke="#451a03" stroke-width="2.5" stroke-linecap="round"/>
        `}
      </svg>
    `;
  }

  function createFloatingFish(fish, clientX, clientY) {
    removeFloatingFish();
    floatingEl = document.createElement('div');
    floatingEl.className = 'dragged-fish-container';
    floatingEl.innerHTML = buildFishHTML(fish, false);
    floatingEl.style.left = `${clientX}px`;
    floatingEl.style.top = `${clientY}px`;
    document.body.appendChild(floatingEl);
  }

  function removeFloatingFish() {
    if (floatingEl) {
      floatingEl.remove();
      floatingEl = null;
    }
  }

  function triggerAngryFishEscape(fish, startX, startY) {
    draggedFish = null;
    flyingBack = true;

    CasinoAudio.angryFish();

    // Screen shake
    document.body.classList.remove('screen-shake');
    void document.body.offsetWidth;
    document.body.classList.add('screen-shake');

    if (floatingEl) {
      floatingEl.classList.add('angry-shake');
      floatingEl.innerHTML = buildFishHTML(fish, true, 'НЕ ТРОГАЙ МЕНЯ!');
    }

    CasinoApp.toast('🤬 Рыба в ярости показала фак! Не вытаскивайте рыб из аквариума!', 'info');

    // Hold angry pose for 1.15s, then fly in a parabolic arc back into the aquarium!
    setTimeout(() => {
      const rect = canvas.getBoundingClientRect();
      const targetX = rect.left + rect.width * 0.5;
      const targetY = rect.top + rect.height * 0.45;
      const flyDuration = 650;
      const t0 = performance.now();

      if (floatingEl) floatingEl.classList.remove('angry-shake');

      function flyStep(now) {
        const p = Math.min(1, (now - t0) / flyDuration);
        const ease = 1 - Math.pow(1 - p, 2.5);
        const curX = startX + (targetX - startX) * ease;
        const arcLift = Math.sin(p * Math.PI) * 140;
        const curY = startY + (targetY - startY) * ease - arcLift;
        const rot = p * -540;

        if (floatingEl) {
          floatingEl.style.left = `${curX}px`;
          floatingEl.style.top = `${curY}px`;
          floatingEl.style.transform = `translate(-50%, -50%) rotate(${rot}deg) scale(${1 - p * 0.45})`;
        }

        if (p < 1) {
          requestAnimationFrame(flyStep);
        } else {
          removeFloatingFish();
          fish.x = W * 0.5;
          fish.y = H * 0.45;
          fish.grabbed = false;
          flyingBack = false;
          CasinoAudio.splash();
          // Splash bubbles inside aquarium
          for (let i = 0; i < 8; i++) {
            bubbles.push({
              x: W * 0.5 + (Math.random() - 0.5) * 40,
              y: H * 0.45 + (Math.random() - 0.5) * 20,
              r: 2 + Math.random() * 3.5,
              vy: 0.9 + Math.random() * 0.8
            });
          }
          while (bubbles.length > 26) bubbles.shift();
        }
      }

      requestAnimationFrame(flyStep);
    }, 1150);
  }

  canvas.style.cursor = 'grab';
  canvas.style.touchAction = 'none';

  canvas.addEventListener('pointerdown', e => {
    if (flyingBack || draggedFish) return;
    const rect = canvas.getBoundingClientRect();
    const scaleX = W / rect.width;
    const scaleY = H / rect.height;
    const cx = (e.clientX - rect.left) * scaleX;
    const cy = (e.clientY - rect.top) * scaleY;

    // Generous grab radius for both mouse and finger touch
    let best = null;
    let bestDist = Infinity;
    for (const f of fishes) {
      if (f.grabbed) continue;
      const d = Math.hypot(f.x - cx, f.y - cy);
      if (d < Math.max(36, f.size * 2.4) && d < bestDist) {
        best = f;
        bestDist = d;
      }
    }

    if (best) {
      e.preventDefault();
      best.grabbed = true;
      draggedFish = best;
      canvas.style.cursor = 'grabbing';
      CasinoAudio.splash();
      createFloatingFish(best, e.clientX, e.clientY);
    }
  });

  function handleFishPointerMove(e) {
    if (!draggedFish || !floatingEl) return;
    if (e.cancelable) e.preventDefault();
    floatingEl.style.left = `${e.clientX}px`;
    floatingEl.style.top = `${e.clientY}px`;

    // Trigger angry escape once pulled outside the aquarium glass frame
    const rect = canvas.getBoundingClientRect();
    const margin = 12;
    const outside =
      e.clientX < rect.left - margin ||
      e.clientX > rect.right + margin ||
      e.clientY < rect.top - margin ||
      e.clientY > rect.bottom + margin;

    if (outside) {
      canvas.style.cursor = 'grab';
      triggerAngryFishEscape(draggedFish, e.clientX, e.clientY);
    }
  }

  function cancelFishDrag() {
    if (!draggedFish) return;
    draggedFish.grabbed = false;
    draggedFish = null;
    canvas.style.cursor = 'grab';
    removeFloatingFish();
  }

  window.addEventListener('pointermove', handleFishPointerMove, { passive: false });
  window.addEventListener('pointerup', cancelFishDrag);
  window.addEventListener('pointercancel', cancelFishDrag);

  // ==================== FEEDING (FREE & FUN ONLY — NO COST, NO LUCK BUFF) ====================
  let fedUntil = 0;

  function updateHungerUI() {
    const isFed = Date.now() < fedUntil;
    if (barFill) barFill.style.width = isFed ? '100%' : '0%';
    if (barText) barText.textContent = isFed ? '1/1' : '0/1';
    if (feedBtn) {
      feedBtn.textContent = isFed
        ? 'Рыбки сыты и довольны 🐟'
        : 'Покормить рыбок 🐟';
      feedBtn.disabled = isFed;
    }

    if (toggleBtn) toggleBtn.classList.toggle('bonus-active', isFed);
    if (bonusBtnTitle) bonusBtnTitle.textContent = 'Аквариум';
    if (bonusBtnSub) bonusBtnSub.textContent = isFed ? 'Рыбки сыты и довольны 🐟' : 'Покормить рыбок';
    if (statusLabel) statusLabel.textContent = isFed ? 'Рыбки сыты!' : 'Рыбки ждут корм';
    if (rewardPreview) rewardPreview.textContent = 'Бесплатно • Рыбки просто скажут спасибо';
  }

  setInterval(() => {
    if (drawerEl && drawerEl.classList.contains('hidden')) return;
    updateHungerUI();
  }, 1000);

  function showFishThumbsUp() {
    overlayEl.classList.remove('hidden');
    CasinoAudio.fishLuckFanfare();
    CasinoApp.burstCrystals(70, {
      speed: 1.25,
      palette: ['#38d9ff', '#34d399', '#ffe08a', '#f97316'],
      shapes: ['diamond', 'star']
    });
    if (overlayTimer) clearTimeout(overlayTimer);
    overlayTimer = setTimeout(() => {
      overlayEl.classList.add('hidden');
    }, 2400);
  }

  overlayEl.addEventListener('click', () => {
    overlayEl.classList.add('hidden');
    if (overlayTimer) clearTimeout(overlayTimer);
  });

  feedBtn.addEventListener('click', () => {
    if (Date.now() < fedUntil) return;

    CasinoAudio.feedFish();

    for (let i = 0; i < 9; i++) {
      pellets.push({
        x: 28 + Math.random() * (W - 56),
        y: 8 + Math.random() * 14,
        vy: 0.45 + Math.random() * 0.35
      });
    }

    hunger = 100;
    fedUntil = Date.now() + 4000;
    updateHungerUI();
    showFishThumbsUp();
    CasinoApp.toast('Рыбы накормлены — рыбки довольны! 🐟', 'win');
  });

  // ==================== AQUARIUM CANVAS RENDER ====================
  function drawFish(f, t, isParty) {
    const dir = f.vx >= 0 ? 1 : -1;
    const wag = Math.sin(t * (isParty ? 0.032 : 0.01) + f.phase) * (isParty ? 6 : 3.5);
    const danceBounce = isParty ? Math.sin(t * 0.018 + f.phase * 2) * 8 : 0;
    const danceTilt = isParty ? Math.sin(t * 0.014 + f.phase) * 0.35 : 0;

    ctx.save();
    ctx.translate(f.x, f.y + danceBounce);
    ctx.rotate(danceTilt);
    ctx.scale(dir, 1);

    // Tail
    ctx.fillStyle = f.fin;
    ctx.beginPath();
    ctx.moveTo(-f.size * 0.75, 0);
    ctx.lineTo(-f.size * 1.45, -f.size * 0.55 + wag * 0.5);
    ctx.lineTo(-f.size * 1.45, f.size * 0.55 + wag * 0.5);
    ctx.closePath();
    ctx.fill();

    // Dorsal fin
    ctx.beginPath();
    ctx.moveTo(-f.size * 0.2, -f.size * 0.45);
    ctx.quadraticCurveTo(0, -f.size * 0.95, f.size * 0.3, -f.size * 0.4);
    ctx.closePath();
    ctx.fill();

    // Body
    ctx.fillStyle = f.body;
    ctx.beginPath();
    ctx.ellipse(0, 0, f.size, f.size * 0.58, 0, 0, Math.PI * 2);
    ctx.fill();

    // Stripe
    ctx.strokeStyle = f.stripe;
    ctx.lineWidth = 2.2;
    ctx.globalAlpha = 0.65;
    ctx.beginPath();
    ctx.moveTo(-f.size * 0.15, -f.size * 0.52);
    ctx.lineTo(-f.size * 0.15, f.size * 0.52);
    ctx.stroke();
    ctx.globalAlpha = 1;

    // Eye
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(f.size * 0.48, -f.size * 0.12, f.size * 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(f.size * 0.53, -f.size * 0.12, f.size * 0.1, 0, Math.PI * 2);
    ctx.fill();

    if (isParty) {
      // Tiny golden party crown on head
      ctx.fillStyle = '#ffe08a';
      ctx.beginPath();
      ctx.moveTo(f.size * 0.05, -f.size * 0.52);
      ctx.lineTo(f.size * 0.18, -f.size * 0.95);
      ctx.lineTo(f.size * 0.32, -f.size * 0.65);
      ctx.lineTo(f.size * 0.46, -f.size * 0.98);
      ctx.lineTo(f.size * 0.56, -f.size * 0.5);
      ctx.closePath();
      ctx.fill();

      // Big cheering smile
      ctx.strokeStyle = '#7c2d12';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(f.size * 0.52, f.size * 0.14, f.size * 0.22, 0.1, Math.PI - 0.1);
      ctx.stroke();

      // Clapping pectoral fins animation!
      const clap = Math.abs(Math.sin(t * 0.028 + f.phase));
      const finSpread = clap * f.size * 0.42;
      ctx.fillStyle = '#ffe08a';
      ctx.strokeStyle = '#92400e';
      ctx.lineWidth = 1.2;
      // Upper clapping fin
      ctx.beginPath();
      ctx.ellipse(f.size * 0.18, f.size * 0.35 - finSpread * 0.35, f.size * 0.36, f.size * 0.16, -0.4 + clap * 0.7, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Lower clapping fin
      ctx.beginPath();
      ctx.ellipse(f.size * 0.18, f.size * 0.48 + finSpread * 0.35, f.size * 0.36, f.size * 0.16, 0.4 - clap * 0.7, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Clap impact sparkle when fins meet!
      if (clap < 0.22) {
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(f.size * 0.55, f.size * 0.32);
        ctx.lineTo(f.size * 0.78, f.size * 0.24);
        ctx.moveTo(f.size * 0.55, f.size * 0.48);
        ctx.lineTo(f.size * 0.78, f.size * 0.56);
        ctx.stroke();
      }
    }

    ctx.restore();
  }

  function render(t) {
    if (document.hidden || (drawerEl && drawerEl.classList.contains('hidden'))) {
      return;
    }
    const isParty = t < partyUntil;
    if (!isParty && aqTitleEl && aqTitleEl.textContent !== '🐠 АКВАРИУМ') {
      aqTitleEl.textContent = '🐠 АКВАРИУМ';
    }

    const luck = CasinoApp.isLuck2x();
    const waterGrad = ctx.createLinearGradient(0, 0, 0, H);
    if (isParty) {
      waterGrad.addColorStop(0, '#1e1b4b');
      waterGrad.addColorStop(0.55, '#0e7490');
      waterGrad.addColorStop(1, '#082f49');
    } else {
      waterGrad.addColorStop(0, luck ? '#0e7490' : '#0b4f6c');
      waterGrad.addColorStop(0.65, luck ? '#065f46' : '#07314a');
      waterGrad.addColorStop(1, '#041c2c');
    }
    ctx.fillStyle = waterGrad;
    ctx.fillRect(0, 0, W, H);

    // Disco lights & disco ball during 0.01% Party Mode!
    if (isParty) {
      const discoColors = ['rgba(56,217,255,0.22)', 'rgba(251,191,36,0.22)', 'rgba(236,72,153,0.22)', 'rgba(52,211,153,0.22)'];
      for (let i = 0; i < 4; i++) {
        const angle = Math.sin(t * 0.005 + i * 1.55) * 0.85;
        ctx.save();
        ctx.translate(W / 2, 18);
        ctx.rotate(angle);
        ctx.fillStyle = discoColors[i];
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(-26, H + 40);
        ctx.lineTo(26, H + 40);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
      // Mini Disco Ball at top center
      ctx.strokeStyle = '#ffe08a';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(W / 2, 0);
      ctx.lineTo(W / 2, 14);
      ctx.stroke();
      const ballGrad = ctx.createRadialGradient(W / 2 - 4, 18, 2, W / 2, 22, 13);
      ballGrad.addColorStop(0, '#ffffff');
      ballGrad.addColorStop(0.5, '#38d9ff');
      ballGrad.addColorStop(1, '#1e3a8a');
      ctx.fillStyle = ballGrad;
      ctx.beginPath();
      ctx.arc(W / 2, 22, 12, 0, Math.PI * 2);
      ctx.fill();

      // Spawn celebratory clapping/music emojis periodically
      if (Math.random() < 0.14) {
        const icons = ['👏', '🎵', '🎶', '💎', '✨'];
        const f = fishes[Math.floor(Math.random() * fishes.length)];
        partyEmojis.push({
          x: f.x + (Math.random() - 0.5) * 16,
          y: f.y - 10,
          vy: 0.65 + Math.random() * 0.45,
          icon: icons[Math.floor(Math.random() * icons.length)],
          alpha: 1
        });
      }
    }

    // Caustic light rays
    ctx.save();
    ctx.globalAlpha = 0.08;
    ctx.fillStyle = '#a5f3fc';
    for (let i = 0; i < 3; i++) {
      const sway = Math.sin(t * 0.0012 + i * 2) * 14;
      ctx.beginPath();
      ctx.moveTo(30 + i * 65 + sway, 0);
      ctx.lineTo(60 + i * 65 + sway, 0);
      ctx.lineTo(15 + i * 75 - sway, H);
      ctx.lineTo(-20 + i * 75 - sway, H);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    // Sandy bottom
    ctx.fillStyle = '#8b6a3e';
    ctx.beginPath();
    ctx.moveTo(0, H - 22);
    ctx.quadraticCurveTo(W * 0.5, H - 32, W, H - 20);
    ctx.lineTo(W, H);
    ctx.lineTo(0, H);
    ctx.closePath();
    ctx.fill();

    // Glowing seabed crystals
    [[34, H - 18], [168, H - 16], [108, H - 22]].forEach(([cx, cy]) => {
      ctx.fillStyle = '#38d9ff';
      ctx.beginPath();
      ctx.moveTo(cx, cy - 11);
      ctx.lineTo(cx + 5, cy);
      ctx.lineTo(cx - 5, cy);
      ctx.closePath();
      ctx.fill();
    });

    // Swaying seaweeds
    ctx.strokeStyle = '#10b981';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    [22, 54, 152, 186].forEach((sx, idx) => {
      const topX = sx + Math.sin(t * (isParty ? 0.01 : 0.002) + idx) * (isParty ? 14 : 9);
      ctx.beginPath();
      ctx.moveTo(sx, H - 18);
      ctx.quadraticCurveTo(sx - 6, H - 55, topX, H - 82 - (idx % 2) * 18);
      ctx.stroke();
    });

    // Pellets
    pellets = pellets.filter(p => p.y < H - 22);
    ctx.fillStyle = '#ffe08a';
    for (const p of pellets) {
      p.y += p.vy;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 3, 0, Math.PI * 2);
      ctx.fill();
    }

    // Fish
    for (const f of fishes) {
      if (f.grabbed) continue;
      if (isParty) {
        // Energetic dance-swimming!
        f.x += Math.sin(t * 0.006 + f.phase) * 1.4;
        f.vx = Math.cos(t * 0.006 + f.phase) >= 0 ? 1 : -1;
      } else if (pellets.length > 0) {
        const target = pellets[0];
        const dx = target.x - f.x;
        const dy = target.y - f.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 14) {
          pellets.shift();
        } else {
          f.vx += (dx / dist) * 0.08;
          f.y += (dy / dist) * 0.85;
          f.vx = Math.max(-1.6, Math.min(1.6, f.vx));
        }
      } else {
        const speed = luck ? 0.95 : 0.6;
        f.vx = f.vx >= 0 ? Math.max(0.45, Math.min(speed, f.vx)) : Math.min(-0.45, Math.max(-speed, f.vx));
        f.y += Math.sin(t * 0.0025 + f.phase) * 0.25;
      }

      if (!isParty) f.x += f.vx;
      if (f.x > W - 22) { f.x = W - 22; f.vx = -Math.abs(f.vx); }
      if (f.x < 22)     { f.x = 22;     f.vx = Math.abs(f.vx); }
      if (f.y < 42) f.y = 42;
      if (f.y > H - 46) f.y = H - 46;

      drawFish(f, t, isParty);
    }

    // Floating party emojis (👏 🎵 💎)
    if (partyEmojis.length > 0) {
      partyEmojis = partyEmojis.filter(pe => pe.alpha > 0.04);
      ctx.font = '14px sans-serif';
      ctx.textAlign = 'center';
      for (const pe of partyEmojis) {
        pe.y -= pe.vy;
        pe.alpha -= 0.015;
        ctx.save();
        ctx.globalAlpha = Math.max(0, pe.alpha);
        ctx.fillText(pe.icon, pe.x, pe.y);
        ctx.restore();
      }
    }

    // Bubbles
    ctx.strokeStyle = isParty ? 'rgba(255, 224, 138, 0.75)' : 'rgba(186, 230, 253, 0.55)';
    ctx.lineWidth = 1;
    for (const b of bubbles) {
      b.y -= b.vy * (isParty ? 1.8 : 1);
      b.x += Math.sin(t * 0.004 + b.y * 0.05) * 0.2;
      if (b.y < -6) {
        b.y = H - 20;
        b.x = 15 + Math.random() * (W - 30);
      }
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
      ctx.stroke();
    }

    requestAnimationFrame(render);
  }

  updateHungerUI();
  // Aquarium loop stays stopped while drawer is hidden (zero idle CPU!)
})();
