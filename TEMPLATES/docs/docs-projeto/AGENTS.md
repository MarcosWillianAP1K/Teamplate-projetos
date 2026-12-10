# Docs do projeto — siga assim

> **Stack:** Markdown + MkDocs Material (`mkdocs.yml`). Pasta: `docs/`.

## Onde documentar cada coisa

| O quê | Onde |
|---|---|
| Visão geral, problema, público e escopo | `docs/DocsProjeto/01-visao-geral/` |
| Requisitos (RF, RNF, RN), histórias e DoD | `docs/DocsProjeto/02-engenharia-requisitos/` |
| Diagramas (Mermaid: C4, sequência, DER) | `docs/DocsProjeto/03-diagramas-arquiteturais/` |
| Contratos de API e segurança | `docs/DocsProjeto/04-arquitetura-e-contratos/` |
| Arquitetura do código | `docs/architecture.md` (cópia deste AGENTS.md) |
| Roadmap, changelog e decisões (ADRs) | `docs/DocsProjeto/05-sprints-e-evolucao/` |
| Estratégia de testes e homologação manual | `docs/DocsProjeto/06-qualidade-e-testes/` (`roteiro-testes.md`) |
<!-- @if docs-sprints -->
| Planejamento e relatório de cada sprint | `docs/DocsSprints/` |
<!-- @endif -->
<!-- @if docs-tasks -->
| Cards (tasks) | `docs/DocsTasks/` |
<!-- @endif -->

O mapa completo, com a ordem de preenchimento, está em `docs/DocsProjeto/README.md`.

## Regras

- **Uma fonte de verdade por assunto:** requisito só em `02`, contrato só em `04`; o resto linka.
- **Nada inventado:** sem informação do usuário, pergunte. Não preencha requisitos, personas ou métricas com suposições.
- `docs/architecture.md` repete a arquitetura deste AGENTS.md para o site. Mudou a arquitetura aqui? Atualize lá no mesmo PR.
- Página nova no site? Acrescente no `nav` do `mkdocs.yml`.
- Gerar o site: `npm run docs:build`; ver localmente: `npm run docs:serve` (precisa de `pip install mkdocs-material`).

## Filosofia de trabalho

- **Foco em aprendizado e domínio do código:** explique *quem faz*, *onde faz*, *qual arquivo executa* e *por que a decisão foi tomada*.
- **Rastreabilidade prática:** aponte os arquivos e funções exatas envolvidas (`Frontend/src/...`, `Backend/...`, `Database/...`) e os requisitos (`RFxx`) atendidos.
