/* ============================================================
   MAIN.JS — Core UI interactions
   ============================================================ */

// Navbar scroll effect
const navbar = document.getElementById('navbar');
window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 40);
}, { passive: true });

// Hamburger menu
const hamburger = document.getElementById('hamburger');
const navLinks  = document.getElementById('navLinks');
hamburger?.addEventListener('click', () => {
  navLinks.classList.toggle('open');
  const spans = hamburger.querySelectorAll('span');
  const isOpen = navLinks.classList.contains('open');
  spans[0].style.transform = isOpen ? 'rotate(45deg) translate(5px, 5px)' : '';
  spans[1].style.opacity   = isOpen ? '0' : '';
  spans[2].style.transform = isOpen ? 'rotate(-45deg) translate(5px, -5px)' : '';
});

// Close menu on link click
document.querySelectorAll('#navLinks a').forEach(a =>
  a.addEventListener('click', () => navLinks.classList.remove('open'))
);

// ── Intersection Observer for scroll reveals ──────────────
const revealEls = document.querySelectorAll('.reveal, .reveal-left, .reveal-right');
const revealObs = new IntersectionObserver((entries) => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      e.target.classList.add('visible');
      revealObs.unobserve(e.target);
    }
  });
}, { threshold: 0.12 });
revealEls.forEach(el => revealObs.observe(el));

// ── Counter animation ────────────────────────────────────
function animateCounter(el) {
  const target = parseInt(el.dataset.target, 10);
  const duration = 1800;
  const start = performance.now();
  const update = (now) => {
    const elapsed = now - start;
    const progress = Math.min(elapsed / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    el.textContent = Math.round(eased * target).toLocaleString();
    if (progress < 1) requestAnimationFrame(update);
  };
  requestAnimationFrame(update);
}

const counterObs = new IntersectionObserver((entries) => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      animateCounter(e.target);
      counterObs.unobserve(e.target);
    }
  });
}, { threshold: 0.5 });

document.querySelectorAll('.counter').forEach(el => counterObs.observe(el));

// ── Hero canvas — animated pipeline/network ──────────────
(function initHeroCanvas() {
  const canvas = document.getElementById('heroCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  function resize() {
    canvas.width  = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  resize();
  window.addEventListener('resize', resize, { passive: true });

  const NODES = 60;
  const nodes = Array.from({ length: NODES }, () => ({
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height,
    vx: (Math.random() - 0.5) * 0.35,
    vy: (Math.random() - 0.5) * 0.35,
    r: Math.random() * 2 + 1,
  }));

  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Background gradient
    const grad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
    grad.addColorStop(0, '#060d1a');
    grad.addColorStop(0.5, '#0a1628');
    grad.addColorStop(1, '#060d1a');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw connections
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const dx = nodes[i].x - nodes[j].x;
        const dy = nodes[i].y - nodes[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 140) {
          ctx.beginPath();
          ctx.moveTo(nodes[i].x, nodes[i].y);
          ctx.lineTo(nodes[j].x, nodes[j].y);
          ctx.strokeStyle = `rgba(245,158,11,${0.06 * (1 - dist / 140)})`;
          ctx.lineWidth = 0.8;
          ctx.stroke();
        }
      }
    }

    // Draw nodes
    nodes.forEach(n => {
      ctx.beginPath();
      ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(245,158,11,0.45)';
      ctx.fill();

      // Update position
      n.x += n.vx;
      n.y += n.vy;
      if (n.x < 0 || n.x > canvas.width)  n.vx *= -1;
      if (n.y < 0 || n.y > canvas.height) n.vy *= -1;
    });

    requestAnimationFrame(draw);
  }
  draw();
})();

// ── Partners list ───────────────────────────────────────
(function renderPartners() {
  const track = document.getElementById('partnersTrack');
  if (!track) return;
  const partners = [
    'Shell Energy', 'BP Trading', 'TotalEnergies', 'Vitol Group',
    'Glencore Oil', 'Trafigura', 'Gunvor Group', 'Mercuria Energy',
    'Castleton Comm.', 'Freepoint Comm.',
  ];
  partners.forEach(name => {
    const div = document.createElement('div');
    div.className = 'partner-item';
    div.textContent = name;
    track.appendChild(div);
  });
})();

// ── News articles ────────────────────────────────────────
const articles = [
  {
    icon: '🛢️',
    cat: 'Crude Oil',
    date: 'Apr 22, 2026',
    readTime: '4 min read',
    title: 'OPEC+ Extends Production Cuts as Demand Outlook Brightens',
    body: 'The coalition agrees to maintain current supply restrictions through Q3, providing support for Brent crude prices amid recovering Asian demand signals.',
  },
  {
    icon: '🔥',
    cat: 'Natural Gas',
    date: 'Apr 21, 2026',
    readTime: '3 min read',
    title: 'European Gas Prices Ease on Record LNG Imports and Mild Spring Weather',
    body: 'TTF hub prices drop 12% week-on-week as LNG cargoes from the US and Qatar keep storage sites above seasonal averages ahead of summer.',
  },
  {
    icon: '📊',
    cat: 'Markets',
    date: 'Apr 20, 2026',
    readTime: '5 min read',
    title: 'Middle East Tensions Drive Risk Premium Into Oil Futures Curve',
    body: 'Brent front-month contracts trade at a $3 premium over deferred positions as traders price in supply disruption risk from ongoing regional tensions.',
  },
  {
    icon: '🚢',
    cat: 'Logistics',
    date: 'Apr 18, 2026',
    readTime: '3 min read',
    title: 'Tanker Rates Surge on Red Sea Rerouting Amid Ongoing Houthi Activity',
    body: 'VLCC day rates reach 18-month highs as vessels continue to divert around the Cape of Good Hope, adding 12–14 days to key trade routes.',
  },
  {
    icon: '🌱',
    cat: 'Energy Transition',
    date: 'Apr 17, 2026',
    readTime: '6 min read',
    title: 'Green Hydrogen Competes With LNG for Long-Term Supply Contracts',
    body: 'European utilities are splitting future supply deals between LNG and green hydrogen, signalling a structural shift in long-term energy procurement strategies.',
  },
  {
    icon: '💱',
    cat: 'Trading',
    date: 'Apr 16, 2026',
    readTime: '4 min read',
    title: 'Dollar Weakening Boosts Oil Prices, Supports Emerging Market Demand',
    body: 'A softer US dollar index has made dollar-denominated crude purchases cheaper for emerging-market buyers, boosting physical demand in Asia and Latin America.',
  },
];

(function renderNews() {
  const grid = document.getElementById('newsGrid');
  if (!grid) return;
  articles.forEach((a, i) => {
    const card = document.createElement('div');
    card.className = `news-card reveal stagger-${(i % 6) + 1}`;
    card.innerHTML = `
      <div class="news-thumb">
        ${a.icon}
        <span class="news-cat">${a.cat}</span>
      </div>
      <div class="news-body">
        <div class="news-meta">
          <span>${a.date}</span>
          <span>·</span>
          <span>${a.readTime}</span>
        </div>
        <h3>${a.title}</h3>
        <p>${a.body}</p>
        <a href="#" class="news-link">Read full story →</a>
      </div>`;
    grid.appendChild(card);
  });

  // Re-run reveal observer for newly added elements
  document.querySelectorAll('.news-card.reveal').forEach(el => revealObs.observe(el));
})();
