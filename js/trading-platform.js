/* ============================================================
   TRADING-PLATFORM.JS — Full trading UI logic
   ============================================================ */

// ── Order Ticket ─────────────────────────────────────────
const buyBtn     = document.getElementById('buyBtn');
const sellBtn    = document.getElementById('sellBtn');
const submitBtn  = document.getElementById('submitOrder');
const orderType  = document.getElementById('orderType');
const limitGroup = document.getElementById('limitPriceGroup');
const bidEl      = document.getElementById('bidPrice');
const askEl      = document.getElementById('askPrice');
const spreadEl   = document.getElementById('spreadDisplay');
const notional   = document.getElementById('notionalVal');
const margin     = document.getElementById('marginVal');
const qtyEl      = document.getElementById('qty');

let isBuy = true;

function setMode(buy) {
  isBuy = buy;
  buyBtn.classList.toggle('active', buy);
  sellBtn.classList.toggle('active', !buy);
  if (buy) {
    buyBtn.classList.add('buy');
    sellBtn.classList.remove('sell');
    submitBtn.textContent = 'Place Buy Order';
    submitBtn.classList.remove('sell-mode');
  } else {
    sellBtn.classList.add('sell');
    buyBtn.classList.remove('buy');
    submitBtn.textContent = 'Place Sell Order';
    submitBtn.classList.add('sell-mode');
  }
}
buyBtn?.addEventListener('click', () => setMode(true));
sellBtn?.addEventListener('click', () => setMode(false));
setMode(true);

orderType?.addEventListener('change', () => {
  const isLimit = ['Limit','Stop-Limit'].includes(orderType.value);
  limitGroup.style.display = isLimit ? 'block' : 'none';
});

let currentBid = 82.41, currentAsk = 82.47;
function updatePrices() {
  const mid = currentBid + (currentAsk - currentBid) / 2;
  const delta = (Math.random() - 0.5) * 0.08;
  currentBid = parseFloat((mid + delta - 0.03).toFixed(2));
  currentAsk = parseFloat((mid + delta + 0.03).toFixed(2));
  if (bidEl) bidEl.textContent = currentBid.toFixed(2);
  if (askEl) askEl.textContent = currentAsk.toFixed(2);
  if (spreadEl) spreadEl.textContent = (currentAsk - currentBid).toFixed(2);
  updateOrderSummary();
}

function updateOrderSummary() {
  const qty = parseInt(qtyEl?.value || 10, 10);
  const lots = qty * 1000;
  const price = isBuy ? currentAsk : currentBid;
  const not = (lots * price).toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
  const mar = (lots * price * 0.1).toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
  if (notional) notional.textContent = not;
  if (margin)   margin.textContent   = mar;
}

qtyEl?.addEventListener('input', updateOrderSummary);
setInterval(updatePrices, 2000);

submitBtn?.addEventListener('click', () => {
  const side = isBuy ? 'BUY' : 'SELL';
  const qty  = qtyEl?.value || 10;
  const inst = document.getElementById('instrumentSelect')?.value.split('(')[0].trim();
  const price = isBuy ? currentAsk : currentBid;
  const msg = document.createElement('div');
  msg.style.cssText = `
    position:fixed; top:80px; right:24px; z-index:9999;
    background:${isBuy ? '#10b981' : '#ef4444'};
    color:#fff; padding:14px 20px; border-radius:10px;
    font-size:0.85rem; font-weight:600;
    box-shadow:0 8px 32px rgba(0,0,0,0.4);
    animation: fadeUp 0.3s ease;
  `;
  msg.textContent = `✓ ${side} ${qty} lots ${inst} @ $${price.toFixed(2)} — Order Placed`;
  document.body.appendChild(msg);
  setTimeout(() => msg.remove(), 3500);
});

// ── Order Book ───────────────────────────────────────────
function generateOrderBook(mid) {
  const levels = 8;
  const asks = [], bids = [];
  for (let i = 0; i < levels; i++) {
    const askPrice = mid + 0.03 + i * 0.04 + Math.random() * 0.02;
    const bidPrice = mid - 0.03 - i * 0.04 - Math.random() * 0.02;
    const askVol   = Math.round(Math.random() * 500 + 50);
    const bidVol   = Math.round(Math.random() * 500 + 50);
    asks.push({ price: askPrice.toFixed(2), vol: askVol, total: (askVol * askPrice).toFixed(0) });
    bids.push({ price: bidPrice.toFixed(2), vol: bidVol, total: (bidVol * bidPrice).toFixed(0) });
  }
  return { asks: asks.reverse(), bids };
}

