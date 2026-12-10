# Integração — Docs de sprints (docs-sprints)

> Arquivo temporário (na raiz do projeto como `INTEGRATION-DOCS-SPRINTS.md`). Apague depois que a integração estiver aprovada (veja `INTEGRATION-ALL.md`).

## Pré-requisitos (confira antes de editar — passo 0 do `INTEGRATION-ALL.md`)

| O que | Obrigatório? | Como conferir | Se faltar (oficial) |
|---|---|---|---|
| Nada para instalar | — | — | Só Markdown. |

Obrigatório faltando: **pare antes de editar** e siga o passo 0 do `INTEGRATION-ALL.md` (explicar a instalação e pedir para o usuário mandar "Faça a integração" de novo).

## O que o gerador já fez

- Copiou `docs/DocsSprints/` (hub `visao_geral.md`, `template-sprint.md` e `sprints/sprint-exemplo.md`).
- Ligou ou tirou os links para tasks, board e docs do projeto conforme as peças escolhidas.

## Passos

1. Confira que todo link relativo de `docs/DocsSprints/` aponta para um arquivo que existe.
2. **Não crie sprints reais** com conteúdo inventado. A primeira sprint nasce da conversa com o usuário no último passo do `INTEGRATION-ALL.md`.

## Como testar

Abra `docs/DocsSprints/visao_geral.md` e siga cada link. Se o projeto tem `mkdocs.yml`, o `mkdocs build` da peça docs-projeto também valida estas páginas.

Pronto quando: nenhum link quebrado em `docs/DocsSprints/`.
