(() => {
  // Juca's sheet from the gym game (64x48 frames, one animation per row, outline taken off);
  // durations are the game's own, in hundredths of a second (SpriteFrames speed 100).
  const W = 64, H = 48, SHEET_W = 640, SHEET_H = 816, S = 3, BODY = 24;
  const ANIM = {
    guard:           { row: 1,  t: [16, 16, 16, 16] },
    walk_guard:      { row: 4,  t: [12, 12, 12, 12, 12, 12] },
    walk_guard_back: { row: 5,  t: [12, 12, 12, 12, 12, 12] },
    jab:             { row: 6,  t: [10, 10, 5, 5, 10, 12] },
    cross:           { row: 7,  t: [10, 10, 5, 5, 10, 12] },
    hook:            { row: 8,  t: [10, 10, 10, 10, 10, 10, 10] },
    uppercut:        { row: 9,  t: [10, 10, 10, 10, 10, 10, 10] },
    low_kick:        { row: 10, t: [10, 10, 10, 10, 10, 10, 10, 10, 10] },
    roundhouse:      { row: 11, t: [10, 9, 9, 9, 9, 9, 9, 9, 9, 9] },
    high_kick:       { row: 12, t: [10, 10, 10, 10, 10, 10, 10, 10, 10] },
    hit_head:        { row: 13, t: [12, 12, 12] },
    hit_body:        { row: 14, t: [12, 12, 12] },
    hit_legs:        { row: 15, t: [12, 12, 12] },
    block_hit:       { row: 16, t: [10, 10, 10] },
  };
  for (const [name, a] of Object.entries(ANIM)) {
    console.assert(a.t.length * W <= SHEET_W && (a.row + 1) * H <= SHEET_H, `Juca: ${name} falls outside the sheet`);
  }
  // Shadow boxing is mostly hands; kicks now and then.
  const STRIKES = ['jab', 'jab', 'jab', 'cross', 'cross', 'hook', 'uppercut', 'low_kick', 'roundhouse', 'high_kick'];
  const SPEED = { walk_guard: 22, walk_guard_back: 15 }; // sprite px a second; 22 is the game's walk speed

  const juca = document.querySelector('.lutador');
  const arena = juca.parentElement, barra = arena.querySelector('.barra');
  let x = 0, face = 1, lo = 0, hi = 0, queue = [], act = null, frame = 0, clock = 0, last = 0;
  let vida = 10, ko = false; // ten hits to a K.O.
  const ponteiro = { x: 0, y: 0, dentro: false }; // the visitor's pointer, in viewport px

  const rand = (a, b) => a + Math.random() * (b - a);
  const pick = (list) => list[Math.floor(Math.random() * list.length)];
  const clampX = () => { x = Math.min(hi, Math.max(lo, x)); };

  // Where his body's centre may go: the arena's width, less a kick's reach at each end.
  function bounds() {
    const reach = 28 * S;
    lo = reach; hi = arena.clientWidth - reach;
    if (hi < lo) lo = hi = (lo + hi) / 2;
    clampX();
  }

  // The visitor's guava, in arena px, when it is down by the ground and within a few steps of him; else null.
  function rival() {
    if (!ponteiro.dentro) return null;
    const box = arena.getBoundingClientRect();
    const px = ponteiro.x - box.left, py = ponteiro.y - box.top;
    return py > box.height - 56 * S && py < box.height + 8 && Math.abs(px - x) < 80 * S ? { x: px, y: py, chao: box.height } : null;
  }

  // One round of shadow boxing: step in (now and then a step back), a combo, a beat in guard.
  // With the visitor's guava close by, he squares up to it instead: steps in to reach, then swings.
  function plan() {
    bounds();
    const r0 = rival();
    if (r0) {
      face = r0.x >= x ? 1 : -1;
      const gap = Math.abs(r0.x - x) / S, q = [];
      if (gap > 30) q.push({ anim: 'walk_guard', dist: Math.min(gap - 26, 50) });
      for (let n = 1 + Math.floor(Math.random() * 2); n > 0; n--) q.push({ anim: pick(STRIKES) });
      q.push({ anim: 'guard' });
      return q;
    }
    const ahead = face > 0 ? hi - x : x - lo;
    const behind = face > 0 ? x - lo : hi - x;
    if (ahead < 24 * S && behind > ahead) face = -face; // reached the edge: turn and go the other way
    const q = [];
    const r = Math.random();
    if (r < 0.8) q.push({ anim: 'walk_guard', dist: rand(30, 90) });
    else if (r < 0.92) q.push({ anim: 'walk_guard_back', dist: rand(6, 14) });
    for (let n = 1 + Math.floor(Math.random() * 3); n > 0; n--) q.push({ anim: pick(STRIKES) });
    q.push({ anim: 'guard' });
    return q;
  }

  function next() {
    if (ko) { act = { anim: 'hit_head', hold: true }; frame = ANIM.hit_head.t.length - 1; clock = 0; return; } // down, until he gets up
    if (!queue.length) queue = plan();
    act = queue.shift();
    act.loops ??= 1;
    frame = 0; clock = 0;
  }

  function draw() {
    juca.style.backgroundPosition = `${-frame * W * S}px ${-ANIM[act.anim].row * H * S}px`;
    juca.style.transform = `translateX(${x - BODY * S}px) scaleX(${face})`;
    barra.style.transform = `translateX(${Math.round(x)}px)`;
  }

  function tick(now) {
    const dt = Math.min(100, now - last); // a hidden tab pauses rAF; don't jump when it returns
    last = now;
    if (act.dist !== undefined) {
      const step = SPEED[act.anim] * dt / 1000;
      x += (act.anim === 'walk_guard' ? face : -face) * step * S;
      act.dist -= step;
      if (x < lo || x > hi) { clampX(); act.dist = 0; }
      if (act.dist <= 0) next();
    }
    clock += dt;
    let a = ANIM[act.anim];
    // A swing that meets the visitor's guava at its striking frame makes it flinch.
    if (STRIKES.includes(act.anim) && !act.tocou && frame >= Math.floor(a.t.length * .45)) {
      act.tocou = true;
      const r1 = rival();
      if (r1 && (r1.x - x) * face > 0 && Math.abs(r1.x - x) < 34 * S && r1.y > r1.chao - 34 * S) apanha();
    }
    while (!act.hold && clock >= a.t[frame] * 10) {
      clock -= a.t[frame] * 10;
      frame += 1;
      if (frame < a.t.length) continue;
      frame = 0;
      if (act.dist !== undefined) continue;  // a stride loops until the distance is walked
      if (--act.loops > 0) continue;
      next();
      a = ANIM[act.anim];
    }
    draw();
    requestAnimationFrame(tick);
  }

  // ---- The fight
  const koEl = document.querySelector('.ko');
  const motion = !matchMedia('(prefers-reduced-motion: reduce)').matches;
  let mira = null;
  function mostraVida() {
    barra.style.setProperty('--vida', vida / 10);
    barra.classList.toggle('ferido', vida < 10);
    barra.classList.toggle('baixa', vida > 0 && vida <= 3);
  }
  function faisca(cx, cy, defesa) {
    const f = document.createElement('i');
    f.className = 'faisca' + (defesa ? ' defesa' : '');
    f.style.left = `${cx}px`; f.style.top = `${cy}px`;
    f.addEventListener('animationend', () => f.remove());
    document.body.append(f);
  }
  function apanha() { // Juca's swing lands on the visitor's guava
    if (!mira) return;
    mira.classList.add('dor');
    faisca(ponteiro.x + 10, ponteiro.y + 10, true);
    Som.toca('golpe', { x: ponteiro.x, rate: 1.3, vol: .7 });
    setTimeout(() => mira.classList.remove('dor'), 320);
  }
  function golpe(e) { // the visitor clicks: did it land on Juca?
    if (ko || !act || document.documentElement.classList.contains('em-mundo')) return; // he is out of sight inside a world
    const box = arena.getBoundingClientRect();
    const px = e.clientX - box.left, py = e.clientY - box.top, topo = box.height - 31 * S;
    if (Math.abs(px - x) > 12 * S || py < topo || py > box.height) return;
    face = px >= x ? 1 : -1; // he turns to whoever hit him
    queue = []; frame = 0; clock = 0;
    if (Math.random() < .22) { act = { anim: 'block_hit', loops: 1 }; faisca(e.clientX, e.clientY, true); Som.toca('golpe', { x: e.clientX, rate: 1.5, vol: .8 }); return; }
    const alto = (py - topo) / (31 * S);
    act = { anim: alto < .3 ? 'hit_head' : alto > .7 ? 'hit_legs' : 'hit_body', loops: 1 };
    x -= face * 4 * S; clampX(); // knocked back a step
    faisca(e.clientX, e.clientY, false);
    vida -= 1; mostraVida();
    Som.toca('golpe', { x: e.clientX, rate: vida ? 1 : .6, vol: vida ? 1 : 1.6 });
    if (vida > 0) return;
    ko = true;
    koEl.classList.add('on'); juca.classList.add('caido');
    Ceu.corre(24, 1500); // the sun goes down with him
    setTimeout(() => { // back up, life refilled
      ko = false; vida = 10; mostraVida();
      koEl.classList.remove('on'); juca.classList.remove('caido');
      Ceu.corre(8.5, 2600); // a new round, a new day
      next();
    }, 2400);
  }

  // The guava cursor: only where there is a mouse or a pen to steer it.
  if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
    mira = document.createElement('i');
    mira.className = 'mira';
    mira.setAttribute('aria-hidden', 'true');
    document.body.append(mira);
    document.documentElement.classList.add('com-mira');
    addEventListener('pointermove', (e) => {
      ponteiro.x = e.clientX; ponteiro.y = e.clientY; ponteiro.dentro = true;
      mira.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`;
      mira.classList.add('on');
    });
    document.documentElement.addEventListener('pointerleave', () => { ponteiro.dentro = false; mira.classList.remove('on'); });
    addEventListener('pointerdown', () => { mira.classList.add('atk'); setTimeout(() => mira.classList.remove('atk'), 150); });
  }
  if (motion) addEventListener('pointerdown', (e) => { if (e.button === 0) golpe(e); });

  x = arena.clientWidth / 2; // he starts mid-screen
  bounds();
  addEventListener('resize', bounds);
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
    act = { anim: 'guard' }; // stands in guard, still
    draw();
    return;
  }
  next();
  draw(); // place him before the first frame, so he never flashes at the left edge
  last = performance.now();
  requestAnimationFrame(tick);
})();
