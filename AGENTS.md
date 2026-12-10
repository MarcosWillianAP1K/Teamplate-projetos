# Catálogo de Templates — regras para agentes

Este repositório **não é um projeto**: é um catálogo de **peças** (frontend, backend, banco, docs) e um gerador (`npm run new`) que junta as peças escolhidas num projeto novo. Leia o [README.md](README.md) para o uso.

## 1. Onde fica cada coisa

| Caminho | O que é | Vai para o projeto gerado? |
|---|---|---|
| `TEMPLATES/` | Tudo que é template: `base/`, peças, `_nova-peca/` | Sim (é a matéria-prima) |
| `scripts/new-project.mjs`, `scripts/integrations/` | Gerador e a cola de cada banco com cada linguagem (rodam no `npm run new`) | Não |
| `scripts/setup/`, `scripts/links.js`, `scripts/templates/<camada>/<id>.script.js` | O `npm run setup` e o script de cada peça | Sim, em `scripts/setup/` (só os scripts das peças escolhidas) |
| `meus-projetos/` | Destino padrão dos projetos gerados (ignorado pelo git) | — |
| `.github/`, `package.json`, `README.md`, `AGENTS.md`, `CLAUDE.md` da raiz | Do catálogo | Não |
| `docs/prompts/` | Briefings de tarefas de agentes | Não (não commitar) |

Mexeu em algo que vai para o projeto? Edite dentro de `TEMPLATES/`. Nunca crie arquivo de template fora dela.

## 2. Regras do catálogo

- **Isolamento total por peça:** uma peça não contém código de outra (nada de Supabase na peça de Postgres, nem de Postgres no backend). O que depende da combinação entra por `adapters/` (copiados pelas integrações) ou `inject`.
- **Nome de peça:** kebab-case, descrevendo a stack (`react-vite-tailwind-ts`, `python-fastapi`, `neon`).
- **Toda peça tem:** `piece.json`, `AGENTS.md` (a arquitetura da camada), `CLAUDE.md` (só `@AGENTS.md`) e o script de setup `scripts/templates/<camada>/<id>.script.js` (o gerador recusa peça sem ele).
- **Envs:** cada stack tem o próprio `.env.example`. Nunca commitar `.env` nem segredo real; valores de exemplo só.
- **Sem `node_modules`, `dist`, `build`** nas peças (o gerador também os ignora).
- **Nome do projeto:** nunca escreva um nome fixo (`template-backend`, `meu_db`). Use os tokens da seção 4.
- Mudou o comportamento do gerador? Atualize `scripts/new-project.test.mjs`, este arquivo e o README no mesmo PR.

## 3. Formato do `piece.json`

```jsonc
{
  "type": "backend",            // frontend | backend | database | docs → define a pergunta onde a peça aparece
                                // front/back/banco: escolha única por camada; docs: um sim/não por peça
  "label": "Node.js + Express", // texto do menu, da tabela de stack e do AGENTS.md gerado
  "lang": "node",               // linguagem; casa com os adapters dos bancos (backend-node, frontend-react…)
  "target": "Backend",          // pasta no projeto: Frontend | Backend | Database | "." (raiz, ex.: docs)
  "tasks": {                    // viram scripts "<task>:<type>" no package.json da raiz
    "install": "npm --prefix Backend install",   // qualquer comando: "cd Backend && pip install -r requirements.txt" vale
    "dev": "...", "build": "...", "typecheck": "...", "test": "..."
  },                            // install/build/typecheck/test entram nos agregados (install:all, build…); dev entra no "dev" (concurrently se houver vários)
  "order": 1,                   // ordem da pergunta e da seção no AGENTS.md (usado nas peças de docs)
  "question": "Docs de tasks?", // texto do sim/não (peças de docs)
  "choice": {                   // pergunta extra quando a peça é escolhida → flag "<name>-<opção>" (ex.: board-jira)
    "name": "board", "question": "Board das tasks",
    "options": { "github": "GitHub Projects", "jira": "Jira" }, "default": "github"
  },
  "onlyIf": { "board-github": [".github/ISSUE_TEMPLATE"] }, // arquivos/pastas copiados só com a flag ligada
  "rootScripts": {},            // scripts extras na raiz, com o nome exato (ex.: "docs:serve")
  "inject": { "NOME": "texto" },// texto que entra nos marcadores "@inject NOME" de qualquer arquivo do projeto
  "packageJson": { "Backend": { "dependencies": { "pg": "^8.11.3" } } }, // mesclado no package.json daquela pasta
  "dockerFiles": ["Dockerfile", ".dockerignore"], // apagados quando Docker = não (caminhos relativos à peça; pasta vale)
  "testFiles": ["vitest.config.ts", "api/exemplo/test"], // apagados quando testes = não
  "exclude": ["README.md"],     // arquivos da peça que nunca são copiados
  "docker": { "services": "docker/services.yml", "override": "docker/override.yml", "volumes": "docker/volumes.yml" },
  "ci": "ci.job.yml",           // job do GitHub Actions (indentado 2 espaços, dentro de "jobs:")
  "when": {                     // mesclado por cima quando a flag está ligada (qualquer flag da seção 4)
    "tests": { "tasks": { "test": "..." }, "packageJson": { "Backend": { "devDependencies": { "vitest": "^5.0.0" } } } },
    "docker": { "rootScripts": { "docker:backend": "..." } },
    "tests+docker": { "rootScripts": { "test:database": "..." } } // só quando as duas estão ligadas
  }
}
```

