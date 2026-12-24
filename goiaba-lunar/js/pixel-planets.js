/* Goiaba Lunar's worlds, drawn as true pixel art: one GLSL function per planet, plus the guava they circle, all in fixed
   palette ramps with ordered (Bayer) dithering, so a world stays pixel art at any size. universo.js paints them.
   The worlds come from the portfolio (../js/pixel-planets.js) and the guava from its archived sky
   (../arquivo/persona/js/ceu.js). Here each world also answers its app (uPulso) and can be spun by hand (uGiro).
   Cindra: the Vale dos Cantinhos, amber valleys, honey lakes, ember rivers and village lights at night.
   CommissionMatch: a painter's giant, bands of pigment dragged by a brush, a paint-swirl storm, a paper ring.
   Mangue: a mangrove world whose channels branch like stories and glow after dark.
   Sparagmos: Olympus's arena world, kept for when it comes back; no page shows it.
   ??? (misterio): a forest where a dark river meets a golden one, and the two run on without mixing.
   ??? (enigma): a kingdom half lost to a curse, its roads running from castle to castle, a citadel on its pole. */

export const RAMPS = {
  NIGHT: ['#07061a', '#0c0a22', '#130f2e', '#1b143b', '#241a48', '#2f2257', '#3b2b66', '#4a3676'],
  CIN_LAND: ['#3a1520', '#5c2224', '#843a2a', '#ad5a32', '#d17f3f', '#e9a55a', '#f6cb85', '#fff0c8'],
  CIN_LAKE: ['#2a0f2e', '#4a1640', '#6f2250', '#9a335e', '#c24f6c', '#e0787f', '#f4a79b', '#ffd6c4'],
  EMBER: ['#3a0d12', '#6e1a14', '#a8300f', '#dd5612', '#f6871e', '#ffb83a', '#ffe07a', '#fff8d6'],
  CLOUD: ['#2c2147', '#4a3a6a', '#76608f', '#a487b4', '#cbaed2', '#e8cfe2', '#f8e8f0', '#fffafc'],
  PAPER: ['#3b2d2a', '#5c4840', '#867064', '#ae9886', '#cfbca6', '#e6d6bf', '#f5ead6', '#fffaf0'],
  OCHRE: ['#3a2410', '#5e3a14', '#86561c', '#b07a26', '#d4a03a', '#ebc35c', '#f8df90', '#fff4cf'],
  ROSE: ['#3a1022', '#611a35', '#8c2848', '#b83b5a', '#dc5b72', '#f08a93', '#fbb9b6', '#ffe3dc'],
  ULTRA: ['#0e0d2e', '#171a52', '#22297a', '#2f3ca0', '#4656c0', '#6c7ad6', '#9ea6e8', '#d6dafa'],
  VIOLET: ['#1d0f30', '#33184f', '#4c2470', '#683591', '#8a4fb0', '#ad74cc', '#cfa3e3', '#efd8f6'],
  WATER: ['#050d1a', '#081628', '#0b2236', '#0f3044', '#154152', '#1d5660', '#2a6f6e', '#3e8a7c'],
  CANOPY: ['#0c140c', '#132011', '#1b2e16', '#26401c', '#335423', '#45692b', '#5d8136', '#7d9c48'],
  GLOW: ['#0b2a2a', '#0f4a40', '#147056', '#1f9a6c', '#3fc488', '#76e2a6', '#b4f5cc', '#ecfff2'],
  MIST: ['#1d2440', '#2f3a5c', '#4a587a', '#6c7c98', '#93a2b8', '#bac6d4', '#dde5ec', '#f6fafc'],
  TERRA: ['#2a0e0e', '#4a1714', '#70241a', '#963722', '#b9502c', '#d4703a', '#e8984f', '#f6c27a'],
  MARBLE: ['#3a3036', '#5b4e52', '#7e7173', '#a39696', '#c6bbb6', '#e0d8d0', '#f2ede6', '#ffffff'],
  GOLD: ['#3a2608', '#61400d', '#8a5f12', '#b38318', '#d6a82a', '#ecc84a', '#f8e27e', '#fff6c8'],
  STORM: ['#120d1c', '#1d1629', '#2a2136', '#3a2f46', '#4d4158', '#63566c', '#7c7084', '#968c9e'],
  // The river forest's leaves, as its game paints them.
  COPA: ['#08140f', '#10261a', '#1d3f28', '#35592f', '#567536', '#7a9240', '#98aa4c', '#c0c96c'],
  // The cursed kingdom, from its game's own map: plains, sea, stone, and the land it has lost.
  REINO: ['#281e21', '#3a332c', '#4a4939', '#614d38', '#726041', '#8a7a52', '#a89468', '#d7cfb8'],
  MAR: ['#10181d', '#18242a', '#223139', '#2c3d46', '#364950', '#485a5e', '#617273', '#93a3a1'],
  PEDRA: ['#141117', '#231d22', '#372f34', '#504a50', '#6c6660', '#89847c', '#aeaa9c', '#e2dcc8'],
  PERDIDO: ['#140c16', '#1f1320', '#2c1a2a', '#3b2432', '#4f323c', '#66464a', '#856966', '#a08c84'],
  ATM_PINK: ['#2a1640', '#4a2160', '#73307a', '#a04a8e', '#c86fa4', '#e59cbd', '#f6c6d8', '#fff0f6'],
  ATM_TEAL: ['#0d1f2e', '#12334a', '#1a4d63', '#24697a', '#358a8e', '#56aba0', '#8fcdb8', '#d2f0e0'],
  ATM_GOLD: ['#2a1a10', '#4a2c14', '#73441a', '#a06224', '#c88838', '#e5b05a', '#f6d68e', '#fff3d0'],
  // The guava, and the dust of its night.
  NEBULA: ['#151033', '#1e1a4c', '#28306a', '#334b88', '#5a4890', '#83458c', '#ac4c8c', '#d77aa6'],
  RIND: ['#24220f', '#3a3818', '#4f4c22', '#605d30', '#7f7a33', '#958f36', '#b1aa3f', '#cfc767'],
  FLESH: ['#4a0f33', '#6f1244', '#99175a', '#cc1b71', '#e0266f', '#ed3272', '#fa6187', '#ff9fb4'],
  PALE: ['#4d2440', '#7a3c5a', '#a85f77', '#d08b98', '#eab3b4', '#f8d4c9', '#fff0e2', '#fffaf3'],
  SEED: ['#3a2620', '#5e4232', '#86664a', '#ad8c66', '#d5bda0', '#ead6b4', '#fbecd0', '#fffaf0'],
  LAV: ['#22183f', '#3a2a63', '#574089', '#7a5cb0', '#9e7fd6', '#cca7f1', '#e4d0ff', '#fbf6ff'],
  STAR: ['#3a2a60', '#5d4790', '#8a6cc0', '#b9a0e6', '#e1cff8', '#f6e9ff', '#fff7ea', '#ffffff'],
  PINK: ['#3a1030', '#6a1f4f', '#9a3070', '#c4508e', '#e07aa8', '#efabc3', '#ffd3e2', '#fff4f8'],
  // Each world's sky, from the zenith to the glow at the bottom (the portfolio's ceu.js).
  CEU_GOIABA: ['#07061a', '#0b0920', '#100c29', '#161033', '#1e123d', '#2a1647', '#3b1a52', '#5a2263'],
  CEU_CINDRA: ['#1a0a1c', '#240d22', '#331127', '#4a1526', '#6a1c1c', '#98300f', '#dd5612', '#ffb83a'],
  CEU_MANGUE: ['#050d1a', '#071424', '#0a1d30', '#0d293c', '#113847', '#174c58', '#2a6f6e', '#76bfa0'],
  CEU_COMMISSIONMATCH: ['#0e0d2e', '#13133f', '#171a52', '#1f2569', '#2a3488', '#3f4fb4', '#b05a9a', '#f8c878'],
  CEU_MISTERIO: ['#0c0914', '#120d1c', '#181322', '#1d1629', '#2a2136', '#3a2f46', '#5a4a52', '#a08050'],
  // CommissionMatch's pigments: they start as its old bands and take the colours of the painting in focus (universo.js).
  TINTA0: ['#3b2d2a', '#5c4840', '#867064', '#ae9886', '#cfbca6', '#e6d6bf', '#f5ead6', '#fffaf0'],
  TINTA1: ['#3a2410', '#5e3a14', '#86561c', '#b07a26', '#d4a03a', '#ebc35c', '#f8df90', '#fff4cf'],
  TINTA2: ['#3a1022', '#611a35', '#8c2848', '#b83b5a', '#dc5b72', '#f08a93', '#fbb9b6', '#ffe3dc'],
  TINTA3: ['#0e0d2e', '#171a52', '#22297a', '#2f3ca0', '#4656c0', '#6c7ad6', '#9ea6e8', '#d6dafa'],
  TINTA4: ['#1d0f30', '#33184f', '#4c2470', '#683591', '#8a4fb0', '#ad74cc', '#cfa3e3', '#efd8f6'],
};
export const ROWS = Object.keys(RAMPS);
export const KINDS = { cindra: 0, commissionmatch: 1, mangue: 2, sparagmos: 3, misterio: 4, enigma: 5 };

