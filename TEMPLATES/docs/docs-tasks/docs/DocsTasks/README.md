# Padrão de tasks (cards) — __PROJECT_NAME__

> Regras completas para a IA: `AGENTS.md`, seção "Tasks e cards". Template: [template-card.md](./template-card.md). Exemplo preenchido: [exemplo-cards.md](./exemplo-cards.md).
<!-- @if board-github -->
> Board: **GitHub Projects**, configurado como em [github-projects.md](./github-projects.md).
<!-- @endif -->
<!-- @if board-jira -->
> Board: **Jira**, configurado como em [jira.md](./jira.md).
<!-- @endif -->

## Título

`Área: [Título claro e curto] (Tipo: [Tipo])`. Correção: `Área: (Fix) [Título] (Tipo: Fix)`.

## Categorias

**Área** (onde o trabalho acontece):

| Área | Escopo | Pastas |
|---|---|---|
| `Back:` | Serviços, controllers, middlewares e rotas | `Backend/` |
| `BD:` | Migrations, seeds, triggers e schemas | `Database/` |
| `BD/Back:` | Migration + model/serviço feitos pela mesma pessoa | `Database/` e `Backend/` |
| `Front:` | Telas, componentes, hooks, stores e estilos | `Frontend/` |
| `Docs:` | Contratos, roteiros de teste, relatórios, governança | `docs/` |

**Tipo** (o que é o trabalho):

| Tipo | Quando usar |
|---|---|
| `Feature` | Funcionalidade nova: endpoint, tela, regra de negócio |
| `Validação` | Testes automatizados, segurança, validação de schemas/DTOs, auditoria |
| `Docs` | Documentação formal, contratos, roteiros de teste |
| `Fix` | Bug, vulnerabilidade ou débito técnico |

<!-- @if board-github -->
No GitHub, área e tipo viram labels (`area:back`, `tipo:feature`…) e campos do Project.
<!-- @endif -->
<!-- @if board-jira -->
No Jira, a área vira **Component** e o tipo define o **Issue Type** (veja [jira.md](./jira.md)).
<!-- @endif -->

## Os 8 campos de todo card

1. **Tipo** · 2. **Responsável** · 3. **Fronteira de Arquivos** · 4. **Ordem de Execução / Dependência** · 5. **Requisitos** · 6. **Referência Documentação** · 7. **Descrição** · 8. **Critérios de Aceite** (sempre desmarcados `[ ]`; quem marca é o usuário).

## Onde ficam os cards

<!-- @if docs-sprints -->
- Um arquivo por sprint: `docs/DocsTasks/sprint-N.md` (a sprint fica em `docs/DocsSprints/sprints/sprint-N.md`).
<!-- @endif -->
<!-- @if !docs-sprints -->
- Um arquivo por tema ou entrega: `docs/DocsTasks/<tema>.md` (ex.: `autenticacao.md`, `backlog.md`).
<!-- @endif -->
- O arquivo é o rascunho versionado; o card "vivo" (status, responsável) fica no board.
