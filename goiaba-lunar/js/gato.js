// Juquinha, the cat of the studio's logo, pixel by pixel, from the portfolio (../js/lua.js). Three parts move on their own:
// the head, the back, and the tail that hangs over the rind. lua.js and universo.js set him on top of the guava.
const hex = (h) => { const n = parseInt(h.slice(1), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }; // ImageData order
const fract = (v) => v - Math.floor(v);
const LUAR = hex('#9e7fd6'), SONO = hex('#e4d0ff');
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

// A whole picture of him: the cat, the moonlight round him and, asleep, his Zzz. (PE_X, PE_Y) is where the top of the
// guava goes in it; R is the guava's radius in pixels, so the moonlight stops at the rind.
const ALTO = 14;
export const GATO_W = LX + 12, GATO_H = LY + ALTO, PE_X = 20 + FOLGA, PE_Y = 25 + FOLGA + ALTO;
const quadro = new Uint32Array(GATO_W * GATO_H);
export function pintaGato(t, dorme, olha, R, zzz = dorme) {
  gato(quadroGato, t, dorme, olha);
  quadro.fill(0);
  const put = (x, y, c) => { if (x >= 0 && y >= 0 && x < GATO_W && y < GATO_H) quadro[y * GATO_W + x] = c; };
  const at = (x, y) => x >= 0 && y >= 0 && x < LX && y < LY && quadroGato[y * LX + x];
  for (let y = 0; y < LY; y++) for (let x = 0; x < LX; x++) {
    if (at(x, y)) put(x, y + ALTO, at(x, y));
    else if ((at(x - 1, y) || at(x + 1, y) || at(x, y + 1)) && Math.hypot(x - PE_X, R + PE_Y - y - ALTO) > R + 1) put(x, y + ALTO, LUAR);
  }
  if (zzz) for (let k = 0; k < 3; k++) { // drifting up and right from his head
    const ph = fract(t * .2 + k / 3), n = ph < .45 ? 4 : 5, bits = n === 4 ? Z4 : Z5;
    if (Math.min(ph / .12, (1 - ph) / .35) < .5) continue;
    const zx = 46 + Math.floor(ph * 9 + Math.sin(ph * 6 + k * 2) * 1.5), zy = ALTO + 6 - Math.floor(ph * 16) - n;
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if ((bits[r] >> (n - 1 - c)) & 1) put(zx + c, zy + r, SONO);
  }
  return quadro;
}
