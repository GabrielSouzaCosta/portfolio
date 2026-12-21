// The window under the studio's system: a small living scene of each world, where the visitor's guava uses the product.
// Cindra: it tells Ember what is on its mind and each friend gets their part. Mangue: it walks a story that forks.
// Commission Match: it strolls a gallery where every price follows the budget and the country. ???: a storm, and a light.
// window.Previas = { mostra(world) }. Each scene paints a still backdrop once (fundo) and what moves on every tick (vida).
(() => {
  'use strict';
  const { clamp, fract, bayer, hex, hash } = Tinta;
  const P = 2, TICK = 80; // CSS px per pixel; ms per frame
  const RAMPS = Object.fromEntries(Object.entries(PixelPlanets.RAMPS).map(([k, v]) => [k, v.map(hex)]));
  const caixa = document.querySelector('.previa'), canvas = caixa.querySelector('canvas'), ctx = canvas.getContext('2d');
  const balao = caixa.querySelector('.balao');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const suave = (k) => { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); };

  let W = 0, H = 0, img, buf, tela, folha = null; // tela: the buffer being drawn on; folha: the sprite sheet's pixels
  const put = (x, y, c) => { x |= 0; y |= 0; if (x >= 0 && y >= 0 && x < W && y < H) tela[y * W + x] = c; };
  const ret = (x, y, w, h, c) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c); };
  const tom = (rampa, v, x, y) => Tinta.ramp(RAMPS[rampa], v, bayer(x & 3, y & 3));
  const desenho = (x, y, linhas, cores) => linhas.forEach((l, j) => [...l].forEach((ch, i) => { if (cores[ch]) put(x + i, y + j, cores[ch]); }));
  // From the sheet (assets/images/previas.webp): z enlarges, vira mirrors, cor recolours each pixel.
  function sprite(sx, sy, w, h, x, y, { z = 1, vira = false, cor } = {}) {
    if (!folha) return;
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h * z; j++) for (let i = 0; i < w * z; i++) {
      const u = Math.floor(i / z), c = folha.px[(sy + Math.floor(j / z)) * folha.w + sx + (vira ? w - 1 - u : u)];
      if (c >>> 24) put(x + i, y + j, cor ? cor(c, x + i, y + j) : c);
    }
  }
  const ELENCO = { ember: 0, thistle: 16, kernel: 32, fern: 48, pip: 64 };
  const amigo = (nome, x, pe, o = {}) => sprite(ELENCO[nome], 0, 16, 16, x - 8 * (o.z || 1), pe - 16 * (o.z || 1), o);
  // The visitor's guava, its feet at `pe`; it bobs as it walks. Its fist leads, so to face right it is mirrored.
  const goiaba = (x, pe, t, { anda = false, direita = true, fala = false } = {}) =>
    sprite(80 + (fala && fract(t * 3) < .5 ? 32 : fract(t * (anda ? 3 : 1)) < .5 ? 16 : 0), 0, 16, 16, x - 8, pe - 16 - (anda && fract(t * 3) < .5 ? 1 : 0), { vira: direita });
  function brilho(x, y, r, rampa, forca) { // a dithered glow
    for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) {
      const d = Math.hypot(i, j) / r, px = Math.round(x) + i, py = Math.round(y) + j;
      if (d < 1 && (1 - d) * forca > bayer(px & 3, py & 3)) put(px, py, RAMPS[rampa][Math.min(7, Math.floor((1 - d) * 4) + 2)]);
    }
  }
  function faisca(x, y, rampa) { put(x, y, RAMPS[rampa][7]); for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) put(x + i, y + j, RAMPS[rampa][5]); }
  function ceu(cores, ate) {
    const c = cores.map(hex);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const v = Math.min(1, y / ate) * (c.length - 1), i = Math.floor(v);
      put(x, y, c[Math.min(c.length - 1, v - i > bayer(x & 3, y & 3) ? i + 1 : i)]);
    }
  }
  const estrelas = (n, ate) => { for (let k = 0; k < n; k++) put(hash(k, 3) * W, hash(k, 5) * ate, RAMPS.VIOLET[hash(k, 7) < .3 ? 7 : 5]); };
  // Each scene stands on its planet: the ground curves away at both ends.
  const chao = (x) => Math.round(H - 11 + ((x - W / 2) / W) ** 2 * 18);
  // 3x5 digits for the price tags.
  const DIGITOS = { 0: '75557', 1: '26227', 2: '71747', 3: '71717', 4: '55711', 5: '74717', 6: '74757', 7: '71122', 8: '75757', 9: '75717', R: '65655', $: '36736', '¥': '55272', '€': '34743' };
  function numero(txt, x, y, cor) { for (const ch of txt) { [...DIGITOS[ch]].forEach((n, j) => { for (let i = 0; i < 3; i++) if (n >> (2 - i) & 1) put(x + i, y + j, cor); }); x += 4; } }

  // ---- Cindra: the valley at dusk. The guava talks, Ember listens, and each thing hops to the friend who keeps it.
  const PEDIDOS = [['thistle', 'dentista quinta às 3'], ['kernel', 'acabou o leite de aveia'], ['fern', 'o aluguel vence dia 5'], ['pip', 'ligar pra mãe']];
  const CADA = 2.3, DIGITA = 1.15, VOO = .75; // seconds: from one thing to the next, to say it, to fly
  const casa = (k) => W * (.45 + k * .152);
  const cindra = {
    dura: PEDIDOS.length * CADA + 2.6, pose: PEDIDOS.length * CADA + 1,
    fundo() {
      ceu(['#1a0a1c', '#2a0f2e', '#4a1640', '#7a2450', '#b8443c', '#f08a3a', '#ffc66a'], H - 8);
      estrelas(W / 9, H * .4);
      for (let x = 0; x < W; x++) {
        const serra = H - 27 - 7 * Math.sin(x / 23 + 1) - 4 * Math.sin(x / 9);
        for (let y = Math.max(0, serra | 0); y < H; y++) put(x, y, tom('CIN_LAND', .26 - (y - serra) / 90, x, y));
      }
      for (let k = 0; k < 4; k++) { // the corners each friend keeps: round doors in the hill
        const x = Math.round(casa(k)), pe = chao(x), r = Math.min(13, W * .068) | 0;
        for (let j = -34; j <= 0; j++) for (let i = -r - 3; i <= r + 3; i++) {
          const topo = j + 34 - (r + 3), d = topo < 0 ? Math.hypot(i, topo) : Math.abs(i);
          if (d > r + 3) continue;
          put(x + i, pe + j, d > r + 1 ? tom('CIN_LAND', .72 - (i + r) / 90, x + i, pe + j) : d > r ? RAMPS.CIN_LAND[0] : tom('EMBER', .12 + .34 * (1 - Math.hypot(i, j + 14) / 28), x + i, pe + j));
        }
        ret(x - 1, pe - 37, 3, 2, RAMPS.EMBER[5]);
      }
      for (let x = 0; x < W; x++) for (let y = chao(x); y < H; y++) put(x, y, y === chao(x) ? RAMPS.CIN_LAND[5] : tom('CIN_LAND', .5 - (y - chao(x)) / 24, x, y));
      for (let x = 2; x < W; x += 5) if (hash(x, 4) < .5) put(x, chao(x) - 1, RAMPS.CIN_LAND[4]);
    },
    vida(t) {
      const ex = W * .235, pe = chao(ex);
      brilho(ex, pe - 14, 26 + (fract(t * 2.5) < .5 ? 1 : 0), 'EMBER', .42);
      ret(ex - 9, pe - 1, 18, 2, RAMPS.CIN_LAND[1]); ret(ex - 6, pe - 2, 12, 1, RAMPS.CIN_LAND[3]);
      const falando = PEDIDOS.some((_, k) => t > k * CADA && t < k * CADA + DIGITA);
      goiaba(W * .085, chao(W * .085), t, { fala: falando });
      amigo('ember', ex, pe - 2 - (fract(t * 1.6) < .5 ? 1 : 0), { z: 2 });
      for (let k = 0; k < 4; k++) put(ex - 12 + hash(k, 9) * 24, pe - 20 - fract(t * .5 + k / 4) * 26, RAMPS.EMBER[5 + k % 2]);
      PEDIDOS.forEach(([quem], k) => {
        const x = Math.round(casa(k)), y = chao(x), q = t - k * CADA - DIGITA, chegou = q > VOO;
        const pulo = chegou && q < VOO + .5 ? Math.round(Math.abs(Math.sin((q - VOO) * 6.3)) * 5) : 0;
        objetos[quem](x, y - 31, chegou, q - VOO);
        amigo(quem, x, y - pulo);
        if (q > 0 && !chegou) { // the thing said, on its way
          const f = suave(q / VOO), vx = ex + (x - ex) * f, vy = pe - 30 + (y - 24 - pe + 30) * f - Math.sin(f * Math.PI) * 18;
          for (let r = 1; r < 5; r++) { const g = Math.max(0, f - r * .04); put(ex + (x - ex) * g, pe - 30 + (y - 24 - pe + 30) * g - Math.sin(g * Math.PI) * 18, RAMPS.EMBER[6 - r]); }
          faisca(vx, vy, 'EMBER');
        }
        if (chegou && q < VOO + .7) for (let r = 0; r < 5; r++) put(x + Math.cos(r * 1.26) * (q - VOO) * 20, y - 24 + Math.sin(r * 1.26) * (q - VOO) * 20, RAMPS.EMBER[6]);
      });
    },
    fala(t) {
      const k = Math.floor(t / CADA), item = PEDIDOS[k];
      if (!item) return { x: 3, linhas: ['Pronto, guardei tudo.'], quem: 'ember' };
      const s = item[1], n = Math.ceil(s.length * (t - k * CADA) / DIGITA);
      return { x: 3, linhas: [s.slice(0, n)] };
    },
  };
  const objetos = {
    thistle(x, y, feito) { // a calendar, its Thursday circled
      ret(x - 6, y, 13, 11, RAMPS.PAPER[6]); ret(x - 6, y, 13, 3, RAMPS.ROSE[3]);
      for (let j = 0; j < 3; j++) for (let i = 0; i < 5; i++) put(x - 4 + i * 2, y + 4 + j * 2, RAMPS.PAPER[3]);
      if (feito) for (const [i, j] of [[1, 5], [2, 5], [3, 5], [0, 6], [4, 6], [1, 7], [2, 7], [3, 7]]) put(x - 1 + i, y + j, RAMPS.EMBER[2]);
    },
    kernel(x, y, feito) { // the shelf, and the oat milk back on it
      ret(x - 7, y + 10, 15, 1, RAMPS.CIN_LAND[5]); ret(x - 6, y + 5, 3, 5, RAMPS.ROSE[4]); ret(x - 2, y + 7, 3, 3, RAMPS.OCHRE[5]);
      if (feito) { ret(x + 2, y + 2, 5, 8, RAMPS.PAPER[7]); ret(x + 3, y + 1, 3, 1, RAMPS.PAPER[5]); ret(x + 2, y + 5, 5, 2, RAMPS.ULTRA[5]); }
    },
    fern(x, y, feito, q) { // the rent jar
      ret(x - 5, y + 1, 11, 10, RAMPS.WATER[4]); ret(x - 5, y, 11, 1, RAMPS.PAPER[5]);
      const n = feito ? 6 : 3;
      for (let j = 0; j < n; j++) ret(x - 4, y + 10 - j, 9, 1, RAMPS.GOLD[j % 2 ? 4 : 5]);
      if (feito && q < .35) ret(x - 1, y - 6 + q * 20, 3, 2, RAMPS.GOLD[6]);
      ret(x - 4, y + 2, 1, 7, RAMPS.MIST[6]);
    },
    pip(x, y, feito) { // the list, one more ticked
      ret(x - 6, y, 13, 11, RAMPS.CANOPY[4]); ret(x - 6, y, 13, 1, RAMPS.CIN_LAND[5]);
      for (let j = 0; j < 3; j++) {
        ret(x - 1, y + 3 + j * 3, 6, 1, RAMPS.CANOPY[7]);
        if (j < 2 || feito) { put(x - 5, y + 3 + j * 3, RAMPS.GLOW[6]); put(x - 4, y + 4 + j * 3, RAMPS.GLOW[6]); put(x - 3, y + 2 + j * 3, RAMPS.GLOW[6]); } else put(x - 4, y + 3 + j * 3, RAMPS.CANOPY[6]);
      }
    },
  };

  // ---- Mangue: a story grown on mangrove roots. Each time round the guava takes another branch; one leads nowhere.
  const NOS = { mercado: [.1, .7], garfo: [.3, .7], capela: [.58, .4], fogueira: [.6, .72], torre: [.43, 1], fim: [.9, .56] };
  const no = (n) => [Math.round(NOS[n][0] * W), Math.round(17 + NOS[n][1] * (H - 22))];
  const RAIZES = [['mercado', 'garfo'], ['garfo', 'capela'], ['garfo', 'fogueira'], ['garfo', 'torre'], ['capela', 'fim'], ['fogueira', 'fim']];
  const ESCOLHAS = [['Perguntar onde fica a porta', 'capela', 'A chave gira na porta da capela.'], ['Voltar ao acampamento', 'fogueira', '“Você demorou”, diz o Bram.'], ['Usar na torre do sino', 'torre', 'Este caminho ainda não leva a lugar nenhum.']];
  const raiz = (a, b, k) => { const [x0, y0] = no(a), [x1, y1] = no(b), s = suave(k); return [x0 + (x1 - x0) * k, y0 + (y1 - y0) * s]; };
  const mangue = {
    dura: 12.5, pose: 11,
    fundo() {
      ceu(['#050d1a', '#071424', '#0b2236', '#113847', '#1d5660', '#2a6f6e'], H);
      estrelas(W / 10, H * .5);
      for (let x = 0; x < W; x++) { // the far shore, and water that keeps its light
        const alt = 13 + 6 * Math.sin(x / 17) + 3 * Math.sin(x / 5.3);
        for (let y = H - 14 - alt; y < H - 12; y++) put(x, y, tom('CANOPY', .3, x, y | 0));
        for (let y = H - 12; y < H; y++) put(x, y, tom('WATER', .62 - (y - H + 12) / 40, x, y));
      }
      for (const [cx, cy, r] of [[W * .02, 2, 20], [W * .97, 0, 26], [W * .78, -6, 15]]) for (let j = -r; j <= r; j++) for (let i = -r * 1.5; i <= r * 1.5; i++) {
        const x = Math.round(cx + i), y = cy + j; // leaves closing the picture from above
        if (Math.hypot(i / 1.5, j) / r + (hash(x, y + 40) - .5) * .3 < .9) put(x, y, tom('CANOPY', .3 + .3 * (1 - (j + r) / 2 / r) + hash(x, y) * .16, x, y));
      }
      for (const [a, b] of RAIZES) for (let k = 0; k <= 1; k += .3 / Math.abs(no(b)[0] - no(a)[0])) { // the unlit roots
        const [x, y] = raiz(a, b, k);
        put(x, y, RAMPS.CANOPY[6]); put(x, y + 1, RAMPS.CANOPY[4]); put(x, y + 2, RAMPS.CANOPY[1]);
        if (hash(Math.round(x), 8) < .05) for (let j = 3; j < 14; j++) put(x + Math.sin(j) * .6, y + j, RAMPS.CANOPY[2]);
      }
      const B = hex('#0b0913');
      { const [x, y] = no('mercado'); ret(x - 13, y - 19, 1, 19, B); ret(x + 12, y - 19, 1, 19, B); for (let i = -14; i < 14; i++) ret(x + i, y - 23, 1, 5 - (i & 3 ? 0 : 1), RAMPS[(i >> 2) & 1 ? 'ROSE' : 'PAPER'][(i >> 2) & 1 ? 4 : 6]); }
      { const [x, y] = no('capela'); ret(x - 7, y - 12, 15, 12, RAMPS.MARBLE[3]); ret(x + 4, y - 12, 4, 12, RAMPS.MARBLE[2]); for (let j = 0; j < 8; j++) ret(x - j, y - 20 + j, j * 2 + 1, 1, RAMPS.ROSE[j < 7 ? 2 : 1]); ret(x - 2, y - 7, 5, 7, B); ret(x, y - 24, 1, 4, RAMPS.GOLD[5]); ret(x - 1, y - 23, 3, 1, RAMPS.GOLD[5]); }
      { const [x, y] = no('fogueira'); for (let j = 0; j < 12; j++) ret(x + 7 - j * .8, y - 12 + j, j * 1.6 + 1, 1, RAMPS.OCHRE[j % 4 ? 3 : 2]); ret(x + 5, y - 6, 4, 6, B); }
      { const [x, y] = no('torre'); ret(x - 4, y - 21, 10, 21, RAMPS.STORM[4]); ret(x + 2, y - 21, 4, 21, RAMPS.STORM[3]); ret(x - 5, y - 23, 12, 2, RAMPS.STORM[6]); ret(x - 1, y - 6, 4, 6, B); }
      { const [x, y] = no('fim'); ret(x - 9, y - 26, 2, 26, RAMPS.CIN_LAND[3]); ret(x + 8, y - 26, 2, 26, RAMPS.CIN_LAND[3]); ret(x - 11, y - 28, 23, 2, RAMPS.CIN_LAND[4]); }
    },
    vida(t, volta) {
      const [, vai] = ESCOLHAS[volta % 3], sem = vai === 'torre';
      const a1 = clamp((t - .3) / 1.6, 0, 1), a2 = clamp((t - 5) / 2, 0, 1), a3 = sem ? 0 : clamp((t - 8.4) / 1.7, 0, 1);
      for (let x = 0; x < W; x++) if (hash(x, Math.floor(t * 2 + hash(x, 1) * 9)) < .05) ret(x, H - 10 + hash(x, 6) * 9, 3, 1, RAMPS.GLOW[4]);
      for (const [a, b, ate] of [['mercado', 'garfo', a1], ['garfo', vai, a2], [vai, 'fim', a3]]) { // where it has been stays lit
        if (!ate) continue;
        for (let k = 0; k <= ate; k += .3 / Math.abs(no(b)[0] - no(a)[0])) {
          const [x, y] = raiz(a, b, k), pulso = fract(k * 3 - t) < .18;
          put(x, y, sem && b === 'torre' ? RAMPS.ROSE[pulso ? 6 : 4] : RAMPS.GLOW[pulso ? 7 : 5]); put(x, y + 1, sem && b === 'torre' ? RAMPS.ROSE[2] : RAMPS.GLOW[3]);
        }
      }
      const [fx, fy] = no('fogueira');
      brilho(fx - 8, fy - 4, 9, 'EMBER', .5); amigo('ember', fx - 8, fy, {});
      const [sx, sy] = no('fim'), toca = a3 === 1 ? Math.round(Math.sin(t * 9) * 3) : 0; // the bell
      desenho(sx - 4 + toca, sy - 25, ['...gg....', '..gGGg...', '..gGGGg..', '.gGGGGg..', '.gGGGGGg.', 'gggggggg.', '...gg....'], { g: RAMPS.GOLD[3], G: RAMPS.GOLD[5] });
      if (a3 === 1) for (let r = 0; r < 2; r++) { const raio = fract(t * .8 + r / 2) * 26; for (let a = 0; a < 6.28; a += .16) put(sx + Math.cos(a) * raio * 1.3, sy - 21 + Math.sin(a) * raio * .8, RAMPS.GOLD[raio < 14 ? 6 : 4]); }
      const [px, py] = a3 ? raiz(vai, 'fim', a3) : a2 ? raiz('garfo', vai, a2) : raiz('mercado', 'garfo', a1);
      goiaba(px, py + 1, t, { anda: (a1 > 0 && a1 < 1) || (a2 > 0 && a2 < 1) || (a3 > 0 && a3 < 1) });
      for (let k = 0; k < 9; k++) if (Math.sin(t * 1.4 + k * 2.3) > .1) put(W * hash(k, 13) + Math.sin(t * .6 + k) * 6, H * .75 * hash(k, 15) + Math.cos(t * .5 + k) * 4, RAMPS.GLOW[6]);
    },
    fala(t, volta) {
      const k = volta % 3;
      if (t < 1.9) return { x: 3, linhas: ['A Maren te dá uma chave de ferro.'] };
      if (t < 5) return { x: 24, linhas: ESCOLHAS.map((e) => e[0]), escolha: t < 2.7 ? 0 : t < 3.4 ? (k ? 1 : 0) : k };
      if (t < 8.4 || k === 2) return t < 7 ? null : { x: 24, linhas: [ESCOLHAS[k][2]] };
      return t < 10.1 ? null : { x: 40, linhas: [`Final ${k + 1} de 2`] };
    },
  };

  // ---- Commission Match: the gallery. The budget comes down, the country changes, and every tag answers.
  const PRECOS = [31, 38, 26, 30, 22, 44]; // euros, as in the demo (demos.js)
  const PAISES = [['R$', 5.6, 'Até R$ 180, no Brasil'], ['¥', 162, 'Até ¥ 5.200, no Japão'], ['€', 1, 'Até € 32, na Alemanha']];
  const vagas = () => { const n = Math.min(6, Math.floor((W - 8) / 42)), vao = W / n; return { n, x: (k) => Math.round(vao * (k + .5)) }; };
  const commissionmatch = {
    dura: 12, pose: 3,
    fundo() {
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { // damask over a wooden skirting
        const flor = (x % 14 < 7) === (y % 14 < 7) && Math.hypot(x % 7 - 3, y % 7 - 3) < 2.4;
        put(x, y, y > H - 9 ? tom('OCHRE', .34 - (y - H + 9) / 60 + (x % 19 === 0 ? -.16 : 0), x, y) : tom('ULTRA', (flor ? .3 : .22) - .1 * Math.abs(x / W - .5), x, y));
      }
      ret(0, H - 11, W, 2, RAMPS.OCHRE[4]); ret(0, 3, W, 1, RAMPS.OCHRE[5]);
    },
    vida(t) {
      const { n, x: onde } = vagas(), pais = PAISES[Math.min(2, Math.floor(t / 4))], muda = fract(t / 4) * 4, teto = t < 1.4 ? 60 : 60 - 28 * suave((t - 1.4) / 1.2);
      const alvo = onde([0, 2, 4, 3][Math.min(3, Math.floor(t / 3))] % n);
      for (let k = 0; k < n; k++) {
        const x = onde(k), cabe = PRECOS[k] <= teto, y = 14;
        if (cabe) for (let j = 0; j < 40; j++) { const l = 5 + j * .42; for (let i = -l; i <= l; i++) if (.34 - j / 170 > bayer((x + i) & 3, j & 3)) put(x + i, 7 + j, RAMPS.ULTRA[4]); }
        ret(x - 5, 5, 11, 2, RAMPS.GOLD[cabe ? 6 : 2]); ret(x, 3, 1, 2, RAMPS.GOLD[3]);
        ret(x - 18, y - 3, 36, 28, RAMPS.GOLD[cabe ? 2 : 1]); ret(x - 17, y - 2, 34, 26, RAMPS.GOLD[cabe ? 5 : 2]); ret(x - 16, y - 1, 32, 24, RAMPS.GOLD[cabe ? 3 : 1]);
        sprite(k * 30, 16, 30, 22, x - 15, y, cabe ? {} : { cor: (c) => { const l = ((c & 255) * .3 + ((c >> 8) & 255) * .59 + ((c >> 16) & 255) * .11) * .5 + 26 | 0; return (0xff000000 | (l + 12 << 16) | (l << 8) | l) >>> 0; } });
        // The tag turns over when the currency changes.
        const vira = t > 3 && muda < .5 ? Math.abs(Math.cos(muda * 6.3)) : 1, txt = pais[0] + Math.round(PRECOS[k] * pais[1] / (pais[0] === '¥' ? 10 : 1)) * (pais[0] === '¥' ? 10 : 1);
        const l = Math.max(1, Math.round((txt.length * 4 + 3) * vira)), tx = x + 16 - l, ty = y + 22 + (Math.sin(t * 2 + k) > .7 ? 1 : 0);
        put(tx + (l >> 1), ty - 1, RAMPS.PAPER[4]); ret(tx, ty, l, 9, RAMPS.PAPER[cabe ? 7 : 4]); ret(tx, ty + 8, l, 1, RAMPS.PAPER[3]);
        if (vira === 1) numero(txt, tx + 2, ty + 2, cabe ? RAMPS.ROSE[1] : RAMPS.PAPER[1]);
      }
      const de = this.px ?? W * .1, dx = clamp(alvo - 4 - de, -1.6, 1.6); // it walks to the next one that fits
      this.px = still ? alvo : de + dx;
      goiaba(this.px, H - 2, t, { anda: Math.abs(dx) > .5, direita: dx >= 0 });
      if (Math.abs(dx) < .5 && fract(t / 3) > .55) desenho(this.px - 3, H - 25 - (fract(t * 2) < .5 ? 1 : 0), ['.r.r.', 'rRrrr', 'rrrrr', '.rrr.', '..r..'], { r: RAMPS.ROSE[4], R: RAMPS.ROSE[6] });
    },
    fala: (t) => ({ x: 3, linhas: [PAISES[Math.min(2, Math.floor(t / 4))][2]], baixo: true }),
  };

  // ---- ???: rain, two rivers that do not mix, a tree too big, and a light on in its roots.
  const misterio = {
    dura: 11, pose: 2,
    fundo(claro) {
      ceu(claro ? ['#4d4158', '#7c7084', '#968c9e', '#cbaed2'] : ['#0c0914', '#1d1629', '#2a2136', '#3a2f46', '#5a4a52'], H);
      const x0 = W * .66, pe = H - 12;
      for (let x = 0; x < W; x++) { const alt = 12 + 7 * Math.sin(x / 31 + 2); for (let y = pe - alt; y < H; y++) put(x, y, RAMPS.STORM[claro ? 2 : 1]); }
      for (let j = -36; j < 36; j++) for (let i = -56; i <= 56; i++) { // the crown
        const x = Math.round(x0 + i), y = 14 + j;
        if (Math.hypot(i / 56, j / 24) + (hash(x >> 1, y >> 1) - .5) * .24 < .92) put(x, y, tom('CANOPY', (claro ? .1 : .06) + .16 * (.5 - i / 112) + hash(x, y) * .1, x, y));
      }
      for (let y = 26; y < pe + 3; y++) { const l = 6 + ((y - 26) / 26) ** 3 * 16; for (let i = -l; i <= l; i++) if (Math.abs(i) > l - 2 || y < pe - 4 || Math.abs(i) > 4) put(x0 + i, y, tom('CIN_LAND', .1 + .1 * Math.sin(i), Math.round(x0 + i), y)); }
      for (let k = 0; k < 16; k++) ret(x0 - 40 + hash(k, 2) * 80, 4 + hash(k, 5) * 24, 1, 2, RAMPS.GOLD[4]);
      for (let x = 0; x < W; x++) { ret(x, H - 9 + Math.sin(x / 19) * 1.5, 1, 4, RAMPS.OCHRE[x % 7 ? 1 : 2]); ret(x, H - 5 + Math.sin(x / 19) * 1.5, 1, 9, RAMPS.GOLD[x % 5 ? 1 : 2]); }
    },
    vida(t) {
      const x0 = W * .66, pulso = Math.max(0, 1 - fract(t * .55) * 2.4) ** 2;
      brilho(x0, H - 16, 8 + pulso * 12, 'GOLD', .5 + pulso * .4); ret(x0 - 2, H - 19, 5, 5, RAMPS.GOLD[pulso > .2 ? 7 : 5]);
      for (let k = 0; k < W / 2.4; k++) { const x = fract(hash(k, 31) - t * .35) * (W + 10), y = fract(hash(k, 32) + t * (1.4 + hash(k, 33))) * H; put(x, y, RAMPS.STORM[6]); put(x + .5, y - 1, RAMPS.STORM[6]); put(x + 1, y - 2, RAMPS.STORM[5]); }
      const gx = W * .1 + suave(t / 6) * W * .2, anda = t < 6;
      goiaba(gx, H - 9, t, { anda });
      desenho(gx - 9, H - 33 - (anda && fract(t * 3) < .5 ? 1 : 0), ['......kk...........', '....kkggkkk........', '..kkgGGGgggkkk.....', '.kgGGGGGgggggdkk...', 'kgGGGGggggggddddkk.', 'kkkkkkkkkkkkkkkkkkk', '.........k.........', '.........k.........'], { k: hex('#0b0913'), g: RAMPS.CANOPY[5], G: RAMPS.CANOPY[7], d: RAMPS.CANOPY[3] }); // a leaf for an umbrella
    },
    clarao: (t) => { const q = fract(t / 5.2) * 5.2; return (q > 2.4 && q < 2.5) || (q > 2.62 && q < 2.8); },
    fala: (t) => (t < 6.4 ? null : { x: 6, linhas: ['Tem alguém aí?'.slice(0, Math.ceil((t - 6.4) * 14))] }),
  };

  const CENAS = { cindra, mangue, commissionmatch, misterio };
  const fundos = {}, voltas = {};
  let atual = null, inicio = 0, volta = 0, cortina = null, dito = '';

  function fundo(nome, claro) { // painted once per size
    const chave = nome + (claro ? '!' : '');
    if (!fundos[chave]) { fundos[chave] = tela = new Uint32Array(W * H); CENAS[nome].fundo(claro); }
    return fundos[chave];
  }
  function diz(f) {
    const chave = JSON.stringify(f);
    if (chave === dito) return;
    dito = chave;
    balao.hidden = !f;
    if (!f) return;
    balao.style.setProperty('--x', `${f.x}%`);
    balao.classList.toggle('baixo', !!f.baixo);
    balao.replaceChildren(...f.linhas.map((l, i) => { const s = document.createElement('span'); s.textContent = l; if (f.escolha !== undefined) s.className = i === f.escolha ? 'opcao sim' : 'opcao'; return s; }));
  }
  function pinta(now) {
    const cena = CENAS[atual];
    let t = still ? cena.pose : (now - inicio) / 1000;
    if (t > cena.dura) { inicio = now; t = 0; volta = voltas[atual] = (voltas[atual] || 0) + 1; }
    const base = fundo(atual, !still && cena.clarao?.(t));
    tela = buf; buf.set(base);
    cena.vida(t, volta);
    if (cortina) { // the scene before gives way in dithered blocks
      const k = (now - cortina.t0) / 480;
      if (k >= 1) cortina = null;
      else for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i++) if (bayer((x >> 2) & 3, (y >> 2) & 3) * .6 + x / W * .4 > k) buf[i] = cortina.de[i];
    }
    ctx.putImageData(img, 0, 0);
    diz(cena.fala(t, volta));
  }
  function mostra(nome) {
    if (nome === atual) return;
    if (atual && !still && buf) cortina = { de: buf.slice(), t0: performance.now() };
    atual = nome; inicio = performance.now(); volta = voltas[nome] = (voltas[nome] ?? -1) + 1;
    if (W) pinta(inicio);
  }
  new ResizeObserver(() => {
    const w = Math.ceil(canvas.parentElement.clientWidth / P), h = Math.ceil(canvas.parentElement.clientHeight / P);
    if (!w || !h || (w === W && h === H)) return;
    W = canvas.width = w; H = canvas.height = h;
    img = ctx.createImageData(W, H); buf = new Uint32Array(img.data.buffer);
    for (const k in fundos) delete fundos[k];
    cortina = null; commissionmatch.px = undefined;
    if (atual) pinta(performance.now());
  }).observe(canvas.parentElement);

  const im = new Image();
  im.onload = () => {
    const c = document.createElement('canvas'), g = c.getContext('2d');
    c.width = im.width; c.height = im.height; g.drawImage(im, 0, 0);
    folha = { w: im.width, px: new Uint32Array(g.getImageData(0, 0, im.width, im.height).data.buffer) };
    if (still && W && atual) pinta(0);
  };
  im.src = 'assets/images/previas.webp';

  let ultimo = 0;
  if (!still) requestAnimationFrame(function anda(now) {
    requestAnimationFrame(anda);
    if (!W || !atual || now - ultimo < TICK || document.documentElement.classList.contains('em-mundo')) return;
    ultimo = now;
    pinta(now);
  });
  window.Previas = { mostra };
})();