function renderOrderBook() {
  const mid = (currentBid + currentAsk) / 2;
  const { asks, bids } = generateOrderBook(mid);
  const maxVol = Math.max(...asks.map(a => a.vol), ...bids.map(b => b.vol));

  const asksEl = document.getElementById('obAsks');
  const bidsEl = document.getElementById('obBids');
  const midEl  = document.getElementById('obMid');

  if (asksEl) asksEl.innerHTML = asks.map(a => `
    <div class="ob-row ob-ask-row">
      <span>${a.price}</span>
      <span>${a.vol.toLocaleString()}</span>
      <span>${parseInt(a.total).toLocaleString()}</span>
      <div class="ob-bar" style="width:${(a.vol/maxVol*100).toFixed(0)}%"></div>
    </div>`).join('');

  if (bidsEl) bidsEl.innerHTML = bids.map(b => `
    <div class="ob-row ob-bid-row">
      <span>${b.price}</span>
      <span>${b.vol.toLocaleString()}</span>
      <span>${parseInt(b.total).toLocaleString()}</span>
      <div class="ob-bar" style="width:${(b.vol/maxVol*100).toFixed(0)}%"></div>
    </div>`).join('');

  if (midEl) midEl.innerHTML = `${mid.toFixed(2)} <span class="ob-mid-label">LAST</span>`;
}

renderOrderBook();
setInterval(renderOrderBook, 3000);

