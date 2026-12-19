/* Scenes, all in one card.
   Wide screens get the palco: every scene is pinned inside the card (position: fixed) and the page's own scroll only
   moves the story forward, so each pair of scenes has its own passage:
     I → II    the stag: the sun in its antlers flares and a white-hot circle opens the white plate;
     II → III  the folio turns: the plate peels away from its bottom-right corner like a page of a codex;
     III → GL  the sunset (ceu.js): the sun sinks, pixelates and becomes the guava moon;
     GL → IV   the giant's eye: it cracks open, blinks, and opens wide on the contact page.
   The scroll is never held. When it comes to rest between two scenes it glides on to the next one in the direction
   you were going. Narrow or short screens, and reduced motion, keep a plain page that scrolls.
   Also: each scene gets .ativa the first time it is in view (its entrance), the backdrop takes the scene's colour,
   and the cyclops is told when the contact page is the one in view.
   window.__palco tells ceu.js and estudio.js where each scene would be on a plain page. */
(() => {
  'use strict';
  const root = document.documentElement, main = document.querySelector('main');
  const scenes = [...document.querySelectorAll('[data-cena]')];
  const [, oficio, sol, estudio, contato] = scenes;
  const N = scenes.length;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const wide = matchMedia('(min-width: 1100px)');
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const ss = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const $ = (s) => document.querySelector(s);
  const card = $('.heroi-card'), art = $('.h-arte'), artImg = art.querySelector('img');
  const brasa = $('.brasa'), sombra = $('.sombra'), dobra = $('.dobra'), folha = dobra.firstElementChild;
  const olho = $('.olho'), [palpebra, baixa, cilios] = olho.children;
  const AMB = ['#B10D22', '#1B2FA6', '#1B2FA6', '#3B1A52', '#B10D22'];   // the backdrop's colour per scene

  let W = innerWidth, H = innerHeight, stage = false, G = 0, drawn = -1, last = 0, first = true;
  const api = window.__palco = { stage: false, G: 0 };

  // ---- the palco on or off ----
  const moldura = $('.moldura');
  function mode() {
    // The fixed viewport the scenes are pinned to (the frame fills it exactly).
    const v = moldura.getBoundingClientRect();
    W = v.width || innerWidth; H = v.height || innerHeight;
    root.style.setProperty('--H', H + 'px');
    let on = !reduced && wide.matches && H >= 640;
    root.classList.toggle('palco', on);
    // A scene much taller than the screen cannot be pinned: then the whole page stays plain. (A few px over only
    // cut into the padding under the card's edge.)
    if (on && scenes.some((s) => s.scrollHeight > H + 64)) { on = false; root.classList.remove('palco'); }
    if (on !== stage) reset();
    stage = api.stage = on;
    main.style.height = stage ? N * H + 'px' : '';
    drawn = -1;
  }
  function reset() {
    for (const s of scenes) s.style.visibility = s.style.transform = s.style.clipPath = '';
    art.style.transform = art.style.filter = '';
    card.style.removeProperty('--t1');
    for (const p of [brasa, sombra, dobra, olho]) p.style.visibility = 'hidden';
  }

  // Where a scene would be on a plain page, eased with the story: for drawing the sky, the sun and the moon.
  // The studio stays put while the eye opens over it, and the contact page keeps the night below the screen until
  // the eye is open (the dawn would otherwise break behind the eye).
  api.rect = (el) => {
    if (!stage) return el.getBoundingClientRect();
    let top = (scenes.indexOf(el) - G) * H;
    if (el === estudio) top = Math.max(top, 0);
    if (el === contato) top = G < N - 1.03 ? 1.25 * H : 0;
    return { top, bottom: top + H, height: H, left: 0, right: W, width: W };
  };
  // How far to scroll to bring a scene to the top.
  api.topo = (el) => (stage ? scenes.indexOf(el) * H - scrollY : el.getBoundingClientRect().top);
  api.ir = (el, behavior = 'smooth') => scrollTo({ top: scrollY + api.topo(el), behavior: reduced ? 'instant' : behavior });

  // ---- settling between scenes (wide screens; phones use CSS proximity snap) ----
  let lastY = scrollY, dir = 0, idle = 0;
  // Debug: ?y= stays where it was put; ?g=<scene> draws the story at that point without scrolling.
  const q = new URLSearchParams(location.search), forceG = q.has('g') ? +q.get('g') : null, hold = q.has('y') || forceG !== null;
  function settle() {
    if (!wide.matches || hold) return;
    const y = scrollY, tops = scenes.map((el) => Math.round(y + api.topo(el)));
    if (tops.some((t) => Math.abs(t - y) < 3)) return;                                   // at rest on a scene
    const i = tops.findLastIndex((t) => t < y), here = scenes[i];
    if (!stage && i >= 0 && here.offsetHeight > H * 1.12 && y + H <= tops[i] + here.offsetHeight + 2) return;   // reading a tall scene
    const prev = i >= 0 ? tops[i] : 0, next = tops[i + 1] ?? document.documentElement.scrollHeight - H;
    const nudge = .05 * H;                                                              // less than this: a slip, go back
    const to = dir > 0 ? (y - prev > nudge ? next : prev) : (next - y > nudge ? prev : next);
    scrollTo({ top: to, behavior: reduced ? 'instant' : 'smooth' });
  }
  addEventListener('scroll', () => {
    const y = scrollY;
    if (y !== lastY) dir = Math.sign(y - lastY);
    lastY = y;
    clearTimeout(idle);
    idle = setTimeout(settle, 160);                                                     // scrollend, for every browser
  }, { passive: true });

  // On the palco, links to a scene scroll to its place in the story.
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]'), s = a && document.getElementById(a.getAttribute('href').slice(1));
    if (!stage || !scenes.includes(s)) return;
    e.preventDefault();
    api.ir(s);
    history.replaceState(null, '', a.getAttribute('href'));
  });

  let rz = 0;
  addEventListener('resize', () => {
    clearTimeout(rz);
    rz = setTimeout(recheck, 150);
  });

  // ---- I → II: the forge. The sun in the stag's antlers flares; a white-hot circle grows from it and opens the plate. ----
  const SOL = artImg.dataset.sol.split(' ').map(Number);
  function sunPoint() {
    // The picture covers the card: object-fit cover at its CSS object-position, scaled 1.02 by its entrance.
    const iw = +artImg.getAttribute('width'), ih = +artImg.getAttribute('height');
    const [px, py] = getComputedStyle(artImg).objectPosition.split(' ').map((v) => parseFloat(v) / 100);
    const k = Math.max(W / iw, H / ih), dw = iw * k, dh = ih * k;
    const x = (W - dw) * px + SOL[0] * dw, y = (H - dh) * py + SOL[1] * dh;
    return { x: W / 2 + (x - W / 2) * 1.02, y: H / 2 + (y - H / 2) * 1.02 };
  }
  function forja(p) {
    const on = p > 0 && p < 1;
    brasa.style.visibility = on ? 'visible' : 'hidden';
    if (!on) { oficio.style.clipPath = ''; art.style.transform = art.style.filter = ''; card.style.removeProperty('--t1'); return; }
    const c = sunPoint();
    const R = Math.hypot(Math.max(c.x, W - c.x), Math.max(c.y, H - c.y)) * 1.04 * p ** 1.8;
    oficio.style.clipPath = `circle(${R.toFixed(1)}px at ${c.x.toFixed(1)}px ${c.y.toFixed(1)}px)`;
    // The camera leans into the sun as it flares, and the copy steps back.
    art.style.transformOrigin = `${c.x.toFixed(1)}px ${c.y.toFixed(1)}px`;
    art.style.transform = `scale(${(1 + .5 * ss(0, 1, p)).toFixed(4)})`;
    art.style.filter = `brightness(${(1 + .8 * ss(0, .8, p)).toFixed(3)})`;
    card.style.setProperty('--t1', ss(0, .45, p).toFixed(3));
    // The rim: white-hot at the edge, cooling to blood red behind it, and gone once the plate is open.
    const a = 1 - ss(.55, 1, p);
    brasa.style.background = `radial-gradient(circle at ${c.x.toFixed(1)}px ${c.y.toFixed(1)}px, transparent ${(R - 40).toFixed(1)}px, rgba(255, 244, 236, ${a.toFixed(3)}) ${(R - 3).toFixed(1)}px, rgba(212, 31, 51, ${(a * .75).toFixed(3)}) ${(R + 18).toFixed(1)}px, transparent ${(R + 120).toFixed(1)}px)`;
  }

  // ---- II → III: the folio turns. Its bottom-right corner is pulled left and a little up; the part lifted off the
  // page is folded back over it (the flap, the paper's reverse), and III shows where it was. ----
  const D = (() => { const l = Math.hypot(1, .28); return [-1 / l, -.28 / l]; })();
  const fmt = (P) => `polygon(${P.length > 2 ? P.map(([x, y]) => `${x.toFixed(1)}px ${y.toFixed(1)}px`).join(',') : '0 0, 0 0, 0 0'})`;
  // The part of a convex polygon where g >= 0.
  function cut(P, g) {
    const out = [];
    P.forEach((A, i) => {
      const B = P[(i + 1) % P.length], ga = g(A), gb = g(B);
      if (ga >= 0) out.push(A);
      if ((ga >= 0) !== (gb >= 0)) { const t = ga / (ga - gb); out.push([A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t]); }
    });
    return out;
  }
  function folio(p) {
    const on = p > 0 && p < 1;
    dobra.style.visibility = sombra.style.visibility = on ? 'visible' : 'hidden';
    if (!on) return;
    const C = [W, H], f = (X) => D[0] * (X[0] - C[0]) + D[1] * (X[1] - C[1]);            // distance from the corner along D
    const page = [[0, 0], [W, 0], [W, H], [0, H]];
    const s = Math.max(...page.map(f)) * 1.02 * ss(0, 1, p);                              // where the fold is
    oficio.style.clipPath = fmt(cut(page, (X) => f(X) - s));
    folha.style.clipPath = fmt(cut(page, (X) => s - f(X)).map((X) => { const k = 2 * (s - f(X)); return [X[0] + k * D[0], X[1] + k * D[1]]; }));
    // Shading along D, in px from the start of the CSS gradient line: the crease darkens the flap and casts a shadow on III.
    const ang = Math.atan2(D[0], -D[1]), len = Math.abs(W * D[0]) + Math.abs(H * D[1]);
    const tc = s + D[0] * (C[0] - W / 2) + D[1] * (C[1] - H / 2) + len / 2;
    folha.style.background = `linear-gradient(${ang}rad, #CDC6C0 ${tc.toFixed(1)}px, #F3F0ED ${(tc + 26).toFixed(1)}px, #FFFFFF ${(tc + .4 * s).toFixed(1)}px, #E4DFDA ${(tc + s).toFixed(1)}px)`;
    const a = (.26 * (1 - ss(.75, 1, p))).toFixed(3);
    sombra.style.background = `linear-gradient(${ang}rad, transparent ${(tc - 110).toFixed(1)}px, rgba(20, 17, 16, ${a}) ${tc.toFixed(1)}px, transparent ${tc.toFixed(1)}px)`;
  }

  // ---- GL → IV: the giant's eye. A slit cracks open, blinks shut, then opens wide on the contact page. ----
  const pt = (P) => `${P[0].toFixed(1)},${P[1].toFixed(1)}`;
  function olhar(p) {
    const on = p > 0 && p < 1;
    olho.style.visibility = on ? 'visible' : 'hidden';
    if (!on) { contato.style.clipPath = ''; return; }
    const cx = W / 2, cy = H / 2;
    const a = W * (.2 + .14 * ss(0, .3, p) + .8 * ss(.34, 1, p));
    const b = H * (.05 * (ss(.04, .16, p) - ss(.2, .3, p)) + .95 * ss(.34, 1, p) ** 1.25);
    const P0 = [cx - a, cy], P2 = [cx + a, cy], U = [cx, cy - 2 * b], L = [cx, cy + 2 * b];   // control points: the lids peak at ±b
    contato.style.clipPath = `path('M${pt(P0)} Q${pt(U)} ${pt(P2)} Q${pt(L)} ${pt(P0)} Z')`;
    olho.setAttribute('viewBox', `0 0 ${W} ${H}`);
    palpebra.setAttribute('d', `M${pt(P0)} Q${pt(U)} ${pt(P2)}`);
    baixa.setAttribute('d', `M${pt(P0)} Q${pt(L)} ${pt(P2)}`);
    let lash = '';
    for (const t of [.2, .32, .44, .56, .68, .8]) {
      const u = 1 - t;
      const q = [u * u * P0[0] + 2 * u * t * U[0] + t * t * P2[0], u * u * P0[1] + 2 * u * t * U[1] + t * t * P2[1]];
      const dv = [2 * u * (U[0] - P0[0]) + 2 * t * (P2[0] - U[0]), 2 * u * (U[1] - P0[1]) + 2 * t * (P2[1] - U[1])];
      const l = Math.hypot(...dv) || 1, n = [dv[1] / l + (t - .5) * .9, -dv[0] / l], m = Math.hypot(...n);
      lash += `M${pt(q)}L${pt([q[0] + n[0] / m * 18, q[1] + n[1] / m * 18])}`;
    }
    cilios.setAttribute('d', lash);
    olho.style.opacity = (ss(0, .04, p) * (1 - ss(.5, .75, p))).toFixed(3);
  }

  function play() {
    scenes.forEach((s, k) => { s.style.visibility = G > k - 1 && G < k + 1 ? '' : 'hidden'; });
    forja(clamp(G, 0, 1));
    folio(clamp(G - 1, 0, 1));
    // III → GL is the plain page's own scroll, played on the palco: III goes up, the studio comes up under it.
    const p3 = clamp(G - 2, 0, 1);
    sol.style.transform = p3 > 0 ? `translate3d(0, ${(-p3 * H).toFixed(1)}px, 0)` : '';
    estudio.style.transform = p3 < 1 ? `translate3d(0, ${((1 - p3) * H).toFixed(1)}px, 0)` : '';
    olhar(clamp(G - 3, 0, 1));
  }

  // ---- every frame: the story's position, eased in time (the glide is quick, the passages take their time) ----
  let amb = -1, secao = '';
  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min(.1, (now - last) / 1000 || .016); last = now;
    let at;
    if (stage) {
      const goal = forceG ?? clamp(scrollY / H, 0, N - 1);
      G = first ? goal : G + (goal - G) * (1 - Math.exp(-dt * 5));
      if (Math.abs(goal - G) < 5e-4) G = goal;
      api.G = G;
      if (G !== drawn) { drawn = G; play(); }
      at = Math.round(G);
      scenes.forEach((s, k) => { if (G > k - .45) s.classList.add('ativa'); });
    } else {
      at = Math.max(0, scenes.findLastIndex((s) => s.getBoundingClientRect().top <= H * .5));
      scenes.forEach((s) => { const r = s.getBoundingClientRect(); if (r.top < H * .6 && r.bottom > H * .4) s.classList.add('ativa'); });
    }
    first = false;
    if (at !== amb) { amb = at; root.style.setProperty('--amb', AMB[at]); }
    const cur = at === N - 1 && (stage ? G > N - 1.5 : contato.getBoundingClientRect().top < H * .55) ? 'contato' : 'pagina';
    if (cur !== secao) { secao = cur; document.body.dataset.section = cur; document.dispatchEvent(new CustomEvent('portfolio:sectionchange')); }
  }

  mode();
  // Fonts and pictures can change a scene's height after the first check: check again once they are in.
  const recheck = () => { const at = stage ? scrollY / H : null; mode(); if (stage && at !== null) scrollTo({ top: at * H, behavior: 'instant' }); };
  document.fonts?.ready.then(recheck);
  addEventListener('load', recheck, { once: true });
  // Opened at a scene's link: go straight to its place.
  const target = location.hash && document.getElementById(location.hash.slice(1))?.closest('[data-cena]');
  if (stage && target) scrollTo({ top: scenes.indexOf(target) * H, behavior: 'instant' });
  requestAnimationFrame(frame);
  // Debug: ?slide=<n> opens a studio slide; ?y=<scenes> scrolls there on load.
  if (q.has('slide')) window.__estudio?.go(+q.get('slide'));
  if (q.has('y')) { root.style.scrollSnapType = 'none'; addEventListener('load', () => scrollTo({ top: +q.get('y') * H, behavior: 'instant' })); }
})();
