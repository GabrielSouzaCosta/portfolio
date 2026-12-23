# Gabriel Souza Costa — Portfólio

Meu portfólio como desenvolvedor: uma tela só, em pixel art, com o **Goiaba Lunar**, meu estúdio, no meio dela.

**[Visite o portfólio →](https://gabriel.goiabalunar.tech/)**

## Sobre o projeto

HTML, CSS e JavaScript, sem framework.

- O fundo é um céu em pixel art que abre na hora local do visitante ([`js/ceu.js`](js/ceu.js)). O relógio no alto faz anoitecer ou amanhecer, e a cor do texto acompanha.
- O Goiaba Lunar é uma goiaba-lua crescente, como no logo do estúdio, com o Juquinha em cima: de dia ele acompanha o cursor, de noite ele dorme ([`js/lua.js`](js/lua.js)). O lado escuro dela guarda uma pequena galáxia, onde giram os projetos do estúdio ([`js/goiaba-lunar.js`](js/goiaba-lunar.js); os planetas são desenhados por [`js/pixel-planets.js`](js/pixel-planets.js)).
- Embaixo da lua, uma janela mostra o projeto da frente: um recorte da tela dele, em tamanho legível, e uma frase dizendo para que serve ([`assets/images/previas/`](assets/images/previas/), com uma versão `-p` para o celular).
- Escolher um planeta (ou a janela) abre o mundo dele: o planeta chega perto, o céu e o chão ganham as cores do projeto, e um pedaço do produto roda ali ([`js/demos.js`](js/demos.js), [`css/demos.css`](css/demos.css)). Na Cindra dá para conversar com a Ember; no CommissionMatch, completar a frase que começa toda busca e ver os preços na moeda escolhida; no Mangue, jogar uma história curta.
- Clicar no Goiaba Lunar (a goiaba ou o link) é uma viagem até o site do estúdio ([`js/viagem.js`](js/viagem.js)): o que aqui cabe no lado escuro da lua, lá é um universo inteiro. Os mundos caem na luz da galáxia um a um, o Juquinha pula atrás deles e a câmera entra por último. A luz é a própria goiaba, agora cheia: o voo vai direto a ela até só restar o rosa. O site do estúdio abre nesse mesmo rosa (`#viagem`) e se afasta, com a goiaba cheia e os mundos soltos em volta dela. Esc cancela; com Ctrl/Cmd, sem WebGL2 ou com movimento reduzido, é um link comum.
- "Conte sua ideia" abre o formulário de contato, guardado por um ciclope ([`js/ciclope.js`](js/ciclope.js)). Ali o cursor vira uma cabecinha: ele bate nela quando chega perto da clava (os galos vão se acumulando), come se ela chegar perto da boca e se acalma enquanto alguém escreve. Não há servidor: o formulário monta a mensagem e abre o app de e-mail do visitante.
- Na borda de baixo, o Juca, personagem do meu jogo de academia, treina sozinho sem parar ([`js/lutador.js`](js/lutador.js)). Com mouse, o cursor vira uma goiaba. Clicar (ou tocar) no Juca tira vida dele; ele revida quando ela chega perto e, quando a vida acaba, cai em K.O., a noite cai junto, e ele levanta no dia seguinte.
- O som começa desligado; o botão "Som", ao lado do relógio, liga, e a escolha fica guardada ([`js/som.js`](js/som.js)). Só o que alguém faz soa: o sol se põe e nasce em arpejos, os socos no Juca são baixinhos, cada mundo tem os seus. Passar o mouse é silencioso.
- Respeita `prefers-reduced-motion` (sem luta e sem animação) e a navegação por teclado.

## Executar localmente

Com Python 3, na raiz do repositório:

```sh
python3 -m http.server 4173 --bind 127.0.0.1
```

Abra [localhost:4173](http://127.0.0.1:4173).

## Build

```sh
npm ci
npm run build
```

O build valida as referências a arquivos, minifica o CSS (embutido no HTML) e o JavaScript, e gera `dist/` com nomes por conteúdo para o cache. `dist/` não é versionado.

## Sons

Ficam num arquivo só, `assets/audio/sons.mp3`, baixado apenas por quem liga o som; só a pancada do ciclope é sintetizada em `js/som.js`, como no portfólio anterior. Para trocar um, mude o nome dele na tabela de `js/som.js` e monte o arquivo de novo (precisa do ffmpeg e da pasta do pacote):

```sh
node scripts/sons.mjs "caminho/do/CyberleafStudio-ModernUISFX(v2)"
```

A licença do pacote não permite repassar os arquivos soltos, então os WAVs não entram neste repositório, que é público.

## Estrutura

```text
.
├── index.html        # A página
├── css/              # Estilos da página (site.css) e dos produtos (demos.css)
├── js/               # Céu, lua, Juca, o sistema do Goiaba Lunar, os produtos, o ciclope, a viagem ao estúdio e o som
├── assets/           # Sprites, sons, imagens dos produtos, fontes, favicon e a imagem de prévia dos links (social.png)
├── scripts/          # Build e validações de produção (build.mjs) e a montagem dos sons (sons.mjs)
├── goiaba-lunar/     # Site do estúdio (projeto à parte)
├── arquivo/persona/  # O portfólio anterior, inteiro
└── vercel.json       # Deploy e cache
```

## Arquivo

O portfólio anterior (o cervo, as cinco cenas no card, o ciclope do contato) está em [`arquivo/persona/`](arquivo/persona/), com seus assets, docs e protótipos. Com o servidor local rodando na raiz, abra [localhost:4173/arquivo/persona/](http://127.0.0.1:4173/arquivo/persona/). Ele não é publicado na Vercel.

## Pendências

- O Juca está no lugar de um sprite meu, que ainda vai ser feito.

## Publicação

O [`vercel.json`](vercel.json) define `npm run build` como build e `dist/` como saída. Os assets gerados têm cache imutável de um ano; o HTML é revalidado a cada acesso.

## Créditos

- **Bricolage Grotesque** na página; **Geist**, **Newsreader**, **Pixelify Sans**, **IM Fell English**, **Instrument Sans** e **Manrope** nos produtos, cada uma com a fonte que o produto usa. Todas sob SIL Open Font License, em [`assets/fonts/`](assets/fonts/) com a licença e a origem.
- Juca: sprite do meu jogo de academia. A goiaba-lua, os gatos e a goiaba do cursor são do Goiaba Lunar.
- Sons: **Modern UI SFX**, de [Andrea Baroni](https://andreabaroni.com) / Cyberleaf Studio, sob licença comercial.
