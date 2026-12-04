# Gabriel Souza Costa — Portfólio

Meu portfólio como desenvolvedor de software: uma experiência interativa que apresenta meu trabalho, minha visão de produto e o **Goiaba Lunar**, meu estúdio de desenvolvimento.

**[Visite o portfólio →](https://gabriel.goiabalunar.tech/)**

## Sobre o projeto

Construído com HTML, CSS e JavaScript, sem framework de interface. A página inteira fica dentro de um único card, em cinco cenas: apresentação, o que eu faço, o sol, o Goiaba Lunar e contato.

- Em telas largas, as cenas ficam presas no card e a rolagem do navegador só avança a história ([`js/cenas.js`](js/cenas.js)). Cada passagem é própria: o sol nos chifres do cervo se acende e abre a prancha, a prancha vira como página, o sol se põe e vira a lua de goiaba em pixel art, e o olho do ciclope se abre no contato. Celulares e telas baixas rolam a página normalmente.
- A rolagem nunca é presa: quando ela para entre duas cenas, a página desliza até a próxima na direção em que se rolava.
- A serpente da Quimera solta fumaça de tinta sobre a prancha de Belerofonte ([`js/detalhes.js`](js/detalhes.js)); o céu, o sol e a lua de goiaba são desenhados em pixel art num shader WebGL2 ([`js/ceu.js`](js/ceu.js)); o ciclope do contato é desenhado em canvas ([`js/contact-scene.js`](js/contact-scene.js)) e come a cabecinha do cursor se ela chega perto da boca.
- No Goiaba Lunar, o cursor vira o gato Morfeu ([`js/morfeu-cursor.js`](js/morfeu-cursor.js)) e o irmão dele, Goiabinha, dorme no botão.
- Som opcional, desligado até o visitante ligar ([`js/som.js`](js/som.js)): o fogo do sol, uma deixa para cada passagem, chiptune no Goiaba Lunar, as falas e a clava do ciclope e o ronronar do Morfeu. Quatro efeitos são gravados (`assets/audio/`); o resto é sintetizado em Web Audio.
- Suporte à preferência de movimento reduzido (`prefers-reduced-motion`) e à navegação por teclado.
- Fontes hospedadas localmente e imagens otimizadas em WebP.
- Build de produção com esbuild e publicação na Vercel.

## Executar localmente

Os arquivos de origem funcionam sem instalação de dependências ou etapa de build. Com Python 3 disponível, execute na raiz do repositório:

```sh
python3 -m http.server 4173 --bind 127.0.0.1
```

Abra [localhost:4173](http://127.0.0.1:4173).

## Build

Com Node.js e npm instalados:

```sh
npm ci
npm run build
```

O build valida referências a arquivos, combina e minifica CSS e JavaScript e gera os arquivos de produção em `dist/`. O CSS vai embutido no HTML, para a primeira pintura não esperar outra requisição; o JavaScript e os assets recebem nomes baseados no conteúdo para controle de cache.

Para conferir o resultado localmente:

```sh
python3 -m http.server 4173 --bind 127.0.0.1 --directory dist
```

Edite os arquivos de origem; `dist/` é gerado automaticamente e não é versionado.

## Estrutura

```text
.
├── index.html        # Conteúdo e estrutura da página
├── css/              # Estilos, seções e layouts responsivos
├── js/               # Navegação, formulário e interações
├── assets/
│   ├── fonts/        # Fontes locais e suas licenças
│   ├── images/       # Ilustrações, logo e versões otimizadas
│   └── favicon.svg
├── scripts/build.mjs # Build e validações de produção
├── docs/             # Documentação técnica e origem dos assets
└── vercel.json       # Configuração de deploy e cache
```

## Configuração

A opção de integração fica no início de [`js/contato.js`](js/contato.js):

- **Contato (`contactEndpoint`):** ainda não está configurado. O formulário informa essa condição e preserva os campos preenchidos. Para habilitar o envio, configure um endpoint HTTPS que aceite `POST` com JSON contendo `name`, `email` e `message`, valide os dados no servidor e só retorne sucesso após o recebimento real da mensagem.

## Publicação

O [`vercel.json`](vercel.json) define `npm run build` como comando de build e `dist/` como diretório de saída. Os assets gerados recebem cache imutável de um ano, enquanto o HTML é revalidado a cada acesso.

## Assets e créditos

As fontes **Instrument Serif**, **Inter Tight**, **Manrope** e **VT323** são distribuídas com suas licenças SIL Open Font License em [`assets/fonts/`](assets/fonts/).

A origem das imagens e os detalhes dos arquivos visuais estão em [`docs/assets.md`](docs/assets.md). As medições de desempenho e os comandos para reproduzi-las estão em [`docs/performance.md`](docs/performance.md).
