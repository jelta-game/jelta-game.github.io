// JELTA — Mysterious Wooden Casket Egg inside a Wooden Box (Draggable + Clickable + Leaderboard)
(() => {
  const modalEl = document.getElementById('woodEggModal');
  const canvas = document.getElementById('woodEggCanvas');
  const totalClicksEl = document.getElementById('woodEggTotalClicks');
  const myClicksEl = document.getElementById('woodEggMyClicks');
  const topListEl = document.getElementById('woodEggTopList');

  if (!modalEl || !canvas) return;
  const ctx = canvas.getContext('2d');
  const W = canvas.width;   // 380
  const H = canvas.height;  // 300
  const WALL = 26;          // wooden crate inner wall thickness

  // Wooden casket egg physics state
  const egg = {
    x: W * 0.5,
    y: H * 0.52,
    vx: 0,
    vy: 0,
    rx: 34,
    ry: 44,
    angle: -0.18,
    vAngle: 0,
    scale: 1,
    knockAnim: 0
  };

  let dragging = false;
  let pointerId = null;
  const activePointers = new Set();
  let multiTouchTainted = false;
  let lastMissAt = 0;
  let dragOffsetX = 0;
  let dragOffsetY = 0;
  let downX = 0;
  let downY = 0;
  let movedDist = 0;
  let lastMoveX = 0;
  let lastMoveY = 0;
  let lastMoveT = 0;
  let lastTs = 0;
  let syncDebounce = null;
  let rollSoundAccum = 0;
  let lastClickMs = 0;
  const chips = []; // tiny wooden dust motes on tap/bounce

  function getMyClicks() {
    const st = CasinoApp.getState();
    return Math.max(0, Math.round(Number(st.woodEggClicksV2) || 0));
  }

  function escapeHtml(s) {
    return String(s || '').replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
  }

  function renderLeaderboardAndCounters() {
    const myClicks = getMyClicks();
    if (myClicksEl) myClicksEl.textContent = CasinoApp.formatNum(myClicks);

    const mySid = (window.CasinoCloud && window.CasinoCloud.getShortId) ? Number(window.CasinoCloud.getShortId()) : 0;
    const st = CasinoApp.getState();
    const myNick = (st.profile && st.profile.nick) ? st.profile.nick : (mySid ? `Игрок ${mySid}` : 'Вы');
    const players = (window.CasinoCloud && window.CasinoCloud.getLeaderboardPlayers)
      ? window.CasinoCloud.getLeaderboardPlayers()
      : [];

    const bySid = new Map();
    players.forEach(p => {
      if (!p || p.hidden) return;
      const sid = Number(p.shortId) || 0;
      const c = Math.max(0, Math.round(Number(p.woodEggClicksV2) || 0));
      if (sid > 0) {
        bySid.set(sid, {
          shortId: sid,
          nick: p.nick || `Игрок ${sid}`,
          nickColor: p.nickColor || '',
          clicks: c
        });
      }
    });
    if (mySid > 0) {
      const prev = bySid.get(mySid);
      bySid.set(mySid, {
        shortId: mySid,
        nick: myNick,
        nickColor: (st.profile && st.profile.nickColor) || (prev && prev.nickColor) || '',
        clicks: Math.max(myClicks, prev ? prev.clicks : 0)
      });
    } else if (myClicks > 0) {
      bySid.set(0, { shortId: 0, nick: myNick, nickColor: '', clicks: myClicks });
    }

    let globalTotal = 0;
    const ranked = [];
    bySid.forEach(entry => {
      globalTotal += entry.clicks;
      if (entry.clicks > 0) ranked.push(entry);
    });
    ranked.sort((a, b) => b.clicks - a.clicks);

    if (totalClicksEl) totalClicksEl.textContent = CasinoApp.formatNum(globalTotal);

    if (!topListEl) return;
    if (ranked.length === 0) {
      topListEl.innerHTML = '<div class="activity-empty">Пока никто не кликал…</div>';
      return;
    }

    topListEl.innerHTML = ranked.slice(0, 15).map((p, idx) => {
      const medal = idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : `#${idx + 1}`;
      const isMe = mySid > 0 && p.shortId === mySid;
      const nickHtml = (window.CasinoNFTs && window.CasinoNFTs.renderColoredNickHTML)
        ? window.CasinoNFTs.renderColoredNickHTML(p.nick, p.nickColor)
        : escapeHtml(p.nick);
      return `
        <div class="wood-egg-top-row${isMe ? ' me' : ''}">
          <span class="wet-rank">${medal}</span>
          <span class="wet-name">${nickHtml}${p.shortId ? ` <small>#${p.shortId}</small>` : ''}</span>
          <strong class="wet-val mono-gold">${CasinoApp.formatNum(p.clicks)}</strong>
        </div>
      `;
    }).join('');
  }

  function spawnChips(x, y, count = 7) {
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 28 + Math.random() * 68;
      chips.push({
        x, y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        r: 1.6 + Math.random() * 2.2,
        life: 1,
        col: i % 2 === 0 ? '#fde68a' : '#d97706'
      });
    }
  }

  function moveEggToRandomSpot() {
    const minX = WALL + 44;
    const maxX = W - WALL - 44;
    const minY = WALL + 48;
    const maxY = H - WALL - 48;
    let nx = egg.x;
    let ny = egg.y;
    for (let tries = 0; tries < 12; tries++) {
      const cx = minX + Math.random() * (maxX - minX);
      const cy = minY + Math.random() * (maxY - minY);
      if (Math.hypot(cx - egg.x, cy - egg.y) >= 85) {
        nx = cx;
        ny = cy;
        break;
      }
      nx = cx;
      ny = cy;
    }
    egg.x = nx;
    egg.y = ny;
    egg.vx = 0;
    egg.vy = 0;
    egg.angle = (Math.random() - 0.5) * 1.4;
    egg.vAngle = (Math.random() - 0.5) * 1.8;
  }

  const HOURLY_CLICK_LIMIT = 1000;
  const HOUR_MS = 60 * 60 * 1000;
  let lastHourlyToastMs = 0;

  function registerEggClick(tapX, tapY) {
    const st = CasinoApp.getState();
    const nowServer = (window.CasinoCloud && window.CasinoCloud.now) ? window.CasinoCloud.now() : Date.now();
    if ((Number(st.woodEggBanUntil) || 0) > nowServer) {
      const dt = new Date(Number(st.woodEggBanUntil)).toLocaleDateString('ru-RU');
      CasinoApp.toast(`🚫 Клики по деревянному яйцу заблокированы до ${dt}!`, 'error');
      return;
    }
    const nowMs = performance.now();
    if (nowMs - lastClickMs < 80) return; // max ~12 clicks/sec anti-autoclicker
    lastClickMs = nowMs;

    // 1 000 clicks/hour cap (server-synced clock so PC clock changes can't bypass it)
    const hrStart = Number(st.woodEggHourStart) || 0;
    if (!hrStart || nowServer - hrStart >= HOUR_MS) {
      st.woodEggHourStart = nowServer;
      st.woodEggHourCount = 0;
    }
    const hrCount = Math.max(0, Math.round(Number(st.woodEggHourCount) || 0));
    if (hrCount >= HOURLY_CLICK_LIMIT) {
      if (nowMs - lastHourlyToastMs > 2500) {
        lastHourlyToastMs = nowMs;
        const minsLeft = Math.max(1, Math.ceil((st.woodEggHourStart + HOUR_MS - nowServer) / 60000));
        CasinoApp.toast(`⏳ Лимит 1 000 кликов в час! Попробуйте снова через ${minsLeft} мин.`, 'info');
      }
      return;
    }

    st.woodEggHourCount = hrCount + 1;
    st.woodEggClicksV2 = getMyClicks() + 1;
    CasinoApp.saveState();

    spawnChips(tapX, tapY, 7);
    moveEggToRandomSpot();
    egg.knockAnim = 1;
    egg.scale = 0.86;
    spawnChips(egg.x, egg.y, 6);
    if (typeof CasinoAudio !== 'undefined') {
      if (CasinoAudio.woodKnock) CasinoAudio.woodKnock();
      else if (CasinoAudio.tick) CasinoAudio.tick();
    }

    renderLeaderboardAndCounters();

    if (syncDebounce) clearTimeout(syncDebounce);
    syncDebounce = setTimeout(() => {
      if (window.CasinoCloud && window.CasinoCloud.syncNow) window.CasinoCloud.syncNow();
    }, 600);
  }

  function getCanvasPt(e) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (e.clientX - rect.left) * (W / rect.width),
      y: (e.clientY - rect.top) * (H / rect.height)
    };
  }

  function hitTestEgg(px, py) {
    const dx = px - egg.x;
    const dy = py - egg.y;
    const cos = Math.cos(-egg.angle);
    const sin = Math.sin(-egg.angle);
    const lx = dx * cos - dy * sin;
    const ly = dx * sin + dy * cos;
    return (lx * lx) / ((egg.rx + 8) * (egg.rx + 8)) + (ly * ly) / ((egg.ry + 8) * (egg.ry + 8)) <= 1;
  }

  canvas.addEventListener('pointerdown', e => {
    if (e.isTrusted === false) return;
    e.preventDefault();
    activePointers.add(e.pointerId);
    const pt = getCanvasPt(e);
    const hit = hitTestEgg(pt.x, pt.y);
    if (!hit) {
      lastMissAt = performance.now();
    }
    if (activePointers.size > 1) {
      // Simultaneous tap elsewhere / multi-touch invalidates the click!
      multiTouchTainted = true;
      return;
    }
    if (!hit) return;
    multiTouchTainted = false;
    dragging = true;
    pointerId = e.pointerId;
    dragOffsetX = egg.x - pt.x;
    dragOffsetY = egg.y - pt.y;
    downX = pt.x;
    downY = pt.y;
    movedDist = 0;
    lastMoveX = pt.x;
    lastMoveY = pt.y;
    lastMoveT = performance.now();
    egg.vx = 0;
    egg.vy = 0;
    egg.scale = 1.04;
    try { canvas.setPointerCapture(e.pointerId); } catch (_) {}
  });

  canvas.addEventListener('pointermove', e => {
    if (!dragging || e.pointerId !== pointerId) return;
    e.preventDefault();
    const pt = getCanvasPt(e);
    const now = performance.now();
    const dt = Math.max(0.008, (now - lastMoveT) / 1000);
    const dx = pt.x - lastMoveX;
    const dy = pt.y - lastMoveY;
    const stepDist = Math.hypot(dx, dy);
    movedDist += stepDist;
    rollSoundAccum += stepDist;
    if (rollSoundAccum >= 26) {
      rollSoundAccum = 0;
      if (typeof CasinoAudio !== 'undefined' && CasinoAudio.woodRollTick) {
        CasinoAudio.woodRollTick(Math.min(1, stepDist / 16));
      }
    }

    egg.x = Math.max(WALL + egg.rx, Math.min(W - WALL - egg.rx, pt.x + dragOffsetX));
    egg.y = Math.max(WALL + egg.ry, Math.min(H - WALL - egg.ry, pt.y + dragOffsetY));
    egg.vx = Math.max(-780, Math.min(780, dx / dt));
    egg.vy = Math.max(-780, Math.min(780, dy / dt));
    egg.vAngle = Math.max(-6, Math.min(6, (dx * 0.025) / dt));

    lastMoveX = pt.x;
    lastMoveY = pt.y;
    lastMoveT = now;
  });

  function endDrag(e) {
    activePointers.delete(e.pointerId);
    if (!dragging || (pointerId !== null && e.pointerId !== pointerId)) {
      if (activePointers.size === 0) multiTouchTainted = false;
      return;
    }
    const pt = getCanvasPt(e);
    dragging = false;
    pointerId = null;
    const tainted = multiTouchTainted || activePointers.size > 0 || (performance.now() - lastMissAt < 220);
    if (activePointers.size === 0) multiTouchTainted = false;
    if (movedDist < 10 && !tainted) {
      egg.vx *= 0.15;
      egg.vy *= 0.15;
      registerEggClick(pt.x, pt.y);
    }
  }
  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', endDrag);

  function update(dt) {
    egg.scale += (1 - egg.scale) * Math.min(1, dt * 14);
    egg.knockAnim = Math.max(0, egg.knockAnim - dt * 4.5);

    if (!dragging) {
      const prevX = egg.x;
      const prevY = egg.y;
      egg.x += egg.vx * dt;
      egg.y += egg.vy * dt;
      egg.angle += egg.vAngle * dt;

      const speed = Math.hypot(egg.vx, egg.vy);
      if (speed > 32) {
        rollSoundAccum += Math.hypot(egg.x - prevX, egg.y - prevY);
        const spacing = Math.max(20, 44 - speed * 0.035);
        if (rollSoundAccum >= spacing) {
          rollSoundAccum = 0;
          if (typeof CasinoAudio !== 'undefined' && CasinoAudio.woodRollTick) {
            CasinoAudio.woodRollTick(Math.min(1, speed / 420));
          }
        }
      }

      // Wooden floor friction
      const damp = Math.pow(0.06, dt);
      egg.vx *= damp;
      egg.vy *= damp;
      egg.vAngle *= Math.pow(0.08, dt);

      const pad = 38;
      const minX = WALL + pad;
      const maxX = W - WALL - pad;
      const minY = WALL + pad;
      const maxY = H - WALL - pad;

      let bounced = false;
      if (egg.x < minX) { egg.x = minX; egg.vx = Math.abs(egg.vx) * 0.58; bounced = true; }
      else if (egg.x > maxX) { egg.x = maxX; egg.vx = -Math.abs(egg.vx) * 0.58; bounced = true; }
      if (egg.y < minY) { egg.y = minY; egg.vy = Math.abs(egg.vy) * 0.58; bounced = true; }
      else if (egg.y > maxY) { egg.y = maxY; egg.vy = -Math.abs(egg.vy) * 0.58; bounced = true; }

      if (bounced && speed > 55) {
        egg.vAngle += (Math.random() - 0.5) * 3.5;
        spawnChips(egg.x, egg.y, 4);
        if (typeof CasinoAudio !== 'undefined') {
          if (CasinoAudio.woodWallHit) CasinoAudio.woodWallHit(Math.min(1, speed / 460));
          else if (CasinoAudio.tick) CasinoAudio.tick();
        }
      }
    }

    for (let i = chips.length - 1; i >= 0; i--) {
      const c = chips[i];
      c.x += c.vx * dt;
      c.y += c.vy * dt;
      c.vx *= 0.92;
      c.vy *= 0.92;
      c.life -= dt * 2.4;
      if (c.life <= 0) chips.splice(i, 1);
    }
  }

  function drawWoodenBox() {
    // Deep recessed oak plank floor (top-down view inside wooden crate)
    const floorGrad = ctx.createRadialGradient(W * 0.5, H * 0.5, 24, W * 0.5, H * 0.5, W * 0.65);
    floorGrad.addColorStop(0, '#5c3a1e');
    floorGrad.addColorStop(0.65, '#422712');
    floorGrad.addColorStop(1, '#261509');
    ctx.fillStyle = floorGrad;
    ctx.fillRect(WALL, WALL, W - WALL * 2, H - WALL * 2);

    // Horizontal floorboards & subtle wood grain lines
    ctx.save();
    ctx.beginPath();
    ctx.rect(WALL, WALL, W - WALL * 2, H - WALL * 2);
    ctx.clip();
    const plankH = 42;
    for (let y = WALL; y < H - WALL; y += plankH) {
      ctx.strokeStyle = 'rgba(18, 8, 2, 0.55)';
      ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(WALL, y); ctx.lineTo(W - WALL, y); ctx.stroke();
      ctx.strokeStyle = 'rgba(255, 220, 170, 0.06)';
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(WALL, y + 2); ctx.lineTo(W - WALL, y + 2); ctx.stroke();
      // Subtle wood grain waves
      for (let g = 0; g < 3; g++) {
        ctx.strokeStyle = 'rgba(30, 14, 4, 0.22)';
        ctx.beginPath();
        ctx.moveTo(WALL, y + 10 + g * 10);
        ctx.bezierCurveTo(W * 0.35, y + 6 + g * 10, W * 0.68, y + 15 + g * 10, W - WALL, y + 10 + g * 10);
        ctx.stroke();
      }
    }

    // Deep inner box wall shadow (makes it clearly look like looking INSIDE a wooden box!)
    const shTop = ctx.createLinearGradient(0, WALL, 0, WALL + 24);
    shTop.addColorStop(0, 'rgba(0,0,0,0.68)'); shTop.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = shTop; ctx.fillRect(WALL, WALL, W - WALL * 2, 24);

    const shBot = ctx.createLinearGradient(0, H - WALL, 0, H - WALL - 20);
    shBot.addColorStop(0, 'rgba(0,0,0,0.58)'); shBot.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = shBot; ctx.fillRect(WALL, H - WALL - 20, W - WALL * 2, 20);

    const shLeft = ctx.createLinearGradient(WALL, 0, WALL + 22, 0);
    shLeft.addColorStop(0, 'rgba(0,0,0,0.62)'); shLeft.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = shLeft; ctx.fillRect(WALL, WALL, 22, H - WALL * 2);

    const shRight = ctx.createLinearGradient(W - WALL, 0, W - WALL - 22, 0);
    shRight.addColorStop(0, 'rgba(0,0,0,0.56)'); shRight.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = shRight; ctx.fillRect(W - WALL - 22, WALL, 22, H - WALL * 2);
    ctx.restore();

    // 4 Beveled Wooden Crate Rim Walls (top, bottom, left, right)
    // Top wall
    ctx.fillStyle = '#7c4d25';
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(W, 0); ctx.lineTo(W - WALL, WALL); ctx.lineTo(WALL, WALL); ctx.closePath(); ctx.fill();
    // Bottom wall
    ctx.fillStyle = '#4e2e14';
    ctx.beginPath(); ctx.moveTo(0, H); ctx.lineTo(W, H); ctx.lineTo(W - WALL, H - WALL); ctx.lineTo(WALL, H - WALL); ctx.closePath(); ctx.fill();
    // Left wall
    ctx.fillStyle = '#683f1d';
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(WALL, WALL); ctx.lineTo(WALL, H - WALL); ctx.lineTo(0, H); ctx.closePath(); ctx.fill();
    // Right wall
    ctx.fillStyle = '#5a3618';
    ctx.beginPath(); ctx.moveTo(W, 0); ctx.lineTo(W - WALL, WALL); ctx.lineTo(W - WALL, H - WALL); ctx.lineTo(W, H); ctx.closePath(); ctx.fill();

    // Crisp rim bevel lines & dark iron corner nails
    ctx.strokeStyle = 'rgba(254, 215, 170, 0.22)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(WALL, WALL, W - WALL * 2, H - WALL * 2);
    ctx.strokeStyle = 'rgba(20, 10, 4, 0.7)';
    ctx.lineWidth = 2;
    ctx.strokeRect(1, 1, W - 2, H - 2);

    const nails = [[13, 13], [W - 13, 13], [13, H - 13], [W - 13, H - 13]];
    nails.forEach(([nx, ny]) => {
      ctx.fillStyle = '#27272a';
      ctx.beginPath(); ctx.arc(nx, ny, 4, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.28)';
      ctx.beginPath(); ctx.arc(nx - 1.2, ny - 1.2, 1.3, 0, Math.PI * 2); ctx.fill();
    });
  }

  function drawWoodenCasketEgg() {
    ctx.save();
    // Realistic soft drop shadow on the wooden floor (lifts slightly when dragging!)
    const lift = dragging ? 10 : 4;
    ctx.translate(egg.x + lift * 0.7, egg.y + lift + 4);
    ctx.rotate(egg.angle);
    ctx.scale(egg.scale * (dragging ? 1.06 : 1), egg.scale * (dragging ? 1.06 : 1));
    ctx.fillStyle = dragging ? 'rgba(0,0,0,0.34)' : 'rgba(0,0,0,0.52)';
    ctx.beginPath();
    ctx.ellipse(0, 0, egg.rx * 0.96, egg.ry * 0.92, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Main carved wooden casket egg
    ctx.save();
    ctx.translate(egg.x, egg.y - (dragging ? 5 : 0));
    ctx.rotate(egg.angle);
    const sc = egg.scale * (dragging ? 1.05 : 1);
    ctx.scale(sc, sc);

    // Egg silhouette path (classic tapered casket egg)
    function traceEggPath() {
      ctx.beginPath();
      ctx.moveTo(0, -44);
      ctx.bezierCurveTo(24, -44, 36, -12, 35, 10);
      ctx.bezierCurveTo(34, 33, 20, 44, 0, 44);
      ctx.bezierCurveTo(-20, 44, -34, 33, -35, 10);
      ctx.bezierCurveTo(-36, -12, -24, -44, 0, -44);
      ctx.closePath();
    }

    // Rich carved walnut/oak gradient
    const woodGrad = ctx.createRadialGradient(-12, -16, 4, 0, 0, 52);
    woodGrad.addColorStop(0, '#e0a96d');
    woodGrad.addColorStop(0.38, '#b0723b');
    woodGrad.addColorStop(0.78, '#73421b');
    woodGrad.addColorStop(1, '#3d1f0a');
    traceEggPath();
    ctx.fillStyle = woodGrad;
    ctx.fill();

    // Clip inside egg for carved wood grain rings, lid seam & brass clasp
    ctx.save();
    traceEggPath();
    ctx.clip();

    // Carved organic wood grain curves
    ctx.strokeStyle = 'rgba(56, 26, 6, 0.34)';
    ctx.lineWidth = 1.4;
    for (let i = -3; i <= 3; i++) {
      ctx.beginPath();
      ctx.moveTo(i * 11 - 4, -46);
      ctx.bezierCurveTo(i * 13 + 5, -14, i * 10 - 6, 16, i * 11 + 3, 46);
      ctx.stroke();
    }

    // Subtle carved ornamental grooves near top and bottom
    ctx.strokeStyle = 'rgba(253, 230, 138, 0.24)';
    ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(-36, -12); ctx.quadraticCurveTo(0, -6, 36, -12); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-36, 18); ctx.quadraticCurveTo(0, 24, 36, 18); ctx.stroke();

    // Horizontal Casket Lid Seam (makes it clearly look like a wooden casket/box egg!)
    ctx.strokeStyle = '#241105';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(-37, 3);
    ctx.quadraticCurveTo(0, 11, 37, 3);
    ctx.stroke();
    // Brass rim trim along the seam
    ctx.strokeStyle = 'rgba(245, 197, 24, 0.55)';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(-37, 1.4);
    ctx.quadraticCurveTo(0, 9.4, 37, 1.4);
    ctx.stroke();

    // Specular lacquered wood highlight
    ctx.fillStyle = 'rgba(255, 245, 225, 0.22)';
    ctx.beginPath();
    ctx.ellipse(-13, -17, 6.5, 15, -0.32, 0, Math.PI * 2);
    ctx.fill();

    // Tap knock glow pulse
    if (egg.knockAnim > 0) {
      ctx.fillStyle = `rgba(254, 240, 138, ${egg.knockAnim * 0.24})`;
      ctx.fillRect(-40, -48, 80, 96);
    }
    ctx.restore();

    // Crisp outer rim stroke
    traceEggPath();
    ctx.strokeStyle = '#2b1406';
    ctx.lineWidth = 2.2;
    ctx.stroke();

    // Tiny Brass Casket Clasp / Lock Plate on the center seam
    ctx.fillStyle = '#d4a345';
    ctx.strokeStyle = '#451a03';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.roundRect(-7.5, -0.5, 15, 13, 3.5);
    ctx.fill();
    ctx.stroke();
    // Tiny keyhole inside brass clasp
    ctx.fillStyle = '#241105';
    ctx.beginPath(); ctx.arc(0, 4.5, 2, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-1.1, 5.5); ctx.lineTo(1.1, 5.5); ctx.lineTo(1.7, 9.5); ctx.lineTo(-1.7, 9.5); ctx.closePath(); ctx.fill();

    ctx.restore();
  }

  function draw() {
    drawWoodenBox();
    drawWoodenCasketEgg();

    // Wood dust / knock sparks
    for (const c of chips) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, c.life);
      ctx.fillStyle = c.col;
      ctx.beginPath();
      ctx.arc(c.x, c.y, c.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  let woodFrame=0;
  function loop(ts) {
    woodFrame=0;
    const isOpen = modalEl && !modalEl.classList.contains('hidden') && !document.hidden;
    if (isOpen) {
      const dt = lastTs ? Math.min(0.04, (ts - lastTs) / 1000) : 0.016;
      lastTs = ts;
      update(dt);
      draw();
    } else {
      lastTs = 0;
      return;
    }
    woodFrame=requestAnimationFrame(loop);
  }

  function openWoodEggModal() {
    if (window.CasinoAudio) CasinoAudio.chip();
    renderLeaderboardAndCounters();
    CasinoApp.openModal('woodEggModal');
    if (window.CasinoCloud && window.CasinoCloud.refresh) {
      window.CasinoCloud.refresh().then(renderLeaderboardAndCounters).catch(() => {});
    }
  }

  document.addEventListener('click', e => {
    if (e.target.closest('#woodEggOpenBtn')) {
      openWoodEggModal();
    } else if (e.target.closest('#woodEggCloseBtn')) {
      if (window.CasinoAudio) CasinoAudio.chip();
      CasinoApp.closeModal('woodEggModal');
    }
  });

  window.CasinoWoodEgg = { refresh: renderLeaderboardAndCounters };
  function syncWoodLoop(){
    if(!woodFrame&&!document.hidden&&!modalEl.classList.contains('hidden'))woodFrame=requestAnimationFrame(loop);
  }
  if(modalEl){
    new MutationObserver(syncWoodLoop).observe(modalEl,{attributes:true,attributeFilter:['class']});
    document.addEventListener('visibilitychange',syncWoodLoop);
    syncWoodLoop();
  }
})();
