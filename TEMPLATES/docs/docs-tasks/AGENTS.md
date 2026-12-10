# Tasks e cards — siga assim

> Pasta: `docs/DocsTasks/`. Categorias e resumo: `docs/DocsTasks/README.md`. Template: `docs/DocsTasks/template-card.md`.
<!-- @if board-github -->
> Board: **GitHub Projects** (configuração em `docs/DocsTasks/github-projects.md`; templates em `.github/ISSUE_TEMPLATE/`).
<!-- @endif -->
<!-- @if board-jira -->
> Board: **Jira** (configuração em `docs/DocsTasks/jira.md`).
<!-- @endif -->

**Regra de ouro:** a IA **nunca** marca critérios de aceite (`[x]`) em cards, sprints ou docs. Eles ficam sempre `[ ]`, para o usuário conferir e marcar: a palavra final sobre as entregas é dele.

## Onde ficam os cards

<!-- @if docs-sprints -->
- Um arquivo por sprint: `docs/DocsTasks/sprint-N.md`, ligado à sprint `docs/DocsSprints/sprints/sprint-N.md`.
<!-- @endif -->
<!-- @if !docs-sprints -->
- Um arquivo por tema ou entrega: `docs/DocsTasks/<tema>.md`.
<!-- @endif -->
- O arquivo é o rascunho versionado; status e responsável "vivos" ficam no board.

## Nomenclatura e Tipagem Canônica dos Cards

O título de qualquer card DEVE seguir estritamente o formato:  
`Área: [Título Claro e Conciso da Tarefa] (Tipo: [Tipo])`

* **Prefixos de Área Permitidos:**
  * `Back:` — Serviços, controllers, middlewares e rotas REST do backend (`Backend/api/...`, `Backend/core/...`).
  * `BD:` — Migrações DDL/DML, triggers e schemas de banco (`Database/migrations/...`, `Database/seeds/...`).
  * `BD/Back:` — Tarefas integradas onde o mesmo responsável cria a migração de banco e o model/serviço correspondente.
  * `Front:` — Telas, páginas, componentes visuais, hooks, stores e estilos (`Frontend/src/...`).
  * `Docs:` — Especificação OpenAPI/Swagger, relatórios de sprint, casos de teste manuais e governança do Kanban.

* **Tipos de Card Permitidos:**
  * `Feature` — Entrega de nova funcionalidade de negócio, endpoint, componente visual ou regra operacional.
  * `Validação` — Implementação de testes automatizados (unitários, integração), verificações estritas de segurança, validação de schemas/DTOs e auditoria.
  * `Docs` — Artefatos formais de documentação, especificações técnicas de contratos e roteiros de testes manuais.
  * `Fix` — Correção de vulnerabilidades, débitos técnicos de sprints anteriores ou não conformidades. O título deve conter a tag `(Fix)`: `Área: (Fix) [Título Claro] (Tipo: Fix)`.

## Template Obrigatório de Estrutura de Card (8 Campos)

Todo card elaborado no board ou na documentação DEVE conter impreterivelmente os 8 campos abaixo:

```markdown
### Área: [Título da Tarefa] (Tipo: [Tipo])
<!-- Para correções, usar: ### Área: (Fix) [Título da Tarefa] (Tipo: Fix) -->

* **Tipo:** [Feature | Validação | Docs | Fix]
* **Responsável:** [Nome do Integrante (@usuario_github)] | [Não atribuído (Backlog Arquitetural)] (para Extras)
* **Fronteira de Arquivos:** `caminho/arquivo1.ts`, `caminho/arquivo2.tsx` (lista exata de arquivos sob domínio)
* **Ordem de Execução / Dependência:** [Independente | DEVE FAZER PRIMEIRO (Dias X-Y) | FAZ DEPOIS DE (Tarefa Z) / INTEGRAÇÃO SEQUENCIAL]
* **Requisitos:** [RFxx, RNxx, RNFxx rastreados formalmente do documento mestre]
* **Referência Documentação:** [Seção, Tabela ou Contrato JSON em docs/]
* **Descrição:** [Explicação técnica detalhada da mecânica real: o que será construído, em qual camada, por que e como interage com os contratos]
* **Critérios de Aceite:**
  * [ ] [Critério 1 mensurável e testável]
  * [ ] [Critério 2 com códigos HTTP, regras de validação ou comportamentos visuais esperados]
  * [ ] [Critério 3 de conformidade estrita com RNs e qualidade de código]
```

