/* The studio's name on the home, drawn from scratch: plump letters in the logo's finish, flat cream with two crisp bands of
   its lavender for shade, and the guava's flesh inside the holes. The light on them is the guava's: the shade crosses
   them with hers, and widens as she wanes. They float, and drift out of the pointer's way. The h1 keeps its text. */

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

// Units: capitals go from 0 to 140, small letters from 40. A shape is positive inside.
const disco = (x, y, r) => (a, b) => r - Math.hypot(a - x, b - y);
const bloco = (x0, y0, x1, y1, ...q) => (a, b) => { // corners: top left, top right, bottom right, bottom left
  const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, r = q[a < cx ? (b < cy ? 0 : 3) : (b < cy ? 1 : 2)] ?? q[0];
  const u = Math.abs(a - cx) - (x1 - x0) / 2 + r, v = Math.abs(b - cy) - (y1 - y0) / 2 + r;
  return r - Math.hypot(Math.max(u, 0), Math.max(v, 0)) - Math.min(Math.max(u, v), 0);
};
const menos = (f, g) => (a, b) => Math.min(f(a, b), -g(a, b));
const LETRAS = { // width, body, hole
  G: [138, [menos(disco(70, 70, 70), bloco(124, 0, 200, 62, 0)), bloco(96, 62, 138, 112, 6, 8, 40, 0)], [menos(disco(70, 70, 38), bloco(76, 62, 200, 84, 5)), bloco(70, 32, 200, 62, 0)]], // the bar reaches into the hole
  o: [100, [disco(50, 90, 50)], [disco(50, 90, 21)]],
  i: [42, [bloco(0, 44, 42, 140, 10)], []],
  '.': [42, [disco(21, 10, 22.4)], []],
  a: [104, [disco(50, 90, 50), bloco(50, 40, 104, 140, 0, 10, 10, 0)], [disco(50, 90, 21)]],
  b: [104, [disco(54, 90, 50), bloco(0, -4, 42, 140, 10), bloco(20, 40, 54, 140, 0)], [disco(54, 90, 21)]],
  L: [92, [bloco(0, 14, 44, 140, 10), bloco(0, 100, 92, 140, 10)], []],
  u: [104, [bloco(0, 40, 104, 140, 10, 10, 10, 46)], [bloco(41, 0, 65, 103, 11)]],
  n: [104, [bloco(0, 40, 104, 140, 10, 46, 10, 10)], [bloco(39, 77, 63, 200, 11)]],
  r: [80, [bloco(0, 40, 42, 140, 10), disco(54, 66, 26), bloco(10, 40, 54, 80, 10)], []],
};
export const NOME = [['G', 0], ['o', 0], ['i', 0], ['.', 0], ['a', 0], ['b', 0], ['a', 0], ['L', 1], ['u', 1], ['n', 1], ['a', 1], ['r', 1]]; // letter, line
const ENTRE = 13, LINHA = 142;
export const LARGURA = 657, ALTURA = LINHA + 140;

// ABGR: the cream of every title, the logo's lavender, its shade, the edge, the guava's flesh.
const [CREME, LILAS, SOMBRA, BORDA, POLPA] = [0xffe2eff8, 0xfff1a7cc, 0xffd67f9e, 0xff894057, 0xff8761fa];
const M = 2; // room for the edge
export function molda(l, k) { // for every pixel: 1 the letter, 2 its hole
  const [w, corpo, furo] = LETRAS[l], topo = Math.ceil(14 * k) + M, W = Math.ceil(w * k) + M * 2, H = Math.ceil(140 * k) + topo + M, forma = new Uint8Array(W * H);
  for (let y = M; y < H - M; y++) for (let x = M; x < W - M; x++) {
    const a = (x + .5 - M) / k, b = (y + .5 - topo) / k;
    if (corpo.some((f) => f(a, b) > 0)) forma[y * W + x] = furo.some((f) => f(a, b) > 0) ? 2 : 1;
  }
  return { W, H, topo, forma };
}
export function pinta({ W, H, forma }, [lx, ly], faixa, px) { // lx, ly point at the light, y down; faixa: art px of shade
  const em = (x, y) => (x >= 0 && y >= 0 && x < W && y < H ? forma[y * W + x] : 0), longe = (k) => [Math.round(lx * faixa * k), Math.round(ly * faixa * k)];
  const [ax, ay] = longe(1), [bx, by] = longe(.42), [cx, cy] = longe(.7);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const e = em(x, y);
    px[y * W + x] = e === 1 ? (!em(x - bx, y - by) ? SOMBRA : !em(x - ax, y - ay) ? LILAS : CREME)
      : e === 2 ? (em(x - cx, y - cy) === 1 ? POLPA : 0)
      : em(x - 1, y) === 1 || em(x + 1, y) === 1 || em(x, y - 1) === 1 || em(x, y + 1) === 1 ? BORDA : 0;
  }
}

