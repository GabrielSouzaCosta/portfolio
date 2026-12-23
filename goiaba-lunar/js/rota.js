// The voyage's arithmetic, with nothing of the page in it: where the scroll is between the stations, how a body flies from
// one pose to the next, and the colours a painting gives a world. Tested in tests/rota.test.mjs.
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const mix = (a, b, k) => a + (b - a) * k;
export const suave = (k) => { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); };

// Where the visitor is: 2 is station 2 filling the screen, 2.5 is halfway to station 3. A station taller than the screen
// holds its number while it scrolls by. secs: [{ top, h }] from the top of the page.
export function estacao(y, vh, secs) {
  let antes = 0;
  for (let i = 0; i < secs.length; i++) {
    const { top, h } = secs[i];
    if (y < top) return i ? i - 1 + (y - antes) / (top - antes) : 0;
    antes = Math.max(top, top + h - vh);
    if (y <= antes) return i;
  }
  return secs.length - 1;
}

// From pose a to pose b ({ x, y, r }) the way a camera would see it: the size changes at a steady rate, and the place on
// the screen follows the size, so a far world drifts, then rushes up.
export function funde(a, b, k) {
  const q = Math.log(b.r / a.r), w = Math.abs(q) < 1e-3 ? k : Math.expm1(q * k) / Math.expm1(q);
  return { x: mix(a.x, b.x, w), y: mix(a.y, b.y, w), r: a.r * Math.exp(q * k) };
}

// ---- Paint. Colours are [r, g, b], 0..255.
export const luz = (c) => c.reduce((s, v, i) => s + [.2126, .7152, .0722][i] * ((v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4), 0);
const dist = (a, b) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2;
const entre = (a, b, k) => a.map((v, i) => mix(v, b[i], k));

// The n pigments of a picture (k-means from the most distinct pixels), dark to light. px: flat RGBA data.
export function pigmentos(px, n = 5) {
  const pts = [];
  for (let i = 0; i < px.length; i += 4) pts.push([px[i], px[i + 1], px[i + 2]]);
  let cs = [pts[0]];
  while (cs.length < n) cs.push(pts.reduce((m, p) => { const d = Math.min(...cs.map((c) => dist(c, p))); return d > m[0] ? [d, p] : m; }, [-1, pts[0]])[1]);
  for (let volta = 0; volta < 6; volta++) {
    const soma = cs.map(() => [0, 0, 0, 0]);
    for (const p of pts) { const s = soma[cs.reduce((m, c, i) => (dist(c, p) < dist(cs[m], p) ? i : m), 0)]; p.forEach((v, i) => { s[i] += v; }); s[3]++; }
    cs = cs.map((c, i) => (soma[i][3] ? soma[i].slice(0, 3).map((v) => v / soma[i][3]) : c));
  }
  return cs.sort((a, b) => luz(a) - luz(b));
}
// Paint is richer than an average of it.
export const viva = (c, k) => { const m = (c[0] + c[1] + c[2]) / 3; return c.map((v) => clamp(m + (v - m) * k, 0, 255)); };
const NOITE = [14, 10, 36], PAPEL = [255, 250, 240];
// One pigment as a planet's ramp: night, the colour itself, paper.
export const rampa = (c) => Array.from({ length: 8 }, (_, i) => (i < 5 ? entre(entre(NOITE, c, .12), c, i / 4) : entre(c, PAPEL, (i - 4) / 3 * .8)).map(Math.round));
// A sky in that pigment, its first five steps dark enough for cream words to read on (luminance under .05).
export function ceu(c) {
  return Array.from({ length: 8 }, (_, i) => {
    let s = entre(NOITE, c, i < 5 ? .05 + .09 * i : .1 * i); // still a night, in that light
    while (i < 5 && luz(s) > .05) s = s.map((v) => v * .92);
    return s.map(Math.round);
  });
}
