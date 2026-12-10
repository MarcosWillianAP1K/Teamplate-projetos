# Sprints — siga assim

> Pasta: `docs/DocsSprints/`. Índice: `docs/DocsSprints/visao_geral.md`. Template: `docs/DocsSprints/template-sprint.md`.

## Ciclo de uma sprint

1. **Planejar:** copie o template para `docs/DocsSprints/sprints/sprint-N.md`, preencha objetivo, escopo (entra / não entra), requisitos e riscos, e acrescente a linha no hub com status `Planejada`.
<!-- @if docs-tasks -->
2. **Quebrar em cards:** crie `docs/DocsTasks/sprint-N.md` com os cards da sprint, no padrão da seção "Tasks e cards".
<!-- @endif -->
<!-- @if !docs-tasks -->
2. **Quebrar em tarefas:** liste as tarefas da sprint no próprio arquivo da sprint (seção Escopo).
<!-- @endif -->
3. **Executar:** status `Em andamento` no hub. Escopo novo no meio da sprint vai para a próxima, salvo decisão explícita do usuário.
4. **Fechar:** preencha entregas, métricas e retrospectiva no mesmo arquivo e marque `Concluída` no hub.

## Regras

- Um arquivo por sprint, numerado (`sprint-1.md`, `sprint-2.md`…). Não apague sprints antigas: elas são o histórico.
- Toda sprint cita os requisitos (`RFxx`, `RNFxx`, `RNxx`) que atende.
- Sprints de 1 a 2 semanas, com um objetivo só.
<!-- @if board-github -->
- No GitHub Projects, a sprint é o campo **Iteration** "Sprint". O hub e o board mostram o mesmo número e período.
<!-- @endif -->
<!-- @if board-jira -->
- No Jira, crie a sprint no board Scrum com o mesmo número e período do hub.
<!-- @endif -->
- **A IA nunca marca critérios de aceite (`[x]`) nem muda status para `Concluída` sozinha:** quem valida as entregas é o usuário.