// What every shader here needs: the ramps, the dither and the noise.
export const TINTAS = `
uniform sampler2D uPlanetPal;   // 8 steps wide, one row per ramp
${ROWS.map((name, i) => `const int P_${name} = ${i};`).join('\n')}
float pth;   // this pixel's Bayer threshold, set by the caller
vec3 ppal(int row, int i) { return texelFetch(uPlanetPal, ivec2(clamp(i, 0, 7), row), 0).rgb; }
vec3 pramp(int row, float v) {
float f = clamp(v, 0., 1.) * 7.;
float i = floor(f);
if (f - i > pth) i += 1.;
return ppal(row, int(min(i, 7.)));
}
float ph31(vec3 p) { p = fract(p * .1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
float pnoise(vec3 p) {
vec3 i = floor(p), f = fract(p);
f = f * f * (3. - 2. * f);
return mix(mix(mix(ph31(i), ph31(i + vec3(1, 0, 0)), f.x), mix(ph31(i + vec3(0, 1, 0)), ph31(i + vec3(1, 1, 0)), f.x), f.y),
           mix(mix(ph31(i + vec3(0, 0, 1)), ph31(i + vec3(1, 0, 1)), f.x), mix(ph31(i + vec3(0, 1, 1)), ph31(i + vec3(1, 1, 1)), f.x), f.y), f.z);
}
float pfbm(vec3 p, int oct) {
float s = 0., a = .5, n = 0.;
for (int i = 0; i < 6; i++) {
  if (i >= oct) break;
  s += a * pnoise(p); n += a;
  p = p * 2.03 + vec3(1.7, 9.2, 4.1);
  a *= .5;
}
return s / n;
}
`;

