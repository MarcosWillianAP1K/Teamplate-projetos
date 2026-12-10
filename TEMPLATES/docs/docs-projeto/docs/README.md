# __PROJECT_NAME__ — Documentação

Base de conhecimento do projeto: o que ele é, o que precisa fazer, como foi construído e como é validado.

## Estrutura da pasta `docs/`

```text
docs/
├── README.md                     # Esta página (início do site)
├── architecture.md               # Arquitetura e regras do projeto (cópia do AGENTS.md)
├── DocsProjeto/                  # O "brain" do projeto, por disciplina
│   ├── README.md                 # Mapa do brain e ordem de preenchimento
│   ├── 01-visao-geral/           # Contexto, problema, objetivos, público e escopo
│   ├── 02-engenharia-requisitos/ # RF, RNF, RN, histórias de usuário e DoD
│   ├── 03-diagramas-arquiteturais/ # C4, sequência, DER e estados (Mermaid)
│   ├── 04-arquitetura-e-contratos/ # Padrões, contratos de API e segurança
│   ├── 05-sprints-e-evolucao/    # Roadmap, changelog e decisões (ADRs)
│   └── 06-qualidade-e-testes/    # Estratégia de testes e roteiro de homologação
<!-- @if docs-sprints -->
├── DocsSprints/                  # Planejamento e relatórios de cada sprint
<!-- @endif -->
<!-- @if docs-tasks -->
├── DocsTasks/                    # Padrão de cards (tasks) e os cards do projeto
<!-- @endif -->
```

## Por onde começar

1. [DocsProjeto/README.md](DocsProjeto/README.md): o que preencher primeiro.
2. [architecture.md](architecture.md): como o código é organizado.
<!-- @if docs-sprints -->
3. [DocsSprints/visao_geral.md](DocsSprints/visao_geral.md): sprints planejadas e concluídas.
<!-- @endif -->
<!-- @if docs-tasks -->
4. [DocsTasks/README.md](DocsTasks/README.md): como escrever uma task.
<!-- @endif -->
