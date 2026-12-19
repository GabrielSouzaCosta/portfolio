/* Carta Viva: the chart as a living 3D world.
   The sea is a night sky you can sail; Terra Firme is an engraved relief lit by the moon;
   creatures lurk under the surface and a crimson serpent coils around Goiaba Lunar. */
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

const G = window.CARTA_GEO;
const q = new URLSearchParams(location.search);
const WW = G.WORLD.w, WH = G.WORLD.h, OX = WW / 2, OZ = WH / 2;
const TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const ss = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const ease = (t) => (t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const hash1 = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const hash2 = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
const noise1 = (x) => { const i = Math.floor(x), f = x - i; return lerp(hash1(i), hash1(i + 1), f * f * (3 - 2 * f)); };
function noise2(x, y) {
  const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g);
  return lerp(lerp(hash2(i, j), hash2(i + 1, j), u), lerp(hash2(i, j + 1), hash2(i + 1, j + 1), u), v);
}
const fbm2 = (x, y) => { let s = 0, a = .5; for (let k = 0; k < 4; k++) { s += a * noise2(x, y); x = x * 2.03 + 17.1; y = y * 2.03 + 9.2; a *= .5; } return s; };
const ridged = (x, y) => { let s = 0, a = .5; for (let k = 0; k < 4; k++) { s += a * (1 - Math.abs(2 * noise2(x, y) - 1)) ** 2; x = x * 2.1 + 5.3; y = y * 2.1 + 1.7; a *= .5; } return s; };

/* ---------------- geography ---------------- */
function smooth(pts, closed, step) {
  const out = [], n = pts.length, P = (i) => (closed ? pts[(i + n) % n] : pts[clamp(i, 0, n - 1)]);
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const p0 = P(i - 1), p1 = P(i), p2 = P(i + 1), p3 = P(i + 2);
    const k = Math.max(2, Math.ceil(Math.hypot(p2[0] - p1[0], p2[1] - p1[1]) / step));
    for (let j = 0; j < k; j++) {
      const t = j / k, t2 = t * t, t3 = t2 * t;
      out.push([0, 1].map((a) => .5 * (2 * p1[a] + (p2[a] - p0[a]) * t + (2 * p0[a] - 5 * p1[a] + 4 * p2[a] - p3[a]) * t2 + (3 * p1[a] - p0[a] - 3 * p2[a] + p3[a]) * t3)));
    }
  }
  if (!closed) out.push(pts[n - 1].slice());
  return out;
}
const protect = [G.stops[4].at, G.stops[6].at];
function fray(pts, seed, amp) {
  const n = pts.length, out = []; let s = 0;
  for (let i = 0; i < n; i++) {
    const p = pts[i], a = pts[(i - 1 + n) % n], b = pts[(i + 1) % n];
    if (i) s += Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]);
    const nx = a[1] - b[1], ny = b[0] - a[0], l = Math.hypot(nx, ny) || 1;
    let k = amp; for (const pr of protect) k *= ss(60, 190, Math.hypot(p[0] - pr[0], p[1] - pr[1]));
    const d = k * ((noise1(s / 150 + seed) - .5) * 52 + (noise1(s / 48 + seed * 2.1) - .5) * 26 + (noise1(s / 16 + seed * 3.3) - .5) * 10 + (noise1(s / 7 + seed * 5.1) - .5) * 4);
    out.push([p[0] + nx / l * d, p[1] + ny / l * d]);
  }
  return out;
}
const contPts = fray(smooth(G.continent, true, 4), 3.7, 1);
const isletPts = G.islets.map(([x, y, r], i) => {
  const c = []; for (let k = 0; k < 9; k++) { const a = k / 9 * TAU, rr = r * (.72 + .5 * hash1(i * 13 + k)); c.push([x + Math.cos(a) * rr, y + Math.sin(a) * rr * .78]); }
  return fray(smooth(c, true, 4), i * 5.3 + 1, .22);
});
const ISLE = G.isle, [AX, AY, AR] = ISLE.a, [BX, BY, BR] = ISLE.b;
const isleIn = (x, y) => Math.min(AR - Math.hypot(x - AX, y - AY), Math.hypot(x - BX, y - BY) - BR); // >0 inside the crescent

// Masks at 0.4 texels per unit: land (continent + islets), all (+ the island), ridges.
const SC = .4, MW = Math.round(WW * SC), MH = Math.round(WH * SC);
function rasterize(draw) {
  const cv = document.createElement('canvas'); cv.width = MW; cv.height = MH;
  const x = cv.getContext('2d', { willReadFrequently: true }); x.setTransform(SC, 0, 0, SC, 0, 0); draw(x);
  const d = x.getImageData(0, 0, MW, MH).data, out = new Float32Array(MW * MH);
  for (let i = 0; i < out.length; i++) out[i] = d[i * 4 + 3] / 255;
  return out;
}
const pathOf = (pts) => { const p = new Path2D(); pts.forEach(([x, y], i) => (i ? p.lineTo(x, y) : p.moveTo(x, y))); p.closePath(); return p; };
const contPath = pathOf(contPts), isletPaths = isletPts.map(pathOf);
const landA = rasterize((x) => { x.fillStyle = '#fff'; x.fill(contPath); isletPaths.forEach((p) => x.fill(p)); });
const ridgeA = rasterize((x) => {
  x.filter = `blur(${Math.round(34 * SC)}px)`; x.strokeStyle = '#fff'; x.lineCap = 'round'; x.lineJoin = 'round';
  G.ridges.forEach((r, i) => { x.lineWidth = i ? 150 : 210; x.beginPath(); smooth(r, false, 6).forEach(([a, b], k) => (k ? x.lineTo(a, b) : x.moveTo(a, b))); x.stroke(); });
});
function edt(feature) { // exact Euclidean distance (world units) to the nearest texel where feature() is true
  const INF = 1e20, n = Math.max(MW, MH), g = new Float64Array(MW * MH);
  for (let i = 0; i < g.length; i++) g[i] = feature(i) ? 0 : INF;
  const f = new Float64Array(n), d = new Float64Array(n), v = new Int32Array(n), z = new Float64Array(n + 1);
  const dt = (len) => {
    let k = 0; v[0] = 0; z[0] = -INF; z[1] = INF;
    for (let q2 = 1; q2 < len; q2++) {
      let s = ((f[q2] + q2 * q2) - (f[v[k]] + v[k] * v[k])) / (2 * q2 - 2 * v[k]);
      while (s <= z[k]) { k--; s = ((f[q2] + q2 * q2) - (f[v[k]] + v[k] * v[k])) / (2 * q2 - 2 * v[k]); }
      k++; v[k] = q2; z[k] = s; z[k + 1] = INF;
    }
    k = 0; for (let q2 = 0; q2 < len; q2++) { while (z[k + 1] < q2) k++; d[q2] = (q2 - v[k]) ** 2 + f[v[k]]; }
  };
  for (let x = 0; x < MW; x++) { for (let y = 0; y < MH; y++) f[y] = g[y * MW + x]; dt(MH); for (let y = 0; y < MH; y++) g[y * MW + x] = d[y]; }
  for (let y = 0; y < MH; y++) { for (let x = 0; x < MW; x++) f[x] = g[y * MW + x]; dt(MW); for (let x = 0; x < MW; x++) g[y * MW + x] = d[x]; }
  const out = new Float32Array(MW * MH); for (let i = 0; i < out.length; i++) out[i] = Math.min(900, Math.sqrt(g[i]) / SC);
  return out;
}
const isleMask = new Uint8Array(MW * MH);
for (let j = 0; j < MH; j++) for (let i = 0; i < MW; i++) isleMask[j * MW + i] = isleIn(i / SC, j / SC) > 0 ? 1 : 0;
const seaDist = edt((i) => landA[i] > .5 || isleMask[i]);  // sea: distance to any shore
const landDist = edt((i) => landA[i] <= .5);               // land: distance to the sea
function sample(arr, x, y) {
  const fx = clamp(x * SC, 0, MW - 1.001), fy = clamp(y * SC, 0, MH - 1.001), i = Math.floor(fx), j = Math.floor(fy), u = fx - i, v = fy - j, k = j * MW + i;
  return lerp(lerp(arr[k], arr[k + 1], u), lerp(arr[k + MW], arr[k + MW + 1], u), v);
}
const isLand = (x, y) => sample(landA, x, y) > .5;
function heightAt(x, y) {
  if (!isLand(x, y)) return -40;
  const dIn = sample(landDist, x, y), rm = sample(ridgeA, x, y);
  const cliff = 15 * ss(0, 10, dIn), rise = 26 * ss(0, 320, dIn);
  const hills = (fbm2(x / 230, y / 230) - .45) * 46 * ss(20, 140, dIn);
  const mount = rm ** 1.2 * (100 + 230 * ridged(x / 120, y / 120)) * ss(30, 120, dIn);
  return cliff + rise + Math.max(hills, -8) + mount;
}
function isleHeight(x, y) {
  const d = isleIn(x, y); if (d <= 0) return -40;
  return 7 + 20 * ss(0, 46, d) + (fbm2(x / 60, y / 60) - .5) * 10 * ss(10, 60, d);
}

/* ---------------- renderer ---------------- */
const canvas = document.getElementById('gl');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
renderer.setSize(innerWidth, innerHeight, false);
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(34, innerWidth / innerHeight, 10, 60000);

