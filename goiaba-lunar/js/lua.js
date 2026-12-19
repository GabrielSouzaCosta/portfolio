/* The guava moon: Goiaba Lunar's mark in pixel art, lit the way the real moon is lit on a given night, seen from
   Brazil. South of the equator a waxing moon is lit on its left, so the "C" of the logo is a crescente.
   One canvas at a low art resolution, scaled up with image-rendering: pixelated. Palette, seeds, glow and Juquinha
   come from the portfolio's approved studio scene (../arquivo/persona/js/ceu.js), ported from its shader to plain 2D canvas.
   <canvas class="lua" data-layout="home|page"> inside a positioned box. The moon plays the coming month on its own,
   one lunation every CYCLE ms from the first visible night.
   With reduced motion it holds that first night. */

export const SYNODIC = 29.530588853;
const NEW_MOON = Date.UTC(2000, 0, 6, 18, 14);
const DAY = 864e5;
const CYCLE = 24000;
const HEADROOM = 54;   // art px above the moon for Juquinha, his Zzz and the header
// shortcut: mean synodic month, so a phase can land up to ~half a day off; use an ephemeris if exact times matter.
export const moonAge = (ms) => { const d = (ms - NEW_MOON) / DAY; return ((d % SYNODIC) + SYNODIC) % SYNODIC; };
export const litFraction = (age) => (1 - Math.cos(2 * Math.PI * age / SYNODIC)) / 2;
export const phaseIndex = (age) => Math.round(age / SYNODIC * 8) % 8;   // 0 new, 2 first quarter, 4 full, 6 last quarter
// The night the page opens on: today, unless the moon is too thin to see; then the next crescent like the logo's.
export function firstNight(now) {
  for (let d = 0; d <= 15; d++) if (litFraction(moonAge(now + d * DAY)) >= .15) return d;
  return 0;
}

