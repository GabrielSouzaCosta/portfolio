// The page's sound: short effects, off until the visitor turns them on, and remembered from then on. Only what somebody does
// is heard; hovering, the orbit and Juca training by himself stay silent.
// All but the club's blow (pof) live in one file, a sound every SLOT seconds in the order of this table. After changing the table, or SLOT, build
// the file again with scripts/sons.mjs, which reads both from here.
// window.Som = { toca(name, { x: where in the viewport, rate, vol, em: seconds from now }), tecla(), pof(), cala() }.
(() => {
  'use strict';
  const SLOT = 2;
  const SONS = { // name: [file in the pack, volume, how far its pitch wanders]
    toque: ['button_press_snappy_02', .62, .03],
    liga: ['enable_01a', .6],
    anoitece: ['disable_04', .55],
    amanhece: ['enable_04b', .55],
    golpe: ['button_press_generic_06', .09, .1],
    batida: ['button_press_tap_03', .8, .1],
    clava: ['transition_swoosh_01b', .55],
    subida: ['fill_up', .45],
    mergulho: ['transition_swoosh_01a', .7],
    bolha: ['popup_02', .45],
    tecla0: ['computer_keyboard_key_02', .3, .06],
    tecla1: ['computer_keyboard_key_04', .3, .06],
    tecla2: ['computer_keyboard_key_05', .3, .06],
    mensagem: ['notification_playful_02b', .4],
    certo: ['success_generic_04a', .5],
    pagina: ['transition_soft_05b', .35, .05],
    nao: ['error_generic_05', .5],
    sino: ['notification_generic_06', .5],
    envio: ['success_playful_04', .6],
  };
  const nomes = Object.keys(SONS), botao = document.querySelector('.som'), icone = botao.querySelector('use');
  let ligado = false, ctx, saida, carga, banco, ultimo = 0;
  try { ligado = localStorage.getItem('som') === 'on'; } catch { /* storage is blocked: off */ }

  const carrega = () => (carga ??= fetch('assets/audio/sons.mp3').then((r) => r.arrayBuffer())
    .then((b) => new OfflineAudioContext(1, 1, 44100).decodeAudioData(b)) // unlike an AudioContext, it needs no click first
    .then((b) => { banco = b; }).catch((e) => { console.error('[som]', e); carga = null; }));
  function acorda() { // browsers only allow it from a click or a key
    ctx ??= new AudioContext();
    return Promise.all([ctx.resume(), carrega()]);
  }

  function pode() {
    if (!ligado || !banco || ctx?.state !== 'running' || document.hidden) return false; // never late: a sound that misses its moment is dropped
    ultimo = performance.now();
    if (!saida) { saida = ctx.createGain(); saida.connect(ctx.destination); }
    return true;
  }
  function toca(nome, { x = innerWidth / 2, rate = 1, vol = 1, em = 0 } = {}) {
    if (!pode()) return;
    const [, volume, solto = 0] = SONS[nome], fonte = ctx.createBufferSource(), ganho = ctx.createGain(), lado = ctx.createStereoPanner();
    fonte.buffer = banco;
    fonte.playbackRate.value = rate * (1 + (Math.random() * 2 - 1) * solto);
    ganho.gain.value = volume * vol;
    lado.pan.value = (x / innerWidth * 2 - 1) * .6;
    fonte.connect(ganho).connect(lado).connect(saida);
    fonte.start(ctx.currentTime + em, nomes.indexOf(nome) * SLOT, SLOT);
  }
  let qual = 0, batida = 0;
  function tecla() { // somebody typing: never the same key twice running, nor as hard; a key held down does not rattle
    const agora = performance.now();
    if (agora - batida < 60) return;
    batida = agora;
    qual = (qual + 1 + Math.floor(Math.random() * 2)) % 3;
    toca(`tecla${qual}`, { rate: .92, vol: .65 + Math.random() * .35 });
  }
  // The cyclops' club on a head, as in the old portfolio (arquivo/persona/js/som.js): a hollow bonk over a thump, then
  // stars. The pack has no blows, only the soft tap that starts this one.
  function pof() {
    if (!pode()) return;
    toca('batida', { rate: .8 });
    for (const [tipo, de, ate, em, dura, vol] of [
      ['sine', 640, 170, 0, .22, .26], ['triangle', 1280, 340, 0, .16, .05], ['sine', 120, 43, 0, .3, .4],
      ['triangle', 1760, 1760, .18, .25, .03], ['triangle', 2093, 2093, .31, .25, .03], ['triangle', 2349, 2349, .44, .25, .03],
    ]) {
      const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + em, fim = t + dura;
      o.type = tipo;
      o.frequency.setValueAtTime(de, t); o.frequency.exponentialRampToValueAtTime(ate, fim);
      g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .003); g.gain.exponentialRampToValueAtTime(.0001, fim);
      o.connect(g).connect(saida);
      o.start(t); o.stop(fim);
    }
  }
  function cala() { // everything playing or still to come, faded fast enough not to click
    saida?.gain.setTargetAtTime(0, ctx.currentTime, .015);
    saida = null;
  }
  window.Som = { toca, tecla, pof, cala };

  function mostra() {
    botao.setAttribute('aria-pressed', String(ligado));
    icone.setAttribute('href', ligado ? '#i-som' : '#i-mudo');
  }
  botao.addEventListener('click', async () => {
    ligado = !ligado;
    mostra();
    try { localStorage.setItem('som', ligado ? 'on' : 'off'); } catch { /* storage is blocked: it lasts for this visit */ }
    if (!ligado) { cala(); return; }
    await acorda();
    toca('liga');
  });
  mostra();
  if (ligado) carrega(); // so that already their first click is heard
  for (const ev of ['pointerdown', 'click', 'keydown']) addEventListener(ev, () => { if (ligado && !(banco && ctx?.state === 'running')) acorda(); }, true);
  // Every button and link answers with a tap, unless what it did has already made a sound.
  document.addEventListener('click', (e) => { if (ultimo < e.timeStamp && e.target.closest('a, button:not(.som)')) toca('toque', { x: e.clientX || undefined }); }); // from the keyboard, clientX is 0
})();
