import { test } from 'node:test';
import assert from 'node:assert/strict';
import { estacao, funde, pigmentos, rampa, ceu, luz } from '../js/rota.js';

const secs = [{ top: 0, h: 900 }, { top: 900, h: 900 }, { top: 1800, h: 1500 }, { top: 3300, h: 900 }];

test('stations: whole numbers when one fills the screen, held while a tall one scrolls by', () => {
  assert.equal(estacao(-50, 900, secs), 0);
  assert.equal(estacao(450, 900, secs), .5);
  assert.equal(estacao(900, 900, secs), 1);
  for (const y of [1800, 2100, 2400]) assert.equal(estacao(y, 900, secs), 2);
  assert.equal(estacao(2850, 900, secs), 2.5);
  assert.equal(estacao(9999, 900, secs), 3);
});

test('stations: never goes back as the page goes down, even with sections shorter than the screen', () => {
  const curtas = [{ top: 0, h: 500 }, { top: 500, h: 500 }, { top: 1000, h: 500 }];
  for (const s of [secs, curtas]) for (let y = 0, antes = 0; y < 4200; y += 7) { const u = estacao(y, 900, s); assert.ok(u >= antes && Number.isFinite(u), `${y}: ${antes} → ${u}`); antes = u; }
});

test('a flight starts and ends exactly on its poses, whichever is bigger', () => {
  const a = { x: 10, y: 20, r: 4 }, b = { x: 700, y: 300, r: 500 };
  for (const [p, q] of [[a, b], [b, a], [a, { ...b, r: 4 }]]) for (const k of [0, 1]) {
    const f = funde(p, q, k), alvo = k ? q : p;
    for (const c of ['x', 'y', 'r']) assert.ok(Math.abs(f[c] - alvo[c]) < 1e-6, `${c} at ${k}`);
  }
});

test('a painting gives five pigments, and skies cream words read on', () => {
  const px = [[200, 30, 30], [20, 40, 160], [240, 220, 180], [30, 120, 60], [10, 10, 12]].flatMap((c) => Array.from({ length: 20 }, () => [...c, 255]).flat());
  const p = pigmentos(px);
  assert.equal(p.length, 5);
  assert.ok(p.every((c, i) => !i || luz(c) >= luz(p[i - 1])));
  const creme = luz([248, 239, 226]);
  for (const c of [...p, [255, 255, 255]]) {
    assert.ok(rampa(c).every((s) => s.length === 3 && s.every((v) => v >= 0 && v <= 255)));
    for (const s of ceu(c).slice(0, 5)) assert.ok((creme + .05) / (luz(s) + .05) >= 7);
  }
});