const MOON = new THREE.Vector3(-.62, .30, -.73).normalize();     // where the moon hangs: low in the north-west
const LIGHT = new THREE.Vector3(-.64, .52, -.56).normalize();    // how the moon lights the land
const FOG = new THREE.Color('#141F55').convertLinearToSRGB(); // shaders work in sRGB
const U = {
  uTime: { value: 0 }, uCam: { value: new THREE.Vector3() }, uFogColor: { value: FOG }, uFogD: { value: .00011 },
  uL: { value: LIGHT }, uMoon: { value: MOON }, uWorld: { value: new THREE.Vector2(WW, WH) },
};

const HEAD = /* glsl */`
  uniform float uTime; uniform vec3 uCam; uniform vec3 uFogColor; uniform float uFogD; uniform vec3 uL; uniform vec3 uMoon; uniform vec2 uWorld;
  float hash12(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * .1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
  float vnoise(vec2 p){ vec2 i = floor(p), f = fract(p), u = f * f * (3. - 2. * f);
    return mix(mix(hash12(i), hash12(i + vec2(1, 0)), u.x), mix(hash12(i + vec2(0, 1)), hash12(i + vec2(1, 1)), u.x), u.y); }
  float fbm(vec2 p){ float a = .5, s = 0.; for (int i = 0; i < 4; i++){ s += a * vnoise(p); p = p * 2.03 + 17.1; a *= .5; } return s; }
  float ss(float a, float b, float v){ return smoothstep(a, b, v); }
`;
const COMMON = HEAD + /* glsl */`
  // A line pattern at integer values of v covering 'cov' of each period, antialiased.
  float stripe(float v, float cov){ float fw = fwidth(v) * 1.2; float e = abs(fract(v) - .5) * 2.; return (1. - smoothstep(cov - fw, cov + fw, 1. - e)) * ss(0., .04, cov); }
  // Engraver's hatching that keeps a steady on-screen period (px) at any zoom.
  float hatch(vec2 p, float ang, float cov, float px){
    float v = dot(p, vec2(cos(ang), sin(ang))); float fw = max(fwidth(v), 1e-5);
    float lod = log2(fw * px); float l0 = floor(lod), f = fract(lod);
    return mix(stripe(v / exp2(l0), cov), stripe(v / exp2(l0 + 1.), cov), f);
  }
  vec3 fogged(vec3 c, vec3 w){ float d = distance(w, uCam); return mix(c, uFogColor, 1. - exp(-pow(d * uFogD, 2.))); }
  vec3 lin(vec3 c){ return pow(max(c, 0.), vec3(2.2)); }
`;
const INK = 'vec3(.10, .13, .36)';   // ultramarine-black engraving ink
const glslColor = (hex) => { const c = new THREE.Color(hex); return `vec3(${c.r.toFixed(3)}, ${c.g.toFixed(3)}, ${c.b.toFixed(3)})`; };
// THREE.Color stores linear values; convert back so shaders can work in sRGB space like a painter.
const sRGB = (hex) => { const c = new THREE.Color(hex).convertLinearToSRGB(); return `vec3(${c.r.toFixed(3)}, ${c.g.toFixed(3)}, ${c.b.toFixed(3)})`; };

/* ---------------- sky ---------------- */
const sky = new THREE.Mesh(new THREE.SphereGeometry(40000, 48, 24), new THREE.ShaderMaterial({
  side: THREE.BackSide, depthWrite: false, uniforms: { ...U },
  vertexShader: `varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position + cameraPosition, 1.); gl_Position.z = gl_Position.w; }`,
  fragmentShader: COMMON + `varying vec3 vD;
    void main(){
      vec3 d = normalize(vD); float h = d.y;
      vec3 col = mix(uFogColor * 1.08, ${sRGB('#070B26')}, ss(-.02, .42, h));
      col = mix(col, ${sRGB('#2A2466')}, .35 * (1. - ss(0., .25, h)) * ss(-.6, .6, dot(d.xz, normalize(vec2(.6, -.4)))));
      // stars and a faint river of them
      vec2 sp = vec2(atan(d.z, d.x) * 180., h * 260.);
      float st = step(.9965, hash12(floor(sp))) * (.5 + .5 * sin(uTime * 1.4 + hash12(floor(sp) + 3.) * 30.));
      float band = exp(-pow((d.y - .35 * sin(atan(d.z, d.x) * 1. + .6)) * 4., 2.)) * fbm(sp * .02);
      col += ${sRGB('#B9C4FF')} * (st * .9 + band * .16) * ss(.0, .08, h);
      // the moon
      float m = dot(d, uMoon); col += ${sRGB('#FFF3DC')} * (smoothstep(.99955, .9997, m) * 2.4 + pow(max(m, 0.), 220.) * .5 + pow(max(m, 0.), 12.) * .08);
      gl_FragColor = vec4(lin(col), 1.);
    }`,
}));
scene.add(sky);

/* ---------------- textures from geography ---------------- */
function floatTex(arr) {
  const h = new Uint16Array(arr.length); for (let i = 0; i < arr.length; i++) h[i] = THREE.DataUtils.toHalfFloat(arr[i]);
  const t = new THREE.DataTexture(h, MW, MH, THREE.RedFormat, THREE.HalfFloatType);
  t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; return t;
}
const seaDistTex = floatTex(seaDist), landDistTex = floatTex(landDist);

// Decals painted on the land: roads, the river, ploughed fields.
const DS = .8, decal = document.createElement('canvas'); decal.width = WW * DS; decal.height = WH * DS;
{
  const x = decal.getContext('2d'); x.scale(DS, DS); x.lineCap = 'round'; x.lineJoin = 'round';
  // river
  const rv = smooth(G.river, false, 6); x.strokeStyle = 'rgba(28,46,140,.9)';
  for (let i = 1; i < rv.length; i++) { x.lineWidth = 3 + 9 * (i / rv.length) ** 1.4; x.beginPath(); x.moveTo(...rv[i - 1]); x.lineTo(...rv[i]); x.stroke(); }
  x.strokeStyle = 'rgba(120,150,235,.6)';
  for (let i = 1; i < rv.length; i++) { x.lineWidth = 1 + 3 * (i / rv.length) ** 1.4; x.beginPath(); x.moveTo(...rv[i - 1]); x.lineTo(...rv[i]); x.stroke(); }
  // fields around villages: hatched parcels in faint red
  G.villages.forEach(([vx, vy], vi) => {
    for (let k = 0; k < 9; k++) {
      const a = hash1(vi * 31 + k) * TAU, r = 60 + hash1(vi * 7 + k) * 70, cx = vx + Math.cos(a) * r, cy = vy + Math.sin(a) * r;
      if (!isLand(cx, cy)) continue;
      x.save(); x.translate(cx, cy); x.rotate(hash1(k + vi) * 3); x.strokeStyle = 'rgba(160,70,40,.16)'; x.lineWidth = 1.2;
      for (let l = -16; l <= 16; l += 3.5) { x.beginPath(); x.moveTo(-20 + hash1(l + k) * 6, l); x.lineTo(20 - hash1(l * 3 + k) * 6, l); x.stroke(); }
      x.restore();
    }
  });
  // roads: dotted vermilion
  x.fillStyle = 'rgba(200,52,32,.95)';
  G.courses.slice(0, 5).forEach((c) => {
    const pts = smooth(c, false, 3); let acc = 0;
    for (let i = 1; i < pts.length; i++) {
      acc += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
      if (acc > 9 && isLand(...pts[i])) { acc = 0; x.beginPath(); x.arc(pts[i][0], pts[i][1], 2.3, 0, TAU); x.fill(); }
    }
  });
}
const decalTex = new THREE.CanvasTexture(decal); decalTex.anisotropy = 8; decalTex.colorSpace = THREE.NoColorSpace;

