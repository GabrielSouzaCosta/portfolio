/* The voyage: one pixel sky behind the whole page, with the guava moon and the worlds that circle it. Scrolling flies from
   one to the next (rota.js keeps the arithmetic). Every body is painted from its own shader (pixel-planets.js) on a fixed
   canvas of big pixels, so the work is the same on any screen.
   The page decides where things go: each section [data-mundo] holds an .astro box, and the world fills it while its section
   fills the screen; --lua-x, --lua-y and --lua-r place the guava's small moon there. What stands on a world (.orla: the
   keepers, the story's map, the paintings) follows it.
   The worlds answer their apps: demos.js and sinal.js send 'mundo' events, heard here. */
import { RAMPS, ROWS, KINDS, TINTAS, PLANETAS, GOIABA } from './pixel-planets.js';
import { clamp, mix, suave, estacao, funde, pigmentos, viva, rampa, ceu, luz } from './rota.js';
import { SYNODIC, moonAge, litFraction, firstNight } from './lua.js';
import { pintaGato, GATO_W, GATO_H, PE_X, PE_Y } from './gato.js';

const raiz = document.documentElement, tela = document.querySelector('.universo'), gato = document.querySelector('.juquinha');
const secoes = [...document.querySelectorAll('[data-mundo]')], ULTIMA = secoes.length - 1;
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
// The worlds, in the order the page visits them: tam is the size in orbit, in guava radii.
const TAM = { cindra: .2, mangue: .2, commissionmatch: .125, misterio: .17 };
const mundos = secoes.map((el, i) => ({ el, i, nome: el.dataset.mundo, orla: el.querySelector('.orla'), pulso: 0, giro: 0, vel: 0 })).filter((m) => m.nome in TAM);
const FOLGA = { commissionmatch: 2.06 }; // the ring needs more room than the planet
const RX = 1.62, RY = .5, INCLINA = -.17, VOLTA = 80; // the orbit: radii in guava radii, tilt, seconds a turn

