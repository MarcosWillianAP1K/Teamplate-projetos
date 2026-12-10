Status: aprovada

# Plano: docs em três peças (projeto, sprints, tasks) + board GitHub Projects ou Jira

## Objetivo

Separar a peça `extras/docs-sprints` em três peças independentes dentro de `TEMPLATES/docs/`, cada uma perguntada pelo `npm run new`. A de tasks pergunta também o board (GitHub Projects ou Jira). O conteúdo que já existia é reaproveitado.

## Estrutura

```text
TEMPLATES/
├── docs/                         ← NOVA camada "docs"
│   ├── docs-projeto/             ← o "brain" do projeto (+ site MkDocs)
│   │   ├── docs/README.md                      (índice do site; árvore com @if das outras peças)
│   │   ├── docs/architecture.md                (@inject ARCHITECTURE)
│   │   ├── docs/DocsProjeto/README.md          (NOVO: mapa do brain, ordem de preenchimento, regras)
│   │   ├── docs/DocsProjeto/01-visao-geral … 06-qualidade-e-testes/README.md
│   │   ├── docs/DocsProjeto/06-qualidade-e-testes/roteiro-testes.md   (movido de docs/roteiro-testes.md)
│   │   ├── mkdocs.yml                          (nav com @if docs-sprints / docs-tasks)
│   │   ├── scripts/generate-docstrings-doc.js
│   │   └── piece.json  AGENTS.md  CLAUDE.md  INTEGRATION.md  ci.job.yml  README.md(catálogo)
│   ├── docs-sprints/
│   │   ├── docs/DocsSprints/visao_geral.md     (hub; links de tasks dentro de @if docs-tasks)
│   │   ├── docs/DocsSprints/template-sprint.md (NOVO: planejamento + relatório/retro)
│   │   ├── docs/DocsSprints/sprints/sprint-exemplo.md
│   │   └── piece.json  AGENTS.md  CLAUDE.md  INTEGRATION.md  README.md(catálogo)
│   └── docs-tasks/
│       ├── docs/DocsTasks/README.md            (NOVO: categorias/áreas/tipos em tabela, onde ficam os cards)
│       ├── docs/DocsTasks/template-card.md     (NOVO: os 8 campos)
│       ├── docs/DocsTasks/exemplo-cards.md     (de DocsSprints/tasks/task_sprint_exemplo.md)
│       ├── docs/DocsTasks/github-projects.md   (NOVO, só GitHub: campos do Project, status, labels, fluxo issue→PR)
│       ├── docs/DocsTasks/jira.md              (NOVO, só Jira: tipos de issue, componentes, labels, sprint, smart commits)
│       ├── .github/ISSUE_TEMPLATE/{feature,fix,validacao,docs}-card.md   (só GitHub)
│       └── piece.json  AGENTS.md  CLAUDE.md  INTEGRATION.md  README.md(catálogo)
└── extras/README.md              ← fica vazia, para peças extras futuras (auth, observabilidade…)
```

Decisões:
- **MkDocs fica no docs-projeto.** Sprints e tasks são markdown puro e funcionam sem site; com o projeto junto, entram no `nav`.
- **Tasks sempre em `docs/DocsTasks/`.** Com sprints, um arquivo por sprint (`sprint-N.md`); sem sprints, por tema/backlog.
- **`base/files/.github/ISSUE_TEMPLATE/task-card.md` sai da base.** O padrão de card agora é da peça docs-tasks (os 4 cards por tipo, só com GitHub). Sem docs-tasks o projeto não impõe padrão de card.
- **Categorias** (áreas `Back/BD/BD-Back/Front/Docs` e tipos `Feature/Validação/Docs/Fix`) iguais às de antes, mapeadas para cada board:
  - GitHub Projects: labels `area:*` e `tipo:*`, campos do Project (Status, Área, Tipo, Sprint como Iteration), issue fechada por PR (`Closes #n`).
  - Jira: Feature→Story, Fix→Bug, Validação/Docs→Task, Área→Component, Tipo→Label, sprint do Jira, chave `PROJ-123` no branch/commit/PR.

## Script (`scripts/new-project.mjs`)

1. `LAYER_DIRS` ganha `docs`.
2. Peças `type: "docs"` são **sim/não, uma por uma**, na ordem do campo `order`, com o texto do campo `question`. `generate({ docs: [ids] })`.
3. Campo novo `choice` no piece.json: `{ "name": "board", "question": "...", "options": { "github": "GitHub Projects", "jira": "Jira" }, "default": "github" }` → flag `board-github`/`board-jira`. `generate({ choices: { board: "jira" } })`.
4. **Flags novas para `@if` e `when`:** o id de cada peça (`@if docs-tasks`, `@if postgres-docker`) e `<choice>-<opção>` (`@if board-jira`). O regex aceita hífen. Opção desconhecida continua sendo erro.
5. Campo novo `onlyIf`: `{ "board-github": ["caminho", ...] }` → arquivo/pasta copiado só com a flag ligada.
6. `when` aceita qualquer flag conhecida (antes só tests/ci/docker).
7. INTEGRATION de peça com `target: "."` vira `INTEGRATION-<ID>.md` (ex.: `INTEGRATION-DOCS-TASKS.md`), para três peças na raiz não colidirem.
8. AGENTS.md: as seções das peças de docs entram na ordem `order`. Tabela da stack: `Docs | Projeto, Sprints, Tasks (GitHub Projects)`. Árvore: `mkdocs.yml` só se existir.
9. Perguntas: 6 docs do projeto, 7 docs de sprints, 8 docs de tasks (8.1 board, só se tasks = sim), 9 testes, 10 CI, 11 Docker, 12 confirmação. Numeração gerada (genérica).
10. CLI: `--docs-projeto`, `--docs-sprints`, `--docs-tasks` (s/n), `--board github|jira` (padrão github), e `--docs yes|no` como atalho para as três.

## Outros arquivos

- `TEMPLATES/INTEGRATION-ALL.md`: `INTEGRATION-*.md` genérico; último passo com `@if docs-projeto/docs-sprints/docs-tasks`.
- `scripts/new-project.test.mjs`: opções novas; testes para só tasks + Jira, só sprints, nomes de INTEGRATION únicos, sem `task-card.md` sem docs-tasks.
- `.github/workflows/ci.yml`: combinação nova "Docs: sprints + tasks com Jira, sem projeto".
- `README.md` e `AGENTS.md` da raiz: perguntas, peças, árvore, campos novos (`question`, `order`, `choice`, `onlyIf`), flags por id, nome dos INTEGRATION, tabela "quando o script muda".

## Verificação

- `npm run test:script` passa.
- Gerar: tudo + GitHub; tudo + Jira; só sprints; só tasks + Jira; só projeto. Em cada: nenhum `@inject`/`@if`/`__PROJECT_` sobrando, arquivos certos presentes/ausentes, links do `mkdocs.yml` existem.
- Matriz do CI simulada localmente.
