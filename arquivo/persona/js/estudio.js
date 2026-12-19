/* Goiaba Lunar, sideways: one slide per gesture.
   A sideways trackpad swipe, shift + wheel, the left and right arrows, a touch swipe or the slide menu moves
   exactly one slide; scrolling up or down always moves the page. The slide position is eased and drawn by
   ceu.js (it reads window.__estudio.index). */
(() => {
  'use strict';
  const sec = document.getElementById('goiaba-lunar');
  if (!sec) return;
  const slides = [...sec.querySelectorAll('.gl-slide')];
  const navBtns = [...sec.querySelectorAll('.gl-nav [data-ir]')];
  const [prev, next] = sec.querySelectorAll('.gl-nav .seta');
  const last = slides.length - 1;
  const state = { index: 0 };
  window.__estudio = state;

  function go(i) {
    i = Math.max(0, Math.min(last, i));
    state.index = i;
    slides.forEach((s, k) => { s.inert = k !== i; });
    navBtns.forEach((b) => b.setAttribute('aria-current', String(+b.dataset.ir === i)));
    prev.disabled = i === 0; next.disabled = i === last;
  }

  // The studio holds the screen when its top is near the top of the viewport.
  // On the palco (cenas.js) the studio is pinned: ask how far it is from the top of the story.
  const top = () => window.__palco?.topo(sec) ?? sec.getBoundingClientRect().top;
  const holding = () => Math.abs(top()) < innerHeight * .35;
  const settle = () => scrollBy({ top: top(), behavior: 'smooth' });

  // Sideways only: a sideways trackpad swipe or shift + wheel turns one slide per gesture. Up and down always
  // scroll the page, so the studio never holds you.
  let lockedUntil = 0, lastWheel = 0;
  addEventListener('wheel', (e) => {
    const dx = e.shiftKey && !e.deltaX ? e.deltaY : e.deltaX;
    if (Math.abs(dx) <= Math.abs(e.shiftKey ? 0 : e.deltaY) || !holding()) return;
    e.preventDefault();                                   // also keeps the browser's back-swipe away
    const now = performance.now(), gap = now - lastWheel;
    lastWheel = now;
    if (Math.abs(dx) < 3 || now < lockedUntil || gap < 140) { if (gap < 140) lockedUntil = Math.max(lockedUntil, now + 100); return; }
    lockedUntil = now + 450;
    go(state.index + Math.sign(dx));
  }, { passive: false });

  addEventListener('keydown', (e) => {
    if (!holding() || e.target.closest('input, textarea, select')) return;
    if (e.key === 'ArrowRight') { go(state.index + 1); e.preventDefault(); }
    if (e.key === 'ArrowLeft') { go(state.index - 1); e.preventDefault(); }
  });

  // Touch: a sideways swipe changes slide; an up or down swipe scrolls the page as usual.
  let t0 = null;
  // A drag that starts on a control (the wall's budget slider) is the control's, not a slide change.
  sec.addEventListener('touchstart', (e) => { const p = e.touches[0]; t0 = e.target.closest('input, select') ? null : { x: p.clientX, y: p.clientY }; }, { passive: true });
  sec.addEventListener('touchend', (e) => {
    if (!t0) return;
    const p = e.changedTouches[0], dx = p.clientX - t0.x, dy = p.clientY - t0.y;
    t0 = null;
    if (Math.abs(dx) > 44 && Math.abs(dx) > Math.abs(dy) * 1.2) go(state.index - Math.sign(dx));
  }, { passive: true });

  sec.addEventListener('click', (e) => {
    const b = e.target.closest('[data-ir], [data-passo]');
    if (!b) return;
    go(b.dataset.ir != null ? +b.dataset.ir : state.index + +b.dataset.passo);
    if (Math.abs(top()) > 3) settle();
  });
  // Links from elsewhere (#cindra etc.) open their slide.
  const fromHash = () => { const i = slides.findIndex((s) => s.id && '#' + s.id === location.hash); if (i > 0) { go(i); if (window.__palco?.stage) __palco.ir(sec, 'instant'); else sec.scrollIntoView(); } };
  addEventListener('hashchange', fromHash);
  state.go = go;
  go(0);
  fromHash();
})();
