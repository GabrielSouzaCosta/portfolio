// Section entrances.
document.documentElement.classList.add('js');

const rise = new IntersectionObserver((entries) => {
  for (const e of entries) if (e.isIntersecting) { e.target.classList.add('is-in'); rise.unobserve(e.target); }
}, { rootMargin: '0px 0px -8% 0px' });
document.querySelectorAll('[data-sobe]').forEach((el) => rise.observe(el));