const FOLGA = 16; // art px round the name for the letters to drift in
export function letreiro(h1) {
  const tela = document.createElement('canvas'), g = tela.getContext('2d');
  tela.setAttribute('aria-hidden', 'true');
  h1.append(tela);
  h1.classList.add('desenhado');
  let P = 0, larg = 0, k = 0, letras = [], feito = '', rato = null, toque = null;
  addEventListener('pointermove', (e) => { rato = e.pointerType === 'touch' ? null : e; }, { passive: true });
  addEventListener('pointerdown', (e) => { toque = e; }, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => { rato = null; });
  return {
    mede(p) {
      if (P === p && larg === h1.clientWidth) return;
      P = p; larg = h1.clientWidth; feito = '';
      k = larg / P / LARGURA;
      const x = [0, 0], antes = letras;
      letras = NOME.map(([l, linha], i) => {
        const m = molda(l, k), c = document.createElement('canvas'), u = l === '.' ? x[linha] - ENTRE - LETRAS.i[0] : x[linha];
        if (l !== '.') x[linha] += LETRAS[l][0] + ENTRE;
        c.width = m.W; c.height = m.H;
        const img = new ImageData(m.W, m.H), X = Math.round(u * k), Y = Math.round(linha * LINHA * k);
        return { l, m, c, ctx: c.getContext('2d'), img, px: new Uint32Array(img.data.buffer), X, Y, cx: X + m.W / 2, cy: Y + (l === '.' ? 8 : 85) * k, dx: 0, dy: antes[i]?.dy ?? -6 - i * 1.5, vx: 0, vy: 0 }; // the first time, they come down one by one
      });
      tela.width = Math.ceil(larg / P) + FOLGA * 2; tela.height = Math.ceil(ALTURA * k) + FOLGA * 2;
      Object.assign(tela.style, { width: tela.width * P + 'px', height: tela.height * P + 'px', left: tela.style.top = -FOLGA * P + 'px' });
      h1.style.height = Math.ceil(ALTURA * k) * P + 'px';
    },
    // L: the guava's light, y up as in WebGL; claro: how lit she is
    quadro({ t, dt, L, claro, parado }) {
      const x = L[0], y = -.55 - L[1] * .4, n = Math.hypot(x, y);
      let novo = false;
      letras.forEach((b, i) => { // the light moves slowly: each letter is repainted four times a second, in turns
        const passo = parado ? -1 : Math.floor(t * 4 + i / letras.length);
        if (b.passo === passo) return;
        b.passo = passo; novo = true;
        pinta(b.m, [x / n, y / n], k * (13 + 6 * (1 - claro)), b.px);
        b.ctx.putImageData(b.img, 0, 0);
      });
      const r = rato || toque ? h1.getBoundingClientRect() : null, em = (e) => [(e.clientX - r.left) / P, (e.clientY - r.top) / P];
      for (const b of letras) {
        if (parado) { b.dx = b.dy = 0; continue; }
        for (const [e, raio, forca] of [[rato, 46, 260], [toque, 70, 2600]]) if (e) {
          const [x, y] = em(e), ax = b.cx + b.dx - x, ay = b.cy + b.dy - y, d = Math.hypot(ax, ay) || 1, f = Math.max(0, 1 - d / raio) * forca * (e === toque ? 1 / 30 : dt);
          b.vx += ax / d * f; b.vy += ay / d * f;
        }
        const freio = Math.exp(-dt * 2.6);
        b.vx = (b.vx - b.dx * 9 * dt) * freio; b.vy = (b.vy - b.dy * 9 * dt) * freio;
        b.dx = clamp(b.dx + b.vx * dt, -FOLGA + 3, FOLGA - 3); b.dy = clamp(b.dy + b.vy * dt, -FOLGA + 5, FOLGA - 3);
      }
      toque = null;
      const pos = letras.map((b, i) => [FOLGA + b.X - M + Math.round(b.dx), FOLGA + b.Y - b.m.topo + Math.round(b.dy + (parado ? 0 : .9 * Math.sin(t * 1.1 - b.cx * .035 - (b.Y ? 1 : 0))))]), chave = pos.join();
      if (!novo && chave === feito) return;
      feito = chave;
      g.clearRect(0, 0, tela.width, tela.height);
      letras.forEach((b, i) => g.drawImage(b.c, ...pos[i]));
    },
  };
}