/* ---------------- terrain ---------------- */
function terrain(x0, y0, x1, y1, step, hf) {
  const nx = Math.ceil((x1 - x0) / step), ny = Math.ceil((y1 - y0) / step);
  const g = new THREE.PlaneGeometry(x1 - x0, y1 - y0, nx, ny); g.rotateX(-Math.PI / 2);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i) + (x0 + x1) / 2, y = p.getZ(i) + (y0 + y1) / 2;
    p.setXYZ(i, x - OX, hf(x, y), y - OZ);
  }
  g.computeVertexNormals(); return g;
}
const landMat = new THREE.ShaderMaterial({
  uniforms: { ...U, uDecal: { value: decalTex }, uLandD: { value: landDistTex } },
  vertexShader: `varying vec3 vW; varying vec3 vN; void main(){ vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; vN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * w; }`,
  fragmentShader: COMMON + `uniform sampler2D uDecal; uniform sampler2D uLandD; varying vec3 vW; varying vec3 vN;
    void main(){
      vec3 n = normalize(vN); vec2 m = vW.xz + uWorld * .5; float px = fwidth(m.x);
      float dIn = texture2D(uLandD, m / uWorld).r;
      float lam = max(dot(n, uL), 0.), slope = 1. - n.y;
      float shade = clamp(lam * .95 + .16 * n.y, 0., 1.), tone = 1. - shade;
      vec3 paper = mix(${sRGB('#F2E2C0')}, ${sRGB('#E4CC9E')}, ss(.35, .75, fbm(m / 210.)));
      paper *= .95 + .07 * fbm(m / 18.) + .03 * (vnoise(m / 2.5) - .5);
      vec3 col = paper * mix(1.04, .80, tone);
      // hachures: short engraved strokes running down every slope, denser where it is steep or in shade
      vec2 g = normalize(n.xz + vec2(1e-4));
      float across = dot(m, vec2(-g.y, g.x)), along = dot(m, g);
      float lod = log2(max(fwidth(across), 1e-4) * 5.5), l0 = floor(lod);
      float cov = ss(.1, .6, slope) * (.06 + .56 * tone * tone);
      float hh = mix(stripe(across / exp2(l0), cov), stripe(across / exp2(l0 + 1.), cov), fract(lod));
      float dash = ss(.15, .3, fract(along / (exp2(l0) * 3.2) + hash12(vec2(floor(across / exp2(l0)), 1.)))) ;
      col = mix(col, ${sRGB('#C98A5A')}, lam * ss(.15, .6, slope) * .18);
      col = mix(col, ${sRGB('#5A6AB0')}, tone * ss(.08, .5, slope) * .3);
      col = mix(col, ${INK}, hh * dash * .72);
      col = mix(col, ${INK}, hatch(m, .78, ss(.5, 1., tone) * .45, 6.) * .7);
      // meadows: a light stipple on the flats
      float cell = exp2(floor(log2(max(px, 1e-3) * 9.)));
      vec2 sc2 = m / cell; vec2 cid = floor(sc2); vec2 jit = vec2(hash12(cid), hash12(cid + 7.)) * .6 + .2;
      float dot_ = (1. - ss(.10, .10 + px / cell * 1.5, length(fract(sc2) - jit))) * step(.55, hash12(cid + 3.));
      col = mix(col, ${INK}, dot_ * (1. - ss(.03, .14, slope)) * .3);
      // contours, quiet
      float hv = vW.y, fh = max(fwidth(hv), 1e-3);
      col = mix(col, ${INK}, (1. - ss(.4, 1.2, abs(fract(hv / 20. + .5) - .5) * 20. / fh)) * .14 * ss(10., 40., hv));
      // the hand-coloured coast: a vermilion wash inside the shore and an inked edge
      col = mix(col, ${sRGB('#E27A5E')}, (1. - ss(1., 30., dIn)) * .38);
      col = mix(col, ${INK}, (1. - ss(.5, 2.4 + px, dIn)) * .85);
      vec4 dc = texture2D(uDecal, m / uWorld); col = mix(col, dc.rgb, dc.a);
      gl_FragColor = vec4(lin(fogged(col, vW)), 1.);
    }`,
});
const cb = contPts.reduce((b, [x, y]) => [Math.min(b[0], x), Math.min(b[1], y), Math.max(b[2], x), Math.max(b[3], y)], [1e9, 1e9, -1e9, -1e9]);
scene.add(new THREE.Mesh(terrain(cb[0] - 20, cb[1] - 20, cb[2] + 20, cb[3] + 20, 4, heightAt), landMat));
G.islets.forEach(([x, y, r]) => scene.add(new THREE.Mesh(terrain(x - r * 1.6, y - r * 1.6, x + r * 1.6, y + r * 1.6, 4, heightAt), landMat)));

// Goiaba Lunar: the crescent island, shaded as pixel art on a 6-unit grid.
const isleMat = new THREE.ShaderMaterial({
  uniforms: { ...U },
  vertexShader: `varying vec3 vW; varying vec3 vN; void main(){ vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; vN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * w; }`,
  fragmentShader: COMMON + `varying vec3 vW; varying vec3 vN;
    const vec3 A = vec3(${AX}., ${AY}., ${AR}.); const vec3 B = vec3(${BX}., ${BY}., ${BR}.);
    void main(){
      vec2 m = vW.xz + uWorld * .5; vec2 c = (floor(m / 6.) + .5) * 6.;
      float d = min(A.z - distance(c, A.xy), distance(c, B.xy) - B.z);
      float lam = max(dot(normalize(vN), uL), 0.); float lv = floor(clamp(lam * 1.15 + .25, 0., 1.) * 3.) / 3.;
      vec3 flesh = mix(${sRGB('#F7B4C4')}, ${sRGB('#E8708E')}, ss(20., 150., d));
      vec3 col = flesh;
      col = mix(col, ${sRGB('#FFE3EA')}, step(d, 18.));
      col = mix(col, ${sRGB('#B83A5E')}, step(d, 9.));
      col = mix(col, ${sRGB('#5A1A3A')}, step(d, 4.));
      // seeds sit in a ring through the flesh
      float ring = abs(distance(c, A.xy) - (A.z - 120.));
      float seed = step(.93, hash12(floor(m / 12.))) * step(ring, 60.);
      col = mix(col, ${sRGB('#4A1430')}, seed);
      float dith = step(.5, fract((floor(m.x / 6.) + floor(m.y / 6.)) * .5));
      col *= mix(.62, 1., lv) * (.97 + .03 * dith);
      col += ${sRGB('#FF9EBB')} * .10;   // it glows a little, like the moon it is named for
      gl_FragColor = vec4(lin(fogged(col, vW)) * 1.05, 1.);
    }`,
});
scene.add(new THREE.Mesh(terrain(AX - AR - 10, AY - AR - 10, AX + AR + 10, AY + AR + 10, 5, isleHeight), isleMat));

/* ---------------- the serpent (shared spine in GLSL and JS) ---------------- */
const SP = { th0: -1.25, span: 4.35, R0: 478, arches: 4 };
const SPINE_GLSL = /* glsl */`
  const vec2 SC_ = vec2(${AX}., ${AY}.);
  vec3 spine(float t){
    float th = ${SP.th0} - t * ${SP.span};
    float R = ${SP.R0}. + 16. * sin(t * 9. + uTime * .2);
    float y = 74. * sin(6.2831 * t * ${SP.arches}. - uTime * .5) - 22.;
    y -= 50. * (1. - smoothstep(0., .2, t));
    y = mix(y, 64. + 8. * sin(uTime * .7), smoothstep(.86, .99, t));
    return vec3(SC_.x + cos(th) * R, y, SC_.y + sin(th) * R);
  }
  float bodyR(float t){ return mix(6., 46., smoothstep(0., .5, t)) * (1. - .25 * smoothstep(.9, 1., t)); }
`;
function spineJS(t, time) {
  const th = SP.th0 - t * SP.span, R = SP.R0 + 16 * Math.sin(t * 9 + time * .2);
  let y = 74 * Math.sin(TAU * t * SP.arches - time * .5) - 22;
  y -= 50 * (1 - ss(0, .2, t)); y = lerp(y, 64 + 8 * Math.sin(time * .7), ss(.86, .99, t));
  return new THREE.Vector3(AX + Math.cos(th) * R - OX, y, AY + Math.sin(th) * R - OZ);
}
const SEG = 520, RAD = 20;
const tubeGeo = new THREE.BufferGeometry();
{
  const pos = [], idx = [];
  for (let i = 0; i <= SEG; i++) for (let j = 0; j <= RAD; j++) pos.push(i / SEG, j / RAD * TAU, 0);
  for (let i = 0; i < SEG; i++) for (let j = 0; j < RAD; j++) { const a = i * (RAD + 1) + j, b = a + RAD + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  tubeGeo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); tubeGeo.setIndex(idx);
}
const TUBE_VS = (outline) => HEAD + SPINE_GLSL + `
  varying vec3 vW; varying vec3 vN; varying float vT; varying float vA;
  void main(){
    float t = position.x, a = position.y;
    vec3 S = spine(t), Tn = normalize(spine(min(t + .004, 1.)) - spine(max(t - .004, 0.)));
    vec3 Nn = normalize(cross(Tn, vec3(0, 1, 0))), Bn = cross(Nn, Tn);
    vec3 nrm = cos(a) * Nn + sin(a) * Bn;
    vec3 p = S + nrm * (bodyR(t) + ${outline ? '1.8' : '0.'});
    p.xz -= uWorld * .5;
    vW = p; vN = nrm; vT = t; vA = a;
    gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.);
  }`;
