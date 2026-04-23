/* ============================================================
   CHARTS.JS — Canvas price chart
   ============================================================ */

(function initPriceChart() {
  const canvas = document.getElementById('priceChart');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  let currentData = generatePriceData(82.44, 60);
  let animProgress = 0;
  let animId;

  function generatePriceData(base, points) {
    const arr = [base];
    for (let i = 1; i < points; i++) {
      const prev = arr[i - 1];
      const change = (Math.random() - 0.48) * prev * 0.012;
      arr.push(Math.max(prev + change, base * 0.8));
    }
    return arr;
  }

  function movingAverage(data, window) {
    return data.map((_, i) => {
      const start = Math.max(0, i - window + 1);
      const slice = data.slice(start, i + 1);
      return slice.reduce((a, b) => a + b, 0) / slice.length;
    });
  }

  function drawChart(data, progress = 1) {
    const W = canvas.offsetWidth || 480;
    const H = canvas.offsetHeight || 260;
    canvas.width  = W * window.devicePixelRatio;
    canvas.height = H * window.devicePixelRatio;
    ctx.scale(window.devicePixelRatio, window.devicePixelRatio);

    const padL = 52, padR = 16, padT = 16, padB = 32;
    const chartW = W - padL - padR;
    const chartH = H - padT - padB;

    const visiblePoints = Math.max(2, Math.round(data.length * progress));
    const slice = data.slice(0, visiblePoints);
    const ma    = movingAverage(data, 10).slice(0, visiblePoints);

    const minVal = Math.min(...slice) * 0.998;
    const maxVal = Math.max(...slice) * 1.002;
    const range  = maxVal - minVal;

    function xPos(i) { return padL + (i / (data.length - 1)) * chartW; }
    function yPos(v) { return padT + chartH - ((v - minVal) / range) * chartH; }

    // Grid lines
    ctx.strokeStyle = 'rgba(26,46,74,0.6)';
    ctx.lineWidth = 1;
    const gridLines = 5;
    for (let i = 0; i <= gridLines; i++) {
      const y = padT + (chartH / gridLines) * i;
      ctx.beginPath();
      ctx.moveTo(padL, y);
      ctx.lineTo(padL + chartW, y);
      ctx.stroke();

      const val = maxVal - (range / gridLines) * i;
      ctx.fillStyle = 'rgba(100,116,139,0.8)';
      ctx.font = '10px Inter, system-ui, sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText(val.toFixed(1), padL - 6, y + 4);
    }

    // Area fill under price line
    if (slice.length > 1) {
      const areaGrad = ctx.createLinearGradient(0, padT, 0, padT + chartH);
      areaGrad.addColorStop(0, 'rgba(16,185,129,0.25)');
      areaGrad.addColorStop(1, 'rgba(16,185,129,0)');

      ctx.beginPath();
      ctx.moveTo(xPos(0), yPos(slice[0]));
      slice.forEach((v, i) => ctx.lineTo(xPos(i), yPos(v)));
      ctx.lineTo(xPos(slice.length - 1), padT + chartH);
      ctx.lineTo(xPos(0), padT + chartH);
      ctx.closePath();
      ctx.fillStyle = areaGrad;
      ctx.fill();

      // Price line
      ctx.beginPath();
      ctx.moveTo(xPos(0), yPos(slice[0]));
      slice.forEach((v, i) => ctx.lineTo(xPos(i), yPos(v)));
      ctx.strokeStyle = '#10b981';
      ctx.lineWidth = 2;
      ctx.lineJoin = 'round';
      ctx.stroke();

      // MA line
      ctx.beginPath();
      ctx.moveTo(xPos(0), yPos(ma[0]));
      ma.forEach((v, i) => ctx.lineTo(xPos(i), yPos(v)));
      ctx.strokeStyle = 'rgba(245,158,11,0.7)';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([4, 4]);
      ctx.stroke();
      ctx.setLineDash([]);

      // Last price dot
      const lastX = xPos(slice.length - 1);
      const lastY = yPos(slice[slice.length - 1]);
      ctx.beginPath();
      ctx.arc(lastX, lastY, 4, 0, Math.PI * 2);
      ctx.fillStyle = '#10b981';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(lastX, lastY, 7, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(16,185,129,0.35)';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Price label
      const priceLabel = slice[slice.length - 1].toFixed(2);
      ctx.fillStyle = '#10b981';
      ctx.font = 'bold 11px Inter, system-ui, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(`$${priceLabel}`, lastX + 10, lastY + 4);
    }
  }

  function animateChart(data) {
    cancelAnimationFrame(animId);
    animProgress = 0;
    const duration = 800;
    const start = performance.now();
    function step(now) {
      animProgress = Math.min((now - start) / duration, 1);
      drawChart(data, animProgress);
      if (animProgress < 1) animId = requestAnimationFrame(step);
    }
    animId = requestAnimationFrame(step);
  }

  // Initial draw
  animateChart(currentData);
  window.addEventListener('resize', () => drawChart(currentData), { passive: true });

  // Simulate live updates
  setInterval(() => {
    const last = currentData[currentData.length - 1];
    const delta = (Math.random() - 0.48) * last * 0.008;
    currentData = [...currentData.slice(1), parseFloat((last + delta).toFixed(2))];
    drawChart(currentData);
  }, 3000);

  // Timeframe buttons — regenerate data on click
  const chartDatasets = {
    '1D': () => generatePriceData(82.44, 60),
    '1W': () => generatePriceData(80.00, 100),
    '1M': () => generatePriceData(75.00, 180),
    '3M': () => generatePriceData(70.00, 300),
  };

  document.querySelectorAll('.tf-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.tf-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      currentData = chartDatasets[btn.dataset.tf]();
      animateChart(currentData);
    });
  });
})();
