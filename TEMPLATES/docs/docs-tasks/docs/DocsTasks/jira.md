# Board no Jira

Como configurar o Jira deste projeto para seguir o padrão de tasks ([README.md](./README.md)).

## 1. Criar o projeto

<!-- @if docs-sprints -->
1. **Projects → Create project → Software development → Scrum**.
<!-- @endif -->
<!-- @if !docs-sprints -->
1. **Projects → Create project → Software development → Kanban** (ou Scrum, se for trabalhar com sprints).
<!-- @endif -->
2. Nome `__PROJECT_NAME__`. Anote a **chave** do projeto (ex.: `BE`): ela aparece em toda issue (`BE-12`).

## 2. Tipo do card → Issue Type

| Tipo do padrão | Issue Type no Jira |
|---|---|
| Feature | Story |
| Validação | Task (label `validacao`) |
| Docs | Task (label `docs`) |
| Fix | Bug |

Entregas grandes (um módulo inteiro) viram um **Epic** e os cards ficam dentro dele.

## 3. Área → Component

Em **Project settings → Components**, crie: `Back`, `BD`, `BD/Back`, `Front`, `Docs`. Todo card tem exatamente um component.

## 4. Os 8 campos no Jira

| Campo do padrão | Onde fica no Jira |
|---|---|
| Título | Summary: `Área: [Título] (Tipo: [Tipo])` |
| Tipo | Issue Type (tabela acima) |
| Responsável | Assignee (vazio para cards extras) |
| Fronteira de Arquivos | Description, seção "Fronteira de Arquivos" |
| Ordem de Execução / Dependência | Issue links: **blocks / is blocked by** + linha na Description |
| Requisitos | Labels (`RF01`, `RN02`) |
| Referência Documentação | Description, com link para o arquivo em `docs/` |
| Descrição e Critérios de Aceite | Description, com os critérios como checklist (`- [ ]`) |

Cole o bloco do [template-card.md](./template-card.md) na Description e preencha.

## 5. Colunas do board

`To Do` → `In Progress` → `In Review` → `Done`. `Done` só depois de o usuário conferir os critérios de aceite.

<!-- @if docs-sprints -->
## 6. Sprints

Cada sprint do Jira tem o mesmo número e período da sprint em `docs/DocsSprints/visao_geral.md`. Os cards da sprint ficam também em `docs/DocsTasks/sprint-N.md`.
<!-- @endif -->

## 7. Ligar código e issue

Use a chave da issue no branch, nos commits e no título do PR: `BE-12-login`, `BE-12 cria rota de login`. Com a integração **GitHub for Jira** instalada, o Jira mostra branch, commits e PR dentro da issue.
