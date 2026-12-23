// The guava moon, as in the studio's logo: a thin crescent (lit on its left, as a waxing moon is seen from Brazil). Its dark
// side holds a small galaxy, where the studio's worlds turn (goiaba-lunar.js), and is the way in (viagem.js); the moon is
// only full at the other end, on the studio's site. Juquinha lies on top: awake by day, asleep at night.
(() => {
  'use strict';
  const { clamp, fract, bayer, hex, ramp, hash, fbm } = Tinta;
  const P = 2; // CSS px per pixel, as the planets around it
  const [Lx, Ly, Lz] = [-.85, -.19, -.49]; // the light, y down: from the left and behind
  const OCO = [.25, .05], RG = .66, TOMBO = .6; // the galaxy in the dark: its middle and radius, in the guava's; how flat it looks

  const R8 = (list) => list.map(hex);
  const RIND = R8(['#24220f', '#3a3818', '#4f4c22', '#605d30', '#7f7a33', '#958f36', '#b1aa3f', '#cfc767']);
  const FLESH = R8(['#4a0f33', '#6f1244', '#99175a', '#cc1b71', '#e0266f', '#ed3272', '#fa6187', '#ff9fb4']);
  const PALE = R8(['#4d2440', '#7a3c5a', '#a85f77', '#d08b98', '#eab3b4', '#f8d4c9', '#fff0e2', '#fffaf3']);
  const SEED = R8(['#3a2620', '#5e4232', '#86664a', '#ad8c66', '#d5bda0', '#ead6b4', '#fbecd0', '#fffaf0']);
  const LAV = R8(['#22183f', '#3a2a63', '#574089', '#7a5cb0', '#9e7fd6', '#cca7f1', '#e4d0ff', '#fbf6ff']);
  const GAS = R8(['#0b0920', '#151033', '#1e1a4c', '#28306a', '#334b88', '#5a4890', '#83458c', '#ac4c8c']);
  const LUZ = R8(['#83458c', '#ac4c8c', '#d77aa6', '#efabc3', '#ffc3c4', '#ffdcc8', '#fff0e2', '#fffaf3']);

  // One ring of guava seeds: 0 outside, 1 its shadow, 2 the seed, 3 its lit edge.
  function seed(dx, dy, R, rs, n, off) {
    const ang = Math.atan2(dy, dx);
    const k = Math.floor(ang / (2 * Math.PI) * n - off + .5);
    const ak = (k + off) / n * 2 * Math.PI + (hash(k, n) - .5) * .06;
    const rr = (rs + (hash(n, k) - .5) * .025) * R;
    const ux = Math.cos(ak), uy = Math.sin(ak);
    const vx = dx * R - ux * rr, vy = dy * R - uy * rr;
    const sz = Math.max(1.5, R * .03);
    const along = vx * ux + vy * uy, across = -vx * uy + vy * ux;
    const e = along * along / (sz * sz * 2.4) + across * across / (sz * sz);
    if (e < 1) return across > .3 && along > -.5 ? 3 : 2;
    return e < 1.9 ? 1 : 0;
  }

  // The cat of the studio's logo, pixel by pixel. Three parts that move on their own: the head, the back, and the tail
  // that hangs over the rind.
  const PELO = Object.fromEntries(Object.entries({ K: '#0b0913', k: '#201c2d', D: '#363145', W: '#f7f4ef', w: '#c4bed6', P: '#d99bc0', O: '#eaa07e' }).map(([k, c]) => [k, hex(c)]));
  const GATO = [
    '............................KK............KK..',
    '...........................KkDK..........KkK..',
    '...........................KkkkK........KkkK..',
    '...........................KKPDDK......KkkPK..',
    '...........................KkOPDkKKKKKKKkkOk..',
    '...........................KKPPPDKDDDDkKKDOK..',
    '...........................KkPPDDDDDDDDDDDwk..',
    '...........................KkPDDDDDDDwDDDDDK..',
    '............KKKKKKKKKK.....KkkkDDDDDDwWDDDkK..',
    '..........KKKDDDDDDDDKKK..KKkkDDDDDDDWWDDDDK..',
    '.........KkkkDDDDDDDDDDkkKKKkkDDDDDDDWWWDDDDDK',
    '.......kKkkDDDDDDDDDDDDDkkkKkkDDDDKwKWWWKwKDDK',
    '......kKkDDDDDDDDDDDDDDDkkKkkDDDDDKKKWWWKKKDDK',
    '.....kKkkDDDDDDDDDDDDDDDkkKkkkDDDDkKWWWWWKkDDK',
    '.....KkkDDDDDDDDDDDDDDDDDkkkkkDDDwwWWOPOWWDDK.',
    '....kkkDDDDDDkkkDDDDDDDDDDDkDPPwWWWWWWPWWWWkk.',
    '...kKkDDDDDDDDDkkDDDDDDDDDDDPPwWWWWWPPWwWWDK..',
    '...KkkDDDDDDDDDDkDDDDDDDDDDDPwPPPPWWWWWWwDK...',
    '...KkkDDDDDDDDDDDkDDDDDDDDDDwWwwPPPPPwwPk.....',
    '..kkkkDDDDDDDDDDDkDDDDDkDDDDDwWWWWWPPPwwwk....',
    '..KkkkkDDDDDDDDDDkDDDDkkDDDDDDWWWWWWWWWwk.....',
    '..KkkkkDDDDDDDDDDkDDDDkDDDDDDDDWWWWWWWwwk.....',
    '.kkkkkkkDDDDDDDDDkDDkkkkDDDDkkDDPWWWWWwkKK....',
    '.KkkkkkkkDDDDDDkkkPwPPkkkDDDDDkkkkPWWWDKwDK...',
    'kKkkkkkkkkkkkkkKkkDwwwkkkkkDDDDwwwWDWDPwWPK...',
    'kkkkkkkkkkkkPPwwWWPDPwPkkkkkDDwWWWWWDPWWWPK...',
    'kkkkkKKkkkkPPwWWWWPkPwwPwkkkkkPWWWwwkPwwwk....',
    'KkkkkKKKKKKKkkkkkkkKkkkkkKKKKKKkkkkkKKkkkK....',
    'KkDDkK........................................',
    'KkDDkK........................................',
    'KkDDkK........................................',
    'KkDDkK........................................',
    'KkkDDK........................................',
    'KKkDDKK...........kKK.........................',
    '.KkkDDK..........kkwPk........................',
    '.KkkDDKK.........KwWWk........................',
    '..KkkDDKK.......KwWWWk........................',
    '..kkkDDDDkKKKKKKwWWWWk........................',
    '...kkkDDDDDDDDwwWWWwDK........................',
    '....KkkkDDDDDDWWWWwwk.........................',
    '.....KKkkkkkDDDDWwDk..........................',
    '.......KkkkkDDDDDk............................',
    '........KKKKKKKKK.............................',
  ];
  const CW = 46, CH = GATO.length, SENTA = 28, NUCA = 26; // the row it sits on; the column where the head starts
  const CAUDA = CH - SENTA;
  // One frame into `out`: asleep the head sinks and the eyes close; awake it blinks, twitches an ear and looks at the pointer.
  function gato(out, t, dorme, olha) {
    out.fill(0);
    const put = (x, y, c) => { if (c && x >= 0 && x < LX && y >= 0 && y < LY) out[y * LX + x] = c; };
    const respira = fract(t / (dorme ? 4.2 : 2.8)) < .5 ? 1 : 0, balanco = Math.sin(t * (dorme ? .7 : 1.9)) * (dorme ? 1.6 : 3.2);
    const baixa = dorme ? 2 + respira : 0, orelha = fract(t / 6.7) < .035, pisca = dorme || fract(t / 4.3) < .04;
    for (let y = SENTA; y < CH; y++) { // the tail swings from its root, the tip a little late
      const q = (y - SENTA + 1) / CAUDA, dx = Math.round(balanco * q * q + Math.sin(t * 1.9 - 1.2) * (dorme ? 0 : .8) * q);
      for (let x = 0; x < CW; x++) put(x + dx + FOLGA, y + FOLGA, PELO[GATO[y][x]]);
    }
    const cabeca = (x, y) => x >= NUCA && y < 18;
    for (let y = 0; y < SENTA; y++) for (let x = 0; x < CW; x++) if (!cabeca(x, y)) {
      put(x + FOLGA, y + FOLGA, PELO[GATO[y][x]]);
      if (respira && y < 16) put(x + FOLGA, y + FOLGA - 1, PELO[GATO[y][x]]); // breathing in, the back rises a pixel
    }
    for (let y = 0; y < 18; y++) for (let x = NUCA; x < CW; x++) {
      let c = GATO[y][x];
      if (c === '.') continue;
      const olho = y > 10 && y < 14 && ((x > 33 && x < 37) || (x > 39 && x < 43));
      if (olho) c = pisca ? (y === 13 ? 'K' : 'D') : y === 11 && x === (x < 37 ? 35 : 41) + olha ? 'W' : 'K';
      put(x + FOLGA + (orelha && y < 4 && x < 34 ? 1 : 0), y + FOLGA + baixa, PELO[c]);
    }
  }
  const FOLGA = 4, LX = CW + FOLGA * 2, LY = CH + FOLGA * 2; // room for the tail and the breath
  const quadroGato = new Uint32Array(LX * LY);
  const Z4 = [15, 2, 4, 15], Z5 = [31, 2, 4, 8, 31];

  let olha = 0; // where the pointer is: -1 left of the cat, 0 below or above it, 1 right
  const canvas = document.querySelector('.lua'), sistema = canvas.closest('.sistema'), ctx = canvas.getContext('2d');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let W, H, R, cx, cy, img, buf, corpo, brilhos, soGato = false;

  function mede() {
    R = Math.round(sistema.clientHeight * .4 / P);
    const meio = Math.ceil(R * 1.4);
    W = meio * 2; cx = meio; cy = Math.max(meio, R + 46); H = cy + meio; // 46 px above the guava for the cat and its Zzz
    canvas.width = W; canvas.height = H;
    canvas.style.width = `${W * P}px`; canvas.style.height = `${H * P}px`;
    canvas.style.marginLeft = `${-cx * P}px`; canvas.style.marginTop = `${-cy * P}px`;
    img = ctx.createImageData(W, H);
    buf = new Uint32Array(img.data.buffer);
    acende();
    desenha(0);
  }

  // The galaxy of viagem.js seen from far away: one sheet of it is enough.
  function galaxia(dx, dy, x, y, th) {
    const qx = (dx - OCO[0]) / RG * 2.4, qy = -(dy - OCO[1]) / RG * 2.4 / TOMBO, r = Math.hypot(qx, qy) + 1e-3, b = Math.hypot(qx, qy * TOMBO);
    const fase = 2 * Math.atan2(qy, qx) + 5 * Math.log(r), braco = (.5 + .5 * Math.cos(fase + .9 * (fbm(qx * 3, qy * 3) - .5))) ** 1.7;
    const d = Math.exp(-r * 1.35) * clamp((2.4 - r) / 1.2, 0, 1), nuvem = clamp((fbm(qx * 5.5, qy * 5.5) - .22) / .56, 0, 1);
    const claro = (1 - Math.exp(-1.5 * (Math.exp(-b * b * 70) * .8 + Math.exp(-b * 4.6) * .42 + d * Math.exp(-r * 4) * 1.6))) * 1.12;
    if (claro > .2 + th * .16) return ramp(LUZ, (claro - .2) * 1.12, th);
    if (hash(x + 7, y + 3) < .006 + d * braco * .3) return ramp(LAV, .3 + .6 * hash(x, y + 9), th);
    return ramp(GAS, d * (.12 + 1.25 * braco) * nuvem * 3.1, th);
  }

  function acende() {
    corpo = new Uint32Array(W * H); brilhos = [];
    const aura = new Uint32Array(W * H);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const dx = (x + .5 - cx) / R, dy = (y + .5 - cy) / R, r = Math.hypot(dx, dy), th = bayer(x, y), k = y * W + x;
      if (r > 1) {
        const lado = clamp(Math.max((dx * Lx + dy * Ly) / r, 0) + Math.max(Lz, 0) * .7, 0, 1), e = (r - 1) * R;
        if (e < 1) { aura[k] = ramp(LAV, .2 + .65 * lado, th); continue; }
        const g = Math.exp(-e / (R * .17)) * (.3 + .7 * lado);
        if (g > (y % 2 ? .5 : .1) + th * .3) aura[k] = ramp(LAV, .06 + g * .45, th);
        continue;
      }
      let row = FLESH, b;
      if (r > .885) { row = RIND; b = .48 + .5 * (fbm(dx * 7 + 2, dy * 7 + 2) - .5); }
      else if (r > .84) { row = PALE; b = .8; }
      else {
        b = .7 + .22 * (fbm(dx * 5, dy * 5) - .5) - .14 * clamp(1 - r / .42, 0, 1) ** 2;
        if (hash(x, y) < .05) b -= .12;
        const s = Math.max(seed(dx, dy, R, .58, 13, 0), seed(dx, dy, R, .735, 17, .5));
        if (s > 1) { row = SEED; b = s > 2 ? .86 : .62; } else if (s) b -= .22;
      }
      const nz = Math.sqrt(1 - r * r), lam = dx * Lx + dy * Ly + nz * Lz;
      if (lam + (th - .5) * .12 > 0) {
        const rz = -Lz + 2 * lam * nz;
        corpo[k] = ramp(row, b * (.56 + .44 * Math.max(lam, 0) ** .55) + (rz > 0 ? rz ** 10 * .22 : 0), th);
        if (row === FLESH && hash(x + 19, y + 19) < .004) brilhos.push([x, y, hash(x, y + 3)]);
      } else corpo[k] = r > .94 ? ramp(RIND, .1, th) : galaxia(dx, dy, x, y, th);
    }
    corpo.aura = aura;
  }

  function desenha(t) {
    const noite = document.documentElement.dataset.ceu === 'noite';
    const put = (x, y, c) => { if (x >= 0 && y >= 0 && x < W && y < H) buf[y * W + x] = c; };
    if (soGato) buf.fill(0); else buf.set(corpo);
    if (noite && !soGato) corpo.aura.forEach((c, k) => { if (c) buf[k] = c; }); // it only glows in the dark
    if (!soGato) for (const [x, y, q] of brilhos) {
      if (Math.sin(t * (1 + q * 2) + q * 70) < .5) continue;
      put(x, y, SEED[7]);
      for (const [i, j] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) put(x + i, y + j, SEED[5]);
    }
    const gx = cx - 20 - FOLGA, gy = cy - R - 25 - FOLGA;
    gato(quadroGato, still ? 1 : t, noite && !soGato, olha); // nobody travels asleep
    const at = (x, y) => x >= 0 && y >= 0 && x < LX && y < LY && quadroGato[y * LX + x];
    for (let y = 0; y < LY; y++) for (let x = 0; x < LX; x++) {
      if (at(x, y)) put(gx + x, gy + y, quadroGato[y * LX + x]);
      else if ((noite || soGato) && (at(x - 1, y) || at(x + 1, y) || at(x, y + 1)) && Math.hypot(gx + x - cx, gy + y - cy) > R + 1) put(gx + x, gy + y, LAV[4]); // moonlight round it
    }
    if (!still && noite && !soGato) for (let k = 0; k < 3; k++) { // Zzz, drifting up and right from its head
      const ph = fract(t * .2 + k / 3), n = ph < .45 ? 4 : 5, bits = n === 4 ? Z4 : Z5;
      if (Math.min(ph / .12, (1 - ph) / .35) < .5) continue;
      const zx = gx + 46 + Math.floor(ph * 9 + Math.sin(ph * 6 + k * 2) * 1.5), zy = gy + 6 - Math.floor(ph * 16) - n;
      for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if ((bits[r] >> (n - 1 - c)) & 1) put(zx + c, zy + r, LAV[6]);
    }
    ctx.putImageData(img, 0, 0);
  }

  // viagem.js flies into the guava: where it is on the screen (CSS px). It draws the guava and the galaxy; the cat stays here.
  window.Lua = {
    luz: [Lx, -Ly, Lz], OCO, RG, // the light with y up
    corpo() { const r = canvas.getBoundingClientRect(); return { x: r.left + cx * P, y: r.top + cy * P, r: R * P }; },
    soGato(v) { soGato = v; canvas.style.transformOrigin = `${cx * P}px ${cy * P}px`; desenha(performance.now() / 1000); },
  };
  new ResizeObserver(mede).observe(sistema);
  if (still) { // no loop: repaint only when the sky changes sides
    new MutationObserver(() => desenha(0)).observe(document.documentElement, { attributeFilter: ['data-ceu'] });
    return;
  }
  addEventListener('pointermove', (e) => {
    const r = canvas.getBoundingClientRect(), dx = e.clientX - r.left - (cx + 14) * P;
    olha = Math.abs(dx) < 60 ? 0 : Math.sign(dx);
  }, { passive: true });
  let ultimo = 0;
  requestAnimationFrame(function anda(now) {
    requestAnimationFrame(anda);
    if (!buf || now - ultimo < 90) return;
    ultimo = now;
    desenha(now / 1000);
  });
})();
