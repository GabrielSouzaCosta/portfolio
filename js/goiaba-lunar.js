// Goiaba Lunar's system: the worlds turn in the small galaxy on the dark side of the guava moon (lua.js), each on its own
// axis too. The window below shows the one in front: a picture of its product and what it is for.
// The ring holds while the pointer is on a planet or on the window; choosing one opens it: the planet flies up close,
// the sky and the land become its own (ceu.js), and the product runs there (demos.js). The contact dialog, with its
// cyclops, opens the same way.
(() => {
  const P = 2, PERTO = 84; // CSS px per pixel in orbit; the planet's radius up close, in pixels of 3 CSS px
  const raiz = document.documentElement, sistema = document.querySelector('.sistema');
  const planetas = [...sistema.querySelectorAll('.planeta')], telas = planetas.map((b) => b.querySelector('canvas'));
  const previa = document.querySelector('.previa'), entrar = previa.querySelector('.previa-tela');
  const nome = previa.querySelector('.nome'), estado = previa.querySelector('.st'), sobre = previa.querySelector('.sobre');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const views = planetas.map((b, i) => PixelPlanets.view(telas[i], b.dataset.planeta));
  planetas.forEach((b, i) => b.classList.toggle('sem-gl', !views[i]));
  const raio = planetas.map(() => 0); // each one's radius now, in its own pixels
  const tamanho = (i) => (planetas[i].dataset.planeta === 'commissionmatch' ? .62 : 1); // the ring needs room
  function pinta(i, now) {
    if (!views[i]) return;
    const z = aberto?.i === i ? 3 : P;
    views[i].draw(raio[i], (still ? 0 : now / 1000) + i * 7);
    telas[i].style.width = telas[i].style.height = `${telas[i].width * z}px`;
  }

  // ---- The world in the window.
  let frente = -1;
  function mostra(i) {
    if (i === frente) return;
    frente = i;
    const d = planetas[i].dataset; // our own markup, never visitor input
    planetas.forEach((p, k) => p.classList.toggle('ativo', k === i));
    nome.textContent = d.nome;
    estado.textContent = d.stTexto; estado.className = `st ${d.st}`;
    previa.style.setProperty('--cor', planetas[i].style.getPropertyValue('--cor'));
    entrar.setAttribute('aria-label', `Entrar em ${d.planeta === 'misterio' ? 'um mundo sem nome' : d.nome}`);
    sobre.textContent = d.sobre;
    previa.querySelectorAll('[data-previa]').forEach((e) => e.classList.toggle('on', e.dataset.previa === d.planeta));
  }

  // ---- The orbit: a ring round the galaxy's middle, nearest at the bottom.
  const VOLTA = 52, RX = .47, RY = .3, { OCO, luz } = Lua; // seconds a turn; the ring's radii and middle, in the guava's
  const LX = .32, LY = .4, CY = .58; // the guava's radius and height in the box, as fractions of it (lua.js, site.css)
  console.assert([...Array(24).keys()].every((k) => {
    const x = OCO[0] + RX * Math.cos(k / 24 * 2 * Math.PI), y = -OCO[1] - RY * Math.sin(k / 24 * 2 * Math.PI);
    return x * luz[0] + y * luz[1] + Math.sqrt(1 - x * x - y * y) * luz[2] < 0;
  }), 'Orbita: a world leaves the dark of the moon');
  const angulo = (i) => i / planetas.length * 2 * Math.PI + giro;
  let giro = Math.PI / 2, rumo = null, mirado = -1, naJanela = false, antes = performance.now(); // Cindra starts in front
  // viagem.js, on its way in: { z: how much bigger the guava looks, x, y: how far it moved, s: how far the ring has spun }.
  // Each world drops into the light when it comes round to the front, and is gone 2.4 radians later.
  const CASA = { z: 1, x: 0, y: 0, s: 0 };
  let mergulho = CASA;
  const dentro = (i, s) => Math.min(1, Math.max(0, (s - ((Math.PI / 2 - angulo(i)) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI)) / 2.4));
  function orbita() {
    const w = sistema.clientWidth, h = sistema.clientHeight, grande = Math.max(13, h * .052 / P);
    let perto = 0;
    const { z, x, y, s } = mergulho, passo = (v) => Math.round(v / P) * P;
    planetas.forEach((b, i) => {
      const a = angulo(i) + s, sin = Math.sin(a), q = dentro(i, s), f = 1 - q ** 1.5;
      b.style.transform = `translate(${passo(w * (.5 + LX * z * (OCO[0] + RX * Math.cos(a) * f)) + x)}px, ${passo(h * (CY + LY * z * (OCO[1] + RY * sin * f)) + y)}px)`;
      b.style.visibility = q === 1 ? 'hidden' : '';
      if (aberto?.i !== i) raio[i] = Math.max(2, Math.round(grande * tamanho(i) * (.88 + .22 * sin) * z * (1 - .85 * q)));
      if (Math.sin(angulo(perto)) < Math.sin(angulo(i))) perto = i;
    });
    mostra(mirado >= 0 ? mirado : perto);
  }
  planetas.forEach((b, i) => {
    b.addEventListener('pointerenter', (e) => { if (e.pointerType !== 'touch') { mirado = i; mostra(i); } });
    b.addEventListener('pointerleave', () => { mirado = -1; });
    b.addEventListener('focus', () => { // from the keyboard, the ring brings it round to the front
      if (!b.matches(':focus-visible') || aberto) return;
      const falta = ((Math.PI / 2 - angulo(i)) % (2 * Math.PI) + 3 * Math.PI) % (2 * Math.PI) - Math.PI;
      if (still) { giro += falta; orbita(); } else rumo = giro + falta;
    });
    b.addEventListener('click', () => abre(i));
  });
  previa.addEventListener('pointerenter', () => { naJanela = true; });
  previa.addEventListener('pointerleave', () => { naJanela = false; });
  entrar.addEventListener('click', () => abre(frente));

  // ---- Going in and out. The planet's own canvas moves between its button and its dialog.
  let aberto = null; // { dialogo, i }; i is undefined in the contact dialog
  const meio = (r) => [r.left + r.width / 2, r.top + r.height / 2];
  const leva = (onde) => { const m = document.querySelector('.mira'); if (m) onde.append(m); }; // the guava cursor only shows above a modal from inside it

  function voa(tela, de) {
    if (still) return;
    const ate = tela.getBoundingClientRect(), [x0, y0] = meio(de), [x1, y1] = meio(ate);
    tela.animate([{ transform: `translate(${x0 - x1}px, ${y0 - y1}px) scale(${de.width / ate.width})` }, { transform: 'none' }], { duration: 900, easing: 'cubic-bezier(.3, .9, .3, 1)' });
  }
  function entra(dialogo, i, [x, y]) {
    aberto = { dialogo, i };
    dialogo.showModal();
    raiz.classList.add('em-mundo');
    leva(dialogo);
    Ceu.mundo(dialogo.dataset.mundo, x, y);
    dialogo.dispatchEvent(new CustomEvent('entrou'));
  }
  function abre(i) {
    const tela = telas[i], de = tela.getBoundingClientRect(), dialogo = document.querySelector(`[data-mundo="${planetas[i].dataset.planeta}"]`);
    entra(dialogo, i, meio(de));
    dialogo.querySelector('.mundo-astro').append(tela);
    raio[i] = Math.round(PERTO * (tamanho(i) < 1 ? .8 : 1));
    pinta(i, performance.now());
    voa(tela, de);
  }
  function sai() { // the planet back in its orbit, the dialog closed; returns where it left from
    const { dialogo, i } = aberto, de = i === undefined ? null : telas[i].getBoundingClientRect();
    aberto = null;
    Som.cala();
    leva(document.body);
    if (de) planetas[i].prepend(telas[i]);
    raiz.classList.remove('em-mundo');
    dialogo.close();
    mirado = -1;
    orbita();
    if (de) pinta(i, performance.now());
    return { i, de };
  }
  function fecha() {
    const { i, de } = sai();
    if (de) voa(telas[i], de);
    Ceu.mundo(null, ...(de ? meio(de) : [innerWidth / 2, innerHeight / 2]));
  }
  document.querySelectorAll('.mundo').forEach((d) => {
    d.querySelector('[data-voltar]').addEventListener('click', fecha);
    d.addEventListener('cancel', (e) => { if (e.target !== d) return; e.preventDefault(); fecha(); }); // Esc, or Android's back
    d.querySelector('[data-proximo]')?.addEventListener('click', () => abre((sai().i + 1) % planetas.length));
  });
  // Without scripts, or with a modifier key, these links are plain e-mail links.
  document.querySelectorAll('[data-contato]').forEach((a) => a.addEventListener('click', (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    entra(document.querySelector('[data-mundo="ciclope"]'), undefined, meio(a.getBoundingClientRect()));
  }));

  let pintado = 0;
  function quadro(now) {
    requestAnimationFrame(quadro);
    const dt = Math.min(100, now - antes);
    antes = now;
    if (!aberto) {
      if (rumo !== null) { // easing round to the planet in focus
        giro += (rumo - giro) * (1 - Math.exp(-dt / 160));
        if (Math.abs(rumo - giro) < .004) { giro = rumo; rumo = null; }
      } else if (mirado < 0 && !naJanela && !sistema.querySelector(':focus-visible')) giro += mergulho !== CASA ? 0 : dt / 1000 * 2 * Math.PI / VOLTA;
      orbita();
    }
    if (now - pintado < 80 && mergulho === CASA) return; // pixels turn in steps, like the rest of the page
    pintado = now;
    if (!aberto) planetas.forEach((_, i) => pinta(i, now));
    else if (aberto.i !== undefined) pinta(aberto.i, now);
  }
  window.Orbita = {
    mergulha(z, x, y, s) { // returns how much is falling into the light just now
      mergulho = { z, x, y, s };
      return planetas.reduce((n, _, i) => n + Math.max(0, 1 - Math.abs(dentro(i, s) - .92) * 12.5), 0);
    },
    volta() { mergulho = CASA; },
  };
  function parado() { orbita(); planetas.forEach((_, i) => pinta(i, 0)); }
  if (still) { new ResizeObserver(parado).observe(sistema); parado(); return; }
  orbita();
  requestAnimationFrame(quadro);
})();
