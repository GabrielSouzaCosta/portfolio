// "Tem uma ideia gigante?": the contact form, and the cyclops who guards it. There the cursor is a little head: he watches
// it, bonks it with his club when it comes into reach (it remembers, in bumps), and eats it when it gets near his mouth;
// while someone writes he puts the club down and reads along. The drawing, the joints and the head are the old
// portfolio's (arquivo/persona/js/contact-scene.js), drawn here on small canvases and brought down to a few colours with
// the page's own dither.
(() => {
  'use strict';
  const { clamp, bayer, hash, hex } = Tinta;
  const dialogo = document.querySelector('[data-mundo="ciclope"]'), figura = dialogo.querySelector('.ciclope');
  const canvas = figura.querySelector('canvas'), balao = figura.querySelector('.balao'), dica = figura.querySelector('.ciclope-dica');
  const form = dialogo.querySelector('.carta'), aviso = form.querySelector('.carta-aviso');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---- The form. There is no server behind this page: it writes the e-mail and hands it to the visitor's own app.
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const para = document.querySelector('[data-contato]').href.split('?')[0], { nome, ideia } = Object.fromEntries(new FormData(form));
    location.href = `${para}?subject=${encodeURIComponent(`Uma ideia de ${nome.trim()}`)}&body=${encodeURIComponent(`${ideia.trim()}\r\n\r\n${nome.trim()}`)}`;
    aviso.textContent = 'Abri seu e-mail. Agora é só enviar!';
    humor('festa');
    Som.toca('envio');
    setTimeout(() => { if (estado === 'festa') humor(form.contains(document.activeElement) ? 'calmo' : 'atento'); }, 4200);
  });

  // ---- The drawing, in its own units: feet on y = 470; the waist, the neck and both shoulders are the pivots.
  const TAU = Math.PI * 2, GRAU = Math.PI / 180;
  const mix = (a, b, k) => a + (b - a) * k;
  const suave = (k) => { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); };
  const solta = (k) => 1 - (1 - clamp(k, 0, 1)) ** 3;
  const estica = (k) => { k = clamp(k, 0, 1) - 1; return 1 + 2.2 * k ** 3 + 1.2 * k ** 2; };
  const P = (d) => new Path2D(d);
  const G = {
    legL: P('M207 362c-11 25-14 60-18 77-21 0-40 15-36 28 3 10 23 10 43 8l39-5c10-3 14-11 11-21l-9-78Z'),
    legR: P('M275 373c-2 31 8 54 14 69-11 7-14 20-6 28 9 8 36 7 57 5 20 0 26-9 20-17-6-7-20-13-31-14-1-16-1-40-11-73Z'),
    legHatch: P('M207 373c-9 24-10 43-11 64l12 9-8 20 34-5-6-29-4-56Zm79 14 12 49-5 13 4 22 17-1c-12-30-10-60-8-80Z'),
    toes: P('M170 461c-4 5-4 9-1 15m14-16c-3 7-2 11 1 16m17-18c-4 8-2 13 1 17m105-13c5 2 7 7 6 13m8-15c7 2 10 7 9 14m6-15c8 2 12 7 11 14M206 417l12 4m-14 1 13 4m84-12 14-4m-12 9 12-4M199 451c12 4 27 2 34-3m64 1c8-4 20-3 28 1M212 401l8 1m87-6 6-1'),
    armL: P('M198 233c-20-13-41 3-51 29-8 23-16 43-18 65-3 16 1 36 12 41 6 5 12 5 15 2 5 5 14 4 16-3 9 1 14-6 11-14l-6-25c14-23 29-44 29-66Z'),
    armLHatch: P('M157 267c-13 26-19 55-17 75 1 12 3 18 11 24l5-4-4-25c4-16 11-32 17-42l15-32Z'),
    armLLines: P('M156 369c-5-6-8-16-7-26m22 23c-7-5-11-15-10-25m16 7c-5-5-7-12-7-18m-20-5c5-2 13 0 17 5m-13-41c7-1 14 1 19 5m-25 1 14 6'),
    torso: P('M211 209c-25 5-41 31-41 62 0 31 2 70 13 100 24 32 108 43 145 5 19-29 31-80 26-114-4-24-27-45-50-52Z'),
    torsoHatch: P('M191 237c-11 30-7 70 2 102 5 17 14 30 27 40-24-8-35-15-37-28-8-31-8-69-3-90Zm128 18c17 24 13 70-4 92-20 25-55 30-81 23 42 22 88 6 98-18 10-24 19-69 9-91Z'),
    hide: P('M297 210c-3 26-39 60-69 72-17 7-34 7-55 8-1 31 3 63 12 88c3 5-1 14-2 18l18 2 13 15 20-5 20 11 21-10 17 3 15-14 23 0c0-5-5-12-1-16c14-30 23-63 25-94-17-21-26-41-32-68Z'),
    hideLines: P('M178 309c46 4 109-27 130-69m-122 80c42-1 93-22 118-53m-108 64c24 1 54-7 76-18'),
    hideSpots: P('M206 352c4-3 9-2 10 2-2 4-8 4-10-2Zm52-44c5-2 9 0 9 4-3 3-8 2-9-4Zm44 8c4-3 8-1 8 3-3 3-7 2-8-3Zm-24 62c4-2 8 0 7 4-3 2-6 1-7-4Zm40-18c3-3 7-2 7 2-2 3-6 3-7-2ZM229 300c4-3 8-2 9 2-3 3-7 3-9-2Z'),
    belt: P('M183 346c46 21 103 21 147-2l-4 16c-43 24-96 22-140 1Z'),
    buckle: P('m259 349 22-1 2 21-24 2Z'),
    buckleIn: P('m265 355 10-1 1 10-10 1Zm8 4 15-2'),
    knot: P('M310 227c-6 5-11 10-13 18l13 10 13-15Z'),
    ears: P('M207 161c-13-16-31-19-37-13-5 5 7 29 24 35m106-22c12-17 30-23 36-18 7 7-4 28-23 39'),
    earsHatch: P('M177 152c0 8 8 20 17 26l5-5c-7-9-14-15-22-21Zm153-5c-8 4-15 11-21 21l6 9c10-8 16-19 15-30Z'),
    face: P('M198 160c-2-28 15-48 43-54 20-5 47 2 59 17 14 17 17 42 14 65 8 7 9 19 3 24-4 17-21 34-47 39-30 5-56-6-68-26-7-13-10-30-7-44-7-7-6-16 3-21Z'),
    faceHatch: P('M204 142c-6 15-1 30-2 39-2 15 0 34 13 47 10 9 22 14 41 16-22-9-28-19-33-30l-8-27 2-45Zm89-6c14 24 16 42 7 61l8 11c1 16-9 27-19 32 24-13 27-24 29-37l-7-12c7-24 0-43-18-55Z'),
    hair: P('M201 157c-12-17-8-36 4-43l-3-12 22-1c6-13 19-22 34-22l-4 16c15-7 31-7 45-1l-13 11c15 4 25 16 27 34l-13 12c-3-17-16-21-25-23l3-7c-10 9-27 11-42 6l-14 17-2-14c-11 8-13 16-14 25Z'),
    hairLight: P('M202 139c0-13 7-23 18-27m-14 29c1-9 7-17 14-21m6-15c6-10 14-17 25-20m-19 22c4-7 9-11 15-14m-4 23c15 4 32-1 43-13m-36 19c8 1 17-1 23-4m15 1c10 4 17 13 20 21m-19-16c5 4 9 9 11 16'),
    eye: P('M214 171c6-17 21-26 40-25 20 0 35 10 42 27-9 17-24 25-42 24-20 0-33-8-40-26Z'),
    nose: P('M247 199c-4 3-7 7-6 10 2 5 14 6 21 2 3-2 2-6-1-8'),
    nostrils: P('m247 209 2 1m7 0 2-1'),
    tuskL: P('M225 232c-4-5-5-13-3-20 7 3 12 10 13 23-4 0-7-1-10-3Z'),
    tuskR: P('M272 233c0-9 5-17 12-22 2 8 1 15-3 21l-9 1Z'),
  };
  const CINTURA = [262, 380], PESCOCO = [258, 236], OMBRO_E = [196, 238], S0 = [338, 250], L1 = 64, L2 = 60, CLAVA = 140, OLHO = [255, 172];
  const HASTE = P('M-22 -8C16 -9 64 -11 112 -13.5L112 13.5C64 11 16 9 -22 8Z'), PUNHO = P('M-36 0a10 9.5 0 1 0 20 0a10 9.5 0 1 0 -20 0Z'), ANEL = P('M97-14h13v28h-13Z');
  const CABECA = (() => {
    const p = new Path2D();
    for (let i = 0; i < 64; i++) { const a = i / 64 * TAU, r = 1 + .075 * Math.sin(a * 5 + .6) + .04 * Math.sin(a * 9 + 2.1); p.lineTo(140 + Math.cos(a) * 34 * r, Math.sin(a) * 28 * r); }
    p.closePath();
    return p;
  })();

  const TINTA = '#1d1020', PELE = '#f0be94', CABELO = '#2f1b38', COURO = '#c27a3e', MADEIRA = '#a06a48', LAPIS = '#3d4cb4', OURO = '#f2c24e', BRANCO = '#fffaf0', BOCA = '#5a1530', LINGUA = '#e0566f';
  const CORES = [TINTA, PELE, CABELO, COURO, MADEIRA, LAPIS, OURO, BRANCO, BOCA, LINGUA, '#ffe3bf', '#cf8a72', '#935058', '#5e3a68', '#e8a864', '#83452f', '#66403c', '#27307e', '#b0742a', '#cbb9d8', '#8fa0f0'];
  const CONTRALUZ = hex('#ffb879'), CONTRALUZ_FRACA = hex('#8f4a34'), CHAO = hex(TINTA); // a warm rim keeps his outline off the dark

  let S, u = 1, W = 0, H = 0, fx = 0, fy = 0; // S: CSS px per pixel; u: pixels per unit; (fx, fy): where his feet are
  let RAIO = 14; // the little head's radius, in pixels
  const papel = () => document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  const gigante = papel(), rosto = papel(), ctx = canvas.getContext('2d');
  let g = gigante; // where the inking below goes: his canvas, or the little head's
  // The head has a canvas of its own, so it can go anywhere on the page, not only over his.
  const mini = document.createElement('canvas'), mtx = mini.getContext('2d');
  mini.className = 'cabeca'; mini.ariaHidden = 'true'; mini.hidden = true;
  dialogo.append(mini);
  // He faces the form, so his units run right to left on the page.
  const local = (x, y) => [265 - (x - fx) / u, 470 + (y - fy) / u];
  const naTela = (lx, ly) => [fx - (lx - 265) * u, fy + (ly - 470) * u];
  function mede() {
    const w = figura.clientWidth, h = figura.clientHeight;
    if (!w || !h) return;
    S = w < 600 ? 2 : 3;
    W = Math.ceil(w / S); H = Math.ceil(h / S);
    u = Math.min((h - 96) / 436, w / 490) / S;
    fx = Math.round(W - 158 * u); fy = H - Math.ceil(8 * u) - 1; // his soles reach 8 units under that
    for (const c of [canvas, gigante.canvas]) { c.width = W; c.height = H; }
    RAIO = 25 * u;
    for (const c of [mini, rosto.canvas]) c.width = c.height = 4 * Math.ceil(RAIO);
    mini.style.width = mini.style.height = `${mini.width * S}px`;
    canvas.style.width = `${W * S}px`; canvas.style.height = `${H * S}px`;
  }

  // ---- Down to pixels: each colour goes to the nearest of a few, nudged by the dither so half tones become a pattern.
  const paleta = CORES.map((c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)));
  const perto = new Uint32Array(32768); // nearest colour by 15-bit RGB, filled as it is asked for
  const chapadas = new Set(paleta.map(([r, v, b]) => (0xff000000 | b << 16 | v << 8 | r) >>> 0)); // already in the palette: left alone
  function maisPerto(i) {
    const r = (i >> 10 << 3) + 4, v = ((i >> 5 & 31) << 3) + 4, b = ((i & 31) << 3) + 4;
    let melhor = 1e9, cor;
    for (const [R, V, B] of paleta) { const d = 3 * (R - r) ** 2 + 6 * (V - v) ** 2 + 2 * (B - b) ** 2; if (d < melhor) { melhor = d; cor = [R, V, B]; } }
    return perto[i] = (0xff000000 | cor[2] << 16 | cor[1] << 8 | cor[0]) >>> 0;
  }
  // sombra: the shadow on the ground, [x, y, half its width, half its height]. It goes in last, so the rim follows his feet and not it.
  function pixela(para, sombra) {
    const { width: W, height: H } = g.canvas, img = g.getImageData(0, 0, W, H), d = img.data, px = new Uint32Array(d.buffer), quinze = (v) => clamp(v, 0, 255) >> 3;
    for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i++) {
      const o = i * 4;
      if (d[o + 3] < 128) { px[i] = 0; continue; }
      if (chapadas.has(px[i])) continue;
      const n = (bayer(x, y) - .5) * 30, k = quinze(d[o] + n) << 10 | quinze(d[o + 1] + n) << 5 | quinze(d[o + 2] + n);
      px[i] = perto[k] || maisPerto(k);
    }
    const chapado = px.slice();
    for (let y = 1, i = W; y < H - 1; y++) for (let x = 0; x < W; x++, i++) if (!chapado[i]) {
      const sola = sombra && y > sombra[1] && chapado[i - W]; // right under a foot there is no light
      px[i] = !sola && (chapado[i + 1] || chapado[i + W]) ? CONTRALUZ : !sola && chapado[i - 1] ? CONTRALUZ_FRACA
        : sombra && Math.hypot((x + .5 - sombra[0]) / sombra[2], (y + .5 - sombra[1]) / sombra[3]) < 1 ? CHAO : 0;
    }
    para.putImageData(img, 0, 0);
  }

  // ---- Inking.
  function tinge(path, cor, lw = 3.4) { g.fillStyle = cor; g.fill(path); g.lineWidth = lw; g.strokeStyle = TINTA; g.lineJoin = g.lineCap = 'round'; g.stroke(path); }
  function une(path, cor, lw = 3.4) { g.lineWidth = lw * 2; g.strokeStyle = TINTA; g.lineJoin = g.lineCap = 'round'; g.stroke(path); g.fillStyle = cor; g.fill(path); } // overlapping pieces, one outline
  function risca(path, lw, cor = TINTA) { g.lineWidth = lw; g.strokeStyle = cor; g.lineCap = g.lineJoin = 'round'; g.stroke(path); }
  const SOMBRA = 'rgba(110, 34, 72, .34)';
  const sombreia = (path) => { g.fillStyle = SOMBRA; g.fill(path); };
  // Shade on the side away from the light (upper left): the shape, less itself moved toward the light.
  function sombra(path, fundo) {
    const m = g.getTransform(), det = m.a * m.d - m.b * m.c, k = -fundo * u * .7071;
    g.save(); g.clip(path);
    const resto = new Path2D();
    resto.rect(-3000, -3000, 6000, 6000);
    resto.addPath(path, new DOMMatrix([1, 0, 0, 1, (m.d * k - m.c * k) / det, (-m.b * k + m.a * k) / det]));
    g.fillStyle = SOMBRA; g.fill(resto, 'evenodd');
    g.restore();
  }
  function capsula(p, ax, ay, ra, bx, by, rb) {
    const dx = bx - ax, dy = by - ay, d = Math.max(1e-3, Math.hypot(dx, dy)), th = Math.atan2(dy, dx), al = Math.acos(clamp((ra - rb) / d, -1, 1));
    p.moveTo(ax + Math.cos(th + al) * ra, ay + Math.sin(th + al) * ra);
    p.arc(ax, ay, ra, th + al, th - al + TAU); p.arc(bx, by, rb, th - al, th + al); p.closePath();
    return p;
  }

  // ---- Poses: the club arm is a chain (upper arm, forearm, club), in degrees within the upper body.
  const pose = (a1, a2, a3) => ({ a1: a1 * GRAU, a2: a2 * GRAU, a3: a3 * GRAU });
  const REPOUSO = pose(58, -52, -94), PRONTO = pose(40, -80, -117), ARMADO = pose(-64, -104, -150), CALMO = pose(48, 6, 80), FESTA = pose(-30, -75, -40);
  const TENSO = { a1: ARMADO.a1 - .03, a2: ARMADO.a2 - .04, a3: ARMADO.a3 - .06 };
  function cadeia(p) {
    const E = [S0[0] + Math.cos(p.a1) * L1, S0[1] + Math.sin(p.a1) * L1], M = [E[0] + Math.cos(p.a2) * L2, E[1] + Math.sin(p.a2) * L2];
    return { E, M, T: [M[0] + Math.cos(p.a3) * CLAVA, M[1] + Math.sin(p.a3) * CLAVA] };
  }
  // The pose that puts the crown of the club on a point: the closer it is, the more the elbow and the wrist stay bent.
  const D2 = (b) => mix(-6, -76, b) * GRAU, D3 = (b) => mix(-24, -54, b) * GRAU;
  function ponta(b) {
    const c = D2(b) + D3(b), x = L1 + Math.cos(D2(b)) * L2 + Math.cos(c) * CLAVA, y = Math.sin(D2(b)) * L2 + Math.sin(c) * CLAVA;
    return { r: Math.hypot(x, y), phi: Math.atan2(y, x) };
  }
  const LONGE = ponta(0).r, PERTO = ponta(1).r;
  function resolve(lx, ly) {
    const dx = lx - S0[0], dy = ly - S0[1], d = Math.hypot(dx, dy);
    let lo = 0, hi = 1;
    for (let i = 0; i < 20; i++) { const m = (lo + hi) / 2; if (ponta(m).r > d) lo = m; else hi = m; }
    const a1 = Math.atan2(dy, dx) - ponta(lo).phi;
    return { a1, a2: a1 + D2(lo), a3: a1 + D2(lo) + D3(lo) };
  }
  function mira(lx, ly) { // where the crown must land to come down on top of it, and which way it travels there
    const dx = lx - S0[0], dy = ly - S0[1], d = Math.hypot(dx, dy) || 1, n = [-dy / d, dx / d], fora = 27 + RAIO / u * .62;
    return { x: lx - n[0] * fora, y: ly - n[1] * fora, n };
  }
  function alcanca(lx, ly) {
    const a = mira(lx, ly), d = Math.hypot(a.x - S0[0], a.y - S0[1]), th = Math.atan2(a.y - S0[1], a.x - S0[0]) / GRAU;
    return lx > 372 && ly < 466 && ly > 30 && d > PERTO + 8 && d < LONGE - 4 && th > -82 && th < 72;
  }
  const ISCA = [505, 330];

  // ---- State.
  let agora = 0, ligado = false, estado = 'atento', golpe = null, refeicao = null, isca = null, ultimo = { fim: -99, x: -999, y: -999, pegou: true };
  let desde = null, hm = -99, galos = 0, fome = false, queixo = 0, pisca = 2, olhar = [0, 0], olharAte = 0, leitura = [.8, .3], impacto = null, tombo = 0, falaAte = 0;
  const ponteiro = { x: 0, y: 0, dentro: false, livre: false };
  const T_ARMA = .4, T_DESCE = .47, T_BATE = .59, T_SEGURA = .97, T_FIM = 1.5;
  const COME = { suga: .5, mastiga: .56, engole: 1.74, gostou: 2, volta: 2.55, fim: 3.1 };
  const corpo = { ...REPOUSO, lean: 0, tilt: 0, bob: 0, bracoE: 0 };
  const cara = (frown, lift, open, squint, pupil, jaw, curve, grit, smug, happy) => ({ frown, lift, open, squint, pupil, jaw, curve, grit, smug, happy });
  const CARAS = {
    atento: cara(0, 0, 1, 0, 1, 0, 0, 0, 0, 0), vigia: cara(.6, -1, .92, .2, .78, -3, -3, 0, 0, 0), arma: cara(1, -2, .82, .42, .62, 3, -4, 1, 0, 0), bate: cara(.9, 0, 1.08, 0, .55, 9, -5, 1, 0, 0),
    satisfeito: cara(-.25, 2, .5, .18, 1, 0, 5, 0, 1, 0), errou: cara(-.8, 6, 1.12, 0, .6, 12, -8, 0, 0, 0), calmo: cara(-.5, 3, .78, .28, 1.08, 0, 6, 0, 0, 0), festa: cara(-.8, 6, 1, 0, 1, 22, 9, 0, 0, 1),
    fome: cara(-.5, 4, 1.1, 0, 1.22, 4, 4, 0, 0, 0), abre: cara(-.6, 8, 1.2, 0, 1.25, 34, -6, 0, 0, 0), morde: cara(.3, 0, .9, .2, 1, 0, 0, 1, 0, 0), mastiga: cara(-.4, 3, .55, .45, 1.1, 0, 5, 0, .3, 0),
    engole: cara(-.2, 7, 1.22, 0, .62, 0, -2, 0, 0, 0), gostou: cara(-.8, 6, 1, 0, 1, 0, 9, 0, 0, 1),
  };
  const f = { ...CARAS.atento, x: 0, y: 0, blink: 0 };

  // ---- Drawing him.
  const naCintura = () => { g.translate(...CINTURA); g.rotate(corpo.lean); g.translate(-CINTURA[0], -CINTURA[1] - corpo.bob); };
  function desenha() {
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H);
    let ox = 0, oy = 0; // a blow shakes him
    if (impacto && agora - impacto < .24) { const q = (1 - (agora - impacto) / .24) * 3; ox = Math.round((hash(agora * 97, 1) - .5) * 2 * q); oy = Math.round((hash(agora * 61, 2) - .5) * 2 * q); }
    g.setTransform(-u, 0, 0, u, fx + ox + 265 * u, fy + oy - 470 * u);
    tinge(G.legL, PELE); tinge(G.legR, PELE); sombreia(G.legHatch); risca(G.toes, 1.9);
    g.save(); naCintura();
    rastro();
    g.save(); g.translate(...OMBRO_E); g.rotate(corpo.bracoE); g.translate(-OMBRO_E[0], -OMBRO_E[1]);
    tinge(G.armL, PELE); sombreia(G.armLHatch); risca(G.armLLines, 1.7); g.restore();
    bracoDaClava();
    tinge(G.torso, PELE); sombreia(G.torsoHatch);
    tinge(G.hide, COURO); g.fillStyle = '#83452f'; g.fill(G.hideSpots); sombra(G.hide, 18); risca(G.hideLines, 1.9, '#83452f');
    tinge(G.belt, LAPIS, 2.4); tinge(G.buckle, OURO, 2.6); risca(G.buckleIn, 2);
    tinge(G.knot, COURO, 2.6);
    cabeca();
    g.restore();
    const c = cabecinha(), h = refeicao && voo(agora - refeicao.t0);
    g.setTransform(1, 0, 0, 1, ox, oy);
    if (h && !h.dentro) visitante(h.x, h.y, h);
    else if (c && isca && !refeicao) visitante(...c);
    estouro();
    pixela(ctx, [...naTela(268, 471), 128 * u, 5 * u]);
    cursor();
  }
  // ---- The visitor: a little head, in its own 40-unit box with the middle at (20, 20).
  const V = {
    orelhas: P('M8 18c-5-4-7 2-4 6l4 2m24-8c5-4 7 2 4 6l-4 2'), cranio: P('M8 17C7 8 12 3 20 3c9 0 14 6 13 15l-1 9c-1 5-7 10-12 10S9 32 8 27Z'),
    cabelo: P('M7.7 17.4C6.6 7.6 12 3 20 3c9 0 14.4 6 13.1 15.2-1.4-3.4-3.6-6.6-6-8.4-3.4 2.3-9.4 2.7-13 .4-1.7 3-3.9 5.3-6.4 7.2Z'), topete: P('M19.4 3.6c-1.4-2.4-.4-4.8 2.6-5.6-.8 1.6-.4 3.4.8 5'),
    nariz: P('m20 21-2 5 3 1'), sorriso: P('m14 30c3 2.6 8 2.6 11-.6'), tremor: P('M14 31c2-2 3 1.4 5 0s3-1.4 5 0'), calmas: P('m10.5 16.5 5.5-1m7.5-.5c2-1 4 0 5.5 1'), aflitas: P('M10 17.200l5.6-3m8.8-.4 5.6 3'),
    xis: P('M11.5 18.500l5 5m0-5-5 5M23.5 17.500l5 5m0-5-5 5'), suor: P('M36 5c2 3 3 4.6 3 6a3 3 0 0 1-6 0c0-1.4 1-3 3-6Z'), curativo: P('M-5.5-3.500l11 7m0-7-11 7'),
  };
  const ricochete = (k) => 1 + 2.7 * (k - 1) ** 3 + 1.7 * (k - 1) ** 2; // past the mark, then back
  function visitante(x, y, { z = 1, giro = 0, puxa = 0, dir = 0 } = {}) {
    const k = RAIO / 17 * z, t = impacto === null ? 99 : agora - impacto;
    const medo = golpe ? agora - golpe.t0 < T_BATE : desde !== null || (!!refeicao && agora - refeicao.t0 < COME.suga);
    g.save(); g.setTransform(k, 0, 0, k, x, y);
    if (puxa) { g.rotate(dir); g.scale(1 + puxa, 1 - puxa * .45); g.rotate(-dir); } // stretched along its flight into his mouth
    g.rotate(giro);
    if (t < .7) { // squashed along the blow, then springing back
      const e = t / .7, a = e < .14 ? mix(1, .5, e / .14) : e < .36 ? .5 : e < .7 ? mix(.5, 1.22, (e - .36) / .34) : e < .87 ? mix(1.22, .93, (e - .7) / .17) : mix(.93, 1, (e - .87) / .13);
      g.rotate(tombo); g.scale(a, Math.min(1.45, 1 / Math.sqrt(a))); g.rotate(-tombo);
    }
    g.translate(-20, -20);
    if (galos) { // a bump under the hair, bigger each time; the third gets a plaster
      const r = (3.4 + Math.min(galos, 3) * 1.4) * (t < 2 ? Math.max(galos > 1 ? .7 : 0, ricochete(clamp((t - .08) / .3, 0, 1))) : 1);
      if (r > .5) {
        const galo = new Path2D(); galo.ellipse(24, 4 - r * .6, r * 1.05, r, -.2, 0, TAU);
        tinge(galo, LINGUA, 2);
        if (galos >= 3) { g.save(); g.translate(24, 3 - r * .6); g.scale(.7, .7); risca(V.curativo, 2.4, BRANCO); g.restore(); }
      }
    }
    tinge(V.orelhas, '#ffe3bf', 2.2); tinge(V.cranio, '#ffe3bf', 2.2);
    g.fillStyle = '#e8a864'; g.fillRect(9.5, 25, 4, 2.5); g.fillRect(27, 24.5, 4, 2.5);
    tinge(V.cabelo, '#83452f', 2); risca(V.topete, 2.2); risca(V.nariz, 1.5, '#935058');
    if (t < 1.7) { risca(V.xis, 2.2); g.fillStyle = BOCA; g.beginPath(); g.ellipse(20, 31, 2.6, 3, 0, 0, TAU); g.fill(); } else {
      risca(medo ? V.aflitas : V.calmas, 1.8);
      g.fillStyle = TINTA; for (const [ex, ey] of [[13.8, 21.5], [26, 20.5]]) { const r = medo ? 2.7 : 1.9; g.beginPath(); g.ellipse(ex, ey, r, r * 1.2, 0, 0, TAU); g.fill(); }
      if (medo) { g.fillStyle = BRANCO; g.fillRect(13.8, 19.3, 1.6, 1.6); g.fillRect(26, 18.3, 1.6, 1.6); }
      risca(medo ? V.tremor : V.sorriso, 1.8);
      if (medo) { g.translate(0, (agora * 1.4) % 1 * 4); tinge(V.suor, '#8fa0f0', 1.4); g.translate(0, -((agora * 1.4) % 1) * 4); }
    }
    if (t < 2.3) for (let i = 0; i < 3; i++) { // dizzy stars
      const a = t * 5.2 + i * TAU / 3, r = 4.5 * clamp(1 - (t - 1.6) / .7, 0, 1) * (Math.sin(a) > 0 ? 1.1 : .8), sx = 20 + Math.cos(a) * 21, sy = Math.sin(a) * 6, q = new Path2D();
      for (let j = 0; j < 8; j++) q.lineTo(sx + Math.cos(j * TAU / 8) * (j % 2 ? r * .4 : r), sy + Math.sin(j * TAU / 8) * (j % 2 ? r * .4 : r));
      q.closePath(); tinge(q, OURO, 1.2);
    }
    g.restore();
  }
  // The head as the cursor: wherever he can see it. Over the form and the buttons, the normal one.
  function cursor() {
    const t = refeicao ? agora - refeicao.t0 : 99, c = !still && ligado && !isca && cabecinha(), some = refeicao && t < COME.volta;
    document.documentElement.classList.toggle('com-cabeca', !!c);
    mini.hidden = !c || some;
    if (mini.hidden) return;
    g = rosto;
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, mini.width, mini.height);
    visitante(mini.width / 2, mini.width / 2, { z: refeicao ? Math.max(.05, ricochete(clamp((t - COME.volta) / .3, 0, 1))) : 1 }); // after a meal, a new one pops up
    pixela(mtx);
    g = gigante;
  }
  function bracoDaClava() {
    const { E, M } = cadeia(corpo), lado = Math.sin(corpo.a2 - corpo.a1) < 0 ? -1 : 1, ux = Math.cos(corpo.a1), uy = Math.sin(corpo.a1), vx = Math.cos(corpo.a2), vy = Math.sin(corpo.a2);
    g.save(); g.translate(...M); g.rotate(corpo.a3); // the club first: the fist closes over it
    tinge(PUNHO, MADEIRA, 3); tinge(HASTE, MADEIRA, 3); sombra(HASTE, 7); tinge(CABECA, MADEIRA); sombra(CABECA, 14);
    risca(P('M150 -11c4-3 8-1 8 3M126 9c3-2 6 0 6 3M118 -15c8-5 18-7 28-5'), 2.2, '#66403c'); tinge(ANEL, OURO, 2.4);
    g.restore();
    const braco = new Path2D();
    capsula(braco, ...S0, 27, ...E, 22); capsula(braco, ...E, 24, ...M, 18);
    const bx = S0[0] + ux * 30 - uy * 8 * lado, by = S0[1] + uy * 30 + ux * 8 * lado; // the bicep swells where the forearm folds
    braco.moveTo(bx + 27, by); braco.ellipse(bx, by, 27, 21, corpo.a1, 0, TAU);
    une(braco, PELE); sombra(braco, 11);
    g.save(); g.translate(M[0] - vx * 25, M[1] - vy * 25); g.rotate(corpo.a2); tinge(P('M-7-21h14v42h-14Z'), COURO, 2.8); g.restore();
    g.save(); g.translate(...M); g.rotate(corpo.a3); // four fingers across the shaft, the thumb locking them
    g.scale(!golpe && estado === 'calmo' && Math.sin(corpo.a3) > .25 ? -1 : 1, Math.sin(corpo.a2 - corpo.a3 + Math.PI) < 0 ? 1 : -1);
    const mao = new Path2D();
    mao.roundRect(-20, -20, 41, 34, 12);
    for (const x of [-13.5, -4.5, 4.5, 13.5]) { mao.moveTo(x + 5.8, 13); mao.ellipse(x, 13, 5.8, 8.4, 0, 0, TAU); }
    une(mao, PELE, 3); sombra(mao, 7); risca(P('M-9 7v13M0 8v14M9 7v13'), 2);
    tinge(capsula(new Path2D(), -4, -11, 8, 16, 3, 6.6), PELE, 2.6);
    g.restore();
  }
  function cabeca() {
    const a = refeicao ? agora - refeicao.t0 : 99, amassa = a >= COME.suga ? .05 * (1 - suave((a - COME.suga) / .14)) : 0;
    g.save();
    g.translate(...PESCOCO); g.rotate(corpo.tilt - .07 * Math.sin(Math.PI * clamp((a - COME.engole) / .26, 0, 1))); g.scale(1, 1 - amassa); g.translate(-PESCOCO[0], -PESCOCO[1]);
    tinge(G.ears, PELE); sombreia(G.earsHatch);
    tinge(G.face, PELE); sombreia(G.faceHatch);
    g.fillStyle = 'rgba(224, 86, 111, .5)'; for (const x of [222, 293]) { g.beginPath(); g.ellipse(x, 207, 9, 6, 0, 0, TAU); g.fill(); }
    tinge(G.hair, CABELO); risca(G.hairLight, 2.2, '#5e3a68');
    olho(); sobrancelha();
    tinge(G.nose, PELE, 2.4); boca();
    g.restore();
  }
  function olho() {
    if (f.happy > .5) { risca(P('M218 182C228 160 282 158 292 180'), 5); return; } // shut with joy
    g.fillStyle = BRANCO; g.fill(G.eye);
    g.save(); g.clip(G.eye);
    const ix = 253 + f.x * 11, iy = 174 + f.y * 6, elipse = (rx, ry, cor, x = ix, y = iy) => { g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, TAU); g.fillStyle = cor; g.fill(); };
    g.fillStyle = '#cbb9d8'; g.fillRect(200, 140, 110, 13);
    elipse(18.5, 22, TINTA); elipse(16, 19.5, LAPIS); elipse(12, 13, '#8fa0f0', ix, iy + 5); elipse(8 * f.pupil, 11.5 * f.pupil, TINTA); elipse(4, 5, BRANCO, ix - 6, iy - 7); // mirrored, so his glint is on the lit side
    const abre = clamp(f.open * (1 - f.blink), 0, 1.2), palpebra = mix(188, 136, clamp(abre, 0, 1)) - Math.max(0, abre - 1) * 20;
    tinge(P(`M196 120H314V${palpebra}Q255 ${palpebra + 22} 196 ${palpebra}Z`), PELE, 3.2);
    if (f.squint > .02) { const y = mix(206, 182, f.squint); tinge(P(`M196 220H314V${y}Q255 ${y - 16} 196 ${y}Z`), PELE, 2.4); }
    g.restore();
    risca(G.eye, 3.2);
  }
  function sobrancelha() { // it dips in the middle when he frowns, and arches when he is pleased
    const y = 149 - f.lift, l = y + 2 - f.frown * 7, r = y - f.frown * 7, m = y - 26 + f.frown * 26, t = 10 + Math.abs(f.frown) * 2;
    tinge(P(`M208 ${l}Q251 ${m - t} 294 ${r}Q297 ${r + 7} 290 ${r + 7}Q251 ${m + t * .7} 214 ${l + 8}Q204 ${l + 6} 208 ${l}Z`), CABELO, 1.6);
  }
  function boca() {
    const j = Math.max(0, f.jaw), c = f.curve, sm = f.smug, L = [219, 223 - c * .9 + sm * 4], R = [289, 219 - c * .9 - sm * 7];
    const baixo = `${R[0]} ${R[1]}C283 ${237 + j} 246 ${245 + j * 1.15} ${L[0] + 5} ${L[1] + 8}`;
    const p = P(`M${L[0]} ${L[1]}C238 ${233 + f.jaw * .25 - c * .3} 266 ${234 + f.jaw * .25 - c * .3 - sm * 3} ${baixo}Z`), qx = suave((j - 8) / 12);
    g.save(); g.translate(queixo, 0);
    if (qx > 0) { g.save(); g.globalAlpha = qx; const lo = P(`M${baixo}`); risca(lo, 16, PELE); g.translate(0, 8); risca(lo, 3.4); g.restore(); } // wide open, the chin drops with the jaw
    g.fillStyle = BOCA; g.fill(p);
    g.save(); g.clip(p);
    if (j > 6) { g.fillStyle = LINGUA; g.beginPath(); g.ellipse(254, 243 + j, 21, 11, 0, 0, TAU); g.fill(); }
    const h = refeicao && voo(agora - refeicao.t0);
    if (h?.dentro) visitante(h.x, h.y, h);
    if (f.grit > .3) { g.fillStyle = BRANCO; g.fill(P('M215 222C238 233 266 234 293 218V232C266 244 238 243 215 232Z')); risca(P('M232 228v9m11-6v10m12-10v10m12-10v9m11-12v8'), 1.8); }
    g.restore();
    risca(p, 2.4);
    const lambe = refeicao ? clamp((agora - refeicao.t0 - COME.gostou - .1) / .7, 0, 1) : fome ? clamp((agora % 2.2) / .75, 0, 1) : 0;
    if (lambe > 0 && lambe < 1) { // he licks his lips, left to right
      const sai = suave(lambe / .22) * (1 - suave((lambe - .78) / .22)), x = mix(233, 275, suave((lambe - .12) / .76)), y = mix(L[1], R[1], (x - 219) / 70) + 8;
      const ling = P(`M${mix(254, x, .5)} ${y + 6}L${x} ${y + 6 - 14 * sai}`);
      risca(ling, 21 * sai); risca(ling, 15 * sai, LINGUA);
    }
    g.translate(0, j * .85); tinge(G.tuskL, BRANCO, 2.4); g.translate(0, -sm * 5); tinge(G.tuskR, BRANCO, 2.4);
    g.restore();
  }
  function rastro() { // the club's sweep: a pale crescent where it just was
    const a = golpe?.pose ? agora - golpe.t0 : 0;
    if (a < T_DESCE || a > T_BATE + .07) return;
    const pts = Array.from({ length: 8 }, (_, i) => { const p = bracoEm(golpe, Math.max(T_DESCE, Math.min(a, T_BATE) - i * .013)); return [cadeia(p).T, p.a3]; });
    const p = new Path2D();
    pts.forEach(([t, r]) => p.lineTo(t[0] + Math.cos(r) * 32, t[1] + Math.sin(r) * 32));
    pts.reverse().forEach(([t, r], i) => p.lineTo(t[0] - Math.cos(r) * (26 - (7 - i) * 6), t[1] - Math.sin(r) * (26 - (7 - i) * 6)));
    g.fillStyle = '#ffe3bf'; g.fill(p);
  }
  let estrela = null; // { x, y, t0 }: the burst where the blow landed
  function estouro() {
    const a = estrela ? agora - estrela.t0 : 9;
    if (a > .34) return;
    const estr = (R, cor) => { g.beginPath(); for (let i = 0; i < 20; i++) { const r = i % 2 ? R * .5 : R * (.85 + hash(i, estrela.t0) * .35), q = i / 20 * TAU; g.lineTo(estrela.x + Math.cos(q) * r, estrela.y + Math.sin(q) * r); } g.closePath(); g.fillStyle = cor; g.fill(); };
    const R = 22 * estica(a / .1);
    estr(R + 2, TINTA); estr(R, OURO); estr(R * .6, BRANCO);
  }

  // ---- Motion.
  const entre = (a, b, k) => ({ a1: mix(a.a1, b.a1, k), a2: mix(a.a2, b.a2, k), a3: mix(a.a3, b.a3, k) });
  function bracoEm(q, t) { // the arm during a blow, as a function of its age: the shoulder leads and the wrist snaps last
    if (t < T_ARMA) return entre(q.de, ARMADO, estica(t / T_ARMA));
    if (t < T_DESCE) return entre(ARMADO, TENSO, (t - T_ARMA) / (T_DESCE - T_ARMA));
    const alvo = q.pose;
    if (t < T_BATE) { const k = (t - T_DESCE) / (T_BATE - T_DESCE); return { a1: mix(TENSO.a1, alvo.a1, k ** 1.6), a2: mix(TENSO.a2, alvo.a2, k ** 2.1), a3: mix(TENSO.a3, alvo.a3, k ** 3) }; }
    if (t < T_SEGURA) { const k = (t - T_BATE - .07) / .2, b = k > 0 && k < 1 ? Math.sin(k * Math.PI) * (1 - k) : 0; return { a1: alvo.a1 - b * .05, a2: alvo.a2 - b * .12, a3: alvo.a3 - b * .28 }; }
    return entre(alvo, q.para, suave((t - T_SEGURA) / (T_FIM - T_SEGURA)));
  }
  function corpoEm(q, t) {
    if (t < T_DESCE) { const k = solta(t / T_ARMA); return { lean: mix(q.lean, -.075, k), tilt: mix(q.tilt, -.1, k), bracoE: mix(q.bracoE, .38, k) }; }
    if (t < T_BATE) { const k = ((t - T_DESCE) / (T_BATE - T_DESCE)) ** 2; return { lean: mix(-.075, .06, k), tilt: mix(-.1, .08, k), bracoE: mix(.38, .1, k) }; }
    const k = suave((t - T_BATE - .3) / (T_FIM - T_BATE - .3));
    return { lean: mix(.06, 0, k), tilt: mix(.08, 0, k), bracoE: mix(.1, 0, k) };
  }
  function fala(texto, dura = 1.2) {
    balao.textContent = texto; balao.hidden = false; falaAte = agora + dura;
    const [x, y] = naTela(330, 118);
    balao.style.translate = `calc(${Math.round(x * S)}px - 100%) calc(${Math.round(y * S)}px - 100%)`;
  }
  const avisa = (t) => { if (dica.textContent !== t) dica.textContent = t; };
  const emPaz = () => (galos >= 3 ? 'Três galos. Que tal o formulário?' : 'Cuidado. Ele leva o espaço pessoal a sério.');
  function humor(m) {
    if (m === estado) return;
    estado = m;
    avisa(m === 'calmo' ? 'Trégua. A sua ideia está em boas mãos.' : m === 'festa' ? 'Ele gostou da ideia.' : emPaz());
    if (m === 'festa') fala('Boa!', 2.4);
    if (still && ligado) { passo(1); desenha(); }
  }
  const cabecinha = () => (isca ? [isca.x, isca.y] : ponteiro.dentro && ponteiro.livre && estado === 'atento' ? [ponteiro.x, ponteiro.y] : null); // where the little head is
  function bater(alvo) {
    if (alvo) isca = { x: alvo[0], y: alvo[1], ate: agora + T_FIM + 1.4 };
    golpe = { t0: agora, de: { a1: corpo.a1, a2: corpo.a2, a3: corpo.a3 }, lean: corpo.lean, tilt: corpo.tilt, bracoE: corpo.bracoE, para: REPOUSO, pose: null, pegou: null };
    fala('Ei!', .6); avisa('Ei… cuidado com a cabeça.');
  }
  function trava() { // the blow is aimed only now, so a quick head can still get away
    const h = cabecinha() ?? naTela(...ISCA), a = mira(...local(...h));
    const dx = a.x - CINTURA[0], dy = a.y - CINTURA[1], c = Math.cos(-.06), s = Math.sin(-.06);
    golpe.alvo = h; golpe.n = a.n;
    golpe.pose = resolve(CINTURA[0] + dx * c - dy * s, CINTURA[1] + dx * s + dy * c + corpo.bob);
    golpe.para = isca ? REPOUSO : PRONTO;
    Som.toca('clava', { rate: 2 }); // the club comes down
  }
  function acerta() {
    const h = cabecinha(), [x, y] = golpe.alvo;
    golpe.pegou = !!isca || !!(h && Math.hypot(h[0] - x, h[1] - y) < RAIO * 1.35);
    ultimo = { fim: golpe.t0 + T_FIM, x, y, pegou: golpe.pegou };
    if (!golpe.pegou) { avisa('Por pouco. Ele precisa treinar a mira.'); return; }
    Som.pof();
    galos++; impacto = agora; tombo = Math.atan2(golpe.n[1], -golpe.n[0]); estrela = { x, y: y - RAIO, t0: agora };
    avisa(galos >= 3 ? emPaz() : 'Nada que uma boa ideia não resolva.');
    const p = document.createElement('b');
    p.className = 'pof'; p.textContent = 'POF!'; p.ariaHidden = 'true';
    p.style.left = `${Math.max(100, x * S)}px`; p.style.bottom = `${(H - y + 14) * S}px`;
    p.addEventListener('animationend', (e) => { if (e.animationName === 'some') p.remove(); });
    figura.append(p);
  }
  // The head's flight into his mouth: it lifts, dives and shrinks; past the lips it is drawn inside them.
  function voo(t) {
    const q = clamp((t - .06) / (COME.suga - .06), 0, 1);
    if (q >= 1) return null;
    const p = Math.min(1, q / .65), k = suave(p), [x, y] = naTela(254, 238 + f.jaw * .5), [x0, y0] = refeicao.de;
    return {
      x: mix(x0, x, k), y: mix(y0, y, k) - Math.sin(p * Math.PI) * 14 * u, z: q < .65 ? mix(1, .6, k) : mix(.6, .2, (q - .65) / .35), dentro: q >= .65,
      giro: (x < x0 ? -1.1 : 1.1) * k, puxa: .35 * Math.sin(p * Math.PI), dir: Math.atan2(y - y0, x - x0),
    };
  }

  function passo(dt) {
    const k = 1 - Math.exp(-dt * 9), kf = 1 - Math.exp(-dt * 14);
    if (isca && agora > isca.ate && !golpe) isca = null;
    if (!balao.hidden && agora > falaAte) balao.hidden = true;
    const h = cabecinha(), l = h && local(...h), perigo = !refeicao && !!l && alcanca(...l) && !still;

    // Near his mouth the head makes him hungry; in it, he eats it. Then a new one pops up.
    if (refeicao && agora - refeicao.t0 > COME.fim) refeicao = null;
    const [mx, my] = naTela(254, 232 - corpo.bob), dBoca = h && !isca ? Math.hypot(h[0] - mx, h[1] - my) : 1e9, bocado = 40 * u + RAIO * .4;
    const pode = !refeicao && !golpe && estado === 'atento' && !still;
    fome = pode && dBoca < bocado * 2.6;
    if (refeicao && !refeicao.glup && agora - refeicao.t0 >= COME.engole) { refeicao.glup = true; fala('Glup.', .7); Som.toca('bolha', { rate: .45 }); }
    if (pode && dBoca < bocado) { refeicao = { t0: agora, de: h }; desde = null; Som.toca('bolha', { rate: .7 }); fala('Nham!', 1.1); avisa('Nham. Ele estava com fome.'); }

    // Does it swing?
    if (pode && h && !isca && !refeicao && perigo) {
      if (desde === null) { desde = agora; if (agora - hm > 5 && agora - ultimo.fim > 1.5) { fala('Hm?', .9); hm = agora; } }
      if (agora - desde > .36 && agora - ultimo.fim > .35 && Math.hypot(h[0] - ultimo.x, h[1] - ultimo.y) > 10) bater();
    } else if (!golpe) desde = null;
    if (golpe) {
      const t = agora - golpe.t0;
      if (!golpe.pose && t >= T_DESCE) trava();
      if (golpe.pegou === null && t >= T_BATE) acerta();
      if (t >= T_FIM) { Object.assign(corpo, golpe.para); golpe = null; desde = null; }
      else Object.assign(corpo, bracoEm(golpe, t), corpoEm(golpe, t));
    }
    if (!golpe) {
      const p = estado === 'calmo' ? CALMO : estado === 'festa' ? FESTA : perigo ? PRONTO : REPOUSO;
      Object.assign(corpo, entre(corpo, p, k));
      if (perigo && estado === 'atento') corpo.a3 += Math.sin(agora * 9) * .02; // the club twitches, ready
      corpo.lean = mix(corpo.lean, estado === 'festa' ? -.03 : perigo ? .02 : 0, k);
      corpo.tilt = mix(corpo.tilt, estado === 'calmo' ? .07 : estado === 'festa' ? -.06 : 0, k);
      corpo.bracoE = mix(corpo.bracoE, estado === 'festa' ? 2.35 + Math.sin(agora * 9) * .2 : 0, k * .9);
    }
    corpo.bob = Math.sin(agora * 1.9) * 2 + (estado === 'festa' && !golpe ? Math.abs(Math.sin(agora * 4.5)) * 6 : 0);

    // His face, and where he looks.
    let quer = estado;
    if (golpe) { const t = agora - golpe.t0; quer = t < T_DESCE ? 'arma' : t < T_BATE + .12 || golpe.pegou === null ? 'bate' : golpe.pegou ? 'satisfeito' : 'errou'; }
    else if (refeicao) { const t = agora - refeicao.t0; quer = t < COME.suga ? 'abre' : t < COME.mastiga ? 'morde' : t < COME.engole ? 'mastiga' : t < COME.gostou ? 'engole' : 'gostou'; }
    else if (agora - ultimo.fim < 1.3 && estado === 'atento') quer = ultimo.pegou ? 'satisfeito' : 'errou';
    else if (perigo) quer = 'vigia';
    else if (fome) quer = 'fome';
    for (const c in CARAS[quer]) f[c] = c === 'happy' || c === 'grit' ? CARAS[quer][c] : mix(f[c], CARAS[quer][c], kf);
    queixo = 0;
    if (quer === 'abre') f.jaw = 34 * solta((agora - refeicao.t0) / .16);
    if (quer === 'morde') f.jaw = 0;
    if (quer === 'mastiga') { const w = Math.sin((agora - refeicao.t0) * 8); f.jaw = 9 * Math.abs(w); queixo = 4 * w; }
    if (agora > pisca) pisca = agora + 2.4 + hash(agora, 3) * 3.6;
    f.blink = pisca - agora < .16 && quer !== 'arma' ? 1 : 0;
    let olha = olhar;
    if (golpe?.alvo || h) { const [x, y] = local(...(golpe?.alvo || h)); olha = [x - OLHO[0], y - OLHO[1]]; }
    else if (estado === 'calmo') olha = [leitura[0] * 200, leitura[1] * 200];
    else if (estado === 'festa') olha = [30, 40];
    else if (agora > olharAte) { olharAte = agora + 1.4 + hash(agora, 5) * 2.4; olhar = [(hash(agora, 7) - .3) * 300, (hash(agora, 9) - .45) * 140]; }
    const m = Math.hypot(...olha) + 90;
    f.x = mix(f.x, clamp(olha[0] / m * 1.25, -1, 1), kf); f.y = mix(f.y, clamp(olha[1] / m * 1.25, -1, 1), kf);
  }

  // ---- Running only while the dialog is open.
  let antes = 0;
  function anda(now) {
    if (!ligado) return;
    requestAnimationFrame(anda);
    if (now - antes < 38) return; // about 25 frames a second: enough for the club, and still pixel art
    const dt = Math.min(.1, (now - antes) / 1000);
    antes = now; agora = now / 1000;
    passo(dt); desenha();
  }
  dialogo.addEventListener('entrou', () => {
    ligado = true; antes = performance.now(); agora = antes / 1000;
    galos = 0; estado = 'atento'; golpe = refeicao = isca = impacto = estrela = null; ponteiro.dentro = false; hm = agora; olharAte = 0;
    avisa(emPaz());
    mede(); passo(still ? 1 : 0); desenha();
    if (!still) requestAnimationFrame(anda);
  });
  dialogo.addEventListener('close', () => { ligado = false; balao.hidden = true; cursor(); figura.querySelectorAll('.pof').forEach((p) => p.remove()); });
  new ResizeObserver(() => { if (ligado) { mede(); desenha(); } }).observe(figura);

  const SEGURO = 'form, a, button, input, textarea, label';
  const onde = (e) => { const r = canvas.getBoundingClientRect(); return [(e.clientX - r.left) / S, (e.clientY - r.top) / S]; };
  dialogo.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch' || !ligado) return;
    const [x, y] = onde(e);
    mini.style.transform = `translate(${e.clientX}px, ${e.clientY}px) translate(-50%, -50%)`;
    Object.assign(ponteiro, { x, y, dentro: true, livre: !e.target.closest(SEGURO) && !form.contains(document.activeElement) });
  }, { passive: true });
  dialogo.addEventListener('pointerleave', () => { ponteiro.dentro = false; });
  figura.addEventListener('pointerdown', (e) => {
    if (e.target.closest(SEGURO) || still || golpe || refeicao) return;
    if (e.pointerType !== 'touch') { const h = cabecinha(); if (h && alcanca(...local(...h))) bater(); return; }
    // A tap puts a head there, or as near as he can reach.
    let [lx, ly] = local(...onde(e));
    if (!alcanca(lx, ly)) [lx, ly] = ISCA;
    humor('atento');
    bater(naTela(lx, ly));
  });
  form.addEventListener('focusin', () => humor('calmo'));
  form.addEventListener('pointerenter', () => { if (!golpe && !refeicao) humor('calmo'); });
  const larga = () => { if (estado === 'calmo' && !form.contains(document.activeElement) && !form.matches(':hover')) humor('atento'); };
  form.addEventListener('focusout', () => setTimeout(larga));
  form.addEventListener('pointerleave', () => setTimeout(larga));
  form.addEventListener('input', (e) => { // he reads along
    Som.tecla();
    const r = e.target.getBoundingClientRect(), c = canvas.getBoundingClientRect();
    const [lx, ly] = local((r.left + Math.min(r.width, 14 + e.target.value.length * 8) - c.left) / S, (r.top + r.height / 2 - c.top) / S);
    const x = lx - OLHO[0], y = ly - OLHO[1], m = Math.hypot(x, y) + 1;
    leitura = [x / m, y / m];
  });
})();
