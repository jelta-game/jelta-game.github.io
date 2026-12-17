// JELTA — Among Us Style Egg-Wires ("Яйце-провода") Farm Mini-Game
// Random 5 unique JELTA NFT eggs every round from the entire NFT catalog, each with its own bespoke glowing ribbon-wire!
(() => {
  const REWARD = 220;
  const ROUND_PAIRS = 5;

  const WIRE_STYLES = {
    ny_blizzard:      { color: '#fb923c', c2: '#fde047', c3: '#4ade80', glow: 'rgba(251,146,60,0.8)',   fx: 'tangerine' },
    ny_frozen_gem:    { color: '#38bdf8', c2: '#e0f2fe', c3: '#f0abfc', glow: 'rgba(186,230,253,0.85)', fx: 'frost'     },
    ny_gudetama:      { color: '#ef4444', c2: '#ffffff', c3: '#fde047', glow: 'rgba(239,68,68,0.8)',    fx: 'candy'     },
    bronze_stripe:    { color: '#d97706', c2: '#fef3c7', c3: '#92400e', glow: 'rgba(217,119,6,0.75)',   fx: 'stripe'    },
    marble_cream:     { color: '#f5f5f4', c2: '#fde68a', c3: '#d6d3d1', glow: 'rgba(253,230,138,0.72)', fx: 'marble'    },
    emerald_speckle:  { color: '#10b981', c2: '#a7f3d0', c3: '#34d399', glow: 'rgba(52,211,153,0.78)',  fx: 'dots'      },
    sapphire_ornate:  { color: '#2563eb', c2: '#7dd3fc', c3: '#e0f2fe', glow: 'rgba(56,189,248,0.8)',   fx: 'crystal'   },
    ruby_grid:        { color: '#e11d48', c2: '#fda4af', c3: '#fde047', glow: 'rgba(251,113,133,0.8)',  fx: 'ruby'      },
    amber_wave:       { color: '#f59e0b', c2: '#fef08a', c3: '#fb923c', glow: 'rgba(252,211,77,0.8)',   fx: 'wave'      },
    amethyst_glass:   { color: '#a855f7', c2: '#f5d0fe', c3: '#c084fc', glow: 'rgba(192,132,252,0.8)',  fx: 'amethyst'  },
    obsidian_gold:    { color: '#f5c518', c2: '#18181b', c3: '#fde047', glow: 'rgba(245,197,24,0.78)',  fx: 'obsidian'  },
    lunar_pearl:      { color: '#cbd5e1', c2: '#ffffff', c3: '#fef08a', glow: 'rgba(226,232,240,0.8)',  fx: 'lunar'     },
    faberge_royal:    { color: '#dc2626', c2: '#fef08a', c3: '#b91c1c', glow: 'rgba(239,68,68,0.82)',   fx: 'imperial'  },
    solar_eclipse:    { color: '#f97316', c2: '#fef08a', c3: '#18181b', glow: 'rgba(251,146,60,0.85)',  fx: 'eclipse'   },
    jelta_crown:      { color: '#f5c518', c2: '#fffbeb', c3: '#eab308', glow: 'rgba(245,197,24,0.85)',  fx: 'royal'     },
    phoenix_heart:    { color: '#fb923c', c2: '#fde047', c3: '#ef4444', glow: 'rgba(249,115,22,0.82)',  fx: 'fire'      },
    nebula_prism:     { color: '#38bdf8', c2: '#f0abfc', c3: '#67e8f9', glow: 'rgba(103,232,249,0.82)', fx: 'nebula'    },
    dragon_sovereign: { color: '#10b981', c2: '#f5c518', c3: '#059669', glow: 'rgba(16,185,129,0.82)',  fx: 'dragon'    },
    void_singularity: { color: '#818cf8', c2: '#fde047', c3: '#312e81', glow: 'rgba(99,102,241,0.82)',  fx: 'void'      },
    chronos_relic:    { color: '#fde047', c2: '#67e8f9', c3: '#f0abfc', glow: 'rgba(253,224,71,0.85)',  fx: 'omniverse' },
    jelta_omniverse:  { color: '#f43f5e', c2: '#38bdf8', c3: '#4ade80', glow: 'rgba(255,255,255,0.85)', fx: 'rainbow'   }
  };

  function getWirePairForDef(def) {
    const preset = WIRE_STYLES[def.id];
    if (preset) return { id: def.id, ...preset };
    return {
      id: def.id,
      color: def.c1 || '#f5c518',
      c2: def.patCol || '#ffffff',
      c3: def.c2 || '#d97706',
      glow: `${def.c1 || '#f5c518'}bb`,
      fx: 'royal'
    };
  }

  let currentPairs = [];
  let lastRoundIds = new Set();

  function pickRandomRoundPairs() {
    const allCatalog = (window.CasinoNFTs && Array.isArray(window.CasinoNFTs.catalog))
      ? window.CasinoNFTs.catalog.filter(n => n && !n.custom)
      : [];
    if (allCatalog.length < ROUND_PAIRS) {
      return Object.keys(WIRE_STYLES).slice(0, ROUND_PAIRS).map(id => ({ id, ...WIRE_STYLES[id] }));
    }
    const isBronze = n => Boolean(n.upgradedBronze || n.id === 'bronze_stripe' || n.upgradedAmethyst || n.id === 'amethyst_glass');
    const nonBronze = allCatalog.filter(n => !isBronze(n));
    const bronzePool = allCatalog.filter(isBronze);
    const balancedCatalog = nonBronze.slice();
    if (bronzePool.length > 0) {
      const freshBronze = bronzePool.filter(n => !lastRoundIds.has(n.id));
      const bSrc = freshBronze.length > 0 ? freshBronze : bronzePool;
      balancedCatalog.push(bSrc[Math.floor(Math.random() * bSrc.length)]);
    }
    // Prefer eggs that weren't in the immediately preceding round for maximum variety (max 1 bronze per round)
    const fresh = shuffle(balancedCatalog.filter(n => !lastRoundIds.has(n.id)));
    const prev = shuffle(balancedCatalog.filter(n => lastRoundIds.has(n.id)));
    const chosen = [...fresh, ...prev].slice(0, ROUND_PAIRS);
    lastRoundIds = new Set(chosen.map(n => n.id));
    return chosen.map(getWirePairForDef);
  }

  const stageEl = document.getElementById('wiresStage');
  const leftCol = document.getElementById('wiresLeftCol');
  const rightCol = document.getElementById('wiresRightCol');
  const svgEl = document.getElementById('wiresSvg');
  const statusEl = document.getElementById('wiresStatus');
  const progressChipEl = document.getElementById('wiresProgressChip');
  const totalEarnedEl = document.getElementById('wiresTotalEarned');

  if (!stageEl || !leftCol || !rightCol || !svgEl) return;

  let leftOrder = [];
  let rightOrder = [];
  let connected = new Set();
  let activeDrag = null;
  let selectedTap = null;
  let completing = false;

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function renderNftIcon(p) {
    if (window.CasinoNFTs && window.CasinoNFTs.getNftDef && window.CasinoNFTs.renderNftSVG) {
      const def = window.CasinoNFTs.getNftDef(p.id);
      if (def) return window.CasinoNFTs.renderNftSVG(def, 34);
    }
    return '🥚';
  }

  function updateStatsUI() {
    const st = CasinoApp.getState();
    const tot = Math.max(0, Math.round(Number(st.wiresTotalEarned) || 0));
    if (totalEarnedEl) totalEarnedEl.textContent = CasinoApp.formatNum(tot);
    if (progressChipEl) progressChipEl.textContent = `${connected.size} / ${currentPairs.length || ROUND_PAIRS} пар`;
  }

  function getSocketCenter(side, id) {
    const col = side === 'left' ? leftCol : rightCol;
    const node = col.querySelector(`.wire-node[data-id="${id}"] .wire-socket`);
    if (!node) return null;
    const sRect = stageEl.getBoundingClientRect();
    const nRect = node.getBoundingClientRect();
    return {
      x: nRect.left - sRect.left + nRect.width / 2,
      y: nRect.top - sRect.top + nRect.height / 2
    };
  }

  function buildThemedRibbonPath(d, pair, idxKey) {
    const gradId = `wgrad_${pair.id}_${idxKey}`;
    let defs = '';
    if (pair.fx === 'rainbow') {
      defs = `
        <linearGradient id="${gradId}" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#f43f5e"/>
          <stop offset="20%" stop-color="#f59e0b"/>
          <stop offset="40%" stop-color="#4ade80"/>
          <stop offset="60%" stop-color="#38bdf8"/>
          <stop offset="80%" stop-color="#a855f7"/>
          <stop offset="100%" stop-color="#f472b6"/>
        </linearGradient>
      `;
    } else if (pair.fx === 'omniverse' || pair.fx === 'tangerine' || pair.fx === 'candy') {
      defs = `
        <linearGradient id="${gradId}" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="${pair.color}"/>
          <stop offset="50%" stop-color="${pair.c2}"/>
          <stop offset="100%" stop-color="${pair.c3 || pair.color}"/>
        </linearGradient>
      `;
    } else {
      defs = `
        <linearGradient id="${gradId}" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="${pair.color}"/>
          <stop offset="50%" stop-color="${pair.c2}"/>
          <stop offset="100%" stop-color="${pair.color}"/>
        </linearGradient>
      `;
    }

    let ribbon = `
      <path d="${d}" fill="none" stroke="${pair.glow}" stroke-width="14" stroke-linecap="round" opacity="0.38"/>
      <path d="${d}" fill="none" stroke="url(#${gradId})" stroke-width="7.5" stroke-linecap="round"/>
    `;
    if (pair.fx === 'fire') {
      ribbon += `<path d="${d}" class="wire-fx-flow" fill="none" stroke="#fef08a" stroke-width="3" stroke-linecap="round" stroke-dasharray="10 12"/>`;
    } else if (pair.fx === 'tangerine') {
      ribbon += `<path d="${d}" class="wire-fx-flow" fill="none" stroke="#fef08a" stroke-width="2.6" stroke-linecap="round" stroke-dasharray="4 10"/>`;
      ribbon += `<path d="${d}" class="wire-fx-flow" fill="none" stroke="#4ade80" stroke-width="2" stroke-linecap="round" stroke-dasharray="2 16"/>`;
    } else if (pair.fx === 'candy') {
      ribbon += `<path d="${d}" class="wire-fx-flow" fill="none" stroke="#ffffff" stroke-width="6" stroke-linecap="butt" stroke-dasharray="10 10" opacity="0.9"/>`;
    } else if (pair.fx === 'nebula' || pair.fx === 'amethyst') {
      ribbon += `<path d="${d}" class="wire-fx-flow" fill="none" stroke="#ffffff" stroke-width="2.6" stroke-linecap="round" stroke-dasharray="2 11"/>`;
    } else if (pair.fx === 'void' || pair.fx === 'obsidian' || pair.fx === 'eclipse') {
      ribbon += `<path d="${d}" fill="none" stroke="#09090b" stroke-width="4.2" stroke-linecap="round" opacity="0.72"/>`;
      ribbon += `<path d="${d}" class="wire-fx-flow" fill="none" stroke="#fde047" stroke-width="2.4" stroke-linecap="round" stroke-dasharray="14 14"/>`;
    } else if (pair.fx === 'frost' || pair.fx === 'crystal') {
      ribbon += `<path d="${d}" class="wire-fx-flow" fill="none" stroke="#ffffff" stroke-width="3.2" stroke-linecap="round" stroke-dasharray="4 8"/>`;
    } else if (pair.fx === 'dots' || pair.fx === 'lunar') {
      ribbon += `<path d="${d}" class="wire-fx-flow" fill="none" stroke="${pair.c2}" stroke-width="3.4" stroke-linecap="round" stroke-dasharray="1 10"/>`;
    } else if (pair.fx === 'dragon') {
      ribbon += `<path d="${d}" class="wire-fx-flow" fill="none" stroke="#f5c518" stroke-width="3.2" stroke-linecap="round" stroke-dasharray="12 10"/>`;
      ribbon += `<path d="${d}" fill="none" stroke="#052e16" stroke-width="1.6" stroke-linecap="round" opacity="0.5"/>`;
    } else if (pair.fx === 'ruby' || pair.fx === 'imperial') {
      ribbon += `<path d="${d}" class="wire-fx-flow" fill="none" stroke="#fef08a" stroke-width="2.6" stroke-linecap="round" stroke-dasharray="8 8"/>`;
    } else if (pair.fx === 'omniverse' || pair.fx === 'rainbow') {
      ribbon += `<path d="${d}" class="wire-fx-flow" fill="none" stroke="#ffffff" stroke-width="3" stroke-linecap="round" stroke-dasharray="6 10" opacity="0.9"/>`;
    } else if (pair.fx === 'stripe' || pair.fx === 'wave' || pair.fx === 'marble') {
      ribbon += `<path d="${d}" class="wire-fx-flow" fill="none" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round" stroke-dasharray="14 10" opacity="0.82"/>`;
    } else {
      ribbon += `<path d="${d}" class="wire-fx-flow" fill="none" stroke="#ffffff" stroke-width="2.4" stroke-linecap="round" stroke-dasharray="18 8"/>`;
    }
    return { defs, ribbon };
  }

  function drawWires() {
    const sRect = stageEl.getBoundingClientRect();
    if (!sRect.width || !sRect.height) return;
    svgEl.setAttribute('viewBox', `0 0 ${sRect.width} ${sRect.height}`);

    let defsHtml = '';
    let pathsHtml = '';

    connected.forEach(id => {
      const pair = currentPairs.find(p => p.id === id);
      const a = getSocketCenter('left', id);
      const b = getSocketCenter('right', id);
      if (!pair || !a || !b) return;
      const midX = (a.x + b.x) / 2;
      const d = `M ${a.x} ${a.y} C ${midX} ${a.y}, ${midX} ${b.y}, ${b.x} ${b.y}`;
      const built = buildThemedRibbonPath(d, pair, 'c');
      defsHtml += built.defs;
      pathsHtml += built.ribbon;
    });

    if (activeDrag) {
      const pair = currentPairs.find(p => p.id === activeDrag.id);
      if (pair) {
        const { x1, y1, x2, y2 } = activeDrag;
        const midX = (x1 + x2) / 2;
        const d = `M ${x1} ${y1} C ${midX} ${y1}, ${midX} ${y2}, ${x2} ${y2}`;
        const built = buildThemedRibbonPath(d, pair, 'd');
        defsHtml += built.defs;
        pathsHtml += built.ribbon;
        pathsHtml += `<circle cx="${x2}" cy="${y2}" r="6.5" fill="${pair.c2}" stroke="#ffffff" stroke-width="2"/>`;
      }
    }

    svgEl.innerHTML = `<defs>${defsHtml}</defs>${pathsHtml}`;
  }

  function newRound() {
    completing = false;
    connected.clear();
    activeDrag = null;
    selectedTap = null;
    currentPairs = pickRandomRoundPairs();
    leftOrder = shuffle(currentPairs);
    rightOrder = shuffle(currentPairs);
    renderNodes();
    updateStatsUI();
    if (statusEl) {
      statusEl.textContent = 'Соедините все 5 пар одинаковых NFT-яиц проводами-лентами';
      statusEl.className = 'match3-status';
    }
    requestAnimationFrame(drawWires);
  }

  function renderNodes() {
    leftCol.innerHTML = '';
    rightCol.innerHTML = '';

    leftOrder.forEach(p => {
      const isDone = connected.has(p.id);
      const isSel = selectedTap && selectedTap.side === 'left' && selectedTap.id === p.id;
      const el = document.createElement('div');
      el.className = `wire-node left${isDone ? ' done' : ''}${isSel ? ' selected' : ''}`;
      el.dataset.side = 'left';
      el.dataset.id = p.id;
      el.innerHTML = `
        <div class="wire-egg">${renderNftIcon(p)}</div>
        <span class="wire-socket" style="background:${p.color};box-shadow:0 0 10px ${p.glow}"></span>
      `;
      el.addEventListener('pointerdown', e => onNodePointerDown(e, 'left', p));
      leftCol.appendChild(el);
    });

    rightOrder.forEach(p => {
      const isDone = connected.has(p.id);
      const isSel = selectedTap && selectedTap.side === 'right' && selectedTap.id === p.id;
      const el = document.createElement('div');
      el.className = `wire-node right${isDone ? ' done' : ''}${isSel ? ' selected' : ''}`;
      el.dataset.side = 'right';
      el.dataset.id = p.id;
      el.innerHTML = `
        <span class="wire-socket" style="background:${p.color};box-shadow:0 0 10px ${p.glow}"></span>
        <div class="wire-egg">${renderNftIcon(p)}</div>
      `;
      el.addEventListener('pointerdown', e => onNodePointerDown(e, 'right', p));
      rightCol.appendChild(el);
    });

    requestAnimationFrame(drawWires);
  }

  function completePair(id) {
    if (connected.has(id) || completing) return;
    connected.add(id);
    selectedTap = null;
    CasinoAudio.wireZap(connected.size);
    renderNodes();
    updateStatsUI();

    if (connected.size >= currentPairs.length) {
      completing = true;
      const st = CasinoApp.getState();
      st.wiresTotalEarned = (Number(st.wiresTotalEarned) || 0) + REWARD;
      CasinoApp.credit(REWARD, false, true);
      CasinoApp.logOperation('Яйце-провода', 'Подключены все 5 пар NFT-яиц', REWARD);
      CasinoApp.saveState();
      updateStatsUI();
      CasinoAudio.winTier(25);
      CasinoApp.burstCrystals(32);
      if (statusEl) {
        statusEl.textContent = `⚡ ВСЕ ПРОВОДА ПОДКЛЮЧЕНЫ! +${REWARD} 🥚`;
        statusEl.className = 'match3-status win';
      }
      setTimeout(newRound, 950);
    }
  }

  function onNodePointerDown(e, side, pair) {
    if (completing || connected.has(pair.id)) return;
    e.preventDefault();

    if (selectedTap && selectedTap.side !== side) {
      if (selectedTap.id === pair.id) {
        completePair(pair.id);
        return;
      } else {
        CasinoAudio.tick();
        selectedTap = null;
        renderNodes();
        return;
      }
    }

    const start = getSocketCenter(side, pair.id);
    if (!start) return;
    activeDrag = {
      side,
      id: pair.id,
      x1: start.x,
      y1: start.y,
      x2: start.x,
      y2: start.y,
      moved: false
    };
    drawWires();
  }

  window.addEventListener('pointermove', e => {
    if (!activeDrag) return;
    if (e.cancelable) e.preventDefault();
    const sRect = stageEl.getBoundingClientRect();
    activeDrag.x2 = e.clientX - sRect.left;
    activeDrag.y2 = e.clientY - sRect.top;
    if (Math.hypot(activeDrag.x2 - activeDrag.x1, activeDrag.y2 - activeDrag.y1) > 12) {
      activeDrag.moved = true;
    }
    drawWires();
  }, { passive: false });

  window.addEventListener('pointerup', e => {
    if (!activeDrag) return;
    const drag = activeDrag;
    activeDrag = null;

    if (!drag.moved) {
      selectedTap = (selectedTap && selectedTap.side === drag.side && selectedTap.id === drag.id)
        ? null
        : { side: drag.side, id: drag.id };
      CasinoAudio.tick();
      renderNodes();
      return;
    }

    const targetSide = drag.side === 'left' ? 'right' : 'left';
    const elUnder = document.elementFromPoint(e.clientX, e.clientY);
    const nodeEl = elUnder ? elUnder.closest(`.wire-node[data-side="${targetSide}"]`) : null;

    if (nodeEl && nodeEl.dataset.id === drag.id) {
      completePair(drag.id);
    } else {
      CasinoAudio.tick();
      drawWires();
    }
  });

  window.addEventListener('pointercancel', () => {
    if (!activeDrag) return;
    activeDrag = null;
    drawWires();
  });

  window.addEventListener('resize', () => {
    const panel = document.getElementById('panel-wires');
    if (panel && panel.classList.contains('active')) drawWires();
  });

  document.querySelectorAll('.tab-btn[data-tab="wires"]').forEach(btn => {
    btn.addEventListener('click', () => setTimeout(drawWires, 40));
  });

  window.CasinoWires = { refresh: () => { updateStatsUI(); drawWires(); } };
  newRound();
})();
