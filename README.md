# Gabriel Souza Costa — Portfólio

Meu portfólio como desenvolvedor: uma tela só, em pixel art, com o **Goiaba Lunar**, meu estúdio, no meio dela.

**[Visite o portfólio →](https://gabriel.goiabalunar.tech/)**

## Sobre o projeto

HTML, CSS e JavaScript, sem framework.

- No topo, um HUD de jogo de luta: o P1 sou eu, com barra de vida; o P2 é a vaga do visitante.
- O Goiaba Lunar é uma goiaba-planeta com um gato dormindo em cima. Os projetos do estúdio orbitam em volta dela, cada um girando no próprio eixo, e o visitante passa por cada planeta para ler o nome ([`js/goiaba-lunar.js`](js/goiaba-lunar.js); os planetas são desenhados por [`js/pixel-planets.js`](js/pixel-planets.js)).
- Na borda de baixo, o Juca, lutador do meu jogo de academia, treina sozinho sem parar ([`js/lutador.js`](js/lutador.js)). Com mouse, o cursor vira a Goiabinha. Clicar (ou tocar) no Juca tira vida dele; ele revida quando ela chega perto e, quando a vida acaba, cai em K.O. e levanta de novo.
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

## Estrutura

```text
.
├── index.html        # A página
├── css/site.css      # Estilos
├── js/               # Juca, o sistema do Goiaba Lunar e o shader dos planetas
├── assets/           # Sprites em WebP sem perdas, fonte e favicon
├── scripts/build.mjs # Build e validações de produção
├── goiaba-lunar/     # Site do estúdio (projeto à parte)
├── arquivo/persona/  # O portfólio anterior, inteiro
└── vercel.json       # Deploy e cache
```

## Arquivo

O portfólio anterior (o cervo, as cinco cenas no card, o ciclope do contato) está em [`arquivo/persona/`](arquivo/persona/), com seus assets, docs e protótipos. Com o servidor local rodando na raiz, abra [localhost:4173/arquivo/persona/](http://127.0.0.1:4173/arquivo/persona/). Ele não é publicado na Vercel.

## Pendências

- Os links de contato (P2 e "Conte sua ideia") ainda apontam para `#`.
- O Juca está no lugar de um sprite meu, que ainda vai ser feito.

## Publicação

O [`vercel.json`](vercel.json) define `npm run build` como build e `dist/` como saída. Os assets gerados têm cache imutável de um ano; o HTML é revalidado a cada acesso.

## Créditos

- **Bricolage Grotesque**, sob SIL Open Font License, em [`assets/fonts/`](assets/fonts/) com a licença e a origem.
- Juca: sprite do meu jogo de academia. A goiaba-planeta e a Goiabinha são do Goiaba Lunar.