const hex = (h) => { const n = parseInt(h.slice(1), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; };
const R8 = (list) => list.map(hex);
const SKY = R8(['#07061a', '#0b0920', '#100c29', '#161033', '#1e123d', '#2a1647', '#3b1a52', '#4f1d5a']);
const RIND = R8(['#24220f', '#3a3818', '#4f4c22', '#605d30', '#7f7a33', '#958f36', '#b1aa3f', '#cfc767']);
const FLESH = R8(['#4a0f33', '#6f1244', '#99175a', '#cc1b71', '#e0266f', '#ed3272', '#fa6187', '#ff9fb4']);
const PALE = R8(['#4d2440', '#7a3c5a', '#a85f77', '#d08b98', '#eab3b4', '#f8d4c9', '#fff0e2', '#fffaf3']);
const SEED = R8(['#3a2620', '#5e4232', '#86664a', '#ad8c66', '#d5bda0', '#ead6b4', '#fbecd0', '#fffaf0']);
const NIGHT = R8(['#08061a', '#0e0a24', '#140f2e', '#1b1439', '#231a45', '#2c2152', '#382a60', '#47366f']);
const LAV = R8(['#22183f', '#3a2a63', '#574089', '#7a5cb0', '#9e7fd6', '#cca7f1', '#e4d0ff', '#fbf6ff']);
const STAR = R8(['#3a2a60', '#5d4790', '#8a6cc0', '#b9a0e6', '#e1cff8', '#f6e9ff', '#fff7ea', '#ffffff']);
const PINK = R8(['#3a1030', '#6a1f4f', '#9a3070', '#c4508e', '#e07aa8', '#efabc3', '#ffd3e2', '#fff4f8']);
const ROWS = [RIND, PALE, FLESH, SEED];   // body materials, by code 0..3
const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const bayer = (x, y) => (B4[(x & 3) + (y & 3) * 4] + .5) / 16;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const fract = (v) => v - Math.floor(v);
function ramp(row, v, th) {
  const f = clamp(v, 0, 1) * 7;
  let i = Math.floor(f);
  if (f - i > th) i++;
  return row[Math.min(i, 7)];
}
function hash(x, y) {
  let a = fract(x * .1031), b = fract(y * .1031), c = fract(x * .1031);
  const d = a * (b + 33.33) + b * (c + 33.33) + c * (a + 33.33);
  a += d; b += d; c += d;
  return fract((a + b) * c);
}
function noise(x, y) {
  const ix = Math.floor(x), iy = Math.floor(y);
  let fx = x - ix, fy = y - iy;
  fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
  const a = hash(ix, iy), b = hash(ix + 1, iy), c = hash(ix, iy + 1), d = hash(ix + 1, iy + 1);
  return (a + (b - a) * fx) + ((c + (d - c) * fx) - (a + (b - a) * fx)) * fy;
}
function fbm(x, y) {
  let s = 0, a = .5;
  for (let i = 0; i < 4; i++) { s += a * noise(x, y); x = x * 2.07 + 13.7; y = y * 2.07 + 13.7; a *= .5; }
  return s / .9375;
}
// One ring of guava seeds: 0 outside, 1 its shadow, 2 the seed, 3 its lit edge.
function seed(dx, dy, R, rs, n, off) {
  const ang = Math.atan2(dy, dx);
  const k = Math.floor(ang / (2 * Math.PI) * n - off + .5);
  const ak = (k + off) / n * 2 * Math.PI + (hash(k, n) - .5) * .06;
  const rr = (rs + (hash(n, k) - .5) * .025) * R;
  const ux = Math.cos(ak), uy = Math.sin(ak);
  const vx = dx * R - ux * rr, vy = dy * R - uy * rr;
  const sz = Math.max(1.5, R * .03);
  const along = vx * ux + vy * uy, across = -vx * uy + vy * ux;
  const e = along * along / (sz * sz * 2.4) + across * across / (sz * sz);
  if (e < 1) return across > .3 && along > -.5 ? 3 : 2;
  return e < 1.9 ? 1 : 0;
}

// Juquinha, the tuxedo cat, asleep on the moon (48 x 22, from ../arquivo/persona/js/ceu.js).
const CAT_COLORS = { K: '#141120', D: '#2b2840', G: '#3c3756', H: '#605882', W: '#fbf7f0', w: '#d4cae0', B: '#f7b2c6', n: '#d680a0', E: '#b0a6ce' };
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
const CW = 48, CH = 22;
function catFrame(breath, twitch) {
  const px = new Uint32Array(CW * CH);
  CAT.forEach((row, y) => [...row].forEach((ch, x) => { if (CAT_COLORS[ch]) px[y * CW + x] = hex(CAT_COLORS[ch]); }));
  if (breath) {
    // Breathing in: the round of the back rises one pixel.
    for (let x = 20; x <= 44; x++) {
      let top = 0;
      while (top < CH && !px[top * CW + x]) top++;
      if (top < 1 || top >= CH - 1) continue;
      px[(top - 1) * CW + x] = px[top * CW + x];
      px[top * CW + x] = px[(top + 1) * CW + x];
    }
  }
  if (twitch) { px[4 * CW + 17] = 0; px[5 * CW + 16] = px[5 * CW + 17] = px[5 * CW + 18] = hex('#141120'); }   // an ear tip folds over
  return px;
}
const CAT_FRAMES = [catFrame(false, false), catFrame(true, false), catFrame(false, true), catFrame(true, true)];
const Z4 = [15, 2, 4, 15], Z5 = [31, 2, 4, 8, 31];

function start(canvas) {
  const box = canvas.parentElement;
  const ctx = canvas.getContext('2d');
  const page = canvas.dataset.layout === 'page';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const today = Date.now();
  const first = firstNight(today);
  let W = 0, H = 0, img, buf, sky, stars, moon, cat, offset = first;
  let t0 = performance.now(), last = -1, raf = 0, visible = true, revealStart = performance.now();


  function layout() {
    const rect = box.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const dpr = window.devicePixelRatio || 1;
    const wide = rect.width >= 900;   // same breakpoint as site.css
    const dev = Math.max(1, Math.round((wide ? 4 : 3) * dpr));
    const P = dev / dpr;
    W = Math.ceil(rect.width / P); H = Math.ceil(rect.height / P);
    canvas.width = W; canvas.height = H;
    canvas.style.width = `${W * P}px`; canvas.style.height = `${H * P}px`;
    img = ctx.createImageData(W, H);
    buf = new Uint32Array(img.data.buffer);

    let cx, cy, R;
    if (page) {
      R = wide ? Math.round(Math.min(H * .27, W * .12)) : Math.round(W * .17);
      cx = wide ? Math.round(W * .78) : W - R - 10; cy = wide ? Math.max(Math.round(H * .6), R + HEADROOM) : R + 62;
    } else if (wide) {
      R = Math.round(Math.min(H * .31, W * .21));
      cx = Math.round(W * .72); cy = Math.max(Math.round(H * .54), R + HEADROOM);
    } else {
      R = Math.round(Math.min(W * .3, 60));
      cx = Math.round(W / 2); cy = R + 62;
    }
    box.style.setProperty('--mx', `${cx * P}px`);
    box.style.setProperty('--my', `${cy * P}px`);
    box.style.setProperty('--mr', `${R * P}px`);
    // Words get a quiet sky: no stars behind the copy or the header.
    const quiet = [...box.querySelectorAll('.hero-copy > *'), document.querySelector('.top')].filter(Boolean).map((el) => {
      const r = el.getBoundingClientRect();
      return [(r.left - rect.left) / P - 4, (r.top - rect.top) / P - 4, (r.right - rect.left) / P + 4, (r.bottom - rect.top) / P + 4];
    });
    const calm = (x, y) => quiet.some(([a, b, c, d]) => x >= a && x <= c && y >= b && y <= d);
    sky = buildSky(cx, cy, R);
    stars = buildStars(calm);
    moon = buildMoon(cx, cy, R);
    light();
    last = -1;
    draw(performance.now());
  }

  function buildSky(cx, cy, R) {
    const s = new Uint32Array(W * H);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      let v = .05 + .42 * Math.pow(y / H, 1.8);
      v += .2 * Math.exp(-Math.hypot(x - cx, y - cy) / R * .85);
      s[y * W + x] = ramp(SKY, v, bayer(x, y));
    }
    return s;
  }

  function buildStars(calm) {
    const dim = [], bright = [];
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      if (hash(x * .37 + 11, y * .37 + 11) < .005 && !calm(x, y)) dim.push([y * W + x, hash(x + 5.3, y + 5.3)]);
    }
    for (let cy = 0; cy * 15 < H; cy++) for (let cx = 0; cx * 15 < W; cx++) {
      const hc = hash(cx + 71, cy + 71);
      if (hc >= .12) continue;
      const sx = cx * 15 + 3 + Math.floor(hash(cx + 3.1, cy + 3.1) * 9), sy = cy * 15 + 3 + Math.floor(hash(cx + 8.7, cy + 8.7) * 9);
      if (calm(sx, sy)) continue;
      bright.push({ x: sx, y: sy, hc: hc / .6, pink: hash(cx + 1.7, cy + 1.7) < .3 });
    }
    return { dim, bright };
  }

  // Everything about the moon that does not depend on the light: shape, material, normals, sparkle spots.
  function buildMoon(cx, cy, R) {
    const half = Math.ceil(R * 1.5), S = half * 2, ox = cx - half, oy = cy - half;
    const kind = new Uint8Array(S * S), row = new Uint8Array(S * S), base = new Float32Array(S * S);
    const nx = new Float32Array(S * S), ny = new Float32Array(S * S), nz = new Float32Array(S * S);
    const sparkles = [];
    for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) {
      const x = ox + i, y = oy + j, k = j * S + i;
      if (x < 0 || y < 0 || x >= W || y >= H) continue;
      const dx = (x + .5 - cx) / R, dy = (y + .5 - cy) / R, r = Math.hypot(dx, dy);
      nx[k] = dx; ny[k] = dy;
      if (r > 1) { kind[k] = 1; nz[k] = (r - 1) * R; continue; }   // glow: nz holds the distance in px
      kind[k] = 2; nz[k] = Math.sqrt(1 - r * r);
      if (r > .885) {
        row[k] = 0;
        base[k] = .48 + .5 * (fbm(dx * 7 + 2, dy * 7 + 2) - .5) + (hash(Math.floor(dx * R) + 7, Math.floor(dy * R) + 7) < .06 ? .14 : 0);
      } else if (r > .84) {
        row[k] = 1; base[k] = .8;
      } else {
        row[k] = 2;
        let b = .7 + .22 * (fbm(dx * 5, dy * 5) - .5) - .14 * clamp(1 - r / .42, 0, 1) ** 2 * (3 - 2 * clamp(1 - r / .42, 0, 1));
        if (hash(Math.floor(dx * R), Math.floor(dy * R)) < .05) b -= .12;
        const sd = Math.max(seed(dx, dy, R, .58, 13, 0), seed(dx, dy, R, .735, 17, .5));
        if (sd > 1.5) { row[k] = 3; b = sd > 2.5 ? .86 : .62; } else if (sd > .5) b -= .22;
        base[k] = b;
      }
    }
    // Twinkling sparkles in the flesh, on a 9 px lattice.
    for (let cj = Math.floor(oy / 9); cj * 9 < oy + S; cj++) for (let ci = Math.floor(ox / 9); ci * 9 < ox + S; ci++) {
      const hs = hash(ci + 19 + 1024, cj + 19 + 1024);
      if (hs >= .16) continue;
      const x = ci * 9 + 2 + Math.floor(hash(ci + 2, cj + 2) * 5), y = cj * 9 + 2 + Math.floor(hash(ci + 5, cj + 5) * 5);
      const k = (y - oy) * S + (x - ox);
      if (x - ox < 1 || y - oy < 1 || x - ox >= S - 1 || y - oy >= S - 1 || row[k] !== 2 || kind[k] !== 2) continue;
      sparkles.push({ x, y, k, hs });
    }
    return { cx, cy, R, ox, oy, S, kind, row, base, nx, ny, nz, sparkles, col: new Uint32Array(S * S), lit: new Uint8Array(S * S) };
  }

  // Paint the moon for the chosen night.
  function light() {
    const age = moonAge(today + offset * DAY);
    const th0 = 2 * Math.PI * age / SYNODIC;
    // Southern sky: waxing light comes from the left; always a little from above, like the logo's tilt.
    let Lx = -Math.sin(th0), Ly = -.22 * Math.abs(Math.sin(th0)), Lz = -Math.cos(th0);
    const l = Math.hypot(Lx, Ly, Lz); Lx /= l; Ly /= l; Lz /= l;
    const m = moon, { S, R } = m;
    // Juquinha sleeps on top and stays put while the light turns under him.
    cat = { x: m.cx - 26, y: m.cy - R - 18 };
    for (let k = 0; k < S * S; k++) {
      m.col[k] = 0; m.lit[k] = 0;
      if (!m.kind[k]) continue;
      const x = m.ox + (k % S), y = m.oy + Math.floor(k / S), th = bayer(x, y);
      if (m.kind[k] === 2) {
        const lam = m.nx[k] * Lx + m.ny[k] * Ly + m.nz[k] * Lz;
        if (lam + (th - .5) * .12 > 0) {
          const rz = -Lz + 2 * lam * m.nz[k];
          const spec = rz > 0 ? Math.pow(rz, 10) * .22 : 0;
          m.col[k] = ramp(ROWS[m.row[k]], m.base[k] * (.56 + .44 * Math.pow(Math.max(lam, 0), .55)) + spec, th);
          m.lit[k] = 1;
        } else {
          m.col[k] = ramp(NIGHT, .08 + .16 * m.nz[k] + (m.row[k] === 0 ? .06 : 0) + (m.row[k] === 3 ? .08 : 0), th);
        }
      } else {
        const r = Math.hypot(m.nx[k], m.ny[k]), e = m.nz[k];
        const toward = clamp(Math.max((m.nx[k] * Lx + m.ny[k] * Ly) / r, 0) + Math.max(Lz, 0) * .7, 0, 1);
        if (e < 1) { m.col[k] = ramp(LAV, .2 + .65 * toward, th); continue; }
        const g = Math.exp(-e / (R * .17)) * (.3 + .7 * toward) * (.7 + .3 * Lz);
        if (y % 2 === 0) { if (g > .1 + th * .3) m.col[k] = ramp(LAV, .06 + g * .45, th); }
        else if (g > .5 + th * .3) m.col[k] = ramp(LAV, .04 + g * .3, th);
      }
    }
  }

  function put(x, y, c) { if (x >= 0 && y >= 0 && x < W && y < H) buf[y * W + x] = c; }

  function draw(now) {
    const t = (reduced.matches ? 0 : now - t0) / 1000;
    const reveal = reduced.matches ? 1 : clamp((now - revealStart) / 1400, 0, 1);
    buf.set(sky);
    for (const [i, b] of stars.dim) buf[i] = ramp(STAR, .18 + .55 * b * (.4 + .6 * (.5 + .5 * Math.sin(t * (.8 + b * 2.4) + b * 50))), .5);
    for (const s of stars.bright) {
      const tw = .5 + .5 * Math.sin(t * (.5 + s.hc * 6) + s.hc * 97);
      const arm = tw > .78 ? 2 : (tw > .3 ? 1 : 0);
      const row = s.pink ? PINK : STAR;
      put(s.x, s.y, row[7]);
      for (let a = 1; a <= arm; a++) {
        const c = row[a === 1 ? 5 : 3];
        put(s.x - a, s.y, c); put(s.x + a, s.y, c); put(s.x, s.y - a, c); put(s.x, s.y + a, c);
      }
    }
    const m = moon;
    for (let j = 0; j < m.S; j++) {
      const y = m.oy + j;
      if (y < 0 || y >= H) continue;
      for (let i = 0; i < m.S; i++) {
        const c = m.col[j * m.S + i], x = m.ox + i;
        if (c && x >= 0 && x < W && bayer(x, y) < reveal) buf[y * W + x] = c;
      }
    }
    for (const s of m.sparkles) {
      if (!m.lit[s.k] || bayer(s.x, s.y) >= reveal) continue;
      if (.5 + .5 * Math.sin(t * (1 + s.hs * 9) + s.hs * 70) <= .45) continue;
      put(s.x, s.y, SEED[7]);
      const c = SEED[5];
      put(s.x - 1, s.y, c); put(s.x + 1, s.y, c); put(s.x, s.y - 1, c); put(s.x, s.y + 1, c);
    }
    drawCat(t, reveal);
    ctx.putImageData(img, 0, 0);
  }

  function drawCat(t, reveal) {
    const breath = fract(t / 3.4) < .5, twitch = fract(t / 7.3) < .04;
    const px = CAT_FRAMES[(breath ? 1 : 0) + (twitch ? 2 : 0)];
    const at = (x, y) => x >= 0 && y >= 0 && x < CW && y < CH && px[y * CW + x] !== 0;
    const ring = LAV[4];
    for (let y = -1; y < CH; y++) for (let x = -1; x <= CW; x++) {
      const gx = cat.x + x, gy = cat.y + y;
      if (bayer(gx, gy) >= reveal) continue;
      if (at(x, y)) put(gx, gy, px[y * CW + x]);
      else if (at(x - 1, y) || at(x + 1, y) || at(x, y + 1)) put(gx, gy, ring);
    }
    // Zzz, drifting up and left from his head.
    for (let k = 0; k < 3; k++) {
      const ph = fract(t * .2 + k / 3);
      const n = ph < .45 ? 4 : 5, bits = n === 4 ? Z4 : Z5;
      if (Math.min(ph / .12, (1 - ph) / .35) < .5 || reveal < 1 || reduced.matches) continue;
      const zx = cat.x + 8 - Math.floor(ph * 8 + Math.sin(ph * 6 + k * 2) * 1.5), zy = cat.y + 2 - Math.floor(ph * 16) - n;
      for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if ((bits[r] >> (n - 1 - c)) & 1) put(zx + c, zy + r, LAV[ph < .5 ? 6 : 5]);
    }
  }

  function loop(now) {
    raf = 0;
    if (!visible || document.hidden) return;
    // 12 frames a second: pixel art steps rather than glides.
    if (now - last >= 83) {
      last = now;
      if (!reduced.matches) { offset = first + ((now - t0) / CYCLE % 1) * SYNODIC; light(); }
      draw(now);
    }
    if (!reduced.matches) raf = requestAnimationFrame(loop);
  }
  const wake = () => { if (!raf && visible && !document.hidden) raf = requestAnimationFrame(loop); };

  new ResizeObserver(layout).observe(box);
  new IntersectionObserver((entries) => { visible = entries[0].isIntersecting; wake(); }).observe(box);
  document.addEventListener('visibilitychange', wake);
  reduced.addEventListener('change', () => { offset = first; light(); draw(performance.now()); wake(); });
  document.documentElement.classList.add('lua-viva');
  layout();
  wake();
}

if (typeof document !== 'undefined') {
  for (const canvas of document.querySelectorAll('canvas.lua')) if (canvas.getContext) start(canvas);
}
