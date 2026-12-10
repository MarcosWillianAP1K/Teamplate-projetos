# Integração — Docs de tasks (docs-tasks)

> Arquivo temporário (na raiz do projeto como `INTEGRATION-DOCS-TASKS.md`). Apague depois que a integração estiver aprovada (veja `INTEGRATION-ALL.md`).

## O que o gerador já fez

- Copiou `docs/DocsTasks/` (README com as categorias, `template-card.md`, `exemplo-cards.md`) e o guia do board escolhido.
<!-- @if board-github -->
- Copiou os templates de issue `.github/ISSUE_TEMPLATE/{feature,fix,validacao,docs}-card.md`.
<!-- @endif -->

## Passos

1. Confira que todo link relativo de `docs/DocsTasks/` aponta para um arquivo que existe.
<!-- @if board-github -->
2. Configurar o GitHub Projects (criar Project, campos e labels) é com o usuário: mostre a ele o `docs/DocsTasks/github-projects.md`. Não crie nada no GitHub sem ele pedir.
<!-- @endif -->
<!-- @if board-jira -->
2. Configurar o Jira (projeto, components, tipos) é com o usuário: mostre a ele o `docs/DocsTasks/jira.md`. Pergunte a chave do projeto Jira e troque o exemplo `BE` por ela em `docs/DocsTasks/jira.md` e no `AGENTS.md`.
<!-- @endif -->
3. **Não crie cards reais** com conteúdo inventado. Os primeiros cards nascem da conversa com o usuário no último passo do `INTEGRATION-ALL.md`.

## Como testar

Abra `docs/DocsTasks/README.md` e siga cada link.
<!-- @if board-github -->
Confira que os 4 arquivos de `.github/ISSUE_TEMPLATE/` começam com o cabeçalho YAML (`---` … `---`) com `name`, `about`, `title` e `labels`.
<!-- @endif -->

Pronto quando: nenhum link quebrado em `docs/DocsTasks/`.
