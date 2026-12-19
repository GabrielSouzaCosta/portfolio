/* The living plate (section II): Bellerophon's plate is drawn by WebGL so its parts can move. Pegasus' wings beat slowly, the
     Chimera's serpent tail sways and the lion breathes, all by displacing the engraving around each joint.
     Ink smoke curls from the serpent's mouth.
   It stops while off screen and is skipped with reduced motion. (Generic effects, embers, haze, glints, tilting
   emblems, were tried and dropped.) */
(() => {
  'use strict';
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  // On the palco a scene can be in the viewport but hidden (cenas.js): skip it then too.
  const onScreen = (el) => { const r = el.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight && el.checkVisibility?.({ visibilityProperty: true }) !== false; };

  // ---- section II: the living plate ----
  const fig = document.querySelector('.s-fig'), plateImg = fig?.querySelector('img'), plate = fig?.querySelector('.tinta-viva');
  const smoke = fig?.querySelector('.fumaca'), sx = smoke?.getContext('2d');
  let gl = null, U = null;
  if (plate && plateImg) {
    gl = plate.getContext('webgl', { premultipliedAlpha: true, alpha: true });
    if (gl) {
      const FRAG = `precision mediump float;
varying vec2 v;
uniform sampler2D T;
uniform float t;
// Turn uv about a pivot by angle a.
vec2 turn(vec2 p, vec2 c, float a) { vec2 d = p - c; float s = sin(a), k = cos(a); return c + vec2(k * d.x - s * d.y, s * d.x + k * d.y); }
// A soft region: 1 inside the ellipse (centre c, radii r), fading out over its edge.
float zone(vec2 p, vec2 c, vec2 r) { return 1. - smoothstep(.7, 1., length((p - c) / r)); }
void main() {
  vec2 p = v;
  float beat = sin(t * 1.25);
  // Wings beat about their roots, more toward the tips (aspect-corrected: the plate is 879 x 705).
  vec2 A = vec2(1., .802);
  vec2 lr = vec2(.34, .34), rr = vec2(.57, .3);
  float wl = zone(p, vec2(.16, .2), vec2(.24, .26)) * smoothstep(.04, .22, length((p - lr) * A));
  float wr = zone(p, vec2(.76, .16), vec2(.25, .2)) * smoothstep(.04, .2, length((p - rr) * A));
  p = mix(p, turn(p, lr, -.045 * beat), wl);
  p = mix(p, turn(p, rr, .04 * beat), wr);
  // The serpent tail sways from its base, a beat behind.
  float tl = zone(p, vec2(.92, .58), vec2(.12, .24));
  p = mix(p, turn(p, vec2(.86, .8), .05 * sin(t * .9 - .8)), tl);
  // The lion breathes.
  float ln = zone(p, vec2(.62, .74), vec2(.2, .2));
  p = mix(p, vec2(.62, .74) + (p - vec2(.62, .74)) * (1. - .012 * (.5 + .5 * sin(t * .8))), ln);
  gl_FragColor = texture2D(T, p);
}`;
      const sh = (type, src) => { const o = gl.createShader(type); gl.shaderSource(o, src); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.error('[detalhes]', gl.getShaderInfoLog(o)); return o; };
      const prog = gl.createProgram();
      gl.attachShader(prog, sh(gl.VERTEX_SHADER, 'attribute vec2 a;varying vec2 v;void main(){v=vec2(a.x*.5+.5,.5-a.y*.5);gl_Position=vec4(a,0.,1.);}'));
      gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG));
      gl.linkProgram(prog); gl.useProgram(prog);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      U = { t: gl.getUniformLocation(prog, 't') };
      const load = () => {
        gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
        gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
        // Opened straight from disk (file://) the browser refuses the image to WebGL: the still plate stays.
        try { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, plateImg); } catch (err) { console.warn('[detalhes] still plate:', err.message); return; }
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        fig.classList.add('viva');
      };
      if (plateImg.complete && plateImg.naturalWidth) load(); else plateImg.addEventListener('load', load, { once: true });
    }
  }
  function sizePlate() {
    const d = Math.min(devicePixelRatio || 1, 2), w = Math.round(plateImg.clientWidth * d), h = Math.round(plateImg.clientHeight * d);
    if (plate.width !== w || plate.height !== h) { plate.width = w; plate.height = h; }
    if (smoke && (smoke.width !== w || smoke.height !== h)) { smoke.width = w; smoke.height = h; }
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
    if (gl && U && fig.classList.contains('viva') && onScreen(fig)) {
      sizePlate();
      gl.viewport(0, 0, plate.width, plate.height);
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform1f(U.t, t);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (smoke) drawSmoke(t, dt);
    }
  }
  requestAnimationFrame(frame);
})();
