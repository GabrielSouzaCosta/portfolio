// Pixel-art maths shared by the sky (ceu.js) and the guava moon (lua.js): ordered dither and value noise,
// ported from the studio's goiaba-lunar/js/lua.js.
(() => {
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const fract = (v) => v - Math.floor(v);
  const bayer = (x, y) => (B4[(x & 3) + (y & 3) * 4] + .5) / 16;
  const hex = (h) => { const n = parseInt(h.slice(1), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }; // ImageData order
  function ramp(row, v, th) {
    const f = clamp(v, 0, 1) * 7, i = Math.floor(f);
    return row[Math.min(f - i > th ? i + 1 : i, 7)];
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
  window.Tinta = { clamp, fract, bayer, hex, ramp, hash, fbm };
})();
