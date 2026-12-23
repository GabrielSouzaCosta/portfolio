/* ??? : the world without a name (#misterio), from the portfolio's archive (../arquivo/persona/js/sinal.js). Its button plays
   the music its game plays in a fight (assets/audio/luta.mp3, loaded only then). While it plays, the storm lifts
   (universo.js hears 'mundo') and a clue comes up every four bars. Leaving the world stops the music; the storm keeps
   what it has lifted. */
const sec = document.querySelector('#misterio');
const T = (pt, en) => (document.documentElement.lang === 'en' ? en : pt);
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const QUATRO = 16 * 60 / 121, DUR = 6 * QUATRO; // four bars at the track's 121 BPM; the cut is 24 bars
const PISTAS = T([
  'Um rio escuro encontra um rio dourado. Correm lado a lado, sem se misturar.',
  'Na margem dorme uma árvore tão grande que tem andares por dentro.',
  'Entre as raízes ficou uma luz acesa. E um saco de pancada, ainda balançando.',
  'Seis vão morar ali. Ninguém novo chega, ninguém vai embora.',
  'Cabe na palma da mão, e um polegar dá conta.',
  'Esta música? É a que toca quando eles lutam.',
], [
  'A dark river meets a golden one. They run side by side and never mix.',
  'On the bank sleeps a tree so big it has floors inside.',
  'Between the roots somebody left a light on. And a punching bag, still swinging.',
  'Six will live there. Nobody new arrives, nobody leaves.',
  'It fits in the palm of a hand, and one thumb is enough.',
  'This music? It is what plays when they fight.',
]);
const FIM = T('O resto ainda é segredo.', 'The rest is still a secret.');

if (sec) {
  const caixa = sec.querySelector('.sn-caixa'), fala = caixa.querySelector('p:last-of-type'), btn = sec.querySelector('[data-sinal]');
  let audio, tocando = false, ouvindo = false, t0 = 0, linha = -1, raf = 0, digita = 0, fade = 0;

  function diz(txt) {
    clearInterval(digita);
    if (reduced) { fala.textContent = txt; return; }
    let n = 0;
    digita = setInterval(() => { fala.textContent = txt.slice(0, ++n); if (n >= txt.length) clearInterval(digita); }, 26);
  }
  const rotulo = (txt) => { btn.lastChild.textContent = txt; };
  const levanta = (sinal) => document.dispatchEvent(new CustomEvent('mundo', { detail: { mundo: 'misterio', sinal } }));
  function cala() {
    cancelAnimationFrame(raf);
    tocando = false;
    btn.setAttribute('aria-pressed', 'false');
    clearInterval(fade);
    if (!audio.paused) fade = setInterval(() => {
      audio.volume = Math.max(0, audio.volume - .06);
      if (!audio.volume) { clearInterval(fade); audio.pause(); }
    }, 40);
  }
  function tick() {
    raf = requestAnimationFrame(tick);
    const t = ouvindo ? audio.currentTime : (performance.now() - t0) / 1000;
    levanta(Math.min(1, Math.sqrt(t / DUR) * 1.05)); // opens fast, then slowly
    const l = Math.min(PISTAS.length - 1, Math.floor(t / QUATRO));
    if (l !== linha) { linha = l; diz(PISTAS[l]); }
    if (t < DUR && !audio.ended) return;
    cala(); levanta(1); diz(FIM); rotulo(T('Ouvir de novo', 'Listen again'));
  }
  btn.addEventListener('click', () => {
    if (tocando) { cala(); rotulo(T('Ouvir o sinal', 'Listen to the signal')); return; }
    audio ??= new Audio('/assets/audio/luta.mp3');
    clearInterval(fade);
    audio.volume = .6; audio.currentTime = 0;
    ouvindo = false; t0 = performance.now(); linha = -1; tocando = true;
    audio.play().then(() => { ouvindo = true; }, () => {}); // blocked or not loaded, the clues still keep the music's time
    caixa.hidden = false;
    btn.setAttribute('aria-pressed', 'true');
    rotulo(T('Parar o sinal', 'Stop the signal'));
    tick();
  });
  const sai = () => { if (tocando) btn.click(); };
  new IntersectionObserver((es) => { if (!es[0].isIntersecting) sai(); }, { threshold: .25 }).observe(sec);
  document.addEventListener('visibilitychange', () => { if (document.hidden) sai(); });
}
