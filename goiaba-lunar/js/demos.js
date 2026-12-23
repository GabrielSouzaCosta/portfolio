/* Goiaba Lunar's worlds, working: a small, faithful piece of each product, made from its own repo, in the page's language.
   They come from the portfolio (../js/demos.js); here each one lives on its planet, and the planet answers it
   (universo.js hears the 'mundo' events sent below).
   - Cindra: Ember's conversation as the app draws it: the sentence, her reply, the slips, "Guardar tudo" and the receipts.
     The keepers walk on the planet; each one opens its corner of the app (the app's real screens).
   - Mangue: "Os Sinos de Emberwick", the story on Mangue's landing, playable; its map is drawn over the planet.
   - CommissionMatch: the sentence that starts every search, and the example maker. The paintings orbit the planet.
   Each demo starts by itself the first time its world fills the screen. */
const EN = document.documentElement.lang === 'en';
const T = (pt, en) => (EN ? en : pt);
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const wait = (ms) => new Promise((r) => setTimeout(r, reduced ? 0 : ms));
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const botao = (cls, txt, data) => { const b = el('button', cls, txt); b.type = 'button'; if (data) Object.assign(b.dataset, data); return b; };
const responde = (mundo, detail = {}) => document.dispatchEvent(new CustomEvent('mundo', { detail: { mundo, ...detail } }));
const M = '/assets/mundos';

// Our own markup, never visitor input.
function monta(root, html) { root.innerHTML = html; }
// Runs once, the first time most of the element is on screen.
function aoChegar(alvo, comeca) {
  new IntersectionObserver((es, io) => { if (es.some((e) => e.isIntersecting)) { io.disconnect(); comeca(); } }, { threshold: .55 }).observe(alvo);
}

/* ---- Each phone or page is drawn at a fixed size (data-w × data-h, or data-hn where the room is short) and scaled to it. */
for (const d of document.querySelectorAll('.demo-k')) {
  const area = d.closest('.demo-area'), box = d.parentElement;
  new ResizeObserver(() => {
    const aw = area.clientWidth, ah = area.clientHeight, w = +d.dataset.w;
    if (!aw || !ah) return;
    const curto = ah / +d.dataset.h < .74 * Math.min(1, aw / w), h = +(curto ? d.dataset.hn : d.dataset.h), k = Math.min(aw / w, ah / h, 1);
    d.classList.toggle('curto', curto);
    d.style.width = w + 'px'; d.style.height = h + 'px';
    d.style.transform = `scale(${k.toFixed(4)})`;
    box.style.width = (w * k).toFixed(1) + 'px'; box.style.height = (h * k).toFixed(1) + 'px';
  }).observe(area);
}

