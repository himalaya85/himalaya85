/* ============================================================
   TICKER.JS — Live price ticker strip
   ============================================================ */

const TICKER_DATA = [
  { name: 'WTI Crude',      symbol: 'WTI',   price: 82.44,  change: 1.23,  unit: '$/bbl' },
  { name: 'Brent Crude',    symbol: 'BRENT', price: 86.17,  change: 0.95,  unit: '$/bbl' },
  { name: 'Dubai Crude',    symbol: 'DXB',   price: 85.50,  change: -0.34, unit: '$/bbl' },
  { name: 'Henry Hub Gas',  symbol: 'HH',    price: 2.74,   change: 0.08,  unit: '$/MMBtu' },
  { name: 'TTF Gas',        symbol: 'TTF',   price: 38.92,  change: -1.45, unit: '€/MWh' },
  { name: 'NBP Gas',        symbol: 'NBP',   price: 94.20,  change: -2.10, unit: 'p/therm' },
  { name: 'JKM LNG',        symbol: 'JKM',   price: 13.45,  change: 0.22,  unit: '$/MMBtu' },
  { name: 'RBOB Gasoline',  symbol: 'RBOB',  price: 265.80, change: 3.40,  unit: 'c/gal' },
  { name: 'ULSD Diesel',    symbol: 'ULSD',  price: 275.40, change: -1.85, unit: 'c/gal' },
  { name: 'Jet Fuel',       symbol: 'JET',   price: 2.89,   change: 0.04,  unit: '$/gal' },
  { name: 'Fuel Oil 380',   symbol: 'FO380', price: 512.00, change: -5.50, unit: '$/mt' },
  { name: 'VLSFO',          symbol: 'VLSFO', price: 618.50, change: 2.75,  unit: '$/mt' },
];

function buildTickerItem(item) {
  const isUp = item.change >= 0;
  const arrow = isUp ? '▲' : '▼';
  const cls   = isUp ? 'up' : 'down';
  return `<span class="ticker-item">
    <span class="ticker-name">${item.symbol}</span>
    <span class="ticker-price">${item.price.toFixed(2)}</span>
    <span class="ticker-change ${cls}">${arrow} ${Math.abs(item.change).toFixed(2)}</span>
    <span style="color:var(--text-muted);font-size:0.7rem">${item.unit}</span>
  </span>`;
}

(function initTicker() {
  const track = document.getElementById('tickerTrack');
  if (!track) return;

  let prices = TICKER_DATA.map(d => ({ ...d }));

  function render() {
    const doubled = [...prices, ...prices];
    track.innerHTML = doubled.map(buildTickerItem).join('');
  }

  render();

  // Simulate live price updates
  setInterval(() => {
    prices = prices.map(p => {
      const volatility = p.price * 0.003;
      const delta = (Math.random() - 0.5) * volatility;
      const newPrice = Math.max(p.price + delta, 0.01);
      const newChange = parseFloat((p.change + delta * 0.3).toFixed(2));
      return { ...p, price: parseFloat(newPrice.toFixed(2)), change: newChange };
    });
    render();
  }, 4000);
})();
