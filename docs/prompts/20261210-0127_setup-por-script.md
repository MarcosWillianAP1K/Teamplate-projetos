Status: pronta (v2, com as respostas do usuário; aguardando o "pode implementar")

# Plano: integração por scripts modulares (`npm run new` + `npm run setup`)

## A ideia em uma frase

Cada coisa tem o seu script, e os orquestradores só chamam os scripts das stacks escolhidas, na ordem:

| Comando | Papel | Chama |
|---|---|---|
| `npm run new` | Deixa as **pastas e os arquivos no lugar certo**, como se o projeto tivesse vindo de um `git clone` | `scripts/integrations/*` (cola entre peças, ex.: client do Supabase no `Backend/core/` conforme a linguagem do backend) |
| `npm run setup` | Deixa o projeto **rodando**: programas, `.env`, chaves, bibliotecas, testes padrão e, se o usuário quiser, sobe os servidores | `scripts/templates/<camada>/<id>.script.js` de cada stack escolhida |
| Agente | Só a **verificação final** | `npm run setup -- --check` + olhar a tela |

Os `INTEGRATION.md` e o `INTEGRATION-ALL.md` deixam de existir. Acrescentar uma stack = acrescentar a pasta em `TEMPLATES/` + o script dela em `scripts/templates/` (+ uma integração por banco, se for backend/frontend de linguagem nova).

## Estrutura

### No catálogo

```text
scripts/
├── new-project.mjs                      # gerador (só no catálogo)
├── new-project.test.mjs
├── links.js                             # todos os links oficiais (Node, Docker, Python, Supabase, Neon...)
├── setup/                               # orquestrador do setup (vai para o projeto)
│   ├── setup.js                         # npm run setup
│   └── lib/                             # run.js, prompt.js, env.js, requires.js, sql.js, report.js
├── templates/                           # um script por stack, mesmo nome da pasta em TEMPLATES/
│   ├── frontend/react-vite-tailwind-ts.script.js
│   ├── frontend/react-vite-ts-css.script.js
│   ├── backend/node-express-ts-mvc.script.js
│   ├── database/postgres-docker.script.js
│   ├── database/supabase.script.js
│   ├── database/neon.script.js
│   ├── docs/docs-projeto.script.js
│   ├── docs/docs-sprints.script.js
│   ├── docs/docs-tasks.script.js
│   └── _nova-peca.script.js             # esqueleto comentado
├── integrations/                        # cola entre peças, rodada pelo npm run new
│   ├── postgres-docker.integration.js
│   ├── supabase.integration.js
│   └── neon.integration.js
└── *.test.js                            # testes das libs, dos scripts e das integrações
```

O `package.json` da raiz já tem `"type": "module"`, então `.js` é ES module no catálogo. No projeto gerado, `scripts/setup/package.json` com `{"type":"module"}` garante o mesmo, seja qual for a stack.

**Regra de nome:** `scripts/templates/<camada>/<id>.script.js` ↔ `TEMPLATES/<camada>/<id>/`. O gerador falha se uma peça não tiver o script correspondente (e vice-versa), para nunca ficar fora de sincronia.

### No projeto gerado

```text
scripts/setup/
├── setup.js  lib/  links.js
├── templates/<camada>/<id>.script.js    # só os das peças escolhidas
├── project.json                          # manifesto: nome, peças, pastas, flags (escrito pelo npm run new)
└── package.json                          # { "type": "module" }
package.json                              # + "setup": "node scripts/setup/setup.js"
```

As integrações **não** vão para o projeto: elas rodam uma vez, no `npm run new`.

## `npm run new`

1. Perguntas de sempre → copia as peças (como hoje).
2. **Integrações:** para cada `scripts/integrations/<banco>.integration.js` do banco escolhido, chama `onCreate(ctx)`. Ela olha a linguagem de cada camada (`backend-node`, `frontend-react`…) e:
   - copia o client do banco de `TEMPLATES/database/<banco>/adapters/<camada>-<lang>/` (o código do client continua em `TEMPLATES/`, que é onde mora template);
   - acrescenta as dependências daquela linguagem (ex.: `pg` no `Backend/package.json` para Node; `psycopg` no `requirements.txt` para Python, no futuro);
   - sem caso mapeado para a linguagem: aviso no terminal ("supabase não tem integração para backend-python: crie scripts/integrations/supabase.integration.js → caso backend-python").
   As variáveis de ambiente continuam no `inject` do `piece.json` (não dependem da linguagem). O `packageJson` e o `adapters`/`adapterRequired` dos `piece.json` de banco **saem**: a integração faz isso, por linguagem.