/* ================= Cindra ================= */
(() => {
  const root = document.querySelector('[data-demo="cindra"]');
  if (!root) return;
  const TELAS = {
    tasks: T('Tarefas e hábitos, com o Pip.', 'Tasks and habits, with Pip.'), finance: T('Finanças, com a Fern: quanto ainda dá para gastar no mês.', 'Finance, with Fern: what she would like to know about this month.'),
    objectives: T('Objetivos, com o Bramble: um ovo que choca conforme a meta avança.', 'Goals, with Bramble: an egg that hatches as the goal moves on.'), shopping: T('Compras, com o Kernel: a lista por corredor.', 'Shopping, with Kernel: the list, aisle by aisle.'),
    skills: T('Habilidades e hobbies, com o Mote: cada uma é uma constelação.', 'Skills and hobbies, with Mote: each one is a constellation.'), projects: T('Projetos, com o Loom: o próximo passo de cada um.', 'Projects, with Loom: the next step of each one.'),
    space: T('Meu espaço, com o Wisp: links, receitas e ideias guardadas.', 'My space, with Wisp: links, recipes and ideas you kept.'),
  };
  const foto = (n) => `${M}/cindra/${EN ? 'en/' : ''}${n}.webp`;
  const ember = `<img src="${M}/cindra/ember.webp" alt="" width="96" height="96">`, icone = (d) => `<span class="ce-ico"><svg viewBox="0 0 256 256" aria-hidden="true"><path d="${d}"/></svg></span>`;
  const VOLTAR = T('Voltar', 'Back'), CAMPO = T('Escreva qualquer coisa…', 'Say anything…'), QUIETO = T('um pouco de companhia', 'a little company');
  // Ember's screen is the app's own (cindra apps/mobile src/components/ember: EmberScreen, EmberChatTurn, EmberSlipTable, EmberComposer).
  monta(root, `<div class="cin-fone"><div class="cin-tela">
    <img class="cin-home" src="${foto('home')}" alt="${T('O Cindra aberto no celular: bom dia da Ember, a agenda de hoje, hábitos e tarefas.', 'Cindra on a phone: good morning from Ember, today’s plans, habits and tasks.')}" width="391" height="844">
    <button class="cin-barra" type="button" data-falar aria-label="${T('Falar com a Ember', 'Talk to Ember')}"></button>
    <section class="ce" aria-label="${T('Conversa com a Ember', 'A conversation with Ember')}">
      <p class="ce-hora">9:41<i></i></p>
      <div class="ce-top"><button class="ce-ico" type="button" data-voltar aria-label="${VOLTAR}"><svg viewBox="0 0 256 256" aria-hidden="true"><path d="M224 128H32M104 56 32 128l72 72"/></svg></button><span class="ce-av">${ember}</span><p class="ce-id"><b>Ember</b><span class="ce-status">${QUIETO}</span></p>${icone('M128 24l22 74 74 30-74 30-22 74-22-74-74-30 74-30z')}${icone('M128 32a96 96 0 0 0-83 144l-13 48 48-13A96 96 0 1 0 128 32z')}${icone('M40 80h88M176 80h40M40 176h40M128 176h88M152 56v48M104 152v48')}</div>
      <div class="ce-lista" aria-live="polite"><div class="ce-lar"><i></i><i></i><i></i><i></i><i></i><i></i><i></i>${ember}<b></b></div><div class="ce-diz"><span class="ce-tab">Ember</span><p>${T('Oi, Sam. O que está passando pela sua cabeça?', 'Hi, Sam. What’s on your mind?')}</p></div></div>
      <button class="ce-compor" type="button" data-falar aria-label="${T('Contar algo para a Ember', 'Tell Ember something')}"><span class="ce-texto">${CAMPO}</span><span class="ce-mic"><svg viewBox="0 0 256 256" aria-hidden="true"><path d="M128 24a32 32 0 0 1 32 32v64a32 32 0 0 1-64 0V56a32 32 0 0 1 32-32zM64 120a64 64 0 0 0 128 0M128 184v40"/></svg><svg viewBox="0 0 256 256" aria-hidden="true"><path d="M128 216V40M56 112l72-72 72 72"/></svg></span></button>
    </section>
    <div class="cin-areas">${Object.entries(TELAS).map(([n, alt]) => `<img data-tela="${n}" src="${foto(n)}" alt="${alt}" width="391" height="844" loading="lazy" decoding="async">`).join('')}<button class="cin-voltar" type="button" aria-label="${VOLTAR}"></button></div>
  </div></div>`);

  // Each area's keeper and name, as in the app (living-home/areaCast.ts), and the real screen it opens here.
  const AREA = {
    agenda: ['Thistle', T('Agenda', 'Calendar'), 'home'], tasks: ['Pip', T('Tarefas e hábitos', 'Tasks & habits'), 'tasks'], finance: ['Fern', T('Finanças', 'Finance'), 'finance'],
    learning: ['Mote', T('Habilidades e hobbies', 'Skills & hobbies'), 'skills'], objectives: ['Bramble', T('Objetivos', 'Goals'), 'objectives'], shopping: ['Kernel', T('Compras', 'Shopping'), 'shopping'],
  };
  const fmt = (d, o) => new Intl.DateTimeFormat(T('pt-BR', 'en-US'), o).format(d).replace(/\./g, '').replace(/ de /g, ' ');
  const hoje = new Date(), quinta = new Date(hoje);
  quinta.setDate(hoje.getDate() + ((11 - hoje.getDay()) % 7 || 7));
  const QUI = fmt(quinta, { weekday: 'short', day: 'numeric', month: 'short' });
  const DIA5 = fmt(new Date(hoje.getFullYear(), hoje.getMonth() + (hoje.getDate() > 5 ? 1 : 0), 5), { day: 'numeric', month: 'short' });
  // The two sentences cindra.app plays by itself, and the slips the app lays out for them.
  const EX = [
    { frase: T('dentista quinta às 3, o aluguel vence dia 5, acabou o leite de aveia e os ovos, ligar pra mãe', 'dentist thursday at 3, rent is due on the 5th, out of oat milk and eggs, call mom'),
      resposta: T('Separei tudo em fichas. Confere antes de eu guardar?', 'I put it all on slips. Have a look before I save them?'),
      depois: T('Pronto, guardei. Quinta eu te lembro do dentista.', 'Done, all saved. I’ll remind you about the dentist on Thursday.'),
      fichas: [
        { area: 'shopping', itens: [T('Leite de aveia', 'Oat milk'), T('Ovos', 'Eggs')] },
        { area: 'agenda', titulo: T('Dentista', 'Dentist'), toks: [`${T('Data', 'Date')} · ${QUI}`, T('Horário · 15:00', 'Time · 3:00 PM')] },
        { area: 'finance', titulo: T('Aluguel', 'Rent'), toks: [`${T('Vencimento', 'Due')} · ${DIA5}`, T('Repetir · Todo mês', 'Repeat · Every month')] },
        { area: 'tasks', titulo: T('Ligar pra mãe', 'Call mom'), toks: [T('Prazo · hoje', 'Due · today')] },
      ] },
    { frase: T('pagar a conta de luz, academia terça e quinta, terminar o capítulo 4, juntar R$ 2.000 pra viagem', 'pay the power bill, gym on tuesday and thursday, finish chapter 4, save $2,000 for the trip'),
      resposta: T('Quatro coisas, cada uma no seu lugar. Posso guardar?', 'Four things, each in its place. Shall I save them?'),
      depois: T('Guardado. Terça tem academia, eu aviso.', 'Saved. Gym is on Tuesday, I’ll let you know.'),
      fichas: [
        { area: 'finance', titulo: T('Conta de luz', 'Power bill'), toks: [T('Prazo · este mês', 'Due · this month')] },
        { area: 'tasks', titulo: T('Academia', 'Gym'), toks: [T('Tipo · Hábito', 'Kind · Habit'), T('Dias · Ter, Qui', 'Days · Tue, Thu')] },
        { area: 'learning', titulo: T('Terminar o capítulo 4', 'Finish chapter 4'), toks: [T('Habilidade · Leitura', 'Skill · Reading')] },
        { area: 'objectives', titulo: T('Viagem', 'Trip'), toks: [T('Meta · 2.000,00', 'Goal · 2,000.00')] },
      ] },
  ];
  const $ = (s) => root.querySelector(s);
  const ce = $('.ce'), lista = $('.ce-lista'), compor = $('.ce-compor'), texto = $('.ce-texto'), status = $('.ce-status'), barra = $('.cin-barra');
  const areas = $('.cin-areas'), telas = [...areas.querySelectorAll('img')], elenco = [...document.querySelectorAll('.morador')];
  let n = 0, vez = 0;

  const diz = (s, vivo = false) => { status.textContent = s; status.classList.toggle('vivo', vivo); };
  const desce = () => lista.scrollTo({ top: lista.scrollHeight, behavior: reduced ? 'auto' : 'smooth' });
  // tela: an area's real screen, pushed over everything; 'home' (the calendar lives in the day card) closes it all; null goes back.
  function abrir(tela) {
    telas.forEach((im) => { if (im.dataset.tela === tela) im.loading = 'eager'; im.classList.toggle('on', im.dataset.tela === tela); });
    areas.classList.toggle('on', telas.some((im) => im.dataset.tela === tela));
    elenco.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.area === tela)));
    if (tela === 'home') { ++vez; ce.classList.remove('on'); para(); }
  }
  function para() { compor.classList.remove('digitando'); texto.textContent = CAMPO; diz(QUIETO); }
  function fala(txt) { const d = el('div', 'ce-diz'); d.append(el('span', 'ce-tab', 'Ember'), el('p', '', txt)); return d; }
  function ficha(f) {
    const [quem, nome, tela] = AREA[f.area], c = el('div', 'ce-ficha'), head = el('p', 'ce-quem'), toks = el('div', 'ce-toks');
    const tira = (oq) => { const x = botao('ce-x', '×'); x.setAttribute('aria-label', `${T('Remover', 'Remove')} ${oq}`); return x; };
    head.append(el('span', '', `${quem} · ${nome}`));
    c.dataset.area = f.area;
    if (f.itens) { // shopping comes as one card, each item its own token (EmberSlipTable groups them)
      for (const it of f.itens) { const t = el('span', 'ce-tok', it); t.dataset.item = it; t.append(tira(it)); toks.append(t); }
      c.append(head, toks);
    } else {
      head.append(tira(f.titulo));
      f.toks.forEach((t) => toks.append(el('span', 'ce-tok', t)));
      c.append(head, el('p', 'ce-titulo', f.titulo), toks, botao('ce-abrir', T('Abrir ficha', 'Open slip'), { area: tela }));
    }
    return c;
  }
  // What a turn would put away: each shopping item, each other slip.
  const pendentes = (turno) => [...turno.querySelectorAll('.ce-ficha')].flatMap((c) => {
    const tela = AREA[c.dataset.area][2], titulo = c.querySelector('.ce-titulo');
    return titulo ? [[titulo.textContent, tela]] : [...c.querySelectorAll('[data-item]')].map((t) => [t.dataset.item, tela]);
  });
  function conta(turno) {
    const g = turno.querySelector('.ce-guardar'), k = pendentes(turno).length;
    if (g) { g.textContent = `${T('Guardar tudo', 'Save all')} · ${k}`; g.hidden = !k; }
  }
  async function guardar(turno) {
    const box = turno.querySelector('.ce-fichas');
    if (!box || turno.dataset.feito) return;
    turno.dataset.feito = '1';
    const itens = pendentes(turno);
    turno.querySelector('.ce-guardar')?.remove();
    box.textContent = '';
    for (const [t, tela] of itens) {
      const r = el('div', 'ce-recibo');
      r.append(botao('', `${T('Guardado', 'Saved')} · ${t}`, { area: tela }), botao('ce-abrir', T('Desfazer', 'Undo'), { desfazer: '' }));
      box.append(r); desce();
      responde('cindra', { area: tela, guardou: true }); // the keeper takes it home, and a light comes on
      await wait(260);
    }
    if (itens.length) { await wait(500); turno.append(fala(turno.dataset.depois)); desce(); }
  }
  async function falar(auto = false) {
    const eu = ++vez, ex = EX[n++ % EX.length], fim = () => eu !== vez;
    abrir(null);
    if (!ce.classList.contains('on')) {
      barra.classList.add('toque'); await wait(180); barra.classList.remove('toque');
      ce.classList.add('on'); await wait(460);
    }
    if (fim()) return;
    compor.classList.add('digitando');
    for (let i = 1; i <= ex.frase.length; i += reduced ? ex.frase.length : 2) {
      if (fim()) return;
      const s = ex.frase.slice(0, i);
      texto.textContent = s.length > 30 ? '…' + s.slice(-29) : s; // the pill shows the end of what is said
      await wait(14 + Math.random() * 18);
    }
    await wait(320);
    if (fim()) return;
    compor.classList.remove('digitando'); texto.textContent = CAMPO;
    const turno = el('div', 'ce-turno');
    turno.dataset.depois = ex.depois;
    turno.append(el('p', 'ce-eu', ex.frase));
    lista.append(turno); desce();
    diz(T('pensando…', 'thinking…'), true);
    const d = el('div', 'ce-diz'), pensa = el('div', 'ce-pensa');
    pensa.append(el('i'), el('i'), el('i'));
    d.append(el('span', 'ce-tab', 'Ember'), pensa);
    await wait(260); turno.append(d); desce();
    await wait(1000);
    if (fim()) return;
    diz(T('falando…', 'talking…'), true);
    const p = el('p', '', '');
    pensa.replaceWith(p);
    for (const w of ex.resposta.split(' ')) { if (fim()) return; p.textContent += (p.textContent ? ' ' : '') + w; await wait(70); }
    const box = el('div', 'ce-fichas');
    turno.append(box);
    for (const f of ex.fichas) { if (fim()) return; box.append(ficha(f)); desce(); responde('cindra', { area: AREA[f.area][2] }); await wait(240); }
    turno.append(botao('ce-guardar', '', { guardar: '' }));
    conta(turno); desce();
    diz(QUIETO);
    if (!auto) return;
    await wait(2200); // the first time it plays by itself, it also puts everything away
    const g = turno.querySelector('.ce-guardar');
    if (fim() || !g) return;
    g.classList.add('toque'); await wait(200);
    guardar(turno);
  }
  root.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    const turno = b.closest('.ce-turno');
    if (b.hasAttribute('data-falar')) falar();
    else if (b.hasAttribute('data-guardar')) guardar(turno);
    else if (b.hasAttribute('data-voltar')) { ++vez; ce.classList.remove('on'); para(); }
    else if (b.classList.contains('ce-x')) {
      const tok = b.closest('[data-item]'), c = b.closest('.ce-ficha');
      if (tok && c.querySelectorAll('[data-item]').length > 1) tok.remove(); else c.remove();
      conta(turno);
    } else if (b.hasAttribute('data-desfazer')) {
      const r = b.closest('.ce-recibo');
      r.firstChild.textContent = r.firstChild.textContent.replace(T('Guardado', 'Saved'), T('Desfeito', 'Undone'));
      b.remove();
    } else if (b.dataset.area) abrir(b.dataset.area);
    else if (b.classList.contains('cin-voltar')) abrir(null);
  });
  elenco.forEach((b) => b.addEventListener('click', () => {
    abrir(b.dataset.area);
    responde('cindra', { area: b.dataset.area, guardou: true });
    if (innerWidth < 1000) root.closest('.demo-area').scrollIntoView({ block: 'center' }); // on a phone the screen is further down
  }));
  aoChegar(root.parentElement, () => falar(true));
})();

