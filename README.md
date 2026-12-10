# Catálogo de Templates de Projetos

Monte um projeto novo escolhendo as peças: frontend, backend, banco, docs, testes, CI e Docker.

## Criar um projeto novo

**Pré-requisito:** Node.js 20 ou mais novo (recomendado 22).

```bash
npm run new
```

O script pergunta, nesta ordem:

1. **Nome do projeto** (ex.: `Black Ember`). Vai para títulos, `package.json`, containers e nome do banco.
2. **Caminho completo da pasta onde criar** (ex.: `C:\Users\voce\Desktop`; pode colar com aspas). O script confere na hora se a pasta existe. Enter = `meus-projetos/` dentro do catálogo. O script sempre cria uma pasta com o nome do projeto como você escreveu, com `-` no lugar dos espaços (`Black Ember` → `Black-Ember/`).
3. **Frontend**, 4. **Backend**, 5. **Banco**: escolha pelo número, ou `0` para nenhum.
6. **Docs do projeto?** s/n — o "brain": visão geral, requisitos, diagramas, arquitetura, evolução e testes, com site MkDocs.
7. **Docs de sprints?** s/n — hub de sprints e template de planejamento e relatório.
8. **Docs de tasks?** s/n — padrão de cards (8 campos), categorias (área e tipo) e, em seguida, **qual board**: GitHub Projects (templates de issue + guia) ou Jira (guia de issue types e components).
9. **Testes automatizados?** s/n
10. **CI/CD do GitHub Actions?** s/n
11. **Docker?** s/n. Com "não", nenhum arquivo de Docker é gerado.
12. **Resumo e confirmação.** Nada é escrito antes do "s".
13. **Configurar o projeto agora (`npm run setup`)?** Com "não", o script mostra como rodar depois.

O `npm run new` já deixa cada arquivo no lugar certo, como um `git clone`: o client do banco escolhido vai para o backend (e para o front, quando o banco tem um) e as dependências dele entram no `package.json`. Quem faz essa cola são os scripts de `scripts/integrations/`.

### Configurar: `npm run setup`

Na pasta do projeto:

```bash
npm run setup
```

Pode rodar quantas vezes quiser. Na ordem:

1. **Programas:** confere cada um (Node, Git, Docker ligado, Python...). Faltou? Mostra o link oficial; instale e aperte Enter, ou rode de novo depois.
2. **`.env`:** cria a partir do `.env.example`, sem nunca sobrescrever.
3. **Bibliotecas:** pergunta se instala as dependências.
4. **Chaves:** lista as que faltam (só o nome e o arquivo). Coloque, salve e aperte Enter, ou rode de novo.
5. **Migrations:** manuais por padrão (o setup diz o que rodar e onde). Para automatizar, preencha a variável que ele indica e rode de novo.
6. **Testes padrão** de cada stack (tipos, testes, build) e a API de exemplo respondendo.
7. **Docker:** `docker compose config` e, se quiser, sobe, confere e derruba os containers.
8. **Limpeza:** apaga `dist`/`build`/`coverage` e confere que nenhuma porta ficou aberta.
9. **Resumo** ✔/✖/⚠. Tudo ✔? Abra o projeto na sua IA e escreva só:

> ## **Faça a verificação final**

10. Por fim, pergunta se quer **rodar os servidores locais** (Ctrl+C derruba todos).

Flags: `--yes` (sem perguntas), `--check` (só confere, não instala nem aplica nada), `--no-install`, `--no-docker`, `--no-serve`.

Também dá para rodar `npm run setup` **no catálogo**: ele pergunta a pasta do projeto (ou `--dir "<caminho>"`) e oferece copiar os scripts de setup do catálogo para lá, sobrescrevendo os que estão no projeto (útil depois de atualizar o catálogo).

### Sem perguntas (CI e scripts)

```bash
npm run new -- --name "Black Ember" --dir ~/projetos --setup no \
  --frontend react-vite-tailwind-ts --backend node-express-ts-mvc --database postgres-docker \
  --docs-projeto yes --docs-sprints yes --docs-tasks yes --board jira \
  --tests yes --ci yes --docker yes
```

Use `none` para pular uma camada. `--docs yes|no` liga ou desliga as três peças de docs de uma vez; `--board` é `github` (padrão) ou `jira`. `--dir` precisa ser um caminho completo (ex.: `C:\Users\voce\Desktop` ou `~/projetos`). `--setup yes` roda o setup sem perguntas no fim.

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
2. Preencha `piece.json` e `AGENTS.md` e ponha o código da stack.
3. Crie o script de setup `scripts/templates/<camada>/<id>.script.js` (copie `scripts/templates/_nova-peca.script.js`). Banco: crie também `scripts/integrations/<id>.integration.js`; linguagem nova: um caso nela em cada integração de banco.
4. Rode `npm run test:script` (ele acusa script com nome errado, comando ou link que não existe e banco sem caso de integração). Depois rode `npm run new` com a peça, com e sem Docker e testes, e o `npm run setup` em cada projeto gerado.
5. Acrescente a combinação na matriz do `.github/workflows/ci.yml` e a peça na tabela acima.

O guia completo (formato do `piece.json`, marcadores, adapters e quando mexer no script) está no [AGENTS.md](AGENTS.md).

## Estrutura do catálogo

```text
.
├── TEMPLATES/                 # Tudo que vira projeto gerado
│   ├── base/                  # Sempre copiado: .gitignore, README, .github, partes do AGENTS.md, compose, CI
│   ├── frontend/<peça>/
│   ├── backend/<peça>/
│   ├── database/<peça>/       # Com adapters/<camada>-<lang>/ (client do banco, copiado pela integração)
│   ├── docs/<peça>/           # Docs: projeto, sprints e tasks (cada uma opcional)
│   ├── extras/                # Para peças extras futuras (vazia por enquanto)
│   └── _nova-peca/            # Esqueleto para criar peças novas (ignorado pelo script)
├── scripts/
│   ├── new-project.mjs        # O gerador (npm run new), só Node, sem dependências
│   ├── new-project.test.mjs   # Testes do gerador (npm run test:script)
│   ├── catalog.test.mjs       # Confere que cada peça, script de setup e integração batem entre si
│   ├── integrations/          # <banco>.integration.js: a cola de cada banco com cada linguagem (roda no npm run new)
│   ├── templates/<camada>/    # <id>.script.js: programas, instalação, chaves, testes e servidor de cada peça
│   ├── setup/                 # npm run setup (copiado para cada projeto, com os scripts das peças escolhidas)
│   └── links.js               # Links oficiais de download mostrados pelo setup
├── meus-projetos/             # Destino padrão dos projetos gerados (ignorado pelo git)
├── .github/workflows/ci.yml   # Testa o gerador e valida combinações de peças
├── AGENTS.md                  # Regras do catálogo e guia de peças novas
└── CLAUDE.md                  # Aponta para o AGENTS.md
```

## Comandos do catálogo

| Comando | O que faz |
|---|---|
| `npm run new` | Gera um projeto |
| `npm run test:script` | Testa o gerador e o setup |
| `npm run setup` | Configura um projeto gerado (pergunta a pasta; pode copiar os scripts de setup para ele) |
