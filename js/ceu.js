/* Persona v5: the sky under the page, the sun and Goiaba Lunar.
   Copied from prototypes/ponte/ponte.js (the approved studio: guava moon, Juquinha, the four worlds, all pixel art
   on one fixed WebGL2 canvas). What changes here:
   - The sun is the persona's engraved gold sun (.sol-disco, a canvas). It starts as a speck beside Bellerophon,
     grows into section III on the right and, once III is in view, plays once: it comes to the centre and burns
     the text (.queima, painted with mix-blend-mode: lighten, so its embers only colour the ink).
   - The night is no longer a curtain from the top: it is the studio itself, rising from below with
     #goiaba-lunar (a dithered dusk above its edge), and the contact section closes it.
   - Going down into the studio, the sun sinks, pixelates and becomes the guava moon.
   - The studio scrolls sideways, one slide at a time (estudio.js sets the slide; this eases to it).
   Debug: ?t=<s> freezes time. window.__ceu exposes the state. */
(() => {
  'use strict';

  const canvas = document.getElementById('sky');
  const gl = canvas.getContext('webgl2', { antialias: false, alpha: true, premultipliedAlpha: true });
  const q = new URLSearchParams(location.search);
  const frozenT = q.has('t') ? parseFloat(q.get('t')) : null;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s) => document.querySelector(s);
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const ss = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const mix = (a, b, t) => a + (b - a) * t;
  const mixP = (A, B, t) => ({ x: mix(A.x, B.x, t), y: mix(A.y, B.y, t), r: mix(A.r, B.r, t) });
  const norm = (v) => { const l = Math.hypot(...v) || 1; return v.map((c) => c / l); };

  const el = {
    anchor: $('.sol-ancora'), sol: $('#sol'), text: $('.sol-texto'), burn: $('.queima'), disc: $('.sol-disco'),
    gl: $('#goiaba-lunar'), track: $('.gl-trilho'), slides: [...document.querySelectorAll('.gl-slide')], contact: $('#contato'),
  };

  // Text must stay readable without the sky: the night sections get a flat night behind them.
  if (!gl || !window.PixelPlanets) { document.documentElement.classList.add('no-gl'); }

  // The studio's ramps (js/studio-scene.js), plus the dusk: night, indigo, the persona's blue and red, pinks.
  const PAL = [
    ['#07061a', '#0b0920', '#100c29', '#161033', '#1e123d', '#2a1647', '#3b1a52', '#4f1d5a'], // 0 sky
    ['#151033', '#1e1a4c', '#28306a', '#334b88', '#5a4890', '#83458c', '#ac4c8c', '#d77aa6'], // 1 nebula
    ['#24220f', '#3a3818', '#4f4c22', '#605d30', '#7f7a33', '#958f36', '#b1aa3f', '#cfc767'], // 2 rind
    ['#4a0f33', '#6f1244', '#99175a', '#cc1b71', '#e0266f', '#ed3272', '#fa6187', '#ff9fb4'], // 3 flesh
    ['#4d2440', '#7a3c5a', '#a85f77', '#d08b98', '#eab3b4', '#f8d4c9', '#fff0e2', '#fffaf3'], // 4 pale layer
    ['#3a2620', '#5e4232', '#86664a', '#ad8c66', '#d5bda0', '#ead6b4', '#fbecd0', '#fffaf0'], // 5 seeds
    ['#08061a', '#0e0a24', '#140f2e', '#1b1439', '#231a45', '#2c2152', '#382a60', '#47366f'], // 6 night side
    ['#22183f', '#3a2a63', '#574089', '#7a5cb0', '#9e7fd6', '#cca7f1', '#e4d0ff', '#fbf6ff'], // 7 lavender
    ['#3a2a60', '#5d4790', '#8a6cc0', '#b9a0e6', '#e1cff8', '#f6e9ff', '#fff7ea', '#ffffff'], // 8 stars
    ['#3a1030', '#6a1f4f', '#9a3070', '#c4508e', '#e07aa8', '#efabc3', '#ffd3e2', '#fff4f8'], // 9 pink
    ['#120c2c', '#1b1d6e', '#1b2fa6', '#b10d22', '#b10d22', '#b10d22', '#b10d22', '#b10d22'], // 10 dusk: night, indigo, the persona's blue and blood red
  ];

  const CAT_COLORS = {
    K: [20, 17, 32], D: [43, 40, 64], G: [60, 55, 86], H: [96, 88, 130], W: [251, 247, 240], w: [212, 202, 224],
    B: [247, 178, 198], n: [214, 128, 160], E: [176, 166, 206],
  };
  const CAT = [
    '................................................',
    '.........................KKKKKKKKKK.............',
    '.....................KKKKGGWHHHHHHHKKKK.........',
    '...................KKWWWWWWWGGGGGGGHHHHKK.......',
    '...K.............KKGWWWWWWWWDDDDDDDGGGGHHKK.....',
    '..KGK...........KGKWWWWWWWWwDDDDDDDDDDDGGGGK....',
    '..KGDK.........KDGKWWWWWWWwDDDDDDDDDDDDDDGGGK...',
    '..KGwDK.......KDwGKWWWWWWwDDDDDDDDDDDDDDDDDGGK..',
    '.KGDwDDKKKKKKKDDwDGKWWWWwDDDDDDDDDDDDDDDDDDDDGK.',
    '.KGDDDDGGGGGGGDDDDGKWWWwDDDDDDDDDDDDDDDDDDDDDDGK',
    '.KDDDDDDDDDDDDDDDDDKWWwDDDDDDDDDDDDDDDDGGGGDDDDK',
    '.KDDDDDDDDWDDDDDDDDKwwDDDDDDDDDDDDDDDGGDDDDDDDDK',
    '.KDDDDDDDDWDDDDDDDDKDDDDDDDDDDDWWWDDDGDDDDDDDDDK',
    '.KDDEDDEDDWDDEDDEDDKDDDDDDDDDDWWWWWwGDDDDDDDDDDK',
    '.KDDDEEDDDWDDDEEDDDKDDDDDDDDDDwWWWwDGDDDDDDDDDDK',
    '.KDDDDDDDWWWDDDDDDDKDDDDDDDDDDDwwwDDGDDDDDDDDDDK',
    '..KDDDDDWBBBWDDDDDKDDDDDDDDDDDDDDDDDGDDDDDDDDDK.',
    '..KDDDDWWWnWWWDDDDKKDDDDDDDDDDDDDDDDDGDDDDDDDK..',
    '..KKKDDKKKKKKKDDKKDKKKKKKDDDDDDDDDDDDDDDDDDDK...',
    '..KDDDKWwWWwWKDDDDKWwWWwWKDDDDDDDDDDDDDDDDDK....',
    '..KDDDKwwwwwwKDDDDKwwwwwwKDDDDDDDDDDDDDDDDK.....',
    '..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.....',
  ];
  const CAT_W = 48, CAT_H = 22, CAT_GROUND = 0;   // rows below the ground line (none: he sits on it)
  // Patch over CAT at [x, y]; '_' clears a pixel.
  const CAT_TWITCH = [16, 4, ['._.', 'KKK']];   // the right ear tip folds over

  function catFrame(breath, twitch) {
    const px = new Uint8Array(CAT_W * CAT_H * 4);
    const put = (rows, ox, oy) => rows.forEach((row, y) => [...row].forEach((ch, x) => {
      const i = ((oy + y) * CAT_W + ox + x) * 4;
      if (ch === '_') px[i + 3] = 0;
      else if (CAT_COLORS[ch]) { px.set(CAT_COLORS[ch], i); px[i + 3] = 255; }
    }));
    put(CAT, 0, 0);
    if (breath) {
      // Breathing in: the round of the back rises one pixel.
      for (let x = 20; x <= 44; x++) {
        let top = 0;
        while (top < CAT_H && !px[(top * CAT_W + x) * 4 + 3]) top++;
        if (top < 1 || top >= CAT_H - 1) continue;
        px.copyWithin(((top - 1) * CAT_W + x) * 4, (top * CAT_W + x) * 4, (top * CAT_W + x) * 4 + 4);
        px.copyWithin((top * CAT_W + x) * 4, ((top + 1) * CAT_W + x) * 4, ((top + 1) * CAT_W + x) * 4 + 4);
      }
    }
    if (twitch) put(CAT_TWITCH[2], CAT_TWITCH[0], CAT_TWITCH[1]);
    return px;
  }

  const ORB = [   // in moon radii: half width, half height, tilt, speed, start angle, size
    { a: 1.42, b: .36, tilt: -.2, sp: .15, st: -1.25, s: .15 },
    { a: 1.78, b: .28, tilt: .12, sp: .1, st: 2.2, s: .125 },
    { a: 2.02, b: .24, tilt: -.3, sp: .072, st: 4.05, s: .115 },
    { a: 1.6, b: .5, tilt: .4, sp: .12, st: .7, s: .11 },
  ];

  const FRAG = `#version 300 es
precision highp float;
precision highp int;
uniform vec2 uRes;
uniform float uTime;
uniform float uFront, uFront2, uBand, uBand2;   // art px from the top: the night lies between them; dusk above, dawn below
uniform vec4 uMoon;            // x, y, radius, reveal
uniform vec3 uL;
uniform vec4 uCat;             // bottom-left x, y, reveal, zzz
uniform vec4 uP[4];            // x, y, radius, reveal
uniform vec4 uPF;              // 1 = in front of the moon
uniform vec3 uPL[4];
uniform vec4 uCopy;            // the text column, kept quiet
uniform vec2 uPar;
uniform sampler2D uPal;
uniform sampler2D uPlanetPal;
uniform sampler2D uCatTex;
out vec4 o;

const float TAU = 6.2831853;
const int SKY = 0, NEB = 1, RIND = 2, FLESH = 3, PALE = 4, SEED = 5, NIGHT = 6, LAV = 7, STAR = 8, PINK = 9, DUSK = 10;
const int B4[16] = int[16](0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5);
const int Z4[4] = int[4](15, 2, 4, 15);
const int Z5[5] = int[5](31, 2, 4, 8, 31);
const float CW = ${CAT_W}., CH = ${CAT_H}.;
float th;
${window.PixelPlanets ? PixelPlanets.GLSL : ''}
// Each world slide's planet kind, from its id (pixel-planets.js KINDS).
const int PK[4] = int[4](${[0, 1, 2, 3].map((i) => window.PixelPlanets?.KINDS[el.slides[i + 1]?.id] ?? i).join(', ')});

float hash(vec2 p) { vec3 p3 = fract(vec3(p.xyx) * .1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
float fbm(vec2 p) { float s = 0., a = .5; for (int i = 0; i < 4; i++) { s += a * noise(p); p = p * 2.07 + 13.7; a *= .5; } return s / .9375; }
vec3 shade(int row, int i) { return texelFetch(uPal, ivec2(clamp(i, 0, 7), row), 0).rgb; }
vec3 ramp(int row, float v) {
  float f = clamp(v, 0., 1.) * 7.;
  float i = floor(f);
  if (f - i > th) i += 1.;
  return shade(row, int(min(i, 7.)));
}
float calm(vec2 c) {
  vec2 d = max(max(uCopy.xy - c, c - uCopy.zw), 0.);
  return 1. - smoothstep(0., 30., length(d));
}

vec3 nightSky(vec2 c, vec2 px, float quiet) {
  float v = .05 + .5 * pow(1. - c.y / uRes.y, 1.8);
  if (uMoon.z > 0.) v += .24 * exp(-length(c - uMoon.xy) / uMoon.z * .85) * uMoon.w;
  v *= 1. - .45 * quiet;
  vec3 col = ramp(SKY, v);
  // A stream of dust; its bands drift through the ramp like palette cycling.
  vec2 q = (c + vec2(0., uPar.y * .5)) / uRes.y;
  vec2 mq = vec2(.6, .62) * uRes / uRes.y;
  float n = fbm(q * 3.1 + vec2(uTime * .006, -uTime * .003));
  float m = fbm(q * 6.3 - vec2(uTime * .01, uTime * .004) + 4.);
  float d = (q.y - mq.y) + .55 * (q.x - mq.x) + (n - .5) * .42;
  float dens = exp(-d * d / .018) * (.35 + .9 * m) * (1. - .92 * quiet);
  float nv = dens * .8 + .14 * dens * sin(fract(m * 3.5 - uTime * .045) * TAU);
  if (nv > .14 + th * .16) col = ramp(NEB, nv * 1.05 - .05);
  // Stars, drifting a little with the scroll.
  vec2 a = px + floor(uPar);
  if (hash(a * .37 + 11.) < .0075 * (1. - .8 * quiet)) {
    float b = hash(a + 5.3);
    col = ramp(STAR, .18 + .55 * b * (.4 + .6 * (.5 + .5 * sin(uTime * (.8 + b * 2.4) + b * 50.))));
  }
  vec2 p = px + floor(uPar * 1.6);
  vec2 cell = floor(p / 15.);
  float hc = hash(cell + 71.);
  if (hc < .2 * (1. - quiet)) {
    vec2 ctr = cell * 15. + 3. + floor(vec2(hash(cell + 3.1), hash(cell + 8.7)) * 9.);
    vec2 e = abs(p - ctr);
    float tw = .5 + .5 * sin(uTime * (.5 + hc * 6.) + hc * 97.);
    float arm = tw > .78 ? 2. : (tw > .3 ? 1. : 0.);
    if ((e.x < .5 && e.y < arm + .5) || (e.y < .5 && e.x < arm + .5)) {
      float k = e.x + e.y;
      col = shade(hash(cell + 1.7) < .3 ? PINK : STAR, k < .5 ? 7 : (k < 1.5 ? 5 : 3));
    }
  }
  // A rare meteor.
  float per = 9., mk = floor(uTime / per), ph = uTime - mk * per;
  if (ph < 1.1) {
    vec2 st = vec2(mix(.48, .82, hash(vec2(mk, 1.))) * uRes.x, mix(.78, .98, hash(vec2(mk, 2.))) * uRes.y);
    vec2 dir = normalize(vec2(.86, -.5));
    vec2 w = c - (st + dir * ph * uRes.y * .5);
    float along = -dot(w, dir), across = abs(dot(w, vec2(-dir.y, dir.x)));
    if (along >= 0. && along < 20. && across < .55 && (1. - along / 20.) * (1.15 - ph) > th * .9) col = ramp(STAR, .35 + .65 * (1. - along / 20.));
  }
  return col;
}

// The dusk: stepped bands from the night down to the afternoon, their edges dithered.
vec4 dusk(float nt) {
  // Red is only the thin top edge of the dusk; most of it is the persona's blue going to night.
  float k = max(floor(pow(1. - nt, 1.7) * 4. + (th - .5) * .9), 0.);
  return k >= 4. ? vec4(0.) : vec4(shade(DUSK, int(k)), 1.);
}

void planet(int i, vec2 c, inout vec4 col) {
  vec4 P = uP[i];
  if (P.w <= 0. || P.z < 1. || (P.w < 1. && th > P.w)) return;
  vec2 d = (c - P.xy) / P.z;
  if (dot(d, d) > 4.4) return;
  vec4 pc = pixelPlanet(PK[i], d, P.z, uTime + float(i) * 11., normalize(uPL[i]));
  if (pc.a > 0.) col = vec4(pc.rgb, 1.);
}

float seed(vec2 d, float R, float rs, float n, float off) {
  float ang = atan(d.y, d.x);
  float k = floor(ang / TAU * n - off + .5);
  float ak = (k + off) / n * TAU + (hash(vec2(k, n)) - .5) * .06;
  float rr = (rs + (hash(vec2(n, k)) - .5) * .025) * R;
  vec2 u = vec2(cos(ak), sin(ak));
  vec2 v = d * R - u * rr;
  float sz = max(1.5, R * .03);
  float along = dot(v, u), across = dot(v, vec2(-u.y, u.x));
  float e = along * along / (sz * sz * 2.4) + across * across / (sz * sz);
  if (e < 1.) return across > .3 && along > -.5 ? 3. : 2.;
  return e < 1.9 ? 1. : 0.;
}

// The guava moon (js/studio-scene.js), with its scanline glow after dark; before the night reaches it,
// its dark side is the sky itself.
void moon(vec2 c, float nt, inout vec4 col) {
  float R = uMoon.z;
  if (R < 1. || uMoon.w <= 0. || (uMoon.w < 1. && th > uMoon.w)) return;
  vec2 d = (c - uMoon.xy) / R;
  float r = length(d);
  if (r > 1.) {
    if (nt < 1.) return;
    float e = (r - 1.) * R;
    float toward = max(dot(d / r, uL.xy), 0.) + max(uL.z, 0.) * .7;
    if (e < 1.) { col = vec4(ramp(LAV, .3 + .55 * clamp(toward, 0., 1.)), 1.); return; }
    float g = exp(-e / (R * .17)) * (.3 + .7 * clamp(toward, 0., 1.)) * (.7 + .3 * uL.z);
    if (mod(c.y - .5, 2.) < 1.) { if (g > .1 + th * .3) col = vec4(ramp(LAV, .06 + g * .45), 1.); }
    else if (g > .5 + th * .3) col = vec4(ramp(LAV, .04 + g * .3), 1.);
    return;
  }
  vec3 N = vec3(d, sqrt(1. - r * r));
  float lam = dot(N, uL);
  int row = FLESH;
  float base, ink = 0.;
  if (r > .885) {
    row = RIND;
    base = .48 + .5 * (fbm(d * 7. + 2.) - .5);
    if (hash(floor(d * R) + 7.) < .06) base += .14;
  } else if (r > .84) {
    row = PALE; base = .8;
  } else {
    base = .7 + .22 * (fbm(d * 5.) - .5) - .14 * smoothstep(.42, 0., r);
    if (hash(floor(d * R)) < .05) base -= .12;
    float sd = max(seed(d, R, .48, 12., 0.), seed(d, R, .655, 16., .5));
    if (sd > 1.5) { row = SEED; base = sd > 2.5 ? .86 : .62; }
    else if (sd > .5) base -= .22;
    vec2 sc = d * R + 1024.;
    vec2 cell = floor(sc / 9.);
    float hs = hash(cell + 19.);
    if (row == FLESH && hs < .16) {
      vec2 ctr = cell * 9. + 2. + floor(vec2(hash(cell + 2.), hash(cell + 5.)) * 5.);
      vec2 ad = abs(floor(sc) - ctr);
      float tw = .5 + .5 * sin(uTime * (1. + hs * 9.) + hs * 70.);
      if (tw > .45 && ((ad.x < .5 && ad.y < 1.5) || (ad.y < .5 && ad.x < 1.5))) { row = SEED; base = ad.x + ad.y < .5 ? 1. : .8; ink = 1.; }
    }
  }
  if (lam + (th - .5) * .12 > 0.) {
    float spec = pow(max(dot(reflect(-uL, N), vec3(0, 0, 1)), 0.), 10.) * .22;
    col = vec4(ramp(row, ink > 0. ? base : base * (.56 + .44 * pow(max(lam, 0.), .55)) + spec), 1.);
  } else if (nt >= 1.) {
    col = vec4(ramp(NIGHT, .14 + .2 * N.z + (row == RIND ? .08 : 0.) + (row == SEED ? .1 : 0.)), 1.);
  }
}

float catA(vec2 l) {
  if (l.x < 0. || l.y < 0. || l.x >= CW || l.y >= CH) return 0.;
  return texelFetch(uCatTex, ivec2(int(l.x), int(CH) - 1 - int(l.y)), 0).a;
}
void cat(vec2 px, inout vec4 col) {
  if (uCat.z <= 0. || th > uCat.z) return;
  vec2 l = px - uCat.xy;
  if (l.x < -1. || l.y < -1. || l.x > CW || l.y > CH) return;
  if (catA(l) > .5) { col = vec4(texelFetch(uCatTex, ivec2(int(l.x), int(CH) - 1 - int(l.y)), 0).rgb, 1.); return; }
  float side = catA(l + vec2(1, 0)) + catA(l - vec2(1, 0));
  if (side + catA(l + vec2(0, 1)) > .5 && (l.y > 0. || side > .5)) col = vec4(shade(LAV, 4), 1.);
}
void zzz(vec2 px, inout vec4 col) {
  if (uCat.w < .5) return;
  for (int k = 0; k < 3; k++) {
    float ph = fract(uTime * .2 + float(k) / 3.);
    vec2 l = px - (uCat.xy + vec2(10. - floor(ph * 8. + sin(ph * 6. + float(k) * 2.) * 1.5), 18. + floor(ph * 16.)));
    int n = ph < .45 ? 4 : 5;
    if (l.x < 0. || l.y < 0. || l.x >= float(n) || l.y >= float(n)) continue;
    if (min(ph / .12, (1. - ph) / .35) < th) continue;
    int r = n - 1 - int(l.y);
    int bits = n == 4 ? Z4[r] : Z5[r];
    if (((bits >> (n - 1 - int(l.x))) & 1) == 1) col = vec4(shade(LAV, ph < .5 ? 6 : 5), 1.);
  }
}

void main() {
  vec2 px = floor(gl_FragCoord.xy);
  th = (float(B4[int(mod(px.x, 4.)) + int(mod(px.y, 4.)) * 4]) + .5) / 16.;
  pth = th;
  vec2 c = px + .5;
  // How far the night has come down over this pixel: >= 1 night, 0..1 dusk, < 0 still day.
  float nt = min((uRes.y - c.y - uFront - 3.) / uBand, (uFront2 - (uRes.y - c.y)) / uBand2) + (noise(vec2(c.x * .045, 3.7 + uTime * .05)) - .5) * .09;
  vec4 col = vec4(0.);
  if (nt >= 1.) col = vec4(nightSky(c, px, calm(c)), 1.);
  else if (nt > 0.) col = dusk(nt);
  for (int i = 0; i < 4; i++) if (uPF[i] < .5) planet(i, c, col);
  moon(c, nt, col);
  cat(px, col);
  zzz(px, col);
  for (int i = 0; i < 4; i++) if (uPF[i] > .5) planet(i, c, col);
  o = vec4(col.rgb * col.a, col.a);
}`;

  let U = null, Hc = 0;
  if (gl && window.PixelPlanets) {
    const sh = (type, src) => {
      const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error('[ponte]', gl.getShaderInfoLog(s));
      return s;
    };
    const prog = gl.createProgram();
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, '#version 300 es\nin vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'));
    gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    const tex = (unit, w, h, data) => {
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, data);
    };
    const pal = new Uint8Array(8 * PAL.length * 4);
    PAL.forEach((row, y) => row.forEach((hex, x) => pal.set([1, 3, 5].map((k) => parseInt(hex.slice(k, k + 2), 16)).concat(255), (y * 8 + x) * 4)));
    tex(0, 8, PAL.length, pal);
    const pp = PixelPlanets.palette();
    tex(1, pp.width, pp.height, pp.data);
    tex(2, CAT_W, CAT_H, catFrame(false, false));
    const names = ['uRes', 'uTime', 'uFront', 'uFront2', 'uBand', 'uBand2', 'uMoon', 'uL', 'uCat', 'uP', 'uPF', 'uPL', 'uCopy', 'uPar', 'uPal', 'uPlanetPal', 'uCatTex', 'uSinal'];
    U = Object.fromEntries(names.map((n) => [n, gl.getUniformLocation(prog, n)]));
    gl.uniform1i(U.uPal, 0); gl.uniform1i(U.uPlanetPal, 1); gl.uniform1i(U.uCatTex, 2);
  }


  // ---- the sun's picture: drawn whole, or pixelated while it turns into the moon ----------------
  const SUN = new Image();
  SUN.src = 'assets/images/persona/sol.webp';
  const CORE = .44;                       // the gold disc's radius, as a share of the picture's half-width
  const dctx = el.disc.getContext('2d');
  const off = document.createElement('canvas'), octx = off.getContext('2d');
  let discKey = '';
  function drawDisc(size, pix, ang, eat) {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    const px = Math.max(2, Math.min(1600, Math.round(size * dpr)));
    // As it pixelates, the rays are eaten back to the disc: what is left is a gold pixel moon.
    const N = pix > 0 ? Math.round(mix(110, 18, pix)) : 0;
    const clip = mix(1, CORE * 1.03, eat);
    const key = `${px}|${N}|${clip.toFixed(3)}|${ang.toFixed(3)}`;
    if (key === discKey || !SUN.complete) return;
    discKey = key;
    if (el.disc.width !== px) el.disc.width = el.disc.height = px;
    dctx.clearRect(0, 0, px, px);
    // The engraving's disc is see-through ink: a pale core keeps it a sun on the night, and while it pixelates it
    // flattens to gold, so the pixels read as a clean disc. Turned here, not in CSS, so the pixel grid stays square.
    const paint = (c, n) => {
      c.save(); c.beginPath(); c.arc(n / 2, n / 2, n / 2 * clip, 0, 7); c.clip();
      c.fillStyle = '#FBF1D6'; c.beginPath(); c.arc(n / 2, n / 2, n / 2 * CORE * .98, 0, 7); c.fill();
      c.translate(n / 2, n / 2); c.rotate(ang); c.drawImage(SUN, -n / 2, -n / 2, n, n); c.rotate(-ang); c.translate(-n / 2, -n / 2);
      if (pix > 0) {
        const gr = c.createRadialGradient(n * .42, n * .4, 0, n / 2, n / 2, n / 2 * CORE);
        gr.addColorStop(0, '#F7D978'); gr.addColorStop(1, '#D99A1E');
        c.globalAlpha = ss(.15, .75, pix); c.fillStyle = gr; c.beginPath(); c.arc(n / 2, n / 2, n / 2 * CORE * 1.02, 0, 7); c.fill(); c.globalAlpha = 1;
      }
      c.restore();
    };
    if (!N) { paint(dctx, px); return; }
    if (off.width !== N) off.width = off.height = N;
    octx.clearRect(0, 0, N, N);
    paint(octx, N);
    dctx.imageSmoothingEnabled = false;
    dctx.drawImage(off, 0, 0, px, px);
  }

  // ---- the burn: a noisy front around the sun, painted at a third of the resolution --------------
  const bctx = el.burn.getContext('2d');
  let bw = 0, bh = 0, field = null, bimg = null, burnKey = '';
  function burnSize() {
    const r = el.text.getBoundingClientRect();
    const w = Math.max(1, Math.ceil(r.width / 3)), h = Math.max(1, Math.ceil(r.height / 3));
    if (w === bw && h === bh) return;
    bw = w; bh = h; el.burn.width = w; el.burn.height = h;
    bimg = bctx.createImageData(w, h);
    // Value noise in two octaves, in CSS px so the front's ragged edge keeps its size on any screen.
    const lat = (s) => { const n = Math.ceil(w * 3 / s) + 2, m = Math.ceil(h * 3 / s) + 2, a = new Float32Array(n * m); for (let i = 0; i < a.length; i++) a[i] = Math.random(); return { a, n, s }; };
    const L = [[lat(90), .65], [lat(28), .35]];
    field = new Float32Array(w * h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      let v = 0;
      for (const [{ a, n, s }, amp] of L) {
        const fx = x * 3 / s, fy = y * 3 / s, ix = fx | 0, iy = fy | 0, tx = fx - ix, ty = fy - iy;
        const sx = tx * tx * (3 - 2 * tx), sy = ty * ty * (3 - 2 * ty);
        const p = a[iy * n + ix], q = a[iy * n + ix + 1], r2 = a[(iy + 1) * n + ix], s2 = a[(iy + 1) * n + ix + 1];
        v += amp * mix(mix(p, q, sx), mix(r2, s2, sx), sy);
      }
      field[y * w + x] = v - .5;
    }
    burnKey = '';
  }
  // White where the sun has passed (the ink is gone); red at the front (lighten: only the ink turns red).
  function paintBurn(sx, sy, R) {
    const key = `${Math.round(sx)}|${Math.round(sy)}|${Math.round(R)}`;
    if (key === burnKey) return;
    burnKey = key;
    const d = bimg.data;
    for (let y = 0; y < bh; y++) for (let x = 0; x < bw; x++) {
      const i = y * bw + x, k = Math.hypot(x * 3 - sx, y * 3 - sy) + field[i] * 190 - R;
      const o = i * 4;
      if (k < 0) { d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 255; }
      else if (k < 7) { d[o] = 226; d[o + 1] = 58; d[o + 2] = 63; d[o + 3] = 255; }
      else if (k < 22) { d[o] = 177; d[o + 1] = 13; d[o + 2] = 34; d[o + 3] = 255; }
      else d[o + 3] = 0;
    }
    bctx.putImageData(bimg, 0, 0);
  }

  let ptr = null;
  addEventListener('pointermove', (e) => { ptr = e.pointerType === 'mouse' ? { x: e.clientX, y: e.clientY } : null; }, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => { ptr = null; });
  addEventListener('resize', () => { bw = bh = 0; });

  const L0 = [-.62, .42, .66];
  const pL = ORB.map(() => [...L0]);
  let mL = null, last = 0, catState = '', g = 0, s = 0, nE = 0, veu = 0;
  const state = {};
  window.__ceu = state;

  function frame(now) {
    requestAnimationFrame(frame);
    const t = frozenT ?? (reduced ? 6 : now / 1000);
    const dt = Math.min(.1, (now - last) / 1000 || .016); last = now;
    const ease = frozenT != null ? 1 : 1 - Math.exp(-dt * 6);
    const W = innerWidth, H = innerHeight;
    const P = Math.max(2, Math.round(W / 480));
    const wide = W >= 1100;
    // On the palco (cenas.js) the scenes are pinned: ask where each would be on a plain page.
    const box = (e) => (window.__palco ? __palco.rect(e) : e.getBoundingClientRect());
    const rS = box(el.sol), rG = box(el.gl), rC = box(el.contact);

    // The slide, eased toward the one estudio.js chose; the track follows.
    const target = window.__estudio?.index ?? 0;
    s = frozenT != null || reduced ? target : mix(s, target, 1 - Math.exp(-dt * 7));
    if (Math.abs(s - target) < .001) s = target;
    el.track.style.transform = `translate3d(${-s * W}px,0,0)`;

    // ---- the sun ----
    const a = el.anchor.getBoundingClientRect();
    const A = { x: a.left + a.width / 2, y: a.top + a.height / 2, r: a.width / 2 };
    const B = wide ? { x: .8 * W, y: rS.top + .5 * rS.height, r: Math.min(.15 * W, .28 * H) } : { x: .7 * W, y: rS.top + .3 * rS.height, r: .3 * W };
    // Once III scrolls away the sun stays in the sky (it does not leave with the page) until it sets into the moon.
    const C = wide ? { x: .5 * W, y: Math.max(rS.top + .5 * rS.height, .5 * H), r: Math.min(.3 * W, .46 * H) } : { x: .5 * W, y: rS.top + .36 * rS.height, r: .55 * W };
    // III plays once it is in view, after time to read the line, and rewinds if you go back up.
    const hasText = !!el.text.textContent.trim();
    if (rS.top < .2 * H && rS.bottom > .5 * H) { if (!state.go) { state.go = 1; state.goAt = t; } }
    else if (rS.top > .6 * H) state.go = 0;
    const READ = hasText ? 2.2 : .3, BURN = hasText ? 3.4 : 2.2;
    const goal = state.go && t - state.goAt > READ ? 1 : 0;
    g = reduced || frozenT != null ? goal : clamp(g + Math.sign(goal - g) * dt / BURN, 0, 1);
    // How far the studio has come up, eased in time: the snap scroll is quick, the sunset takes its time.
    const nNow = clamp(1 - rG.top / H, 0, 1);
    nE = reduced || frozenT != null ? nNow : nE + (nNow - nE) * (1 - Math.exp(-dt * 2.2));
    if (Math.abs(nNow - nE) < .002) nE = nNow;
    const n = nE;
    const burn = Math.max(ss(0, 1, g), ss(0, .2, n));
    // The moon, where the sun ends up: the studio's first slide, sliding away with it.
    const Mr = wide ? Math.min(.27 * W, .36 * H) : .28 * W;
    const M = { x: (wide ? .66 * W : .5 * W) - s * W, y: rG.top + (wide ? .5 : .3) * rG.height, r: Mr };
    const D = { x: M.x, y: M.y, r: Mr / CORE };
    const sun = mixP(mixP(mixP(A, B, ss(0, 1, 1 - rS.top / H)), C, burn), D, ss(.05, .9, n));
    const pix = ss(.4, .85, n);   // the rays set first (eat, below), then the disc turns to pixels
    // On the palco the plate is already in place under the hero: the speck waits for the forge's circle to open it.
    const sunA = (1 - ss(.86, .97, n)) * (window.__palco?.stage ? ss(.8, 1, __palco.G) : 1);
    const showSun = sunA > 0 && sun.y - sun.r < H && rC.top > .5 * H;
    el.disc.style.visibility = showSun ? 'visible' : 'hidden';
    if (showSun) {
      drawDisc(2 * sun.r, pix, reduced ? 0 : (t * .04) % (2 * Math.PI), ss(.1, .5, n));
      el.disc.style.width = el.disc.style.height = 2 * sun.r + 'px';
      el.disc.style.opacity = sunA;
      el.disc.style.transform = `translate(${sun.x - sun.r}px,${sun.y - sun.r}px)`;
    }

    // ---- the burn ----
    const tr = el.text.getBoundingClientRect();
    // '' rather than 'visible', so a scene hidden by cenas.js hides its text too.
    el.text.style.visibility = burn >= 1 ? 'hidden' : '';
    el.burn.style.visibility = hasText && burn > 0 && burn < 1 ? '' : 'hidden';
    if (hasText && burn > 0 && burn < 1) {
      burnSize();
      const sx = sun.x - tr.left, sy = sun.y - tr.top;
      const far = Math.max(Math.hypot(sx, sy), Math.hypot(sx - tr.width, sy), Math.hypot(sx, sy - tr.height), Math.hypot(sx - tr.width, sy - tr.height));
      const R0 = Math.max(0, Math.min(Math.abs(sx - tr.width), Math.abs(sx)) - 60);  // the front starts at the text's near edge
      paintBurn(sx, sy, mix(R0, far + 120, burn));
    }

    // ---- the night: the studio's own sky, closed by the contact section ----
    const morning = rC.top < .9 * H;
    const moonA = morning ? 0 : ss(.8, .95, n);
    const S = wide ? { x: .71 * W, y: rG.top + .44 * H, r: Math.min(.24 * W, .33 * H) } : { x: .5 * W, y: rG.top + .26 * H, r: .33 * W };
    // The worlds that show their product (mundos.js) rise behind its window, top right, so both read.
    const SD = wide ? { x: .86 * W, y: rG.top + .17 * H, r: Math.min(.2 * W, .3 * H) } : S;
    let Lt = norm([.18, .22, 1]);
    if (ptr) {
      const dx = ptr.x - M.x, dy = M.y - ptr.y, l = Math.hypot(dx, dy) || 1, k = Math.hypot(Lt[0], Lt[1]);
      Lt = norm([mix(Lt[0], dx / l * k, .35), mix(Lt[1], dy / l * k, .35), Lt[2]]);
    }
    mL = mL ? norm(mL.map((v, i) => mix(v, Lt[i], ease))) : Lt;
    const planets = ORB.map((o, i) => {
      // A demo world's planet travels farther than its slide, so a neighbour's ring never crosses the copy.
      const d = el.slides[i + 1]?.querySelector('.demo-k'), q = d ? SD : S, x = q.x + (i + 1 - s) * W * (d ? 1.45 : 1), y = q.y, r = q.r;
      const on = n > .9 && x + 2 * r > 0 && x - 2 * r < W && y - 2 * r < rC.top ? 1 : 0;
      const tgt = ptr ? norm([(ptr.x - x) / r, (y - ptr.y) / r, 1.3]) : L0;
      pL[i] = norm(pL[i].map((v, k) => mix(v, tgt[k], ease)));
      return { x, y, r, on };
    });
    const copy = el.slides[Math.round(s)]?.querySelector('.gl-copy');
    Object.assign(state, { n, g, burn, s, sun, morning });

    if (!U) return;
    const cw = Math.ceil(W / P), ch = Math.ceil(H / P);
    if (canvas.width !== cw || canvas.height !== ch) {
      canvas.width = cw; canvas.height = ch;
      canvas.style.width = cw * P + 'px'; canvas.style.height = ch * P + 'px';
    }
    Hc = ch;
    const ax = (x) => x / P, ay = (y) => Hc - y / P;
    const breath = (t % 3.4) < 1.5, twitch = (t % 7.3) < .22;
    const cs = `${breath}${twitch}`;
    if (cs !== catState) {
      catState = cs;
      gl.activeTexture(gl.TEXTURE2);
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, CAT_W, CAT_H, gl.RGBA, gl.UNSIGNED_BYTE, catFrame(breath, twitch));
    }
    gl.viewport(0, 0, cw, ch);
    gl.uniform2f(U.uRes, cw, ch);
    gl.uniform1f(U.uTime, t);
    gl.uniform1f(U.uFront, rG.top / P);
    gl.uniform1f(U.uFront2, rC.top / P);
    gl.uniform1f(U.uBand, Math.max(1, .2 * H * (1 - ss(.8, 1, n)) / P));   // the dusk closes once the studio holds the screen
    // Dawn: as the contact section comes up, the night breaks into day in bands right above it.
    gl.uniform1f(U.uBand2, Math.max(1, .24 * H * ss(0, .35, 1 - rC.top / H) / P));
    gl.uniform4f(U.uMoon, ax(M.x), ay(M.y), M.r / P, moonA);
    gl.uniform3f(U.uL, ...mL);
    gl.uniform4f(U.uCat, Math.round(ax(M.x) - CAT_W / 2), Math.round(ay(M.y) + M.r / P - 2), moonA, moonA > .95 ? 1 : 0);
    gl.uniform4fv(U.uP, planets.flatMap((p) => [ax(p.x), ay(p.y), p.r / P, p.on]));
    gl.uniform4f(U.uPF, 0, 0, 0, 0);
    gl.uniform3fv(U.uPL, pL.flat());
    // The unknown world's veil lifts with the signal (sinal.js), slowly, and stays lifted.
    veu += ((window.__sinal?.alvo ?? 0) - veu) * (1 - Math.exp(-dt * .9));
    gl.uniform1f(U.uSinal, veu);
    if (copy) {
      const r = copy.getBoundingClientRect();
      gl.uniform4f(U.uCopy, ax(r.left), ay(r.bottom), ax(r.right), ay(r.top));
    } else gl.uniform4f(U.uCopy, -1e4, -1e4, -1e4, -1e4);
    gl.uniform2f(U.uPar, Math.round(s * W * .05 / P), 0);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  requestAnimationFrame(frame);
})();
