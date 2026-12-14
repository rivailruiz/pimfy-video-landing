# Pimfy Video · landing

Página estática (HTML, CSS e JS, sem build) com a identidade visual do [pimfy.app](https://pimfy.app): Google Sans Flex, laranja `#FF5A00`, cinzas zinc e cantos de 24 px.

- `index.html`: conteúdo e seções
- `styles.css`: estilos (tokens no `:root`)
- `main.js`: vídeos sob demanda, demo da escolha da primeira imagem, links de WhatsApp
- `media/`: vídeos e pôsteres gerados com o Pimfy Video
- `fonts/`: Google Sans Flex variável (OFL)

Rodar localmente: `python3 -m http.server 5180`

No ar em https://pimfy.fashionai.dev/ (desde 2026-12-14), publicada com `sh backend/deploy_landing.sh` (no repositório do backend). O app fica em https://pimfy.fashionai.dev/app/.
Também publicada pelo GitHub Pages a partir da branch `main`.

Pendências antes de divulgar:
- Os preços da seção Planos são provisórios. Quando forem confirmados, apague a linha `<meta name="robots" content="noindex">` do `index.html`.
- O botão "Entrar" (`data-app` no `index.html`) aponta para https://pimfy.fashionai.dev/app/.
