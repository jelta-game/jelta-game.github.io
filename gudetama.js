// JELTA GAMES — Gudetama Head Polish ("Полировка Гудетамы") Farm Mini-Game
// 4 sequential tools (Brush -> Water Spray -> Soapy Sponge -> Polish Cloth) to shine Gudetama to rainbow perfection (+100 eggs, dulls after 10 min)
(() => {
  const REWARD_EGGS = 3000;
  const COOLDOWN_MS = 10 * 60 * 1000; // 10 minutes until rough again

  const TOOLS = [
    {
      id: 'brush',
      step: 0,
      name: 'Щётка',
      hint: 'Счищает корку (0–25%)',
      side: 'left',
      speech: '…ой, щекотно щёткой…',
      svg: `<svg viewBox="0 0 48 48" width="34" height="34"><rect x="8" y="10" width="32" height="12" rx="5" fill="#b45309" stroke="#fde68a" stroke-width="1.8"/><rect x="10" y="22" width="28" height="15" rx="3" fill="#fef3c7" stroke="#92400e" stroke-width="1.6"/><line x1="16" y1="22" x2="16" y2="37" stroke="#b45309" stroke-width="1.5"/><line x1="22" y1="22" x2="22" y2="37" stroke="#b45309" stroke-width="1.5"/><line x1="28" y1="22" x2="28" y2="37" stroke="#b45309" stroke-width="1.5"/><line x1="34" y1="22" x2="34" y2="37" stroke="#b45309" stroke-width="1.5"/></svg>`
    },
    {
      id: 'spray',
      step: 1,
      name: 'Пшикалка',
      hint: 'Смывает пыль (25–50%)',
      side: 'left',
      speech: '…брр, мокро…',
      svg: `<svg viewBox="0 0 48 48" width="34" height="34"><path d="M19 18 L29 18 L33 40 C33 42 31 43 29 43 L19 43 C17 43 15 42 15 40 Z" fill="#38bdf8" stroke="#bae6fd" stroke-width="1.8"/><rect x="20" y="12" width="8" height="6" rx="1.5" fill="#e2e8f0"/><path d="M18 12 L31 12 L33 8 L22 8 Z" fill="#0284c7" stroke="#bae6fd" stroke-width="1.4"/><line x1="33" y1="10" x2="40" y2="8" stroke="#7dd3fc" stroke-width="2" stroke-linecap="round"/><line x1="34" y1="13" x2="41" y2="14" stroke="#7dd3fc" stroke-width="2" stroke-linecap="round"/><circle cx="24" cy="30" r="4" fill="#e0f2fe" opacity="0.65"/></svg>`
    },
    {
      id: 'sponge',
      step: 2,
      name: 'Мыльная губка',
      hint: 'Пена и гладкость (50–75%)',
      side: 'right',
      speech: '…ммм, мыльные пузыри…',
      svg: `<svg viewBox="0 0 48 48" width="34" height="34"><rect x="8" y="15" width="32" height="20" rx="6" fill="#facc15" stroke="#fef08a" stroke-width="1.8"/><circle cx="16" cy="22" r="2.2" fill="#ca8a04"/><circle cx="25" cy="27" r="2.5" fill="#ca8a04"/><circle cx="33" cy="21" r="2" fill="#ca8a04"/><circle cx="14" cy="13" r="4.5" fill="#e0f2fe" stroke="#ffffff" stroke-width="1.3"/><circle cx="23" cy="11" r="3.2" fill="#e0f2fe" stroke="#ffffff" stroke-width="1.2"/><circle cx="34" cy="13" r="3.8" fill="#e0f2fe" stroke="#ffffff" stroke-width="1.2"/></svg>`
    },
    {
      id: 'cloth',
      step: 3,
      name: 'Полироль',
      hint: 'Радужный блеск (75–100%)',
      side: 'right',
      speech: '…ооо, как блестит…',
      svg: `<svg viewBox="0 0 48 48" width="34" height="34"><path d="M10 16 C18 11 30 13 38 17 L35 37 C27 40 16 38 11 33 Z" fill="#c084fc" stroke="#f5d0fe" stroke-width="1.8" stroke-linejoin="round"/><path d="M15 22 Q24 19 33 23" fill="none" stroke="#f5d0fe" stroke-width="1.5" opacity="0.7"/><path d="M35 8 L36.6 12 L40.5 13.5 L36.6 15 L35 19 L33.4 15 L29.5 13.5 L33.4 12 Z" fill="#fef08a"/></svg>`
    }
  ];

  // Roughness dirt specks on Gudetama's head (fade out as progress increases)
  const ROUGH_SPOTS = [
    { x: -34, y: -32, r: 5 }, { x: 24, y: -44, r: 6 }, { x: -8, y: -56, r: 4.5 },
    { x: 46, y: -14, r: 5.5 }, { x: -48, y: -8, r: 5 }, { x: 12, y: -22, r: 4 },
    { x: -20, y: -16, r: 3.8 }, { x: 38, y: -34, r: 4.2 }, { x: -4, y: -38, r: 5 },
    { x: 52, y: 10, r: 4 }, { x: -52, y: 12, r: 4.5 }
  ];

  const canvas = document.getElementById('gudeCanvas');
  const leftCol = document.getElementById('gudeToolsLeft');
  const rightCol = document.getElementById('gudeToolsRight');
  const stepLabelEl = document.getElementById('gudeStepLabel');
  const pctEl = document.getElementById('gudeProgressPct');
  const fillEl = document.getElementById('gudeProgFill');
  const speechEl = document.getElementById('gudeSpeech');
  const timerChipEl = document.getElementById('gudeTimerChip');
  const totalEarnedEl = document.getElementById('gudeTotalEarned');

  if (!canvas || !leftCol || !rightCol) return;
  const ctx = canvas.getContext('2d', { alpha: false });
  const W = canvas.width;
  const H = canvas.height;
  const CX = W / 2;
  const CY = 136;

  let progress = 0; // 0..100 (exact integer count: 1 full side-to-side sweep = +1%, 25 sweeps per tool)
  let lastSideTouched = null; // 'left' | 'right' | null
  const LEFT_ZONE_X = CX - 36;
  const RIGHT_ZONE_X = CX + 36;
  let heldTool = null; // tool object currently being dragged
  let floatingToolEl = null;
  let lastPt = null;
  let particles = [];
  let headSquish = 0;
  let lastTickSound = 0;

  function getGudeState() {
    const st = CasinoApp.getState();
    if (!st.gudetama || typeof st.gudetama !== 'object') {
      st.gudetama = { cleanUntil: 0, totalEarned: 0 };
    }
    return st.gudetama;
  }

  function getCooldownLeft() {
    const gs = getGudeState();
    return Math.max(0, (Number(gs.cleanUntil) || 0) - Date.now());
  }

  function isOnCooldown() {
    return getCooldownLeft() > 0;
  }

  function getRequiredStep() {
    if (progress < 25) return 0;
    if (progress < 50) return 1;
    if (progress < 75) return 2;
    return 3;
  }

  function formatMMSS(ms) {
    const totalSec = Math.ceil(ms / 1000);
    const m = String(Math.floor(totalSec / 60)).padStart(2, '0');
    const s = String(totalSec % 60).padStart(2, '0');
    return `${m}:${s}`;
  }

  function startDragTool(tool, e) {
    if (isOnCooldown()) {
      CasinoAudio.tick();
      return;
    }
    e.preventDefault();
    CasinoAudio.chip();
    heldTool = tool;
    lastPt = null;
    removeFloatingTool();

    floatingToolEl = document.createElement('div');
    floatingToolEl.className = 'gude-floating-tool';
    floatingToolEl.innerHTML = tool.svg;
    floatingToolEl.style.left = `${e.clientX}px`;
    floatingToolEl.style.top = `${e.clientY}px`;
    document.body.appendChild(floatingToolEl);
    renderTools();
  }

  function removeFloatingTool() {
    if (floatingToolEl) {
      floatingToolEl.remove();
      floatingToolEl = null;
    }
  }

  function releaseDragTool() {
    if (!heldTool) return;
    heldTool = null;
    lastPt = null;
    lastSideTouched = null;
    removeFloatingTool();
    renderTools();
  }

  function renderTools() {
    const reqStep = getRequiredStep();
    const cooling = isOnCooldown();

    leftCol.innerHTML = '';
    rightCol.innerHTML = '';

    TOOLS.forEach(tool => {
      const done = cooling || progress >= (tool.step + 1) * 25;
      const isCurrent = !cooling && tool.step === reqStep;
      const isHeld = heldTool && heldTool.id === tool.id;

      const btn = document.createElement('div');
      btn.setAttribute('role', 'button');
      btn.setAttribute('tabindex', '0');
      btn.className = `gude-tool-btn${isHeld ? ' dragging-source' : ''}${isCurrent ? ' recommended' : ''}${done ? ' done' : ''}`;
      btn.innerHTML = `
        <span class="gt-step">${done ? '✓' : `${tool.step + 1}`}</span>
        <div class="gt-icon">${tool.svg}</div>
        <div class="gt-name">${tool.name}</div>
        <div class="gt-hint">${tool.hint}</div>
      `;
      btn.addEventListener('pointerdown', e => startDragTool(tool, e));

      if (tool.side === 'left') leftCol.appendChild(btn);
      else rightCol.appendChild(btn);
    });
  }

  function updateUI() {
    const gs = getGudeState();
    if (totalEarnedEl) totalEarnedEl.textContent = CasinoApp.formatNum(Number(gs.totalEarned) || 0);

    const leftMs = getCooldownLeft();
    if (leftMs > 0) {
      const shineLeftPct = Math.round((leftMs / COOLDOWN_MS) * 100);
      if (timerChipEl) {
        timerChipEl.textContent = `✨ Блестит ещё ${formatMMSS(leftMs)}`;
        timerChipEl.style.color = '#4ade80';
      }
      if (stepLabelEl) stepLabelEl.textContent = `Гудетама идеально гладкий! Потускнеет через ${formatMMSS(leftMs)}`;
      if (pctEl) pctEl.textContent = `${shineLeftPct}%`;
      if (fillEl) fillEl.style.width = `${shineLeftPct}%`;
      if (speechEl) speechEl.textContent = '…ну ладно… блещу… не трогай 10 мин…';
    } else {
      const doneSteps = Math.min(4, Math.max(0, getRequiredStep()));
      if (timerChipEl) {
        timerChipEl.textContent = `Предметов: ${doneSteps}/4`;
        timerChipEl.style.color = '#fde047';
      }
      const req = TOOLS[getRequiredStep()];
      if (stepLabelEl) stepLabelEl.textContent = `Шаг ${req.step + 1}/4: Перетащите «${req.name}» и трите голову!`;
      if (pctEl) pctEl.textContent = `${Math.floor(progress)}%`;
      if (fillEl) fillEl.style.width = `${Math.min(100, progress)}%`;
    }
  }

  function spawnToolParticles(x, y, toolId) {
    const count = toolId === 'cloth' ? 4 : 3;
    for (let i = 0; i < count; i++) {
      let color = '#d6d3d1', kind = 'dot', size = 2.5 + Math.random() * 2.5;
      if (toolId === 'brush')  { color = '#a8a29e'; kind = 'dust'; }
      if (toolId === 'spray')  { color = '#38bdf8'; kind = 'drop'; size = 3 + Math.random() * 2.5; }
      if (toolId === 'sponge') { color = '#e0f2fe'; kind = 'bubble'; size = 4 + Math.random() * 4.5; }
      if (toolId === 'cloth')  {
        const cols = ['#fde047', '#f472b6', '#67e8f9', '#4ade80', '#ffffff'];
        color = cols[Math.floor(Math.random() * cols.length)];
        kind = 'star';
        size = 4 + Math.random() * 4;
      }
      particles.push({
        x: x + (Math.random() - 0.5) * 18,
        y: y + (Math.random() - 0.5) * 14,
        vx: (Math.random() - 0.5) * 2.2,
        vy: -0.8 - Math.random() * 1.8,
        size,
        color,
        kind,
        alpha: 1
      });
    }
    if (particles.length > 70) particles.splice(0, particles.length - 70);
  }

  function applyPolish(canvasX, canvasY, deltaPower) {
    if (!heldTool) return;

    if (isOnCooldown()) {
      headSquish = 0.08;
      return;
    }

    const reqStep = getRequiredStep();
    const reqTool = TOOLS[reqStep];
    if (heldTool.id !== reqTool.id) {
      if (speechEl) speechEl.textContent = `…перетащи «${reqTool.name}» (шаг ${reqStep + 1})…`;
      const now = performance.now();
      if (now - lastTickSound > 500) {
        CasinoAudio.tick();
        lastTickSound = now;
      }
      return;
    }

    const prevStep = reqStep;
    const stageCap = (reqStep + 1) * 25;
    progress = Math.min(stageCap, progress + deltaPower);
    headSquish = Math.min(0.14, headSquish + 0.04);
    spawnToolParticles(canvasX, canvasY, reqTool.id);
    if (speechEl) speechEl.textContent = reqTool.speech;

    const now = performance.now();
    if (now - lastTickSound > 130) {
      CasinoAudio.tick();
      lastTickSound = now;
    }

    // Completed current stage? Release tool so player grabs the next one!
    if (progress >= stageCap) {
      if (progress >= 100) {
        releaseDragTool();
        completePolish();
      } else {
        const nextTool = TOOLS[prevStep + 1];
        CasinoAudio.chip();
        releaseDragTool();
        if (speechEl) speechEl.textContent = `…готово! теперь перетащи «${nextTool.name}»…`;
      }
    }
    updateUI();
  }

  function completePolish() {
    const gs = getGudeState();
    gs.cleanUntil = Date.now() + COOLDOWN_MS;
    gs.totalEarned = (Number(gs.totalEarned) || 0) + REWARD_EGGS;
    progress = 0;

    CasinoApp.credit(REWARD_EGGS, false, true);
    CasinoApp.logOperation('Гудетама', 'Полировка до радужного блеска', REWARD_EGGS);
    CasinoApp.saveState();
    CasinoAudio.winTier(20);
    CasinoApp.burstCrystals(45);
    CasinoApp.toast(`✨ Гудетама сияет как новый! +${REWARD_EGGS} золотых яиц!`, 'win');

    for (let i = 0; i < 24; i++) {
      spawnToolParticles(CX + (Math.random() - 0.5) * 110, CY - 20 + (Math.random() - 0.5) * 80, 'cloth');
    }
    renderTools();
    updateUI();
  }

  function getCanvasCoords(e) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * W,
      y: ((e.clientY - rect.top) / rect.height) * H
    };
  }

  // Remind user to drag a tool if they click bare head
  canvas.addEventListener('pointerdown', () => {
    if (heldTool || isOnCooldown()) return;
    const req = TOOLS[getRequiredStep()];
    headSquish = 0.07;
    CasinoAudio.tick();
    if (speechEl) speechEl.textContent = `…перетащи «${req.name}» сбоку на голову…`;
  });

  window.addEventListener('pointermove', e => {
    if (!heldTool || !floatingToolEl) return;
    if (e.cancelable) e.preventDefault();
    floatingToolEl.style.left = `${e.clientX}px`;
    floatingToolEl.style.top = `${e.clientY}px`;

    const rect = canvas.getBoundingClientRect();
    const insideCanvas =
      e.clientX >= rect.left && e.clientX <= rect.right &&
      e.clientY >= rect.top && e.clientY <= rect.bottom;

    if (insideCanvas) {
      const pt = getCanvasCoords(e);
      if (lastPt) {
        const dx = pt.x - lastPt.x;
        const dy = pt.y - lastPt.y;
        const dist = Math.hypot(dx, dy);
        if (dist >= 4) {
          // Tilt held tool playfully while sweeping
          const tilt = Math.max(-24, Math.min(24, dx * 1.4));
          floatingToolEl.style.transform = `translate(-50%, -50%) rotate(${tilt}deg) scale(1.15)`;

          // Check if pointer is over Gudetama's head vertically
          const onHeadY = pt.y >= CY - 88 && pt.y <= CY + 36;
          if (onHeadY && !isOnCooldown()) {
            const reqStep = getRequiredStep();
            const reqTool = TOOLS[reqStep];
            if (heldTool.id === reqTool.id) {
              // Subtle visual feedback while sweeping across head
              if (dist >= 10) spawnToolParticles(pt.x, pt.y, reqTool.id);
              if (pt.x <= LEFT_ZONE_X) {
                if (lastSideTouched === 'right') {
                  lastSideTouched = 'left';
                  applyPolish(pt.x, pt.y, 1);
                } else {
                  lastSideTouched = 'left';
                }
              } else if (pt.x >= RIGHT_ZONE_X) {
                if (lastSideTouched === 'left') {
                  lastSideTouched = 'right';
                  applyPolish(pt.x, pt.y, 1);
                } else {
                  lastSideTouched = 'right';
                }
              }
            } else {
              // Wrong tool reminder
              applyPolish(pt.x, pt.y, 0);
            }
          }
          lastPt = pt;
        }
      } else {
        lastPt = pt;
      }
    } else {
      lastPt = null;
      lastSideTouched = null;
      floatingToolEl.style.transform = 'translate(-50%, -50%) rotate(-8deg) scale(1.1)';
    }
  }, { passive: false });

  window.addEventListener('pointerup', releaseDragTool);
  window.addEventListener('pointercancel', releaseDragTool);

  // ==================== DRAW ICONIC GUDETAMA IN EGGSHELL ====================
  function drawStar(x, y, r, color, alpha) {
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

  const gudePanelEl = document.getElementById('panel-gudetama');
  let gudeRafId = null;

  function draw(nowTs) {
    if (document.hidden || (gudePanelEl && !gudePanelEl.classList.contains('active'))) {
      gudeRafId = null;
      return;
    }
    ctx.clearRect(0, 0, W, H);

    // Determine shine factor (0 = rough matte, 1 = full rainbow gleam like the photo!)
    const leftMs = getCooldownLeft();
    let shine = 0;
    if (leftMs > 0) {
      shine = Math.max(0.25, leftMs / COOLDOWN_MS);
    } else {
      shine = progress / 100;
    }

    headSquish *= 0.86;
    const bob = Math.sin(nowTs * 0.003) * 2.2;
    const scaleX = 1 + headSquish * 0.45;
    const scaleY = 1 - headSquish * 0.35;

    ctx.save();
    ctx.translate(CX, CY + bob);
    ctx.scale(scaleX, scaleY);

    // Soft rainbow aura behind head when shiny
    if (shine > 0.65) {
      const aura = ctx.createRadialGradient(0, -16, 20, 0, -16, 118);
      aura.addColorStop(0, `rgba(250, 204, 21, ${(shine - 0.6) * 0.6})`);
      aura.addColorStop(0.5, `rgba(236, 72, 153, ${(shine - 0.6) * 0.35})`);
      aura.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.beginPath();
      ctx.arc(0, -16, 118, 0, Math.PI * 2);
      ctx.fillStyle = aura;
      ctx.fill();
    }

    // ---- GUDETAMA HEAD & BODY DOME ----
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(-78, 42);
    ctx.bezierCurveTo(-82, -44, -44, -84, 0, -84);
    ctx.bezierCurveTo(44, -84, 82, -44, 78, 42);
    ctx.closePath();

    // Base dull-to-golden body fill
    const baseGrad = ctx.createLinearGradient(-76, -30, 76, 20);
    if (shine < 0.72) {
      const warm = shine / 0.72;
      baseGrad.addColorStop(0, warm < 0.4 ? '#a18642' : '#eab308');
      baseGrad.addColorStop(0.5, warm < 0.4 ? '#b89748' : '#facc15');
      baseGrad.addColorStop(1, warm < 0.4 ? '#8c7034' : '#f59e0b');
    } else {
      baseGrad.addColorStop(0, '#facc15');
      baseGrad.addColorStop(1, '#f59e0b');
    }
    ctx.fillStyle = baseGrad;
    ctx.fill();

    // Cross-fade iconic RAINBOW glossy gradient (matching the user's photo!) as shine approaches 1.0
    const rainbowAlpha = Math.max(0, Math.min(1, (shine - 0.55) / 0.45));
    if (rainbowAlpha > 0) {
      ctx.save();
      ctx.globalAlpha = rainbowAlpha;
      const shift = Math.sin(nowTs * 0.0022) * 14;
      const rbGrad = ctx.createLinearGradient(-80 + shift, -20, 82 + shift, 12);
      rbGrad.addColorStop(0.0,  '#a855f7'); // violet
      rbGrad.addColorStop(0.24, '#ec4899'); // hot pink
      rbGrad.addColorStop(0.52, '#fb923c'); // warm orange
      rbGrad.addColorStop(0.74, '#facc15'); // bright yellow
      rbGrad.addColorStop(1.0,  '#4ade80'); // neon green
      ctx.fillStyle = rbGrad;
      ctx.fill();
      ctx.restore();
    }

    // Roughness / dust specks (visible when shine < 0.45)
    if (shine < 0.5) {
      ctx.save();
      ctx.clip();
      const dustAlpha = Math.max(0, 1 - shine * 2.1);
      ctx.fillStyle = `rgba(92, 68, 36, ${dustAlpha * 0.55})`;
      for (const sp of ROUGH_SPOTS) {
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, sp.r, 0, Math.PI * 2);
        ctx.fill();
      }
      // Subtle matte scratches
      ctx.strokeStyle = `rgba(68, 48, 24, ${dustAlpha * 0.4})`;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-42, -38); ctx.lineTo(-26, -32);
      ctx.moveTo(16, -50);  ctx.lineTo(34, -42);
      ctx.moveTo(-16, -24); ctx.lineTo(6, -26);
      ctx.stroke();
      ctx.restore();
    }

    // Iconic bright white glossy forehead highlight (grows with shine!)
    if (shine > 0.28) {
      ctx.save();
      ctx.globalAlpha = Math.min(0.96, (shine - 0.25) * 1.3);
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.ellipse(-10, -64, 24, 9.5, -0.08, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Thick cartoon black outline
    ctx.strokeStyle = '#14110f';
    ctx.lineWidth = 6.5;
    ctx.lineJoin = 'round';
    ctx.stroke();
    ctx.restore();

    // ---- LAZY GUDETAMA FACE ----
    // Left & right sleepy oval eyes
    ctx.fillStyle = '#14110f';
    ctx.beginPath();
    ctx.ellipse(-28, -14, 11, 5.2, -0.12, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(28, -14, 11, 5.2, 0.12, 0, Math.PI * 2);
    ctx.fill();

    // Iconic lazy open white mouth
    ctx.beginPath();
    ctx.moveTo(-16, 4);
    ctx.quadraticCurveTo(0, -8, 16, 4);
    ctx.quadraticCurveTo(0, 12, -16, 4);
    ctx.closePath();
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.strokeStyle = '#14110f';
    ctx.lineWidth = 4.5;
    ctx.lineJoin = 'round';
    ctx.stroke();

    // ---- CRACKED WHITE EGGSHELL BASE ----
    ctx.beginPath();
    ctx.moveTo(-98, 38);
    ctx.lineTo(-68, 22);
    ctx.lineTo(-40, 42);
    ctx.lineTo(0, 22);
    ctx.lineTo(38, 42);
    ctx.lineTo(68, 22);
    ctx.lineTo(98, 38);
    ctx.lineTo(98, 96);
    ctx.lineTo(-98, 96);
    ctx.closePath();
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.strokeStyle = '#14110f';
    ctx.lineWidth = 6;
    ctx.lineJoin = 'round';
    ctx.stroke();

    // ---- TWO TINY STUBBY HANDS GRIPPING THE SHELL ----
    const handFill = rainbowAlpha > 0.4 ? '#fde047' : '#f59e0b';
    // Left hand
    ctx.beginPath();
    ctx.ellipse(-34, 34, 15, 11, 0.35, 0, Math.PI * 2);
    ctx.fillStyle = handFill;
    ctx.fill();
    ctx.strokeStyle = '#14110f';
    ctx.lineWidth = 5;
    ctx.stroke();
    // Right hand
    ctx.beginPath();
    ctx.ellipse(34, 34, 15, 11, -0.35, 0, Math.PI * 2);
    ctx.fillStyle = handFill;
    ctx.fill();
    ctx.strokeStyle = '#14110f';
    ctx.lineWidth = 5;
    ctx.stroke();

    // Twinkling shine sparkles around head when polished!
    if (shine > 0.78) {
      const tw1 = 0.4 + 0.6 * Math.abs(Math.sin(nowTs * 0.0045));
      const tw2 = 0.4 + 0.6 * Math.abs(Math.cos(nowTs * 0.0045));
      drawStar(-62, -62, 10 * tw1, '#ffffff', tw1);
      drawStar(64, -56, 9 * tw2, '#fef08a', tw2);
      drawStar(0, -96, 8 * tw1, '#67e8f9', tw1);
    }

    ctx.restore();

    // ---- ACTIVE TOOL PARTICLES ----
    particles = particles.filter(p => p.alpha > 0.04);
    for (const p of particles) {
      p.x += p.vx;
      p.y += p.vy;
      p.alpha -= 0.025;
      if (p.kind === 'star') {
        drawStar(p.x, p.y, p.size, p.color, Math.max(0, p.alpha));
      } else if (p.kind === 'bubble') {
        ctx.save();
        ctx.globalAlpha = Math.max(0, p.alpha);
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(224, 242, 254, 0.35)';
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.3;
        ctx.stroke();
        ctx.restore();
      } else {
        ctx.save();
        ctx.globalAlpha = Math.max(0, p.alpha);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    gudeRafId = requestAnimationFrame(draw);
  }

  function syncGudeLoop() {
    const active = gudePanelEl && gudePanelEl.classList.contains('active') && !document.hidden;
    if (active && !gudeRafId) {
      gudeRafId = requestAnimationFrame(draw);
    } else if (!active && gudeRafId) {
      cancelAnimationFrame(gudeRafId);
      gudeRafId = null;
    }
  }
  window.addEventListener('jelta:tabchange', syncGudeLoop);
  document.addEventListener('visibilitychange', syncGudeLoop);

  let wasCooling = isOnCooldown();
  setInterval(() => {
    const nowCooling = isOnCooldown();
    if (wasCooling && !nowCooling) {
      // 10 minutes elapsed — Gudetama is rough again!
      progress = 0;
      releaseDragTool();
      renderTools();
    }
    wasCooling = nowCooling;
    updateUI();
  }, 1000);

  window.CasinoGudetama = {
    refresh: () => {
      renderTools();
      updateUI();
    }
  };

  renderTools();
  updateUI();
  syncGudeLoop();
})();