const VERT = '#version 300 es\nin vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
const CABECA = `#version 300 es
precision highp float;
precision highp int;
out vec4 o;
const int B4[16] = int[16](0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5);
float bayer(vec2 p) { return (float(B4[int(mod(p.x, 4.)) + int(mod(p.y, 4.)) * 4]) + .5) / 16.; }
${TINTAS}`;
const corpo = (nome) => `${CABECA}
${nome === 'goiaba' ? GOIABA : PLANETAS}
uniform vec2 uC; uniform float uR, uT, uVe; uniform vec3 uL;
void main() {
  vec2 q = floor(gl_FragCoord.xy) - uC;   // the dither travels with the world
  pth = bayer(q + 4096.);
  if (pth > uVe) discard;
  vec4 c = ${nome === 'goiaba' ? 'goiaba(' : `pixelPlanet(${KINDS[nome]}, `}(q + .5) / uR, uR, uT, normalize(uL));
  if (c.a == 0.) discard;
  o = vec4(c.rgb, 1.);
}`;
const CEU = `${CABECA}
uniform vec2 uRes, uPar; uniform float uT, uU, uMix, uVel; uniform ivec2 uCeu;
uniform float uRecuo;   // drawing back from the guava, on the way in from the portfolio: 1 at its skin, 0 in place
uniform vec4 uAstro;   // the world in focus: x, y, radius, how near
uniform vec4 uOrbe;    // the orbit: x, y, radii
uniform vec2 uTraco;   // its tilt, and how much of it shows
uniform vec4 uCalma[2];   // the words on the screen (left, bottom, right, top): the sky is quiet behind them
void main() {
  vec2 p = floor(gl_FragCoord.xy), c = p + .5;
  pth = bayer(p);
  float quieto = 0.;
  for (int i = 0; i < 2; i++) quieto = max(quieto, 1. - smoothstep(2., 26., length(max(max(uCalma[i].xy - c, c - uCalma[i].zw), 0.))));
  // One world's sky gives way to the next in drifting patches.
  bool b = uMix * 1.4 - .2 > pth * .4 + .6 * pnoise(vec3(p / 13., 3.));
  int row = b ? uCeu.y : uCeu.x;
  float v = .05 + .43 * pow(1. - c.y / uRes.y, 1.7);
  v += .2 * uAstro.w * exp(-max(length(c - uAstro.xy) - uAstro.z, 0.) / uAstro.z * 2.6);
  vec2 q = (mix(c, uRes * .5, .6 * uRecuo) + uPar * .5) / uRes.y - vec2(0., uU * .5);
  float n = pfbm(vec3(q * 2.6, uT * .012), 4), m = pfbm(vec3(q * 6.3 + 4., uT * .016), 3);
  float po = smoothstep(.47, .82, n) * (.3 + 1.1 * m) * (1. - .75 * quieto);
  vec3 col = pramp(row, v + (row == P_CEU_GOIABA ? 0. : po * .2));
  if (row == P_CEU_GOIABA && po > .1 + pth * .18) col = pramp(P_NEBULA, po * .95 - .04);
  vec2 a = p + floor(uPar + vec2(0., -uU * uRes.y * .3));
  if (ph31(vec3(a, 11.)) < .006 * (1. - .8 * quieto)) {
    float h = ph31(vec3(a, 5.));
    col = pramp(P_STAR, .18 + .5 * h * (.4 + .6 * (.5 + .5 * sin(uT * (.8 + h * 2.4) + h * 50.))));
  }
  a = p + floor(uPar * 1.8 + vec2(0., -uU * uRes.y * .62));
  vec2 cel = floor(a / 17.);
  float hc = ph31(vec3(cel, 71.));
  if (hc < .16 && quieto < .1) {
    vec2 e = abs(a - (cel * 17. + 3. + floor(vec2(ph31(vec3(cel, 3.)), ph31(vec3(cel, 8.))) * 11.)));
    float tw = .5 + .5 * sin(uT * (.5 + hc * 7.) + hc * 97.), braco = tw > .78 ? 2. : tw > .3 ? 1. : 0.;
    if ((e.x < .5 && e.y < braco + .5) || (e.y < .5 && e.x < braco + .5)) col = ppal(ph31(vec3(cel, 1.)) < .3 ? P_PINK : P_STAR, e.x + e.y < .5 ? 7 : e.x + e.y < 1.5 ? 5 : 3);
  }
  // Flying: stars stretch away from the middle of the screen, as long as the scroll is fast.
  if (uVel > .02) {
    vec2 w = c - uRes * .5;
    float ang = atan(w.y, w.x) / 6.2831853 * 110., k = floor(ang), h = ph31(vec3(k, 9., 2.)), dist = length(w) / length(uRes * .5);
    float s = fract(h * 7. + uU * (1.1 + h));
    s *= s;
    float t2 = s - dist;
    if (h < .55 && abs(ang - k - .5) / 110. * 6.2831853 * length(w) < .6 + s * .5 && t2 > 0. && t2 < uVel * .3 * s && (1. - t2 / (uVel * .3 * s)) * min(1., s * 2.2) > pth) col = pramp(P_STAR, .3 + .6 * s);
  }
  // The dotted orbit.
  vec2 r = c - uOrbe.xy;
  r = vec2(cos(uTraco.x) * r.x + sin(uTraco.x) * r.y, -sin(uTraco.x) * r.x + cos(uTraco.x) * r.y);
  float f = length(r / uOrbe.zw), g = length(r / (uOrbe.zw * uOrbe.zw));
  if (abs(f * (f - 1.) / g) < .75 && fract(atan(r.y / uOrbe.w, r.x / uOrbe.z) / 6.2831853 * 84.) < .36 && uTraco.y > pth) col = pramp(P_LAV, .6);
  o = vec4(col, 1.);
}`;

const gl = tela.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'low-power' });
let progs, prontas; // name → { p, U, ve }
function abre() {
  prontas = {};
  const paralelo = gl.getExtension('KHR_parallel_shader_compile');
  const sh = (p, type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(p, s); return s; };
  // All of them compile at once, off the page's thread where the browser can; each world shows up when its own is ready.
  progs = Object.entries({ ceu: CEU, goiaba: corpo('goiaba'), ...Object.fromEntries(mundos.map((m) => [m.nome, corpo(m.nome)])) }).map(([nome, src]) => {
    const p = gl.createProgram(), fs = (sh(p, gl.VERTEX_SHADER, VERT), sh(p, gl.FRAGMENT_SHADER, src));
    gl.bindAttribLocation(p, 0, 'a');
    gl.linkProgram(p);
    return { nome, p, fs, pronta: () => !paralelo || gl.getProgramParameter(p, paralelo.COMPLETION_STATUS_KHR) };
  });
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.NEAREST);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, 8, ROWS.length, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
  ROWS.forEach((nome) => tinge(nome, RAMPS[nome].map(rgb)));
  if (tintura) tingeTodas(tintura.para);
}
const rgb = (h) => [1, 3, 5].map((k) => parseInt(h.slice(k, k + 2), 16));
function tinge(nome, cores) {
  gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, ROWS.indexOf(nome), 8, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(cores.flatMap((c) => [...c, 255])));
}
function chegam() {
  for (const g of progs) if (!prontas[g.nome] && g.pronta()) {
    if (!gl.getProgramParameter(g.p, gl.LINK_STATUS)) { console.error('[universo]', g.nome, gl.getShaderInfoLog(g.fs)); g.pronta = () => false; continue; }
    const U = {};
    for (let i = gl.getProgramParameter(g.p, gl.ACTIVE_UNIFORMS); i--;) { const { name } = gl.getActiveUniform(g.p, i); U[name] = gl.getUniformLocation(g.p, name); }
    prontas[g.nome] = { p: g.p, U, ve: chegada < 1 ? 1 : 0 };
  }
}

