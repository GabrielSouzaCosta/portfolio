/* Carta: a living navigation chart drawn in code.
   The sea is the night sky (WebGL); Terra Firme, its places and the journey are ink (Canvas 2D);
   the crescent island is the studio, in its own pixel style. One gesture = one stop. */
(() => {
  const G = window.CARTA_GEO, TAU = Math.PI * 2, N = G.stops.length;
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const ss = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const ease = (t) => (t < .5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);
  const hash1 = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  const noise1 = (x) => { const i = Math.floor(x), f = x - i; return lerp(hash1(i), hash1(i + 1), f * f * (3 - 2 * f)); };
  const q = new URLSearchParams(location.search);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const INK = '#2A2118', PARCH = '#F2E7CF', PARCH2 = '#E6D6B4', RUB = '#9A3322', GOLD = '#E2BD72', IVORY = '#F3EAD7';

  // ---------- geometry ----------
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
  const cumLen = (pts) => { const c = [0]; for (let i = 1; i < pts.length; i++) c.push(c[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); return c; };
  // Point and angle at arc length u; extends straight past both ends so long labels never pile up.
  function pointAt(pts, cum, u) {
    const L = cum[cum.length - 1];
    if (pts.length < 2) return [pts[0][0], pts[0][1], 0];
    let i;
    if (u <= 0) i = 0; else if (u >= L) i = pts.length - 2;
    else { let lo = 0, hi = cum.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (cum[m] <= u) lo = m; else hi = m; } i = lo; }
    const a = pts[i], b = pts[i + 1], seg = (cum[i + 1] - cum[i]) || 1, f = (u - cum[i]) / seg;
    return [lerp(a[0], b[0], f), lerp(a[1], b[1], f), Math.atan2(b[1] - a[1], b[0] - a[0])];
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
  const closedPath = (pts) => { const p = new Path2D(); pts.forEach(([x, y], i) => (i ? p.lineTo(x, y) : p.moveTo(x, y))); p.closePath(); return p; };
  const openPath = (pts) => { const p = new Path2D(); pts.forEach(([x, y], i) => (i ? p.lineTo(x, y) : p.moveTo(x, y))); return p; };

  const contPts = fray(smooth(G.continent, true, 4), 3.7, 1);
  const isletPts = G.islets.map(([x, y, r], i) => {
    const ctrl = []; for (let k = 0; k < 9; k++) { const a = k / 9 * TAU, rr = r * (.72 + .5 * hash1(i * 13 + k)); ctrl.push([x + Math.cos(a) * rr, y + Math.sin(a) * rr * .78]); }
    return fray(smooth(ctrl, true, 4), i * 5.3 + 1, .22);
  });
  const contPath = closedPath(contPts), contLen = cumLen([...contPts, contPts[0]]).at(-1);
  const seaClip = new Path2D(); seaClip.rect(-500, -500, G.WORLD.w + 1000, G.WORLD.h + 1000); seaClip.addPath(contPath);
  const isletPaths = isletPts.map(closedPath);

  // Land mask and the sea's distance field (2 world units per texel).
  const SC = .5, MW = G.WORLD.w * SC, MH = G.WORLD.h * SC;
  const land = new Uint8Array(MW * MH);
  {
    const m = document.createElement('canvas'); m.width = MW; m.height = MH;
    const mx = m.getContext('2d', { willReadFrequently: true });
    mx.setTransform(SC, 0, 0, SC, 0, 0); mx.fillStyle = '#fff'; mx.fill(contPath); isletPaths.forEach((p) => mx.fill(p));
    const d = mx.getImageData(0, 0, MW, MH).data; for (let i = 0; i < land.length; i++) land[i] = d[i * 4 + 3] > 127 ? 1 : 0;
  }
  const isLand = (x, y) => { const i = Math.round(y * SC), j = Math.round(x * SC); return i >= 0 && j >= 0 && i < MH && j < MW && land[i * MW + j] === 1; };
  function distanceField() { // Felzenszwalb & Huttenlocher exact EDT
    const INF = 1e20, n = Math.max(MW, MH), g = new Float64Array(MW * MH);
    for (let i = 0; i < g.length; i++) g[i] = land[i] ? 0 : INF;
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
    const out = new Float32Array(MW * MH); for (let i = 0; i < out.length; i++) out[i] = Math.min(600, Math.sqrt(g[i]) / SC);
    return out;
  }

  // Courses: dotted roads on land, dashed lanes at sea.
  const courses = G.courses.map((ctrl) => {
    const pts = smooth(ctrl, false, 6), cum = cumLen(pts), onLand = pts.map((p) => isLand(p[0], p[1]));
    const seg = (want) => { const p = new Path2D(); let on = false; pts.forEach(([x, y], i) => { if (onLand[i] === want) { on ? p.lineTo(x, y) : p.moveTo(x, y); on = true; } else on = false; }); return p; };
    return { pts, cum, L: cum.at(-1), land: seg(true), sea: seg(false), all: openPath(pts) };
  });

  // Scattered features, kept clear of places, roads and the shore.
  const nearRoad = (x, y, r) => courses.some((c) => c.pts.some((p) => Math.abs(p[0] - x) < r && Math.abs(p[1] - y) < r && Math.hypot(p[0] - x, p[1] - y) < r));
  const nearPlace = (x, y, k = 1) => G.stops.slice(1).some((s) => Math.hypot(s.at[0] - x, s.at[1] - y) < (s.S || 200) * k);
  const inland = (x, y, r) => isLand(x, y) && isLand(x + r, y) && isLand(x - r, y) && isLand(x, y + r) && isLand(x, y - r);
  const feats = [];
  {
    let seed = 1; const rnd = () => hash1(seed++ * 1.618);
    G.ridges.forEach((ridge, ri) => {
      const pts = smooth(ridge, false, 4), cum = cumLen(pts), L = cum.at(-1);
      for (let u = 20; u < L - 10; u += 46 + rnd() * 16) {
        for (const row of [-1, 0, 1]) {
          if (row && rnd() < .35) continue;
          const [x0, y0] = pointAt(pts, cum, u + row * 18);
          const x = x0 + (rnd() - .5) * 14, y = y0 + row * 34 + (rnd() - .5) * 10, s = (row ? 52 : 74) + rnd() * 26 - ri * 6;
          if (inland(x, y, 30) && !nearPlace(x, y, 1.05) && !nearRoad(x, y - s * .3, 34)) feats.push({ k: 'm', x, y, s, r: [rnd(), rnd(), rnd()] });
        }
      }
    });
    G.forests.forEach(([cx, cy, rx, ry]) => {
      const n = Math.round(rx * ry / 520), placed = [];
      for (let tries = 0; tries < n * 6 && placed.length < n; tries++) {
        const a = rnd() * TAU, d = Math.sqrt(rnd()), x = cx + Math.cos(a) * rx * d, y = cy + Math.sin(a) * ry * d;
        if (placed.some((p) => Math.hypot(p[0] - x, p[1] - y) < 22)) continue;
        if (!inland(x, y, 16) || nearPlace(x, y, .95) || nearRoad(x, y, 24)) continue;
        placed.push([x, y]); feats.push({ k: 't', x, y, s: 30 + rnd() * 14, conifer: rnd() < .45 });
      }
    });
    G.villages.forEach(([vx, vy], vi) => {
      for (let i = 0; i < 5; i++) {
        const x = vx + (rnd() - .5) * 110, y = vy + (rnd() - .5) * 60;
        if (inland(x, y, 16) && !nearRoad(x, y, 16) && !feats.some((f) => f.k === 'h' && Math.hypot(f.x - x, f.y - y) < 30)) feats.push({ k: i === 0 && vi < 2 ? 'c' : 'h', x, y, s: 34 + rnd() * 8 });
      }
    });
    for (let i = 0; i < 260; i++) {
      const x = 1000 + rnd() * 1450, y = 180 + rnd() * 1660;
      if (inland(x, y, 24) && !nearPlace(x, y, .9) && !nearRoad(x, y, 18) && !feats.some((f) => Math.hypot(f.x - x, f.y - y) < 40)) feats.push({ k: 'g', x, y, s: 9 + rnd() * 4 });
    }
    G.stops.forEach((s, i) => { if (s.S) feats.push({ k: 'p', i, x: s.at[0], y: s.at[1] + 1, s: s.S }); });
    feats.sort((a, b) => a.y - b.y);
  }
  const river = (() => {
    const base = smooth(G.river, false, 4), cb = cumLen(base), L = cb.at(-1), mid = [], left = [], right = [];
    base.forEach((p, i) => {
      const a = base[Math.max(0, i - 1)], b = base[Math.min(base.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = (a[1] - b[1]) / l, ny = (b[0] - a[0]) / l;
      const wig = (noise1(cb[i] / 70 + 9) - .5) * 34 + (noise1(cb[i] / 20 + 3) - .5) * 7, w = 2 + 9 * (cb[i] / L) ** 1.4 + (noise1(cb[i] / 30) - .5) * 2;
      const x = p[0] + nx * wig, y = p[1] + ny * wig; mid.push([x, y]); left.push([x + nx * w, y + ny * w]); right.push([x - nx * w, y - ny * w]);
    });
    const crossing = (() => { let best = [1e9]; for (const a of courses[3].pts) for (const m of mid) { const d = Math.hypot(a[0] - m[0], a[1] - m[1]); if (d < best[0]) best = [d, m, a]; } return best[1]; })();
    const ci = courses[3].pts.findIndex((p) => Math.hypot(p[0] - crossing[0], p[1] - crossing[1]) < 14), cp = courses[3].pts;
    const dir = Math.atan2(cp[Math.min(cp.length - 1, ci + 2)][1] - cp[Math.max(0, ci - 2)][1], cp[Math.min(cp.length - 1, ci + 2)][0] - cp[Math.max(0, ci - 2)][0]);
    return { body: closedPath([...left, ...right.slice().reverse()]), left: openPath(left), right: openPath(right), mid, cum: cumLen(mid), bridge: [crossing[0], crossing[1], dir] };
  })();

  // ---------- parchment ----------
  const parch = (() => {
    const T = 512, cv = document.createElement('canvas'); cv.width = cv.height = T;
    const x = cv.getContext('2d'); x.fillStyle = PARCH; x.fillRect(0, 0, T, T);
    let s = 7; const r = () => hash1(s++ * 3.17);
    const tile = (fn) => { for (const dx of [-T, 0, T]) for (const dy of [-T, 0, T]) { x.save(); x.translate(dx, dy); fn(); x.restore(); } };
    for (let i = 0; i < 26; i++) { const cx = r() * T, cy = r() * T, rad = 30 + r() * 120, a = .03 + r() * .06;
      tile(() => { const g = x.createRadialGradient(cx, cy, 0, cx, cy, rad); g.addColorStop(0, `rgba(196,160,104,${a})`); g.addColorStop(1, 'rgba(196,160,104,0)'); x.fillStyle = g; x.fillRect(cx - rad, cy - rad, rad * 2, rad * 2); }); }
    for (let i = 0; i < 900; i++) { const cx = r() * T, cy = r() * T, rad = .4 + r() * 1.1; tile(() => { x.fillStyle = `rgba(110,80,45,${.05 + r() * .08})`; x.beginPath(); x.arc(cx, cy, rad, 0, TAU); x.fill(); }); }
    for (let i = 0; i < 160; i++) { const cx = r() * T, cy = r() * T, a = r() * TAU, l = 6 + r() * 18;
      tile(() => { x.strokeStyle = 'rgba(130,100,60,.06)'; x.lineWidth = .7; x.beginPath(); x.moveTo(cx, cy); x.quadraticCurveTo(cx + Math.cos(a + .4) * l * .6, cy + Math.sin(a + .4) * l * .6, cx + Math.cos(a) * l, cy + Math.sin(a) * l); x.stroke(); }); }
    return cv;
  })();

  // ---------- canvases ----------
  const seaC = $('#sea'), inkC = $('#ink');
  const c = inkC.getContext('2d');
  const parchPat = c.createPattern(parch, 'repeat'); parchPat.setTransform(new DOMMatrix().scale(1.4));
  let W = 1, H = 1, DPR = 1, GDPR = 1;
  function resize() {
    W = innerWidth; H = innerHeight; DPR = Math.min(devicePixelRatio || 1, 2); GDPR = Math.min(devicePixelRatio || 1, 1.5);
    inkC.width = Math.round(W * DPR); inkC.height = Math.round(H * DPR);
    seaC.width = Math.round(W * GDPR); seaC.height = Math.round(H * GDPR);
    measureBar();
  }

  // ---------- sea (WebGL) ----------
  const sea = (() => {
    const gl = seaC.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' });
    if (!gl) return null;
    const VS = '#version 300 es\nin vec2 p; void main(){ gl_Position = vec4(p, 0., 1.); }';
    const FS = `#version 300 es
precision highp float;
uniform vec2 uView; uniform float uDpr; uniform vec3 uCam; uniform float uTime, uReveal, uWake; uniform int uHi;
uniform vec2 uWorld; uniform sampler2D uDist; uniform vec3 uA, uB; uniform vec2 uProd[4];
out vec4 o;
float h21(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(h21(i), h21(i + vec2(1, 0)), f.x), mix(h21(i + vec2(0, 1)), h21(i + vec2(1, 1)), f.x), f.y); }
float fbm(vec2 p){ float s = 0., a = .5; for (int i = 0; i < 4; i++) { s += a * vn(p); p = p * 2.03 + 17.1; a *= .5; } return s; }
float stars(vec2 w, float cell, float dens, float seed){
  vec2 g = w / cell, id = floor(g), f = fract(g);
  float h = h21(id + seed);
  if (h > dens) return 0.;
  vec2 c = vec2(h21(id + seed + 3.1), h21(id + seed + 7.7)) * .8 + .1;
  vec2 dv = (f - c) * cell * uCam.z;
  float big = h21(id + seed + 1.3), sz = mix(.3, 1.3, big * big * big);
  float tw = .6 + .4 * sin(uTime * (.6 + 1.8 * h21(id + seed + 5.)) + h * 60.);
  float s = 1. - smoothstep(sz - .3, sz + .9, length(dv));
  if (big > .94) { vec2 a = abs(dv); s += .55 * ((1. - smoothstep(0., .9, a.y)) * (1. - smoothstep(0., 9., a.x)) + (1. - smoothstep(0., .9, a.x)) * (1. - smoothstep(0., 9., a.y))); }
  return s * tw;
}
float bayer(vec2 p){ int x = int(mod(p.x, 4.)), y = int(mod(p.y, 4.));
  int m[16] = int[16](0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5); return (float(m[y * 4 + x]) + .5) / 16.; }
void main(){
  vec2 css = vec2(gl_FragCoord.x, uView.y * uDpr - gl_FragCoord.y) / uDpr;
  vec2 w = uCam.xy + (css - uView * .5) / uCam.z;
  // the night sea
  float n = fbm(w * .0011 + vec2(uTime * .003, 0.));
  vec3 col = mix(vec3(.031, .043, .15), vec3(.075, .095, .26), smoothstep(.25, .85, n));
  float u = w.x - (2525. + (w.y - 1000.) * .14);
  float band = exp(-u * u / (2. * 200. * 200.));
  col += band * (vec3(.21, .12, .30) * fbm(w * .0035 + 3.) * .95 + vec3(.05, .03, .08));
  col += vec3(.12, .07, .21) * smoothstep(.55, .85, fbm(w * .0007 + vec2(-uTime * .002, 5.))) * .7;
  col += vec3(.22, .08, .17) * smoothstep(.62, .9, fbm(w * .0013 + 11.)) * .42;
  vec2 wf = uCam.xy * .82 + (css - uView * .5) / uCam.z;
  col += vec3(1., .95, .86) * (stars(w, 44., .30, 0.) + .8 * stars(wf, 29., .14 + band * .38, 9.));
  // water lines around Terra Firme, drifting slowly outward
  vec2 uv = w / uWorld;
  float d = (uv.x < 0. || uv.y < 0. || uv.x > 1. || uv.y > 1.) ? 600. : texture(uDist, uv).r;
  vec3 gold = vec3(.886, .741, .447);
  float ph = sqrt(max(d, 0.) / 5.) - uTime * .04, fw = max(fwidth(ph), 1e-4), a = abs(fract(ph + .5) - .5);
  float line = 1. - smoothstep(fw * .4, fw * 1.15, a);
  float reach = uReveal * 260.;
  float env = exp(-d / 85.) * smoothstep(2., 6., d) * (1. - smoothstep(reach - 50., reach, d));
  col = mix(col, gold, line * env * .62);
  col += gold * exp(-d / 18.) * .08 * step(.5, d) * uReveal;
  // the crescent island, in pixels
  float PX = 6.;
  vec2 cell = floor(w / PX), qq = (cell + .5) * PX;
  vec2 da = normalize(qq - uA.xy + 1e-3), db = normalize(qq - uB.xy + 1e-3);
  float rA = uA.z + (vn(da * 2.2 + 1.) - .5) * 40. + (vn(da * 7. + 5.) - .5) * 14.;
  float rB = uB.z + (vn(db * 2.2 + 7.) - .5) * 30. + (vn(db * 6. + 9.) - .5) * 12.;
  float sd = max(length(qq - uA.xy) - rA, -(length(qq - uB.xy) - rB));
  float shown = smoothstep(.25, .8, uReveal);
  vec3 ic;
  if (sd < 0.) {
    float k = floor(-sd / PX);
    vec2 nrm = normalize(qq - uA.xy);
    float lit = .55 + .45 * dot(nrm, normalize(vec2(-.6, -.8)));
    if (k < 1.) ic = vec3(.23, .07, .17);
    else if (k < 3.) ic = lit > .7 ? vec3(.80, .36, .50) : vec3(.60, .22, .36);
    else if (k < 4.) ic = vec3(1., .89, .93);
    else {
      float v = lit * .55 + fbm(cell * .09) * .55 - .08;
      float th = bayer(cell);
      ic = v + th * .18 > .78 ? vec3(.98, .76, .83) : v + th * .18 > .56 ? vec3(.93, .59, .71) : vec3(.83, .45, .60);
      vec2 sc = floor(cell / 7.), sp = floor(vec2(h21(sc + 2.), h21(sc + 5.)) * 5.) + 1.;
      vec2 lc = cell - sc * 7.;
      if (h21(sc + 9.) < .55 && k > 6.) {
        if (lc == sp || lc == sp + vec2(1., 0.)) ic = vec3(.29, .09, .22);
        else if (lc == sp + vec2(0., -1.)) ic = vec3(1., .9, .94);
      }
    }
    ic *= .8 + .2 * uWake;
    col = mix(col, ic, shown);
  } else {
    float k = floor(sd / PX);
    float ring = mod(k + floor(uTime * .6), 5.) < 1. ? 1. : 0.;
    float e2 = exp(-sd / 75.) * step(1.5, k);
    col = mix(col, vec3(.94, .67, .77), ring * e2 * .55 * shown);
    col += vec3(.94, .67, .77) * exp(-sd / 45.) * .09 * (.6 + uWake) * shown;
  }
  // the four products: pixel beacons, a column of light on the one in focus
  for (int i = 0; i < 4; i++) {
    vec2 r = cell - floor(uProd[i] / PX);
    float col1 = (uHi == i && abs(r.x + .5) < 1. && r.y < -1. && r.y > -30.) ? (1. + r.y / 30.) * (.55 + .45 * step(.5, fract(uTime * 2. - r.y * .12))) : 0.;
    col = mix(col, vec3(1., .93, .96), clamp(col1, 0., 1.) * shown);
  }
  // off the sheet: deeper night; and a soft vignette
  vec2 ins = smoothstep(vec2(-60.), vec2(20.), w) * smoothstep(vec2(-60.), vec2(20.), uWorld - w);
  col *= mix(.5, 1., ins.x * ins.y);
  vec2 vq = css / uView - .5;
  col *= 1. - .42 * pow(clamp(length(vq * vec2(1., .9)) * 1.3, 0., 1.), 2.6);
  o = vec4(col, 1.);
}`;
    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
    const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(pr));
    gl.useProgram(pr);
    const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.R16F, MW, MH, 0, gl.RED, gl.FLOAT, distanceField());
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    const U = {}; ['uView', 'uDpr', 'uCam', 'uTime', 'uReveal', 'uWake', 'uHi', 'uWorld', 'uDist', 'uA', 'uB', 'uProd'].forEach((k) => (U[k] = gl.getUniformLocation(pr, k)));
    gl.uniform2f(U.uWorld, G.WORLD.w, G.WORLD.h); gl.uniform1i(U.uDist, 0);
    gl.uniform3f(U.uA, ...G.isle.a); gl.uniform3f(U.uB, ...G.isle.b);
    return (s) => {
      gl.viewport(0, 0, seaC.width, seaC.height);
      gl.uniform2f(U.uView, W, H); gl.uniform1f(U.uDpr, seaC.width / W);
      gl.uniform3f(U.uCam, cam.x, cam.y, cam.z); gl.uniform1f(U.uTime, s.t); gl.uniform1f(U.uReveal, s.reveal);
      gl.uniform1f(U.uWake, s.wake); gl.uniform1i(U.uHi, s.hi);
      gl.uniform2fv(U.uProd, sprites.flatMap((sp) => [sp.x0 + sp.w / 2, sp.y0]));
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
  })();

  // ---------- ink helpers ----------
  let Z = 1, T = 0;
  const lw = (n) => n * (.72 + .4 * Z) / Z;           // ink weight: thickens gently as you come closer
  const ts = (n) => n / Math.sqrt(Z);                  // label size: grows with zoom, but slower
  const ink = (p, w = 1, col = INK) => { c.strokeStyle = col; c.lineWidth = lw(w); c.stroke(p); };
  const fillInk = (p, fill = PARCH, w = 1) => { c.fillStyle = fill; c.fill(p); ink(p, w); };
  const poly = (pts, close = true) => { const p = new Path2D(); pts.forEach(([x, y], i) => (i ? p.lineTo(x, y) : p.moveTo(x, y))); if (close) p.closePath(); return p; };
  const rectP = (x, y, w, h) => { const p = new Path2D(); p.rect(x, y, w, h); return p; };
  const circP = (x, y, r) => { const p = new Path2D(); p.arc(x, y, r, 0, TAU); return p; };
  function hatchIn(path, x0, y0, x1, y1, gap, slope = .3, w = .55, alpha = 1) {
    gap = Math.max(gap, 2.6 / Z);
    c.save(); c.clip(path); c.beginPath(); c.rect(x0, y0, x1 - x0, y1 - y0); c.clip();
    c.beginPath(); const hgt = y1 - y0;
    for (let x = x0 - Math.abs(slope) * hgt; x < x1 + Math.abs(slope) * hgt; x += gap) { c.moveTo(x, y0); c.lineTo(x + hgt * slope, y1); }
    c.globalAlpha *= alpha; c.strokeStyle = INK; c.lineWidth = lw(w); c.stroke(); c.restore();
  }
  function glow(x, y, r, rgb, a, mode = 'lighter') {
    if (a <= .002) return;
    const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(1, `rgba(${rgb},0)`);
    c.save(); c.globalCompositeOperation = mode; c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); c.restore();
  }
  const warm = (x, y, r, a) => glow(x, y, r, '226,160,70', a, 'multiply');
  const F = { it: (n) => `italic ${n}px "IM Fell English"`, sc: (n) => `${n}px "IM Fell English SC"`, px: (n) => `${n}px VT323` };
  function textAlong(str, pts, size, font, color, spacing = 0, dy = 0) {
    c.save(); c.font = F[font](size); c.fillStyle = color; c.textBaseline = 'middle';
    const ch = [...str], wd = ch.map((k) => c.measureText(k).width), sp = spacing * size;
    const total = wd.reduce((a, b) => a + b, 0) + sp * (ch.length - 1), cum = cumLen(pts);
    let s = (cum.at(-1) - total) / 2;
    ch.forEach((k, i) => {
      const [x, y, a] = pointAt(pts, cum, s + wd[i] / 2);
      c.save(); c.translate(x, y); c.rotate(a); c.fillText(k, -wd[i] / 2, dy); c.restore();
      s += wd[i] + sp;
    });
    c.restore();
  }
  function label(str, x, y, size, font, color, align = 'center') {
    c.save(); c.font = F[font](size); c.fillStyle = color; c.textAlign = align; c.textBaseline = 'middle'; c.fillText(str, x, y); c.restore();
  }

  // ---------- the land's small things ----------
  function mountain({ x, y, s, r }) {
    const h = s * (.7 + .4 * r[0]), w = s * (.55 + .15 * r[1]), px = x + (r[2] - .5) * s * .2;
    const p = new Path2D(); p.moveTo(x - w, y);
    p.bezierCurveTo(x - w * .55, y - h * .3, px - w * .3, y - h * .92, px, y - h);
    p.bezierCurveTo(px + w * .28, y - h * .92, x + w * .5, y - h * .35, x + w, y);
    c.fillStyle = PARCH; c.fill(p);
    hatchIn(p, px + s * .03, y - h - 2, x + w + 2, y + 2, s * .075, .32, .6);
    ink(p, 1.05);
    const rl = new Path2D(); rl.moveTo(px, y - h); rl.quadraticCurveTo(px + w * .1, y - h * .55, px + w * .3, y - h * .12); ink(rl, .7);
    const gnd = new Path2D(); gnd.moveTo(x + w * .2, y + 1.5); gnd.lineTo(x + w * 1.25, y + 1.5); ink(gnd, .55);
  }
  function tree({ x, y, s, conifer }) {
    const trunk = new Path2D(); trunk.moveTo(x, y); trunk.lineTo(x, y - s * .32); ink(trunk, .8);
    if (conifer) {
      const p = poly([[x, y - s * 1.02], [x + s * .26, y - s * .26], [x - s * .26, y - s * .26]]);
      c.fillStyle = PARCH; c.fill(p); hatchIn(p, x + s * .02, y - s, x + s * .3, y - s * .2, s * .09, -.15, .5); ink(p, .85);
    } else {
      const cy = y - s * .58, r = s * .3, p = circP(x, cy, r);
      c.fillStyle = PARCH; c.fill(p); ink(p, .85);
      const sh = new Path2D(); sh.arc(x + r * .05, cy, r * .66, -.7, 1.2); ink(sh, .55);
      const sh2 = new Path2D(); sh2.arc(x + r * .1, cy + r * .1, r * .38, -.2, 1.1); ink(sh2, .45);
    }
  }
  function house(x, y, s, roof = RUB) {
    const bw = s * .3, bh = s * .34;
    fillInk(rectP(x - bw, y - bh, bw * 2, bh), PARCH, .85);
    const rf = poly([[x - bw * 1.25, y - bh], [x, y - bh - s * .36], [x + bw * 1.25, y - bh]]); fillInk(rf, roof, .85);
    hatchIn(rf, x, y - bh - s * .4, x + bw * 1.3, y - bh, s * .07, 0, .45, .6);
    c.fillStyle = INK; c.fillRect(x - s * .055, y - s * .15, s * .11, s * .15);
  }
  function church(x, y, s) {
    fillInk(rectP(x - s * .1, y - s * .34, s * .55, s * .34), PARCH, .85);
    fillInk(poly([[x - s * .14, y - s * .34], [x + s * .17, y - s * .58], [x + s * .49, y - s * .34]]), RUB, .85);
    fillInk(rectP(x - s * .36, y - s * .72, s * .26, s * .72), PARCH, .9);
    fillInk(poly([[x - s * .4, y - s * .72], [x - s * .23, y - s * 1.12], [x - s * .06, y - s * .72]]), RUB, .85);
    const cr = new Path2D(); cr.moveTo(x - s * .23, y - s * 1.12); cr.lineTo(x - s * .23, y - s * 1.28); cr.moveTo(x - s * .29, y - s * 1.22); cr.lineTo(x - s * .17, y - s * 1.22); ink(cr, .8);
    c.fillStyle = INK; c.beginPath(); c.arc(x - s * .23, y - s * .5, s * .045, 0, TAU); c.fill();
  }
  function tuft({ x, y, s }) { const p = new Path2D(); p.moveTo(x - s * .5, y); p.lineTo(x - s * .35, y - s * .6); p.moveTo(x, y); p.lineTo(x, y - s); p.moveTo(x + s * .5, y); p.lineTo(x + s * .35, y - s * .6); c.save(); c.globalAlpha *= .55; ink(p, .55); c.restore(); }

  // ---------- the five places ----------
  const wakeAt = new Array(N).fill(null), visited = new Set();
  const wakeLvl = (i) => (wakeAt[i] == null ? 0 : ss(0, .9, T - wakeAt[i]));
  let hover = -1, hoverLvl = new Array(N).fill(0);
  const beams = [];
  function mirante(x, y, S, w) {
    const hill = new Path2D(); hill.moveTo(x - S * .95, y + S * .06);
    hill.bezierCurveTo(x - S * .55, y - S * .22, x + S * .3, y - S * .3, x + S * .95, y + S * .06);
    c.fillStyle = PARCH; c.fill(hill); hatchIn(hill, x + S * .12, y - S * .35, x + S, y + S * .1, S * .05, .5, .55); ink(hill, 1.1);
    const by = y - S * .12, ty = y - S * .9;
    const tower = poly([[x - S * .17, by], [x - S * .135, ty], [x + S * .135, ty], [x + S * .17, by]]);
    c.fillStyle = PARCH; c.fill(tower); hatchIn(tower, x + S * .07, ty, x + S * .2, by, S * .03, .06, .5);
    const st = new Path2D();
    for (let k = 1; k < 6; k++) {
      const yy = lerp(by, ty, k / 6), hw = lerp(S * .17, S * .135, k / 6); st.moveTo(x - hw, yy); st.lineTo(x + hw, yy);
      for (let j = -1; j <= 1; j++) { const jx = x + (j + (k % 2) * .5) * S * .085; st.moveTo(jx, yy); st.lineTo(jx, yy + (by - ty) / 6); }
    }
    c.save(); c.globalAlpha *= .45; ink(st, .5); c.restore();
    ink(tower, 1.2);
    const win = new Path2D(); win.moveTo(x - S * .03, y - S * .5); win.lineTo(x - S * .03, y - S * .6); win.arc(x, y - S * .6, S * .03, Math.PI, 0); win.lineTo(x + S * .03, y - S * .5); win.closePath();
    c.fillStyle = w > 0 ? `rgba(255,${190 + 40 * w | 0},120,1)` : INK; c.fill(win); ink(win, .7);
    const pw = S * .2, ph = S * .075, py = ty;
    fillInk(rectP(x - pw, py - ph, pw * 2, ph), PARCH, 1.1);
    for (let k = 0; k < 4; k++) fillInk(rectP(x - pw + (k + .5) * (pw / 2) - S * .03, py - ph - S * .055, S * .06, S * .055), PARCH, 1);
    const ox = x + S * .05, oy = py - ph - S * .085, ang = -.36;
    const tri = new Path2D(); tri.moveTo(ox, oy); tri.lineTo(ox - S * .08, py - ph); tri.moveTo(ox, oy); tri.lineTo(ox + S * .07, py - ph); ink(tri, .8);
    c.save(); c.translate(ox, oy); c.rotate(ang);
    const tube = poly([[-S * .12, -S * .024], [S * .3, -S * .042], [S * .3, S * .042], [-S * .12, S * .024]]);
    fillInk(tube, PARCH2, 1); const bd = new Path2D(); bd.moveTo(S * .06, -S * .032); bd.lineTo(S * .06, S * .032); bd.moveTo(S * .19, -S * .038); bd.lineTo(S * .19, S * .038); ink(bd, .7);
    c.restore();
    const fx = x - pw + S * .025, fy0 = py - ph - S * .055, fy1 = fy0 - S * .38, wv = Math.sin(T * 2.6) * S * .03;
    const pole = new Path2D(); pole.moveTo(fx, fy0); pole.lineTo(fx, fy1); ink(pole, .9);
    const pen = new Path2D(); pen.moveTo(fx, fy1); pen.quadraticCurveTo(fx + S * .16, fy1 + wv, fx + S * .32, fy1 + S * .05 + wv * 1.4); pen.quadraticCurveTo(fx + S * .16, fy1 + S * .08 + wv, fx, fy1 + S * .11); pen.closePath();
    fillInk(pen, RUB, .8);
    if (w > 0) {
      const tx = ox + Math.cos(ang) * S * .3, ty2 = oy + Math.sin(ang) * S * .3, len = S * 6.5 * ss(0, 1, w), ex = tx + Math.cos(ang) * len, ey = ty2 + Math.sin(ang) * len;
      beams.push(() => {
        const sight = new Path2D(); sight.moveTo(tx, ty2); sight.lineTo(ex, ey);
        c.save(); c.setLineDash([lw(5), lw(5)]); c.lineDashOffset = -T * 8 / Z; ink(sight, 1.1, `rgba(160,90,30,${.75 * w})`); c.restore();
        const tw = .7 + .3 * Math.sin(T * 3); c.save(); c.translate(ex, ey); c.rotate(T * .4); c.fillStyle = `rgba(190,110,40,${w * tw})`;
        c.beginPath(); for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2, R = 9 / Z * (1 + .5 * w); c.lineTo(Math.cos(a) * R, Math.sin(a) * R); c.lineTo(Math.cos(a + .785) * R * .25, Math.sin(a + .785) * R * .25); } c.closePath(); c.fill(); c.restore();
      });
    }
  }
  function signpost(x, y, S, w, i0) {
    c.save(); c.setLineDash([lw(2.2), lw(3.6)]); const ring = new Path2D(); ring.ellipse(x, y, S * .62, S * .18, 0, 0, TAU); ink(ring, .8); c.restore();
    [[-.5, .08], [.42, .1], [-.2, .15], [.25, -.05]].forEach(([dx, dy], k) => { const st = new Path2D(); st.ellipse(x + dx * S, y + dy * S, S * .045, S * .025, 0, 0, TAU); fillInk(st, PARCH2, .6); if (k > 3) ink(st); });
    fillInk(rectP(x - S * .032, y - S * 1.06, S * .064, S * 1.06), PARCH2, 1.1);
    hatchIn(rectP(x - S * .032, y - S * 1.06, S * .064, S * 1.06), x + S * .005, y - S * 1.06, x + S * .04, y, S * .02, 0, .5);
    fillInk(poly([[x - S * .055, y - S * 1.06], [x, y - S * 1.14], [x + S * .055, y - S * 1.06]]), INK, .8);
    const age = wakeAt[i0] == null ? 99 : T - wakeAt[i0];
    [[.92, 1, .52], [.76, -1, .46], [.6, 1, .38]].forEach(([hh, dir, len], i) => {
      const swing = Math.exp(-age * 1.6) * Math.sin(age * 8 + i * 1.3) * .55;
      c.save(); c.translate(x, y - S * hh); c.rotate((i === 2 ? .12 : -.04) * dir + swing * dir); c.scale(dir, 1);
      const L = S * len, hb = S * .065;
      const board = poly([[S * .03, -hb], [L - hb, -hb], [L, 0], [L - hb, hb], [S * .03, hb]]);
      fillInk(board, i === 0 && w > 0 ? `rgb(${242 - 10 * w | 0},${231 - 30 * w | 0},${207 - 100 * w | 0})` : PARCH, 1);
      const lt = new Path2D(); lt.moveTo(S * .09, 0); lt.lineTo(L - hb * 1.8, 0);
      c.save(); c.setLineDash([lw(2.6), lw(1.6)]); c.globalAlpha *= .55; ink(lt, .9); c.restore();
      c.restore();
    });
    
  }
  function forja(x, y, S, w) {
    const bx = x - S * .64, bw = S * .7, bh = S * .4, by = y - S * .04;
    const wall = rectP(bx, by - bh, bw, bh);
    c.fillStyle = PARCH; c.fill(wall); hatchIn(wall, bx + bw * .72, by - bh, bx + bw, by, S * .028, .05, .5); ink(wall, 1.1);
    const stones = new Path2D(); for (let k = 0; k < 9; k++) { const sx = bx + hash1(k * 3.1) * bw * .65, sy = by - hash1(k * 5.7) * bh * .9; stones.moveTo(sx, sy); stones.lineTo(sx + S * .06, sy); }
    c.save(); c.globalAlpha *= .5; ink(stones, .55); c.restore();
    const roof = poly([[bx - S * .07, by - bh], [bx + S * .12, by - bh - S * .27], [bx + bw - S * .12, by - bh - S * .27], [bx + bw + S * .07, by - bh]]);
    fillInk(roof, '#B5573E', 1.05); hatchIn(roof, bx - S * .1, by - bh - S * .3, bx + bw + S * .1, by - bh, S * .045, 0, .5, .5);
    const cx0 = bx + bw - S * .23, ctop = by - bh - S * .52;
    fillInk(rectP(cx0, ctop, S * .11, S * .36), PARCH, 1); fillInk(rectP(cx0 - S * .015, ctop - S * .03, S * .14, S * .035), PARCH2, .9);
    const fl = .8 + .2 * Math.sin(T * 13) * Math.sin(T * 7.3);
    const mouth = new Path2D(); mouth.moveTo(bx + S * .12, by); mouth.lineTo(bx + S * .12, by - S * .17); mouth.arc(bx + S * .22, by - S * .17, S * .1, Math.PI, 0); mouth.lineTo(bx + S * .32, by); mouth.closePath();
    if (w > 0) { const g = c.createRadialGradient(bx + S * .22, by - S * .06, 0, bx + S * .22, by - S * .1, S * .2); g.addColorStop(0, `rgba(255,214,120,${fl})`); g.addColorStop(1, `rgba(160,52,30,${fl})`); c.fillStyle = g; } else c.fillStyle = '#3a2c20';
    c.fill(mouth); ink(mouth, 1);
    fillInk(rectP(bx + S * .44, by - S * .2, S * .1, S * .2), INK, .8);
    const ax = x + S * .22, ay = y + S * .02;
    const anvil = poly([[ax - S * .08, ay], [ax - S * .05, ay - S * .055], [ax - S * .03, ay - S * .055], [ax - S * .035, ay - S * .1], [ax - S * .13, ay - S * .115], [ax - S * .05, ay - S * .15], [ax + S * .1, ay - S * .15], [ax + S * .1, ay - S * .105], [ax + S * .035, ay - S * .1], [ax + S * .03, ay - S * .055], [ax + S * .05, ay - S * .055], [ax + S * .08, ay]]);
    fillInk(anvil, '#3b2f25', .9);
    const hm = new Path2D(); hm.moveTo(ax + S * .16, ay); hm.lineTo(ax + S * .26, ay - S * .17); ink(hm, 1.2); fillInk(rectP(ax + S * .22, ay - S * .21, S * .09, S * .05), '#3b2f25', .8);
    const w0 = .35 + .65 * w;
    for (let i = 0; i < 5; i++) {
      const u = ((T * .13) + i / 5) % 1, sx = cx0 + S * .055 + u * S * .2 + Math.sin(u * 6 + i) * S * .03, sy = ctop - S * .04 - u * S * .55, r = S * (.03 + u * .055);
      c.save(); c.globalAlpha *= (1 - u) * (1 - u) * w0; const pf = new Path2D(); [[0, 0, 1], [-.7, .35, .7], [.75, .3, .75], [.1, -.55, .65]].forEach(([dx, dy, k]) => pf.arc(sx + dx * r, sy + dy * r, r * k, 0, TAU));
      ink(pf, 1.1); c.fillStyle = PARCH; c.fill(pf); c.restore();
    }
    if (w > 0) {
      const cyc = 1.35, ph = (T % cyc) / cyc, burst = Math.floor(T / cyc);
      if (ph < .6) {
        const u = ph / .6; c.save(); c.globalCompositeOperation = 'lighter';
        for (let i = 0; i < 16; i++) {
          const a = -Math.PI / 2 + (hash1(i * 7.1 + burst * 3.3) - .5) * 2.4, sp = S * (.35 + hash1(i * 3.7 + burst) * .5);
          const px2 = ax + Math.cos(a) * sp * u, py2 = ay - S * .16 + Math.sin(a) * sp * u + S * .8 * u * u;
          c.fillStyle = `rgba(255,${200 + 40 * hash1(i) | 0},120,${(1 - u) * w})`; c.beginPath(); c.arc(px2, py2, lw(1.4), 0, TAU); c.fill();
        }
        c.restore();
      }
      warm(bx + S * .22, by - S * .06, S * .45, .25 * w * fl);
    }
  }
  function farol(x, y, S, w) {
    [[-.18, .02, .2, .1], [.12, .05, .22, .11], [-.02, .1, .3, .09]].forEach(([dx, dy, rx, ry], k) => {
      const p = new Path2D(); const cx = x + dx * S, cy = y + dy * S;
      for (let j = 0; j <= 10; j++) { const a = Math.PI + j / 10 * Math.PI, rr = 1 + (hash1(k * 11 + j) - .5) * .35; const px = cx + Math.cos(a) * rx * S * rr, py = cy + Math.sin(a) * ry * S * rr * 1.6; j ? p.lineTo(px, py) : p.moveTo(px, py); }
      p.closePath(); c.fillStyle = PARCH2; c.fill(p); hatchIn(p, cx, cy - ry * S * 2, cx + rx * S * 1.2, cy + 2, S * .035, .4, .5); ink(p, 1);
    });
    const by = y - S * .02, ty = y - S * .78;
    const tower = poly([[x - S * .13, by], [x - S * .085, ty], [x + S * .085, ty], [x + S * .13, by]]);
    c.fillStyle = PARCH; c.fill(tower);
    c.save(); c.clip(tower); c.fillStyle = RUB; for (let k = 0; k < 3; k++) { const y0 = lerp(by, ty, (k * 2 + 1) / 6.4); c.fillRect(x - S * .2, y0 - S * .07, S * .4, S * .1); } c.restore();
    hatchIn(tower, x + S * .04, ty, x + S * .15, by, S * .025, .06, .5); ink(tower, 1.2);
    fillInk(rectP(x - S * .13, ty - S * .025, S * .26, S * .025), PARCH2, 1);
    const rail = new Path2D(); for (let k = 0; k <= 6; k++) { const rx = x - S * .12 + k * S * .04; rail.moveTo(rx, ty - S * .025); rail.lineTo(rx, ty - S * .07); } rail.moveTo(x - S * .13, ty - S * .07); rail.lineTo(x + S * .13, ty - S * .07); ink(rail, .6);
    const lx = x - S * .065, ly = ty - S * .19, lw2 = S * .13, lh = S * .14;
    const lant = rectP(lx, ly, lw2, lh);
    c.fillStyle = w > 0 ? `rgba(255,${210 + 30 * w | 0},${130 + 60 * w | 0},1)` : PARCH2; c.fill(lant);
    const mull = new Path2D(); mull.moveTo(x, ly); mull.lineTo(x, ly + lh); mull.moveTo(lx + lw2 / 3, ly); mull.lineTo(lx + lw2 / 3, ly + lh); mull.moveTo(lx + lw2 * 2 / 3, ly); mull.lineTo(lx + lw2 * 2 / 3, ly + lh); ink(mull, .55); ink(lant, 1);
    const dome = new Path2D(); dome.moveTo(lx - S * .015, ly); dome.quadraticCurveTo(x, ly - S * .14, lx + lw2 + S * .015, ly); dome.closePath(); fillInk(dome, RUB, 1);
    const fin = new Path2D(); fin.moveTo(x, ly - S * .07); fin.lineTo(x, ly - S * .13); ink(fin, .9);
    if (w > 0) {
      const cx = x, cy = ly + lh * .5;
      beams.push(() => {
        const R = S * 9.5, th = T * .55;
        c.save(); c.clip(seaClip, 'evenodd'); c.globalCompositeOperation = 'lighter';
        for (const off of [0, Math.PI]) {
          const g = c.createRadialGradient(cx, cy, 0, cx, cy, R); g.addColorStop(0, `rgba(255,226,160,${.34 * w})`); g.addColorStop(.25, `rgba(255,214,140,${.12 * w})`); g.addColorStop(1, 'rgba(255,214,140,0)');
          c.fillStyle = g; c.beginPath(); c.moveTo(cx, cy); c.arc(cx, cy, R, th + off - .09, th + off + .09); c.closePath(); c.fill();
        }
        c.restore();
        glow(cx, cy, S * .5, '255,226,160', .55 * w);
      });
    }
  }
  function boat(x, y, s, dir = 1) {
    c.save(); c.translate(x, y); c.scale(dir, 1);
    const hull = new Path2D(); hull.moveTo(-s * .5, -s * .05); hull.quadraticCurveTo(0, s * .22, s * .5, -s * .08); hull.lineTo(s * .38, -s * .02); hull.lineTo(-s * .4, -s * .02); hull.closePath();
    fillInk(hull, PARCH2, .9);
    const m = new Path2D(); m.moveTo(-s * .02, -s * .03); m.lineTo(-s * .02, -s * .62); m.moveTo(-s * .02, -s * .5); m.lineTo(s * .3, -s * .1); ink(m, .8);
    c.restore();
  }
  let sentAt = null;
  function porto(x, y, S, w) {
    const pier = rectP(x - S * .82, y - S * .035, S * .8, S * .07); fillInk(pier, PARCH2, 1);
    const pl = new Path2D(); for (let k = 1; k < 13; k++) { const px = x - S * .82 + k * S * .06; pl.moveTo(px, y - S * .035); pl.lineTo(px, y + S * .035); } c.save(); c.globalAlpha *= .5; ink(pl, .5); c.restore();
    const posts = new Path2D(); for (let k = 0; k < 6; k++) { const px = x - S * .78 + k * S * .14; posts.moveTo(px, y + S * .035); posts.lineTo(px, y + S * .09); } ink(posts, .9);
    [-.74, -.42, -.1].forEach((dx) => {
      const lx = x + dx * S; const lp = new Path2D(); lp.moveTo(lx, y - S * .035); lp.lineTo(lx, y - S * .2); ink(lp, .8);
      const lamp = rectP(lx - S * .022, y - S * .25, S * .044, S * .05); c.fillStyle = w > 0 ? '#FFD891' : PARCH2; c.fill(lamp); ink(lamp, .7);
      if (w > 0) warm(lx, y - S * .225, S * .16, .35 * w * (.85 + .15 * Math.sin(T * 3 + dx * 9)));
    });
    church(x + S * .36, y - S * .16, S * .5);
    house(x + S * .12, y - S * .02, S * .4); house(x + S * .62, y + S * .04, S * .36, '#B5573E'); house(x + S * .34, y + S * .16, S * .38);
    const sailing = sentAt != null ? clamp((T - sentAt) / 3.2, 0, 1) : 0;
    boat(x - S * .52, y - S * .12, S * .24, -1);
    if (sailing < .72) boat(x - S * .62 - sailing * S * 2.6, y + S * .14 - Math.sin(sailing * 3) * S * .2, S * .22, -1);
  }
  function drawPlace(i, f) {
    const s = G.stops[i], w = wakeLvl(i), h = hoverLvl[i];
    if (h > .01) warm(f.x, f.y - f.s * .45, f.s * 1.1, .22 * h);
    [, mirante, signpost, forja, farol, , porto][i](f.x, f.y, f.s, w, i);
    const name = s.place, sz = ts(23), yy = f.y + f.s * (s.labelAt ? s.labelAt[1] : i === 4 ? .3 : .27);
    c.save(); c.font = F.sc(sz * .9); const nw = s.num ? c.measureText(s.num + '  ').width : 0;
    c.font = F.it(sz); const cx = s.labelAt ? f.x + s.labelAt[0] * f.s : f.x, x0 = cx - (nw + c.measureText(name).width) / 2; c.restore();
    if (s.num) label(s.num, x0, yy, sz * .9, 'sc', RUB, 'left');
    label(name, x0 + nw, yy, sz, 'it', h > .01 ? `rgb(${42 + 112 * h | 0},${33 + 70 * h | 0},${24 + 10 * h | 0})` : INK, 'left');
  }

  // ---------- the sea's things ----------
  function rose(x, y, r) {
    c.save(); c.translate(x, y);
    c.strokeStyle = GOLD; c.lineWidth = lw(1);
    c.beginPath(); c.arc(0, 0, r, 0, TAU); c.stroke(); c.beginPath(); c.arc(0, 0, r * .92, 0, TAU); c.stroke();
    c.beginPath(); for (let i = 0; i < 64; i++) { const a = i / 64 * TAU; const r1 = r * .92, r2 = i % 2 ? r * .955 : r; c.moveTo(Math.cos(a) * r1, Math.sin(a) * r1); c.lineTo(Math.cos(a) * r2, Math.sin(a) * r2); } c.lineWidth = lw(.6); c.stroke();
    const point = (a, len, half, w) => {
      const tip = [Math.cos(a) * len, Math.sin(a) * len], l = [Math.cos(a - half) * len * w, Math.sin(a - half) * len * w], rr = [Math.cos(a + half) * len * w, Math.sin(a + half) * len * w];
      c.beginPath(); c.moveTo(0, 0); c.lineTo(...tip); c.lineTo(...l); c.closePath(); c.fillStyle = 'rgba(10,14,44,.92)'; c.fill(); c.stroke();
      c.beginPath(); c.moveTo(0, 0); c.lineTo(...tip); c.lineTo(...rr); c.closePath(); c.fillStyle = GOLD; c.fill(); c.stroke();
    };
    c.lineWidth = lw(.7);
    for (let i = 0; i < 16; i++) point((i + .5) / 16 * TAU - Math.PI / 2, r * .46, .22, .3);
    for (let i = 0; i < 8; i++) point((i + .5) / 8 * TAU - Math.PI / 2, r * .66, .3, .28);
    for (let i = 0; i < 8; i++) point(i / 8 * TAU - Math.PI / 2, i % 2 ? r * .78 : r * .98, .36, .22);
    c.beginPath(); c.arc(0, 0, r * .06, 0, TAU); c.fillStyle = IVORY; c.fill(); c.stroke();
    const fl = new Path2D(); const fy = -r * 1.04;
    fl.moveTo(0, fy - r * .22); fl.bezierCurveTo(r * .07, fy - r * .14, r * .06, fy - r * .06, 0, fy);
    fl.bezierCurveTo(-r * .06, fy - r * .06, -r * .07, fy - r * .14, 0, fy - r * .22);
    fl.moveTo(0, fy - r * .04); fl.bezierCurveTo(r * .1, fy - r * .1, r * .2, fy - r * .08, r * .16, fy + r * .02);
    fl.moveTo(0, fy - r * .04); fl.bezierCurveTo(-r * .1, fy - r * .1, -r * .2, fy - r * .08, -r * .16, fy + r * .02);
    fl.moveTo(-r * .08, fy - r * .01); fl.lineTo(r * .08, fy - r * .01);
    c.fillStyle = GOLD; c.fill(fl); c.lineWidth = lw(.9); c.stroke(fl);
    const cr = new Path2D(); cr.moveTo(r * 1.03, 0); cr.lineTo(r * 1.17, 0); cr.moveTo(r * 1.1, -r * .06); cr.lineTo(r * 1.1, r * .06); c.lineWidth = lw(1.2); c.stroke(cr);
    c.restore();
  }
  function rhumbs() {
    c.save();
    const clip = new Path2D(); clip.rect(24, 24, G.WORLD.w - 48, G.WORLD.h - 48);
    const [ax, ay, ar] = G.isle.a; clip.arc(ax, ay, ar + 40, 0, TAU); c.clip(clip, 'evenodd');
    G.roses.forEach(({ at: [x, y] }) => {
      for (let i = 0; i < 32; i++) {
        const a = i / 32 * TAU - Math.PI / 2;
        c.strokeStyle = i % 4 === 0 ? 'rgba(226,189,114,.26)' : i % 2 === 0 ? 'rgba(243,234,215,.11)' : 'rgba(220,120,120,.11)';
        c.lineWidth = lw(i % 4 === 0 ? .8 : .6);
        c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * 5000, y + Math.sin(a) * 5000); c.stroke();
      }
    });
    c.restore();
  }
  function neatline() {
    const { w, h } = G.WORLD;
    c.strokeStyle = 'rgba(226,189,114,.55)'; c.lineWidth = lw(1.2); c.strokeRect(24, 24, w - 48, h - 48);
    c.lineWidth = lw(.6); c.strokeRect(40, 40, w - 80, h - 80);
    c.fillStyle = 'rgba(226,189,114,.28)';
    for (let x = 40, k = 0; x < w - 40; x += 60, k++) if (k % 2) { c.fillRect(x, 24, 60, 16); c.fillRect(x, h - 40, 60, 16); }
    for (let y = 40, k = 0; y < h - 40; y += 60, k++) if (k % 2) { c.fillRect(24, y, 16, 60); c.fillRect(w - 40, y, 16, 60); }
  }
  let pointerW = null;
  function constellation(def, linesA, starsA, t) {
    const { at: [ox, oy], s } = def, P = ([x, y]) => [ox + x * s, oy + y * s + Math.sin(t * .5 + x * .03) * 4];
    c.save(); c.globalCompositeOperation = 'lighter';
    if (linesA > .01) { c.strokeStyle = `rgba(226,189,114,${.42 * linesA})`; c.lineWidth = lw(.8); }
    const strokeLine = (pts, close) => { if (linesA <= .01) return; c.beginPath(); pts.map(P).forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); if (close) c.closePath(); c.stroke(); };
    const dots = (pts) => pts.forEach((p, i) => { const [x, y] = P(p); const big = hash1(i * 9.1 + ox) > .7; const r = (big ? 2.4 : 1.5) / Z, tw = .7 + .3 * Math.sin(t * 1.7 + i); c.fillStyle = `rgba(255,240,210,${starsA * tw})`; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); });
    return { P, strokeLine, dots, done: () => c.restore() };
  }
  function whale() {
    const d = G.whale, k = constellation(d, .75, .9, T);
    k.strokeLine(d.pts, true); k.strokeLine(d.spout.slice(0, 2)); k.strokeLine(d.spout.slice(2)); k.dots(d.pts); k.dots([d.eye]);
    k.done();
    const [lx, ly] = k.P([85, 78]); label(d.label, lx, ly, ts(17), 'it', 'rgba(226,189,114,.75)');
  }
  const giantFig = G.giant.figure.map((d) => new Path2D(d)), giantHz = new Path2D(G.giant.horizon);
  function giant() {
    const d = G.giant, w = wakeLvl(6), [ox, oy] = d.at, s = d.s, bob = Math.sin(T * .4) * 3;
    const P = ([x, y]) => [ox + x * s, oy + y * s + bob];
    c.save(); c.globalCompositeOperation = 'lighter';
    if (w > .01) {
      c.save(); c.translate(ox, oy + bob); c.scale(s, s); c.lineWidth = lw(1) / s; c.lineJoin = c.lineCap = 'round';
      c.strokeStyle = `rgba(226,189,114,${.38 * w})`; giantFig.forEach((f) => c.stroke(f));
      c.fillStyle = `rgba(226,189,114,${.035 * w})`; c.fill(giantFig[0]);
      c.setLineDash([4, 5]); c.strokeStyle = `rgba(226,189,114,${.25 * w})`; c.stroke(giantHz);
      c.restore();
      c.strokeStyle = `rgba(255,232,180,${.3 * w})`; c.lineWidth = lw(.7);
      d.lines.forEach((ln) => { c.beginPath(); ln.map(P).forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke(); });
    }
    d.stars.forEach((p, i) => { const [x, y] = P(p), tw = .7 + .3 * Math.sin(T * 1.6 + i * 2.1), r = (hash1(i * 4.3) > .6 ? 2.6 : 1.7) / Z; c.fillStyle = `rgba(255,240,210,${(.4 + .6 * w) * tw})`; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); });
    if (w > .01) {
      const [ex, ey] = P(d.eye), R = d.eyeR * s, blink = (T % 5.3) < .14 ? .1 : 1;
      c.strokeStyle = `rgba(255,232,180,${.8 * w})`; c.lineWidth = lw(1.1);
      c.beginPath(); c.ellipse(ex, ey, R, R * blink, 0, 0, TAU); c.stroke();
      let lx = 0, ly = 0;
      if (pointerW) { const dx = pointerW[0] - ex, dy = pointerW[1] - ey, l = Math.hypot(dx, dy) || 1, k = R * .45 * Math.min(1, l / 260); lx = dx / l * k; ly = dy / l * k; }
      if (blink > .5) { glow(ex + lx, ey + ly, R * 1.1, '255,226,160', .45 * w); c.fillStyle = `rgba(255,246,220,${w})`; c.beginPath(); c.arc(ex + lx, ey + ly, R * .3, 0, TAU); c.fill(); }
    }
    c.restore();
  }
  const PXU = 6, SPR = {
    cindra: { o: '#3A1430', R: '#C2557A', r: '#9E3A5C', C: '#FFE3EC', Y: '#FFD866', D: '#5A2040', rows: [
      '....oooo....', '...oRRRRo...', '..oRRRRRRo..', '.oRRrRRrRRo.', 'oooooooooooo', '.oCCCCCCCCo.', '.oCYYCCYYCo.', '.oCYYCCYYCo.', '.oCCCDDCCCo.', '.oCCCDDCCCo.', '.oooooooooo.'] },
    commissionmatch: { o: '#3A1430', C: '#FFF1E6', P: '#EF7FA6', Y: '#FFD866', B: '#B08BE0', rows: [
      '...oooooooo.', '...oCCCCCCo.', '...oCPCCYCo.', '...oCCBCCCo.', '...oCYCCPCo.', '...oCCCCCCo.', '...oooooooo.', '....o.oo.o..', '....o.oo.o..', '...o..oo..o.', '...o..oo..o.', '..oo..oo..oo'] },
    mangue: { o: '#3A1430', M: '#8E4AA8', m: '#C487E0', T: '#5A2040', W: '#F6C6D6', rows: [
      '...oooooo...', '.ooMMMMMMoo.', 'oMMMmMMMMMMo', 'oMmMMMMMmMMo', 'oMMMMMMMMMMo', '.ooMMMMMMoo.', '...ooTToo...', '....oTTo....', '...oTooTo...', '..oTo..oTo..', '.WWWWWWWWWW.'] },
    sparagmos: { o: '#3A1430', S: '#F2C9A0', A: '#5A2040', rows: [
      '..oooooooo..', '.oSSSSSSSSo.', 'oSSSSSSSSSSo', 'oSAoSAoSAoSo', 'oSAoSAoSAoSo', 'oSSSSSSSSSSo', 'oSAoSAoSAoSo', 'oSAoSAoSAoSo', 'oooooooooooo'] },
  };
  const sprites = G.products.map((p) => {
    const d = SPR[p.id], h = d.rows.length, w = d.rows[0].length, cv = document.createElement('canvas'); cv.width = w; cv.height = h;
    const x = cv.getContext('2d'); d.rows.forEach((row, j) => [...row].forEach((ch, i) => { if (ch !== '.') { x.fillStyle = d[ch]; x.fillRect(i, j, 1, 1); } }));
    const x0 = Math.round((p.at[0] - w * PXU / 2) / PXU) * PXU, y0 = Math.round((p.at[1] - h * PXU) / PXU) * PXU;
    return { cv, x0, y0, w: w * PXU, h: h * PXU };
  });
  function drawSprites() { c.save(); c.imageSmoothingEnabled = false; c.globalAlpha = ss(.6, 1.3, intro); sprites.forEach((sp) => c.drawImage(sp.cv, sp.x0, sp.y0, sp.w, sp.h)); c.restore(); }
  const shipPaths = G.ships.map((s) => { const pts = smooth(s.path, false, 8); return { ...s, pts, cum: cumLen(pts) }; });
  function caravel(x, y, s, dir) {
    c.save(); c.translate(x, y); c.rotate(Math.sin(T * 1.2 + x) * .035); c.scale(dir, 1);
    const wake = new Path2D(); wake.moveTo(-s * .6, s * .06); wake.quadraticCurveTo(-s * 1, s * .02, -s * 1.4, s * .1); wake.moveTo(-s * .55, s * .12); wake.quadraticCurveTo(-s * .9, s * .16, -s * 1.2, s * .22);
    c.strokeStyle = 'rgba(226,189,114,.45)'; c.lineWidth = lw(.8); c.stroke(wake);
    const hull = new Path2D(); hull.moveTo(-s * .58, -s * .14); hull.lineTo(-s * .5, s * .1); hull.quadraticCurveTo(0, s * .17, s * .42, s * .08); hull.lineTo(s * .64, -s * .12); hull.lineTo(s * .38, -s * .06); hull.lineTo(-s * .36, -s * .06); hull.lineTo(-s * .4, -s * .14); hull.closePath();
    fillInk(hull, PARCH2, 1); hatchIn(hull, -s * .6, -s * .02, s * .6, s * .2, s * .06, 0, .5, .7);
    const masts = new Path2D(); [[-s * .26, .55], [s * .06, .8], [s * .36, .55]].forEach(([mx, h]) => { masts.moveTo(mx, -s * .06); masts.lineTo(mx, -s * h); }); ink(masts, .9);
    const sail = (mx, top, bot, wd) => { const p = new Path2D(); p.moveTo(mx - wd, -top); p.quadraticCurveTo(mx + wd * .25, -(top + bot) / 2, mx - wd, -bot); p.lineTo(mx + wd * .9, -bot); p.quadraticCurveTo(mx + wd * 1.25, -(top + bot) / 2, mx + wd * .9, -top); p.closePath(); fillInk(p, IVORY, .9); return p; };
    sail(s * .06, s * .74, s * .44, s * .17); sail(s * .06, s * .4, s * .14, s * .19); sail(s * .36, s * .5, s * .2, s * .13);
    const cr = new Path2D(); cr.moveTo(s * .07, -s * .52); cr.lineTo(s * .07, -s * .2); cr.moveTo(-s * .03, -s * .33); cr.lineTo(s * .19, -s * .33); ink(cr, 1.8, RUB);
    const lat = poly([[-s * .26, -s * .58], [-s * .5, -s * .12], [-s * .1, -s * .14]]); fillInk(lat, IVORY, .9);
    const fl = new Path2D(); fl.moveTo(s * .06, -s * .8); fl.lineTo(s * .22, -s * .77 + Math.sin(T * 3) * s * .02); fl.lineTo(s * .06, -s * .74); fillInk(fl, RUB, .6);
    c.restore();
  }

  // ---------- camera and journey ----------
  const cam = { x: 1560, y: 1010, z: .47 };
  const vscale = () => Math.min(W / 1440, H / 900);
  const narrow = () => W < 760;
  function camFor(i) {
    const s = G.stops[i];
    if (narrow()) {
      const z = i === 0 ? W / 1900 : s.z * W / 900, [fx, fy] = i === 0 ? [1720, 1010] : s.focus || s.at;
      return { x: fx, y: fy + .23 * H / z, z };
    }
    const z = s.z * vscale();
    if (s.view) return { x: s.view[0], y: s.view[1], z };
    const [fx, fy] = s.focus || s.at, sx = s.sx, sy = s.sy;
    return { x: fx - (sx - .5) * W / z, y: fy - (sy - .5) * H / z, z };
  }
  function build(a, b) {
    if (a === b) return { pts: [G.stops[b].at], cum: [0], L: 0, keys: [], marks: [] };
    let pts = [], keys = [], marks = [];
    if (a < b) for (let k = a; k < b; k++) { if (k > a) marks.push({ stop: k, i: pts.length - 1 }); pts = pts.concat(k > a ? courses[k].pts.slice(1) : courses[k].pts); keys.push(k); }
    else for (let k = a - 1; k >= b; k--) { const r = courses[k].pts.slice().reverse(); if (k < a - 1) marks.push({ stop: k + 1, i: pts.length - 1 }); pts = pts.concat(k < a - 1 ? r.slice(1) : r); keys.push(k); }
    const cum = cumLen(pts); marks.forEach((m) => (m.s = cum[m.i]));
    return { pts, cum, L: cum.at(-1), keys, marks };
  }
  // The Porto is both the first and last stop: inland stops reach it by road, the island by the southern sea.
  const routeBetween = (a, b) => [build(a, b), a === 6 && b <= 3 && build(0, b), b === 6 && a <= 3 && build(a, 0), a === 6 && b === 0 && build(0, 0)].filter(Boolean).reduce((m, o) => (o.L < m.L ? o : m));
  let cur = 0, flight = null, queued = null, star = G.stops[0].at.slice();
  const sparks = [];
  function go(to, opts = {}) {
    to = clamp(to, 0, N - 1);
    if (flight) { queued = to; return; }
    const B = camFor(to), r = routeBetween(cur, to);
    const off = Math.hypot(cam.x - B.x, cam.y - B.y) * cam.z + Math.abs(Math.log(cam.z / B.z)) * 400;
    if (to === cur && off < 3) return;
    const P0 = r.pts[0], P1 = r.pts.at(-1), dz = Math.abs(Math.log(B.z / cam.z));
    const span = r.L + Math.hypot(B.x - cam.x, B.y - cam.y) * .4;
    flight = {
      from: cur, to, r, t0: performance.now(), zA: cam.z, zB: B.z, frozen: opts.frozen,
      dur: reduced ? 1 : clamp(700 + r.L * .7 + dz * 420 + span * .12, 1200, 3600),
      dip: clamp(span * Math.min(cam.z, B.z) / (W * 2.3), 0, .42),
      offA: [cam.x - P0[0], cam.y - P0[1]], offB: [B.x - P1[0], B.y - P1[1]], woke: new Set(),
    };
    showPanel(-1); history.replaceState(null, '', '#' + G.stops[to].id); syncNav(to);
    document.body.dataset.stop = G.stops[to].id;
  }
  function stepFlight(now) {
    const f = flight, t = f.frozen ?? clamp((now - f.t0) / f.dur, 0, 1), e = ease(t), es = ease(clamp(t / .9, 0, 1));
    const [px, py] = pointAt(f.r.pts, f.r.cum, e * f.r.L), k = ss(0, 1, e);
    cam.x = px + lerp(f.offA[0], f.offB[0], k); cam.y = py + lerp(f.offA[1], f.offB[1], k);
    cam.z = Math.exp(lerp(Math.log(f.zA), Math.log(f.zB), e)) * (1 - f.dip * Math.sin(Math.PI * e));
    f.s = es * f.r.L; const sp = pointAt(f.r.pts, f.r.cum, f.s); star = [sp[0], sp[1]];
    for (const m of f.r.marks) if (f.s >= m.s && !f.woke.has(m.stop)) { f.woke.add(m.stop); wake(m.stop); }
    if (f.r.L > 0 && t < .95 && !reduced) for (let i = 0; i < 2; i++) sparks.push({ x: star[0], y: star[1], vx: (Math.random() - .5) * 40, vy: (Math.random() - .5) * 40 - 10, t0: T });
    if (t > .8) showPanel(f.to);
    markBar(f.from, f.to, e);
    if (t >= 1 && f.frozen == null) {
      cur = f.to; f.r.keys.forEach((k2) => visited.add(k2)); wake(cur); flight = null;
      if (queued != null) { const qd = queued; queued = null; go(qd); }
    }
  }
  function wake(i) { if (i > 0 && wakeAt[i] == null) wakeAt[i] = T; }

  // ---------- drawing the sheet ----------
  let introT0 = 0, intro = 1;
  function drawInk() {
    beams.length = 0;
    c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, inkC.width, inkC.height);
    c.setTransform(DPR * Z, 0, 0, DPR * Z, DPR * (W / 2 - cam.x * Z), DPR * (H / 2 - cam.y * Z));
    const vx0 = cam.x - W / 2 / Z - 220, vx1 = cam.x + W / 2 / Z + 220, vy0 = cam.y - H / 2 / Z - 260, vy1 = cam.y + H / 2 / Z + 220;
    // the opening: the coast traces itself, then the paper spreads out from the Porto behind a warm front
    const PO = G.stops[6].at, wipe = ss(0, 1.1, intro) * 2600;
    const rev = (x, y) => 1 - ss(wipe - 260, wipe - 30, Math.hypot(x - PO[0], y - PO[1]));
    c.globalAlpha = ss(.2, 1, intro); neatline(); rhumbs();
    G.roses.forEach((r) => rose(r.at[0], r.at[1], r.r));
    c.globalAlpha = 1;
    whale(); giant(); drawSprites();
    shipPaths.forEach((s) => { const u = (Math.sin(T * s.speed * TAU) + 1) / 2, dir = Math.cos(T * s.speed * TAU) >= 0 ? 1 : -1; const [x, y] = pointAt(s.pts, s.cum, u * s.cum.at(-1)); caravel(x, y, s.s, dir); });
    // sea lanes
    c.save(); c.setLineDash([lw(9), lw(7)]); c.globalAlpha = ss(.4, 1.2, intro);
    courses.forEach((r) => ink(r.sea, 1, 'rgba(226,189,114,.55)')); c.restore();
    // land
    c.save();
    if (wipe < 2600) { const cl = new Path2D(); cl.arc(PO[0], PO[1], Math.max(1, wipe), 0, TAU); c.clip(cl); }
    c.fillStyle = parchPat; c.fill(contPath); isletPaths.forEach((p) => c.fill(p));
    c.save(); c.clip(contPath);
    for (const [wd, a] of [[44, .06], [24, .07], [9, .1]]) { c.strokeStyle = `rgba(168,96,58,${a})`; c.lineWidth = wd; c.stroke(contPath); }
    c.restore();
    isletPaths.forEach((p) => { c.save(); c.clip(p); c.strokeStyle = 'rgba(168,96,58,.12)'; c.lineWidth = 14; c.stroke(p); c.restore(); });
    c.restore();
    if (wipe > 1 && wipe < 2600) {
      c.save(); c.clip(contPath); c.globalCompositeOperation = 'multiply';
      const g = c.createRadialGradient(PO[0], PO[1], Math.max(0, wipe - 160), PO[0], PO[1], wipe);
      g.addColorStop(0, 'rgba(226,170,80,0)'); g.addColorStop(1, 'rgba(214,150,60,.6)'); c.fillStyle = g;
      c.beginPath(); c.arc(PO[0], PO[1], wipe, 0, TAU); c.fill(); c.restore();
    }
    c.save(); const cr = ss(0, .7, intro); if (cr < 1) c.setLineDash([contLen * cr, contLen]);
    ink(contPath, 1.7); isletPaths.forEach((p) => ink(p, 1.4)); c.restore();
    // river
    if (river.mid.some(([x, y]) => x > vx0 && x < vx1 && y > vy0 && y < vy1)) {
      c.save(); c.globalAlpha = rev(1950, 1000);
      c.fillStyle = '#F8F1E2'; c.fill(river.body); ink(river.left, .9); ink(river.right, .9);
      for (let u = 30; u < river.cum.at(-1) - 20; u += 34) { const [x, y, a] = pointAt(river.mid, river.cum, u), k = u / river.cum.at(-1); const r = new Path2D(); r.moveTo(x - Math.cos(a) * 6 * (1 + k), y - Math.sin(a) * 6 * (1 + k)); r.lineTo(x + Math.cos(a) * 6 * (1 + k), y + Math.sin(a) * 6 * (1 + k)); c.save(); c.globalAlpha *= .4; ink(r, .5); c.restore(); }
      const [bx, by, ba] = river.bridge; c.save(); c.translate(bx, by); c.rotate(ba);
      const deck = rectP(-17, -6, 34, 12); fillInk(deck, PARCH2, .9);
      const rl = new Path2D(); for (let k = -13; k <= 13; k += 5) { rl.moveTo(k, -6); rl.lineTo(k, 6); } c.save(); c.globalAlpha *= .5; ink(rl, .5); c.restore();
      const arch = new Path2D(); arch.moveTo(-12, 6); arch.quadraticCurveTo(0, 14, 12, 6); ink(arch, .8); c.restore();
      c.restore();
    }
    // roads
    c.save(); c.setLineDash([lw(.1), lw(7)]); c.lineCap = 'round'; c.globalAlpha = ss(.4, 1.2, intro);
    courses.forEach((r) => ink(r.land, 2.4, 'rgba(42,33,24,.85)')); c.restore();
    // the road already travelled, in gold
    const lit = []; visited.forEach((k) => lit.push([courses[k].all, .6]));
    if (flight && flight.r.L > 0) {
      const p = new Path2D(), r = flight.r; let started = false;
      for (let i = 0; i < r.pts.length && r.cum[i] <= flight.s; i++) { const [x, y] = r.pts[i]; started ? p.lineTo(x, y) : p.moveTo(x, y); started = true; }
      if (started) { p.lineTo(star[0], star[1]); lit.push([p, 1]); }
    }
    if (lit.length) {
      c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
      c.save(); c.clip(seaClip, 'evenodd'); c.globalCompositeOperation = 'lighter';
      lit.forEach(([p, a]) => { ink(p, 9, `rgba(226,189,114,${.16 * a})`); ink(p, 2.2, `rgba(255,226,170,${.95 * a})`); }); c.restore();
      c.save(); c.clip(contPath);
      lit.forEach(([p, a]) => { ink(p, 6, `rgba(214,150,50,${.18 * a})`); ink(p, 2, `rgba(176,112,28,${.95 * a})`); }); c.restore();
      c.restore();
    }
    // the land's things, back to front
    for (const f of feats) {
      if (f.x < vx0 || f.x > vx1 || f.y < vy0 || f.y > vy1 + 100) continue;
      const a = rev(f.x, f.y); if (a <= .01) continue;
      c.globalAlpha = a;
      if (f.k === 'm') mountain(f); else if (f.k === 't') tree(f); else if (f.k === 'h') house(f.x, f.y, f.s); else if (f.k === 'c') church(f.x, f.y, f.s); else if (f.k === 'g') tuft(f); else drawPlace(f.i, f);
    }
    c.globalAlpha = 1;
    // names
    c.globalAlpha = ss(.7, 1.5, intro);
    textAlong('Terra Firme', smooth([[1330, 430], [1700, 395], [2070, 440]], false, 10), ts(40), 'sc', 'rgba(42,33,24,.5)', .55);
    const lab = (t, pts, sz, col = 'rgba(42,33,24,.72)', font = 'it', sp = .04) => textAlong(t, smooth(pts, false, 8), ts(sz), font, col, sp);
    lab('Montes do Código Legado', [[1330, 692], [1530, 674], [1730, 690]], 17);
    lab('Colinas do Débito Técnico', [[1100, 962], [1210, 975], [1320, 965]], 14);
    lab('Montes da Revisão', [[1840, 1690], [1950, 1712], [2060, 1690]], 15);
    lab('Rio dos Commits', [[2045, 1140], [2120, 1200], [2200, 1236]], 15);
    lab('Bosque das Dependências', [[1420, 1708], [1530, 1716], [1640, 1708]], 15);
    G.villages.forEach(([x, y, n]) => n && label(n, x, y + 48, ts(14), 'it', 'rgba(42,33,24,.72)'));
    lab('Mar Lunar', [[2512, 1330], [2500, 1060], [2525, 790]], 30, 'rgba(226,189,114,.85)', 'sc', .42);
    lab('Oceano das Ideias', [[300, 420], [520, 398], [740, 412]], 24, 'rgba(226,189,114,.55)', 'sc', .3);
    const [ix, iy, ir] = G.isle.a, arc = []; for (let k = 0; k <= 24; k++) { const a = Math.PI * (1.12 + k / 24 * .5); arc.push([ix + Math.cos(a) * (ir + 70), iy + Math.sin(a) * (ir + 70)]); }
    textAlong('GOIABA LUNAR', arc, ts(34), 'px', 'rgba(239,171,195,.92)', .32);
    const gw = wakeLvl(5);
    G.products.forEach((p, i) => { const a = Math.max(.55 * ss(.6, 1.3, intro), gw, hoverLvl[N + i] || 0); label(p.label, p.at[0], p.at[1] + 22, ts(19), 'px', `rgba(255,236,243,${a})`); });
    c.globalAlpha = 1;
    // light, the star and its sparks
    beams.forEach((b) => b());
    if (sentAt != null) {
      const u = (T - sentAt) / 3.2, s = G.stops[6].S, bx = G.stops[6].at[0] - s * .62 - clamp(u, 0, 1) * s * 2.6, by = G.stops[6].at[1] + s * .14 - Math.sin(clamp(u, 0, 1) * 3) * s * .2;
      if (u > .6 && u < 2.2) { const k = ss(.6, 2.2, u); drawStar(bx - k * 80, by - k * 520, .8 * (1 - ss(1.6, 2.2, u))); }
    }
    for (let i = sparks.length - 1; i >= 0; i--) {
      const p = sparks[i], age = T - p.t0; if (age > 1) { sparks.splice(i, 1); continue; }
      const x = p.x + p.vx * age / Z * .6, y = p.y + p.vy * age / Z * .6 + 20 * age * age / Z;
      const onPaper = isLand(x, y); c.save(); if (!onPaper) c.globalCompositeOperation = 'lighter'; c.fillStyle = onPaper ? `rgba(196,128,32,${(1 - age) * .9})` : `rgba(255,228,170,${(1 - age) * .9})`; const r = (1.6 - age) / Z; c.beginPath(); c.moveTo(x, y - r * 2); c.lineTo(x + r * .6, y); c.lineTo(x, y + r * 2); c.lineTo(x - r * .6, y); c.closePath(); c.fill(); c.restore();
    }
    drawStar(star[0], star[1], flight ? 1 : .8 + .2 * Math.sin(T * 2.2));
  }
  function drawStar(x, y, k) {
    const paper = isLand(x, y);
    c.save(); c.translate(x, y); const R = 15 * k / Z;
    if (paper) warm(0, 0, R * 2.6, .45 * k); else glow(0, 0, R * 3.2, '255,214,140', .45 * k);
    if (!paper) c.globalCompositeOperation = 'lighter';
    c.rotate(T * .35);
    c.fillStyle = paper ? '#F0B544' : 'rgba(255,240,205,.95)'; c.strokeStyle = INK; c.lineWidth = lw(.7);
    for (const [len, wd, rot] of [[R, R * .14, 0], [R * .55, R * .1, Math.PI / 4]]) { c.save(); c.rotate(rot); c.beginPath(); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; c.lineTo(Math.cos(a) * len, Math.sin(a) * len); c.lineTo(Math.cos(a + Math.PI / 4) * wd, Math.sin(a + Math.PI / 4) * wd); } c.closePath(); c.fill(); if (paper) c.stroke(); c.restore(); }
    c.fillStyle = paper ? '#FFF4D6' : '#fff'; c.beginPath(); c.arc(0, 0, R * .16, 0, TAU); c.fill();
    c.restore();
  }

  // ---------- page ----------
  const panels = $$('.panel'), places = $('#places'), bar = $('#route'), barBtns = $$('#route [data-go]'), marker = $('#route .marker');
  let shown = -2, barX = [];
  function showPanel(i) {
    if (i === shown) return; shown = i;
    panels.forEach((p) => { const on = +p.dataset.stop === i; p.style.visibility = ''; p.style.removeProperty('--po'); p.classList.toggle('on', on); p.toggleAttribute('inert', !on); p.setAttribute('aria-hidden', String(!on)); });
    if (i === 5) planets();
  }
  function syncNav(i) {
    barBtns.forEach((b) => { const k = +b.dataset.go; b.classList.toggle('cur', k === i); b.classList.toggle('seen', wakeAt[k] != null || k === 0); });
    $$('header [data-go]').forEach((a) => a.classList.toggle('on', +a.dataset.go === i || (+a.dataset.go === 1 && i >= 1 && i <= 4)));
  }
  function measureBar() { const r0 = bar.getBoundingClientRect(); barX = barBtns.map((b) => { const r = b.querySelector('i').getBoundingClientRect(); return r.left + r.width / 2 - r0.left; }); }
  function markBar(a, b, e) { if (barX.length) marker.style.transform = `translateX(${lerp(barX[a], barX[b], e)}px)`; }
  // invisible buttons over each place, for pointer and keyboard
  G.stops.forEach((s, i) => { if (!i) return; const b = document.createElement('button'); b.className = 'place'; b.dataset.go = i; b.setAttribute('aria-label', s.place); places.append(b); });
  const placeBtns = $$('.place', places);
  function syncDom() {
    placeBtns.forEach((b) => {
      const i = +b.dataset.go, s = G.stops[i], isle = i === 5;
      const [wx, wy] = isle ? G.isle.a : [s.at[0], s.at[1] - s.S * .45], r = (isle ? G.isle.a[2] * .8 : s.S * .75) * Z;
      b.style.transform = `translate(${(wx - cam.x) * Z + W / 2 - r}px,${(wy - cam.y) * Z + H / 2 - r}px)`; b.style.width = b.style.height = `${r * 2}px`;
    });
    if (shown >= 0 && !flight) { const B = camFor(shown), off = Math.hypot(cam.x - B.x, cam.y - B.y) * Z / Math.min(W, H) + Math.abs(Math.log(Z / B.z)); const po = 1 - ss(.08, .3, off); panels[shown].style.setProperty('--po', po.toFixed(3)); panels[shown].style.visibility = po < .02 ? 'hidden' : ''; }
    if (!flight) markBar(cur, cur, 1);
  }
  let planetViews = null;
  function planets() {
    if (planetViews || !window.PixelPlanets) return;
    planetViews = $$('canvas[data-planet]').map((cv) => PixelPlanets.view(cv, cv.dataset.planet, { radius: /commission|sparagmos/.test(cv.dataset.planet) ? .32 : .42, bg: [-1, 0, 0] }));
  }

  // ---------- input ----------
  document.addEventListener('click', (e) => { const g = e.target.closest('[data-go]'); if (!g) return; e.preventDefault(); go(+g.dataset.go); });
  placeBtns.forEach((b) => { const i = +b.dataset.go; b.addEventListener('pointerenter', () => (hover = i)); b.addEventListener('pointerleave', () => hover === i && (hover = -1)); b.addEventListener('focus', () => (hover = i)); b.addEventListener('blur', () => hover === i && (hover = -1)); });
  $$('.card[data-i]').forEach((cd) => { const i = +cd.dataset.i; cd.addEventListener('pointerenter', () => (hover = N + i)); cd.addEventListener('pointerleave', () => hover === N + i && (hover = -1)); cd.addEventListener('focus', () => (hover = N + i)); });
  let lastWheel = 0, gestureUsed = false, wheelAcc = 0;
  addEventListener('wheel', (e) => {
    e.preventDefault();
    if (e.ctrlKey) { // pinch or ctrl+wheel: zoom around the pointer
      if (flight) return;
      const k = Math.exp(-e.deltaY * .01), z2 = clamp(cam.z * k, .28 * vscale(), 2.6 * vscale());
      const wx = cam.x + (e.clientX - W / 2) / cam.z, wy = cam.y + (e.clientY - H / 2) / cam.z;
      cam.z = z2; cam.x = wx - (e.clientX - W / 2) / z2; cam.y = wy - (e.clientY - H / 2) / z2; return;
    }
    const now = performance.now(), gap = now - lastWheel; lastWheel = now;
    if (gap > 220) { gestureUsed = false; wheelAcc = 0; }
    if (gestureUsed) return;
    wheelAcc += Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
    if (Math.abs(wheelAcc) > 40) { gestureUsed = true; step(Math.sign(wheelAcc)); }
  }, { passive: false });
  const step = (d) => { const from = flight ? flight.to : cur; if (from + d >= 0 && from + d < N) go(from + d); else if (from + d >= N) go(0); };
  addEventListener('keydown', (e) => {
    if (e.target.closest('input,textarea,select')) return;
    if (['ArrowDown', 'ArrowRight', 'PageDown', ' '].includes(e.key)) { e.preventDefault(); step(1); }
    else if (['ArrowUp', 'ArrowLeft', 'PageUp'].includes(e.key)) { e.preventDefault(); step(-1); }
    else if (e.key === 'Home' || e.key === 'Escape') go(0); else if (e.key === 'End') go(N - 1);
  });
  let drag = null;
  inkC.addEventListener('pointerdown', (e) => { if (flight) return; drag = { x: e.clientX, y: e.clientY, cx: cam.x, cy: cam.y }; inkC.setPointerCapture(e.pointerId); });
  inkC.addEventListener('pointermove', (e) => {
    pointerW = [cam.x + (e.clientX - W / 2) / cam.z, cam.y + (e.clientY - H / 2) / cam.z];
    if (!drag) return; document.body.classList.add('dragging');
    cam.x = clamp(drag.cx - (e.clientX - drag.x) / cam.z, -200, G.WORLD.w + 200); cam.y = clamp(drag.cy - (e.clientY - drag.y) / cam.z, -200, G.WORLD.h + 200);
  });
  const endDrag = () => { drag = null; document.body.classList.remove('dragging'); };
  inkC.addEventListener('pointerup', endDrag); inkC.addEventListener('pointercancel', endDrag);
  $('#contact-form').addEventListener('submit', (e) => { e.preventDefault(); if (!e.target.reportValidity()) return; sentAt = T; e.target.classList.add('sent'); });
  addEventListener('resize', () => { resize(); if (!flight) Object.assign(cam, camFor(cur)); });

  // ---------- start ----------
  resize();
  const start = Math.max(0, G.stops.findIndex((s) => '#' + s.id === location.hash));
  cur = start; Object.assign(cam, camFor(cur)); star = G.stops[cur].at.slice(); if (cur) wakeAt[cur] = -10;
  document.body.dataset.stop = G.stops[cur].id; syncNav(cur);
  const skipIntro = reduced || q.has('nointro') || cur > 0 || q.has('fly');
  if (q.has('fly')) { const [a, b] = q.get('fly').split(',').map(Number); cur = a; Object.assign(cam, camFor(a)); star = G.stops[a].at.slice(); for (let k = 1; k <= a; k++) wakeAt[k] = -10; go(b, { frozen: +(q.get('t') || .5) }); }
  else showPanel(cur);
  let t0 = null;
  function frame(now) {
    if (t0 == null) { t0 = now; introT0 = now; }
    T = now / 1000;
    intro = q.has('intro') ? +q.get('intro') : skipIntro ? 1.6 : Math.min(1.6, (now - introT0) / 1250);
    if (flight) stepFlight(now);
    Z = cam.z;
    for (let i = 0; i < N + 4; i++) hoverLvl[i] = lerp(hoverLvl[i] || 0, hover === i ? 1 : 0, .15);
    const hiProd = hover >= N ? hover - N : -1;
    sea && sea({ t: reduced ? 0 : T, reveal: ss(.1, 1.3, intro), wake: Math.max(wakeLvl(5), hoverLvl[5] * .6), hi: hiProd });
    drawInk(); syncDom();
    if (planetViews && shown === 5) planetViews.forEach((v) => v.draw(T));
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  (window.requestIdleCallback || setTimeout)(() => { planets(); planetViews && planetViews.forEach((v) => v.draw(0)); });
  window.__go = go; window.__state = () => ({ cur, flying: !!flight, shown }); window.__ready = true;
})();
