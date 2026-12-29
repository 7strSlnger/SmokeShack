const nav = document.getElementById('nav');
const navToggle = document.getElementById('navToggle');
const navLinks = document.getElementById('navLinks');

// Scrolled nav state
window.addEventListener('scroll', () => {
  nav.classList.toggle('scrolled', window.scrollY > 40);
}, { passive: true });

// Mobile menu
navToggle.addEventListener('click', () => {
  const open = navLinks.classList.toggle('open');
  navToggle.classList.toggle('open', open);
  navToggle.setAttribute('aria-expanded', open);
});

navLinks.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => {
    navLinks.classList.remove('open');
    navToggle.classList.remove('open');
    navToggle.setAttribute('aria-expanded', 'false');
  });
});

// Fade-in cards on scroll
const cards = document.querySelectorAll('.location-card');
const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry, i) => {
    if (entry.isIntersecting) {
      setTimeout(() => entry.target.classList.add('visible'), i * 100);
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.1 });
cards.forEach(card => observer.observe(card));

// ── Modals ──────────────────────────────────────────────
function openModal(id) {
  const modal = document.getElementById(id);
  if (!modal) return;
  modal.classList.add('is-open');
  document.body.style.overflow = 'hidden';
  modal.querySelector('.modal-close').focus();
  const wrap = modal.querySelector('.modal-img-wrap');
  if (wrap && wrap._carouselGoTo) wrap._carouselGoTo(0);
}

function closeModal(modal) {
  modal.classList.remove('is-open');
  document.body.style.overflow = '';
}

// Open on card click / Enter key
cards.forEach(card => {
  const modalId = card.dataset.modal;
  if (!modalId) return;

  card.addEventListener('click', () => openModal(modalId));
  card.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openModal(modalId); }
  });
});

// Close on button, backdrop, or Escape
document.querySelectorAll('.modal').forEach(modal => {
  modal.querySelector('.modal-close').addEventListener('click', () => closeModal(modal));
  modal.querySelector('.modal-backdrop').addEventListener('click', () => closeModal(modal));
});

document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    document.querySelectorAll('.modal.is-open').forEach(closeModal);
  }
});

// ── Carousels ────────────────────────────────────────────
document.querySelectorAll('.modal-img-wrap').forEach(wrap => {
  const imgs = wrap.querySelectorAll('.carousel-img');
  const dots = wrap.querySelectorAll('.carousel-dot');
  const prevBtn = wrap.querySelector('.carousel-prev');
  const nextBtn = wrap.querySelector('.carousel-next');
  if (imgs.length <= 1) return;

  let idx = 0;

  function goTo(n) {
    imgs[idx].classList.remove('active');
    dots[idx].classList.remove('active');
    idx = (n + imgs.length) % imgs.length;
    imgs[idx].classList.add('active');
    dots[idx].classList.add('active');
  }

  prevBtn.addEventListener('click', e => { e.stopPropagation(); goTo(idx - 1); });
  nextBtn.addEventListener('click', e => { e.stopPropagation(); goTo(idx + 1); });
  dots.forEach((dot, i) => dot.addEventListener('click', e => { e.stopPropagation(); goTo(i); }));

  wrap._carouselGoTo = goTo;
});

// Dynamic copyright year
const yearEl = document.getElementById('copyright-year');
if (yearEl) yearEl.textContent = new Date().getFullYear();

// ── Age Gate ─────────────────────────────────────────────
(function () {
  const gate = document.getElementById('ageGate');
  if (!gate) return;
  if (sessionStorage.getItem('ageVerified')) { gate.style.display = 'none'; return; }

  document.getElementById('ageGateYes').addEventListener('click', () => {
    sessionStorage.setItem('ageVerified', '1');
    gate.classList.add('fade-out');
    setTimeout(() => { gate.style.display = 'none'; }, 650);
  });

  document.getElementById('ageGateNo').addEventListener('click', () => {
    window.location.replace('https://www.google.com');
  });
})();

// Fade-in product cards on scroll
const productCards = document.querySelectorAll('.product-card');
const productObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry, i) => {
    if (entry.isIntersecting) {
      setTimeout(() => entry.target.classList.add('visible'), i * 80);
      productObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.1 });
productCards.forEach(card => productObserver.observe(card));

// ── Open / Closed status badges ──────────────────────────
const STORE_HOURS = {
  'modal-beaverton': [
    { days: [0,1,2,3,4,5,6], open: 9*60,  close: 22*60 }
  ],
  'modal-tigard': [
    { days: [1,2,3,4,5,6],   open: 10*60, close: 21*60 },
    { days: [0],              open: 10*60, close: 20*60 }
  ],
  'modal-washington': [
    { days: [1,2,3,4],       open: 9*60,  close: 22*60 },
    { days: [5,6],           open: 9*60,  close: 24*60 },
    { days: [0],             open: 9*60,  close: 22*60 }
  ]
};

function checkOpen(modalId) {
  const now  = new Date();
  const day  = now.getDay();
  const mins = now.getHours() * 60 + now.getMinutes();
  for (const slot of (STORE_HOURS[modalId] || [])) {
    if (slot.days.includes(day)) return mins >= slot.open && mins < slot.close;
  }
  return false;
}

function makeBadge(open) {
  const el = document.createElement('span');
  el.className = 'status-badge status-badge--' + (open ? 'open' : 'closed');
  el.textContent = open ? 'Open Now' : 'Closed';
  return el;
}

document.querySelectorAll('.location-card[data-modal]').forEach(card => {
  const open = checkOpen(card.dataset.modal);
  card.querySelector('.location-card__name').after(makeBadge(open));
});

document.querySelectorAll('.modal[id]').forEach(modal => {
  const open = checkOpen(modal.id);
  modal.querySelector('.modal-title').after(makeBadge(open));
});