/* ---- The page's measures: canvas pixels (P css px each), and where each section wants its world. */
let P = 3, W = 1, H = 1, vh = 1, secs = [], perto = [], luas = [], textos = [], copia = [0, 0, 0, 0], acorda = true;
function mede() {
  const w = raiz.clientWidth, h = tela.clientHeight, y = scrollY;
  vh = innerHeight;
  P = Math.max(2, Math.round(w / 480));
  W = Math.ceil(w / P); H = Math.ceil(h / P);
  if (tela.width !== W || tela.height !== H) { tela.width = W; tela.height = H; }
  Object.assign(tela.style, { width: W * P + 'px', height: H * P + 'px' }); // whole pixels, and never the width a phone first guesses
  secs = []; perto = []; luas = []; textos = [];
  for (const el of secoes) {
    const s = el.getBoundingClientRect(), a = el.querySelector('.astro').getBoundingClientRect(), css = getComputedStyle(el), n = (k) => parseFloat(css.getPropertyValue(k)) || 0;
    secs.push({ top: s.top + y, h: s.height });
    perto.push({ x: a.left + a.width / 2, y: a.top + a.height / 2 + y, r: a.width / 2 });
    const c = [...(el.querySelector('.copia') ?? el.querySelector('.na-polpa')).children].map((e) => e.getBoundingClientRect()).filter((r) => r.width);
    textos.push([Math.min(...c.map((r) => r.left)), Math.max(...c.map((r) => r.bottom)) + y, Math.max(...c.map((r) => r.right)), Math.min(...c.map((r) => r.top)) + y]);
    luas.push({ x: n('--lua-x') / 100 * w, y: n('--lua-y') / 100 * vh, r: n('--lua-r') || 24 });
  }
  const t = secoes[ULTIMA].querySelector('.na-polpa').getBoundingClientRect(), g = perto[ULTIMA];
  copia = [(t.left - g.x) / g.r, (g.y - t.bottom - y) / g.r, (t.right - g.x) / g.r, (g.y - t.top - y) / g.r];
  acorda = true;
}
// A section's world, on the screen: it scrolls with a section taller than the screen, and waits at its ends.
function aqui(i, y) {
  const s = secs[i], fim = i === ULTIMA ? Infinity : Math.max(s.top, s.top + s.h - vh);
  return { ...perto[i], y: perto[i].y - clamp(y, s.top, fim) };
}