const LEN = (SP.R0 * SP.span).toFixed(1);
const serpentMat = new THREE.ShaderMaterial({
  uniforms: { ...U },
  vertexShader: TUBE_VS(false),
  fragmentShader: COMMON + `varying vec3 vW; varying vec3 vN; varying float vT; varying float vA;
    void main(){
      vec3 n = normalize(vN), v = normalize(uCam - vW);
      float lam = max(dot(n, uL), 0.), tone = 1. - clamp(lam * .9 + .15, 0., 1.);
      float belly = 1. - ss(-.8, -.3, sin(vA));
      vec3 col = mix(${sRGB('#7E0F1C')}, ${sRGB('#D0382A')}, lam);
      vec2 sc = vec2(vT * ${LEN} / 10., vA / 6.2831 * 30.); sc.y += .5 * mod(floor(sc.x), 2.);
      vec2 f = fract(sc); float sd = length((f - vec2(0., .5)) * vec2(1.1, 1.));
      float rim = ss(.74, .86, sd) * (1. - ss(.9, 1.0, sd));
      col *= mix(1.06, .86, ss(.2, .9, sd) * (1. - belly));
      col = mix(col, ${sRGB('#4A0A14')}, rim * .55 * (1. - belly));
      col = mix(col, ${sRGB('#4A0A14')}, ss(.75, .98, sin(vA)) * .5);
      col = mix(col, ${sRGB('#EFE2C8')} * mix(.6, 1., lam), belly);
      col = mix(col, col * .62, belly * stripe(vT * ${LEN} / 8., .14));
      col = mix(col, ${INK}, hatch(vW.xz + vW.y, .9, ss(.45, 1., tone) * .5, 6.) * .7);
      col += ${sRGB('#7A8CFF')} * pow(1. - max(dot(n, v), 0.), 3.) * .35;
      gl_FragColor = vec4(lin(fogged(col, vW)), 1.);
    }`,
});
const outlineMat = (vs) => new THREE.ShaderMaterial({ uniforms: { ...U }, side: THREE.BackSide, vertexShader: vs, fragmentShader: COMMON + `varying vec3 vW; void main(){ gl_FragColor = vec4(lin(fogged(${INK} * .55, vW)), 1.); }` });
const serpent = new THREE.Mesh(tubeGeo, serpentMat); serpent.frustumCulled = false; scene.add(serpent);
const serpentLine = new THREE.Mesh(tubeGeo, outlineMat(TUBE_VS(true))); serpentLine.frustumCulled = false; scene.add(serpentLine);

// Dorsal spines along the back.
{
  const n = 70, cone = new THREE.ConeGeometry(.42, 1.6, 6); cone.translate(0, .8, 0);
  const g = new THREE.InstancedBufferGeometry().copy(cone); g.instanceCount = n;
  g.setAttribute('aT', new THREE.InstancedBufferAttribute(new Float32Array(Array.from({ length: n }, (_, i) => .1 + .82 * i / (n - 1))), 1));
  const vs = (outline) => HEAD + SPINE_GLSL + `attribute float aT; varying vec3 vW; varying vec3 vN;
    void main(){
      float t = aT; vec3 S = spine(t), Tn = normalize(spine(min(t + .004, 1.)) - spine(max(t - .004, 0.)));
      vec3 Nn = normalize(cross(Tn, vec3(0, 1, 0))), Bn = cross(Nn, Tn);
      vec3 up = normalize(Bn - Tn * .9); float s = bodyR(t) * .72;
      vec3 p = S + Bn * bodyR(t) * .8 + (position.x * Nn + position.y * up + position.z * Tn) * s + normal * ${outline ? '1.4' : '0.'};
      p.xz -= uWorld * .5; vW = p; vN = normalize(normal.x * Nn + normal.y * up + normal.z * Tn);
      gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.);
    }`;
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: { ...U }, vertexShader: vs(false), fragmentShader: COMMON + `varying vec3 vW; varying vec3 vN;
    void main(){ float lam = max(dot(normalize(vN), uL), 0.); vec3 col = mix(${sRGB('#5E0A16')}, ${sRGB('#C8392A')}, lam); gl_FragColor = vec4(lin(fogged(col, vW)), 1.); }` }));
  const o = new THREE.Mesh(g, outlineMat(vs(true)));
  m.frustumCulled = o.frustumCulled = false; scene.add(m, o);
}

