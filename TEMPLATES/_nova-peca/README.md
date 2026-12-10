# Esqueleto de peça nova

Copie esta pasta para a camada certa e preencha. Exemplos:

```bash
cp -r TEMPLATES/_nova-peca TEMPLATES/backend/python-fastapi
cp -r TEMPLATES/_nova-peca TEMPLATES/database/neon
```

Depois de copiar:

1. Apague este `README.md` ou troque pelo README da peça (o README da peça **vai** para o projeto gerado, a menos que esteja no `exclude`).
2. Preencha o `piece.json`. Cada campo está explicado em [AGENTS.md da raiz → "Formato do piece.json"](../../AGENTS.md).
3. Escreva o `AGENTS.md` (a arquitetura da camada) e mantenha o `CLAUDE.md` como `@AGENTS.md`.
   Crie o script de setup: `cp scripts/templates/_nova-peca.script.js scripts/templates/<camada>/<id>.script.js` (programas, instalação, testes padrão, servidor).
4. Ponha o código da stack na pasta, como ele deve aparecer dentro de `Frontend/`, `Backend/` ou `Database/` no projeto.
5. Apague o que a peça não usar: `docker/`, `ci.job.yml`. Banco: o client de cada linguagem fica em `adapters/<camada>-<lang>/` e entra no projeto por um caso em `scripts/integrations/<banco>.integration.js`.
6. Siga o checklist "Como adicionar uma stack nova" no `AGENTS.md` da raiz.

Pastas que começam com `_` são ignoradas pelo gerador, por isso este esqueleto não aparece nas opções do `npm run new`.
