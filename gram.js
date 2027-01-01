// $GRAM Crypto Perpetual Futures (Live Chart, Long/Short, Leverage, Liquidation & Laughing Roast)
(() => {
  const ROASTS = [
    'АХАХАХА! Спасибо за ликвидность, хомячок! 😂📉',
    'Купил на хаях — прокатился на... плече! 🤣',
    'Плечо ×100 было гениальной идеей, да? 😂💀',
    'МАРЖИН-КОЛЛ! Пора на завод, крипто-инвестор! 🤣🏭',
    'График пошёл не туда? А ты думал в сказку попал?! 😂🔥',
    'Твои яйца теперь принадлежат рынку $GRAM! 🤣🥚',
    'Шортил дно? Лонговал пик? Уважаемо! 😂🤡',
    'Ликвидация прошла успешно! Хочешь ещё разок? 🤣📉'
  ];
  const EMOJIS = ['😂', '🤣', '😹', '🤡'];

  const canvas = document.getElementById('gramChartCanvas');
  const ctx = canvas.getContext('2d');
  const LOGICAL_W = canvas.width;
  const LOGICAL_H = canvas.height;
  const DPR = (window.innerWidth <= 768) ? 1 : Math.min(1.5, Math.max(1.25, window.devicePixelRatio || 1.25));
  const gramPanelEl = document.getElementById('panel-gram');
  canvas.width = Math.round(LOGICAL_W * DPR);
  canvas.height = Math.round(LOGICAL_H * DPR);
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  const priceDisplay = document.getElementById('gramPriceDisplay');
  const changePill = document.getElementById('gramChangePill');
  const posBar = document.getElementById('gramPosBar');
  const gposSide = document.getElementById('gposSide');
  const gposEntry = document.getElementById('gposEntry');
  const gposLiq = document.getElementById('gposLiq');
  const gposPnl = document.getElementById('gposPnl');
  const feeEl = document.getElementById('gramFee');
  const grossEl = document.getElementById('gramGross');
  const breakEl = document.getElementById('gramBreakEven');
  const closeBtn = document.getElementById('gramCloseBtn');

  const betInput = document.getElementById('gramBetInput');
  const levBadge = document.getElementById('gramLevBadge');
  const sizePreview = document.getElementById('gramSizePreview');
  const liqPctPreview = document.getElementById('gramLiqPctPreview');
  const longBtn = document.getElementById('gramLongBtn');
  const shortBtn = document.getElementById('gramShortBtn');

  const liqOverlay = document.getElementById('liqOverlay');
  const liqEmoji = document.getElementById('liqEmoji');
  const liqRoast = document.getElementById('liqRoast');
  const liqLoss = document.getElementById('liqLoss');

  const MAX_POINTS = 90;
  let prices = [];
  let currentPrice = 1.0;
  let trend = 0;
  let leverage = 10;
  let position = null; // { side: 'long'|'short', margin, leverage, entry, liqPrice }
  let liqTimer = null;

  // Seed initial price history
  for (let i = 0; i < MAX_POINTS; i++) {
    const step = (Math.random() - 0.5) * 0.018;
    currentPrice = Math.max(0.15, currentPrice * (1 + step));
    prices.push(currentPrice);
  }
  const basePrice = prices[0];

  function updateOrderPreview() {
    const margin = Math.max(0, Math.floor(Number(betInput.value) || 0));
    levBadge.textContent = `Плечо ×${leverage}`;
    sizePreview.textContent = CasinoApp.formatNum(margin * leverage);
    const liqMove = (100 / leverage).toFixed(leverage >= 50 ? 2 : 1);
    liqPctPreview.textContent = `±${liqMove}%`;
  }

  document.querySelectorAll('#gramLeverageGrid .btn-preset').forEach(btn => {
    btn.addEventListener('click', () => {
      if (position) return;
      CasinoAudio.chip();
      leverage = Number(btn.dataset.lev);
      document.querySelectorAll('#gramLeverageGrid .btn-preset').forEach(b => b.classList.toggle('active', b === btn));
      updateOrderPreview();
    });
  });

  betInput.addEventListener('input', updateOrderPreview);

  document.querySelectorAll('[data-g-bet]').forEach(btn => {
    btn.addEventListener('click', () => {
      if (position) return;
      CasinoAudio.chip();
      const cur = Math.max(1, Math.floor(Number(betInput.value) || 0));
      const bal = CasinoApp.getBalance();
      const act = btn.dataset.gBet;
      if (act === 'half') betInput.value = String(Math.max(1, Math.floor(cur / 2)));
      if (act === 'double') betInput.value = String(Math.min(bal || cur * 2, cur * 2));
      if (act === 'max') betInput.value = String(Math.max(1, bal));
      updateOrderPreview();
    });
  });

  function calcPnl(pos, price) {
    const pctMove = pos.side === 'long'
      ? (price - pos.entry) / pos.entry
      : (pos.entry - price) / pos.entry;
    const size = pos.margin * pos.leverage;
    const gross = pctMove * size, fee = 0, breakEven = pos.entry;
    const pnl = gross;

    return { pnl, roePct: pnl / pos.margin * 100, gross, fee, breakEven };
  }

  let busy=false,feed=null;
  async function pricesFor(pos){
    feed?.abort();
    const controller=feed=new AbortController();
    try{
      const response=await fetch('https://jelta.makarminkov2010.workers.dev/api/trade',{
        method:'POST',credentials:'omit',redirect:'error',referrerPolicy:'no-referrer',signal:controller.signal,
        headers:{'Content-Type':'text/plain;charset=UTF-8'},
        body:JSON.stringify({action:'gramFeed',id:pos.id,initData:window.Telegram.WebApp.initData})
      });
      if(!response.ok||!response.body)throw Error('Feed');
      const reader=response.body.getReader(),decoder=new TextDecoder();
      let pending='';
      while(position===pos&&!controller.signal.aborted){
        const {done,value}=await reader.read();
        if(done)break;
        const rows=(pending+decoder.decode(value,{stream:true})).split('\n');
        pending=rows.pop();
        for(const row of rows){
          if(!row||position!==pos)continue;
          const q=JSON.parse(row);
          currentPrice=q.price;prices.push(currentPrice);
          if(prices.length>MAX_POINTS)prices.shift();
          updatePositionUI();showQuote();
          if(gramPanelEl?.classList.contains('active'))drawChart();
          if(q.done){if(!busy)closePosition();return}
        }
      }
    }catch{}
    if(!controller.signal.aborted&&position===pos){
      priceDisplay.textContent='Обновляем цену…';
      setTimeout(()=>{if(position===pos&&!controller.signal.aborted)pricesFor(pos)},3000);
    }
  }
  async function openPosition(side) {
    if(busy)return;
    if (position) {
      CasinoApp.toast('Сначала закройте текущую сделку!', 'error');
      return;
    }
    const margin = Math.floor(Number(betInput.value) || 0);
    if (margin <= 0) {
      CasinoApp.toast('Введите маржу (ставку)!', 'error');
      return;
    }
    busy=true;
    const receipt=await window.CasinoCloud?.trade({action:'round',game:'gramOpen',choice:{side,entry:currentPrice,leverage},bet:margin});
    busy=false;
    if(!receipt)return;
    CasinoAudio.chip();
    resumePosition(receipt.outcome.run);
  }
  function resumePosition(run){
    const {side,entry,leverage,liqPrice}=run;
    position=run;
    currentPrice=entry;
    pricesFor(run);

    CasinoApp.setGameActive('gram', true);
    posBar.classList.remove('hidden');
    gposSide.textContent = `${side === 'long' ? '📈 LONG' : '📉 SHORT'} ×${leverage}`;
    gposSide.style.color = side === 'long' ? '#34d399' : '#f87171';
    gposEntry.textContent = `$${entry.toFixed(6)}`;
    gposLiq.textContent = `$${liqPrice.toFixed(4)}`;
    longBtn.disabled = true;
    shortBtn.disabled = true;
    updatePositionUI();
    showQuote();
    drawChart();
    CasinoApp.toast(`Открыт ${side.toUpperCase()} ×${leverage} на $GRAM по $${entry.toFixed(4)}!`);
  }

  window.resumeGram=resumePosition;
  async function closePosition() {
    if(!position||busy)return;
    busy=true;
    const receipt=await window.CasinoCloud?.trade({action:'round',game:'gramClose',choice:position.id});
    busy=false;
    if(!receipt)return;
    feed?.abort();
    currentPrice=receipt.outcome.price;
    if(receipt.outcome.liquidated){triggerLiquidation();return}
    const returned=receipt.payout;
    const pnl=returned-position.margin,roePct=100*pnl/position.margin;

    if (pnl > 0) {
      // Scale win celebration based on ROE%
      const pseudoChance = roePct >= 150 ? 6 : roePct >= 60 ? 15 : roePct >= 25 ? 30 : 50;
      CasinoApp.celebrateWin(pseudoChance);
      CasinoApp.toast(`Сделка $GRAM закрыта в плюс! +${CasinoApp.formatNum(pnl)} яиц (+${roePct.toFixed(1)}%) 🥚`, 'win');
    } else if (pnl < 0) {
      CasinoAudio.lose();
      CasinoApp.toast(`Сделка $GRAM закрыта: ${CasinoApp.formatNum(pnl)} яиц (${roePct.toFixed(1)}%)`, 'error');
    } else CasinoApp.toast('Сделка закрыта в ноль. Маржа возвращена.');

    CasinoApp.recordGame(
      '$GRAM',
      `${position.side.toUpperCase()} ×${position.leverage} (${roePct >= 0 ? '+' : ''}${roePct.toFixed(1)}%)`,
      position.margin,
      returned,true
    );

    position = null;
    showQuote();
    drawChart();
    CasinoApp.setGameActive('gram', false);
    posBar.classList.add('hidden');
    longBtn.disabled = false;
    shortBtn.disabled = false;
  }

  function triggerLiquidation() {
    if (!position) return;
    const lostMargin = position.margin;
    const posDesc = `${position.side.toUpperCase()} ×${position.leverage} — ЛИКВИДАЦИЯ`;

    CasinoApp.recordGame('$GRAM', posDesc, lostMargin, 0, true);
    CasinoAudio.liquidated();

    document.body.classList.remove('screen-shake');
    void document.body.offsetWidth;
    document.body.classList.add('screen-shake');

    // Fullscreen Laughing Emoji + Sarcastic Roast
    liqEmoji.textContent = EMOJIS[Math.floor(Math.random() * EMOJIS.length)];
    liqRoast.textContent = ROASTS[Math.floor(Math.random() * ROASTS.length)];
    liqLoss.textContent = `Сожжено: -${CasinoApp.formatNum(lostMargin)} яиц 🥚`;
    liqOverlay.classList.remove('hidden');

    if (liqTimer) clearTimeout(liqTimer);
    liqTimer = setTimeout(() => {
      liqOverlay.classList.add('hidden');
    }, 3400);

    position = null;
    CasinoApp.setGameActive('gram', false);
    posBar.classList.add('hidden');
    longBtn.disabled = false;
    shortBtn.disabled = false;
  }

  liqOverlay.addEventListener('click', () => {
    liqOverlay.classList.add('hidden');
    if (liqTimer) clearTimeout(liqTimer);
  });

  longBtn.addEventListener('click', () => openPosition('long'));
  shortBtn.addEventListener('click', () => openPosition('short'));
  closeBtn.addEventListener('click', closePosition);

  function updatePositionUI() {
    if (!position) return;
    const { pnl, roePct, fee, gross, breakEven } = calcPnl(position, currentPrice);
    grossEl.textContent = (gross > 0 ? '+' : '') + gross.toFixed(2) + ' 🥚';
    feeEl.textContent = '' + fee.toFixed(2) + ' 🥚';
    const long = position.side === 'long';
    const limit = (long ? Math.ceil : Math.floor)(breakEven * 1e6) / 1e6;
    breakEl.textContent = (long ? '≥ $' : '≤ $') + limit.toFixed(6);
    const sign = pnl >= 0 ? '+' : '';
    gposPnl.textContent = `${sign}${pnl.toFixed(2)} (${sign}${roePct.toFixed(1)}%)`;
    gposPnl.style.color = pnl >= 0 ? '#34d399' : '#f87171';
  }

  // Pure zero-edge random walk (no predictable trend or wall bounce — impossible to farm!)
  function showQuote() {
    priceDisplay.textContent = '$' + currentPrice.toFixed(6);
    const ref = position ? position.entry : basePrice;
    const pct = (currentPrice / ref - 1) * 100;
    changePill.textContent = (pct >= 0 ? '+' : '') + pct.toFixed(2) + '%' + (position ? ' от входа' : '');
    changePill.className = 'gram-change-pill ' + (pct >= 0 ? 'up' : 'down');
  }

  function tickPrice() {
    if(position||busy)return;
    // Symmetric Box-Muller-like noise with occasional volatility spike
    const u = (Math.random() + Math.random() + Math.random() - 1.5) * 0.011;
    let delta = Math.random() < 0.06 ? u * 2.1 : u;

    if (!position) {
      if (currentPrice > 4) delta -= 0.004;
      if (currentPrice < 0.20) delta += 0.004;
    }
    // Symmetric increments, capped on both sides at the distance to liquidation.
    let move = currentPrice * delta;
    let bound = currentPrice * 0.99;
    if (position) bound = Math.min(bound, Math.abs(currentPrice-position.liqPrice));
    if (position && Math.abs(move)>=bound && Math.sign(move)===Math.sign(position.liqPrice-currentPrice)) {
      currentPrice=position.liqPrice;
    } else currentPrice += Math.sign(move)*Math.min(bound,Math.abs(move));

    prices.push(currentPrice);
    if (prices.length > MAX_POINTS) prices.shift();


    showQuote();
    if (!gramPanelEl || gramPanelEl.classList.contains('active')) {
      drawChart();
    }
  }

  function drawChart() {
    const w = LOGICAL_W;
    const h = LOGICAL_H;
    const padL = 14;
    const padR = 72;
    const padT = 22;
    const padB = 24;
    const plotW = w - padL - padR;
    const plotH = h - padT - padB;

    ctx.clearRect(0, 0, w, h);

    // Dark neutral #12100E trading chart background
    ctx.fillStyle = '#12100E';
    ctx.fillRect(0, 0, w, h);

    // A trade must never rescale the price trace. Distant levels stay in the position bar.
    let minP = Math.min(...prices);
    let maxP = Math.max(...prices);
    const threshold = position && calcPnl(position,currentPrice).breakEven;
    const span = Math.max(currentPrice * 0.005, maxP - minP);
    const middle = (maxP + minP) / 2;
    minP = middle - span * 0.64;
    maxP = middle + span * 0.64;

    const toX = idx => padL + (idx / (prices.length - 1)) * plotW;
    const toY = p => padT + (1 - (p - minP) / (maxP - minP)) * plotH;

    // Horizontal grid lines + price labels
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.07)';
    ctx.lineWidth = 1;
    ctx.fillStyle = '#A69F95';
    ctx.font = '600 11px "JetBrains Mono", monospace';
    ctx.textAlign = 'left';
    for (let i = 0; i <= 4; i++) {
      const y = padT + (plotH * i) / 4;
      const pVal = maxP - ((maxP - minP) * i) / 4;
      ctx.beginPath();
      ctx.moveTo(padL, y);
      ctx.lineTo(w - padR, y);
      ctx.stroke();
      ctx.fillText(`$${pVal.toFixed(4)}`, w - padR + 6, y + 4);
    }

    // Price line color
    const isUp = currentPrice >= (position ? position.entry : basePrice);
    const lineColor = isUp ? '#22C55E' : '#EF4444';

    // Area gradient under curve
    const areaGrad = ctx.createLinearGradient(0, padT, 0, h - padB);
    areaGrad.addColorStop(0, isUp ? 'rgba(34, 197, 94, 0.24)' : 'rgba(239, 68, 68, 0.24)');
    areaGrad.addColorStop(1, 'rgba(18, 16, 14, 0)');

    ctx.beginPath();
    prices.forEach((p, i) => {
      const x = toX(i);
      const y = toY(p);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.lineTo(toX(prices.length - 1), h - padB);
    ctx.lineTo(toX(0), h - padB);
    ctx.closePath();
    ctx.fillStyle = areaGrad;
    ctx.fill();

    // Main $GRAM price line
    ctx.beginPath();
    prices.forEach((p, i) => {
      const x = toX(i);
      const y = toY(p);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.strokeStyle = lineColor;
    ctx.lineWidth = 2.6;
    ctx.stroke();

    // Active position Entry & Liquidation lines
    if (position) {
      ctx.save();
      function level(price,label,x,color,dash){
        if(price<minP||price>maxP)return;
        const y=toY(price);
        ctx.strokeStyle=ctx.fillStyle=color;
        ctx.setLineDash(dash);
        ctx.lineWidth=1.6;
        ctx.beginPath();
        ctx.moveTo(padL,y);
        ctx.lineTo(w-padR,y);
        ctx.stroke();
        ctx.fillText(label,x,y-5);
      }
      level(position.entry,'ВХОД $'+position.entry.toFixed(4),padL+6,'#F5C518',[6,4]);
      level(threshold,'БЕЗУБЫТОК $'+threshold.toFixed(5),w-padR-160,'#65e6fc',[3,5]);
      level(position.liqPrice,'⚠ ЛИКВ. $'+position.liqPrice.toFixed(4),padL+plotW*0.4,'#F87171',[4,4]);
      ctx.restore();
    }

    const lastX = toX(prices.length - 1);
    const lastY = toY(currentPrice);
    ctx.beginPath();
    ctx.arc(lastX, lastY, 4.5, 0, Math.PI * 2);
    ctx.fillStyle = '#F5F3EF';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(lastX, lastY, 8.5, 0, Math.PI * 2);
    ctx.strokeStyle = lineColor;
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  updateOrderPreview();
  showQuote();
  window.addEventListener('jelta:tabchange', e => { if (e.detail.tab === 'gram') drawChart(); });
  drawChart();
  setInterval(tickPrice, 600);
})();