/* ---------------- engraved solid objects (houses, towers, trees, the serpent's head) ---------------- */
const objMat = (opts = {}) => new THREE.ShaderMaterial({
  uniforms: { ...U, uColor: { value: new THREE.Color(opts.color || '#F4EBD6') }, uEmit: { value: opts.emit || 0 } },
  vertexShader: `varying vec3 vW; varying vec3 vN; varying vec3 vC;
    void main(){
      vec4 p = vec4(position, 1.); vec3 nn = normal; vC = vec3(1.);
      #ifdef USE_INSTANCING
        p = instanceMatrix * p; nn = mat3(instanceMatrix) * nn;
      #endif
      #ifdef USE_INSTANCING_COLOR
        vC = instanceColor;
      #endif
      vec4 w = modelMatrix * p; vW = w.xyz; vN = normalize(mat3(modelMatrix) * nn);
      gl_Position = projectionMatrix * viewMatrix * w;
    }`,
  fragmentShader: COMMON + `uniform vec3 uColor; uniform float uEmit; varying vec3 vW; varying vec3 vN; varying vec3 vC;
    void main(){
      vec3 n = normalize(vN); float lam = max(dot(n, uL), 0.), tone = 1. - clamp(lam * .85 + .2, 0., 1.);
      vec3 base = pow(uColor * vC, vec3(1. / 2.2));
      vec3 col = base * mix(1., .72, tone);
      col = mix(col, ${INK}, hatch(vW.xz + vW.y * .7, .9, ss(.4, 1., tone) * .55, 5.5) * .8);
      col = mix(col, base * 1.6, min(uEmit, 1.));
      gl_FragColor = vec4(lin(fogged(col, vW)) * (1. + uEmit * 2.5), 1.);
    }`,
});
const inkHull = (geo, w = 1.2) => new THREE.ShaderMaterial({
  uniforms: { ...U }, side: THREE.BackSide,
  vertexShader: `varying vec3 vW; void main(){ vec4 p = vec4(position + normal * ${w.toFixed(2)}, 1.);
    #ifdef USE_INSTANCING
      p = instanceMatrix * vec4(position + normal * ${w.toFixed(2)} / max(length(instanceMatrix[0].xyz), .01), 1.);
    #endif
    vec4 ww = modelMatrix * p; vW = ww.xyz; gl_Position = projectionMatrix * viewMatrix * ww; }`,
  fragmentShader: COMMON + `varying vec3 vW; void main(){ gl_FragColor = vec4(lin(fogged(${INK} * .6, vW)), 1.); }`,
});
function instanced(geo, list, mat, hull = 1) {
  const m = new THREE.InstancedMesh(geo, mat, list.length), o = new THREE.InstancedMesh(geo, inkHull(geo, hull), list.length);
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler();
  list.forEach((it, i) => {
    E.set(0, it.rot || 0, 0); Q.setFromEuler(E); M.compose(new THREE.Vector3(it.x - OX, it.y, it.z - OZ), Q, new THREE.Vector3(it.s, it.sy || it.s, it.s));
    m.setMatrixAt(i, M); o.setMatrixAt(i, M); if (it.c) m.setColorAt(i, new THREE.Color(it.c));
  });
  scene.add(m, o); return m;
}
// Trees: little engraved conifers and round oaks, in ink blue with a few rust ones.
{
  const pines = [], oaks = []; let s = 1; const r = () => hash1(s++ * 1.618);
  G.forests.forEach(([fx, fy, rx, ry]) => {
    for (let k = 0; k < rx * ry / 9; k++) {
      const a = r() * TAU, d = Math.sqrt(r()), x = fx + Math.cos(a) * rx * d * 1.2, y = fy + Math.sin(a) * ry * d * 1.2;
      if (!isLand(x, y) || sample(landDist, x, y) < 12) continue;
      const sc = .4 + r() * .3, c = r() > .85 ? '#8A3A28' : r() > .5 ? '#34408A' : '#232A62';
      (r() > .45 ? pines : oaks).push({ x, z: y, y: heightAt(x, y) - .5, s: sc, sy: sc * (.9 + r() * .5), c, rot: r() * TAU });
    }
  });
  const cone = new THREE.ConeGeometry(5, 18, 7); cone.translate(0, 11, 0);
  const ball = new THREE.IcosahedronGeometry(6, 1); ball.scale(1, 1.15, 1); ball.translate(0, 10, 0);
  instanced(cone, pines, objMat({ color: '#FFFFFF' }), .35); instanced(ball, oaks, objMat({ color: '#FFFFFF' }), .35);
}
// Villages: ivory walls, vermilion roofs.
{
  const walls = [], roofs = []; let s = 9; const r = () => hash1(s++ * 2.31);
  const vill = [...G.villages.map(([x, y]) => [x, y, 22]), ...G.stops.slice(1, 5).map((st) => [st.at[0] + 70, st.at[1] + 50, 6]), [G.stops[6].at[0] + 40, G.stops[6].at[1] - 20, 16]];
  vill.forEach(([vx, vy, n]) => {
    for (let k = 0; k < n; k++) {
      const a = r() * TAU, d = 8 + r() * 46 * Math.sqrt(n / 22), x = vx + Math.cos(a) * d, y = vy + Math.sin(a) * d;
      if (!isLand(x, y) || sample(landDist, x, y) < 10) continue;
      const h = heightAt(x, y), rot = r() * TAU, sc = .8 + r() * .5;
      walls.push({ x, z: y, y: h, s: sc, rot }); roofs.push({ x, z: y, y: h + 9 * sc, s: sc, rot, c: r() > .25 ? '#C8402C' : '#30407E' });
    }
  });
  const box = new THREE.BoxGeometry(12, 10, 10); box.translate(0, 5, 0);
  const roof = new THREE.CylinderGeometry(0, 9, 8, 4, 1); roof.rotateY(Math.PI / 4); roof.scale(1, 1, .8); roof.translate(0, 4, 0);
  instanced(box, walls, objMat({ color: '#F4EBD6' }), .7); instanced(roof, roofs, objMat({ color: '#FFFFFF' }), .7);
}
// The lighthouse on the north-east cape, with a beam that sweeps the sea.
const farol = new THREE.Group();
{
  const [fx, fy] = G.stops[4].at, h0 = heightAt(fx, fy);
  const stripes = new THREE.ShaderMaterial({
    uniforms: { ...U }, vertexShader: `varying vec3 vW; varying vec3 vN; varying float vY; void main(){ vY = position.y; vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; vN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: COMMON + `varying vec3 vW; varying vec3 vN; varying float vY;
      void main(){ float lam = max(dot(normalize(vN), uL), 0.), tone = 1. - clamp(lam * .85 + .2, 0., 1.);
        vec3 col = mix(${sRGB('#F4EBD6')}, ${sRGB('#C8402C')}, step(.5, fract(vY / 16.))) * mix(1., .7, tone);
        col = mix(col, ${INK}, hatch(vW.xz + vW.y, .9, ss(.45, 1., tone) * .5, 5.) * .8);
        gl_FragColor = vec4(lin(fogged(col, vW)), 1.); }`,
  });
  const tower = new THREE.CylinderGeometry(6.5, 10, 64, 18); tower.translate(0, 32, 0);
  const cap = new THREE.ConeGeometry(9, 12, 18); cap.translate(0, 84, 0);
  const lamp = new THREE.CylinderGeometry(6.5, 6.5, 10, 18); lamp.translate(0, 72, 0);
  const gallery = new THREE.CylinderGeometry(10, 10, 2.5, 18); gallery.translate(0, 66, 0);
  farol.add(new THREE.Mesh(tower, stripes), new THREE.Mesh(tower, inkHull(tower, 1)), new THREE.Mesh(cap, objMat({ color: '#C8402C' })), new THREE.Mesh(cap, inkHull(cap, 1)),
    new THREE.Mesh(gallery, objMat({ color: '#28305E' })), new THREE.Mesh(lamp, objMat({ color: '#FFD9A0', emit: 1 })));
  // keeper's house
  const hb = new THREE.BoxGeometry(22, 14, 16); hb.translate(-22, 7, 10);
  farol.add(new THREE.Mesh(hb, objMat({ color: '#F4EBD6' })), new THREE.Mesh(hb, inkHull(hb, 1)));
  farol.position.set(fx - OX, h0 - 2, fy - OZ); scene.add(farol);
}
const beam = new THREE.Group();
{
  const g = new THREE.ConeGeometry(130, 1100, 32, 1, true); g.translate(0, -550, 0); g.rotateZ(Math.PI / 2 - .07);
  const mat = new THREE.ShaderMaterial({
    uniforms: { ...U }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    vertexShader: `varying vec3 vP; varying vec3 vW; varying vec3 vN; void main(){ vP = position; vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; vN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: COMMON + `varying vec3 vP; varying vec3 vW; varying vec3 vN;
      void main(){ float along = clamp(vP.x / 1100., 0., 1.); vec3 v = normalize(uCam - vW);
        float edge = pow(abs(dot(normalize(vN), v)), 1.6);
        float a = (1. - along) * (1. - along) * edge * .55 * (.8 + .2 * fbm(vW.xz / 80. - uTime * .2));
        gl_FragColor = vec4(lin(${sRGB('#FFE9C2')}) * a, 1.); }`,
  });
  const b1 = new THREE.Mesh(g, mat), b2 = new THREE.Mesh(g, mat); b2.rotation.y = Math.PI;
  beam.add(b1, b2); beam.position.copy(farol.position).add(new THREE.Vector3(0, 72, 0)); scene.add(beam);
}
// The watchtower (Mirante), the forge and the port.
const smokePuffs = [];
{
  const add = (geo, color, x, y, z, emit) => { const m = new THREE.Mesh(geo, objMat({ color, emit })); m.position.set(x - OX, y, z - OZ); scene.add(m); if (!emit) { const o = new THREE.Mesh(geo, inkHull(geo, 1)); o.position.copy(m.position); scene.add(o); } return m; };
  const [mx, my] = G.stops[1].at, mh = heightAt(mx, my);
  const tw = new THREE.CylinderGeometry(7, 9, 46, 10); tw.translate(0, 23, 0); add(tw, '#F4EBD6', mx, mh, my);
  const tc = new THREE.ConeGeometry(10, 14, 10); tc.translate(0, 53, 0); add(tc, '#30407E', mx, mh, my);
  const fl = new THREE.BoxGeometry(.8, 22, .8); fl.translate(0, 70, 0); add(fl, '#28305E', mx, mh, my);
  const pen = new THREE.BufferGeometry(); pen.setAttribute('position', new THREE.Float32BufferAttribute([0, 80, 0, 16, 76, 0, 0, 72, 0], 3)); pen.computeVertexNormals();
  const pm = new THREE.Mesh(pen, objMat({ color: '#C8402C' })); pm.material.side = THREE.DoubleSide; pm.position.set(mx - OX, mh, my - OZ); scene.add(pm);

  const [ex, ey] = G.stops[3].at, eh = heightAt(ex, ey);
  const hall = new THREE.BoxGeometry(40, 18, 26); hall.translate(0, 9, 0); add(hall, '#F4EBD6', ex, eh, ey);
  const roof = new THREE.CylinderGeometry(0, 24, 12, 4); roof.rotateY(Math.PI / 4); roof.scale(1.1, 1, .78); roof.translate(0, 24, 0); add(roof, '#C8402C', ex, eh, ey);
  const ch = new THREE.BoxGeometry(7, 20, 7); ch.translate(12, 30, 4); add(ch, '#28305E', ex, eh, ey);
  const mouth = new THREE.BoxGeometry(10, 8, 1); mouth.translate(0, 5, 13.2); add(mouth, '#FF8A3A', ex, eh, ey, 1.2);
  const puff = new THREE.SphereGeometry(1, 10, 8);
  for (let i = 0; i < 9; i++) { const m = new THREE.Mesh(puff, objMat({ color: '#C9C2D8' })); m.userData = { base: new THREE.Vector3(ex - OX + 12, eh + 40, ey - OZ + 4), k: i / 9 }; smokePuffs.push(m); scene.add(m); }

  const [px, py] = G.stops[6].at, ph = Math.max(2, heightAt(px, py));
  const pier = new THREE.BoxGeometry(70, 3, 9); pier.translate(-40, 0, 0); add(pier, '#8A5A3A', px, 2, py);
  for (let i = 0; i < 4; i++) { const l = new THREE.SphereGeometry(2.2, 8, 6); add(l, '#FFC870', px - 12 - i * 18, 8, py + 5, 1.5); }
}

/* ---------------- Goiaba Lunar's pixel buildings, as voxels ---------------- */
{
  const SPR = {
    cindra: { o: '#3A1430', R: '#C2557A', r: '#9E3A5C', C: '#FFE3EC', Y: '#FFD866', D: '#5A2040', rows: ['....oooo....', '...oRRRRo...', '..oRRRRRRo..', '.oRRrRRrRRo.', 'oooooooooooo', '.oCCCCCCCCo.', '.oCYYCCYYCo.', '.oCYYCCYYCo.', '.oCCCDDCCCo.', '.oCCCDDCCCo.', '.oooooooooo.'] },
    commissionmatch: { o: '#3A1430', C: '#FFF1E6', P: '#EF7FA6', Y: '#FFD866', B: '#B08BE0', rows: ['...oooooooo.', '...oCCCCCCo.', '...oCPCCYCo.', '...oCCBCCCo.', '...oCYCCPCo.', '...oCCCCCCo.', '...oooooooo.', '....o.oo.o..', '....o.oo.o..', '...o..oo..o.', '...o..oo..o.', '..oo..oo..oo'] },
    mangue: { o: '#3A1430', M: '#8E4AA8', m: '#C487E0', T: '#5A2040', W: '#F6C6D6', rows: ['...oooooo...', '.ooMMMMMMoo.', 'oMMMmMMMMMMo', 'oMmMMMMMmMMo', 'oMMMMMMMMMMo', '.ooMMMMMMoo.', '...ooTToo...', '....oTTo....', '...oTooTo...', '..oTo..oTo..', '.WWWWWWWWWW.'] },
    sparagmos: { o: '#3A1430', S: '#F2C9A0', A: '#5A2040', rows: ['..oooooooo..', '.oSSSSSSSSo.', 'oSSSSSSSSSSo', 'oSAoSAoSAoSo', 'oSAoSAoSAoSo', 'oSSSSSSSSSSo', 'oSAoSAoSAoSo', 'oSAoSAoSAoSo', 'oooooooooooo'] },
  };
  const vox = [], V = 7;
  G.products.forEach((p) => {
    const d = SPR[p.id], rows = d.rows, h = rows.length, w = rows[0].length, base = isleHeight(p.at[0], p.at[1]);
    rows.forEach((row, j) => [...row].forEach((ch, i) => {
      if (ch === '.') return;
      for (let k = 0; k < 2; k++) vox.push({ x: p.at[0] + (i - w / 2) * V, z: p.at[1] + k * V, y: base + (h - 1 - j) * V + V / 2, s: 1, c: d[ch] });
    }));
  });
  const cube = new THREE.BoxGeometry(V, V, V);
  const mat = new THREE.ShaderMaterial({
    uniforms: { ...U },
    vertexShader: `varying vec3 vW; varying vec3 vN; varying vec3 vC; void main(){ vec4 p = instanceMatrix * vec4(position, 1.); vC = instanceColor; vec4 w = modelMatrix * p; vW = w.xyz; vN = normal; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: COMMON + `varying vec3 vW; varying vec3 vN; varying vec3 vC;
      void main(){ float lam = max(dot(normalize(vN), uL), 0.); float lv = floor(clamp(lam * 1.2 + .35, 0., 1.) * 3.) / 3.;
        vec3 col = pow(vC, vec3(1. / 2.2)) * mix(.6, 1.08, lv); gl_FragColor = vec4(lin(fogged(col, vW)), 1.); }`,
  });
  const m = new THREE.InstancedMesh(cube, mat, vox.length), M = new THREE.Matrix4();
  vox.forEach((v, i) => { M.makeTranslation(v.x - OX, v.y, v.z - OZ); m.setMatrixAt(i, M); m.setColorAt(i, new THREE.Color(v.c)); });
  scene.add(m);
}

/* ---------------- the serpent's head ---------------- */
const head = new THREE.Group();
{
  const red = objMat({ color: '#B32A22' }), bone = objMat({ color: '#EFE2C8' });
  const part = (geo, mat, [x, y, z], [sx, sy, sz], rot = [0, 0, 0], hull = 1.4) => {
    const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.scale.set(sx, sy, sz); m.rotation.set(...rot); head.add(m);
    const o = new THREE.Mesh(geo, inkHull(geo, hull / Math.max(sx, sy, sz))); o.position.copy(m.position); o.scale.copy(m.scale); o.rotation.copy(m.rotation); head.add(o);
  };
  const sph = new THREE.SphereGeometry(1, 28, 18), cone = new THREE.ConeGeometry(1, 1, 10); cone.translate(0, .5, 0);
  part(sph, red, [0, 4, 10], [30, 24, 46]);
  part(sph, red, [0, -2, 50], [20, 14, 34]);
  part(sph, bone, [0, -14, 38], [17, 8, 34], [.18, 0, 0]);
  for (const s of [-1, 1]) {
    part(cone, bone, [s * 14, 22, -6], [5, 52, 5], [-1.15, 0, s * .35]);
    part(cone, bone, [s * 9, 6, 72], [2.4, 11, 2.4], [1.25, 0, 0]);
    part(sph, red, [s * 15, 16, 30], [10, 6, 16]);
    for (let k = 0; k < 3; k++) part(cone, red, [s * (22 - k * 2), 4 + k * 6, -14 - k * 10], [4, 26 - k * 5, 4], [-1.4, 0, s * (1.0 + k * .2)]);
  }
  head.userData.eyes = [];
  for (const s of [-1, 1]) {
    const e = new THREE.Mesh(new THREE.SphereGeometry(5.5, 16, 12), objMat({ color: '#FFB347', emit: 1.6 })); e.position.set(s * 17, 13, 36); head.add(e); head.userData.eyes.push(e);
  }
  scene.add(head);
}

/* ---------------- the sea ---------------- */
const roses = G.roses.map((r) => new THREE.Vector3(r.at[0], r.at[1], r.r * 1.3));
const sea = new THREE.Mesh(new THREE.PlaneGeometry(60000, 60000, 1, 1).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({
  uniforms: {
    ...U, uDist: { value: seaDistTex }, uRoses: { value: roses }, uLev: { value: new THREE.Vector4() }, uLevEye: { value: 0 },
    uEyes: { value: Array.from({ length: 6 }, () => new THREE.Vector3()) }, uBeam: { value: new THREE.Vector4(...G.stops[4].at, 0, 1) }, uPtr: { value: new THREE.Vector2(-9999, -9999) },
  },
  vertexShader: `varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
  fragmentShader: COMMON + SPINE_GLSL + `
    uniform sampler2D uDist; uniform vec3 uRoses[2]; uniform vec4 uLev; uniform float uLevEye; uniform vec3 uEyes[6]; uniform vec4 uBeam; uniform vec2 uPtr;
    varying vec3 vW;
    float waves(vec2 p, vec2 cell, float seed){
      vec2 qq = p / cell; qq.x += uTime * .035 + .35 * sin(qq.y * 1.7 + seed);
      float row = floor(qq.y); qq.x += hash12(vec2(row, seed)) * 9.;
      vec2 c = floor(qq), f = fract(qq); float h = hash12(c + seed);
      float y0 = .66 - .34 * sin(3.14159 * pow(f.x, .8));
      float hook = ss(.75, 1., f.x) * .18;
      float dy = abs(f.y - y0 - hook); float w = fwidth(qq.y) * 1.1;
      float s = 1. - ss(.03, .03 + w, dy);
      return s * ss(.05, .2, f.x) * (1. - ss(.82, .98, f.x)) * step(.32, h) * (.55 + .45 * h);
    }
    float roseSDF(vec2 d, float R){
      float r = length(d), a = atan(d.y, d.x);
      float main = R / (1. + 7. * abs(sin(a * 2.)));                         // 4 great points
      float mid = R * .72 / (1. + 7. * abs(sin(a * 2. + 1.5708)));          // 4 between
      float minor = R * .46 / (1. + 7. * abs(sin(a * 4. + 1.5708 * .5)));   // 8 small
      return r - max(max(main, mid), minor);
    }
    void main(){
      vec2 m = vW.xz + uWorld * .5; vec2 uv = m / uWorld;
      float inside = step(0., uv.x) * step(uv.x, 1.) * step(0., uv.y) * step(uv.y, 1.);
      float d = texture2D(uDist, clamp(uv, 0., 1.)).r + length(max(abs(uv - .5) - .5, 0.) * uWorld);
      float px = fwidth(m.x);
      // depth colours: ultramarine shallows to a night that holds stars
      vec3 col = mix(${sRGB('#2442A8')}, ${sRGB('#14246E')}, ss(0., 120., d));
      col = mix(col, ${sRGB('#0A1242')}, ss(120., 700., d));
      col *= .82 + .36 * fbm(m / 900. + vec2(uTime * .004, 0.));
      col = mix(col, ${sRGB('#2B1E66')}, .25 * ss(.55, .8, fbm(m / 1400. + 4.)));
      // shore lines, like an engraver's soundings
      float L = 0.;
      for (int k = 0; k < 6; k++){ float lv = 6. + float(k) * 9. + float(k * k) * 2.4; L += (1. - ss(.5, 1.6, abs(d - lv - sin(uTime * .5 + float(k)) * 1.2) / max(px, .2))) * (1. - float(k) / 6.); }
      col = mix(col, ${sRGB('#C9D4FF')}, clamp(L, 0., 1.) * .55 * ss(.8, 3., 60. / max(px, .1)));
      // engraved waves, two scales
      float wv = waves(m, vec2(74., 21.), 0.) * .5 + waves(m + 37., vec2(148., 42.), 7.) * .35;
      col = mix(col, ${sRGB('#8FA4F2')}, wv * (1. - ss(.6, 2.5, px)) * ss(20., 80., d) * .7);
      // stars on the water
      vec2 sc = floor(m / 16.); float sh = hash12(sc);
      float star = step(.987, sh) * (1. - ss(.6, 1.6, length(fract(m / 16.) - .5) * 16. / max(px * 1.4, .8))) * (.55 + .45 * sin(uTime * 2. + sh * 90.));
      col += ${sRGB('#FFF6DE')} * star * ss(40., 160., d) * .9;
      // compass roses and their rhumb lines, in vermilion
      for (int i = 0; i < 2; i++){
        vec2 dd = m - uRoses[i].xy; float r = length(dd), ang = atan(dd.y, dd.x);
        float spoke = abs(fract(ang / 6.2831 * 32. + .5) - .5) * 6.2831 / 32. * r;
        float rh = (1. - ss(.6, 1.5, spoke / max(px, .3))) * ss(uRoses[i].z * 1.05, uRoses[i].z * 1.4, r) * (1. - ss(600., 2600., r));
        col = mix(col, ${sRGB('#E0452F')}, rh * .42);
        float sd = roseSDF(dd, uRoses[i].z);
        float fill = 1. - ss(-px, px, sd);
        float half_ = step(0., sin(ang * 8.));
        vec3 rc = mix(${sRGB('#E0452F')}, ${sRGB('#F3E6CC')}, half_);
        col = mix(col, rc, fill * .95);
        col = mix(col, ${INK}, (1. - ss(.4, 1.4, abs(sd) / max(px, .2))) * .9);
        float ring = min(abs(r - uRoses[i].z * .62), abs(r - uRoses[i].z * .68));
        col = mix(col, ${sRGB('#F3E6CC')}, (1. - ss(.6, 1.6, ring / max(px, .2))) * .8);
        col = mix(col, ${sRGB('#E0452F')}, 1. - ss(6., 6. + px, r));
      }
      // the serpent under and through the water
      vec2 dc = m - SC_; float rho = length(dc), phi = atan(dc.y, dc.x);
      float t = mod(${SP.th0} - phi, 6.2831) / ${SP.span};
      if (t >= 0. && t <= 1.){
        vec3 S = spine(t); float dr = length(m - S.xz), br = bodyR(t);
        float depth = -S.y;
        float shadow = (1. - ss(br * .55, br * 1.25, dr)) * ss(-br, br * .5, depth) * (1. - ss(br, 140., depth));
        col = mix(col, ${sRGB('#050722')}, shadow * .78);
        float half_w = sqrt(max(br * br - S.y * S.y, 0.));
        float foam = (1. - ss(0., 3. + px, abs(dr - half_w))) * step(abs(S.y), br) * (.6 + .4 * vnoise(m / 6. + uTime));
        float rip = (1. - ss(0., 1.2 + px, abs(fract((dr - half_w) / 9. - uTime * .4) - .5) * 9.)) * step(abs(S.y), br) * (1. - ss(0., 45., dr - half_w)) * step(half_w, dr);
        col = mix(col, ${sRGB('#E8EEFF')}, foam * .85 + rip * .35);
      }
      // the leviathan gliding beneath
      {
        vec2 dir = uLev.zw, nrm = vec2(-dir.y, dir.x); vec2 l = vec2(dot(m - uLev.xy, dir), dot(m - uLev.xy, nrm));
        l += (vec2(vnoise(m / 40. + uTime * .3), vnoise(m / 40. - uTime * .3)) - .5) * 26.;
        float taper = mix(1., .25, 1. - ss(-330., -40., l.x));
        float body = length(vec2(l.x / 420., l.y / (120. * taper)));
        float fluke = length(vec2((l.x + 500.) / 36., l.y / 150.));
        float flipper = length(vec2((l.x - 110.) / 70., (abs(l.y) - 150.) / 32.));
        float lsh = max(max(1. - ss(.75, 1.05, body), 1. - ss(.7, 1.1, fluke)), (1. - ss(.7, 1.1, flipper)) * .8);
        col = mix(col, ${sRGB('#03051A')}, lsh * .72);
        vec2 eyeP = vec2(300., 66.); float ed = length(l - eyeP);
        float eye = (1. - ss(9., 12. + px, ed)) * uLevEye;
        float slit = 1. - ss(1.2, 2.4 + px, abs(l.x - eyeP.x)) ;
        col = mix(col, ${sRGB('#FFB23E')} * 2.2, eye * (1. - slit * .85));
        col += ${sRGB('#FF8A3A')} * (1. - ss(0., 110., ed)) * uLevEye * .3;
      }
      // pairs of eyes in the deep, watching
      for (int i = 0; i < 6; i++){
        float o = uEyes[i].z; if (o < .01) continue;
        vec2 e = m - uEyes[i].xy; float s = 7.;
        float a = 1. - ss(s * .5, s * .5 + px, length(vec2(e.x + s * 1.6, e.y * (1. / max(o, .05)))));
        float b = 1. - ss(s * .5, s * .5 + px, length(vec2(e.x - s * 1.6, e.y * (1. / max(o, .05)))));
        col = mix(col, ${sRGB('#FF6A3D')} * 2.4, (a + b) * o);
        col += ${sRGB('#FF4A2A')} * (1. - ss(0., 60., length(e))) * o * .18;
      }
      // the lighthouse beam on the water
      {
        vec2 bd = m - uBeam.xy; float r = length(bd), a = atan(bd.y, bd.x);
        float diff = min(abs(mod(a - uBeam.z + 3.14159, 6.2831) - 3.14159), abs(mod(a - uBeam.z, 6.2831) - 3.14159));
        float lit = (1. - ss(.04, .13, diff)) * ss(20., 90., r) * (1. - ss(250., 1150., r)) * uBeam.w;
        col += ${sRGB('#FFE9C2')} * lit * (.16 + wv * .8 + L * .4);
      }
      // moonlight glitter
      vec2 g = vec2(vnoise(m / 14. + uTime * .5), vnoise(m / 14. - uTime * .45 + 9.)) - .5;
      vec3 N = normalize(vec3(g.x * .9, 1., g.y * .9)), V = normalize(uCam - vW);
      float sp = pow(max(dot(reflect(-V, N), uMoon), 0.), 380.);
      col += ${sRGB('#FFF3DC')} * (sp * 2.2 + pow(max(dot(reflect(-V, vec3(0, 1, 0)), uMoon), 0.), 30.) * .12);
      // pointer: a ripple of attention
      float pd = distance(m, uPtr); col += ${sRGB('#B9C8FF')} * (1. - ss(0., 1.5 + px, abs(fract(pd / 22. - uTime * .6) - .5) * 22.)) * (1. - ss(10., 110., pd)) * .25;
      gl_FragColor = vec4(lin(fogged(col, vW)), 1.);
    }`,
}));
scene.add(sea);

/* ---------------- clouds ---------------- */
// Cumulus grown from noise: moonlit crowns, lavender undersides, edges that fray into the night.
const cloudTex = [0, 1, 2, 3].map((v) => {
  const W = 384, H = 224, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const x = cv.getContext('2d');
  const img = x.createImageData(W, H), o = v * 31.7;
  const prof = (u) => .2 + .62 * Math.sin(Math.PI * u) ** .9 * (.75 + .5 * fbm2(u * 3 + o, o));
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const u = i / W, w = j / H, top = .86 - prof(u), base = .86;
    const n = fbm2(u * 7 + o, w * 4 + o * .5), n2 = fbm2(u * 22 + o, w * 13);
    const inside = ss(top - .02, top + .14, w + (n - .5) * .22 + (n2 - .5) * .05) * (1 - ss(base - .16, base + .02, w + (n - .5) * .08));
    const edgeU = ss(0, .12, u) * ss(1, .88, u);
    const a = clamp(inside * edgeU * 1.3 - .05, 0, 1);
    const lit = clamp(1 - (w - top) / (base - top + 1e-3) * .9 + (n2 - .5) * .25, 0, 1);
    const k = (j * W + i) * 4;
    img.data[k] = lerp(118, 252, lit); img.data[k + 1] = lerp(124, 246, lit); img.data[k + 2] = lerp(186, 236, lit); img.data[k + 3] = a * 235;
  }
  x.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
});
const clouds = [];
{
  let s = 5; const r = () => hash1(s++ * 3.11);
  for (let i = 0; i < 60; i++) {
    const edge = r(), x = r() * (WW + 2400) - 1200, y = r() * (WH + 1600) - 800;
    const inner = x > 700 && x < WW - 300 && y > 150 && y < WH - 150;
    if (inner || y > WH - 200 || Math.hypot(x - AX, y - AY) < 900) continue;   // the chart, the island and the near shore stay clear
    const alt = 250 + r() * 700, w = 700 + r() * 900;
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: cloudTex[i % 4], transparent: true, depthWrite: false, opacity: .9 }));
    sp.scale.set(w, w * .59, 1); sp.position.set(x - OX, alt, y - OZ); sp.userData = { base: sp.position.clone(), op: .5 + r() * .45, drift: .3 + r() * .6 };
    clouds.push(sp); scene.add(sp);
  }
}

