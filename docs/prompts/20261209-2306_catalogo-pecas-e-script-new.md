Status: pronta

---
type: improvement
created: 2026-12-09 23:06
source: Teamplate-projetos · main
---
# Trocar os templates completos duplicados por peças (front, back, banco, extras) e um script `npm run new` que monta o projeto

## Problem

O catálogo guarda cada combinação de stack como um template completo. Os dois templates de código são quase iguais: o `Frontend/` tem 39 arquivos e só 3 diferem; o `Backend/` só muda no client do banco, no `.env.example`, no `Dockerfile` e no `README.md`. Toda correção precisa ser feita duas vezes, e cada stack nova (FastAPI, Neon, React sem Tailwind, Flutter) multiplica as pastas.

O resultado esperado:

1. O catálogo passa a guardar **peças** independentes (frontend, backend, banco, extras), cada uma com um arquivo de integração.
2. Um script interativo, `npm run new`, monta um projeto novo a partir das peças escolhidas.
3. O que o script não consegue colar sozinho fica escrito para uma IA (ou o próprio usuário) terminar, testar e depois apagar as instruções.

### Fluxo do usuário (decidido pelo usuário, manter)

Na raiz do catálogo, o usuário roda `npm run new`. O script pergunta, nesta ordem:

1. **Diretório de destino** onde os arquivos serão inseridos (um diretório só; dentro dele ficam `Frontend/`, `Backend/`, `Database/`).
2. **Frontend:** lista das peças de frontend + opção **Nenhum**.
3. **Backend:** lista das peças de backend + opção **Nenhum**.
4. **Banco de dados:** lista das peças de banco + opção **Nenhum**.
5. **Docs:** quer inserir o template de docs (sprints, board, documentação)? sim/não.
6. **Docker:** quer usar Docker? sim/não. As peças vêm com os arquivos Docker por padrão. Se a resposta for **não**, o script apaga todo arquivo de Docker do projeto gerado (`Dockerfile`, `.dockerignore`, `docker-compose*.yml`, `nginx.conf` usado só pelo Dockerfile) e não gera os scripts `docker:*`/`db:*` que dependem de Docker.

Escolher **Nenhum** para uma camada significa não copiar nada dessa camada, nem env, nem script, nem serviço de compose.

### Arquivos de integração (decidido pelo usuário, manter)

- Cada peça tem o seu `INTEGRATION.md`: o que precisa ser feito para ligar essa peça ao resto (ex.: o banco Supabase precisa do client no backend, das variáveis `SUPABASE_*` no `.env` do backend e do pacote `@supabase/supabase-js`). As instruções devem servir tanto para uma IA quanto para alguém fazendo à mão.
- Existe um **`INTEGRATION-ALL.md`** na raiz do catálogo. Ele precisa funcionar sozinho, para quem montar o projeto **à mão**: copia as pastas das peças, coloca o `INTEGRATION-ALL.md` na raiz do projeto e manda a IA dele ler. O script também coloca esse arquivo na raiz do projeto gerado.
- O `INTEGRATION-ALL.md` manda a IA:
  1. Ler o `INTEGRATION.md` de cada peça presente no projeto e fazer a integração (client do banco, envs, dependências, scripts da raiz).
  2. Montar/ajustar o `AGENTS.md` e o `CLAUDE.md` da raiz do projeto com as regras das peças presentes.
  3. **Testar a stack completa rodando:** localmente (instalar, typecheck, testes, subir o dev e checar que front, back e banco respondem) e, se o projeto usa Docker, também com `docker compose up --build` (todos os serviços saudáveis).
  4. **Depois que a integração estiver completa e aprovada pela própria IA** (testes passando), apagar todos os `INTEGRATION.md` e o `INTEGRATION-ALL.md`, e remover do `AGENTS.md`/`CLAUDE.md` a regra de "ler o INTEGRATION-ALL.md primeiro".

### AGENTS.md e CLAUDE.md do projeto gerado (decidido pelo usuário, manter)

O script sempre gera `AGENTS.md` e `CLAUDE.md` na raiz do projeto novo. Os dois começam com a regra obrigatória: **antes de qualquer outra tarefa, se existir `INTEGRATION-ALL.md` na raiz, leia e execute ele primeiro.**

