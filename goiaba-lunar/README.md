# Goiaba Lunar

Site do estúdio: página de desenvolvedor e suporte do Cindra e do Mangue nas lojas, e a viagem pelos mundos do estúdio (Cindra, Mangue, CommissionMatch e um ainda sem nome). Estático, sem dependências, em português e inglês. As versões anteriores estão no histórico do git.

```sh
npm run dev      # http://127.0.0.1:4178/
npm test         # fases da lua e a matemática da viagem
npm run build    # confere os links locais e copia para dist/
```

## Para as lojas

| Campo | URL |
| --- | --- |
| Site do desenvolvedor / Marketing URL | https://goiabalunar.tech/ |
| Support URL (App Store) | https://goiabalunar.tech/suporte/ (ou /en/support/) |
| Política de privacidade | a de cada app: https://cindra.app/privacy, https://mangue.ink/privacy; a do estúdio: https://goiabalunar.tech/privacidade/ |
| Exclusão de conta (Google Play) | https://goiabalunar.tech/suporte/#excluir-conta |
| E-mail de suporte | support@goiabalunar.tech |

## Estrutura

- `index.html`, `suporte/`, `privacidade/` e `en/` (`en/`, `en/support/`, `en/privacy/`): as seis páginas. Cabeçalho e rodapé se repetem; ao mudar um, mude nos seis.
- As âncoras `/#cindra`, `/#mangue`, `/#commissionmatch` e `/#ajuda` são usadas nas lojas e no menu; não mude os ids.
- `site.css`: as seis páginas. Noite `#0b0920`, goiaba `#fa6187` só na ação, creme para ler. VT323 é a letra da marca (só títulos); Manrope no texto. `demos.css`: só os apps em uso na página inicial, cada um com a letra dele.
- `js/universo.js`: o céu da página inicial, um único canvas WebGL2 fixo em pixel art. A rolagem (nativa) leva a goiaba e os mundos de uma seção à outra; cada seção `[data-mundo]` diz onde o planeta fica com a caixa `.astro`. Só desenha quando algo muda e para com movimento reduzido.
- Quem vem do portfólio chega em `/#viagem`: a página começa no rosa da goiaba, onde o portfólio termina (`../js/viagem.js`), e se afasta dela até o lugar de sempre, enquanto os mundos saem do miolo um a um (a lua do portfólio é crescente; aqui a visita começa com ela cheia); os textos aparecem no fim e, quando ela pousa, o Morfeu surge onde está o mouse (o portfólio manda a posição: `/#viagem=x,y`). Um script no `<head>` do `index.html` marca `html.chegando` e `html.voando` e limpa o endereço. O rosa (`--guava`) é o mesmo nos dois sites; se mudar aqui, mude lá e nos shaders (`js/universo.js`, `../js/viagem.js`).
- `js/pixel-planets.js`: os planetas e a goiaba (GLSL) e as paletas. O Sparagmos continua no arquivo, mas não aparece no site.
- `js/rota.js`: a matemática da viagem e das cores, sem DOM (`tests/rota.test.mjs`).
- `js/demos.js`: Cindra, Mangue e CommissionMatch em uso, nas duas línguas. O câmbio do CommissionMatch é fixo. `js/sinal.js`: o sinal do mundo sem nome; o som só toca no clique.
- `js/gato.js`: o Juquinha. `js/lua.js`: a lua-goiaba de suporte e privacidade, iluminada como a lua real de cada noite vista do Brasil (no sul, a crescente acende pela esquerda).
- Sem WebGL2 ou sem JavaScript, a página mostra `assets/mundos/astros/*.png`, feitos com os mesmos shaders; se mudar um planeta, refaça a imagem dele.
- `js/site.js`: as entradas das seções e, no clique em um link de e-mail, a cópia do endereço com o aviso “E-mail copiado”.
- `js/morfeu.js`, `morfeu.css`: o Morfeu-cursor e o Goiabinha, que dorme no botão da primeira tela e no e-mail da ajuda.
- `assets/apps/`: ícones dos apps. `assets/mundos/`: telas, moradores e quadros usados nas demonstrações, tirados dos repositórios do Cindra, do Mangue e do CommissionMatch.
- `assets/brand/og.png`: a imagem de compartilhamento.
- Fontes: VT323 e Manrope, mais a de cada app (Pixelify Sans, Newsreader, IM Fell English, Instrument Sans, Geist), todas SIL Open Font License (`assets/fonts/*-OFL.txt`).