// A bank of cloud that gathers on each flight path, so every journey dives through weather.
const flightClouds = Array.from({ length: 8 }, (_, i) => {
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: cloudTex[i % 4], transparent: true, depthWrite: false, opacity: 0 }));
  sp.visible = false; scene.add(sp); return sp;
});

/* ---------------- camera, stops and flights ---------------- */
const STOPS = [
  { t: [1500, 1000], d: 3700, pitch: 31, yaw: -4 },
  { t: [1420, 1040], d: 640, pitch: 34, yaw: -18 },
  { t: [1640, 1340], d: 620, pitch: 36, yaw: 10 },
  { t: [1830, 1040], d: 660, pitch: 34, yaw: -4 },
  { t: [2520, 640], d: 900, pitch: 13, yaw: -42 },
  { t: [2990, 1080], d: 1700, pitch: 25, yaw: -18 },
  { t: [1120, 1390], d: 1000, pitch: 15, yaw: 95 },
];
const NAMES = G.stops.map((s) => s.name);
const cam = { ...STOPS[0], t: [...STOPS[0].t] }, ptr = { x: 0, y: 0, sx: 0, sy: 0 };
let cur = 0, flight = null;
function camPos(c) {
  const p = c.pitch * Math.PI / 180, y = c.yaw * Math.PI / 180, hd = c.d * Math.cos(p);
  return new THREE.Vector3(c.t[0] - OX + Math.sin(y) * hd, c.d * Math.sin(p), c.t[1] - OZ + Math.cos(y) * hd);
}
function placeCamera(c) {
  const p = (c.pitch + ptr.sy * 1.2) * Math.PI / 180, y = (c.yaw + ptr.sx * 2.4) * Math.PI / 180, hd = c.d * Math.cos(p);
  const tx = c.t[0] - OX, tz = c.t[1] - OZ, th = Math.max(0, c.th || 0);
  camera.position.set(tx + Math.sin(y) * hd, th + c.d * Math.sin(p), tz + Math.cos(y) * hd);
  camera.lookAt(tx, th, tz);
}
function go(to, opts = {}) {
  to = clamp(to, 0, STOPS.length - 1); if (to === cur && !flight) return;
  const from = { ...cam, t: [...cam.t] }, dest = STOPS[to];
  const span = Math.hypot(dest.t[0] - from.t[0], dest.t[1] - from.t[1]);
  flight = { from, dest, to, t0: performance.now(), dur: clamp(1800 + span * 1.1, 2200, 4600), lift: clamp(span / 1.4, 300, 1700), frozen: opts.frozen };
  // gather the cloud bank around the middle of the journey, just under the camera's highest point
  const mid = { t: [lerp(from.t[0], dest.t[0], .5), lerp(from.t[1], dest.t[1], .5)], d: lerp(from.d, dest.d, .5) + flight.lift, pitch: lerp(from.pitch, dest.pitch, .5) + 18 * ss(400, 1400, flight.lift), yaw: lerp(from.yaw, dest.yaw, .5) };
  const apex = camPos(mid), look = new THREE.Vector3(mid.t[0] - OX, 0, mid.t[1] - OZ), dir = look.clone().sub(apex).normalize();
  flightClouds.forEach((c, i) => {
    const k = .3 + hash1(i * 7.7 + to) * .45, side = (hash1(i * 3.1 + to) - .5) * 900, up = (hash1(i * 5.3 + to) - .5) * 260, w = 800 + hash1(i * 1.9) * 900;
    c.position.copy(apex).addScaledVector(dir, apex.distanceTo(look) * k).add(new THREE.Vector3(dir.z, 0, -dir.x).multiplyScalar(side)).add(new THREE.Vector3(0, up, 0));
    c.scale.set(w, w * .59, 1); c.visible = true;
  });
  cur = to; syncUI();
}
function stepFlight(now) {
  if (!flight) return;
  const f = flight, raw = f.frozen != null ? f.frozen : clamp((now - f.t0) / f.dur, 0, 1), e = ease(raw);
  cam.t = [lerp(f.from.t[0], f.dest.t[0], e), lerp(f.from.t[1], f.dest.t[1], e)];
  cam.d = lerp(f.from.d, f.dest.d, e) + f.lift * Math.sin(Math.PI * e);
  cam.pitch = lerp(f.from.pitch, f.dest.pitch, e) + 18 * Math.sin(Math.PI * e) * ss(400, 1400, f.lift);
  let dy = f.dest.yaw - f.from.yaw; cam.yaw = f.from.yaw + dy * e;
  const fog = Math.sin(Math.PI * raw) ** 2;
  flightClouds.forEach((c) => { c.material.opacity = .92 * fog * ss(120, 520, camera.position.distanceTo(c.position)); });
  if (raw >= 1 && f.frozen == null) { flight = null; flightClouds.forEach((c) => (c.visible = false)); }
}