`AGENTS.md`, `CLAUDE.md`, `piece.json`, `adapters/` e `docker/` não são copiados como arquivos: o gerador os usa para montar o projeto.

## 4. Marcadores e tokens

Marcadores ficam numa linha própria, em comentário (`#`, `//` ou `<!-- -->`), e somem no projeto gerado.

| Marcador | Efeito |
|---|---|
| `# @inject NOME` | Trocado pelo texto que as peças declaram em `inject.NOME` (de todas, na ordem banco → back → front → docs), com a indentação do marcador. Sem ninguém declarando, a linha some. |
| `# @if opção` … `# @endif` | Bloco mantido só se a opção estiver ligada. Aceita `!opção` e aninhamento. |

Flags do `@if` (e das chaves de `when`/`onlyIf`):

- opções: `tests`, `ci`, `docker`;
- camadas presentes: `frontend`, `backend`, `database`, `docs`;
- o **id de cada peça** do catálogo, ligado se ela foi escolhida (`@if docs-tasks`, `@if postgres-docker`);
- `<choice>-<opção>` das escolhas (`@if board-github`, `@if board-jira`).

Flag desconhecida é erro (de propósito). O marcador precisa estar numa linha só dele; no meio de uma linha ele não é lido.

Tokens, trocados em todos os arquivos de texto:

| Token | Exemplo para "Black Ember" |
|---|---|
| `__PROJECT_NAME__` | `Black Ember` |
| `__PROJECT_SLUG__` | `black-ember` (containers, `name` do package.json; a pasta do projeto é `Black-Ember`, como o nome foi escrito) |
| `__PROJECT_SNAKE__` | `black_ember` (banco: `__PROJECT_SNAKE___db` → `black_ember_db`) |

Marcadores `@inject` em uso (procure com `grep -rn "@inject" TEMPLATES`):

| Marcador | Onde está | Quem preenche |
|---|---|---|
| `BACKEND_ENV` | `.env.example` do backend | banco |
| `FRONTEND_ENV`, `FRONTEND_ENV_TYPES` | `.env.example` e `vite-env.d.ts` do front | banco (Supabase) |
| `FRONTEND_DOCKER_ARGS`, `FRONTEND_DOCKER_ENV` | `Dockerfile` do front | banco (Supabase) |
| `COMPOSE_BACKEND_ENV`, `COMPOSE_BACKEND_DEPENDS_ON` | `docker/*.yml` do backend | banco (Postgres) |
| `COMPOSE_FRONTEND_ARGS`, `CI_FRONTEND_ENV` | `docker/services.yml` e `ci.job.yml` do front | banco (Supabase) |
| `README_URLS` | `base/files/README.md` | todas as peças |
| `STACK_TABLE`, `PROJECT_TREE`, `COMMANDS_TABLE`, `README_RUN`, `CI_JOBS_LIST`, `DOCKER_SERVICES_LIST`, `ARCHITECTURE` | `base/` | o próprio gerador |

Uma peça nova pode criar um marcador novo: basta pôr `@inject NOVO_NOME` num arquivo dela e declarar `inject.NOVO_NOME` em outra peça. O script não muda.

## 5. Como o `AGENTS.md` do projeto é montado

Na ordem: bloco de verificação final (`base/agents/final-check.md`) → visão geral (`base/agents/overview.md`) → `AGENTS.md` do backend → do frontend → do banco → testes (`base/agents/tests.md`) → CI → Docker → docs → comandos. As peças de docs entram na ordem do `order` (projeto → sprints → tasks). Os títulos de cada peça descem um nível (`#` vira `##`). Com `docs-projeto`, a mesma arquitetura vai para `docs/architecture.md`.

