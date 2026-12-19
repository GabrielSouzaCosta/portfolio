# Goiaba Lunar

Site do estúdio: página de desenvolvedor e suporte do Cindra e do Mangue nas lojas. Estático, sem dependências, em português e inglês. Refeito do zero em 9 de dezembro de 2026; a versão anterior (galáxia em Three.js) está no histórico do git.

```sh
npm run dev      # http://127.0.0.1:4178/
npm test         # fases da lua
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
- `site.css`: tudo. Noite `#0b0920`, goiaba `#fa6187` só na ação, creme para ler. VT323 é a letra da marca (só títulos); Manrope no texto.
- `js/lua.js`: a lua-goiaba em pixel art, iluminada como a lua real de cada noite vista do Brasil (no sul, a crescente acende pela esquerda: o "C" da marca é crescente). Paleta, sementes e o Juquinha vêm da cena aprovada do portfólio (`../arquivo/persona/js/ceu.js`, o portfólio antigo arquivado). Ela passa sozinha pelas fases do próximo mês, uma volta a cada 24 s (constante `CYCLE`); começa na primeira noite em que a lua aparece e fica parada nela com movimento reduzido.
- `js/site.js`: as entradas das seções.
- `js/morfeu.js`, `morfeu.css`: o Morfeu-cursor e a Goiabinha dormindo, copiados do portfólio.
- `assets/apps/`: ícones e telas reais do Cindra (`apps/mobile`) e do Mangue (`static/landing/app`), e os sprites Ember, Pip e Fern.
- Fontes: VT323 e Manrope, SIL Open Font License (`assets/fonts/*-OFL.txt`).
