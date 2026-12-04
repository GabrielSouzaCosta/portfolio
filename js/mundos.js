/* Goiaba Lunar's worlds, working: a small, faithful piece of each product, made from its own repo.
   - Cindra: the home's Ember bar opens her conversation as the app draws it: the sentence, her reply, the slips,
     "Guardar tudo" and the receipts; each friend (and each slip) opens its corner of the app (real pt-BR screens).
   - CommissionMatch: the example wall; the budget and the country set every price, as on the site.
   - Mangue: "Os Sinos de Emberwick", the story on Mangue's landing, playable, with the map and the path's state.
   Each demo is drawn at a fixed size (data-w × data-h) and scaled to the room its slide leaves. A demo starts
   the first time its slide holds the screen (estudio.js sets the slide, ceu.js says when the studio is up). */
(() => {
  'use strict';
  const sec = document.getElementById('goiaba-lunar');
  if (!sec) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const wait = (ms) => new Promise((r) => setTimeout(r, reduced ? 0 : ms));
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };

  // ---- fit each demo to its room ----
  const demos = [...sec.querySelectorAll('.demo-k')];
  function fit() {
    for (const d of demos) {
      const area = d.closest('.demo-area'), box = d.parentElement, dica = area.querySelector('.demo-dica');
      const aw = area.clientWidth, ah = area.clientHeight - (dica && dica.offsetParent ? dica.offsetHeight + 12 : 0);
      if (!aw || !ah) continue;
      // Each demo has a compact layout (data-wn × data-hn) for rooms where the full one would shrink too far.
      const kw = Math.min(aw / +d.dataset.w, ah / +d.dataset.h, 1.12), kn = Math.min(aw / +d.dataset.wn, ah / +d.dataset.hn, 1.12);
      const estreito = kw < .72 && kn > kw;
      if (d.classList.contains('estreito') !== estreito) { d.classList.toggle('estreito', estreito); d.dispatchEvent(new Event('ajusta')); }
      const w = +d.dataset[estreito ? 'wn' : 'w'], h = +d.dataset[estreito ? 'hn' : 'h'], k = estreito ? kn : kw;
      d.style.width = w + 'px'; d.style.height = h + 'px';
      d.style.transform = `scale(${k.toFixed(4)})`;
      box.style.width = (w * k).toFixed(1) + 'px'; box.style.height = (h * k).toFixed(1) + 'px';
    }
  }
  fit();
  new ResizeObserver(fit).observe(sec);

  // ---- which world holds the screen ----
  const slides = [...sec.querySelectorAll('.gl-slide')];
  const runs = new Map();   // demo element → start(), called once
  let shown = -1;
  setInterval(() => {
    const ceu = window.__ceu, i = window.__estudio?.index ?? 0;
    const up = !ceu || ceu.n == null || (ceu.n > .75 && !ceu.morning);
    const now = up ? i : -1;
    if (now === shown) return;
    shown = now;
    const d = slides[now]?.querySelector('.demo-k');
    const start = d && runs.get(d);
    if (start) { runs.delete(d); start(); }
  }, 200);

  /* ================= Cindra ================= */
  (() => {
    const root = sec.querySelector('[data-demo="cindra"]');
    if (!root) return;
    // Each area's keeper and name, as in the app (cindra apps/mobile src/components/living-home/areaCast.ts),
    // and the real screen it opens here.
    const AREA = {
      agenda: ['Thistle', 'Agenda', 'home'], tasks: ['Pip', 'Tarefas e hábitos', 'tasks'], finance: ['Fern', 'Finanças', 'finance'],
      learning: ['Mote', 'Habilidades e hobbies', 'skills'], objectives: ['Bramble', 'Objetivos', 'objectives'], shopping: ['Kernel', 'Compras', 'shopping'],
    };
    const fmt = (d, o) => new Intl.DateTimeFormat('pt-BR', o).format(d).replace(/\./g, '').replace(/ de /g, ' ');
    const hoje = new Date();
    const quinta = new Date(hoje); quinta.setDate(hoje.getDate() + ((11 - hoje.getDay()) % 7 || 7));
    const QUI = fmt(quinta, { weekday: 'short', day: 'numeric', month: 'short' });
    const DIA5 = fmt(new Date(hoje.getFullYear(), hoje.getMonth() + (hoje.getDate() > 5 ? 1 : 0), 5), { day: 'numeric', month: 'short' });
    // The two sentences cindra.app plays by itself (src/lib/landing/demo.ts) and the slips the app lays out for them.
    const EX = [
      { frase: 'dentista quinta às 3, o aluguel vence dia 5, acabou o leite de aveia e os ovos, ligar pra mãe',
        resposta: 'Separei tudo em fichas. Confere antes de eu guardar?',
        depois: 'Pronto, guardei. Quinta eu te lembro do dentista.',
        fichas: [
          { area: 'shopping', itens: ['Leite de aveia', 'Ovos'] },
          { area: 'agenda', titulo: 'Dentista', toks: [`Data · ${QUI}`, 'Horário · 15:00'] },
          { area: 'finance', titulo: 'Aluguel', toks: [`Vencimento · ${DIA5}`, 'Repetir · Todo mês'] },
          { area: 'tasks', titulo: 'Ligar pra mãe', toks: ['Prazo · hoje'] },
        ] },
      { frase: 'pagar a conta de luz, academia terça e quinta, terminar o capítulo 4, juntar R$ 2.000 pra viagem',
        resposta: 'Quatro coisas, cada uma no seu lugar. Posso guardar?',
        depois: 'Guardado. Terça tem academia, eu aviso.',
        fichas: [
          { area: 'finance', titulo: 'Conta de luz', toks: ['Prazo · este mês'] },
          { area: 'tasks', titulo: 'Academia', toks: ['Tipo · Hábito', 'Dias · Ter, Qui'] },
          { area: 'learning', titulo: 'Terminar o capítulo 4', toks: ['Habilidade · Leitura'] },
          { area: 'objectives', titulo: 'Viagem', toks: ['Meta · 2.000,00'] },
        ] },
    ];
    const ce = root.querySelector('.ce'), lista = root.querySelector('.ce-lista'), compor = root.querySelector('.ce-compor');
    const texto = root.querySelector('.ce-texto'), status = root.querySelector('.ce-status'), barra = root.querySelector('.cin-barra');
    const areas = root.querySelector('.cin-areas'), telas = [...areas.querySelectorAll('img')];
    const elenco = [...root.querySelectorAll('.cin-elenco button')];
    const QUIETO = 'um pouco de companhia', CAMPO = 'Escreva qualquer coisa…';
    let n = 0, vez = 0;

    const diz = (s, vivo = false) => { status.textContent = s; status.classList.toggle('vivo', vivo); };
    const desce = () => lista.scrollTo({ top: lista.scrollHeight, behavior: reduced ? 'auto' : 'smooth' });
    const botao = (cls, txt, data) => { const b = el('button', cls, txt); b.type = 'button'; if (data) Object.assign(b.dataset, data); return b; };
    // tela: an area's real screen, pushed over everything; 'home' (Agenda lives in the Day card) closes it all; null goes back.
    function abrir(tela) {
      telas.forEach((im) => im.classList.toggle('on', im.dataset.tela === tela));
      areas.classList.toggle('on', telas.some((im) => im.dataset.tela === tela));
      elenco.forEach((b) => b.setAttribute('aria-current', String(b.dataset.area === tela && tela !== 'home')));
      if (tela === 'home') ce.classList.remove('on');
    }
    function fala(txt) { const d = el('div', 'ce-diz'); d.append(el('span', 'ce-tab', 'Ember'), el('p', '', txt)); return d; }
    function ficha(f) {
      const [quem, nome, tela] = AREA[f.area], c = el('div', 'ce-ficha'), head = el('p', 'ce-quem'), toks = el('div', 'ce-toks');
      head.append(el('span', '', `${quem} · ${nome}`));
      c.dataset.area = f.area;
      if (f.itens) {
        // Shopping comes as one card, each item its own token (EmberSlipTable groups them).
        for (const it of f.itens) { const t = el('span', 'ce-tok', it); t.dataset.item = it; t.append(botao('ce-x', '×', {})); t.lastChild.setAttribute('aria-label', `Remover ${it}`); toks.append(t); }
        c.append(head, toks);
      } else {
        head.append(botao('ce-x', '×')); head.lastChild.setAttribute('aria-label', `Remover ${f.titulo}`);
        f.toks.forEach((t) => toks.append(el('span', 'ce-tok', t)));
        c.append(head, el('p', 'ce-titulo', f.titulo), toks, botao('ce-abrir', 'Abrir ficha', { area: tela }));
      }
      return c;
    }
    // What a turn would put away: each shopping item, each other slip.
    const pendentes = (turno) => [...turno.querySelectorAll('.ce-ficha')].flatMap((c) => {
      const tela = AREA[c.dataset.area][2], its = [...c.querySelectorAll('[data-item]')].map((t) => [t.dataset.item, tela]);
      return c.querySelector('.ce-titulo') ? [[c.querySelector('.ce-titulo').textContent, tela]] : its;
    });
    function conta(turno) {
      const g = turno.querySelector('.ce-guardar'), k = pendentes(turno).length;
      if (g) { g.textContent = `Guardar tudo · ${k}`; g.hidden = !k; }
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
        r.append(botao('', `Guardado · ${t}`, { area: tela }), botao('ce-abrir', 'Desfazer', { desfazer: '' }));
        box.append(r); desce();
        await wait(110);
      }
      if (itens.length) { await wait(500); turno.append(fala(turno.dataset.depois)); desce(); }
    }
    async function falar(auto = false) {
      const eu = ++vez, ex = EX[n++ % EX.length];
      abrir(null);
      if (!ce.classList.contains('on')) {
        barra.classList.add('toque'); await wait(180); barra.classList.remove('toque');
        ce.classList.add('on'); await wait(460);
      }
      if (eu !== vez) return;
      compor.classList.add('digitando');
      for (let i = 1; i <= ex.frase.length; i += reduced ? ex.frase.length : 2) {
        if (eu !== vez) return;
        const s = ex.frase.slice(0, i);
        texto.textContent = s.length > 30 ? '…' + s.slice(-29) : s;   // the pill shows the end of what is said
        await wait(14 + Math.random() * 18);
      }
      await wait(320);
      if (eu !== vez) return;
      compor.classList.remove('digitando'); texto.textContent = CAMPO;
      const turno = el('div', 'ce-turno');
      turno.dataset.depois = ex.depois;
      turno.append(el('p', 'ce-eu', ex.frase));
      lista.append(turno); desce();
      diz('pensando…', true);
      const d = el('div', 'ce-diz'), pensa = el('div', 'ce-pensa');
      pensa.append(el('i'), el('i'), el('i'));
      d.append(el('span', 'ce-tab', 'Ember'), pensa);
      await wait(260); turno.append(d); desce();
      await wait(1000);
      if (eu !== vez) return;
      diz('falando…', true);
      const p = el('p', '', '');
      pensa.replaceWith(p);
      for (const w of ex.resposta.split(' ')) { if (eu !== vez) return; p.textContent += (p.textContent ? ' ' : '') + w; await wait(70); }
      const box = el('div', 'ce-fichas');
      turno.append(box);
      for (const f of ex.fichas) { if (eu !== vez) return; box.append(ficha(f)); desce(); await wait(240); }
      turno.append(botao('ce-guardar', '', { guardar: '' }));
      conta(turno); desce();
      diz(QUIETO);
      if (!auto) return;
      // The first time it plays by itself, it also puts everything away.
      await wait(2200);
      const g = turno.querySelector('.ce-guardar');
      if (eu !== vez || !g) return;
      g.classList.add('toque'); await wait(200);
      guardar(turno);
    }
    root.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      const turno = b.closest('.ce-turno');
      if (b.hasAttribute('data-falar')) falar();
      else if (b.hasAttribute('data-guardar')) guardar(turno);
      else if (b.hasAttribute('data-voltar')) { ++vez; ce.classList.remove('on'); compor.classList.remove('digitando'); texto.textContent = CAMPO; diz(QUIETO); }
      else if (b.classList.contains('ce-x')) {
        const tok = b.closest('[data-item]'), c = b.closest('.ce-ficha');
        if (tok && c.querySelectorAll('[data-item]').length > 1) tok.remove(); else c.remove();
        conta(turno);
      } else if (b.hasAttribute('data-desfazer')) {
        const r = b.closest('.ce-recibo');
        r.firstChild.textContent = r.firstChild.textContent.replace('Guardado', 'Desfeito');
        b.remove();
      } else if (b.dataset.area) abrir(b.dataset.area);
      else if (b.classList.contains('cin-voltar')) abrir(null);
    });
    runs.set(root, () => { telas.forEach((im) => { im.loading = 'eager'; }); falar(true); });
  })();

  /* ================= CommissionMatch ================= */
  (() => {
    const root = sec.querySelector('[data-demo="cm"]');
    if (!root) return;
    // Every example stall prices in euros (commission-match apps/web/src/lib/preview-data.ts).
    // shortcut: fixed rates (31 € shows as R$ 174, as on the site); upgrade by reading the site's own rates.
    const RATE = { BRL: 5.6, USD: 1.08, EUR: 1, JPY: 162 };
    const SIM = { BRL: 'R$ ', USD: '$', EUR: '€', JPY: '¥ ' };
    const NOME = { BRL: 'Brazilian reais (BRL)', USD: 'US dollars (USD)', EUR: 'euros (EUR)', JPY: 'Japanese yen (JPY)' };
    const faixa = root.querySelector('.cm-faixa'), pais = root.querySelector('.cm-pais');
    const orc = root.querySelector('.cm-orc'), cod = root.querySelector('.cm-cod'), moeda = root.querySelector('.cm-moeda'), conta = root.querySelector('.cm-conta');
    const bancas = [...root.querySelectorAll('.cm-grade li')];
    const preco = (eur, c) => {
      const v = eur * RATE[c];
      return SIM[c] + (c === 'JPY' ? Math.round(v / 10) * 10 : Math.round(v)).toLocaleString('en');
    };
    function mostra() {
      const c = pais.value, teto = +faixa.value;
      orc.textContent = preco(teto, c); cod.textContent = c; moeda.textContent = NOME[c];
      let cabem = 0;
      for (const li of bancas) {
        const eur = +li.dataset.eur, cabe = eur <= teto;
        cabem += cabe;
        li.classList.toggle('acima', !cabe);
        li.querySelector('.cm-preco').textContent = preco(eur, c);
        li.querySelector('.cm-tag b').textContent = preco(+li.dataset.pago, c);
        li.querySelector('em').textContent = cabe ? '✦ Fits your budget' : 'Above your budget';
      }
      conta.textContent = `${bancas.length} example stalls · ${cabem} fit your budget`;
    }
    faixa.addEventListener('input', mostra);
    pais.addEventListener('change', () => {
      mostra();
      // A new price swings its tag once, like the site's own tags.
      root.querySelectorAll('.cm-tag').forEach((t, i) => {
        t.classList.remove('balanca'); void t.offsetWidth;
        setTimeout(() => t.classList.add('balanca'), reduced ? 0 : i * 60);
      });
    });
    faixa.value = 60;
    mostra();
    // On arrival the budget comes down from "anything" to R$ 179, and the wall sorts itself out.
    runs.set(root, () => {
      if (reduced) { faixa.value = 32; mostra(); return; }
      const t0 = performance.now();
      const step = (now) => {
        const p = Math.min(1, (now - t0 - 500) / 1500);
        if (p > 0) { faixa.value = Math.round(60 - 28 * (1 - (1 - p) ** 3)); mostra(); }
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
  })();

  /* ================= Mangue ================= */
  (() => {
    const root = sec.querySelector('[data-demo="mangue"]');
    if (!root) return;
    // Os Sinos de Emberwick, from Mangue's landing (pathfork messages/pt-BR.json, lp4_*). Lines marked "se" only show
    // when the reader state allows; choices change the state ("faz") or wait for it ("precisa").
    const CENAS = {
      mercado: { t: 'O mercado', x: 106, w: 108,
        linhas: [{ p: 'Ao meio-dia, a chuva já tinha esvaziado o mercado de Emberwick.' }, { quem: 'maren', fala: 'Fique com ela. Aquela porta já esperou demais.' }, { p: 'Ela aperta uma chave de ferro fria na sua mão.', faz: { chave: true } }],
        escolhas: [{ t: 'Perguntar onde fica a porta', vai: 'capela', faz: { conf: 1 } }, { t: 'Devolver a chave', vai: 'banca', faz: { chave: false, conf: 1 } }, { t: 'Usar na torre do sino', vai: 'torre' }] },
      capela: { t: 'A capela', x: 0, w: 102,
        linhas: [{ p: 'A chave gira na porta da capela. Lá dentro, a corda do sino balança sem vento.' }],
        escolhas: [{ t: 'Tocar o sino', vai: 'fim', faz: { sinos: true } }, { t: 'Sair em silêncio', vai: 'acampamento', faz: { conf: 1 } }] },
      banca: { t: 'A banca da Maren', x: 110, w: 100,
        linhas: [{ p: 'A Maren guarda a chave de volta no avental, sem pressa.' }, { quem: 'maren', fala: 'Esse sino não toca desde que minha mãe era menina.' }],
        escolhas: [{ t: 'Perguntar sobre os sinos', vai: 'acampamento', faz: { conf: 1, sinos: true } }] },
      torre: { t: 'A torre do sino', x: 218, w: 102, beco: true,
        linhas: [{ p: 'A chave entra na fechadura da torre e não gira. A chuva escorre pela porta fechada.' }], escolhas: [] },
      acampamento: { t: 'De volta ao acampamento', x: 150, w: 170,
        linhas: [{ p: 'O fogo já estava baixo quando você os encontrou. Ninguém levantou os olhos.' }, { quem: 'bram', fala: 'Você demorou.' },
          { se: 'chave', p: 'A chave ainda está quente no seu bolso.' }, { se: 'chave', quem: 'vesna', fala: 'Então a velha te deu uma chave. De ferro, não era?' },
          { p: 'Bram ri dentro da caneca e não diz nada.' }],
        escolhas: [{ t: 'Acordar a Vesna', vai: 'fim', precisa: 2 }, { t: 'Ficar de vigia', vai: 'fim' }] },
      fim: { t: 'Os sinos param', x: 36, w: 120, final: true,
        linhas: [{ p: 'O sino começa à meia-noite. Ninguém no acampamento o tocou, e ninguém em Emberwick o toca há sessenta anos.' }, { se: 'sinos', p: 'Os sinos tocam para quem fica.' }, { p: 'Na terceira badalada, eles param.' }],
        escolhas: [] },
    };
    const NOMES = { maren: 'Maren', vesna: 'Vesna', bram: 'Bram' };
    const pagina = root.querySelector('.mg-pagina'), onde = root.querySelector('.mg-onde'), mapa = root.querySelector('.mg-mapa'), fios = root.querySelector('.mg-fios');
    const artes = [...root.querySelectorAll('.mg-arte')], cabecas = root.querySelector('.mg-cabecas');
    const vals = Object.fromEntries([...root.querySelectorAll('[data-v]')].map((b) => [b.dataset.v, b]));
    let st, aqui, trilha;

    // The map: one card per scene, its choices listed, the threads drawn between them.
    const nos = {};
    for (const [id, c] of Object.entries(CENAS)) {
      const b = el('button', 'mg-no'), ul = el('ul');
      b.type = 'button'; b.dataset.no = id;
      b.style.left = c.x + 'px'; b.style.width = c.w + 'px';
      b.setAttribute('aria-label', `Jogar daqui: ${c.t}`);
      c.escolhas.forEach((e) => ul.append(el('li', '', e.t)));
      if (c.beco) ul.append(el('li', 'mg-morto', '⚠ Não leva a lugar nenhum'));
      if (c.final) ul.append(el('li', 'mg-final', '⚑ Final'));
      b.append(el('b', '', c.t), ul);
      mapa.append(b);
      nos[id] = b;
    }
    const NS = 'http://www.w3.org/2000/svg';
    const fio = {};
    // The story runs down the map in rows; each row starts below the tallest card of the one above.
    const LINHAS = [['mercado'], ['capela', 'banca', 'torre'], ['acampamento'], ['fim']];
    function desenhaFios() {
      if (!mapa.offsetWidth) return;   // the compact layout hides the map
      let y = 0;
      for (const linha of LINHAS) {
        linha.forEach((id) => { nos[id].style.top = y + 'px'; });
        y += Math.max(...linha.map((id) => nos[id].offsetHeight)) + 18;
      }
      fios.textContent = '';
      const W = mapa.offsetWidth, H = mapa.offsetHeight;
      fios.setAttribute('viewBox', `0 0 ${W} ${H}`);
      for (const [id, c] of Object.entries(CENAS)) {
        const a = nos[id];
        c.escolhas.forEach((e, i) => {
          const b = nos[e.vai];
          // The story runs down the map: each choice leaves from its share of the card's foot for the top of its scene.
          const x1 = a.offsetLeft + a.offsetWidth * (i + 1) / (c.escolhas.length + 1), y1 = a.offsetTop + a.offsetHeight;
          const x2 = b.offsetLeft + b.offsetWidth / 2, y2 = b.offsetTop;
          const p = document.createElementNS(NS, 'path'), dy = Math.max(8, (y2 - y1) * .55);
          p.setAttribute('d', `M${x1.toFixed(1)} ${y1}C${x1.toFixed(1)} ${y1 + dy} ${x2.toFixed(1)} ${y2 - dy} ${x2.toFixed(1)} ${y2}`);
          fios.append(p);
          fio[`${id}>${i}`] = p;
        });
      }
      pinta();
    }
    function pinta() {
      for (const [k, p] of Object.entries(fio)) p.classList.toggle('ida', trilha.has(k));
      for (const [id, b] of Object.entries(nos)) {
        b.classList.toggle('aqui', id === aqui);
        b.classList.toggle('visto', [...trilha].some((k) => k.startsWith(id + '>')) || id === aqui);
        b.querySelectorAll('li').forEach((li, i) => li.classList.toggle('ida', trilha.has(`${id}>${i}`)));
      }
    }
    function poe(k, v) {
      const txt = typeof v === 'boolean' ? (v ? 'ligado' : 'desligado') : String(v);
      if (vals[k].textContent !== txt) { vals[k].textContent = txt; vals[k].classList.remove('mudou'); void vals[k].offsetWidth; vals[k].classList.add('mudou'); }
    }
    function aplica(faz, feito) {
      for (const [k, v] of Object.entries(faz || {})) {
        if (k === 'conf') { st.conf += v; feito.push(`Confiança sobe ${v}`); }
        else if (st[k] !== v) { st[k] = v; feito.push(`${k === 'chave' ? 'Tem a chave' : 'Sinos ouvidos'} ${v ? 'ligado' : 'desligado'}`); }
      }
      poe('conf', st.conf); poe('chave', st.chave); poe('sinos', st.sinos);
    }
    function cena(id, feito = []) {
      const c = CENAS[id];
      aqui = id;
      onde.textContent = c.t;
      artes.forEach((a) => a.classList.toggle('on', a.dataset.arte === id));
      pagina.textContent = '';
      pagina.classList.remove('troca'); void pagina.offsetWidth; pagina.classList.add('troca');
      pagina.append(el('h4', '', c.t));
      if (feito.length) pagina.append(el('p', 'mg-feito', feito.join(' · ')));
      for (const l of c.linhas) {
        if (l.se && !st[l.se]) continue;
        let p;
        if (l.quem) {
          p = el('p', 'mg-fala');
          const img = cabecas.querySelector(`[data-quem="${l.quem}"]`).cloneNode();
          p.append(img, el('small', '', NOMES[l.quem]), el('span', '', l.fala));
        } else p = el('p', 'prosa', l.p);
        if (l.se) (l.quem ? p.querySelector('span') : p).prepend(el('span', 'mg-se', l.se === 'chave' ? 'se Tem a chave' : 'se Sinos ouvidos'));
        pagina.append(p);
      }
      aplica(Object.assign({}, ...c.linhas.filter((l) => l.faz).map((l) => l.faz)), []);
      if (c.escolhas.length) {
        pagina.append(el('p', 'mg-pergunta', 'O que você faz?'));
        c.escolhas.forEach((e, i) => {
          const b = el('button', 'mg-escolha', e.t);
          b.type = 'button'; b.dataset.i = i;
          if (e.precisa && st.conf < e.precisa) { b.disabled = true; b.append(el('small', '', `Precisa de confiança ${e.precisa}`)); }
          pagina.append(b);
        });
      }
      if (c.beco) {
        const a = el('div', 'mg-aviso');
        a.append(el('b', '', 'Ainda não leva a lugar nenhum.'), el('p', '', 'Quem escolhe fica sem saída. O Mangue mostra isso no mapa antes de algum leitor chegar aqui.'));
        const v = el('button', 'mg-botao', 'Voltar ao mercado'); v.type = 'button'; v.dataset.recomeca = '';
        a.append(v); pagina.append(a);
      }
      if (c.final) {
        pagina.append(el('span', 'mg-fim', 'Final'), el('br'));
        const v = el('button', 'mg-botao', 'Jogar de novo ↺'); v.type = 'button'; v.dataset.recomeca = '';
        pagina.append(v);
      }
      pinta();
    }
    function recomeca() {
      st = { conf: 0, chave: false, sinos: false }; trilha = new Set();
      poe('conf', 0); poe('chave', false); poe('sinos', false);
      cena('mercado');
    }
    root.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      if (b.classList.contains('mg-escolha')) {
        const c = CENAS[aqui], esc = c.escolhas[+b.dataset.i], feito = [];
        trilha.add(`${aqui}>${b.dataset.i}`);
        aplica(esc.faz, feito);
        cena(esc.vai, feito);
      } else if (b.hasAttribute('data-recomeca')) recomeca();
      else if (b.dataset.no) cena(b.dataset.no);   // "Jogar daqui": play from any scene with the state as it is
    });
    recomeca();
    // The map is measured from its cards, so it is drawn once the fonts are in, and again when the layout changes.
    document.fonts.ready.then(desenhaFios);
    root.addEventListener('ajusta', desenhaFios);
    desenhaFios();
  })();
})();
