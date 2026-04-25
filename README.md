# Notório Natório — Site de áudios

Site estático que hospeda as narrações e músicas dos capítulos do livro *Notório Natório*.

## Estrutura

```
site/
├── .nojekyll                     ← desativa o Jekyll (obrigatório)
├── index.html                    ← landing com lista dos capítulos
├── README.md                     ← este arquivo
├── assets/
│   ├── player.css                ← estilos compartilhados
│   └── player.js                 ← lógica do player
├── audios/                       ← MP3s ficam aqui
│   ├── 01_narracao.mp3
│   ├── 01_musica.mp3
│   ├── 02_narracao.mp3
│   ├── 02_musica.mp3
│   ...
│   ├── 06_narracao.mp3
│   └── 06_musica.mp3
└── NN/                           ← NN = número do capítulo com zero à esquerda
    ├── narracao/index.html       ← player da narração do capítulo NN
    └── musica/index.html         ← player da música do capítulo NN
```

## Convenção dos nomes de arquivo de áudio

Cada MP3 deve seguir o padrão **`NN_TIPO.mp3`**, onde:
- **NN** é o número do capítulo com zero à esquerda (`01`, `02`, ..., `06`).
- **TIPO** é `narracao` (sem acento) ou `musica` (sem acento).

Exemplos válidos:
- `03_narracao.mp3` — narração do Capítulo 03.
- `03_musica.mp3` — música do Capítulo 03.

Os MP3s não estão no repositório até você colocá-los em `audios/`. Os players procuram exatamente esses nomes.

## URLs resultantes

Com o repo publicado em GitHub Pages (user `drdanielnutro`, repo `notorio-natorio`):

| Conteúdo | URL |
|---|---|
| Landing | `https://drdanielnutro.github.io/notorio-natorio/` |
| Narração Cap. 01 | `https://drdanielnutro.github.io/notorio-natorio/01/narracao/` |
| Música Cap. 01 | `https://drdanielnutro.github.io/notorio-natorio/01/musica/` |
| ...até Cap. 06 | `https://drdanielnutro.github.io/notorio-natorio/06/musica/` |

Essas URLs são estáveis: títulos podem mudar sem quebrar QR codes impressos.

## Como o player funciona

- **Pré-carregamento silencioso:** ao abrir a página, o MP3 começa a ser baixado (autoplay mudo); a maioria dos navegadores permite.
- **Um toque inicia:** no primeiro toque em qualquer parte da tela, o áudio volta ao zero, desmuta e toca. Não precisa mirar no botão.
- **Botão grande central** mostra ícone play/pause, com animação de pulso para atrair o olhar.
- **Barra de progresso + tempos** (atual / total).
- **Wake lock** mantém a tela acesa enquanto o áudio toca (Chrome/Android).
- **`playsinline`** garante que o iOS Safari toque a mídia sem entrar em fullscreen.

## Testar localmente

```bash
cd githubpages/site
python3 -m http.server 8000
```

Abra `http://localhost:8000/` no navegador. Para testar os players, coloque MP3s temporários em `audios/` com a convenção de nomes acima.

## Deploy

1. Criar repo no GitHub: `notorio-natorio` (público, plano Free).
2. Copiar o conteúdo de `githubpages/site/` para a raiz do repo.
3. Colocar os MP3s em `audios/` (esses arquivos não devem ser versionados se forem grandes — considere Git LFS ou hospedar em outro CDN e ajustar o `<source src=...>` dos players).
4. Em **Settings → Pages**, configurar a branch `main` (ou `gh-pages`) como publishing source, pasta raiz.
5. Aguardar até 10 min. Site vai estar em `https://drdanielnutro.github.io/notorio-natorio/`.

## Adicionar novos capítulos depois

1. Criar pasta `NN/narracao/` e `NN/musica/` (NN com zero à esquerda).
2. Copiar um `index.html` de outro capítulo e ajustar:
   - `<title>`, `<meta description>`
   - `player__kicker` (`Capítulo NN`)
   - `player__title` (título do capítulo)
   - `<source src="../../audios/NN_narracao.mp3">` (ou `NN_musica.mp3`)
   - `<link rel="preload" href="...NN_...mp3">`
3. Adicionar uma `<section class="landing__chapter">` no `index.html` raiz.
4. Colocar o MP3 em `audios/`.

## Limitações

- Autoplay com som sem interação é **impossível** por travas de navegadores móveis (iOS Safari, Android Chrome). O "um toque em qualquer lugar" é o mais perto que dá de zero-click.
- Tamanho: GitHub Pages tem soft limit de 1 GB por repo e 100 GB/mês de bandwidth. MP3 de ~5 min por capítulo ≈ 5 MB → 12 arquivos ≈ 60 MB. Fica tranquilo. Mas se os áudios ficarem grandes, considere hospedar em outro CDN e apontar o `<source>` para a URL externa.