3. Copia `scripts/setup/` + os scripts das stacks escolhidas e escreve o `project.json`.
4. "Configurar o projeto agora (npm run setup)? (s/n)". Sim → roda o setup dentro do projeto. Não → "Quando quiser: `cd <pasta>` e `npm run setup`".

## `npm run setup`

O orquestrador lê o `project.json`, importa o script de cada stack escolhida e chama as etapas abaixo **na ordem banco → back → front → docs**. Cada etapa mostra ✔ / ✖ / – por stack. Pode rodar quantas vezes quiser (nada é refeito se já está certo).

1. **Programas** (`requires`): roda o comando de versão (`node -v`, `docker info`, `python --version`…). Faltou obrigatório → mostra o link de `links.js` e "Instale e aperte Enter para conferir de novo (ou Ctrl+C e rode `npm run setup` depois)".
2. **`.env`:** cria cada `.env` a partir do `.env.example` (nunca sobrescreve).
3. **Bibliotecas** (`install`): "Instalar as dependências agora? (s/n)" → roda o install de cada stack (`npm install`, `pip install -r requirements.txt`…). Já instalado → pula.
4. **Chaves** (`secrets`): vazia ou igual ao valor de exemplo = faltando. Lista só nome e arquivo: "Coloque as chaves em `Backend/.env`: SUPABASE_URL, SUPABASE_ANON_KEY… e aperte Enter (ou rode `npm run setup` de novo)". Ao apertar Enter, relê o `.env` na hora. Nunca imprime o valor.
5. **Migrations** (`migration`, só bancos): **o padrão é manual**. O script diz: "Migration manual: rode `Database/database.sql` e `Database/seeds/` no SQL Editor do seu banco (ou ferramenta semelhante)." E, em uma linha, como automatizar: "Para o setup aplicar sozinho, preencha `<VARIÁVEL>` em `<arquivo>` e rode `npm run setup` de novo." Com a variável preenchida → aplica pelo `pg` (instala sozinho em `scripts/setup/` se faltar) e confere `SELECT count(*) FROM public.exemplo`. Cada banco declara a sua variável:
   - `postgres-docker`: com Docker, o container aplica sozinho na primeira subida; sem Docker, `DATABASE_URL` do `Backend/.env`;
   - `neon`: `DATABASE_URL_UNPOOLED` em `Database/.env`;
   - `supabase`: `SUPABASE_DB_URL` (nova) em `Database/.env`;
   - banco novo: declara a dele no próprio script.
6. **Testes padrão** (`verify`): por stack, os comandos dela. Node: typecheck, `npm test` (se o projeto tem testes), build. Backend com `serve`: sobe em segundo plano, chama `GET /api/exemplo` e **derruba**. Docs: script de docstrings e `mkdocs build` se o MkDocs existir.
7. **Docker** (se o projeto tem): `docker compose config`; "Testar os containers agora? (s/n)" → `up --build --wait`, `ps`, `down`.
8. **Limpeza** (`clean`): apaga `dist/`, `build/`, `coverage/`, `site/` que os testes geraram; confere que nenhuma porta do projeto ficou aberta.
9. **Relatório:** tabela ✔/✖. Algum ✖ → o que falta e "rode `npm run setup` de novo". Tudo ✔ → "Peça para o seu agente: **Faça a verificação final**".
10. **Servidores:** "Rodar os servidores locais agora? (s/n)" (só se alguma stack tiver `serve`). Sim → sobe o `serve` de cada stack juntos, com a saída de cada um prefixada (`[backend]`, `[frontend]`), até o Ctrl+C, que derruba todos.

### Onde o setup roda (projeto ou catálogo)

O mesmo `setup.js` serve nos dois lugares:

- **No projeto:** acha `scripts/setup/project.json` ao lado de si (pelo `import.meta.url`, não pelo terminal) → a raiz é duas pastas acima. Roda direto.
- **No catálogo** (`npm run setup` na raiz do catálogo): não há `project.json` ao lado → pergunta "Caminho completo da pasta do projeto" (ou `--dir`). Tira aspas, confere que existe `<pasta>/scripts/setup/project.json` (senão repete a pergunta). Depois: "Copiar os scripts de setup do catálogo para o projeto (atualiza os que estão lá)? (s/n)".
  - **Sim:** copia `setup.js`, `lib/`, `links.js` e os scripts das stacks listadas no `project.json` para `<pasta>/scripts/setup/` e roda a cópia do projeto.
  - **Não:** roda o código do catálogo apontando para a raiz daquele projeto.
- Os scripts das stacks e o `links.js` são procurados em `<setup>/templates` e `<setup>/links.js` (projeto) ou em `scripts/templates` e `scripts/links.js` (catálogo).