## Current State

Raiz do catálogo hoje:

```
React vite tailwind typescript, typescript restFul, postgreeSQL, Clean MVC Feature-Driven, docker/   (template A)
React vite tailwind typescript, typescript restFul, supabase, Clean MVC Feature-Driven, docker/      (template B)
Template Board de Tasks, Gestao de Sprints, Documentacao Docs, AGENTS.md/                            (docs)
.github/workflows/  AGENTS.md  README.md  package.json  .gitignore  .markdownlint.json
```

Cada template de código tem: `.github/` (issue template, PR template, `ci.yml`), `.gitignore`, `AGENTS.md`, `README.md`, `docker-compose.yml`, `docker-compose.override.yml`, `package.json` da raiz (`concurrently`, scripts `dev`, `typecheck`, `test`, `docker:*`, `docs:*`) e as pastas `Backend/`, `Frontend/`, `Database/`.

Diferenças reais entre A (Postgres Docker) e B (Supabase):

- **Client do banco, que não é importado em lugar nenhum do backend** (são arquivos soltos, prontos para os Models usarem):
  - A: `Backend/core/database/postgres.client.ts` (config a partir de `DATABASE_URL`/`DB_*`; o `Pool` do `pg` está comentado).
  - B: `Backend/core/supabase/supabase.client.ts` (`createClient` com `SUPABASE_URL` + `SUPABASE_SERVICE_ROLE_KEY`).
- **`Backend/.env.example`:** A tem a seção `DB_HOST/DB_PORT/DB_USER/DB_PASSWORD/DB_NAME/DB_SSL/DATABASE_URL` + `JWT_SECRET/JWT_EXPIRES_IN`; B tem `SUPABASE_URL/SUPABASE_ANON_KEY/SUPABASE_SERVICE_ROLE_KEY`.
- **`Backend/package.json`, `Backend/Dockerfile`, `Backend/README.md`:** diferem (dependências do banco).
- **Frontend:** 3 arquivos diferem (ver com `diff -rq` entre os dois `Frontend/`; inclui as variáveis `VITE_SUPABASE_URL`/`VITE_SUPABASE_ANON_KEY` do B).
- **`Database/`:** A tem `Dockerfile`, `docker-compose.yml` (sobe o banco isolado), `package.json` (`up/down/reset/logs`), `.env.example`, `migrations/001_initial_schema.sql`, `seeds/`, `database.sql`. B tem só `README.md`, `database.sql`, `migrations/001_initial_schema_supabase.sql`, `seeds/`.
- **`docker-compose.yml` da raiz:** A tem os serviços `postgres` (build `./Database`, healthcheck), `adminer` (porta 8080), `backend` (com `DATABASE_URL`/`DB_HOST: postgres` e `depends_on: postgres`) e `frontend`, mais o volume `postgres_data`. B tem só `backend` e `frontend` (com build args `VITE_SUPABASE_*`). O `docker-compose.override.yml` (hot-reload) também repete as envs do banco no A.
- **`package.json` da raiz:** A tem os scripts `db:up/db:down/db:reset/db:logs`; B não tem. Os dois têm os scripts `docs:*` apontando para `scripts/generate-docstrings-doc.js`, que só existe no template de docs.

Template de docs: `.github/` (issue templates de card, PR template, `workflows/docs-validation.yml`), `AGENTS.md`, `README.md`, `mkdocs.yml`, `package.json`, `scripts/generate-docstrings-doc.js`, `docs/`.

Catálogo:
- `package.json` da raiz: scripts `typecheck:docker-pg`, `test:docker-pg`, `typecheck:supabase` e `test:supabase` com `npm --prefix "<nome com vírgulas>"`.
- `.github/workflows/*.yml` da raiz: um job por template, com `TEMPLATE_DIR` igual ao nome antigo da pasta.
- `AGENTS.md` da raiz: define a regra de nome `[Frontend], [Backend], [Banco], [Arquitetura], [Extras]` e o "isolamento total por template".

## Requirements

### Estrutura de peças

