document.querySelectorAll('[data-enter]').forEach((link) => {
  link.addEventListener('click', (event) => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    event.preventDefault();
    document.body.classList.add('is-entering');
    window.setTimeout(() => { window.location.href = link.href; }, 380);
  });
});

const menuButton = document.querySelector('.menu-button');
const menu = document.querySelector('#site-menu');

menuButton?.addEventListener('click', () => {
  const open = menu?.classList.toggle('open') ?? false;
  menuButton.setAttribute('aria-expanded', String(open));
});

menu?.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', () => {
    menu.classList.remove('open');
    menuButton?.setAttribute('aria-expanded', 'false');
  });
});

if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  document.querySelectorAll('.reveal').forEach((item) => observer.observe(item));
} else {
  document.querySelectorAll('.reveal').forEach((item) => item.classList.add('is-visible'));
}

document.querySelectorAll('[data-year]').forEach((item) => {
  item.textContent = String(new Date().getFullYear());
});

const qrGallery = document.querySelector('.practice-qr-grid');
if (qrGallery) {
  const cards = [...qrGallery.querySelectorAll('.practice-qr-card')];
  const previous = document.querySelector('[data-qr-prev]');
  const next = document.querySelector('[data-qr-next]');
  let page = 0;
  let wheelTime = 0;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function update() {
    cards.forEach((card, i) => card.classList.toggle('is-active', i === page));
    document.querySelector('[data-qr-status]').textContent = `${page + 1} / ${cards.length}`;
    previous.disabled = page === 0;
    next.disabled = page === cards.length - 1;
  }
  function go(index) {
    page = Math.max(0, Math.min(cards.length - 1, index));
    const card = cards[page];
    qrGallery.scrollTo({left: qrGallery.scrollLeft + card.getBoundingClientRect().left - qrGallery.getBoundingClientRect().left - (qrGallery.clientWidth - card.offsetWidth) / 2, behavior: reduced ? 'instant' : 'smooth'});
    update();
  }
  previous.addEventListener('click', () => go(page - 1));
  next.addEventListener('click', () => go(page + 1));
  qrGallery.addEventListener('keydown', event => {
    if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
      event.preventDefault(); go(page + (event.key === 'ArrowRight' ? 1 : -1));
    }
  });
  qrGallery.addEventListener('wheel', event => {
    if (event.ctrlKey) return;
    const delta = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY;
    if (Math.abs(delta) < 3) return;
    const direction = Math.sign(delta);
    if ((page === 0 && direction < 0) || (page === cards.length - 1 && direction > 0)) return;
    event.preventDefault();
    if (Date.now() - wheelTime < 450) return;
    wheelTime = Date.now(); go(page + direction);
  }, {passive: false});
  qrGallery.addEventListener('scroll', () => {
    const center = qrGallery.getBoundingClientRect().left + qrGallery.clientWidth / 2;
    page = cards.reduce((best, card, i) => Math.abs(card.getBoundingClientRect().left + card.offsetWidth / 2 - center) < Math.abs(cards[best].getBoundingClientRect().left + cards[best].offsetWidth / 2 - center) ? i : best, 0);
    update();
  }, {passive:true});
  update();
}

const qrDialog = document.querySelector('.qr-dialog');
if (qrDialog) {
  const preview = qrDialog.querySelector('.qr-dialog-image');
  let trigger = null;
  let previousOverflow = '';
  document.querySelectorAll('.practice-qr-card').forEach(card => {
    card.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      trigger = card;
      preview.src = card.href;
      preview.alt = card.querySelector('img').alt;
      previousOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      qrDialog.showModal();
    });
  });
  qrDialog.querySelector('.qr-dialog-close').addEventListener('click', () => qrDialog.close());
  qrDialog.addEventListener('click', event => {
    const bounds = qrDialog.getBoundingClientRect();
    if (event.target === qrDialog && (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom)) qrDialog.close();
  });
  qrDialog.addEventListener('close', () => {
    document.body.style.overflow = previousOverflow;
    preview.removeAttribute('src');
    trigger?.focus({preventScroll:true});
  });
}
