/* Fork of prototypes/ponte/ponte.js for persona-v4: the moon no longer rises; it appears where the persona's
   gold sun (persona.js) has set and pixelated into it. The manifesto takes the light header tone; state.C is exposed.
   Ponte: the persona by day, Goiaba Lunar by night.
   The persona's mark is a blood-red sun (a DOM disc, crisp): it sinks as the hero scrolls and sets behind the
   afternoon section. One fixed WebGL2 canvas draws the studio's sky as pixel art at a low art resolution (P CSS
   px per art px, scaled up with image-rendering: pixelated): in #ponte the night falls from the top in dithered
   bands (night, indigo, the persona's blue and red), the guava moon rises, Juquinha appears asleep on it and the
   four worlds come out from behind it. Then the moon sets into a horizon and each world rises from behind it
   with its chapter. #contato pushes the night back up: morning, and the sun again beside the form.
   ?f=sans swaps the serif display face for a heavy grotesk.
   Debug: ?t=<s> freezes time. window.__ponte exposes the state. */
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
    ponte: $('#ponte'), contact: $('#contato'), worlds: [...document.querySelectorAll('.mundo')],
    stage: $('.ponte-stage'), night: $('.ponte-noite'), hero: $('#inicio'), work: $('#trabalho'),
    sun: $('.sun'), header: $('.top'),
    navNight: [...document.querySelectorAll('.nav-night a')],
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
uniform float uFront, uBand;   // art px from the top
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
  float k = max(floor((1. - nt) * 4. + (th - .5) * .9), 0.);
  return k >= 4. ? vec4(0.) : vec4(shade(DUSK, int(k)), 1.);
}

