// Builds assets/audio/sons.mp3 out of the sound pack: node scripts/sons.mjs <the pack's folder>. Needs ffmpeg.
// js/som.js says which sounds, and in what order. The pack's license does not let its files be passed on, and this
// repository is public: only this mix goes into it, never the WAVs.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url)), destino = path.join(root, 'assets/audio/sons.mp3'), HZ = 44100;
const pasta = process.argv[2];
assert(pasta, 'Usage: node scripts/sons.mjs <the pack\'s folder>');
const fonte = readFileSync(path.join(root, 'js/som.js'), 'utf8');
const slot = +fonte.match(/const SLOT = ([\d.]+);/)[1] * HZ;
const sons = [...fonte.matchAll(/^ {4}(\w+): \['(\w+)'/gm)].map(([, nome, arquivo]) => ({ nome, arquivo }));
assert(sons.length, 'No sounds found in js/som.js.');
const pacote = readdirSync(pasta, { recursive: true });

const ffmpeg = (args, input) => execFileSync('ffmpeg', ['-v', 'error', '-y', ...args], { input, maxBuffer: 1 << 28 });
function amostras(arquivo) {
  const b = ffmpeg(['-i', arquivo, '-ac', '1', '-ar', String(HZ), '-f', 'f32le', '-']);
  return new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length));
}
const pico = (s) => s.reduce((m, v) => Math.max(m, Math.abs(v)), 0);

// Each one starts at once, is as loud as the others (over its loudest tenth of a second) and ends inside its slot.
const mix = new Float32Array(sons.length * slot), JANELA = HZ / 10, FIM = HZ / 20;
sons.forEach(({ nome, arquivo }, i) => {
  const achados = pacote.filter((p) => path.basename(p) === `${arquivo}.wav`);
  assert.equal(achados.length, 1, `${nome}: ${arquivo}.wav found ${achados.length} times in the pack.`);
  let s = amostras(path.join(pasta, achados[0]));
  const alto = pico(s);
  s = s.subarray(s.findIndex((v) => Math.abs(v) > alto * .005), undefined).slice(0, slot - 2 * FIM);
  let soma = 0, maior = 0;
  s.forEach((v, k) => { soma += v * v - (k >= JANELA ? s[k - JANELA] ** 2 : 0); maior = Math.max(maior, soma); });
  const ganho = Math.min(.16 / Math.sqrt(maior / JANELA), .9 / alto);
  s.forEach((v, k) => { mix[i * slot + k] = v * ganho * Math.min(1, (s.length - k) / FIM); });
});

mkdirSync(path.dirname(destino), { recursive: true });
ffmpeg(['-f', 'f32le', '-ar', String(HZ), '-ac', '1', '-i', '-', '-c:a', 'libmp3lame', '-q:a', '4', '-metadata', 'copyright=Modern UI SFX, Andrea Baroni / Cyberleaf Studio', destino], Buffer.from(mix.buffer));

// Read back as the page will: every sound in its own slot, starting on time, with silence before the next.
const lido = amostras(destino);
assert(Math.abs(lido.length - mix.length) < HZ / 20, `The file is ${lido.length / HZ} s long, not ${mix.length / HZ}.`);
sons.forEach(({ nome }, i) => {
  const s = lido.subarray(i * slot, (i + 1) * slot);
  assert(pico(s.subarray(0, slot / 2)) > .1, `${nome}: too quiet.`);
  assert(s.findIndex((v) => Math.abs(v) > .002) < HZ * .06, `${nome}: starts late.`);
  assert(pico(s.subarray(slot - FIM)) < .01, `${nome}: runs into the next sound.`);
});
console.log(`${sons.length} sounds, ${lido.length / HZ} s, ${(statSync(destino).size / 1024).toFixed(0)} KiB: ${path.relative(root, destino)}`);
