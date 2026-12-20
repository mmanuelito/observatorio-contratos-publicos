# Observatório de Contratos Públicos

Dashboard analítico interativo para pesquisar, explorar e segmentar a contratação pública de **qualquer entidade pública em Portugal**, com base nos dados oficiais do **Portal BASE** (`base.gov.pt`) sincronizados diariamente através da **API Aberta**.

---

## 🎯 Objetivo do Projeto

Em Portugal, a informação sobre contratos públicos é pública, mas nem sempre é simples de pesquisar, cruzar e interpretar para um cidadão, jornalista, investigador ou gestor autárquico.

Este projeto tem como objetivo:
- **Democratizar o acesso e a transparência** dos contratos públicos de qualquer entidade adjudicante (Municípios, Hospitais/ULS, Universidades, Freguesias, Empresas Públicas, Institutos, IPSS, entre outras).
- **Transformar registos brutos em visão global e legível**, através de gráficos modernos, indicadores de conformidade com o Código dos Contratos Públicos (CCP) e segmentação por **áreas de investimento**.
- **Permitir análise multi-anual ágil**, carregando automaticamente os dados do ano corrente e permitindo puxar anos anteriores sob demanda.

---

## ✨ Funcionalidades Principais

- **🔎 Pesquisa Inteligente por Nome (Fuzzy) ou NIF**
  - Sem entidade pré-definida: ao abrir a aplicação, é apresentado um ecrã inicial limpo para pesquisar qualquer entidade (ou escolher entre entidades da sua região, caso autorize a localização).
  - Pesquisa por nome mesmo com **erros ortográficos**, **falta de acentos** ou **abreviaturas** (ex.: `cm lisba`, `evora`, `uls coimbra`, `hosp santa maria`, `univ evora`, ou NIF de 9 dígitos).
  - Usa distância *Damerau-Levenshtein*, similaridade por bigramas (*Dice*), expansão de siglas (`CM`, `ULS`, `JF`, `UF`, `SCM`, `Univ.`, `Hosp.`) e índice estático com coordenadas dos **308 municípios portugueses**.
  - **Geolocalização opcional:** se o utilizador conceder acesso à localização do dispositivo, o sistema mostra automaticamente entidades públicas da sua região; se recusar, mantém o ecrã inicial de pesquisa.
  - Design **responsivo**, adaptado a telemóvel, tablet e desktop.

- **🔗 Endereço Próprio por Entidade**
  - Cada dashboard tem um link partilhável: `/entidade/<NIF>` (ex.: `/entidade/500051070`), com `?anos=2026,2025` quando há vários anos carregados.
  - Os botões retroceder/avançar do navegador funcionam entre entidades, e `/?q=<texto>` abre a pesquisa já preenchida.

- **📅 Ano Corrente Automático + Histórico Multi-Anual**
  - Os contratos de cada ano são carregados na totalidade, em blocos de 500: o dashboard aparece com o primeiro bloco e os restantes chegam em segundo plano, com os totais assinalados como parciais até terminar. Acima de 5 000 contratos num ano, o resto é carregado a pedido.
  - Ao selecionar uma entidade, o dashboard carrega automaticamente os contratos do **ano corrente**.
  - Permite puxar e combinar anos anteriores (`2025`, `2024`, `2023`, ..., até `2012`), comparar a evolução ano-a-ano e filtrar por um ano específico ou por todos os anos carregados.

- **📊 Segmentação Universal por 10 Áreas de Investimento**
  - Classificação automática por objeto do contrato e código CPV em 10 setores transversais a qualquer tipo de entidade:
    - Obras e Infraestruturas
    - Saúde e Medicamentos
    - Tecnologia e Digital
    - Energia e Combustíveis
    - Educação, Social e Alimentação
    - Mobilidade e Frota
    - Ambiente, Água e Limpeza
    - Cultura, Desporto e Eventos
    - Comunicação e Marketing
    - Gestão e Serviços Técnicos
  - Filtros globais clicáveis diretamente nos gráficos e pills superiores, combináveis com procedimento, natureza, estado, local de execução e intervalo de datas.

