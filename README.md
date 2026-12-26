# Wine Cellar

Adega virtual pesquisável construída com **Vue 3.5.48** (`<script setup lang="ts">`, Composition API + composables) e **TypeScript**, consumindo a **SampleAPIs Wines** (pública, com CORS liberado e sem chave de API).

![Captura de tela do Wine Cellar](docs/screenshot.png)

## Funcionalidades

- **Adega completa** com quase 2.000 rótulos tintos, brancos e espumantes em cartões com foto da garrafa, vinícola, origem e nota.
- **Filtro por tipo** (todos, tinto, branco, espumante), **nota mínima** e **país**.
- **Busca** por vinícola, vinho, região ou país, ignorando acentos.
- **Ordenação** por maior nota, mais avaliados, nome do vinho ou vinícola.
- **Paginação** de 12 rótulos por página.
- **Minha carta**: carta pessoal salva no `localStorage`, com anotações por rótulo (ocasião, harmonização), contagem por tipo, nota média, remoção e filtro "Só minha carta".
- Países traduzidos para português e notas formatadas em pt-BR.
- **Estados de carregamento, erro com nova tentativa e estado vazio**.
- Layout responsivo e interface em português (pt-BR).

## API utilizada

- `GET https://api.sampleapis.com/wines/reds`
- `GET https://api.sampleapis.com/wines/whites`
- `GET https://api.sampleapis.com/wines/sparkling`

## Stack

- **Vue 3.5.48** (Composition API + `<script setup lang="ts">` + composables)
- **TypeScript 6** (modo estrito + `vue-tsc`)
- **Vite 8** + `@vitejs/plugin-vue`
- **Vitest 5** + `@vue/test-utils` + jsdom (testes com `fetch` mockado, sem rede)
- **ESLint 10** + `eslint-plugin-vue` + `typescript-eslint`
- **GitHub Actions** (CI em Node 22: lint, testes e build)

## Estrutura de pastas

```text
src/
├── components/ (CartaPanel, Paginacao, StatePanel, VinhoCard)
├── composables/ (useLocalStorage)
├── services/ (winesApi)
├── types/ (vinho)
├── utils/ (vinho: mapeamento, filtros, ordenação, paginação, carta)
├── test/ (fixtures)
├── App.vue
├── main.ts
└── style.css
```

## Como rodar

```bash
npm install
npm run dev      # servidor de desenvolvimento
npm run lint     # ESLint
npm test         # testes unitários e de componente
npm run build    # checagem de tipos + build de produção
npm run preview  # pré-visualiza o build
```

Nenhuma chave de API é necessária.