/* ---------------- UI ---------------- */
const route = document.getElementById('route');
NAMES.forEach((n, i) => { const b = document.createElement('button'); b.textContent = n; b.dataset.go = i; route.appendChild(b); });
const stage = document.querySelector('.stage');
function syncUI() {
  document.querySelectorAll('[data-go]').forEach((b) => b.classList.toggle('on', +b.dataset.go === cur));
  stage.classList.toggle('off', cur !== 0);
}
document.addEventListener('click', (e) => { const b = e.target.closest('[data-go]'); if (b) go(+b.dataset.go); });
let wheelLock = 0;
addEventListener('wheel', (e) => { const n = performance.now(); if (n - wheelLock < 900 || Math.abs(e.deltaY) < 20) return; wheelLock = n; go(cur + Math.sign(e.deltaY)); }, { passive: true });
addEventListener('keydown', (e) => {
  if (['ArrowDown', 'ArrowRight', 'PageDown', ' '].includes(e.key)) go(cur + 1);
  if (['ArrowUp', 'ArrowLeft', 'PageUp'].includes(e.key)) go(cur - 1);
  if (e.key === 'Home' || e.key === 'Escape') go(0);
});
const ray = new THREE.Raycaster(), plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), hit = new THREE.Vector3();
addEventListener('pointermove', (e) => {
  ptr.x = e.clientX / innerWidth * 2 - 1; ptr.y = e.clientY / innerHeight * 2 - 1;
  ray.setFromCamera(new THREE.Vector2(ptr.x, -ptr.y), camera);
  if (ray.ray.intersectPlane(plane, hit)) sea.material.uniforms.uPtr.value.set(hit.x + OX, hit.z + OZ);
});
addEventListener('resize', () => { renderer.setSize(innerWidth, innerHeight, false); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); composer.setSize(innerWidth, innerHeight); });