/* ================= Mangue ================= */
(() => {
  const root = document.querySelector('[data-demo="mangue"]'), mapa = document.querySelector('.mapa');
  if (!root || !mapa) return;
  const titulo = T('Os Sinos de Emberwick', 'The Bells of Emberwick');
  monta(root, `<div class="mg-top"><img src="${M}/mangue/logo.webp" alt="" width="64" height="64"><b>${titulo}</b></div>
    <article class="mg-ler" tabindex="0" aria-label="${titulo}">
      <img class="mg-arte" data-arte="mercado" src="${M}/mangue/market.webp" alt="" width="960" height="540"><img class="mg-arte" data-arte="acampamento" src="${M}/mangue/camp.webp" alt="" width="960" height="540"><img class="mg-arte mg-retrato" data-arte="banca" src="${M}/mangue/maren.webp" alt="" width="400" height="400">
      <div class="mg-pagina" aria-live="polite"></div>
    </article>
    <div class="mg-estado"><p><span>${T('Confiança', 'Trust')}</span><b data-v="conf"></b></p><p><span>${T('Tem a chave', 'Has the key')}</span><b data-v="chave"></b></p><p><span>${T('Sinos ouvidos', 'Bells heard')}</span><b data-v="sinos"></b></p></div>`);
  // From Mangue's landing (pathfork messages/*.json, lp4_*). Lines marked "se" only show when the reader state allows;
  // choices change the state ("faz") or wait for it ("precisa"). x, y: the scene's place on the planet, in % of its face.
  const CENAS = {
    mercado: { t: T('O mercado', 'The market'), x: 50, y: 14,
      linhas: [{ p: T('Ao meio-dia, a chuva já tinha esvaziado o mercado de Emberwick.', 'Rain had emptied the market of Emberwick by noon.') }, { quem: 'maren', fala: T('Fique com ela. Aquela porta já esperou demais.', 'Keep it. That door has waited long enough.') }, { p: T('Ela aperta uma chave de ferro fria na sua mão.', 'She presses a cold iron key into your palm.'), faz: { chave: true } }],
      escolhas: [{ t: T('Perguntar onde fica a porta', 'Ask where the door is'), vai: 'capela', faz: { conf: 1 } }, { t: T('Devolver a chave', 'Give the key back'), vai: 'banca', faz: { chave: false, conf: 1 } }, { t: T('Usar na torre do sino', 'Use it on the bell tower'), vai: 'torre' }] },
    capela: { t: T('A capela', 'The chapel'), x: 17, y: 41,
      linhas: [{ p: T('A chave gira na porta da capela. Lá dentro, a corda do sino balança sem vento.', 'The key turns in the chapel door. Inside, the bell rope sways with no wind.') }],
      escolhas: [{ t: T('Tocar o sino', 'Ring the bell'), vai: 'fim', faz: { sinos: true } }, { t: T('Sair em silêncio', 'Leave quietly'), vai: 'acampamento', faz: { conf: 1 } }] },
    banca: { t: T('A banca da Maren', 'Maren’s stall'), x: 50, y: 46,
      linhas: [{ p: T('A Maren guarda a chave de volta no avental, sem pressa.', 'Maren puts the key back in her apron, in no hurry.') }, { quem: 'maren', fala: T('Esse sino não toca desde que minha mãe era menina.', 'That bell hasn’t rung since my mother was a girl.') }],
      escolhas: [{ t: T('Perguntar sobre os sinos', 'Ask about the bells'), vai: 'acampamento', faz: { conf: 1, sinos: true } }] },
    torre: { t: T('A torre do sino', 'The bell tower'), x: 83, y: 41, beco: true,
      linhas: [{ p: T('A chave entra na fechadura da torre e não gira. A chuva escorre pela porta fechada.', 'The key goes into the tower lock and will not turn. Rain runs down the closed door.') }], escolhas: [] },
    acampamento: { t: T('De volta ao acampamento', 'Back to camp'), x: 60, y: 69,
      linhas: [{ p: T('O fogo já estava baixo quando você os encontrou. Ninguém levantou os olhos.', 'The fire had burned low by the time you found them. Nobody looked up.') }, { quem: 'bram', fala: T('Você demorou.', 'You took your time.') },
        { se: 'chave', p: T('A chave ainda está quente no seu bolso.', 'The key is still warm in your pocket.') }, { se: 'chave', quem: 'vesna', fala: T('Então a velha te deu uma chave. De ferro, não era?', 'So the old woman gave you a key. Iron, was it?') },
        { p: T('Bram ri dentro da caneca e não diz nada.', 'Bram laughs into his cup and says nothing.') }],
      escolhas: [{ t: T('Acordar a Vesna', 'Wake Vesna'), vai: 'fim', precisa: 2 }, { t: T('Ficar de vigia', 'Keep watch'), vai: 'fim' }] },
    fim: { t: T('Os sinos param', 'The bells stop'), x: 38, y: 91, final: true,
      linhas: [{ p: T('O sino começa à meia-noite. Ninguém no acampamento o tocou, e ninguém em Emberwick o toca há sessenta anos.', 'The bell starts at midnight. Nobody in camp has rung it, and nobody in Emberwick has rung it in sixty years.') }, { se: 'sinos', p: T('Os sinos tocam para quem fica.', 'Bells ring for the ones who stay.') }, { p: T('Na terceira badalada, eles param.', 'On the third toll, they stop.') }],
      escolhas: [] },
  };
  const NOMES = { maren: 'Maren', vesna: 'Vesna', bram: 'Bram' }, ESTADO = { chave: T('Tem a chave', 'Has the key'), sinos: T('Sinos ouvidos', 'Bells heard') };
  const liga = (v) => (v ? T('ligado', 'on') : T('desligado', 'off'));
  const pagina = root.querySelector('.mg-pagina'), ler = root.querySelector('.mg-ler'), artes = [...root.querySelectorAll('.mg-arte')];
  const vals = Object.fromEntries([...root.querySelectorAll('[data-v]')].map((b) => [b.dataset.v, b]));
  let st, aqui, trilha;

  // The map: one light per scene, and a thread for each choice.
  const NS = 'http://www.w3.org/2000/svg', fios = document.createElementNS(NS, 'svg'), nos = {}, fio = {};
  fios.setAttribute('viewBox', '0 0 100 100');
  fios.setAttribute('aria-hidden', 'true');
  mapa.append(fios);
  for (const [id, c] of Object.entries(CENAS)) {
    const b = botao(`no${c.beco ? ' beco' : ''}${c.final ? ' final' : ''}`, '', { no: id });
    b.style.left = c.x + '%'; b.style.top = c.y + '%';
    b.setAttribute('aria-label', `${T('Jogar daqui', 'Play from here')}: ${c.t}`);
    b.append(el('i'), el('span', '', c.t));
    if (c.beco) b.append(el('small', '', T('Não leva a lugar nenhum', 'Leads nowhere')));
    mapa.append(b);
    nos[id] = b;
    c.escolhas.forEach((e, i) => {
      const v = CENAS[e.vai], p = document.createElementNS(NS, 'path'), lado = (i - (c.escolhas.length - 1) / 2) * 9, dy = (v.y - c.y) * .5;
      p.setAttribute('d', `M${c.x} ${c.y}C${c.x + lado} ${c.y + dy} ${v.x + lado} ${v.y - dy} ${v.x} ${v.y}`);
      p.setAttribute('pathLength', '1');
      fios.append(p);
      fio[`${id}>${i}`] = p;
    });
  }
  function pinta() {
    for (const [k, p] of Object.entries(fio)) p.classList.toggle('ida', trilha.has(k));
    for (const [id, b] of Object.entries(nos)) {
      b.setAttribute('aria-current', String(id === aqui));
      b.classList.toggle('visto', id === aqui || [...trilha].some((k) => k.startsWith(id + '>')));
    }
  }
  function poe(k, v) {
    const txt = typeof v === 'boolean' ? liga(v) : String(v);
    if (vals[k].textContent !== txt) { vals[k].textContent = txt; vals[k].classList.remove('mudou'); void vals[k].offsetWidth; vals[k].classList.add('mudou'); }
  }
  function aplica(faz, feito) {
    for (const [k, v] of Object.entries(faz || {})) {
      if (k === 'conf') { st.conf += v; feito.push(T(`Confiança sobe ${v}`, `Trust goes up by ${v}`)); }
      else if (st[k] !== v) { st[k] = v; feito.push(`${ESTADO[k]} ${liga(v)}`); }
    }
    poe('conf', st.conf); poe('chave', st.chave); poe('sinos', st.sinos);
  }
  function cena(id, feito = []) {
    const c = CENAS[id];
    aqui = id;
    artes.forEach((a) => a.classList.toggle('on', a.dataset.arte === id));
    pagina.textContent = '';
    pagina.classList.remove('troca'); void pagina.offsetWidth; pagina.classList.add('troca');
    ler.scrollTop = 0;
    pagina.append(el('h3', '', c.t));
    if (feito.length) pagina.append(el('p', 'mg-feito', feito.join(' · ')));
    for (const l of c.linhas) {
      if (l.se && !st[l.se]) continue;
      let p;
      if (l.quem) {
        p = el('p', 'mg-fala');
        const img = el('img');
        Object.assign(img, { src: `${M}/mangue/head-${l.quem}.webp`, alt: '', width: 160, height: 160 });
        p.append(img, el('small', '', NOMES[l.quem]), el('span', '', l.fala));
      } else p = el('p', 'prosa', l.p);
      if (l.se) (l.quem ? p.querySelector('span') : p).prepend(el('span', 'mg-se', `${T('se', 'if')} ${ESTADO[l.se]}`));
      pagina.append(p);
    }
    aplica(Object.assign({}, ...c.linhas.filter((l) => l.faz).map((l) => l.faz)), []);
    if (c.escolhas.length) pagina.append(el('p', 'mg-pergunta', T('O que você faz?', 'What do you do?')));
    c.escolhas.forEach((e, i) => {
      const b = botao('mg-escolha', e.t, { i });
      if (e.precisa && st.conf < e.precisa) { b.disabled = true; b.append(el('small', '', T(`Precisa de confiança ${e.precisa}`, `Needs trust ${e.precisa}`))); }
      pagina.append(b);
    });
    if (c.beco) {
      const a = el('div', 'mg-aviso');
      a.append(el('b', '', T('Ainda não leva a lugar nenhum.', 'This leads nowhere yet.')), el('p', '', T('Quem escolhe fica sem saída. O Mangue mostra isso no mapa antes de algum leitor chegar aqui.', 'Readers who pick it get stuck. Mangue shows it on the map before a reader gets here.')), botao('mg-botao', T('Voltar ao mercado', 'Back to the market'), { recomeca: '' }));
      pagina.append(a);
    }
    if (c.final) pagina.append(el('span', 'mg-fim', T('Final', 'Ending')), el('br'), botao('mg-botao', T('Jogar de novo', 'Play again'), { recomeca: '' }));
    pinta();
  }
  function recomeca() {
    st = { conf: 0, chave: false, sinos: false }; trilha = new Set();
    cena('mercado');
  }
  root.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.classList.contains('mg-escolha')) {
      const esc = CENAS[aqui].escolhas[+b.dataset.i], feito = [];
      trilha.add(`${aqui}>${b.dataset.i}`);
      aplica(esc.faz, feito);
      cena(esc.vai, feito);
    } else recomeca();
    ler.focus({ preventScroll: true }); // the choice just pressed is gone
    responde('mangue');
  });
  // "Jogar daqui": play from any scene, with the state as it is.
  mapa.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { cena(b.dataset.no); responde('mangue'); } });
  recomeca();
  aoChegar(root.parentElement, () => responde('mangue'));
})();

