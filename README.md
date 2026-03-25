# OSINT Detective Game-front

Interface web (**React + Vite + Zustand + Tailwind**) do **OSINT LAB** — plataforma de treino em investigação OSINT e simulação de phishing. A **API REST** vive noutro repositório; este projeto é só o front-end.

| | |
|--|--|
| **Licença** | [MIT](LICENSE) |
| **Node** | 18+ (recomendado 20) |
| **Package manager** | npm |

## Início rápido (GitHub)

```bash
git clone https://github.com/SEU_USUARIO/SEU_REPO.git
cd SEU_REPO
npm install
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000). Para dados reais, a API deve estar a correr (por defeito `http://localhost:3001`).

### Scripts

| Comando | Descrição |
|---------|-----------|
| `npm run dev` | Servidor de desenvolvimento (Vite, porta 3000) |
| `npm run build` | Build de produção → `dist/` |
| `npm run preview` | Pré-visualizar o build |
| `npm test` | Testes unitários (Vitest) |
| `npm run test:integration` | Testes HTTP contra a API (requer API ativa) |

### Stack

- React 18, Vite 5, Zustand, Tailwind CSS  
- PWA (`vite-plugin-pwa`)  
- Testes: Vitest, Testing Library  

### Contribuir e segurança

- [CONTRIBUTING.md](CONTRIBUTING.md)  
- [SECURITY.md](SECURITY.md)  

---

## Pré-requisitos

- **Node.js** 18+
- **npm** 9+
- API compatível (ex.: `http://localhost:3001`) com as rotas descritas abaixo.

---

## 1. Como o front fala com a API

| Peça | Valor |
|------|--------|
| **Backend (API)** | `http://localhost:3001` (porta por defeito em `app.js` / `server.js`) |
| **Front (Vite)** | `http://localhost:3000` (`vite.config.js`) |
| **Prefixo das rotas** | Todas começam por `/api` (ex.: `/api/cases`) |

No `src/store/gameStore.js`:

```js
const API_URL = import.meta.env.VITE_API_URL || '/api';
```

Por defeito os pedidos vão para `/api/...` no **mesmo host** do Vite (porta **3000**), e o **proxy do Vite** reencaminha para o backend:

| Pedido do browser | O Vite envia para |
|-------------------|-------------------|
| `http://localhost:3000/api/cases` | `http://localhost:3001/api/cases` |

**Ordem de arranque:** primeiro a API (`npm run dev` na pasta da API), depois o front (`npm run dev` neste projeto).

---

## 2. Endpoints que o front usa

| Uso no store | Método | Caminho na API |
|--------------|--------|----------------|
| Lista de casos | `GET` | `/api/cases` |
| Caso gerado | `GET` | `/api/generated-case?level=easy\|medium\|hard` |
| Caso do dia (estático) | `GET` | `/api/daily-case` |
| Leaderboard por caso | `GET` | `/api/leaderboard/:caseId` |
| Submeter pontuação | `POST` | `/api/leaderboard` (JSON: `caseId`, `playerName`, `score`, `time`) |
| Ranking global | `GET` | `/api/leaderboard-global` |

O store não chama diretamente `GET /api/cases/:id` (usa a lista completa); a API pode continuar a expor esse endpoint.

---

## 3. Variável `VITE_API_URL` (produção ou sem proxy)

- **Desenvolvimento com proxy (recomendado):** não defines nada; fica `/api`.

- **API noutro domínio / sem proxy:** cria `.env` na raiz do front (copia de `.env.example`):

```env
VITE_API_URL=http://localhost:3001/api
```

ou, em produção:

```env
VITE_API_URL=https://teu-dominio.com/api
```

O valor **deve incluir o sufixo `/api`**. Exemplo: com `VITE_API_URL=http://localhost:3001/api`, um pedido a `.../cases` no código resulta em `http://localhost:3001/api/cases`.

---

## 4. CORS

A API usa `cors()` sem restrições; pedidos do front em `localhost:3000` para `localhost:3001` com URL absoluta também funcionam.

---

## 5. Documentação Swagger (no backend)

| Recurso | URL direta na API |
|---------|-------------------|
| Swagger UI | `http://localhost:3001/api-docs/` |
| OpenAPI JSON | `http://localhost:3001/openapi.json` |

No `vite.config.js` há proxies opcionais para, em dev, abrir também no mesmo origin do Vite:

| Via Vite (dev) |
|----------------|
| `http://localhost:3000/api-docs/` |
| `http://localhost:3000/openapi.json` |

---

## Desenvolvimento

```bash
npm install
npm run dev
```

App: `http://localhost:3000`

## Build de produção

```bash
VITE_API_URL=https://sua-api.exemplo.com/api npm run build
```

Saída em `dist/`.

## Docker

```bash
VITE_API_URL=http://host.docker.internal:3001/api docker compose up --build
```

(Ajusta para a URL real da API.)

## Testes

```bash
npm test
```

### Integração front ↔ API (HTTP real)

Com a **API a correr** (ex.: `http://localhost:3001`):

```bash
npm run test:integration
```

Valida os mesmos caminhos que o `gameStore`. Se a API não estiver disponível, os testes HTTP são **ignorados** (os testes de contrato de URL continuam a correr).

Outra base (CI ou API remota):

```bash
set TEST_API_URL=https://exemplo.com/api
npm run test:integration
```

(PowerShell: `$env:TEST_API_URL="https://..."; npm run test:integration`)

## Estrutura do repositório

```
├── .github/workflows/   # CI (GitHub Actions)
├── public/
├── src/
├── tests/integration/   # Testes HTTP contra a API
├── .editorconfig
├── .env.example
├── docker-compose.yml
├── Dockerfile
├── vite.config.js
├── vitest.config.js
├── vitest.integration.config.js
└── package.json
```
