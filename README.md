# Catálogo de Templates de Projetos

Monte um projeto novo escolhendo as peças: frontend, backend, banco, docs, testes, CI e Docker.

## Criar um projeto novo

**Pré-requisito:** Node.js 20 ou mais novo (recomendado 22).

```bash
npm run new
```

O script pergunta, nesta ordem:

1. **Nome do projeto** (ex.: `Black Ember`). Vai para títulos, `package.json`, containers e nome do banco.
2. **Caminho completo da pasta onde criar** (ex.: `C:UsersoceDesktop`; pode colar com aspas). O script confere na hora se a pasta existe. Enter = `meus-projetos/` dentro do catálogo. O script sempre cria uma pasta com o nome do projeto em kebab-case (`black-ember/`).
3. **Frontend**, 4. **Backend**, 5. **Banco**: escolha pelo número, ou `0` para nenhum.
6. **Docs do projeto?** s/n — o "brain": visão geral, requisitos, diagramas, arquitetura, evolução e testes, com site MkDocs.
7. **Docs de sprints?** s/n — hub de sprints e template de planejamento e relatório.
8. **Docs de tasks?** s/n — padrão de cards (8 campos), categorias (área e tipo) e, em seguida, **qual board**: GitHub Projects (templates de issue + guia) ou Jira (guia de issue types e components).
9. **Testes automatizados?** s/n
10. **CI/CD do GitHub Actions?** s/n
11. **Docker?** s/n. Com "não", nenhum arquivo de Docker é gerado.
12. **Resumo e confirmação.** Nada é escrito antes do "s".

### Depois de gerar

Abra a pasta do projeto na sua IA (Claude Code, Antigravity...) e escreva só:

> ## **Faça a integração**

Primeiro a IA confere se está instalado tudo o que as stacks escolhidas precisam (Node, Python, Docker, psql, contas do Supabase/Neon...). Se faltar algo, ela **para sem mexer em nada** e explica a instalação passo a passo, com o link oficial. Instale, feche e abra o terminal, e mande **Faça a integração** de novo.

Com tudo instalado, a IA instala as dependências, cria os `.env`, liga as peças, testa cada stack (local e com Docker), apaga os arquivos de integração e, por fim, pergunta se você já tem documentação ou uma ideia do projeto.

### Sem perguntas (CI e scripts)

```bash
npm run new -- --name "Black Ember" --dir meus-projetos \
  --frontend react-vite-tailwind-ts --backend node-express-ts-mvc --database postgres-docker \
  --docs-projeto yes --docs-sprints yes --docs-tasks yes --board jira \
  --tests yes --ci yes --docker yes
```

Use `none` para pular uma camada. `--docs yes|no` liga ou desliga as três peças de docs de uma vez; `--board` é `github` (padrão) ou `jira`. `--dir` precisa ser um caminho completo (ex.: `C:UsersoceDesktop` ou `~/projetos`).

### Sem o script (modo manual)

Copie as pastas das peças de `TEMPLATES/` para o seu projeto (`Frontend/`, `Backend/`, `Database/`), copie `TEMPLATES/INTEGRATION-ALL.md` para a raiz e peça para a IA executá-lo. Os marcadores `@inject`/`@if` e os tokens `__PROJECT_NAME__` ficam para ela resolver.

## Peças disponíveis

| Camada | Peça | O que é |
|---|---|---|
| Frontend | `react-vite-tailwind-ts` | React 19 + Vite + Tailwind CSS v4 + TypeScript (Feature-Driven) |
| Frontend | `react-vite-ts-css` | React 19 + Vite + TypeScript (Feature-Driven), sem Tailwind: um `.css` de mesmo nome ao lado de cada `.tsx` que desenha na tela |
| Backend | `node-express-ts-mvc` | Node.js + Express + TypeScript (Clean MVC) + Swagger |
| Banco | `postgres-docker` | PostgreSQL 16 em Docker + Adminer |
| Banco | `supabase` | Supabase (Postgres na nuvem, RLS) |
| Banco | `neon` | Neon (PostgreSQL serverless na nuvem, driver `pg`) |
| Docs | `docs-projeto` | O "brain" do projeto (visão geral, requisitos, diagramas, contratos, evolução, qualidade) + MkDocs |
| Docs | `docs-sprints` | Hub de sprints, template de sprint e exemplo |
| Docs | `docs-tasks` | Padrão de cards e categorias, com board GitHub Projects ou Jira |

## Adicionar uma stack nova

1. Copie `TEMPLATES/_nova-peca/` para a camada certa (ex.: `TEMPLATES/backend/python-fastapi/`).
2. Preencha `piece.json`, `AGENTS.md`, `INTEGRATION.md` e ponha o código da stack.
3. Rode `npm run new` com a peça, com e sem Docker e testes, e `npm run test:script`.
4. Acrescente a combinação na matriz do `.github/workflows/ci.yml` e a peça na tabela acima.

O guia completo (formato do `piece.json`, marcadores, adapters e quando mexer no script) está no [AGENTS.md](AGENTS.md).

## Estrutura do catálogo

```text
.
├── TEMPLATES/                 # Tudo que vira projeto gerado
│   ├── base/                  # Sempre copiado: .gitignore, README, .github, partes do AGENTS.md, compose, CI
│   ├── frontend/<peça>/
│   ├── backend/<peça>/
│   ├── database/<peça>/       # Com adapters/ (client do banco para cada linguagem)
│   ├── docs/<peça>/           # Docs: projeto, sprints e tasks (cada uma opcional)
│   ├── extras/                # Para peças extras futuras (vazia por enquanto)
│   ├── _nova-peca/            # Esqueleto para criar peças novas (ignorado pelo script)
│   └── INTEGRATION-ALL.md     # Guia de integração copiado para cada projeto
├── scripts/
│   ├── new-project.mjs        # O gerador (npm run new), só Node, sem dependências
│   └── new-project.test.mjs   # Testes do gerador (npm run test:script)
├── meus-projetos/             # Destino padrão dos projetos gerados (ignorado pelo git)
├── .github/workflows/ci.yml   # Testa o gerador e valida combinações de peças
├── AGENTS.md                  # Regras do catálogo e guia de peças novas
└── CLAUDE.md                  # Aponta para o AGENTS.md
```

## Comandos do catálogo

| Comando | O que faz |
|---|---|
| `npm run new` | Gera um projeto |
| `npm run test:script` | Testa o gerador |