Flags: `--dir <pasta>` (projeto alvo, ao rodar do catálogo), `--yes` (sim para tudo, menos os servidores), `--no-install`, `--no-docker`, `--no-serve`, `--check` (não pergunta nem instala: só confere e testa; é o que o agente roda).

## Contratos

### Script de stack — `scripts/templates/<camada>/<id>.script.js`

```js
export default {
  requires: [{ name: "Node.js 22+", check: "node -v", min: 22, link: "node", required: true }],
  install: { cmd: "npm --prefix Backend install", done: "Backend/node_modules" },
  secrets: [],                       // bancos: [{ file, key, pattern? }]
  migration: null,                   // bancos: { auto: { file, key }, files: [...], check: "SELECT ..." }
  verify: [
    { name: "Tipos", cmd: "npm --prefix Backend run typecheck" },
    { name: "Testes", cmd: "npm --prefix Backend test", if: "tests" },
    { name: "Build", cmd: "npm --prefix Backend run build" },
  ],
  serve: { name: "backend", cmd: "npm --prefix Backend run dev", port: 3000, health: "http://127.0.0.1:3000/api/exemplo" },
  clean: ["Backend/dist", "Backend/coverage"],
};
```

`if` usa as flags do `@if` (`tests`, `docker`, id das peças, `board-github`…), do `project.json`.

### Integração — `scripts/integrations/<banco>.integration.js`

```js
export default {
  database: "supabase",
  cases: {                                   // um caso por <camada>-<lang>
    "backend-node": (ctx) => {
      ctx.copyAdapter("backend-node");       // TEMPLATES/database/supabase/adapters/backend-node → Backend/
      ctx.addDependencies("Backend", { "@supabase/supabase-js": "^2.39.0" });
    },
    "frontend-react": (ctx) => ctx.copyAdapter("frontend-react"),
  },
};
```

`ctx` (do gerador): `copyAdapter`, `addDependencies` (merge no `package.json` da pasta), `appendLine(arquivo, texto)` para stacks sem `package.json`, `flags`, `pieces`.

### `links.js`

```js
export const LINKS = {
  node: "https://nodejs.org/pt/download",
  git: "https://git-scm.com/downloads",
  docker: "https://docs.docker.com/get-started/get-docker/",
  postgres: "https://www.postgresql.org/download/",
  python: "https://www.python.org/downloads/",
  mkdocs: "https://squidfunk.github.io/mkdocs-material/getting-started/",
  gh: "https://cli.github.com/",
  supabase: "https://supabase.com/dashboard",
  neon: "https://console.neon.tech",
};
```

## Mudanças arquivo por arquivo

### Novos

| Arquivo | Conteúdo |
|---|---|
| `scripts/links.js` | Tabela acima. Copiado para `scripts/setup/links.js` no projeto. |
| `scripts/setup/setup.js` | Lê `project.json`, importa os scripts das stacks, roda as etapas 1–10, flags, código de saída 1 se sobrar ✖ obrigatório. |
| `scripts/setup/lib/run.js` | `run` (spawnSync, `shell`), `start` (segundo plano, guarda PID), `stopAll` (Windows `taskkill /PID <pid> /T /F`; Unix `process.kill(-pid)` com `detached`), `waitHttp`, `portsInUse`; `process.on("exit"/"SIGINT")` derruba tudo. `serveAll` (etapa 10) com prefixo por stack. |
| `scripts/setup/lib/prompt.js` | `yesNo`, `pressEnter`; sem terminal e sem flag → "não". |
| `scripts/setup/lib/env.js` | `ensureEnvFiles`, `readEnv`, `missingSecrets` (vazio, igual ao `.env.example`, ou fora do `pattern`). |
| `scripts/setup/lib/requires.js` | `checkRequires` (vem do `checkRequirements` provisório do `new-project.mjs`), timeout 20 s, versão mínima. |
| `scripts/setup/lib/sql.js` | `ensurePg`, `applySql(url, arquivos)`, `queryOne`. |
| `scripts/setup/lib/report.js` | Tabela ✔/✖ final. |
| `scripts/templates/**/<id>.script.js` | 9 scripts + `_nova-peca.script.js` (contrato acima). |
| `scripts/integrations/{postgres-docker,supabase,neon}.integration.js` | Casos `backend-node` (e `frontend-react` no Supabase), hoje feitos pelo `adapters` + `packageJson` dos `piece.json`. |
| `scripts/setup.test.js`, `scripts/integrations.test.js` | Unitários: `.env` com valor de exemplo, filtro `if`, versão mínima, cada peça tem script com o mesmo nome, integração copia o client certo por linguagem. |
| `TEMPLATES/base/agents/final-check.md` | Bloco do `AGENTS.md`/`CLAUDE.md` do projeto: "**Faça a verificação final**: rode `npm run setup -- --check`, abra a tela e confira o console, corrija qualquer ✖ seguindo a arquitetura (sem refatorar), derrube o que subir, apague este bloco e pergunte sobre a documentação do projeto." |