// ── Trading Chart (Candlestick) ──────────────────────────
(function initTradingChart() {
  const canvas = document.getElementById('tradingChart');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let chartType = 'candle';

  function generateCandles(base, count) {
    const candles = [];
    let price = base;
    for (let i = 0; i < count; i++) {
      const open  = price;
      const body  = (Math.random() - 0.47) * price * 0.012;
      const close = parseFloat((open + body).toFixed(2));
      const wickH = Math.random() * price * 0.008;
      const wickL = Math.random() * price * 0.008;
      const high  = parseFloat((Math.max(open, close) + wickH).toFixed(2));
      const low   = parseFloat((Math.min(open, close) - wickL).toFixed(2));
      candles.push({ open, high, low, close });
      price = close;
    }
    return candles;
  }

  let candles = generateCandles(82.44, 80);

  function drawCandleChart() {
    const W = canvas.offsetWidth;
    const H = canvas.offsetHeight;
    canvas.width  = W * window.devicePixelRatio;
    canvas.height = H * window.devicePixelRatio;
    ctx.scale(window.devicePixelRatio, window.devicePixelRatio);

    const padL = 52, padR = 20, padT = 24, padB = 32;
    const chartW = W - padL - padR;
    const chartH = H - padT - padB;

    const minVal = Math.min(...candles.map(c => c.low)) * 0.999;
    const maxVal = Math.max(...candles.map(c => c.high)) * 1.001;
    const range  = maxVal - minVal;

    function yPos(v) { return padT + chartH - ((v - minVal) / range) * chartH; }

    // Background
    ctx.fillStyle = '#0d1b2e';
    ctx.fillRect(0, 0, W, H);

    // Grid
    const gridN = 6;
    for (let i = 0; i <= gridN; i++) {
      const y = padT + (chartH / gridN) * i;
      ctx.strokeStyle = 'rgba(26,46,74,0.5)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(padL, y); ctx.lineTo(padL + chartW, y);
      ctx.stroke();

      const val = maxVal - (range / gridN) * i;
      ctx.fillStyle = '#4a5568';
      ctx.font = '10px Inter, sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText(val.toFixed(1), padL - 6, y + 4);
    }

    if (chartType === 'candle') {
      const cw  = Math.max(2, (chartW / candles.length) - 2);
      const gap = chartW / candles.length;
      candles.forEach((c, i) => {
        const x = padL + i * gap + gap / 2;
        const isUp = c.close >= c.open;
        const color = isUp ? '#10b981' : '#ef4444';

        // Wick
        ctx.beginPath();
        ctx.moveTo(x, yPos(c.high));
        ctx.lineTo(x, yPos(c.low));
        ctx.strokeStyle = color;
        ctx.lineWidth = 1;
        ctx.stroke();

        // Body
        const bodyTop = yPos(Math.max(c.open, c.close));
        const bodyBot = yPos(Math.min(c.open, c.close));
        const bodyH   = Math.max(1, bodyBot - bodyTop);
        ctx.fillStyle = isUp ? color : color;
        ctx.fillRect(x - cw / 2, bodyTop, cw, bodyH);
      });
    } else {
      // Line chart
      const gap = chartW / candles.length;
      const areaGrad = ctx.createLinearGradient(0, padT, 0, padT + chartH);
      areaGrad.addColorStop(0, 'rgba(16,185,129,0.2)');
      areaGrad.addColorStop(1, 'rgba(16,185,129,0)');

      ctx.beginPath();
      candles.forEach((c, i) => {
        const x = padL + i * gap + gap / 2;
        i === 0 ? ctx.moveTo(x, yPos(c.close)) : ctx.lineTo(x, yPos(c.close));
      });
      ctx.strokeStyle = '#10b981';
      ctx.lineWidth = 2;
      ctx.lineJoin = 'round';
      ctx.stroke();

      // Fill
      ctx.lineTo(padL + (candles.length - 1) * gap + gap / 2, padT + chartH);
      ctx.lineTo(padL, padT + chartH);
      ctx.closePath();
      ctx.fillStyle = areaGrad;
      ctx.fill();
    }
  }

  drawCandleChart();
  window.addEventListener('resize', drawCandleChart, { passive: true });

  // Add new candle every 5s
  setInterval(() => {
    const last = candles[candles.length - 1];
    const open  = last.close;
    const body  = (Math.random() - 0.47) * open * 0.008;
    const close = parseFloat((open + body).toFixed(2));
    const high  = parseFloat((Math.max(open, close) + Math.random() * open * 0.004).toFixed(2));
    const low   = parseFloat((Math.min(open, close) - Math.random() * open * 0.004).toFixed(2));
    candles = [...candles.slice(1), { open, high, low, close }];
    drawCandleChart();
  }, 5000);

  document.getElementById('candleBtn')?.addEventListener('click', () => {
    chartType = 'candle';
    document.getElementById('candleBtn').classList.add('active');
    document.getElementById('lineBtn').classList.remove('active');
    drawCandleChart();
  });
  document.getElementById('lineBtn')?.addEventListener('click', () => {
    chartType = 'line';
    document.getElementById('lineBtn').classList.add('active');
    document.getElementById('candleBtn').classList.remove('active');
    drawCandleChart();
  });
})();

// ── Positions ────────────────────────────────────────────
const POSITIONS = [
  { inst: 'WTI Crude Oil', side: 'Buy',  qty: 50,  open: 81.20, margin: 406000 },
  { inst: 'Henry Hub Gas', side: 'Buy',  qty: 100, open: 2.68,  margin: 26800  },
  { inst: 'Brent Crude',   side: 'Sell', qty: 25,  open: 87.40, margin: 218500 },
];

let livePositionPrices = {
  'WTI Crude Oil': 82.44,
  'Henry Hub Gas': 2.74,
  'Brent Crude':   86.17,
};

function renderPositions() {
  const tbody = document.getElementById('positionsBody');
  if (!tbody) return;
  tbody.innerHTML = POSITIONS.map(p => {
    const current = livePositionPrices[p.inst] || p.open;
    const dir  = p.side === 'Buy' ? 1 : -1;
    const pnl  = dir * (current - p.open) * p.qty * 1000;
    const pnlStr = (pnl >= 0 ? '+' : '') + pnl.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
    const cls  = pnl >= 0 ? 'pos-pnl-pos' : 'pos-pnl-neg';
    const sideCls = p.side === 'Buy' ? 'pos-buy' : 'pos-sell';
    return `<tr>
      <td><strong>${p.inst}</strong></td>
      <td class="${sideCls}">${p.side}</td>
      <td>${p.qty}</td>
      <td>$${p.open.toFixed(2)}</td>
      <td>$${current.toFixed(2)}</td>
      <td class="${cls}">${pnlStr}</td>
      <td>$${p.margin.toLocaleString()}</td>
      <td><button class="close-btn">Close</button></td>
    </tr>`;
  }).join('');
}