- Mover o conteúdo atual para peças com nomes em kebab-case, sem espaços nem vírgulas. Sugestão de nomes (o receptor pode ajustar, mas sem espaço e sem vírgula):
  - `frontend/react-vite-tailwind-ts/`
  - `backend/node-express-ts-mvc/`
  - `database/postgres-docker/`
  - `database/supabase/`
  - `extras/docs-sprints/` (o template de docs atual)
- Usar `git mv` onde for possível, para preservar o histórico.
- **O client do banco pertence à peça do banco, separado pela linguagem do backend** (o código do client depende do par banco × linguagem). Ex.: `database/supabase/adapters/node/...` contém o `supabase.client.ts` que vai para `Backend/core/...`. A peça de backend fica sem client de banco.
- As variáveis de ambiente continuam **dentro de cada stack** (`Backend/.env.example`, `Frontend/.env.example`, `Database/.env.example`). A peça de banco declara quais variáveis ela acrescenta ao `.env.example` do backend e do frontend.
- Diferenças de frontend entre A e B que dependem do banco (as variáveis `VITE_SUPABASE_*`) seguem a mesma regra: a peça `database/supabase` declara e acrescenta; a peça de frontend fica neutra.
- Cada peça tem um manifesto legível por máquina (formato a critério do receptor; JSON é o natural) com o que o script precisa: tipo, linguagem (backend), comando de dev/typecheck/test (se houver), variáveis de env por destino, adapters por linguagem e trechos de compose/override (se houver).
- Cada peça tem seu `INTEGRATION.md` e, se tiver regras próprias para agentes, um trecho de AGENTS (ex.: as regras de Clean MVC do backend e as de Feature-Driven do frontend, que hoje estão no `AGENTS.md` do template).

### Script `npm run new`

- Fica no catálogo (ex.: `scripts/new-project.mjs`), é chamado pelo script `new` do `package.json` da raiz e usa **só a biblioteca padrão do Node** (sem dependências).
- Faz as perguntas do fluxo acima, com opções numeradas e **Nenhum** em front, back e banco. As listas são lidas das pastas de peças: adicionar uma peça nova não exige mudar o script.
- Aceita também as mesmas escolhas por argumentos de linha de comando, para rodar sem perguntas (necessário para o CI e para testar).
- **Nunca sobrescreve dados:** se `Frontend/`, `Backend/` ou `Database/` já existirem no destino, ou se algum arquivo gerado já existir, o script para com uma mensagem clara e não escreve nada.
- No projeto gerado:
  - Copia as peças escolhidas para `Frontend/`, `Backend/` e `Database/`, e os docs para a raiz (`docs/`, `mkdocs.yml`, `scripts/`).
  - Copia o adapter do banco que bate com a linguagem do backend escolhido. Se não existir adapter para o par, não falha: registra a pendência no `INTEGRATION-ALL.md`.
  - Acrescenta as variáveis declaradas pelo banco aos `.env.example` do back e do front.
  - Gera o `package.json` da raiz só com os scripts das camadas escolhidas (`dev` com `concurrently` só se houver mais de um processo; `db:*` só com Postgres e Docker; `docker:*` só com Docker; `docs:*` só com docs).
  - Com Docker: gera `docker-compose.yml` e `docker-compose.override.yml` só com os serviços das peças escolhidas (ex.: Postgres Docker + backend → serviços `postgres` e `adminer`, `DB_HOST: postgres`, `depends_on`). Sem Docker: remove todo arquivo de Docker.
  - Gera `AGENTS.md` e `CLAUDE.md` na raiz, começando pela regra do `INTEGRATION-ALL.md` e seguidos dos trechos de AGENTS das peças. (O `CLAUDE.md` pode simplesmente importar o `AGENTS.md`.)
  - Copia o `INTEGRATION-ALL.md` para a raiz, com um cabeçalho gerado dizendo o que foi escolhido (peças, Docker sim/não) e as pendências encontradas. Os `INTEGRATION.md` de cada peça ficam dentro das pastas copiadas.
  - Copia `.gitignore` e `.github/` (issue/PR templates). O CI do projeto gerado pode ser deixado como item do `INTEGRATION-ALL.md` para a IA ajustar às peças escolhidas.
  - Ao final, imprime o próximo passo: "abra o projeto e peça para sua IA ler o INTEGRATION-ALL.md".
