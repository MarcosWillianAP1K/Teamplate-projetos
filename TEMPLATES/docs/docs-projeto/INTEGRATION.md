# Integração — Docs do projeto (docs-projeto)

> Arquivo temporário (na raiz do projeto como `INTEGRATION-DOCS-PROJETO.md`). Apague depois que a integração estiver aprovada (veja `INTEGRATION-ALL.md`).

## O que o gerador já fez

- Copiou `docs/` (README, `architecture.md`, `DocsProjeto/`), `mkdocs.yml` e `scripts/generate-docstrings-doc.js`.
- Escreveu em `docs/architecture.md` a mesma arquitetura do `AGENTS.md` (sem o bloco de integração).
- Acrescentou `docs:extract`, `docs:build` e `docs:serve` no `package.json` da raiz.

## Passos

1. Confira que `docs/architecture.md` bate com o `AGENTS.md` (mesmas seções, sem o bloco de integração).
2. Confira que cada caminho do `nav` do `mkdocs.yml` existe dentro de `docs/`.
3. **Não preencha** visão geral, requisitos ou diagramas com conteúdo inventado. Isso vem da conversa com o usuário no último passo do `INTEGRATION-ALL.md`.

## Como testar

```bash
node scripts/generate-docstrings-doc.js
pip install mkdocs-material   # só com o usuário de acordo, se ainda não tiver
mkdocs build                  # tem que terminar sem erro
```

Pronto quando: `mkdocs build` termina sem erro. Sem Python/MkDocs instalados, rode só o primeiro comando e registre a pendência.
