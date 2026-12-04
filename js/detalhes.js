/* Section II: ink smoke curls from the Chimera's serpent mouth over the still plate.
   It stops while off screen and is skipped with reduced motion. (Warping the engraving so the wings beat, the tail sways and
   the lion breathes was tried and dropped: the warp bent the spear and the horse's head. Embers, haze, glints and tilting
   emblems were dropped too.) */
(() => {
  'use strict';
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  // On the palco a scene can be in the viewport but hidden (cenas.js): skip it then too.
  const onScreen = (el) => { const r = el.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight && el.checkVisibility?.({ visibilityProperty: true }) !== false; };

  const fig = document.querySelector('.s-fig'), plateImg = fig?.querySelector('img');
  const smoke = fig?.querySelector('.fumaca'), sx = smoke?.getContext('2d');
  if (!plateImg || !sx) return;
  function sizeSmoke() {
    const d = Math.min(devicePixelRatio || 1, 2), w = Math.round(plateImg.clientWidth * d), h = Math.round(plateImg.clientHeight * d);
    if (smoke.width !== w || smoke.height !== h) { smoke.width = w; smoke.height = h; }
  }
  // Ink smoke from the serpent's mouth: soft blue puffs that rise, curl left and thin out.
  const puffs = [];
  function drawSmoke(t, dt) {
    const w = smoke.width, h = smoke.height;
    sx.clearRect(0, 0, w, h);
    if (Math.random() < dt * 5) puffs.push({ x: .975, y: .4, vx: -.012 - Math.random() * .01, vy: -.035 - Math.random() * .02, r: .006, life: 0, max: 2.6 + Math.random() * 1.6, ph: Math.random() * 6 });
    for (let i = puffs.length - 1; i >= 0; i--) {
      const p = puffs[i];
      p.life += dt; if (p.life > p.max) { puffs.splice(i, 1); continue; }
      p.x += (p.vx + Math.sin(t * 1.7 + p.ph) * .008) * dt; p.y += p.vy * dt; p.r += .009 * dt;
      const k = p.life / p.max, a = Math.sin(k * Math.PI) * .2;
      const X = p.x * w, Y = p.y * h, R = p.r * w;
      const g = sx.createRadialGradient(X, Y, 0, X, Y, R);
      g.addColorStop(0, `rgba(27,47,166,${a.toFixed(3)})`); g.addColorStop(1, 'rgba(27,47,166,0)');
      sx.fillStyle = g; sx.beginPath(); sx.arc(X, Y, R, 0, 7); sx.fill();
    }
  }

  let last = 0;
  function frame(now) {
    requestAnimationFrame(frame);
    const t = now / 1000, dt = Math.min(.05, (now - last) / 1000 || .016); last = now;
    if (onScreen(fig)) { sizeSmoke(); drawSmoke(t, dt); }
  }
  requestAnimationFrame(frame);
})();
