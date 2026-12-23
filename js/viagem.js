// The way to the studio's site. Here the guava is a thin crescent, and its dark side holds the studio's universe in small: a
// galaxy with the worlds in it. They fall into its light one by one, the cat hops in after them, and we follow. The light
// is the guava itself, full: we fly at it until its pink is all there is. The studio's page opens in that same pink, and draws back from it
// (goiaba-lunar/js/universo.js, on #viagem).
// It takes the links marked data-viagem. With a modifier key, without WebGL2 or with reduced motion they stay plain links.
(() => {
  'use strict';
  const { clamp } = Tinta;
  const raiz = document.documentElement, tema = document.querySelector('meta[name="theme-color"]'), tela = document.querySelector('.tela'), lua = document.querySelector('.lua'), sistema = lua.parentElement;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const PARTE = 3.35; // seconds to the pink, where the next page is asked for; it lasts until that comes
  const NOITE = '#0b0920';

  const RAMPAS = {
    NIGHT: '#08061a #0e0a24 #140f2e #1b1439 #231a45 #2c2152 #382a60 #47366f',
    RIND: '#24220f #3a3818 #4f4c22 #605d30 #7f7a33 #958f36 #b1aa3f #cfc767',
    FLESH: '#4a0f33 #6f1244 #99175a #cc1b71 #e0266f #ed3272 #fa6187 #ff9fb4',
    PALE: '#4d2440 #7a3c5a #a85f77 #d08b98 #eab3b4 #f8d4c9 #fff0e2 #fffaf3',
    SEED: '#3a2620 #5e4232 #86664a #ad8c66 #d5bda0 #ead6b4 #fbecd0 #fffaf0',
    LAV: '#22183f #3a2a63 #574089 #7a5cb0 #9e7fd6 #cca7f1 #e4d0ff #fbf6ff',
    STAR: '#3a2a60 #5d4790 #8a6cc0 #b9a0e6 #e1cff8 #f6e9ff #fff7ea #ffffff',
    GAS: `${NOITE} #151033 #1e1a4c #28306a #334b88 #5a4890 #83458c #ac4c8c`,
    LUZ: '#83458c #ac4c8c #d77aa6 #efabc3 #ffc3c4 #ffdcc8 #fff0e2 #fffaf3',
  };
  const NOMES = Object.keys(RAMPAS);
  const FRAG = `#version 300 es
precision highp float;
precision highp int;
out vec4 o;
uniform vec3 uPal[${NOMES.length * 8}];
uniform vec2 uRes, uVoo;   // uVoo: how far the stars have flown, and how fast
uniform vec4 uG;           // the guava: x, y, radius, and how much is falling into the light
uniform vec2 uMeio;        // where the galaxy's light is
uniform vec3 uL, uC, uR;   // the guava's light; the camera over the galaxy, and its pitch, roll and spin
uniform vec3 uDentro;      // in the galaxy uG is its heart: 1 there, how much the glare lets through, how near plain pink it is
uniform float uIris;
${NOMES.map((n, i) => `const int ${n} = ${i};`).join('\n')}
const float TAU = 6.2831853;
const int B4[16] = int[16](0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5);
float th;   // this pixel's dither threshold
vec3 rampa(int row, float v) { float f = clamp(v, 0., 1.) * 7.; int i = int(f); return uPal[row * 8 + min(f - float(i) > th ? i + 1 : i, 7)]; }
float hash(vec2 p) { vec3 a = fract(p.xyx * .1031); a += dot(a, a.yzx + 33.33); return fract((a.x + a.y) * a.z); }
float ruido(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + 1.), f.x), f.y);
}
float fbm(vec2 p, int n) {
  float s = 0., a = .5, t = 0.;
  for (int i = 0; i < n; i++) { s += a * ruido(p); t += a; p = mat2(1.6, 1.2, -1.2, 1.6) * p + 13.7; a *= .5; }
  return s / t;
}

// Stars that stretch away from the middle of the screen the faster we go.
vec3 riscos(vec3 col, vec2 w, float n) {
  float ang = atan(w.y, w.x) / TAU * n, k = floor(ang), h = hash(vec2(k, n)), s = fract(h * 7. + uVoo.x * (.6 + h));
  s *= s;
  float cauda = (.012 + uVoo.y * .5) * s, t = s - length(w) / length(uRes * .5);
  if (h < .7 && t > 0. && t < cauda && abs(ang - k - .5) / n * TAU * length(w) < .55 + s * .9 && (1. - t / cauda) * min(1., s * 5.) > th) return rampa(STAR, .3 + .7 * s);
  return col;
}

// The spiral, on a disc a few sheets thick. x: gas; y: starlight.
vec2 disco(vec2 q, float folha) {
  float r = length(q) + 1e-3;
  if (r > 2.4) return vec2(0.);
  float fase = 2. * atan(q.y, q.x) + 5. * log(r) - uR.z, braco = pow(.5 + .5 * cos(fase + .9 * (fbm(q * 3., 2) - .5)), 1.7);
  float nuvem = fbm(q * 5.5 + folha * 2.3, 4), po = smoothstep(.5, .72, fbm(q * 8. - folha, 3)) * smoothstep(.2, .7, .5 + .5 * cos(fase + 1.1));
  float d = exp(-r * 1.35) * smoothstep(2.4, 1.2, r) * (1. - .75 * po);
  return vec2(d * (.12 + 1.25 * braco) * smoothstep(.22, .78, nuvem), d * (exp(-r * 4.) * 1.6 + braco * smoothstep(.56, .8, nuvem) * .9));
}
vec3 galaxia(vec2 w) {
  float ce = cos(uR.y), se = sin(uR.y), cp = cos(uR.x), sp = sin(uR.x);
  vec3 d = normalize(vec3(mat2(ce, se, -se, ce) * w / sqrt(uRes.x * uRes.y), .72));
  d = vec3(d.x, cp * d.y + sp * d.z, cp * d.z - sp * d.y);
  vec2 s = vec2(0.);
  for (int i = 0; i < 6; i++) {
    float folha = float(i) - 2.5, t = (folha * .03 - uC.y) / d.y;
    if (t <= 0.) continue;
    vec2 q = uC.xz + d.xz * t;
    vec2 g = disco(q, folha) * smoothstep(.02, .3, t) / 6.;
    s += g;
    // Single stars, one to a pixel or so however far they are.
    float malha = exp2(floor(log2(170. / t)));
    if (hash(floor(q * malha) + folha * 17.) < g.x * .5) s.y += .16;
  }
  float perto = max(dot(-uC, d), 0.), b = length(uC + d * perto);   // the core is a ball of light
  s.y += exp(-b * b * 70. / (1. + uG.w)) * (.8 + uG.w) + exp(-b * 4.6) * .42;
  float luz = (1. - exp(-s.y * mix(.62, 1.5, smoothstep(.05, .8, length(uC))))) * 1.12;   // it fills up slowly, and slower up close, so the core keeps its colours
  if (luz > .2 + th * .16) return rampa(LUZ, (luz - .2) * 1.12);
  return rampa(GAS, s.x * 3.1 + s.y * .9);
}

// One ring of seeds: 0 outside, 1 its shadow, 2 the seed, 3 its lit edge.
float caroco(vec2 d, float R, float rs, float n, float off) {
  float k = floor(atan(d.y, d.x) / TAU * n - off + .5), ak = (k + off) / n * TAU + (hash(vec2(k, n)) - .5) * .06;
  vec2 u = vec2(cos(ak), sin(ak)), v = (d - u * (rs + (hash(vec2(n, k)) - .5) * .025)) * R;
  float sz = max(1.5, R * .03), along = dot(v, u), across = dot(v, vec2(-u.y, u.x)), e = along * along / (sz * sz * 2.4) + across * across / (sz * sz);
  return e < 1. ? (across > .3 && along > -.5 ? 3. : 2.) : e < 1.9 ? 1. : 0.;
}
// Still stars, one in some of the cells of n pixels; the cells spread as the guava grows, the stars hardly do.
vec3 estrelas(vec3 col, vec2 w, float n) {
  float k = sqrt(uG.z / 45.);
  vec2 cel = floor(w / k / n), q = floor(w) - floor((cel + vec2(hash(cel + 3.), hash(cel + 8.)) * .8) * n * k);
  return hash(cel) < .3 && min(q.x, q.y) >= 0. && max(q.x, q.y) < min(k, 2.) ? rampa(STAR, .3 + .7 * hash(cel + 5.)) : col;
}
vec3 goiaba(vec2 d, float r, vec2 c) {
  if (uDentro.z > th) return uPal[FLESH * 8 + 6];   // --guava
  float R = uG.z, base, perto = smoothstep(150., 700., R);
  int row = FLESH;
  if (r > .885) { row = RIND; base = .48 + .5 * (fbm(d * 7. + 2., 4) - .5); }
  else if (r > .84) { row = PALE; base = .8; }
  else {
    base = .7 + .22 * (fbm(d * 5., 4) - .5) - .14 * pow(clamp(1. - r / .42, 0., 1.), 2.);
    base += perto * (.34 * (fbm(vec2(abs(atan(d.y, d.x)) * 26., r * 7.), 3) - .5) + .2 * (fbm(d * 34., 3) - .5));   // up close the pulp has fibres
    if (hash(floor(d * R)) < .05) base -= .12;
    float s = max(caroco(d, R, .58, 13., 0.), caroco(d, R, .735, 17., .5));
    if (s > 1.) { row = SEED; base = s > 2. ? .86 : .62; } else if (s > 0.) base -= .22;
  }
  vec3 N = vec3(d, sqrt(max(1. - r * r, 0.)));
  float lam = mix(dot(N, uL), 1., uDentro.x);   // in there it is full
  if (lam + (th - .5) * .12 > 0.) return rampa(row, base * (.56 + .44 * pow(max(lam, 0.), .55)));
  return r > .94 ? rampa(RIND, .1) : estrelas(galaxia(c - uMeio), c - uMeio, 9.);
}

void main() {
  vec2 p = floor(gl_FragCoord.xy), c = p + .5, d = (c - uG.xy) / uG.z, w = c - uRes * .5;
  th = (float(B4[int(mod(p.x, 4.)) + int(mod(p.y, 4.)) * 4]) + .5) / 16.;
  float r = length(d);
  if (r * uG.z + th * 40. > uIris) { o = vec4(0.); return; }   // the day outside, until the night has opened over it
  vec3 col;
  if (uDentro.x > .5) {
    col = r < 1. && uDentro.y > th ? goiaba(d, r, c) : galaxia(w);
    col = riscos(riscos(col, w, 150.), w, 90.);
  } else if (r < 1.) col = goiaba(d, r, c);
  else {
    float e = (r - 1.) * uG.z, lado = clamp(max(dot(d / r, uL.xy), 0.) + max(uL.z, 0.) * .7, 0., 1.), g = exp(-e / (min(uG.z, 130.) * .17)) * (.3 + .7 * lado);
    col = rampa(NIGHT, .02 + .4 * smoothstep(.45, .9, fbm(w / 90. + 7., 4)));
    col = estrelas(col, w, 13.);
    if (e < 1.) col = rampa(LAV, .2 + .65 * lado);
    else if (g > (mod(p.y, 2.) < 1. ? .1 : .5) + th * .3) col = rampa(LAV, .06 + g * .45);
  }
  o = vec4(col, 1.);
}`;

  // ---- The drawing, made ready as soon as somebody looks like they will go.
  let gl, U, pronto = () => false;
  function prepara() {
    if (gl) return !gl.isContextLost();
    gl = document.createElement('canvas').getContext('webgl2', { antialias: false });
    if (!gl) return false;
    const paralelo = gl.getExtension('KHR_parallel_shader_compile'), prog = gl.createProgram();
    for (const [tipo, fonte] of [[gl.VERTEX_SHADER, '#version 300 es\nin vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'], [gl.FRAGMENT_SHADER, FRAG]]) {
      const s = gl.createShader(tipo);
      gl.shaderSource(s, fonte); gl.compileShader(s); gl.attachShader(prog, s);
    }
    gl.bindAttribLocation(prog, 0, 'a');
    gl.linkProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    let cerca; // some drivers only really compile at the first draw: one is made ahead, and waited for
    pronto = () => {
      if (cerca) return gl.getSyncParameter(cerca, gl.SYNC_STATUS) === gl.SIGNALED;
      if (paralelo && !gl.getProgramParameter(prog, paralelo.COMPLETION_STATUS_KHR)) return false;
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { console.error('[viagem]', gl.getShaderInfoLog(gl.getAttachedShaders(prog)[1])); pronto = () => false; clearInterval(aquece); return false; }
      gl.useProgram(prog);
      U = Object.fromEntries(['uPal', 'uRes', 'uVoo', 'uG', 'uL', 'uC', 'uR', 'uDentro', 'uMeio', 'uIris'].map((n) => [n, gl.getUniformLocation(prog, n)]));
      gl.uniform3fv(U.uPal, Object.values(RAMPAS).flatMap((r) => r.split(' ')).flatMap((h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255)));
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      cerca = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      return false;
    };
    const aquece = setInterval(() => { if (pronto() || ida) clearInterval(aquece); }, 30);
    gl.canvas.className = 'viagem';
    return true;
  }

  // ---- The flight, as a function of its time in seconds.
  const passo = (t, a, b) => clamp((t - a) / (b - a), 0, 1), suave = (k) => k * k * (3 - 2 * k), mix = (a, b, k) => a + (b - a) * k;
  // Up to the guava, which is then as big as the screen can show whole (perto times its size); a breath; and in.
  const zoom = (t, perto) => Math.exp(Math.log(perto) * suave(passo(t, .1, .85)) - .08 * Math.sin(Math.PI * passo(t, 1.12, 1.46)) + 3.4 * passo(t, 1.36, 2.1) ** 2.1);
  const giro = (t) => 8.7 * passo(t, .32, 1.3) ** 1.7; // the ring of worlds spins up, in radians; Orbita drops each one in as it comes round
  // The galaxy is as small as the moon that holds it, then as big as the first of ROTA has it: how many times further away.
  const longe = (t, D, z) => Math.exp(Math.log(D / z) * (1 - suave(passo(t, .8, 1.9))));
  const DENTRO = 2.1, rapido = (t) => suave(passo(t, 1.9, 2.7)) * (1 - .92 * suave(passo(t, 2.85, 3.3)));
  // The camera over the galaxy: time, x, height, z, pitch, roll. It comes down on the heart, always looking at it.
  const ROTA = [[1.3, 0, 2, -2.7, -.64, 0], [2.1, .22, 1, -1.5, -.59, -.3], [2.7, .05, .36, -.62, -.52, 0], [3.05, .004, .09, -.2, -.42, .1], [3.35, 0, .01, -.023, -.4, .12]];
  const CORACAO = .05; // the guava's radius in there; the disc's is 2.4
  function camera(t) {
    const n = ROTA.length - 1, i = clamp(ROTA.findIndex((q) => q[0] > t) - 1, 0, n - 1), j = t >= ROTA[n][0] ? n - 1 : i;
    const [a, b, c, d] = [-1, 0, 1, 2].map((k) => ROTA[clamp(j + k, 0, n)]), k = passo(t, b[0], c[0]);
    return b.map((v, m) => { // Catmull-Rom, so the turns have no corners
      const v0 = (c[m] - a[m]) / (c[0] - a[0] || 1) * (c[0] - b[0]), v1 = (d[m] - v) / (d[0] - b[0]) * (c[0] - b[0]);
      return (2 * k ** 3 - 3 * k * k + 1) * v + (k ** 3 - 2 * k * k + k) * v0 + (3 * k * k - 2 * k ** 3) * c[m] + (k ** 3 - k * k) * v1;
    });
  }

  console.assert(giro(PARTE) >= 2 * Math.PI + 2.4, 'Viagem: the ring stops with a world still outside'); // a full turn, and Orbita's fall
  console.assert(ROTA.every((q) => camera(q[0]).every((v, m) => Math.abs(v - q[m]) < 1e-9)), 'Viagem: the camera misses its marks');

  let ida = null; // { clique, t0, antes, voo, tema, de: the guava as it was, url, pedida }
  let rato = ''; // where the mouse is: Morfeu, the studio's cat cursor, comes to it when the flight ends
  addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') rato = `=${Math.round(e.clientX)},${Math.round(e.clientY)}`; }, { passive: true });
  const pede = () => { if (!ida.pedida) { ida.pedida = true; location.assign(ida.url + rato); } };
  function quadro(now) {
    if (!ida) return;
    requestAnimationFrame(quadro);
    if (ida.t0 === undefined && !pronto()) { if (now - ida.clique > 1500) pede(); return; } // no drawing, no flight: just go
    if (ida.t0 === undefined) { // the guava takes over from its own canvas, which keeps the cat
      ida.t0 = ida.antes = now;
      sistema.style.animation = 'none';
      ida.de = Lua.corpo();
      Lua.soGato(true);
      sistema.insertBefore(gl.canvas, lua);
      Som.toca('subida', { rate: .75 }); // as long as the ring takes to spin up; the cat jumps at 1; the rush is loudest at DENTRO
      Som.toca('bolha', { em: 1, rate: .8 });
      Som.toca('mergulho', { em: 1.3, rate: .5 });
    }
    const t = (now - ida.t0) / 1000, w = innerWidth, h = innerHeight, P = Math.max(2, Math.ceil(w / 960)), W = Math.ceil(w / P), H = Math.ceil(h / P);
    const { de } = ida, z = zoom(t, Math.min(h * .3, w * .36) / de.r), k = suave(passo(t, .05, .95)), [ox, oy] = Lua.OCO.map((o) => o * de.r);
    const mx = mix(de.x + ox, w / 2, k), my = mix(de.y + oy, h / 2, k), x = mx - ox * z, y = my - oy * z; // the light goes to the middle, and the guava grows round it
    ida.voo += (now - ida.antes) / 1000 * (.12 + 1.5 * rapido(t));
    ida.antes = now;
    if (gl.canvas.width !== W || gl.canvas.height !== H) {
      gl.canvas.width = W; gl.canvas.height = H;
      gl.canvas.style.width = `${W * P}px`; gl.canvas.style.height = `${H * P}px`;
      gl.viewport(0, 0, W, H);
    }
    const [, cx, cy, cz, inclina, rola] = camera(t);
    gl.uniform2f(U.uRes, W, H);
    gl.uniform2f(U.uVoo, ida.voo, rapido(t));
    const pulo = passo(t, 1, 1.5), engole = Orbita.mergulha(z, x - de.x, y - de.y, giro(t)) + Math.max(0, 1 - Math.abs(t - 1.48) * 7) * 1.4;
    if (t < DENTRO) gl.uniform4f(U.uG, x / P, H - y / P, de.r * z / P, engole);
    else { // the heart, where that camera sees it
      const cp = Math.cos(inclina), sp = Math.sin(inclina), cr = Math.cos(rola), sr = Math.sin(rola), f = .72 * Math.sqrt(W * H) / -(sp * cy + cp * cz);
      const u = -cx * f, v = -(cp * cy - sp * cz) * f;
      gl.uniform4f(U.uG, W / 2 + cr * u + sr * v, H / 2 - sr * u + cr * v, CORACAO * f, 0);
    }
    gl.uniform3f(U.uDentro, t < DENTRO ? 0 : 1, passo(t, 2.2, 2.6), passo(t, 3.22, 3.34));
    gl.uniform2f(U.uMeio, mx / P, H - my / P);
    gl.uniform3f(U.uL, ...Lua.luz);
    const l = longe(t, 1.728 * Math.sqrt(w * h) / (Lua.RG * de.r) / Math.hypot(ROTA[0][2], ROTA[0][3]), z);
    gl.uniform3f(U.uC, cx * l, cy * l, cz * l);
    gl.uniform3f(U.uR, inclina, rola, t * .25);
    gl.uniform1f(U.uIris, t > .7 ? 1e6 : (de.r + 40 + passo(t, 0, .7) ** 2 * Math.hypot(w, h) * 1.2) / P);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    // The cat, last: up off the rind, over, and into the light. gato is how far its middle sits from the guava's.
    const gato = de.r + 22, cai = suave(pulo), alto = gato * z * (1 - cai) - oy * z * cai + Math.sin(Math.PI * pulo) * de.r * z * .55;
    lua.style.transform = `translate(${x - de.x + ox * z * cai}px, ${y - de.y - alto}px) rotate(${pulo * 40}deg) scale(${z * mix(1, .1, cai ** 3)}) translate(0, ${gato}px)`;
    lua.style.visibility = pulo === 1 ? 'hidden' : '';
    if (t > PARTE) pede();
  }
  function parte(url) {
    ida = { clique: performance.now(), tema: tema.content, voo: 0, url: `${url}#viagem` };
    tela.inert = true;
    raiz.classList.add('em-viagem');
    tema.content = NOITE;
    requestAnimationFrame(quadro);
  }
  // Back here from the studio with this page still in memory, or the trip called off: everything in its place.
  function volta() {
    if (!ida) return;
    tema.content = ida.tema;
    ida = null;
    Som.cala();
    window.stop();
    gl.canvas.remove();
    tela.inert = false;
    raiz.classList.remove('em-viagem');
    sistema.style.animation = lua.style.transform = lua.style.visibility = '';
    Lua.soGato(false);
    Orbita.volta();
  }
  addEventListener('pageshow', (e) => { if (e.persisted) volta(); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape') volta(); });

  document.querySelectorAll('[data-viagem]').forEach((a) => {
    for (const ev of ['pointerenter', 'pointerdown', 'focus']) a.addEventListener(ev, () => {
      if (!prepara() || document.querySelector('link[rel="prefetch"]')) return;
      document.head.append(Object.assign(document.createElement('link'), { rel: 'prefetch', href: a.href })); // so the pink is short
    });
    a.addEventListener('click', (e) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || !prepara()) return;
      e.preventDefault();
      if (!ida) parte(a.href);
    });
  });
})();
