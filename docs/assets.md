# Assets

## Página atual

- `../assets/images/persona/cervo.webp`: prancha do início, 1280 × 720. Um cervo celeste salta pela noite com uma constelação no corpo; nos chifres há castelos, um observatório, pontes de corda, planetas pendurados e o sol, o único elemento dourado. Gerada por IA (ElevenLabs, gpt-image-2.5) em gravura vermelho-sangue e branca sobre preto, e depois editada para tirar a paisagem de baixo. O atributo `data-sol` no `<img>` guarda a posição do sol, de onde nasce a passagem para a seção II.
- `../assets/images/persona/belerofonte.webp`: Belerofonte no Pégaso contra a Quimera, em tinta azul. A fumaça da serpente vem de `../js/detalhes.js`; a gravura em si fica parada.
- `../assets/images/persona/emblema-sandalia.webp` e `emblema-torre.webp`: emblemas em tinta vermelha dos dois serviços.
- `../assets/images/persona/sol.webp`: o sol gravado em ouro que atravessa a página e vira a lua de goiaba (`../js/ceu.js`).
- `../assets/images/persona/chamas.webp`: textura de chamas gravadas dos botões vermelhos.
- `../assets/images/work/`: telas dos projetos do Goiaba Lunar.

A belerofonte, os emblemas, o sol e as chamas foram feitos no redesign de dezembro de 2026 (Brilliant, Redesign3/Persona, pasta Assets/persona).

Som (`../js/som.js`, desligado até o visitante ligar):

- `../assets/audio/fogo.mp3`: o fogo do sol, 20 s em loop. Gerado por IA (ElevenLabs, eleven_text_to_sound_v3, "Deep roaring bonfire, steady low rumble of flames with soft crackles, close, continuous"), cortado em 1–21 s.
- `../assets/audio/pagina.mp3`: a página que vira entre II e III. Mesmo modelo ("Single large parchment page turning in an old book, crisp dry paper rustle, close-mic"), cortado em 0,9–2,7 s.
- `../assets/audio/gigante.mp3`: o ciclope acordando quando o olho abre; trechos dele também fazem o "Hm?" e o "mmm" depois de comer. Mesmo modelo ("Giant beast slowly waking, one deep slow breath in and a low rumbling groan, huge chest, close"), cortado em 0,3–7,3 s.
- `../assets/audio/asas.mp3`: as asas do Pégaso quando a prancha II abre. Mesmo modelo ("Huge feathered wings beating slowly three times, deep heavy whooshes, close"), cortado em 0,3–4,4 s.
- `../assets/audio/luta.mp3`: a música do mundo "???" (js/sinal.js). É a faixa que toca na luta do jogo em desenvolvimento (`~/Documents/gym-game`): "Carambola", do álbum *Carambola Amarelo* de cybersprocket (itch.io, comprado; licença de uso comercial e não comercial). Primeiros 24 compassos (0,45–48 s), fade de 4 s no fim, 112 kbps.

Os quatro foram normalizados com `loudnorm` do ffmpeg e salvos em MP3 mono de 96 kbps. Os originais estão no fluxo "Portfolio · som" do ElevenLabs. O resto do som (chiptune da lua, caixinha de música, grilos, pássaros, clava, mordida, ronronar do Morfeu) é sintetizado em Web Audio.

Os gatos: Juquinha dorme na lua (pixel art em `../js/ceu.js`); Goiabinha dorme no botão do Goiaba Lunar (SVG em `../index.html`); Morfeu é o cursor do Goiaba Lunar (`../js/morfeu-cursor.js`). Os três são feitos com a geometria do sprite do Morfeu.

O Goiaba Lunar (lua de goiaba, gato, mundos em órbita, estrelas) e o céu do pôr do sol não usam imagens: são pixel art desenhada no shader de `../js/ceu.js`, com os planetas de `../js/pixel-planets.js`. O ciclope do contato é desenhado em canvas por `../js/contact-scene.js`.

## Versão anterior (não é mais servida)

- `../assets/favicon.svg`: identidade do site.
- `../assets/images/hero.png`: gravura original, usada no início e nas texturas.
- `../assets/images/goiaba-lunar.png`: logo original do estúdio.