## Cards Extras (Backlog de Reforço Arquitetural)

* **Definição e Uso:** Tarefas técnicas de segurança avançada, resiliência de infraestrutura, cache, otimizações de banco ou acessibilidade identificadas durante auditorias.
* **Regra de Não-Atribuição:** Cards Extras **NUNCA são associados a um membro específico** no planejamento inicial. Eles figuram com `Responsável: Não atribuído (Backlog Arquitetural)` e status `Ready` no Kanban, podendo ser assumidos como adiantamento livre por quem terminar suas tarefas antecipadamente.

## Protocolo Anti-Conflito e Algoritmo de Sequenciamento (Ordem de Execução)

Para extinguir conflitos de merge e bloqueios mútuos, todo planejamento de tasks DEVE aplicar as 3 regras de sequenciamento abaixo:

### Regra 1: Dependência Vertical (Banco → Backend REST → Consumidor Front)
* **Quem faz primeiro:** Quem cria a tabela, migration SQL ou modelo de dados fundamental **DEVE FAZER PRIMEIRO (Dias 1 a 2)**.
* **Quem faz depois:** Serviços e páginas consumidoras trabalham nos primeiros dias operando **em memória ou com mocks desacoplados**. Ao final, realizam a importação da função real entregue pelo primeiro desenvolvedor.
* **Benefício:** Ninguém fica ocioso esperando o banco subir e não há arquivos concorrentes sendo editados simultaneamente.

### Regra 2: Dependência Horizontal no Front-end (Componentes Atômicos → Página Mestre)
* **Quem faz primeiro:** O desenvolvedor de componentes atômicos constrói os cards, modais e formulários isoladamente na pasta `components/`, testando com fixtures nos primeiros dias.
* **Quem faz depois:** O desenvolvedor da página mestre cria a casca da página (`pages/`), cabeçalhos e navegação deixando **slots visuais (placeholders)**, integrando os componentes finalizados na sequência.

### Regra 3: Fronteira de Arquivos Estrita
* Nenhum card pode declarar arquivos que já estejam sob edição primária de outro card ativo na mesma Sprint, salvo pontos de montagem explicitamente coordenados.

## Board

<!-- @if board-github -->
### GitHub Projects

- Cada card vira uma **issue**, aberta por um dos templates de `.github/ISSUE_TEMPLATE/` (Feature, Validação, Docs, Fix), com os 8 campos no corpo.
- Labels: `area:back|bd|front|docs` e `tipo:feature|validacao|docs|fix`. Campos do Project: Status, Área, Tipo, Requisitos.
<!-- @if docs-sprints -->
- Sprint = campo **Iteration** "Sprint".
<!-- @endif -->
- Status: `Backlog → Ready → In progress → In review → Done`. Cards extras ficam em `Ready`, sem responsável.
- Branch `<tipo>/<nº-da-issue>-<slug>` (ex.: `feature/12-login`); PR com `Closes #12`.
- `Done` só depois de o usuário conferir os critérios de aceite.
<!-- @endif -->
<!-- @if board-jira -->
### Jira

- Tipo → Issue Type: Feature = **Story**, Fix = **Bug**, Validação e Docs = **Task** (com label `validacao` ou `docs`). Entrega grande = **Epic**.
- Área → **Component** (`Back`, `BD`, `BD/Back`, `Front`, `Docs`), um por card.
- Requisitos → **Labels** (`RF01`). Dependências → links **blocks / is blocked by**.
- Os 8 campos vão na Description, a partir do `template-card.md`; critérios de aceite como checklist `- [ ]`.
<!-- @if docs-sprints -->
- Sprint do Jira = sprint do hub `docs/DocsSprints/visao_geral.md` (mesmo número e período).
<!-- @endif -->
- Chave da issue no branch, commit e título do PR (`BE-12-login`). Status `Done` só depois de o usuário conferir os critérios.
<!-- @endif -->