/* ================= CommissionMatch ================= */
(() => {
  const root = document.querySelector('[data-demo="cm"]');
  if (!root) return;
  const $ = (s) => root.querySelector(s), $$ = (s) => [...root.querySelectorAll(s)];
  // What each answer opens, and its painting, as on the site (commission-match apps/web/painting/alive.html: NEED, LOOKS,
  // PICTURE, ICONS). The site is in English, so this piece of it is too.
  const PRECISO = {
    'a drawing': [1, ['Anime', 'Watercolor', 'Art nouveau', 'Line art', 'Fantasy', 'Oil painting', 'Character', 'Villain', 'Pixel art'], 'M20 3c-5 2-9 6-11 10l3 3c4-2 7-7 8-13zM9 13c-3 0-4 2-4 4 0 1-1 2-2 3 3 1 8 1 9-4'],
    'a song': [8, ['Lo-fi', 'Orchestral', 'Chiptune', 'Acoustic'], 'M8 18C3 15 3 10 5.500 7.500S7 3 4 3M16 18c5-3 5-8 2.500-10.500S17 3 20 3M5.200 7h13.600M10 7v11M14 7v11M7.500 18h9M9 18l-1 3h8l-1-3'],
    'a voice': [10, ['Character', 'Villain'], 'M3 9c6 0 11-2 16-6v15c-5-4-10-5-16-5zM6 13v3c0 3 2 5 5 5M22 8v5'],
    'a story': [9, ['Fantasy', 'Poetry', 'Romance'], 'M4 20c2-9 8-15 17-17-1 7-5 12-12 13M4 20l9-10M3 22h9'],
    'a video': [11, ['Loop', 'Pixel art', 'Trailer', 'Stop motion'], 'M3 10h18v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM3 10l-.8-4.200L19.600 3l.8 4.200L3 10M10 13.500v4l4-2z'],
    'something handmade': [4, ['Embroidery', 'Painted wood'], 'M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0zM21 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0zM8 15.800L18 3M16 15.800L6 3'],
  };
  const TETOS = [30, 50, 80, 0]; // US dollars, as the site keeps every price; 0 is "any price"
  // shortcut: rates fixed on 22 Dec 2026; upgrade by reading the site's own (/api/exchange/rates).
  const RATE = { BRL: 5.659, USD: 1, EUR: .934, JPY: 161.641 };
  const linhas = $$('.cm-frase > div'), moeda = $('.cm-moeda'), achado = $('.cm-achado'), quadros = [...document.querySelectorAll('.quadro')]; // they ride the planet, outside this column

  function precos() {
    const f = new Intl.NumberFormat(T('pt-BR', 'en-US'), { style: 'currency', currency: moeda.value, maximumFractionDigits: 0 }), v = (usd) => usd * RATE[moeda.value];
    $$('[data-usd]').forEach((e) => { e.textContent = e.dataset.ate ? f.formatRange(v(+e.dataset.usd), v(+e.dataset.ate)) : f.format(v(+e.dataset.usd)); });
  }
  // The site has no colour of its own: it takes the light of the painting in focus. Here the whole planet does.
  let acesa = '';
  function ilumina(n) {
    if (n === acesa) return;
    acesa = n;
    quadros.forEach((q) => q.setAttribute('aria-pressed', String(q.dataset.luz === n)));
    responde('commissionmatch', { quadro: quadros.find((q) => q.dataset.luz === n) });
  }
  function escolha(texto, valor) { const b = botao('', texto, { v: valor }); b.setAttribute('aria-pressed', 'false'); return b; }
  linhas[0].append(...Object.entries(PRECISO).map(([nome, [, , d]]) => {
    const b = escolha(nome, nome);
    b.insertAdjacentHTML('afterbegin', `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`); // our own drawings
    return b;
  }));
  linhas[2].append(...TETOS.map((usd) => { const b = escolha(usd ? '' : 'any price', usd); if (usd) b.dataset.usd = usd; return b; }));
  // An answered row keeps only its answer (demos.css); pressing it again takes it back, with the rows after it.
  const resposta = (i) => linhas[i].querySelector('[aria-pressed="true"]')?.dataset.v;
  function marca(b, sim) {
    const i = linhas.indexOf(b.parentElement);
    linhas.slice(i).forEach((l) => [...l.children].forEach((x) => x.setAttribute('aria-pressed', String(sim && x === b))));
    linhas.forEach((l, k) => { l.hidden = l.previousElementSibling.hidden = k > 0 && resposta(k - 1) === undefined; });
    if (i === 0 && sim) { linhas[1].replaceChildren(...['any style', ...PRECISO[b.dataset.v][1]].map((s) => escolha(s, s))); ilumina(String(PRECISO[b.dataset.v][0])); }
    const pronto = i === 2 && sim;
    root.classList.toggle('achou', pronto); achado.hidden = !pronto;
    if (pronto) mostra();
  }
  function mostra() { // the search, answered: the example maker's card, prices and all
    const negrito = (t) => el('b', '', t), usd = +resposta(2), teto = negrito('any price');
    if (usd) teto.dataset.usd = usd;
    $('.cm-pediu').replaceChildren('You asked for ', negrito(resposta(0)), ' in ', negrito(resposta(1)), usd ? ', under ' : ', at ', teto, '.');
    precos();
    servico($('.cm-ficha button'));
    $('.cm-pediu').focus({ preventScroll: true });
    if (innerWidth < 1000) achado.scrollIntoView({ block: 'center' });
  }
  function servico(b) {
    $$('.cm-ficha button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    ilumina(b.dataset.luz);
  }
  $('.cm-frase').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) marca(b, b.getAttribute('aria-pressed') !== 'true'); });
  $('.cm-ficha').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) servico(b); });
  $('.cm-muda').addEventListener('click', () => { const b = linhas[2].querySelector('[aria-pressed="true"]'); marca(b, false); b.focus(); });
  quadros.forEach((q) => q.addEventListener('click', () => ilumina(q.dataset.luz)));
  moeda.addEventListener('change', precos);
  precos();
  aoChegar(root, () => ilumina('10'));
})();