## Arquivos servidos

- `../assets/images/hero-plate.webp`: prancha do início, 1536 × 1024, lida pelo shader de `js/hero-scene.js` e usada como fundo CSS enquanto o WebGL não está pronto.
- `../assets/images/hero-plate-1152.webp`: a mesma prancha em 1152 × 768 (Lanczos, WebP qualidade 90, a mesma da original), servida a telas de até 440 px de largura. Nelas o canvas nunca mostra a prancha com mais de ~1150 px de dispositivo; um celular girado para paisagem troca para a prancha completa.
- `../assets/images/hero-sketch-phone.webp`: o quadro em que a abertura começa (o esboço a tinta, com a lente em repouso), 490 × 512, WebP qualidade 50. Cobre as colunas 520–1500 da prancha, as que o canvas de um celular alcança, e é pintado como fundo CSS em telas de até 440 px enquanto a prancha baixa. Gerado por `../scripts/hero-sketch-frame.html` com o shader do site.
- `../assets/images/paper-grain.webp`: textura de papel da barra lateral. É o canto superior esquerdo (232 × 941) de `hero.png`, a única parte da gravura que essas texturas mostravam; WebP qualidade 92. O `background-size` foi recalculado (`calc(1200% * 232 / 1672)`) para manter a mesma escala.
- `../assets/images/goiaba-lunar.webp`: logo em WebP sem perdas, com pixels RGBA idênticos ao PNG.
- `../assets/images/volvella-plate.webp`: a volvela da Essência, 2048 × 2048 com alfa fora da roda. Origem: imagem GPT gerada a partir da prancha do início, depois uma edição sem o ponteiro pintado. A elipse foi corrigida para um círculo e houve um leve unsharp. As quatro rodas são recortadas em tempo real por raio (0,394 · 0,514 · 0,892 · 0,985 da meia largura).
- `../assets/images/volvella-plate-1024.webp`: a volvela em 1024 × 1024 (Lanczos, WebP qualidade 90 com alfa sem perdas), usada quando a roda tem até ~975 px de dispositivo de diâmetro: celulares e telas 1x. Rodas maiores recebem a de 2048.
- `../assets/images/volvella-maps.webp`: mapa de luz da volvela, 1024 × 1024, WebP sem perdas. R e G guardam a normal (x, y) derivada da luminância, B a máscara de ouro e A os brilhos das estrelas sobre o lápis.
- `../assets/images/volvella-pointer.webp`: o ponteiro com flor-de-lis, gerado à parte sobre fundo branco e recortado com alfa. O pivô fica em (109, 1392) px.
- `../assets/fonts/`: arquivos WOFF2 originais do Google Fonts, suas licenças SIL OFL e um manifesto `SOURCES.json` com as URLs de origem. Mesmas famílias, pesos e caracteres, incluindo acentos em português.

Os PNGs originais são preservados como fontes de edição; não são baixados pela página. `hero.webp` também não é mais servido: a barra lateral usa o recorte `paper-grain.webp`, e o papel do Contato é pintado pelo shader. Os comandos de reprodução estão em [performance.md](performance.md).

O cursor Morfeu está desenhado em SVG inline no `../index.html`, e o gato tabby que dorme sobre o botão do estúdio também, no mesmo estilo.

O Contato não usa imagens: o pergaminho, as nuvens gravadas, o rochedo, o ciclope e a cabeça que serve de cursor são desenhados em canvas 2D por `../js/contact-scene.js`, em nanquim sépia com aguadas de cor, na paleta do herói (rubrica, lápis-lazúli e ouro). O desenho do ciclope é o original do portfólio; o braço da clava é uma cadeia de articulações (ombro, cotovelo, punho).

A cena do Goiaba Lunar (lua de goiaba, projetos em órbita, gato, nebulosa e estrelas) não usa imagens: é desenhada em pixel art por `../js/studio-scene.js`, num shader WebGL2 em baixa resolução com paletas fixas e pontilhado ordenado. Sem WebGL, o logo `goiaba-lunar.webp` faz o papel da lua; ele também é a imagem que voa no portal para o estúdio.
