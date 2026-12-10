# Hub de Sprints — __PROJECT_NAME__

> **Regras de sprint:** `AGENTS.md`, seção "Sprints".
> **Template:** [template-sprint.md](./template-sprint.md)
<!-- @if docs-projeto -->
> **Requisitos:** [02-engenharia-requisitos](../DocsProjeto/02-engenharia-requisitos/README.md) · **Arquitetura:** [architecture.md](../architecture.md)
<!-- @endif -->
<!-- @if docs-tasks -->
> **Padrão de tasks:** [DocsTasks/README.md](../DocsTasks/README.md)
<!-- @endif -->

---

## 1. Como as sprints são organizadas

- Cada sprint tem **um arquivo** em [`sprints/`](./sprints/), criado a partir do [template](./template-sprint.md): `sprint-1.md`, `sprint-2.md`…
- O arquivo começa como **planejamento** (objetivo, escopo, requisitos) e termina como **relatório** (entregas, métricas, retrospectiva).
<!-- @if docs-tasks -->
- Os cards de cada sprint ficam em `docs/DocsTasks/sprint-N.md` (um arquivo por sprint), no padrão de [DocsTasks](../DocsTasks/README.md).
<!-- @endif -->
<!-- @if board-github -->
- No GitHub Projects, a sprint é o campo **Iteration** "Sprint"; cada card da sprint recebe a iteração correspondente.
<!-- @endif -->
<!-- @if board-jira -->
- No Jira, a sprint é uma **Sprint** do board Scrum, com o mesmo número e período deste hub.
<!-- @endif -->
- Esta página é o índice: toda sprint nova entra na tabela abaixo.

---

## 2. Sprints

<!-- @if docs-tasks -->
| Sprint | Período | Tema central | Requisitos | Cards | Planejamento e relatório | Status |
| :---: | :---: | :--- | :--- | :---: | :---: | :---: |
| **Exemplo** | Semana 1 | Base do projeto e feature `exemplo` | RF01, RF02, RNF01 | [exemplo-cards.md](../DocsTasks/exemplo-cards.md) | [sprint-exemplo.md](./sprints/sprint-exemplo.md) | Concluída |
| **Sprint 1** | — | — | — | `DocsTasks/sprint-1.md` | `sprints/sprint-1.md` | Planejada |
<!-- @endif -->
<!-- @if !docs-tasks -->
| Sprint | Período | Tema central | Requisitos | Planejamento e relatório | Status |
| :---: | :---: | :--- | :--- | :---: | :---: |
| **Exemplo** | Semana 1 | Base do projeto e feature `exemplo` | RF01, RF02, RNF01 | [sprint-exemplo.md](./sprints/sprint-exemplo.md) | Concluída |
| **Sprint 1** | — | — | — | `sprints/sprint-1.md` | Planejada |
<!-- @endif -->

Status possíveis: `Planejada`, `Em andamento`, `Concluída`, `Cancelada`.
