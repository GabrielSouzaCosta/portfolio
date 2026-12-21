/* Goiaba Lunar's worlds, drawn as true pixel art: one GLSL function per project planet, shared by the
   studio sky (js/studio-scene.js) and the galaxy (js/galaxy-scene.js). Each world turns on its own axis
   with its own clouds, night lights, atmosphere and, for two of them, a ring, all in fixed palette ramps
   with ordered (Bayer) dithering, so a planet stays pixel art at any size.
   Cindra: the Vale dos Cantinhos, amber valleys, honey lakes, ember rivers and village lights at night.
   CommissionMatch: a painter's giant, bands of pigment dragged by a brush, a paint-swirl storm, a paper ring.
   Mangue: a mangrove world whose channels branch like stories and glow after dark.
   Sparagmos: Olympus's arena world, terracotta and marble, a colosseum crater, storms with Zeus's lightning.
   ??? (misterio): a world under a storm veil. Beneath it a dark river meets a golden one and a giant tree stands on
   the bank, a light on in its roots. The veil lifts with uSinal (0..1), which stays at 0 on this page.
   window.PixelPlanets = { RAMPS, view(canvas, kind) }. */
(() => {
  'use strict';

  const RAMPS = {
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
    ATM_PINK: ['#2a1640', '#4a2160', '#73307a', '#a04a8e', '#c86fa4', '#e59cbd', '#f6c6d8', '#fff0f6'],
    ATM_TEAL: ['#0d1f2e', '#12334a', '#1a4d63', '#24697a', '#358a8e', '#56aba0', '#8fcdb8', '#d2f0e0'],
    ATM_GOLD: ['#2a1a10', '#4a2c14', '#73441a', '#a06224', '#c88838', '#e5b05a', '#f6d68e', '#fff3d0'],
  };
  const ROWS = Object.keys(RAMPS);
  const KINDS = { cindra: 0, commissionmatch: 1, mangue: 2, sparagmos: 3, misterio: 4 };

  const GLSL = `
${ROWS.map((name, i) => `const int P_${name} = ${i};`).join('\n')}
float pth;   // this pixel's Bayer threshold, set by the caller
uniform float uSinal;   // how far the unknown world's veil has lifted, 0..1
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
    int row = k > .74 && k < .86 ? P_ROSE : P_PAPER;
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

// One world. d: the pixel from the planet's centre in planet radii (y up); R: radius in art pixels;
// t: seconds; L: the light, toward the viewer in z. Returns the colour and whether the pixel is the planet's.
vec4 pixelPlanet(int kind, vec2 d, float R, float t, vec3 L) {
  float px = 1. / max(R, 1.);
  float r = length(d);
  // Only as much detail as the pixels can hold: finer noise would boil instead of turning.
  bool longe = R < 30.;
  int o4 = longe ? 2 : R < 64. ? 3 : 4, o3 = longe ? 2 : 3;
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
    int atm = kind == 2 ? P_ATM_TEAL : kind == 4 ? P_ATM_GOLD : P_ATM_PINK;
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
  else { tilt = .16; spinA = .87 - t * .26; }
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
    bool ember = !lake && river < .009 + px * .3;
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
      } else if (ember) col = pramp(P_EMBER, .66 + .26 * lit);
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
      if (!lake && hv < .34 && f.x < .34 && f.y < .4) col = pramp(P_EMBER, fract(t * .3 + hv * 13.) < .86 ? .84 : .64);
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
      b += sw * sw * 2.2 * sin(atan(o.y - sc.y, dot(o - sc, normalize(vec3(-sc.z, 0., sc.x)))) + t * .25);
    }
    float band = mod(floor(b), 5.);
    int row = band < 1. ? P_PAPER : band < 2. ? P_OCHRE : band < 3. ? P_ROSE : band < 4. ? P_ULTRA : P_VIOLET;
    float within = fract(b);
    float hair = pnoise(vec3(o.x * 4. + warp * 3., o.z * 4., b * (longe ? 5. : 16.)));   // the bristles of the brush
    float base = .52 + .22 * (hair - .5) + .12 * sin(within * 3.1416) - (within < .07 ? .16 : 0.);
    if (sd < .13) { row = P_PAPER; base = .92; }
    // Dabs left by a loaded brush, wider than they are tall.
    for (int i = 0; i < 5; i++) {
      float fi = float(i), a = fi * 1.31 + .9;
      vec3 dc = normalize(vec3(cos(a), .62 * sin(fi * 2.4), sin(a)));
      vec3 dv = o - dc;
      float dd = length(vec3(dv.x, dv.y * 2.2, dv.z));
      if (dd < .2) { row = i == 1 || i == 4 ? P_ROSE : i == 2 ? P_ULTRA : P_OCHRE; base = dd > .15 ? .36 : .74; }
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
    if (day) {
      float lit = plit(1., lam) * limb;
      if (!isLand) {
        float spec = pow(max(dot(reflect(-L, N), vec3(0, 0, 1)), 0.), 20.);
        col = pramp(P_WATER, (land > .4 ? .5 : .32) * lit + spec * .7);
      } else if (chan) col = pramp(P_WATER, .82 * lit + .12);
      else col = pramp(P_CANOPY, (.36 + .11 * floor((land - .43) / .05)) * lit);
      if (fog) col = pramp(P_MIST, (mist > .7 ? .74 : .6) * lit + .06);
    } else {
      col = pramp(isLand ? P_NIGHT : P_WATER, isLand ? .2 + .2 * N.z : .1 + .1 * N.z);
      // After dark every branch of every story glows.
      if (chan) col = pramp(P_GLOW, .44 + .28 * pnoise(vec3(lon * 5., lat * 5., t * .4)) + (r1 > 1. - cw ? .14 : 0.));
      else if (isLand && ph31(floor(vec3(lon * 30., lat * 30., floor(t * 1.5)))) > .986) col = pramp(P_GLOW, .9);
      if (fog) col = pramp(P_NIGHT, .42 + .18 * N.z);
    }
  } else if (kind == 4) {
    // ---- ??? ----
    // Past the meeting (lon CL) the dark and the golden river run on side by side without mixing.
    const float CL = .5, LAT0 = .04;
    float dl = mod(lon - CL + 3.14159, 6.28318) - 3.14159;
    float c = LAT0 + .045 * sin(lon * 4. + 1.) + .08 * (pfbm(o * 2.6 + 21., o3) - .5);
    float rw = .016 + px * .9;
    int river = 0;   // 1 dark, 2 golden
    if (dl < 0.) {
      float k = -dl, w = rw * (1. - smoothstep(1.2, 2.7, k));   // thinner toward the springs
      float da = abs(lat - (c + .3 * k)), db = abs(lat - (c - .3 * k));
      if (min(da, db) < w) river = da < db ? 1 : 2;
    } else {
      float e = lat - c, w = 2. * rw * (1. - smoothstep(2., 3.3, dl));
      if (abs(e) < w) river = e > 0. ? 1 : 2;
    }
    // The tree on the north bank, so big its crown shows from orbit; its floors ring round the trunk.
    float tl = CL + .22, tb = LAT0 + .25;
    vec3 tc = vec3(cos(tb) * cos(tl), sin(tb), cos(tb) * sin(tl));
    vec3 te = normalize(cross(vec3(0., 1., 0.), tc)), tn = cross(tc, te);
    float ta = acos(clamp(dot(o, tc), -1., 1.));
    float tang = atan(dot(o, tn), dot(o, te));
    float TR = .21 * (1. + .07 * sin(tang * 7.) + .1 * (pnoise(vec3(cos(tang) * 2., sin(tang) * 2., 5.)) - .5));
    float ts = ta / TR;
    bool crown = ts < 1.;
    vec3 Lo = protY(protZ(L, -tilt), spinA);
    bool tshade = !crown && acos(clamp(dot(o, normalize(tc - .16 * Lo)), -1., 1.)) < TR;
    bool roots = abs(tang + 1.5708) < .3 && abs(ts - 1.03) < .1;   // the light at its foot, toward the river
    float h = pfbm(o * 2.2 + 3., o4);
    // The veil: storm clouds that open first around the tree as the signal plays.
    vec3 sw = oc * 1.6 + .55 * vec3(pfbm(oc * 2.4 + vec3(t * .03, 0., 0.), o3), pfbm(oc * 2.4 + 9., o3), pfbm(oc * 2.4 + vec3(0., t * .02, 17.), o3));
    float mist = pfbm(sw * 1.5, o4);
    float band = floor(smoothstep(.22, .78, mist) * 4.) / 4.;   // the storm's bands, swirled
    float th = mix(.2, .76, clamp(uSinal * (3. - 2. * smoothstep(0., 1.3, ta)), 0., 1.));
    bool veil = mist > th;
    float beat = pow(max(0., 1. - fract(t * .55) * 3.), 2.);
    if (day) {
      float lit = plit(1., lam) * limb;
      if (crown) {
        // Clumps of leaves, each a little dome lit from the light's side, dark gaps between them.
        vec2 q = vec2(dot(o - tc, te), dot(o - tc, tn)) / TR * 3.2;
        vec2 lq = normalize(vec2(dot(Lo, te), dot(Lo, tn)) + 1e-4);
        float d1 = 9., d2 = 9.; vec2 rel = vec2(0.);
        for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
          vec2 cc = floor(q) + vec2(x, y);
          vec2 ctr = cc + .5 + .38 * (vec2(ph31(vec3(cc, 41.)), ph31(vec3(cc, 43.))) - .5);
          float dd = length(q - ctr);
          if (dd < d1) { d2 = d1; d1 = dd; rel = q - ctr; } else if (dd < d2) d2 = dd;
        }
        float v = .6 + .2 * (1. - ts) + .22 * dot(rel, lq);
        if (d2 - d1 < .09) v -= .2;
        if (ts > .88) v = .16;
        col = pramp(P_CANOPY, v * lit + .04);
      } else if (river == 1) {
        float spec = pow(max(dot(reflect(-L, N), vec3(0, 0, 1)), 0.), 18.);
        col = pramp(P_OCHRE, .06 + .1 * lit + spec * .5);
      } else if (river == 2) col = pramp(P_GOLD, .42 + .3 * lit);
      else col = pramp(P_CANOPY, (.3 + .07 * floor((h - .38) / .06)) * lit - (tshade ? .18 : 0.));
      if (roots) col = pramp(P_GOLD, .62 + .2 * lit);
      if (veil) col = pramp(P_STORM, (.3 + .62 * band + .3 * uSinal) * lit + .04 + (mist < th + .04 ? .1 : 0.));
    } else {
      col = pramp(P_NIGHT, .16 + .18 * N.z);
      if (river == 2) col = pramp(P_GOLD, .2 + .06 * pnoise(vec3(lon * 9., lat * 9., t * .3)));
      if (crown) {
        col = pramp(P_NIGHT, .3 + .14 * (1. - ts));
        // Lit windows, floor above floor.
        float ring = fract(ts * 3.6);
        float hv = ph31(floor(vec3(tang * 7., ts * 3.6, 2.)));
        if (ts > .2 && ts < .9 && ring < .22 && hv > .45) col = pramp(P_GOLD, fract(t * .2 + hv * 9.) < .9 ? .8 : .58);
      } else if (ta < TR * 2.4 && ph31(floor(vec3(lon * 70., lat * 70., floor(t * 2.)))) > .993) col = pramp(P_GOLD, .86);   // fireflies
      if (roots) col = pramp(P_GOLD, .92);
      if (veil) col = pramp(P_NIGHT, .26 + .14 * N.z + .16 * band);
    }
    if (veil) {
      // Gold shows through where the storm is thinnest, and the light in the roots beats under it.
      if (river == 2 && mist < .36) col = pramp(P_GOLD, day ? .4 : .26);
      if (beat > .04 && ta < .1 + .12 * beat) col = pramp(P_GOLD, .2 + .5 * beat * (1. - ta / .22));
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

  function palette() {
    const data = new Uint8Array(8 * ROWS.length * 4);
    ROWS.forEach((name, y) => RAMPS[name].forEach((hex, x) => {
      const i = (y * 8 + x) * 4;
      data[i] = parseInt(hex.slice(1, 3), 16); data[i + 1] = parseInt(hex.slice(3, 5), 16); data[i + 2] = parseInt(hex.slice(5, 7), 16); data[i + 3] = 255;
    }));
    return { width: 8, height: ROWS.length, data };
  }

  // One WebGL context, off the page, paints every planet: browsers allow only a few, and the shader is slow to compile.
  let oficina; // undefined: not opened yet, or lost; null: no WebGL2 here
  function abre() {
    const gl = document.createElement('canvas').getContext('webgl2', { antialias: false, premultipliedAlpha: false, alpha: true });
    if (!gl || gl.isContextLost()) return null;
    const fs = `#version 300 es
precision highp float;
uniform vec2 uRes; uniform float uT, uR; uniform vec3 uL; uniform int uKind;
uniform sampler2D uPlanetPal;
out vec4 o;
const int B4[16] = int[16](0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5);
${GLSL}
void main() {
  vec2 p = floor(gl_FragCoord.xy);
  pth = (float(B4[int(mod(p.x, 4.)) + int(mod(p.y, 4.)) * 4]) + .5) / 16.;
  vec2 d = (p + .5 - uRes * .5) / uR;
  vec4 c = pixelPlanet(uKind, d, uR, uT, normalize(uL));
  o = c.a > 0. ? vec4(c.rgb, 1.) : vec4(0.);
}`;
    const vs = '#version 300 es\nin vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error('[planets]', gl.getShaderInfoLog(s)); return s; };
    const prog = gl.createProgram();
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, vs));
    gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, fs));
    gl.linkProgram(prog);
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    const pal = palette();
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, pal.width, pal.height, 0, gl.RGBA, gl.UNSIGNED_BYTE, pal.data);
    const U = Object.fromEntries(['uPlanetPal', 'uKind', 'uL', 'uR', 'uRes', 'uT'].map((n) => [n, gl.getUniformLocation(prog, n)]));
    gl.uniform1i(U.uPlanetPal, 0);
    return { gl, U };
  }

  // A planet on its own canvas, which draw() sizes to hold it, ring and all. null where there is no WebGL2.
  function view(canvas, name, { light = [-.62, .42, .66] } = {}) {
    if (oficina === undefined) oficina = abre();
    if (!oficina) return null;
    const ctx = canvas.getContext('2d'), folga = name === 'commissionmatch' ? 2.04 : 1;
    return {
      draw(R, t) { // R: radius in art pixels; t: seconds
        if (oficina?.gl.isContextLost()) oficina = undefined;
        if (oficina === undefined) oficina = abre();
        if (!oficina) return;
        const { gl, U } = oficina, lado = 2 * Math.ceil(R * folga + 3);
        if (canvas.width !== lado) canvas.width = canvas.height = lado;
        if (gl.canvas.width !== lado) gl.canvas.width = gl.canvas.height = lado;
        gl.viewport(0, 0, lado, lado);
        gl.uniform1i(U.uKind, KINDS[name] ?? 0);
        gl.uniform3f(U.uL, ...light);
        gl.uniform1f(U.uR, R);
        gl.uniform2f(U.uRes, lado, lado);
        gl.uniform1f(U.uT, t);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        ctx.clearRect(0, 0, lado, lado);
        ctx.drawImage(gl.canvas, 0, 0);
      },
    };
  }

  window.PixelPlanets = { RAMPS, view };
})();