/* ---- What the visitor does. */
let mx = 0, my = 0, px = 0, py = 0, ratoX = -1, ratoY = -1, seguro = false;
addEventListener('pointermove', (e) => {
  if (e.pointerType === 'touch') return;
  ratoX = e.clientX; ratoY = e.clientY;
  px = e.clientX / innerWidth * 2 - 1; py = 1 - e.clientY / innerHeight * 2;
}, { passive: true });
for (const m of mundos) { // spin a world by hand
  const a = m.el.querySelector('.astro');
  a.addEventListener('pointerdown', (e) => { a.setPointerCapture(e.pointerId); m.pega = e.clientX; m.vel = 0; });
  a.addEventListener('pointermove', (e) => {
    if (m.pega === undefined) return;
    const d = (e.clientX - m.pega) / perto[m.i].r;
    m.pega = e.clientX; m.giro += d; m.vel = d * 60;
    acorda = true;
  });
  for (const fim of ['pointerup', 'pointercancel']) a.addEventListener(fim, () => { m.pega = undefined; });
}
const orbitas = mundos.map((m) => document.querySelector(`.hero-mundos [data-p="${m.nome}"]`));
const lista = document.querySelector('.hero-mundos');
for (const [ev, v] of [['pointerover', true], ['pointerout', false], ['focusin', true], ['focusout', false]]) lista.addEventListener(ev, () => { seguro = v; });

let sinal = 0, alvoSinal = 0, tintura = null, gatoAcordado = 0;
addEventListener('pointerdown', (e) => { // a tap wakes the cat
  const g = gato.getBoundingClientRect();
  if (!e.target.closest('a, button') && e.clientX > g.left && e.clientX < g.right && e.clientY > g.top && e.clientY < g.bottom) gatoAcordado = performance.now() + 6000;
});
document.addEventListener('mundo', ({ detail: d }) => {
  const m = mundos.find((x) => x.nome === d.mundo);
  acorda = true;
  if (d.mundo === 'misterio') { alvoSinal = d.sinal; return; }
  if (d.quadro) pinta(d.quadro, m);
  m.pulso = 1;
  if (!d.guardou) return;
  const b = m.orla.querySelector(`[data-area="${d.area}"]`); // its keeper jumps
  if (b) { b.classList.remove('pula'); void b.offsetWidth; b.classList.add('pula'); }
});
// A painting gives CommissionMatch's world its pigments, and its sky.
const amostra = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
const TINTAS_CM = ['TINTA0', 'TINTA1', 'TINTA2', 'TINTA3', 'TINTA4', 'CEU_COMMISSIONMATCH'];
let pedido = 0;
async function pinta(quadro, m) {
  const eu = ++pedido, img = quadro.querySelector('img');
  img.loading = 'eager';
  try { await img.decode(); } catch { return; }
  if (eu !== pedido) return;
  amostra.canvas.width = amostra.canvas.height = 24;
  amostra.drawImage(img, 0, 0, 24, 24);
  const croma = (c) => Math.max(...c) - Math.min(...c), cs = pigmentos(amostra.getImageData(0, 0, 24, 24).data).map((c) => viva(c, clamp(130 / (croma(c) + 1), 1.1, 3)));
  // The sky takes the strongest pigment that makes a night: dark oranges, yellows and greens only make mud.
  const noite = (c) => croma(c) * (c[1] > .45 * Math.max(...c) && c[2] < Math.max(...c) ? .3 : 1), forte = cs.reduce((a, b) => (noite(b) > noite(a) ? b : a));
  const para = [cs[4], cs[3], cs[2], cs[1], cs[0]].map(rampa).concat([ceu(forte)]);
  m.el.style.setProperty('--cor', `rgb(${(rampa(forte).find((c) => luz(c) > .45) ?? [255, 250, 240]).join(' ')})`); // light enough to read on that sky
  const de = tintura?.agora ?? TINTAS_CM.map((n) => RAMPS[n].map(rgb));
  tintura = { de, agora: de, para, k: 0 };
  acorda = true;
}
function tingeTodas(rows) { rows.forEach((r, i) => tinge(TINTAS_CM[i], r)); }

