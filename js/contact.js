/* ============================================================
   CONTACT.JS — Contact form + office tabs
   ============================================================ */

// Office tab switching
document.querySelectorAll('.off-tab').forEach(tab => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.off-tab').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.office-detail').forEach(d => d.classList.remove('active'));
    tab.classList.add('active');
    const target = document.getElementById(`office-${tab.dataset.office}`);
    if (target) target.classList.add('active');
  });
});

// Contact form
const form = document.getElementById('contactForm');
form?.addEventListener('submit', (e) => {
  e.preventDefault();

  const firstName = document.getElementById('firstName')?.value.trim();
  const email     = document.getElementById('email')?.value.trim();
  const enquiry   = document.getElementById('enquiryType')?.value;
  const message   = document.getElementById('message')?.value.trim();
  const consent   = document.getElementById('consent')?.checked;

  // Basic validation
  if (!firstName || !email || !enquiry || !message || !consent) {
    const fields = form.querySelectorAll('[required]');
    fields.forEach(f => {
      if (!f.value || (f.type === 'checkbox' && !f.checked)) {
        f.style.borderColor = 'var(--red)';
      }
    });
    return;
  }

  // Reset error states
  form.querySelectorAll('.form-control').forEach(f => {
    f.style.borderColor = '';
  });

  // Simulate sending
  const submitBtn = form.querySelector('.form-submit');
  submitBtn.textContent = 'Sending...';
  submitBtn.disabled = true;
  submitBtn.style.opacity = '0.7';

  setTimeout(() => {
    submitBtn.style.display = 'none';
    const success = document.getElementById('formSuccess');
    if (success) success.style.display = 'block';
    form.reset();
  }, 1200);
});

// Clear error on input
document.querySelectorAll('.form-control').forEach(f => {
  f.addEventListener('input', () => { f.style.borderColor = ''; });
});
