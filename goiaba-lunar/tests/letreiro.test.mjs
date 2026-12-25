import test from 'node:test';
import assert from 'node:assert/strict';
import { NOME, LARGURA, molda, pinta } from '../js/letreiro.js';

test('the drawn name spells Goiaba Lunar', () => {
  const linha = (n) => NOME.filter(([l, i]) => i === n && l !== '.').map(([l]) => l).join('');
  assert.equal(`${linha(0)} ${linha(1)}`, 'Goiaba Lunar');
});
test('every letter stays mostly cream, wherever the light is', () => {
  const k = 160 / LARGURA; // a phone
  for (const [l] of NOME) {
    const m = molda(l, k), px = new Uint32Array(m.W * m.H), corpo = m.forma.filter((e) => e === 1).length;
    for (let i = 0; i < 12; i++) {
      const x = -Math.sin(i / 6 * Math.PI), n = Math.hypot(x, .55);
      pinta(m, [x / n, -.55 / n], k * (13 + 6 * (1 + Math.cos(i / 6 * Math.PI)) / 2), px);
      const creme = px.filter((c) => c === 0xffe2eff8).length / corpo;
      assert.ok(creme > (l === '.' ? .4 : .5), `${l}, night ${i}: ${creme.toFixed(2)}`);
    }
  }
});
