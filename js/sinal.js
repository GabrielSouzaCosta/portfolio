/* ??? : the unknown world (index.html #misterio). Its planet or its button plays the music its game plays in a fight
   (assets/audio/luta.mp3: the first 24 bars of the fight's track). While it plays, the storm veil lifts (ceu.js eases
   __sinal.alvo into the shader's uSinal) and a clue comes up in an RPG text box every four bars. Leaving the world
   fades the music out; the veil keeps what it has lifted. som.js hushes its night bed while __sinal.tocando. */
(() => {
  'use strict';
  const sec = document.querySelector('#misterio');
  if (!sec) return;
  const caixa = sec.querySelector('.sn-caixa'), fala = sec.querySelector('.sn-fala');
  const btn = sec.querySelector('.m-act [data-sinal]');
  const idx = [...document.querySelectorAll('.gl-slide')].indexOf(sec);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const QUATRO = 16 * 60 / 121, DUR = 6 * QUATRO;   // four bars at the track's 121 BPM; the cut is 24 bars
  const PISTAS = [
    'Um rio escuro encontra um rio dourado. Correm lado a lado, sem se misturar.',
    'Na margem dorme uma árvore tão grande que tem andares por dentro.',
    'Entre as raízes ficou uma luz acesa. E um saco de pancada, ainda balançando.',
    'Seis vão morar ali. Ninguém novo chega, ninguém vai embora.',
    'Cabe na palma da mão, e um polegar dá conta.',
    'Esta música? É a que toca quando eles lutam.',
  ];
  const FIM = 'O resto ainda é segredo.';
  const state = window.__sinal = { alvo: 0, tocando: false };
  let audio = null, ouvindo = false, t0 = 0, linha = -1, raf = 0, digita = 0, fade = 0;

  function diz(txt) {
    clearInterval(digita);
    caixa.classList.remove('pronta');
    if (reduced) { fala.textContent = txt; caixa.classList.add('pronta'); return; }
    let n = 0;
    fala.textContent = '';
    digita = setInterval(() => {
      fala.textContent = txt.slice(0, ++n);
      if (n >= txt.length) { clearInterval(digita); caixa.classList.add('pronta'); }
    }, 26);
    caixa.dataset.txt = txt;
  }
  // A click on the box finishes the line, as in any RPG.
  caixa.addEventListener('click', () => { if (caixa.dataset.txt && !caixa.classList.contains('pronta')) { clearInterval(digita); fala.textContent = caixa.dataset.txt; caixa.classList.add('pronta'); } });

  const agora = () => (ouvindo ? audio.currentTime : (performance.now() - t0) / 1000);
  function tick() {
    raf = requestAnimationFrame(tick);
    const t = agora();
    state.alvo = Math.max(state.alvo, Math.min(1, Math.sqrt(t / DUR) * 1.05));   // opens fast, then slowly
    const l = Math.min(PISTAS.length - 1, Math.floor(t / QUATRO));
    if (l !== linha) { linha = l; diz(PISTAS[l]); }
    if (t >= DUR) termina();
  }
  function toca() {
    if (state.tocando) { para(); return; }
    audio ??= new Audio('assets/audio/luta.mp3');
    clearInterval(fade);
    audio.volume = .6;
    audio.currentTime = 0;
    ouvindo = false;
    t0 = performance.now();
    // Without sound (blocked, or a failed load) the clues still keep the music's time.
    audio.play().then(() => { ouvindo = true; }, () => {});
    state.tocando = true;
    linha = -1;
    caixa.hidden = false;
    sec.classList.add('ouvindo');
    btn.textContent = '■ Parar o sinal';
    cancelAnimationFrame(raf);
    tick();
  }
  function cala() {
    cancelAnimationFrame(raf);
    state.tocando = false;
    sec.classList.remove('ouvindo');
    if (!audio || audio.paused) return;
    clearInterval(fade);
    fade = setInterval(() => {
      audio.volume = Math.max(0, audio.volume - .06);
      if (audio.volume <= 0) { clearInterval(fade); audio.pause(); }
    }, 40);
  }
  function para() { cala(); btn.textContent = '▶ Ouvir o sinal'; }
  function termina() {
    cala();
    state.alvo = 1;
    diz(FIM);
    btn.textContent = '▶ Ouvir de novo';
  }
  sec.addEventListener('click', (e) => { if (e.target.closest('[data-sinal]')) toca(); });

  // The music belongs to this world: it fades out once the visitor moves to another one or out of the night.
  setInterval(() => {
    if (!state.tocando) return;
    const ceu = window.__ceu;
    const aqui = (window.__estudio?.index ?? idx) === idx && (!ceu || ceu.n == null || (ceu.n > .75 && !ceu.morning));
    if (!aqui || document.hidden) para();
  }, 200);
})();