export const PLANETAS = `
uniform float uPulso;   // the world just answered its app: 1 fading to 0
uniform float uGiro;    // how far the visitor has spun it by hand, radians
vec3 protY(vec3 p, float a) { float c = cos(a), s = sin(a); return vec3(c * p.x + s * p.z, p.y, -s * p.x + c * p.z); }
vec3 protZ(vec3 p, float a) { float c = cos(a), s = sin(a); return vec3(c * p.x - s * p.y, s * p.x + c * p.y, p.z); }
// Lit shade on a ramp: base 0..1 is the material, lam the light.
float plit(float base, float lam) { return base * (.52 + .5 * pow(max(lam, 0.), .65)) + .05; }

// A flat ring around the planet: roll in the screen, open = how far it tilts toward us (radians).
struct PRing { float rin, rout, roll, open; };
PRing pring(int kind) {
if (kind == 1) return PRing(1.34, 2.02, -.32, .3);
if (kind == 3) return PRing(1.42, 1.62, .22, .2);
return PRing(0., 0., 0., 0.);
}
// Where a screen point lands on the ring plane: (u, v) in planet radii, z toward the viewer.
vec3 pringAt(PRing g, vec2 d) {
float cr = cos(g.roll), sr = sin(g.roll), so = sin(g.open), co = cos(g.open);
vec2 q = vec2(cr * d.x + sr * d.y, -sr * d.x + cr * d.y);
float v = q.y / so;
return vec3(q.x, v, -v * co);
}
vec3 pringNormal(PRing g) {
float cr = cos(g.roll), sr = sin(g.roll), so = sin(g.open), co = cos(g.open);
return normalize(cross(vec3(cr, sr, 0.), vec3(-sr * so, cr * so, -co)));
}
vec4 pringColor(int kind, PRing g, vec3 rp, float t, vec3 L, float px) {
float rad = length(rp.xy);
if (rad < g.rin || rad > g.rout) return vec4(0.);
float ang = atan(rp.y, rp.x);
// The ring point in view space, to test the planet's shadow on it.
float cr = cos(g.roll), sr = sin(g.roll), so = sin(g.open), co = cos(g.open);
vec3 P = rp.x * vec3(cr, sr, 0.) + rp.y * vec3(-sr * so, cr * so, -co);
float along = dot(P, L);
bool shadow = along < 0. && length(P - along * L) < 1.;
float tilt = .55 + .45 * abs(dot(pringNormal(g), L));
if (kind == 1) {
  // A paper ring dabbed with brush marks; a lane of rose paint near its outer edge.
  float k = (rad - g.rin) / (g.rout - g.rin);
  if (abs(k - .36) < .045) return vec4(0.);   // the gap
  float dash = pnoise(vec3(ang * 9. - t * .08, rad * 7., 3.));
  int row = k > .74 && k < .86 ? P_TINTA2 : P_PAPER;
  float v = (.55 + .3 * dash - .18 * abs(k - .5)) * tilt;
  if (dash < .3) v -= .16;
  return vec4(shadow ? pramp(P_NIGHT, .5 + .2 * v) : pramp(row, v), 1.);
}
// Sparagmos: a thin band of gold debris, with a darker lane down its middle.
float k = (rad - g.rin) / (g.rout - g.rin);
float deb = pnoise(vec3(ang * 22. + t * .05, k * 2., 7.));
if (deb < .3 || abs(k - .5) < .12) return vec4(0.);
float v = (.56 + .3 * deb) * tilt;
return vec4(shadow ? pramp(P_NIGHT, .55) : pramp(P_GOLD, v), 1.);
}

// The citadel on the kingdom's north pole. It is built on the ground: every tower has its place round the pole and goes
// about with the world, before and behind the others. d as in pixelPlanet; a: how far the world has turned; the result's
// a is 0 where there is nothing.
const float INCLINADO = .1, MURO = .42;
float giroReino(float t) { return 2.6 - t * .22 - uGiro; }
vec4 cidadela(vec2 d, float R, float a, float t) {
  float x = d.x, h = d.y - 1., horizonte = sqrt(max(0., 1. - x * x)) - 1., dente = max(.03, 1. / R), pedra = .14 * (pnoise(vec3(d * R * .45, 2.)) - .5), perto = -9.;
  vec4 cor = vec4(0.);
  if (abs(x) < MURO) {   // the near side of the wall, with a gate at either end of the road through it
    float z = sqrt(MURO * MURO - x * x), volta = (atan(z, x) - a) / 6.2831853;
    if (h > sqrt(1. - MURO * MURO) - 1.02 && h < .08 - dente * step(.5, fract(volta * 22.))) {
      bool porta = abs(fract(volta * 2.) - .5) * 3.14159 * MURO < .05 && h < .0;
      cor = vec4(porta ? pramp(P_EMBER, .52) : pramp(P_PEDRA, .42 - .2 * x / MURO + pedra), 1.);
      perto = z;
    }
  }
  // Each tower: how far from the pole, its bearing, half width and top; then its spire. The keep is first, on the pole.
  const vec4 T[7] = vec4[7](vec4(0., 0., .1, .56), vec4(.23, .6, .055, .46), vec4(.23, 3.4, .06, .4), vec4(MURO, .2, .07, .2), vec4(MURO, 1.75, .065, .26), vec4(MURO, 3.3, .075, .18), vec4(MURO, 4.9, .065, .23));
  const float PONTA[7] = float[7](.26, .16, .14, 0., 0., 0., 0.);
  for (int i = 0; i < 7; i++) {
    vec4 q = T[i];
    float cz = q.x * sin(q.y + a), u = (x - q.x * cos(q.y + a)) / q.z;
    if (abs(u) > 1.) continue;
    float frente = sqrt(1. - u * u), z = cz + q.z * frente;
    if (z < perto || h < (cz > 0. ? sqrt(1. - q.x * q.x) - 1.02 : horizonte)) continue;
    float volta = (atan(frente, u) - a) / 6.2831853, v = .5 - .24 * u + pedra - (cz < -.05 ? .1 : 0.);
    if (h < q.w - (PONTA[i] > 0. ? 0. : dente * step(.5, fract(volta * 8.)))) {
      bool janela = h > .1 && fract(h / .15) > .62 && abs(fract(volta * 4. + float(i) * .37) - .5) < .17 && R > 14.;
      cor = vec4(janela ? pramp(P_EMBER, .5 + .12 * sin(t * 2.2 + float(i) * 2. + floor(h / .15) * 3.)) : pramp(P_PEDRA, v), 1.);
    } else if (h < q.w + PONTA[i] * (1. - abs(u) * .86)) cor = vec4(pramp(P_PERDIDO, .42 - .3 * u), 1.);
    else continue;
    perto = z;
  }
  return cor;
}

// One world. d: the pixel from the planet's centre in planet radii (y up); R: radius in art pixels;
// t: seconds; L: the light, toward the viewer in z. Returns the colour and whether the pixel is the planet's.
vec4 pixelPlanet(int kind, vec2 d, float R, float t, vec3 L) {
float px = 1. / max(R, 1.);
float r = length(d);
// Only as much detail as the pixels can hold: finer noise would boil instead of turning.
bool longe = R < 30.;
int o4 = longe ? 2 : R < 64. ? 3 : R < 150. ? 4 : 5, o3 = longe ? 2 : 3;
if (kind == 5 && d.y > .7) {
  vec4 polo = cidadela(vec2(cos(INCLINADO) * d.x - sin(INCLINADO) * d.y, sin(INCLINADO) * d.x + cos(INCLINADO) * d.y), R, giroReino(t), t);
  if (polo.a > 0.) return polo;
}
PRing g = pring(kind);
bool ringed = g.rout > 0.;
vec3 rp = ringed ? pringAt(g, d) : vec3(0.);
if (ringed && rp.z > 0.) {
  vec4 front = pringColor(kind, g, rp, t, L, px);
  if (front.a > 0.) return front;
}
if (r > 1.) {
  if (ringed && rp.z <= 0.) {
    vec4 back = pringColor(kind, g, rp, t, L, px);
    if (back.a > 0.) return back;
  }
  // The atmosphere: a few pixels of light on the lit limb.
  float e = (r - 1.) / px;
  float toward = clamp(dot(normalize(d), normalize(L.xy + 1e-4)) * .7 + L.z * .5 + .25, 0., 1.);
  int atm = kind == 2 ? P_ATM_TEAL : kind == 4 ? P_ATM_GOLD : kind == 5 ? P_PEDRA : P_ATM_PINK;
  if (e < 1.) return vec4(pramp(atm, .2 + .55 * toward), 1.);
  if (e < 3. && toward * (1. - (e - 1.) / 2.) > pth * .9) return vec4(pramp(atm, .1 + .3 * toward), 1.);
  return vec4(0.);
}
vec3 N = vec3(d, sqrt(max(0., 1. - r * r)));
float lam = dot(N, L);
bool day = lam + (pth - .5) * .2 > 0.;
float limb = 1. - .35 * pow(1. - N.z, 3.);
vec3 col;
float spinA, tilt;
// West to east, like Earth: what faces us moves left to right.
if (kind == 0) { tilt = .32; spinA = -t * .34; }
else if (kind == 1) { tilt = -.32; spinA = -t * .42; }
else if (kind == 2) { tilt = .18; spinA = 2. - t * .3; }
else if (kind == 3) { tilt = -.26; spinA = 4. - t * .33; }
else if (kind == 4) { tilt = .16; spinA = .87 - t * .26; }
else { tilt = -INCLINADO; spinA = giroReino(t) + uGiro; }
spinA -= uGiro;
vec3 o = protY(protZ(N, -tilt), spinA);
vec3 oc = protY(protZ(N, -tilt), spinA * 1.12 + 1.3);   // clouds run a little ahead of the ground
float lon = atan(o.z, o.x), lat = asin(clamp(o.y, -1., 1.));
// The ring's shadow across the planet.
bool ringShade = false;
if (ringed) {
  vec3 n = pringNormal(g);
  float dn = dot(L, n);
  if (abs(dn) > .02) {
    float s = -dot(N, n) / dn;
    if (s > 0.) { vec3 H = N + s * L; float hr = length(H); ringShade = hr > g.rin && hr < g.rout; }
  }
}

if (kind == 0) {
  // ---- Cindra ----
  vec3 w = o * 1.7 + .34 * vec3(pfbm(o * 2.6 + 1., o3), pfbm(o * 2.6 + 7., o3), pfbm(o * 2.6 + 13., o3));
  float h = pfbm(w * 1.2, o4);
  bool lake = h < .41;
  float river = abs(pfbm(o * 3.4 + 31., o3) - .5);
  bool ember = !lake && river < .009 + px * .3 + .016 * uPulso;
  float cl = pfbm(oc * 2.4 + vec3(0., t * .02, 0.), o4);
  float nuv = longe ? .67 : .62;
  bool cloud = cl > nuv;
  bool clShade = !cloud && pfbm(protY(oc, -.07) * 2.4 + vec3(0., t * .02, 0.), o4) > nuv;
  float terrace = floor((h - .41) / .055);
  if (day) {
    float lit = plit(1., lam) * limb;
    if (lake) {
      float spec = pow(max(dot(reflect(-L, N), vec3(0, 0, 1)), 0.), 16.);
      col = pramp(P_CIN_LAKE, (h > .38 ? .6 : .46) * lit + spec * .55);
    } else if (ember) col = pramp(P_EMBER, .66 + .26 * lit + .2 * uPulso);
    else col = pramp(P_CIN_LAND, (.36 + .1 * terrace) * lit);
    if (clShade) col = pramp(lake ? P_CIN_LAKE : P_CIN_LAND, .2 * lit + .06);
    if (cloud) col = pramp(P_CLOUD, (cl > .66 ? .86 : .7) * lit + .08);
  } else {
    col = pramp(P_NIGHT, .2 + .2 * N.z + (lake ? -.05 : .03));
    if (ember) col = pramp(P_EMBER, .42 + .22 * pnoise(vec3(lon * 7., lat * 7., t * .5)));
    // The valley's villages keep their windows lit.
    vec2 gp = vec2(lon, lat) * (longe ? 5. : 10.);
    vec2 cell = floor(gp);
    float hv = ph31(vec3(cell, 7.));
    vec2 f = fract(gp);
    if (!lake && hv < .34 + .4 * uPulso && f.x < .34 && f.y < .4) col = pramp(P_EMBER, fract(t * .3 + hv * 13.) < .86 ? .84 : .64);
    if (cloud) col = pramp(P_NIGHT, .46 + .18 * N.z);
  }
} else if (kind == 1) {
  // ---- CommissionMatch ----
  float warp = pfbm(o * vec3(1.3, 3., 1.3) + vec3(t * .012, 0., 0.), o4);
  float b = o.y * 3. + (warp - .5) * .85 + .2 * sin(lon * 2. + o.y * 4.) + .1 * sin(lon * 5. + 1.) + 10.;
  // The paint-swirl storm: a vortex drags the bands around itself.
  vec3 sc = normalize(vec3(cos(.4), .42, sin(.4)));
  float sd = acos(clamp(dot(o, sc), -1., 1.));
  if (sd < .4) {
    float sw = 1. - sd / .4;
    b += sw * sw * (2.2 + 2. * uPulso) * sin(atan(o.y - sc.y, dot(o - sc, normalize(vec3(-sc.z, 0., sc.x)))) + t * .25);
  }
  float band = mod(floor(b), 5.);
  int row = P_TINTA0 + int(band);
  float within = fract(b);
  float hair = pnoise(vec3(o.x * 4. + warp * 3., o.z * 4., b * (longe ? 5. : 16.)));   // the bristles of the brush
  float base = .52 + .22 * (hair - .5) + .12 * sin(within * 3.1416) - (within < .07 ? .16 : 0.);
  if (sd < .13) { row = P_TINTA0; base = .92; }
  // Dabs left by a loaded brush, wider than they are tall.
  for (int i = 0; i < 5; i++) {
    float fi = float(i), a = fi * 1.31 + .9;
    vec3 dc = normalize(vec3(cos(a), .62 * sin(fi * 2.4), sin(a)));
    vec3 dv = o - dc;
    float dd = length(vec3(dv.x, dv.y * 2.2, dv.z));
    if (dd < .2) { row = i == 1 || i == 4 ? P_TINTA2 : i == 2 ? P_TINTA3 : P_TINTA1; base = dd > .15 ? .36 : .74; }
  }
  if (day) col = pramp(row, plit(base, lam) * limb);
  else col = pramp(P_NIGHT, .2 + .22 * N.z + .1 * (base - .5));
} else if (kind == 2) {
  // ---- Mangue ----
  vec3 w = o * 1.5 + .44 * vec3(pfbm(o * 2.3, o3), pfbm(o * 2.3 + 5., o3), pfbm(o * 2.3 + 9., o3));
  float land = pfbm(w * 1.4 + 3., o4);
  float r1 = 1. - abs(2. * pfbm(w * 1.9 + 11., o4) - 1.);
  float r2 = 1. - abs(2. * pfbm(w * 4.4 + 17., o3) - 1.);
  bool isLand = land > .43;
  float cw = .06 + px * 1.4;
  bool chan = isLand && (r1 > 1. - cw || (r2 > 1. - cw * .8 && r1 > .6));
  float mist = pfbm(oc * 2.2 + vec3(t * .015, 0., 0.), o4);
  bool fog = mist > (longe ? .7 : .66);
  float onda = uPulso > 0. ? max(0., 1. - abs(lat - mix(-1.7, 1.7, uPulso)) * 2.2) : 0.;
  if (day) {
    float lit = plit(1., lam) * limb;
    if (!isLand) {
      float spec = pow(max(dot(reflect(-L, N), vec3(0, 0, 1)), 0.), 20.);
      col = pramp(P_WATER, (land > .4 ? .5 : .32) * lit + spec * .7);
    } else if (chan) col = pramp(P_WATER, .82 * lit + .12);
    else col = pramp(P_CANOPY, (.36 + .11 * floor((land - .43) / .05)) * lit);
    if (chan && onda > .05) col = pramp(P_GLOW, .4 + .6 * onda);
    if (fog) col = pramp(P_MIST, (mist > .7 ? .74 : .6) * lit + .06);
  } else {
    col = pramp(isLand ? P_NIGHT : P_WATER, isLand ? .2 + .2 * N.z : .1 + .1 * N.z);
    // After dark every branch of every story glows.
    if (chan) col = pramp(P_GLOW, .44 + .28 * pnoise(vec3(lon * 5., lat * 5., t * .4)) + (r1 > 1. - cw ? .14 : 0.) + .4 * onda);
    else if (isLand && ph31(floor(vec3(lon * 30., lat * 30., floor(t * 1.5)))) > .986) col = pramp(P_GLOW, .9);
    if (fog) col = pramp(P_NIGHT, .42 + .18 * N.z);
  }
} else if (kind == 4) {
  // ---- ??? (misterio) ----
  // Past the meeting (lon CL) the dark and the golden river run on side by side without mixing.
  const float CL = .5;
  float dl = mod(lon - CL + 3.14159, 6.28318) - 3.14159;
  float c = .09 * sin(lon * 3. + 1.) + .16 * (pfbm(o * 2.6 + 21., o3) - .5), rw = .045 + px * .6;
  int river = 0;   // 1 dark, 2 golden
  if (dl < 0.) {
    float k = -dl, w = rw * (1. - smoothstep(1.4, 2.9, k));   // thinner toward the springs
    float da = abs(lat - (c + .34 * k)), db = abs(lat - (c - .34 * k));
    if (min(da, db) < w) river = da < db ? 1 : 2;
  } else {
    float e = lat - c, w = 2. * rw * (1. - smoothstep(2., 3.3, dl));
    if (abs(e) < w) river = e > 0. ? 1 : 2;
  }
  float h = pfbm(o * 2.4 + 3., o4), copas = pnoise(o * 17.);
  float mist = pfbm(oc * vec3(2., 4.4, 2.) + vec3(t * .02, 0., 0.), o3);
  bool veil = mist > .66;
  if (day) {
    float lit = plit(1., lam) * limb;
    if (river == 1) col = pramp(P_WATER, .3 + .3 * lit + .5 * pow(max(dot(reflect(-L, N), vec3(0, 0, 1)), 0.), 18.));
    else if (river == 2) col = pramp(P_GOLD, .36 + .34 * lit);
    else col = pramp(P_COPA, (.4 + .11 * floor((h - .36) / .07) + (longe ? 0. : .22 * (copas - .5))) * lit);
    if (veil) col = pramp(P_CLOUD, (mist > .7 ? .84 : .68) * lit + .06);
  } else {
    col = pramp(P_NIGHT, .16 + .18 * N.z);
    if (river == 1) col = pramp(P_WATER, .16 + .1 * N.z);
    if (river == 2) col = pramp(P_GOLD, .2 + .06 * pnoise(vec3(lon * 9., lat * 9., t * .3)));
    if (river == 0 && ph31(floor(vec3(lon * 34., lat * 34., floor(t * 1.5)))) > .985) col = pramp(P_GOLD, .86);   // fireflies
    if (veil) col = pramp(P_NIGHT, .4 + .18 * N.z);
  }
} else if (kind == 5) {
  // ---- ??? (enigma) ----
  float h = pfbm(o * 1.7 + 31., o4), serra = pfbm(o * 5.2 + 4., o4) + .34 * smoothstep(.25, .8, lat);
  bool terra = h > .43, costa = terra && h < .443 + px * .3, monte = terra && serra > .7;
  bool perdido = sin(lon + .6) + 1.5 * (pfbm(o * 3. + 60., o3) - .5) > .1;   // the curse holds half of it
  // Roads: two that go round it and one that crosses them, dotted, with a castle every so often.
  float r1 = lat - .3 * sin(lon * 2. + .4) - .08 * sin(lon * 5.), r2 = lat + .34 + .2 * sin(lon * 3. + 2.), r3 = sin(lon * 1.5 + lat * 1.3);
  float rw = .011 + px * .45;
  bool estrada = terra && !longe && (min(abs(r1), abs(r2)) < rw || abs(r3) < rw * 1.4) && fract((lon + lat) * 13.) < .66;
  float passo = fract(lon * 1.2732 + .3) - .5, lado = .038 + px * .5;
  bool castelo = terra && !longe && abs(passo) / 1.2732 < lado && min(abs(r1), abs(r2)) < lado;
  float fumo = pfbm(oc * vec3(1.6, 4.4, 1.6) + vec3(t * .02, 0., 0.), o3);
  if (day) {
    float lit = plit(1., lam) * limb;
    int chao = perdido ? P_PERDIDO : P_REINO;
    if (!terra) col = pramp(P_MAR, (h > .4 ? .62 : .44) * lit + .3 * pow(max(dot(reflect(-L, N), vec3(0, 0, 1)), 0.), 18.));
    else if (costa) col = pramp(P_MAR, .95 * lit);
    else if (monte) col = pramp(P_PEDRA, (serra > .78 ? (perdido ? .66 : .98) : .46) * lit);
    else col = pramp(chao, ((perdido ? .28 : .46) + .09 * min(3., floor((h - .43) / .05))) * lit);
    if (estrada) col = pramp(perdido ? P_PERDIDO : P_GOLD, (perdido ? .78 : .8) * lit);
    if (castelo) col = pramp(P_PEDRA, passo < 0. ? 1. * lit : .2);
    if (fumo > .69) col = pramp(P_PEDRA, (fumo > .73 ? .56 : .42) * lit);
  } else {
    col = terra ? pramp(P_NIGHT, .18 + .16 * N.z) : pramp(P_MAR, .1 + .12 * N.z);
    if (castelo) col = pramp(perdido ? P_EMBER : P_GOLD, .62 + .12 * sin(t * 2. + lon * 9.));   // the ones still held, and the ones lost
    if (fumo > .69) col = pramp(P_NIGHT, .34 + .14 * N.z);
  }
} else {
  // ---- Sparagmos ----
  float h = pfbm(o * 2., o4);
  bool marble = pfbm(o * 1.2 + 40., o4) > .61;
  float vein = abs(fract(pfbm(o * 4. + 3., o3) * 6.) - .5);
  // Craters from a 3D cell pattern: a lit rim toward the light, a shadowed floor.
  vec3 cp = o * 2.8;
  vec3 ci = floor(cp);
  float rim = 9., rimLit = 0., floorIn = 0.;
  for (int z = -1; z <= 1; z++) for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
    vec3 c = ci + vec3(x, y, z);
    if (ph31(c + 3.) > .4) continue;
    vec3 ctr = c + vec3(ph31(c), ph31(c + 1.), ph31(c + 2.));
    float rad = .16 + .2 * ph31(c + 9.);
    vec3 dv = cp - ctr;
    float dd = length(dv);
    float e = abs(dd - rad);
    if (e < rim) { rim = e; rimLit = dot(normalize(dv), protY(protZ(L, -tilt), spinA)); }
    if (dd < rad) floorIn = 1.;
  }
  float rw = .045 + px * 1.2;
  vec3 ac = normalize(vec3(cos(2.2), .18, sin(2.2)));
  float ad = acos(clamp(dot(o, ac), -1., 1.));
  bool arenaRim = abs(ad - .3) < .04 + px;
  bool arenaFloor = ad < .3;
  vec3 east = normalize(vec3(-ac.z, 0., ac.x));
  float column = step(.5, fract(atan(dot(o - ac, cross(ac, east)), dot(o - ac, east)) * 20. / 6.2831853));
  float storm = pfbm(oc * 2.5 + vec3(0., 0., t * .02), o4);
  bool cloud = storm > .64;
  float bolt = ph31(vec3(floor(oc.xz * 4.), floor(t * 3.)));
  if (day) {
    float lit = plit(1., lam) * limb;
    if (arenaRim) col = pramp(P_MARBLE, (column > .5 ? .9 : .52) * lit);
    else if (arenaFloor) col = pramp(P_OCHRE, (ad < .27 ? .58 : .4) * lit);
    else if (marble) col = pramp(P_MARBLE, (vein < .07 ? .5 : .8) * lit);
    else {
      float v = .36 + .1 * floor((h - .4) / .06);
      if (rim < rw) v += rimLit > 0. ? .22 : -.12;
      else if (floorIn > .5) v -= .1;
      col = pramp(P_TERRA, v * lit);
    }
    if (cloud) col = pramp(P_STORM, (storm > .69 ? .78 : .6) * lit + .12);
  } else {
    col = pramp(P_NIGHT, .2 + .22 * N.z);
    if (arenaRim && column > .5) col = pramp(P_GOLD, .58);   // torches round the arena
    if (cloud) col = pramp(P_STORM, .24 + .2 * N.z);
  }
  // Zeus's lightning, mostly seen on the night side.
  if (cloud && bolt > .962) col = pramp(P_GOLD, .84 + .16 * (bolt - .962) / .038);
}
if (ringShade && day) col = mix(col, pramp(P_NIGHT, .55), .55);
// A one-pixel highlight on the lit limb keeps the silhouette crisp.
if (1. - r < px * 1.1 && lam > .25) col = mix(col, vec3(1.), .18);
return vec4(col, 1.);
}`;