- **🛡️ Conformidade e Auditoria (CCP)**
  - Proporção de **Ajustes Diretos** (quantidade e volume financeiro) face às restantes modalidades.
  - Índice de **concentração de fornecedores** (referência ao Art. 113.º do CCP).
  - Comparação entre preço contratual e preço efetivo (quando disponível nos dados ou em CSV importado).
  - Lista dos maiores ajustes diretos do segmento selecionado.

- **📋 Explorador de Contratos & Importação/Exportação CSV**
  - Tabela pesquisável, ordenável e paginada com **exportação CSV** (UTF-8, separador `;`, compatível com Excel).
  - Ficha detalhada em modal que enriquece em tempo real cada contrato com dados oficiais do Portal BASE (CPV oficial, preço base, concorrentes/convidados, prazo de execução e fundamentação legal).
  - Suporte para **drag-and-drop / importação manual de ficheiros CSV** exportados do Portal BASE.

---

## 🏗️ Arquitetura e Tecnologias

| Camada | Tecnologia |
| --- | --- |
| **Frontend** | React 19, TypeScript, Vite 6, Tailwind CSS v4, Recharts, Lucide Icons |
| **Backend / API Proxy** | Node.js, Express 4 (modo local) e Vercel Serverless Function (`api/index.js`) |
| **Pesquisa Fuzzy** | Módulo próprio ([server/entitySearch.ts](server/entitySearch.ts)) + índice dos 308 municípios ([server/ptMunicipalitiesData.ts](server/ptMunicipalitiesData.ts)) |
| **Fonte de Dados** | [API Aberta](https://apiaberta.pt) (`https://api.apiaberta.pt/v1/base` e `/v1/nif`) — dados sincronizados diariamente do Portal `base.gov.pt` |
| **Deploy** | Pronto para deploy gratuito na [Vercel](https://vercel.com) via [vercel.json](vercel.json) |

### Endpoints Internos (`/api`)
- `GET /api/openapi.json` — especificação OpenAPI 3.1 da API pública para ferramentas e modelos de IA.
- `GET /api/health` — estado da ligação à API Aberta e total de entidades em cache.
- `GET /api/entities/featured` — sugestões rápidas de entidades públicas.
- `GET /api/entities/nearby?lat=<lat>&lng=<lng>` — entidades públicas da região do utilizador (com base nas coordenadas opcionais do dispositivo).
- `GET /api/entities/search?q=<nome|nif>` — pesquisa inteligente (fuzzy por nome ou exata/parcial por NIF).
- `GET /api/entity/:nif` — perfil oficial de uma entidade (morada/localidade via NIF).
- `GET /api/base-gov?nif=<nif>&year=<ano>&page=<n>` — bloco de contratos da entidade para o ano indicado (500 por pedido por defeito). A resposta inclui `totalPages` e `nextPage`; o frontend pede os blocos seguintes até `nextPage` ser `null`, para que os totais do ano fiquem completos.
- `GET /api/base-gov/contract/:id` — detalhe oficial completo de um contrato no Portal BASE.

---

## 🔎 Indexação Google (SEO) e Descoberta por Modelos de IA

A aplicação está preparada para ser indexada pelo Google e consultada por modelos/motores de IA (ChatGPT, Claude, Perplexity, Gemini, etc.):
- **`index.html`**: metadados SEO completos (`pt-PT`), `canonical`, Open Graph (`og-image.png`), Twitter Card, **JSON-LD** (`WebSite` com `SearchAction`, `WebApplication`, `Dataset` e `FAQPage`) e conteúdo `<noscript>` para crawlers sem JavaScript.
- **`public/robots.txt`**: permite explicitamente indexação por `Googlebot`, `Bingbot`, `GPTBot`, `OAI-SearchBot`, `ChatGPT-User`, `ClaudeBot`, `PerplexityBot`, `Google-Extended` e outros.
- **`public/sitemap.xml`**: mapa do site para submissão no Google Search Console.
- **`public/llms.txt` e `public/llms-full.txt`**: resumo e documentação completa no padrão `llms.txt`.
- **`GET /api/openapi.json`**: especificação OpenAPI 3.1 dos endpoints públicos de consulta.

---

## 🚀 Executar Localmente

### Pré-requisitos
- Node.js 20+ e npm

### Passos
```bash
# 1. Instalar dependências
npm install

# 2. (Opcional) Configurar chave gratuita da API Aberta para aumentar o limite de 30 para 300 req/min
cp .env.example .env

# 3. Iniciar o servidor (Express + Vite em http://localhost:3000)
npm run dev
```

### Scripts disponíveis
- `npm run dev` — servidor de desenvolvimento em `http://localhost:3000`
- `npm run lint` — verificação de tipos TypeScript (`tsc --noEmit`)
- `npm run build` — compila o frontend (`dist/`), servidor local (`dist/server.cjs`) e função serverless (`api/index.js`)
- `npm start` — inicia o servidor de produção compilado (`dist/server.cjs`)

---

## ☁️ Deploy Gratuito na Vercel

O projeto já inclui [vercel.json](vercel.json), [.vercelignore](.vercelignore) e o ponto de entrada serverless [server/vercel-entry.ts](server/vercel-entry.ts) (compilado para `api/index.js`).

### Via CLI
```bash
npx vercel login
npx vercel --prod
```

### Via GitHub
1. Importe este repositório em [vercel.com/new](https://vercel.com/new).
2. *(Opcional)* Em **Settings → Environment Variables**, adicione `API_ABERTA_KEY` com uma chave gratuita obtida em [apiaberta.pt](https://apiaberta.pt) (aumenta o limite de **30 para 300 pedidos/minuto**).
3. Clique em **Deploy** — a Vercel deteta automaticamente o `vercel.json`.

---

## 📁 Estrutura Principal do Projeto

```text
├── api/
│   └── index.js                # Bundle ESM gerado para Vercel Serverless Functions
├── server/
│   ├── app.ts                  # Rotas Express da API e cache em memória
│   ├── entitySearch.ts         # Motor de pesquisa fuzzy (Damerau-Levenshtein + siglas)
│   ├── ptMunicipalitiesData.ts # Índice estático dos 308 municípios portugueses
│   └── vercel-entry.ts         # Entrypoint serverless para a Vercel
├── src/
│   ├── components/
│   │   ├── ContractTable.tsx      # Explorador de contratos, exportação CSV e modal portal
│   │   ├── EntitySearchBar.tsx    # Omnibox de pesquisa inteligente por nome/NIF
│   │   ├── ExpenseCharts.tsx      # Gráficos da Visão Global
│   │   ├── GlobalFilterBar.tsx    # Segmentação por áreas de investimento e filtros
│   │   ├── InvestmentAreaView.tsx # Vista detalhada por área e comparação multi-anual
│   │   ├── MetricCard.tsx         # Cartões KPI
│   │   ├── Recommendations.tsx    # Indicadores de conformidade CCP
│   │   └── YearLoaderBar.tsx      # Controlo do ano corrente e anos anteriores
│   ├── data/
│   │   └── ptMunicipalities.json  # Dados geográficos dos 308 municípios
│   ├── utils/
│   │   └── contractClassifier.ts  # Classificador universal de 10 áreas + formatação pt-PT
│   ├── App.tsx
│   ├── index.css
│   └── types.ts
├── server.ts                   # Servidor local (Express + Vite middleware)
├── vercel.json                 # Configuração de build e rewrites para Vercel
└── package.json
```

---

## ⚖️ Fonte dos Dados, Termos de Uso e Nota Legal

- Os dados são obtidos em tempo real através da **API Aberta** (`apiaberta.pt`), que sincroniza diariamente a informação pública do **Portal BASE** (`base.gov.pt` / IMPIC).
- A categorização por áreas de investimento é calculada automaticamente por heurísticas sobre o objeto do contrato e o código CPV; tem caráter analítico e informativo.
- Desenvolvido tendo como referência o **Código dos Contratos Públicos (Decreto-Lei n.º 111-B/2017)**.
- Consulte os **[Termos de Uso e Isenção de Responsabilidade](TERMOS_DE_USO.md)** — o autor não assume qualquer responsabilidade sobre a utilização que cada utilizador possa fazer da aplicação ou dos dados apresentados.