/* ---------------- post ---------------- */
const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
const bloom = new UnrealBloomPass(new THREE.Vector2(innerWidth / 2, innerHeight / 2), .9, .55, .98); composer.addPass(bloom);
composer.addPass(new ShaderPass({
  uniforms: { tDiffuse: { value: null }, uTime: { value: 0 } },
  vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }`,
  fragmentShader: `uniform sampler2D tDiffuse; uniform float uTime; varying vec2 vUv;
    float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
    void main(){ vec4 c = texture2D(tDiffuse, vUv); vec2 d = vUv - .5;
      c.rgb *= 1. - smoothstep(.35, .95, length(d * vec2(1.25, 1.))) * .55;
      c.rgb += (h(vUv * 800. + fract(uTime)) - .5) * .018;
      gl_FragColor = c; }`,
}));
composer.addPass(new OutputPass());

/* ---------------- life ---------------- */
const eyes = sea.material.uniforms.uEyes.value;
const eyeSpots = [[620, 560], [2380, 1900], [3300, 420], [860, 1880], [1960, 1960], [3420, 1560]];
const levPath = (t) => [1850 + Math.cos(t) * 700, 2120 + Math.sin(t) * 170];
let T = 0, last = performance.now();
const frozenT = q.has('t') ? +q.get('t') : null;
function frame(now) {
  const dt = Math.min(.05, (now - last) / 1000); last = now; T = frozenT != null ? frozenT : T + dt;
  U.uTime.value = T;
  ptr.sx += (ptr.x - ptr.sx) * .04; ptr.sy += (ptr.y - ptr.sy) * .04;
  stepFlight(now); placeCamera(cam); U.uCam.value.copy(camera.position);

  // serpent head follows the spine's end
  const p1 = spineJS(1, T), p0 = spineJS(.985, T), fwd = p1.clone().sub(p0).normalize();
  head.scale.setScalar(1.75); head.position.copy(p1).addScaledVector(fwd, 14); head.lookAt(p1.clone().addScaledVector(fwd, 100).add(new THREE.Vector3(0, 10 + 6 * Math.sin(T * .7), 0)));
  const awake = 1 - ss(1400, 2600, camera.position.distanceTo(head.position));
  head.userData.eyes.forEach((e) => { e.material.uniforms.uEmit.value = .4 + awake * 1.4 + .3 * Math.sin(T * 3); e.scale.setScalar((T % 6.1) < .16 ? .2 : 1); });

  // lighthouse beam
  const ba = T * .55; beam.rotation.y = -ba; sea.material.uniforms.uBeam.value.z = ba;

  // forge smoke
  smokePuffs.forEach((m) => { const u = (T * .12 + m.userData.k) % 1; m.position.copy(m.userData.base).add(new THREE.Vector3(u * 26 + Math.sin(u * 5) * 4, u * 70, -u * 8)); m.scale.setScalar(3 + u * 11); m.material.uniforms.uEmit.value = 0; m.visible = u < .96; });

  // leviathan and the eyes in the deep
  const la = T * .035, [lx, ly] = levPath(la), [nx, ny] = levPath(la + .01), ld = Math.hypot(nx - lx, ny - ly) || 1;
  sea.material.uniforms.uLev.value.set(lx, ly, (nx - lx) / ld, (ny - ly) / ld);
  const camMap = [camera.position.x + OX, camera.position.z + OZ];
  sea.material.uniforms.uLevEye.value = .25 + .75 * (1 - ss(900, 2400, Math.hypot(lx - camMap[0], ly - camMap[1]) + camera.position.y * .5)) * ((T % 7.3) < .18 ? 0 : 1);
  eyeSpots.forEach(([ex, ey], i) => { const ph = (T * .11 + i * .37) % 1, open = ss(.0, .08, ph) * (1 - ss(.22, .3, ph)); eyes[i].set(ex + Math.sin(T * .1 + i) * 30, ey, open * ((T * 3 + i) % 4.2 < .15 ? .1 : 1)); });

  // clouds drift, and thin out when the camera passes through them
  clouds.forEach((c) => {
    c.position.x = c.userData.base.x + Math.sin(T * .02 * c.userData.drift + c.userData.base.z) * 60 + T * 4 * c.userData.drift;
    const d = camera.position.distanceTo(c.position);
    c.material.opacity = c.userData.op * ss(180, 700, d);
  });

  composer.passes[2].uniforms.uTime.value = T;
  composer.render();
  requestAnimationFrame(frame);
}

/* ---------------- start ---------------- */
const start = q.has('stop') ? +q.get('stop') : 0;
Object.assign(cam, STOPS[start], { t: [...STOPS[start].t] }); cur = start;
if (q.has('fly')) { const [a, b] = q.get('fly').split(',').map(Number); Object.assign(cam, STOPS[a], { t: [...STOPS[a].t] }); cur = a; go(b, { frozen: +(q.get('ft') || .5) }); }
syncUI();
placeCamera(cam);
window.__go = go; window.__state = () => ({ cur, flying: !!flight });
requestAnimationFrame((n) => { last = n; frame(n); document.body.classList.add('ready'); window.__ready = true; });