Por isso o `AGENTS.md` de uma peça:

- começa com `# Arquitetura do <Camada> — siga assim`;
- escreve regras para serem seguidas à risca (pastas, camadas, nomes, como criar uma feature);
- põe a parte de testes dentro de `<!-- @if tests -->` … `<!-- @endif -->`.

## 6. Integrações e setup

### Integrações (`npm run new`)

A cola entre um banco e as outras peças fica em `scripts/integrations/<id-do-banco>.integration.js`, com um caso por `<type>-<lang>` da peça que recebe:

```js
export default {
  database: "supabase",
  required: ["backend"],          // tipos sem caso mapeado viram aviso no fim do npm run new
  cases: {
    "backend-node": (ctx) => {
      ctx.copyAdapter("backend-node"); // TEMPLATES/database/supabase/adapters/backend-node/ → Backend/
      ctx.addDependencies("Backend", { dependencies: { "@supabase/supabase-js": "^2.39.0" } });
    },
    "frontend-react": (ctx) => ctx.copyAdapter("frontend-react"),
  },
};
```

`copyAdapter` passa pelos tokens e marcadores como qualquer arquivo. `ctx` também tem `piece`, `database` e `flags`.

- **Banco novo:** crie a integração com um caso para cada linguagem de backend/frontend já existente, e os `adapters/` que ela copia.
- **Linguagem nova** (ex.: backend Python): acrescente o caso `backend-python` em **cada** integração de banco.

### Setup (`npm run setup`)

O gerador copia `scripts/setup/`, `scripts/links.js` e o script de cada peça escolhida para `scripts/setup/` no projeto, com um `project.json` (peças e flags). O setup lê esse arquivo e chama os scripts na ordem: programas → `.env` → bibliotecas → chaves → migrations e conexão → testes padrão (e a health do servidor) → Docker → limpeza → resumo → servidores locais.

O formato do script de uma peça está comentado em `scripts/templates/_nova-peca.script.js` (`requires`, `install`, `secrets`, `migration`, `connect`, `verify`, `serve`, `clean`; qualquer item aceita `if` com as flags do `@if`). Regras:

- Links de download ficam em `scripts/links.js`; o script da peça usa a chave (`link: "node"`).
- Migration é **manual por padrão**; `migration.auto` diz qual variável, quando preenchida, deixa o setup aplicar os arquivos pelo `pg`.
- Chaves: o setup só diz o nome e o arquivo, nunca o valor nem como conseguir.
- Não liste bibliotecas que o `install` da stack já instala.

## 7. Como adicionar uma stack nova

Uma stack só está pronta quando **as três partes estão ligadas e testadas**: a peça em `TEMPLATES/`, o script de setup dela e (se a combinação pede) o caso nas integrações. A forma interna de cada stack pode variar; o que não pode é uma parte faltar ou apontar para algo que não existe.

1. **Copie o esqueleto:** `cp -r TEMPLATES/_nova-peca TEMPLATES/<camada>/<nome-da-peca>`. A pasta da camada é `frontend`, `backend`, `database`, `docs` ou `extras`.
2. **Código:** ponha a stack como ela deve aparecer dentro de `Frontend/`, `Backend/` ou `Database/` no projeto. Mantenha uma feature `exemplo` funcionando ponta a ponta (rota/tela/tabela), como as peças existentes.
3. **Tokens:** troque todo nome fixo por `__PROJECT_NAME__`/`__PROJECT_SLUG__`/`__PROJECT_SNAKE__`.
4. **Envs:** `.env.example` na peça, com `# @inject <CAMADA>_ENV` no fim se outra peça (o banco) precisa acrescentar variáveis.
5. **`piece.json`:** preencha os campos da seção 3. `tasks` usa os comandos nativos da stack (pip, poetry, flutter, dotnet…). Tudo que é só de teste vai para `testFiles` e `when.tests`; tudo de Docker vai para `dockerFiles`.
6. **`AGENTS.md`:** a arquitetura, no formato da seção 5.
7. **Script de setup** (obrigatório, o gerador recusa a peça sem ele): `cp scripts/templates/_nova-peca.script.js scripts/templates/<camada>/<id>.script.js`. O nome é **exatamente** o da pasta da peça, terminando em `.script.js`, na pasta da mesma camada. Nele:
   - `requires`: todo programa que a stack usa, com o comando de versão e a chave do link em `scripts/links.js` (link novo vai lá);
   - `install.cmd`: começa pelo `tasks.install` do `piece.json`, e `install.done` é a pasta que existe depois de instalar;
   - `verify`: tipos/compilação, testes (`if: "tests"`) e build, **com os comandos da stack**. Todo `npm run X` precisa existir no `package.json` da peça (ou no `when`);
   - `serve`: o servidor de dev com a porta e, para APIs, a `health` de uma rota da feature `exemplo`;
   - `secrets` e `migration` (bancos): as chaves têm que existir no `.env.example` ou no `inject`, e os arquivos de migration na peça;
   - `clean`: tudo que o build e os testes geram.