void planet(int i, vec2 c, inout vec4 col) {
  vec4 P = uP[i];
  if (P.w <= 0. || P.z < 1. || (P.w < 1. && th > P.w)) return;
  vec2 d = (c - P.xy) / P.z;
  if (dot(d, d) > 4.4) return;
  vec4 pc = pixelPlanet(i, d, P.z, uTime + float(i) * 11., normalize(uPL[i]));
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
  float nt = (uFront - (uRes.y - c.y)) / uBand + (noise(vec2(c.x * .045, 3.7 + uTime * .05)) - .5) * .09;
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
    const names = ['uRes', 'uTime', 'uFront', 'uBand', 'uMoon', 'uL', 'uCat', 'uP', 'uPF', 'uPL', 'uCopy', 'uPar', 'uPal', 'uPlanetPal', 'uCatTex'];
    U = Object.fromEntries(names.map((n) => [n, gl.getUniformLocation(prog, n)]));
    gl.uniform1i(U.uPal, 0); gl.uniform1i(U.uPlanetPal, 1); gl.uniform1i(U.uCatTex, 2);
  }

  let ptr = null;
  addEventListener('pointermove', (e) => { ptr = e.pointerType === 'mouse' ? { x: e.clientX, y: e.clientY } : null; }, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => { ptr = null; });

  const L0 = [-.62, .42, .66];
  const pL = ORB.map(() => [...L0]);
  let sunLean = [0, 0], mL = null, last = 0, catState = '', section = '', activeWorld = -1;
  const state = {};
  window.__ponte = state;

  function frame(now) {
    requestAnimationFrame(frame);
    const t = frozenT ?? (reduced ? 6 : now / 1000);
    const dt = Math.min(.1, (now - last) / 1000 || .016); last = now;
    const ease = frozenT != null ? 1 : 1 - Math.exp(-dt * 6);
    const W = innerWidth, H = innerHeight;
    const P = Math.max(2, Math.round(W / 480));
    const wide = W >= 1100;
    const sy = scrollY;
    const rP = el.ponte.getBoundingClientRect();
    const rC = el.contact.getBoundingClientRect();
    const p = clamp(-rP.top / (rP.height - H), 0, 1);
    const band = .34 * H;

    // The night front (CSS px from the top). The contact section pushes it back up: morning.
    const front = Math.min(mix(-band, H + band, ss(.02, .36, p)), rC.top + .12 * H);

    // The sun is the persona's: it sinks a little as the hero scrolls and sets behind the afternoon section.
    const rH = el.hero.getBoundingClientRect();
    const sb = wide ? { x: .76 * W, y: .47 * H, r: Math.min(.21 * W, .34 * H) } : { x: .72 * W, y: .24 * H, r: .27 * W };
    const off = Math.max(0, -rH.top);
    // The pointer leans it a little, so the still disc is never dead.
    const lean = ptr && wide ? [(ptr.x / W - .5) * 18, (ptr.y / H - .5) * 12] : [0, 0];
    sunLean = sunLean.map((v, i) => mix(v, lean[i], ease * .5));
    const sun = { x: sb.x + sunLean[0], y: (wide ? sb.y + off * .3 : sb.y - off * .85) + sunLean[1], r: sb.r };
    el.sun.style.visibility = rH.bottom > sun.y - sun.r ? 'visible' : 'hidden';
    el.sun.style.width = el.sun.style.height = 2 * sun.r + 'px';
    el.sun.style.transform = `translate(${sun.x - sun.r}px, ${sun.y - sun.r}px)`;

    // The moon is the studio's: it rises once the night has fallen, then sets into a horizon the worlds rise
    // from. The morning takes it away.
    const C = wide ? { x: .66 * W, y: .5 * H, r: Math.min(.27 * W, .36 * H) } : { x: .5 * W, y: .28 * H, r: .28 * W };
    // On phones the text would cross a horizon, so there the moon sets out of sight.
    const capR = wide ? .56 * W : 1.1 * W, capH = wide ? .19 * H : -.05 * H;
    const K = { x: .5 * W, y: H - capH + capR, r: capR };
    const sinkB = ss(.8, 1, p);
    const rise = C;
    const m = mixP(mixP(rise, C, ss(.2, .42, p)), K, sinkB);
    m.y += Math.max(0, H - rC.top) * 2.5;
    const morning = rC.top < .9 * H;
    const moonA = morning || p < .34 ? 0 : 1;
    let Lt = norm([.18, .22, 1]);
    if (ptr) {   // the pointer turns the light a little, as Morfeu's star does in the studio
      const dx = ptr.x - m.x, dy = m.y - ptr.y, l = Math.hypot(dx, dy) || 1, k = Math.hypot(Lt[0], Lt[1]);
      Lt = norm([mix(Lt[0], dx / l * k, .35), mix(Lt[1], dy / l * k, .35), Lt[2]]);
    }
    mL = mL ? norm(mL.map((v, i) => mix(v, Lt[i], ease))) : Lt;

    // The worlds: out from behind the moon at nightfall, then each rises from the horizon with its chapter.
    const e = ss(.5, .78, p);
    const S = wide ? { x: .71 * W, y: .44 * H, r: Math.min(.24 * W, .33 * H) } : { x: .5 * W, y: .26 * H, r: .33 * W };
    const planets = ORB.map((o, i) => {
      let x, y, r, on, front;
      if (p < 1) {
        const ang = o.st + t * o.sp, ex = Math.cos(ang) * o.a, ey = Math.sin(ang) * o.b;
        const cs = Math.cos(o.tilt), sn = Math.sin(o.tilt);
        x = m.x + (ex * cs - ey * sn) * C.r * e;
        y = m.y - (ex * sn + ey * cs) * C.r * e;
        r = C.r * o.s * mix(.35, 1, e);
        on = e > 0 ? 1 : 0;
        front = e > .5 && sinkB < .25 && Math.sin(ang) < 0 ? 1 : 0;
      } else {
        const top = el.worlds[i].getBoundingClientRect().top;
        x = S.x; y = S.y + top * 1.04; r = S.r * (1 - .28 * clamp(-top / H, 0, 1));
        on = y + 2 * r > 0 && y - 2 * r < H ? 1 : 0; front = 0;
      }
      const target = ptr ? norm([(ptr.x - x) / r, (y - ptr.y) / r, 1.3]) : L0;
      pL[i] = norm(pL[i].map((v, k) => mix(v, target[k], ease)));
      return { x, y, r, on, front };
    });

    // Which text column the night should keep quiet behind, and which world is in view.
    let copy = null;
    activeWorld = -1;
    el.worlds.forEach((w, i) => { const r = w.getBoundingClientRect(); if (r.top < H * .5 && r.bottom > H * .5) { activeWorld = i; copy = w.querySelector('.m-copy'); } });
    if (!copy && p > .25 && p < .95) copy = el.night;

    // The DOM follows the sky.
    const nightTop = (front - 40) / band > .5;
    document.body.classList.toggle('is-night', nightTop);
    // contact-scene.js wakes the cyclops on body[data-section="contato"].
    const sec = rC.top < H * .5 ? 'contato' : (front - H * .5) / band > .6 && !morning ? 'estudio' : 'persona';
    if (sec !== section) { section = sec; document.body.dataset.section = sec; document.dispatchEvent(new CustomEvent('portfolio:sectionchange')); }
    el.stage.style.setProperty('--day', 1 - ss(.06, .18, p));
    el.stage.style.setProperty('--night', ss(.3, .44, p) * (1 - ss(.8, .9, p)));
    let tone = 't2';
    [[el.hero, 't1'], [$('#manifesto'), 't1'], [el.work, 't2'], [el.contact, 't1']].forEach(([x, t]) => { const r = x.getBoundingClientRect(); if (r.top <= 40 && r.bottom > 40) tone = t; });
    el.header.dataset.tone = tone;
    el.navNight.forEach((a, i) => a.classList.toggle('on', i === activeWorld));
    Object.assign(state, { p, front, band, m, C, P, morning, activeWorld, section });

    if (!U) return;
    const cw = Math.ceil(W / P), ch = Math.ceil(H / P);
    if (canvas.width !== cw || canvas.height !== ch) {
      canvas.width = cw; canvas.height = ch;
      canvas.style.width = cw * P + 'px'; canvas.style.height = ch * P + 'px';
    }
    Hc = ch;
    const ax = (x) => x / P, ay = (y) => Hc - y / P;
    // Juquinha breathes and flicks an ear now and then.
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
    gl.uniform1f(U.uFront, front / P);
    gl.uniform1f(U.uBand, band / P);
    gl.uniform4f(U.uMoon, ax(m.x), ay(m.y), m.r / P, moonA);
    gl.uniform3f(U.uL, ...mL);
    const catOn = morning ? 0 : ss(.36, .5, p);
    gl.uniform4f(U.uCat, Math.round(ax(m.x) - CAT_W / 2), Math.round(ay(m.y) + m.r / P - 2), catOn, catOn > .95 ? 1 : 0);
    gl.uniform4fv(U.uP, planets.flatMap((s) => [ax(s.x), ay(s.y), s.r / P, s.on]));
    gl.uniform4f(U.uPF, ...planets.map((s) => s.front));
    gl.uniform3fv(U.uPL, pL.flat());
    if (copy) {
      const r = copy.getBoundingClientRect();
      gl.uniform4f(U.uCopy, ax(r.left), ay(r.bottom), ax(r.right), ay(r.top));
    } else gl.uniform4f(U.uCopy, -1e4, -1e4, -1e4, -1e4);
    gl.uniform2f(U.uPar, 0, Math.round(sy * .04 / P * 2) / 2);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  requestAnimationFrame(frame);
})();