/* ---- A frame. */
// From the portfolio (its js/viagem.js) the visitor flies into the guava until its pink is all there is. The page opens in
// that pink and draws back: chegada goes from there (0) to the page as it is (1). The worlds went in first, so the ring
// is still spinning: each one winds out of the core on its last way round the front, and is on the ring before it goes behind.
let chegada = raiz.classList.contains('chegando') && !reduced.matches ? 0 : 1;
const recuo = () => (1 - chegada) ** 2.6; // already moving, slow to settle
let u = 0, t = 0, antes = performance.now(), passo = -1, giroOrbita = Math.PI * .27, vel = 0, focoAntes = -1;
let idade = chegada < 1 ? SYNODIC / 2 : moonAge(Date.now() + firstNight(Date.now()) * 864e5); // the portfolio's is a crescent; here it is full
const arte = (b) => ({ ...b, x: Math.round(b.x / P), y: Math.round(b.y / P), r: Math.max(1.5, b.r / P) });

function cena(y) {
  const n = ULTIMA, i = Math.min(Math.floor(u), n - 1), f = suave(u - i), base = aqui(0, y).r;
  const lua = Object.fromEntries(['x', 'y', 'r'].map((k) => [k, mix(luas[i][k], luas[i + 1][k], f)]));
  let G = u < 1 ? funde(aqui(0, y), luas[1], f) : u >= n - 1 ? funde(luas[n - 1], aqui(n, y), f) : lua;
  if (chegada < 1) G = funde(G, { x: raiz.clientWidth / 2, y: vh / 2, r: Math.hypot(raiz.clientWidth, vh) }, recuo());
  G.z = u > n - .6 ? 9 : 0;
  // The orbit keeps the hero's size when the guava grows into the ground, so the worlds rise over its horizon.
  const Rg = chegada < 1 ? G.r : Math.min(G.r, base), O = { x: G.x, y: G.y - (G.r - Rg) - 1.3 * Rg * suave(u - n + 1), a: Math.min(RX, (raiz.clientWidth / 2 - 34) / base) * Rg, b: RY * Rg };
  const corpos = mundos.map((m, j) => {
    const fica = (giroOrbita + j / mundos.length * 2 * Math.PI) % (2 * Math.PI), a = fica - 9.5 * recuo(), sai = suave(a / Math.PI + (fica < Math.PI ? 2 : 0)), ex = O.a * sai * Math.cos(a), ey = O.b * sai * Math.sin(a), k = suave((1 - Math.abs(u - m.i)) * 1.5); // in place a little before its words are
    const longe = { x: O.x + Math.cos(INCLINA) * ex - Math.sin(INCLINA) * ey, y: O.y + Math.sin(INCLINA) * ex + Math.cos(INCLINA) * ey, r: TAM[m.nome] * Rg * (.86 + .2 * Math.sin(a)) * Math.max(sai, .02) };
    return { m, k, frente: Math.sin(a) > 0, z: k > .02 ? 2 + k * 5 : Math.sin(a) > 0 && sai > 0 ? 1 : -1, ...funde(longe, aqui(m.i, y), k) };
  });
  return { G, O, corpos };
}