8. **Docker** (se a stack roda em container): `Dockerfile`, `.dockerignore`, `docker/services.yml` (serviço indentado 2 espaços, `networks: [app-network]`), e `docker/override.yml` para hot-reload.
9. **CI:** `ci.job.yml` com um job (indentado 2 espaços), passos de teste dentro de `# @if tests`.
10. **Integrações** (seção 6): banco novo → `scripts/integrations/<id>.integration.js` com um caso para cada linguagem existente; linguagem nova → o caso dela em **cada** integração de banco. Cada `copyAdapter` precisa da pasta em `adapters/`.
11. **Verificação (todas obrigatórias):**
    - [ ] `npm run new` com a peça, com tudo ligado e com testes/Docker desligados;
    - [ ] no projeto gerado, `npm run setup -- --yes --no-serve` termina sem ✖;
    - [ ] nenhum `@inject`, `@if`, `__PROJECT_` sobrando;
    - [ ] `npm run test:script` passa. Ele inclui `scripts/catalog.test.mjs`, que confere: nome de cada script, campos, links, flags do `if`, `npm run` que existem, chaves e arquivos de migration, e se cada banco tem caso para cada linguagem com adapters que existem;
    - [ ] o setup foi rodado de verdade na combinação nova, e o resumo mostra ✔ para instalação, testes e servidor;
    - [ ] combinação nova na matriz do `.github/workflows/ci.yml` da raiz (o CI roda o setup, então basta o runtime da stack estar no runner);
    - [ ] peça na tabela "Peças disponíveis" do README.

### Se algo der erro

Não corrija só o sintoma. Ache em qual das três partes está a causa e confira **as três juntas**: o `piece.json` (tasks, envs, inject), o script da peça em `scripts/templates/` e o caso na integração do banco. O mesmo erro costuma se repetir nas outras peças da mesma camada; confira também os scripts delas. Depois rode de novo `npm run test:script` e o setup no projeto gerado.

Se `catalog.test.mjs` falhar, a mensagem diz o arquivo e o que falta. Se a regra que falhou estiver errada para a stack, corrija o teste no mesmo PR, explicando o motivo.

### Quando o script NÃO muda

Peça nova numa camada que já existe (o caso normal, inclusive uma peça de docs nova, que vira mais um sim/não), marcador `@inject` novo, adapter ou caso de integração novo, scripts novos, uma `choice` nova (ex.: outro board) com seus arquivos em `onlyIf`. Tudo isso é dado no `piece.json`, nos scripts de `scripts/templates/` e em `scripts/integrations/`.

### Quando o script MUDA (`scripts/new-project.mjs`)

| Mudança | O que mexer |
|---|---|
| Camada nova (ex.: `mobile/` para Flutter) | `LAYER_DIRS`, `TYPE_ORDER`, `TYPE_LABEL`, a pergunta e a flag `--mobile` em `main()`/`parseArgs`, a ordem das seções do `AGENTS.md`, e as opções de `@if` |
| Opção nova de sim/não (como testes, CI, Docker) | `OPTIONS`, a pergunta e a flag, o filtro de arquivos (como `dockerFiles`/`testFiles`), e a opção nova no `@if` |
| Tipo novo de marcador | `processMarkers` |
| Arquivo gerado novo (ex.: outro compose) | `generate()` |
| Passo novo no setup (ex.: outro tipo de checagem) | `scripts/setup/setup.js` e `_nova-peca.script.js` |

Em todos os casos: atualize os testes do script, este arquivo e o README.

## 8. Verificação do catálogo

```bash
npm run test:script
npm run new -- --name "Teste" --dir <pasta-temporária> --frontend react-vite-tailwind-ts --backend node-express-ts-mvc --database postgres-docker --docs yes --board github --tests yes --ci yes --docker yes
```

No projeto gerado: `npm run setup -- --yes --no-serve` (instala, testa, confere o Docker e limpa). O CI da raiz faz o mesmo para várias combinações.
