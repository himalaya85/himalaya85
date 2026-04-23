/* ============================================================
   MARKET.JS — Market table with live-simulated prices
   ============================================================ */

const MARKET_DATA = {
  crude: [
    { name: 'WTI Crude Oil',   sub: 'NYMEX – $/bbl',      price: 82.44,  change: 1.23,  high: 83.10,  low: 81.20,  vol: '1.2M' },
    { name: 'Brent Crude',     sub: 'ICE – $/bbl',         price: 86.17,  change: 0.95,  high: 86.80,  low: 85.10,  vol: '2.4M' },
    { name: 'Dubai Crude',     sub: 'OTC – $/bbl',         price: 85.50,  change: -0.34, high: 86.20,  low: 84.90,  vol: '620K' },
    { name: 'Urals Crude',     sub: 'OTC – $/bbl',         price: 74.25,  change: -0.85, high: 75.50,  low: 73.80,  vol: '380K' },
    { name: 'Arab Light',      sub: 'OSP – $/bbl',         price: 86.80,  change: 0.40,  high: 87.00,  low: 86.10,  vol: '850K' },
    { name: 'Basrah Heavy',    sub: 'OSP – $/bbl',         price: 83.20,  change: -0.15, high: 83.90,  low: 82.80,  vol: '290K' },
  ],
  gas: [
    { name: 'Henry Hub',       sub: 'NYMEX – $/MMBtu',     price: 2.74,   change: 0.08,  high: 2.82,   low: 2.68,   vol: '890K' },
    { name: 'TTF Natural Gas', sub: 'ICE – €/MWh',         price: 38.92,  change: -1.45, high: 40.50,  low: 38.40,  vol: '4.1M' },
    { name: 'NBP Natural Gas', sub: 'ICE – p/therm',       price: 94.20,  change: -2.10, high: 96.80,  low: 93.50,  vol: '1.8M' },
    { name: 'JKM LNG',         sub: 'Platts – $/MMBtu',    price: 13.45,  change: 0.22,  high: 13.60,  low: 13.20,  vol: '340K' },
    { name: 'AECO Gas',        sub: 'CAD – $/GJ',          price: 2.15,   change: 0.05,  high: 2.22,   low: 2.10,   vol: '180K' },
    { name: 'Permian Gas',     sub: 'OTC – $/MMBtu',       price: 1.85,   change: -0.12, high: 2.00,   low: 1.78,   vol: '95K' },
  ],
  refined: [
    { name: 'RBOB Gasoline',   sub: 'NYMEX – c/gal',       price: 265.80, change: 3.40,  high: 268.00, low: 261.50, vol: '520K' },
    { name: 'ULSD Diesel',     sub: 'NYMEX – c/gal',       price: 275.40, change: -1.85, high: 278.00, low: 274.00, vol: '480K' },
    { name: 'Jet Fuel',        sub: 'Platts – $/gal',      price: 2.89,   change: 0.04,  high: 2.94,   low: 2.85,   vol: '320K' },
    { name: 'Heating Oil',     sub: 'NYMEX – c/gal',       price: 277.20, change: -0.90, high: 279.50, low: 275.80, vol: '210K' },
    { name: 'Fuel Oil 380',    sub: 'Platts – $/mt',       price: 512.00, change: -5.50, high: 518.00, low: 509.00, vol: '150K' },
    { name: 'VLSFO',           sub: 'Platts – $/mt',       price: 618.50, change: 2.75,  high: 622.00, low: 614.00, vol: '80K' },
  ],
};

let currentTab = 'crude';
let liveData = JSON.parse(JSON.stringify(MARKET_DATA));

function renderTable(tab) {
  const tbody = document.getElementById('marketBody');
  if (!tbody) return;

  const rows = liveData[tab];
  tbody.innerHTML = rows.map(row => {
    const isUp = row.change >= 0;
    const arrow = isUp ? '▲' : '▼';
    const cls   = isUp ? 'badge-up' : 'badge-down';
    const pct   = ((row.change / (row.price - row.change)) * 100).toFixed(2);
    return `
      <tr>
        <td>
          <div class="commodity-name">${row.name}</div>
          <div class="commodity-sub">${row.sub}</div>
        </td>
        <td class="price">$${row.price.toFixed(2)}</td>
        <td><span class="${cls}">${arrow} ${Math.abs(row.change).toFixed(2)}</span></td>
        <td><span class="${cls}">${arrow} ${Math.abs(pct)}%</span></td>
        <td>${row.high.toFixed(2)}</td>
        <td>${row.low.toFixed(2)}</td>
        <td class="vol">${row.vol}</td>
      </tr>`;
  }).join('');
}

// Tab switching
document.querySelectorAll('.tab-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    currentTab = btn.dataset.tab;
    renderTable(currentTab);
    const titleMap = {
      crude: 'WTI Crude Oil',
      gas: 'Henry Hub Natural Gas',
      refined: 'RBOB Gasoline',
    };
    const chartTitle = document.getElementById('chartTitle');
    if (chartTitle) chartTitle.textContent = titleMap[currentTab];
  });
});

// Initial render
renderTable(currentTab);

// Simulate live price updates
setInterval(() => {
  Object.keys(liveData).forEach(tab => {
    liveData[tab] = liveData[tab].map(row => {
      const volatility = row.price * 0.002;
      const delta = (Math.random() - 0.5) * volatility;
      const newPrice = parseFloat(Math.max(row.price + delta, 0.01).toFixed(2));
      const newChange = parseFloat((row.change + delta * 0.4).toFixed(2));
      return { ...row, price: newPrice, change: newChange };
    });
  });
  renderTable(currentTab);
}, 5000);
