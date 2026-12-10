# Integração — Docs do projeto (docs-projeto)

> Arquivo temporário (na raiz do projeto como `INTEGRATION-DOCS-PROJETO.md`). Apague depois que a integração estiver aprovada (veja `INTEGRATION-ALL.md`).

## Pré-requisitos (confira antes de editar — passo 0 do `INTEGRATION-ALL.md`)

| O que | Obrigatório? | Como conferir | Se faltar (oficial) |
|---|---|---|---|
| Node.js 22+ (script de docstrings) | Sim | `node -v` | https://nodejs.org/pt/download |
| Python 3.10+ e pip | Só para o site MkDocs | `python --version` e `python -m pip --version` | https://www.python.org/downloads/ (no Windows, marque "Add python.exe to PATH") |
| MkDocs Material | Só para o site MkDocs | `mkdocs --version` | `python -m pip install mkdocs-material` — https://squidfunk.github.io/mkdocs-material/getting-started/ |

Obrigatório faltando: **pare antes de editar** e siga o passo 0 do `INTEGRATION-ALL.md` (explicar a instalação e pedir para o usuário mandar "Faça a integração" de novo).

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
python -m pip install mkdocs-material   # só se o usuário autorizou no passo 0 e ainda não tiver
mkdocs build                  # tem que terminar sem erro
```

Pronto quando: `mkdocs build` termina sem erro. Se o usuário escolheu no passo 0 deixar o MkDocs de fora, rode só o primeiro comando (não é pendência). Apague a pasta `site/` gerada pelo build.