setInterval(() => {
  Object.keys(livePositionPrices).forEach(key => {
    const delta = (Math.random() - 0.5) * livePositionPrices[key] * 0.003;
    livePositionPrices[key] = parseFloat((livePositionPrices[key] + delta).toFixed(2));
  });
  renderPositions();
}, 4000);
renderPositions();

// ── Market Watch ─────────────────────────────────────────
const MW_INSTRUMENTS = [
  { name: 'WTI Crude',   sym: 'CL',  price: 82.44,  chg: 1.23  },
  { name: 'Brent Crude', sym: 'CO',  price: 86.17,  chg: 0.95  },
  { name: 'Henry Hub',   sym: 'NG',  price: 2.74,   chg: 0.08  },
  { name: 'TTF Gas',     sym: 'TTF', price: 38.92,  chg: -1.45 },
  { name: 'RBOB',        sym: 'RB',  price: 265.80, chg: 3.40  },
  { name: 'ULSD',        sym: 'HO',  price: 275.40, chg: -1.85 },
  { name: 'Brent-WTI',   sym: 'SPR', price: 3.73,   chg: -0.28 },
];

function renderMW() {
  const list = document.getElementById('mwList');
  if (!list) return;
  list.innerHTML = MW_INSTRUMENTS.map(m => {
    const isUp = m.chg >= 0;
    const cls  = isUp ? 'up' : 'down';
    const arr  = isUp ? '▲' : '▼';
    return `<div class="mw-row">
      <div><div class="mw-name">${m.name}</div><div class="mw-sym">${m.sym}</div></div>
      <div class="mw-price-col">
        <div class="mw-price">${m.price.toFixed(2)}</div>
        <div class="mw-chg ${cls}">${arr} ${Math.abs(m.chg).toFixed(2)}</div>
      </div>
    </div>`;
  }).join('');
}
renderMW();
setInterval(() => {
  MW_INSTRUMENTS.forEach(m => {
    const delta = (Math.random() - 0.5) * m.price * 0.002;
    m.price = parseFloat(Math.max(m.price + delta, 0.01).toFixed(2));
    m.chg   = parseFloat((m.chg + delta * 0.3).toFixed(2));
  });
  renderMW();
}, 3500);

// ── News Feed ────────────────────────────────────────────
const NEWS_FEED = [
  { tag: 'OPEC+',     headline: 'OPEC+ extends supply cuts through Q3 2026', time: '2m ago' },
  { tag: 'WTI',       headline: 'WTI breaks $83 resistance on inventory draw', time: '14m ago' },
  { tag: 'LNG',       headline: 'Asian LNG demand surges on heat wave', time: '28m ago' },
  { tag: 'BRENT',     headline: 'Brent-WTI spread narrows to 3.73 as US exports rise', time: '45m ago' },
  { tag: 'MARKETS',   headline: 'EIA reports 4.2M bbl inventory draw, larger than expected', time: '1h ago' },
  { tag: 'EUROPE',    headline: 'EU gas storage at 68% capacity ahead of summer', time: '2h ago' },
  { tag: 'TANKERS',   headline: 'VLCC rates hit 18-month high on Red Sea diversions', time: '3h ago' },
];

(function renderNewsFeed() {
  const list = document.getElementById('nfList');
  if (!list) return;
  list.innerHTML = NEWS_FEED.map(n => `
    <div class="nf-item">
      <div class="nf-tag">${n.tag}</div>
      <div class="nf-headline">${n.headline}</div>
      <div class="nf-time">${n.time}</div>
    </div>`).join('');
})();

// ── Position tab switching ───────────────────────────────
document.querySelectorAll('.pos-tab').forEach(tab => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.pos-tab').forEach(t => t.classList.remove('active'));
    tab.classList.add('active');
  });
});
