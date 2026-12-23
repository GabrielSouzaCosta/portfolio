// The sky behind the whole page, in dithered pixels the size of Juca's. It opens at the visitor's own hour, the
// clock turns day into night, a K.O. brings the next morning, and each studio world has a sky and a land of its own.
// window.Ceu = { corre(hour, ms), mundo(name | null, x, y) }.
(() => {
  'use strict';
  const { clamp, fract, bayer, hash } = Tinta;
  const S = 3; // CSS px per pixel, as Juca's
  const CHAO = 6; // the ground's height under his feet; .arena's bottom margin in site.css is one less
  const raiz = document.documentElement;
  const canvas = document.querySelector('.ceu'), ctx = canvas.getContext('2d'), tela = canvas.parentElement;
  const relogio = document.querySelector('.relogio');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---- Colours. Each palette: sky from the top to the horizon (8), then light and dark of the far ridge, the hills,
  // the ground and the clouds, the sun and its halo, leaves light and dark, a wall, a roof, a fruit.
  const RGB = (s) => s.split(' ').map((h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)));
  const NOITE = RGB('#07061a #0b0920 #100c29 #161033 #1e123d #2a1647 #3b1a52 #5a2263 #2f2257 #231a45 #1b1439 #140f2e #0e0a24 #08061a #1e1840 #171235 #fa6187 #7a2f68 #2c2152 #1b1439 #382a60 #231a45 #99175a');
  const ALVOR = RGB('#1b1440 #241a4e #33205c #48276a #6b3073 #96406f #d9697a #ffab86 #6a3a72 #4d2c63 #38214e #2a1840 #1e1230 #140b22 #7a3f78 #5a3068 #ffd9a0 #f58a86 #4a3a5a #2f2344 #6b4a70 #4a2a50 #c4406f');
  const AURORA = RGB('#c3aed2 #d3b3cf #e4b9c9 #f1bfbf #f9c8b4 #fed3ab #ffdfa8 #ffecc0 #dba0ae #c4869f #a08a6a #84704f #5c5230 #433b22 #fff1e2 #f7cfc6 #fff6d8 #ffd6a0 #a3a050 #6f6c36 #fbe6d0 #c4566a #f0507c');
  const DIA = RGB('#c9dfe6 #d3e2e3 #dde4de #e7e6da #f0e7d7 #f5e4d1 #f9dccb #fbcfc7 #ecc3bd #dcaab0 #b9b272 #97924c #6b6a35 #4a4a22 #fffcf5 #f3e2da #fff8e2 #ffe9b8 #a9a748 #6f7030 #fff4e4 #e0606f #fa6187');
  const OCASO = RGB('#b79acb #cf9cc6 #e59dba #f3a1ab #fbab9d #ffbb91 #ffcf8d #ffe4a2 #cf7694 #ad5a85 #8f5a62 #6f4354 #4a2f40 #332033 #ffdcd0 #f0a3b0 #fa6187 #ffb38c #94743e #5e4330 #ffd9b8 #a83a5c #e0266f');
  const LUSCO = RGB('#1e1440 #281850 #381c5a #4d2162 #6a2867 #92306c #d5506f #ff9a78 #6b2c66 #4c2260 #3a1a4c #2a1440 #1c0d2e #120820 #6a2c68 #4a2058 #fa6187 #d5506f #4a2a50 #2f1a40 #5e3060 #3a1a48 #cc1b71');
  const HORAS = [[0, NOITE], [4.6, NOITE], [5.5, ALVOR], [5.9, AURORA], [7.6, DIA], [15.8, DIA], [17.8, OCASO], [18.5, OCASO], [18.9, LUSCO], [20.3, NOITE], [24, NOITE]];

  // The studio's worlds, and the cyclops' island of ruins. Colours come from the planets' own ramps (pixel-planets.js);
  // po is what drifts in the air.
  const MUNDOS = {
    cindra: { cor: RGB('#1a0a1c #240d22 #331127 #4a1526 #6a1c1c #98300f #dd5612 #ffb83a #843a2a #5c2224 #4a1a20 #3a1520 #240a12 #16060c #6f2250 #4a1640 #ffffff #ffffff #ad5a32 #5c2224 #6e3040 #3a1520 #f6871e'),
      casa: .5, arvore: .3, po: { n: 60, vx: 4, vy: -11, ginga: 5, cor: '#dd5612 #f6871e #ffb83a #ffe07a' } },
    mangue: { cor: RGB('#050d1a #071424 #0a1d30 #0d293c #113847 #174c58 #2a6f6e #76bfa0 #1d4a50 #143840 #26401c #1b2e16 #0f4a40 #0b2a2a #113847 #0d293c #ffffff #ffffff #45692b #1b2e16 #335423 #1b2e16 #76e2a6'),
      casa: 0, arvore: .95, raiz: true, po: { n: 42, vx: 1, vy: -1.5, ginga: 14, pisca: true, cor: '#3fc488 #76e2a6 #b4f5cc' } },
    commissionmatch: { cor: RGB('#0e0d2e #13133f #171a52 #1f2569 #2a3488 #3f4fb4 #b05a9a #f8c878 #683591 #4c2470 #b83b5a #8c2848 #86561c #5e3a14 #2f3ca0 #22297a #ffffff #ffffff #d4a03a #86561c #f5ead6 #b83b5a #f08a93'),
      casa: 0, arvore: 0, tinta: ['#f8df90', '#dc5b72', '#6c7ad6', '#fffaf0', '#1f9a6c'], po: { n: 34, vx: 2, vy: 5, ginga: 6, cor: '#f8df90 #fbb9b6 #9ea6e8 #fffaf0' } },
    ciclope: { cor: RGB('#120d1c #1a1222 #260f16 #3a1214 #4c1a18 #64241c #8c3a24 #f6c27a #70241a #4a1714 #4a1714 #33100f #2a0e0e #1a0808 #3a2f46 #2a2136 #ffffff #ffffff #7e7173 #3a3036 #c6bbb6 #7e7173 #d6a82a'),
      casa: 0, arvore: 0, coluna: true, po: { n: 30, vx: 6, vy: -4, ginga: 4, cor: '#b9502c #e8984f #f8e27e' } },
    misterio: { cor: RGB('#0c0914 #120d1c #181322 #1d1629 #2a2136 #3a2f46 #5a4a52 #a08050 #2f2540 #231b32 #1d1629 #15101f #0e0a16 #08060e #2a2136 #1d1629 #ffffff #ffffff #3a2f46 #1d1629 #3a2f46 #2a2136 #ecc84a'),
      casa: 0, arvore: 0, gigante: true, po: { n: 150, vx: -34, vy: 170, ginga: 0, risco: 4, cor: '#4a587a #63566c' } },
  };
  for (const m of Object.values(MUNDOS)) m.po.cor = m.po.cor.split(' ').map(Tinta.hex);

  const junta = ([r, g, b]) => (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  function paleta(h) {
    let i = 1;
    while (HORAS[i][0] < h) i++;
    const [h0, a] = HORAS[i - 1], [h1, b] = HORAS[i], k = (h - h0) / (h1 - h0);
    return a.map((c, j) => c.map((v, n) => Math.round(v + (b[j][n] - v) * k)));
  }
  // Text is ink by day and cream by night; between the two the sky crosses mid tones no text reads on, so it never rests there.
  const escuro = (h) => h < 5.7 || h > 18.5;
  const tema = (h) => (escuro(h) ? 'noite' : h < 7.6 || h > 15.8 ? 'crep' : 'dia');
  const repouso = (h) => (h > 5.4 && h < 5.9 ? (escuro(h) ? 5.4 : 5.9) : h > 18.5 && h < 18.95 ? 18.95 : h);
  {
    const luz = (c) => c.reduce((s, v, i) => s + [.2126, .7152, .0722][i] * ((v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4), 0);
    const razao = (a, b) => (Math.max(a, b) + .05) / (Math.min(a, b) + .05);
    const MUDO = { dia: '#5e5866', crep: '#352c40', noite: '#cfc6e4' }; // --muted in site.css, the faintest text on the sky
    for (let h = 0; h < 24; h += .1) {
      const r = repouso(h), texto = luz(RGB(MUDO[tema(r)])[0]);
      console.assert(paleta(r).slice(0, 5).every((c) => razao(luz(c), texto) >= 4.5), `Ceu: text is hard to read at ${h.toFixed(1)}h`);
    }
    for (const [nome, m] of Object.entries(MUNDOS)) console.assert(m.cor.slice(0, 5).every((c) => razao(luz(c), luz(RGB(MUDO.noite)[0])) >= 4.5), `Ceu: text is hard to read in ${nome}`);
  }

  // ---- The land: a far ridge, hills, and the flat ground.
  let W = 0, H = 0, img, buf, outro, estrelas = [], nuvens = [];
  const serra = (x) => { const t = x / 90; return 74 * (.55 + .25 * Math.sin(t * 1.3 + .8) + .13 * Math.sin(t * 3.1 + 2.1) + .07 * Math.sin(t * 7.7)); };
  const morro = (x) => 21 + 7 * Math.sin(x / 47 + 1.2) + 4 * Math.sin(x / 19 + 4) + 2 * Math.sin(x / 7.3);

  // Everything that holds still until the hour or the world changes, on one buffer.
  function pinta(h, mundo) {
    const m = mundo && MUNDOS[mundo], c = (m ? m.cor : paleta(h)).map(junta);
    const [longe, longeE, colina, colinaE, chao, chaoE] = c.slice(8, 14), [sol, halo, folha, folhaE, parede, telhado, fruta] = c.slice(16);
    const luzes = m ? 1 : noite(h);
    const out = new Uint32Array(W * H), horizonte = H - 44;
    const put = (x, y, cor) => { if (x >= 0 && y >= 0 && x < W && y < H) out[y * W + x] = cor; };

    const faixa = [0, 0, 0, 0];
    for (let y = 0; y < H; y++) {
      const v = Math.min(1, y / horizonte) ** 1.45 * 7, i = Math.floor(v);
      for (let k = 0; k < 4; k++) faixa[k] = c[Math.min(7, v - i > bayer(k, y) ? i + 1 : i)];
      for (let x = 0; x < W; x++) out[y * W + x] = faixa[x & 3];
    }

    // The sun crosses from the left ridge to the right one, high between the two life bars at noon.
    if (!m && h > 5 && h < 19.2) {
      const p = (h - 5.8) / 12.8, R = 15, cx = Math.round(W * (.04 + .92 * p)), cy = Math.round(horizonte - Math.sin(p * Math.PI) * (horizonte - 30));
      for (let y = cy - R * 4; y <= cy + R * 4; y++) for (let x = cx - R * 4; x <= cx + R * 4; x++) {
        const d = Math.hypot(x - cx, y - cy);
        if (d < R) put(x, y, sol);
        else if ((1 - (d - R) / (R * 3)) * .62 > bayer(x, y)) put(x, y, halo);
      }
    }

    for (let x = 0; x < W; x++) {
      const camada = (alt, claro, escura) => {
        const topo = Math.round(H - alt);
        for (let y = Math.max(0, topo); y < H; y++) out[y * W + x] = y > topo && bayer(x, y) < .12 + .9 * (y - topo) / alt ? escura : claro;
      };
      camada(serra(x), longe, longeE);
    }
    if (m?.gigante) arvore(Math.round(W * .44), H - 20, 34, true);
    for (let x = 0; x < W; x++) {
      const alt = morro(x), topo = Math.round(H - alt);
      for (let y = topo; y < H; y++) out[y * W + x] = y > topo && bayer(x, y) < .1 + 1.1 * (y - topo) / alt ? colinaE : colina;
      if (m?.tinta && hash(x, 5) < .3) { // Commission Match's hills are wet paint, still running
        const cor = Tinta.hex(m.tinta[Math.floor(hash(Math.floor(x / 9), 8) * m.tinta.length)]);
        for (let y = topo; y < topo + 3 + hash(x, 6) * 13; y++) put(x, y, cor);
      }
    }

    // A fruit tree (light from the upper left) or, with roots, a mangrove standing over the water.
    function arvore(x, y, r, raiz) {
      const cy = y - Math.round(r * 1.7);
      for (let j = cy; j <= y; j++) { put(x, j, folhaE); put(x + 1, j, folhaE); }
      if (raiz) for (const a of [-1, -.55, .55, 1]) for (let k = 0; k <= 1; k += .5 / r) put(Math.round(x + a * r * k), Math.round(y - r * .9 * (1 - k * k)), folhaE);
      for (let j = -r; j <= r; j++) for (let i = -r - 1; i <= r + 1; i++) {
        const d = Math.hypot(i / 1.15, j * (raiz ? 1.35 : 1.1)) / r + (hash(x + i, y + j) - .5) * .22;
        if (d > 1) continue;
        put(x + i, cy + j, (i + j) / r / 1.6 + .35 < bayer(x + i, cy + j) ? folha : folhaE);
        if (d < .85 && hash(x + i * 3, y + j * 5) < .07) put(x + i, cy + j, fruta);
      }
    }
    function casa(x, y, l) {
      for (let i = 0; i < l; i++) {
        for (let j = 0; j < 4; j++) put(x + i, y - j, parede);
        for (let j = 0; j < 3; j++) if (i >= j - 1 && i <= l - j) put(x + i, y - 4 - j, telhado);
      }
      const acesa = hash(x, 2) < luzes * .95; // the windows come on one by one as it gets dark
      for (let i = 1; i < l - 1; i += 3) { put(x + i, y - 2, acesa ? Tinta.hex('#ffd27a') : telhado); if (acesa) put(x + i, y - 1, Tinta.hex('#f6a13e')); }
    }
    function coluna(x, y, alt) {
      for (let j = 0; j < alt; j++) for (let i = 0; i < 4; i++) put(x + i, y - j, (i + (j % 2)) % 3 ? parede : telhado);
      if (alt > 12) for (let i = -1; i < 5; i++) { put(x + i, y - alt, parede); put(x + i, y - alt - 1, parede); }
    }
    for (let k = 0; k * 23 < W; k++) {
      const x = k * 23 + Math.floor(hash(k, 3) * 14), y = Math.round(H - morro(x + 2)) + 2, q = hash(k, 7);
      const casas = m ? m.casa : .3, arvores = casas + (m ? m.arvore : .42);
      if (m?.coluna) { if (q < .7) coluna(x, y, 6 + Math.floor(hash(k, 9) * 16)); }
      else if (q < casas) casa(x, y, 6 + Math.floor(hash(k, 4) * 5));
      else if (q < arvores) arvore(x, y, (m?.raiz ? 7 : 4) + Math.floor(hash(k, 4) * 4), m?.raiz);
    }
    if (m?.gigante) for (let j = 0; j < 3; j++) put(Math.round(W * .44), H - 24 + j, Tinta.hex('#ffe07a')); // someone keeps a light on in the roots

    for (let x = 0; x < W; x++) {
      const grama = hash(x, 1) < .2 ? 1 + Math.floor(hash(x, 11) * 3) : 0;
      for (let y = H - CHAO - grama; y < H; y++) out[y * W + x] = y > H - CHAO && bayer(x, y) < .2 + (y - H + CHAO) / CHAO ? chaoE : chao;
    }
    return { base: out, nuvem: c.slice(14, 16), h, mundo };
  }
  const noite = (h) => (h > 12 ? clamp((h - 18.4) / 1.6, 0, 1) : clamp((5.6 - h) / 1, 0, 1));

  // ---- What moves: stars, clouds, and each world's embers, fireflies, paint, dust or rain.
  const BRANCO = Tinta.hex('#fff7ea'), ROSA = Tinta.hex('#ffd3e2'), LILAS = Tinta.hex('#8a6cc0'), ROXO = Tinta.hex('#5d4790');
  function semeia() {
    // No stars behind words.
    const topo = canvas.getBoundingClientRect();
    const quieto = [...document.querySelectorAll('.topo > *, .intro > *, .previa')].map((e) => {
      const r = e.getBoundingClientRect();
      return [(r.left - topo.left) / S - 3, (r.top - topo.top) / S - 3, (r.right - topo.left) / S + 3, (r.bottom - topo.top) / S + 3];
    });
    estrelas = [];
    for (let j = 0; j * 9 < H - 60; j++) for (let i = 0; i * 9 < W; i++) {
      const q = hash(i + 71, j + 71);
      if (q > .3) continue;
      const x = i * 9 + Math.floor(hash(i + 3, j + 3) * 9), y = j * 9 + Math.floor(hash(i + 8, j + 8) * 9);
      if (quieto.some(([a, b, c, d]) => x >= a && x <= c && y >= b && y <= d)) continue;
      estrelas.push({ x, y, q: q / .3, grande: q < .035 });
    }
    // Cumulus: flat below, a few round tops above.
    nuvens = Array.from({ length: Math.ceil(W / 80) + 2 }, (_, k) => {
      const l = 34 + Math.floor(hash(k, 21) * 56), px = [];
      for (let x = 0; x < l; x++) {
        let alt = 0;
        for (let b = 0; b < 5; b++) {
          const r = l * (.1 + .13 * hash(k + b, 23)), d = x - l * (.14 + .18 * b);
          if (Math.abs(d) < r) alt = Math.max(alt, Math.sqrt(r * r - d * d));
        }
        for (let y = 0; y < alt; y++) px.push(x, -y, y / alt < .55 * bayer(x, y) + .1 ? 1 : 0);
      }
      return { px, l, x: hash(k, 25) * (W + 100), y: Math.round(H * (.1 + .42 * hash(k, 27))), v: .6 + hash(k, 29) * 1.1 };
    });
  }

  function quadro(cena, t, alvo) {
    alvo.set(cena.base);
    const put = (x, y, cor) => { if (x >= 0 && y >= 0 && x < W && y < H) alvo[y * W + x] = cor; };
    const n = cena.mundo ? (cena.mundo === 'misterio' ? 0 : .8) : noite(cena.h);
    if (n > 0) for (const e of estrelas) {
      if (e.q > n) continue;
      const brilho = .5 + .5 * Math.sin(t * (.6 + e.q * 2) + e.q * 97);
      put(e.x, e.y, e.grande ? BRANCO : brilho > .45 ? LILAS : ROXO);
      if (!e.grande || brilho < .3) continue;
      const cor = e.q < .05 ? ROSA : LILAS;
      put(e.x - 1, e.y, cor); put(e.x + 1, e.y, cor); put(e.x, e.y - 1, cor); put(e.x, e.y + 1, cor);
    }
    if (!cena.mundo) for (const c of nuvens) {
      const x0 = Math.floor((c.x + t * c.v) % (W + 100)) - 95;
      for (let i = 0; i < c.px.length; i += 3) put(x0 + c.px[i], c.y + c.px[i + 1], cena.nuvem[c.px[i + 2]]);
    }
    const po = cena.mundo && MUNDOS[cena.mundo].po;
    if (po) for (let i = 0; i < po.n; i++) {
      if (po.pisca && Math.sin(t * 1.7 + i * 5) < -.1) continue;
      const vel = .6 + hash(i, 33) * .8;
      const x = Math.floor(fract(hash(i, 31) + (po.vx * vel * t + po.ginga * Math.sin(t * .8 * vel + i)) / W) * W);
      const y = Math.floor(fract(hash(i, 32) + po.vy * vel * t / H) * H);
      for (let k = 0; k < (po.risco || 1); k++) put(x - (k >> 1), y + k, po.cor[i % po.cor.length]);
    }
  }

  // ---- The hour.
  const agora = () => { const d = new Date(); return d.getHours() + d.getMinutes() / 60; };
  let hora = agora(), livre = false, viagem = null; // livre: the visitor (or a K.O.) moved the clock, so it stops following the real one
  let cena = null, antes = null, iris = null;

  function veste() {
    raiz.dataset.ceu = cena.mundo ? 'noite' : tema(vista());
    const c = cena.base[0], cor = '#' + [c & 255, (c >> 8) & 255, (c >> 16) & 255].map((v) => v.toString(16).padStart(2, '0')).join('');
    document.querySelector('meta[name="theme-color"]').content = cor;
    const min = Math.floor(hora * 60 + 1e-6) % 1440;
    relogio.querySelector('b').textContent = `${String(Math.floor(min / 60)).padStart(2, '0')}:${String(min % 60).padStart(2, '0')}`;
    relogio.querySelector('span').textContent = escuro(hora) ? 'Amanhecer' : 'Anoitecer';
  }
  const vista = () => (viagem ? hora : repouso(hora)); // only a moving sky may cross the mid tones
  function repinta() { cena = pinta(vista(), cena?.mundo); veste(); }

  // Runs the clock forward to an hour; the sky follows it.
  function corre(ate, ms) {
    livre = true;
    Som.toca(escuro(ate % 24) ? 'anoitece' : 'amanhece');
    if (still) { hora = ate % 24; viagem = null; repinta(); mostra(0); return; }
    viagem = { de: hora, falta: (((ate - hora) % 24) + 24) % 24, t0: performance.now(), ms };
  }
  // Into a world (or back, with null): its sky opens as a dithered iris from a point in the viewport.
  function mundo(nome, x, y) {
    const r = canvas.getBoundingClientRect();
    antes = cena;
    cena = pinta(vista(), nome); veste();
    if (still) { mostra(0); return; }
    iris = { x: (x - r.left) / S, y: (y - r.top) / S, t0: performance.now() };
  }

  function mostra(now) {
    const t = now / 1000;
    quadro(cena, t, buf);
    if (iris) {
      const k = (now - iris.t0) / 900, raio = k * k * Math.hypot(W, H) * 1.1;
      if (k >= 1) iris = antes = null;
      else {
        quadro(antes, t, outro);
        for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i++) if (Math.hypot(x - iris.x, y - iris.y) + bayer(x, y) * 40 > raio) buf[i] = outro[i];
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  let ultimo = 0;
  function anda(now) {
    requestAnimationFrame(anda);
    if (!cena || now - ultimo < (viagem || iris ? 30 : 90)) return; // pixels at rest need no more than about 11 frames a second
    ultimo = now;
    if (viagem) {
      const k = clamp((now - viagem.t0) / viagem.ms, 0, 1);
      hora = (viagem.de + viagem.falta * (1 - (1 - k) ** 3)) % 24;
      if (k === 1) viagem = null;
      repinta();
    } else if (!livre && Math.floor(agora() * 60) !== Math.floor(hora * 60 + 1e-6)) { hora = agora(); repinta(); }
    mostra(now);
  }

  function mede() {
    W = Math.ceil(tela.clientWidth / S); H = Math.ceil(tela.clientHeight / S);
    canvas.width = W; canvas.height = H;
    canvas.style.width = `${W * S}px`; canvas.style.height = `${H * S}px`;
    img = ctx.createImageData(W, H);
    buf = new Uint32Array(img.data.buffer); outro = new Uint32Array(W * H);
    iris = antes = null;
    semeia(); repinta(); mostra(performance.now());
  }

  relogio.addEventListener('click', () => corre(escuro(hora) ? 9 : 21, 2600));
  window.Ceu = { corre, mundo };

  // Everyone gets a sunrise or a sunset on arrival: the page starts at one and runs to the visitor's hour.
  if (!still) {
    const local = hora;
    hora = escuro(local) ? 17 : Math.min(local, 6);
    corre(local, 2800);
    livre = false;
  }
  new ResizeObserver(mede).observe(tela);
  if (!still) requestAnimationFrame(anda);
})();