- **Combinação Postgres Docker sem Docker:** é válida. O `INTEGRATION.md` da peça explica como usar um Postgres local (instalação, rodar `database.sql`/migrations, `DB_HOST=localhost`).

### Catálogo

- `INTEGRATION-ALL.md` na raiz do catálogo, genérico (funciona sem o cabeçalho gerado), com os 4 passos da seção "Arquivos de integração".
- Atualizar o `AGENTS.md` da raiz: a regra de nomes passa a valer para as peças, e o "isolamento total por template" passa a ser "isolamento total por peça".
- Atualizar o `README.md` da raiz: como rodar `npm run new` e como adicionar uma peça nova (pastas, manifesto, `INTEGRATION.md`, adapters).
- Atualizar o `package.json` e o CI da raiz para os caminhos novos. O CI deve gerar com o script, sem perguntas, ao menos as duas combinações que existem hoje (React+Express+Postgres+Docker e React+Express+Supabase+Docker) e rodar `typecheck` e `test` nelas.
- Remover as pastas antigas dos templates completos só depois que a verificação de equivalência abaixo passar.

## Constraints & Non-goals

- **Fora do escopo:** criar peças novas (FastAPI, Neon, React sem Tailwind, Flutter, NestJS/Fastify). A estrutura precisa permitir adicioná-las sem mudar o script, mas isso será uma tarefa separada.
- Não mudar o código da aplicação das peças (controllers, features, componentes, migrations) além do necessário para separar o client do banco e as envs.
- O arquivo `Template Board de Tasks, .../docs/ModelosDeContratos/exemploContrato.json` foi apagado de propósito pelo usuário: mantenha apagado.
- TypeScript estrito (sem `any`) nos arquivos `.ts`; o script é `.mjs` em JavaScript puro.
- O script precisa funcionar no Windows (PowerShell) e no Linux (CI): use `path`/`fs` do Node, sem comandos de shell.
- Não commitar `node_modules` nem `.env`. Não fazer commit nem push: o Claude revisa e faz o commit.

## Verification

1. **Equivalência com os templates antigos** (antes de apagar as pastas antigas): gerar, sem perguntas, React+Express+Postgres+Docker e React+Express+Supabase+Docker em pastas temporárias e comparar com os templates antigos (`diff -r` ignorando `node_modules`). As únicas diferenças aceitas são as novas (INTEGRATION*, AGENTS/CLAUDE gerados, client em `core/` no lugar combinado, ordem de chaves). Liste as diferenças no relatório.
2. Nas duas pastas geradas: `npm run install:all` (ou equivalente), `npm run typecheck` e `npm test` passando. Copie a saída real.
3. Gerar sem Docker (ex.: React+Express+Supabase, Docker = não) e mostrar com `find`/`Get-ChildItem` que não sobrou nenhum `Dockerfile`, `.dockerignore`, `docker-compose*` nem script `docker:*`.
4. Gerar com **Nenhum** em backend e banco (só frontend) e confirmar que não há `Backend/`, `Database/`, scripts nem envs deles.
5. Rodar o script contra um destino que já tem `Frontend/` e confirmar que ele para sem escrever nada.
6. Conferir que o `AGENTS.md` e o `CLAUDE.md` gerados começam pela regra do `INTEGRATION-ALL.md`.
7. `npm run typecheck` e `npm test` da raiz do catálogo, se continuarem existindo, passando.

## References

- Template A: `React vite tailwind typescript, typescript restFul, postgreeSQL, Clean MVC Feature-Driven, docker/` (ver `docker-compose.yml`, `docker-compose.override.yml`, `package.json`, `Backend/core/database/postgres.client.ts`, `Backend/.env.example`, `Database/`).
- Template B: `React vite tailwind typescript, typescript restFul, supabase, Clean MVC Feature-Driven, docker/` (ver `Backend/core/supabase/supabase.client.ts`, `docker-compose.yml`).
- Docs: `Template Board de Tasks, Gestao de Sprints, Documentacao Docs, AGENTS.md/`.
- Catálogo: `package.json`, `.github/workflows/`, `AGENTS.md`, `README.md`.
