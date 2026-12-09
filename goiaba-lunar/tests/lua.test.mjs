import { test } from 'node:test';
import assert from 'node:assert/strict';
import { moonAge, litFraction, phaseIndex, firstNight, SYNODIC } from '../js/lua.js';

const at = (iso) => Date.parse(iso);

test('known December 2026 phases (new moon on the 9th, full on the 24th)', () => {
  assert.equal(phaseIndex(moonAge(at('2026-12-09T12:00:00Z'))), 0);
  assert.equal(phaseIndex(moonAge(at('2026-12-24T03:00:00Z'))), 4);
  assert.ok(litFraction(moonAge(at('2026-12-24T03:00:00Z'))) > .98);
  assert.ok(litFraction(moonAge(at('2026-12-09T12:00:00Z'))) < .02);
});

test('age stays inside one synodic month, also before the reference date', () => {
  for (const iso of ['1999-03-01T00:00:00Z', '2026-12-09T00:00:00Z', '2040-07-15T00:00:00Z']) {
    const age = moonAge(at(iso));
    assert.ok(age >= 0 && age < SYNODIC, `${iso} → ${age}`);
  }
});

test('the page opens on tonight unless the moon is too thin, then on the next crescent', () => {
  assert.equal(firstNight(at('2026-12-17T21:00:00Z')), 0);   // first quarter: visible tonight
  const d = firstNight(at('2026-12-09T21:00:00Z'));          // new moon
  assert.ok(d > 0 && d <= 6, `jumped ${d} days`);
  assert.ok(litFraction(moonAge(at('2026-12-09T21:00:00Z') + d * 864e5)) >= .15);
});
