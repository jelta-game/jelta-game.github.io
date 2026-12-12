// Progress Modal Chart + Top Bar Mini Sparkline
(() => {
  const canvas = document.getElementById('progressChartCanvas');
  const miniCanvas = document.getElementById('miniProgressCanvas');
  const miniDeltaEl = document.getElementById('miniProgDelta');
  const kpiCurrent = document.getElementById('kpiCurrent');
  const kpiPeak = document.getElementById('kpiPeak');
  const kpiDelta = document.getElementById('kpiDelta');
  const kpiPoints = document.getElementById('kpiPoints');

  function renderMini(hist) {
    if (!miniCanvas) return;
    const mCtx = miniCanvas.getContext('2d');
    const vals = hist.map(h => h.bal);
    const cur = vals[vals.length - 1] ?? 0;
    const start = vals[0] ?? cur;
    const delta = cur - start;

    if (miniDeltaEl) {
      miniDeltaEl.textContent = `${delta >= 0 ? '+' : ''}${CasinoApp.formatNum(delta)}`;
      miniDeltaEl.style.color = delta >= 0 ? '#4ade80' : '#f87171';
    }

    const w = miniCanvas.width, h = miniCanvas.height;
    mCtx.clearRect(0, 0, w, h);

    const minV = Math.min(...vals);
    const maxV = Math.max(...vals);
    const span = Math.max(1, maxV - minV);
    const col = delta >= 0 ? '#e5be67' : '#f87171';

    mCtx.beginPath();
    vals.forEach((v, i) => {
      const x = vals.length <= 1 ? w / 2 : 3 + (i / (vals.length - 1)) * (w - 6);
      const y = h - 4 - ((v - minV) / span) * (h - 8);
      if (i === 0) mCtx.moveTo(x, y); else mCtx.lineTo(x, y);
    });
    mCtx.strokeStyle = col;
    mCtx.lineWidth = 1.8;
    mCtx.stroke();
  }

  function render() {
    const hist = CasinoApp.getHistory();
    renderMini(hist);
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const vals = hist.map(h => h.bal);
    const cur = vals[vals.length - 1] ?? 0;
    const start = vals[0] ?? cur;
    const peak = Math.max(...vals, cur);
    const delta = cur - start;

    kpiCurrent.textContent = CasinoApp.formatNum(cur);
    kpiPeak.textContent = CasinoApp.formatNum(peak);
    kpiDelta.textContent = `${delta >= 0 ? '+' : ''}${CasinoApp.formatNum(delta)}`;
    kpiDelta.style.color = delta >= 0 ? '#4ade80' : '#f87171';
    kpiPoints.textContent = CasinoApp.formatNum(CasinoApp.getTotalOperations ? CasinoApp.getTotalOperations() : hist.length);

    const w = canvas.width, h = canvas.height;
    const padR = 24, padT = 22, padB = 30;

    let minV = Math.min(...vals);
    let maxV = Math.max(...vals);
    if (maxV - minV < 100) {
      minV = Math.max(0, minV - 50);
      maxV += 50;
    } else {
      const margin = (maxV - minV) * 0.12;
      minV = Math.max(0, minV - margin);
      maxV += margin;
    }

    ctx.font = '600 11px "JetBrains Mono", monospace';
    let maxLabelW = 44;
    for (let i = 0; i <= 4; i++) {
      const v = maxV - ((maxV - minV) * i) / 4;
      maxLabelW = Math.max(maxLabelW, ctx.measureText(CasinoApp.formatNum(v)).width);
    }
    const padL = Math.min(Math.round(w * 0.35), Math.max(62, Math.ceil(maxLabelW) + 18));
    const plotW = w - padL - padR, plotH = h - padT - padB;

    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#12100E';
    ctx.fillRect(0, 0, w, h);

    const toX = i => hist.length <= 1 ? padL + plotW / 2 : padL + (i / (hist.length - 1)) * plotW;
    const toY = v => padT + (1 - (v - minV) / (maxV - minV)) * plotH;

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.07)';
    ctx.lineWidth = 1;
    ctx.fillStyle = '#A69F95';
    ctx.font = '600 11px "JetBrains Mono", monospace';
    ctx.textAlign = 'right';
    for (let i = 0; i <= 4; i++) {
      const y = padT + (plotH * i) / 4;
      const v = maxV - ((maxV - minV) * i) / 4;
      ctx.beginPath();
      ctx.moveTo(padL, y);
      ctx.lineTo(w - padR, y);
      ctx.stroke();
      ctx.fillText(CasinoApp.formatNum(v), padL - 8, y + 4);
    }

    const sy = toY(start);
    ctx.save();
    ctx.setLineDash([5, 5]);
    ctx.strokeStyle = 'rgba(245, 197, 24, 0.35)';
    ctx.beginPath();
    ctx.moveTo(padL, sy);
    ctx.lineTo(w - padR, sy);
    ctx.stroke();
    ctx.restore();

    const lineCol = delta >= 0 ? '#F5C518' : '#EF4444';

    if (hist.length >= 2) {
      const grad = ctx.createLinearGradient(0, padT, 0, h - padB);
      grad.addColorStop(0, delta >= 0 ? 'rgba(245, 197, 24, 0.24)' : 'rgba(239, 68, 68, 0.24)');
      grad.addColorStop(1, 'rgba(18, 16, 14, 0)');

      ctx.beginPath();
      vals.forEach((v, i) => {
        const x = toX(i), y = toY(v);
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      });
      ctx.lineTo(toX(vals.length - 1), h - padB);
      ctx.lineTo(toX(0), h - padB);
      ctx.closePath();
      ctx.fillStyle = grad;
      ctx.fill();

      ctx.beginPath();
      vals.forEach((v, i) => {
        const x = toX(i), y = toY(v);
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      });
      ctx.strokeStyle = lineCol;
      ctx.lineWidth = 2.4;
      ctx.stroke();
    }

    const lx = toX(vals.length - 1), ly = toY(cur);
    ctx.beginPath();
    ctx.arc(lx, ly, 4.5, 0, Math.PI * 2);
    ctx.fillStyle = '#F5F3EF';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(lx, ly, 8, 0, Math.PI * 2);
    ctx.strokeStyle = lineCol;
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  CasinoApp.onHistoryChange(render);
  window.CasinoProgress = { render };
  render();
})();
