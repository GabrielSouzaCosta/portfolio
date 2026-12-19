/* Persona v4b: the gold sun that sets into Goiaba Lunar, scroll reveals, header glue.
   The sun is drawn on a fixed 2D canvas (#sol). It rises from the bottom of #trabalho and pins where the guava
   moon will be (state.C from ponte-sol.js). As the night falls (state.p) its rays draw in, it breaks into
   pixels at the sky's own art scale, takes the guava rind's ramp with the sky's Bayer dither, and hands over
   to the pixel moon. ?sun-p=<0..1> is not needed: scroll ponte with ?t= to freeze time. */
(() => {
  'use strict';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const ss = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const mix = (a, b, t) => a + (b - a) * t;

  const cv = document.getElementById('sol');
  const ctx = cv.getContext('2d');
  const work = document.getElementById('trabalho');
  const off = document.createElement('canvas');
  const octx = off.getContext('2d', { willReadFrequently: true });

  // Rays: seeded, long and short, as fractions of the disc radius beyond it.
  let s = 11;
  const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const RAYS = Array.from({ length: 132 }, (_, i) => ({
    a: (i / 132) * Math.PI * 2 + (rnd() - .5) * .014,
    l: i % 4 === 0 ? 1.35 + rnd() * .3 : i % 2 === 0 ? .8 + rnd() * .35 : .45 + rnd() * .3,
    w: i % 4 === 0 ? .02 : .012,
    o: .7 + rnd() * .3,
  }));
  const RMAX = 1.65;
  // Foil: a grey noise tile multiplied over the disc.
  const foil = document.createElement('canvas'); foil.width = foil.height = 128;
  { const f = foil.getContext('2d'), d = f.createImageData(128, 128);
    for (let i = 0; i < d.data.length; i += 4) { const v = 200 + rnd() * 55; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; }
    f.putImageData(d, 0, 0); }

  const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const lerpC = (A, B, t) => `rgb(${A.map((v, i) => Math.round(mix(v, B[i], t))).join(',')})`;
  const GOLD = { hi: hex('#FFE9A6'), mid: hex('#EBB92C'), lo: hex('#A8720F'), ray: hex('#E3A92A'), rayHi: hex('#FFE08A') };
  const RIND = ['#24220f', '#3a3818', '#4f4c22', '#605d30', '#7f7a33', '#958f36', '#b1aa3f', '#cfc767'].map(hex);
  const TO = { hi: RIND[7], mid: RIND[6], lo: RIND[3], ray: RIND[6], rayHi: RIND[7] };
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  // Draw the sun into ctx2 centred at (cx, cy), disc radius r, rays drawn in by k (1 full, 0 none), colour shift c.
  function paint(c2, cx, cy, r, k, c, rot) {
    const col = (key) => lerpC(GOLD[key], TO[key], c);
    if (k > .01) {
      const g = c2.createRadialGradient(cx, cy, r, cx, cy, r * (1 + RMAX * k));
      g.addColorStop(0, col('rayHi')); g.addColorStop(1, col('ray'));
      c2.fillStyle = g;
      for (const R of RAYS) {
        const a = R.a + rot, L = r * (1 + R.l * k), b = r * .96;
        c2.globalAlpha = R.o;
        c2.beginPath();
        c2.moveTo(cx + Math.cos(a - R.w) * b, cy + Math.sin(a - R.w) * b);
        c2.lineTo(cx + Math.cos(a) * L, cy + Math.sin(a) * L);
        c2.lineTo(cx + Math.cos(a + R.w) * b, cy + Math.sin(a + R.w) * b);
        c2.fill();
      }
      c2.globalAlpha = 1;
    }
    const d = c2.createRadialGradient(cx - r * .25, cy - r * .3, r * .05, cx, cy, r * 1.05);
    d.addColorStop(0, col('hi')); d.addColorStop(.5, col('mid')); d.addColorStop(1, col('lo'));
    c2.fillStyle = d;
    c2.beginPath(); c2.arc(cx, cy, r, 0, Math.PI * 2); c2.fill();
    c2.save(); c2.clip();
    c2.globalCompositeOperation = 'multiply'; c2.globalAlpha = .5;
    c2.fillStyle = c2.createPattern(foil, 'repeat'); c2.fillRect(cx - r, cy - r, 2 * r, 2 * r);
    c2.restore();
  }

  // Snap a pixelated buffer to the rind ramp with the sky's ordered dither, alpha to 0/1.
  function quantize(w, h, amt) {
    const img = octx.getImageData(0, 0, w, h), px = img.data;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      const th = (B4[(y & 3) * 4 + (x & 3)] + .5) / 16;
      if (px[i + 3] < 255 * th) { px[i + 3] = amt > .5 ? 0 : px[i + 3]; continue; }
      const lum = (.3 * px[i] + .59 * px[i + 1] + .11 * px[i + 2]) / 255;
      const q = RIND[clamp(Math.floor(lum * 7 + th), 0, 7)];
      px[i] = mix(px[i], q[0], amt); px[i + 1] = mix(px[i + 1], q[1], amt); px[i + 2] = mix(px[i + 2], q[2], amt);
      if (amt > .5) px[i + 3] = 255;
    }
    octx.putImageData(img, 0, 0);
  }

  let W = 0, H = 0, dpr = 1;
  function frame(now) {
    requestAnimationFrame(frame);
    const st = window.__ponte;
    if (innerWidth !== W || innerHeight !== H) {
      W = innerWidth; H = innerHeight; dpr = Math.min(devicePixelRatio || 1, 2);
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    }
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, cv.width, cv.height);
    if (!st || !st.C || st.morning) return;
    const p = st.p, C = st.C, P = st.P || 3;
    const rT = work.getBoundingClientRect();
    // Rises with the bottom of the work section, then pins where the moon will be.
    const cy = Math.max(rT.bottom + C.r * .55, C.y), cx = C.x, r = C.r;
    const fade = 1 - ss(.36, .46, p);
    if (fade <= 0 || cy - r * (1 + RMAX) > H) return;
    const k = 1 - ss(.04, .3, p);
    const c = ss(.14, .34, p);
    const pix = ss(.1, .32, p);
    const rot = reduced ? 0 : now / 1000 * .02 + scrollY * .0002;

    ctx.globalAlpha = fade;
    if (pix < .02) {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.save(); ctx.beginPath(); ctx.rect(0, rT.top, W, 1e5); ctx.clip();   // never over the section above
      paint(ctx, cx, cy, r, k, c, rot);
      ctx.restore();
    } else {
      // Pixelate: paint small, then scale up without smoothing, on the sky's own P-px grid.
      const b = mix(1, P, pix);
      const R = r * (1 + RMAX * k) + P;
      const ox = Math.floor((cx - R) / P) * P, oy = Math.floor((cy - R) / P) * P;
      const w = Math.ceil(2 * R / b) + 2, h = w;
      if (off.width !== w || off.height !== h) { off.width = w; off.height = h; } else octx.clearRect(0, 0, w, h);
      paint(octx, (cx - ox) / b, (cy - oy) / b, r / b, k, c, rot);
      quantize(w, h, ss(.2, .34, p));
      ctx.imageSmoothingEnabled = false;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.drawImage(off, 0, 0, w, h, ox, oy, w * b, h * b);
    }
    ctx.globalAlpha = 1;
  }
  requestAnimationFrame(frame);

  // Reveals.
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -12% 0px' });
  document.querySelectorAll('[data-rv]').forEach((el) => io.observe(el));
  const img = document.querySelector('.h-cetus img');
  const go = () => document.documentElement.classList.add('loaded');
  img.complete ? requestAnimationFrame(go) : img.addEventListener('load', go);

  // From ponte: the header gets its field once scrolled; the night text is reachable only when visible.
  const hdr = document.querySelector('.top'), noite = document.querySelector('.ponte-noite');
  const sync = () => hdr.classList.toggle('scrolled', scrollY > 20);
  addEventListener('scroll', sync, { passive: true }); sync();
  new MutationObserver(() => noite.classList.toggle('vis', parseFloat(getComputedStyle(noite.parentElement).getPropertyValue('--night')) > .02))
    .observe(noite.parentElement, { attributes: true, attributeFilter: ['style'] });
  // Prototype only: the form does not send (contact-scene owns the cyclops, not the submit).
  document.getElementById('contact-form').addEventListener('submit', (e) => { e.preventDefault(); e.target.querySelector('.form-status').textContent = 'Protótipo: a mensagem não foi enviada.'; });
})();
