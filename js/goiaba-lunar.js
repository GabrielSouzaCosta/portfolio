// Goiaba Lunar's system: the worlds orbit the guava (behind it on the far side, a little smaller), each turning
// on its own axis; the orbit holds while the pointer or focus is inside, and the last world visited is named below.
(() => {
  const mundos = document.querySelector('.mundos');
  const sistema = mundos.querySelector('.sistema');
  const planetas = [...sistema.querySelectorAll('.planeta')];
  const linha = mundos.querySelector('.linha'), desc = mundos.querySelector('.desc'), fala = mundos.querySelector('.legenda .sr');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const views = planetas.map((b) => PixelPlanets.view(b.querySelector('canvas'), b.dataset.planeta,
    { radius: b.dataset.planeta === 'commissionmatch' ? .3 : .42, bg: [-1, 0, 0] })); // the ring needs room
  planetas.forEach((b) => { if (!b.querySelector('canvas').getContext('webgl2')) b.classList.add('sem-gl'); });

  // The dialogue box types its line; screen readers get the whole line at once from the live region.
  let typing = 0;
  function digita(texto) {
    clearInterval(typing);
    if (still) { desc.textContent = texto; return; }
    let i = 0;
    desc.textContent = '';
    typing = setInterval(() => { desc.textContent = texto.slice(0, ++i); if (i >= texto.length) clearInterval(typing); }, 24);
  }
  function mostra(b) {
    if (b.getAttribute('aria-pressed') === 'true') return;
    planetas.forEach((p) => p.setAttribute('aria-pressed', p === b));
    const d = b.dataset; // our own markup, never visitor input
    linha.innerHTML = (d.href ? `<a class="nome" href="${d.href}" target="_blank" rel="noopener">${d.nome} ↗</a>` : `<span class="nome">${d.nome}</span>`)
      + `<span class="st ${d.st}">${d.stTexto}</span>`;
    digita(d.desc);
    fala.textContent = `${d.nome}, ${d.stTexto}. ${d.desc}`;
  }
  planetas.forEach((b) => ['pointerenter', 'focus', 'click'].forEach((e) => b.addEventListener(e, () => mostra(b))));

  // The orbit: the same ellipse as .orbita (centre 50% 54%, radii 42% and 35% of the box).
  const A0 = [200, 320, 25, 145].map((deg) => deg * Math.PI / 180);
  const VOLTA = 56; // seconds for a full turn
  let giro = 0, preso = 0, antes = performance.now();
  sistema.addEventListener('pointerenter', () => { preso |= 1; });
  sistema.addEventListener('pointerleave', () => { preso &= ~1; });
  sistema.addEventListener('focusin', () => { preso |= 2; });
  sistema.addEventListener('focusout', () => { preso &= ~2; });

  function orbita() {
    const w = sistema.clientWidth, h = sistema.clientHeight;
    planetas.forEach((b, i) => {
      const a = A0[i] + giro, sin = Math.sin(a);
      b.style.left = `${Math.round(w * (.5 + .42 * Math.cos(a)))}px`;
      b.style.top = `${Math.round(h * (.54 + .35 * sin))}px`;
      b.style.zIndex = sin > 0 ? 3 : 1; // the far side passes behind the guava
      b.style.scale = (.76 + .24 * (sin + 1) / 2).toFixed(3);
    });
  }
  function quadro(now) {
    const dt = Math.min(100, now - antes);
    antes = now;
    if (!preso) giro += dt / 1000 * 2 * Math.PI / VOLTA;
    orbita();
    views.forEach((v, i) => v.draw(now / 1000 * 6 + i * 7)); // x6: a turn in about 20 s instead of two minutes
    requestAnimationFrame(quadro);
  }
  addEventListener('resize', orbita);
  if (still) { orbita(); views.forEach((v, i) => v.draw(i * 7)); return; }
  requestAnimationFrame(quadro);
})();