// The guava, a cut slice lit like tonight's moon. d and R as in pixelPlanet; uCopia keeps seeds away from the words
// written on it (in planet radii: left, bottom, right, top), uClaro lifts the flesh so those words read;
// uCasca thins the rind, which would be a wall on a guava as big as the screen.
export const GOIABA = `
uniform vec4 uCopia;
uniform float uClaro, uCasca;
float gseed(vec2 d, float R, float rs, float n, float off) {
  if (R < 20.) return 0.;   // on the small moon they would be all there is
  float k = floor(atan(d.y, d.x) / 6.2831853 * n - off + .5);
  float ak = (k + off) / n * 6.2831853 + (ph31(vec3(k, n, 1.)) - .5) * .06;
  vec2 u = vec2(cos(ak), sin(ak)), c = u * (rs + (ph31(vec3(n, k, 2.)) - .5) * .025), v = (d - c) * R;
  float sz = max(1.5, R * .03), m = .06;
  if (c.x > uCopia.x - m && c.x < uCopia.z + m && c.y > uCopia.y - m && c.y < uCopia.w + m) return 0.;
  float along = dot(v, u), across = dot(v, vec2(-u.y, u.x));
  float e = along * along / (sz * sz * 2.4) + across * across / (sz * sz);
  if (e < 1.) return across > .3 && along > -.5 ? 3. : 2.;
  return e < 1.9 ? 1. : 0.;
}
vec4 goiaba(vec2 d, float R, float t, vec3 L) {
  float r = length(d), py = floor(d.y * R);
  if (r > 1.) {
    float e = (r - 1.) * R, toward = clamp(max(dot(d / r, L.xy), 0.) + max(L.z, 0.) * .7, 0., 1.);
    if (e < 1.) return vec4(pramp(P_LAV, .3 + .55 * toward), 1.);
    float g = exp(-e / (min(R, 130.) * .17)) * (.3 + .7 * toward) * (.7 + .3 * L.z);
    if (mod(py, 2.) < 1.) { if (g > .1 + pth * .3) return vec4(pramp(P_LAV, .06 + g * .45), 1.); }
    else if (g > .5 + pth * .3) return vec4(pramp(P_LAV, .04 + g * .3), 1.);
    return vec4(0.);
  }
  vec3 N = vec3(d, sqrt(1. - r * r));
  float lam = dot(N, L), base;
  int row = P_FLESH;
  bool brilho = false;
  if (r > 1. - .115 * uCasca) {
    row = P_RIND;
    base = .48 + .5 * (pfbm(vec3(d * 7., 2.), 4) - .5) + (ph31(vec3(floor(d * R), 7.)) < .06 ? .14 : 0.);
  } else if (r > 1. - .16 * uCasca) { row = P_PALE; base = .8; }
  else {
    base = .7 + .22 * (pfbm(vec3(d * 5., 5.), 4) - .5) - .14 * smoothstep(.42, 0., r);
    if (ph31(vec3(floor(d * R), 3.)) < .05) base -= .12;
    float sd = max(gseed(d, R, .58, 13., 0.), gseed(d, R, .735, 17., .5));
    if (sd > 1.5) { row = P_SEED; base = sd > 2.5 ? .86 : .62; }
    else if (sd > .5) base -= .22;
    vec2 sc = d * R + 1024., cell = floor(sc / 9.);
    float hs = ph31(vec3(cell, 19.));
    if (row == P_FLESH && hs < .16 && uClaro < .5) {
      vec2 ad = abs(floor(sc) - (cell * 9. + 2. + floor(vec2(ph31(vec3(cell, 2.)), ph31(vec3(cell, 5.))) * 5.)));
      if (.5 + .5 * sin(t * (1. + hs * 9.) + hs * 70.) > .45 && ((ad.x < .5 && ad.y < 1.5) || (ad.y < .5 && ad.x < 1.5))) { row = P_SEED; base = ad.x + ad.y < .5 ? 1. : .8; brilho = true; }
    }
  }
  if (lam + (pth - .5) * .12 > 0.) {
    float spec = pow(max(dot(reflect(-L, N), vec3(0, 0, 1)), 0.), 10.) * .22;
    float v = brilho ? base : base * (.56 + .44 * pow(max(lam, 0.), .55)) + spec;
    if (row == P_FLESH) v = mix(v, .85 + .14 * (base - .7), uClaro);
    return vec4(pramp(row, v), 1.);
  }
  return vec4(pramp(P_NIGHT, .1 + .18 * N.z + (row == P_RIND ? .07 : row == P_SEED ? .09 : 0.)), 1.);
}`;