### Alterados

| Arquivo | O que muda |
|---|---|
| `scripts/new-project.mjs` | Tira: cópia de `INTEGRATION.md`/`INTEGRATION-ALL.md`, `INTEGRATION_HEADER`, a lógica genérica de `adapters`/`adapterRequired` (vira integração) e o bloco provisório de requisitos/instalação do fim. Põe: chamada das integrações (`onCreate`), checagem "toda peça tem `<id>.script.js`", cópia de `scripts/setup/` + `links.js` + scripts das stacks escolhidas, `project.json`, `"setup"` no `package.json` da raiz e a pergunta "Configurar agora?". `META_FILES` sem `INTEGRATION.md`. |
| 8× `TEMPLATES/*/*/piece.json` | Tira o `requires` provisório (desta sessão). Bancos: tiram `adapters`, `adapterRequired` e `packageJson` (vão para a integração). |
| `TEMPLATES/database/postgres-docker/adapters/backend-node/.../postgres.client.ts` | Vem **pronto**: `getPool()`/`closePool()`, sem bloco comentado. |
| `TEMPLATES/database/supabase/` | `Database/.env.example` com `SUPABASE_DB_URL=` (vazia: migration manual por padrão). |
| `TEMPLATES/database/neon/.env.example` | `DATABASE_URL_UNPOOLED=` vazia (migration manual por padrão). |
| `TEMPLATES/base/agents/integration.md`, `base/claude.template.md` | Viram o bloco de verificação final. |
| `TEMPLATES/base/package.template.json` | `"setup": "node scripts/setup/setup.js"`. |
| `TEMPLATES/base/files/.gitignore` | `scripts/setup/node_modules/`. |
| `TEMPLATES/*/*/AGENTS.md`, `*/README.md` | Tirar menções a `INTEGRATION.md`; o "como aplicar o SQL à mão" fica no `Database/README.md`. |
| `scripts/new-project.test.mjs` | Sem asserts de `INTEGRATION*`; novos: setup copiado, `project.json`, só os scripts das stacks escolhidas, client do banco no lugar certo pela integração. |
| `.github/workflows/ci.yml` | Passo de instalar/testar vira `npm run setup -- --yes --no-serve` (+ `--no-docker` onde não há Docker); grep sem exceção do `INTEGRATION-ALL.md`. |
| `README.md` (raiz) | `npm run new` → "Configurar agora?" → `npm run setup` → "Faça a verificação final"; flags do setup; nova estrutura de `scripts/`. |
| `AGENTS.md` (raiz) | Seção 1 (`scripts/setup`, `links.js` e scripts das stacks vão para o projeto); seção 3 (sem `adapters`/`adapterRequired`/`packageJson` nos bancos); seção 6 vira "Integrações"; seção 7 (stack nova = pasta em `TEMPLATES/` + `scripts/templates/<camada>/<id>.script.js` + caso nas integrações); verificação = `npm run setup -- --yes`. |

### Apagados

- `TEMPLATES/INTEGRATION-ALL.md`, os 9 `TEMPLATES/*/*/INTEGRATION.md` e `TEMPLATES/_nova-peca/INTEGRATION.md`.

## Ordem de implementação

1. `links.js` + `scripts/setup/lib/*` + testes unitários.
2. Os 10 scripts de stack; tirar o `requires` dos `piece.json`.
3. As 3 integrações + `ctx` no gerador; tirar `adapters`/`packageJson` dos bancos; adapter do Postgres pronto.
4. `scripts/setup/setup.js` (etapas 1–10).
5. `new-project.mjs`: cópia do setup, `project.json`, "Configurar agora?"; tirar `INTEGRATION*`.
6. Apagar os `INTEGRATION*.md`; bloco de verificação final; `AGENTS.md`/`README.md` das peças.
7. README, AGENTS da raiz e CI.
8. Verificação.

## Verificação

- `npm run test:script` verde.
- Gerar e rodar `npm run setup -- --yes --no-serve` em: Postgres + Docker (com `up/down`), Supabase sem Docker, Neon, React CSS só front, só docs. Conferir: tudo ✔ (ou ✖ só de chave/migration manual, como esperado), nenhuma porta aberta no fim, sem `dist/`, nenhum `INTEGRATION*` no projeto, client do banco no `Backend/core/`.
- Etapa 10 (servidores) testada à mão uma vez: sobe, responde, Ctrl+C derruba tudo.
- Nada de commit sem pedido.