function desenha({ G, O, corpos }, y) {
  const usa = (nome) => { const g = prontas[nome]; if (g) gl.useProgram(g.p); return g; };
  const c0 = usa('ceu');
  if (!c0) return;
  gl.viewport(0, 0, W, H);
  gl.disable(gl.SCISSOR_TEST);
  const i = Math.min(Math.floor(u), ULTIMA - 1), ceuDe = (k) => ROWS.indexOf('CEU_' + secoes[k].dataset.mundo.toUpperCase());
  const foco = corpos.reduce((a, b) => (b.k > a.k ? b : a)), F = foco.k > .02 ? foco : { ...G, k: 1 };
  gl.uniform2f(c0.U.uRes, W, H);
  gl.uniform2f(c0.U.uPar, mx * 5, my * 4);
  gl.uniform1f(c0.U.uT, t); gl.uniform1f(c0.U.uU, u); gl.uniform1f(c0.U.uMix, suave((u - i) * 1.5 - .25)); gl.uniform1f(c0.U.uVel, vel); gl.uniform1f(c0.U.uRecuo, recuo());
  gl.uniform2i(c0.U.uCeu, ceuDe(i), ceuDe(i + 1));
  gl.uniform4f(c0.U.uAstro, F.x / P, H - F.y / P, F.r / P, F.k);
  gl.uniform4f(c0.U.uOrbe, O.x / P, H - O.y / P, O.a / P, O.b / P);
  gl.uniform4fv(c0.U['uCalma[0]'], [i, i + 1].flatMap((k) => textos[k].map((v, j) => (j % 2 ? H - (v - y) / P : v / P))));
  gl.uniform2f(c0.U.uTraco, -INCLINA, clamp(1.6 - u * 3, 0, 1) * suave(chegada * 3 - 2));
  gl.drawArrays(gl.TRIANGLES, 0, 3);

  gl.enable(gl.SCISSOR_TEST);
  const chao = suave(u - (ULTIMA - 1)), claro = Math.max(chao, 1 - suave(chegada * 1.8)), th = 2 * Math.PI * idade / SYNODIC;
  // Southern sky: the waxing light comes from the left. On the ground it comes from above.
  const luzG = [-Math.sin(th) * (1 - claro) - .15 * chao, .2 * Math.abs(Math.sin(th)) * (1 - claro) + .3 * chao, -Math.cos(th) * (1 - claro) + claro];
  for (const b of [{ ...G, nome: 'goiaba' }, ...corpos].sort((a, c) => a.z - c.z)) {
    const nome = b.nome ?? b.m.nome, g = usa(nome), { x, y: by, r } = arte(b), raio = Math.ceil(r * (FOLGA[nome] ?? (nome === 'goiaba' ? 1 + Math.min(.5, 40 / r) : 1)) + 4);
    if (!g) continue;
    const x0 = Math.max(0, x - raio), x1 = Math.min(W, x + raio), y0 = Math.max(0, H - by - raio), y1 = Math.min(H, H - by + raio);
    if (x1 <= x0 || y1 <= y0) continue;
    gl.scissor(x0, y0, x1 - x0, y1 - y0);
    gl.uniform2f(g.U.uC, x, H - by);
    gl.uniform1f(g.U.uR, r); gl.uniform1f(g.U.uVe, g.ve);
    if (nome === 'goiaba') {
      gl.uniform1f(g.U.uT, t);
      gl.uniform3f(g.U.uL, luzG[0] + mx * .12, luzG[1] + my * .12, luzG[2]);
      gl.uniform4f(g.U.uCopia, ...(chao > 0 ? copia : [9, 9, 9, 9]));
      gl.uniform1f(g.U.uClaro, claro); gl.uniform1f(g.U.uCasca, chao ? mix(1, .11, chao) : clamp(r / 40, .4, 1)); // so small, it would be all rind
    } else {
      gl.uniform1f(g.U.uT, t + b.m.i * 7);
      gl.uniform3f(g.U.uL, -.62 + mx * .35, .42 + my * .25, .66);
      gl.uniform1f(g.U.uPulso, b.m.pulso); gl.uniform1f(g.U.uGiro, b.m.giro); gl.uniform1f(g.U.uSinal, sinal);
    }
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
}

// The page's own things that stand on the worlds.
const quadros = [...document.querySelectorAll('.quadro')], anel = document.querySelector('.anel');
const ctxGato = gato.getContext('2d'), imgGato = new ImageData(GATO_W, GATO_H);
gato.width = GATO_W; gato.height = GATO_H;
let giroAnel = 0, passoGato = -1;
function poe({ G, corpos }, dt, now) {
  corpos.forEach((b, j) => {
    const { m } = b, { x, y, r } = arte(b), liga = orbitas[j];
    if (m.orla) {
      const on = b.k > .93;
      m.orla.classList.toggle('on', on);
      if (on) { m.orla.style.transform = `translate(${x * P}px, ${y * P}px)`; m.orla.style.setProperty('--r', `${(r * P).toFixed(1)}px`); }
    }
    if (u < .5) {
      liga.style.transform = `translate(${x * P}px, ${y * P}px)`;
      liga.style.setProperty('--r', `${Math.round(r * P)}px`);
      liga.classList.toggle('atras', !b.frente && Math.hypot(b.x - G.x, b.y - G.y) < G.r + b.r * 1.3);
    }
    if (m.nome === 'commissionmatch' && b.k > .93) { // the paintings ride the ring: roll -.32, open .3, as in pring()
      if (!anel.matches(':hover, :focus-within') && !reduced.matches) giroAnel += dt / 60;
      quadros.forEach((q, i) => {
        const a = (giroAnel + i / quadros.length) * 2 * Math.PI, X = 1.86 * Math.cos(a), V = 1.86 * Math.sin(a) * .36;
        const qx = (Math.cos(.32) * X - Math.sin(.32) * -V) * r * P, qy = (Math.sin(.32) * X + Math.cos(.32) * -V) * r * P, frente = V < 0, e = .82 + .3 * Math.sin(-a);
        q.style.transform = `translate(-50%, -50%) translate(${qx.toFixed(1)}px, ${qy.toFixed(1)}px) scale(${e.toFixed(3)})`;
        q.style.zIndex = frente ? 2 : 0;
        // Behind the planet, the planet hides it.
        const w = q.offsetWidth / 2, h = q.offsetHeight / 2, some = !frente && Math.hypot(Math.max(0, Math.abs(qx) - w * e), Math.max(0, Math.abs(qy) - h * e)) < r * P;
        q.style.maskImage = some ? `radial-gradient(circle at ${(w - qx / e).toFixed(1)}px ${(h - qy / e).toFixed(1)}px, transparent ${(r * P / e).toFixed(1)}px, #000 ${(r * P / e + .5).toFixed(1)}px)` : 'none';
      });
    }
  });
  lista.classList.toggle('on', u < .22);
  // Juquinha, on top of the guava wherever it is big enough to hold him.
  const cabe = suave((G.r / aqui(0, 0).r - .3) / .5), acordado = now < gatoAcordado || u > ULTIMA - .5;
  gato.style.visibility = cabe > .02 ? 'visible' : 'hidden';
  if (cabe <= .02) return;
  const g = arte(G), topo = { x: g.x, y: Math.round(g.y - g.r) }, olha = ratoX < 0 ? 0 : Math.round(clamp((ratoX - topo.x * P) / 160, -1, 1));
  gato.style.transform = `translate(${topo.x * P}px, ${topo.y * P}px) scale(${(P * cabe).toFixed(3)}) translate(${-PE_X}px, ${-PE_Y}px)`;
  const pg = Math.floor(t * 8) * 4 + olha + (acordado ? 2 : 0) + G.r;
  if (pg === passoGato) return;
  passoGato = pg;
  new Uint32Array(imgGato.data.buffer).set(pintaGato(t, !acordado, olha, g.r, !acordado && !reduced.matches));
  ctxGato.putImageData(imgGato, 0, 0);
}

function quadro(now) {
  requestAnimationFrame(quadro);
  if (document.hidden) { antes = now; return; }
  const dt = Math.min(100, now - antes) / 1000, y = scrollY, parado = reduced.matches;
  antes = now;
  chegam();
  if (chegada < 1 && !raiz.classList.contains('voando')) chegada = 1; // index.html gave up on the flight
  if (chegada === 0 && !(prontas.ceu && prontas.goiaba)) { gl.clearColor(250 / 255, 97 / 255, 135 / 255, 1); gl.clear(gl.COLOR_BUFFER_BIT); return; } // the pink holds
  const alvo = estacao(y, vh, secs), uAntes = u;
  u = parado ? Math.round(alvo) : Math.abs(alvo - u) < 4e-4 ? alvo : u + (alvo - u) * (1 - Math.exp(-dt / .09));
  vel = parado ? 0 : mix(vel, clamp(Math.abs(u - uAntes) / Math.max(dt, .004) * 1.1, 0, 1), 1 - Math.exp(-dt / .12));
  if (vel < .01) vel = 0;
  let mexe = u !== uAntes || vel > 0 || y !== yAntes || acorda;
  yAntes = y; acorda = false;
  if (!parado) {
    t += dt;
    if (!seguro && chegada === 1) giroOrbita += dt * 2 * Math.PI / VOLTA;
    idade = (idade + dt * SYNODIC / 40 * (litFraction(idade) < .22 ? 4 : 1)) % SYNODIC; // a month in under 40 s, hurrying past the dark
    if (Math.abs(px - mx) + Math.abs(py - my) > .004) { mx += (px - mx) * .08; my += (py - my) * .08; mexe = true; }
  }
  for (const m of mundos) {
    if (m.pulso) { m.pulso = parado ? 0 : Math.max(0, m.pulso - dt / 1.5); mexe = true; }
    if (m.pega === undefined && Math.abs(m.vel) > .02) { m.giro += m.vel * dt; m.vel *= Math.exp(-dt / .7); mexe = true; }
  }
  if (sinal !== alvoSinal) { sinal = parado || Math.abs(alvoSinal - sinal) < .003 ? alvoSinal : sinal + (alvoSinal - sinal) * (1 - Math.exp(-dt / .8)); mexe = true; }
  if (tintura && tintura.k < 1) {
    tintura.k = parado ? 1 : Math.min(1, tintura.k + dt / .9);
    const k = suave(tintura.k);
    tintura.agora = tintura.de.map((r, i) => r.map((c, j) => c.map((v, l) => Math.round(mix(v, tintura.para[i][j][l], k)))));
    tingeTodas(tintura.agora);
    mexe = true;
  }
  if (chegada < 1) {
    if (!chegada) gatoAcordado = now + 5000; // he has just hopped in
    chegada = Math.min(1, chegada + dt / 2.3);
    if (chegada > .72) raiz.classList.remove('chegando');
    if (chegada === 1) { raiz.classList.remove('voando'); document.dispatchEvent(new Event('chegou')); } // morfeu.js waits for it
    mexe = true;
  }
  for (const g of Object.values(prontas)) if (g.ve < 1) { g.ve = parado ? 1 : Math.min(1, g.ve + dt * 1.6); mexe = true; }
  const p = parado ? 0 : Math.floor(t * 12); // the worlds turn in steps, like everything drawn in big pixels
  const c = cena(y);
  poe(c, dt, now);
  if (mexe || p !== passo) { passo = p; desenha(c, y); }
  const foco = Math.round(u);
  if (foco !== focoAntes) {
    focoAntes = foco;
    raiz.dataset.foco = secoes[foco].id;
    document.querySelectorAll('.top a[href*="#"]').forEach((a) => { if (a.hash === '#' + secoes[foco].id) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
  }
}
let yAntes = -1;

if (!gl || chegada === 1) raiz.classList.remove('chegando', 'voando');
if (!gl) raiz.classList.add('sem-gl'); // site.css shows still worlds instead
else {
  raiz.classList.add('com-gl');
  abre();
  tela.addEventListener('webglcontextlost', (e) => { e.preventDefault(); prontas = {}; progs = []; });
  tela.addEventListener('webglcontextrestored', abre);
  const olho = new ResizeObserver(mede); // fonts, demos and the visitor change the page's height
  olho.observe(document.querySelector('main')); olho.observe(raiz);
  addEventListener('resize', mede);
  mede();
  u = Math.round(estacao(scrollY, vh, secs));
  requestAnimationFrame(quadro);
}
