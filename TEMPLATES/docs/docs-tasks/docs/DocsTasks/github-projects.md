# Board no GitHub Projects

Como configurar o board deste projeto para seguir o padrão de tasks ([README.md](./README.md)).

## 1. Criar o Project

1. No repositório: **Projects → New project → Board**. Nome: `__PROJECT_NAME__`.
2. Ligue o Project ao repositório (**Settings do Project → Manage access / Linked repositories**).

## 2. Colunas (campo Status)

`Backlog` → `Ready` → `In progress` → `In review` → `Done`

| Status | Significa |
|---|---|
| Backlog | Card escrito, ainda não priorizado (cards extras ficam aqui ou em Ready) |
| Ready | Pronto para alguém pegar |
| In progress | Alguém está trabalhando (tem responsável) |
| In review | PR aberto, aguardando revisão |
| Done | PR mergeado **e** critérios de aceite conferidos pelo usuário |

## 3. Campos personalizados

| Campo | Tipo | Valores |
|---|---|---|
| Área | Single select | Back, BD, BD/Back, Front, Docs |
| Tipo | Single select | Feature, Validação, Docs, Fix |
<!-- @if docs-sprints -->
| Sprint | Iteration | Uma iteração por sprint, mesmo número e período de `docs/DocsSprints/visao_geral.md` |
<!-- @endif -->
| Requisitos | Text | `RF01, RN02` |

## 4. Labels do repositório

Crie: `area:back`, `area:bd`, `area:front`, `area:docs`, `tipo:feature`, `tipo:validacao`, `tipo:docs`, `tipo:fix`. Os templates em `.github/ISSUE_TEMPLATE/` já aplicam o label `tipo:*`; o `area:*` é escolhido ao abrir a issue.

## 5. Fluxo de um card

1. **New issue** → escolha o template (Feature, Validação, Docs ou Fix) → preencha os 8 campos.
2. Adicione a issue ao Project, preencha Área e Tipo e deixe em `Ready`.
<!-- @if docs-sprints -->
   Preencha também a Sprint (Iteration).
<!-- @endif -->
3. Branch com o número da issue: `feature/12-login`, `fix/30-token-expirado`.
4. PR com `Closes #12` na descrição: o GitHub fecha a issue no merge.
5. O usuário confere os critérios de aceite e move para `Done`.

> Dica: em **Workflows** do Project, ligue "Item added → Backlog", "Pull request merged → Done" e "Item closed → Done".
