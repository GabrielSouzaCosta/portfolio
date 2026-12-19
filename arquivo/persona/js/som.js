/* Som: the site's sound. Off by default: the "Som" button turns it on (browsers allow audio only after a click or a
   key) and the choice is remembered, so a returning visitor hears it again from their first click or key.
   It follows the story every frame (cenas.js __palco.G, ceu.js __ceu, estudio.js __estudio):
     beds      the sun's fire in I and III; crickets and a little pixel music box at night (Goiaba Lunar);
               birds at dawn (contact). No music track: the tunes are the scenes' own, in D Dorian.
     passages  on the palco, where they are drawn: the forge flares, Pegasus' wings as II opens, the page turns, the
               giant breathes as his eye opens. Everywhere: the line catches fire, the sun pixelates into the moon.
     moments   each world of Goiaba Lunar has its own tune; the cyclops hums, swings, bonks, eats and cheers
               (contact-scene.js 'ciclope' events); Morfeu purrs when he is petted (morfeu-cursor.js).
   Recorded: assets/audio/{fogo,pagina,gigante,asas}.mp3 (see docs/assets.md). Everything else is Web Audio. */
(() => {
  'use strict';
  const btn = document.querySelector('.som');
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!btn || !Ctx) return;
  btn.hidden = false;

  // Full string literals: the build fingerprints them.
  const FILES = { fogo: 'assets/audio/fogo.mp3', pagina: 'assets/audio/pagina.mp3', gigante: 'assets/audio/gigante.mp3', asas: 'assets/audio/asas.mp3' };
  const KEY = 'som';
  const saved = () => { try { return localStorage.getItem(KEY) === 'on'; } catch { return false; } };
  const save = (v) => { try { localStorage.setItem(KEY, v ? 'on' : 'off'); } catch { /* private mode */ } };
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const rand = (a, b) => a + Math.random() * (b - a);
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const D4 = 293.66, note = (s) => D4 * 2 ** (s / 12);                   // semitones from D4
  const DORIAN = [0, 2, 3, 5, 7, 9, 10], deg = (i) => 12 * Math.floor(i / 7) + DORIAN[((i % 7) + 7) % 7];
  const scenes = [...document.querySelectorAll('[data-cena]')];

  let on = saved(), ctx = null, out, wet, noise, bed, raf = 0, prev = null;
  const buf = {};
  const live = () => on && ctx && ctx.state === 'running';

  // ---- the graph: a limiter, a stone hall (generated), the beds ----------------------------------
  function setup() {
    ctx = new Ctx();
    const limiter = ctx.createDynamicsCompressor();
    limiter.threshold.value = -14; limiter.ratio.value = 8;
    out = ctx.createGain(); out.gain.value = 0;
    out.connect(limiter).connect(ctx.destination);
    const verb = ctx.createConvolver(), n = ctx.sampleRate * 3.2, ir = ctx.createBuffer(2, n, ctx.sampleRate);
    for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 3; }
    verb.buffer = ir;
    wet = ctx.createGain(); wet.gain.value = .5;
    wet.connect(filter('lowpass', 3800)).connect(verb).connect(out);
    noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const d = noise.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    for (const [k, url] of Object.entries(FILES)) buf[k] = fetch(url).then((r) => r.arrayBuffer()).then((b) => ctx.decodeAudioData(b)).catch(() => null);
    const fire = gain(), fireTone = filter('lowpass', 1400), firePan = ctx.createStereoPanner();
    fireTone.connect(fire).connect(firePan).connect(out);
    bed = { fire, fireTone, firePan, loops: [loop('fogo', fireTone, 2)] };
  }
  function gain(v = 0) { const g = ctx.createGain(); g.gain.value = v; return g; }
  function filter(type, f, q = 1) { const n = ctx.createBiquadFilter(); n.type = type; n.frequency.value = f; n.Q.value = q; return n; }
  // A voice: panned, then to the hall dry and wet.
  function bus(pan = 0, level = 1, send = .5) {
    const p = ctx.createStereoPanner(), g = gain(level), s = gain(send);
    p.pan.value = clamp(pan, -1, 1);
    p.connect(g).connect(out); g.connect(s).connect(wet);
    return p;
  }
  // A file as a seamless bed: passes overlap by `fade` seconds and crossfade at equal power.
  const UP = Float32Array.from({ length: 64 }, (_, i) => Math.sin(i / 63 * Math.PI / 2)), DOWN = UP.slice().reverse();
  function loop(name, dest, fade) {
    const L = { b: null, next: 0 };
    buf[name].then((b) => { L.b = b; });
    L.tick = () => {
      if (!L.b) return;
      const len = L.b.duration;
      if (L.next < ctx.currentTime) L.next = ctx.currentTime + .05;
      while (L.next < ctx.currentTime + 1.5) {
        const s = ctx.createBufferSource(), g = gain(), t = L.next;
        s.buffer = L.b;
        g.gain.setValueCurveAtTime(UP, t, fade);
        g.gain.setValueCurveAtTime(DOWN, t + len - fade, fade);
        s.connect(g).connect(dest);
        s.start(t); s.stop(t + len);
        L.next += len - fade;
      }
    };
    return L;
  }

  // ---- instruments ----------------------------------------------------------------------------
  function envelope(p, t, attack, peak, decay) {
    p.setValueAtTime(.0001, t);
    p.exponentialRampToValueAtTime(peak, t + attack);
    p.exponentialRampToValueAtTime(.0001, t + attack + decay);
  }
  function tone(o, { f, t, type = 'sine', attack = .01, decay = 1, peak = .1, glide }) {
    const osc = ctx.createOscillator(), g = gain();
    osc.type = type;
    osc.frequency.setValueAtTime(f, t);
    if (glide) osc.frequency.exponentialRampToValueAtTime(glide, t + attack + decay);
    envelope(g.gain, t, attack, peak, decay);
    osc.connect(g).connect(o);
    osc.start(t); osc.stop(t + attack + decay + .05);
  }
  function hiss(o, { t, decay, peak, type = 'bandpass', f = 1000, to, q = 1, attack = .02 }) {
    const s = ctx.createBufferSource(), fl = filter(type, f, q), g = gain();
    s.buffer = noise; s.loop = true;
    if (to) fl.frequency.exponentialRampToValueAtTime(to, t + attack + decay);
    envelope(g.gain, t, attack, peak, decay);
    s.connect(fl).connect(g).connect(o);
    s.start(t, Math.random() * 1.5); s.stop(t + attack + decay + .05);
  }
  // Chiptune: square notes, one after another, through a soft lowpass.
  function chip(o, notes, { t, step = .07, type = 'square', peak = .03, decay = .14 }) {
    const lp = filter('lowpass', 3200);
    lp.connect(o);
    notes.forEach((s, i) => tone(lp, { f: note(s), t: t + i * step, type, attack: .004, decay, peak }));
  }
  async function play(name, { pan = 0, level = 1, send = .4, rate = 1, offset = 0, dur, delay = 0, fadeIn = .01, rateTo } = {}) {
    const b = await buf[name];
    if (!b || !live()) return;
    const s = ctx.createBufferSource(), g = gain(), t = ctx.currentTime + delay;
    s.buffer = b; s.playbackRate.value = rate;
    const real = (dur ?? b.duration - offset) / rate;
    if (rateTo) s.playbackRate.linearRampToValueAtTime(rateTo, t + real);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(1, t + fadeIn);
    if (dur) { g.gain.setValueAtTime(1, t + real - .12); g.gain.linearRampToValueAtTime(0, t + real); }
    s.connect(g).connect(bus(pan, level, send));
    s.start(t, offset, dur);
  }
  const thump = (o, t, f = 120, peak = .35) => tone(o, { f, glide: f * .36, t, attack: .004, decay: .3, peak });
  const crunch = (o, t, peak = .12) => { for (let i = 0; i < 5; i++) hiss(o, { t: t + i * rand(.012, .022), attack: .001, decay: rand(.012, .03), peak: peak * rand(.5, 1), f: rand(1400, 3600), q: 1.4 }); };

  // ---- the passages and moments ---------------------------------------------------------------
  // I → II: the sun flares and a white-hot circle opens the plate (backwards: it closes, quieter).
  function flare(dir) {
    const t = ctx.currentTime, o = bus(-.3, dir > 0 ? 1 : .5, .6);
    hiss(o, { t, attack: .55, decay: .9, peak: .2, f: dir > 0 ? 260 : 4200, to: dir > 0 ? 4200 : 260, q: .9 });
    if (dir > 0) for (const s of [12, 19, 26, 31]) tone(o, { f: note(s), t: t + .45, type: 'triangle', attack: .5, decay: 2.6, peak: .016 });
    play('fogo', { offset: rand(2, 12), dur: 1.8, fadeIn: .3, level: dir > 0 ? 1.4 : .6, pan: -.3, send: .3 });
  }
  // III: the line catches fire.
  function ignite() {
    const t = ctx.currentTime, o = bus(-.1, 1, .4);
    hiss(o, { t, attack: .22, decay: 1.4, peak: .26, type: 'lowpass', f: 180, to: 2200 });
    thump(o, t + .05, 70, .2);
  }
  // The sun pixelates: it falls down the scale in square steps, then the guava moon chimes.
  function pixelFall() { chip(bus(0, 1, .5), Array.from({ length: 15 }, (_, i) => deg(14 - i)), { t: ctx.currentTime, step: .075, peak: .018, decay: .12 }); }
  function pixelRise() { chip(bus(0, 1, .5), Array.from({ length: 8 }, (_, i) => deg(7 + i)), { t: ctx.currentTime, step: .045, peak: .012, decay: .1 }); }
  function moonChime() {
    const t = ctx.currentTime, o = bus(.2, 1, .9);
    chip(o, [12, 15, 19, 22, 24], { t, step: .09, peak: .022, decay: .3 });
    for (const s of [24, 31]) tone(o, { f: note(s), t: t + .45, type: 'triangle', attack: .3, decay: 2.8, peak: .012 });
  }
  // Each world of the studio has its own little tune.
  const TUNES = [[12, 19, 24], [15, 19, 22, 19], [17, 21, 24, 29], [19, 22, 26, 24], [0, 0, 7, 12]];
  function world(i, dir) {
    const t = ctx.currentTime, o = bus(dir * .3, 1, .6);
    chip(o, Array.from({ length: 6 }, (_, k) => deg(dir > 0 ? 7 + k * 2 : 17 - k * 2)), { t, step: .022, peak: .01, decay: .05 });
    chip(o, TUNES[i] || TUNES[0], { t: t + .2, step: i === 4 ? .09 : .12, type: i === 1 ? 'triangle' : 'square', peak: i === 4 ? .03 : .022, decay: .22 });
  }
  // The cyclops (contact-scene.js): his lines, his club, his appetite.
  const CICLOPE = {
    'Hm?': () => play('gigante', { offset: 3, dur: .9, rate: 1.1, rateTo: 1.35, fadeIn: .06, level: .45, send: .3 }),
    'Ei!': () => { const t = ctx.currentTime, o = bus(.3, 1, .3); hiss(o, { t: t + .42, attack: .06, decay: .2, peak: .32, f: 1400, to: 300, q: 1.2 }); },
    pof: () => {
      const t = ctx.currentTime, o = bus(.35, 1, .35);
      tone(o, { f: 640, glide: 170, t, attack: .003, decay: .22, peak: .26 });
      tone(o, { f: 1280, glide: 340, t, type: 'triangle', attack: .003, decay: .16, peak: .05 });
      thump(o, t, 120, .4);
      hiss(o, { t, attack: .001, decay: .05, peak: .2, type: 'lowpass', f: 1800 });
      chip(o, [31, 34, 36], { t: t + .18, step: .13, type: 'triangle', peak: .016, decay: .25 });
    },
    errou: () => { const t = ctx.currentTime, o = bus(.4, 1, .4); thump(o, t, 90, .26); hiss(o, { t, attack: .01, decay: .3, peak: .1, type: 'lowpass', f: 320 }); },
    // A meal, in step with contact-scene.js EAT: sucked in to .5 s, the jaw slams, he chews twice.
    'Nham!': () => {
      const t = ctx.currentTime, o = bus(-.2, 1, .3);
      hiss(o, { t: t + .06, attack: .4, decay: .05, peak: .16, f: 500, to: 2600, q: .8 });        // sucked in
      thump(o, t + .5, 160, .32); crunch(o, t + .5, .16);                                          // CHOMP
      for (const at of [.95, 1.35]) crunch(o, t + at, .08);                                       // chewing
    },
    'Glup.': () => {
      const t = ctx.currentTime, o = bus(-.2, 1, .3);
      tone(o, { f: 320, glide: 110, t, attack: .02, decay: .2, peak: .22 });                       // gulp
      hiss(o, { t: t + .36, attack: .04, decay: .22, peak: .05, f: 2200, to: 700, q: 2 });         // the lick
      play('gigante', { offset: 3.2, dur: .8, rate: .9, fadeIn: .08, level: .35, send: .3, delay: .3 });   // mmm
    },
    volta: () => tone(bus(.1, 1, .3), { f: 380, glide: 1200, t: ctx.currentTime, type: 'triangle', attack: .003, decay: .08, peak: .07 }),
    'Recebido!': () => {
      const t = ctx.currentTime, o = bus(0, 1, .7), horn = filter('lowpass', 1100);
      horn.connect(o);
      [[0, 0, .3], [7, .32, .3], [12, .64, 1.2]].forEach(([s, at, len]) => {
        for (const cents of [-6, 6]) tone(horn, { f: note(s) * 2 ** (cents / 1200), t: t + at, type: 'sawtooth', attack: .05, decay: len, peak: .05 });
      });
      birds(1, t + 1);
    },
  };
  function cricket(level) {
    const t = ctx.currentTime, o = bus(rand(-.8, .8), level, .6), f = rand(4300, 5200);
    for (let i = 0, n = pick([3, 4]); i < n; i++) tone(o, { f, t: t + i * .05, attack: .004, decay: .03, peak: .012 });
  }
  function musicBox(level) {
    const t = ctx.currentTime, o = bus(rand(-.4, .4), level, .9), s = pick([12, 15, 17, 19, 22, 24]);
    chip(o, Math.random() < .3 ? [s, s + pick([3, 5, 7])] : [s], { t, step: .18, peak: .018, decay: 1.1 });
  }
  function birds(level, t = ctx.currentTime) {
    for (let i = 0, n = 2 + Math.floor(Math.random() * 4); i < n; i++) {
      const f = rand(2600, 3800);
      tone(bus(rand(-.7, .7), level, .5), { f, glide: f * rand(1.15, 1.5), t: t + i * rand(.12, .26), attack: .006, decay: rand(.06, .12), peak: .02 });
    }
  }
  // Morfeu: a purr (noise pulsed at 26 Hz), a little "mrrp", and the heart's pling.
  function purr() {
    const t = ctx.currentTime, o = bus(0, 1, .15);
    const s = ctx.createBufferSource(), am = gain(.5), lfo = ctx.createOscillator(), depth = gain(.5), env = gain();
    s.buffer = noise; s.loop = true;
    lfo.frequency.value = 26;
    lfo.connect(depth).connect(am.gain);
    envelope(env.gain, t, .15, .3, 1.1);
    s.connect(filter('lowpass', 380)).connect(am).connect(env).connect(o);
    s.start(t, Math.random()); lfo.start(t); s.stop(t + 1.35); lfo.stop(t + 1.35);
    tone(o, { f: 430, glide: 690, t: t + .02, type: 'triangle', attack: .03, decay: .16, peak: .04 });
    tone(o, { f: note(36), t: t + .1, type: 'square', attack: .003, decay: .2, peak: .01 });
  }

  // ---- every frame: where the story is ----------------------------------------------------------
  // On the palco cenas.js keeps G; on a plain page, the scene at the top plus how far it has scrolled by.
  function story() {
    if (window.__palco?.stage) return __palco.G;
    let k = 0;
    scenes.forEach((s, i) => { if (s.getBoundingClientRect().top <= 1) k = i; });
    const r = scenes[k].getBoundingClientRect();
    return Math.min(scenes.length - 1, k + clamp(-r.top / r.height, 0, 1));
  }
  const timers = { cricket: 0, box: 0, bird: 0, crackle: 0 };
  function tick() {
    if (!on) { raf = 0; return; }
    raf = requestAnimationFrame(tick);
    if (!live()) return;
    const t = ctx.currentTime, set = (p, v, k = .25) => p.setTargetAtTime(v, t, k);
    for (const l of bed.loops) l.tick();
    const G = story(), w = (k) => clamp(1 - Math.abs(G - k), 0, 1);
    const ceu = window.__ceu || {}, n = ceu.n || 0, burn = ceu.g || 0, slide = window.__estudio?.index ?? 0;
    const blaze = w(2) > .3 && burn > 0 && burn < 1 ? Math.sin(Math.PI * burn) : 0;
    // Beds.
    set(bed.fire.gain, .5 * w(0) + .45 * w(2) * (1 - n) + 1.1 * blaze);
    set(bed.fireTone.frequency, 1200 + 5200 * blaze);
    set(bed.firePan.pan, G < 1.5 ? -.45 : .3, .5);
    if (blaze > .05 && t > timers.crackle) { hiss(bus(rand(-.3, .6), 1, .3), { t, attack: .001, decay: rand(.01, .05), peak: rand(.04, .14) * blaze, type: 'highpass', f: rand(2500, 6000) }); timers.crackle = t + rand(.02, .12) / blaze; }
    // The unknown world's music (sinal.js) has the night to itself while it plays.
    const hush = window.__sinal?.tocando;
    if (!hush && w(3) > .05 && t > timers.cricket) { cricket(w(3)); timers.cricket = t + rand(.4, 1.3); }
    if (!hush && w(3) > .05 && t > timers.box) { musicBox(w(3)); timers.box = t + rand(1.2, 3); }
    if (w(4) > .05 && t > timers.bird) { birds(w(4)); timers.bird = t + rand(2.5, 6); }
    // Passages: one cue as the story crosses a point.
    if (prev) {
      const up = (x) => prev.G < x && G >= x, down = (x) => prev.G > x && G <= x;
      if (window.__palco?.stage) {
        if (up(.06)) flare(1);
        if (down(.94)) flare(-1);
        if (up(.8)) play('asas', { pan: .35, level: .55, send: .5 });
        if (up(1.08) || down(1.92)) play('pagina', { pan: G > prev.G ? .25 : -.25, level: .7, send: .25, rate: rand(.94, 1.06) });
        if (up(3.04)) play('gigante', { level: .7, send: .45 });
      }
      if (prev.burn < .02 && burn >= .02) ignite();
      if (prev.n < .45 && n >= .45) pixelFall();
      if (prev.n > .45 && n <= .45) pixelRise();
      if (prev.n < .9 && n >= .9) moonChime();
      if (slide !== prev.slide && w(3) > .5) world(slide, Math.sign(slide - prev.slide));
    }
    prev = { G, n, burn, slide };
  }

  // ---- on and off ---------------------------------------------------------------------------------
  let off = 0;
  async function start() {
    if (!ctx) setup();
    clearTimeout(off);
    if (ctx.state !== 'running') await ctx.resume();
    if (!on) return;
    prev = null;
    out.gain.setTargetAtTime(.9, ctx.currentTime, .4);
    if (!raf) raf = requestAnimationFrame(tick);
  }
  function render() { btn.setAttribute('aria-pressed', String(on)); }
  btn.addEventListener('click', () => {
    on = !on;
    save(on);
    render();
    if (on) start();
    else if (ctx) { out.gain.setTargetAtTime(0, ctx.currentTime, .15); off = setTimeout(() => ctx.suspend(), 800); }
  });
  // A returning visitor who left sound on hears it from their first click or key.
  if (on) {
    const wake = () => { if (on) start(); removeEventListener('pointerdown', wake, true); removeEventListener('keydown', wake, true); };
    addEventListener('pointerdown', wake, true);
    addEventListener('keydown', wake, true);
  }
  document.addEventListener('visibilitychange', () => {
    if (!ctx) return;
    if (document.hidden) ctx.suspend();
    else if (on) ctx.resume();
  });
  document.addEventListener('ciclope', (e) => { if (live()) CICLOPE[e.detail]?.(); });
  document.addEventListener('morfeu:carinho', () => { if (live()) purr(); });
  render();
})();
